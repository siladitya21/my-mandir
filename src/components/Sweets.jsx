import { SWEETS } from '../data/sweets'

// Each sweet is drawn around (0, 0), about 40 units across.
// the offerings are pictures (src/assets/sweets/<id>.webp); one without a picture is drawn in code
const sweetPics = import.meta.glob('../assets/sweets/*.webp', { eager: true, query: '?url', import: 'default' })
export function SweetIcon({ id }) {
  const pic = sweetPics[`../assets/sweets/${id}.webp`]
  if (pic) return <image href={pic} x="-22" y="-22" width="44" height="44" preserveAspectRatio="xMidYMid meet" />
  switch (id) {
    case 'rasgulla':
      return (
        <g>
          <ellipse cy="10" rx="17" ry="5" fill="#e9d8a8" opacity=".7" />
          <circle r="14" fill="#fbf7ee" stroke="#d9cdb0" strokeWidth="1.5" />
          <circle cx="-5" cy="-5" r="4" fill="#fff" opacity=".85" />
        </g>
      )
    case 'sandesh':
      return (
        <g>
          <rect x="-15" y="-11" width="30" height="22" rx="7" fill="#f3dcc0" stroke="#cfae7a" strokeWidth="1.5" />
          <circle r="5" fill="none" stroke="#cfae7a" strokeWidth="1.4" />
          <circle r="1.8" fill="#d9507a" />
          <circle cx="-9" cy="-5" r="1.6" fill="#6aa84f" />
          <circle cx="9" cy="5" r="1.6" fill="#6aa84f" />
        </g>
      )
    case 'mishtidoi':
      return (
        <g>
          <path d="M-14,-8 L14,-8 L11,12 Q0,17 -11,12 Z" fill="#b5653a" stroke="#7a3c1c" strokeWidth="1.5" />
          <ellipse cy="-8" rx="14" ry="4" fill="#f6ead0" stroke="#c9a874" strokeWidth="1" />
          <path d="M-9,2 L9,2" stroke="#8a4a26" strokeWidth="1.2" />
        </g>
      )
    case 'payesh':
      return (
        <g>
          <path d="M-16,-3 L16,-3 Q15,13 0,14 Q-15,13 -16,-3 Z" fill="#f4efe3" stroke="#bfb497" strokeWidth="1.5" />
          <ellipse cy="-3" rx="16" ry="5" fill="#fff4d2" stroke="#bfb497" strokeWidth="1" />
          {[-8, -2, 5, 10].map((x, i) => <circle key={x} cx={x} cy={-3 + (i % 2) * 1.5} r="1.7" fill="#7a3b14" />)}
          <path d="M-4,-8 Q0,-14 4,-8" stroke="#ffffff" strokeWidth="1.3" fill="none" opacity=".7" />
        </g>
      )
    case 'laddu':
      return (
        <g>
          <circle r="14" fill="#ef9a1d" stroke="#b86a0a" strokeWidth="1.5" />
          {[[-6, -5], [3, -8], [7, 0], [-2, 3], [-8, 5], [4, 8]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2" fill="#ffd36a" />)}
          <path d="M-3,-14 L0,-18 L3,-14" fill="#4f9a3a" />
        </g>
      )
    case 'malpua':
      return (
        <g>
          <ellipse rx="17" ry="12" fill="#a86a22" stroke="#7a4610" strokeWidth="1.5" />
          <ellipse rx="13" ry="8.5" fill="#d89a3c" />
          <ellipse cx="-4" cy="-2" rx="5" ry="2.4" fill="#f4c46a" opacity=".8" />
          {[[-6, 2], [4, 3], [8, -2]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.5" fill="#6aa84f" />)}
        </g>
      )
    case 'rasabali':
      return (
        <g>
          <ellipse cy="5" rx="19" ry="9" fill="#fff3d6" stroke="#e0cf9c" strokeWidth="1.2" />
          {[-9, 0, 9].map((x) => <ellipse key={x} cx={x} cy="2" rx="6.5" ry="4.2" fill="#e4b25c" stroke="#b9852f" strokeWidth="1" />)}
        </g>
      )
    case 'khaja':
      return (
        <g>
          <rect x="-15" y="-12" width="30" height="24" rx="4" fill="#e9b04a" stroke="#b9852f" strokeWidth="1.5" />
          {[-6, 0, 6].map((y) => <path key={y} d={`M-15,${y} Q-7,${y - 2.5} 0,${y} Q7,${y + 2.5} 15,${y}`} stroke="#b9852f" strokeWidth="1.2" fill="none" />)}
          <path d="M-12,-9 L12,-9" stroke="#f9dc94" strokeWidth="1.6" opacity=".8" />
        </g>
      )
    case 'modak':
      return (
        <g>
          <ellipse cy="9" rx="15" ry="4" fill="rgba(0,0,0,.18)" />
          <path d="M0,-14 C5,-9 14,-3 14,4 C14,10 7,12 0,12 C-7,12 -14,10 -14,4 C-14,-3 -5,-9 0,-14 Z" fill="#fff5dc" stroke="#d9c28a" strokeWidth="1.3" />
          {[-8, -4, 0, 4, 8].map((x) => <path key={x} d={`M0,-13 Q${x * 1.6},0 ${x * 1.4},10`} stroke="#d9c28a" strokeWidth="1" fill="none" />)}
          <circle cy="-14" r="1.8" fill="#f2dfae" stroke="#d9c28a" strokeWidth=".8" />
        </g>
      )
    case 'rasagola':
      return <SweetIcon id="rasgulla" />
    case 'kheer':
      return (
        <g>
          <path d="M-17,-4 L17,-4 Q15,13 0,14 Q-15,13 -17,-4 Z" fill="#f6efe0" stroke="#bfb497" strokeWidth="1.5" />
          <ellipse cy="-4" rx="17" ry="5" fill="#fff6dc" stroke="#bfb497" strokeWidth="1" />
          {[-8, 0, 7].map((x, i) => <path key={x} d={`M${x - 2},-4 l2,-3 l2,3`} fill="#e9d6a0" stroke="#b79a54" strokeWidth=".6" />)}
          <path d="M-3,-5 q2,-3 5,0 M-1,-4 q2,-3 4,-1" stroke="#e08a1a" strokeWidth=".9" fill="none" />
        </g>
      )
    case 'podapitha':
      return (
        <g>
          <ellipse cy="9" rx="16" ry="4" fill="rgba(0,0,0,.16)" />
          <path d="M-16,6 Q-17,-8 0,-11 Q17,-8 16,6 Q0,12 -16,6 Z" fill="#8a5426" stroke="#5a3210" strokeWidth="1.4" />
          <path d="M-12,-2 Q0,-7 12,-2" stroke="#c88a4a" strokeWidth="2" fill="none" opacity=".7" />
          <path d="M-5,-9 L-3,6 M4,-9 L3,6" stroke="#5a3210" strokeWidth="1" opacity=".5" />
        </g>
      )
    case 'chappanbhog':
      return (
        <g>
          <circle r="17" fill="#e9c256" stroke="#a87c14" strokeWidth="1.4" />
          {[[0, -10, '#fff4d0'], [9, -5, '#e0a63c'], [9, 6, '#8bbf5a'], [0, 10, '#f4efe3'], [-9, 6, '#d85a2a'], [-9, -5, '#f6d56a'], [0, 0, '#b5653a']].map(([x, y, c], i) => <circle key={i} cx={x} cy={y} r="4.2" fill={c} stroke="rgba(60,30,0,.4)" strokeWidth=".6" />)}
        </g>
      )
    case 'kanika':
      return (
        <g>
          <path d="M-16,-3 L16,-3 Q14,13 0,14 Q-14,13 -16,-3 Z" fill="#e8c46a" stroke="#a87c14" strokeWidth="1.4" />
          <ellipse cy="-3" rx="16" ry="5" fill="#f8dd7c" stroke="#a87c14" strokeWidth="1" />
          {[-8, -3, 3, 8, 0].map((x, i) => <ellipse key={i} cx={x} cy={-4 + (i % 2)} rx="2.2" ry="1.1" fill={i === 4 ? '#6b3a14' : '#fff1b0'} />)}
        </g>
      )
    case 'dalma':
      return (
        <g>
          <path d="M-16,-3 L16,-3 Q14,13 0,14 Q-14,13 -16,-3 Z" fill="#cfd6d9" stroke="#8a9298" strokeWidth="1.4" />
          <ellipse cy="-3" rx="16" ry="5" fill="#e0a02c" stroke="#8a9298" strokeWidth="1" />
          {[[-7, -4, '#e8742a'], [0, -3, '#8bbf5a'], [7, -4, '#f4efe3'], [3, -5, '#e8742a']].map(([x, y, c], i) => <circle key={i} cx={x} cy={y} r="1.9" fill={c} />)}
        </g>
      )
    case 'khichdi':
    case 'khichuri':
      return (
        <g>
          <path d="M-16,-2 L16,-2 Q14,13 0,14 Q-14,13 -16,-2 Z" fill="#c9732f" stroke="#7a3c1c" strokeWidth="1.4" />
          <path d="M-14,-2 Q-8,-12 0,-11 Q8,-12 14,-2 Z" fill="#f2d36a" stroke="#c9a02a" strokeWidth="1" />
          <circle cx="1" cy="-8" r="2.4" fill="#fff8d8" />
          <path d="M-4,-14 q2,-3 0,-5 M3,-14 q2,-3 0,-5" stroke="#d8d2c4" strokeWidth="1.1" fill="none" opacity=".8" />
        </g>
      )
    case 'motichoor':
      return (
        <g>
          <circle r="14" fill="#f08a14" stroke="#b86a0a" strokeWidth="1.5" />
          {Array.from({ length: 22 }, (_, i) => <circle key={i} cx={Math.cos(i * 2.4) * (3 + (i % 5) * 2)} cy={Math.sin(i * 2.4) * (3 + (i % 5) * 2)} r="1.4" fill="#ffc45a" />)}
        </g>
      )
    case 'boondi':
      return (
        <g>
          <circle r="14" fill="#f6c230" stroke="#b88a0a" strokeWidth="1.5" />
          {Array.from({ length: 22 }, (_, i) => <circle key={i} cx={Math.cos(i * 2.2) * (3 + (i % 5) * 2)} cy={Math.sin(i * 2.2) * (3 + (i % 5) * 2)} r="1.7" fill="#fbdd6a" stroke="#d9a41a" strokeWidth=".4" />)}
          <circle cx="0" cy="-12" r="1.8" fill="#5a2a14" />
        </g>
      )
    case 'muri':
      return (
        <g>
          <ellipse cy="9" rx="17" ry="4" fill="rgba(0,0,0,.14)" />
          {[[-9, 4], [-3, 1], [4, 3], [10, 5], [-6, -4], [1, -5], [7, -3], [-1, -10], [4, -9]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="4.4" ry="3.2" fill="#fbf4e2" stroke="#d6c79c" strokeWidth=".8" />)}
          <rect x="6" y="3" width="9" height="6" rx="1.5" fill="#8a4a1a" stroke="#5a2a0a" strokeWidth=".8" />
        </g>
      )
    case 'banana':
      return (
        <g>
          <path d="M-15,2 Q-10,14 8,10 Q16,6 15,-8 Q12,2 2,5 Q-7,7 -15,2 Z" fill="#f4d330" stroke="#a88a0a" strokeWidth="1.3" />
          <path d="M-14,0 Q-9,10 6,7" stroke="#fff08a" strokeWidth="1.4" fill="none" opacity=".8" />
          <rect x="13" y="-12" width="4" height="5" rx="1" fill="#5a4a1a" />
        </g>
      )
    case 'rabri':
      return (
        <g>
          <path d="M-17,-4 L17,-4 Q15,13 0,14 Q-15,13 -17,-4 Z" fill="#e4a05a" stroke="#9a5a22" strokeWidth="1.5" />
          <ellipse cy="-4" rx="17" ry="5" fill="#fdf0cc" stroke="#9a5a22" strokeWidth="1" />
          {[[-8, -4], [-2, -5], [5, -4], [9, -3]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.3" fill="#8bbf5a" />)}
          <path d="M-5,-3 q2,-2 5,0" stroke="#e8742a" strokeWidth=".9" fill="none" />
        </g>
      )
    case 'makhanmishri':
      return (
        <g>
          <ellipse cy="8" rx="17" ry="5" fill="#6aa84f" opacity=".8" />
          <ellipse cy="1" rx="11" ry="9" fill="#fffbea" stroke="#e0d49c" strokeWidth="1.2" />
          {[[-12, 8], [-7, 11], [8, 11], [13, 8], [11, 4]].map(([x, y], i) => <rect key={i} x={x - 2} y={y - 2} width="4" height="4" rx=".8" fill="#fff" stroke="#c8d4dc" strokeWidth=".7" transform={`rotate(${i * 20} ${x} ${y})`} />)}
        </g>
      )
    case 'poha':
      return (
        <g>
          <path d="M-16,-2 L16,-2 Q14,13 0,14 Q-14,13 -16,-2 Z" fill="#cfd6d9" stroke="#8a9298" strokeWidth="1.4" />
          <ellipse cy="-2" rx="16" ry="5" fill="#f4dc6a" stroke="#8a9298" strokeWidth="1" />
          {[[-8, -3], [-2, -4], [5, -3], [9, -2]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.6" fill="#c8884a" />)}
          <ellipse cx="2" cy="-5" rx="2.4" ry="1.2" fill="#4f9a3a" />
        </g>
      )
    case 'chhena':
      return (
        <g>
          <ellipse cy="8" rx="16" ry="4" fill="rgba(0,0,0,.14)" />
          <path d="M-14,8 Q-15,-8 0,-10 Q15,-8 14,8 Q0,12 -14,8 Z" fill="#fff9ec" stroke="#dccfa8" strokeWidth="1.3" />
          {[[-6, -2], [3, -4], [6, 3], [-3, 4]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.4" fill="#eadfc0" />)}
        </g>
      )
    case 'panchamrit':
      return (
        <g>
          <path d="M-12,-6 L12,-6 L9,12 Q0,15 -9,12 Z" fill="#c8cdd2" stroke="#7a8288" strokeWidth="1.4" />
          <ellipse cy="-6" rx="12" ry="3.6" fill="#f7efe0" stroke="#7a8288" strokeWidth="1" />
          <ellipse cx="3" cy="-7" rx="4" ry="2" fill="#4f9a3a" transform="rotate(-20 3 -7)" />
        </g>
      )
    case 'thandai':
      return (
        <g>
          <path d="M-9,-14 L9,-14 L7,13 Q0,15 -7,13 Z" fill="#e7f0d8" stroke="#9aa88a" strokeWidth="1.3" opacity=".95" />
          <path d="M-8.4,-6 L8.4,-6 L7,13 Q0,15 -7,13 Z" fill="#d9e8b8" />
          {[[-3, 2], [3, 6], [0, -2]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="1.8" ry="1" fill="#d6b27a" />)}
          <circle cx="4" cy="-13" r="3" fill="#e0587a" />
        </g>
      )
    case 'belfruit':
      return (
        <g>
          <circle r="14" fill="#c9b84a" stroke="#8a7a1a" strokeWidth="1.5" />
          <path d="M0,-14 Q4,0 0,14 M-14,0 Q0,4 14,0" stroke="#8a7a1a" strokeWidth="1" fill="none" opacity=".6" />
          <circle cx="-4" cy="-5" r="4" fill="#e8dc8a" opacity=".6" />
        </g>
      )
    case 'coconut':
      return (
        <g>
          <circle r="14" fill="#6b4423" stroke="#3d2210" strokeWidth="1.5" />
          <path d="M-14,0 A14,14 0 0 1 14,0 Z" fill="#f6f1e4" stroke="#3d2210" strokeWidth="1.2" transform="rotate(-25) translate(0 -3)" />
          <circle cx="-4" cy="6" r="1.5" fill="#2a1408" /><circle cx="3" cy="6" r="1.5" fill="#2a1408" />
        </g>
      )
    case 'naru':
      return (
        <g>
          <circle r="14" fill="#efe0bc" stroke="#b8a070" strokeWidth="1.5" />
          {Array.from({ length: 16 }, (_, i) => <ellipse key={i} cx={Math.cos(i * 2.3) * (3 + (i % 4) * 2.6)} cy={Math.sin(i * 2.3) * (3 + (i % 4) * 2.6)} rx="1.1" ry=".6" fill={i % 3 ? '#4a3418' : '#a8793a'} transform={`rotate(${i * 40})`} />)}
        </g>
      )
    case 'labra':
      return (
        <g>
          <path d="M-16,-2 L16,-2 Q14,13 0,14 Q-14,13 -16,-2 Z" fill="#cfd6d9" stroke="#8a9298" strokeWidth="1.4" />
          <ellipse cy="-2" rx="16" ry="5" fill="#c97a2a" stroke="#8a9298" strokeWidth="1" />
          {[[-8, -3, '#8bbf5a'], [-2, -4, '#f4efe3'], [5, -3, '#e8742a'], [9, -2, '#8bbf5a'], [0, -1, '#a85a9a']].map(([x, y, c], i) => <rect key={i} x={x - 2} y={y - 1.4} width="4" height="2.8" rx="1" fill={c} />)}
        </g>
      )
    case 'jabasharbat':
      return (
        <g>
          <path d="M-9,-8 L9,-8 L7,13 Q0,15 -7,13 Z" fill="#c80f22" stroke="#7a0714" strokeWidth="1.3" opacity=".95" />
          <ellipse cy="-8" rx="9" ry="2.6" fill="#e8425a" />
          {[0, 1, 2, 3, 4].map((i) => <ellipse key={i} cy="-14" rx="2.6" ry="4.6" fill="#d9111f" stroke="#7a0714" strokeWidth=".6" transform={`rotate(${i * 72} 0 -11) translate(0 -1)`} />)}
        </g>
      )
    case 'pantua':
      return (
        <g>
          <ellipse cy="9" rx="16" ry="4" fill="rgba(0,0,0,.18)" />
          <ellipse rx="14" ry="11" fill="#5a2a14" stroke="#2c1208" strokeWidth="1.4" />
          <ellipse cx="-5" cy="-4" rx="5" ry="2.4" fill="#a8683a" opacity=".8" />
          <ellipse cy="6" rx="14" ry="3" fill="#c88a3a" opacity=".5" />
        </g>
      )
    case 'luchi':
      return (
        <g>
          <ellipse cx="2" cy="3" rx="15" ry="11" fill="#e8d196" stroke="#b89a54" strokeWidth="1.3" />
          <ellipse cx="-2" cy="-1" rx="15" ry="11" fill="#f6e6b0" stroke="#c8a864" strokeWidth="1.3" />
          <path d="M-9,-4 Q0,-9 9,-4" stroke="#d8b86a" strokeWidth="1.2" fill="none" />
          <ellipse cx="-6" cy="-5" rx="4" ry="2" fill="#fffbe6" opacity=".8" />
        </g>
      )
    case 'panakam':
      return (
        <g>
          <path d="M-11,-12 L11,-12 L8,13 Q0,15 -8,13 Z" fill="#c8793a" stroke="#7a4315" strokeWidth="1.3" />
          <ellipse cy="-12" rx="11" ry="3.2" fill="#b5671f" stroke="#7a4315" strokeWidth="1" />
          <path d="M-9,-2 L9,-2" stroke="#f0b070" strokeWidth="1" opacity=".7" />
          <circle cx="3" cy="4" r="1.6" fill="#f6d98a" />
        </g>
      )
    case 'pongal':
      return (
        <g>
          <path d="M-17,-2 L17,-2 Q15,14 0,15 Q-15,14 -17,-2 Z" fill="#e9c27a" stroke="#9a6d22" strokeWidth="1.4" />
          <path d="M-15,-2 Q-9,-13 0,-12 Q9,-13 15,-2 Z" fill="#f7e4a0" stroke="#c9a23c" strokeWidth="1" />
          {[[-6, -5], [0, -7], [6, -4], [-2, -3]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.3" fill="#8a6a1a" />)}
          <circle cy="-9" r="2.6" fill="#ffd23f" opacity=".9" />
        </g>
      )
    case 'curdrice':
      return (
        <g>
          <path d="M-17,-2 L17,-2 Q15,14 0,15 Q-15,14 -17,-2 Z" fill="#cfd8e6" stroke="#7d8aa0" strokeWidth="1.4" />
          <path d="M-15,-2 Q-9,-14 0,-13 Q9,-14 15,-2 Z" fill="#fffdf6" stroke="#c9c2ae" strokeWidth="1" />
          {[[-5, -6], [4, -8], [6, -4]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.6" fill="#c8243a" />)}
          <path d="M-3,-5 l5,2" stroke="#3f8a2c" strokeWidth="1.4" />
        </g>
      )
    case 'pulihora':
      return (
        <g>
          <path d="M-17,-2 L17,-2 Q15,14 0,15 Q-15,14 -17,-2 Z" fill="#c08a4a" stroke="#6e4a1a" strokeWidth="1.4" />
          <path d="M-15,-2 Q-9,-14 0,-13 Q9,-14 15,-2 Z" fill="#f2c22a" stroke="#b58a10" strokeWidth="1" />
          {[[-6, -6], [0, -9], [5, -5], [-1, -4]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.7" fill="#c9915a" />)}
        </g>
      )
    case 'vadapappu':
      return (
        <g>
          <path d="M-15,-2 L15,-2 Q13,13 0,14 Q-13,13 -15,-2 Z" fill="#e6dfcc" stroke="#9a9176" strokeWidth="1.3" />
          {[[-8, -5], [-3, -8], [3, -7], [8, -4], [-5, -3], [1, -4], [5, -2]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="3" ry="2" fill="#d8d27a" stroke="#a49a3a" strokeWidth=".7" />)}
        </g>
      )
    case 'batasha':
      return (
        <g>
          {[[-9, 4], [0, 6], [9, 4], [-4, -4], [5, -4], [0, -11]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="6.4" ry="4.2" fill="#fffaf0" stroke="#cfc6ae" strokeWidth="1" />)}
        </g>
      )
    case 'milk':
      return (
        <g>
          <path d="M-9,-14 L9,-14 L7,13 Q0,15 -7,13 Z" fill="#f4f7fb" stroke="#9aa6b8" strokeWidth="1.3" opacity=".96" />
          <path d="M-8.4,-8 L8.4,-8 L7,13 Q0,15 -7,13 Z" fill="#ffffff" />
          <ellipse cy="-8" rx="8.4" ry="2" fill="#eef2f8" />
        </g>
      )
    case 'chana':
      return (
        <g>
          <path d="M-15,8 Q-16,-8 0,-11 Q16,-8 15,8 Z" fill="#c9a062" stroke="#7a5a26" strokeWidth="1.2" />
          {[[-8, 2], [-2, -3], [6, 1], [1, 5], [-5, 6], [9, 6]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="3.3" ry="2.6" fill="#dcb878" stroke="#8a6a30" strokeWidth=".7" />)}
        </g>
      )
    case 'fruits':
      return (
        <g>
          <ellipse cy="8" rx="18" ry="5" fill="#e9c256" stroke="#a87c14" strokeWidth="1.1" />
          <circle cx="-7" cy="1" r="7" fill="#d9302a" stroke="#8a1410" strokeWidth="1" />
          <ellipse cx="7" cy="2" rx="8" ry="6.4" fill="#f4a530" stroke="#b86a0a" strokeWidth="1" />
          {[[0, -4], [-3, -7], [3, -7], [0, -9]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2.8" fill="#7a4aa0" stroke="#4a2a68" strokeWidth=".6" />)}
        </g>
      )
    case 'peda':
    default:
      return (
        <g>
          <ellipse rx="16" ry="11" fill="#c89a5e" stroke="#8f6530" strokeWidth="1.5" />
          <ellipse rx="10" ry="6" fill="none" stroke="#8f6530" strokeWidth="1" strokeDasharray="2 2.5" />
          <path d="M-3,-1 L3,-3 L1,3 Z" fill="#6aa84f" />
        </g>
      )
  }
}

/** The brass thali on the dais, with the offered sweets on it (front row first). */
export function Thali({ items, show = false }) {
  if (!show && !items.length) return null
  return (
    <g pointerEvents="none" transform="translate(838 748)">
      <ellipse cy="8" rx="194" ry="37" fill="rgba(0,0,0,.28)" />
      <ellipse cy="2" rx="188" ry="35" fill="url(#dBrassH)" stroke="#6a4a10" strokeWidth="1.8" />
      <ellipse cy="2" rx="166" ry="26" fill="#c9a24a" opacity=".55" />
      {items.map((id, i) => {
        const row = Math.floor(i / 5)
        const inRow = Math.min(5, items.length - row * 5)
        const idx = i % 5
        const x = (idx - (inRow - 1) / 2) * 66
        const y = row === 0 ? -2 : -38
        return (
          <g key={id} transform={`translate(${x} ${y}) scale(1.6)`}>
            <g className="popin" style={{ '--dl': `${i * 0.18}s` }}>
              <SweetIcon id={id} />
            </g>
          </g>
        )
      })}
    </g>
  )
}

export const sweetName = (id) => SWEETS.find((s) => s.id === id)
