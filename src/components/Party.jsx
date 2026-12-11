import { useEffect, useMemo, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { MessageCircle, Volume2, VolumeX } from 'lucide-react'
import { cx, waLink } from '../lib/utils'
import { BPM, music, partyClock, useMusicPlaying } from '../lib/music'
import { VoidButton } from './ui'

/* ==========================================================================
   PARTY LAYER
   Everything loud lives here: the laser rig and mirror ball over the hero,
   the equaliser, the cursor trail and confetti, the LED dance floor.

   Two rules keep it usable:
     1. Nothing flashes the whole screen. Lights sweep and pulse; they never
        strobe. (Photosensitivity is a real thing in a nightlife audience.)
     2. `prefers-reduced-motion` switches every one of these off.
   Everything is timed off one clock at 124 BPM so the page moves together.
   ========================================================================== */
export const NEON = ['#ff2bd6', '#19f0ff', '#ff5a00', '#9b5cff', '#b6ff3c', '#ffe23c']
const beatAt = (t) => {
  const b = (t * BPM) / 60
  return { n: Math.floor(b), pulse: Math.exp(-(b % 1) * 4) } // 1 on the beat, decaying
}

/* A soft round glow, drawn once per colour and stamped with drawImage —
   far cheaper than shadowBlur or a fresh radial gradient per particle. */
const spriteCache = {}
function glowSprite(color) {
  if (spriteCache[color]) return spriteCache[color]
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  grad.addColorStop(0, '#ffffff')
  grad.addColorStop(0.18, color)
  grad.addColorStop(1, 'rgba(0,0,0,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 64, 64)
  spriteCache[color] = c
  return c
}

function useCanvasLoop(ref, draw, { reduce, fullscreen = false, maxDpr = 2 } = {}) {
  useEffect(() => {
    if (reduce) return
    const cv = ref.current
    if (!cv) return
    const ctx = cv.getContext('2d')
    const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 2, maxDpr)
    let w = 0
    let h = 0
    let raf
    let visible = true

    const resize = () => {
      w = fullscreen ? window.innerWidth : cv.offsetWidth
      h = fullscreen ? window.innerHeight : cv.offsetHeight
      cv.width = Math.round(w * dpr)
      cv.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(cv)

    const loop = () => {
      // one shared clock for every canvas — the audio clock while the track plays
      if (visible && !document.hidden && cv.offsetParent !== null) draw(ctx, w, h, partyClock())
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      window.removeEventListener('resize', resize)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce])
}

/* ==========================================================================
   LASERS + MIRROR BALL — the hero's lighting rig.
   Three rigs fan beams down across the room and sweep; a mirror ball hangs
   top-centre and throws coloured spots that drift across everything.
   ========================================================================== */
export function Lasers() {
  const ref = useRef(null)
  const reduce = useReducedMotion()

  const scene = useMemo(() => {
    const small = typeof window !== 'undefined' && window.innerWidth < 768
    return {
      small,
      rigs: [
        { x: 0.04, y: -0.04, base: Math.PI * 0.36, hue: 0 },
        { x: 0.5, y: -0.06, base: Math.PI * 0.5, hue: 1 },
        { x: 0.96, y: -0.04, base: Math.PI * 0.64, hue: 3 },
      ],
      beams: small ? 3 : 5,
      spots: Array.from({ length: small ? 12 : 30 }, (_, i) => ({
        seed: Math.random(),
        y: 0.12 + Math.random() * 0.85,
        v: (Math.random() * 0.03 + 0.012) * (i % 2 ? 1 : -1),
        r: Math.random() * 26 + 12,
        c: NEON[i % NEON.length],
      })),
    }
  }, [])

  useCanvasLoop(
    ref,
    (ctx, w, h, t) => {
      const { n, pulse } = beatAt(t)
      ctx.clearRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'lighter'

      // --- beams ---------------------------------------------------------
      const len = Math.hypot(w, h) * 1.1
      scene.rigs.forEach((rig, ri) => {
        const ox = rig.x * w
        const oy = rig.y * h
        // each rig changes colour every 8 beats, offset from its neighbours
        const color = NEON[(rig.hue + Math.floor((n + ri * 3) / 8)) % NEON.length]
        for (let i = 0; i < scene.beams; i++) {
          const k = i - (scene.beams - 1) / 2
          const sweep = Math.sin(t * (0.55 + ri * 0.13) + ri * 2.1) * 0.42
          const scissor = Math.sin(t * 1.1 + ri) * 0.5 + 0.9
          const a = rig.base + sweep + k * 0.085 * scissor
          const dx = Math.cos(a)
          const dy = Math.sin(a)
          const half = 0.02 + pulse * 0.012
          const ex1 = ox + Math.cos(a - half) * len
          const ey1 = oy + Math.sin(a - half) * len
          const ex2 = ox + Math.cos(a + half) * len
          const ey2 = oy + Math.sin(a + half) * len
          const grad = ctx.createLinearGradient(ox, oy, ox + dx * len * 0.85, oy + dy * len * 0.85)
          grad.addColorStop(0, color)
          grad.addColorStop(1, 'rgba(0,0,0,0)')
          ctx.globalAlpha = (0.24 + pulse * 0.22) * (i % 2 ? 0.7 : 1)
          ctx.fillStyle = grad
          ctx.beginPath()
          ctx.moveTo(ox, oy)
          ctx.lineTo(ex1, ey1)
          ctx.lineTo(ex2, ey2)
          ctx.closePath()
          ctx.fill()
          // bright core line
          ctx.globalAlpha = 0.55 + pulse * 0.4
          ctx.strokeStyle = grad
          ctx.lineWidth = 2
          ctx.beginPath()
          ctx.moveTo(ox, oy)
          ctx.lineTo(ox + dx * len, oy + dy * len)
          ctx.stroke()
        }
      })

      // --- mirror-ball light spots ---------------------------------------
      for (const s of scene.spots) {
        const x = ((((s.seed + t * s.v) % 1.3) + 1.3) % 1.3 - 0.15) * w
        const y = s.y * h + Math.sin(t * 0.7 + s.seed * 20) * 26
        const r = s.r * (1 + pulse * 0.25)
        ctx.globalAlpha = 0.28 + pulse * 0.2
        ctx.drawImage(glowSprite(s.c), x - r * 1.6, y - r, r * 3.2, r * 2)
      }

      // --- the mirror ball itself ----------------------------------------
      ctx.globalCompositeOperation = 'source-over'
      const R = scene.small ? 26 : 44
      const cx = w * 0.5
      const cy = (scene.small ? 118 : 132) + Math.sin(t * 0.8) * 3
      ctx.globalAlpha = 0.5
      ctx.strokeStyle = '#8a929c'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(cx, 0)
      ctx.lineTo(cx, cy - R)
      ctx.stroke()

      ctx.globalAlpha = 1
      const body = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R)
      body.addColorStop(0, '#5a616b')
      body.addColorStop(1, '#0c0c0f')
      ctx.fillStyle = body
      ctx.beginPath()
      ctx.arc(cx, cy, R, 0, Math.PI * 2)
      ctx.fill()

      const rot = t * 0.6
      const rows = scene.small ? 7 : 9
      const cols = scene.small ? 14 : 18
      for (let j = 0; j < rows; j++) {
        const lat = ((j + 0.5) / rows - 0.5) * Math.PI
        const ry = Math.sin(lat) * R
        const rr = Math.cos(lat) * R
        for (let i = 0; i < cols; i++) {
          const lon = (i / cols) * Math.PI * 2 + rot
          const z = Math.cos(lon)
          if (z <= 0.05) continue
          const x = cx + Math.sin(lon) * rr
          const tw = ((Math.PI * 2 * rr) / cols) * z * 0.8
          const th = ((Math.PI * R) / rows) * 0.78
          const glint = Math.pow(Math.max(0, Math.sin(i * 2.3 + j * 1.7 + t * 2.4)), 10)
          ctx.globalAlpha = 0.22 + z * 0.3 + glint * 0.5
          ctx.fillStyle = glint > 0.3 ? NEON[(i + j + n) % NEON.length] : '#bcc3cb'
          ctx.fillRect(x - tw / 2, cy + ry - th / 2, tw, th)
        }
      }
      // halo
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.25 + pulse * 0.3
      const halo = glowSprite(NEON[Math.floor(n / 4) % NEON.length])
      ctx.drawImage(halo, cx - R * 2.4, cy - R * 2.4, R * 4.8, R * 4.8)
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
    },
    // beams are soft by nature — a 1x buffer looks the same and costs a quarter of the pixels on retina
    { reduce, maxDpr: 1.25 }
  )

  if (reduce) return null
  return (
    <canvas
      ref={ref}
      aria-hidden
      className="fx-heavy pointer-events-none absolute inset-0 h-full w-full mix-blend-screen"
    />
  )
}

/* ==========================================================================
   EQUALISER — a spectrum strip. There is no audio on the page; the bars
   are driven by the same 124 BPM clock as the lights, so it reads as music
   without auto-playing anything at anyone.
   ========================================================================== */
export function Equalizer({ className = '', height = 64 }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const levels = useRef([])
  const bins = useMemo(() => new Uint8Array(128), [])

  useCanvasLoop(
    ref,
    (ctx, w, h, t) => {
      const { pulse } = beatAt(t)
      const step = w < 640 ? 7 : 9
      const count = Math.ceil(w / step)
      const lv = levels.current
      const live = music.spectrum(bins)
      ctx.clearRect(0, 0, w, h)
      for (let i = 0; i < count; i++) {
        const x = i / count
        // with the track on: the real spectrum, mirrored so the bass sits in the middle
        const bin = Math.floor(Math.pow(Math.abs(x - 0.5) * 2, 1.4) * 84)
        const target = live
          ? Math.pow(bins[bin] / 255, 1.5) * (1 - Math.abs(x - 0.5) * 0.5) + 0.03
          : (0.12 +
            0.88 *
              Math.abs(Math.sin(i * 0.37 + t * 2.3) * Math.sin(i * 0.113 - t * 1.4) * Math.cos(i * 0.05 + t * 0.6))) *
          (0.45 + 0.55 * pulse) *
          (0.55 + 0.45 * Math.sin(x * Math.PI)) // taller in the middle
        lv[i] = (lv[i] ?? 0) + (target - (lv[i] ?? 0)) * (target > (lv[i] ?? 0) ? 0.5 : 0.12)
        const bh = Math.max(2, lv[i] * h)
        const hue = 320 - x * 300 + t * 20 // magenta → orange → lime → cyan, drifting
        ctx.fillStyle = `hsl(${hue} 100% 60%)`
        ctx.globalAlpha = 0.85
        ctx.fillRect(i * step, h - bh, step - 3, bh)
        ctx.globalAlpha = 1
        ctx.fillStyle = '#fff'
        ctx.fillRect(i * step, h - bh - 3, step - 3, 1.5) // peak cap
      }
    },
    { reduce }
  )

  if (reduce) return null
  return (
    <canvas
      ref={ref}
      aria-hidden
      style={{ height }}
      className={`pointer-events-none block w-full ${className}`}
    />
  )
}

/* ==========================================================================
   PARTY FX — one fixed canvas over the whole page.
     · a neon ribbon that follows the cursor
     · a confetti-and-spark burst wherever you click or tap
     · two confetti cannons from the bottom corners when the site opens
   The loop only runs while something is on screen, so it idles at zero cost.
   ========================================================================== */
export function PartyFX({ ready }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const api = useRef(null)

  useEffect(() => {
    if (reduce) return
    const cv = ref.current
    const ctx = cv.getContext('2d')
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    const small = window.innerWidth < 768
    let w = 0
    let h = 0
    let raf = 0
    let last = performance.now()
    const trail = []
    const parts = []

    const resize = () => {
      w = window.innerWidth
      h = window.innerHeight
      cv.width = Math.round(w * dpr)
      cv.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()

    const burst = (x, y, count = 40, { angle = null, spread = Math.PI * 2, power = 9 } = {}) => {
      if (parts.length > 500) return
      for (let i = 0; i < count; i++) {
        const a = angle === null ? Math.random() * Math.PI * 2 : angle + (Math.random() - 0.5) * spread
        const v = power * (0.35 + Math.random() * 0.9)
        const confetti = Math.random() > 0.45
        parts.push({
          x,
          y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v,
          life: 1,
          decay: confetti ? 0.008 + Math.random() * 0.006 : 0.02 + Math.random() * 0.02,
          c: NEON[(Math.random() * NEON.length) | 0],
          confetti,
          s: confetti ? 4 + Math.random() * 5 : 10 + Math.random() * 14,
          rot: Math.random() * 6.28,
          vr: (Math.random() - 0.5) * 0.4,
        })
      }
      kick()
    }

    const draw = (now) => {
      const dt = Math.min(2.5, (now - last) / 16.67)
      last = now
      ctx.clearRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'lighter'

      // ribbon
      for (let i = trail.length - 1; i >= 0; i--) {
        trail[i].life -= 0.045 * dt
        if (trail[i].life <= 0) trail.splice(i, 1)
      }
      if (trail.length > 1) {
        ctx.lineCap = 'round'
        for (let i = 1; i < trail.length; i++) {
          const a = trail[i - 1]
          const b = trail[i]
          ctx.strokeStyle = `hsl(${b.hue} 100% 60%)`
          ctx.globalAlpha = b.life * 0.35
          ctx.lineWidth = 14 * b.life
          ctx.beginPath()
          ctx.moveTo(a.x, a.y)
          ctx.lineTo(b.x, b.y)
          ctx.stroke()
          ctx.strokeStyle = '#fff'
          ctx.globalAlpha = b.life * 0.8
          ctx.lineWidth = 2 * b.life
          ctx.stroke()
        }
      }

      // particles
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i]
        p.vy += (p.confetti ? 0.22 : 0.08) * dt
        p.vx *= 1 - 0.02 * dt
        p.vy *= 1 - 0.012 * dt
        p.x += p.vx * dt
        p.y += p.vy * dt
        p.rot += p.vr * dt
        p.life -= p.decay * dt
        if (p.life <= 0 || p.y > h + 40) {
          parts.splice(i, 1)
          continue
        }
        if (p.confetti) {
          ctx.save()
          ctx.translate(p.x, p.y)
          ctx.rotate(p.rot)
          ctx.globalAlpha = Math.min(1, p.life * 1.6)
          ctx.fillStyle = p.c
          ctx.fillRect(-p.s / 2, (-p.s / 2) * Math.cos(p.rot * 2.2), p.s, p.s * 0.6 * Math.abs(Math.cos(p.rot * 2.2)) + 1)
          ctx.restore()
        } else {
          const s = p.s * p.life
          ctx.globalAlpha = p.life
          ctx.drawImage(glowSprite(p.c), p.x - s, p.y - s, s * 2, s * 2)
        }
      }
      ctx.globalAlpha = 1

      raf = trail.length || parts.length ? requestAnimationFrame(draw) : 0
    }
    const kick = () => {
      if (!raf) {
        last = performance.now()
        raf = requestAnimationFrame(draw)
      }
    }

    let hue = 300
    const onMove = (e) => {
      if (e.pointerType !== 'mouse' || document.documentElement.classList.contains('lite')) return
      hue = (hue + 4) % 360
      trail.push({ x: e.clientX, y: e.clientY, life: 1, hue })
      if (trail.length > 40) trail.shift()
      kick()
    }
    const onDown = (e) =>
      burst(e.clientX, e.clientY, small || document.documentElement.classList.contains('lite') ? 18 : 44)

    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })

    api.current = {
      cannons: () => {
        const n = small ? 50 : 110
        burst(0, h, n, { angle: -Math.PI * 0.3, spread: 0.7, power: small ? 15 : 22 })
        burst(w, h, n, { angle: -Math.PI * 0.7, spread: 0.7, power: small ? 15 : 22 })
      },
    }

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      api.current = null
    }
  }, [reduce])

  // doors open → cannons
  useEffect(() => {
    if (!ready || reduce) return
    const id = setTimeout(() => api.current?.cannons(), 500)
    return () => clearTimeout(id)
  }, [ready, reduce])

  if (reduce) return null
  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[90] h-full w-full mix-blend-screen"
    />
  )
}

/* ==========================================================================
   SCROLL WARP — anything marked `data-warp` leans into the scroll, harder
   the faster you go, and springs back when you stop.
   ========================================================================== */
export function useScrollWarp() {
  const reduce = useReducedMotion()
  useEffect(() => {
    if (reduce) return
    let raf
    let s = 0
    let lastY = window.scrollY
    let els = []
    let tick = 0
    const loop = () => {
      if (tick++ % 60 === 0) els = [...document.querySelectorAll('[data-warp]')]
      const y = window.scrollY
      const v = window.__lenis?.velocity ?? y - lastY
      lastY = y
      const target = Math.max(-7, Math.min(7, v * 0.22))
      const next = s + (target - s) * 0.12
      if (Math.abs(next - s) > 0.005 || Math.abs(next) > 0.01) {
        s = Math.abs(next) < 0.01 ? 0 : next
        for (const el of els) el.style.transform = s ? `skewX(${-s}deg)` : ''
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [reduce])
}

/* ==========================================================================
   DANCE FLOOR — an LED floor in perspective under a neon sign, as the
   run-up to the booking form.
   ========================================================================== */
export function DanceFloor() {
  const tiles = useMemo(
    () =>
      Array.from({ length: 16 * 9 }, () => ({
        c: NEON[(Math.random() * NEON.length) | 0],
        d: (1.4 + Math.random() * 2.6).toFixed(2),
        delay: (-Math.random() * 4).toFixed(2),
      })),
    []
  )

  return (
    <section
      aria-label="See you on the floor"
      className="relative isolate overflow-hidden bg-void-000 pt-20 sm:pt-28"
    >
      <div className="shell relative z-10 text-center">
        <p className="eyebrow mb-6 !text-silver">Doors · Guestlist · Tables</p>
        <h2 className="font-display uppercase leading-[0.9]">
          <span className="neon-sign block text-[clamp(2.6rem,11vw,8.5rem)]" style={{ '--n': '#ff2bd6' }}>
            See you
          </span>
          <span
            className="neon-sign neon-sign-late block text-[clamp(2.6rem,11vw,8.5rem)]"
            style={{ '--n': '#19f0ff' }}
          >
            on the floor
          </span>
        </h2>
        <div className="mt-10 flex justify-center">
          <VoidButton
            href={waLink('Hi Team Void — put me on the list. Date: , Headcount: , Venue: ')}
            size="lg"
          >
            <MessageCircle size={15} strokeWidth={2.5} />
            Put me on the list
          </VoidButton>
        </div>
      </div>

      {/* the floor */}
      <div aria-hidden className="floor-stage relative mt-6 h-[38vh] min-h-[230px] sm:h-[46vh]">
        <div className="floor-grid">
          {tiles.map((t, i) => (
            <span
              key={i}
              style={{ '--c': t.c, animationDuration: `${t.d}s`, animationDelay: `${t.delay}s` }}
            />
          ))}
        </div>
        <div className="pointer-events-none absolute inset-x-0 top-0 h-2/3 bg-gradient-to-b from-void-000 via-void-000/70 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-void-000 to-transparent" />
      </div>
    </section>
  )
}

/* ==========================================================================
   SOUND BUTTON — starts and stops the house track (lib/music.js).
   Sits bottom-left, opposite the WhatsApp button. Until the first tap it
   wears a "Tap for sound" label; after that it is just the icon and bars.
   ========================================================================== */
export function MusicToggle({ ready }) {
  const playing = useMusicPlaying()
  const [touched, setTouched] = useState(false)
  if (!music.supported) return null

  return (
    <button
      type="button"
      onClick={() => {
        setTouched(true)
        music.toggle()
      }}
      aria-pressed={playing}
      aria-label={playing ? 'Turn the music off' : 'Turn the music on'}
      className={cx(
        'sound-btn fixed bottom-5 left-5 z-[85] flex h-12 items-center gap-3 border bg-void-000/80 px-3.5 font-mono text-[10px] uppercase tracking-widest2 backdrop-blur transition-all duration-500 sm:bottom-8 sm:left-8',
        playing ? 'border-[var(--neon-cyan)] text-[var(--neon-cyan)]' : 'border-silver/25 text-silver hover:border-flare hover:text-flare',
        ready ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0',
        !touched && 'sound-btn-invite'
      )}
    >
      {playing ? <Volume2 size={16} /> : <VolumeX size={16} />}
      <span className={cx('flex h-4 items-end gap-[3px]', playing ? 'bars-on' : 'bars-off')} aria-hidden>
        <i /><i /><i /><i />
      </span>
      {!touched && <span>Tap for sound</span>}
    </button>
  )
}

/* ==========================================================================
   FRAME-RATE GOVERNOR — the page has to stay usable on a four-year-old
   phone. Once the site is open we count real frames; if the device cannot
   hold ~30 fps, `html.lite` switches off the expensive layers (lasers,
   film grain, cursor ribbon, glows on the dance floor) and leaves the rest.
   A device that is fine never sees any difference.
   ========================================================================== */
export function usePerfGovernor(ready) {
  useEffect(() => {
    if (!ready) return
    const root = document.documentElement
    // known-weak hardware skips straight to lite
    const weak =
      navigator.connection?.saveData || (navigator.deviceMemory && navigator.deviceMemory <= 2) ||
      (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2)
    if (weak) {
      root.classList.add('lite')
      return
    }
    let raf
    let frames = 0
    let slow = 0
    let windows = 0
    let t0 = 0
    const startAt = performance.now() + 2500 // let the entrance animation finish first
    const loop = (now) => {
      if (now >= startAt && !document.hidden) {
        if (!t0) t0 = now
        frames++
        if (now - t0 >= 2000) {
          const fps = (frames * 1000) / (now - t0)
          slow = fps < 30 ? slow + 1 : 0
          windows++
          frames = 0
          t0 = now
          if (slow >= 2) {
            root.classList.add('lite')
            return
          }
          if (windows >= 6) return // 12 seconds of good frames: leave everything on
        }
      } else {
        frames = 0
        t0 = 0
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [ready])
}
