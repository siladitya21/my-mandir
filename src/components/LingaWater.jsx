// The abhisheka of the Shiva Linga. Everything that is water is a real photograph (transparent cut-outs in
// src/assets/props/water) that is moved with SVG animation: a stream falls from the hanging vessel onto the cobra's head,
// sheets of water run down the hood and the linga, a stream runs along the channel of the yoni to its spout, drops fall
// into a marble catch-tray on the plinth and from its spout into the marble basin on the dais, with ripples where they land.
// The clay image sits in a box of 410 x 325.8 at (600, 388.2) (see BOX in RoomInside). Points are written in the pixels of
// the ORIGINAL picture (1402 x 1122) and converted by X() and Y(): the cut-out starts at (29, 42) of it.
import potImg from '../assets/props/hangingpot.webp'
import trayImg from '../assets/props/tray.webp'
import basinImg from '../assets/props/basin.webp'
import streamTile from '../assets/props/water/stream_tile.webp'
import sheetImg from '../assets/props/water/sheet.webp'
import dropRound from '../assets/props/water/drop1.webp'
import dropTear from '../assets/props/water/drop2.webp'
import rip1 from '../assets/props/water/r1.webp'
import rip3 from '../assets/props/water/r3.webp'
import rip5 from '../assets/props/water/r5.webp'

const STREAM_R = 1250 / 119 // height / width of the stream tile
const SHEET_R = 1983 / 748

// a window (x, y, w, h) through which a picture of water scrolls downwards without end (two copies, one above the other)
const Scroll = ({ href, x, y, w, h, ratio, dur = 0.6, opacity = 1, clip, delay = 0 }) => {
  const th = w * ratio
  return (
    <g clipPath={clip ? `url(#${clip})` : undefined}>
      <svg x={x} y={y} width={w} height={h} viewBox={`0 0 ${w} ${h}`} overflow="hidden" opacity={opacity}>
        <g>
          <animateTransform attributeName="transform" type="translate" from="0 0" to={`0 ${th}`} dur={`${dur}s`} begin={`${delay}s`} repeatCount="indefinite" />
          <image href={href} x="0" y={-th} width={w} height={th} preserveAspectRatio="none" />
          <image href={href} x="0" y="0" width={w} height={th} preserveAspectRatio="none" />
        </g>
      </svg>
    </g>
  )
}

// a real drop falling from y0 to y1 (repeats), w wide
const DropImg = ({ href, ratio, x, y0, y1, w = 3.6, dur = 0.5, delay = 0 }) => (
  <image href={href} x={x - w / 2} y={y0} width={w} height={w * ratio} preserveAspectRatio="none" opacity="0">
    <animate attributeName="y" values={`${y0};${y1}`} dur={`${dur}s`} begin={`${delay}s`} repeatCount="indefinite" calcMode="spline" keySplines=".45 0 1 .7" keyTimes="0;1" />
    <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.08;.85;1" dur={`${dur}s`} begin={`${delay}s`} repeatCount="indefinite" />
  </image>
)

// ripples spreading where water lands: three real ripple photographs shown one after the other, flattened to the
// angle the pool is seen from. (cx, cy) is the centre, w the width when fully spread, h its height
const Ripples = ({ cx, cy, w, h, dur = 1, delay = 0 }) => {
  const stages = [[rip1, 0.36], [rip3, 0.68], [rip5, 1]]
  return (
    <g>
      {stages.map(([src, f], i) => {
        const kt = [0, i * 0.3, i * 0.3 + 0.12, i * 0.3 + 0.38, 1].map((v) => Math.min(1, v)).join(';')
        return (
          <image key={i} href={src} x={cx - (w * f) / 2} y={cy - (h * f) / 2} width={w * f} height={h * f} preserveAspectRatio="none" opacity="0">
            <animate attributeName="opacity" values="0;0;.95;0;0" keyTimes={kt} dur={`${dur}s`} begin={`${delay}s`} repeatCount="indefinite" />
          </image>
        )
      })}
    </g>
  )
}

const K = 410 / 1344
const X = (x) => +(600 + (x - 29) * K).toFixed(1)
const Y = (y) => +(388.2 + (y - 42) * K).toFixed(1)
const P = (x, y) => `${X(x)} ${Y(y)}`

// The hanging copper vessel (dharapatra): a picture, hung from the ceiling, its spout just above the linga. It hangs deep
// in the niche, so the room draws it BEFORE the swinging chandeliers and bells, which then hang in front of it.
export function LingaPot() {
  return <image href={potImg} x={X(700) - 38.9} y={124.4} width={77.9} height={243.6} preserveAspectRatio="none" pointerEvents="none" />
}

export default function LingaWater() {
  const cx = X(700) // the axis of the linga
  const tip = [X(1266), Y(790)] // where the water leaves the yoni's spout
  const headY = Y(62)
  return (
    <g pointerEvents="none">
      <defs>
        <clipPath id="lingaBoth">
          <path d={`M${P(690, 50)} Q${P(560, 90)} ${P(548, 200)} Q${P(556, 300)} ${P(640, 322)} L${P(760, 322)} Q${P(844, 300)} ${P(852, 200)} Q${P(840, 90)} ${P(690, 50)} Z`} />
          <path d={`M${P(562, 628)} L${P(562, 440)} Q${P(562, 392)} ${P(700, 388)} Q${P(838, 392)} ${P(838, 440)} L${P(838, 628)} Z`} />
        </clipPath>
      </defs>

      {/* 1. the stream from the hanging vessel (the vessel itself is drawn by LingaPot, behind the chandeliers) */}
      <Scroll href={streamTile} x={cx - 3.4} y={366} w={6.8} h={headY - 366} ratio={STREAM_R} dur={0.5} />
      <DropImg href={dropTear} ratio={230 / 129} x={cx} y0={362} y1={headY} w={3.4} dur={0.5} delay={0.2} />
      <Ripples cx={cx} cy={headY + 1} w={34} h={9} dur={0.9} />

      {/* 2. sheets of water running down the hood of the cobra and the body of the linga */}
      <Scroll href={sheetImg} x={X(548)} y={Y(50)} w={X(852) - X(548)} h={Y(628) - Y(50)} ratio={SHEET_R} dur={3.2} opacity={0.55} clip="lingaBoth" />

      {/* 3. the water gathers in the yoni and runs along its channel to the spout */}
      <Ripples cx={cx} cy={Y(706)} w={150} h={16} dur={1.4} />
      <svg x="0" y="0" width="1672" height="941" overflow="visible">
        <g transform={`translate(${X(930)} ${Y(706) - 2.6}) rotate(-90)`}>
          <Scroll href={streamTile} x={-2.6} y={0} w={5.2} h={X(1240) - X(930)} ratio={STREAM_R} dur={0.7} opacity={0.85} />
        </g>
      </svg>

      {/* 4. a thin stream and drops fall from the spout into the marble catch-tray on the plinth */}
      <Scroll href={streamTile} x={tip[0] - 1.8} y={tip[1]} w={3.6} h={29} ratio={STREAM_R} dur={0.45} />
      <DropImg href={dropRound} ratio={143 / 153} x={tip[0]} y0={tip[1] - 4} y1={645} w={3.4} dur={0.5} delay={0.15} />
      <image href={trayImg} x="952.9" y="638.3" width="56" height="29.7" preserveAspectRatio="none" />
      <Ripples cx={tip[0]} cy={646} w={32} h={8} dur={0.8} />

      {/* 5. the tray's own spout drains into the large marble basin on the dais */}
      <image href={basinImg} x="974.2" y="680.6" width="64" height="35.4" preserveAspectRatio="none" />
      <Scroll href={streamTile} x={1006.3} y={658} w={3.4} h={32} ratio={STREAM_R} dur={0.45} />
      <DropImg href={dropTear} ratio={230 / 129} x={1008} y0={655} y1={689} w={3.2} dur={0.5} delay={0.2} />
      <Ripples cx={1008} cy={691} w={46} h={11} dur={0.8} delay={0.1} />
    </g>
  )
}
