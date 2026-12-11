import { useSyncExternalStore } from 'react'

/* ==========================================================================
   THE HOUSE TRACK
   --------------------------------------------------------------------------
   An original 124 BPM house loop, synthesised live in the browser with the
   Web Audio API. There is no audio file: nothing to license, nothing to
   download, and nothing anybody else owns — the notes below ARE the song.

   · It never starts by itself. Browsers forbid that, and so should we.
     The visitor taps the sound button (components/Party.jsx → MusicToggle).
   · It pauses when the tab is hidden and when the reel player opens.
   · While it plays, `partyClock()` runs off the audio clock, so the lasers,
     mirror ball and equaliser land exactly on the kick.

   To change the tune: edit CHORDS / the step patterns in `scheduleStep`.
   To swap in a real recording instead, replace this module's `start`/`stop`
   with an <audio> element — keep the exported names and nothing else moves.
   ========================================================================== */
export const BPM = 124
const STEP = 60 / BPM / 4 // one 16th note
const BARS = 16 // arrangement length before it loops

// A minor: Am7 · Fmaj7 · C · G  (MIDI note numbers)
const CHORDS = [
  { root: 33, notes: [57, 60, 64, 67] },
  { root: 29, notes: [53, 57, 60, 64] },
  { root: 36, notes: [55, 60, 64, 67] },
  { root: 31, notes: [55, 59, 62, 66] },
]
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12)

let ctx = null
let master = null
let duck = null // everything except the kick runs through this and dips on each kick
let delay = null
let analyser = null
let noise = null
let timer = 0
let nextTime = 0
let step = 0
let originTime = 0 // audio time of step 0
let playing = false
let resumeOnVisible = false
const listeners = new Set()
const emit = () => listeners.forEach((l) => l())

function build() {
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return false
  ctx = new AC({ latencyHint: 'interactive' })

  const comp = ctx.createDynamicsCompressor()
  comp.threshold.value = -14
  comp.ratio.value = 5
  comp.attack.value = 0.004
  comp.release.value = 0.18

  master = ctx.createGain()
  master.gain.value = 0
  analyser = ctx.createAnalyser()
  analyser.fftSize = 256
  analyser.smoothingTimeConstant = 0.72
  comp.connect(master)
  master.connect(analyser)
  master.connect(ctx.destination)

  duck = ctx.createGain()
  duck.connect(comp)

  // tempo-synced echo for the stabs and the arp
  delay = ctx.createDelay(1)
  delay.delayTime.value = STEP * 3
  const fb = ctx.createGain()
  fb.gain.value = 0.36
  const wet = ctx.createGain()
  wet.gain.value = 0.3
  delay.connect(fb)
  fb.connect(delay)
  delay.connect(wet)
  wet.connect(duck)

  // one second of white noise, reused by hats, claps and risers
  noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
  const d = noise.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1

  master._comp = comp
  return true
}

/* ---- voices ------------------------------------------------------------ */
function kick(t) {
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.frequency.setValueAtTime(155, t)
  o.frequency.exponentialRampToValueAtTime(44, t + 0.11)
  g.gain.setValueAtTime(1, t)
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.36)
  o.connect(g).connect(master._comp)
  o.start(t)
  o.stop(t + 0.4)
  // sidechain pump
  duck.gain.cancelScheduledValues(t)
  duck.gain.setValueAtTime(0.32, t)
  duck.gain.linearRampToValueAtTime(1, t + STEP * 3.2)
}

function noiseHit(t, { type, freq, q = 1, gain, decay, dest = duck }) {
  const s = ctx.createBufferSource()
  s.buffer = noise
  const f = ctx.createBiquadFilter()
  f.type = type
  f.frequency.value = freq
  f.Q.value = q
  const g = ctx.createGain()
  g.gain.setValueAtTime(gain, t)
  g.gain.exponentialRampToValueAtTime(0.001, t + decay)
  s.connect(f).connect(g).connect(dest)
  s.start(t, Math.random() * 0.5)
  s.stop(t + decay + 0.02)
}

function tone(t, { type = 'sawtooth', midi, detune = 0, gain, attack = 0.005, decay, cutoff, cutoffEnd, q = 1, dest = duck }) {
  const o = ctx.createOscillator()
  o.type = type
  o.frequency.value = hz(midi)
  o.detune.value = detune
  const f = ctx.createBiquadFilter()
  f.type = 'lowpass'
  f.Q.value = q
  f.frequency.setValueAtTime(cutoff, t)
  if (cutoffEnd) f.frequency.exponentialRampToValueAtTime(cutoffEnd, t + decay)
  const g = ctx.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.linearRampToValueAtTime(gain, t + attack)
  g.gain.exponentialRampToValueAtTime(0.001, t + decay)
  o.connect(f).connect(g).connect(dest)
  o.start(t)
  o.stop(t + decay + 0.03)
  return g
}

function riser(t, dur) {
  const s = ctx.createBufferSource()
  s.buffer = noise
  s.loop = true
  const f = ctx.createBiquadFilter()
  f.type = 'bandpass'
  f.Q.value = 1.4
  f.frequency.setValueAtTime(400, t)
  f.frequency.exponentialRampToValueAtTime(9000, t + dur)
  const g = ctx.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.linearRampToValueAtTime(0.2, t + dur)
  g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.04)
  s.connect(f).connect(g).connect(duck)
  s.start(t)
  s.stop(t + dur + 0.06)
}

/* ---- the arrangement ----------------------------------------------------
   16 bars, looping:  0–3 drums + bass · 4–7 add chords and clap ·
   8–15 everything plus the arp · last two beats: kick drops out, riser. */
const STAB = [0, 3, 6, 10, 12] // which 16ths the chord stabs land on
function scheduleStep(n, t) {
  const bar = Math.floor(n / 16) % BARS
  const s = n % 16
  const chord = CHORDS[bar % 4]
  const fill = bar === BARS - 1 && s >= 8

  if (s % 4 === 0 && !fill) kick(t)
  if (fill && s === 8) riser(t, STEP * 8)

  // hats: bright on the off-beat, ghost 16ths once it gets going
  if (s % 4 === 2) noiseHit(t, { type: 'highpass', freq: 8500, gain: 0.2, decay: 0.07 })
  else if (bar >= 4 && s % 2 === 1) noiseHit(t, { type: 'highpass', freq: 10000, gain: 0.055, decay: 0.03 })

  if (bar >= 4 && s % 8 === 4) {
    noiseHit(t, { type: 'bandpass', freq: 1500, q: 0.9, gain: 0.42, decay: 0.2 })
    noiseHit(t + 0.012, { type: 'bandpass', freq: 2300, q: 1.2, gain: 0.2, decay: 0.12, dest: delay })
  }

  // bass on the off-beats, octave jump at the end of the bar
  if (s % 4 === 2 || s === 15) {
    const m = chord.root + (s === 14 || s === 15 ? 12 : 0)
    tone(t, { type: 'sawtooth', midi: m, gain: 0.34, decay: 0.2, cutoff: 520, cutoffEnd: 130, q: 5 })
    tone(t, { type: 'sine', midi: m, gain: 0.3, decay: 0.22, cutoff: 400 })
  }

  if (bar >= 4 && STAB.includes(s)) {
    for (const [i, m] of chord.notes.entries()) {
      tone(t, { midi: m, detune: i % 2 ? 9 : -9, gain: 0.075, decay: 0.26, cutoff: 3600, cutoffEnd: 500, q: 2 })
      if (i < 2) tone(t, { midi: m, detune: 0, gain: 0.03, decay: 0.2, cutoff: 2600, cutoffEnd: 500, dest: delay })
    }
  }

  // arp: walks the chord up and back an octave above
  if (bar >= 8 && s % 2 === 0) {
    const order = [0, 1, 2, 3, 2, 1, 3, 2]
    const m = chord.notes[order[(s / 2) % 8]] + 12
    tone(t, { type: 'square', midi: m, gain: 0.05, decay: 0.16, cutoff: 4200, cutoffEnd: 900, q: 3 })
    tone(t, { type: 'square', midi: m, gain: 0.035, decay: 0.14, cutoff: 3000, dest: delay })
  }
}

function pump() {
  while (nextTime < ctx.currentTime + 0.14) {
    scheduleStep(step, nextTime)
    step++
    nextTime += STEP
  }
}

/* ---- transport ----------------------------------------------------------- */
function start() {
  if (!ctx && !build()) return
  ctx.resume()
  step = 0
  nextTime = ctx.currentTime + 0.08
  originTime = nextTime
  master.gain.cancelScheduledValues(ctx.currentTime)
  master.gain.setValueAtTime(master.gain.value, ctx.currentTime)
  master.gain.linearRampToValueAtTime(0.62, ctx.currentTime + 0.5)
  clearInterval(timer)
  timer = setInterval(pump, 25)
  pump()
  playing = true
  emit()
}

function stop() {
  if (!ctx) return
  clearInterval(timer)
  const t = ctx.currentTime
  master.gain.cancelScheduledValues(t)
  master.gain.setValueAtTime(master.gain.value, t)
  master.gain.linearRampToValueAtTime(0, t + 0.25)
  playing = false
  emit()
}

export const music = {
  supported: typeof window !== 'undefined' && Boolean(window.AudioContext || window.webkitAudioContext),
  get playing() {
    return playing
  },
  toggle() {
    resumeOnVisible = false
    playing ? stop() : start()
  },
  /** Stop for something that needs the speakers (the reel player), and say whether we were on. */
  pauseFor() {
    const was = playing
    if (was) stop()
    return was
  },
  resume() {
    if (!playing) start()
  },
  /** Fills `out` (Uint8Array, up to 128 bins) with the live spectrum. False when silent. */
  spectrum(out) {
    if (!playing || !analyser) return false
    analyser.getByteFrequencyData(out)
    return true
  },
}

// Timers are throttled in background tabs, which would shred the scheduler.
// Stop cleanly when hidden; pick the night back up when they return.
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && playing) {
      stop()
      resumeOnVisible = true
    } else if (!document.hidden && resumeOnVisible) {
      resumeOnVisible = false
      start()
    }
  })
}

/**
 * Seconds on the party clock. Beat N falls at N * 60 / BPM.
 * Silent: wall time. Playing: the audio clock (minus output latency), so
 * everything visual lands on the kick you actually hear.
 */
export function partyClock() {
  if (playing && ctx) {
    const lag = ctx.outputLatency || ctx.baseLatency || 0
    return Math.max(0, ctx.currentTime - originTime - lag)
  }
  return performance.now() / 1000
}

export function useMusicPlaying() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => playing
  )
}
