import { lookOf } from '../data/pujariLooks'
import { bn, gotraBn, hereOf, langBn } from '../data/pujaris'
import { toBn } from '../engine/rooms'
import { faceOf } from '../data/pujariFaces'

/** Who is performing the puja in this hall: his name, age, years of service, gotra, home, languages and the pujas he performs. */
export default function PujariCard({ godId }) {
  const look = lookOf(godId)
  const p = look.person
  if (!p || !p.isActive) return null
  const here = hereOf(p, godId)
  const swatch = look.cloth.g[2]
  const face = faceOf(godId, look.skin)
  const where = [p.location.city, p.location.state].filter(Boolean).join(', ')
  const label = (en) => (bn(en) === en ? en : `${bn(en)} · ${en}`)
  return (
    <div className="mb-3 rounded-2xl border border-[#e8b84a]/35 bg-black/25 px-3 py-2">
      <div className="flex items-center gap-3">
        <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full border border-[#e8b84a]/60 text-[18px] text-[#3a1a00]" style={{ background: `radial-gradient(circle at 35% 30%, #fff 0, ${swatch} 60%)` }}>
          {face ? <img src={face.url} alt="" className="size-10 object-contain" /> : p.nameBn[0]}
        </span>
        <div className="min-w-0 leading-snug">
          <div className="text-[14.5px] font-semibold text-[#fff0c8]">
            {p.title[0]} {p.nameBn}
            <span className="ml-2 text-[12px] font-normal opacity-80">{p.title[1]} {p.name}</span>
          </div>
          <div className="text-[12.5px] text-[#ffd98a]">
            {toBn(p.experience)} বছরের সেবা · {p.experience} years of service · বয়স {toBn(p.age)} · age {p.age}
          </div>
          <div className="text-[12px] opacity-85">
            গোত্র · Gotra {gotraBn(p.gotra)} ({p.gotra}) · {where}
          </div>
        </div>
      </div>
      <div className="[@media(max-height:520px)]:hidden mt-1.5 text-[12px] leading-snug opacity-90">
        ভাষা · Languages: {p.languages.map((l) => `${langBn(l)} (${l})`).join(', ')}
      </div>
      <div className="mt-0.5 text-[12px] leading-snug opacity-90">
        এখানে · Here ({label(here.deity)}): {here.pujas.map(label).join(' · ')}
      </div>
      <details className="[@media(max-height:520px)]:hidden mt-1 max-h-28 overflow-y-auto text-[12px] opacity-90">
        <summary className="cursor-pointer text-[#ffd98a]">আরও · More about him</summary>
        {p.pujasPerformed.filter((d) => d !== here).map((d) => (
          <div key={d.deity} className="mt-0.5">{label(d.deity)}: {d.pujas.map(label).join(' · ')}</div>
        ))}
        {p.otherRituals.length > 0 && <div className="mt-0.5">অন্যান্য অনুষ্ঠান · Other rituals: {p.otherRituals.map(label).join(' · ')}</div>}
      </details>
    </div>
  )
}
