import { useEffect, useRef, useState } from 'react'
import HybridPalace from './HybridPalace'
import { playGhanta, startTempleBells, stopTempleBells, tryStartAudio } from '../engine/audio'

// Where the doorway sits in the picture (fraction of width / height) and how far to zoom into it.
const DOOR = [0.501, 0.457]
const ZOOM = 8
const ZOOM_MS = 3300

/**
 * The palace seen from afar, with temple bells tolling.
 * One click moves the camera into the doorway; at the end of the move we hand over to the clouds.
 */
export default function Gate({ onEnter }) {
  const cam = useRef(null)
  const [locked, setLocked] = useState(true) // browser has not allowed sound yet
  const [going, setGoing] = useState(false)
  const timer = useRef(null)

  useEffect(() => {
    let alive = true
    tryStartAudio().then((ok) => {
      if (!alive) return
      if (ok) {
        setLocked(false)
        startTempleBells()
      }
    })
    return () => {
      alive = false
      clearTimeout(timer.current)
      stopTempleBells()
    }
  }, [])

  const press = async () => {
    if (going) return
    if (locked) {
      // first touch only wakes the bells (browsers need a gesture), the next one enters
      const ok = await tryStartAudio()
      setLocked(false)
      if (ok) {
        startTempleBells()
        return
      }
    }
    // camera: put the doorway at the centre of the screen and rush towards it
    const vw = window.innerWidth
    const vh = window.innerHeight
    const w = Math.max(vw, (vh * 16) / 9)
    const h = (w * 9) / 16
    const px = (vw - w) / 2 + w * DOOR[0]
    const py = (vh - h) / 2 + h * DOOR[1]
    const el = cam.current
    el.style.transformOrigin = `${px}px ${py}px`
    el.style.transform = `translate(${vw / 2 - px}px, ${vh / 2 - py}px) scale(${ZOOM})`
    setGoing(true)
    playGhanta(0.32, 440, true)
    timer.current = setTimeout(onEnter, ZOOM_MS)
  }

  return (
    <div
      className={`gate fixed inset-0 cursor-pointer overflow-hidden bg-black ${going ? 'going' : ''}`}
      onPointerDown={press}
      role="button"
      tabIndex={0}
      autoFocus
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && press()}
      aria-label="Click to walk towards the palace door"
    >
      <div ref={cam} className="cam absolute inset-0">
        <div className="gate-stage">
          <HybridPalace />
        </div>
      </div>
      <div className="flash" aria-hidden="true" />
      {!going && (
        <p className="plaque gate-hint pointer-events-none absolute bottom-8 left-1/2 -translate-x-1/2 rounded-full px-5 py-2 text-center text-[15px] text-[#ffe9b8]">
          {locked
            ? 'Tap anywhere to awaken the temple bells · ঘণ্টা শুনতে ছুঁয়ে দেখুন'
            : 'Click to step towards the door · দরজার দিকে এগোতে ক্লিক করুন'}
        </p>
      )}
    </div>
  )
}
