// Turns a name written in English letters into Bengali script (and Bengali into Devanagari), all on this device.
// It is a phonetic guess, so the form lets the devotee correct the Bengali spelling.
import { GOTRAS } from '../data/sweets'

const hasBengali = (t) => /[\u0980-\u09FF]/.test(t)

const CONS = [
  ['chh', 'ছ'], ['ksh', 'ক্ষ'], ['kh', 'খ'], ['gh', 'ঘ'], ['ch', 'চ'], ['jh', 'ঝ'], ['th', 'থ'], ['dh', 'ধ'], ['ph', 'ফ'], ['bh', 'ভ'], ['sh', 'শ'], ['ng', 'ঙ'],
  ['k', 'ক'], ['g', 'গ'], ['c', 'ক'], ['j', 'জ'], ['t', 'ত'], ['d', 'দ'], ['n', 'ন'], ['p', 'প'], ['f', 'ফ'], ['b', 'ব'], ['m', 'ম'],
  ['y', 'য'], ['r', 'র'], ['l', 'ল'], ['s', 'স'], ['h', 'হ'], ['v', 'ভ'], ['w', 'ব'], ['z', 'জ'], ['q', 'ক'], ['x', 'ক্স'],
]
// vowel: [independent form, vowel sign]
const VOWS = [
  ['aa', 'আ', 'া'], ['ai', 'ঐ', 'ৈ'], ['au', 'ঔ', 'ৌ'], ['ee', 'ঈ', 'ী'], ['oo', 'ঊ', 'ূ'],
  ['a', 'আ', 'া'], ['i', 'ই', 'ি'], ['u', 'উ', 'ু'], ['e', 'এ', 'ে'], ['o', 'ও', 'ো'],
]

function word(w) {
  const t = w.toLowerCase()
  let out = ''
  let i = 0
  let prevCons = false // the last thing written was a consonant still waiting for its vowel
  while (i < t.length) {
    const c = CONS.find(([k]) => t.startsWith(k, i))
    if (c) {
      if (prevCons) out += '্' // two consonants in a row join into a conjunct
      out += c[1]
      i += c[0].length
      prevCons = true
      continue
    }
    const v = VOWS.find(([k]) => t.startsWith(k, i))
    if (v) {
      const last = i + v[0].length >= t.length
      if (prevCons) {
        // a final "a" after a conjunct (Siladitya) is left silent; elsewhere it is the long vowel sign
        if (!(v[0] === 'a' && last && out.endsWith('্য'))) out += v[2]
      } else out += v[1]
      i += v[0].length
      prevCons = false
      continue
    }
    out += t[i]
    i += 1
    prevCons = false
  }
  return out
}

export function toBengali(text = '') {
  const t = text.trim()
  if (!t) return ''
  const paren = t.match(/^(.*?)\s*\(([^)]*)\)\s*$/)
  if (paren && hasBengali(paren[1])) return paren[1].trim() // already "ভরদ্বাজ (Bharadwaj)"
  if (hasBengali(t)) return t
  const known = GOTRAS.find(([, en]) => en.toLowerCase() === t.toLowerCase())
  if (known) return known[0]
  return t.split(/\s+/).map(word).join(' ')
}

/** Bengali letters sit 0x80 above their Devanagari twins, so a Hindi voice can read a Bengali name. */
export function toDevanagari(bn = '') {
  // Om is one sign (ॐ), and the Bengali khanda-ta (ৎ) is a plain ta with virama: their letter-for-letter twins would be wrong
  bn = bn.replace(/ওঁ/g, 'ॐ').replace(/ৎ/g, 'ত্')
  return [...bn].map((ch) => (/[\u0980-\u09FF]/.test(ch) ? String.fromCharCode(ch.charCodeAt(0) - 0x80) : ch)).join('')
}
