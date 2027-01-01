// Flowers offered to a deity (laid on the dais, and thrown over the gods by the pujari) pile up and stay there,
// in this browser, until 9 pm. The sweets offered by earlier visitors are kept on a prasad stand at the right.
// Each visitor may offer flowers at most MAX_OFFERINGS times between two 9 pm resets.

import { getRole, flowerLimit } from './account'

export const maxOfferings = flowerLimit // 20 for a guest, none for the admin
const RESET_HOUR = 21
const LAYOUT = 5 // bump when flowers land somewhere new

// the admin's pile is kept apart from the guest's
const keyOf = (godId) => (getRole() === 'admin' ? `kali-flowers-admin-${godId}` : `kali-flowers-${godId}`)

/** Id of the current offering "day": it rolls over at 9 pm local time, not at midnight. */
export function periodId(now = new Date()) {
  const d = new Date(now.getTime() - RESET_HOUR * 3600 * 1000)
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`
}

/** Milliseconds until the next 9 pm. */
export function msUntilReset(now = new Date()) {
  const next = new Date(now)
  next.setHours(RESET_HOUR, 0, 0, 0)
  if (next <= now) next.setDate(next.getDate() + 1)
  return next - now
}

const EMPTY = () => ({ count: 0, flowers: [], thrown: [], sweets: [] })

/** What has been offered to this deity today, or nothing if there is no save or 9 pm has passed since. */
export function loadOfferings(godId) {
  try {
    const s = JSON.parse(localStorage.getItem(keyOf(godId)))
    if (s && s.period === periodId() && Array.isArray(s.flowers)) {
      return {
        count: Math.min(+s.count || 0, maxOfferings()),
        flowers: s.v === LAYOUT ? s.flowers : [], // a pile saved in an older layout (spread wider than the dais) is cleared
        thrown: Array.isArray(s.thrown) ? s.thrown : [],
        sweets: Array.isArray(s.sweets) ? s.sweets : [],
      }
    }
  } catch { /* unreadable or blocked storage: start with an empty dais */ }
  return EMPTY()
}

/** state: { count, flowers (on the dais), thrown (by the pujari), sweets (prasad kept on the stand at the right) } */
export function saveOfferings(godId, state) {
  try {
    localStorage.setItem(keyOf(godId), JSON.stringify({ period: periodId(), v: LAYOUT, ...EMPTY(), ...state }))
  } catch { /* storage full or blocked: the pile just won't survive a reload */ }
}
