import { describe, expect, it } from 'vitest'
import { AGENTS, directEffects, flowIndex, pressureIndex, reflexHeartRate } from '../adrenergic'

const byId = (id: string) => AGENTS.find((a) => a.id === id)!

describe('adrenergic profiles', () => {
  it('every activity is a fraction', () => {
    for (const a of AGENTS) {
      for (const v of Object.values(a.at)) {
        expect(v).toBeGreaterThan(0)
        expect(v).toBeLessThanOrEqual(1)
      }
    }
  })

  it('a zero dose leaves every parameter at baseline', () => {
    for (const a of AGENTS) {
      const e = directEffects(a, 0)
      expect(e.tone).toBeCloseTo(1, 12)
      expect(e.inotropy).toBeCloseTo(1, 12)
      expect(e.chronotropy).toBeCloseTo(1, 12)
      expect(pressureIndex(e)).toBeCloseTo(0, 12)
    }
  })

  it('phenylephrine raises tone without inotropy or chronotropy', () => {
    const e = directEffects(byId('phenylephrine'), 1)
    expect(e.tone).toBeGreaterThan(1.3)
    expect(e.chronotropy).toBeCloseTo(1, 12)
    expect(e.inotropy).toBeLessThan(1.15)
  })

  it('phenylephrine slows the heart only through the reflex', () => {
    const e = directEffects(byId('phenylephrine'), 1)
    const dP = pressureIndex(e)
    expect(dP).toBeGreaterThan(0)
    const withReflex = e.chronotropy - 1 + reflexHeartRate(dP, 1)
    const withoutReflex = e.chronotropy - 1 + reflexHeartRate(dP, 0)
    expect(withReflex).toBeLessThan(-0.05)
    expect(withoutReflex).toBeCloseTo(0, 12)
  })

  it('dobutamine raises output while lowering tone, so pressure moves little', () => {
    const e = directEffects(byId('dobutamine'), 1)
    expect(e.inotropy).toBeGreaterThan(1.5)
    expect(e.tone).toBeLessThan(1.05)
    expect(flowIndex(e)).toBeGreaterThan(1.2)
    expect(Math.abs(pressureIndex(e))).toBeLessThan(0.3)
  })

  it('output saturates rather than scaling with contractility', () => {
    const half = flowIndex(directEffects(byId('dobutamine'), 0.5))
    const full = flowIndex(directEffects(byId('dobutamine'), 1))
    expect(full).toBeGreaterThan(half)
    // Doubling the dose adds far less than it did over the first half.
    expect(full - half).toBeLessThan(half - 1)
    expect(full).toBeLessThan(1.45)
  })

  it('the pressure index stays within its stated bounds for every agent at full dose', () => {
    for (const a of AGENTS) {
      const p = pressureIndex(directEffects(a, 1))
      expect(p).toBeGreaterThan(-1)
      expect(p).toBeLessThan(1)
    }
  })

  it('reproduces the clinically expected direction of heart rate for each agent', () => {
    const net = (id: string) => {
      const e = directEffects(byId(id), 1)
      return e.chronotropy - 1 + reflexHeartRate(pressureIndex(e), 1)
    }
    // Reflex bradycardia dominates for the pure constrictors.
    expect(net('phenylephrine')).toBeLessThan(-0.2)
    expect(net('vasopressin')).toBeLessThan(-0.2)
    // Direct chronotropy dominates for the beta agonists.
    expect(net('dobutamine')).toBeGreaterThan(0.2)
    expect(net('isoproterenol')).toBeGreaterThan(0.5)
    // Norepinephrine's direct beta-1 effect is largely offset by the reflex.
    expect(Math.abs(net('norepinephrine'))).toBeLessThan(0.4)
  })

  it('isoproterenol lowers tone and raises rate directly, and the reflex adds to the rate', () => {
    const e = directEffects(byId('isoproterenol'), 1)
    expect(e.tone).toBeLessThan(1)
    expect(e.chronotropy).toBeGreaterThan(1.5)
    const dP = pressureIndex(e)
    expect(reflexHeartRate(dP, 1)).toBeGreaterThan(0)
  })

  it('norepinephrine raises both tone and inotropy', () => {
    const e = directEffects(byId('norepinephrine'), 1)
    expect(e.tone).toBeGreaterThan(1.3)
    expect(e.inotropy).toBeGreaterThan(1.3)
    expect(pressureIndex(e)).toBeGreaterThan(0.3)
  })

  it('milrinone is an inodilator: inotropy up, tone down, with no receptor activity', () => {
    const m = byId('milrinone')
    expect(Object.keys(m.at)).toHaveLength(0)
    const e = directEffects(m, 1)
    expect(e.inotropy).toBeGreaterThan(1.4)
    expect(e.tone).toBeLessThan(0.8)
    // PDE3 inhibition raises rate as well as force.
    expect(e.chronotropy).toBeGreaterThan(1.1)
  })

  it('a pure vasoconstrictor lowers cardiac output', () => {
    // Afterload opposes ejection. A model without that term reports
    // phenylephrine and vasopressin raising output, which is backwards.
    for (const id of ['phenylephrine', 'vasopressin']) {
      const e = directEffects(byId(id), 1)
      expect(e.tone).toBeGreaterThan(1.3)
      expect(flowIndex(e)).toBeLessThan(1)
    }
  })

  it('output still rises when inotropy outweighs the rise in afterload', () => {
    for (const id of ['dobutamine', 'isoproterenol', 'epinephrine', 'milrinone']) {
      expect(flowIndex(directEffects(byId(id), 1))).toBeGreaterThan(1.1)
    }
  })

  it('dose changes the character of epinephrine and dopamine, not just its size', () => {
    // The whole point of separate per-receptor potencies: at a low fraction of
    // the range the beta effects dominate and resistance falls, and only at a
    // higher fraction does alpha-1 overtake them. A model that scales every
    // receptor by one dose scalar cannot show this.
    for (const id of ['epinephrine', 'dopamine']) {
      const low = directEffects(byId(id), 0.08)
      const high = directEffects(byId(id), 1)
      expect(low.tone).toBeLessThan(1)
      expect(high.tone).toBeGreaterThan(1)
      // Contractility is already well engaged while resistance is still falling.
      expect(low.inotropy).toBeGreaterThan(1.1)
    }
  })

  it('a drug with one receptor keeps its character at every dose', () => {
    // Phenylephrine has nothing to shift between, so its profile only grows.
    const ratio = (d: number) => {
      const e = directEffects(byId('phenylephrine'), d)
      return (e.tone - 1) / (e.venous - 1)
    }
    expect(ratio(0.1)).toBeCloseTo(ratio(1), 6)
  })

  it('vasopressin constricts with no adrenergic activity', () => {
    const v = byId('vasopressin')
    expect(v.at.a1 ?? 0).toBe(0)
    expect(v.at.b1 ?? 0).toBe(0)
    expect(directEffects(v, 1).tone).toBeGreaterThan(1.3)
  })

  it('effects scale monotonically with dose', () => {
    const a = byId('norepinephrine')
    let last = -Infinity
    for (const d of [0, 0.25, 0.5, 0.75, 1]) {
      const p = pressureIndex(directEffects(a, d))
      expect(p).toBeGreaterThanOrEqual(last)
      last = p
    }
  })

  it('reflex gain scales the response and never reverses its sign', () => {
    expect(reflexHeartRate(0.2, 1)).toBeCloseTo(-0.15, 12)
    expect(reflexHeartRate(0.2, 0.5)).toBeCloseTo(-0.075, 12)
    expect(reflexHeartRate(-0.2, 1)).toBeCloseTo(0.15, 12)
  })
})
