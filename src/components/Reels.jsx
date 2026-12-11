import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, Instagram, Play, X } from 'lucide-react'
import { brand, reels, venues } from '../data/site'
import { cx } from '../lib/utils'
import { music } from '../lib/music'
import { SectionHead, VoidButton, useNear } from './ui'

/* ==========================================================================
   REEL PLAYER — Instagram's own embed, in a phone-shaped frame. The video
   itself stays on Instagram (views count there); we only frame it.
   ========================================================================== */
function ReelPlayer({ reel, onClose }) {
  const onKey = useCallback((e) => e.key === 'Escape' && onClose(), [onClose])

  useEffect(() => {
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    window.__lenis?.stop()
    const wasPlaying = music.pauseFor() // the reel has its own sound
    return () => {
      if (wasPlaying) music.resume()
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      window.__lenis?.start()
    }
  }, [onKey])

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={reel.caption}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] grid place-items-center bg-void-000/95 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, y: 30, rotate: -2 }}
        animate={{ scale: 1, y: 0, rotate: 0 }}
        exit={{ scale: 0.92, y: 20 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="relative flex max-h-full w-[min(400px,94vw)] flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="neon-frame relative h-[min(76svh,720px)] w-full overflow-hidden bg-void-100">
          <iframe
            className="h-full w-full bg-white"
            src={`https://www.instagram.com/reel/${reel.code}/embed/`}
            title={reel.caption}
            allow="autoplay; encrypted-media; picture-in-picture; clipboard-write"
            allowFullScreen
            scrolling="no"
          />
        </div>
        <div className="mt-3 flex items-center justify-between gap-3">
          <a
            href={reel.url}
            target="_blank"
            rel="noreferrer noopener"
            className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest2 text-silver transition-colors hover:text-flare"
          >
            <Instagram size={13} /> Open on Instagram <ArrowUpRight size={12} />
          </a>
          <button
            onClick={onClose}
            className="flex items-center gap-2 border border-silver/20 px-4 py-2.5 font-mono text-[10px] uppercase tracking-widest2 text-silver transition-colors hover:border-flare hover:text-flare"
          >
            <X size={13} /> Close
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}

function ReelCard({ reel, index, onOpen, hidden, load }) {
  const [failed, setFailed] = useState(false)
  return (
    <button
      type="button"
      onClick={() => onOpen(reel)}
      tabIndex={hidden ? -1 : 0}
      aria-hidden={hidden || undefined}
      aria-label={`Play reel: ${reel.caption}`}
      data-cursor
      className={cx(
        'reel-card group relative aspect-[9/16] w-[58vw] max-w-[250px] shrink-0 overflow-hidden border border-silver/15 bg-void-200 text-left sm:w-[250px]',
        index % 2 ? 'sm:translate-y-6 sm:rotate-[1.6deg]' : 'sm:-rotate-[1.6deg]'
      )}
    >
      {!failed && load ? (
        <img
          src={reel.poster}
          alt=""
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-110"
        />
      ) : !failed ? null : (
        <span className="absolute inset-0 bg-[radial-gradient(120%_90%_at_30%_10%,rgba(255,90,0,.45),transparent_60%),linear-gradient(160deg,#141419,#050506)]" />
      )}
      <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-void-000 via-void-000/10 to-void-000/30" />
      <span className="pointer-events-none absolute inset-0 bg-flare/0 mix-blend-overlay transition-colors duration-500 group-hover:bg-flare/40" />

      <span className="absolute left-3 top-3 flex items-center gap-1.5 bg-void-000/60 px-2 py-1 font-mono text-[8px] uppercase tracking-widest2 text-silver-hi backdrop-blur">
        <span className="h-1.5 w-1.5 animate-blink rounded-full bg-flare" /> Reel {String(index + 1).padStart(2, '0')}
      </span>

      <span className="absolute left-1/2 top-1/2 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-silver-hi/40 bg-void-000/40 text-silver-hi backdrop-blur transition-all duration-500 group-hover:scale-125 group-hover:border-flare group-hover:bg-flare group-hover:text-void-000">
        <Play size={18} fill="currentColor" />
      </span>

      <span className="absolute inset-x-0 bottom-0 p-4">
        <span className="block font-display text-lg uppercase leading-[0.95] text-silver-hi">
          {reel.caption}
        </span>
        <span className="mt-2 block font-mono text-[9px] uppercase tracking-widest2 text-flare">
          {brand.instagramHandle}
        </span>
      </span>
    </button>
  )
}

/* ==========================================================================
   REELS — the Instagram floor footage, as a strip of phone-shaped cards
   that drifts on its own, stops when you touch or hover it, and can be
   swiped or scrolled by hand at any time.
   ========================================================================== */
export default function Reels() {
  const [open, setOpen] = useState(null)
  const reduce = useReducedMotion()
  const [nearRef, near] = useNear()
  const trackRef = useRef(null)
  const paused = useRef(false)

  useEffect(() => {
    const el = trackRef.current
    if (!el || reduce) return
    let raf
    let visible = false
    let pos = el.scrollLeft
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0.1 })
    io.observe(el)

    const step = () => {
      if (!visible || paused.current) {
        pos = el.scrollLeft // pick up from wherever a hand-scroll left it
      } else {
        const half = el.scrollWidth / 2
        pos += 0.6
        if (pos >= half) pos -= half
        el.scrollLeft = pos
      }
      raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
    }
  }, [reduce])

  const hold = () => (paused.current = true)
  const release = () => (paused.current = false)
  const loop = reduce ? reels : [...reels, ...reels]

  return (
    <section ref={nearRef} id="reels" className="relative scroll-mt-20 overflow-hidden py-20 sm:py-28">
      {/* oversized ghost word behind the strip */}
      <div
        aria-hidden
        data-warp
        className="outline-text pointer-events-none absolute inset-x-0 top-10 select-none whitespace-nowrap text-center font-display text-[26vw] uppercase leading-none"
      >
        On the floor
      </div>

      <div className="shell relative">
        <SectionHead
          eyebrow={`Reels · straight from ${brand.instagramHandle}`}
          title="Proof of life"
          meta={`No stock footage. Every clip here was shot inside a room we filled — ${venues.length} venues, most nights of the week. Tap one to play it.`}
        />
      </div>

      <div
        ref={trackRef}
        onMouseEnter={hold}
        onMouseLeave={release}
        onTouchStart={hold}
        onTouchEnd={() => setTimeout(release, 2500)}
        onFocusCapture={hold}
        onBlurCapture={release}
        className="no-scrollbar relative flex gap-4 overflow-x-auto px-5 pb-10 pt-4 sm:gap-6 sm:px-8"
      >
        {loop.map((r, i) => (
          <ReelCard
            key={`${r.code}-${i}`}
            reel={r}
            index={i % reels.length}
            onOpen={setOpen}
            load={near}
            hidden={i >= reels.length}
          />
        ))}
      </div>

      <div className="shell relative mt-4 flex flex-wrap items-center justify-between gap-4">
        <p className="font-mono text-[10px] uppercase tracking-widest2 text-silver-lo">
          {reels.length} reels · new ones go up the morning after
        </p>
        <VoidButton href={brand.instagram} variant="ghost" size="sm">
          <Instagram size={13} />
          Follow {brand.instagramHandle}
        </VoidButton>
      </div>

      {/* portalled to <body>: inside <main> (z-10) the nav and floating buttons would sit on top of it */}
      {createPortal(
        <AnimatePresence>
          {open && <ReelPlayer reel={open} onClose={() => setOpen(null)} />}
        </AnimatePresence>,
        document.body
      )}
    </section>
  )
}

/* ==========================================================================
   VIBE WALL — two bands of venue photography running against each other,
   with a giant line of type between them. Pure atmosphere; the cards jump
   to the venues section.
   ========================================================================== */
function PhotoBand({ shots, direction, load }) {
  const row = [...shots, ...shots]
  return (
    <div className="hover-pause overflow-hidden" data-warp>
      <div className={cx('marquee-track gap-3', direction === 'l' ? 'animate-wall-l' : 'animate-wall-r')}>
        {row.map((s, i) => (
          <a
            key={i}
            href="#venues"
            tabIndex={-1}
            aria-hidden
            className="group relative block h-[30vw] max-h-[260px] min-h-[150px] w-[44vw] max-w-[390px] shrink-0 overflow-hidden"
          >
            {load && <img
              src={s.src}
              alt=""
              loading="lazy"
              decoding="async"
              onError={(e) => (e.currentTarget.parentElement.style.display = 'none')}
              className="h-full w-full object-cover saturate-[1.15] transition-transform duration-[1.2s] ease-out group-hover:scale-110"
            />}
            <span className="absolute inset-0 bg-gradient-to-t from-void-000/85 via-transparent to-transparent" />
            <span className="absolute bottom-3 left-3 font-display text-base uppercase tracking-wide text-silver-hi sm:text-xl">
              {s.name}
              <span className="ml-2 hidden font-mono text-[9px] tracking-widest2 text-flare sm:inline">{s.area}</span>
            </span>
          </a>
        ))}
      </div>
    </div>
  )
}

export function VibeWall() {
  // the wall tiles are small, so they use the 720px copies in /media/venues/sm/
  const shots = venues.flatMap((v) =>
    (v.images || [v.image]).map((src) => ({
      src: src.replace('/media/venues/', '/media/venues/sm/'),
      name: v.name,
      area: v.area,
    }))
  )
  // interleave so neighbouring tiles are different venues
  const a = shots.filter((_, i) => i % 2 === 0)
  const b = shots.filter((_, i) => i % 2 === 1).reverse()
  const [ref, near] = useNear()
  const words = ['Guestlist', 'Tables', 'Sundowners', 'Afters', 'Birthdays', 'Say Void at the door']

  return (
    <section ref={ref} aria-label="Venue photo wall" className="relative space-y-3 py-10">
      <PhotoBand shots={a} direction="l" load={near} />
      <div className="neon-band overflow-hidden py-2 sm:py-3" aria-hidden>
        <div className="marquee-track animate-marquee-l">
          {[...words, ...words, ...words, ...words].map((w, i) => (
            <span key={i} className="flex shrink-0 items-center font-display text-[clamp(1.5rem,4.5vw,3.2rem)] uppercase leading-none text-void-000">
              <span className="px-5">{w}</span>
              <span className="h-2 w-2 rotate-45 bg-void-000" />
            </span>
          ))}
        </div>
      </div>
      <PhotoBand shots={b} direction="r" load={near} />
    </section>
  )
}
