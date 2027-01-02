import { useEffect } from 'react'

/** On phones and small tablets the temple is meant to be seen sideways. Held upright, this covers the screen and asks for the
 *  device to be turned (index.css shows it only then). Where the browser allows it, the screen is also locked to landscape. */
export default function RotatePrompt() {
  useEffect(() => {
    const lock = () => window.screen?.orientation?.lock?.('landscape')?.catch(() => {})
    lock()
    window.addEventListener('pointerdown', lock, { once: true })
    return () => window.removeEventListener('pointerdown', lock)
  }, [])
  return (
    <div className="rotate-prompt fixed inset-0 z-[200] flex-col items-center justify-center gap-5 bg-night p-8 text-center text-[#ffe9b8]" role="alert">
      <svg className="rotate-icon size-24 text-[#ffd98a]" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="20" y="6" width="24" height="44" rx="4" />
        <path d="M30 44h4" />
      </svg>
      <p className="text-[20px] font-semibold text-[#ffd98a]">ফোনটি আড়াআড়ি ধরুন</p>
      <p className="text-[16px]">Please turn your device sideways<br />to enter the mandir.</p>
    </div>
  )
}
