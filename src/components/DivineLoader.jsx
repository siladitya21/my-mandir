import { useEffect, useState } from 'react'

// 3 seconds in total: the curtains hang closed with a glowing Om for 1.6s,
// then draw apart to both sides over 1.4s to reveal the palace.
const CLOSED_MS = 1600
const TOTAL_MS = 3000

export default function DivineLoader({ onDone }) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const a = setTimeout(() => setOpen(true), CLOSED_MS)
    const b = setTimeout(onDone, TOTAL_MS)
    return () => {
      clearTimeout(a)
      clearTimeout(b)
    }
  }, [onDone])

  return (
    <div
      className={`curtain-stage fixed inset-0 z-50 overflow-hidden ${open ? 'is-open' : ''}`}
      role="status"
      aria-label="Entering the divine palace"
    >
      <div className="curtain curtain-left" />
      <div className="curtain curtain-right" />
      <div className="curtain-emblem absolute inset-0 grid place-items-center text-center">
        <div>
          <div className="om text-[clamp(90px,22vw,170px)] leading-none">ॐ</div>
          <p className="mt-3 tracking-[0.35em] text-gold uppercase text-sm">Entering the divine palace</p>
          <p className="text-mute">দেবালয়ে প্রবেশ</p>
        </div>
      </div>
    </div>
  )
}
