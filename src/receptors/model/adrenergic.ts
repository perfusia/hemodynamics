/**
 * Titrate adrenergic pharmacology.
 *
 * Relative receptor activity for the vasoactive agents used in anesthesia and
 * critical care, plus the arithmetic that turns a receptor profile into a
 * direction of change at the bedside.
 *
 * The activities are ordinal teaching values on a 0 to 1 scale, read from the
 * standard references (Brunton & Knollmann, 2023; Flood et al., 2022). They
 * encode the relative emphasis of each agent across its receptors and the
 * clinically expected direction of effect. They are not affinities, they are
 * not interchangeable between agents on an absolute scale, and they must not
 * be used to compare doses.
 */

export type Receptor = 'a1' | 'a2' | 'b1' | 'b2' | 'd1' | 'v1'

export const RECEPTOR_LABEL: Record<Receptor, string> = {
  a1: 'α₁', a2: 'α₂', b1: 'β₁', b2: 'β₂', d1: 'D₁', v1: 'V₁',
}

/** Which G protein each receptor couples to, and the effector it governs. */
export const COUPLING: Record<Receptor, { g: 'q' | 's' | 'i'; effect: string }> = {
  a1: { g: 'q', effect: 'PLCβ → IP₃ and DAG → Ca²⁺ → vasoconstriction' },
  a2: { g: 'i', effect: 'inhibits adenylyl cyclase; presynaptic autoreceptor reduces norepinephrine release' },
  b1: { g: 's', effect: 'adenylyl cyclase → cAMP → PKA → inotropy and chronotropy' },
  b2: { g: 's', effect: 'adenylyl cyclase → cAMP → PKA → vasodilation and bronchodilation' },
  d1: { g: 's', effect: 'adenylyl cyclase → cAMP → renal and splanchnic vasodilation' },
  v1: { g: 'q', effect: 'PLCβ → IP₃ → Ca²⁺ → vasoconstriction, independent of adrenergic receptors' },
}

export interface Agent {
  id: string
  name: string
  /** Relative activity at each receptor, 0 to 1. Absent means negligible. */
  at: Partial<Record<Receptor, number>>
  /** Mechanism note shown beside the agent. */
  note: string
  /** Typical adult infusion range, for orientation only. */
  dose?: string
}

export const AGENTS: Agent[] = [
  {
    id: 'phenylephrine', name: 'Phenylephrine',
    at: { a1: 0.95 },
    note: 'Selective α₁ agonist. Pure vasoconstriction, so the rise in afterload reflexly slows the heart.',
    dose: '20 to 200 mcg·min⁻¹',
  },
  {
    id: 'norepinephrine', name: 'Norepinephrine',
    at: { a1: 0.95, b1: 0.6, b2: 0.1 },
    note: 'Strong α₁ with useful β₁ and almost no β₂. Raises tone while supporting the ventricle against it.',
    dose: '0.01 to 0.5 mcg·kg⁻¹·min⁻¹',
  },
  {
    id: 'epinephrine', name: 'Epinephrine',
    at: { a1: 0.9, b1: 1, b2: 0.8 },
    note: 'Potent at all three. β effects dominate at low dose, α₁ at high dose, so the dose changes the character of the drug.',
    dose: '0.01 to 0.5 mcg·kg⁻¹·min⁻¹',
  },
  {
    id: 'dopamine', name: 'Dopamine',
    at: { d1: 0.7, b1: 0.7, a1: 0.5 },
    note: 'Dose-dependent emphasis: dopaminergic, then β₁, then α₁. The overlap between ranges is wide and unpredictable.',
    dose: '2 to 20 mcg·kg⁻¹·min⁻¹',
  },
  {
    id: 'dobutamine', name: 'Dobutamine',
    at: { b1: 1, b2: 0.4, a1: 0.15 },
    note: 'Chiefly β₁ with enough β₂ to lower resistance, which is why pressure may not rise even as output does.',
    dose: '2 to 20 mcg·kg⁻¹·min⁻¹',
  },
  {
    id: 'isoproterenol', name: 'Isoproterenol',
    at: { b1: 1, b2: 1 },
    note: 'Non-selective β agonist with no α activity. Raises rate and output while dropping diastolic pressure.',
    dose: '0.01 to 0.1 mcg·kg⁻¹·min⁻¹',
  },
  {
    id: 'vasopressin', name: 'Vasopressin',
    at: { v1: 0.9 },
    note: 'Acts at V₁, not at an adrenergic receptor, so it retains effect when acidosis has blunted catecholamine response.',
    dose: '0.01 to 0.04 units·min⁻¹',
  },
  {
    id: 'milrinone', name: 'Milrinone',
    at: {},
    note: 'Inhibits phosphodiesterase 3, raising cAMP downstream of the receptor. An inodilator that works despite β downregulation.',
    dose: '0.125 to 0.75 mcg·kg⁻¹·min⁻¹',
  },
]

/** Phosphodiesterase inhibition, expressed as the fraction by which cAMP breakdown is slowed. */
export const PDE_INHIBITION: Record<string, number> = { milrinone: 0.6 }

export interface Effects {
  /** Arteriolar tone, relative to a baseline of 1. */
  tone: number
  /** Contractility, relative to a baseline of 1. */
  inotropy: number
  /** Heart rate before any reflex, relative to a baseline of 1. */
  chronotropy: number
  /** Venous tone, which sets preload, relative to a baseline of 1. */
  venous: number
}

/**
 * Direct effects of an agent at a given fraction of its dose range, before
 * the baroreflex responds. Each term is a weighted sum of receptor activity,
 * with the weights expressing which receptors govern which parameter.
 */
export function directEffects(agent: Agent, dose: number): Effects {
  const d = Math.max(0, Math.min(1, dose))
  const at = (r: Receptor) => (agent.at[r] ?? 0) * d
  const pde = (PDE_INHIBITION[agent.id] ?? 0) * d
  return {
    tone: 1 + 1.0 * at('a1') + 0.85 * at('v1') - 0.45 * at('b2') - 0.3 * at('d1') - 0.45 * pde,
    inotropy: 1 + 0.85 * at('b1') + 0.12 * at('a1') + 0.9 * pde,
    chronotropy: 1 + 0.6 * at('b1') + 0.25 * at('b2'),
    venous: 1 + 0.5 * at('a1') + 0.4 * at('v1') - 0.3 * pde,
  }
}

/**
 * Relative cardiac output. Contractility, rate, and preload all raise output,
 * but with strongly diminishing returns: venous return limits what the
 * ventricle can eject, so doubling contractility does not double output. The
 * hyperbolic tangent supplies that ceiling.
 */
export function flowIndex(e: Effects): number {
  const drive = 1.0 * (e.inotropy - 1) + 0.3 * (e.chronotropy - 1) + 0.6 * (e.venous - 1)
  return 1 + 0.45 * Math.tanh(drive)
}

/**
 * A dimensionless index of the change in arterial pressure produced by the
 * direct effects, bounded to roughly -1 to +1.
 *
 * Pressure follows the product of flow and resistance, so both appear. The
 * result is an ordinal index for reading direction and relative magnitude,
 * NOT a fractional or percentage change in mean arterial pressure. Titrate
 * Hemodynamics is where a quantitative pressure response is computed.
 */
export function pressureIndex(e: Effects): number {
  return Math.tanh(0.9 * (e.tone - 1) + 0.6 * (flowIndex(e) - 1))
}

/**
 * The reflex change in heart rate in response to a change in arterial
 * pressure. A rise in pressure withdraws sympathetic outflow and raises vagal
 * tone, so rate falls; `gain` is the fraction of the reflex left intact, which
 * general anesthesia reduces.
 */
export function reflexHeartRate(pressureChange: number, gain = 1): number {
  return -0.75 * pressureChange * Math.max(0, Math.min(1, gain))
}
