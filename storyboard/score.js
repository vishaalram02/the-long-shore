// A small score for the shore. A recurring five-note figure moves between
// low resonances, glassy harmonics and the pulse of the settlement scenes.
// The live player and film export use the same deterministic cues.
function scoreCues(rate) {
  const cues = [],
    roll = mulberry32(83)
  const pitch = (n) => 440 * 2 ** ((n - 69) / 12)
  const add = (time, length, volume, n, attack, pan = 0, bend = 1, filter = 0) => {
    cues.push({ time, length, volume, hz: pitch(n), attack, pan, bend, filter })
  }
  const chime = (u, n, v, pan = 0) => {
    add(u, 2.23, v * 0.82, n, 0.012, pan)
    add(u, 1.73, v * 0.24, n + 0.15, 0.017, -pan)
    add(u, 0.57, v * 0.12, n + 24.25, 0.007, pan)
    add(u + 0.006, 0.42, v * 0.052, n + 35.35, 0.011, -pan)
    add(u + 0.004, 1.6, v * 0.36, n + 12.08, 0.009, pan)
    add(u + 0.006, 0.9, v * 0.2, n + 19.1, 0.012, pan)
    add(u + 0.012, 1.83, v * 0.055, n + 28.22, 0.007, -pan)
    add(u + 0.4, 2.55, v * 0.24, n, 0.07, -pan)
    add(u + 0.95, 2.14, v * 0.13, n, 0.08, pan * 0.5)
  }
  const chords = [
    [26, 38, 45, 52],
    [26, 38, 45, 50],
    [31, 43, 50, 59],
    [35, 42, 50, 54],
    [31, 43, 47, 57],
    [38, 45, 54, 59],
    [33, 45, 52, 59],
    [31, 43, 54, 59],
    [23, 35, 42, 50],
    [26, 38, 45, 54],
    [31, 43, 50, 59],
    [23, 35, 42, 49],
    [28, 40, 47, 54],
    [31, 38, 47, 54],
    [26, 38, 45, 54],
    [33, 40, 49, 57],
    [31, 43, 50, 59],
    [26, 38, 45, 54]
  ]
  const notes = [62, 69, 71, 78, 76, 74, 69, 66, 62, 64, 69, 71]
  const total = 600 / rate
  for (let i = 0; i < scenes.length; i++) {
    const shot = scenes[i],
      start = shot.start / rate,
      span = (shot.end - shot.start) / rate
    const chord = chords[i]
    const size = span / Math.ceil(span / 6.5)
    for (let j = 0; j < Math.ceil(span / 6.5); j++) {
      const at = start + size * j
      for (let k = 0; k < 4; k++) {
        const n = chord[k]
        let gain = (k === 0 ? 0.088 : 0.043) * (i === 11 ? 0.28 : 1)
        add(at + k * 0.072, size + 2.1, gain, n, min(1.4, size * 0.44), 0.3 * sin(i + k), 1.002)
        add(
          at + 0.05 + k * 0.094,
          size + 2.16,
          gain * 0.49,
          n + 0.09,
          min(1.9, size * 0.42),
          -0.44 * sin(i + k),
          0.999
        )
        if (k === 2 || k === 3)
          add(at + 0.15, size + 2, gain * 0.23, n + 12, 1.37, 0.28 * cos(i + k), 1.003)
      }
    }
    // The breaking wave has two noise bands and a slow, independent swell.
    const low = [0, 8, 11].includes(i),
      wet = submerged(i)
    const cutoff = low ? 175 : wet ? 348 : i === 1 ? 2500 : 1170
    for (let u = 0; u < span; u += 3.1) {
      const level = low ? 0.38 : wet ? 0.115 : i === 1 ? 0.22 : 0.059
      add(start + u, 5.7, level, 0, 2.26, 0.51 * cos(start + u), 1, cutoff)
      add(start + u + 0.4, 4.5, level * 0.26, 0, 0.97, -0.56 * cos(start + u), 1, cutoff * 2.1)
    }
    if (i === 11) {
      // The treeline moves a beat after the flash.
      const arrival = (strikeTime + 0.1) / rate
      add(arrival, 3, 0.24, 40, 0.111, -0.23, 0.24)
      add(arrival, 2.55, 0.83, 1, 0.12, -0.23, 1, 154)
      continue
    }
    const n0 = [62, 69, 71, 78, 76, 74, 69, 66, 59, 62, 69, 0, 71, 78, 76, 74, 69, 62][i]
    chime(start + min(1, span * 0.32), n0, 0.068, 0.33 * sin(i * 2))
    if (wet)
      for (let j = 0; j < span * 1.95; j++) {
        const tt = start + span * roll()
        add(tt, 0.14, 0.0068, 78 + 17 * roll(), 0.016, 0.9 - roll() * 1.8, 1.24)
      }
    if (i === 7 || i === 10 || i === 17)
      for (let j = 0; j < span * 0.86; j++) {
        const tt = start + span * roll(),
          p = 0.6 - roll() * 1.2
        add(tt, 0.18, 0.007, 91 + roll() * 6, 0.059, p, 1.28)
        add(tt + 0.18, 0.23, 0.006, 94 + roll() * 5, 0.072, p, 0.78)
      }
  }
  // Use the same contact times as the drawings. Let the longer sounds
  // ring out across chapter boundaries, even at a faster playback rate.
  for (const b of boles) {
    const pan = (b[2] - 600) / 680
    const time = lavaContact(b) / rate
    add(time, 0.75, b[5] * 0.013, 1, 0.02, pan, 1, 314)
    add(time, 0.43, b[5] * 0.0021, 44, 0.013, pan, 0.49)
  }
  for (const [time, x] of firstStorm) {
    const pan = (x - 600) / 800
    add((time + 0.49) / rate, 2.77, 0.61, 1, 0.098, pan, 1, 134)
  }
  for (const [time, strength] of waves) {
    add(time / rate, 2.73, 0.109 * strength, 1, 0.65, 0.28, 1, 944)
  }
  for (const time of [releaseIce + 1.19, TREE_HIT, 398.39]) {
    add(time / rate, 1.81, 0.43, 1, 0.051, 0, 1, 269)
    add(time / rate, 0.94, 0.094, 41, 0.029, 0, 0.52)
  }
  for (const whale of pod) {
    if (whale.breath) add(whale.breath / rate, 1.44, 0.095 * whale.s, 1, 0.14, -0.15, 1, 2070)
  }
  const stroke = paddleClock(3, true, 480)
  for (let i = 0; i < 8; i++) {
    const time = stroke.middle + (i - catchFraction) / stroke.rate
    const pan = clamp((crossingPosition(3, time) - 510) / 690, -0.9, 0.9)
    add(time / rate, 0.68, 0.053, 1, 0.061, pan, 1, 1416)
  }
  let n = 0
  for (let u = 1.5; u < total - 1.56; u += 0.75) {
    const i = nearest(u * rate),
      dense = [5, 7, 9, 10, 14, 15, 16].includes(i)
    if (i !== 11 && (n % 4 === 0 || (dense && n % 4 !== 2) || roll() < 0.12)) {
      const key = notes[n % notes.length] + (i === 0 || i === 8 ? -12 : 0)
      chime(u, key, (n % 4 === 0 ? 0.046 : 0.028) * (0.67 + 0.45 * roll()), roll() * 1.2 - 0.6)
      if (dense && n % 2 === 0) add(u, 0.55, 0.048, chords[i][1], 0.055, 0.11)
    }
    n++
  }
  chime(total - 2.04, 74, 0.037, 0.21)
  chime(total - 1.58, 81, 0.028, -0.2)
  return cues.sort((a, b) => a.time - b.time)
}
function makeTrack(ctx, rate, offset = 0) {
  const bus = ctx.createGain(),
    limit = ctx.createDynamicsCompressor()
  limit.threshold.value = -14
  limit.ratio.value = 3
  limit.knee.value = 10
  limit.attack.value = 0.018
  bus.connect(limit)
  limit.connect(ctx.destination)
  let start = ctx.currentTime + 0.025
  const end = start + (600 - offset) / rate
  const vol = bus.gain
  vol.setValueAtTime(0, start)
  vol.linearRampToValueAtTime(0.83, min(start + 0.29, end))
  vol.setValueAtTime(0.83, max(start + 0.29, end - 1.3))
  vol.linearRampToValueAtTime(0, max(start + 0.35, end - 0.02))
  const dice = mulberry32(681)
  const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate),
    data = noise.getChannelData(0)
  for (let j = 0; j < data.length; j++) data[j] = 2 * dice() - 1
  const list = scoreCues(rate),
    nodes = new Set()
  let pos = 0
  function schedule(horizon) {
    while (pos < list.length && list[pos].time <= ctx.currentTime - start + offset / rate + horizon) {
      const q = list[pos++],
        at = start + q.time - offset / rate,
        stop = at + q.length
      if (stop < start + 0.12 || at > end) continue
      const on = max(start, at),
        peak = max(on + 0.018, at + q.attack)
      const amp = ctx.createGain(),
        pan = ctx.createStereoPanner()
      const strength = q.volume * (at < on ? exp((-3 * (on - at)) / q.length) : 1)
      amp.gain.setValueAtTime(0.000001, on)
      amp.gain.linearRampToValueAtTime(strength, peak)
      amp.gain.exponentialRampToValueAtTime(max(0.000001, strength * 0.54), lerp(peak, stop, 0.38))
      amp.gain.exponentialRampToValueAtTime(0.00001, stop)
      pan.pan.value = q.pan
      amp.connect(pan)
      pan.connect(bus)
      let source
      if (q.filter) {
        const low = ctx.createBiquadFilter()
        low.type = 'lowpass'
        low.frequency.value = q.filter
        low.Q.value = 0.27
        source = ctx.createBufferSource()
        source.buffer = noise
        source.loop = true
        source.connect(low)
        low.connect(amp)
        source.start(on, dice() * 1.97)
      } else {
        source = ctx.createOscillator()
        source.frequency.setValueAtTime(q.hz, on)
        source.frequency.exponentialRampToValueAtTime(q.hz * q.bend, stop)
        source.connect(amp)
        source.start(on)
      }
      source.stop(stop + 0.01)
      nodes.add(source)
      source.onended = () => nodes.delete(source)
    }
  }
  function endTrack() {
    const now = ctx.currentTime
    vol.cancelScheduledValues(now)
    vol.setTargetAtTime(0, now, 0.025)
    for (let src of nodes) src.stop(now + 0.13)
    setTimeout(() => {
      bus.disconnect()
      limit.disconnect()
    }, 230)
  }
  return { schedule, endTrack, time: () => offset + (ctx.currentTime - start) * rate }
}
function soundControl(showSound) {
  let ctx,
    track,
    enabled = true,
    speed = 0
  const ready = () => enabled && ctx?.state === 'running'
  function hush() {
    track?.endTrack()
    track = null
  }
  function sync() {
    const audible = ready()
    if (!audible) hush()
    showSound(audible)
  }
  // Start within the play gesture. A direct timestamp can open before
  // sound is permitted, so retry on Play without overriding a mute.
  function start() {
    if (!enabled) return
    try {
      if (!ctx || ctx.state === 'closed') {
        ctx = new AudioContext()
        ctx.onstatechange = sync
      }
      if (ctx.state !== 'running' && navigator.userActivation?.hasBeenActive !== false) {
        ctx.resume().catch(sync)
      }
    } catch {
      // The animation still works when audio is unavailable.
    }
    sync()
  }
  function step(seconds, rate, playing) {
    if (!playing || !ready() || seconds > 599.95) return
    if (!track || speed !== rate || Math.abs(track.time() - seconds) > 0.18 * rate) {
      hush()
      track = makeTrack(ctx, rate, seconds)
      speed = rate
    }
    track.schedule(0.45)
  }
  function toggle() {
    enabled = !ready()
    if (enabled) start()
    else sync()
    return enabled
  }
  return { start, toggle, hush, step, seek: hush }
}
