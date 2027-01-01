import { useEffect } from 'react'

// Lets a TV remote (or any keyboard) drive the whole site:
//   arrow keys  move the focus to the nearest button in that direction (spatial navigation)
//   OK / Enter  presses the focused thing, including the round SVG spots that are not real buttons
//   colour keys red / green / yellow / blue (or 1 2 3 4) press the button tagged data-key="red" ... on the screen,
//               and a data-cycle group (the times of day, tagged green) steps on to its next button (the times of day)
//   Back        (Tizen 10009, webOS 461, Android TV / browsers: Escape, GoBack, BrowserBack) steps back one level
// and marks the page as `data-tv` on a television browser, or with ?tv=1 (saved; ?tv=0 turns it off), for bigger panels.

const TV_UA = /SMART-TV|SmartTV|Tizen|Web0S|WebOS|NetCast|HbbTV|AFTB|AFTM|AFTT|BRAVIA|Android TV|GoogleTV|CrKey|VIERA|Aquos|Roku|PlayStation|Xbox/i
const FOCUSABLE = 'button, a[href], input, select, textarea, [tabindex], [role="button"]'
const DIRS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }

function tvMode() {
  try {
    const q = new URLSearchParams(location.search).get('tv')
    if (q === '1' || q === '0') localStorage.setItem('tv', q)
    const saved = localStorage.getItem('tv')
    if (saved) return saved === '1'
  } catch {
    /* storage unavailable */
  }
  return TV_UA.test(navigator.userAgent)
}

const usable = (el) => {
  if (el.disabled || el.getAttribute('tabindex') === '-1' || el.closest('[aria-hidden="true"], [inert]')) return false
  const r = el.getBoundingClientRect()
  if (r.width < 4 || r.height < 4) return false
  if (r.bottom < 0 || r.right < 0 || r.top > innerHeight || r.left > innerWidth) return false
  const cs = getComputedStyle(el)
  return cs.visibility !== 'hidden' && cs.display !== 'none' && cs.pointerEvents !== 'none'
}

/** Every focusable thing on screen; when a modal dialog is open, only what is inside it. */
function candidates() {
  const modals = [...document.querySelectorAll('[aria-modal="true"], [role="dialog"]')].filter((m) => m.getBoundingClientRect().width > 0)
  const scope = modals.length ? modals[modals.length - 1] : document
  return [...scope.querySelectorAll(FOCUSABLE)].filter(usable)
}

const COLOURS = ['red', 'green', 'yellow', 'blue']
const COLOUR_CODES = { 403: 'red', 404: 'green', 405: 'yellow', 406: 'blue', 183: 'red', 184: 'green', 185: 'yellow', 186: 'blue' } // Tizen / webOS, Android TV
const COLOUR_KEYS = { ColorF0Red: 'red', ColorF1Green: 'green', ColorF2Yellow: 'yellow', ColorF3Blue: 'blue' }
const DOT = { red: '#e0312d', green: '#2fb45a', yellow: '#f0c531', blue: '#3a7be0' }

const scope = () => {
  const modals = [...document.querySelectorAll('[aria-modal="true"], [role="dialog"]')].filter((m) => m.getBoundingClientRect().width > 0)
  return modals.length ? modals[modals.length - 1] : document
}
/** What a colour key does right now: press its tagged button, or step to the next of a cycling group. */
function press(colour) {
  const root = scope()
  const one = [...root.querySelectorAll(`[data-key="${colour}"]`)].find((el) => usable(el) && !el.disabled)
  if (one) {
    one.click()
    return true
  }
  const group = [...root.querySelectorAll(`[data-cycle="${colour}"]`)].filter((el) => usable(el))
  if (group.length) {
    const at = group.findIndex((el) => el.getAttribute('aria-pressed') === 'true')
    group[(at + 1) % group.length].click()
    return true
  }
  return false
}

// the strip of key hints at the bottom, built from whichever tagged buttons are on screen right now
function drawHints(bar) {
  const root = scope()
  const items = COLOURS.map((c) => {
    const el = [...root.querySelectorAll(`[data-key="${c}"], [data-cycle="${c}"]`)].find((e) => usable(e))
    return el ? [c, el.dataset.keyLabel || el.getAttribute('aria-label') || ''] : null
  }).filter(Boolean)
  const html = items.map(([c, label]) => `<span><i style="background:${DOT[c]}"></i>${label}</span>`).join('')
  if (bar.dataset.html !== html) {
    bar.dataset.html = html
    bar.innerHTML = html
  }
  bar.style.display = html ? '' : 'none'
}

function nextFocus(from, [dx, dy]) {
  const list = candidates().filter((el) => el !== from)
  if (!list.length) return null
  if (!from || from === document.body) {
    // nothing focused yet: start at the top-left-most thing
    return list.sort((a, b) => {
      const ra = a.getBoundingClientRect()
      const rb = b.getBoundingClientRect()
      return ra.top + ra.left * 0.3 - (rb.top + rb.left * 0.3)
    })[0]
  }
  const c = from.getBoundingClientRect()
  const cx = c.left + c.width / 2
  const cy = c.top + c.height / 2
  let best = null
  let bestScore = Infinity
  for (const el of list) {
    const r = el.getBoundingClientRect()
    const ex = r.left + r.width / 2 - cx
    const ey = r.top + r.height / 2 - cy
    const along = dx ? ex * dx : ey * dy // distance in the pressed direction
    const across = Math.abs(dx ? ey : ex) // how far off to the side
    if (along < 2) continue
    const score = along + across * 2.2
    if (score < bestScore) {
      best = el
      bestScore = score
    }
  }
  return best
}

export default function useRemote() {
  useEffect(() => {
    document.documentElement.dataset.tv = tvMode() ? '1' : ''

    // a web page on Tizen only hears the colour keys if it registers them first
    try {
      ;['ColorF0Red', 'ColorF1Green', 'ColorF2Yellow', 'ColorF3Blue'].forEach((k) => window.tizen?.tvinputdevice?.registerKey(k))
    } catch {
      /* not a Samsung TV */
    }

    const bar = document.createElement('div')
    bar.className = 'keyhints'
    bar.setAttribute('aria-hidden', 'true')
    document.body.appendChild(bar)
    const timer = setInterval(() => drawHints(bar), 500)
    drawHints(bar)

    const onKey = (e) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return
      const t = e.target instanceof Element ? e.target : document.body

      // the remote's Back button: the same as Esc, which every screen already understands
      if (e.keyCode === 10009 || e.keyCode === 461 || e.key === 'GoBack' || e.key === 'BrowserBack') {
        e.preventDefault()
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
        return
      }

      // the colour keys, or 1 2 3 4 (for a remote or browser that does not send the colours)
      const tag0 = t.tagName
      const typing0 = tag0 === 'TEXTAREA' || tag0 === 'SELECT' || t.isContentEditable || (tag0 === 'INPUT' && !['range', 'checkbox', 'radio', 'button', 'submit'].includes(t.type))
      const colour = COLOUR_CODES[e.keyCode] || COLOUR_KEYS[e.key] || (!typing0 && COLOURS[Number(e.key) - 1])
      if (colour) {
        document.documentElement.dataset.keys = '1'
        if (press(colour)) e.preventDefault()
        return
      }

      // OK on a round SVG spot (a bell, a window): SVG shapes do not click themselves on Enter
      if ((e.key === 'Enter' || e.key === ' ') && t instanceof SVGElement && t.getAttribute('role') === 'button') {
        e.preventDefault()
        t.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
        return
      }

      const dir = DIRS[e.key]
      if (!dir) return
      document.documentElement.dataset.keys = '1'
      const tag = t.tagName
      const typing = tag === 'TEXTAREA' || tag === 'SELECT' || t.isContentEditable || (tag === 'INPUT' && !['range', 'checkbox', 'radio', 'button', 'submit'].includes(t.type))
      if (typing) return
      if (tag === 'INPUT' && t.type === 'range' && dir[0]) return // left / right changes a slider
      const next = nextFocus(t, dir)
      if (next) {
        e.preventDefault()
        next.focus()
        next.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      clearInterval(timer)
      bar.remove()
    }
  }, [])
}
