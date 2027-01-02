import { useState } from 'react'
import { isMuted, setMuted } from '../engine/audio'

export default function SoundToggle() {
  const [muted, setM] = useState(isMuted)
  const toggle = (e) => {
    e.stopPropagation() // never counts as a click on the scene behind it
    setMuted(!muted)
    setM(!muted)
  }

  return (
    <button
      type="button"
      onClick={toggle}
      onPointerDown={(e) => e.stopPropagation()}
      aria-pressed={muted}
      aria-label={muted ? 'Unmute sound' : 'Mute sound'}
      className="plaque fixed top-3 right-3 z-[60] flex cursor-pointer items-center gap-2 rounded-full px-3 py-2 text-[14px] max-sm:top-2 max-sm:right-2 text-[#ffe9b8] hover:border-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4l2-2Z" />
        <path d="M10 21a2 2 0 0 0 4 0" />
        {muted && <path d="M3 3l18 18" stroke="#ff8a7a" />}
      </svg>
      <span className="hidden sm:inline">{muted ? 'Muted · নিঃশব্দ' : 'Sound on · শব্দ চালু'}</span>
    </button>
  )
}
