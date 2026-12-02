import { useEffect, useRef, useState, type RefObject } from 'react'

/**
 * Animation core for the Receptors figures: semantic colors, a frame-stepped
 * state hook, and deterministic pseudo-randomness so scenes need no particle
 * state. Components that draw with these live in kit.tsx.
 */

/** Semantic colors for this product, mapped onto the shared channel tokens. */
export const ROLE = {
  agonist: 'var(--color-flow)',
  antagonist: 'var(--color-art)',
  partial: 'var(--color-pa)',
  gprotein: 'var(--color-load)',
  messenger: 'var(--color-pa)',
  ion: 'var(--color-ven)',
  ink: 'var(--color-ink)',
  ink2: 'var(--color-ink-2)',
  ink3: 'var(--color-ink-3)',
  card: 'var(--color-card)',
  plate: 'var(--color-plate)',
  rule: 'var(--color-rule-2)',
  curve: 'var(--color-curve)',
  grid: 'var(--color-grid-major)',
} as const

export type LigandKind = 'agonist' | 'antagonist' | 'partial'

/* ---------------------------------------------------------------------------
   Time
   ------------------------------------------------------------------------ */

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** True while the element is on screen, so off-screen figures do not animate. */
export function useVisible<T extends Element>(ref: RefObject<T | null>): boolean {
  const [vis, setVis] = useState(true)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const obs = new IntersectionObserver((es) => setVis(es[es.length - 1].isIntersecting), { rootMargin: '120px' })
    obs.observe(el)
    return () => obs.disconnect()
  }, [ref])
  return vis
}

/**
 * Frame-stepped state. `advance` is a pure reducer from (state, dt, t) to the
 * next state and is called about 30 times a second while `running`. With
 * reduced motion the state is advanced once by `settle` seconds and then held,
 * so the figure shows its steady state without movement.
 */
export function useFrame<S>(init: () => S, advance: (s: S, dt: number, t: number) => S, running = true, settle = 12): { state: S; t: number; still: boolean } {
  const [box, setBox] = useState(() => ({ state: init(), t: 0 }))
  const [still] = useState(prefersReducedMotion)
  const fn = useRef(advance)
  useEffect(() => { fn.current = advance })

  useEffect(() => {
    if (still) {
      // No animation: jump to a settled state whenever the inputs change.
      const id = window.setTimeout(() => {
        setBox((b) => {
          let s = b.state
          const n = Math.ceil(settle / 0.05)
          for (let i = 0; i < n; i++) s = fn.current(s, 0.05, b.t + i * 0.05)
          return { state: s, t: b.t }
        })
      }, 0)
      return () => window.clearTimeout(id)
    }
    if (!running) return
    let raf = 0
    let last = performance.now()
    let acc = 0
    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1)
      last = now
      acc += dt
      if (acc >= 1 / 30) {
        const d = acc
        acc = 0
        setBox((b) => ({ state: fn.current(b.state, d, b.t + d), t: b.t + d }))
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [running, still, settle, advance])

  return { state: box.state, t: box.t, still }
}

/** A plain animation clock in seconds. */
export function useClock(running = true): number {
  return useFrame<null>(() => null, (s) => s, running, 0).t
}

/* ---------------------------------------------------------------------------
   Deterministic pseudo-randomness, so a scene needs no particle state.
   ------------------------------------------------------------------------ */

export function rnd(i: number, k = 0): number {
  const x = Math.sin(i * 127.1 + k * 311.7 + 17.13) * 43758.5453
  return x - Math.floor(x)
}

/** Triangle wave in [0, 1]: a particle that bounces between two walls. */
export function bounce(x: number): number {
  const f = x - Math.floor(x)
  return f < 0.5 ? f * 2 : 2 - f * 2
}

/**
 * A two-state entity that is resampled every `dwell` seconds and is "on" with
 * probability p. Its time average is p, so a field of them shows an occupancy
 * the way a membrane does: as a fraction of individual receptors.
 */
export function telegraph(i: number, t: number, p: number, dwell = 1.4, salt = 0): boolean {
  const d = dwell * (0.6 + 0.8 * rnd(i, 5 + salt))
  const slot = Math.floor(t / d + rnd(i, 9 + salt) * 10)
  return rnd(i * 31 + slot, 3 + salt) < p
}

/** As telegraph, but returns the raw uniform draw so several states can share it. */
export function draw(i: number, t: number, dwell = 1.4, salt = 0): number {
  const d = dwell * (0.6 + 0.8 * rnd(i, 5 + salt))
  const slot = Math.floor(t / d + rnd(i, 9 + salt) * 10)
  return rnd(i * 31 + slot, 3 + salt)
}

/** Move a value toward a target with a time constant (for use inside advance()). */
export function ease(v: number, target: number, dt: number, tau = 0.25): number {
  return v + (target - v) * (1 - Math.exp(-dt / tau))
}

/** State of each receptor in a field at time t (pure, so callers can count). */
export function fieldStates(n: number, t: number, rhoA: number, rhoB: number, pActive: number, seed = 0): { bound: 'a' | 'b' | null; active: boolean }[] {
  const out: { bound: 'a' | 'b' | null; active: boolean }[] = []
  for (let i = 0; i < n; i++) {
    const u = draw(i + seed * 101, t, 1.5)
    const bound = u < rhoA ? 'a' : u < rhoA + rhoB ? 'b' : null
    const active = bound === 'a' && rnd(i * 17 + Math.floor(t / 0.9 + rnd(i, 21) * 7), 8 + seed) < pActive
    out.push({ bound, active })
  }
  return out
}


/** Log10 of concentration (relative to K_A) mapped to a 0 to 1 bath density for the drawings. */
export function bathLevel(logA: number, lo = -2.5, hi = 2): number {
  return Math.max(0.04, Math.min(1, (logA - lo) / (hi - lo)))
}

/** Format a log10 fold-concentration as a plain multiple: 0.03, 1.00, 32, 1,000. */
export function fmtFold(logA: number): string {
  const v = Math.pow(10, logA)
  if (v < 0.1) return v.toFixed(3)
  if (v < 10) return v.toFixed(2)
  if (v < 100) return v.toFixed(1)
  return Math.round(v).toLocaleString('en-US')
}
