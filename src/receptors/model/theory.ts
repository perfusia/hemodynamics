/**
 * Titrate receptor theory.
 *
 * Classical occupancy theory (Clark, Gaddum, Schild) and the operational
 * model of agonism (Black & Leff, 1983). Concentrations and dissociation
 * constants share one unit; every other quantity is dimensionless.
 *
 *   [A]   agonist concentration
 *   K_A   agonist equilibrium dissociation constant (affinity = 1 / K_A)
 *   tau   transducer ratio: receptor density times intrinsic efficacy,
 *         divided by the stimulus that gives a half-maximal tissue response
 *   [B]   antagonist concentration, K_B its dissociation constant
 */

/** Fractional occupancy at equilibrium (Hill-Langmuir). */
export function occupancy(a: number, ka: number): number {
  if (a <= 0) return 0
  return a / (a + ka)
}

/** Agonist occupancy in the presence of a competitive antagonist (Gaddum). */
export function occupancyCompetitive(a: number, ka: number, b: number, kb: number): number {
  if (a <= 0) return 0
  return a / (a + ka * (1 + Math.max(b, 0) / kb))
}

/** Antagonist occupancy in the presence of agonist. */
export function antagonistOccupancy(a: number, ka: number, b: number, kb: number): number {
  if (b <= 0) return 0
  return (b / kb) / (1 + a / ka + b / kb)
}

export interface Agonist {
  ka: number
  tau: number
  /** Transducer slope. 1 gives a rectangular hyperbola. */
  n?: number
}

/**
 * Operational model: response as a fraction of the tissue maximum E_m.
 *   E / E_m = tau^n [A]^n / ((K_A + [A])^n + tau^n [A]^n)
 */
export function response(a: number, ag: Agonist): number {
  if (a <= 0 || ag.tau <= 0) return 0
  const n = ag.n ?? 1
  const s = Math.pow(ag.tau * a, n)
  return s / (Math.pow(ag.ka + a, n) + s)
}

/** Maximal response of an agonist as a fraction of the tissue maximum. */
export function emax(ag: Agonist): number {
  const n = ag.n ?? 1
  const t = Math.pow(Math.max(ag.tau, 0), n)
  return t / (1 + t)
}

/** Concentration giving half of the agonist's own maximal response. */
export function ec50(ag: Agonist): number {
  const n = ag.n ?? 1
  return ag.ka / (Math.pow(2 + Math.pow(ag.tau, n), 1 / n) - 1)
}

/** Occupancy at the EC50: how few receptors give a half-maximal response. */
export function occupancyAtEc50(ag: Agonist): number {
  return occupancy(ec50(ag), ag.ka)
}

/**
 * Receptor reserve expressed as the ratio K_A / EC50. A value of 1 means
 * response tracks occupancy; larger values mean spare receptors.
 */
export function reserveRatio(ag: Agonist): number {
  return ag.ka / ec50(ag)
}

/** Response with a competitive antagonist: the curve shifts right by the dose ratio. */
export function responseCompetitive(a: number, ag: Agonist, b: number, kb: number): number {
  return response(a, { ...ag, ka: ag.ka * (1 + Math.max(b, 0) / kb) })
}

/** Schild dose ratio for a competitive antagonist. */
export function doseRatio(b: number, kb: number): number {
  return 1 + Math.max(b, 0) / kb
}

/**
 * Response after a fraction of receptors is irreversibly inactivated
 * (Furchgott): tau scales with the fraction q that remains.
 */
export function responseInactivated(a: number, ag: Agonist, q: number): number {
  return response(a, { ...ag, tau: ag.tau * Math.min(Math.max(q, 0), 1) })
}

/**
 * Two agonists competing for one receptor population (n = 1). Each
 * contributes stimulus in proportion to its occupancy and its own tau, so a
 * partial agonist added to a full agonist lowers the response toward its own
 * ceiling.
 */
export function responseTwo(a: number, ag: Agonist, p: number, pg: Agonist): number {
  const xa = Math.max(a, 0) / ag.ka
  const xp = Math.max(p, 0) / pg.ka
  const stim = ag.tau * xa + pg.tau * xp
  return stim / (1 + xa + xp + stim)
}

/** Occupancies of two ligands competing for one site. */
export function occupancyTwo(a: number, ka: number, p: number, kp: number): { a: number; p: number } {
  const xa = Math.max(a, 0) / ka
  const xp = Math.max(p, 0) / kp
  const d = 1 + xa + xp
  return { a: xa / d, p: xp / d }
}

/** Evenly spaced points on a log10 axis, inclusive. */
export function logspace(lo: number, hi: number, n: number): number[] {
  const out: number[] = []
  for (let i = 0; i < n; i++) out.push(Math.pow(10, lo + ((hi - lo) * i) / (n - 1)))
  return out
}
