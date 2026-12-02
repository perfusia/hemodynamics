/**
 * Titrate ligand-gated ion channels.
 *
 * Three groups of relations, all standard:
 *
 *   1. Equilibrium potentials (Nernst) and the resting potential of a
 *      multi-ion membrane (Goldman-Hodgkin-Katz). Concentrations are in
 *      mmol/L, potentials in mV.
 *   2. Gating of the GABA-A receptor, treated as a two-state channel whose
 *      open probability is set by an opening frequency and a mean open time.
 *      Benzodiazepines raise the first, barbiturates the second, which is how
 *      two drug classes reach the same open probability by different routes.
 *   3. Occupancy at the neuromuscular junction, where the twitch depends on
 *      the free receptor fraction through a steep threshold: the margin of
 *      safety.
 *
 * Gating parameters are dimensionless teaching values, not measured rates.
 */

/** RT/F in mV at 37 degrees C. */
export const RT_F = ((8.314462618 * 310.15) / 96485.332) * 1000

/**
 * Nernst equilibrium potential in mV.
 *
 *   E = (RT / zF) ln([out] / [in])
 *
 * For an anion such as chloride, z is negative, which inverts the ratio.
 */
export function nernst(outside: number, inside: number, z: number, rtf = RT_F): number {
  if (outside <= 0 || inside <= 0 || z === 0) return NaN
  return (rtf / z) * Math.log(outside / inside)
}

export interface GhkIons {
  kOut: number; kIn: number
  naOut: number; naIn: number
  clOut: number; clIn: number
  /** Relative permeabilities, normalized however the caller likes. */
  pK: number; pNa: number; pCl: number
}

/**
 * Goldman-Hodgkin-Katz voltage equation. Chloride enters with its
 * concentrations reversed, because it carries negative charge.
 */
export function ghk(i: GhkIons, rtf = RT_F): number {
  const num = i.pK * i.kOut + i.pNa * i.naOut + i.pCl * i.clIn
  const den = i.pK * i.kIn + i.pNa * i.naIn + i.pCl * i.clOut
  if (num <= 0 || den <= 0) return NaN
  return rtf * Math.log(num / den)
}

/* ==========================================================================
   GABA-A gating
   ======================================================================== */

export interface GabaParams {
  /** GABA concentration relative to its EC50. */
  gaba: number
  /** Hill coefficient for GABA across its two binding sites. */
  hill?: number
  /**
   * Benzodiazepine effect: the fold increase in GABA's apparent potency.
   *
   * At the single-channel level a benzodiazepine raises the frequency of
   * openings, and it does so by making a given concentration of GABA act like
   * a larger one. Applying it to GABA's potency rather than to the output is
   * what gives the ceiling: at saturating GABA the channel is already opening
   * as often as GABA can make it, so there is nothing left to potentiate, and
   * the modulated curve meets the unmodulated one at the top.
   */
  freqFold?: number
  /** Barbiturate effect: multiplies mean open time. */
  timeFold?: number
  /**
   * Direct gating, 0 to 1: openings with no GABA bound. Barbiturates and
   * propofol do this at high concentration; benzodiazepines do not, which is
   * the structural reason their dose-response curve has a ceiling.
   */
  direct?: number
}

/**
 * Fraction of maximal opening frequency produced by GABA occupancy alone.
 *
 * A benzodiazepine enters here, as a leftward shift of GABA's own curve, so it
 * cannot raise the maximum.
 */
export function gabaDrive(p: GabaParams): number {
  const n = p.hill ?? 1.5
  const g = Math.max(p.gaba, 0) * Math.max(p.freqFold ?? 1, 0)
  if (g === 0) return 0
  const a = Math.pow(g, n)
  return a / (1 + a)
}

/**
 * Relative opening frequency and mean open time.
 *
 * Frequency comes from GABA occupancy, already potentiated by any
 * benzodiazepine, plus any directly gated openings. Mean open time is scaled
 * by a barbiturate, which is why a barbiturate alone can raise the maximum.
 *
 * BASE_TIME sets the maximal open probability GABA can reach on its own, near
 * 0.7, which is the right order for this receptor.
 */
export const BASE_TIME = 2.4

export function gatingTerms(p: GabaParams): { freq: number; time: number } {
  const direct = Math.min(Math.max(p.direct ?? 0, 0), 1)
  return {
    freq: gabaDrive(p) + direct,
    time: BASE_TIME * (p.timeFold ?? 1),
  }
}

/**
 * Open probability of the channel.
 *
 *   P_open = f·t / (1 + f·t)
 *
 * Writing it as a product keeps P_open in [0, 1] and makes the two mechanisms
 * symmetric: doubling the opening frequency and doubling the mean open time
 * change the product identically, so a benzodiazepine and a barbiturate can
 * arrive at the same P_open by different routes.
 */
export function openProbability(p: GabaParams): number {
  const { freq, time } = gatingTerms(p)
  const x = freq * time
  return x / (1 + x)
}

/**
 * Chloride current through the open channel, as conductance times driving
 * force, in arbitrary units. Positive is outward current, carried by chloride
 * entering the cell, which hyperpolarizes. The sign of (Vm - E_Cl) decides
 * whether opening a chloride channel inhibits or excites.
 */
export function chlorideCurrent(vm: number, eCl: number, pOpen: number, gMax = 1): number {
  return gMax * pOpen * (vm - eCl)
}

/* ==========================================================================
   NMDA receptor
   ======================================================================== */

export interface NmdaParams {
  /** Glutamate concentration relative to its EC50. */
  glutamate: number
  /** Glycine or D-serine co-agonist, relative to its EC50. */
  glycine: number
  /** Extracellular magnesium, mmol/L. */
  mg: number
  /** Membrane potential, mV. */
  vm: number
  /** Fraction of channels occluded by an open-channel blocker such as ketamine. */
  ketamineBlock?: number
}

/**
 * Relief of the magnesium block, in the form used by Jahr and Stevens:
 *
 *   f(V) = 1 / (1 + ([Mg] / K)·exp(-V / V0))
 *
 * The block is voltage dependent because the ion sits in the pore and is
 * driven out of it by depolarization.
 */
export function mgRelief(mg: number, vm: number, k = 3.57, v0 = 16.13): number {
  if (mg <= 0) return 1
  return 1 / (1 + (mg / k) * Math.exp(-vm / v0))
}

/**
 * Fraction of receptors with both agonist sites occupied. Two glutamate and
 * two glycine sites must be filled, so each term is squared and the channel
 * needs both ligands: neither alone will open it.
 */
export function nmdaOccupancy(p: NmdaParams): number {
  const g = Math.max(p.glutamate, 0)
  const y = Math.max(p.glycine, 0)
  const og = (g / (1 + g)) ** 2
  const oy = (y / (1 + y)) ** 2
  return og * oy
}

/** Open probability: both sites occupied, magnesium relieved, not occluded. */
export function nmdaOpen(p: NmdaParams): number {
  const free = 1 - Math.min(Math.max(p.ketamineBlock ?? 0, 0), 1)
  return nmdaOccupancy(p) * mgRelief(p.mg, p.vm) * free
}

/**
 * Current through the receptor, in arbitrary units. The reversal potential is
 * near 0 mV, so current is inward at rest. Multiplying the linear driving
 * force by the voltage-dependent relief produces the region of negative slope
 * conductance, which runs up to about -25 mV where the current peaks.
 */
export function nmdaCurrent(p: NmdaParams, gMax = 1, erev = 0): number {
  return gMax * nmdaOpen(p) * (p.vm - erev)
}

/**
 * Steady-state fraction of channels occluded by an open-channel blocker.
 * Block requires the channel to be open, so it accumulates only with
 * activity. This is use dependence, and it is why ketamine's block deepens
 * with repeated or sustained agonist exposure and spares quiet synapses.
 *
 * Named for what it models rather than for the property it shows, because a
 * `use` prefix would read as a React hook.
 */
export function openChannelBlock(drug: number, kd: number, openFraction: number): number {
  const d = Math.max(drug, 0)
  if (d === 0 || openFraction <= 0) return 0
  return (d / (d + kd)) * Math.min(Math.max(openFraction, 0), 1)
}

/* ==========================================================================
   Neuromuscular junction
   ======================================================================== */

export interface NmjParams {
  /** Non-depolarizing blocker concentration relative to its K_B. */
  blocker: number
  /**
   * Receptor pool relative to normal. Upregulation of extrajunctional
   * receptors after burn, denervation, or prolonged immobility raises it.
   */
  receptors?: number
  /**
   * Free receptor fraction giving a half-maximal twitch. Small, because the
   * endplate potential has a large safety factor.
   */
  free50?: number
  /** Steepness of the twitch relation in free receptor fraction. */
  steep?: number
}

export const NMJ_DEFAULT = { receptors: 1, free50: 0.15, steep: 6 } as const

/** Fraction of nicotinic receptors occupied by the blocker (simple competition). */
export function nmjOccupancy(p: NmjParams): number {
  const b = Math.max(p.blocker, 0)
  return b / (1 + b)
}

/**
 * Twitch height as a fraction of control.
 *
 * A Hill function of the free receptor fraction with a low midpoint and a
 * steep slope. The shape is the margin of safety: the twitch is essentially
 * unchanged until roughly three quarters of receptors are occupied, then
 * falls steeply over the next 15 percentage points of occupancy.
 */
export function twitch(p: NmjParams): number {
  const pool = Math.max(p.receptors ?? NMJ_DEFAULT.receptors, 0.01)
  const free = (1 - nmjOccupancy(p)) * pool
  if (free <= 0) return 0
  const f50 = p.free50 ?? NMJ_DEFAULT.free50
  const n = p.steep ?? NMJ_DEFAULT.steep
  const a = Math.pow(free, n)
  return a / (Math.pow(f50, n) + a)
}

/** Occupancy at which the twitch first falls to a given fraction of control. */
export function occupancyAtTwitch(target: number, p: Omit<NmjParams, 'blocker'> = {}): number {
  let lo = 0
  let hi = 1 - 1e-12
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2
    // occupancy = b / (1 + b), so b = occ / (1 - occ).
    if (twitch({ ...p, blocker: mid / (1 - mid) }) > target) lo = mid
    else hi = mid
  }
  return (lo + hi) / 2
}

/**
 * Train-of-four ratio for a non-depolarizing blocker.
 *
 * Fade comes from block of the presynaptic nicotinic receptor that sustains
 * acetylcholine mobilization, so it appears at a lower occupancy than any
 * fall in the first twitch. Modeled as a quadratic that begins near half
 * occupancy and reaches complete fade near 90%.
 */
export function fadeRatio(occupancy: number): number {
  const lo = 0.5
  const hi = 0.9
  if (occupancy <= lo) return 1
  const x = (occupancy - lo) / (hi - lo)
  return Math.max(0, 1 - x * x)
}

/**
 * The four twitches of a train-of-four, as fractions of an unblocked
 * control. Phase I depolarizing block shows no fade, so `fade` is false for
 * succinylcholine before a phase II block develops.
 */
export function trainOfFour(p: NmjParams, fade = true): number[] {
  const first = twitch(p)
  const ratio = fade ? fadeRatio(nmjOccupancy(p)) : 1
  const out: number[] = []
  for (let i = 0; i < 4; i++) {
    out.push(Math.max(0, Math.min(1, first * (1 - (1 - ratio) * (i / 3)))))
  }
  return out
}

/** Train-of-four ratio, the fourth twitch over the first. */
export function tofRatio(tof: number[]): number {
  return tof[0] > 1e-6 ? tof[3] / tof[0] : 0
}

/** Number of detectable twitches in a train-of-four (the clinical count). */
export function tofCount(tof: number[], detect = 0.05): number {
  return tof.filter((x) => x >= detect).length
}
