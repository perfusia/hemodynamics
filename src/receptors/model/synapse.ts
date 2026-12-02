/**
 * Titrate inhibitory synapse.
 *
 * Steady state of a Gi/Go-coupled synapse, driven by the shared cascade model
 * in cascade.ts. The alpha subunit arm lowers cyclic AMP; the beta-gamma arm
 * closes presynaptic calcium channels and opens postsynaptic GIRK. Like the
 * rest of the Receptors models this is dimensionless except for the membrane
 * potentials, which are in millivolts, and it reproduces structure rather
 * than measured rates.
 */
import { CASCADE_DEFAULT, steady } from './cascade'

const clamp01 = (v: number) => Math.max(0, Math.min(1, v))

/** Maximal fractional reduction in presynaptic calcium current at full Gi. */
export const CA_INHIB = 0.7
/** Cooperativity of transmitter release on calcium entry (Dodge & Rahamimoff). */
export const CA_POWER = 4
/** GIRK conductance at full Gi, relative to the resting leak conductance. */
export const GK_MAX = 1.6
/** Transmitter-driven excitatory conductance at control release, same units. */
export const GE_MAX = 1.2

const E_LEAK = -65
const E_K = -90
const E_EXC = 0

export interface SynapseState {
  gi: number
  /**
   * Cyclic AMP as a fraction of what a maximally driven cyclase would make.
   * This is the absolute quantity, not the fall relative to this cell's own
   * baseline: the point of the Gi alpha arm is that inhibiting an enzyme only
   * removes as much product as that enzyme was making, so the same fractional
   * inhibition is a large absolute fall against a driven cyclase and a
   * negligible one against a quiet cyclase.
   */
  camp: number
  /** cAMP as a fraction of this cell's own resting level. */
  campRelative: number
  gCa: number
  pr: number
  gK: number
  gE: number
  /** Postsynaptic membrane potential, mV. */
  vm: number
}

/** Membrane potential from three conductances in parallel with the leak. */
export function potential(gK: number, gE: number): number {
  return (E_LEAK + gK * E_K + gE * E_EXC) / (1 + gK + gE)
}

/**
 * Steady state of the inhibitory synapse.
 *
 * `occupancy` is the fraction of receptors bound, `receptors` the receptor
 * density relative to normal, and `ptx` applies pertussis toxin, which
 * uncouples the receptor from Gi/Go entirely. `drive` is the background
 * activity of adenylyl cyclase, set by whatever Gs-coupled tone the cell is
 * under; it governs how much absolute cAMP there is to remove.
 */
export function synapseSteady(occupancy: number, receptors: number, ptx: boolean, drive = 0.5): SynapseState {
  const stimulus = ptx ? 0 : clamp01(occupancy)
  const gi = steady({ ...CASCADE_DEFAULT, stimulus, receptors: Math.max(receptors, 0) }).g
  const gCa = 1 - CA_INHIB * gi
  const pr = Math.pow(gCa, CA_POWER)
  const gK = GK_MAX * gi
  const gE = GE_MAX * pr
  const d = clamp01(drive)
  return { gi, camp: d * (1 - gi), campRelative: 1 - gi, gCa, pr, gK, gE, vm: potential(gK, gE) }
}
