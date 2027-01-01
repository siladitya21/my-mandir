// Two accounts: the guest (enters with one tap, limited) and the admin (user "admin", password "admin").
// This is only a front-end gate for the experience: nothing here is real security, as the page has no server.

const KEY = 'digital-mandir-role'

export const ADMIN = { user: 'admin', pass: 'admin' }
export const FLOWER_LIMIT = { guest: 20, admin: Infinity } // the admin has no limit
// Guests may have a puja done only in these windows (local time, start inclusive, end exclusive): 8-12 and 4-7 pm.
export const PUJA_WINDOWS = [[8, 12], [16, 19]]

export function getRole() {
  try {
    const r = sessionStorage.getItem(KEY)
    return r === 'admin' || r === 'guest' ? r : null
  } catch { return null }
}

function setRole(r) {
  try { r ? sessionStorage.setItem(KEY, r) : sessionStorage.removeItem(KEY) } catch { /* blocked storage: lasts until reload */ }
}

export const loginGuest = () => setRole('guest')
export const logout = () => setRole(null)

export function loginAdmin(user, pass) {
  if (user.trim().toLowerCase() === ADMIN.user && pass === ADMIN.pass) {
    setRole('admin')
    return true
  }
  return false
}

export const flowerLimit = () => FLOWER_LIMIT[getRole()] ?? FLOWER_LIMIT.guest

/** Can a puja be called right now? The admin always can; the guest only in the morning and evening windows. */
export function pujaOpen(now = new Date()) {
  if (getRole() === 'admin') return true
  const h = now.getHours() + now.getMinutes() / 60
  return PUJA_WINDOWS.some(([a, b]) => h >= a && h < b)
}

export const PUJA_HOURS_TEXT = 'Puja hours for guests: 8 am – 12 noon and 4 pm – 7 pm · অতিথির পূজার সময়: সকাল ৮টা–দুপুর ১২টা, বিকেল ৪টা–সন্ধ্যা ৭টা'

// ---- Money ----
// The admin has endless money and is never charged. A guest gets a set amount, refilled at 9 pm with the offerings.
export const START_MONEY = 500
export const PRICE = { flowers: 5, dhoop: 3 }
const SWEET_PRICE = { batasha: 10, milk: 10, chana: 10, panakam: 10, vadapappu: 15, pongal: 20, banana: 10, muri: 10, coconut: 10, panchamrit: 15, thandai: 15, rabri: 30, fruits: 30, chappanbhog: 56 }
export const sweetPrice = (id) => SWEET_PRICE[id] ?? 20

const WKEY = 'digital-mandir-wallet'
const dayId = () => {
  const d = new Date(Date.now() - 21 * 3600 * 1000)
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`
}
let cache = null // { day, bal } for the guest
const subs = new Set()
let version = 0

function guestWallet() {
  if (cache && cache.day === dayId()) return cache
  try {
    const s = JSON.parse(localStorage.getItem(WKEY))
    if (s && s.day === dayId() && Number.isFinite(s.bal)) return (cache = s)
  } catch { /* unreadable storage: start with the full amount */ }
  return (cache = { day: dayId(), bal: START_MONEY })
}

/** Money in hand: Infinity for the admin. */
export const balance = () => (getRole() === 'admin' ? Infinity : guestWallet().bal)
export const canAfford = (n) => balance() >= n

/** Pay n (the admin pays nothing). A guest's balance never goes below zero. */
export function spend(n) {
  if (getRole() === 'admin' || n <= 0) return
  const w = guestWallet()
  cache = { ...w, bal: Math.max(0, w.bal - n) }
  try { localStorage.setItem(WKEY, JSON.stringify(cache)) } catch { /* blocked storage: lasts until reload */ }
  version++
  subs.forEach((f) => f())
}

export const subscribeMoney = (f) => { subs.add(f); return () => subs.delete(f) }
export const moneyVersion = () => `${getRole()}-${version}-${cache?.bal}`
export const showMoney = (n) => (n === Infinity ? '∞' : `₹${n}`)

/** Free recharge for the guest: the amounts offered on the account page. */
export const RECHARGES = [100, 200, 300, 400, 500]
export function recharge(n) {
  if (getRole() === 'admin' || !RECHARGES.includes(n)) return
  const w = guestWallet()
  cache = { ...w, bal: w.bal + n }
  try { localStorage.setItem(WKEY, JSON.stringify(cache)) } catch { /* blocked storage: lasts until reload */ }
  version++
  subs.forEach((f) => f())
}

// ---- The bag ----
// What was offered during a puja (the flowers and the sweets) comes back to the devotee as prasad after the ritual.
const BKEY = () => `digital-mandir-bag-${getRole() || 'guest'}`
export function getBag() {
  try {
    const b = JSON.parse(localStorage.getItem(BKEY()))
    if (b && typeof b === 'object') return { flowers: +b.flowers || 0, sweets: b.sweets && typeof b.sweets === 'object' ? b.sweets : {} }
  } catch { /* unreadable storage: an empty bag */ }
  return { flowers: 0, sweets: {} }
}
export function addToBag({ flowers = 0, sweets = [] }) {
  const b = getBag()
  b.flowers += flowers
  for (const id of sweets) b.sweets[id] = (b.sweets[id] || 0) + 1
  try { localStorage.setItem(BKEY(), JSON.stringify(b)) } catch { /* blocked storage */ }
  version++
  subs.forEach((f) => f())
}
