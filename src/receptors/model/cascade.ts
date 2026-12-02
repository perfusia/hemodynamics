/**
 * Titrate signaling cascade.
 *
 * A deliberately small kinetic sketch of a G protein-coupled pathway. It is
 * dimensionless and is not fitted to any tissue. Its purpose is to make three
 * structural facts computable: the G protein is a timed switch, each stage
 * amplifies and saturates, and the second messenger level is set by the
 * balance of synthesis and breakdown.
 *
 *   occupied receptor  ->  G protein (GTP on, GTPase off)
 *   active G protein   ->  effector enzyme
 *   effector           ->  second messenger (synthesis vs breakdown)
 *   second messenger   ->  response (saturable)
 */

export interface CascadeParams {
  /** Agonist stimulus at the receptor: occupancy times relative efficacy, 0 to 1. */
  stimulus: number
  /** Receptor density relative to normal (1). Downregulation lowers it. */
  receptors: number
  /** G protein activation rate constant at full stimulus, s^-1. */
  kOn: number
  /** GTP hydrolysis rate constant (the off switch), s^-1. */
  kOff: number
  /** Messenger synthesis rate at full effector activity. */
  kSyn: number
  /** Messenger breakdown rate constant, s^-1 (phosphodiesterase for cAMP). */
  kDeg: number
  /** Basal effector activity with no agonist, 0 to 1. */
  basal: number
  /** Fractional inhibition of the effector by an opposing pathway (Gi on adenylyl cyclase), 0 to 1. */
  inhibition: number
  /** Messenger level giving a half-maximal response. */
  k50: number
  /** Hill slope of the response stage. */
  hill: number
}

export const CASCADE_DEFAULT: CascadeParams = {
  stimulus: 0, receptors: 1, kOn: 4, kOff: 1, kSyn: 5, kDeg: 1, basal: 0.04, inhibition: 0, k50: 1, hill: 1.6,
}

export interface CascadeState {
  /** Fraction of G protein in the GTP-bound state. */
  g: number
  /** Second messenger level. */
  m: number
}

export function effector(g: number, p: CascadeParams): number {
  const drive = Math.min(1, p.basal + (1 - p.basal) * g)
  return drive * (1 - Math.min(Math.max(p.inhibition, 0), 1))
}

export function responseOf(m: number, p: CascadeParams): number {
  if (m <= 0) return 0
  const a = Math.pow(m, p.hill)
  return a / (Math.pow(p.k50, p.hill) + a)
}

/** Steady state of the cascade for a constant stimulus. */
export function steady(p: CascadeParams): CascadeState & { effector: number; response: number } {
  const s = Math.min(Math.max(p.stimulus, 0), 1) * Math.max(p.receptors, 0)
  const on = p.kOn * s
  const g = on / (on + p.kOff)
  const e = effector(g, p)
  const m = (p.kSyn * e) / p.kDeg
  return { g, m, effector: e, response: responseOf(m, p) }
}

/** Advance the cascade by dt seconds (explicit Euler, sub-stepped for stability). */
export function step(s: CascadeState, p: CascadeParams, dt: number): CascadeState {
  const n = Math.max(1, Math.ceil(dt / 0.01))
  const h = dt / n
  let { g, m } = s
  const stim = Math.min(Math.max(p.stimulus, 0), 1) * Math.max(p.receptors, 0)
  for (let i = 0; i < n; i++) {
    g += h * (p.kOn * stim * (1 - g) - p.kOff * g)
    m += h * (p.kSyn * effector(g, p) - p.kDeg * m)
  }
  return { g: Math.min(Math.max(g, 0), 1), m: Math.max(m, 0) }
}
