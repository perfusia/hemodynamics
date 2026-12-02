import { useMemo } from 'react'
import { BASELINE, cloneParams } from '@/hemodynamics/model/params'
import { useSim } from '@/hemodynamics/viz/useSim'
import { Strip, type Panel } from '@/hemodynamics/viz/Strip'
import { Readouts } from '@/ui/Readouts'
import { fmt } from '@/ui/format'

const PANELS: Panel[] = [
  {
    height: 150, min: 0, max: 140, unit: 'mmHg', ticks: [0, 50, 100], minor: 10,
    traces: [
      { ch: 'Plv', color: 'ink', label: 'Plv', width: 1.6, map: (v) => Math.max(v, 0) },
      { ch: 'Pao', color: 'art', label: 'Pao', width: 2 },
    ],
  },
]

/** Compact live recording of the circulation model, for the suite front page. */
export default function MiniFigure() {
  const params = useMemo(() => cloneParams(BASELINE), [])
  const { runner, box, beat } = useSim(params, { topology: 'closed', warm: 14, seconds: 5 })
  return (
    <div ref={box} className="flex flex-col gap-3">
      <Strip runner={runner} panels={PANELS} window={3.2} label="Aortic and left ventricular pressure computed by the circulation model at rest" />
      <Readouts
        min={84}
        items={[
          { k: 'MAP', v: beat ? fmt.i(beat.MAP) : '–', u: 'mmHg', ch: 'art' },
          { k: 'CO', v: beat ? fmt.d1(beat.CO) : '–', u: 'L·min⁻¹', ch: 'flow' },
          { k: 'SV', v: beat ? fmt.i(beat.SV) : '–', u: 'mL', ch: 'flow' },
          { k: 'HR', v: beat ? fmt.i(beat.HR) : '–', u: 'min⁻¹' },
        ]}
      />
    </div>
  )
}
