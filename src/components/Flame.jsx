/** A small oil-lamp flame for inside an SVG: a soft teardrop of orange, yellow and a white-hot core over a blue root,
 *  licking up and leaning a little, each flame on its own rhythm. (x, y) is its root; s scales it (1 = 40 tall, 20 wide). */
export function FlameDefs() {
  return (
    <defs>
      <linearGradient id="flmOuter" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stopColor="#ff5a0a" stopOpacity=".9" />
        <stop offset=".45" stopColor="#ff9320" stopOpacity=".85" />
        <stop offset="1" stopColor="#ffc24a" stopOpacity="0" />
      </linearGradient>
      <linearGradient id="flmMid" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stopColor="#ffa41c" />
        <stop offset=".55" stopColor="#ffd548" />
        <stop offset="1" stopColor="#fff0a0" stopOpacity=".1" />
      </linearGradient>
      <linearGradient id="flmCore" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stopColor="#fff2b8" />
        <stop offset="1" stopColor="#fffdf2" stopOpacity=".5" />
      </linearGradient>
      <radialGradient id="flmBlue">
        <stop offset="0" stopColor="#5a8cff" stopOpacity=".8" />
        <stop offset="1" stopColor="#3b5cff" stopOpacity="0" />
      </radialGradient>
      <filter id="flmSoft" x="-40%" y="-20%" width="180%" height="140%"><feGaussianBlur stdDeviation="1.1" /></filter>
    </defs>
  )
}

export default function Flame({ x, y, s = 1, seed = 0 }) {
  const style = { animationDuration: `${0.5 + (seed % 7) / 17}s`, animationDelay: `-${(seed % 5) / 6}s` }
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} pointerEvents="none">
      <ellipse cy="-1.5" rx="5" ry="3" fill="url(#flmBlue)" />
      <g className="flame" style={style}>
        <path d="M0,0 C-9,-3 -11,-14 -5,-23 C-2,-28 -1,-34 1,-41 C5,-33 12,-25 10,-13 C9,-5 4,-1 0,0Z" fill="url(#flmOuter)" filter="url(#flmSoft)" />
        <path d="M0,-1 C-5.5,-4 -6.5,-11 -3,-18 C-1,-22 0,-27 1,-31 C3.5,-25 7.5,-19 6.5,-11 C6,-5 3,-2 0,-1Z" fill="url(#flmMid)" />
        <path d="M0,-1.5 C-3,-3.5 -3.6,-8 -1,-12 C0,-14 .6,-16 1,-19 C2.8,-14 4.2,-10 3.2,-6 C2.6,-3.5 1,-2 0,-1.5Z" fill="url(#flmCore)" />
      </g>
    </g>
  )
}
