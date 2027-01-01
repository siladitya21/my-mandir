import { useRef, useState } from 'react'
import Button from './Button'

const OFFERINGS = [
  ['lamp', 'Light a lamp', 'প্রদীপ'],
  ['dhoop', 'Light dhoop', 'ধূপকাঠি'],
  ['flower', 'Offer jaba', 'জবা ফুল'],
  ['bell', 'Ring the bell', 'ঘণ্টা'],
  ['conch', 'Blow the conch', 'শঙ্খ'],
  ['aarti', 'Do aarti', 'আরতি'],
]

export default function Offerings({ actions, busy, message, onOfferPrayer }) {
  const [prayer, setPrayer] = useState('')
  const box = useRef(null)

  const send = () => {
    if (onOfferPrayer(prayer)) setPrayer('')
    else box.current?.focus()
  }

  return (
    <section className="order-2 w-full max-w-[600px] lg:order-none lg:w-auto lg:max-w-none">
      <div className="grid grid-cols-2 gap-2.5">
        <Button
          onClick={actions.puja}
          disabled={busy}
          variant="primary"
          className="col-span-full px-3 py-[9px] text-center leading-[1.35]"
        >
          Begin full puja
          <small className="block text-[14px] text-[#f7d3b8]">সম্পূর্ণ পূজা</small>
        </Button>
        {OFFERINGS.map(([key, label, bn]) => (
          <Button
            key={key}
            onClick={actions[key]}
            className="min-h-[62px] px-3 py-[9px] text-left leading-[1.35]"
          >
            {label}
            <small className="block text-[14px] text-mute">{bn}</small>
          </Button>
        ))}
      </div>

      <p role="status" className="mt-3.5 min-h-7 text-gold">
        {message}
      </p>

      <label htmlFor="pray" className="mt-6 mb-1.5 block text-gold">
        Your prayer to Ma
      </label>
      <textarea
        id="pray"
        ref={box}
        value={prayer}
        onChange={(e) => setPrayer(e.target.value)}
        maxLength={240}
        placeholder="Write what is in your heart"
        className="block h-[84px] w-full resize-y rounded border border-edge bg-[#0f090c] p-2.5 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-focus"
      />
      <Button onClick={send} className="mt-2 px-4 py-2">
        Offer prayer
      </Button>
      <p className="mt-2 text-[14px] text-mute">
        Your words rise to her and vanish. They are not saved or sent anywhere.
      </p>
    </section>
  )
}
