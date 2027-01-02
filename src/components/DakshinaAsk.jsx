import PujariCard from './PujariCard'
import { useState } from 'react'
import useMoney from '../hooks/useMoney'
import { showMoney } from '../engine/account'

// the coins and notes are pictures (src/assets/money/coin1.webp, note10.webp ...)
const moneyPics = import.meta.glob('../assets/money/*.webp', { eager: true, query: '?url', import: 'default' })
export const moneyPic = (name) => moneyPics[`../assets/money/${name}.webp`]

// Indian currency the devotee can give as dakshina. The one-rupee coin is compulsory, as the pujari will not leave without it.
export const NOTES = [
  { v: 10, fill: '#b9894a', ink: '#3b2410' },
  { v: 20, fill: '#9fc24a', ink: '#27350a' },
  { v: 50, fill: '#5fc2c9', ink: '#0b3840' },
  { v: 100, fill: '#a9a0d8', ink: '#272052' },
  { v: 200, fill: '#f3a650', ink: '#4a2408' },
  { v: 500, fill: '#b9b6ae', ink: '#2e2c28' },
]

function Note({ n, on }) {
  return (
    <svg viewBox="0 0 96 48" className="h-10 w-20" aria-hidden="true">
      <image href={moneyPic(`note${n.v}`)} x="2" y="2" width="92" height="44" preserveAspectRatio="xMidYMid meet" />
      {on && <rect x="1" y="1" width="94" height="46" rx="4" fill="none" stroke="#fff3c4" strokeWidth="3" />}
    </svg>
  )
}

/** After the aarti the pujari asks for dakshina: a one-rupee coin (always given) and any notes from ₹10 to ₹500. */
export default function DakshinaAsk({ onGive, godId }) {
  const [notes, setNotes] = useState([])
  const toggle = (v) => setNotes((cur) => (cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v]))
  const money = useMoney()
  const total = 1 + notes.reduce((a, b) => a + b, 0)
  return (
    <div role="group" aria-label="The pujari asks for dakshina" className="plaque absolute bottom-14 left-1/2 z-30 max-h-[calc(100dvh-7rem)] w-[min(94vw,560px)] -translate-x-1/2 overflow-y-auto rounded-3xl px-5 py-4 max-sm:bottom-[5.6rem] max-sm:max-h-[calc(100dvh-12.5rem)] max-sm:px-3 max-sm:py-3 text-[#ffe9b8]">
      {godId && <PujariCard godId={godId} />}
      <p className="text-[15px] leading-snug">
        পূজা সম্পন্ন হল। এবার দক্ষিণা দিন।
        <span className="block text-[13px] opacity-80">The puja is complete. Please give dakshina. A one-rupee coin is always given; add any notes you wish.</span>
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-2.5">
        <div className="flex flex-col items-center rounded-xl border border-[#e8b84a] bg-[#a31217]/60 px-3 py-1.5 text-[12px]" title="Compulsory">
          <svg viewBox="-20 -20 40 40" className="size-10" aria-hidden="true">
            <image href={moneyPic('coin1')} x="-18" y="-18" width="36" height="36" />
          </svg>
          ১ টাকা · ₹1 coin
          <span className="text-[10.5px] opacity-75">আবশ্যক · compulsory</span>
        </div>
        {NOTES.map((n) => {
          const on = notes.includes(n.v)
          const poor = !on && total + n.v > money
          return (
            <button key={n.v} type="button" onClick={() => toggle(n.v)} disabled={poor} aria-pressed={on} className={`flex cursor-pointer flex-col items-center gap-0.5 rounded-xl border px-2 py-1.5 text-[12px] disabled:cursor-default disabled:opacity-40 ${on ? 'border-[#e8b84a] bg-[#a31217]/60' : 'border-white/15 bg-white/10 hover:bg-white/20'}`}>
              <Note n={n} on={on} />
              {n.v} টাকা · ₹{n.v}
            </button>
          )
        })}
      </div>
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
        <span className="text-[13px]">মোট দক্ষিণা · Total: <b className="text-[#ffd98a]">₹{total}</b></span>
        <button type="button" onClick={() => onGive(total, notes)} className="cursor-pointer rounded-full bg-[#a31217] px-4 py-1.5 text-[13px] hover:bg-[#c01a20]">দক্ষিণা অর্পণ · Give dakshina</button>
      </div>
      <p className="mt-2 text-[11px] opacity-60">This is an offering inside the experience only; no real money is taken. (Pretend money, in hand: {showMoney(money)}) · এটি শুধু প্রতীকী নিবেদন।</p>
    </div>
  )
}
