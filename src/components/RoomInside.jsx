import { useEffect, useRef, useState } from 'react'
import { playBell, playCoinDrop, playGhanta, playIgnite, playOm, playPujaStart, chantSequence, stopChant } from '../engine/audio'
import { DAIS_TOP, DakshinaOnThali, DaisSweets, kindsFor, flowerNamesOf, setFlowerSet, Dhoop, Hundi, Flowers, FlowerThali, Mantra, Pujari, REACH_MS, Thrown, makeFlowers, makeThrown } from './HallOfferings'
import PujariAsk from './PujariAsk'
import { lookOf } from '../data/pujariLooks'
import { GOTRAS } from '../data/sweets'
import DakshinaAsk from './DakshinaAsk'
import { toDevanagari } from '../engine/translit'
import { GOD_CHANTS } from '../data/godChants'
import { sweetName } from './Sweets'
import { addToBag, PRICE, PUJA_HOURS_TEXT, canAfford, pujaOpen, showMoney, spend, sweetPrice } from '../engine/account'
import useMoney from '../hooks/useMoney'
import useAdminConfig from '../hooks/useAdminConfig'
import { portraitOf } from '../data/portraits'
import { maxOfferings, loadOfferings, msUntilReset, periodId, saveOfferings } from '../engine/offeringStore'
// the hanging bells and chandeliers are separate transparent pictures (src/assets/props/room/<id>.webp); replace a file to change one
const swayPics = import.meta.glob('../assets/props/room/*.webp', { eager: true, query: '?url', import: 'default' })
const swayPic = (id) => swayPics[`../assets/props/room/${id}.webp`]
const SWAY_BOX = {"bellL": [461.95, 0, 96.09, 312.67], "bellR": [1113.95, 0, 96.09, 312.67], "big": [744.1, 98.67, 187.5, 204], "smallL": [515.07, 155.33, 100.16, 218.67], "smallR": [1058.37, 155.33, 100.16, 218.67]} // where each picture sits in the hall: x, y, width, height
import roomClean from '../assets/palace/room-inside-clean.jpg'
const wxPics = import.meta.glob('../assets/weather/*.jpg', { eager: true, query: '?url', import: 'default' })
const WX_IDS = ['clear', 'partly', 'overcast', 'rain', 'monsoon', 'storm']
// the glass of each open window in the hall picture (x, y, w, h)
const GLASS = [[34, 426, 36, 254], [229, 476, 16, 194], [462, 465, 105, 200], [1104, 465, 104, 200], [1428, 476, 18, 194], [1601, 426, 37, 254]]
import roomOpen from '../assets/palace/room-inside-open.jpg'
import FlameShape, { FlameDefs } from './Flame'
import standL from '../assets/props/room/standL.webp'
import standR from '../assets/props/room/standR.webp'
import { SWAY } from '../data/roomSway'
import LingaWater, { LingaPot } from './LingaWater'

// optional real recordings of a priest, in src/assets/chants/: neelachala, sankalpa, prayer, blessing (.mp3 .ogg .wav .m4a)
const chantFiles = import.meta.glob('../assets/chants/*.{mp3,ogg,wav,m4a}', { eager: true, query: '?url', import: 'default' })
const recordingOf = (id) => Object.entries(chantFiles).find(([k]) => k.split('/').pop().replace(/\.\w+$/, '') === id)?.[1]
// recordings of names and gotras in the same male Bengali voice: names/<english name>.mp3 and names/gotra/<gotra>.mp3
// (make more with tools/make-name-audio.py)
const nameFiles = Object.fromEntries(
  Object.entries(import.meta.glob('../assets/chants/names/**/*.mp3', { eager: true, query: '?url', import: 'default' })).map(([k, v]) => [k.split('/names/')[1].replace(/\.mp3$/, ''), v]),
)
/** The spoken name and gotra as recordings, or null when any word has none (then the device's voice says them). */
function nameClips(info) {
  const words = info.name.toLowerCase().split(/\s+/).map((w) => w.replace(/[^a-z]/g, '')).filter(Boolean)
  if (!words.length || words.some((w) => !nameFiles[w])) return null
  const clips = words.map((w, i) => ({ url: nameFiles[w], gap: i === words.length - 1 ? 750 : 300 }))
  const g = (info.gotra || '').toLowerCase()
  if (g.trim()) {
    const en = GOTRAS.find(([bn, e]) => g.includes(e.toLowerCase()) || info.gotra.includes(bn))?.[1]
    const key = en && `gotra/${en.toLowerCase()}`
    if (!key || !nameFiles[key]) return null
    clips.push({ url: nameFiles[key], gap: 350 }, { url: nameFiles['gotra/_word'], gap: 600 })
  }
  return clips
}
// the parts of the three-deity Sankalpa, each recorded on its own in the same voice
const partFiles = Object.fromEntries(Object.entries(import.meta.glob('../assets/chants/parts/*.mp3', { eager: true, query: '?url', import: 'default' })).map(([k, v]) => [k.split('/').pop().replace(/\.mp3$/, ''), v]))
// the rooms that have a pujari
const HAS_PUJARI = ['jagannath', 'ganesha', 'radhakrishna', 'shiva', 'kali', 'digitalkali', 'ramthakur', 'durga', 'hanuman', 'narasimha', 'venkateswara', 'chaitanya', 'manasa', 'shivalinga']
// where each portrait stands on the dais: x, y, width, height (the Jagannath triad is wide; a single god is taller)
const BOX = { jagannath: [626, 318, 424, 394], radhakrishna: [650, 371, 376, 343], shiva: [650, 354, 376, 360], kali: [650, 354, 376, 360], durga: [588, 339, 500, 375], hanuman: [650, 354, 376, 360], narasimha: [650, 354, 376, 360], venkateswara: [650, 354, 376, 360], chaitanya: [650, 354, 376, 360], manasa: [650, 354, 376, 360], ramthakur: [650, 390, 376, 324], shivalinga: [600, 388.2, 410, 325.8], ganesha: [650, 354, 376, 360] } // Radha Krishna: 19% shorter than the standard box, standing on the same spot; Shiva and Kali: 15% shorter; Durga: the wide Durga Puja tableau
const BOX_ONE = [650, 290, 376, 424]

const TINT = { night: [62, 76, 140], dusk: [255, 205, 185], dawn: [255, 228, 205], day: [255, 255, 255] }
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t))

// flames in the picture (1672 x 941)
const FLOOR_LAMPS = [[601, 566], [1072, 566]] // the flame of each standing lamp (its dish is 2 below)
// the five candles of the big chandelier, and the five of each small one (where each wick is)
const CHANDELIER = [[766, 220], [794.5, 201], [837.5, 229], [880.6, 201], [909.8, 220]]
const SMALL = [[526.1, 327.0], [540.6, 315.6], [563.7, 332.7], [589.5, 315.6], [604.0, 327.0], [1069.4, 327.0], [1083.9, 315.6], [1107.0, 332.7], [1132.8, 315.6], [1147.3, 327.0]]
// touch areas of the lamps: two floor lamps, the big chandelier and the two small ones
const LAMP_HITS = [[574, 540, 56, 175], [1044, 540, 56, 175], [744, 190, 188, 115], [510, 300, 80, 70], [1065, 300, 80, 70]]
const BELLS = [[509, 282], [1162, 272]]

// a soft glow (screen-blended) and a real teardrop flame that stays visible even in daylight
const Glow = ({ x, y, r = 1 }) => <ellipse cx={x} cy={y - 8 * r} rx={70 * r} ry={90 * r} fill="url(#rLamp)" className="lflick" />
function Flame({ x, y, f = 1 }) {
  return <FlameShape x={x} y={y + 2} s={f * 0.6} seed={Math.round(x)} />
}

/** The brass standing lamps (deepastambha) beside the dais: pictures cut from the original photo, where each stands in the room (1672 x 941). */
const STAND = [[standL, 574.4, 552, 54.2, 162.7], [standR, 1044.9, 552, 54.2, 162.7]]
function StandLamps() {
  return (
    <g pointerEvents="none">
      {STAND.map(([src, x, y, w, h]) => (
        <g key={x}>
          <ellipse cx={x + w / 2} cy={y + h - 1} rx={w * 0.7} ry="4.5" fill="rgba(30,12,0,.3)" />
          <image href={src} x={x} y={y} width={w} height={h} />
        </g>
      ))}
    </g>
  )
}

/** When the puja is for all three deities, each gets its own dhyana (meditation) mantra, in the order Balabhadra, Subhadra, Jagannath. */
const DHYANA = [
  {
    id: 'dhyana-balabhadra',
    title: 'বলভদ্র ধ্যান · Balabhadra Dhyana',
    bn: 'ওঁ শ্বেতবর্ণং মহাবাহুং হলমূষলধারিণম্।\nবনমালাধরং দেবং বলভদ্রং নমাম্যহম্॥',
    en: 'I meditate upon and bow to Lord Balabhadra, who has a radiant white complexion and mighty arms, wears a forest garland, and holds the plough and mace.',
  },
  {
    id: 'dhyana-subhadra',
    title: 'সুভদ্রা ধ্যান · Subhadra Dhyana',
    bn: 'ওঁ পীতবর্ণাং বিশালাক্ষীং পদ্মহস্তাং বরপ্রদাম্।\nসর্বালঙ্কারসংযুক্তাং সুভদ্রাং প্রণমাম্যহম্॥',
    en: 'I bow to Devi Subhadra, of golden-yellow complexion and large lotus-like eyes, who holds a lotus, grants boons and is adorned with divine ornaments.',
  },
  {
    id: 'dhyana-jagannath',
    title: 'জগন্নাথ ধ্যান · Jagannath Dhyana',
    bn: 'ওঁ নীলাদ্রি-শঙ্খমধ্যস্থং শতদলকমলোপরি।\nরত্নসিংহাসনাসীনং সহস্রাদিত্যসমপ্রভম্॥\nশঙ্খচক্রগদাপদ্মধারিণং বনমালিনম্।\nজগন্নাথং মহাবাহুং নমামি পুরুষোত্তমম্॥',
    en: 'I bow to the mighty-armed Lord Jagannath, Purushottama, seated on a jewelled throne upon a hundred-petalled lotus at Puri, shining like a thousand suns, wearing a forest garland and holding the conch, disc, mace and lotus.',
  },
].map((d) => ({ ...d, sa: toDevanagari(d.bn) }))

/** The pranam (salutation) that follows each dhyana mantra. For Jagannath it is "Jaya Krishna Jagannatha", because the Neelachala verse opens the puja. */
const PRANAM = [
  {
    id: 'pranam-balabhadra',
    title: 'বলভদ্র প্রণাম · Balabhadra Pranam',
    bn: 'ওঁ হলায়ুধ নমস্তেঽস্তু নমস্তে মূষলায়ুধ।\nনমস্তে রেবতীকান্ত নমস্তে ভক্তবৎসল॥\nওঁ বলভদ্রায় নমঃ॥',
    sa: 'ॐ हलायुध नमस्तेऽस्तु नमस्ते मूषलायुध।\nनमस्ते रेवतीकान्त नमस्ते भक्तवत्सल॥\nॐ बलभद्राय नमः॥',
    en: 'Salutations to You who wield the plough and the mace, beloved of Revati, tender to Your devotees. Salutations to Lord Balabhadra.',
  },
  {
    id: 'pranam-subhadra',
    title: 'সুভদ্রা প্রণাম · Subhadra Pranam',
    bn: 'ওঁ জয় দেবি মহাদেবি প্রসন্ন ভব ভাবিনি।\nকার্যাকার্যস্বরূপাণাং স্মরণাচ্ছান্তিদায়িনি॥\nওঁ সুভদ্রায়ৈ নমঃ॥',
    sa: 'ॐ जय देवि महादेवि प्रसन्न भव भाविनि।\nकार्याकार्यस्वरूपाणां स्मरणच्छान्तिदायिनि॥\nॐ सुभद्रायै नमः॥',
    en: 'Victory to You, O Great Goddess; be gracious, O auspicious Lady, who gives peace through being remembered. Salutations to Devi Subhadra.',
  },
  {
    id: 'pranam-jagannath',
    title: 'জগন্নাথ প্রণাম · Jagannath Pranam',
    bn: 'ওঁ জয় কৃষ্ণ জগন্নাথ জয় সর্বাধিনায়ক।\nজয়াশেষজগদ্বন্দ্য পাদাম্ভোজ নমোঽস্তু তে॥\nওঁ জগন্নাথায় নমঃ॥',
    sa: 'ॐ जय कृष्ण जगन्नाथ जय सर्वाधिनायक।\nजयाशेषजगद्वन्द्य पादाम्भोज नमोऽस्तु ते॥\nॐ जगन्नाथाय नमः॥',
    en: 'Victory to You, Krishna, Lord of the Universe, supreme sovereign of all, whose lotus feet the whole cosmos worships. Salutations to Lord Jagannath.',
  },
]


/** What the Jagannath pujari recites at each step of the offering (Bengali script, with its meaning). */
function chantFor(phase, vow, god) {
  const who = `${vow.nameBn || vow.name}${vow.gotraBn || vow.gotra ? `, ${vow.gotraBn || vow.gotra} গোত্র` : ''}`
  if (['pick', 'offer', 'place'].includes(phase))
    return {
      id: 'neelachala',
      title: 'নীলাচল নিবাসায় · Neelachala Nivasaya',
      bn: 'ওঁ নীলাচল নিবাসায় নিত্যায় পরমাত্মনে।\nবলভদ্র সুভদ্রাভ্যাং জগন্নাথায় তে নমঃ॥\nজগদানন্দ কন্দায় প্রণতার্তি হরায় চ।\nনীলাচল নিবাসায় জগন্নাথায় তে নমঃ॥',
      sa: 'ॐ नीलाचल निवासाय नित्याय परमात्मने। बलभद्र सुभद्राभ्यां जगन्नाथाय ते नमः॥ जगदानन्द कन्दाय प्रणतार्ति हराय च। नीलाचल निवासाय जगन्नाथाय ते नमः॥',
      en: 'Salutations to Lord Jagannath, the eternal Supreme Soul of Puri, with Balabhadra and Subhadra, source of all bliss and remover of the distress of those who bow to Him.',
    }
  if (['pickflowers', 'throw'].includes(phase)) {
    if (vow.scope === 'one')
      return {
        id: 'sankalpa-one',
        title: 'সংকল্প · Sankalpa',
        bn: `${who} — শ্রী জগন্নাথায় নমঃ, ইদং নৈবেদ্যং পুষ্পং সমর্পয়ামি।`,
        sa: `${toDevanagari(vow.nameBn || vow.name)}, ${toDevanagari(vow.gotraBn || '')} गोत्र — श्री जगन्नाथाय नमः, इदं नैवेद्यं पुष्पं समर्पयामि।`,
        en: `I offer this food and these flowers to Lord Jagannath, in the name of ${vow.name}.`,
      }
    return {
      id: 'sankalpa',
      title: 'সংকল্প · Sankalpa',
      bn: `${who} — শ্রী জগন্নাথ-বলভদ্র-সুভদ্রা-দেবেভ্যো নমঃ, ইদং নৈবেদ্যং পুষ্পং সমর্পয়ামি।`,
      sa: `${toDevanagari(vow.nameBn || vow.name)}, ${toDevanagari(vow.gotraBn || '')} गोत्र — श्री जगन्नाथ बलभद्र सुभद्रा देवेभ्यो नमः, इदं नैवेद्यं पुष्पं समर्पयामि।`,
      en: `I offer this food and these flowers to Lord Jagannath, Balabhadra and Subhadra, in the name of ${vow.name}.`,
    }
  }
  if (phase === 'putlamp')
    return { id: 'blessing', title: 'আশীর্বাদ · Blessing', bn: 'জয় জগন্নাথ! কল্যাণমস্তু।', sa: 'जय जगन्नाथ! कल्याणमस्तु।', en: 'Jai Jagannath! May you be blessed with well-being.' }
  return {
    id: 'prayer',
    title: 'ভক্তের প্রার্থনা · Repeat softly',
    bn: 'জগন্নাথঃ স্বামী নয়নপথগামী ভবতু মে।',
    sa: 'जगन्नाथः स्वामी नयनपथगामी भवतु मे।',
    en: 'O Lord Jagannath, Master of the Universe, remain forever in the path of my vision.',
  }
}

// swinging things: a group that pivots on the top of its chain. Every group made for the same id keeps
// the same phase (they count from one shared clock), so a flame always swings with its chandelier.
const SW = Object.fromEntries(SWAY.map((s) => [s.id, s]))
const SWAY_T0 = Date.now()
function Sway({ id, style, children }) {
  const s = SW[id]
  const delay = useRef(null)
  if (delay.current === null) delay.current = -(((Date.now() - SWAY_T0) / 1000) % (2 * s.dur))
  return (
    <g className="sway" pointerEvents="none" style={{ ...style, transformOrigin: `${s.pivot[0]}px ${s.pivot[1]}px`, '--a': `${s.a}deg`, '--dur': `${s.dur}s`, animationDelay: `${delay.current.toFixed(3)}s` }}>
      {children}
    </g>
  )
}

// a thrown flower, once it has fallen, simply becomes one of the flowers of the pile on the dais
const landed = (f, id) => ({ id, k: f.k, r: f.r * (f.s2 || 1), x: f.x2, y: f.y2, sx: f.x2, rot: f.r3, d: 0, dl: 0 })


/** Every mantra of a deity, for the Mantra book: the sacred verses the pujari recites, each with its recording when there is one. */
function mantrasOf(god) {
  const none = { name: '', nameBn: '', gotra: '', gotraBn: '', scope: 'one' }
  let list
  if (GOD_CHANTS[god.id]) {
    list = [...GOD_CHANTS[god.id].verses(none).filter((v) => !v.id.startsWith('sankalpa')), GOD_CHANTS[god.id].blessing]
  } else {
    list = [
      { id: 'mantra-' + god.id, title: `${god.script} মন্ত্র · ${god.name} Mantra`, bn: god.mantraBn, sa: god.mantra, en: `Salutations to ${god.name}.` },
      chantFor('pick', none, god),
      ...(god.id === 'jagannath' ? DHYANA.flatMap((d, i) => [d, PRANAM[i]]) : []),
      chantFor('aarti', none, god),
      chantFor('putlamp', none, god),
    ]
  }
  const seen = new Set()
  return list.filter((v) => v && v.bn && !seen.has(v.id) && seen.add(v.id)).map((v) => ({ ...v, url: recordingOf(v.id) }))
}

function MantraBook({ god, onClose, onOffer }) {
  const items = mantrasOf(god)
  const [playing, setPlaying] = useState(null)
  useEffect(() => () => stopChant(), [])
  const listen = (v) => {
    stopChant()
    if (playing === v.id) return setPlaying(null)
    setPlaying(v.id)
    chantSequence([v], {}).then((done) => { if (done) setPlaying((p) => (p === v.id ? null : p)) })
  }
  const close = () => { stopChant(); onClose() }
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/55 p-3" role="dialog" aria-label={`The mantras of ${god.name}`} onClick={close}>
      <div className="plaque flex max-h-[86dvh] w-[min(94vw,620px)] flex-col rounded-3xl p-4 text-[#ffe9b8]" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-[18px] font-semibold text-[#ffd98a]">{god.script} · {god.name}</h2>
            <p className="text-[12px] opacity-75">মন্ত্রসংগ্রহ · The mantras of this sanctum ({items.length})</p>
          </div>
          <button type="button" onClick={close} aria-label="Close" className="cursor-pointer rounded-full bg-white/10 px-3 py-1 hover:bg-white/20">✕</button>
        </div>
        <div className="mt-3 flex-1 space-y-3 overflow-y-auto pr-1">
          {items.map((v) => (
            <section key={v.id} className="rounded-2xl bg-white/5 p-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[13px] font-semibold text-[#ffd98a]">{v.title}</h3>
                {v.url && (
                  <button type="button" onClick={() => listen(v)} className="shrink-0 cursor-pointer rounded-full bg-[#a31217]/80 px-3 py-0.5 text-[12px] hover:bg-[#c01a20]">
                    {playing === v.id ? '■ থামুন · Stop' : '▶ শুনুন · Listen'}
                  </button>
                )}
              </div>
              {v.sa && <p className="mt-1.5 whitespace-pre-line text-[16px] leading-snug" style={{ fontFamily: "'Noto Serif Devanagari', serif" }}>{v.sa}</p>}
              <p className="mt-1.5 whitespace-pre-line text-[16px] leading-snug" style={{ fontFamily: "'Noto Serif Bengali', serif" }}>{v.bn}</p>
              {v.en && <p className="mt-1 text-[12px] italic opacity-75">{v.en}</p>}
            </section>
          ))}
        </div>
        <button type="button" onClick={() => { close(); onOffer() }} className="mt-3 cursor-pointer self-center rounded-full bg-white/10 px-4 py-1.5 text-[13px] hover:bg-white/20">ওঁ · Offer the Om</button>
      </div>
    </div>
  )
}

export default function RoomInside({ god, weather: wx = 'clear', sky, dark, lit, onLight, onBell, onBack }) {
  const weather = { fog: 'overcast', haze: 'clear' }[wx] || wx // the hall has pictures for the six main skies
  useAdminConfig() // Settings changes show at once
  const MAX = maxOfferings()
  const MAX_PILE = 700 // most flowers kept on the dais (and in storage) at once
  const money = useMoney() // the admin has endless money; a guest has a set amount
  const [, setMin] = useState(0)
  useEffect(() => { const t = setInterval(() => setMin((m) => m + 1), 30000); return () => clearInterval(t) }, []) // re-check the puja hours
  const open = pujaOpen()
  setFlowerSet(god.id) // red hibiscus and durva in Ganesha's hall
  const tint = mix(TINT[sky.a], sky.b ? TINT[sky.b] : TINT[sky.a], sky.t)
  const pic = portraitOf(god.id)
  // the pile persists in this browser, so flowers from earlier visits are already settled on the dais
  const [saved] = useState(() => loadOfferings(god.id))
  const [flowers, setFlowers] = useState(() => {
    const top = Math.max(0, ...saved.flowers.map((f) => f.id))
    // (an older save kept the thrown flowers in a list of their own: they join the pile)
    return [...saved.flowers, ...saved.thrown.map((f, i) => landed(f, top + 1 + i))].map((f) => ({ ...f, settled: true }))
  })
  const [offered, setOffered] = useState(saved.count)
  const [flowerNote, setFlowerNote] = useState(null) // the names of the flowers just offered, shown for a few seconds
  const noteTimer = useRef(null)
  useEffect(() => () => clearTimeout(noteTimer.current), [])
  const tally = useRef(0) // flower offerings made since the last puja ended: they come back to the devotee's bag as prasad
  const [dhoop, setDhoop] = useState(false)
  const [chant, setChant] = useState(0)
  const [book, setBook] = useState(false) // the Mantra book is open
  const [pujari, setPujari] = useState('gone') // gone | in | ask | light | aarti | out
  const [sweets, setSweets] = useState([]) // sweets on the dais thali: only the current visitor's
  const [stored, setStored] = useState(() => saved.sweets) // earlier visitors' sweets today, kept on the stand at the right
  const sweetUid = useRef(Math.max(0, ...saved.sweets.map((x) => x.uid)) + 1)
  const [thrown, setThrown] = useState([]) // flowers in the air: once they have fallen they join the pile on the dais
  const thrownId = useRef(1)
  const [vow, setVow] = useState(null) // who the aarti is being done for: { name, gotra, sweets }
  const [heap, setHeap] = useState(0) // the flowers lying on the dais thali: 0 none, 1 a full heap, 2 what is left after he has taken a handful
  const [dakOnThali, setDakOnThali] = useState(null) // the dakshina he has put on the dais thali: the note values (the ₹1 coin is always there)
  const [tbl, setTbl] = useState({ flowers: false, sweets: false }) // the thalis waiting on his table
  const [item, setItem] = useState('sweets') // which thali he is carrying
  const [thaliDown, setThaliDown] = useState(false) // the thali stands on the dais (even with no sweets on it)
  const [kicks, setKicks] = useState({ bellL: 0, bellR: 0 }) // how many times each bell has been struck
  const [flames, setFlames] = useState(0) // wicks lit on his aarti lamp
  const idRef = useRef(Math.max(0, ...saved.flowers.map((f) => f.id)) + saved.thrown.length + 1)
  const periodRef = useRef(periodId())
  const timers = useRef([])
  const bellLoop = useRef(0)
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms))
  const [verse, setVerse] = useState(null) // the verse he is reciting now (shown on the plaque)
  useEffect(() => () => stopChant(), [])
  useEffect(() => { if (pujari === 'gone' || pujari === 'out' || pujari === 'ask') { stopChant(); setVerse(null) } }, [pujari])
  useEffect(() => { if (pujari === 'gone' || pujari === 'ask') setTbl({ flowers: false, sweets: false }) }, [pujari])
  useEffect(() => () => {
    timers.current.forEach(clearTimeout)
    clearInterval(bellLoop.current)
  }, [])
  // clear the dais at the next 9 pm, even if the hall stays open
  useEffect(() => {
    const t = setTimeout(() => {
      periodRef.current = periodId()
      setFlowers([])
      setThrown([])
      setStored([])
      setOffered(0)
    }, msUntilReset())
    return () => clearTimeout(t)
  }, [god.id, offered])
  // everything offered today is kept in this browser (and flushed when the hall is left)
  const strip = (list) => list.map(({ settled, ...f }) => f)
  const keep = useRef(null)
  keep.current = { count: offered, flowers: strip(flowers), thrown: [], sweets: stored }
  useEffect(() => {
    const t = setTimeout(() => saveOfferings(god.id, keep.current), 500)
    return () => clearTimeout(t)
  }, [god.id, offered, flowers, stored])
  useEffect(() => () => saveOfferings(god.id, keep.current), [god.id])
  const offerFlowers = () => {
    // if 9 pm passed while the device slept, the timer may not have fired: start from an empty dais
    const stale = periodRef.current !== periodId()
    periodRef.current = periodId()
    const pile = stale ? [] : flowers
    const used = stale ? 0 : offered
    if (used >= MAX || !canAfford(PRICE.flowers)) return
    spend(PRICE.flowers)
    tally.current += 1
    setFlowerNote(flowerNamesOf(god.id).join(' · '))
    clearTimeout(noteTimer.current)
    noteTimer.current = setTimeout(() => setFlowerNote(null), 4500)
    const batch = makeFlowers(idRef.current, kindsFor(god.id), used)
    idRef.current += batch.length
    const next = [...pile, ...batch].slice(-MAX_PILE) // a heap this high hides its oldest flowers anyway
    setFlowers(next)
    setOffered(used + 1)
    playBell(0.05)
  }
  const offerMantra = () => {
    setChant((c) => c + 1)
    playOm(0.1, 7)
    later(() => playGhanta(0.08, 980), 6800)
  }
  const litRef = useRef(lit)
  litRef.current = lit
  // 1. he walks in with the lamp unlit and asks for your name, gotra and sweets
  const callPujari = () => {
    if (pujari !== 'gone' || !pujaOpen()) return
    setFlames(0)
    setVow(null)
    setPujari('in')
    playPujaStart()
    // he walks in, joins his hands to the gods, then to you with a smile, and then asks
    later(() => {
      setPujari('bow')
      playBell(0.05)
    }, 2900)
    later(() => setPujari('greet'), 2900 + 2000)
    later(() => {
      setPujari('ask')
      playBell(0.05)
    }, 2900 + 2000 + 1900)
  }
  // 6. after the blessing he asks for dakshina; once it is given he thanks the devotee and leaves
  const [given, setGiven] = useState(null) // { total, notes } while he thanks the devotee
  const giveDakshina = (total, notes) => {
    spend(total)
    // he takes the coin and notes, walks to the dais, puts them on the thali, comes back and leaves
    const RECV = 1100
    const WALK = 2900
    const PLACE_MS = REACH_MS.placedak
    setGiven({ total, notes })
    playBell(0.08)
    playGhanta(0.06, 1100)
    // he receives it with a smile, then walks to the donation box and drops it through the slot
    setPujari('receive')
    later(() => setPujari('toDais'), RECV)
    later(() => setPujari('placedak'), RECV + WALK)
    later(() => {
      // the notes and the coin drop through the slot of the donation box: the coin clinks
      playCoinDrop()
    }, RECV + WALK + PLACE_MS * 0.42)
    later(() => {
      setGiven(null)
      setPujari('return')
    }, RECV + WALK + PLACE_MS)
    // back at his table he thanks you with joined hands, then bows to the gods with joined hands, and leaves
    const BACK = RECV + WALK + PLACE_MS + WALK
    later(() => setPujari('thank'), BACK)
    later(() => {
      setPujari('bow')
      playBell(0.05)
    }, BACK + 2000)
    later(() => {
      setPujari('out')
      playGhanta(0.14, 900, true)
    }, BACK + 4000)
    later(() => {
      // the puja is over: the sweets go to the stand at the right, and the two plates are left on the floor, empty
      const mine = vow?.sweets || []
      addToBag({ sweets: mine, flowers: tally.current }) // everything offered is handed back as prasad
      tally.current = 0
      if (mine.length) setStored((p) => [...p, ...mine.map((id) => ({ uid: sweetUid.current++, id }))].slice(-60))
      setSweets([])
      setHeap(3)
      setPujari('gone')
      setVow(null)
    }, BACK + 4000 + 2900)
  }
  const sendAway = () => {
    clearInterval(bellLoop.current)
    setVow(null)
    setPujari('out')
    later(() => setPujari('gone'), 2900)
  }
  // 2. he picks the thali (sweets and flowers) off his table, carries it to the dais and sets it down
  // 3. he takes a handful of flowers from the thali and throws them over the gods
  // 4. he walks back, picks up the lamp, lights the five wicks, then the hall's lamps, and does the aarti in your name
  // 5. he sets the lamp back on his table and leaves
  const beginRitual = (info) => {
    spend(info.sweets.reduce((a, id) => a + sweetPrice(id), 0)) // the sweets are paid for
    // if 9 pm passed while the hall was open, the old pile is gone
    if (periodRef.current !== periodId()) {
      periodRef.current = periodId()
      setFlowers([])
      setThrown([])
      setStored([])
      setOffered(0)
    }
    setDakOnThali(null)
    setVow(info)
    // the visitor has bought the offerings: a thali of flowers and a thali of sweets are set on his table
    setTbl({ flowers: true, sweets: true })
    setItem('flowers')
    // he first finishes turning from you to the gods; only then does he reach for the thali
    const TURNED = 400
    setPujari('turn')
    later(() => setPujari('pick'), TURNED)
    const WALK = 2900 // each walk between his table and the dais
    // ritual order: first the flowers (pushpa) are offered, then the sweets (naivedya), then the lamp (aarti)
    const OFFER = TURNED + REACH_MS.pick // 1. he lifts the thali of flowers
    const PLACE = OFFER + WALK
    const PICKF = PLACE + REACH_MS.place
    const THROW = PICKF + REACH_MS.pickflowers
    const BACK1 = THROW + 4300
    const PICK2 = BACK1 + WALK // 2. he comes back for the thali of sweets
    const OFFER2 = PICK2 + REACH_MS.pick
    const PLACE2 = OFFER2 + WALK
    const BACK = PLACE2 + REACH_MS.place
    const TAKE = BACK + WALK
    const LIGHT = TAKE + REACH_MS.takelamp
    const AARTI = LIGHT + 5300
    later(() => playBell(0.03), TURNED + REACH_MS.pick * 0.5)
    later(() => {
      setTbl((t) => ({ ...t, flowers: false }))
      setPujari('offer')
    }, OFFER)
    later(() => setPujari('place'), PLACE)
    later(() => {
      // the thali of flowers touches the dais
      setHeap(1)
      playBell(0.08)
    }, PLACE + REACH_MS.place * 0.42)
    later(() => setPujari('pickflowers'), PICKF)
    later(() => setHeap(2), PICKF + REACH_MS.pickflowers * 0.45) // he takes a handful from the thali, and a few flowers stay on it
    later(() => { tally.current += 1; setPujari('throw') }, THROW)
    for (let k = 0; k < 14; k++)
      later(() => {
        const batch = makeThrown(thrownId.current, 2, god.id !== 'jagannath' ? [1] : info.scope === 'one' ? [2] : [0, 1, 2], kindsFor(god.id))
        thrownId.current += batch.length
        setThrown((t) => [...t, ...batch])
        // when they have fallen (72% of the arc) they stop being thrown flowers and join the pile
        const ids = new Set(batch.map((f) => f.id))
        later(() => {
          setThrown((t) => t.filter((f) => !ids.has(f.id)))
          setFlowers((p) => [...p, ...batch.map((f) => ({ ...landed(f, idRef.current++), settled: true }))].slice(-800))
        }, Math.round(batch[0].d * 1000 * 0.72) + 60)
        if (k % 3 === 0) playBell(0.03)
      }, THROW + 250 + k * 240)
    later(() => setPujari('return'), BACK1)
    later(() => {
      setItem('sweets')
      setPujari('pick')
      playBell(0.03)
    }, PICK2)
    later(() => {
      setTbl((t) => ({ ...t, sweets: false }))
      setPujari('offer')
    }, OFFER2)
    later(() => setPujari('place'), PLACE2)
    later(() => {
      // the thali of sweets touches the dais: only this visitor's sweets are on it
      setSweets(info.sweets)
      setThaliDown(true)
      playBell(0.08)
      if (info.sweets.length) playGhanta(0.08, 1100)
    }, PLACE2 + REACH_MS.place * 0.42)
    later(() => setPujari('return'), BACK)
    later(() => setPujari('takelamp'), TAKE)
    later(() => setPujari('light'), LIGHT)
    for (let i = 0; i < 5; i++)
      later(() => {
        setFlames(i + 1)
        playIgnite(0.12)
      }, LIGHT + 600 + i * 750)
    later(() => {
      playBell(0.07)
    }, LIGHT + 4600)
    // the aarti lasts exactly as long as the chanting: all the verses, each said in full
    later(() => {
      setPujari('aarti')
      playGhanta(0.1, 1400)
      clearInterval(bellLoop.current)
      let n = 0
      bellLoop.current = setInterval(() => {
        n += 1
        if (n % 2 === 0) playGhanta(0.035, 1380 + (n % 4) * 45) // a soft hand bell, every other swing
        if (n % 8 === 0) playGhanta(0.06, 960, true) // the big temple bell now and then
      }, 700)
      // for all three deities the two closing prayers give way to the dhyana mantra of each of them
      const verses = GOD_CHANTS[god.id]
        ? GOD_CHANTS[god.id].verses(info)
        : ['pick', 'throw', ...(info.scope === 'one' ? ['aarti', 'aarti'] : [])].map((ph) => ({ ...chantFor(ph, info, god) }))
      if (god.id === 'jagannath' && info.scope !== 'one') verses.push(...DHYANA.flatMap((d, i) => [{ ...d }, { ...PRANAM[i] }]))
      verses.forEach((v) => { v.url = recordingOf(v.id) })
      const all3 = verses.find((v) => v.id === 'sankalpa')
      if (all3 && partFiles['dev-jagannath']) all3.urls = ['dev-jagannath', 'dev-balabhadra', 'dev-subhadra', 'offer'].map((k) => partFiles[k])
      // the Sankalpa begins with your name and gotra, said aloud (the recording only has the fixed words)
      const gs = (info.gotra || '').match(/\(([^)]+)\)/)?.[1] || info.gotra
      const sk = verses.find((v) => v.id.startsWith('sankalpa'))
      if (sk) {
        const bnN = `${info.nameBn || info.name}${info.gotraBn ? `, ${info.gotraBn} গোত্র` : ''}`
        sk.nameClips = nameClips(info)
        sk.name = { bn: bnN, sa: toDevanagari(bnN).replace('গোত্র', 'गोत्र'), en: `${info.name}${gs ? `, ${gs} gotra` : ''}` }
      }
      chantSequence(verses, { onItem: setVerse }).then((finished) => {
        if (!finished) return
        // the blessing closes the aarti, then he puts the lamp down and leaves
        clearInterval(bellLoop.current)
        setPujari('putlamp')
        const bl = GOD_CHANTS[god.id] ? { ...GOD_CHANTS[god.id].blessing } : { ...chantFor('putlamp', info, god) }
        bl.url = recordingOf(bl.id)
        setVerse(bl)
        // after the blessing he asks for dakshina, and does not leave until it is given (see giveDakshina)
        chantSequence([bl], { onItem: setVerse }).then((ok) => {
          if (!ok) return
          setVerse(null)
          setPujari('dakshina')
          playBell(0.05)
        })
      })
    }, AARTI)
  }
  useEffect(() => {
    // Esc closes the pujari's question first; only then does it leave the hall
    const key = (e) => e.key === 'Escape' && (pujari === 'ask' ? sendAway() : onBack())
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onBack, pujari])
  // Zoom: look closely at the deity. The camera glides to its goal; the buttons, the wheel and dragging move the goal.
  const HOME_CAM = { s: 1, x: 836, y: 470 }
  const DEITY_CAM = { x: 838, y: 500 }
  const camRef = useRef({ ...HOME_CAM })
  const goal = useRef({ ...HOME_CAM })
  const [cam, setCam] = useState(HOME_CAM)
  const raf = useRef(0)
  const drag = useRef(null)
  const clampGoal = (g) => {
    const w = 1672 / g.s
    const h = 941 / g.s
    g.x = Math.min(1672 - w / 2, Math.max(w / 2, g.x))
    g.y = Math.min(941 - h / 2, Math.max(h / 2, g.y))
  }
  const glide = () => {
    cancelAnimationFrame(raf.current)
    const step = () => {
      const c = camRef.current
      const g = goal.current
      c.s += (g.s - c.s) * 0.2
      c.x += (g.x - c.x) * 0.2
      c.y += (g.y - c.y) * 0.2
      const done = Math.abs(g.s - c.s) < 0.004 && Math.abs(g.x - c.x) < 0.5 && Math.abs(g.y - c.y) < 0.5
      if (done) Object.assign(c, g)
      setCam({ ...c })
      if (!done) raf.current = requestAnimationFrame(step)
    }
    raf.current = requestAnimationFrame(step)
  }
  const zoomBy = (f) => {
    const g = goal.current
    const next = Math.min(4, Math.max(1, g.s * f))
    if (next < 1.05) Object.assign(g, HOME_CAM)
    else {
      if (g.s === 1) Object.assign(g, DEITY_CAM) // the first step in goes to the deity
      g.s = next
      clampGoal(g)
    }
    glide()
  }
  const closeUp = () => {
    Object.assign(goal.current, goal.current.s > 1.05 ? HOME_CAM : { s: 2.6, ...DEITY_CAM })
    clampGoal(goal.current)
    glide()
  }
  useEffect(() => () => cancelAnimationFrame(raf.current), [])
  const sceneRef = useRef(null)
  useEffect(() => {
    const el = sceneRef.current
    if (!el) return
    const wheel = (e) => {
      e.preventDefault()
      zoomBy(e.deltaY < 0 ? 1.25 : 0.8)
    }
    el.addEventListener('wheel', wheel, { passive: false })
    return () => el.removeEventListener('wheel', wheel)
  }, [])
  const dragStart = (e) => {
    if (goal.current.s > 1.05) drag.current = { x: e.clientX, y: e.clientY, moved: false }
  }
  const dragMove = (e) => {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.x
    const dy = e.clientY - d.y
    if (!d.moved && Math.hypot(dx, dy) < 5) return
    d.moved = true
    const box = e.currentTarget.getBoundingClientRect()
    const perPx = 1 / Math.max(box.width / (1672 / camRef.current.s), box.height / (941 / camRef.current.s)) // scene units per screen pixel
    const g = goal.current
    g.x -= dx * perPx
    g.y -= dy * perPx
    clampGoal(g)
    Object.assign(camRef.current, g)
    setCam({ ...camRef.current })
    d.x = e.clientX
    d.y = e.clientY
  }
  const dragEnd = () => { drag.current = null }
  const zoomed = cam.s > 1.05
  return (
    <div className="doorview absolute inset-0 z-10 bg-black">
      <svg ref={sceneRef} className={`size-full ${zoomed ? 'cursor-grab touch-none active:cursor-grabbing' : ''}`} viewBox={`${cam.x - 836 / cam.s} ${cam.y - 470.5 / cam.s} ${1672 / cam.s} ${941 / cam.s}`} preserveAspectRatio="xMidYMid slice" onPointerDown={dragStart} onPointerMove={dragMove} onPointerUp={dragEnd} onPointerLeave={dragEnd} role="group" aria-label={`The sanctum of ${god.name}`}>
        <defs>
          <radialGradient id="rLamp">
            <stop offset="0" stopColor="#fff3c0" stopOpacity=".95" />
            <stop offset=".3" stopColor="#ffb83e" stopOpacity=".5" />
            <stop offset="1" stopColor="#ff8a1e" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="dBrassH" x1="0" x2="1"><stop offset="0" stopColor="#8a5a14" /><stop offset=".45" stopColor="#f3d27a" /><stop offset="1" stopColor="#8a5a14" /></linearGradient>
          <radialGradient id="rAura" cx=".5" cy=".55" r=".5">
            <stop offset="0" stopColor={god.hue} stopOpacity=".5" />
            <stop offset="1" stopColor={god.hue} stopOpacity="0" />
          </radialGradient>
        </defs>
        <image href={roomClean} x="0" y="0" width="1672" height="941" />
        {/* by day (lamps out) the green shutters stand open on the sky and trees; after dark they are closed */}
        <image href={roomOpen} x="0" y="0" width="1672" height="941" style={{ opacity: lit ? 0 : 1, transition: 'opacity 1.2s ease' }} />
        <g style={{ opacity: lit ? 0 : 1, transition: 'opacity 1.2s ease' }} pointerEvents="none">
          <defs>
            <clipPath id="wxGlass">{GLASS.map(([x, y, w, h]) => <rect key={x} x={x} y={y} width={w} height={h} />)}</clipPath>
            <pattern id="wxRain" width="120" height="90" patternUnits="userSpaceOnUse">
              {[6, 27, 49, 70, 93, 111].map((x, i) => <line key={x} x1={x} y1={(i * 29) % 60} x2={x} y2={((i * 29) % 60) + 26} stroke="#dbe9f5" strokeWidth="1.2" strokeLinecap="round" />)}
            </pattern>
          </defs>
          <g clipPath="url(#wxGlass)">
            {WX_IDS.map((id) => (
              <image key={id} href={wxPics[`../assets/weather/${id}.jpg`]} x="0" y="80" width="1672" height="941" preserveAspectRatio="none" style={{ opacity: weather === id ? 1 : 0, transition: 'opacity 2s ease' }} />
            ))}
            {(weather === 'rain' || weather === 'monsoon' || weather === 'storm') && (
              <g transform="rotate(8 836 470)" opacity={weather === 'rain' ? 0.3 : 0.5}>
                <g>
                  <animateTransform attributeName="transform" type="translate" from="0 -90" to="0 0" dur={weather === 'rain' ? '0.55s' : '0.38s'} repeatCount="indefinite" />
                  <rect x="-200" y="-300" width="2100" height="1500" fill="url(#wxRain)" />
                </g>
              </g>
            )}
            {weather === 'storm' && (
              <rect x="0" y="380" width="1672" height="340" fill="#eef4ff" opacity="0">
                <animate attributeName="opacity" dur="7s" repeatCount="indefinite" keyTimes="0;0.6;0.62;0.64;0.67;0.69;1" values="0;0;0.75;0.05;0.5;0;0" />
              </rect>
            )}
          </g>
        </g>
        {god.id === 'shivalinga' && <LingaPot />}
        {/* the hanging bells and chandeliers, cut out of the photo, swing a little */}
        {SWAY.map((w) => (
          <Sway key={w.id} id={w.id}>
            {/* a struck bell swings wider and settles; the key restarts the swing at every strike */}
            <g key={kicks[w.id] || 0} className={kicks[w.id] ? 'bellkick' : undefined} style={{ transformOrigin: `${w.pivot[0]}px ${w.pivot[1]}px` }}>
              <image href={swayPic(w.id)} x={SWAY_BOX[w.id][0]} y={SWAY_BOX[w.id][1]} width={SWAY_BOX[w.id][2]} height={SWAY_BOX[w.id][3]} />
            </g>
          </Sway>
        ))}

        {/* the god: a portrait if one has been added, otherwise the name in Sanskrit */}
        {pic ? (
          <g pointerEvents="none">
            <ellipse cx="838" cy="712" rx={god.id === 'jagannath' ? 215 : 185} ry="11" fill="rgba(40,20,0,.35)" />
            <image href={pic} x={(BOX[god.id] || BOX_ONE)[0]} y={(BOX[god.id] || BOX_ONE)[1]} width={(BOX[god.id] || BOX_ONE)[2]} height={(BOX[god.id] || BOX_ONE)[3]} preserveAspectRatio="xMidYMax meet" style={god.id === 'ramthakur' ? { filter: 'drop-shadow(6px 8px 6px rgba(40,15,5,.55))' } : undefined} />
            {god.id === 'shivalinga' && <LingaWater />}
          </g>
        ) : (
          <g pointerEvents="none">
            <ellipse cx="838" cy="520" rx="150" ry="170" fill="url(#rAura)" />
            <text x="838" y="540" textAnchor="middle" fontSize="92" fill="#d9a441" stroke="#6a4a10" strokeWidth="1.2" style={{ fontFamily: "'Noto Serif Devanagari', serif" }}>{god.glyph}</text>
            <text x="838" y="596" textAnchor="middle" fontSize="30" fill="#7a5a20" style={{ fontFamily: "'Noto Serif Bengali', serif" }}>{god.script}</text>
          </g>
        )}

        <StandLamps />
        {flowers.length > 0 && (() => {
          // the heap's contact shadow on the floor: as wide as the flowers really lie, growing after they have landed
          let lo = Infinity
          let hi = -Infinity
          for (const f of flowers) {
            if (f.x < lo) lo = f.x
            if (f.x > hi) hi = f.x
          }
          return (
            <ellipse
              cy={DAIS_TOP + 22}
              ry="15"
              fill="rgba(40,20,0,.38)"
              pointerEvents="none"
              style={{ cx: (lo + hi) / 2, rx: (hi - lo) / 2 + 22, transition: 'cx 1.2s ease 4s, rx 1.2s ease 4s' }}
            />
          )
        })()}
        <Flowers items={flowers} />
        {/* the two plates stand on top of the pile of flowers, so the flowers never bury them */}
        <DaisSweets items={sweets} show={thaliDown} />
        <Hundi />
        {heap > 0 && <FlowerThali s={heap === 1 ? 1.15 : heap === 2 ? 0.6 : 0} />}
        <Dhoop on={dhoop} />

        <rect width="1672" height="941" fill={`rgb(${tint.join(',')})`} style={{ mixBlendMode: 'multiply' }} pointerEvents="none" />

        {lit && (
          <g pointerEvents="none">
            <FlameDefs />
            <g style={{ mixBlendMode: 'screen' }} opacity={0.75 + dark * 0.25}>
              {FLOOR_LAMPS.map(([x, y]) => <Glow key={x} x={x} y={y} r={1.1} />)}
            </g>
            {FLOOR_LAMPS.map(([x, y]) => <Flame key={x} x={x} y={y} f={1.1} />)}
            {[['big', CHANDELIER, 0.5, 0.6], ['smallL', SMALL.slice(0, 5), 0.32, 0.5], ['smallR', SMALL.slice(5), 0.32, 0.5]].map(([id, pts, r, f]) => (
              <g key={id}>
                <Sway id={id} style={{ mixBlendMode: 'screen', opacity: 0.75 + dark * 0.25 }}>
                  {pts.map(([x, y]) => <Glow key={x} x={x} y={y} r={r} />)}
                </Sway>
                <Sway id={id}>
                  {pts.map(([x, y]) => <Flame key={x} x={x} y={y} f={f} />)}
                </Sway>
              </g>
            ))}
          </g>
        )}

        {/* the pujari and his flowers sit above the lamp glow so it never washes him out; dimmed by night instead of tinted */}
        <g style={{ filter: `brightness(${(1 - dark * 0.45).toFixed(2)})` }}>
          {/* the flowers fall beyond him, in front of the gods, so he stands in front of them */}
          <Thrown items={thrown} />
          <Pujari look={lookOf(god.id)} phase={pujari} flames={flames} item={item} tbl={tbl} carry={vow ? vow.sweets : []} dak={given ? given.notes : []} />
        </g>

        {/* the lamps light by themselves at night; touch a bell to ring it */}
        {LAMP_HITS.map(([x, y, w, h], i) => (
          <rect key={i} x={x} y={y} width={w} height={h} rx="14" fill="transparent" className="doorhit" tabIndex={-1} role="button" aria-hidden="true" pointerEvents="none" />
        ))}
        {BELLS.map(([x, y], i) => (
          <circle key={x} cx={x} cy={y} r="38" fill="transparent" className="doorhit" tabIndex={0} role="button" aria-label="Ring the bell" onClick={() => { setKicks((k) => { const id = i ? 'bellR' : 'bellL'; return { ...k, [id]: k[id] + 1 } }); onBell() }} />
        ))}
      </svg>

      {pujari === 'dakshina' && !given && <DakshinaAsk onGive={giveDakshina} godId={god.id} />}
      {given && (
        <div className="plaque pointer-events-none absolute bottom-14 left-1/2 z-30 w-[min(94vw,420px)] max-sm:bottom-[5.6rem] -translate-x-1/2 rounded-3xl px-5 py-3 text-center text-[#ffe9b8]">
          <p className="text-[15px]">ধন্যবাদ! দক্ষিণা গ্রহণ করলাম — ₹{given.total}</p>
          <p className="text-[12.5px] opacity-80">Thank you. Dakshina received: ₹{given.total}. Jai {god.name}!</p>
        </div>
      )}
      {pujari === 'ask' && <PujariAsk god={god} onOffer={beginRitual} onCancel={sendAway} />}
      {vow && ['turn', 'pick', 'offer', 'place', 'pickflowers', 'throw', 'return', 'takelamp', 'light', 'aarti', 'putlamp'].includes(pujari) && (
        <div className="plaque pointer-events-none absolute top-[52px] right-3 z-20 flex w-[min(270px,36vw)] max-sm:top-[96px] max-sm:right-2 max-sm:w-[min(260px,64vw)] max-sm:px-3 max-sm:py-2 flex-col items-start gap-1 rounded-2xl px-3.5 py-2.5 text-left text-[#ffe9b8]">
          {(() => {
            const c = HAS_PUJARI.includes(god.id) && ['aarti', 'putlamp'].includes(pujari) ? verse : null
            const who = `${vow.nameBn || vow.name}${vow.gotraBn || vow.gotra ? `, ${vow.gotraBn || vow.gotra} গোত্র` : ''}`
            const sw = vow.sweets.length ? `: ${vow.sweets.map((id) => sweetName(id).en).join(', ')}` : ''
            return c ? (
              <>
                <p className="text-[11px] tracking-wide text-[#ffd98a]/80">{c.title}</p>
                <p className="text-[14px] leading-snug whitespace-pre-line text-[#ffd98a]" style={{ fontFamily: "'Noto Serif Bengali', serif" }}>{c.bn}</p>
                <p className="text-[11.5px] leading-snug italic opacity-85">{c.en}</p>
                <p className="text-[11px] opacity-70">{who}{sw}</p>
              </>
            ) : (
              <>
                <p className="text-[14px] text-[#ffd98a]">{god.mantra} · नैवेद्यं समर्पयामि</p>
                <p className="text-[13px]">{who} — আপনার নামে এই নৈবেদ্য নিবেদন করা হল</p>
                <p className="text-[12px] opacity-85">{god.id === 'jagannath' && vow.scope === 'one' ? 'Jagannath only · ' : ''}Offered in the name of {vow.name}{vow.gotra ? `, ${vow.gotra} gotra` : ''}{sw}</p>
              </>
            )
          })()}
        </div>
      )}
      <div className="plaque absolute top-1/2 right-3 z-20 flex -translate-y-1/2 flex-col items-center gap-1.5 rounded-2xl px-1.5 py-2 text-[#ffe9b8]" role="group" aria-label="Zoom · কাছে দেখুন">
        <button type="button" onClick={() => zoomBy(1.6)} disabled={cam.s >= 3.95} aria-label="Zoom in" title="Zoom in · কাছে" className="size-9 cursor-pointer rounded-full bg-white/10 text-[20px] leading-none hover:bg-white/20 disabled:cursor-default disabled:opacity-45">+</button>
        <button type="button" onClick={closeUp} aria-label={zoomed ? 'Show the whole hall' : 'Look at the deity closely'} title={zoomed ? 'Whole hall · পুরো কক্ষ' : 'Look at the deity closely · ঠাকুরকে কাছ থেকে দেখুন'} className="cursor-pointer rounded-full bg-white/10 px-2 py-1 text-[11px] leading-tight hover:bg-white/20">{zoomed ? 'Fit' : 'Close-up'}</button>
        <button type="button" onClick={() => zoomBy(1 / 1.6)} disabled={!zoomed} aria-label="Zoom out" title="Zoom out · দূরে" className="size-9 cursor-pointer rounded-full bg-white/10 text-[20px] leading-none hover:bg-white/20 disabled:cursor-default disabled:opacity-45">−</button>
      </div>
      {flowerNote && <p role="status" className="plaque pointer-events-none absolute inset-x-0 bottom-[6.4rem] mx-auto w-[min(92vw,460px)] max-sm:bottom-[8.6rem] rounded-2xl px-3 py-1.5 text-center text-[12px] text-[#ffe9b8]">Offered to {god.name}: {flowerNote}</p>}
      {!open && HAS_PUJARI.includes(god.id) && <p className="plaque pointer-events-none absolute inset-x-0 bottom-16 mx-auto w-[min(92vw,440px)] max-sm:bottom-[5.6rem] rounded-2xl px-3 py-1.5 text-center text-[12px] text-[#ffe9b8]">{PUJA_HOURS_TEXT}</p>}
      {book && <MantraBook god={god} onClose={() => setBook(false)} onOffer={offerMantra} />}
      <div className="plaque absolute inset-x-0 bottom-3 mx-auto flex w-fit max-w-[94vw] flex-wrap items-center justify-center gap-1.5 rounded-full px-2.5 py-1.5 text-[13px] max-sm:rounded-3xl max-sm:text-[12.5px] text-[#ffe9b8]">
        <button type="button" data-key="red" data-key-label="Flowers · ফুল" onClick={offerFlowers} disabled={offered >= MAX || money < PRICE.flowers} title={offered >= MAX ? 'Today\'s flowers are all offered. The dais is cleared at 9 pm.' : money < PRICE.flowers ? 'Not enough money for flowers · টাকা নেই' : `₹${PRICE.flowers} a time · প্রতিবার ₹${PRICE.flowers}`} className="cursor-pointer rounded-full bg-white/10 px-3 py-1 hover:bg-white/20 disabled:cursor-default disabled:opacity-55">Flowers · ফুল <span className="text-[#ffd98a]">₹{PRICE.flowers}</span> <span className="opacity-70">{MAX === Infinity ? `${offered} · ∞` : `${offered}/${MAX}`}</span></button>
        <button type="button" data-key="green" data-key-label="Dhoop · ধূপ" onClick={() => { if (!dhoop) { if (!canAfford(PRICE.dhoop)) return; spend(PRICE.dhoop) } setDhoop((d) => !d) }} disabled={!dhoop && money < PRICE.dhoop} title={dhoop ? undefined : `₹${PRICE.dhoop} · ধূপ`} aria-pressed={dhoop} className={`cursor-pointer rounded-full px-3 py-1 disabled:cursor-default disabled:opacity-55 ${dhoop ? 'bg-[#a31217]/80' : 'bg-white/10 hover:bg-white/20'}`}>Dhoop · ধূপ {!dhoop && <span className="text-[#ffd98a]">₹{PRICE.dhoop}</span>}</button>
        <button type="button" data-key="yellow" data-key-label="Mantra · মন্ত্র" onClick={() => setBook(true)} className="cursor-pointer rounded-full bg-white/10 px-3 py-1 hover:bg-white/20">Mantra · মন্ত্র</button>
        {/* each god will get their own pujari; for now Jagannath's and Ganesha's rooms have one */}
        <span className="px-2 text-[12px] opacity-90">টাকা <b className="text-[#ffd98a]">{showMoney(money)}</b></span>
        {HAS_PUJARI.includes(god.id) && (
          <button type="button" data-key="blue" data-key-label="Pujari · পূজারি" onClick={callPujari} disabled={pujari !== 'gone' || !open} title={open ? undefined : PUJA_HOURS_TEXT} className="cursor-pointer rounded-full bg-white/10 px-3 py-1 hover:bg-white/20 disabled:cursor-default disabled:opacity-55">Pujari · পূজারি</button>
        )}
      </div>
    </div>
  )
}
