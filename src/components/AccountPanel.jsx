import { RECHARGES, getBag, recharge, getRole, showMoney } from '../engine/account'
import { SWEETS } from '../data/sweets'
import { SweetIcon } from './Sweets'
import useMoney from '../hooks/useMoney'

/** The account page: the money in hand with free recharge buttons for the guest, and the bag of prasad. */
export default function AccountPanel({ onClose }) {
  const money = useMoney() // also redraws the bag when it changes
  const admin = getRole() === 'admin'
  const bag = getBag()
  const items = Object.entries(bag.sweets).filter(([, n]) => n > 0)
  return (
    <div className="fixed inset-0 z-[65] flex items-center justify-center bg-black/55 p-4" onClick={onClose}>
      <div role="dialog" aria-label="My account" onClick={(e) => e.stopPropagation()} className="plaque max-h-[90dvh] w-[min(94vw,520px)] overflow-y-auto rounded-3xl px-5 py-5 text-[#ffe9b8]">
        <div className="flex items-center justify-between">
          <h2 className="text-[20px] font-semibold text-[#ffd98a]">আমার অ্যাকাউন্ট · My account</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="cursor-pointer rounded-full bg-white/10 px-3 py-1 text-[13px] hover:bg-white/20">✕</button>
        </div>

        <p className="mt-3 text-[14px]">টাকা · Money in hand: <b className="text-[18px] text-[#ffd98a]">{showMoney(money)}</b></p>
        {admin ? (
          <p className="mt-1 text-[12.5px] opacity-75">The admin has endless money; there is nothing to recharge.</p>
        ) : (
          <>
            <p className="mt-2 text-[12.5px] opacity-80">Free recharge: tap an amount to add it · বিনামূল্যে রিচার্জ</p>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {RECHARGES.map((n) => (
                <button key={n} type="button" onClick={() => recharge(n)} className="cursor-pointer rounded-full bg-[#a31217] px-4 py-1.5 text-[14px] hover:bg-[#c01a20]">+ ₹{n}</button>
              ))}
            </div>
          </>
        )}

        <h3 className="mt-5 text-[16px] font-semibold text-[#ffd98a]">ঝোলা · My bag (prasad)</h3>
        <p className="text-[12px] opacity-75">The flowers and sweets you offered come back to you here after the puja.</p>
        {bag.flowers === 0 && items.length === 0 ? (
          <p className="mt-3 text-[13px] opacity-70">The bag is empty. Have a puja done and the prasad will come here. · ঝোলা খালি</p>
        ) : (
          <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
            {bag.flowers > 0 && (
              <div className="flex flex-col items-center gap-0.5 rounded-xl border border-white/15 bg-white/10 px-1.5 py-1.5 text-[12px] leading-tight">
                <span className="text-[28px]" aria-hidden="true">🌸</span>
                <span>ফুল · Flowers</span>
                <b className="text-[#ffd98a]">× {bag.flowers}</b>
              </div>
            )}
            {items.map(([id, n]) => {
              const s = SWEETS.find((x) => x.id === id)
              return s && (
                <div key={id} className="flex flex-col items-center gap-0.5 rounded-xl border border-white/15 bg-white/10 px-1.5 py-1.5 text-[12px] leading-tight">
                  <svg viewBox="-22 -22 44 44" className="size-9" aria-hidden="true"><SweetIcon id={id} /></svg>
                  <span>{s.bn}</span>
                  <span className="opacity-75">{s.en}</span>
                  <b className="text-[#ffd98a]">× {n}</b>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
