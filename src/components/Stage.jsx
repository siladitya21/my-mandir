import kali from '../assets/kali.jpg'

export default function Stage({ canvasRef, handlers, brightness }) {
  return (
    <div className="relative order-1 aspect-[1122/1650] w-[min(100%,600px)] lg:order-none lg:h-[calc(100vh-24px)] lg:min-h-[560px] lg:w-auto">
      <img
        src={kali}
        alt="Digital Kali Ma standing on robot Shiva, with robot Dakini, Jogini and fox on a glowing lotus"
        className="absolute top-0 left-0 block w-full transition-[filter] duration-[1600ms]"
        style={{ filter: `brightness(${brightness})` }}
      />
      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 size-full touch-pan-y" {...handlers} />
    </div>
  )
}
