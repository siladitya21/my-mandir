import { getGod } from '../engine/adminConfig'
import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { DEFAULT_LOOK } from '../data/pujariLooks'
import { faceOf } from '../data/pujariFaces'
import { NOTES, moneyPic } from './DakshinaAsk'
import dhoopImg from '../assets/dhoop.webp'
import tableImg from '../assets/table.webp'
import hundiImg from '../assets/hundi.webp'
import trayImg from '../assets/tray.webp'
import lampImg from '../assets/lamp.webp'
import bellImg from '../assets/bell.webp'
import { SweetIcon } from './Sweets'

// Offerings for the sanctum hall: flowers, dhoop, mantra and the pujari's aarti.
// Everything is drawn in the hall picture's own coordinates (1672 x 941).

const GOLD = '#e8b84a'
const LookCtx = createContext(DEFAULT_LOOK) // how the pujari of this hall looks (see data/pujariLooks.js)
const useLook = () => useContext(LookCtx)
const SKIN = 'url(#pSkinG)' // shaded skin: darker on the side away from the light

// ---------- flowers ----------
// Flowers offered to Lord Jagannath: tulsi (most essential), lotus, champa, jasmine, marigold,
// tagara, rajnigandha, kadamba and shiuli. Red jaba is Kali's flower, so it is not offered here.
function Lotus({ r, c1, c2 }) {
  return (
    <g>
      {Array.from({ length: 8 }, (_, i) => <ellipse key={i} cy={-r * 0.6} rx={r * 0.3} ry={r * 0.7} fill={c1} stroke="rgba(120,30,60,.3)" strokeWidth=".6" transform={`rotate(${i * 45})`} />)}
      {Array.from({ length: 5 }, (_, i) => <ellipse key={i} cy={-r * 0.4} rx={r * 0.24} ry={r * 0.5} fill={c2} transform={`rotate(${i * 72 + 20})`} />)}
      <circle r={r * 0.2} fill="#f2c230" />
    </g>
  )
}
function Champa({ r, c1, c2 }) {
  return (
    <g>
      {Array.from({ length: 5 }, (_, i) => <ellipse key={i} cy={-r * 0.55} rx={r * 0.3} ry={r * 0.75} fill={c1} stroke="rgba(120,80,0,.3)" strokeWidth=".6" transform={`rotate(${i * 72})`} />)}
      <circle r={r * 0.2} fill={c2} />
    </g>
  )
}
function Kadamba({ r }) {
  return (
    <g>
      <circle r={r * 0.62} fill="#f6b42a" stroke="rgba(120,70,0,.35)" strokeWidth=".6" />
      {Array.from({ length: 14 }, (_, i) => <line key={i} x1="0" y1="0" x2="0" y2={-r * 0.95} stroke="#fbe38a" strokeWidth="1.1" strokeLinecap="round" transform={`rotate(${i * 25.7})`} />)}
    </g>
  )
}
function Tulsi({ r }) {
  return (
    <g>
      <path d={`M0,${r * 0.9} L0,${-r * 0.7}`} stroke="#3f6b2a" strokeWidth="1.2" />
      {[-1, 1].map((s) => [0.5, 0, -0.4].map((y, i) => (
        <ellipse key={`${s}${i}`} cx={s * r * 0.4} cy={y * r} rx={r * 0.4} ry={r * 0.22} fill={i % 2 ? '#4d8a35' : '#3a7328'} stroke="rgba(10,50,10,.35)" strokeWidth=".5" transform={`rotate(${s * -25} ${s * r * 0.4} ${y * r})`} />
      )))}
      <ellipse cy={-r * 0.75} rx={r * 0.14} ry={r * 0.3} fill="#7a4e8c" />
    </g>
  )
}
function Marigold({ r, c1, c2 }) {
  return (
    <g>
      {Array.from({ length: 9 }, (_, i) => <ellipse key={i} cy={-r * 0.55} rx={r * 0.36} ry={r * 0.62} fill={c1} stroke="rgba(90,40,0,.3)" strokeWidth=".6" transform={`rotate(${i * 40})`} />)}
      {Array.from({ length: 6 }, (_, i) => <ellipse key={i} cy={-r * 0.3} rx={r * 0.25} ry={r * 0.38} fill={c2} transform={`rotate(${i * 60 + 15})`} />)}
      <circle r={r * 0.18} fill="#a8561a" />
    </g>
  )
}
// jasmine (mallika / jui / jai): small white star with a pointed tip
function Jasmine({ r }) {
  return (
    <g>
      {Array.from({ length: 7 }, (_, i) => <ellipse key={i} cy={-r * 0.5} rx={r * 0.2} ry={r * 0.55} fill="#fffef8" stroke="rgba(110,100,60,.35)" strokeWidth=".5" transform={`rotate(${i * 51.4})`} />)}
      <circle r={r * 0.12} fill="#f2e6a0" />
    </g>
  )
}
// tagara (crape jasmine): five broad white petals twisted like a pinwheel
function Tagara({ r }) {
  return (
    <g>
      {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M0,0 C${r * 0.9},${-r * 0.2} ${r * 0.7},${-r * 0.95} ${r * 0.05},${-r * 0.9} C${r * 0.3},${-r * 0.5} ${r * 0.1},${-r * 0.2} 0,0 Z`} fill="#fffdf6" stroke="rgba(110,100,60,.35)" strokeWidth=".5" transform={`rotate(${i * 72})`} />)}
      <circle r={r * 0.12} fill="#f4d23a" />
    </g>
  )
}
// rajnigandha (tuberose): a spike of white waxy blooms
function Tuberose({ r }) {
  return (
    <g>
      <path d={`M0,${r * 1.1} L0,${-r * 1.1}`} stroke="#6f9a4a" strokeWidth="1.3" />
      {[0.8, 0.45, 0.1, -0.25, -0.6].map((y, i) => [-1, 1].map((s) => (
        <ellipse key={`${i}${s}`} cx={s * r * 0.28} cy={y * r} rx={r * 0.2} ry={r * 0.32} fill="#fffef9" stroke="rgba(110,100,60,.35)" strokeWidth=".5" transform={`rotate(${s * 28} ${s * r * 0.28} ${y * r})`} />
      )))}
      <ellipse cy={-r * 1.02} rx={r * 0.12} ry={r * 0.22} fill="#e9f0d4" />
    </g>
  )
}
// shiuli (night-flowering jasmine): white petals, orange tube
function Shiuli({ r }) {
  return (
    <g>
      {Array.from({ length: 5 }, (_, i) => <ellipse key={i} cy={-r * 0.5} rx={r * 0.26} ry={r * 0.55} fill="#fffefb" stroke="rgba(110,100,60,.3)" strokeWidth=".5" transform={`rotate(${i * 72})`} />)}
      <circle r={r * 0.28} fill="#f58a2a" />
      <circle r={r * 0.12} fill="#e2661a" />
    </g>
  )
}

// Tulsi is the most essential, so it is drawn most often; the rest are the fragrant blooms.
/** Red hibiscus (japa), Ganesha's own flower: five broad crimson petals, a long stamen column with golden pollen. */
function Hibiscus({ r }) {
  return (
    <g>
      {Array.from({ length: 5 }, (_, i) => (
        <path key={i} d={`M0,0 C${-r * 0.55},${-r * 0.35} ${-r * 0.7},${-r * 1.15} ${-r * 0.1},${-r * 1.2} C${r * 0.5},${-r * 1.2} ${r * 0.62},${-r * 0.35} 0,0 Z`} fill={i % 2 ? '#d9111f' : '#c20a1b'} stroke="rgba(90,0,10,.5)" strokeWidth=".6" transform={`rotate(${i * 72 + 8})`} />
      ))}
      <circle r={r * 0.2} fill="#7a0710" />
      <path d={`M0,0 Q${r * 0.25},${-r * 0.55} ${r * 0.55},${-r * 0.95}`} stroke="#f7e3a0" strokeWidth={r * 0.12} fill="none" strokeLinecap="round" />
      {[0, 1, 2, 3].map((i) => <circle key={i} cx={r * (0.45 + i * 0.05)} cy={-r * (0.78 + i * 0.07)} r={r * 0.08} fill="#f2c230" />)}
    </g>
  )
}
/** Bilva (bael) leaf, Shiva's own: three glossy leaflets on one stem. */
function Bilva({ r }) {
  return (
    <g>
      <path d={`M0,${r * 0.9} L0,${-r * 0.2}`} stroke="#2f6a22" strokeWidth={r * 0.14} strokeLinecap="round" />
      {[[0, -0.55, 0], [-0.5, -0.05, -58], [0.5, -0.05, 58]].map(([x, y, a], i) => (
        <g key={i} transform={`translate(${x * r} ${y * r}) rotate(${a})`}>
          <path d={`M0,${r * 0.45} C${-r * 0.5},${r * 0.1} ${-r * 0.4},${-r * 0.7} 0,${-r * 0.95} C${r * 0.4},${-r * 0.7} ${r * 0.5},${r * 0.1} 0,${r * 0.45} Z`} fill={i ? '#3f8a2c' : '#4d9a38'} stroke="rgba(10,50,10,.45)" strokeWidth=".6" />
          <path d={`M0,${r * 0.4} L0,${-r * 0.8}`} stroke="rgba(220,255,200,.55)" strokeWidth=".6" />
        </g>
      ))}
    </g>
  )
}
/** Durva: the sacred three-bladed grass, offered to Ganesha in a little bunch tied with thread. */
function Durva({ r }) {
  return (
    <g>
      {[-26, -13, 0, 13, 26].map((a, i) => (
        <path key={i} d={`M0,${r * 0.6} Q${a * 0.05},${-r * 0.3} ${a * 0.09},${-r * 1.15 - (i % 2) * r * 0.2}`} stroke={i % 2 ? '#4f9a3a' : '#3f8a2c'} strokeWidth={r * 0.2} fill="none" strokeLinecap="round" transform={`rotate(${a} 0 ${r * 0.6})`} />
      ))}
      <path d={`M${-r * 0.22},${r * 0.35} L${r * 0.22},${r * 0.35}`} stroke="#d8a32a" strokeWidth={r * 0.14} strokeLinecap="round" />
    </g>
  )
}

/** Dayana (davana): a feathery, silvery-green sprig with a sharp perfume, offered to Lord Jagannath. */
function Dayana({ r }) {
  return (
    <g>
      <path d={`M0,${r * 0.95} Q${r * 0.1},0 0,${-r * 1.05}`} stroke="#7d9d68" strokeWidth={r * 0.1} fill="none" strokeLinecap="round" />
      {[0.7, 0.4, 0.1, -0.2, -0.5, -0.8].flatMap((y, i) => [-1, 1].map((sd) => (
        <g key={`${i}${sd}`} transform={`translate(0 ${y * r}) rotate(${sd * 58})`}>
          <path d={`M0,0 L0,${-r * (0.62 - i * 0.04)}`} stroke={i % 2 ? '#9bb98a' : '#86a874'} strokeWidth={r * 0.09} strokeLinecap="round" />
          <path d={`M0,${-r * 0.2} L${-r * 0.12},${-r * 0.38} M0,${-r * 0.32} L${r * 0.12},${-r * 0.48}`} stroke="#b4cca4" strokeWidth={r * 0.06} strokeLinecap="round" />
        </g>
      )))}
    </g>
  )
}
/** Marua (sweet marjoram): small oval grey-green leaves in pairs along a stem. */
function Marua({ r }) {
  return (
    <g>
      <path d={`M0,${r * 0.95} L0,${-r * 0.95}`} stroke="#6f8f5a" strokeWidth={r * 0.1} strokeLinecap="round" />
      {[0.65, 0.25, -0.15, -0.55].flatMap((y, i) => [-1, 1].map((sd) => (
        <ellipse key={`${i}${sd}`} cx={sd * r * 0.3} cy={y * r} rx={r * 0.3} ry={r * 0.17} fill={i % 2 ? '#7da466' : '#6a9356'} stroke="rgba(20,60,15,.4)" strokeWidth=".5" transform={`rotate(${sd * -32} ${sd * r * 0.3} ${y * r})`} />
      )))}
      <ellipse cy={-r * 0.95} rx={r * 0.17} ry={r * 0.12} fill="#8db374" />
    </g>
  )
}
/** Dhatura, Shiva's flower: a white trumpet seen from above, five long points, faint violet streaks. */
function Dhatura({ r }) {
  return (
    <g>
      <path d={Array.from({ length: 5 }, (_, i) => { const a = (i / 5) * Math.PI * 2 - Math.PI / 2, b = a + Math.PI / 5; return `${i ? 'L' : 'M'}${(Math.cos(a) * r * 1.05).toFixed(1)},${(Math.sin(a) * r * 1.05).toFixed(1)} L${(Math.cos(b) * r * 0.55).toFixed(1)},${(Math.sin(b) * r * 0.55).toFixed(1)}` }).join(' ') + ' Z'} fill="#fffdf8" stroke="rgba(110,90,140,.45)" strokeWidth=".6" strokeLinejoin="round" />
      <circle r={r * 0.46} fill="#f2ecf8" stroke="rgba(120,90,160,.4)" strokeWidth=".5" />
      {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M0,0 L0,${-r * 0.42}`} stroke="#9a78c0" strokeWidth=".7" transform={`rotate(${i * 72})`} />)}
      <circle r={r * 0.14} fill="#e8d86a" />
    </g>
  )
}
/** Akanda (madar / calotropis): five waxy pale-lilac petals with purple tips and a little crown in the middle. */
function Akanda({ r }) {
  return (
    <g>
      {Array.from({ length: 5 }, (_, i) => <ellipse key={i} cy={-r * 0.55} rx={r * 0.34} ry={r * 0.6} fill="#e6dcf4" stroke="rgba(100,70,150,.5)" strokeWidth=".6" transform={`rotate(${i * 72})`} />)}
      {Array.from({ length: 5 }, (_, i) => <ellipse key={i} cy={-r * 0.95} rx={r * 0.18} ry={r * 0.14} fill="#8a62b8" transform={`rotate(${i * 72})`} />)}
      <circle r={r * 0.3} fill="#f6f0fb" stroke="rgba(100,70,150,.5)" strokeWidth=".5" />
      <circle r={r * 0.14} fill="#7a52a8" />
    </g>
  )
}
/** Aparajita (butterfly pea), Durga's flower: deep blue petals with a white-and-yellow throat. */
function Aparajita({ r }) {
  return (
    <g>
      {Array.from({ length: 5 }, (_, i) => <ellipse key={i} cy={-r * 0.5} rx={r * 0.42} ry={r * 0.62} fill={i ? '#2a4fd2' : '#2340b8'} stroke="rgba(10,20,90,.5)" strokeWidth=".6" transform={`rotate(${i * 72 + 10})`} />)}
      <ellipse cy={-r * 0.3} rx={r * 0.2} ry={r * 0.36} fill="#eef3ff" />
      <circle r={r * 0.14} fill="#f6d640" />
    </g>
  )
}

const KINDS = [
  { t: 'tulsi' },
  { t: 'tulsi' },
  { t: 'tulsi' },
  { t: 'tulsi' },
  { t: 'lotus', c1: '#f6a6c4', c2: '#fde3ee' },
  { t: 'lotus', c1: '#fffaf0', c2: '#f9d6e3' },
  { t: 'champa', c1: '#fff2c4', c2: '#f4a62a' },
  { t: 'champa', c1: '#fffdf2', c2: '#f2c230' },
  { t: 'jasmine' },
  { t: 'jasmine' },
  { t: 'marigold', c1: '#ff9a1f', c2: '#ffd23f' },
  { t: 'marigold', c1: '#ffb81f', c2: '#fff1b8' },
  { t: 'tagara' },
  { t: 'tuberose' },
  { t: 'kadamba' },
  { t: 'shiuli' },
]

// What each god is offered, and what he is never offered (the offering follows the temple tradition):
//  Jagannath, Balabhadra, Subhadra: tulsi, dayana, marua leaves; lotus, champa, jasmine, tagar, marigold. Never aparajita or kaner.
//  Ganesha: durva, bel patra; red hibiscus, marigold. Never tulsi.
//  Radha Krishna: tulsi (manjari); kadamba, parijat (shiuli), lotus, jasmine. Never dhatura or akanda.
//  Shiva: bel patra; dhatura, akanda (madar), white tagar. Never tulsi, ketaki or champa.
//  Kali Ma (and Digital Kali): bel patra; red hibiscus. Never tulsi or durva.
//  Durga: bel patra; red hibiscus, shiuli, aparajita, lotus. Never durva or madar.
const HIB = { t: 'hibiscus' }
const DUR = { t: 'durva' }
const BIL = { t: 'bilva' }
const MAR = { t: 'marigold', c1: '#ff9a1f', c2: '#ffd23f' }
const LOT = { t: 'lotus', c1: '#f6a6c4', c2: '#fde3ee' }
const WLOT = { t: 'lotus', c1: '#fffaf0', c2: '#f9d6e3' }
const JAS = { t: 'jasmine' }
const TUL = { t: 'tulsi' }
const DAY = { t: 'dayana' }
const MAU = { t: 'marua' }
const CHA = { t: 'champa', c1: '#fff2c4', c2: '#f4a62a' }
const TAG = { t: 'tagara' }
const KAD = { t: 'kadamba' }
const SHI = { t: 'shiuli' }
const DHA = { t: 'dhatura' }
const AKA = { t: 'akanda' }
const APA = { t: 'aparajita' }
export const GOD_KINDS = {
  jagannath: [TUL, TUL, TUL, DAY, DAY, MAU, MAU, LOT, LOT, WLOT, CHA, CHA, JAS, JAS, TAG, TAG, MAR, MAR],
  ganesha: [HIB, HIB, HIB, HIB, HIB, DUR, DUR, DUR, DUR, BIL, BIL, BIL, MAR, MAR],
  radhakrishna: [TUL, TUL, TUL, TUL, KAD, KAD, KAD, SHI, SHI, SHI, LOT, WLOT, JAS, JAS],
  shiva: [BIL, BIL, BIL, BIL, BIL, BIL, DHA, DHA, DHA, AKA, AKA, AKA, TAG, TAG],
  kali: [HIB, HIB, HIB, HIB, HIB, HIB, HIB, HIB, BIL, BIL],
  shivalinga: [BIL, BIL, BIL, BIL, BIL, BIL, DHA, DHA, AKA, AKA, TAG],
  digitalkali: [HIB, HIB, HIB, HIB, HIB, HIB, HIB, HIB, BIL, BIL],
  durga: [BIL, BIL, BIL, HIB, HIB, HIB, SHI, SHI, APA, APA, LOT, LOT],
  hanuman: [HIB, HIB, HIB, HIB, MAR, MAR, MAR, JAS, JAS, LOT, CHA, TUL, TUL],
  narasimha: [TUL, TUL, TUL, TUL, LOT, LOT, WLOT, JAS, JAS, CHA, MAR, BIL],
  venkateswara: [TUL, TUL, TUL, TUL, LOT, LOT, JAS, JAS, MAR, CHA, SHI],
  chaitanya: [TUL, TUL, TUL, TUL, KAD, KAD, JAS, JAS, LOT, MAR, SHI, CHA],
  manasa: [WLOT, WLOT, WLOT, CHA, CHA, JAS, JAS, SHI, LOT, MAR, APA],
}
const FLOWER_NAME = {
  hibiscus: 'Jaba (red hibiscus)', durva: 'Durva grass', bilva: 'Bel leaf', marigold: 'Genda (marigold)', lotus: 'Padma (lotus)',
  jasmine: 'Jasmine', tulsi: 'Tulsi', dayana: 'Dayana', marua: 'Marua', champa: 'Champa', tagara: 'Tagar', kadamba: 'Kadamba',
  shiuli: 'Shiuli', dhatura: 'Dhutura', akanda: 'Akanda (madar)', aparajita: 'Aparajita',
}
// Every flower and leaf the admin can choose from: key, name, and how it is drawn.
export const ALL_FLOWERS = [
  ['hibiscus', 'Jaba (red hibiscus)', HIB], ['marigold', 'Genda (marigold)', MAR], ['lotus', 'Padma (lotus)', LOT], ['whitelotus', 'White lotus', WLOT],
  ['jasmine', 'Jasmine', JAS], ['tulsi', 'Tulsi', TUL], ['champa', 'Champa', CHA], ['kadamba', 'Kadamba', KAD], ['shiuli', 'Shiuli', SHI],
  ['bilva', 'Bel leaf', BIL], ['durva', 'Durva grass', DUR], ['dayana', 'Dayana', DAY], ['marua', 'Marua', MAU], ['tagara', 'Tagar', TAG],
  ['dhatura', 'Dhutura', DHA], ['akanda', 'Akanda (madar)', AKA], ['aparajita', 'Aparajita', APA],
].map(([key, name, kind]) => ({ key, name, kind }))
const keyOfKind = (k) => (k.t === 'lotus' && k.c1 === '#fffaf0' ? 'whitelotus' : k.t)
/** The built-in flowers of a god, as keys (most important first). */
export const defaultFlowerKeys = (godId) => [...new Set((GOD_KINDS[godId] || []).map(keyOfKind))]
/** The flower keys in use in a god's hall: the admin's choice, else the built-in set. */
export const flowerKeysOf = (godId) => getGod(godId).flowers?.length ? getGod(godId).flowers : defaultFlowerKeys(godId)
/** The drawn kinds for a god's offerings (earlier in the list = more of them), or undefined for the general mix. */
export const kindsFor = (godId) => {
  const custom = getGod(godId).flowers
  if (!custom?.length) return GOD_KINDS[godId]
  return custom.flatMap((key, i) => {
    const f = ALL_FLOWERS.find((x) => x.key === key)
    return f ? Array(i < 2 ? 3 : i < 5 ? 2 : 1).fill(f.kind) : []
  })
}
/** A small picture of one flower, for the Settings page. */
export function FlowerSwatch({ flowerKey }) {
  const f = ALL_FLOWERS.find((x) => x.key === flowerKey)
  return f ? <svg viewBox="-16 -16 32 32" className="size-9" aria-hidden="true">{bloom(f.kind, 11)}</svg> : null
}
/** The names of the flowers and leaves offered in a god's hall, for the label that says what has been offered. */
export const flowerNamesOf = (godId) => flowerKeysOf(godId).map((k) => ALL_FLOWERS.find((f) => f.key === k)?.name || k)
let pool = null
/** The hall tells the flowers whose room it is, so the heap and the handful on the thali match the offering. */
export const setFlowerSet = (godId) => { const kinds = kindsFor(godId); pool = kinds ? [...new Map(kinds.map((k) => [k.t + (k.c1 || ''), k])).values()] : null }
const HAND_COLOUR = { hibiscus: '#d9111f', durva: '#4f9a3a', bilva: '#3f8a2c', marigold: '#ff9a1f', jasmine: '#fffaf0', lotus: '#f6a6c4', tulsi: '#3a7328', dayana: '#8fae7a', marua: '#6c9a52', champa: '#fff2c4', tagara: '#fffdf6', kadamba: '#f6b42a', shiuli: '#fffefb', dhatura: '#fffdf8', akanda: '#e6dcf4', aparajita: '#2a4fd2' }

// the flowers are pictures (src/assets/flowers/<key>.webp); a kind without a picture is drawn in code
const flowerPics = import.meta.glob('../assets/flowers/*.webp', { eager: true, query: '?url', import: 'default' })
const bloom = (k, r) => {
  const pic = flowerPics[`../assets/flowers/${keyOfKind(k)}.webp`]
  if (pic) {
    const sz = r * 2.3
    return <image href={pic} x={-sz / 2} y={-sz / 2} width={sz} height={sz} preserveAspectRatio="xMidYMid meet" />
  }
  switch (k.t) {
    case 'bilva': return <Bilva r={r * 1.1} />
    case 'dayana': return <Dayana r={r * 1.1} />
    case 'marua': return <Marua r={r * 1.05} />
    case 'dhatura': return <Dhatura r={r} />
    case 'akanda': return <Akanda r={r} />
    case 'aparajita': return <Aparajita r={r * 0.95} />
    case 'hibiscus': return <Hibiscus r={r * 1.05} />
    case 'durva': return <Durva r={r * 1.1} />
    case 'tulsi': return <Tulsi r={r} />
    case 'lotus': return <Lotus r={r * 1.15} c1={k.c1} c2={k.c2} />
    case 'champa': return <Champa r={r} c1={k.c1} c2={k.c2} />
    case 'jasmine': return <Jasmine r={r * 0.8} />
    case 'marigold': return <Marigold r={r} c1={k.c1} c2={k.c2} />
    case 'tagara': return <Tagara r={r * 0.9} />
    case 'tuberose': return <Tuberose r={r} />
    case 'shiuli': return <Shiuli r={r * 0.85} />
    default: return <Kadamba r={r} />
  }
}

/** Make one handful of flowers that will fall onto the dais and stay there.
 *  `level` is how many handfuls are already offered: the higher it is, the taller the mound the new ones
 *  fill (tallest in the middle, filled from the ground up), so an unlimited offering builds a heap. */
// the heap lies on the marble floor in front of the dais (each god's own platform is part of its picture and they all differ):
// its middle, half-width at the base, and the line of the floor the flowers rest on
export const DAIS_MID = 838
export const DAIS_HALF = 200
export const DAIS_TOP = 758 // the floor at the foot of the steps
export function makeFlowers(startId, kinds = KINDS, level = 0) {
  // a small, tight heap at first; it widens and rises with every handful, up to the full width of the dais
  const half = Math.min(DAIS_HALF, 45 + level * 4)
  const lift = Math.min(150, 16 + level * 1.6)
  return Array.from({ length: 26 }, (_, i) => {
    const k = kinds[Math.floor(Math.random() * kinds.length)]
    const x = DAIS_MID + (Math.random() * 2 - 1) * half
    const dx = (x - DAIS_MID) / half
    const mound = lift * Math.max(0, 1 - Math.pow(Math.abs(dx), 1.5))
    return {
      id: startId + i,
      k,
      r: 8 + Math.random() * 5,
      x,
      // from the floor up to the surface of the mound, evenly, so it is solid all the way down and not an arch
      y: DAIS_TOP + Math.random() * 16 - mound * Math.random(),
      sx: x + (Math.random() - 0.5) * 220,
      rot: Math.round((Math.random() - 0.5) * 540),
      d: 2.2 + Math.random() * 1.6,
      dl: Math.random() * 1.4,
    }
  })
}

export function Flowers({ items }) {
  return (
    <g pointerEvents="none">
      {items.map((f) => (
        <g key={f.id} className={f.settled ? 'petal settled' : 'petal'} style={{ '--x': `${f.x}px`, '--y': `${f.y}px`, '--sx': `${f.sx}px`, '--rot': `${f.rot}deg`, '--d': `${f.d}s`, '--dl': `${f.dl}s` }}>
          {bloom(f.k, f.r)}
        </g>
      ))}
    </g>
  )
}

// ---------- flowers the pujari throws over the gods ----------
export const DAIS_SPOT = [730, 792, 0.9] // where he stands to make the offering: x, y (feet), scale
/** Where the heap of flowers lies: in the middle of its own small thali, in front of the sweets thali on the dais. */
export const HEAP_AT = [782, 759]
const THROW_FROM = [DAIS_SPOT[0] + 90 * DAIS_SPOT[2], DAIS_SPOT[1] - 234 * DAIS_SPOT[2]] // his raised hand
const GODS_X = [724, 839, 956] // Balabhadra, Subhadra, Jagannath

/** Flowers that fly in an arc from the pujari's hand and settle on the gods' garlands (and the thali). */
export function makeThrown(startId, n, gods = [0, 1, 2], kinds = KINDS) {
  return Array.from({ length: n }, (_, i) => {
    const onThali = false // the thali is taken away after the puja, so no flower stays on it
    const g = gods[Math.floor(Math.random() * gods.length)]
    const x1 = onThali ? 838 + (Math.random() - 0.5) * 230 : GODS_X[g] + (Math.random() - 0.5) * 96
    const y1 = onThali ? 736 + (Math.random() - 0.5) * 14 : g === 1 ? 560 + Math.random() * 90 : 505 + Math.random() * 130
    const x0 = THROW_FROM[0] + (Math.random() - 0.5) * 12
    const y0 = THROW_FROM[1] + (Math.random() - 0.5) * 12
    return {
      id: startId + i,
      k: kinds[Math.floor(Math.random() * kinds.length)],
      r: 6.5 + Math.random() * 3.5,
      x0, y0, x1, y1,
      xm: (x0 + x1) / 2,
      ym: Math.min(y0, y1) - 70 - Math.random() * 40,
      r1: Math.round((Math.random() - 0.5) * 300),
      r2: Math.round((Math.random() - 0.5) * 540),
      // they settle in the same place as the flowers of the Flowers button, so there is one pile
      // after touching the gods a flower simply drops straight down into the pile, not sideways across the hall
      x2: onThali ? x1 : Math.max(DAIS_MID - DAIS_HALF, Math.min(DAIS_MID + DAIS_HALF, x1 + (Math.random() - 0.5) * 80)),
      y2: onThali ? y1 : DAIS_TOP + Math.random() * 16,
      s2: 1.25, // the same size as the flowers of the Flowers button
      r3: Math.round((Math.random() - 0.5) * 700),
      d: 4.2 + Math.random() * 0.6,
    }
  })
}

export function Thrown({ items }) {
  return (
    <g pointerEvents="none">
      {items.map((f) => (
        <g
          key={f.id}
          className={f.settled ? 'throw settled' : 'throw'}
          style={{ '--x0': `${f.x0}px`, '--y0': `${f.y0}px`, '--xm': `${f.xm}px`, '--ym': `${f.ym}px`, '--x1': `${f.x1}px`, '--y1': `${f.y1}px`, '--r1': `${f.r1}deg`, '--r2': `${f.r2}deg`, '--x2': `${f.x2}px`, '--y2': `${f.y2}px`, '--r3': `${f.r3}deg`, '--s2': f.s2 || 0.95, '--d': `${f.d}s` }}
        >
          {bloom(f.k, f.r)}
        </g>
      ))}
    </g>
  )
}

// ---------- dhoop ----------
const STANDS = [[716, 744], [960, 744]]
const PUFFS = [0, 1.2, 2.4, 3.6, 4.8, 6]
// glowing tips of the three sticks, relative to the base of the stand
const TIPS = [[-24, -123], [0, -128], [24, -123]]

export function Dhoop({ on }) {
  if (!on) return null
  return (
    <g pointerEvents="none">
      <defs>
        <radialGradient id="hSmoke">
          <stop offset="0" stopColor="#5d5864" stopOpacity="1" />
          <stop offset=".55" stopColor="#6c6772" stopOpacity=".6" />
          <stop offset="1" stopColor="#6c6772" stopOpacity="0" />
        </radialGradient>
      </defs>
      {STANDS.map(([x, y], s) => (
        <g key={x} transform={`translate(${x} ${y}) scale(.6)`}>
          {/* the brass holder with its three sticks (picture 238 x 600, drawn 52 x 130, base on the dais) */}
          <ellipse cy="2" rx="26" ry="6" fill="rgba(0,0,0,.28)" />
          <image href={dhoopImg} x="-26" y="-130" width="52" height="130" />
          {TIPS.map(([tx, ty]) => <circle key={tx} cx={tx} cy={ty} r="3" fill="#ff7a2a" className="ember" />)}
          {TIPS.flatMap(([tx, ty], t) => PUFFS.filter((_, i) => i % 3 === t % 3 || i % 3 === (t + 1) % 3).map((d, i) => (
            <g key={`${t}-${i}`} transform={`translate(${tx} ${ty - 2})`}>
              <g className="smoke" style={{ '--dl': `${d + s * 0.6 + t * 0.4}s`, '--w': `${(i % 2 ? 1 : -1) * (12 + i * 4)}px` }}>
                <circle r="15" fill="url(#hSmoke)" />
              </g>
            </g>
          )))}
        </g>
      ))}
    </g>
  )
}

// ---------- mantra ----------
export function Mantra({ god, runId }) {
  if (!runId) return null
  // the mantra in Sanskrit, then Bengali, then Sanskrit again, each rising from the deities
  const lines = [
    [0, god.mantra, 50, "'Noto Serif Devanagari', serif"],
    [2.6, god.mantraBn, 40, "'Noto Serif Bengali', serif"],
    [5.2, god.mantra, 50, "'Noto Serif Devanagari', serif"],
  ]
  return (
    <g key={runId} pointerEvents="none">
      {[0, 1.4, 2.8].map((d, i) => (
        <circle key={i} className="ring" cx="838" cy="520" r="330" fill="none" stroke="#f0b840" strokeWidth="4" style={{ '--dl': `${d}s` }} />
      ))}
      {lines.map(([d, txt, size, font], i) => (
        <text key={i} className="mantra" x="838" y="400" textAnchor="middle" fontSize={size} fill="#ffd36a" stroke="#5a2c06" strokeWidth="2.2" paintOrder="stroke" style={{ '--dl': `${d}s`, fontFamily: font }}>
          {txt}
        </text>
      ))}
    </g>
  )
}

// ---------- the prasad stand at the right of the hall: the sweets of earlier visitors, kept until 9 pm ----------
const STAND = [1230, 806, 0.92] // x (centre), y (feet), scale
export function PrasadStand({ items }) {
  if (!items.length) return null
  return (
    <g transform={`translate(${STAND[0]} ${STAND[1]}) scale(${STAND[2]})`} pointerEvents="none" role="img" aria-label={`The prasad stand: ${items.length} sweets offered earlier today`}>
      <ellipse cy="2" rx="108" ry="8" fill="rgba(0,0,0,.28)" />
      <image href={tableImg} x="-113" y="-102.6" width="226.5" height="102.6" />
      {/* the sweets lie in rows along the cloth, the nearest row in front */}
      {items
        .map((it, i) => ({ ...it, col: i % 14, row: Math.floor(i / 14) }))
        .sort((a, b) => b.row - a.row)
        .map((it) => (
          <g key={it.uid} transform={`translate(${-88 + it.col * 13.5 + (it.row % 2) * 5} ${-88 - it.row * 7}) scale(.4)`}>
            <g className="popin">
              <SweetIcon id={it.id} />
            </g>
          </g>
        ))}
    </g>
  )
}

// ---------- the pujari: faces the deities at the puja, turns to you (bald, tilak, moustache, yellow angavastra) to take your gotra ----------
// the aarti lamp's slow circle: where his raised hand goes
const N = 16
const CX = 90, CY = -212, RX = 26, RY = 22
const HAND = Array.from({ length: N + 1 }, (_, i) => {
  const a = (i / N) * Math.PI * 2 - Math.PI / 2
  return [+(CX + RX * Math.cos(a)).toFixed(1), +(CY + RY * Math.sin(a)).toFixed(1)]
})
// an arm has two bones of fixed length (upper arm and forearm) that fold at the elbow: it never stretches
const ARM_U = 58
const ARM_F = 58
const SHOULDER = [40, -218]
/** The arm from shoulder s to hand h as a bent line; the elbow drops down and out (side = +1 right arm, -1 left arm). */
function armD(s, h, side = 1) {
  let dx = h[0] - s[0]
  let dy = h[1] - s[1]
  let d = Math.hypot(dx, dy) || 1
  const reach = ARM_U + ARM_F - 0.5
  const hx = d > reach ? s[0] + (dx / d) * reach : h[0]
  const hy = d > reach ? s[1] + (dy / d) * reach : h[1]
  dx = hx - s[0]
  dy = hy - s[1]
  d = Math.max(Math.hypot(dx, dy), 1)
  const a = (ARM_U * ARM_U - ARM_F * ARM_F + d * d) / (2 * d)
  const hh = Math.sqrt(Math.max(0, ARM_U * ARM_U - a * a))
  const mx = s[0] + (a * dx) / d
  const my = s[1] + (a * dy) / d
  const c1 = [mx + (hh * -dy) / d, my + (hh * dx) / d]
  const c2 = [mx - (hh * -dy) / d, my - (hh * dx) / d]
  // a hanging arm bends outward; an arm stretched out to the front lets the elbow drop
  const out = c1[0] * side > c2[0] * side ? c1 : c2
  const low = c1[1] > c2[1] ? c1 : c2
  const e = Math.abs(dy) > Math.abs(dx) ? out : low
  return `M${s[0]},${s[1]} L${e[0].toFixed(1)},${e[1].toFixed(1)} L${hx.toFixed(1)},${hy.toFixed(1)}`
}
// the lamp's circle, drawn larger or smaller for a pujari who makes a wider or a tighter arc
const LOOPS = {}
const aartiLoop = (k) => {
  if (!LOOPS[k]) {
    const pts = HAND.map(([x, y]) => [+(CX + (x - CX) * k).toFixed(1), +(CY + (y - CY) * k).toFixed(1)])
    LOOPS[k] = { d: pts.map(([x, y]) => armD(SHOULDER, [x, y])).join(';'), t: pts.map(([x, y]) => `${x} ${y}`).join(';') }
  }
  return LOOPS[k]
}
const BELL_PIVOT = '-50 -152'

const OUTL = '#7a4a2a'
const Palm = () => <ellipse rx="9.5" ry="8" fill={SKIN} stroke={OUTL} strokeWidth=".8" />
/** Four fingers and a thumb: curled around the handle when closed, spread out when open. */
const Fingers = ({ open }) =>
  open ? (
    <g fill="none" strokeLinecap="round">
      {[-13, -5, 3, 11].map((a, i) => (
        <g key={i} transform={`rotate(${a * 1.6 - 3}) translate(${i * 0 - 0} -4)`}>
          <path d={`M0,0 L0,${-11 - (i === 1 || i === 2 ? 2 : 0)}`} stroke={OUTL} strokeWidth="5" />
          <path d={`M0,0 L0,${-11 - (i === 1 || i === 2 ? 2 : 0)}`} stroke={SKIN} strokeWidth="3.6" />
        </g>
      ))}
      <path d="M-8,0 L-15,-5" stroke={OUTL} strokeWidth="5" />
      <path d="M-8,0 L-15,-5" stroke={SKIN} strokeWidth="3.6" />
    </g>
  ) : (
    <g>
      {[-7.5, -2.5, 2.5, 7.5].map((x, i) => <rect key={i} x={x - 2.5} y={-5} width="5" height="8.5" rx="2.5" fill={SKIN} stroke={OUTL} strokeWidth=".8" />)}
      <ellipse cx="-9.5" cy="-2" rx="3" ry="5" fill={SKIN} stroke={OUTL} strokeWidth=".8" transform="rotate(20 -9.5 -2)" />
    </g>
  )
const HandBell = () => (
  <g>
    <Palm />
    {[-6, -2, 2, 6].map((x, i) => <rect key={i} x={x - 2.1} y={3} width="4.2" height="7" rx="2.1" fill={SKIN} stroke={OUTL} strokeWidth=".7" />)}
  </g>
)
/** Both hands joined in namaste: at the chest when he greets you, raised above the head when he bows to the gods (seen from behind). */
function JoinedHands({ raised }) {
  const y = raised ? -314 : -196
  const sy = raised ? -300 : -184
  const arm = (k) => armD([k * 38, -218], [k * 4, sy], k)
  return (
    <g>
      <Arm d={arm(-1)} />
      <Arm d={arm(1)} />
      <g transform={`translate(0 ${y})`}>
        <path d="M0,-17 C8,-10 9,4 5,13 L-5,13 C-9,4 -8,-10 0,-17 Z" fill={SKIN} stroke={OUTL} strokeWidth=".9" />
        <path d="M0,-16 L0,12" stroke={OUTL} strokeWidth="1" strokeLinecap="round" />
        <ellipse cx="0" cy="12" rx="6" ry="3" fill={SKIN} stroke={OUTL} strokeWidth=".8" />
      </g>
    </g>
  )
}

const Arm = ({ d, children, ...rest }) => (
  <g>
    <path d={d} fill="none" stroke={SKIN} strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" {...rest}>{children}</path>
    <path d={d} fill="none" stroke="#3a1a08" strokeOpacity=".3" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" transform="translate(-3.6 3.2)" pointerEvents="none">{children}</path>
    <path d={d} fill="none" stroke="#ffe2b8" strokeOpacity=".3" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" transform="translate(2.6 -2.4)" pointerEvents="none">{children}</path>
  </g>
)

/** The brass aarti lamp (picture 1491 x 705, drawn 60 x 28.4): five cups; each wick lights up as `flames` goes from 0 to 5. */
const WICKS = [-22, -11, 0, 11, 22] // x of each wick, in the lamp's own coordinates
function AartiLamp({ flames }) {
  return (
    <g>
      {/* the lamp's own light: a wide halo that grows with every wick lit */}
      <ellipse cy="-40" rx="105" ry="90" fill="url(#rLamp)" opacity={Math.min(1, flames / 3)} style={{ mixBlendMode: 'screen', transition: 'opacity .5s ease-out' }} pointerEvents="none" />
      <image href={lampImg} x="-30" y="-32.4" width="60" height="28.4" />
      {WICKS.map((dx, i) => (
        <g key={dx} className="wick" style={{ opacity: flames > i ? 1 : 0 }}>
          <ellipse cx={dx} cy="-40" rx="20" ry="24" fill="url(#rLamp)" style={{ mixBlendMode: 'screen' }} className="lflick" pointerEvents="none" />
          <g transform={`translate(${dx} -34) scale(.72)`}>
            <g className="lflame">
              <path d="M0,-20 C7,-10 7,-1 0,3 C-7,-1 -7,-10 0,-20 Z" fill="#ff9a1f" />
              <path d="M0,-13 C3.5,-7 3.5,-1 0,2 C-3.5,-1 -3.5,-7 0,-13 Z" fill="#fff4b8" />
            </g>
          </g>
        </g>
      ))}
    </g>
  )
}

// ---- one priest, seen from the front or the back: a Bengali pujari with the same
// shaved head and shikha, vaishnava tilak, poita (sacred thread), mala, yellow uttariya and white dhoti ----
const DHOTI = 'M-36,-150 Q-46,-70 -36,-12 L36,-12 Q46,-70 36,-150 Z'
const YELLOW = 'url(#pYelG)'

function Dhoti({ front, walking }) {
  const L = useLook()
  return (
    <g>
      <ellipse cx="-15" cy="-5" rx="12" ry="6" fill={SKIN} stroke={OUTL} strokeWidth=".8" className={walking ? 'stepa' : undefined} />
      <ellipse cx="15" cy="-5" rx="12" ry="6" fill={SKIN} stroke={OUTL} strokeWidth=".8" className={walking ? 'stepb' : undefined} />
      <clipPath id="pDhotiClip"><path d={DHOTI} /></clipPath>
      <path d={DHOTI} fill="url(#pWhiteG)" stroke={L.dhoti.edge} strokeWidth="1.3" />
      <g clipPath="url(#pDhotiClip)">
        {/* the red-and-saffron border of a Bengali dhoti */}
        <rect x="-50" y="-30" width="100" height="18" fill={L.hem[0]} />
        <rect x="-50" y="-27" width="100" height="3" fill={L.hem[1]} />
        <rect x="-50" y="-18" width="100" height="3" fill={L.hem[1]} />
      </g>
      {front ? (
        <>
          {/* the pleats (kocha) fan out at the front */}
          <path d="M-15,-148 L-22,-12 L22,-12 L15,-148 Z" fill={L.dhoti.pleat} stroke={L.dhoti.edge} strokeWidth="1" />
          <path d="M-7,-146 L-10,-30 M0,-146 L0,-30 M7,-146 L10,-30 M-27,-140 Q-33,-70 -29,-32 M27,-140 Q33,-70 29,-32" stroke={L.dhoti.edge} strokeWidth="1.1" fill="none" />
        </>
      ) : (
        <>
          {/* the pleated tail of the dhoti tucked in at the back */}
          <path d="M-9,-148 L-14,-40 L14,-40 L9,-148 Z" fill={L.dhoti.pleat} stroke={L.dhoti.edge} strokeWidth="1" />
          <path d="M-3,-146 L-5,-42 M3,-146 L5,-42" stroke={L.dhoti.edge} strokeWidth="1" fill="none" />
          <path d="M-14,-40 L14,-40 L13,-34 L-13,-34 Z" fill={L.hem[0]} />
          <path d="M-26,-138 Q-31,-70 -28,-34 M26,-138 Q31,-70 28,-34" stroke={L.dhoti.edge} strokeWidth="1.1" fill="none" />
        </>
      )}
      {/* the dhoti is darker where the cloth above shades it, and softly shaded down its left side */}
      <g clipPath="url(#pDhotiClip)" pointerEvents="none">
        <rect x="-50" y="-150" width="100" height="46" fill="url(#pAO)" />
        <rect x="-50" y="-150" width="30" height="140" fill="#2a1608" opacity=".1" />
      </g>
      <rect x="-38" y="-156" width="76" height="12" rx="4" fill="#e8e0c8" stroke={L.dhoti.edge} strokeWidth="1" />
      <path d="M-38,-150 L38,-150" stroke={L.hem[0]} strokeWidth="2.4" />
    </g>
  )
}

function Torso({ front }) {
  const L = useLook()
  const YEDGE = L.cloth.edge
  const M = L.mala
  if (!front) {
    return (
      <g>
        {/* from behind: the yellow uttariya covers both shoulders and the whole back, with soft folds */}
        <path d="M-37,-232 Q-46,-190 -36,-146 L36,-146 Q46,-190 37,-232 Z" fill={SKIN} stroke={OUTL} strokeWidth="1" />
        <path d="M-38,-234 Q0,-226 38,-234 Q58,-196 56,-118 Q40,-112 20,-118 Q0,-110 -20,-118 Q-40,-112 -56,-118 Q-58,-196 -38,-234 Z" fill={YELLOW} stroke={YEDGE} strokeWidth="1.3" />
        <path d="M-4,-226 Q-10,-170 -8,-118 M-26,-222 Q-34,-170 -32,-120 M18,-224 Q26,-170 22,-118 M40,-214 Q46,-170 44,-120" stroke={L.cloth.fold} strokeWidth="1.2" fill="none" />
        <path d="M-6,-224 Q-3,-170 -4,-122 M30,-222 Q36,-170 34,-122" stroke={L.cloth.hi} strokeWidth="2" fill="none" opacity=".55" />
        <path d="M-38,-234 Q0,-226 38,-234 Q58,-196 56,-118 Q40,-112 20,-118 Q0,-110 -20,-118 Q-40,-112 -56,-118 Q-58,-196 -38,-234 Z" fill="url(#pClothV)" pointerEvents="none" />
        <path d="M-52,-114 Q0,-96 52,-114 L52,-124 L-52,-124 Z" fill="url(#pAO)" opacity=".7" pointerEvents="none" />
        {/* the saffron-and-red border along the hem of the cloth */}
        <path d="M-56,-126 Q-40,-120 -20,-126 Q0,-118 20,-126 Q40,-120 56,-126 L56,-118 Q40,-112 20,-118 Q0,-110 -20,-118 Q-40,-112 -56,-118 Z" fill={L.hem[0]} stroke={L.hem[1]} strokeWidth="1" />
        {/* the poita shows over the right shoulder, and the string of the mala at the nape */}
        <path d="M-27,-233 L-15,-231" stroke="#fffdf4" strokeWidth="2.6" strokeLinecap="round" />
        {Array.from({ length: 7 }, (_, i) => <circle key={i} cx={-15 + i * 5} cy={-231 + Math.sin((i / 6) * Math.PI) * 4} r="2.8" fill={M.fill} stroke={M.stroke} strokeWidth=".6" />)}
      </g>
    )
  }
  return (
    <g>
      <path d="M-37,-232 Q-46,-190 -36,-146 L36,-146 Q46,-190 37,-232 Z" fill={SKIN} stroke={OUTL} strokeWidth="1" />
      {/* the poita runs from his left shoulder to his right hip */}
      <path d="M28,-232 L-30,-150" stroke="#fffdf4" strokeWidth="2.8" strokeLinecap="round" />
      {/* yellow uttariya falling from both shoulders */}
      <path d="M-38,-234 L-11,-232 Q-20,-190 -23,-116 L-57,-116 Q-62,-190 -38,-234 Z" fill={YELLOW} stroke={YEDGE} strokeWidth="1.3" />
      <path d="M38,-234 L11,-232 Q20,-190 23,-116 L57,-116 Q62,-190 38,-234 Z" fill={YELLOW} stroke={YEDGE} strokeWidth="1.3" />
      <path d="M-30,-200 Q-34,-160 -36,-120 M-44,-196 Q-48,-160 -48,-122 M30,-200 Q34,-160 36,-120 M44,-196 Q48,-160 48,-122" stroke={L.cloth.fold} strokeWidth="1.1" fill="none" />
      <path d="M-38,-234 L-11,-232 Q-20,-190 -23,-116 L-57,-116 Q-62,-190 -38,-234 Z M38,-234 L11,-232 Q20,-190 23,-116 L57,-116 Q62,-190 38,-234 Z" fill="url(#pClothV)" pointerEvents="none" />
      <path d="M-58,-114 Q0,-96 58,-114 L58,-124 L-58,-124 Z" fill="url(#pAO)" opacity=".7" pointerEvents="none" />
      {/* rudraksha mala hanging on the chest */}
      {Array.from({ length: M.n }, (_, i) => {
        const t = i / (M.n - 1)
        const mx = (1 - t) * (1 - t) * -16 + t * t * 16
        const my = (1 - t) * (1 - t) * -232 + 2 * (1 - t) * t * -168 + t * t * -232
        return (
          <g key={i}>
            <circle cx={mx} cy={my} r={M.r} fill={M.fill} stroke={M.stroke} strokeWidth=".7" />
            <circle cx={mx - 1} cy={my - 1} r="1" fill={M.hi} />
          </g>
        )
      })}
    </g>
  )
}

/** Head turned in profile toward the gods (on his right): face, eye, nose and tilak visible. */
function SideHead() {
  const L = useLook()
  const HC = L.hair.colour
  const pic = faceOf(L.id, L.skin)
  if (pic && pic.side) {
    // the cartoon head in profile, drawn facing left and flipped to face the gods; it is as tall as the front picture
    const hd = 72 / pic.ar, wd = hd * pic.sideAr, top = -233 - hd
    return (
      <g>
        <rect x="-9" y="-242" width="18" height="20" fill={SKIN} />
        <g>
          <animateTransform attributeName="transform" type="rotate" values={`0 0 -233;${L.moves.nod} 0 -233;0 0 -233;${-L.moves.nod} 0 -233;0 0 -233`} dur={`${L.moves.head}s`} repeatCount="indefinite" />
          <image href={pic.side} x={-wd / 2 - 3} y={top} width={wd} height={hd} transform="scale(-1 1)" />
          {pic.bald && L.hair.style === 'shikha' && <ellipse cx="-4" cy={top - 2} rx="6.5" ry="6" fill={HC} />}
        </g>
      </g>
    )
  }
  return (
    <g>
      <rect x="-9" y="-248" width="18" height="20" fill={SKIN} />
      <g>
        <animateTransform attributeName="transform" type="rotate" values={`0 0 -240;${L.moves.nod} 0 -240;0 0 -240;${-L.moves.nod} 0 -240;0 0 -240`} dur={`${L.moves.head}s`} repeatCount="indefinite" />
        {L.hair.style !== 'bald' && <ellipse cy="-293" rx="7" ry="6.5" fill={HC} />}
        {L.hair.style === 'long' && <path d="M-28,-268 Q-34,-214 -22,-198 L4,-200 Q10,-236 8,-262 Z" fill={HC} />}
        <ellipse cx="-2" cy="-262" rx="24" ry="28" fill={SKIN} stroke={OUTL} strokeWidth="1.1" />
        <ellipse cx="-2" cy="-262" rx="24" ry="28" fill="url(#pFaceShade)" pointerEvents="none" />
        <path d="M21,-258 Q32,-256 24,-249" fill={SKIN} stroke={OUTL} strokeWidth="1.1" strokeLinejoin="round" />
        <path d="M-26,-258 Q-28,-292 -1,-290 Q18,-288 21,-270 Q11,-277 6,-268 Q4,-250 -5,-240 Q-20,-236 -26,-258 Z" fill={HC} />
        {[-16, -9, -2, 5].map((x, i) => <path key={i} d={`M${x},-288 Q${x - 4},-266 ${x - 3},-244`} stroke="#4a362c" strokeWidth="1" fill="none" opacity=".85" />)}
        <ellipse cx="3" cy="-257" rx="3.4" ry="6" fill={SKIN} stroke={OUTL} strokeWidth=".8" />
        <ellipse cx="19.5" cy="-272" rx="2" ry="4.2" fill="#d3162a" />
        <path d="M10,-270 Q16,-272 22,-269" stroke={HC} strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <ellipse cx="16" cy="-264" rx="3.4" ry="3.8" fill="#fff" stroke={OUTL} strokeWidth=".5" />
        <circle cx="17.5" cy="-264" r="2" fill="#1b1210" />
        {L.beard !== 'none' && <path d={L.beard === 'full' ? 'M-6,-246 Q4,-226 24,-244 Q22,-232 10,-224 Q-4,-222 -10,-240 Z' : 'M2,-247 Q13,-238 23,-247 Q18,-233 5,-233 Z'} fill={HC} opacity=".95" />}
        <path d="M17,-246 Q21,-244 24,-247" stroke="#7a1f1f" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        <path d="M-9,-248 Q0,-232 12,-244" fill="none" stroke={HC} strokeWidth="1.2" opacity=".5" />
        <path d="M-8,-289 Q0,-285 8,-289" stroke="#d8782a" strokeWidth="2.4" fill="none" />
      </g>
    </g>
  )
}

/** The tilak on the forehead of the pujari (front view). */
function Tilak({ kind }) {
  if (kind === 'none') return null
  if (kind === 'tripundra') {
    return (
      <g>
        <path d="M-11,-290 L11,-290 M-12,-286.4 L12,-286.4 M-11,-282.8 L11,-282.8" stroke="#ece6d6" strokeWidth="2.3" strokeLinecap="round" />
        <ellipse cy="-286.4" rx="2.3" ry="2.6" fill="#d3162a" />
      </g>
    )
  }
  if (kind === 'red') {
    return (
      <g>
        <path d="M-7,-291 Q0,-295 7,-291" stroke="#f2c26b" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        <ellipse cy="-285" rx="4" ry="4.6" fill="#d3162a" />
        <ellipse cx="-1" cy="-286.4" rx="1.2" ry="1.4" fill="#ff8a8a" opacity=".8" />
      </g>
    )
  }
  if (kind === 'chandan') {
    return (
      <g>
        <path d="M-10,-290 L10,-290" stroke="#f0d78a" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M0,-291 L0,-280" stroke="#f0d78a" strokeWidth="2.6" strokeLinecap="round" />
        <ellipse cy="-284" rx="2.3" ry="2.6" fill="#d3162a" />
      </g>
    )
  }
  if (kind === 'vertical') {
    return <path d="M0,-292 L0,-278" stroke="#d3162a" strokeWidth="3.2" strokeLinecap="round" />
  }
  // vaishnava: two white sandal-paste lines with a red one between
  return (
    <g>
      <path d="M-4.5,-292 L-4,-278 M4.5,-292 L4,-278" stroke="#fffdf4" strokeWidth="2.6" strokeLinecap="round" />
      <ellipse cy="-282" rx="1.7" ry="6" fill="#d3162a" />
    </g>
  )
}

/** mood: calm, smile (greeting), joy (thanks: a wide smile with teeth), ask (curious, one brow raised), soft (a small attentive smile) */
function Head({ front, mood = 'calm' }) {
  const L = useLook()
  const HC = L.hair.colour
  const face = L.face
  // facing you, the hall's pujari shows a cartoon face picture (data/pujariFaces.js); the tilak is drawn over his forehead
  const pic = faceOf(L.id, L.skin)
  if (pic && !front && pic.back) {
    // from behind: the back of the same head, its nape running down into the neck
    const wd = 68, hd = wd / pic.backAr, top = -222 - hd
    return (
      <g>
        <rect x="-10" y="-240" width="20" height="20" fill={SKIN} />
        <g>
          <animateTransform attributeName="transform" type="rotate" values="0 0 -225;2 0 -225;0 0 -225;-2 0 -225;0 0 -225" dur="4s" repeatCount="indefinite" />
          <image href={pic.back} x={-wd / 2} y={top} width={wd} height={hd} />
          {pic.bald && L.hair.style === 'shikha' && <ellipse cy={top + 2} rx="6.5" ry="6" fill={HC} />}
        </g>
      </g>
    )
  }
  if (pic && front) {
    // the picture is 68 wide; its chin (or beard) ends at y = -233, so a short neck shows between it and the shoulders
    const wd = 72, hd = wd / pic.ar, top = -233 - hd
    const avail = pic.brow - (pic.hairline + 0.05) // the bare forehead, as a fraction of the picture's height
    const tk = Math.max(0.5, Math.min(1, (avail * hd) / 15))
    // the kopal: just above the brows, but never up in the hair
    const forehead = top + Math.max(pic.brow * hd - 0.03 * hd - 7 * tk, pic.hairline * hd + 0.02 * hd + 7 * tk)
    return (
      <g>
        <rect x="-10" y="-242" width="20" height="20" fill={SKIN} />
        <ellipse cy="-233" rx="13" ry="3.5" fill="#2a1005" opacity=".35" />
        <g>
          <animateTransform attributeName="transform" type="rotate" values="0 0 -233;2 0 -233;0 0 -233;-2 0 -233;0 0 -233" dur="4s" repeatCount="indefinite" />
          <image href={pic.url} x={-wd / 2} y={top} width={wd} height={hd} />
          {pic.bald && L.hair.style === 'shikha' && <ellipse cy={top - 3} rx="6.5" ry="6" fill={HC} />}
          <g transform={`translate(0 ${forehead.toFixed(1)}) scale(${tk.toFixed(2)}) translate(0 285)`}><Tilak kind={L.tilak} /></g>
        </g>
      </g>
    )
  }
  const lids = face === 'serene' && mood !== 'joy' && mood !== 'smile'
  const smile = mood === 'smile' || mood === 'joy'
  const joy = mood === 'joy'
  const brows = joy ? ['M-14,-277 Q-9,-283 -3,-277', 'M14,-277 Q9,-283 3,-277']
    : mood === 'ask' ? ['M-14,-277 Q-9,-285 -3,-278', 'M14,-275 Q9,-279 3,-275']
    : smile ? ['M-14,-275.5 Q-9,-281 -3,-275.5', 'M14,-275.5 Q9,-281 3,-275.5']
    : face === 'stern' ? ['M-15,-279 L-3,-272.5', 'M15,-279 L3,-272.5']
    : ['M-14,-274 Q-9,-279 -3,-274', 'M14,-274 Q9,-279 3,-274']
  return (
    <g>
      <rect x="-9" y="-248" width="18" height="20" fill={SKIN} />
      <ellipse cy="-231" rx="15" ry="7" fill="#2a1005" opacity=".4" />
      <g>
        <animateTransform attributeName="transform" type="rotate" values={`0 0 -240;${L.moves.nod} 0 -240;0 0 -240;${-L.moves.nod} 0 -240;0 0 -240`} dur={`${L.moves.head}s`} repeatCount="indefinite" />
        {/* the shikha, the tuft kept on a shaved head */}
        {L.hair.style !== 'bald' && <ellipse cy="-292" rx="7" ry="6.5" fill={HC} />}
        {L.hair.style === 'long' && (
          <g fill={HC}>
            <path d="M-31,-266 Q-29,-298 0,-299 Q29,-298 31,-266 Z" />
            {/* two locks fall over the shoulders, either side of the neck */}
            <path d="M-31,-268 Q-40,-230 -33,-204 L-21,-207 Q-23,-236 -25,-262 Z" />
            <path d="M31,-268 Q40,-230 33,-204 L21,-207 Q23,-236 25,-262 Z" />
          </g>
        )}
        <ellipse cx="-26" cy="-262" rx="5" ry="8" fill={SKIN} stroke={OUTL} strokeWidth=".8" />
        <ellipse cx="26" cy="-262" rx="5" ry="8" fill={SKIN} stroke={OUTL} strokeWidth=".8" />
        <ellipse cy="-262" rx="26" ry="29" fill={SKIN} stroke={OUTL} strokeWidth="1.1" />
        <ellipse cy="-262" rx="26" ry="29" fill="url(#pFaceShade)" pointerEvents="none" />
        {/* the dark hair left at the temples */}
        {L.hair.style === 'shikha' && <path d="M-25,-276 Q-30,-262 -25,-250 Q-21,-260 -21,-272 Z" fill={HC} />}
        {L.hair.style === 'shikha' && <path d="M25,-276 Q30,-262 25,-250 Q21,-260 21,-272 Z" fill={HC} />}
        {front ? (
          <>
            {L.hair.style === 'long' && <path d="M-26,-266 Q-27,-296 0,-297 Q27,-296 26,-266 Q20,-276 12,-285 Q0,-289 -12,-285 Q-20,-276 -26,-266 Z" fill={HC} />}
            <Tilak kind={L.tilak} />
                        <path d={brows.join(' ')} stroke={HC} strokeWidth="3" fill="none" strokeLinecap="round" />
            <ellipse cx="-9" cy="-269" rx="8" ry="3.4" fill="#2a1005" opacity=".22" />
            <ellipse cx="9" cy="-269" rx="8" ry="3.4" fill="#2a1005" opacity=".22" />
            <ellipse cx="-9" cy="-265" rx="5.2" ry="5.6" fill="#fff" stroke={OUTL} strokeWidth=".6" />
            <ellipse cx="9" cy="-265" rx="5.2" ry="5.6" fill="#fff" stroke={OUTL} strokeWidth=".6" />
            <circle cx="-9" cy="-265" r="2.9" fill="#1b1210" />
            <circle cx="9" cy="-265" r="2.9" fill="#1b1210" />
            <circle cx="-8" cy="-266" r=".9" fill="#fff" />
            <circle cx="10" cy="-266" r=".9" fill="#fff" />
            <ellipse cy="-257" rx="3.4" ry="2.6" fill="#a56a40" opacity=".7" />
            <ellipse cx="-3" cy="-254" rx="5" ry="2.6" fill="#2a1005" opacity=".18" />
            {lids && <><path d="M-14.6,-265 Q-9,-272 -3.4,-265 Z" fill={SKIN} /><path d="M3.4,-265 Q9,-272 14.6,-265 Z" fill={SKIN} /><path d="M-14.6,-265 Q-9,-270.5 -3.4,-265 M3.4,-265 Q9,-270.5 14.6,-265" stroke={OUTL} strokeWidth=".9" fill="none" strokeLinecap="round" /></>}
            {smile ? (
              <>
                {/* a gentle closed-lip smile: the corners lift, the cheeks rise a little and the eyes soften */}
                <ellipse cx="-15.5" cy="-250" rx="5.5" ry="3.2" fill="#d98a6a" opacity=".38" />
                <ellipse cx="15.5" cy="-250" rx="5.5" ry="3.2" fill="#d98a6a" opacity=".38" />
                <path d="M-14.6,-262 Q-9,-267.6 -3.4,-262 Z" fill={SKIN} />
                <path d="M3.4,-262 Q9,-267.6 14.6,-262 Z" fill={SKIN} />
                <path d="M-14.6,-262 Q-9,-267.6 -3.4,-262 M3.4,-262 Q9,-267.6 14.6,-262" stroke={OUTL} strokeWidth=".9" fill="none" strokeLinecap="round" />
                {joy ? (
                  <>
                    {/* a wide, happy smile: the mouth opens a little and shows the teeth */}
                    <path d="M-10,-243.5 Q0,-230 10,-243.5 Q0,-240 -10,-243.5 Z" fill="#6e1e16" stroke="#5a1c12" strokeWidth="1" strokeLinejoin="round" />
                    <path d="M-8.2,-243 Q0,-240.6 8.2,-243 L7.4,-241.4 Q0,-238.6 -7.4,-241.4 Z" fill="#fffaf0" />
                    <ellipse cy="-234.4" rx="3.6" ry="1.5" fill="#d2635a" />
                    <path d="M-12,-245.5 Q-11,-243 -10,-243 M12,-245.5 Q11,-243 10,-243" stroke="#a5654a" strokeWidth="1" fill="none" strokeLinecap="round" />
                  </>
                ) : (
                  <>
                    <path d="M-8.5,-242.5 Q0,-236 8.5,-242.5" stroke="#6e2a1c" strokeWidth="2" fill="none" strokeLinecap="round" />
                    <path d="M-10.5,-244.5 Q-9.5,-242.5 -8.5,-242 M10.5,-244.5 Q9.5,-242.5 8.5,-242" stroke="#a5654a" strokeWidth="1" fill="none" strokeLinecap="round" />
                  </>
                )}
              </>
            ) : mood === 'soft' || mood === 'ask' ? (
              /* attentive: a small, gentle smile */
              <path d={mood === 'ask' ? 'M-5,-242 Q0,-239 5.5,-242.5' : 'M-6.5,-242.4 Q0,-238.6 6.5,-242.4'} stroke="#6e2a1c" strokeWidth="1.9" fill="none" strokeLinecap="round" />
            ) : (
              /* a calm face: a straight, closed mouth */
              <path d={face === 'gentle' ? 'M-6.5,-242.4 Q0,-238.6 6.5,-242.4' : face === 'stern' ? 'M-6.5,-241 Q0,-243.5 6.5,-241' : 'M-6,-242 L6,-242'} stroke="#5a2418" strokeWidth="2" strokeLinecap="round" />
            )}
            {L.beard !== 'none' && <path d={L.beard === 'full' ? 'M-24,-256 Q-27,-226 0,-216 Q27,-226 24,-256 Q20,-240 0,-240 Q-20,-240 -24,-256 Z' : 'M-22,-252 Q-22,-230 0,-226 Q22,-230 22,-252 Q16,-238 0,-238 Q-16,-238 -22,-252 Z'} fill={HC} opacity=".96" />}
            {L.moustache && <path d="M0,-252 Q-8,-258 -17,-254 Q-25,-250 -23,-243 Q-15,-248 0,-247 Q15,-248 23,-243 Q25,-250 17,-254 Q8,-258 0,-252 Z" fill={HC} />}
          </>
        ) : (
          <>
            {/* back of the shaved head: a soft highlight, the shikha knotted at the crown, short hair at the nape */}
            {/* thick black hair covering the whole back of the head */}
            <path d={L.hair.style === 'long' ? 'M-28,-262 Q-30,-298 0,-298 Q30,-298 28,-262 Q34,-214 22,-196 Q0,-190 -22,-196 Q-34,-214 -28,-262 Z' : 'M-25,-262 Q-27,-292 0,-292 Q27,-292 25,-262 Q24,-242 12,-236 Q0,-232 -12,-236 Q-24,-242 -25,-262 Z'} fill={HC} />
            {[-17, -10, -3, 4, 11, 18].map((x, i) => <path key={i} d={`M${x * 0.4},-290 Q${x * 1.1},-266 ${x * 0.95},-240`} stroke="#4a362c" strokeWidth="1.1" fill="none" opacity=".85" />)}
            <ellipse cx="-8" cy="-276" rx="9" ry="7" fill="#5a4438" opacity=".35" />
            <path d="M-21,-248 Q0,-229 21,-248 Q15,-240 0,-237 Q-15,-240 -21,-248 Z" fill={HC} opacity=".85" />
            <path d="M-8,-286 Q0,-296 8,-286" stroke="#3a2a22" strokeWidth="1.2" fill="none" />
            <path d="M-5,-298 Q-1,-304 3,-298 M1,-299 Q6,-303 8,-297" stroke={HC} strokeWidth="2.2" fill="none" strokeLinecap="round" />
            <path d="M-8,-289 Q0,-285 8,-289" stroke="#d8782a" strokeWidth="2.4" fill="none" />
          </>
        )}
      </g>
    </g>
  )
}

const HOME = [405, 806, 0.92]
// where the pujari stands in each phase
const SPOT = { in: HOME, ask: HOME, pick: HOME, offer: DAIS_SPOT, place: DAIS_SPOT, pickflowers: DAIS_SPOT, throw: DAIS_SPOT, return: HOME, takelamp: HOME, light: HOME, aarti: HOME, putlamp: HOME, dakshina: HOME, greet: HOME, receive: HOME, thank: HOME, bow: HOME, toDais: DAIS_SPOT, placedak: DAIS_SPOT, out: [-150, 806, 0.92] }
// a tossing motion of the raised hand, relative to its resting place
const TOSS = [[0, 0], [12, -34], [2, -8], [12, -34], [0, 0]].map(([x, y]) => [HAND[0][0] + x, HAND[0][1] + y])
const TOSS_D = TOSS.map(([x, y]) => armD(SHOULDER, [x, y])).join(';')
const TOSS_T = TOSS.map(([x, y]) => `${x} ${y}`).join(';')

// a small heap of the offered flowers (used on the carried thali and on the dais thali)
const kindOf = (t) => KINDS.find((k) => k.t === t)
const HEAP = [[-9, 1, 'lotus', 6], [8, 1, 'champa', 6], [0, -3, 'tulsi', 7], [-5, -7, 'marigold', 6], [6, -7, 'jasmine', 5], [0, -11, 'lotus', 5.5]]
export function Heap({ s = 1 }) {
  return (
    <g transform={`scale(${s})`}>
      {HEAP.map(([x, y, t, r], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${i * 47})`}>{pool ? bloom(pool[i % pool.length], r) : bloom(kindOf(t) || KINDS[0], r)}</g>)}
    </g>
  )
}

/**
 * The two thalis are always the same plates, whether on his table, in his hand or on the dais: one brass plate for the sweets
 * and a smaller one for the flowers, drawn here at one size so nothing grows or shrinks when he moves it.
 */
// the brass plate seen from four angles (src/assets/plates): low = on a table or the floor, mid = held up facing you,
// side = held edge-on, foot = standing on its own foot. w: drawn width; h: drawn height; cy: where the inside of the plate lies (fraction from the top)
const plateFiles = import.meta.glob('../assets/plates/*.webp', { eager: true, query: '?url', import: 'default' })
const PLATE_VIEWS = {
  low: { w: 98, h: 41, cy: 0.45 },
  mid: { w: 84, h: 57.5, cy: 0.47 },
  side: { w: 98, h: 17.2, cy: 0.2 },
  foot: { w: 98, h: 51, cy: 0.33 },
}
/** The empty plate, with its bottom resting at y = 9; returns where things sit on it. */
function plateBase(view) {
  const v = PLATE_VIEWS[view] || PLATE_VIEWS.low
  const top = 9 - v.h
  return { v, top, sit: top + v.cy * v.h, img: <image href={plateFiles[`../assets/plates/${view in PLATE_VIEWS ? view : 'low'}.webp`]} x={-v.w / 2} y={top} width={v.w} height={v.h} preserveAspectRatio="none" /> }
}
export function SweetsPlate({ items = [], sx = 0, view = 'low' }) {
  const { v, sit, img } = plateBase(view)
  return (
    <g>
      <ellipse cx={sx} cy="3" rx={v.w / 2 + 3} ry="10" fill="rgba(0,0,0,.25)" />
      {img}
      {items.map((id, i) => {
        const row = Math.floor(i / 5)
        const inRow = Math.min(5, items.length - row * 5)
        const x = ((i % 5) - (inRow - 1) / 2) * 16
        return (
          <g key={id} transform={`translate(${x} ${sit - row * 8}) scale(.41)`}>
            <SweetIcon id={id} />
          </g>
        )
      })}
    </g>
  )
}
/** s: size of the heap of flowers on it (0 for an empty plate). */
export function FlowerPlate({ s = 1.15, sx = 0, view = 'low' }) {
  const { v, sit, img } = plateBase(view)
  return (
    <g>
      <ellipse cx={sx} cy="3" rx={v.w / 2 + 3} ry="10" fill="rgba(0,0,0,.25)" />
      {img}
      {s > 0 && <g transform={`translate(0 ${sit + 2})`}><Heap s={s} /></g>}
    </g>
  )
}
// where the plates stand on the dais (in the hall), and stay once the puja is over
/** The light comes from the chandelier above the middle of the hall, so things throw their shadow away from the middle. */
export const lightDx = (wx) => Math.max(-34, Math.min(34, (wx - 836) * 0.1))
export const HUNDI_AT = [1152, 806] // the dakshina box (hundi), on the floor at the right of the dais
export const SWEETS_AT = [880, 764]
export const FLOWERS_AT = [782, 764]
/** The temple's donation box (hundi): a wooden chest with brass bands, a slot in the lid and a padlock. It is always there. */
export function Hundi() {
  const sc = DAIS_SPOT[2]
  return (
    <g pointerEvents="none" transform={`translate(${HUNDI_AT[0]} ${HUNDI_AT[1]}) scale(${sc})`}>
      <ellipse cx={lightDx(HUNDI_AT[0]) / sc * 0.45} cy="-1" rx="38" ry="6" fill="rgba(0,0,0,.38)" />
      <image href={hundiImg} x="-36" y="-97" width="72" height="97" preserveAspectRatio="xMidYMax meet" />
    </g>
  )
}
export function DaisSweets({ items, show }) {
  if (!show) return null
  return <g pointerEvents="none" transform={`translate(${SWEETS_AT[0]} ${SWEETS_AT[1]}) scale(${DAIS_SPOT[2]})`}><SweetsPlate items={items} sx={lightDx(SWEETS_AT[0]) / DAIS_SPOT[2]} view="foot" /></g>
}
export function FlowerThali({ s }) {
  return <g pointerEvents="none" transform={`translate(${FLOWERS_AT[0]} ${FLOWERS_AT[1]}) scale(${DAIS_SPOT[2]})`}><FlowerPlate s={s} sx={lightDx(FLOWERS_AT[0]) / DAIS_SPOT[2]} view="foot" /></g>
}

/** The plates as he holds them: the plate sits just above his palm. */
function CarriedFlowers({ view = 'low' }) {
  return <g transform="translate(0 -8)"><FlowerPlate view={view} /></g>
}
function CarriedThali({ items, view = 'low' }) {
  return <g transform="translate(0 -8)"><SweetsPlate items={items} view={view} /></g>
}

// ---- dakshina: a ₹1 coin and any notes, in his hand and then lying on the dais thali ----
function BankNote({ v, w = 64 }) {
  const h = w / 2
  return <image href={moneyPic(`note${v}`)} x={-w / 2} y={-h / 2} width={w} height={h} preserveAspectRatio="xMidYMid meet" />
}
function Coin({ r = 9 }) {
  return <image href={moneyPic('coin1')} x={-r} y={-r} width={r * 2} height={r * 2} />
}
function HandDakshina({ notes }) {
  return (
    <g transform="translate(0 -8)">
      {notes.map((v, i) => <g key={v} transform={`translate(${i * 3 - 4} ${-i * 2}) rotate(${-14 + i * 9})`}><BankNote v={v} w={20} /></g>)}
      <g transform="translate(-6 -1)"><Coin r={4.5} /></g>
    </g>
  )
}
/** What he has left on the dais thali: the ₹1 coin and the notes. */
export function DakshinaOnThali({ notes }) {
  if (!notes) return null
  return (
    <g transform={`translate(${SWEETS_AT[0]} ${SWEETS_AT[1]}) scale(${DAIS_SPOT[2]})`} pointerEvents="none">
      {notes.map((v, i) => (
        <g key={v} transform={`translate(${-34 + i * 17} ${-4 + (i % 2) * 3}) rotate(${-16 + i * 11})`}>
          <g className="popin" style={{ '--dl': `${i * 0.15}s` }}><BankNote v={v} w={30} /></g>
        </g>
      ))}
      <g transform={`translate(${30 + notes.length * 3} 2)`}>
        <g className="popin" style={{ '--dl': '0.35s' }}><Coin r={7} /></g>
      </g>
    </g>
  )
}

// ---- the pujari's table: it stands beside him, holding the lamp and the thali he picks up ----
const T_THALI = [230, -106] // where the thali of sweets stands on the table (his local coordinates)
const T_LAMP = [150, -115]
const T_FLOWER = [76, -106] // the thali of flowers, on the left of the table
function PujariTable({ phase, thaliOnTable, flowersOnTable, lampOnTable, carry, flames }) {
  return (
    <g transform={`translate(${HOME[0]} ${HOME[1]}) scale(${HOME[2]})`} pointerEvents="none">
      <ellipse cx={160 + lightDx(HOME[0] + 160 * HOME[2]) / HOME[2]} cy="2" rx="126" ry="9" fill="rgba(0,0,0,.28)" />
      {/* the carved table with its red velvet cloth (picture 1510 x 684); things stand on the cloth, about 13 px below the top */}
      <image href={tableImg} x="25" y="-123.1" width="271.8" height="123.1" />
      {/* the cloth top is a thin strip seen almost edge-on: things stand in the middle of it, with a soft contact shadow */}
      {thaliOnTable && <g><ellipse cx={T_THALI[0] + 2} cy={T_THALI[1] - 1} rx="49" ry="9" fill="rgba(30,0,0,.55)" /><ellipse cx={T_THALI[0]} cy={T_THALI[1] - 4.5} rx="46" ry="8.5" fill="#7a5518" stroke="#4a3008" strokeWidth=".8" /></g>}
      {flowersOnTable && <g><ellipse cx={T_FLOWER[0] + 2} cy={T_FLOWER[1] - 1} rx="49" ry="9" fill="rgba(30,0,0,.55)" /><ellipse cx={T_FLOWER[0]} cy={T_FLOWER[1] - 4.5} rx="46" ry="8.5" fill="#7a5518" stroke="#4a3008" strokeWidth=".8" /></g>}
      {flowersOnTable && <g transform={`translate(${T_FLOWER[0]} ${T_FLOWER[1]})`}><CarriedFlowers /></g>}
      {lampOnTable && <ellipse cx={T_LAMP[0]} cy={T_LAMP[1] - 3.5} rx="20" ry="2.6" fill="rgba(40,0,0,.4)" />}
      {thaliOnTable && <g transform={`translate(${T_THALI[0]} ${T_THALI[1]})`}><CarriedThali items={carry} /></g>}
      {lampOnTable && <g transform={`translate(${T_LAMP[0]} ${T_LAMP[1]})`}><AartiLamp flames={flames} /></g>}
    </g>
  )
}

// ---- reaching for things: his hand goes exactly to where the plate is, and he folds his hips, knees and arms to get it there ----
const REST = HAND[0] // the hand raised, carrying the thali, the lamp or flowers
const LOW = [48, -108] // the empty hand hangs down beside him, elbow a little bent
const MID = [80, -150] // held out in front, to receive or to carry the dakshina
const PIVOT = [0, -148] // he bends at the hips
// where he stands for each job (feet x, y, scale): always right beside what he has to lift or set down
const S_SW = [560, 806, 0.92] // beside the sweets thali on his table
const S_LAMP = [490, 806, 0.92] // beside the lamp
const DAIS_SW = [830, 792, 0.9]
const HUNDI_STAND = [1085, 792, 0.9] // beside the donation box // beside the sweets plate on the dais
const tw = (t) => [HOME[0] + t[0] * HOME[2], HOME[1] + t[1] * HOME[2]]
// a hall point as his own hand target when he stands at st (dy: the plate hangs 8 above the palm)
const rel = (w, st, dy = 0) => [(w[0] - st[0]) / st[2], (w[1] - st[1]) / st[2] + dy]
const TARGET = {
  flowTbl: rel(tw(T_FLOWER), HOME),
  swTbl: rel(tw(T_THALI), S_SW),
  lamp: rel(tw(T_LAMP), S_LAMP),
  flowDais: rel(FLOWERS_AT, DAIS_SPOT, 8),
  swDais: rel(SWEETS_AT, DAIS_SW, 8),
  heap: rel(HEAP_AT, DAIS_SPOT),
  hundi: [(HUNDI_AT[0] - HUNDI_STAND[0]) / HUNDI_STAND[2], (HUNDI_AT[1] - 86 - HUNDI_STAND[1]) / HUNDI_STAND[2]], // just over the slot in its lid
}
const there = (t) => ({ t })
const R = { t: REST }
const L = { t: LOW }
const M = { t: MID }
// [duration ms, keyframes [progress, pose]]
const REACH = {
  pickfl: [1300, [[0, L], [0.42, there(TARGET.flowTbl)], [0.58, there(TARGET.flowTbl)], [1, R]]],
  placesw: [2200, [[0, R], [0.3, there(TARGET.swDais)], [0.55, there(TARGET.swDais)], [0.85, L], [1, L]]],
  pick: [1300, [[0, L], [0.42, there(TARGET.swTbl)], [0.58, there(TARGET.swTbl)], [1, R]]],
  place: [2200, [[0, R], [0.3, there(TARGET.flowDais)], [0.55, there(TARGET.flowDais)], [0.85, L], [1, L]]],
  placedak: [2000, [[0, M], [0.3, there(TARGET.hundi)], [0.55, there(TARGET.hundi)], [0.85, L], [1, L]]],
  pickflowers: [1700, [[0, L], [0.3, there(TARGET.heap)], [0.55, there(TARGET.heap)], [0.9, R], [1, R]]],
  takelamp: [1300, [[0, L], [0.42, there(TARGET.lamp)], [0.58, there(TARGET.lamp)], [1, R]]],
  drop: [1100, [[0, R], [0.25, R], [1, L]]], // the hand slowly comes down after the flowers are thrown
  putlamp: [1500, [[0, R], [0.42, there(TARGET.lamp)], [0.58, there(TARGET.lamp)], [1, L]]],
}
export const REACH_MS = Object.fromEntries(Object.entries(REACH).map(([k, [d]]) => [k, d]))
const ease = (u) => u * u * (3 - 2 * u)
const MAX_REACH = (ARM_U + ARM_F) * 0.96
const MAX_LEAN = 42 // degrees, at the hips
const MAX_CROUCH = 62 // how far the hips sink as the knees bend
/**
 * The hand target t (in his upright coordinates) is fixed by the plate, so the arm may not stretch: he bends instead.
 * It finds the least bending (lean at the hips and sinking of the hips) that brings the shoulder within reach,
 * and returns the hand in the bent body's own coordinates together with that lean and crouch.
 */
function reachPose(phase, p) {
  const kf = REACH[phase][1]
  let i = 0
  while (i < kf.length - 2 && p > kf[i + 1][0]) i++
  const [p0, a] = kf[i]
  const [p1, b] = kf[i + 1]
  const u = ease(Math.max(0, Math.min(1, (p - p0) / (p1 - p0 || 1))))
  const tx = a.t[0] + (b.t[0] - a.t[0]) * u
  const ty = a.t[1] + (b.t[1] - a.t[1]) * u
  let k = 1
  for (let q = 0; q <= 1.0001; q += 0.02) {
    const r = (MAX_LEAN * q * Math.PI) / 180
    const px = SHOULDER[0] - PIVOT[0]
    const py = SHOULDER[1] - PIVOT[1]
    const sx = px * Math.cos(r) - py * Math.sin(r) + PIVOT[0]
    const sy = px * Math.sin(r) + py * Math.cos(r) + PIVOT[1] + MAX_CROUCH * q
    if (Math.hypot(tx - sx, ty - sy) <= MAX_REACH) {
      k = q
      break
    }
  }
  const lean = MAX_LEAN * k
  const crouch = MAX_CROUCH * k
  const r = (lean * Math.PI) / 180
  const vx = tx - PIVOT[0]
  const vy = ty - crouch - PIVOT[1]
  return { x: vx * Math.cos(r) + vy * Math.sin(r) + PIVOT[0], y: -vx * Math.sin(r) + vy * Math.cos(r) + PIVOT[1], lean, crouch }
}
/** Where he stands (feet x, y, scale) at each step: next to whatever he is about to lift, set down or give. */
function standFor(phase, item, prev) {
  switch (phase) {
    case 'pick': return item === 'sweets' ? S_SW : HOME
    case 'offer': case 'place': return item === 'sweets' ? DAIS_SW : DAIS_SPOT
    case 'pickflowers': case 'throw': return DAIS_SPOT
    case 'toDais': case 'placedak': return HUNDI_STAND
    case 'return': return prev === 'throw' ? S_SW : prev === 'place' ? S_LAMP : HOME
    case 'takelamp': case 'light': case 'aarti': case 'putlamp': case 'dakshina': case 'receive': return S_LAMP
    case 'out': return [-150, 806, 0.92]
    default: return HOME
  }
}

/**
 * phase: 'gone' | 'in' | 'ask' | 'pick' | 'offer' | 'place' | 'pickflowers' | 'throw' | 'return'
 *        | 'takelamp' | 'light' | 'aarti' | 'putlamp' | 'out'
 * flames: how many wicks are lit (0-5).  carry: the sweets on the thali he picks up and carries to the dais.
 */
export function Pujari({ phase, flames, carry = [], dak = [], item = 'sweets', tbl = {}, look }) {
  const L = look || DEFAULT_LOOK
  const M = L.moves
  const loop = aartiLoop(M.aartiR)
  // progress through a reach (picking something up or putting it down); other phases need none
  const [st, setSt] = useState({ phase: '', p: 0 })
  // coming back from the flower throw, his raised hand lowers slowly instead of dropping at once
  const seen = useRef({ cur: phase, prev: '' })
  if (seen.current.cur !== phase) seen.current = { cur: phase, prev: seen.current.cur }
  // the flowers and the sweets are offered one after the other: each has its own reach to pick it up and to set it down
  const rk = phase === 'return' && seen.current.prev === 'throw' ? 'drop' : phase === 'pick' && item === 'flowers' ? 'pickfl' : phase === 'place' && item === 'sweets' ? 'placesw' : phase
  useEffect(() => {
    const m = REACH[rk]
    if (!m) return undefined
    let raf = 0
    const t0 = performance.now()
    const step = (now) => {
      const p = Math.min(1, (now - t0) / m[0])
      setSt({ phase: rk, p })
      if (p < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [rk])
  // which way he faces: toward you, toward the gods (side-on while he offers), or his back to you
  const wantView = ['receive', 'ask', 'dakshina', 'greet', 'thank'].includes(phase) ? 'front' : ['throw', 'place', 'placedak'].includes(phase) ? 'side' : 'back'
  const view = wantView // he turns at once, with no animation
  // the table is part of the room: it never moves or fades, with or without the pujari, and the lamp rests on it
  if (phase === 'gone') return <PujariTable phase={phase} thaliOnTable={!!tbl.sweets} flowersOnTable={!!tbl.flowers} lampOnTable carry={carry} flames={0} />
  const prog = REACH[rk] ? (st.phase === rk ? st.p : 0) : 1
  const [x, y, sc] = standFor(phase, item, seen.current.prev)
  const sdx = lightDx(x) / sc
  const walking = phase === 'in' || phase === 'out' || phase === 'offer' || phase === 'return' || phase === 'toDais'
  const ringing = phase === 'aarti'
  const throwing = phase === 'throw'
  const reaching = !!REACH[rk]
  const pose = reaching ? reachPose(rk, prog) : null
  const holdsThali = (phase === 'pick' && prog >= 0.5) || phase === 'offer' || (phase === 'place' && prog < 0.42)
  // the thalis bought for this visitor wait on his table until he lifts them
  const lifting = phase === 'pick' && prog >= 0.5
  const thaliOnTable = !!tbl.sweets && !(lifting && item === 'sweets')
  const flowersOnTable = !!tbl.flowers && !(lifting && item === 'flowers')
  const holdsLamp = (phase === 'takelamp' && prog >= 0.5) || phase === 'light' || ringing || (phase === 'putlamp' && prog < 0.5)
  const lampOnTable = !holdsLamp
  const holdsDak = phase === 'toDais' || (phase === 'placedak' && prog < 0.42) // the dakshina in his hand, on the way to the thali
  const holdsFlowers = throwing || (phase === 'pickflowers' && prog >= 0.45)
  const joined = phase === 'greet' || phase === 'thank' || phase === 'bow' // hands joined in namaste
  // his face follows the moment: a warm smile at the greeting, curious when he asks your name, gentle while he takes the dakshina, beaming when he thanks you
  const mood = phase === 'thank' ? 'joy' : phase === 'greet' || phase === 'receive' ? 'smile' : phase === 'ask' ? 'ask' : phase === 'dakshina' ? 'soft' : 'calm'
  const facing = view === 'front' // turned toward you only while taking your name and gotra
  const side = view === 'side' // turned toward the gods while he gives the offering
  const armMode = ringing ? 'aarti' : throwing ? 'throw' : 'still'
  // he folds at the hips: the upper body sinks and tips forward, the knees bend (the dhoti folds), the arms fold at the elbow
  const crouch = pose ? pose.crouch : 0
  const lean = pose && pose.lean ? `translate(0 ${crouch.toFixed(1)}) rotate(${pose.lean.toFixed(1)} ${PIVOT[0]} ${PIVOT[1]})` : phase === 'bow' ? `rotate(${M.bow} ${PIVOT[0]} ${PIVOT[1]})` : undefined
  // the hand is used according to the work: raised only to carry or offer something, otherwise it hangs at his side
  const busy = holdsThali || holdsLamp || holdsFlowers || throwing || ringing
  const idle = busy ? REST : holdsDak || phase === 'receive' ? MID : LOW
  const hx = pose ? pose.x : idle[0]
  const hy = pose ? pose.y : idle[1]
  return (
    <LookCtx.Provider value={L}>
      <PujariTable phase={phase} thaliOnTable={thaliOnTable} flowersOnTable={flowersOnTable} lampOnTable={lampOnTable} carry={carry} flames={flames} />
    <g className={phase === 'in' ? 'pEnter' : undefined} style={{ '--dx': `${-150 - HOME[0]}px` }}>
    <g pointerEvents="none" style={{ transform: `translate(${x}px, ${y}px) scale(${sc})`, transition: 'transform 2.8s ease-in-out' }}>
      <defs>
        <radialGradient id="pFlame"><stop offset="0" stopColor="#fff3c0" stopOpacity=".95" /><stop offset=".35" stopColor="#ffb83e" stopOpacity=".5" /><stop offset="1" stopColor="#ff8a1e" stopOpacity="0" /></radialGradient>
        <radialGradient id="pShadow"><stop offset="0" stopColor="#000" stopOpacity=".42" /><stop offset=".7" stopColor="#000" stopOpacity=".24" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
        <linearGradient id="pSkinG" gradientUnits="userSpaceOnUse" x1="-60" x2="60" y1="0" y2="0"><stop offset="0" stopColor={L.skin[0]} /><stop offset="0.35" stopColor={L.skin[1]} /><stop offset="0.72" stopColor={L.skin[2]} /><stop offset="1" stopColor={L.skin[3]} /></linearGradient>
        <linearGradient id="pYelG" gradientUnits="userSpaceOnUse" x1="-62" x2="62" y1="0" y2="0"><stop offset="0" stopColor={L.cloth.g[0]} /><stop offset="0.3" stopColor={L.cloth.g[1]} /><stop offset="0.7" stopColor={L.cloth.g[2]} /><stop offset="1" stopColor={L.cloth.g[3]} /></linearGradient>
        <linearGradient id="pWhiteG" gradientUnits="userSpaceOnUse" x1="-46" x2="46" y1="0" y2="0"><stop offset="0" stopColor={L.dhoti.g[0]} /><stop offset="0.4" stopColor={L.dhoti.g[1]} /><stop offset="0.75" stopColor={L.dhoti.g[2]} /><stop offset="1" stopColor={L.dhoti.g[3]} /></linearGradient>
        <linearGradient id="pAO" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#2a1608" stopOpacity=".5" /><stop offset="1" stopColor="#2a1608" stopOpacity="0" /></linearGradient>
        <linearGradient id="pClothV" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".16" /><stop offset=".5" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#3a1c00" stopOpacity=".3" /></linearGradient>
        <radialGradient id="pFaceShade" cx=".66" cy=".38" r=".78"><stop offset="0" stopColor="#ffd9a8" stopOpacity=".34" /><stop offset=".55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#2a1005" stopOpacity=".5" /></radialGradient>
        <radialGradient id="pCap" cx=".66" cy=".32" r=".8"><stop offset="0" stopColor={L.cloth.g[2]} /><stop offset=".55" stopColor={L.cloth.g[1]} /><stop offset="1" stopColor={L.cloth.g[0]} /></radialGradient>
        <linearGradient id="pSkin" x1="0" x2="1"><stop offset="0" stopColor="#a56a40" /><stop offset=".5" stopColor="#c88a5a" /><stop offset="1" stopColor="#a56a40" /></linearGradient>
      </defs>
      {/* his shadow falls away from the light, which hangs over the middle of the hall; it eases along as he walks */}
      <ellipse cy="3" rx={52 + Math.abs(sdx) * 0.7} ry="9" fill="url(#pShadow)" style={{ transform: `translateX(${sdx}px)`, transition: 'transform 2.8s ease-in-out' }} />
      <g className={walking ? 'walk' : ''}>
        {/* he turns slowly, like a person: his body narrows as it comes round and widens again facing the new way */}
        <g>
          {M.sway > 0 && (ringing || throwing) && <animateTransform attributeName="transform" type="rotate" values={`0 0 -150;${M.sway} 0 -150;0 0 -150;${-M.sway} 0 -150;0 0 -150`} dur={`${M.aarti}s`} repeatCount="indefinite" />}
        <g>
          <g transform={crouch ? `scale(${(1 + crouch / 420).toFixed(3)} ${(1 - crouch / 150).toFixed(3)})` : undefined}><Dhoti front={facing} walking={walking} /></g>
          <g transform={lean}>
            <g className="breath">
              <Torso front={facing} />
              {side ? <SideHead /> : <Head front={facing} mood={mood} />}
            </g>
          </g>
        </g>
        {/* everything above the hips leans toward whatever he is reaching for */}
        <g transform={lean}>
        {/* left hand: the hand bell swings, and rings on every swing */}
        {joined && <JoinedHands raised={phase === 'bow'} />}
        {!joined && <Arm d={armD([-38, -218], [-48, -108], -1)} />}
        {!joined && <g transform="translate(-48 -104)">
          <g key={ringing ? 'ring' : 'rest'}>
            <animateTransform
              attributeName="transform"
              type="rotate"
              values={ringing ? '-20;20;-20' : '-5;5;-5'}
              keyTimes="0;.5;1"
              calcMode="spline"
              keySplines=".45 0 .55 1;.45 0 .55 1"
              dur={ringing ? `${M.bell}s` : walking ? '0.6s' : '2.4s'}
              repeatCount="indefinite"
            />
            {/* the brass ghanta (picture 585 x 1156, drawn 23 x 46): he grips the plain part of its handle */}
            <image href={bellImg} x="-11.7" y="-18.5" width="23.3" height="46" />
            <HandBell />
          </g>
        </g>}
        {/* right arm: reaches for the thali, the lamp and the flowers; circles in the aarti, tosses flowers */}
        {!joined && <g key={armMode}>
          <Arm d={reaching || !(ringing || throwing) ? armD(SHOULDER, [hx, hy]) : armD(SHOULDER, HAND[0])}>
            {ringing && <animate attributeName="d" values={loop.d} dur={`${M.aarti}s`} repeatCount="indefinite" calcMode="linear" />}
            {throwing && <animate attributeName="d" values={TOSS_D} dur={`${M.toss}s`} repeatCount="indefinite" calcMode="linear" />}
          </Arm>
          <g transform={`translate(${hx} ${hy})`}>
            {ringing && <animateTransform attributeName="transform" type="translate" values={loop.t} dur={`${M.aarti}s`} repeatCount="indefinite" calcMode="linear" />}
            {throwing && <animateTransform attributeName="transform" type="translate" values={TOSS_T} dur={`${M.toss}s`} repeatCount="indefinite" calcMode="linear" />}
            <Palm />
            {/* what he holds stays level however far he bends */}
            <g transform={pose && pose.lean ? `rotate(${(-pose.lean).toFixed(1)})` : undefined}>
              {holdsLamp && <AartiLamp flames={flames} />}
              {holdsThali && (item === 'flowers' ? <CarriedFlowers view={side ? 'side' : 'mid'} /> : <CarriedThali items={carry} view={side ? 'side' : 'mid'} />)}
            </g>
            {holdsDak && <HandDakshina notes={dak} />}
            {throwing ? <Fingers open /> : <Fingers />}
            {holdsFlowers && (
              <g>
                {(pool ? [[-6, -9], [0, -12], [6, -9], [-2, -7], [3, -6]].map(([cx, cy], i) => [cx, cy, HAND_COLOUR[pool[i % pool.length].t] || '#d9111f']) : [[-6, -9, '#ff9a1f'], [0, -12, '#fffaf0'], [6, -9, '#ffd23f'], [-2, -7, '#f6a6c4'], [3, -6, '#4f9a3a']]).map(([cx, cy, c], i) => <circle key={i} cx={cx} cy={cy} r="4" fill={c} />)}
              </g>
            )}
          </g>
        </g>}
        {/* the angavastra over each shoulder, where the arms come out */}
        <ellipse cx="-44" cy="-214" rx="13" ry="15" fill="url(#pCap)" stroke={L.cloth.edge} strokeWidth="1.3" />
        <ellipse cx="44" cy="-214" rx="13" ry="15" fill="url(#pCap)" stroke={L.cloth.edge} strokeWidth="1.3" />
        </g>
        </g>
      </g>
    </g>
    </g>
    </LookCtx.Provider>
  )
}
