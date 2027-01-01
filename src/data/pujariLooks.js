import { pujariOf } from './pujaris'

// How the pujari of each sanctum looks: his skin, clothes, tilak, hair and beard, his mala and the expression of his face.
// The drawing and all of his movements are the same in every hall (see Pujari in HallOfferings); only this changes.
//   skin    four stops of the shaded skin gradient (dark side to light side)
//   cloth   the uttariya worn over the shoulders: g = four gradient stops, edge = its outline, fold/hi = fold lines and sheen
//   dhoti   the lower cloth: g = four gradient stops, pleat = the pleats, edge = its outline
//   hem     [band, stripe]: the border of the dhoti and the hem of the uttariya
//   tilak   vaishnava | tripundra | red | chandan | vertical | none
//   hair    style: shikha (shaved head with a tuft) | bald | long ; colour
//   beard   none | short | full      moustache: true | false
//   mala    the beads on his chest: fill, stroke, hi, n (how many), r (size)
//   face    calm | stern | serene (eyes lowered) | gentle (a soft smile even at rest)

const SKINS = {
  warm: ['#84502c', '#ad7144', '#d39b69', '#c08354'],
  fair: ['#a8703f', '#cf9a66', '#ecc290', '#d6a672'],
  dusky: ['#5e3618', '#82502a', '#a8703f', '#925f35'],
}

const CLOTHS = {
  gold: { g: ['#b17608', '#e0a21a', '#ffd45e', '#e6ac24'], edge: '#b9800e', fold: '#c98d12', hi: '#ffd869' },
  saffron: { g: ['#a8410a', '#e06a12', '#ff9a3c', '#e57a1c'], edge: '#9a3a08', fold: '#c0520c', hi: '#ffc285' },
  white: { g: ['#b9b09a', '#e6dfcd', '#fffaf0', '#d9d0b8'], edge: '#b3a787', fold: '#b3a787', hi: '#ffffff' },
  cream: { g: ['#c4ad78', '#e8d8a8', '#fff3cc', '#dcc88e'], edge: '#b39a5a', fold: '#b39a5a', hi: '#fffbe8' },
  red: { g: ['#6e0d0d', '#b01f1f', '#e2483f', '#bd2a28'], edge: '#5a0a0a', fold: '#8c1414', hi: '#ff8a7a' },
  maroon: { g: ['#4a0f1a', '#7d1d2c', '#b0404f', '#8e2636'], edge: '#3a0a12', fold: '#5f1422', hi: '#d98a94' },
  green: { g: ['#0f4a2a', '#1f7d4a', '#4fb27a', '#2a8f58'], edge: '#0b3a20', fold: '#17603a', hi: '#a6e3bf' },
  indigo: { g: ['#141a52', '#242f8c', '#4e5ed0', '#2f3ba6'], edge: '#0f1440', fold: '#1c2470', hi: '#9aa6f0' },
}

const DHOTIS = {
  white: { g: ['#cfc3a6', '#efe8d6', '#fffaef', '#e4dac1'], pleat: '#efe6d0', edge: '#cdbf9c' },
  cream: { g: ['#cbb78a', '#eadcb4', '#fff5d6', '#dccb9a'], pleat: '#efe2bc', edge: '#c2ae7c' },
  red: { g: ['#6a1010', '#a31d1d', '#d9403a', '#b02a28'], pleat: '#b02a28', edge: '#6a1010' },
}

const MALAS = {
  rudraksha: { fill: '#6b3a1c', stroke: '#3d1f0c', hi: '#a8683a', n: 15, r: 3.6 },
  tulsi: { fill: '#5a5a26', stroke: '#33340f', hi: '#9a9a52', n: 17, r: 3 },
  hibiscus: { fill: '#c8142a', stroke: '#7a0a16', hi: '#ff7a88', n: 13, r: 4 },
}

const DEFAULT = {
  skin: SKINS.warm,
  cloth: CLOTHS.gold,
  dhoti: DHOTIS.white,
  hem: ['#d8782a', '#9c1f1f'],
  tilak: 'vaishnava',
  hair: { style: 'shikha', colour: '#1b1210' },
  beard: 'none',
  moustache: true,
  mala: MALAS.rudraksha,
  face: 'calm',
  // how he moves (seconds per turn of the aarti lamp, its size, bell rhythm, flower toss, body sway in degrees, head nod, bow)
  moves: { aarti: 3.2, aartiR: 1, bell: 1.2, toss: 0.9, sway: 0, head: 4, nod: 2, bow: 7 },
}
export const DEFAULT_LOOK = DEFAULT

const GREY = '#8a8782'
const BLACK = '#1b1210'

const LOOKS = {
  // the classic Bengali pujari: yellow uttariya, vaishnava tilak, shaved head with a shikha
  jagannath: { mala: MALAS.tulsi, face: 'serene', moves: {}, person: { title: ['পণ্ডিত', 'Pandit'], name: ['নীলমাধব বাগচী', 'Nilamadhab Bagchi'], years: 32, about: ['পুরীর রীতিতে জগন্নাথ সেবা', 'Jagannath seva in the Puri tradition'] }},
  // the priest of the first worshipped: a bright saffron cloth, sandal tilak with a red dot, a smiling face
  ganesha: { cloth: CLOTHS.saffron, tilak: 'chandan', face: 'gentle', skin: SKINS.fair, moves: { aarti: 3, bell: 1, toss: 0.75, head: 3.2, nod: 3 }, person: { title: ['পণ্ডিত', 'Pandit'], name: ['বিনায়ক ভট্টাচার্য', 'Binayak Bhattacharya'], years: 18, about: ['গণপতি পূজা ও শুভ সংকল্প', 'Ganapati puja and auspicious beginnings'] }},
  radhakrishna: { cloth: CLOTHS.cream, dhoti: DHOTIS.cream, hem: ['#d98a8a', '#a84a5a'], mala: MALAS.tulsi, face: 'gentle', skin: SKINS.fair, moves: { aarti: 3.6, toss: 1, sway: 2, head: 3.6, bow: 9 }, person: { title: ['গোস্বামী', 'Goswami'], name: ['গোপালকৃষ্ণ অধিকারী', 'Gopalkrishna Adhikari'], years: 27, about: ['রাধাকৃষ্ণ সেবা ও কীর্তন', 'Radha Krishna seva and kirtan'] }},
  // Shiva: white cloth, three lines of ash, rudraksha, long hair and a short beard, eyes lowered in stillness
  shiva: { cloth: CLOTHS.white, hem: ['#9a9a9a', '#5a5a5a'], tilak: 'tripundra', hair: { style: 'long', colour: BLACK }, beard: 'short', face: 'serene', moves: { aarti: 4.4, aartiR: 1.15, bell: 1.6, toss: 1.1, head: 6, nod: 1, bow: 10 }, person: { title: ['আচার্য', 'Acharya'], name: ['মহেশ্বর চক্রবর্তী', 'Maheshwar Chakraborty'], years: 36, about: ['রুদ্রাভিষেক ও মহামৃত্যুঞ্জয় জপ', 'Rudrabhishek and Mahamrityunjaya japa'] }},
  shivalinga: { cloth: CLOTHS.white, hem: ['#9a9a9a', '#5a5a5a'], tilak: 'tripundra', hair: { style: 'long', colour: BLACK }, beard: 'short', face: 'serene', moves: { aarti: 4, bell: 1.5, toss: 1, head: 5.5, nod: 1.2, bow: 10 }, person: { title: ['পণ্ডিত', 'Pandit'], name: ['ভোলানাথ বন্দ্যোপাধ্যায়', 'Bholanath Bandyopadhyay'], years: 29, about: ['জল ও দুধে শিবলিঙ্গ অভিষেক', 'Abhisheka of the Shiva Linga with water and milk'] }},
  // Kali: a deep red cloth and dhoti, a big red tilak, a garland of hibiscus, long hair and a fierce face
  kali: { cloth: CLOTHS.red, dhoti: DHOTIS.red, hem: ['#1b1210', '#d9a441'], tilak: 'red', hair: { style: 'long', colour: BLACK }, mala: MALAS.hibiscus, face: 'stern', skin: SKINS.dusky, moves: { aarti: 2.4, aartiR: 1.25, bell: 0.8, toss: 0.7, sway: 1.5, head: 2.6, nod: 3, bow: 5 }, person: { title: ['আচার্য', 'Acharya'], name: ['শ্যামাচরণ মুখোপাধ্যায়', 'Shyamacharan Mukhopadhyay'], years: 41, about: ['শাক্ত কালীপূজা ও শ্যামাসংগীত', 'Shakta Kali puja and Shyama Sangeet'] }},
  digitalkali: { cloth: CLOTHS.indigo, dhoti: DHOTIS.white, hem: ['#2a6fe0', '#d9a441'], tilak: 'red', hair: { style: 'long', colour: BLACK }, mala: MALAS.hibiscus, face: 'stern', skin: SKINS.dusky, moves: { aarti: 2.8, bell: 0.9, toss: 0.8, head: 3, nod: 2.5 }, person: { title: ['আচার্য', 'Acharya'], name: ['অর্ক গঙ্গোপাধ্যায়', 'Arka Gangopadhyay'], years: 12, about: ['নতুন যুগের কালীপূজা', 'Kali puja for a new age'] }},
  // Ma Durga: red and gold, a red tilak, hibiscus, a firm and kind face
  durga: { cloth: CLOTHS.red, hem: ['#d9a441', '#ffffff'], tilak: 'red', mala: MALAS.hibiscus, face: 'stern', skin: SKINS.dusky, moves: { aarti: 2.6, aartiR: 1.2, bell: 0.9, toss: 0.75, sway: 1, head: 3, bow: 6 }, person: { title: ['পণ্ডিত', 'Pandit'], name: ['দুর্গাপ্রসাদ চট্টোপাধ্যায়', 'Durgaprasad Chattopadhyay'], years: 35, about: ['দুর্গাপূজা ও চণ্ডীপাঠ', 'Durga puja and Chandi path'] }},
  // Sri Sri Ram Thakur: plain white cloth, no tilak, a shaved head, a quiet face with lowered eyes
  ramthakur: { cloth: CLOTHS.white, hem: ['#b9b09a', '#8a8270'], tilak: 'none', hair: { style: 'bald', colour: BLACK }, mala: MALAS.tulsi, face: 'serene', moves: { aarti: 3.8, aartiR: 0.85, bell: 1.8, toss: 1.1, head: 6, nod: 1, bow: 14 }, person: { title: ['সেবক', 'Sevak'], name: ['নিরঞ্জন লাহিড়ী', 'Niranjan Lahiri'], years: 22, about: ['ঠাকুরের নামকীর্তন ও সেবা', "Ram Thakur's holy name and seva"] }},
  // Hanuman: a saffron cloth, a red vertical tilak of sindoor, a strong face
  hanuman: { cloth: CLOTHS.saffron, hem: ['#c8142a', '#7a0a16'], tilak: 'vertical', face: 'stern', skin: SKINS.dusky, moves: { aarti: 2.5, aartiR: 1.1, bell: 0.8, toss: 0.7, head: 2.8, nod: 3, bow: 5 }, person: { title: ['পণ্ডিত', 'Pandit'], name: ['বাসুদেব সান্যাল', 'Basudeb Sanyal'], years: 24, about: ['হনুমান চালিশা ও সঙ্কটমোচন পূজা', 'Hanuman Chalisa and Sankat Mochan puja'] }},
  narasimha: { cloth: CLOTHS.maroon, hem: ['#d9a441', '#7d1d2c'], tilak: 'vaishnava', mala: MALAS.tulsi, face: 'stern', moves: { aarti: 2.8, aartiR: 1.15, bell: 0.9, toss: 0.8, head: 3, nod: 2.5, bow: 5 }, person: { title: ['আচার্য', 'Acharya'], name: ['শ্রীনিবাস ভট্টাচার্জী', 'Srinivas Bhattacharjee'], years: 31, about: ['নৃসিংহ ও বৈষ্ণব আগম পূজা', 'Narasimha and Vaishnava agama puja'] }},
  // Venkateswara: a cream cloth with a maroon border, the tilak of Tirupati, a grey beard and a calm face
  venkateswara: { cloth: CLOTHS.cream, dhoti: DHOTIS.cream, hem: ['#7d1d2c', '#d9a441'], tilak: 'vaishnava', mala: MALAS.tulsi, beard: 'short', hair: { style: 'shikha', colour: GREY }, face: 'serene', moves: { aarti: 3.8, aartiR: 1.05, bell: 1.4, toss: 1, head: 5, bow: 9 }, person: { title: ['পণ্ডিত', 'Pandit'], name: ['ভেঙ্কটেশ্বর মুখোপাধ্যায়', 'Venkateshwar Mukhopadhyay'], years: 38, about: ['তিরুপতির রীতিতে বেঙ্কটেশ্বর সেবা', 'Venkateswara seva in the Tirupati tradition'] }},
  // Chaitanya Mahaprabhu: white cloth, a shaved head with a shikha, heavy tulsi beads, a joyful face
  chaitanya: { cloth: CLOTHS.white, hem: ['#d8782a', '#9c1f1f'], tilak: 'vaishnava', mala: { ...MALAS.tulsi, n: 19 }, face: 'gentle', skin: SKINS.fair, moves: { aarti: 2.6, aartiR: 1.1, bell: 0.9, toss: 0.7, sway: 5, head: 2.4, nod: 3, bow: 8 }, person: { title: ['গোস্বামী', 'Goswami'], name: ['নিত্যানন্দ অধিকারী', 'Nityananda Adhikari'], years: 30, about: ['হরিনাম সংকীর্তন', 'Hari-naam sankirtan'] }},
  // Manasa: a deep green cloth with gold, a red tilak, long hair
  manasa: { cloth: CLOTHS.green, hem: ['#d9a441', '#0f4a2a'], tilak: 'red', hair: { style: 'long', colour: BLACK }, mala: MALAS.hibiscus, face: 'serene', moves: { aarti: 3.4, aartiR: 0.95, sway: 2, head: 4.2, nod: 2 }, person: { title: ['পণ্ডিত', 'Pandit'], name: ['কার্তিক আচার্য', 'Kartik Acharya'], years: 20, about: ['মনসা পূজা ও ঝাঁপান', 'Manasa puja and the Jhapan tradition'] }},
}

/** The look of the pujari of a god's sanctum. */
export const lookOf = (godId) => {
  const l = LOOKS[godId] || {}
  // a partly given `moves` keeps the rest of the defaults; his record (name, age, experience ...) comes from data/pujaris.js
  return { ...DEFAULT, ...l, moves: { ...DEFAULT.moves, ...(l.moves || {}) }, person: pujariOf(godId) || l.person, id: godId }
}
