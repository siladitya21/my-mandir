// The Rajbari of 100 rooms, laid over the real photograph of the palace.
// World units are the photo's own pixels (1672 x 941): every room is placed on a real window, door, pavilion or roof.
import { DEITIES } from '../data/deities'


export const IMG_W = 1672
export const IMG_H = 941
export const FLOORS = 4

const BN = '০১২৩৪৫৬৭৮৯'
const DV = '०१२३४५६७८९'
export const toBn = (n) => String(n).replace(/\d/g, (d) => BN[d])
export const toDev = (n) => String(n).replace(/\d/g, (d) => DV[d])

// [Sanskrit, English, Bengali], by floor (0 = ground)
const KINDS = [
  [
    ['सभागृह', 'Audience Hall (Baithak Khana)', 'বৈঠকখানা'],
    ['कार्यालय', 'Court of Accounts (Kachari)', 'কাছারি'],
    ['कोषागार', 'Treasury (Toshakhana)', 'তোষাখানা'],
    ['पाकशाला', 'Royal Kitchen', 'রান্নাঘর'],
    ['अतिथिशाला', 'Guest House', 'অতিথিশালা'],
    ['शस्त्रागार', 'Armoury', 'অস্ত্রাগার'],
    ['भाण्डागार', 'Storehouse (Bhandar)', 'ভাণ্ডার'],
  ],
  [
    ['अन्तःपुर', 'Inner Chambers (Andar Mahal)', 'অন্দরমহল'],
    ['शयनकक्ष', 'Bedchamber', 'শয়নকক্ষ'],
    ['ग्रन्थागार', 'Library', 'পাঠাগার'],
    ['सङ्गीतशाला', 'Music Room', 'সংগীতকক্ষ'],
    ['स्नानागार', 'Bathing Hall', 'স্নানঘর'],
  ],
  [
    ['अलिन्द', 'Balcony Hall (Jhulbaranda)', 'ঝুলবারান্দা'],
    ['पूजागृह', 'Prayer Room (Pujar Ghar)', 'পূজার ঘর'],
    ['चित्रशाला', 'Picture Gallery', 'চিত্রশালা'],
    ['नृत्यशाला', 'Dance Hall (Nat Mandir)', 'নাটমন্দির'],
  ],
  [
    ['ध्यानकक्ष', 'Meditation Room', 'ধ্যানকক্ষ'],
    ['दर्पणगृह', 'Hall of Mirrors', 'দর্পণকক্ষ'],
    ['पुष्पकक्ष', 'Flower Chamber', 'পুষ্পকক্ষ'],
    ['दीपकक्ष', 'Lamp Chamber', 'প্রদীপকক্ষ'],
  ],
]

const ROOF = {
  dome: ['स्वर्णगुम्बद', 'Golden Dome (Sone-r Gombuj)', 'সোনার গম্বুজ'],
  chhatri: ['छत्री', 'Chhatri Pavilion', 'ছত্রী'],
  chala: ['चालाकक्ष', 'Chala Roof Chamber', 'চালা ঘর'],
  ghat: ['पद्मघट्ट', 'Lotus Ghat', 'পদ্মঘাট'],
}
export const TIERS = [
  ['Floor 1', 'তলা ১', 'तल १'],
  ['Floor 2', 'তলা ২', 'तल २'],
  ['Floor 3', 'তলা ৩', 'तल ३'],
  ['Floor 4', 'তলা ৪', 'तल ४'],
  ['Roofs & pavilions', 'ছাদ ও ছত্রী', 'छत एवं मण्डप'],
  ['Lotus pond', 'পদ্মদিঘি', 'पद्मसरोवर'],
]
const WINGS = [
  ['West Wing', 'पश्चिमपक्ष', 'পশ্চিম অংশ'],
  ['Central Hall', 'मध्यशाला', 'মধ্য কক্ষ'],
  ['East Wing', 'पूर्वपक्ष', 'পূর্ব অংশ'],
]
const wingOf = (x) => WINGS[x < 600 ? 0 : x > 1072 ? 2 : 1]

// each window holds two shuttered rooms (left and right leaf); the doors and pavilions hold one.
// [floor, window centre y, window width, window height, window x positions ('d' = one big room)]
const ROWS = [
  [0, 662, 54, 72, [252, 328, 444, 548, 615, 715, 'door', 959, 1058, 1126, 1227, 1344, 1421]],
  [1, 487, 50, 64, [256, 318, 448, 556, 626, 734, 838, 939, 1046, 1116, 1224, 1355, 1415]],
  [2, 347, 42, 54, [440, 562, 624, 734, 838, 936, 1047, 1107, 1230]],
  [3, 230, 38, 48, [568, 625, 735, 'mid', 938, 1045, 1101]],
]
// [kind, x, y, w, h]
const EXTRA = [
  ['chala', 290, 428, 190, 44],
  ['chala', 1385, 430, 190, 44],
  ['chala', 432, 272, 150, 40],
  ['chala', 1240, 272, 150, 40],
  ['chhatri', 275, 332, 56, 62],
  ['chhatri', 1398, 332, 56, 62],
  ['chhatri', 438, 192, 58, 66],
  ['chhatri', 1236, 192, 58, 66],
  ['chhatri', 548, 125, 56, 60],
  ['chhatri', 1124, 125, 56, 60],
  ['chhatri', 678, 100, 56, 62],
  ['chhatri', 995, 100, 56, 62],
  ['chhatri', 497, 238, 32, 36],
  ['chhatri', 1178, 238, 32, 36],
  ['dome', 836, 82, 170, 100],
  ['ghat', 836, 880, 170, 70],
  ['ghat', 300, 880, 170, 60],
  ['ghat', 1372, 880, 170, 60],
]

// where each god keeps their sanctum: [floor, window x] (the left leaf of the window)
const GOD_AT = {
  ganesha: ['door'], // first to be worshipped: the grand entrance
  hanuman: [0, 252, 0], // guardian of the west gate
  durga: [1, 448, 1],
  lakshmi: [1, 1046, 0],
  kartikeya: [1, 1415, 1],
  saraswati: [2, 440, 0],
  kali: [2, 1230, 1],
  vishnu: ['mid'],
  shiva: ['dome'],
}

// the full 100-room layout (kept so it can be switched back on)
export function buildAllRooms() {
  const rooms = []
  const add = (o) => {
    const id = rooms.length + 1
    const list = KINDS[o.r]
    rooms.push({
      id,
      ...o,
      kind: o.kind || list[(id * 5 + o.r) % list.length],
      wing: wingOf(o.x),
      lit0: (id * 40503) % 100 < 58,
      god: null,
      tier: TIERS[o.r],
    })
  }
  for (const [r, y, w, h, xs] of ROWS) {
    for (const x of xs) {
      if (x === 'door') add({ r, x: 838, y: 660, w: 86, h: 112, tag: 'door' })
      else if (x === 'mid') add({ r, x: 838, y, w: w + 16, h, tag: 'mid' })
      else {
        add({ r, x: x - w / 4, y, w: w / 2 - 1, h, win: x, side: 0 })
        add({ r, x: x + w / 4, y, w: w / 2 - 1, h, win: x, side: 1 })
      }
    }
  }
  for (const [k, x, y, w, h] of EXTRA) {
    add({ r: k === 'ghat' ? 5 : 4, x, y, w, h, kind: ROOF[k], tag: k, round: k !== 'ghat' && k !== 'chala' })
  }
  for (const d of DEITIES) {
    const at = GOD_AT[d.id]
    if (!at) continue
    const room =
      typeof at[0] === 'string'
        ? rooms.find((r) => r.tag === at[0])
        : rooms.find((r) => r.r === at[0] && r.win === at[1] && r.side === at[2])
    room.god = d
    room.lit0 = true
  }
  return { rooms }
}

export const WORLD = { x0: 0, x1: IMG_W, y0: 0, y1: IMG_H }

// The palace holds seven sanctums (Jagannath, Ganesha, Radha Krishna, Shiva, Kali Ma and Ma Durga), and the main door,
// which is only an entrance (nobody lives in it). Clicking either zooms in to its door.
export function buildRooms() {
  const all = buildAllRooms().rooms
  const win = all.find((r) => r.r === 1 && r.win === 838 && r.side === 0)
  const door = all.find((r) => r.tag === 'door')
  const god = DEITIES.find((d) => d.id === 'jagannath')
  const ganesh = all.find((r) => r.r === 0 && r.win === 715 && r.side === 0) // ground floor, the window left of the main door
  return {
    rooms: [
      {
        ...win,
        id: 1,
        x: 838,
        w: 50,
        god,
        lit0: false,
        portal: 'sanctum',
        kind: ['जगन्नाथगर्भगृह', 'Jagannath Sanctum', 'জগন্নাথের গর্ভগৃহ'],
        where: ['Floor 2 · the central window, straight above the main door', 'দ্বিতীয় তলা · মূল দরজার ঠিক উপরের মাঝের জানালা'],
      },
      {
        ...door,
        id: 2,
        god: null,
        lit0: false,
        portal: 'main',
        kind: ['मुख्यद्वार', 'The Main Door', 'প্রধান দরজা'],
      },
      {
        ...ganesh,
        id: 3,
        x: 715,
        w: 50,
        god: DEITIES.find((d) => d.id === 'ganesha'),
        lit0: false,
        portal: 'sanctum',
        kind: ['गणेशगर्भगृह', 'Ganesha Sanctum', 'গণেশের গর্ভগৃহ'],
        where: ['Floor 1 · the window just left of the main door', 'প্রথম তলা · প্রধান দরজার বাঁ পাশের জানালা'],
      },
      ...[
        // [id, god, base room, x, w, kind, where]
        [4, 'radhakrishna', all.find((r) => r.r === 0 && r.win === 959 && r.side === 0), 959, 50, ['राधाकृष्णगर्भगृह', 'Radha Krishna Sanctum', 'রাধাকৃষ্ণের গর্ভগৃহ'], ['Floor 1 · the window just right of the main door', 'প্রথম তলা · প্রধান দরজার ডান পাশের জানালা']],
        [5, 'shiva', all.find((r) => r.r === 2 && r.win === 838 && r.side === 0), 838, 42, ['शिवगर्भगृह', 'Shiva Sanctum', 'শিবের গর্ভগৃহ'], ['Floor 3 · the big central window', 'তৃতীয় তলা · মাঝের বড় জানালা']],
        [6, 'kali', all.find((r) => r.r === 2 && r.win === 1230 && r.side === 0), 1230, 40, ['काली गर्भगृह', 'Kali Ma Sanctum', 'কালী মায়ের গর্ভগৃহ'], ['Floor 3 · the window at the right end', 'তৃতীয় তলা · ডান প্রান্তের জানালা']],
        [7, 'durga', all.find((r) => r.r === 1 && r.win === 448 && r.side === 0), 448, 48, ['दुर्गा गर्भगृह', 'Ma Durga Sanctum', 'মা দুর্গার গর্ভগৃহ'], ['Floor 2 · the window at the left', 'দ্বিতীয় তলা · বাঁ দিকের জানালা']],
        [8, 'digitalkali', all.find((r) => r.r === 1 && r.win === 1415 && r.side === 0), 1415, 50, ['डिजिटलकालीगर्भगृह', 'Digital Kali Sanctum', 'ডিজিটাল কালীর গর্ভগৃহ'], ['Floor 2 · the window at the far right', 'দ্বিতীয় তলা · একেবারে ডান প্রান্তের জানালা']],
        [9, 'ramthakur', all.find((r) => r.r === 2 && r.win === 624 && r.side === 0), 624, 42, ['रामठाकुरगर्भगृह', 'Sri Sri Ram Thakur Sanctum', 'শ্রী শ্রী রামঠাকুরের গর্ভগৃহ'], ['Floor 3 · the window at the left of the centre', 'তৃতীয় তলা · মাঝের বাঁ পাশের জানালা']],
        [10, 'hanuman', all.find((r) => r.r === 0 && r.win === 252 && r.side === 0), 252, 50, ['हनुमानगर्भगृह', 'Hanuman Sanctum', 'হনুমানের গর্ভগৃহ'], ['Floor 1 · the far west window, the guardian gate', 'প্রথম তলা · পশ্চিম প্রান্তের জানালা']],
        [11, 'narasimha', all.find((r) => r.r === 1 && r.win === 734 && r.side === 0), 734, 48, ['नृसिंहगर्भगृह', 'Narasimha Sanctum', 'নৃসিংহের গর্ভগৃহ'], ['Floor 2 · the window left of the central window', 'দ্বিতীয় তলা · মাঝের জানালার বাঁ পাশে']],
        [12, 'venkateswara', all.find((r) => r.r === 1 && r.win === 1046 && r.side === 0), 1046, 48, ['वेङ्कटेश्वरगर्भगृह', 'Venkateswara Sanctum', 'বেঙ্কটেশ্বরের গর্ভগৃহ'], ['Floor 2 · the window right of the central window', 'দ্বিতীয় তলা · মাঝের জানালার ডান পাশে']],
        [13, 'chaitanya', all.find((r) => r.r === 2 && r.win === 1047 && r.side === 0), 1047, 40, ['चैतन्यगर्भगृह', 'Chaitanya Mahaprabhu Sanctum', 'চৈতন্য মহাপ্রভুর গর্ভগৃহ'], ['Floor 3 · the window right of the Shiva sanctum', 'তৃতীয় তলা · শিবের গর্ভগৃহের ডান পাশে']],
        [14, 'manasa', all.find((r) => r.r === 0 && r.win === 1421 && r.side === 0), 1421, 50, ['मनसागर्भगृह', 'Manasa Devi Sanctum', 'মনসা দেবীর গর্ভগৃহ'], ['Floor 1 · the far east window', 'প্রথম তলা · পূর্ব প্রান্তের জানালা']],
        [15, 'shivalinga', all.find((r) => r.r === 2 && r.win === 1107 && r.side === 0), 1107, 40, ['शिवलिङ्गगर्भगृह', 'Shiva Linga Sanctum', 'শিবলিঙ্গের গর্ভগৃহ'], ['Floor 3 · the window just left of Ma Kali', 'তৃতীয় তলা · মা কালীর ঠিক বাঁ পাশের জানালা']],
      ].map(([id, godId, base, x, w, kind, where]) => ({
        ...base,
        id,
        ...(x ? { x, w } : {}),
        god: DEITIES.find((d) => d.id === godId),
        lit0: false,
        portal: 'sanctum',
        kind,
        where,
      })),
    ],
  }
}
