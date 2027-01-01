import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { playBell, playConch } from '../engine/audio'
import { H, W, createScene, drawScene, spawnFlowers, wrapPrayer } from '../engine/draw'

const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const CHANT_GOAL = 108
const chantLabel = (n) => `Tap with each chant: ${n} of ${CHANT_GOAL}`

/**
 * All temple state and behaviour.
 * Animation state lives in a mutable scene (updated every frame, no re-renders);
 * only what the UI shows (message, brightness, chant count, busy) is React state.
 */
export function useTemple() {
  const canvasRef = useRef(null)
  const sceneRef = useRef(null)
  if (!sceneRef.current) sceneRef.current = createScene()
  const s = sceneRef.current

  const busyRef = useRef(false)
  const chantRef = useRef(0)
  const [message, setMessage] = useState('Light a lamp to see her face.')
  const [lit, setLit] = useState(0)
  const [busy, setBusy] = useState(false)
  const [chantText, setChantText] = useState(chantLabel(0))

  /* animation loop + canvas sizing */
  useEffect(() => {
    const cv = canvasRef.current
    const g = cv.getContext('2d')
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let k = 1
    let raf

    const fit = () => {
      const r = cv.getBoundingClientRect()
      const d = Math.min(window.devicePixelRatio || 1, 2)
      cv.width = r.width * d
      cv.height = r.height * d
      k = cv.width / W
    }
    const ro = new ResizeObserver(fit)
    ro.observe(cv)
    fit()

    s.dead = false
    s.last = 0
    const frame = (ms) => {
      const n = ms / 1000
      const dt = Math.min(0.05, n - s.last)
      s.last = n
      drawScene(g, s, k, n, dt, calm)
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)

    return () => {
      s.dead = true // stops any running puja/aarti sequence
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [s])

  /* offerings */
  const actions = useMemo(() => {
    const ring = (v) => {
      playBell(v)
      s.swing = 1
    }

    const a = {
      lamp() {
        if (s.lit < 7) {
          s.lit++
          setLit(s.lit)
          setMessage(s.lit < 7 ? `${s.lit} of 7 lamps lit.` : 'All seven lamps are lit.')
        } else setMessage('All seven lamps are burning.')
      },
      dhoop() {
        if (s.dhoop < 2) {
          s.dhoop++
          setMessage('The dhoop is burning.')
        } else setMessage('Both dhoop sticks are burning.')
      },
      flower() {
        spawnFlowers(s)
        setMessage('Jaba flowers offered at her feet.')
      },
      bell() {
        ring(0.2)
        setMessage('The bell rings.')
      },
      conch() {
        playConch()
        setMessage('The conch sounds.')
      },
      aarti() {
        if (s.aarti > 0) return
        s.aarti = 14
        setMessage('Aarti has begun. Move over Ma to guide the flame yourself.')
        ;(async () => {
          while (s.aarti > 0 && !s.dead) {
            ring(0.09)
            await wait(650)
          }
          if (!s.dead) setMessage('Aarti complete. Jai Ma Kali.')
        })()
      },
      async puja() {
        if (busyRef.current) return
        busyRef.current = true
        setBusy(true)
        try {
          a.conch()
          await wait(4000)
          while (s.lit < 7) {
            if (s.dead) return
            a.lamp()
            await wait(420)
          }
          while (s.dhoop < 2) {
            if (s.dead) return
            a.dhoop()
            await wait(900)
          }
          await wait(600)
          for (let i = 0; i < 3; i++) {
            if (s.dead) return
            a.flower()
            await wait(1100)
          }
          if (s.dead) return
          a.aarti()
          await wait(14800)
          if (s.dead) return
          a.conch()
          setMessage('Your puja is complete. Jai Ma Kali.')
        } finally {
          busyRef.current = false
          if (!s.dead) setBusy(false)
        }
      },
    }
    return a
  }, [s])

  const chant = useCallback(() => {
    chantRef.current++
    if (chantRef.current >= CHANT_GOAL) {
      setChantText(`${CHANT_GOAL} chants complete`)
      playBell(0.2)
      s.swing = 1
      actions.flower()
      chantRef.current = 0
    } else setChantText(chantLabel(chantRef.current))
  }, [s, actions])

  /** Returns true if the prayer was accepted (so the caller can clear its box). */
  const offerPrayer = useCallback(
    (text) => {
      const v = text.trim()
      if (!v) {
        setMessage('Write your prayer first.')
        return false
      }
      const g = canvasRef.current.getContext('2d')
      s.words.push({ ls: wrapPrayer(g, v), t: 0 })
      playBell(0.08)
      s.swing = 1
      setMessage('Your prayer has been offered.')
      return true
    },
    [s],
  )

  /* canvas pointer handling, in scene coordinates */
  const toScene = (e) => {
    const r = canvasRef.current.getBoundingClientRect()
    return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H]
  }
  const canvasHandlers = {
    onPointerMove: (e) => {
      s.ptr = toScene(e)
    },
    onPointerLeave: () => {
      s.ptr = null
    },
    onClick: (e) => {
      const [x, y] = toScene(e)
      if (x < 230 && y < 290) actions.bell()
      else if (y > 1440) {
        if (x < 170 || x > 950) actions.dhoop()
        else actions.lamp()
      } else actions.flower()
    },
  }

  return {
    canvasRef,
    canvasHandlers,
    message,
    brightness: Math.min(1.06, 0.42 + lit * 0.12),
    busy,
    chantText,
    actions,
    chant,
    offerPrayer,
  }
}
