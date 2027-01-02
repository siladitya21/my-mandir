import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { IMG_H, IMG_W, TIERS, WORLD, buildAllRooms, buildRooms } from '../engine/rooms'
import { Darshan, RoomCard } from './Darshan'
import { getRole } from '../engine/account'
import { WEATHER, weatherAt } from '../engine/weather'
import { cachedLocalWeather, requestLocalWeather, resetLocalWeather } from '../engine/realWeather'
import DoorView, { garlandPic, pic } from './DoorView'
import { DOOR_DECOR } from '../data/doorDecor'
import Flame, { FlameDefs } from './Flame'
import RoomInside from './RoomInside'
import { portraitOf } from '../data/portraits'
import { playBell, playConch, playDoorOpen, playGhanta, startTempleBells, stopTempleBells } from '../engine/audio'
import palaceImg from '../assets/palace/palace-cut.webp'
import { skyPaint } from '../engine/skyPaint'
const skyPlates = import.meta.glob('../assets/palace/sky/*.jpg', { eager: true, query: '?url', import: 'default' })
// the colour each sky plate fades to at its bottom edge (used to carry it below the picture)
const PLATE_TOP = { clear: '#0071da', partly: '#539dea', overcast: '#bdcadb', rain: '#b7c8dd', monsoon: '#577a9c', storm: '#284a64', fog: '#dae1ec', haze: '#98bfdd' }
const PLATE_BOTTOM = { clear: '#b2dafb', partly: '#acd8fa', overcast: '#bfd0de', rain: '#c1d5e3', monsoon: '#96b2c6', storm: '#2b516a', fog: '#e0e5eb', haze: '#ead1a7' }
const STAR_SHOW = { clear: 1, partly: 0.7, haze: 0.8 } // how much of the night stars and moon each sky lets through
const PLATE_NIGHT = { clear: 0, partly: 0.6, haze: 0.8 } // how much of the photo sky stays at night (the rest is the painted night sky)

// the stars and clouds of the painted sky (fixed, so they do not jump about)
const STARS = Array.from({ length: 90 }, (_, i) => {
  const r = (n) => { const x = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return x - Math.floor(x) }
  return { x: r(1) * 2672 - 500, y: r(2) * 470, r: 0.6 + r(3) * 1.4, d: 2 + r(4) * 4, k: i % 4 === 0 }
})

// small pictures that explain how to get around (for the room guide)
const HELP_STEPS = [
  ['Drag to look around', 'টেনে দেখুন', <path key="a" d="M12 20v-8m0 0V7a1.6 1.6 0 0 1 3.2 0v5m0 0V9a1.6 1.6 0 0 1 3.2 0v5m0 0v-2a1.6 1.6 0 0 1 3.2 0v5c0 4-2.5 6-6 6h-1c-2.5 0-4-1-5.2-3L8 16.5a1.7 1.7 0 0 1 2.6-2L12 16" />],
  ['Tap a window or the door', 'জানালা বা দরজা ছুঁয়ে ঢুকুন', <g key="c"><path d="M7 26V11a7 7 0 0 1 14 0v15z" /><path d="M14 11v15M21 19h3" /></g>],
  ['Light its lamp', 'প্রদীপ জ্বালান', <g key="d"><path d="M14 4c4 5 5 8 0 12-5-4-4-7 0-12z" /><path d="M7 22h14M9 22c0 4 2 5 5 5s5-1 5-5" /></g>],
]
function HelpStrip() {
  return (
    <div className="mt-2 grid grid-cols-3 gap-1.5" role="list" aria-label="How to move around">
      {HELP_STEPS.map(([en, bn, icon]) => (
        <div key={en} role="listitem" className="flex flex-col items-center gap-1 rounded-xl bg-black/30 px-1 py-2 text-center">
          <svg viewBox="0 0 28 28" className="size-9 text-gold" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icon}</svg>
          <span className="text-[10.5px] leading-tight">{en}</span>
          <span className="text-[10px] leading-tight opacity-65">{bn}</span>
        </div>
      ))}
    </div>
  )
}
/** The palace as an architect's blueprint: every window drawn in outline, and the sanctums marked with numbers. */
function Blueprint({ sanctums, selected, onSelect }) {
  const all = useMemo(() => buildAllRooms().rooms, [])
  const line = '#9fd3ff'
  const FLOOR_Y = [[0, 662], [1, 487], [2, 347], [3, 230]]
  return (
    <svg viewBox="95 40 1490 860" className="w-full rounded-xl border border-[#9fd3ff]/40" role="group" aria-label="Blueprint of the palace with the sanctums numbered">
      <defs>
        <pattern id="bpGrid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M40 0H0V40" fill="none" stroke="#9fd3ff" strokeOpacity=".16" strokeWidth="1" />
        </pattern>
      </defs>
      <rect x="95" y="40" width="1490" height="860" fill="#0d3b73" />
      <rect x="95" y="40" width="1490" height="860" fill="url(#bpGrid)" />
      {FLOOR_Y.map(([f, y]) => (
        <g key={f}>
          <line x1="110" x2="1570" y1={y + 48} y2={y + 48} stroke={line} strokeOpacity=".35" strokeDasharray="10 8" />
          <text x="118" y={y + 42} fill={line} fillOpacity=".75" fontSize="26" fontFamily="ui-monospace, Consolas, monospace">{TIERS[f][0].toUpperCase()}</text>
        </g>
      ))}
      <g fill="none" stroke={line} strokeWidth="2.2" strokeOpacity=".85">
        {all.map((r) =>
          r.tag === 'dome' ? <ellipse key={r.id} cx={r.x} cy={r.y} rx={r.w / 2} ry={r.h / 2} /> :
          r.round ? <ellipse key={r.id} cx={r.x} cy={r.y} rx={r.w / 2} ry={r.h / 2} /> :
          <rect key={r.id} x={r.x - r.w / 2} y={r.y - r.h / 2} width={r.w} height={r.h} rx={r.tag === 'door' ? 20 : 6} />,
        )}
        <path d="M560 870H1110M620 850H1050M690 830H980" strokeOpacity=".6" />
      </g>
      <text x="838" y="895" textAnchor="middle" fill={line} fillOpacity=".7" fontSize="24" fontFamily="ui-monospace, Consolas, monospace">MAIN DOOR · GRAND STAIRS</text>
      {sanctums.map((r, n) => {
        const on = r.id === selected
        return (
          <g key={r.id} role="button" tabIndex={0} aria-label={`${r.god.name}, sanctum ${n + 1}`} aria-pressed={on} onClick={() => onSelect(r.id)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onSelect(r.id))} style={{ cursor: 'pointer' }}>
            <rect x={r.x - r.w / 2} y={r.y - r.h / 2} width={r.w} height={r.h} rx="6" fill="#ffc94a" fillOpacity={on ? 0.55 : 0.28} stroke="#ffd98a" strokeWidth={on ? 5 : 3} />
            {on && <circle cx={r.x} cy={r.y} r="46" fill="none" stroke="#ffd98a" strokeWidth="3" opacity=".9"><animate attributeName="r" values="30;58;30" dur="1.6s" repeatCount="indefinite" /><animate attributeName="opacity" values=".9;0;.9" dur="1.6s" repeatCount="indefinite" /></circle>}
            <circle cx={r.x} cy={r.y} r="24" fill={on ? '#e0262b' : '#ffd98a'} stroke="#fff" strokeWidth="3" />
            <text x={r.x} y={r.y + 9} textAnchor="middle" fontSize="28" fontWeight="700" fill={on ? '#fff' : '#3a2410'} fontFamily="system-ui, sans-serif">{n + 1}</text>
          </g>
        )
      })}
    </svg>
  )
}

/* ------------------------------------------------------------------ *
 *  The real photograph of the rajbari, with 100 living rooms drawn
 *  on top of it in SVG: lamps that glow, dark rooms waiting for a
 *  flame, god rings, name plates and room numbers.
 * ------------------------------------------------------------------ */

// the day's pictures, in order, with the hour each one is at its fullest
const KEYS = [
  [0, 'night'],
  [4.5, 'night'],
  [5.5, 'dawn'],
  [8, 'dawn'],
  [9.5, 'day'],
  [16, 'day'],
  [17.5, 'dusk'],
  [19, 'dusk'],
  [20.5, 'night'],
  [24, 'night'],
]
const LIGHT = { night: 1, dusk: 0.85, dawn: 0.7, day: 0.3 } // how much the lamps show against each sky
export function skyAt(h) {
  let i = 0
  while (i < KEYS.length - 2 && h >= KEYS[i + 1][0]) i++
  const [h0, a] = KEYS[i]
  const [h1, b] = KEYS[i + 1]
  const t = a === b ? 0 : Math.max(0, Math.min(1, (h - h0) / (h1 - h0)))
  return { a, b: a === b ? null : b, t, dark: LIGHT[a] + ((b ? LIGHT[b] : LIGHT[a]) - LIGHT[a]) * t }
}
const hourNow = () => {
  const d = new Date()
  return d.getHours() + d.getMinutes() / 60
}
const TIMES = [
  ['auto', 'Auto · স্বয়ংক্রিয়'],
  ['dawn', 'Dawn · ঊষা'],
  ['day', 'Day · দিন'],
  ['dusk', 'Dusk · সন্ধ্যা'],
  ['night', 'Night · রাত্রি'],
]
const LAMPS_ON = 17
const LAMPS_OFF = 6
const FIXED = { dawn: 6.5, day: 12.5, dusk: 18.2, night: 23 }


/* A lit lamp: a warm glow inside the window, a soft halo on the wall, and a flickering flame.
 * The layer blends additively so the light adds to the picture instead of painting over it. */
function Lights({ rooms, night }) {
  return (
    <g style={{ mixBlendMode: 'screen' }} pointerEvents="none">
      <FlameDefs />
      {rooms.map((room) => {
        const { x, y, w, h } = room
        const seed = (room.id * 2654435761) % 1000
        return (
          <g key={room.id}>
            <ellipse cx={x} cy={y + h * 0.1} rx={w * 1.9 + 8} ry={h * 1.15} fill="url(#lHalo)" className="lflick" style={{ animationDuration: `${2.1 + (seed % 17) / 6}s`, opacity: 0.45 + night * 0.55 }} />
            <ellipse cx={x} cy={y} rx={w * 0.62} ry={h * 0.52} fill="url(#lInner)" className="lflick" style={{ animationDuration: `${1.8 + (seed % 11) / 6}s`, opacity: 0.5 + night * 0.5 }} />
            {/* two lamps burn at each sanctum, one either side of the window, as at its door */}
            {[-1, 1].map((d) => <Flame key={d} x={x + d * w * 0.34} y={y + h * 0.4} s={Math.max(9, Math.min(16, h * 0.17)) / 40} seed={seed + d * 3} />)}
          </g>
        )
      })}
    </g>
  )
}

/* Every sanctum's window wears the same torana its door picture has (jasmine, marigold...), day and night,
 * so the rooms can always be told apart. */
function Malas({ rooms }) {
  return (
    <g pointerEvents="none">
      {rooms.map((room) => {
        const { x, y, w, h, id, god } = room
        const d = DOOR_DECOR[god?.id]
        if (!d) return null
        const kind = garlandPic(d.garland[0])
        const img = pic(`toran-${kind}`)
        if (!img) return null
        const tw = w * 1.3
        const th = tw * (kind === 'jasmine' ? 0.21 : 0.224)
        return <image key={id} href={img} x={x - tw / 2} y={y - h / 2 - th * 0.18} width={tw} height={th} preserveAspectRatio="none" />
      })}
    </g>
  )
}

function Room({ room, lit, hot, onFocus, onBlur }) {
  const { x, y, w, h, god } = room
  const rx = room.round ? Math.min(w, h) / 2 : Math.min(w / 2, 14)
  const label = god ? `${god.name} · ${god.script}` : `${room.kind[1]} · ${room.kind[2]}`
  const plateW = Math.max(184, label.length * 9.6 + 24)
  return (
    <g
      data-room={room.id}
      className="room"
      onFocus={onFocus}
      onBlur={onBlur}
      tabIndex={0}
      role="button"
      aria-label={god ? `Room ${room.id}` : `Room ${room.id}, ${room.kind[1]}`}
    >
      <rect className="rframe" x={x - w / 2} y={y - h / 2} width={w} height={h} rx={rx} fill="transparent" stroke="transparent" strokeWidth="2.4" />
      {hot && (
        <g className="godplate" pointerEvents="none">
          {/* the name appears on hover (or when the guide points here) */}
          <rect x={x - plateW / 2} y={y - h / 2 - 50} width={plateW} height="36" rx="9" fill="rgba(14,8,40,.9)" stroke={god ? god.hue : '#e9ad4e'} strokeWidth="1.5" />
          <text x={x} y={y - h / 2 - 27} textAnchor="middle" fill="#ffd77a" fontSize="17" fontWeight="700">
            {label}
          </text>
          <path d={`M${x - 9},${y - h / 2 - 14}L${x},${y - h / 2 - 5}L${x + 9},${y - h / 2 - 14}Z`} fill={god ? god.hue : '#e9ad4e'} />
        </g>
      )}
    </g>
  )
}

export default function Rajbari({ onBack, onEnterTemple }) {
  const isAdmin = getRole() === 'admin' // only the admin gets the time and weather controls; a guest always sees the real ones
  const { rooms } = useMemo(buildRooms, [])
  const lampRooms = useMemo(() => rooms.filter((r) => r.god), [rooms]) // only the sanctums keep a lamp
  const svgRef = useRef(null)
  const apiRef = useRef({})
  const [picked, setPicked] = useState(null)
  const [hoverId, setHoverId] = useState(0) // the room under the pointer (or focused by keyboard)
  const [revealId, setRevealId] = useState(0) // the room the guide is pointing at
  const [guideOpen, setGuideOpen] = useState(false)
  const [guideSel, setGuideSel] = useState(1) // the sanctum picked on the blueprint
  const revealTimer = useRef(0)
  const [active, setActive] = useState(null) // the sanctum whose door we have zoomed to (Jagannath's or Ganesha's)
  const [door, setDoor] = useState(null) // 'sanctum' | 'main': the door we have zoomed in to
  const [inside, setInside] = useState(false) // through the door, in the room itself
  const [entering, setEntering] = useState(false)
  const pickRef = useRef(() => {})
  const enterTimer = useRef(0)
  // a click on a room: zoom in to its door, then fade into the close-up
  pickRef.current = (room) => {
    if (entering || door) return
    playGhanta(0.1, 1150)
    setEntering(true)
    setHoverId(0)
    apiRef.current.flyToRoom(room, 5)
    clearTimeout(enterTimer.current)
    enterTimer.current = setTimeout(() => {
      if (room.portal === 'sanctum') setActive(room)
      setDoor(room.portal)
      setEntering(false)
    }, 1150)
  }
  const sanctum = active || rooms.find((r) => r.portal === 'sanctum')
  const leaveDoor = useCallback(() => {
    setInside(false)
    setDoor(null)
    apiRef.current.fit()
  }, [])
  useEffect(() => () => clearTimeout(enterTimer.current), [])
  const showMe = (room) => {
    apiRef.current.flyToRoom(room)
    setRevealId(room.id)
    clearTimeout(revealTimer.current)
    revealTimer.current = setTimeout(() => setRevealId(0), 7000)
  }
  useEffect(() => () => clearTimeout(revealTimer.current), [])
  const [hint, setHint] = useState(true)
  const [litTick, setLitTick] = useState(0) // re-render the rooms when a lamp is lit
  const [timeMode, setTimeMode] = useState(() => (isAdmin ? localStorage.getItem('rajTime') : null) || 'auto')
  const [hour, setHour] = useState(hourNow)
  useEffect(() => {
    const t = setInterval(() => setHour(hourNow()), 30000)
    return () => clearInterval(t)
  }, [])
  const [testHour, setTestHour] = useState(12)
  const [wxMode, setWxMode] = useState(() => (isAdmin ? localStorage.getItem('rajWeather') : null) || 'auto')
  const [localWx, setLocalWx] = useState(cachedLocalWeather) // the weather where the visitor is (null until known or if refused)
  useEffect(() => {
    let off = false
    const go = () => requestLocalWeather().then((w) => { if (!off && w) setLocalWx(w) })
    go()
    const t = setInterval(go, 30 * 60 * 1000)
    return () => {
      off = true
      clearInterval(t)
    }
  }, [])
  // auto: the weather where the visitor is; if that is not known, a simulated one that follows the clock
  const weather = wxMode === 'auto' ? localWx || weatherAt() : wxMode
  const viewHour = timeMode === 'auto' ? hour : timeMode === 'custom' ? testHour : FIXED[timeMode]
  const sky = skyAt(viewHour)
  // lamps burn only after dark: 5 pm to 6 am (browser time, or the hour chosen in the time panel)
  const lampTime = viewHour >= LAMPS_ON || viewHour < LAMPS_OFF
  const night = sky.dark
  const paint = skyPaint(viewHour)
  const pickTime = (mode) => {
    setTimeMode(mode)
    try {
      localStorage.setItem('rajTime', mode === 'custom' ? 'auto' : mode)
    } catch {
      /* storage unavailable */
    }
  }
  const clock = (h) => `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.floor((h % 1) * 60)).padStart(2, '0')}`

  // the lamps are nobody's to switch: every sanctum's lamp burns by itself whenever it is night by the browser's clock
  const isLit = useCallback((r) => lampTime && !!r?.god, [lampTime])
  const recount = useCallback(() => {
    setLitTick((t) => t + 1)
  }, [lampRooms, isLit])
  useEffect(recount, [recount])

  // the ambient bells toll over the palace only; once zoomed to a door (or inside) it is quiet
  useEffect(() => {
    if (door || entering) return
    startTempleBells()
    return stopTempleBells
  }, [door, entering])
  useEffect(() => {
    const h = setTimeout(() => setHint(false), 9000)
    return () => clearTimeout(h)
  }, [])

  /* camera + input (the SVG viewBox is driven directly, no React re-render per frame) */
  useEffect(() => {
    const svg = svgRef.current
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let vw = svg.clientWidth
    let vh = svg.clientHeight
    const cam = { x: IMG_W / 2, y: IMG_H / 2, k: 1 }
    const tgt = { ...cam }
    let kMin = 0.1
    const kMax = 5
    let rate = 1.3
    let lastKey = ''
    let far = null
    let near = null

    /* keep the whole palace clear of the top account bar and the bottom panels */
    const PAD_T = 76
    const PAD_B = 20
    const fitTarget = () => {
      const k = Math.min(vw / (WORLD.x1 - WORLD.x0), Math.max(100, vh - PAD_T - PAD_B) / (WORLD.y1 - WORLD.y0))
      // shift the camera so the image centres in the free band, not the full window
      return { x: IMG_W / 2, y: IMG_H / 2 - (PAD_T - PAD_B) / 2 / k, k }
    }
    const resize = () => {
      vw = svg.clientWidth
      vh = svg.clientHeight
      kMin = Math.min(vw / (WORLD.x1 - WORLD.x0), vh / (WORLD.y1 - WORLD.y0)) * 0.9
      lastKey = ''
    }
    resize()
    Object.assign(tgt, fitTarget())
    if (calm) Object.assign(cam, tgt)
    window.addEventListener('resize', resize)

    const clampK = (k) => Math.max(kMin, Math.min(kMax, k))
    const clampPos = (c) => {
      c.x = Math.max(WORLD.x0, Math.min(WORLD.x1, c.x))
      c.y = Math.max(WORLD.y0, Math.min(WORLD.y1, c.y))
    }
    apiRef.current = {
      fit: () => {
        rate = 3
        Object.assign(tgt, fitTarget())
      },
      pan: (dx, dy) => {
        rate = 6
        tgt.x += dx / cam.k
        tgt.y += dy / cam.k
        clampPos(tgt)
      },
      flyToRoom: (r, k = 3.2) => {
        rate = k > 4 ? 2.4 : 3.2
        Object.assign(tgt, { x: r.x, y: r.y, k: clampK(k) })
        clampPos(tgt)
      },
    }

    const roomAt = (x, y) => {
      const el = document.elementFromPoint(x, y)?.closest('[data-room]')
      return el ? rooms[Number(el.dataset.room) - 1] : null
    }

    const pts = new Map()
    let moved = 0
    const down = (e) => {
      svg.setPointerCapture(e.pointerId)
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY })
      moved = 0
      setHint(false)
    }
    const spread = () => {
      const [a, b] = [...pts.values()]
      return Math.hypot(a.x - b.x, a.y - b.y)
    }
    const move = (e) => {
      const p = pts.get(e.pointerId)
      if (p) {
        const dx = e.clientX - p.x
        const dy = e.clientY - p.y
        const before = pts.size === 2 ? spread() : 0
        p.x = e.clientX
        p.y = e.clientY
        moved += Math.abs(dx) + Math.abs(dy)
        if (pts.size === 2 && before > 20) {
          // two fingers: pinch to zoom the palace
          cam.k = clampK(cam.k * (spread() / before))
          Object.assign(tgt, cam)
          rate = 6
        } else if (pts.size === 1 && moved > 4) {
          cam.x -= dx / cam.k
          cam.y -= dy / cam.k
          clampPos(cam)
          Object.assign(tgt, cam)
        }
      } else {
        const room = roomAt(e.clientX, e.clientY)
        setHoverId(room ? room.id : 0)
        svg.style.cursor = room ? 'pointer' : 'grab'
      }
    }
    const leave = () => setHoverId(0)
    const up = (e) => {
      const was = pts.size
      pts.delete(e.pointerId)
      if (was === 1 && moved < 6) {
        const room = roomAt(e.clientX, e.clientY)
        if (room) pickRef.current(room)
      }
    }
    const key = (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target?.dataset?.room) {
        e.preventDefault()
        pickRef.current(rooms[Number(e.target.dataset.room) - 1])
      }
    }
    const wheel = (e) => {
      // mouse wheel or trackpad: zoom the palace
      e.preventDefault()
      rate = 6
      tgt.k = clampK(tgt.k * Math.exp(-e.deltaY * 0.0015))
    }
    svg.addEventListener('wheel', wheel, { passive: false })
    svg.addEventListener('pointerdown', down)
    svg.addEventListener('pointermove', move)
    svg.addEventListener('pointerup', up)
    svg.addEventListener('pointerleave', leave)
    svg.addEventListener('pointercancel', up)
    svg.addEventListener('keydown', key)

    let last = performance.now()
    let raf
    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const a = 1 - Math.exp(-dt * rate)
      cam.x += (tgt.x - cam.x) * a
      cam.y += (tgt.y - cam.y) * a
      cam.k *= Math.pow(tgt.k / cam.k, a)
      if (rate < 3 && Math.abs(Math.log(tgt.k / cam.k)) < 0.01) rate = 5
      const w = vw / cam.k
      const h = vh / cam.k
      const vb = `${(cam.x - w / 2).toFixed(2)} ${(cam.y - h / 2).toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)}`
      if (vb !== lastKey) {
        svg.setAttribute('viewBox', vb)
        lastKey = vb
        // level of detail: name plates when far, room numbers when near
        const f = cam.k < 2.2
        const n2 = cam.k >= 2.2
        if (f !== far) svg.classList.toggle('far', (far = f))
        if (n2 !== near) svg.classList.toggle('near', (near = n2))
      }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      svg.removeEventListener('wheel', wheel)
      svg.removeEventListener('pointerdown', down)
      svg.removeEventListener('pointermove', move)
      svg.removeEventListener('pointerup', up)
      svg.removeEventListener('pointercancel', up)
      svg.removeEventListener('pointerleave', leave)
      svg.removeEventListener('keydown', key)
    }
  }, [rooms])

  // Esc / the remote's Back at the palace: close the guide first, then go back to the gate.
  // (Inside a door or a room, and over a card, their own handlers take Esc, so this stands aside.)
  const escRef = useRef(null)
  escRef.current = () => {
    if (door || entering || picked) return
    if (guideOpen) setGuideOpen(false)
    else onBack()
  }
  useEffect(() => {
    const key = (e) => e.key === 'Escape' && escRef.current()
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])

  const btn =
    'plaque cursor-pointer rounded-full px-3 py-1.5 text-[13px] text-[#ffe9b8] hover:border-gold focus-visible:outline-2 focus-visible:outline-focus'

  return (
    <div className="raj fixed inset-0 overflow-hidden">
      <div className="absolute inset-0" style={{ background: paint.css }} aria-hidden="true" />
      <svg
        ref={svgRef}
        className="absolute inset-0 size-full cursor-grab touch-none outline-none"
        viewBox={`0 0 ${IMG_W} ${IMG_H}`}
        preserveAspectRatio="xMidYMid meet"
        role="group"
        aria-label="The rajbari with the sanctums of Lord Jagannath and Lord Ganesha. Drag to move, press a door or window to enter."
      >
        
        <defs>
          <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={paint.top} />
            <stop offset=".55" stopColor={paint.mid} />
            <stop offset="1" stopColor={paint.hor} />
          </linearGradient>
          <radialGradient id="sunGlow">
            <stop offset="0" stopColor="#ffd9a0" stopOpacity=".9" />
            <stop offset=".45" stopColor="#ff9a5a" stopOpacity=".38" />
            <stop offset="1" stopColor="#ff7a40" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="moonGlow">
            <stop offset="0" stopColor="#dfe9ff" stopOpacity=".55" />
            <stop offset="1" stopColor="#9db4ff" stopOpacity="0" />
          </radialGradient>
          <pattern id="pxRain" width="120" height="90" patternUnits="userSpaceOnUse">
            {[6, 27, 49, 70, 93, 111].map((x, i) => <line key={x} x1={x} y1={(i * 29) % 60} x2={x} y2={((i * 29) % 60) + 26} stroke="#e2edf8" strokeWidth="1.3" strokeLinecap="round" />)}
          </pattern>
          <filter id="palTint" colorInterpolationFilters="sRGB">
            <feColorMatrix type="matrix" values={`${paint.light[0]} 0 0 0 0  0 ${paint.light[1]} 0 0 0  0 0 ${paint.light[2]} 0 0  0 0 0 1 0`} />
          </filter>
        </defs>
        {/* the sky: painted from the hour, so it changes smoothly all day */}
        <rect x="-700" y="-400" width="3072" height="1741" fill="url(#skyGrad)" />
        <g opacity={paint.stars * (STAR_SHOW[weather] ?? 0)}>
          {STARS.map((st, i) => (
            <circle key={i} cx={st.x} cy={st.y} r={st.r} fill="#fff">
              {st.k && <animate attributeName="opacity" values="1;.25;1" dur={`${st.d}s`} repeatCount="indefinite" />}
            </circle>
          ))}
          <circle cx="1440" cy="150" r="110" fill="url(#moonGlow)" />
          <circle cx="1440" cy="150" r="27" fill="#f4f1e2" />
          <circle cx="1431" cy="143" r="5" fill="#d9d5c0" opacity=".6" />
          <circle cx="1450" cy="160" r="7" fill="#d9d5c0" opacity=".5" />
        </g>
        {/* a photographed sky for the weather of the hour, tinted by the light of the hour */}
        <g filter="url(#palTint)" pointerEvents="none">
          {Object.keys(PLATE_BOTTOM).map((id) => {
            const op = id === weather ? 1 - paint.stars * (1 - (PLATE_NIGHT[id] ?? 1)) : 0
            return (
              <g key={id} style={{ opacity: op, transition: 'opacity 2.5s ease' }}>
                {/* the picture, then its mirror on either side, so a wide window never shows an edge */}
                {[[0, ''], [1, 'scale(-1 1)'], [2, `translate(${IMG_W * 2} 0) scale(-1 1)`]].map(([k, t]) => (
                  <image key={k} href={skyPlates[`../assets/palace/sky/${id}.jpg`]} x="0" y="0" width={IMG_W} height="560" preserveAspectRatio="none" transform={t || undefined} />
                ))}
                <rect x="-700" y="-500" width="3072" height="501" fill={PLATE_TOP[id]} />
                <rect x="-700" y="559" width="3072" height="800" fill={PLATE_BOTTOM[id]} />
              </g>
            )
          })}
        </g>
        <ellipse pointerEvents="none" style={{ mixBlendMode: 'screen' }} cx={IMG_W * paint.glowSide} cy="440" rx="760" ry="280" fill="url(#sunGlow)" opacity={paint.glow * (STAR_SHOW[weather] !== undefined ? 1 : 0.2)} />
        {weather === 'storm' && (
          <rect x="-700" y="-400" width="3072" height="1000" fill="#eaf1ff" opacity="0" pointerEvents="none">
            <animate attributeName="opacity" dur="8s" repeatCount="indefinite" keyTimes="0;0.55;0.57;0.59;0.62;0.64;1" values="0;0;0.55;0.04;0.35;0;0" />
          </rect>
        )}
        {/* the palace: one picture with a clear sky, lit by the hour */}
        <image href={palaceImg} x="0" y="0" width={IMG_W} height={IMG_H} style={{ filter: 'url(#palTint)' }} />
        {(weather === 'rain' || weather === 'monsoon' || weather === 'storm') && (
          <g transform={`rotate(8 ${IMG_W / 2} ${IMG_H / 2})`} opacity={weather === 'rain' ? 0.22 : 0.36} pointerEvents="none">
            <g>
              <animateTransform attributeName="transform" type="translate" from="0 -90" to="0 0" dur={weather === 'rain' ? '0.6s' : '0.4s'} repeatCount="indefinite" />
              <rect x="-600" y="-500" width="2900" height="2000" fill="url(#pxRain)" />
            </g>
          </g>
        )}
        <defs>
          <radialGradient id="lHalo">
            <stop offset="0" stopColor="#ffc15a" stopOpacity=".34" />
            <stop offset=".35" stopColor="#ff9a2c" stopOpacity=".18" />
            <stop offset=".7" stopColor="#e2601a" stopOpacity=".06" />
            <stop offset="1" stopColor="#c0400e" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="lInner" cx=".5" cy=".62" r=".5">
            <stop offset="0" stopColor="#fff2c2" stopOpacity=".62" />
            <stop offset=".45" stopColor="#ffb545" stopOpacity=".34" />
            <stop offset="1" stopColor="#ff8a1e" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="lCore">
            <stop offset="0" stopColor="#ffffff" stopOpacity=".95" />
            <stop offset=".25" stopColor="#fff0a8" stopOpacity=".8" />
            <stop offset=".6" stopColor="#ffb13a" stopOpacity=".35" />
            <stop offset="1" stopColor="#ff7a10" stopOpacity="0" />
          </radialGradient>
        </defs>
        <Malas rooms={lampRooms} />
        <Lights rooms={lampRooms.filter(isLit)} night={night} />
        {rooms.map((room) => (
          <Room key={room.id} room={room} lit={isLit(room)} hot={hoverId === room.id || revealId === room.id} onFocus={() => setHoverId(room.id)} onBlur={() => setHoverId(0)} />
        ))}
      </svg>

      
      {door && !inside && <DoorView door={door} god={sanctum?.god} sky={sky} dark={night} lit={isLit(sanctum)} onBack={leaveDoor} onOpen={() => { playDoorOpen(sanctum?.god?.id); setInside(true) }} onKnock={() => playGhanta(0.2, 880, true)} />}
      {door && inside && sanctum?.god && <RoomInside god={sanctum.god} weather={weather} sky={sky} dark={night} lit={isLit(sanctum)} onBell={() => playGhanta(0.2, 760, true)} onBack={() => setInside(false)} />}
      <button type="button" onClick={inside ? () => setInside(false) : door ? leaveDoor : onBack} className={`${btn} absolute top-3 left-3 z-20 max-sm:top-[52px] max-sm:left-2 max-sm:px-3 max-sm:text-[12px]`}>
        {inside ? '← Back to the door · দরজায় ফিরুন' : door ? '← Back to the palace · প্রাসাদে ফিরুন' : '← Return to the gate · ফিরে যান'}
      </button>

      <div className="pointer-events-none absolute inset-x-3 bottom-3 flex flex-col items-center gap-2 max-lg:bottom-16">
        {hint && (
          <p className="plaque rounded-full px-4 py-1.5 text-center text-[14px] text-[#ffe9b8] max-sm:rounded-2xl max-sm:px-3 max-sm:text-[12.5px]">
            Drag to move · tap the main door or a window to go in · দরজা বা জানালা ছুঁয়ে ভিতরে যান
          </p>
        )}
      </div>

      {isAdmin ? (
      <div className="plaque absolute top-[52px] left-3 z-20 flex w-[190px] flex-col gap-1 max-sm:top-[96px] max-sm:left-2 max-sm:w-[170px] rounded-2xl p-2 text-[13px] text-[#ffe9b8]" role="group" aria-label="Time of day">
        <p className="px-1 text-[11px] tracking-widest text-mute uppercase">Time of day · সময়</p>
        <button
          type="button"
          aria-pressed={timeMode === 'auto' && wxMode === 'auto'}
          onClick={() => {
            pickTime('auto')
            setWxMode('auto')
            try {
              localStorage.setItem('rajWeather', 'auto')
            } catch {
              /* private mode */
            }
            resetLocalWeather()
            requestLocalWeather().then((w) => setLocalWx(w)) // asks the browser for the location again
          }}
          className={`mb-1 cursor-pointer rounded-full px-3 py-1.5 text-left font-semibold focus-visible:outline-2 focus-visible:outline-focus ${timeMode === 'auto' && wxMode === 'auto' ? 'bg-ember text-white' : 'bg-black/30 hover:bg-black/50'}`}
        >
          Live · এখন, এখানে
          <span className="block text-[10.5px] font-normal opacity-80">Your clock and the weather where you are</span>
        </button>
        {TIMES.map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={timeMode === id}
            data-cycle="green"
            data-key-label="Time of day · সময়"
            onClick={() => pickTime(id)}
            className={`cursor-pointer rounded-full px-3 py-1 text-left focus-visible:outline-2 focus-visible:outline-focus ${timeMode === id ? 'bg-ember text-white' : 'bg-black/30 hover:bg-black/50'}`}
          >
            {label}
            {id === 'auto' && ` · ${clock(hour)}`}
          </button>
        ))}
        <label className="mt-1 px-1 text-[12px]" htmlFor="hourtest">
          Scrub the hour · {clock(timeMode === 'custom' ? testHour : timeMode === 'auto' ? hour : FIXED[timeMode])}
        </label>
        <input
          id="hourtest"
          type="range"
          min="0"
          max="23.99"
          step="0.05"
          value={timeMode === 'custom' ? testHour : timeMode === 'auto' ? hour : FIXED[timeMode]}
          onChange={(e) => {
            setTestHour(Number(e.target.value))
            setTimeMode('custom')
          }}
          className="w-full accent-[#e9ad4e]"
        />
        <p className="mt-1 px-1 text-[11px] tracking-widest text-mute uppercase">Weather · আবহাওয়া</p>
        <p className="px-1 text-[11px] text-mute">{wxMode === 'auto' ? (localWx ? `Where you are: ${localWx}` : 'Simulated · press Live and allow location') : 'Set by hand for testing'}</p>
        <div className="flex flex-wrap gap-1">
          {[['auto', 'Auto'], ...WEATHER].map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={wxMode === id}
              onClick={() => {
                setWxMode(id)
                try {
                  localStorage.setItem('rajWeather', id)
                } catch {
                  /* private mode */
                }
              }}
              className={`cursor-pointer rounded-full px-2 py-0.5 text-[11px] focus-visible:outline-2 focus-visible:outline-focus ${wxMode === id ? 'bg-ember text-white' : 'bg-black/30 hover:bg-black/50'}`}
            >
              {label.split(' · ')[0]}
            </button>
          ))}
        </div>
      </div>
      ) : (
        <div className={`plaque absolute top-[52px] left-3 z-20 rounded-2xl px-3 py-2 text-[13px] text-[#ffe9b8] ${door ? 'max-sm:hidden' : ''} max-sm:top-[96px] max-sm:left-2 max-sm:px-2.5 max-sm:py-1.5 max-sm:text-[12px]`} role="status" aria-label="Time and weather now">
          <p className="text-[11px] tracking-widest text-mute uppercase">Now · এখন</p>
          <p className="font-semibold">{clock(hour)}</p>
          <p className="text-[12px] opacity-85">{(WEATHER.find(([id]) => id === weather) || WEATHER[0])[1]}{localWx ? '' : ' · ~'}</p>
        </div>
      )}

      {/* inside a room the lamp controls belong to that room alone */}
      {door === 'sanctum' && sanctum && (
        <div className="plaque pointer-events-none absolute right-3 bottom-3 z-20 rounded-2xl px-3 py-2 text-[13px] text-[#ffe9b8] max-xl:hidden">
          <p>
            This room's lamp · এই কক্ষের প্রদীপ: {isLit(sanctum) ? 'burning · জ্বলছে' : 'out · নেভানো'}
          </p>
          <p className="text-[12px] opacity-80">আপনা-আপনি জ্বলে · lights by itself at night</p>
        </div>
      )}

      {!door && !picked && (
      <div className="absolute bottom-3 left-3 z-20 flex flex-col items-start gap-2 max-sm:left-2">
        {guideOpen && (() => {
          const sanctums = rooms.filter((r) => r.god)
          const cur = sanctums.find((r) => r.id === guideSel) || sanctums[0]
          const n = sanctums.indexOf(cur) + 1
          return (
            <aside className="plaque max-h-[calc(100dvh-8rem)] w-[min(94vw,580px)] overflow-y-auto rounded-2xl p-3 text-[13px] text-[#ffe9b8]" aria-label="Room guide">
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-[15px] font-semibold text-gold">Palace blueprint · প্রাসাদের নকশা</h2>
                <button type="button" onClick={() => setGuideOpen(false)} aria-label="Close the guide" className="cursor-pointer rounded-full px-2 text-[16px] leading-none hover:text-gold focus-visible:outline-2 focus-visible:outline-focus">×</button>
              </div>
              <p className="mt-0.5 text-[11.5px] opacity-75">Tap a numbered sanctum on the plan, or a name below, then choose where to go. · নম্বর বা নাম ছুঁয়ে বেছে নিন।</p>
              <div className="mt-2"><Blueprint sanctums={sanctums} selected={cur.id} onSelect={setGuideSel} /></div>

              <div className="mt-2 flex gap-3 rounded-xl bg-black/30 p-2.5">
                <div className="flex h-[96px] w-[72px] shrink-0 items-center justify-center rounded-lg bg-black/30">
                  {portraitOf(cur.god.id) ? <img src={portraitOf(cur.god.id)} alt={cur.god.name} className="max-h-full max-w-full object-contain" /> : <span className="text-center text-[15px] text-[#d9a441]" style={{ fontFamily: "'Noto Serif Devanagari', serif" }}>{cur.god.glyph}</span>}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[16px] leading-tight font-semibold text-[#ffd77a]"><span className="mr-1.5 inline-grid size-6 place-items-center rounded-full bg-[#e0262b] text-[13px] text-white">{n}</span>{cur.god.name} · {cur.god.script}</p>
                  <p className="mt-0.5 text-[12px] text-pale">{cur.god.title}</p>
                  <p className="mt-1">{cur.where[0]}</p>
                  <p className="text-mute">{cur.where[1]}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button type="button" onClick={() => { setGuideOpen(false); pickRef.current(cur) }} className="cursor-pointer rounded-full bg-ember px-3 py-1 hover:bg-[#ab1a22] focus-visible:outline-2 focus-visible:outline-focus">Take me there · নিয়ে চলুন</button>
                    <button type="button" onClick={() => { setGuideOpen(false); setPicked(cur) }} className="cursor-pointer rounded-full bg-black/40 px-3 py-1 hover:bg-black/60 focus-visible:outline-2 focus-visible:outline-focus">Open · খুলুন</button>
                  </div>
                </div>
              </div>

              <ul className="mt-2 grid grid-cols-2 gap-1.5">
                {sanctums.map((r, k) => (
                  <li key={r.id}>
                    <button type="button" onClick={() => setGuideSel(r.id)} aria-pressed={r.id === cur.id} className={`flex w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-1 text-left text-[12px] ${r.id === cur.id ? 'bg-[#a31217]/70' : 'bg-black/25 hover:bg-black/45'}`}>
                      <span className="inline-grid size-5 shrink-0 place-items-center rounded-full bg-[#ffd98a] text-[11px] font-bold text-[#3a2410]">{k + 1}</span>
                      <span className="truncate">{r.god.name}</span>
                    </button>
                  </li>
                ))}
              </ul>
              <HelpStrip />
            </aside>
          )
        })()}
        <button
          type="button"
          data-key="red"
          data-key-label="Room guide · গাইড"
          aria-expanded={guideOpen}
          onClick={() => setGuideOpen((o) => !o)}
          className="plaque cursor-pointer rounded-full px-4 py-2 text-[13px] text-[#ffe9b8] hover:border-gold focus-visible:outline-2 focus-visible:outline-focus"
        >
          {guideOpen ? 'Hide guide · গাইড লুকান' : 'Room guide · কক্ষ নির্দেশিকা'}
        </button>
      </div>
      )}

      {picked &&
        (picked.god ? (
          <Darshan
            d={picked.god}
            lit={isLit(picked)}
            onClose={() => setPicked(null)}
            onEnterTemple={() => {
              setPicked(null)
              onEnterTemple()
            }}
          />
        ) : (
          <RoomCard room={picked} lit={isLit(picked)} onClose={() => setPicked(null)} />
        ))}
    </div>
  )
}

