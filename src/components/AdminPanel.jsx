import { useMemo, useState } from 'react'
import { buildRooms, toBn } from '../engine/rooms'
import { PUJARIS, bn, gotraBn, langBn, pujariOf } from '../data/pujaris'
import { lookOf } from '../data/pujariLooks'
import { headOf } from '../data/pujariFaces'
import { getGod, resetGod, setGod } from '../engine/adminConfig'
import { builtInPortrait, portraitOf } from '../data/portraits'
import { SWEETS, defaultSweetsFor, sweetsFor } from '../data/sweets'
import { ALL_FLOWERS, FlowerSwatch, defaultFlowerKeys, flowerKeysOf } from './HallOfferings'
import { SweetIcon } from './Sweets'
import useAdminConfig from '../hooks/useAdminConfig'
import { getRole } from '../engine/account'

const sweetEn = (id) => SWEETS.find((s) => s.id === id)?.en || id
const flowerEn = (k) => ALL_FLOWERS.find((f) => f.key === k)?.name || k

/** If a picture has a plain white background, make it transparent: the white that touches the edges is flooded away. */
function clearWhiteBackground(ctx, w, h) {
  const img = ctx.getImageData(0, 0, w, h)
  const d = img.data
  const white = (i) => d[i + 3] > 0 && d[i] > 238 && d[i + 1] > 238 && d[i + 2] > 238
  const corners = [0, (w - 1) * 4, (h - 1) * w * 4, ((h - 1) * w + w - 1) * 4]
  if (!corners.every(white)) return // the picture already has its own background or transparency
  const seen = new Uint8Array(w * h)
  const stack = []
  const push = (x, y) => {
    const k = y * w + x
    if (x < 0 || y < 0 || x >= w || y >= h || seen[k]) return
    seen[k] = 1
    if (white(k * 4)) stack.push(k)
  }
  for (let x = 0; x < w; x++) { push(x, 0); push(x, h - 1) }
  for (let y = 0; y < h; y++) { push(0, y); push(w - 1, y) }
  while (stack.length) {
    const k = stack.pop()
    d[k * 4 + 3] = 0
    const x = k % w
    const y = (k - x) / w
    push(x + 1, y); push(x - 1, y); push(x, y + 1); push(x, y - 1)
  }
  ctx.putImageData(img, 0, 0)
}

/** Shrink an uploaded picture so that it fits on this device (a transparent background is kept). */
function shrink(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const k = Math.min(1, 1400 / Math.max(img.width, img.height))
      const c = document.createElement('canvas')
      c.width = Math.round(img.width * k)
      c.height = Math.round(img.height * k)
      const ctx = c.getContext('2d', { willReadFrequently: true })
      ctx.drawImage(img, 0, 0, c.width, c.height)
      clearWhiteBackground(ctx, c.width, c.height)
      URL.revokeObjectURL(url)
      resolve(c.toDataURL('image/webp', 0.92))
    }
    img.onerror = () => reject(new Error('That file is not a picture.'))
    img.src = url
  })
}

function Thumb({ god, className }) {
  const pic = portraitOf(god.id)
  return pic ? (
    <img src={pic} alt={`${god.name} statue`} className={`${className} object-contain`} />
  ) : (
    <div className={`${className} grid place-items-center rounded-xl bg-black/30 text-center text-[#d9a441]`} style={{ fontFamily: "'Noto Serif Devanagari', serif" }}>{god.glyph}</div>
  )
}

/** Adds and removes items of one list (flowers, sweets or bhog) for a god. */
function ListEditor({ title, items, options, show, picture, onChange, minOne }) {
  const free = options.filter((o) => !items.includes(o))
  return (
    <section className="mt-4">
      <h3 className="text-[15px] font-semibold text-[#ffd98a]">{title} <span className="text-[12px] font-normal opacity-70">({items.length})</span></h3>
      <div className="mt-1.5 flex flex-wrap gap-2">
        {items.map((id) => (
          <span key={id} className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 py-1 pr-1.5 pl-2 text-[12px]">
            {picture(id)}
            {show(id)}
            <button type="button" onClick={() => onChange(items.filter((x) => x !== id))} disabled={minOne && items.length <= 1} aria-label={`Remove ${show(id)}`} className="cursor-pointer rounded-full bg-white/10 px-1.5 hover:bg-[#a31217] disabled:cursor-default disabled:opacity-40">✕</button>
          </span>
        ))}
        {items.length === 0 && <span className="text-[12px] opacity-60">None</span>}
      </div>
      {free.length > 0 && (
        <select value="" onChange={(e) => e.target.value && onChange([...items, e.target.value])} aria-label={`Add to ${title}`} className="mt-2 cursor-pointer rounded-lg border border-[#e8b84a]/40 bg-black/40 px-2 py-1 text-[12.5px] text-[#ffe9b8]">
          <option value="">+ Add…</option>
          {free.map((id) => <option key={id} value={id}>{show(id)}</option>)}
        </select>
      )}
    </section>
  )
}

const pujariFace = (p) => headOf(p.face, lookOf(p.godId).skin)?.url
const label = (en) => (bn(en) === en ? en : `${bn(en)} · ${en}`)

/** One pujari: his face, name, age, gotra, home, languages, the sanctums he serves and all his pujas. */
function PujariRecord({ p, godName, onGod }) {
  const face = pujariFace(p)
  return (
    <article className="rounded-2xl border border-white/15 bg-white/10 p-3 text-[12px] leading-snug">
      <div className="flex items-start gap-3">
        {face && <img src={face} alt={p.name} className="h-20 w-[72px] shrink-0 object-contain" />}
        <div className="min-w-0">
          <div className="text-[14.5px] font-semibold text-[#fff0c8]">{p.title[0]} {p.nameBn}</div>
          <div className="opacity-85">{p.title[1]} {p.name} · {p.pujariId}{!p.isActive && ' · inactive'}</div>
          <div className="mt-0.5 text-[#ffd98a]">বয়স {toBn(p.age)} · age {p.age} · {toBn(p.experience)} বছরের সেবা · {p.experience} years of service</div>
          <div className="opacity-85">গোত্র · Gotra {gotraBn(p.gotra)} ({p.gotra})</div>
          <div className="opacity-85">{[p.location.city, p.location.state].filter(Boolean).join(', ')}</div>
        </div>
      </div>
      <div className="mt-2"><b>Serves · সেবা:</b>{' '}
        {p.godIds.map((id) => (
          <button key={id} type="button" onClick={() => onGod(id)} className="mr-1.5 cursor-pointer rounded-full bg-[#a31217] px-2 py-0.5 hover:bg-[#c01a20]">{godName(id)}</button>
        ))}
      </div>
      <div className="mt-1"><b>Languages · ভাষা:</b> {p.languages.map((l) => `${langBn(l)} (${l})`).join(', ')}</div>
      {p.pujasPerformed.map((d) => <div key={d.deity} className="mt-0.5"><b>{label(d.deity)}:</b> {d.pujas.map(label).join(' · ')}</div>)}
      {p.otherRituals.length > 0 && <div className="mt-0.5"><b>Other rituals · অন্যান্য অনুষ্ঠান:</b> {p.otherRituals.map(label).join(' · ')}</div>}
    </article>
  )
}

/** Settings for the admin: every god's statue and offerings, with the lists changeable per god. */
export default function AdminPanel({ onClose }) {
  useAdminConfig()
  const gods = useMemo(() => [...new Map(buildRooms().rooms.filter((r) => r.god).map((r) => [r.god.id, r.god])).values()], [])
  const [sel, setSel] = useState(null)
  const [tab, setTab] = useState('gods')
  const [msg, setMsg] = useState('')
  if (getRole() !== 'admin') return null
  const god = gods.find((g) => g.id === sel)
  const godName = (id) => gods.find((g) => g.id === id)?.name || id
  const pj = god && pujariOf(god.id)
  const sweetIds = SWEETS.map((s) => s.id)
  const cfg = (id) => getGod(id)
  const edited = (id) => Object.keys(cfg(id)).length > 0

  const upload = async (e) => {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    try {
      const data = await shrink(f)
      setMsg(setGod(god.id, { portrait: data }) ? 'The new statue is saved. · নতুন মূর্তি সংরক্ষিত।' : 'This device has no room to keep that picture.')
    } catch (err) {
      setMsg(err.message)
    }
  }
  const dais = (id) => {
    try {
      const s = JSON.parse(localStorage.getItem(`kali-flowers-admin-${id}`))
      return s ? { offerings: s.count || 0, flowers: (s.flowers?.length || 0) } : { offerings: 0, flowers: 0 }
    } catch { return { offerings: 0, flowers: 0 } }
  }

  return (
    <div className="fixed inset-0 z-[66] flex items-center justify-center bg-black/60 p-3" onClick={onClose}>
      <div role="dialog" aria-label="Admin settings" onClick={(e) => e.stopPropagation()} className="plaque flex max-h-[92dvh] w-[min(96vw,980px)] flex-col overflow-hidden rounded-3xl text-[#ffe9b8]">
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-3">
          <h2 className="text-[19px] font-semibold text-[#ffd98a]">
            {god ? (
              <button type="button" onClick={() => { setSel(null); setMsg('') }} className="mr-2 cursor-pointer rounded-full bg-white/10 px-3 py-0.5 text-[13px] font-normal hover:bg-white/20">← All gods</button>
            ) : null}
            {god ? `${god.name} · ${god.script}` : 'সেটিংস · Settings: gods and offerings'}
          </h2>
          <button type="button" onClick={onClose} aria-label="Close" className="cursor-pointer rounded-full bg-white/10 px-3 py-1 text-[13px] hover:bg-white/20">✕</button>
        </div>

        <div className="overflow-y-auto px-5 py-4">
          {!god ? (
            <>
              <div className="mb-3 flex gap-2 text-[13px]" role="tablist">
                {[['gods', 'Gods · দেবতা'], ['pujaris', `Pujaris · পূজারী (${PUJARIS.length})`]].map(([k, t]) => (
                  <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`cursor-pointer rounded-full px-4 py-1 ${tab === k ? 'bg-[#a31217]' : 'bg-white/10 hover:bg-white/20'}`}>{t}</button>
                ))}
              </div>
              {tab === 'pujaris' ? (
                <>
                  <p className="mb-3 text-[12.5px] opacity-75">The ten pujaris of the palace, all Bengali Brahmins of West Bengal. Each serves the sanctum(s) shown; tap a sanctum to open it.</p>
                  <div className="grid items-start gap-3 md:grid-cols-2">
                    {PUJARIS.map((p) => <PujariRecord key={p.pujariId} p={p} godName={godName} onGod={(id) => { setSel(id); setMsg('') }} />)}
                  </div>
                </>
              ) : (
              <>
              <p className="mb-3 text-[12.5px] opacity-75">Tap a god to see the statue and manage its offerings. Changes are kept on this device and show in the room at once.</p>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {gods.map((g) => {
                  const fl = flowerKeysOf(g.id)
                  const sw = sweetsFor(g.id)
                  return (
                    <button key={g.id} type="button" onClick={() => setSel(g.id)} className="flex cursor-pointer flex-col items-stretch gap-1.5 rounded-2xl border border-white/15 bg-white/10 p-2.5 text-left hover:bg-white/20">
                      <Thumb god={g} className="h-28 w-full" />
                      <span className="text-[13.5px] leading-tight font-semibold">{g.name} {edited(g.id) && <span className="rounded-full bg-[#a31217] px-1.5 text-[10px] font-normal">edited</span>}</span>
                      <span className="text-[11px] leading-snug opacity-80"><b>Flowers ({fl.length}):</b> {fl.map(flowerEn).join(', ')}</span>
                      <span className="text-[11px] leading-snug opacity-80"><b>Sweets ({sw.sweets.length}):</b> {sw.sweets.map(sweetEn).join(', ')}</span>
                      <span className="text-[11px] leading-snug opacity-80"><b>Bhog ({sw.bhog.length}):</b> {sw.bhog.length ? sw.bhog.map(sweetEn).join(', ') : 'none'}</span>
                      {pujariOf(g.id) && <span className="text-[11px] leading-snug text-[#ffd98a]"><b>Pujari:</b> {pujariOf(g.id).title[0]} {pujariOf(g.id).nameBn}</span>}
                    </button>
                  )
                })}
              </div>
              </>
              )}
            </>
          ) : (
            <div className="grid gap-5 md:grid-cols-[260px_1fr]">
              <div>
                <Thumb god={god} className="h-72 w-full rounded-2xl bg-black/25 p-2" />
                <div className="mt-2 flex flex-wrap gap-2 text-[12.5px]">
                  <label className="cursor-pointer rounded-full bg-[#a31217] px-3 py-1 hover:bg-[#c01a20]">
                    Replace the statue
                    <input type="file" accept="image/*" onChange={upload} className="sr-only" />
                  </label>
                  {cfg(god.id).portrait && (
                    <button type="button" onClick={() => { setGod(god.id, { portrait: undefined }); setMsg('The original statue is back.') }} className="cursor-pointer rounded-full bg-white/10 px-3 py-1 hover:bg-white/20">Use the original</button>
                  )}
                </div>
                <p className="mt-1.5 text-[11px] opacity-65">{builtInPortrait(god.id) || cfg(god.id).portrait ? 'A white background is removed automatically; a transparent one looks best.' : 'This god has no statue yet: add one, or the name is shown in big letters.'}</p>
                {pj && <div className="mt-3"><PujariRecord p={pj} godName={godName} onGod={(id) => { setSel(id); setMsg('') }} /></div>}
                <div className="mt-3 rounded-xl bg-black/25 p-2.5 text-[12px]">
                  <b>On the dais now (admin):</b> {dais(god.id).offerings} flower offering(s), {dais(god.id).flowers} flowers
                  <button type="button" onClick={() => { try { localStorage.removeItem(`kali-flowers-admin-${god.id}`) } catch { /* blocked */ } setMsg('The admin dais is cleared: it is empty the next time the room opens.') }} className="mt-1.5 block cursor-pointer rounded-full bg-white/10 px-3 py-0.5 hover:bg-white/20">Clear the dais</button>
                </div>
              </div>

              <div>
                <ListEditor
                  title="Flowers · ফুল"
                  items={flowerKeysOf(god.id)}
                  options={ALL_FLOWERS.map((f) => f.key)}
                  show={flowerEn}
                  picture={(k) => <FlowerSwatch flowerKey={k} />}
                  minOne
                  onChange={(list) => setGod(god.id, { flowers: list })}
                />
                <ListEditor
                  title="Sweets · মিষ্টি (the first is chosen to begin with)"
                  items={sweetsFor(god.id).sweets}
                  options={sweetIds}
                  show={sweetEn}
                  picture={(id) => <svg viewBox="-22 -22 44 44" className="size-8" aria-hidden="true"><SweetIcon id={id} /></svg>}
                  minOne
                  onChange={(list) => setGod(god.id, { sweets: list })}
                />
                <ListEditor
                  title="Bhog · ভোগ"
                  items={sweetsFor(god.id).bhog}
                  options={sweetIds}
                  show={sweetEn}
                  picture={(id) => <svg viewBox="-22 -22 44 44" className="size-8" aria-hidden="true"><SweetIcon id={id} /></svg>}
                  onChange={(list) => setGod(god.id, { bhog: list })}
                />
                <div className="mt-5 flex items-center gap-3">
                  <button type="button" onClick={() => { resetGod(god.id); setMsg('Everything for this god is back to the defaults.') }} disabled={!edited(god.id)} className="cursor-pointer rounded-full bg-white/10 px-4 py-1.5 text-[13px] hover:bg-white/20 disabled:cursor-default disabled:opacity-45">Reset this god to the defaults</button>
                  {msg && <span role="status" className="text-[12.5px] text-[#9ee6a0]">{msg}</span>}
                </div>
                <p className="mt-2 text-[11px] opacity-60">Defaults: {defaultFlowerKeys(god.id).map(flowerEn).join(', ') || 'general mix'}; sweets {defaultSweetsFor(god.id).sweets.map(sweetEn).join(', ')}.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
