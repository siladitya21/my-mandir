// Synthesised temple sounds (Web Audio). No audio files needed.
// Everything goes through one master gain so a single switch can mute it all.
let ac
let master
let reverb
let muted = false
try {
  muted = localStorage.getItem('muted') === '1'
} catch {
  /* storage unavailable */
}

function makeReverb(a) {
  // a synthetic "stone hall" echo: decaying noise
  const len = Math.floor(a.sampleRate * 3.4)
  const buf = a.createBuffer(2, len, a.sampleRate)
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c)
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6)
  }
  const conv = a.createConvolver()
  conv.buffer = buf
  return conv
}

function audio() {
  if (!ac) {
    ac = new (window.AudioContext || window.webkitAudioContext)()
    master = ac.createGain()
    master.gain.value = muted ? 0 : 1
    master.connect(ac.destination)
    reverb = makeReverb(ac)
    loadConch(ac)
    const wet = ac.createGain()
    wet.gain.value = 0.55
    reverb.connect(wet).connect(master)
  }
  if (ac.state === 'suspended') ac.resume()
  return ac
}

/** Try to start audio; resolves true only if the browser allowed it (autoplay policy). */
export async function tryStartAudio() {
  try {
    const a = audio()
    await Promise.race([a.resume(), new Promise((r) => setTimeout(r, 150))])
    return a.state === 'running'
  } catch {
    return false
  }
}

export const isMuted = () => muted
export function setMuted(v) {
  muted = v
  try {
    localStorage.setItem('muted', v ? '1' : '0')
  } catch {
    /* storage unavailable */
  }
  if (current) current.muted = v // a verse already being chanted goes quiet at once (and is heard again on unmute)
  if (v && hasSpeech()) window.speechSynthesis.cancel()
  if (ac) {
    audio()
    master.gain.setTargetAtTime(v ? 0 : 1, ac.currentTime, 0.06)
  }
}

// [frequency multiplier, loudness, decay seconds]
const BELL_PARTIALS = [
  [1, 1, 3],
  [2.01, 0.6, 2.2],
  [2.76, 0.45, 1.6],
  [4.07, 0.3, 1],
  [5.4, 0.2, 0.6],
]

export function playBell(volume = 0.2) {
  try {
    const a = audio()
    const t = a.currentTime
    BELL_PARTIALS.forEach(([mult, loud, decay]) => {
      const osc = a.createOscillator()
      const gain = a.createGain()
      osc.frequency.value = 620 * mult
      gain.gain.setValueAtTime(volume * loud, t)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + decay)
      osc.connect(gain).connect(master)
      osc.start(t)
      osc.stop(t + decay)
    })
  } catch {
    /* audio unavailable: stay silent */
  }
}

// The real conch recording (src/assets/sounds/conch.mp3: three sacred blows). It is decoded once and cut into
// its separate blows by finding the quiet gaps, so a single blow can be played wherever a conch is wanted.
const CONCH_URL = Object.values(import.meta.glob('../assets/sounds/conch.{mp3,ogg,wav,m4a}', { eager: true, query: '?url', import: 'default' }))[0]
let conchBuf
let conchSegs = []
let conchLoading
function loadConch(a) {
  if (!CONCH_URL || conchBuf || conchLoading) return
  conchLoading = fetch(CONCH_URL)
    .then((r) => r.arrayBuffer())
    .then((d) => a.decodeAudioData(d))
    .then((b) => {
      const ch = b.getChannelData(0)
      const win = Math.floor(b.sampleRate * 0.02)
      const rms = []
      for (let i = 0; i + win <= ch.length; i += win) {
        let sum = 0
        for (let j = 0; j < win; j++) sum += ch[i + j] * ch[i + j]
        rms.push(Math.sqrt(sum / win))
      }
      const peak = Math.max(...rms)
      const on = rms.map((v) => v > peak * 0.1)
      const segs = []
      let start = -1
      let quiet = 0
      on.forEach((v, i) => {
        if (v) {
          if (start < 0) start = i
          quiet = 0
        } else if (start >= 0 && ++quiet > 20) {
          segs.push([start * 0.02, (i - quiet + 1) * 0.02])
          start = -1
        }
      })
      if (start >= 0) segs.push([start * 0.02, b.duration])
      conchSegs = segs.filter(([x, y]) => y - x > 0.8)
      if (!conchSegs.length) conchSegs = [[0, b.duration]]
      conchBuf = b
    })
    .catch(() => {})
}
/** Play one blow (0, 1 or 2) of the real conch at time `s`. Returns false if the recording is not ready (use the synth). */
function conchSample(a, s, volume = 0.8, blow = 0) {
  if (!conchBuf) return false
  const [from, to] = conchSegs[Math.min(blow, conchSegs.length - 1)]
  const end = Math.min(conchBuf.duration, to + 0.35)
  const src = a.createBufferSource()
  const g = a.createGain()
  const w = a.createGain()
  src.buffer = conchBuf
  g.gain.setValueAtTime(volume, s)
  g.gain.setValueAtTime(volume, s + Math.max(0.05, end - from - 0.3))
  g.gain.linearRampToValueAtTime(0.0001, s + end - from)
  w.gain.value = 0.35
  src.connect(g)
  g.connect(master)
  g.connect(w).connect(reverb)
  src.start(s, Math.max(0, from - 0.02), end - from + 0.02)
  return true
}

// Real recording, if one was dropped into src/assets/sounds (bell.mp3 / .ogg / .wav / .m4a).
const SAMPLE = Object.values(import.meta.glob('../assets/sounds/bell.{mp3,ogg,wav,m4a}', { eager: true, query: '?url', import: 'default' }))[0]
let sampleBuf
let sampleLoading
function loadSample(a) {
  if (!SAMPLE || sampleBuf || sampleLoading) return
  sampleLoading = fetch(SAMPLE)
    .then((r) => r.arrayBuffer())
    .then((d) => a.decodeAudioData(d))
    .then((b) => (sampleBuf = b))
    .catch(() => {})
}

// Temple ghanta: a bright brass bell. FM with inharmonic ratios gives the metallic
// "tiiing"; the doubled voice beats slowly so it keeps shimmering as it fades.
// [carrier ratio, modulator ratio, peak index, decay seconds, level]
const GHANTA_VOICES = [
  [1, 2.76, 4, 2.6, 1],
  [2.4, 3.9, 2.5, 1.6, 0.5],
  [4.1, 5.4, 1.5, 0.9, 0.25],
]

function ghantaVoice(a, t, volume, F, long, sends) {
  const k = long ? 2.2 : 1
  GHANTA_VOICES.forEach(([cr, mr, idx, decay, level]) => {
    ;(cr === 1 ? [0, 2.2] : [0]).forEach((detune) => {
      const car = a.createOscillator()
      const mod = a.createOscillator()
      const dev = a.createGain()
      const amp = a.createGain()
      const d = decay * k
      car.frequency.value = F * cr + detune
      mod.frequency.value = F * mr
      dev.gain.setValueAtTime(idx * F * mr * 0.5, t)
      dev.gain.exponentialRampToValueAtTime(0.01 * F * mr, t + d * 0.5)
      mod.connect(dev).connect(car.frequency)
      amp.gain.setValueAtTime(0.0001, t)
      amp.gain.exponentialRampToValueAtTime(volume * level * (detune ? 0.55 : 1), t + 0.003)
      amp.gain.exponentialRampToValueAtTime(0.0001, t + d)
      car.connect(amp)
      sends.forEach((n) => amp.connect(n))
      car.start(t)
      mod.start(t)
      car.stop(t + d + 0.1)
      mod.stop(t + d + 0.1)
    })
  })
}

/** One strike of a temple bell. `F` is its pitch; `long` rings it out like a big brass gong-bell. */
export function playGhanta(volume = 0.18, F = 950, long = false) {
  try {
    const a = audio()
    const t = a.currentTime
    const send = a.createGain()
    send.gain.value = 0.3
    send.connect(reverb)
    loadSample(a)
    if (sampleBuf) {
      const src = a.createBufferSource()
      const g = a.createGain()
      src.buffer = sampleBuf
      src.playbackRate.value = F / 950
      g.gain.value = Math.min(1, volume * 2.5)
      src.connect(g)
      g.connect(master)
      g.connect(send)
      src.start(t)
      return
    }
    ghantaVoice(a, t, volume, F, long, [master, send])
  } catch {
    /* audio unavailable: stay silent */
  }
}

// Ambient temple sound: a hand-rung ghanta in quickening strokes, a deeper closing stroke,
// then quiet.
const timers = new Set()
let tolling = false
let round = 0

function later(fn, ms) {
  const id = setTimeout(() => {
    timers.delete(id)
    fn()
  }, ms)
  timers.add(id)
}

export function startTempleBells() {
  if (tolling) return
  tolling = true
  const ring = () => {
    if (!tolling) return
    round++
    let t = 300
    const strokes = 7 + ((Math.random() * 4) | 0)
    let gap = 620
    for (let i = 0; i < strokes; i++) {
      const f = 900 + Math.random() * 120
      const v = 0.12 + Math.random() * 0.08
      later(() => playGhanta(v, f), t)
      t += gap + (Math.random() - 0.5) * 90
      gap = Math.max(330, gap * 0.9) // the ringing quickens
    }
    later(() => playGhanta(0.2, 520, true), t + 500) // deeper closing stroke
    later(ring, t + 500 + 9000)
  }
  ring()
}

export function stopTempleBells() {
  tolling = false
  timers.forEach(clearTimeout)
  timers.clear()
}

// Soft high-altitude wind for the cloud realm.
let wind
export function startWind() {
  try {
    if (wind) return
    const a = audio()
    const len = a.sampleRate * 4
    const buf = a.createBuffer(1, len, a.sampleRate)
    const d = buf.getChannelData(0)
    let last = 0
    for (let i = 0; i < len; i++) {
      last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02 // brown-ish noise
      d[i] = last * 3.5
    }
    const src = a.createBufferSource()
    src.buffer = buf
    src.loop = true
    const f = a.createBiquadFilter()
    f.type = 'lowpass'
    f.frequency.value = 420
    const lfo = a.createOscillator()
    const lg = a.createGain()
    lfo.frequency.value = 0.08
    lg.gain.value = 180
    lfo.connect(lg).connect(f.frequency)
    const g = a.createGain()
    g.gain.setValueAtTime(0, a.currentTime)
    g.gain.linearRampToValueAtTime(0.5, a.currentTime + 3)
    src.connect(f).connect(g).connect(master)
    src.start()
    lfo.start()
    wind = { src, lfo, g }
  } catch {
    /* audio unavailable: stay silent */
  }
}

export function stopWind() {
  if (!wind || !ac) return
  const { src, lfo, g } = wind
  wind = null
  g.gain.cancelScheduledValues(ac.currentTime)
  g.gain.setTargetAtTime(0, ac.currentTime, 0.4)
  setTimeout(() => {
    src.stop()
    lfo.stop()
  }, 2000)
}

/** A great heavenly door swinging open: bolt, slow wooden groan, a deep boom as it stops,
 *  then a soft celestial chord blooming from the light behind it (~6 s). */
export function playDoorCreak() {
  try {
    const a = audio()
    const t = a.currentTime
    const dur = 2.3

    const noise = (secs, smooth) => {
      const b = a.createBuffer(1, Math.floor(a.sampleRate * secs), a.sampleRate)
      const d = b.getChannelData(0)
      let last = 0
      for (let i = 0; i < d.length; i++) {
        last = last * smooth + (Math.random() * 2 - 1) * (1 - smooth)
        d[i] = last * 4
      }
      const s = a.createBufferSource()
      s.buffer = b
      return s
    }
    const env = (g, pts) => {
      g.gain.setValueAtTime(0.0001, t)
      pts.forEach(([time, v]) => g.gain.linearRampToValueAtTime(Math.max(v, 0.0001), t + time))
    }

    // 1. iron bolt: a dull clunk
    const bolt = a.createOscillator()
    const bg = a.createGain()
    bolt.type = 'triangle'
    bolt.frequency.setValueAtTime(190, t)
    bolt.frequency.exponentialRampToValueAtTime(55, t + 0.25)
    bg.gain.setValueAtTime(0.0001, t)
    bg.gain.exponentialRampToValueAtTime(0.5, t + 0.01)
    bg.gain.exponentialRampToValueAtTime(0.0001, t + 0.35)
    bolt.connect(bg).connect(master)
    bolt.start(t)
    bolt.stop(t + 0.4)

    // 2. heavy timber dragging: low rumble
    const rum = noise(dur + 0.5, 0.97)
    const rf = a.createBiquadFilter()
    const rg = a.createGain()
    rf.type = 'lowpass'
    rf.frequency.value = 220
    env(rg, [[0.25, 0.05], [0.9, 0.9], [dur - 0.3, 0.7], [dur + 0.3, 0]])
    rum.connect(rf).connect(rg).connect(master)
    rum.start(t + 0.1)
    rum.stop(t + dur + 0.6)

    // 3. the groan of ancient hinges: a wavering low saw with a gritty band of noise
    const creak = a.createOscillator()
    const vib = a.createOscillator()
    const vg = a.createGain()
    const cf = a.createBiquadFilter()
    const cg = a.createGain()
    creak.type = 'sawtooth'
    creak.frequency.setValueAtTime(62, t)
    creak.frequency.linearRampToValueAtTime(96, t + dur * 0.6)
    creak.frequency.linearRampToValueAtTime(74, t + dur)
    vib.frequency.value = 7
    vg.gain.value = 4
    vib.connect(vg).connect(creak.frequency)
    cf.type = 'bandpass'
    cf.frequency.setValueAtTime(380, t)
    cf.frequency.linearRampToValueAtTime(760, t + dur * 0.6)
    cf.frequency.linearRampToValueAtTime(430, t + dur)
    cf.Q.value = 5
    env(cg, [[0.3, 0.05], [0.9, 0.2], [dur - 0.4, 0.15], [dur, 0]])
    creak.connect(cf).connect(cg).connect(master)
    const grit = noise(dur + 0.3, 0.6)
    const gf = a.createBiquadFilter()
    const gg = a.createGain()
    gf.type = 'bandpass'
    gf.frequency.value = 900
    gf.Q.value = 2
    env(gg, [[0.4, 0.03], [1.0, 0.1], [dur - 0.3, 0.08], [dur, 0]])
    grit.connect(gf).connect(gg).connect(master)
    creak.start(t + 0.1)
    vib.start(t + 0.1)
    grit.start(t + 0.1)
    creak.stop(t + dur + 0.1)
    vib.stop(t + dur + 0.1)
    grit.stop(t + dur + 0.4)

    // 4. the door meets the wall: a deep boom
    const boom = a.createOscillator()
    const mg = a.createGain()
    boom.type = 'sine'
    boom.frequency.setValueAtTime(95, t + dur)
    boom.frequency.exponentialRampToValueAtTime(34, t + dur + 0.9)
    mg.gain.setValueAtTime(0.0001, t + dur)
    mg.gain.exponentialRampToValueAtTime(0.9, t + dur + 0.02)
    mg.gain.exponentialRampToValueAtTime(0.0001, t + dur + 1.3)
    const send = a.createGain()
    send.gain.value = 0.35
    send.connect(reverb)
    boom.connect(mg)
    mg.connect(master)
    mg.connect(send)
    boom.start(t + dur)
    boom.stop(t + dur + 1.4)

    // 5. heaven's light behind it: a slow celestial chord with a long hall tail
    ;[523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
      const o = a.createOscillator()
      const g = a.createGain()
      const s0 = t + dur - 0.9 + i * 0.12
      o.type = 'sine'
      o.frequency.value = f
      g.gain.setValueAtTime(0.0001, s0)
      g.gain.linearRampToValueAtTime(0.05 / (1 + i * 0.35), s0 + 1.5)
      g.gain.exponentialRampToValueAtTime(0.0001, s0 + 5)
      o.connect(g)
      g.connect(master)
      g.connect(send)
      o.start(s0)
      o.stop(s0 + 5.1)
    })
  } catch {
    /* audio unavailable: stay silent */
  }
}

/* ---------------------------------------------------------------------------
 *  Door-opening music: a short piece (~7 s) for each deity, made of the
 *  instruments of that tradition instead of one shared creak.
 * ------------------------------------------------------------------------- */
const DOOR_SCALES = {
  bhairavi: [0, 1, 3, 5, 7, 8, 10],
  bhairav: [0, 1, 4, 5, 7, 8, 11],
  yaman: [0, 2, 4, 6, 7, 9, 11],
  bilawal: [0, 2, 4, 5, 7, 9, 11],
  malkauns: [0, 3, 5, 8, 10],
}

// root (Hz), raga, drone ratios, lead line [[scale degree, beats]...], percussion pattern (T thump, t tick, d high damaru pop), hits [[second, sound]...]
const DOOR_THEMES = {
  // Ma Kali: a deep drone, slow heavy drum, three tolling bells, a mournful Bhairavi line, the conch at the end
  kali: { root: 110, scale: 'bhairavi', drone: [1, 1.5, 2], lead: { inst: 'reed', notes: [[0, 1.5], [1, 1], [0, 1], [-2, 1.5], [0, 2.5]], beat: 0.55, vol: 0.05, at: 1.3 }, perc: { pat: 'T...t.T.', gap: 0.42, vol: 0.5, f0: 120, f1: 40 }, hits: [[0, 'ghanta'], [0.9, 'ghanta'], [1.8, 'ghanta'], [5.6, 'conch']] },
  // the new-age Kali: the same night, with a sitar and a shimmer of high sparks
  digitalkali: { root: 123.47, scale: 'bhairavi', drone: [1, 1.5, 2], sparkle: true, lead: { inst: 'pluck', notes: [[0, 0.5], [2, 0.5], [4, 0.5], [2, 0.5], [3, 1], [1, 1], [0, 2]], beat: 0.5, vol: 0.09, at: 0.6 }, perc: { pat: 'T.d.t.dd', gap: 0.26, vol: 0.4, f0: 130, f1: 48 }, hits: [[0, 'ghanta'], [5.8, 'conch']] },
  // Ma Durga: the dhak drums of Durga Puja, a conch, a bright and majestic line
  durga: { root: 146.83, scale: 'bhairav', drone: [1, 1.5, 2], lead: { inst: 'reed', notes: [[0, 1], [2, 1], [4, 1.5], [3, 0.5], [2, 1], [4, 2]], beat: 0.5, vol: 0.05, at: 1.5 }, perc: { pat: 'Ttt.Tt.tTtt.T.t.', gap: 0.155, vol: 0.5, f0: 190, f1: 70, tick: 0.7 }, hits: [[0, 'conch'], [0.3, 'ghanta'], [5.4, 'ghanta'], [5.7, 'conch']] },
  // Shiva: the damaru rolling, an Om drone, a slow flute, a single bell
  shiva: { root: 73.42, scale: 'bhairav', drone: [1, 2, 3], lead: { inst: 'flute', notes: [[0, 2], [2, 1.5], [4, 2], [2, 1.5]], beat: 0.6, vol: 0.07, at: 1.6 }, perc: { pat: 'dddddd..d.d.dddd', gap: 0.075, vol: 0.5 }, hits: [[0.2, 'ghanta'], [6, 'conch']] },
  // the Shiva linga: the damaru, a deep Om, a veena in Malkauns and bell-drops like water
  shivalinga: { root: 65.41, scale: 'malkauns', drone: [1, 2, 3], lead: { inst: 'pluck', notes: [[0, 1], [2, 1], [3, 1.5], [2, 0.5], [1, 1], [0, 2]], beat: 0.62, vol: 0.09, at: 1.2 }, perc: { pat: 'dddd....d.d.....', gap: 0.08, vol: 0.4 }, hits: [[0.1, 'bell'], [2.2, 'drop'], [3.4, 'drop'], [4.3, 'drop'], [5.6, 'bell']] },
  // Ganesha: a glad, rising Bilawal on the veena, a light mridangam, conch and bell to open
  ganesha: { root: 196, scale: 'bilawal', drone: [1, 1.5, 2], lead: { inst: 'pluck', notes: [[0, 0.5], [1, 0.5], [2, 0.5], [4, 0.5], [2, 0.5], [4, 0.5], [5, 1], [4, 0.5], [2, 0.5], [0, 2]], beat: 0.42, vol: 0.09, at: 0.9 }, perc: { pat: 'Tt.tT.t.', gap: 0.2, vol: 0.4, f0: 200, f1: 95, tick: 0.6 }, hits: [[0, 'conch'], [0.2, 'bell'], [6.1, 'bell']] },
  // Jagannath: the long conch of Puri, great gong-bells, the mardala drum, a calm Yaman
  jagannath: { root: 130.81, scale: 'yaman', drone: [1, 1.5, 2], lead: { inst: 'reed', notes: [[0, 1.5], [2, 1], [4, 1.5], [6, 1], [4, 1], [2, 1], [0, 2]], beat: 0.55, vol: 0.045, at: 1.6 }, perc: { pat: 'T..t.T.t', gap: 0.36, vol: 0.45, f0: 110, f1: 70, tick: 0.5 }, hits: [[0, 'conch'], [1.9, 'gong'], [4.2, 'gong'], [5.3, 'conch']] },
  // Radha Krishna: the flute of the grove, little ankle-bells, soft kartal
  radhakrishna: { root: 293.66, scale: 'yaman', drone: [1, 1.5], lead: { inst: 'flute', notes: [[0, 0.75], [2, 0.5], [4, 0.75], [5, 0.5], [4, 0.5], [2, 0.5], [3, 0.5], [2, 0.5], [0, 2]], beat: 0.42, vol: 0.09, at: 0.4 }, perc: { pat: 't.t.tt.t', gap: 0.24, vol: 0.2, tick: 1 }, hits: [[0.1, 'nupur'], [1.4, 'nupur'], [3.2, 'nupur'], [5, 'nupur'], [6.2, 'bell']] },
  // Chaitanya: a fast khol and kartal kirtan, a plain joyful harmonium tune, a conch to close
  chaitanya: { root: 174.61, scale: 'bilawal', drone: [1, 1.5, 2], lead: { inst: 'reed', notes: [[0, 0.5], [0, 0.5], [2, 0.5], [2, 0.5], [4, 0.5], [4, 0.5], [2, 1], [0, 0.5], [1, 0.5], [2, 1], [0, 1.5]], beat: 0.33, vol: 0.05, at: 0.3 }, perc: { pat: 'T.tT.tt.', gap: 0.165, vol: 0.45, f0: 140, f1: 75, tick: 1 }, hits: [[6, 'conch']] },
  // Sri Sri Ram Thakur: a hushed harmonium, slow kartal, one small bell
  ramthakur: { root: 130.81, scale: 'bhairavi', drone: [1, 1.5, 2, 3], lead: { inst: 'reed', notes: [[0, 2], [2, 1.5], [1, 1.5], [0, 3]], beat: 0.7, vol: 0.035, at: 1.2 }, perc: { pat: 't...t...', gap: 0.5, vol: 0.14, tick: 1 }, hits: [[0.3, 'bell'], [4.5, 'bell']] },
  // Hanuman: a fast martial dhol, conch and bell, a bold rising Bhairav
  hanuman: { root: 164.81, scale: 'bhairav', drone: [1, 1.5, 2], lead: { inst: 'reed', notes: [[0, 0.5], [0, 0.5], [2, 0.5], [4, 1], [4, 0.5], [5, 0.5], [4, 0.5], [2, 0.5], [4, 2]], beat: 0.34, vol: 0.05, at: 0.9 }, perc: { pat: 'T.tTt.Tt', gap: 0.14, vol: 0.55, f0: 170, f1: 60, tick: 0.8 }, hits: [[0, 'conch'], [0.2, 'ghanta'], [5.8, 'ghanta']] },
  // Narasimha: a low horn and a roar, heavy slow drums
  narasimha: { root: 82.41, scale: 'bhairav', drone: [1, 1.5], roar: 1.1, lead: null, perc: { pat: 'T..T....', gap: 0.38, vol: 0.7, f0: 100, f1: 34 }, hits: [[0, 'conch'], [3.4, 'gong'], [6, 'conch']] },
  // Venkateswara: the nadaswaram and tavil of Tirupati, temple bells, Suprabhatam's rising Bhairav
  venkateswara: { root: 233.08, scale: 'bhairav', drone: [1, 1.5, 2], lead: { inst: 'nadaswaram', notes: [[0, 1], [1, 0.5], [2, 1], [4, 1.5], [3, 0.5], [2, 1], [4, 2]], beat: 0.45, vol: 0.05, at: 0.8 }, perc: { pat: 'T.tt.T.t', gap: 0.17, vol: 0.4, f0: 210, f1: 90, tick: 0.9 }, hits: [[0, 'bell'], [0.6, 'bell'], [1.2, 'bell'], [6, 'bell']] },
  // Saraswati: a gentle veena and a flute in Yaman, the softest of bells
  saraswati: { root: 261.63, scale: 'yaman', drone: [1, 1.5], lead: { inst: 'pluck', notes: [[0, 1], [2, 0.5], [4, 0.5], [6, 1], [4, 0.5], [2, 0.5], [3, 1], [1, 1], [0, 2]], beat: 0.5, vol: 0.09, at: 0.6 }, perc: null, hits: [[0.1, 'nupur'], [2.5, 'bell'], [5.6, 'nupur']] },
  // Vishnu: the deep conch, slow temple bells, a steady Bilawal on the reed
  vishnu: { root: 146.83, scale: 'bilawal', drone: [1, 1.5, 2], lead: { inst: 'reed', notes: [[0, 1.5], [2, 1], [4, 1.5], [2, 1], [1, 1], [0, 2.5]], beat: 0.55, vol: 0.045, at: 1.6 }, perc: { pat: 't...T...', gap: 0.5, vol: 0.3, f0: 120, f1: 60, tick: 0.5 }, hits: [[0, 'conch'], [2.2, 'bell'], [3.6, 'bell'], [5.5, 'conch']] },
  // Lakshmi: a warm sitar, falling coin-like chimes
  lakshmi: { root: 220, scale: 'bilawal', drone: [1, 1.5, 2], lead: { inst: 'pluck', notes: [[0, 0.5], [2, 0.5], [4, 1], [5, 0.5], [4, 0.5], [2, 1], [0, 2]], beat: 0.48, vol: 0.09, at: 0.5 }, perc: { pat: 'T...t...', gap: 0.4, vol: 0.2, f0: 130, f1: 70, tick: 0.8 }, hits: [[0, 'bell'], [1.6, 'drop'], [2.3, 'drop'], [2.9, 'drop'], [3.4, 'drop'], [3.8, 'drop'], [6, 'bell']] },
  // Kartikeya: a war-drum and a conch, a lively Bhairav
  kartikeya: { root: 174.61, scale: 'bhairav', drone: [1, 1.5, 2], lead: { inst: 'reed', notes: [[0, 0.5], [2, 0.5], [4, 1], [5, 0.5], [4, 0.5], [2, 0.5], [4, 2]], beat: 0.36, vol: 0.05, at: 0.8 }, perc: { pat: 'Tt.tTt.t', gap: 0.15, vol: 0.5, f0: 180, f1: 65, tick: 0.8 }, hits: [[0, 'conch'], [5.7, 'ghanta']] },
  // Manasa: the snake-charmer's pungi in a serpentine scale, a small drum and a rattle
  manasa: { root: 196, scale: 'bhairav', drone: [1, 1.5], lead: { inst: 'pungi', notes: [[0, 0.5], [1, 0.5], [0, 0.5], [-1, 0.5], [0, 1], [1, 0.5], [2, 0.5], [1, 0.5], [0, 0.5], [-1, 0.5], [0, 2]], beat: 0.36, vol: 0.06, at: 0.4 }, perc: { pat: 'T.t.tt.t', gap: 0.22, vol: 0.3, f0: 160, f1: 80, tick: 1 }, hits: [[6.1, 'bell']] },
}

let noiseBuf
function noiseSource(a) {
  if (!noiseBuf) {
    noiseBuf = a.createBuffer(1, a.sampleRate * 2, a.sampleRate)
    const d = noiseBuf.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  }
  const s = a.createBufferSource()
  s.buffer = noiseBuf
  s.loop = true
  return s
}

function doorMusic(a, t, th, T) {
  const send = a.createGain()
  send.gain.value = 1
  send.connect(reverb)
  // play a node through the master, with `wet` of it sent into the hall echo
  const out = (n, wet = 0.4) => {
    n.connect(master)
    if (wet) {
      const w = a.createGain()
      w.gain.value = wet
      n.connect(w).connect(send)
    }
  }
  const sc = DOOR_SCALES[th.scale]
  const freq = (deg) => {
    const n = sc.length
    return th.root * Math.pow(2, (sc[((deg % n) + n) % n] + 12 * Math.floor(deg / n)) / 12)
  }

  // one sounding note: shape 'pluck' (sharp, then dies) or 'hold' (breathes in, holds, lets go)
  const voice = ({ f, s, d, type = 'sine', vol, shape = 'hold', att = 0.06, lp, bp, vib, wet = 0.4 }) => {
    const o = a.createOscillator()
    const g = a.createGain()
    o.type = type
    o.frequency.setValueAtTime(f, s)
    let node = o
    if (lp) {
      const fl = a.createBiquadFilter()
      fl.type = 'lowpass'
      fl.frequency.setValueAtTime(lp[0], s)
      fl.frequency.exponentialRampToValueAtTime(lp[1], s + d)
      node.connect(fl)
      node = fl
    }
    if (bp) {
      const fb = a.createBiquadFilter()
      fb.type = 'bandpass'
      fb.frequency.value = bp[0]
      fb.Q.value = bp[1]
      node.connect(fb)
      node = fb
    }
    if (vib) {
      const l = a.createOscillator()
      const lg = a.createGain()
      l.frequency.value = vib[0]
      lg.gain.value = vib[1]
      l.connect(lg).connect(o.frequency)
      l.start(s)
      l.stop(s + d + 0.1)
    }
    g.gain.setValueAtTime(0.0001, s)
    if (shape === 'pluck') {
      g.gain.exponentialRampToValueAtTime(vol, s + 0.008)
      g.gain.exponentialRampToValueAtTime(0.0001, s + d)
    } else {
      g.gain.linearRampToValueAtTime(vol, s + Math.min(att, d * 0.4))
      g.gain.setValueAtTime(vol, s + Math.max(att, d - 0.12))
      g.gain.linearRampToValueAtTime(0.0001, s + d)
    }
    node.connect(g)
    o.start(s)
    o.stop(s + d + 0.05)
    out(g, wet)
  }

  const thump = (s, vol, f0 = 150, f1 = 50, dec = 0.32) => {
    const o = a.createOscillator()
    const g = a.createGain()
    o.frequency.setValueAtTime(f0, s)
    o.frequency.exponentialRampToValueAtTime(f1, s + dec * 0.8)
    g.gain.setValueAtTime(0.0001, s)
    g.gain.exponentialRampToValueAtTime(vol, s + 0.006)
    g.gain.exponentialRampToValueAtTime(0.0001, s + dec)
    o.connect(g)
    o.start(s)
    o.stop(s + dec + 0.05)
    out(g, 0.25)
  }
  const tick = (s, vol, hp = 3200, dec = 0.05) => {
    const n = noiseSource(a)
    const f = a.createBiquadFilter()
    const g = a.createGain()
    f.type = 'highpass'
    f.frequency.value = hp
    g.gain.setValueAtTime(0.0001, s)
    g.gain.exponentialRampToValueAtTime(vol, s + 0.002)
    g.gain.exponentialRampToValueAtTime(0.0001, s + dec)
    n.connect(f).connect(g)
    n.start(s, Math.random())
    n.stop(s + dec + 0.05)
    out(g, 0.2)
  }
  // a small damaru pop: a quick pitched tap
  const pop = (s, vol, f = 430) => {
    const o = a.createOscillator()
    const g = a.createGain()
    o.type = 'triangle'
    o.frequency.setValueAtTime(f * 1.25, s)
    o.frequency.exponentialRampToValueAtTime(f, s + 0.04)
    g.gain.setValueAtTime(0.0001, s)
    g.gain.exponentialRampToValueAtTime(vol, s + 0.003)
    g.gain.exponentialRampToValueAtTime(0.0001, s + 0.09)
    o.connect(g)
    o.start(s)
    o.stop(s + 0.12)
    out(g, 0.3)
  }
  const bellAt = (s, F, vol, dec) =>
    BELL_PARTIALS.forEach(([mult, loud, d]) => {
      const o = a.createOscillator()
      const g = a.createGain()
      o.frequency.value = F * mult
      g.gain.setValueAtTime(vol * loud, s)
      g.gain.exponentialRampToValueAtTime(0.0001, s + d * dec)
      o.connect(g)
      o.start(s)
      o.stop(s + d * dec + 0.05)
      out(g, 0.5)
    })
  const conchAt = (s, d = 3) => {
    if (conchSample(a, s, 0.85)) return
    const fl = a.createBiquadFilter()
    const g = a.createGain()
    fl.type = 'lowpass'
    fl.frequency.setValueAtTime(350, s)
    fl.frequency.linearRampToValueAtTime(1300, s + d * 0.27)
    fl.frequency.linearRampToValueAtTime(500, s + d)
    g.gain.setValueAtTime(0, s)
    g.gain.linearRampToValueAtTime(0.13, s + d * 0.16)
    g.gain.setValueAtTime(0.13, s + d * 0.7)
    g.gain.linearRampToValueAtTime(0, s + d)
    ;[1, 1.004, 2].forEach((m) => {
      const o = a.createOscillator()
      o.type = m === 2 ? 'sine' : 'sawtooth'
      o.frequency.setValueAtTime(215 * m, s)
      o.frequency.linearRampToValueAtTime(294 * m, s + d * 0.22)
      o.frequency.setValueAtTime(294 * m, s + d * 0.72)
      o.frequency.linearRampToValueAtTime(240 * m, s + d)
      o.connect(fl)
      o.start(s)
      o.stop(s + d + 0.1)
    })
    fl.connect(g)
    out(g, 0.5)
  }

  // the drone (tanpura / harmonium bed)
  th.drone.forEach((r, i) => {
    voice({ f: th.root * 0.5 * r, s: t, d: T + 0.6, type: 'sawtooth', vol: 0.028 / (1 + i * 0.4), att: 1.4, lp: [420, 380], wet: 0.5 })
  })

  // the lead line
  const L = th.lead
  if (L) {
    let s = t + L.at
    L.notes.forEach(([deg, beats], i) => {
      const d = beats * L.beat
      const f = freq(deg)
      const last = i === L.notes.length - 1
      const len = last ? d + 0.8 : d
      if (L.inst === 'pluck') voice({ f, s, d: len + 0.5, type: 'sawtooth', vol: L.vol, shape: 'pluck', lp: [3600, 500], wet: 0.45 })
      else if (L.inst === 'flute') voice({ f: f * 2, s, d: len, type: 'sine', vol: L.vol, att: 0.09, vib: [5.2, f * 0.012], wet: 0.5 })
      else if (L.inst === 'nadaswaram') voice({ f: f * 2, s, d: len, type: 'sawtooth', vol: L.vol, att: 0.04, bp: [f * 5, 1.6], vib: [5, f * 0.01], wet: 0.45 })
      else if (L.inst === 'pungi') voice({ f: f * 2, s, d: len, type: 'square', vol: L.vol * 0.7, att: 0.03, bp: [f * 4.2, 2.2], vib: [6.5, f * 0.02], wet: 0.3 })
      else voice({ f: f * 2, s, d: len, type: 'sawtooth', vol: L.vol, att: 0.07, lp: [1700, 1100], vib: [5, f * 0.006], wet: 0.5 }) // reed / harmonium
      s += d
    })
  }

  // percussion, looping its pattern
  const P = th.perc
  if (P) {
    const start = t + 0.25
    let step = 0
    for (let s = start; s < t + T - 0.2; s += P.gap, step++) {
      const c = P.pat[step % P.pat.length]
      const fade = Math.min(1, (s - start) / 0.8 + 0.3) * Math.min(1, (t + T - s) / 0.6)
      if (c === 'T') {
        thump(s, P.vol * fade, P.f0, P.f1)
        if (P.tick) tick(s, 0.1 * P.tick * fade)
      } else if (c === 't') tick(s, 0.14 * (P.tick ?? 0.7) * fade, 4200, 0.04)
      else if (c === 'd') pop(s, P.vol * 0.35 * fade, step % 2 ? 470 : 390)
    }
  }

  // narasimha's roar: a low horn with a growl of noise
  if (th.roar) {
    const s = t + 0.6
    voice({ f: 68, s, d: 3.4, type: 'sawtooth', vol: 0.09, att: 1.2, lp: [300, 160], wet: 0.6 })
    const n = noiseSource(a)
    const f = a.createBiquadFilter()
    const g = a.createGain()
    f.type = 'bandpass'
    f.frequency.value = 420
    f.Q.value = 1.2
    g.gain.setValueAtTime(0.0001, s)
    g.gain.linearRampToValueAtTime(0.12, s + 1.2)
    g.gain.linearRampToValueAtTime(0.0001, s + 3.2)
    n.connect(f).connect(g)
    n.start(s)
    n.stop(s + 3.3)
    out(g, 0.5)
  }

  // glints for the new-age Kali
  if (th.sparkle) {
    for (let i = 0; i < 16; i++) {
      voice({ f: freq(7 + [0, 2, 3, 5, 4, 2][i % 6]) * 2, s: t + 0.8 + i * 0.33, d: 0.6, type: 'sine', vol: 0.025, shape: 'pluck', wet: 0.7 })
    }
  }

  // bells, conch, gongs
  th.hits.forEach(([at, kind]) => {
    const s = t + at
    if (kind === 'conch') conchAt(s, 3)
    else if (kind === 'ghanta') bellAt(s, 760, 0.07, 1.2)
    else if (kind === 'bell') bellAt(s, 620, 0.06, 1.1)
    else if (kind === 'gong') bellAt(s, 180, 0.1, 2.2)
    else if (kind === 'drop') bellAt(s, 1250 + (at % 3) * 220, 0.03, 0.5)
    else if (kind === 'nupur') [0, 0.07, 0.13].forEach((o, i) => bellAt(s + o, 1750 + i * 260, 0.02, 0.3))
  })
}

/** The music of a deity's door opening. `godId` picks the piece; an unknown door keeps the old wooden creak. */
export function playDoorOpen(godId) {
  const th = DOOR_THEMES[godId]
  if (!th) return playDoorCreak()
  try {
    const a = audio()
    doorMusic(a, a.currentTime, th, 7)
  } catch {
    /* audio unavailable: stay silent */
  }
}

export function playConch() {
  try {
    const a = audio()
    const t = a.currentTime
    if (conchSample(a, t, 0.9)) return
    const gain = a.createGain()
    const filter = a.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(350, t)
    filter.frequency.linearRampToValueAtTime(1300, t + 1)
    filter.frequency.linearRampToValueAtTime(500, t + 3.6)
    gain.gain.setValueAtTime(0, t)
    gain.gain.linearRampToValueAtTime(0.16, t + 0.6)
    gain.gain.setValueAtTime(0.16, t + 2.6)
    gain.gain.linearRampToValueAtTime(0, t + 3.7)
    ;[1, 1.004, 2].forEach((mult) => {
      const osc = a.createOscillator()
      osc.type = mult === 2 ? 'sine' : 'sawtooth'
      osc.frequency.setValueAtTime(215 * mult, t)
      osc.frequency.linearRampToValueAtTime(294 * mult, t + 0.8)
      osc.frequency.setValueAtTime(294 * mult, t + 2.7)
      osc.frequency.linearRampToValueAtTime(240 * mult, t + 3.7)
      osc.connect(filter)
      osc.start(t)
      osc.stop(t + 3.8)
    })
    filter.connect(gain).connect(master)
  } catch {
    /* audio unavailable: stay silent */
  }
}

/** The sound of the pujari arriving: a warm singing-bowl strike, then three soft rising chimes. */
export function playPujaStart() {
  try {
    const a = audio()
    const t = a.currentTime
    const send = a.createGain()
    send.gain.value = 0.5
    send.connect(reverb)
    const tone = (freq, start, vol, decay, beat = 0) => {
      ;[0, beat].forEach((detune, k) => {
        if (k && !beat) return
        const o = a.createOscillator()
        const g = a.createGain()
        o.type = 'sine'
        o.frequency.value = freq + detune
        g.gain.setValueAtTime(0, t + start)
        g.gain.linearRampToValueAtTime(vol, t + start + 0.012)
        g.gain.exponentialRampToValueAtTime(0.0001, t + start + decay)
        o.connect(g)
        g.connect(master)
        g.connect(send)
        o.start(t + start)
        o.stop(t + start + decay + 0.1)
      })
    }
    // the bowl: a deep fundamental with two overtones; the slight detune makes it softly "sing"
    tone(196, 0, 0.1, 5, 1.6)
    tone(196 * 2.71, 0, 0.04, 3, 2.1)
    tone(196 * 5.4, 0, 0.015, 1.6)
    // the chimes: a gentle rising run, like small brass bells
    ;[784, 988, 1175].forEach((f, i) => tone(f, 0.9 + i * 0.42, 0.045, 2.2))
  } catch {
    /* audio unavailable: stay silent */
  }
}

/** A low, slow chanted "Om": a few warm voices, an "o" vowel that closes to a humming "m". */
export function playOm(volume = 0.1, seconds = 6) {
  try {
    const a = audio()
    const t = a.currentTime
    const end = t + seconds
    const send = a.createGain()
    send.gain.value = 0.45
    send.connect(reverb)
    const out = a.createGain()
    out.gain.setValueAtTime(0.0001, t)
    out.gain.exponentialRampToValueAtTime(volume, t + 0.9)
    out.gain.setValueAtTime(volume, end - 1.8)
    out.gain.exponentialRampToValueAtTime(0.0001, end)
    out.connect(master)
    out.connect(send)
    // two formants: "o" (about 500 and 900 Hz) closing to "m" (about 250 and 400 Hz)
    const formant = (f0, f1, q, level) => {
      const f = a.createBiquadFilter()
      f.type = 'bandpass'
      f.Q.value = q
      f.frequency.setValueAtTime(f0, t)
      f.frequency.setValueAtTime(f0, t + seconds * 0.45)
      f.frequency.exponentialRampToValueAtTime(f1, t + seconds * 0.7)
      const g = a.createGain()
      g.gain.value = level
      f.connect(g).connect(out)
      return f
    }
    const f1 = formant(520, 260, 5, 1)
    const f2 = formant(920, 420, 7, 0.55)
    const sub = a.createGain() // a soft hum underneath
    sub.gain.value = 0.5
    sub.connect(out)
    ;[[130.8, 1], [131.6, 0.8], [196, 0.35], [65.4, 0.6]].forEach(([hz, lv]) => {
      const o = a.createOscillator()
      o.type = 'sawtooth'
      o.frequency.value = hz
      const lfo = a.createOscillator()
      const lg = a.createGain()
      lfo.frequency.value = 4.6
      lg.gain.value = hz * 0.006
      lfo.connect(lg).connect(o.frequency)
      const g = a.createGain()
      g.gain.value = lv * 0.4
      o.connect(g)
      g.connect(f1)
      g.connect(f2)
      if (hz < 100) o.connect(sub)
      o.start(t)
      lfo.start(t)
      o.stop(end)
      lfo.stop(end)
    })
  } catch {
    /* audio unavailable: stay silent */
  }
}

/** A wick catching light: a soft "fff" of air and a few tiny crackles. */
export function playIgnite(volume = 0.1) {
  try {
    const a = audio()
    const t = a.currentTime
    const len = Math.floor(a.sampleRate * 0.6)
    const buf = a.createBuffer(1, len, a.sampleRate)
    const d = buf.getChannelData(0)
    for (let i = 0; i < len; i++) {
      const k = i / len
      const crackle = Math.random() < 0.012 * (1 - k) ? (Math.random() * 2 - 1) * 2.2 : 0
      d[i] = ((Math.random() * 2 - 1) * Math.sin(Math.PI * Math.min(1, k * 1.6)) * 0.5 + crackle) * (1 - k)
    }
    const src = a.createBufferSource()
    src.buffer = buf
    const f = a.createBiquadFilter()
    f.type = 'bandpass'
    f.Q.value = 0.9
    f.frequency.setValueAtTime(900, t)
    f.frequency.exponentialRampToValueAtTime(3200, t + 0.45)
    const g = a.createGain()
    g.gain.value = volume
    src.connect(f).connect(g).connect(master)
    src.start(t)
  } catch {
    /* audio unavailable: stay silent */
  }
}

// ---------- spoken chants (the browser's own text-to-speech; nothing is sent anywhere) ----------
const hasSpeech = () => typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined'
// a soft shruti (drone on Sa and Pa) that sounds under the chanting, like a tanpura
let drone = null
function startDrone() {
  if (drone || muted) return
  try {
    const a = audio()
    const t = a.currentTime
    const out = a.createGain()
    out.gain.setValueAtTime(0.0001, t)
    out.gain.exponentialRampToValueAtTime(0.045, t + 1.5)
    out.connect(master)
    const send = a.createGain()
    send.gain.value = 0.6
    out.connect(send)
    send.connect(reverb)
    const oscs = [[98, 'triangle', 1], [147, 'triangle', 0.6], [196, 'sine', 0.5], [98.4, 'sawtooth', 0.12]].map(([f, type, lv]) => {
      const o = a.createOscillator()
      o.type = type
      o.frequency.value = f
      const g = a.createGain()
      g.gain.value = lv
      const lp = a.createBiquadFilter()
      lp.type = 'lowpass'
      lp.frequency.value = 700
      o.connect(g).connect(lp).connect(out)
      o.start(t)
      return o
    })
    drone = { out, oscs }
  } catch {
    /* audio unavailable */
  }
}
function stopDrone() {
  if (!drone) return
  const { out, oscs } = drone
  drone = null
  try {
    const t = out.context.currentTime
    out.gain.cancelScheduledValues(t)
    out.gain.setValueAtTime(Math.max(out.gain.value, 0.0001), t)
    out.gain.exponentialRampToValueAtTime(0.0001, t + 1.6)
    oscs.forEach((o) => o.stop(t + 1.7))
  } catch {
    /* already stopped */
  }
}
let session = 0
let current = null // the recording that is playing right now

/** Play one recording to its end. */
function playUrl(url, volume) {
  return new Promise((resolve) => {
    const el = new Audio(url)
    current = el
    el.volume = volume
    el.muted = muted // recordings play outside Web Audio, so the mute switch has to reach them here
    el.onended = el.onerror = () => resolve()
    el.play().catch(() => resolve())
  })
}

/** Say one verse; resolves when it has been said in full. If the verse has a name, that is announced first:
 *  from recordings in the same male Bengali voice when every word is available, else with the device's voice. */
async function sayOne(item, rate, volume) {
  if (item.nameClips?.length) {
    const mine = session
    for (const { url, gap } of item.nameClips) {
      if (mine !== session) return
      await playUrl(url, volume)
      await new Promise((r) => setTimeout(r, gap))
    }
  }
  if (item.urls?.length) {
    // a verse made of several recordings (each deity's name in turn), in the same voice
    const mine = session
    for (const url of item.urls) {
      if (mine !== session) return
      await playUrl(url, volume)
      await new Promise((r) => setTimeout(r, 350))
    }
    return
  }
  return sayVerse(item, rate, volume)
}
function sayVerse({ url }, rate, volume) {
  return new Promise((resolve) => {
    if (!url) return setTimeout(resolve, 3000) // no recording of this verse: it is only shown, never spoken by a device voice
    playUrl(url, volume).then(resolve)
  })
}

/**
 * Chant verses one after another, each in full, over a soft drone, and resolve true when the last one ends
 * (false if stopChant() cut it short). Plays only recordings (one male Bengali voice); a verse without one is shown but not spoken.
 * onItem(item) is called as each verse begins.
 */
export async function chantSequence(items, { rate = 0.55, volume = 1, onItem } = {}) {
  const mine = ++session
  if (muted) return false
  startDrone()
  for (const item of items) {
    if (mine !== session) return false
    onItem?.(item)
    await sayOne(item, rate, volume)
    if (mine !== session) return false
    await new Promise((r) => setTimeout(r, 900)) // a breath between verses
  }
  if (mine === session) setTimeout(() => mine === session && stopDrone(), 600)
  return mine === session
}
export function stopChant() {
  session++
  if (hasSpeech()) window.speechSynthesis.cancel()
  if (current) current.pause()
  current = null
  stopDrone()
}

/** A coin dropped through the slot of the donation box: a bright "tink", two small bounces, and a hollow rattle of the box. */
export function playCoinDrop(volume = 0.16) {
  try {
    const a = audio()
    const t0 = a.currentTime
    const ping = (t, f, vol, dur) => {
      // a coin is a few inharmonic partials that die away quickly
      for (const [m, v] of [[1, 1], [2.76, 0.6], [5.4, 0.3], [8.9, 0.15]]) {
        const o = a.createOscillator()
        const g = a.createGain()
        o.type = 'sine'
        o.frequency.value = f * m
        g.gain.setValueAtTime(0.0001, t)
        g.gain.exponentialRampToValueAtTime(vol * v, t + 0.003)
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur / m ** 0.5)
        o.connect(g).connect(master)
        o.start(t)
        o.stop(t + dur + 0.05)
      }
    }
    ping(t0, 3100, volume, 0.35)
    ping(t0 + 0.13, 3500, volume * 0.6, 0.25)
    ping(t0 + 0.21, 3300, volume * 0.35, 0.2)
    // inside the box: the coin lands on other coins (a short metallic hiss) and the tin body rings low
    const len = Math.floor(a.sampleRate * 0.25)
    const buf = a.createBuffer(1, len, a.sampleRate)
    const d = buf.getChannelData(0)
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3
    const src = a.createBufferSource()
    src.buffer = buf
    const f = a.createBiquadFilter()
    f.type = 'highpass'
    f.frequency.value = 5000
    const g = a.createGain()
    g.gain.value = volume * 0.8
    src.connect(f).connect(g).connect(master)
    src.start(t0 + 0.34)
    ping(t0 + 0.34, 520, volume * 0.5, 0.45)
  } catch {
    /* audio unavailable: stay silent */
  }
}
