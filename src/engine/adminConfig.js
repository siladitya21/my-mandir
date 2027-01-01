// What the admin has changed in Settings, kept on this device: for each god a replacement portrait and the lists of
// flowers, sweets and bhog. A god with nothing here uses the built-in defaults.
const KEY = 'digital-mandir-admin-config'
const subs = new Set()
let version = 0

function load() {
  try {
    const c = JSON.parse(localStorage.getItem(KEY))
    if (c && typeof c.gods === 'object' && c.gods) return c
  } catch { /* unreadable storage: no changes */ }
  return { gods: {} }
}

/** The admin's changes for one god: { portrait?, flowers?: [keys], sweets?: [ids], bhog?: [ids] } */
export const getGod = (id) => load().gods[id] || {}

/** Change some of a god's settings (an undefined value puts that setting back to the default). Returns false if the device could not save it. */
export function setGod(id, patch) {
  const c = load()
  const next = { ...(c.gods[id] || {}), ...patch }
  for (const k of Object.keys(next)) if (next[k] === undefined) delete next[k]
  if (Object.keys(next).length) c.gods[id] = next
  else delete c.gods[id]
  try {
    localStorage.setItem(KEY, JSON.stringify(c))
  } catch {
    return false
  }
  version++
  subs.forEach((f) => f())
  return true
}

export const resetGod = (id) => setGod(id, { portrait: undefined, flowers: undefined, sweets: undefined, bhog: undefined })
export const subscribeAdmin = (f) => { subs.add(f); return () => subs.delete(f) }
export const adminVersion = () => `${version}`
