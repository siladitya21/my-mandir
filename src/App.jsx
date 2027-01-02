import { useCallback, useState } from 'react'
import DivineLoader from './components/DivineLoader'
import Gate from './components/Gate'
import Clouds from './components/Clouds'
import Rajbari from './components/Rajbari'
import KaliTemple from './components/KaliTemple'
import SoundToggle from './components/SoundToggle'
import Login from './components/Login'
import AccountPanel from './components/AccountPanel'
import AdminPanel from './components/AdminPanel'
import RotatePrompt from './components/RotatePrompt'
import { getRole, logout, showMoney } from './engine/account'
import useMoney from './hooks/useMoney'
import useRemote from './hooks/useRemote'

// Flow: curtains (3s) -> palace gate with bells -> click: zoom into the door -> clouds
// -> the Rajbari of 100 Rooms -> (Kali's room) -> Kali Ma's temple.
export default function App() {
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState('gate') // 'gate' | 'clouds' | 'palace' | 'temple'
  const [role, setRole] = useState(getRole) // null until someone has entered as guest or admin
  const money = useMoney()
  useRemote() // arrow keys, OK and Back from a TV remote
  const [acct, setAcct] = useState(false)
  const [settings, setSettings] = useState(false)
  const out = () => { logout(); setAcct(false); setSettings(false); setView('gate'); setRole(null) }
  const done = useCallback(() => setLoading(false), [])
  const toPalace = useCallback(() => setView('palace'), [])

  if (!role) {
    return (
      <>
        <RotatePrompt />
        <Login onDone={() => setRole(getRole())} />
        {loading && <DivineLoader onDone={done} />}
      </>
    )
  }

  return (
    <>
      <RotatePrompt />
      {view === 'gate' && <Gate onEnter={() => setView('clouds')} />}
      {view === 'clouds' && <Clouds onBack={() => setView('gate')} onNext={toPalace} />}
      {view === 'palace' && <Rajbari onBack={() => setView('gate')} onEnterTemple={() => setView('temple')} />}
      {view === 'temple' && <KaliTemple onBack={() => setView('palace')} />}
      {loading && <DivineLoader onDone={done} />}
      {settings && role === 'admin' && <AdminPanel onClose={() => setSettings(false)} />}
      {acct && <AccountPanel onClose={() => setAcct(false)} />}
      <SoundToggle />
      <div className="plaque fixed top-3 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-2 rounded-full px-3 py-1.5 text-[12.5px] whitespace-nowrap text-[#ffe9b8] max-sm:top-2 max-sm:right-14 max-sm:left-2 max-sm:translate-x-0 max-sm:justify-between max-sm:gap-1.5 max-sm:overflow-x-auto max-sm:px-2.5 max-sm:text-[11.5px]">
        <span>{role === 'admin' ? 'Admin' : 'Guest'}<span className="max-[430px]:hidden"> · {role === 'admin' ? 'অ্যাডমিন' : 'অতিথি'}</span></span>
        <span className="rounded-full bg-black/30 px-2 py-0.5 text-[#ffd98a]" title="Money in hand · হাতে টাকা">{showMoney(money)}</span>
        {role === 'admin' && <button type="button" onClick={() => setSettings(true)} className="cursor-pointer underline opacity-80 hover:opacity-100">Settings</button>}
        <button type="button" onClick={() => setAcct(true)} className="cursor-pointer underline opacity-80 hover:opacity-100">Account · Bag</button>
        <button type="button" onClick={out} className="cursor-pointer underline opacity-80 hover:opacity-100">Log out</button>
      </div>
    </>
  )
}
