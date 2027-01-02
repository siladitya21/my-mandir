// The pujari's head: ten cartoon men (src/assets/pujaris/p01-front-fair.webp ... p10-back-fair.webp), one for each pujari of data/pujaris.js.
// Each has a front view (he looks at you), a side view (turned toward the gods; drawn facing left, flipped when used) and a back view,
// in four skin tones (warm | fair | dusky | peach) so it matches the skin of his arms and chest.
import { pujariOf } from './pujaris'

const files = import.meta.glob('../assets/pujaris/*.webp', { eager: true, query: '?url', import: 'default' })

const BALD = new Set([4, 10]) // no hair on top: a shikha can be drawn
// width / height of each picture; for the front view also where the skin of the forehead starts and where the brows are (fractions of the height, 0 = top)
const GEO = {"1": { ar: 0.798, hairline: 0.216, brow: 0.427, sideAr: 0.966, backAr: 0.92 }, "2": { ar: 0.883, hairline: 0.356, brow: 0.42, sideAr: 0.972, backAr: 0.94 }, "3": { ar: 0.872, hairline: 0.384, brow: 0.443, sideAr: 0.932, backAr: 0.925 }, "4": { ar: 0.918, hairline: 0.036, brow: 0.364, sideAr: 0.986, backAr: 0.939 }, "5": { ar: 0.872, hairline: 0.3, brow: 0.404, sideAr: 0.98, backAr: 0.947 }, "6": { ar: 0.984, hairline: 0.209, brow: 0.407, sideAr: 0.905, backAr: 0.941 }, "7": { ar: 0.918, hairline: 0.335, brow: 0.39, sideAr: 0.906, backAr: 0.969 }, "8": { ar: 0.841, hairline: 0.258, brow: 0.379, sideAr: 0.948, backAr: 0.915 }, "9": { ar: 0.786, hairline: 0.313, brow: 0.429, sideAr: 0.877, backAr: 0.876 }, "10": { ar: 0.976, hairline: 0.042, brow: 0.388, sideAr: 0.956, backAr: 1.006 }}

// the lightest stop of each skin gradient in pujariLooks tells which tone to use
const TONE = { '#d39b69': 'warm', '#ecc290': 'fair', '#a8703f': 'dusky' }

/** The head pictures of a pujari (by number 1-10) in the tone of a skin. */
export function headOf(n, skin) {
  const g = GEO[n]
  if (!g) return undefined
  const f = (view) => files[`../assets/pujaris/p${String(n).padStart(2, '0')}-${view}-${TONE[skin?.[2]] || 'peach'}.webp`]
  const url = f('front')
  return url ? { url, side: f('side'), back: f('back'), bald: BALD.has(n), ...g, sideAr: g.sideAr } : undefined
}

/** The head pictures for a sanctum's pujari, or undefined to draw the head in code. */
export const faceOf = (godId, skin) => {
  const p = pujariOf(godId)
  return p ? headOf(p.face, skin) : undefined
}
