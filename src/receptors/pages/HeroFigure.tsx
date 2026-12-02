import { useState } from 'react'
import { CASCADE_DEFAULT, steady } from '@/receptors/model/cascade'
import { occupancy } from '@/receptors/model/theory'
import { GqScene } from '@/receptors/viz/GqScene'
import { bathLevel, fmtFold } from '@/receptors/viz/anim'
import { Slider } from '@/ui/Controls'
import { Readouts } from '@/ui/Readouts'
import { fmt } from '@/ui/format'

/**
 * The Receptors hero: norepinephrine at the alpha-1 receptor of vascular
 * smooth muscle, followed from binding to tension.
 */
export function HeroFigure() {
  const [logA, setLogA] = useState(-0.5)
  const [paused, setPaused] = useState(false)
  const occ = occupancy(Math.pow(10, logA), 1)
  const ss = steady({ ...CASCADE_DEFAULT, stimulus: occ })
  return (
    <figure className="figure" style={{ maxWidth: 'none', margin: 0 }} aria-label="Figure 1">
      <div className="fig-head">
        <div className="flex flex-wrap items-baseline gap-x-3.5 gap-y-1">
          <span className="label" style={{ fontSize: 13, letterSpacing: '0.06em' }}>Figure 1</span>
          <span className="badge">Interactive</span>
          <span className="text-[15px] font-medium">From receptor to response</span>
        </div>
        <button type="button" className="btn sm" onClick={() => setPaused((p) => !p)}>{paused ? 'Play' : 'Pause'}</button>
      </div>
      <div className="fig-body flex flex-wrap gap-x-7 gap-y-5">
        <div className="min-w-0" style={{ flex: '1 1 520px' }}>
          <GqScene occupancy={occ} bath={bathLevel(logA)} running={!paused} />
        </div>
        <div className="flex min-w-0 flex-col gap-4 font-sans" style={{ flex: '1 1 260px', maxWidth: 380 }}>
          <Slider
            name="Norepinephrine" value={logA} min={-2.5} max={2} step={0.05}
            onChange={setLogA} format={fmtFold} unit={<>× K<sub>A</sub></>} scale={['0.003', '1', '100']}
          />
          <Readouts
            min={120}
            items={[
              { k: 'OCCUPANCY', v: fmt.pct(occ), ch: 'flow' },
              { k: 'G PROTEIN ON', v: fmt.pct(ss.g), ch: 'load' },
              { k: 'IP₃', v: fmt.pct(ss.m / (CASCADE_DEFAULT.kSyn / CASCADE_DEFAULT.kDeg)), ch: 'pa' },
              { k: 'TENSION', v: fmt.pct(ss.response), ch: 'art' },
            ]}
          />
          <p className="m-0 text-[14px] leading-[1.5] text-ink-2">
            Raise the concentration and compare the first readout with the last. Each stage amplifies the one before it, so the tissue
            approaches full tension while most receptors are still unoccupied.
          </p>
        </div>
      </div>
      <figcaption>
        <span className="fig-label">Figure 1.</span> Norepinephrine at the α₁ receptor of vascular smooth muscle. The occupied receptor
        activates Gq, which activates phospholipase C; inositol trisphosphate releases calcium from the sarcoplasmic reticulum, and
        calcium-calmodulin activates myosin light-chain kinase. The readouts are the steady state of the kinetic sketch that drives the
        drawing. It is dimensionless and illustrates structure, not measured rates.
      </figcaption>
    </figure>
  )
}
