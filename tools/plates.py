#!/usr/bin/env python3
"""Reduce the public data described in storyboard/maps/README.md for the JS globe.

Usage: python3 tools/plates.py path/to/merdith.zip path/to/land.json path/to/lakes.json
This optional regeneration step needs only Python's standard library.
"""
from collections import defaultdict
from functools import cache
from pathlib import Path
from math import radians, cos, sin, acos, sqrt
import sys
import struct
import gzip
import json
import xml.etree.ElementTree as XML
import zipfile


def unit(lat, lon):
    a, b = radians(lat), radians(lon)
    return cos(a)*cos(b), cos(a)*sin(b), sin(a)


def quat(lat, lon, angle):
    k = radians(angle) * .5
    return (cos(k),) + tuple(x*sin(k) for x in unit(lat, lon))


def product(p, q):
    w, x, y, z = p
    a, b, c, d = q
    return (w*a-x*b-y*c-z*d, w*b+x*a+y*d-z*c,
            w*c-x*d+y*a+z*b, w*d+x*c-y*b+z*a)


def dot(a, b):
    return sum(i*j for i, j in zip(a, b))


def slerp(a, b, t):
    c = dot(a, b)
    if c < 0:
        b, c = tuple(-v for v in b), -c
    if c > .999999:
        return tuple(x + t*(y-x) for x, y in zip(a, b))
    angle = acos(c)
    s = sin(angle)
    x, y = sin((1-t)*angle)/s, sin(t*angle)/s
    return tuple(i*x+j*y for i, j in zip(a, b))


def load_rotations(raw):
    # Each rotation is relative to a parent plate. A crossover switches
    # parent at a shared date. 999 marks disabled samples.
    pieces = defaultdict(list)
    last = None
    for line in raw.decode('latin1').splitlines():
        nums = line.partition('!')[0].split()
        if len(nums) < 6 or not nums[0].isnumeric():
            continue
        moving, fixed = int(nums[0]), int(nums[5])
        if moving == 999:
            continue
        age, lat, lon, ang = map(float, nums[1:5])
        if last and last[0] == moving and last[1] == fixed:
            _, _, ta, qa = last
            pieces[moving].append((ta, age, qa, quat(lat, lon, ang), fixed))
        last = (moving, fixed, age, quat(lat, lon, ang))

    @cache
    def world(pid, age):
        if pid == 0:
            return (1., 0., 0., 0.)
        for ta, tb, qa, qb, parent in pieces[pid]:
            if ta <= age <= tb and tb > ta:
                base = world(parent, age)
                if base:
                    return product(base, slerp(qa, qb, (age-ta)/(tb-ta)))
        return None
    return world


def simplify(points, epsilon):
    # Douglas–Peucker in chord space, including polygons across ±180°.
    vec = [unit(lat, lon) for lon, lat in points]

    def segment(i, j):
        a, b = vec[i], vec[j]
        d = tuple(y-x for x, y in zip(a, b))
        limit = max(1e-14, dot(d, d))
        best, k = radians(epsilon)**2, None
        for n in range(i+1, j):
            x, y, z = vec[n]
            x, y, z = x-a[0], y-a[1], z-a[2]
            u = min(1., max(0., (x*d[0]+y*d[1]+z*d[2])/limit))
            error = (x-u*d[0])**2+(y-u*d[1])**2+(z-u*d[2])**2
            if error > best:
                best, k = error, n
        return segment(i, k)+segment(k, j) if k else [i]
    return [points[i] for i in segment(0, len(vec)-1)]


def load_gpml(raw, layer):
    for member in XML.fromstring(raw):
        pid = int(member.findtext('.//{*}reconstructionPlateId//{*}value'))
        times = []
        for tag in ('begin', 'end'):
            txt = member.findtext('.//{*}'+tag+'//{*}timePosition')
            times.append(0 if 'Future' in txt else 4000 if 'Past' in txt else float(txt))
        stop, start = sorted(times)
        for ring in member.findall('.//{*}exterior//{*}posList'):
            flat = [*map(float, ring.text.split())]
            outline = list(zip(flat[1::2], flat[::2]))
            if len(outline) < 3:
                continue
            area = sum(((lon1-lon2+180) % 360-180) * (lat1+lat2)
                       for (lon1, lat1), (lon2, lat2) in zip(outline, outline[1:]))
            if abs(area) < (1.4 if layer == 1 else 3.1):
                continue
            simple = simplify(outline, .38 if layer == 0 else .245)
            if len(simple) >= 3:
                yield pid, (layer, min(1000, start), stop, simple)


def load_ne(path, layer):
    for feature in json.loads(Path(path).read_text())['features']:
        geom = feature['geometry']
        polys = geom['coordinates']
        if geom['type'] == 'Polygon':
            polys = [polys]
        for poly in polys:
            for i, ring in enumerate(poly):
                simple = simplify(ring, .07)
                if len(simple) >= 3:
                    yield 0, (3 if i else layer, 1000, 0, simple)


def shorts(*values):
    return struct.pack('<'+'h'*len(values), *map(round, values))


def build(archive, land, lakes):
    src = zipfile.ZipFile(archive)
    rotate = load_rotations(src.read('Rotations/1000_0_rotfile_Merdith_etal.rot'))
    continents = src.read('Continents/shapes_continents.gpml')
    coasts = gzip.decompress(src.read('Coastlines/shapes_coastlines_Merdith_et_al_v2.gpmlz'))
    groups = defaultdict(list)
    for features in (load_gpml(continents, 0), load_gpml(coasts, 1),
                     load_ne(land, 2), load_ne(lakes, 3)):
        for plate, polygon in features:
            groups[plate].append(polygon)

    records, tracks = [], {}
    count, points = 0, 0
    # Ten-million-year intervals are adequate on the small projection.
    # A shared track stores each rigid plate's absolute quaternion.
    for pid, polygons in groups.items():
        rotations = [rotate(pid, age) for age in range(0, 1001, 10)]
        rows = [i for i, q in enumerate(rotations) if q]
        if not rows:
            continue
        start, end = rows[0], rows[-1]
        track = bytearray(shorts(start, end))
        previous = rotations[start]
        for q in rotations[start:end+1]:
            q = q or previous
            if dot(q, previous) < 0:
                q = tuple(-x for x in q)
            track += shorts(*(x*32760 for x in q))
            previous = q
        key = tracks.setdefault(bytes(track), len(tracks))
        part = bytearray(shorts(key, len(polygons)))
        for layer, older, younger, poly in polygons:
            part += shorts(layer, min(older, 10*end), max(younger, 10*start), len(poly))
            for lon, lat in poly:
                part += shorts(lon*160, lat*160)
            count += 1
            points += len(poly)
        records.append(part)
    payload = shorts(len(tracks), len(records))+b''.join(tracks)+b''.join(records)
    target = Path(__file__).resolve().parents[1]/'storyboard/maps/plates.bin'
    target.write_bytes(payload)
    print(len(records), 'plates,', len(tracks), 'tracks,', count, 'rings,', points, 'vertices,', len(payload), 'bytes')


if __name__ == '__main__':
    build(*sys.argv[1:])
