function meteor(x, y, dx, dy, size = 1) {
  const g = c.createLinearGradient(x, y, x + dx, y + dy)
  g.addColorStop(0, '#fff5ba')
  g.addColorStop(0.23, '#ffb45f')
  g.addColorStop(1, '#ff674000')
  const d = hypot(dx, dy)
  shape(g, [
    x - (dy * size) / d,
    y + (dx * size) / d,
    x + dx,
    y + dy,
    x + (dy * size) / d,
    y - (dx * size) / d
  ])
  glow(x, y, 11 * size, 11 * size, '#ff9946', 0.7)
  oval('#fff5cc', x, y, 1.2 * size)
}

function sparks(x, y, width, h, n, color = '#ffd78d') {
  for (let i = 0; i < n; i++) {
    const u = loop(rand() + t * rand(0.07, 0.29)),
      dx = rand(-width, width)
    const px = x + dx + 16 * sin(4 * u + i) + u * width * 0.4,
      py = y - u * h
    const size = rand(0.5, 2.6)
    fade(sin(PI * u) ** 0.6, () => oval(color, px, py, size * 0.72, size * (1.7 + sin(i)), 0.55))
  }
}

function column(x, y, w, h, tones, slant = 0) {
  place(
    x,
    y,
    w,
    0,
    () => {
      const top = [-0.5 + slant, -0.81, -0.42 + slant, -1, 0.18 + slant, -0.96, 0.31 + slant, -0.85]
      shape(tones[1], [-0.66, 0, ...top, 0.36, -0.29, 0.58, 0])
      shape(tones[0], [
        -0.66,
        0,
        ...top.slice(0, 4),
        -0.16 + slant,
        -0.86,
        -0.34,
        -0.32,
        -0.29,
        -0.24,
        -0.44,
        0
      ])
      shape(tones[2], [
        0.12 + slant,
        -0.69,
        0.18 + slant,
        -0.96,
        0.31 + slant,
        -0.85,
        0.36,
        -0.29,
        0.58,
        0,
        0.12,
        0,
        0.16,
        -0.16
      ])
      shape(tones[0] + '80', [...top, -0.16 + slant, -0.86])
    },
    h
  )
}

function rainfall(near = 1) {
  for (let i = 0; i < 550; i++) {
    const u = loop(rand() + t * rand(0.5, 1.6), 1),
      x = rand(-280, 1270) + u * 240,
      y = -30 + u * 765
    const s = rand(0.15, 1) * near
    line('#f5f6ed51', s * 1.5, [x, y, x - 10 * s, y - 34 * s])
  }
}

function mat(x, y, size, h, shadow = 0, growth=1) {
  const phase = rand(0, 6)

  place(
    x,
    y,
    size,
    0,
    () => {
      const profile = [
        -1.24, 0.04, -1, -0.22, -0.87, -0.3, -0.84, -0.5, -0.71, -0.6, -0.58, -0.88, -0.25, -0.96, 0.08,
        -1, 0.39, -0.9, 0.48, -0.78, 0.68, -0.71, 0.75, -0.53, 0.92, -0.42, 0.97, -0.2, 1.13, 0
      ]
      const p = shape(wash(-1, 0, '#ebc76a', '#b06d42', '#4e4551', '#183d51'), profile)
      clip(p, () => {
        for (let i = 0; i < 18; i++) {
          const d = .93-(i*.078-.16)/max(.02,growth),
            skew = 0.041 * cos(6 * i)
          const path = new Path2D()
          path.moveTo(-1.3, d - 0.2)
          for (let x = -1.3; x < 1.32; x += size>66?.022:.064) {
            path.lineTo(
              x,
              d -
                0.93 +
                0.43 * x * x +
                sin(5 * x + d * 6 + phase) * 0.045 +
                0.03 * sin(x * 14 + d * 2 + phase) +
                skew +
                0.025 * noise(x * 13, 4 * d)
            )
          }
          c.lineWidth = rand(.009, .033)/max(.11,growth)
          c.strokeStyle = i % 2 ? '#2a4050ae' : '#ffd78097'
          c.stroke(path)
        }
        shape(
          wash(-1, -0.61, '#d7db83', '#829947'),
          'M-1 -1.1 H1 V-.38 Q.6 -.41 .39 -.74 C.36 -.85 -.35 -.72 -.5 -.85 Q-.59 -.82 -1 -.46 Z'
        )
        box(across(-0.8, 0.84, '#ffcd6600', '#30314619', '#1633448c'), -2, -2, 4, 3)
        if (shadow) fade(shadow, () => box('#306d79', -2, -2, 4, 3))
      })
    },
    h
  )
  fade(growth*(1-bay.dive),()=>ripples(x, y, size * 0.92, '#ffefc9', 4))
}


function snow(n) {
  for (let i = 0; i < n; i++) {
    const y = loop(rand(0, 700) + t * rand(10, 63), 700)
    const x = loop(rand(0, 1200) + 0.45 * y + 9 * sin(y * 0.027 + i), 1200)
    oval('#ffffedb0', x, y, rand(0.4, 2.4))
  }
}
