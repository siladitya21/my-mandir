import { useState } from 'react'
import { loginAdmin, loginGuest } from '../engine/account'

/** The first screen: enter as a guest with one tap, or sign in as admin. */
export default function Login({ onDone }) {
  const [admin, setAdmin] = useState(false)
  const [user, setUser] = useState('')
  const [pass, setPass] = useState('')
  const [bad, setBad] = useState(false)

  const guest = () => { loginGuest(); onDone() }
  const submit = (e) => {
    e.preventDefault()
    if (loginAdmin(user, pass)) onDone()
    else setBad(true)
  }
  const field = 'w-full rounded-xl border border-[#d9a441]/50 bg-black/30 px-3 py-2 text-[15px] text-[#ffe9b8] outline-none focus:border-[#ffd98a]'

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[radial-gradient(ellipse_at_center,#3a1020,#12060c)] p-4">
      <div className="plaque w-[min(92vw,400px)] rounded-3xl px-6 py-7 text-center text-[#ffe9b8]">
        <h1 className="text-[26px] font-semibold text-[#ffd98a]">Digital Mandir</h1>
        <p className="mb-5 text-[13px] opacity-75">ডিজিটাল মন্দির · Virtual Temple</p>
        {!admin ? (
          <div className="flex flex-col gap-3">
            <button type="button" onClick={guest} className="cursor-pointer rounded-full bg-[#a31217] px-4 py-2.5 text-[15px] hover:bg-[#c01a20]">Enter as Guest · অতিথি হিসেবে প্রবেশ</button>
            <button type="button" onClick={() => setAdmin(true)} className="cursor-pointer rounded-full bg-white/10 px-4 py-2 text-[14px] hover:bg-white/20">Admin login · অ্যাডমিন</button>
            <p className="mt-1 text-[11.5px] opacity-65">Guests: puja 8 am–12 noon and 4–7 pm, up to 20 flower offerings a day.</p>
          </div>
        ) : (
          <form onSubmit={submit} className="flex flex-col gap-3 text-left">
            <label className="text-[12px] opacity-80">Username
              <input value={user} onChange={(e) => { setUser(e.target.value); setBad(false) }} autoFocus autoComplete="username" className={field} />
            </label>
            <label className="text-[12px] opacity-80">Password
              <input type="password" value={pass} onChange={(e) => { setPass(e.target.value); setBad(false) }} autoComplete="current-password" className={field} />
            </label>
            {bad && <p role="alert" className="text-[13px] text-[#ff9a8a]">Wrong username or password.</p>}
            <div className="mt-1 flex items-center justify-between gap-2">
              <button type="button" onClick={() => { setAdmin(false); setBad(false) }} className="cursor-pointer text-[13px] underline opacity-75">← Back</button>
              <button type="submit" className="cursor-pointer rounded-full bg-[#a31217] px-5 py-2 text-[14px] hover:bg-[#c01a20]">Log in</button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
