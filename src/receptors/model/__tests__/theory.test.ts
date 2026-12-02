import { describe, expect, it } from 'vitest'
import {
  doseRatio, ec50, emax, occupancy, occupancyAtEc50, occupancyCompetitive, occupancyTwo, reserveRatio,
  response, responseCompetitive, responseInactivated, responseTwo,
} from '../theory'
import { CASCADE_DEFAULT, steady, step } from '../cascade'

describe('occupancy', () => {
  it('is one half at the dissociation constant', () => {
    expect(occupancy(3, 3)).toBeCloseTo(0.5, 12)
  })
  it('runs from 9% to 91% across two log units centered on K_A', () => {
    expect(occupancy(0.1, 1)).toBeCloseTo(1 / 11, 12)
    expect(occupancy(10, 1)).toBeCloseTo(10 / 11, 12)
  })
  it('falls with a competitive antagonist and recovers with more agonist', () => {
    expect(occupancyCompetitive(1, 1, 9, 1)).toBeCloseTo(1 / 11, 12)
    expect(occupancyCompetitive(10, 1, 9, 1)).toBeCloseTo(0.5, 12)
  })
  it('two ligands and free receptor sum to one', () => {
    const o = occupancyTwo(2, 1, 6, 3)
    expect(o.a).toBeCloseTo(0.4, 12)
    expect(o.p).toBeCloseTo(0.4, 12)
  })
})

describe('operational model', () => {
  const full = { ka: 1, tau: 99 }
  const partial = { ka: 1, tau: 1 }
  it('maximal response is tau / (1 + tau)', () => {
    expect(emax(full)).toBeCloseTo(0.99, 12)
    expect(emax(partial)).toBeCloseTo(0.5, 12)
  })
  it('EC50 is K_A / (1 + tau) for a hyperbolic transducer', () => {
    expect(ec50(full)).toBeCloseTo(0.01, 12)
    expect(ec50(partial)).toBeCloseTo(0.5, 12)
    expect(response(ec50(full), full)).toBeCloseTo(emax(full) / 2, 12)
  })
  it('a high-efficacy agonist needs about 1% occupancy for a half-maximal response', () => {
    expect(occupancyAtEc50(full)).toBeCloseTo(1 / 101, 10)
    expect(reserveRatio(full)).toBeCloseTo(100, 10)
  })
  it('the general-slope EC50 gives half of the agonist maximum', () => {
    const ag = { ka: 2, tau: 5, n: 1.7 }
    expect(response(ec50(ag), ag)).toBeCloseTo(emax(ag) / 2, 10)
  })
  it('competitive antagonism shifts the curve by the dose ratio without lowering the maximum', () => {
    const dr = doseRatio(9, 1)
    expect(dr).toBe(10)
    for (const a of [0.001, 0.01, 0.3, 4]) {
      expect(responseCompetitive(a * dr, full, 9, 1)).toBeCloseTo(response(a, full), 12)
    }
    expect(responseCompetitive(1e9, full, 9, 1)).toBeCloseTo(emax(full), 6)
  })
  it('inactivating 90% of receptors shifts a high-reserve agonist right before it lowers the maximum', () => {
    const q = 0.1
    const after = { ...full, tau: full.tau * q }
    expect(emax(after)).toBeGreaterThan(0.9)
    expect(ec50(after) / ec50(full)).toBeGreaterThan(9)
    expect(responseInactivated(1e9, partial, q)).toBeLessThan(0.1)
  })
  it('a partial agonist lowers the response to a full agonist toward its own ceiling', () => {
    const alone = responseTwo(100, full, 0, partial)
    const mixed = responseTwo(100, full, 1e6, partial)
    expect(alone).toBeGreaterThan(0.98)
    expect(mixed).toBeLessThan(alone)
    expect(mixed).toBeCloseTo(emax(partial), 1)
    expect(responseTwo(0, full, 1e6, partial)).toBeCloseTo(emax(partial), 3)
  })
})

describe('cascade', () => {
  it('rests near basal and saturates with stimulus', () => {
    const rest = steady(CASCADE_DEFAULT)
    const top = steady({ ...CASCADE_DEFAULT, stimulus: 1 })
    expect(rest.g).toBe(0)
    expect(rest.response).toBeLessThan(0.1)
    expect(top.response).toBeGreaterThan(0.9)
  })
  it('amplifies: the half-maximal response needs well under half-maximal stimulus', () => {
    const half = steady({ ...CASCADE_DEFAULT, stimulus: 0.5 }).response
    const low = steady({ ...CASCADE_DEFAULT, stimulus: 0.1 }).response
    expect(half).toBeGreaterThan(0.85)
    expect(low).toBeGreaterThan(0.5)
  })
  it('slower messenger breakdown raises the messenger at the same stimulus', () => {
    const a = steady({ ...CASCADE_DEFAULT, stimulus: 0.1 })
    const b = steady({ ...CASCADE_DEFAULT, stimulus: 0.1, kDeg: 0.5 })
    expect(b.m).toBeCloseTo(a.m * 2, 10)
  })
  it('fewer receptors or an opposing pathway lower the response', () => {
    const a = steady({ ...CASCADE_DEFAULT, stimulus: 0.1 })
    expect(steady({ ...CASCADE_DEFAULT, stimulus: 0.1, receptors: 0.5 }).response).toBeLessThan(a.response)
    expect(steady({ ...CASCADE_DEFAULT, stimulus: 0.1, inhibition: 0.6 }).response).toBeLessThan(a.response)
  })
  it('integrates to its steady state', () => {
    const p = { ...CASCADE_DEFAULT, stimulus: 0.3 }
    let s = { g: 0, m: 0 }
    for (let i = 0; i < 400; i++) s = step(s, p, 0.05)
    const ss = steady(p)
    expect(s.g).toBeCloseTo(ss.g, 4)
    expect(s.m).toBeCloseTo(ss.m, 3)
  })
})
