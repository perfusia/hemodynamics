import { describe, expect, it } from 'vitest'
import {
  RT_F, chlorideCurrent, fadeRatio, gatingTerms, ghk, mgRelief, nernst, nmdaCurrent, nmdaOccupancy, nmdaOpen,
  BASE_TIME, nmjOccupancy, occupancyAtTwitch, openProbability, tofCount, tofRatio, trainOfFour, twitch, useDependentBlock,
} from '../channel'

describe('equilibrium potentials', () => {
  it('RT/F is about 26.7 mV at body temperature', () => {
    expect(RT_F).toBeGreaterThan(26.5)
    expect(RT_F).toBeLessThan(27.0)
  })

  it('a tenfold gradient gives about 61 mV for a monovalent cation', () => {
    expect(nernst(100, 10, 1)).toBeCloseTo(RT_F * Math.LN10, 10)
    expect(nernst(100, 10, 1)).toBeCloseTo(61.5, 1)
  })

  it('halves the potential for a divalent ion', () => {
    expect(nernst(100, 10, 2)).toBeCloseTo(nernst(100, 10, 1) / 2, 10)
  })

  it('potassium sits near -90 mV and sodium near +60 mV', () => {
    expect(nernst(5, 140, 1)).toBeCloseTo(-89, 0)
    expect(nernst(145, 12, 1)).toBeCloseTo(66.6, 1)
  })

  it('chloride inverts because z is negative, landing near -70 mV in a mature neuron', () => {
    const e = nernst(110, 8, -1)
    expect(e).toBeLessThan(0)
    expect(e).toBeCloseTo(-70, 0)
  })

  it('raising intracellular chloride makes E_Cl less negative, and eventually positive to rest', () => {
    const mature = nernst(110, 8, -1)
    const immature = nernst(110, 30, -1)
    expect(immature).toBeGreaterThan(mature)
    // With neonatal chloride loading, E_Cl rises above a -65 mV resting potential.
    expect(immature).toBeGreaterThan(-65)
  })

  it('is symmetric: equal concentrations give zero', () => {
    expect(nernst(50, 50, -1)).toBeCloseTo(0, 12)
  })
})

describe('Goldman-Hodgkin-Katz', () => {
  const rest = { kOut: 5, kIn: 140, naOut: 145, naIn: 12, clOut: 110, clIn: 8, pK: 1, pNa: 0.04, pCl: 0.45 }

  it('gives a resting potential near -70 mV', () => {
    expect(ghk(rest)).toBeCloseTo(-69, 0)
  })

  it('reduces to the potassium Nernst potential when only potassium is permeant', () => {
    expect(ghk({ ...rest, pNa: 0, pCl: 0 })).toBeCloseTo(nernst(5, 140, 1), 10)
  })

  it('reduces to the chloride Nernst potential when only chloride is permeant', () => {
    expect(ghk({ ...rest, pK: 0, pNa: 0 })).toBeCloseTo(nernst(110, 8, -1), 10)
  })

  it('depolarizes when sodium permeability rises', () => {
    expect(ghk({ ...rest, pNa: 1 })).toBeGreaterThan(ghk(rest))
  })

  it('depolarizes when extracellular potassium rises, as in hyperkalemia', () => {
    expect(ghk({ ...rest, kOut: 8 })).toBeGreaterThan(ghk(rest))
  })
})

describe('GABA-A gating', () => {
  it('is shut without GABA and without direct gating', () => {
    expect(openProbability({ gaba: 0 })).toBe(0)
  })

  it('rises with GABA and saturates', () => {
    const low = openProbability({ gaba: 0.3 })
    const mid = openProbability({ gaba: 1 })
    const high = openProbability({ gaba: 30 })
    expect(low).toBeLessThan(mid)
    expect(mid).toBeLessThan(high)
    expect(high).toBeLessThan(1)
  })

  it('both modulators raise open probability at submaximal GABA', () => {
    const base = { gaba: 1 }
    expect(openProbability({ ...base, freqFold: 3 })).toBeGreaterThan(openProbability(base))
    expect(openProbability({ ...base, timeFold: 3 })).toBeGreaterThan(openProbability(base))
  })

  it('a benzodiazepine has a ceiling: it cannot exceed what saturating GABA already does', () => {
    // This is the whole clinical point of the section. A benzodiazepine works
    // by raising GABA's apparent potency, so once GABA saturates there is
    // nothing left to potentiate and the modulated curve meets the
    // unmodulated one.
    const saturating = { gaba: 1000 }
    const alone = openProbability(saturating)
    // GABA's own maximum, which no amount of potentiation can pass.
    const ceiling = BASE_TIME / (1 + BASE_TIME)
    for (const fold of [2, 3, 10, 100]) {
      const p = openProbability({ ...saturating, freqFold: fold })
      expect(p).toBeLessThanOrEqual(ceiling)
      expect(p - alone).toBeLessThan(1e-3)
    }
    // And it is a genuine leftward shift, not a flat curve.
    expect(openProbability({ gaba: 0.1, freqFold: 3 })).toBeGreaterThan(openProbability({ gaba: 0.1 }) * 2)
  })

  it('a barbiturate has no such ceiling, because a longer open time lifts the maximum', () => {
    const saturating = { gaba: 1000 }
    const alone = openProbability(saturating)
    expect(openProbability({ ...saturating, timeFold: 3 })).toBeGreaterThan(alone + 0.1)
    // Monotone in dose, with no bound short of 1.
    let last = alone
    for (const fold of [2, 4, 8, 16]) {
      const p = openProbability({ ...saturating, timeFold: fold })
      expect(p).toBeGreaterThan(last)
      last = p
    }
  })

  it('separates the two mechanisms in the gating terms', () => {
    const benzo = gatingTerms({ gaba: 1, freqFold: 3 })
    const barb = gatingTerms({ gaba: 1, timeFold: 3 })
    expect(benzo.freq).toBeGreaterThan(barb.freq)
    expect(barb.time).toBeGreaterThan(benzo.time)
  })

  it('a benzodiazepine does nothing without GABA, but direct gating opens the channel alone', () => {
    expect(openProbability({ gaba: 0, freqFold: 10 })).toBe(0)
    expect(openProbability({ gaba: 0, direct: 0.6 })).toBeGreaterThan(0.3)
  })

  it('chloride current hyperpolarizes when Vm sits above E_Cl and reverses below it', () => {
    const eCl = nernst(110, 8, -1)
    expect(chlorideCurrent(-60, eCl, 0.5)).toBeGreaterThan(0)
    expect(chlorideCurrent(-80, eCl, 0.5)).toBeLessThan(0)
    expect(chlorideCurrent(eCl, eCl, 0.5)).toBeCloseTo(0, 12)
  })

  it('carries no current when the channel is shut, whatever the driving force', () => {
    expect(chlorideCurrent(-40, -70, 0)).toBe(0)
  })
})

describe('NMDA receptor', () => {
  const base = { glutamate: 3, glycine: 3, mg: 1, vm: -70 }

  it('needs both glutamate and the co-agonist', () => {
    expect(nmdaOccupancy({ ...base, glycine: 0 })).toBe(0)
    expect(nmdaOccupancy({ ...base, glutamate: 0 })).toBe(0)
    expect(nmdaOccupancy(base)).toBeGreaterThan(0)
  })

  it('relieves the magnesium block with depolarization', () => {
    const atRest = mgRelief(1, -70)
    const depolarized = mgRelief(1, -20)
    // Half-relief sits near -20 mV for 1 mmol/L magnesium with these constants.
    expect(atRest).toBeLessThan(0.1)
    expect(depolarized).toBeGreaterThan(0.45)
    expect(mgRelief(1, 0)).toBeGreaterThan(0.7)
    expect(depolarized).toBeGreaterThan(atRest)
  })

  it('has no block to relieve when magnesium is absent', () => {
    expect(mgRelief(0, -70)).toBe(1)
  })

  it('blocks more deeply at higher magnesium', () => {
    expect(mgRelief(2, -40)).toBeLessThan(mgRelief(0.5, -40))
  })

  it('shows a region of negative slope conductance: inward current peaks near -30 mV', () => {
    const at = (vm: number) => Math.abs(nmdaCurrent({ ...base, vm }))
    const deep = at(-80)
    const peak = at(-30)
    expect(peak).toBeGreaterThan(deep)
    // Current must fall again toward the 0 mV reversal potential.
    expect(at(-5)).toBeLessThan(peak)
  })

  it('reverses near 0 mV', () => {
    expect(nmdaCurrent({ ...base, vm: 0 })).toBeCloseTo(0, 12)
    expect(nmdaCurrent({ ...base, vm: -40 })).toBeLessThan(0)
    expect(nmdaCurrent({ ...base, vm: 20 })).toBeGreaterThan(0)
  })

  it('open-channel block requires open channels, which is use dependence', () => {
    expect(useDependentBlock(1, 1, 0)).toBe(0)
    const quiet = useDependentBlock(1, 1, 0.05)
    const active = useDependentBlock(1, 1, 0.8)
    expect(active).toBeGreaterThan(quiet)
    expect(useDependentBlock(0, 1, 0.8)).toBe(0)
  })

  it('ketamine lowers open probability in proportion to the fraction occluded', () => {
    const open = nmdaOpen({ ...base, vm: -20 })
    expect(nmdaOpen({ ...base, vm: -20, ketamineBlock: 0.5 })).toBeCloseTo(open * 0.5, 12)
    expect(nmdaOpen({ ...base, vm: -20, ketamineBlock: 1 })).toBeCloseTo(0, 12)
  })
})

describe('neuromuscular junction', () => {
  it('occupancy follows simple competition', () => {
    expect(nmjOccupancy({ blocker: 1 })).toBeCloseTo(0.5, 12)
    expect(nmjOccupancy({ blocker: 0 })).toBe(0)
  })

  it('has an unblocked twitch of one and an abolished twitch of zero', () => {
    expect(twitch({ blocker: 0 })).toBeCloseTo(1, 4)
    expect(twitch({ blocker: 1e9 })).toBeLessThan(0.01)
  })

  it('shows the margin of safety: the twitch survives about three quarters occupancy', () => {
    // Paton and Waud: no twitch depression until roughly 75% of receptors are occupied.
    expect(twitch({ blocker: 0.75 / 0.25 })).toBeGreaterThan(0.9)
    expect(occupancyAtTwitch(0.95)).toBeGreaterThan(0.7)
  })

  it('is nearly abolished by about 90 to 95% occupancy', () => {
    expect(twitch({ blocker: 0.9 / 0.1 })).toBeLessThan(0.15)
    expect(twitch({ blocker: 0.95 / 0.05 })).toBeLessThan(0.02)
    const abolished = occupancyAtTwitch(0.02)
    expect(abolished).toBeGreaterThan(0.88)
    expect(abolished).toBeLessThan(0.97)
  })

  it('falls monotonically with occupancy', () => {
    let prev = Infinity
    for (let occ = 0; occ < 0.99; occ += 0.02) {
      const v = twitch({ blocker: occ / (1 - occ) })
      expect(v).toBeLessThanOrEqual(prev + 1e-9)
      prev = v
    }
  })

  it('resists block when extrajunctional receptors are upregulated', () => {
    const normal = twitch({ blocker: 9, receptors: 1 })
    const upregulated = twitch({ blocker: 9, receptors: 2 })
    expect(upregulated).toBeGreaterThan(normal)
    expect(occupancyAtTwitch(0.5, { receptors: 2 })).toBeGreaterThan(occupancyAtTwitch(0.5, { receptors: 1 }))
  })

  it('fade appears before the first twitch falls', () => {
    // At 65% occupancy the first twitch is intact but the ratio is already down.
    const p = { blocker: 0.65 / 0.35 }
    const tof = trainOfFour(p)
    expect(tof[0]).toBeGreaterThan(0.95)
    expect(tofRatio(tof)).toBeLessThan(0.9)
  })

  it('has no fade in phase I depolarizing block', () => {
    const p = { blocker: 0.8 / 0.2 }
    expect(tofRatio(trainOfFour(p, false))).toBeCloseTo(1, 12)
    expect(tofRatio(trainOfFour(p, true))).toBeLessThan(0.7)
  })

  it('fades completely by about 90% occupancy', () => {
    expect(fadeRatio(0.45)).toBe(1)
    expect(fadeRatio(0.7)).toBeLessThan(1)
    expect(fadeRatio(0.7)).toBeGreaterThan(0.6)
    expect(fadeRatio(0.92)).toBe(0)
  })

  it('counts detectable twitches, which drop out from the fourth backwards', () => {
    expect(tofCount(trainOfFour({ blocker: 0 }))).toBe(4)
    expect(tofCount(trainOfFour({ blocker: 1e9 }))).toBe(0)
    const deep = tofCount(trainOfFour({ blocker: 0.93 / 0.07 }))
    expect(deep).toBeLessThan(4)
  })
})
