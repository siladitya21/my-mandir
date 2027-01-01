// The palace is ONE picture with a transparent sky. The sky behind it, and the light on the palace, are
// worked out from the hour of the day, so nothing ever cross-fades between two different pictures.
const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16))
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
const css = (c) => `rgb(${c.map((v) => Math.round(v)).join(',')})`

// hour -> [top, middle, horizon] colours of the sky, and the light that falls on the palace (r, g, b multipliers)
const KEYS = [
  [0, ['#050b22', '#0d1b45', '#1b2a5a'], [0.3, 0.38, 0.64]],
  [5, ['#060d26', '#101f4c', '#22336a'], [0.32, 0.4, 0.66]],
  [6.2, ['#5a6fb4', '#e59aa0', '#ffd08a'], [1.1, 0.9, 0.86]],
  [8.5, ['#4d8fdc', '#8fc3f0', '#d2e8fa'], [1.03, 0.98, 0.94]],
  [10.5, ['#2f7fe0', '#5fa8f0', '#b9defa'], [1, 1, 1]],
  [16, ['#2f7fe0', '#5fa8f0', '#b9defa'], [1, 1, 1]],
  [17.6, ['#3c4f9c', '#e2746a', '#ffb15a'], [1.12, 0.84, 0.7]],
  [19, ['#1d2352', '#6a3b72', '#d8683c'], [0.82, 0.62, 0.64]],
  [20.6, ['#07102c', '#0f1d48', '#1e2e60'], [0.32, 0.4, 0.66]],
  [24, ['#050b22', '#0d1b45', '#1b2a5a'], [0.3, 0.38, 0.64]],
]
function at(h) {
  h = ((h % 24) + 24) % 24
  let i = 0
  while (i < KEYS.length - 2 && h >= KEYS[i + 1][0]) i++
  const [h0, s0, l0] = KEYS[i]
  const [h1, s1, l1] = KEYS[i + 1]
  const t = Math.max(0, Math.min(1, (h - h0) / (h1 - h0)))
  return { sky: s0.map((c, k) => mix(hex(c), hex(s1[k]), t)), light: mix(l0, l1, t) }
}
export function skyPaint(h) {
  const { sky, light } = at(h)
  const lum = (light[0] + light[1] + light[2]) / 3
  return {
    top: css(sky[0]),
    mid: css(sky[1]),
    hor: css(sky[2]),
    css: `linear-gradient(${css(sky[0])}, ${css(sky[1])} 55%, ${css(sky[2])})`,
    light, // multipliers for the palace
    stars: Math.max(0, Math.min(1, (0.62 - lum) / 0.3)), // 0 by day, 1 at night
    glow: Math.max(0, 1 - Math.abs(((h + 24) % 24) - 6.4) / 1.6, 1 - Math.abs(h - 18.3) / 1.6), // sun near the horizon
    glowSide: h < 12 ? 0.22 : 0.78,
    cloud: css(mix(mix(sky[2], [255, 255, 255], 0.65), [40, 48, 90], Math.max(0, Math.min(1, (0.62 - lum) / 0.3)) * 0.75)),
  }
}
