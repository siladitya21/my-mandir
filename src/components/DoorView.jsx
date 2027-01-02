import { useEffect } from 'react'
import Flame, { FlameDefs } from './Flame'
import { DOOR_DECOR } from '../data/doorDecor'
import mainDoorImg from '../assets/palace/door-main.jpg'

// Optional: drop a green louvered room door in src/assets/palace/ named door-room.jpg (or .webp/.webp)
const roomFiles = import.meta.glob('../assets/palace/door-room.{jpg,png,webp}', { eager: true, query: '?url', import: 'default' })
const roomDoorImg = Object.values(roomFiles)[0]

// the colour the daylight casts, multiplied over the picture
const TINT = { night: [62, 76, 140], dusk: [255, 205, 185], dawn: [255, 228, 205], day: [255, 255, 255] }
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t))

// where the door is in the picture (1672 x 941)
const DOORS = {
  main: { img: mainDoorImg, hit: [578, 150, 515, 700], lamps: [] },
  sanctum: { img: roomDoorImg, hit: [578, 140, 517, 600], lamps: [[497, 560], [1172, 560]] },
}


// the door decorations are pictures (src/assets/door/*.webp); anything without one is drawn in code
const doorPics = import.meta.glob('../assets/door/*.webp', { eager: true, query: '?url', import: 'default' })
export const pic = (name) => doorPics[`../assets/door/${name}.webp`]
const medallionOf = (type, glyph) => pic(`m-${type === 'glyph' ? (glyph === 'ऐं' ? 'aim' : '') : type}`)
const hueOf = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn
  if (d < 0.08) return -1 // grey or white
  const h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4
  return (h * 60 + 360) % 360
}
const flagPic = (c) => { const h = hueOf(c); return h < 0 ? null : (h < 15 || h > 345) ? pic('flag-red') : h < 62 ? pic('flag-saffron') : null }
export const garlandPic = (c) => { const h = hueOf(c); return h >= 0 && (h < 40 || h > 345) ? 'orange' : h >= 40 && h < 62 ? 'yellow' : 'jasmine' }

const GOLD = '#e8b84a'
const CREAM = '#f7f0df'

// ---- the symbol carried by each god (drawn about 0,0, roughly 70 wide) ----
function Emblem({ type, glyph, color = GOLD }) {
  const g = { fill: 'none', stroke: color, strokeWidth: 4, strokeLinecap: 'round', strokeLinejoin: 'round' }
  switch (type) {
    case 'eye': // chaka nayana, the great round eye of Jagannath
      return (
        <g>
          <circle r="34" fill="#f4ead2" stroke="#b3201a" strokeWidth="6" />
          <circle r="40" fill="none" stroke="#14110f" strokeWidth="3" />
          <circle r="19" fill="#17120f" />
          <circle r="19" fill="none" stroke="#7a4a1a" strokeWidth="2" />
          <circle cx="-6" cy="-7" r="5.5" fill="#fff" opacity=".9" />
          <path d="M-44,-26 Q0,-52 44,-26" fill="none" stroke="#14110f" strokeWidth="5" strokeLinecap="round" />
        </g>
      )
    case 'chakra':
      return (
        <g {...g}>
          <circle r="30" />
          <circle r="22" strokeWidth="2" />
          <circle r="6" fill={color} />
          {Array.from({ length: 12 }, (_, i) => <line key={i} x1="0" y1="-7" x2="0" y2="-30" transform={`rotate(${i * 30})`} />)}
          {Array.from({ length: 12 }, (_, i) => <circle key={i} cy="-37" r="2.4" fill={color} stroke="none" transform={`rotate(${i * 30 + 15})`} />)}
        </g>
      )
    case 'conch':
      return (
        <g {...g}>
          <path d="M-18,20 Q-30,-6 -6,-24 Q22,-34 28,-8 Q30,14 6,24 Q-8,28 -18,20 Z" />
          <path d="M-8,10 Q-12,-6 4,-14 Q16,-16 18,-4" />
          <path d="M24,-22 L34,-34 M18,-28 L24,-40" />
        </g>
      )
    case 'lotus':
      return (
        <g {...g}>
          <path d="M0,22 Q-14,0 0,-28 Q14,0 0,22 Z" />
          <path d="M-4,22 Q-34,10 -32,-12 Q-12,-6 -4,22 Z" />
          <path d="M4,22 Q34,10 32,-12 Q12,-6 4,22 Z" />
          <path d="M-20,28 L20,28" />
        </g>
      )
    case 'trishul':
      return (
        <g {...g}>
          <path d="M0,34 L0,-24 M-18,-26 Q-18,-8 0,-8 Q18,-8 18,-26 M0,-8 L0,-34" />
          <path d="M-18,-26 L-18,-34 M18,-26 L18,-34" />
          <path d="M-10,12 L10,12" />
        </g>
      )
    case 'gada':
      return (
        <g {...g}>
          <path d="M0,36 L0,-4" strokeWidth="6" />
          <circle cy="-20" r="17" />
          <path d="M0,-37 L0,-44" />
        </g>
      )
    case 'vel':
      return (
        <g {...g}>
          <path d="M0,38 L0,-10" strokeWidth="5" />
          <path d="M0,-40 Q-15,-18 0,-8 Q15,-18 0,-40 Z" fill={color} />
          <path d="M-10,6 L10,6" />
        </g>
      )
    case 'naga':
      return (
        <g {...g}>
          <path d="M-14,34 Q-30,20 -10,12 Q14,4 -4,-8 Q-14,-16 0,-22" strokeWidth="5" />
          <path d="M0,-22 Q-14,-26 -14,-38 Q0,-32 0,-32 Q0,-32 14,-38 Q14,-26 0,-22 Z" fill={color} />
          <path d="M-14,34 L-18,38" />
        </g>
      )
    case 'swastika':
      return (
        <g {...g} strokeWidth="6">
          <path d="M0,-30 L0,30 M-30,0 L30,0 M0,-30 L22,-30 M30,0 L30,22 M0,30 L-22,30 M-30,0 L-30,-22" />
        </g>
      )
    default:
      return <text textAnchor="middle" y="14" fontSize="40" fill={color} style={{ fontFamily: "'Noto Serif Devanagari', serif" }}>{glyph}</text>
  }
}

const TILAK_BOX = { vaishnava: [-26, -42, 52, 96], tripundra: [-28, -22, 56, 45], dot: [-13, -13, 26, 26], vertical: [-5, -34, 10, 68] }
function Tilak({ type }) {
  const img = pic(`t-${type}`), box = TILAK_BOX[type]
  if (img && box) return <image href={img} x={box[0]} y={box[1]} width={box[2]} height={box[3]} preserveAspectRatio="none" />
  const red = '#d8281c'
  const ash = { fill: 'none', stroke: '#efeadd', strokeWidth: 7, strokeLinecap: 'round' }
  if (type === 'vaishnava')
    // urdhva pundra: two tapering chandan stripes that meet in a U at the nose bridge,
    // a red sri-churna line for Lakshmi between them, and a tulsi leaf at the base
    return (
      <g>
        <path d="M-26,-42 L-14,-42 Q-13,2 0,24 Q-12,18 -20,4 Q-27,-12 -26,-42 Z" fill="url(#dChandan)" />
        <path d="M26,-42 L14,-42 Q13,2 0,24 Q12,18 20,4 Q27,-12 26,-42 Z" fill="url(#dChandan)" />
        <path d="M-2.6,-40 L2.6,-40 L1.2,20 L-1.2,20 Z" fill={red} />
        <path d="M0,27 Q-10,38 0,54 Q10,38 0,27 Z" fill="#f4efe0" stroke="rgba(60,40,10,.35)" strokeWidth="1" />
        <path d="M0,30 L0,50" stroke="#c9b98a" strokeWidth="1" />
      </g>
    )
  if (type === 'tripundra')
    return (
      <g>
        {[-18, 0, 18].map((y) => <path key={y} d={`M-28,${y - 7} Q0,${y + 3} 28,${y - 7}`} {...ash} />)}
        <circle cy="34" r="8" fill={red} />
      </g>
    )
  if (type === 'vertical')
    return <path d="M0,-34 Q5,0 0,34" stroke="#ff7a1a" strokeWidth="10" strokeLinecap="round" fill="none" />
  if (type === 'dot') return <circle r="13" fill={red} stroke={GOLD} strokeWidth="3" />
  return null
}

// a layered marigold
function Flower({ x, y, r = 12, c1, c2 }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {Array.from({ length: 10 }, (_, i) => <ellipse key={i} cy={-r * 0.55} rx={r * 0.34} ry={r * 0.62} fill={c1} stroke="rgba(90,40,0,.35)" strokeWidth=".8" transform={`rotate(${i * 36})`} />)}
      {Array.from({ length: 7 }, (_, i) => <ellipse key={i} cy={-r * 0.32} rx={r * 0.24} ry={r * 0.4} fill={c2} transform={`rotate(${i * 51 + 12})`} />)}
      <circle r={r * 0.2} fill="#a8561a" />
    </g>
  )
}

const MANGO = (
  <g>
    <path d="M0,0 Q11,24 0,50 Q-11,24 0,0 Z" fill="url(#dLeaf)" stroke="#1d4a1a" strokeWidth="1" />
    <path d="M0,2 L0,46" stroke="#2f7a2c" strokeWidth="1.2" />
  </g>
)

const pointOn = (x0, y0, cx, cy, x1, y1, t) => [(1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1, (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y1]

// mango-leaf and marigold torana across the door, with strands down each jamb
function Torana({ colors }) {
  const kind = garlandPic(colors[0])
  const big = pic(`toran-${kind}`)
  if (big) {
    return (
      <g className="dsway">
        <image href={big} x="586" y="338" width="504" height="113" />
        {kind !== 'jasmine' && [590, 1086].map((x) => <image key={x} href={pic('strand')} x={x - 22} y="366" width="44" height="216" />)}
      </g>
    )
  }
  const x0 = 598, x1 = 1078, y0 = 348, y1 = 348, sag = 30
  const cx = (x0 + x1) / 2, cy = y0 + sag * 2
  const N = 22
  return (
    <g className="dsway">
      <path d={`M${x0},${y0} Q${cx},${cy} ${x1},${y1}`} stroke="#4a3418" strokeWidth="3.5" fill="none" />
      {Array.from({ length: N + 1 }, (_, i) => {
        const t = i / N
        const [x, y] = pointOn(x0, y0, cx, cy, x1, y1, t)
        const tilt = (t - 0.5) * 34
        return i % 3 === 1
          ? <g key={i}><path d={`M${x},${y} L${x},${y + 14}`} stroke="#4a3418" /><Flower x={x} y={y + 22} r={13} c1={colors[0]} c2={colors[1]} /></g>
          : <g key={i} transform={`translate(${x} ${y}) rotate(${tilt})`}>{MANGO}</g>
      })}
      {[598, 1078].map((x, k) => (
        <g key={x}>
          {Array.from({ length: 12 }, (_, i) => <Flower key={i} x={x + (k ? 8 : -8) + Math.sin(i * 1.3) * 2} y={372 + i * 22} r={9.5} c1={colors[i % 2]} c2={colors[(i + 1) % 2]} />)}
          <g transform={`translate(${x + (k ? 8 : -8)} 640)`}>
            <path d="M-7,0 L7,0 L10,34 L-10,34 Z" fill={colors[0]} stroke="rgba(90,40,0,.4)" />
            <circle cy="38" r="6" fill={GOLD} />
          </g>
        </g>
      ))}
    </g>
  )
}

// Bengali alpana: white rice-paste motifs painted on the door
function AlpanaRing() {
  return (
    <g fill="none" stroke={CREAM} strokeWidth="2.6" strokeLinecap="round" opacity=".92">
      {Array.from({ length: 12 }, (_, i) => <path key={i} d="M0,-62 Q9,-72 0,-86 Q-9,-72 0,-62 Z" fill="rgba(247,240,223,.22)" transform={`rotate(${i * 30})`} />)}
      {Array.from({ length: 24 }, (_, i) => <circle key={i} cy="-93" r="1.8" fill={CREAM} stroke="none" transform={`rotate(${i * 15 + 7.5})`} />)}
      <circle r="60" strokeDasharray="2 5" />
    </g>
  )
}

function AlpanaBorder() {
  if (pic('alpana-strip')) return <image href={pic('alpana-strip')} x="604" y="694" width="468" height="44" preserveAspectRatio="none" opacity=".95" />
  const xs = Array.from({ length: 14 }, (_, i) => 622 + i * 31.5)
  return (
    <g fill="none" stroke={CREAM} strokeWidth="2.6" strokeLinecap="round" opacity=".9">
      <path d="M606,722 L1070,722" />
      {xs.map((x, i) => <path key={i} d={`M${x - 14},722 Q${x},694 ${x + 14},722`} fill="rgba(247,240,223,.16)" />)}
      {xs.map((x, i) => <circle key={i} cx={x} cy="712" r="2.2" fill={CREAM} stroke="none" />)}
    </g>
  )
}

// the crest at the top of the arch, with its pennant (Patitapabana for Jagannath)
function Crest({ d }) {
  return (
    <g>
      {medallionOf(d.crest || d.emblem, d.glyph)
        ? <image href={medallionOf(d.crest || d.emblem, d.glyph)} x="813" y="79" width="50" height="50" />
        : <g transform="translate(838 104) scale(.62)"><Emblem type={d.crest || d.emblem} glyph={d.glyph} color={d.crestColor || GOLD} /></g>}
      {flagPic(d.flag[0])
        ? <g className="dflag" style={{ transformOrigin: '858px 118px' }}><image href={flagPic(d.flag[0])} x="850" y="38" width="82" height="81" /></g>
        : (
          <g className="dflag" style={{ transformOrigin: '858px 100px' }}>
            <path d="M858,92 L948,100 L930,108 L948,118 L858,116 Z" fill={d.flag[0]} stroke={GOLD} strokeWidth="1.5" />
            <path d="M858,100 L936,105" stroke={d.flag[1]} strokeWidth="3" />
          </g>
        )}
    </g>
  )
}

function DoorDecor({ god }) {
  const d = DOOR_DECOR[god.id]
  if (!d) return null
  return (
    <g pointerEvents="none">
      <Crest d={d} />
      <g transform="translate(838 196) scale(1.3)">
        <path d="M-36,46 L-36,-10 Q-36,-32 0,-52 Q36,-32 36,-10 L36,46 Z" fill="rgba(8,40,24,.93)" stroke={GOLD} strokeWidth="3" />
        <path d="M-30,41 L-30,-9 Q-30,-27 0,-45 Q30,-27 30,-9 L30,41 Z" fill="none" stroke={GOLD} strokeWidth="1" opacity=".6" />
        <g transform="translate(0 -3) scale(.78)"><Tilak type={d.tilak} /></g>
      </g>
      {[720, 955].map((x) => (
        <g key={x} transform={`translate(${x} 478)`}>
          {medallionOf(d.emblem, d.glyph) ? <image href={medallionOf(d.emblem, d.glyph)} x="-62" y="-62" width="124" height="124" /> : (
            <>
              <circle r="50" fill="rgba(8,40,24,.55)" />
              <AlpanaRing />
              <circle r="52" fill="none" stroke={GOLD} strokeWidth="3" />
              <Emblem type={d.emblem} glyph={d.glyph} />
            </>
          )}
        </g>
      ))}
      <AlpanaBorder />
      <Torana colors={d.garland} />
    </g>
  )
}

export default function DoorView({ door, god, sky, dark, lit, onBack, onOpen, onKnock }) {
  const d = DOORS[door]
  const tint = mix(TINT[sky.a], sky.b ? TINT[sky.b] : TINT[sky.a], sky.t)
  useEffect(() => {
    const key = (e) => e.key === 'Escape' && onBack()
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [onBack])
  const [hx, hy, hw, hh] = d.hit
  const act = door === 'sanctum' ? onOpen : onKnock
  return (
    <div className="doorview absolute inset-0 z-10 bg-black">
      <svg className="size-full" viewBox="0 0 1672 941" preserveAspectRatio="xMidYMid slice" role="group" aria-label={door === 'sanctum' ? `The door of the ${god ? god.name : ''} sanctum` : 'The main door of the palace'}>
        <defs>
          <linearGradient id="dChandan" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#fbf6e6" /><stop offset="1" stopColor="#efe0a8" /></linearGradient>
          <linearGradient id="dLeaf" x1="0" x2="1"><stop offset="0" stopColor="#2f7a2c" /><stop offset="1" stopColor="#5fae45" /></linearGradient>
          <radialGradient id="dLamp">
            <stop offset="0" stopColor="#fff3c0" stopOpacity=".95" />
            <stop offset=".3" stopColor="#ffb83e" stopOpacity=".55" />
            <stop offset="1" stopColor="#ff8a1e" stopOpacity="0" />
          </radialGradient>
        </defs>
        <image href={d.img} x="0" y="0" width="1672" height="941" />
        {door === 'sanctum' && god && <DoorDecor god={god} />}
        <rect width="1672" height="941" fill={`rgb(${tint.join(',')})`} style={{ mixBlendMode: 'multiply' }} pointerEvents="none" />
        {lit && d.lamps.length > 0 && (
          <g style={{ mixBlendMode: 'screen' }} pointerEvents="none" opacity={0.45 + dark * 0.55}>
            <FlameDefs />
            {d.lamps.map(([x, y]) => (
              <g key={x}>
                <ellipse cx={x} cy={y - 10} rx="95" ry="120" fill="url(#dLamp)" className="lflick" />
                <Flame x={x} y={y - 6} s={0.9} seed={x} />
              </g>
            ))}
          </g>
        )}
        <rect
          x={hx}
          y={hy}
          width={hw}
          height={hh}
          fill="transparent"
          className="doorhit"
          tabIndex={0}
          role="button"
          aria-label={door === 'sanctum' ? `Open the ${god ? god.name : ''} sanctum` : 'Ring the temple bell at the main door'}
          onClick={act}
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && act()}
        />
      </svg>
      <p className="plaque pointer-events-none absolute inset-x-0 bottom-16 mx-auto w-fit max-w-[92vw] rounded-full px-4 py-1.5 text-center text-[14px] text-[#ffe9b8]">
        {door === 'sanctum'
          ? `The door of ${god ? god.name : 'the sanctum'} · tap it to enter · ${god ? god.script + ' — ' : ''}দরজা ছুঁয়ে প্রবেশ করুন`
          : 'The main door of the rajbari · tap it to ring the bell · ঘণ্টা বাজাতে ছুঁয়ে দেখুন'}
      </p>
    </div>
  )
}
