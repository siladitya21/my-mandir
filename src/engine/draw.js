// Canvas drawing for the temple overlay. Pure functions: they read the
// mutable `scene` object and paint one frame; they never touch React.

export const W = 1122 // logical scene size, matches the artwork
export const H = 1650
const TAU = Math.PI * 2
const rand = Math.random

let puffSprite
function getPuffSprite() {
  if (!puffSprite) {
    puffSprite = document.createElement('canvas')
    puffSprite.width = puffSprite.height = 64
    const p = puffSprite.getContext('2d')
    const q = p.createRadialGradient(32, 32, 0, 32, 32, 32)
    q.addColorStop(0, 'rgba(215,205,200,.5)')
    q.addColorStop(1, 'rgba(215,205,200,0)')
    p.fillStyle = q
    p.fillRect(0, 0, 64, 64)
  }
  return puffSprite
}

export function createScene() {
  return {
    lit: 0, // lamps lit (0-7)
    dhoop: 0, // incense sticks burning (0-2)
    flowers: [],
    smoke: [],
    words: [], // floating prayers
    aarti: 0, // seconds of aarti remaining
    swing: 0, // bell swing amount
    puff: 0,
    last: 0,
    ptr: null, // pointer position in scene units
    dead: false, // set on unmount to stop async sequences
  }
}

function glow(g, x, y, r, a) {
  const q = g.createRadialGradient(x, y, 0, x, y, r)
  q.addColorStop(0, `rgba(255,170,60,${a})`)
  q.addColorStop(1, 'rgba(255,120,20,0)')
  g.fillStyle = q
  g.fillRect(x - r, y - r, 2 * r, 2 * r)
}

function flame(g, x, y, size, n, seed, calm) {
  const f = calm ? 0 : Math.sin(n * 9 + seed) * 0.08 + Math.sin(n * 17 + seed * 2) * 0.05
  const h = size * (1 + f)
  const lean = f * size * 0.7
  g.globalCompositeOperation = 'lighter'
  glow(g, x, y - h * 0.4, size * 2.4, 0.38)
  g.globalCompositeOperation = 'source-over'
  ;[
    [1, '#ff8a1f'],
    [0.62, '#ffd35c'],
    [0.32, '#fffbe6'],
  ].forEach(([m, c]) => {
    g.fillStyle = c
    g.beginPath()
    g.moveTo(x, y)
    g.bezierCurveTo(x - size * 0.42 * m, y - size * 0.22 * m, x - size * 0.2 * m, y - h * 0.65 * m, x + lean * m, y - h * m)
    g.bezierCurveTo(x + size * 0.2 * m, y - h * 0.65 * m, x + size * 0.42 * m, y - size * 0.22 * m, x, y)
    g.fill()
  })
}

function diya(g, x, y, w) {
  const q = g.createLinearGradient(0, y, 0, y + w * 0.5)
  q.addColorStop(0, '#d98a43')
  q.addColorStop(1, '#5e2811')
  g.fillStyle = q
  g.beginPath()
  g.moveTo(x - w / 2, y)
  g.bezierCurveTo(x - w * 0.42, y + w * 0.55, x + w * 0.42, y + w * 0.55, x + w / 2, y)
  g.closePath()
  g.fill()
  g.fillStyle = '#3a1608'
  g.beginPath()
  g.ellipse(x, y, w / 2, w * 0.12, 0, 0, TAU)
  g.fill()
  g.strokeStyle = '#efb060'
  g.lineWidth = 2.5
  g.stroke()
}

function jaba(g, x, y, size, rot) {
  g.save()
  g.translate(x, y)
  g.rotate(rot)
  for (let i = 0; i < 5; i++) {
    g.rotate(TAU / 5)
    const q = g.createRadialGradient(0, 0, 2, 0, 0, size)
    q.addColorStop(0, '#6d0710')
    q.addColorStop(1, '#e52a33')
    g.fillStyle = q
    g.beginPath()
    g.moveTo(0, 0)
    g.bezierCurveTo(-size * 0.75, -size * 0.45, -size * 0.45, -size * 1.1, 0, -size)
    g.bezierCurveTo(size * 0.45, -size * 1.1, size * 0.75, -size * 0.45, 0, 0)
    g.fill()
  }
  g.strokeStyle = '#ffd257'
  g.lineWidth = size * 0.11
  g.lineCap = 'round'
  g.beginPath()
  g.moveTo(0, 0)
  g.lineTo(size * 0.2, -size * 0.65)
  g.stroke()
  g.restore()
}

/** Spawn five jaba flowers that fly to the altar. */
export function spawnFlowers(s) {
  for (let i = 0; i < 5; i++) {
    const a = rand() * TAU
    const d = Math.sqrt(rand())
    s.flowers.push({
      t: -i * 0.12,
      x: 561 + Math.cos(a) * d * 330,
      y: 1330 + Math.sin(a) * d * 85,
      r: rand() * TAU,
      s: 24 + rand() * 12,
    })
  }
  if (s.flowers.length > 70) s.flowers.splice(0, s.flowers.length - 70)
}

/** Greedy-wrap a prayer into lines that fit the scene width. */
export function wrapPrayer(g, text) {
  g.font = '34px serif'
  const lines = []
  let line = ''
  Array.from(text.replace(/\s+/g, ' ')).forEach((c) => {
    line += c
    const w = g.measureText(line).width
    if (w > 560 && (c === ' ' || w > 680)) {
      lines.push(line)
      line = ''
    }
  })
  lines.push(line)
  return lines
}

function drawAltar(g) {
  const q = g.createLinearGradient(0, 1400, 0, H)
  q.addColorStop(0, '#1d0d08')
  q.addColorStop(0.12, '#2c140a')
  q.addColorStop(1, '#070304')
  g.fillStyle = q
  g.fillRect(0, 1400, W, 250)
  g.fillStyle = '#b67b32'
  g.fillRect(0, 1400, W, 5)
  g.fillRect(0, 1622, W, 3)
}

function drawBell(g, s, n, dt, calm) {
  s.swing = Math.max(0, s.swing - dt * 0.4)
  g.save()
  g.translate(125, 0)
  g.rotate(calm ? 0 : Math.sin(n * 9) * 0.22 * s.swing)
  g.strokeStyle = '#a87430'
  g.lineWidth = 5
  g.beginPath()
  g.moveTo(0, -10)
  g.lineTo(0, 130)
  g.stroke()
  const q = g.createLinearGradient(-55, 0, 55, 0)
  q.addColorStop(0, '#6b3f12')
  q.addColorStop(0.4, '#f3c66d')
  q.addColorStop(1, '#77461a')
  g.fillStyle = q
  g.beginPath()
  g.moveTo(-16, 130)
  g.bezierCurveTo(-48, 150, -32, 205, -58, 232)
  g.lineTo(58, 232)
  g.bezierCurveTo(32, 205, 48, 150, 16, 130)
  g.fill()
  g.beginPath()
  g.arc(0, 243, 12, 0, TAU)
  g.fill()
  g.restore()
}

function drawFlowers(g, s, dt, calm) {
  s.flowers.forEach((f) => {
    f.t += dt / 1.1
    if (f.t < 0) return
    const u = Math.min(1, calm ? 1 : f.t)
    const e = 1 - (1 - u) ** 2
    jaba(g, 561 + (f.x - 561) * e, 1720 + (f.y - 1720) * e - Math.sin(u * Math.PI) * 150, f.s, f.r + (1 - e) * 5)
  })
}

function drawLamps(g, s, n, calm) {
  for (let i = 0; i < 7; i++) {
    const x = 261 + i * 100
    const y = 1550
    diya(g, x, y, 78)
    if (i < s.lit) flame(g, x, y, 56, n, i * 2.3, calm)
  }
}

function drawDhoop(g, s, dt, n) {
  ;[92, 1030].forEach((x, i) => {
    g.fillStyle = '#b67b32'
    g.beginPath()
    g.ellipse(x, 1606, 46, 13, 0, 0, TAU)
    g.fill()
    const d = i ? -1 : 1
    g.strokeStyle = '#7c4d2c'
    g.lineWidth = 6
    g.beginPath()
    g.moveTo(x, 1602)
    g.lineTo(x + 14 * d, 1452)
    g.stroke()
    if (i < s.dhoop) {
      glow(g, x + 14 * d, 1450, 30, 0.8)
      g.fillStyle = '#ff7436'
      g.beginPath()
      g.arc(x + 14 * d, 1450, 5, 0, TAU)
      g.fill()
    }
  })

  s.puff += dt
  if (s.puff > 0.09) {
    s.puff = 0
    for (let i = 0; i < s.dhoop; i++) {
      s.smoke.push({ x: i ? 1016 : 106, y: 1446, a: 0, s: rand() * TAU, b: rand() < 0.22 ? (rand() < 0.5 ? '0' : '1') : '' })
    }
  }
  s.smoke = s.smoke.filter((p) => (p.a += dt / 8) < 1)
  s.smoke.forEach((p) => {
    const y = p.y - p.a * 1050
    const x = p.x + Math.sin(p.a * 7 + p.s * 0.25 + n * 0.3) * 70 * p.a
    const z = 26 + p.a * 150
    g.globalAlpha = (1 - p.a) * 0.34
    g.drawImage(getPuffSprite(), x - z / 2, y - z / 2, z, z)
    if (p.b && p.a > 0.25) {
      g.globalAlpha = (1 - p.a) * 0.7
      g.fillStyle = '#8fcbff'
      g.font = '20px monospace'
      g.fillText(p.b, x, y)
    }
  })
  g.globalAlpha = 1
}

function drawAarti(g, s, n, dt, calm) {
  if (s.aarti <= 0) return
  s.aarti -= dt
  const a = n * 2
  const x = s.ptr ? s.ptr[0] : 561 + Math.sin(a) * 300
  const y = s.ptr ? s.ptr[1] : 680 - Math.cos(a) * 330
  g.globalCompositeOperation = 'lighter'
  glow(g, x, y, 330, 0.3)
  g.globalCompositeOperation = 'source-over'
  g.fillStyle = '#c98b3a'
  g.fillRect(x - 7, y + 10, 14, 72)
  for (let i = -2; i < 3; i++) {
    const h = y + Math.abs(i) * 7
    diya(g, x + i * 42, h, 38)
    flame(g, x + i * 42, h, 40, n, i + 3, calm)
  }
}

function drawPrayers(g, s, dt) {
  s.words = s.words.filter((w) => (w.t += dt / 7) < 1)
  g.textAlign = 'center'
  s.words.forEach((w) => {
    g.globalAlpha = Math.sin(w.t * Math.PI)
    g.font = '600 34px "Noto Serif Bengali","Nirmala UI",Georgia,serif'
    g.shadowColor = '#000'
    g.shadowBlur = 12
    g.fillStyle = '#ffe2a0'
    w.ls.forEach((l, i) => g.fillText(l, 561, 1330 - w.t * 620 + i * 46))
    g.shadowBlur = 0
  })
  g.globalAlpha = 1
  g.textAlign = 'left'
}

/**
 * Paint one frame.
 * @param g     2D context
 * @param s     scene state (see createScene)
 * @param k     canvas pixels per scene unit
 * @param n     time in seconds
 * @param dt    seconds since the previous frame (capped)
 * @param calm  true when the user prefers reduced motion
 */
export function drawScene(g, s, k, n, dt, calm) {
  g.setTransform(k, 0, 0, k, 0, 0)
  g.clearRect(-9, -9, W + 18, H + 18)
  drawAltar(g)
  drawBell(g, s, n, dt, calm)
  drawFlowers(g, s, dt, calm)
  drawLamps(g, s, n, calm)
  drawDhoop(g, s, dt, n)
  drawAarti(g, s, n, dt, calm)
  drawPrayers(g, s, dt)
}
