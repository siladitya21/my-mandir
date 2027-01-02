import Header from './Header'
import Stage from './Stage'
import Offerings from './Offerings'
import { useTemple } from '../hooks/useTemple'

export default function KaliTemple({ onBack }) {
  const t = useTemple()

  return (
    <>
      <button
        type="button"
        onClick={onBack}
        className="fixed top-3 left-3 z-30 cursor-pointer rounded border max-sm:top-[52px] max-sm:left-2 max-sm:text-[13px] border-edge bg-night/80 px-3 py-1.5 text-gold hover:border-gold focus-visible:outline-2 focus-visible:outline-focus"
      >
        ← Back to the palace
      </button>
      <main className="mx-auto flex flex-col items-center gap-3.5 p-4 pt-14 max-sm:pt-24 lg:grid lg:min-h-screen lg:max-w-[1500px] lg:grid-cols-[minmax(230px,1fr)_auto_minmax(260px,1fr)] lg:gap-9 lg:px-8 lg:py-3">
        <Header chantText={t.chantText} onChant={t.chant} />
        <Stage canvasRef={t.canvasRef} handlers={t.canvasHandlers} brightness={t.brightness} />
        <Offerings actions={t.actions} busy={t.busy} message={t.message} onOfferPrayer={t.offerPrayer} />
      </main>
    </>
  )
}
