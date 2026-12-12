// All the plates share a 1200 × 675 rostrum. t is the time in the drawing,
// in seconds, independent of the editorial clock. Seeds stick to the plate.
const W = 1200,
  H = 675,
  TAU = Math.PI * 2
const { sin, cos, abs, PI, pow, sqrt, min, max, exp, floor, hypot, atan2 } = Math
const { mulberry32, noise, clamp, lerp, smooth } = birds
const paper = '#fff8df',
  ember = '#fa622e'

let c, t, r
const rand = (a = 0, b = 1) => a + (b - a) * r()
const loop = (n, size = 1) => ((n % size) + size) % size
const pick = (a) => a[floor(r() * a.length)]
const fade = (f, fn) => {
  if(f < .003) return
  c.save()
  c.globalAlpha *= clamp(f, 0, 1)
  fn()
  c.restore()
}
function place(x, y, s, rot, fn, sy = s) {
  c.save()
  c.translate(x, y)
  if (rot) c.rotate(rot)
  c.scale(s, sy)
  fn()
  c.restore()
}
function stops(grad, colors) {
  colors.forEach((col, i) => grad.addColorStop(i / (colors.length - 1), col))
  return grad
}
const wash = (y0, y1, ...colors) => stops(c.createLinearGradient(0, y0, 0, y1), colors)
const across = (x0, x1, ...colors) => stops(c.createLinearGradient(x0, 0, x1, 0), colors)
function box(col, x = 0, y = 0, w = W, h = H) {
  c.fillStyle = col
  c.fillRect(x, y, w, h)
}
// Subpaths for small marks that share an ink. Move to the start of
// the ellipse first, so a previous mark cannot leave a connecting line.
function spot(path,x,y,rx,ry=rx,tilt=0){
  if(tilt)path.moveTo(x+rx*cos(tilt),y+rx*sin(tilt))
  else path.moveTo(x+rx,y)
  path.ellipse(x,y,rx,ry,tilt,0,TAU)
}
function oval(col, x, y, rx, ry = rx, rot = 0) {
  c.beginPath()
  c.ellipse(x, y, rx, ry, rot, 0, TAU)
  c.fillStyle = col
  c.fill()
}
function ring(col, w, x, y, rx, ry = rx, a = 0, b = TAU) {
  c.beginPath()
  c.ellipse(x, y, rx, ry, 0, a, b)
  c.lineWidth = w
  c.strokeStyle = col
  c.stroke()
}
// Lettered paths describe fixed pieces of the illustrations (a wing,
// a jaw, a patch of fur). Parse each template once, then move its joints.
const templates = new Map()
function paintPath(points,closed=false){
  if (typeof points === 'string') {
    let form = templates.get(points)
    if(!form){
      form = new Path2D(points)
      if(templates.size<256)templates.set(points,form)
    }
    return form
  }
  return outline(points,closed)
}
// Callers constructing compound paths may mutate the result.
function outline(points, closed = false) {
  if (points instanceof Path2D) return points
  if (typeof points === 'string')return new Path2D(points)
  const p = new Path2D()
  for (let i = 0; i < points.length; i += 2) p.lineTo(points[i], points[i + 1])
  if (closed) p.closePath()
  return p
}
function shape(col, points) {
  const p = paintPath(points, true)
  c.fillStyle = col
  c.fill(p)
  return p
}
function line(col, w, points) {
  c.lineWidth = w
  c.strokeStyle = col
  c.stroke(paintPath(points))
}
function clip(points, fn) {
  c.save()
  c.clip(paintPath(points, true))
  fn()
  c.restore()
}
// The colour profile is always a unit disc. Scale and translate it
// at paint time, keeping a small bounded palette for showers of sparks.
const lightInks=new Map()
function glow(x, y, rx, ry, color, strength = 0.6) {
  // Canvas ignores out-of-range alpha assignments. Without the clamp a
  // glint dipping below zero would flash at full strength for a frame.
  if (!(strength > 0) || !rx || !ry) return
  let ink=lightInks.get(color)
  if(!ink){
    ink = c.createRadialGradient(0, 0, 0, 0, 0, 1)
    ink.addColorStop(0, color)
    ink.addColorStop(0.48, color + '68')
    ink.addColorStop(1, color + '00')
    if(lightInks.size>=512)lightInks.clear()
    lightInks.set(color,ink)
  }
  c.save()
  c.translate(x,y)
  c.scale(rx,ry)
  c.globalAlpha*=min(1,strength)
  box(ink,-1,-1,2,2)
  c.restore()
}
// Irregular contours run through the specified landmarks with the detail
// tapering out at the endpoints. Changing the time never shifts the rocks.
function edge(pts, rough = 10, seed = 8, spacing = 6) {
  const p = []
  for (let i = 2; i < pts.length; i += 2) {
    let x = pts[i - 2],
      y = pts[i - 1],
      dx = pts[i] - x,
      dy = pts[i + 1] - y
    const n = max(1, Math.round(hypot(dx, dy) / spacing))
    for (let j = 0; j < n; j++) {
      let f = j / n,
        px = x + dx * f,
        py = y + dy * f
      let k = (noise(px / 32 + seed, py / 21) - 0.5) * 1.7 + (noise(px / 6, py / 7 + seed) - 0.5) * 0.65
      p.push(px, py + rough * k * min(1, j / 2, (n - j) / 2))
    }
  }
  return p.concat(pts.slice(-2))
}
function ridge(col, points, rough = 12, bottom = H + 5, seed = 3) {
  return shape(col, [...edge(points, rough, seed), points.at(-2), bottom, points[0], bottom])
}
function veil(y, col, dx = 0, height = 80, count = 32) {
  for (let i = 0; i < count; i++) {
    const x = loop(rand(0, 1800) + t * dx, 1800) - 300
    glow(x, y + rand(-height, height), rand(80, 420), rand(2, 22), col, rand(0.06, 0.32))
  }
}
function stars(n, high, shade = paper) {
  for (let i = 0; i < n; i++) {
    let x = rand(0, W),
      y = rand(0, high),
      size = rand(0.25, 1.7)
    fade((0.53 + 0.22 * sin(i + t * 1.5)) * (1 - y / high), () => oval(shade, x, y, size))
  }
}
function streaks(n, y1, y2, col, thick = 1, wind = 0) {
  for (let i = 0; i < n; i++) {
    const y = rand(y1, y2),
      x = loop(rand(-200, 1400) + wind * t, 1600) - 200
    oval(col, x, y, rand(4, 135), rand(0.15, 1.7) * thick)
  }
}
function ripples(x, y, rx, color, n = 6) {
  for (let i = 0; i < n; i++) {
    const k = loop(i * 0.731 + 0.26 * t),
      strength = sin(PI * k)
    fade(0.7 * strength, () =>
      ring(
        color,
        1.5,
        x,
        y + sin(i) * rx * 0.055,
        rx * (0.39 + k),
        rx * 0.057 * k + 0.45,
        i * 4,
        i * 4 + PI * 0.87
      )
    )
  }
}
function shoal(x, y, s, colors) {
  place(x, y, s, 0, () => {
    shape(colors[1], [-93, 0, -73, -22, -49, -28, -39, -39, 10, -43, 43, -30, 62, -28, 76, -6, 98, 0])
    shape(colors[0], [-93, 0, -73, -22, -49, -28, -39, -39, 10, -43, -16, -30, -37, -25, -42, -11])
    shape(colors[2], [0, 0, 10, -20, 10, -43, 43, -30, 62, -28, 76, -6, 98, 0])
    shape(colors[0] + '77', [10, -20, 43, -30, 62, -28, 30, -14])
  })
}
// Soft paper tooth at display-pixel scale. One deterministic tile at all sizes.
const grain = document.createElement('canvas')
grain.width = grain.height = 240
{
  const g = grain.getContext('2d'),
    data = g.createImageData(240, 240),
    dice = mulberry32(837)
  for (let i = 0; i < data.data.length; i += 4) {
    const v = dice() + dice() - 1
    data.data.fill(v > 0 ? 255 : 0, i, i + 3)
    data.data[i + 3] = abs(v) * 16
  }
  g.putImageData(data, 0, 0)
}
// Immutable paper tooth. Reuse the pattern across frames and plates.
let paperTile
function paperPattern(ctx){
  return paperTile??=ctx.createPattern(grain,'repeat')
}
