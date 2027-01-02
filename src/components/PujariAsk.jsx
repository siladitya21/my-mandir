import { useState } from 'react'
import { GOTRAS, SWEETS, UNKNOWN_GOTRA, sweetsFor } from '../data/sweets'
import { SweetIcon } from './Sweets'
import { toBengali } from '../engine/translit'
import { showMoney, sweetPrice } from '../engine/account'
import useMoney from '../hooks/useMoney'
import PujariCard from './PujariCard'

const KEY = 'devotee'
const load = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {}
  } catch {
    return {}
  }
}

/** The pujari asks the devotee's name and gotra, and which sweets to offer. */
export default function PujariAsk({ god, onOffer, onCancel }) {
  const saved = load()
  const [name, setName] = useState(saved.name || '')
  const [gotra, setGotra] = useState(saved.gotra || '')
  const [bnEdit, setBnEdit] = useState(null) // the devotee's own Bengali spelling, if they typed one
  const [unknown, setUnknown] = useState(false)
  const offer = sweetsFor(god.id) // what this god is offered
  const [picked, setPicked] = useState(() => [offer.sweets[0]]) // one sweet is chosen to begin with
  const [scope, setScope] = useState('all') // Jagannath's hall: 'one' = Jagannath only, 'all' = all three deities
  const toggle = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))
  const money = useMoney()
  const cost = picked.reduce((a, id) => a + sweetPrice(id), 0)
  const poor = cost + 1 > money // ₹1 is kept back for the compulsory dakshina coin
  const gotraValue = unknown ? UNKNOWN_GOTRA : gotra.trim()
  const nameBn = bnEdit ?? toBengali(name)
  const ready = name.trim().length > 0 && !poor
  const submit = (e) => {
    e.preventDefault()
    if (!ready) return
    const info = { name: name.trim(), nameBn: nameBn.trim() || name.trim(), gotra: gotraValue, gotraBn: toBengali(gotraValue), sweets: picked, scope: god.id === 'jagannath' ? scope : 'one' }
    try {
      localStorage.setItem(KEY, JSON.stringify({ name: info.name, gotra: gotra.trim() }))
    } catch {
      /* storage unavailable: carry on without remembering */
    }
    onOffer(info)
  }
  const chip = (s) => {
    const on = picked.includes(s.id)
    return (
      <button
              key={s.id}
              type="button"
              onClick={() => toggle(s.id)}
              aria-pressed={on}
              className={`flex cursor-pointer flex-col items-center gap-0.5 rounded-xl border px-1.5 py-1.5 text-[12px] leading-tight ${on ? 'border-[#e8b84a] bg-[#a31217]/70' : 'border-white/15 bg-white/10 hover:bg-white/20'}`}
            >
              <svg viewBox="-22 -22 44 44" className="size-9" aria-hidden="true"><SweetIcon id={s.id} /></svg>
              <span>{s.bn}</span>
              <span className="opacity-75">{s.en}</span>
              <span className="text-[#ffd98a]">₹{sweetPrice(s.id)}</span>
      </button>
    )
  }
  const field = 'w-full rounded-lg border border-[#e8b84a]/40 bg-black/30 px-3 py-1.5 text-[14px] text-[#fff4d8] placeholder:text-[#fff4d8]/40 focus:border-[#e8b84a] focus:outline-none'
  return (
    <form
      onSubmit={submit}
      aria-label="The pujari asks for your name, gotra and sweets"
      className="plaque absolute bottom-14 left-1/2 z-30 max-h-[calc(100dvh-7rem)] w-[min(94vw,640px)] -translate-x-1/2 overflow-y-auto rounded-3xl px-5 py-4 max-sm:bottom-[5.6rem] max-sm:max-h-[calc(100dvh-12.5rem)] max-sm:px-4 max-sm:py-3 text-[#ffe9b8]"
    >
      <div className="sticky top-0 z-10 -mx-5 -mt-4 mb-2 rounded-t-3xl bg-[#2a1216] px-5 pt-3">
        <PujariCard godId={god.id} />
      </div>
      <p className="text-[15px] leading-snug">
        নমস্কার! আপনার নাম ও গোত্র বলুন, আর {god.script}-কে কোন মিষ্টি নিবেদন করবেন?
        <span className="block text-[13px] opacity-80">Namaskar! Tell me your name and gotra, and which sweets to offer to {god.name}.</span>
      </p>
      <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
        <label className="block text-[12.5px]">
          নাম · Name
          <input value={name} onChange={(e) => { setName(e.target.value); setBnEdit(null) }} maxLength={40} required autoFocus autoComplete="off" className={`${field} mt-1`} placeholder="আপনার নাম · your name" />
          <span className="mt-1.5 block">বাংলায় নাম · Name in Bengali (the pujari says this)</span>
          <input value={nameBn} onChange={(e) => setBnEdit(e.target.value)} maxLength={60} autoComplete="off" className={`${field} mt-1`} style={{ fontFamily: "'Noto Serif Bengali', serif" }} placeholder="শিলাদিত্য" />
        </label>
        <label className="block text-[12.5px]">
          গোত্র · Gotra
          <input
            value={unknown ? UNKNOWN_GOTRA : gotra}
            onChange={(e) => setGotra(e.target.value)}
            disabled={unknown}
            maxLength={40}
            list="gotra-list"
            autoComplete="off"
            className={`${field} mt-1 disabled:opacity-60`}
            placeholder="যেমন: ভরদ্বাজ · e.g. Bharadwaj"
          />
          <datalist id="gotra-list">
            {GOTRAS.map(([bn, en]) => <option key={en} value={`${bn} (${en})`} />)}
          </datalist>
        </label>
      </div>
      <label className="mt-1.5 flex w-fit cursor-pointer items-center gap-2 text-[12.5px] opacity-90">
        <input type="checkbox" checked={unknown} onChange={(e) => setUnknown(e.target.checked)} />
        গোত্র জানি না · I don't know my gotra (the pujari uses Kashyap)
      </label>

      {god.id === 'jagannath' && (
        <div className="mt-3">
          <p className="text-[13px]">কার পূজা করবেন? · Whose puja?</p>
          <div className="mt-1.5 grid gap-2 sm:grid-cols-2">
            {[
              ['one', 'শুধু জগন্নাথ', 'Jagannath only'],
              ['all', 'তিন ঠাকুর — জগন্নাথ, বলরাম, সুভদ্রা', 'All three: Jagannath, Balabhadra and Subhadra'],
            ].map(([id, bn, en]) => (
              <button key={id} type="button" onClick={() => setScope(id)} aria-pressed={scope === id} className={`cursor-pointer rounded-xl border px-3 py-2 text-left text-[13px] leading-tight ${scope === id ? 'border-[#e8b84a] bg-[#a31217]/70' : 'border-white/15 bg-white/10 hover:bg-white/20'}`}>
                {bn}
                <span className="block text-[11.5px] opacity-80">{en}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <p className="mt-3 text-[13px]">নৈবেদ্যম্ · মিষ্টি বেছে নিন · Choose sweets</p>
      <div className="mt-1.5 grid grid-cols-3 gap-2 sm:grid-cols-5">{offer.sweets.map((id) => chip(SWEETS.find((x) => x.id === id)))}</div>
      {offer.bhog.length > 0 && (
        <>
          <p className="mt-3 text-[13px]">ভোগ · Traditional bhog</p>
          <div className="mt-1.5 grid grid-cols-3 gap-2 sm:grid-cols-5">{offer.bhog.map((id) => chip(SWEETS.find((x) => x.id === id)))}</div>
        </>
      )}

      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11.5px] opacity-80">
          <span className="mb-0.5 block opacity-75">These offerings follow the tradition chosen for this temple; customs differ by region and lineage. · এই মন্দিরের নির্বাচিত পরম্পরা অনুসারে।</span>
          Sweets: <b className="text-[#ffd98a]">₹{cost}</b> · In hand: <b className="text-[#ffd98a]">{showMoney(money)}</b>
          {poor && <span role="alert" className="block text-[#ff9a8a]">Not enough money: remove a sweet · টাকা কম, একটি মিষ্টি বাদ দিন</span>}
        </span>
        <span className="flex gap-2 text-[13px]">
          <button type="button" onClick={onCancel} className="cursor-pointer rounded-full bg-white/10 px-4 py-1.5 hover:bg-white/20">থাক · Not now</button>
          <button type="submit" disabled={!ready} className="cursor-pointer rounded-full bg-[#a31217] px-4 py-1.5 hover:bg-[#c01a20] disabled:cursor-default disabled:opacity-50">নিবেদন করুন · Offer</button>
        </span>
      </div>
    </form>
  )
}
