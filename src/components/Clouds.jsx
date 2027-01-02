import { useEffect, useRef, useState } from 'react'
import { startWind, stopWind } from '../engine/audio'

// Volumetric clouds, ray-marched on the GPU. We fly forward over a golden cloud sea with the
// rising sun ahead. A small tileable 3D noise texture is baked once on the CPU; the shader
// marches through it, lights each sample from the sun, and blends to a sunrise sky.

const N = 64
function makeNoise3D() {
  let s = 1234567
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647
  const data = new Float32Array(N * N * N)
  let total = 0
  ;[[4, 1], [8, 0.5], [16, 0.25], [32, 0.125]].forEach(([f, amp]) => {
    total += amp
    const grid = new Float32Array(f * f * f).map(rnd)
    const at = (x, y, z) => grid[((z % f) * f + (y % f)) * f + (x % f)]
    for (let z = 0; z < N; z++) {
      const w = (z / N) * f
      const z0 = Math.floor(w)
      const fz = w - z0
      const sz = fz * fz * (3 - 2 * fz)
      for (let y = 0; y < N; y++) {
        const v = (y / N) * f
        const y0 = Math.floor(v)
        const fy = v - y0
        const sy = fy * fy * (3 - 2 * fy)
        for (let x = 0; x < N; x++) {
          const u = (x / N) * f
          const x0 = Math.floor(u)
          const fx = u - x0
          const sx = fx * fx * (3 - 2 * fx)
          const a = at(x0, y0, z0) + (at(x0 + 1, y0, z0) - at(x0, y0, z0)) * sx
          const b = at(x0, y0 + 1, z0) + (at(x0 + 1, y0 + 1, z0) - at(x0, y0 + 1, z0)) * sx
          const c = at(x0, y0, z0 + 1) + (at(x0 + 1, y0, z0 + 1) - at(x0, y0, z0 + 1)) * sx
          const d = at(x0, y0 + 1, z0 + 1) + (at(x0 + 1, y0 + 1, z0 + 1) - at(x0, y0 + 1, z0 + 1)) * sx
          data[(z * N + y) * N + x] += amp * ((a + (b - a) * sy) + ((c + (d - c) * sy) - (a + (b - a) * sy)) * sz)
        }
      }
    }
  })
  const out = new Uint8Array(N * N * N)
  for (let i = 0; i < out.length; i++) out[i] = Math.max(0, Math.min(255, (data[i] / total) * 255))
  return out
}

const VERT = `#version 300 es
void main(){
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`

const FRAG = `#version 300 es
precision highp float;
precision highp sampler3D;
uniform vec2 uRes;
uniform float uZ;
uniform float uWind;
uniform vec2 uMouse;
uniform sampler3D uNoise;
out vec4 outColor;

const vec3 SUN = normalize(vec3(0.0, 0.10, 1.0));

float dens(vec3 p){
  vec3 q = p * 0.045 + vec3(uWind, 0.0, 0.0);
  float n = texture(uNoise, q).r * 0.5 + texture(uNoise, q * 2.3).r * 0.3 + texture(uNoise, q * 5.7).r * 0.2;
  // low down the cloud sea is nearly solid; higher up only the towers rise
  float thr = mix(0.43, 0.60, smoothstep(-1.2, 1.7, p.y));
  return clamp((n - thr) * 7.0, 0.0, 1.0) * (1.0 - smoothstep(0.3, 2.7, p.y)) * 2.4;
}

float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

vec3 sky(vec3 rd){
  float up = clamp(rd.y * 1.5 + 0.12, 0.0, 1.0);
  vec3 c = mix(vec3(1.0, 0.80, 0.52), vec3(0.62, 0.50, 0.85), pow(up, 0.45));
  c = mix(c, vec3(0.20, 0.24, 0.62), smoothstep(0.35, 1.0, up));
  float s = max(dot(rd, SUN), 0.0);
  c += vec3(1.0, 0.78, 0.42) * pow(s, 9.0) * 0.5;
  c += vec3(1.0, 0.92, 0.7) * pow(s, 120.0) * 0.8;
  c += vec3(1.0, 1.0, 0.95) * smoothstep(0.9995, 0.9999, s) * 2.0;
  return c;
}

void main(){
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  vec3 ro = vec3(uMouse.x * 0.9, 2.9 + uMouse.y * 0.5, uZ);
  vec3 rd = normalize(vec3(uv.x + uMouse.x * 0.05, uv.y - 0.13 + uMouse.y * 0.03, 0.95));

  float cosT = dot(rd, SUN);
  float phase = 0.6 + 0.8 * pow(max(cosT, 0.0), 5.0);

  vec3 acc = vec3(0.0);
  float T = 1.0;
  float t = 0.3 + 0.1 * hash(gl_FragCoord.xy);
  for (int i = 0; i < 56; i++) {
    vec3 p = ro + rd * t;
    float dt = 0.16 + t * 0.05;
    float d = dens(p);
    if (d > 0.004) {
      float ld = dens(p + SUN * 0.8) + dens(p + SUN * 2.0);
      float lit = exp(-ld * 1.1);
      vec3 amb = mix(vec3(0.50, 0.46, 0.76), vec3(0.98, 0.80, 0.78), smoothstep(-1.0, 2.5, p.y));
      vec3 c = amb * 0.72 + vec3(1.35, 1.0, 0.62) * lit * phase;
      // distance haze: far clouds melt into the golden horizon
      c = mix(c, vec3(1.0, 0.78, 0.5), smoothstep(8.0, 42.0, t) * 0.7);
      float a = 1.0 - exp(-d * dt * 1.5);
      acc += T * a * c;
      T *= 1.0 - a;
      if (T < 0.03) break;
    }
    t += dt;
    if (t > 46.0) break;
  }

  vec3 col = acc + T * sky(rd);
  col += vec3(1.0, 0.72, 0.4) * exp(-abs(rd.y) * 7.0) * 0.18;
  col = col / (1.0 + col * 0.28);
  col = pow(col, vec3(0.92));
  col += (hash(gl_FragCoord.xy + 7.0) - 0.5) / 255.0; // dither: no banding in the sky
  outColor = vec4(col, 1.0);
}`

function compile(gl, type, src) {
  const sh = gl.createShader(type)
  gl.shaderSource(sh, src)
  gl.compileShader(sh)
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh))
  return sh
}

/** Only fog and clouds: a slow flight over a golden cloud sea. */
export default function Clouds({ onBack, onNext }) {
  const [leaving, setLeaving] = useState(false)
  const rise = () => setLeaving(true)
  const ref = useRef(null)
  const [failed, setFailed] = useState(false) // no WebGL2 / GPU trouble: show the plain sky instead

  useEffect(() => {
    const t = setTimeout(rise, 9000) // the palace comes up out of the clouds
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    if (!leaving) return
    const t = setTimeout(onNext, 1200)
    return () => clearTimeout(t)
  }, [leaving, onNext])

  useEffect(() => {
    const cv = ref.current
    let gl
    try {
      gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' })
      if (!gl || gl.isContextLost()) throw new Error('WebGL2 unavailable')
    } catch {
      setFailed(true)
      return
    }
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let prog
    let uRes, uZ, uWind, uMouse
    try {
    prog = gl.createProgram()
    gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT))
    gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog))
    gl.useProgram(prog)

    const tex = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_3D, tex)
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1)
    gl.texImage3D(gl.TEXTURE_3D, 0, gl.R8, N, N, N, 0, gl.RED, gl.UNSIGNED_BYTE, makeNoise3D())
    gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_WRAP_S, gl.REPEAT)
    gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_WRAP_T, gl.REPEAT)
    gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_WRAP_R, gl.REPEAT)
    gl.uniform1i(gl.getUniformLocation(prog, 'uNoise'), 0)

    uRes = gl.getUniformLocation(prog, 'uRes')
    uZ = gl.getUniformLocation(prog, 'uZ')
    uWind = gl.getUniformLocation(prog, 'uWind')
    uMouse = gl.getUniformLocation(prog, 'uMouse')
    } catch (err) {
      console.warn('Cloud shader unavailable, using the plain sky:', err)
      setFailed(true)
      return
    }
    const lost = (e) => {
      e.preventDefault()
      setFailed(true)
    }
    cv.addEventListener('webglcontextlost', lost)

    // render below full resolution (clouds are soft anyway) and adapt to the machine
    const d = Math.min(window.devicePixelRatio || 1, 1.5)
    let scale = Math.max(0.3, Math.min(0.6, Math.sqrt(520000 / (cv.clientWidth * cv.clientHeight * d * d || 1))))
    const fit = () => {
      cv.width = Math.max(2, Math.floor(cv.clientWidth * d * scale))
      cv.height = Math.max(2, Math.floor(cv.clientHeight * d * scale))
      gl.viewport(0, 0, cv.width, cv.height)
    }
    fit()
    window.addEventListener('resize', fit)

    let mx = 0
    let my = 0
    let sx = 0
    let sy = 0
    const move = (e) => {
      mx = (e.clientX / window.innerWidth - 0.5) * 2
      my = -(e.clientY / window.innerHeight - 0.5) * 2
    }
    window.addEventListener('pointermove', move)

    let z = 0
    let wind = 0
    let last = performance.now()
    let slow = 0
    let frames = 0
    let raf
    const frame = (now) => {
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      const speed = calm ? 0.25 : 1
      z += dt * 1.3 * speed
      wind += dt * 0.0035 * speed
      sx += (mx - sx) * Math.min(1, dt * 2)
      sy += (my - sy) * Math.min(1, dt * 2)
      gl.uniform2f(uRes, cv.width, cv.height)
      gl.uniform1f(uZ, z)
      gl.uniform1f(uWind, wind)
      gl.uniform2f(uMouse, sx, sy)
      gl.drawArrays(gl.TRIANGLES, 0, 3)

      // adaptive quality: if frames take too long, draw fewer pixels
      frames++
      slow += dt > 0.034 ? 1 : 0
      if (frames === 45) {
        if (slow > 18 && scale > 0.32) {
          scale = Math.max(0.32, scale * 0.8)
          fit()
        }
        frames = 0
        slow = 0
      }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    startWind()

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', fit)
      window.removeEventListener('pointermove', move)
      cv.removeEventListener('webglcontextlost', lost)
      stopWind()
    }
  }, [])

  // OK / Enter rises into the palace, Esc or the remote's Back returns to the gate
  useEffect(() => {
    const key = (e) => {
      if (e.key === 'Escape') onBack()
      else if ((e.key === 'Enter' || e.key === ' ') && e.target === document.body) rise()
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [onBack])

  return (
    <div
      className="clouds-page fixed inset-0 cursor-pointer bg-gradient-to-b from-[#3a3a8f] via-[#c9a2c8] to-[#ffd9a0]"
      onPointerDown={rise}
    >
      <canvas ref={ref} aria-label="Golden clouds drifting past" role="img" className={`size-full ${failed ? 'hidden' : ''}`} />
      {failed && <div className="sky-fallback absolute inset-0" aria-hidden="true" />}
      <div className="from-light pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className={`rise-flash pointer-events-none absolute inset-0 ${leaving ? 'on' : ''}`} aria-hidden="true" />
      {!leaving && (
        <p className="plaque gate-hint pointer-events-none absolute bottom-8 left-1/2 -translate-x-1/2 rounded-full px-5 py-2 text-center text-[15px] text-[#ffe9b8]">
          Click to rise into the palace · প্রাসাদে উঠতে ক্লিক করুন
        </p>
      )}
      <button
        type="button"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={onBack}
        className="absolute top-3 left-3 z-10 cursor-pointer rounded-full px-3 py-1.5 text-[14px] max-sm:top-[52px] max-sm:left-2 max-sm:text-[12.5px] text-white/80 opacity-60 transition-opacity [text-shadow:0_1px_4px_rgba(0,0,0,.5)] hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-focus"
      >
        ← Return to the gate · ফিরে যান
      </button>
    </div>
  )
}
