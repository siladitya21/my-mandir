import heaven from '../assets/palace/heaven.jpg'

// The photo for everything, plus a doorway drawn in code laid exactly over the photo's
// archway window (measured in the 1672x941 source). At normal size the two blend; when the
// camera rushes in, the doorway stays razor sharp while the photo around it softens.
const ARCH = 'M746,541V396Q748,372 772,352Q810,336 838,319Q866,336 904,352Q930,372 931,396V541Z'
const SUN = [840, 465]

const STREAKS = [
  [838, 345, 34, 1.6, 0.5], [836, 372, 60, 2, 0.55], [842, 398, 86, 2.4, 0.6], [838, 420, 96, 2.8, 0.55],
  [840, 440, 110, 3, 0.6], [838, 486, 100, 3, 0.55], [842, 504, 90, 2.6, 0.5], [838, 520, 80, 2.2, 0.45],
]
const RAYS = Array.from({ length: 20 }, (_, i) => (i / 20) * 360)

export default function HybridPalace() {
  return (
    <div className="hybrid-wrap relative size-full">
      <img src={heaven} alt="A golden marble palace in the heavens at sunrise" draggable="false" className="block size-full" />
      <svg className="absolute inset-0 size-full" viewBox="0 0 1672 941" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="hySky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f3b062" />
            <stop offset=".4" stopColor="#ffd24a" />
            <stop offset=".7" stopColor="#ffb347" />
            <stop offset="1" stopColor="#f2a07c" />
          </linearGradient>
          <radialGradient id="hyGlow">
            <stop offset="0" stopColor="#fffbe0" stopOpacity="1" />
            <stop offset=".25" stopColor="#ffe480" stopOpacity=".75" />
            <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="hyCloud">
            <stop offset="0" stopColor="#ffe2c0" stopOpacity=".95" />
            <stop offset=".65" stopColor="#f6a98a" stopOpacity=".7" />
            <stop offset="1" stopColor="#e58f8a" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="hyStreak" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff4c4" stopOpacity="0" />
            <stop offset=".5" stopColor="#fff4c4" stopOpacity="1" />
            <stop offset="1" stopColor="#fff4c4" stopOpacity="0" />
          </linearGradient>
          <filter id="hyBlur" x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation="2.6" />
          </filter>
          <mask id="hyMask" maskUnits="userSpaceOnUse" x="700" y="290" width="280" height="270">
            <path d={ARCH} fill="#fff" filter="url(#hyBlur)" />
          </mask>
        </defs>

        <g mask="url(#hyMask)">
          <rect x="720" y="300" width="230" height="260" fill="url(#hySky)" />
          <circle cx={SUN[0]} cy={SUN[1]} r="130" fill="url(#hyGlow)" className="hy-pulse" />
          <g className="hy-rays" style={{ transformOrigin: `${SUN[0]}px ${SUN[1]}px` }}>
            {RAYS.map((a) => (
              <path key={a} d={`M${SUN[0]},${SUN[1]}L${SUN[0] - 9},${SUN[1] - 230}L${SUN[0] + 9},${SUN[1] - 230}Z`} fill="#fff6c8" opacity=".16" transform={`rotate(${a} ${SUN[0]} ${SUN[1]})`} />
            ))}
          </g>
          {STREAKS.map(([x, y, rx, ry, o], i) => (
            <ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} fill="url(#hyStreak)" opacity={o * 0.75} className="hy-drift" style={{ animationDelay: `${-i * 1.7}s` }} />
          ))}
          <circle cx={SUN[0]} cy={SUN[1]} r="15.5" fill="#fffdf2" />
          <ellipse cx={SUN[0]} cy={SUN[1] + 58} rx="13" ry="52" fill="url(#hyGlow)" opacity=".55" />
          <g className="hy-drift" style={{ animationDuration: '14s' }}>
            {[[770, 530, 46, 11], [815, 538, 54, 12], [862, 532, 50, 11], [905, 540, 44, 10], [840, 520, 40, 8]].map(([x, y, rx, ry], i) => (
              <ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} fill="url(#hyCloud)" opacity=".8" />
            ))}
          </g>
        </g>
      </svg>
    </div>
  )
}
