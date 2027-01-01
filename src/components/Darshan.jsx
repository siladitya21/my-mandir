import { useEffect, useState } from 'react'
import { playBell } from '../engine/audio'
import { toBn, toDev } from '../engine/rooms'

export function Diya({ lit }) {
  return (
    <span className={`diya ${lit ? 'diya-lit' : ''}`} aria-hidden="true">
      <i />
    </span>
  )
}

function Modal({ label, hue, onClose, children, glyph, glyphLit }) {
  useEffect(() => {
    const key = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-40 grid place-items-center bg-black/80 p-4 backdrop-blur-sm" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        style={{ '--hue': hue }}
        className="darshan relative max-h-[92vh] w-full max-w-[420px] overflow-auto rounded-t-[200px] rounded-b-lg border border-edge px-6 pt-14 pb-6 text-center"
      >
        <div className={`glyph mx-auto text-[56px] leading-none font-semibold ${glyphLit ? 'is-lit' : ''}`}>{glyph}</div>
        {children}
      </div>
    </div>
  )
}

function Actions({ lit, onLight, onClose }) {
  return (
    <>
      <div className="mt-5 flex items-center justify-center gap-3">
        <Diya lit={lit} />
        {onLight && (
        <button type="button" onClick={onLight} aria-pressed={lit} className="cursor-pointer rounded border border-edge px-4 py-2 hover:border-gold hover:bg-[#24140a]">
          {lit ? 'Put out the lamp' : 'Light the lamp'}
          <small className="block text-[13px] text-mute">{lit ? 'প্রদীপ নেভান' : 'প্রদীপ জ্বালান'}</small>
        </button>
        )}
        <button type="button" onClick={() => playBell(0.2)} className="cursor-pointer rounded border border-edge px-4 py-2 hover:border-gold hover:bg-[#24140a]">
          Ring bell
          <small className="block text-[13px] text-mute">ঘণ্টা বাজান</small>
        </button>
      </div>
      <button type="button" onClick={onClose} className="mt-4 cursor-pointer text-mute underline hover:text-gold">
        Close · বন্ধ করুন
      </button>
    </>
  )
}

/** A god's sanctum. */
export function Darshan({ d, lit, onLight, onClose, onEnterTemple }) {
  return (
    <Modal label="Darshan" hue={d.hue} onClose={onClose} glyph={d.glyph} glyphLit={lit}>
      <p className="mt-4 text-[22px] text-pale">{d.mantra}</p>
      {d.temple && (
        <button type="button" onClick={onEnterTemple} className="mt-4 w-full cursor-pointer rounded border border-ember bg-ember px-4 py-3 hover:bg-[#ab1a22]">
          Enter Ma’s temple
          <small className="block text-[14px] text-[#f7d3b8]">মায়ের মন্দিরে প্রবেশ</small>
        </button>
      )}
      <Actions lit={lit} onLight={onLight} onClose={onClose} />
    </Modal>
  )
}

/** An ordinary chamber of the palace. */
export function RoomCard({ room, lit, onLight, onClose }) {
  const [sa, en, bn] = room.kind
  const [wEn, wSa, wBn] = room.wing
  return (
    <Modal label={`Room ${room.id}`} hue="#ffcf6e" onClose={onClose} glyph={toDev(room.id)} glyphLit={lit}>
      <p className="mt-3 text-[13px] tracking-widest text-mute uppercase">
        Room {room.id.toLocaleString('en')} · কক্ষ {toBn(room.id)}
      </p>
      <h2 className="mt-1 text-[26px] text-gold">{en}</h2>
      <p className="text-[20px] text-pale">{sa}</p>
      <p className="text-pale">{bn}</p>
      <p className="mt-3 text-[13px] text-mute">
        {room.tier[0]} · {room.tier[1]} · {room.tier[2]}
      </p>
      <p className="text-[13px] text-mute">
        {wEn} · {wSa} · {wBn}
      </p>
      <Actions lit={lit} onLight={onLight} onClose={onClose} />
    </Modal>
  )
}
