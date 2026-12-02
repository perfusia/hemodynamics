import { useMemo, useState } from 'react'
import { occupancy } from '@/receptors/model/theory'
import { ROLE, fmtFold } from '@/receptors/viz/anim'
import { synapseSteady } from '@/receptors/model/synapse'
import { SynapseScene } from '@/receptors/viz/GiScene'
import { Figure, FigGrid } from '@/ui/Figure'
import { Button, Chips, PanelLabel, Slider } from '@/ui/Controls'
import { Readouts } from '@/ui/Readouts'
import { Plot } from '@/viz/Plot'
import { line, type Scale } from '@/viz/scale'
import { fmt } from '@/ui/format'

/** Map data points through the plot scales into an SVG path. */
const toPath = (pts: [number, number][], sx: Scale, sy: Scale) => line(pts.map(([x, y]) => [sx(x), sy(y)]))

/* ==========================================================================
   Figure 4.1  The inhibitory synapse
   ======================================================================== */

type Target = 'mu' | 'a2'

const TARGETS: { value: Target; label: string; ligand: string; receptor: string }[] = [
  { value: 'mu', label: 'μ opioid', ligand: 'Fentanyl', receptor: 'μ opioid receptor' },
  { value: 'a2', label: 'α₂ adrenergic', ligand: 'Dexmedetomidine', receptor: 'α₂ receptor' },
]

/**
 * Both arms of Gi signaling in one synapse. The alpha subunit lowers cAMP;
 * the beta-gamma dimer closes presynaptic calcium channels and opens
 * postsynaptic GIRK. The receptor-density slider is the tolerance experiment.
 */
export function FigureSynapse() {
  const [target, setTarget] = useState<Target>('mu')
  const [logA, setLogA] = useState(0)
  const [density, setDensity] = useState(100)
  const [ptx, setPtx] = useState(false)
  const [drive, setDrive] = useState(70)
  const [paused, setPaused] = useState(false)
  const sel = TARGETS.find((x) => x.value === target) ?? TARGETS[0]

  const occ = occupancy(Math.pow(10, logA), 1)
  const ss = synapseSteady(occ, density / 100, ptx, drive / 100)
  const control = synapseSteady(0, 1, false, drive / 100)
  // The absolute fall in cAMP is what downstream effectors see, and it is the
  // quantity that depends on how hard the cyclase was being driven.
  const campFall = control.camp - ss.camp

  return (
    <Figure
      n="4.1" interactive
      title="One receptor, two inhibitory arms"
      actions={
        <>
          <Button small pressed={ptx} onClick={() => setPtx((v) => !v)} title="ADP-ribosylates the alpha subunit of Gi and Go">
            Pertussis toxin
          </Button>
          <Button small onClick={() => setPaused((v) => !v)}>{paused ? 'Play' : 'Pause'}</Button>
        </>
      }
      caption={
        <>
          A Gi/Go-coupled receptor in the presynaptic terminal and in the postsynaptic membrane of the same synapse. The alpha subunit
          inhibits adenylyl cyclase, lowering cAMP. The liberated beta-gamma dimer does the fast work: it closes N- and P/Q-type calcium
          channels in the terminal, and it opens GIRK channels in the postsynaptic membrane. Because transmitter release varies with
          roughly the fourth power of calcium entry, a modest fall in calcium current produces a much larger fall in release, so the
          postsynaptic cell is both less excited and directly hyperpolarized. Pertussis toxin uncouples the receptor from Gi and Go and
          abolishes both arms. The readouts are steady states of the kinetic sketch; it is dimensionless and shows structure, not
          measured rates.
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <SynapseScene
          occupancy={occ} receptors={density / 100} ptx={ptx} bath={Math.max(0.04, (logA + 2.5) / 4.5)}
          ligand={sel.ligand} receptor={sel.receptor} running={!paused}
        />
        <div className="flex flex-wrap gap-x-8 gap-y-5 border-t border-rule pt-4 font-sans">
          <div className="min-w-0 flex-1 basis-[300px]">
            <PanelLabel>Receptor</PanelLabel>
            <Chips label="Receptor studied" value={target} onChange={setTarget} options={TARGETS} />
            <div className="mt-4 flex flex-col gap-3">
              <Slider
                name={sel.ligand} value={logA} min={-2.5} max={2} step={0.05} onChange={setLogA}
                format={fmtFold} unit={<>× K<sub>A</sub></>} scale={['0.003', '1', '100']}
              />
              <Slider
                name="Receptors" value={density} min={10} max={100} step={1} onChange={setDensity}
                format={(v) => String(Math.round(v))} unit="% of normal" scale={['10', '55', '100']}
              />
              <Slider
                name="Cyclase drive" value={drive} min={5} max={100} step={1} onChange={setDrive}
                format={(v) => String(Math.round(v))} unit="% of maximal" scale={['quiet', '', 'driven']}
              />
            </div>
          </div>
          <div className="min-w-0 flex-1 basis-[420px]">
            <Readouts
              min={158}
              items={[
                { k: 'cAMP', v: fmt.pct(ss.campRelative), u: 'of its own resting level', ch: 'pa' },
                { k: 'cAMP REMOVED', v: fmt.pct(campFall), u: 'of a maximal cyclase', ch: 'pa' },
                { k: 'Ca²⁺ CURRENT', v: fmt.pct(ss.gCa), u: 'of control', ch: 'ven' },
                { k: 'RELEASE', v: fmt.pct(ss.pr), u: 'of control', ch: 'ink2' },
                { k: 'POSTSYNAPTIC Vm', v: `${ss.vm.toFixed(0)}`, u: 'mV', ch: 'art' },
              ]}
            />
            <p className="m-0 mt-3 text-[14px] leading-[1.5] text-ink-2">
              At rest the postsynaptic cell sits near {control.vm.toFixed(0)} mV, held depolarized by ongoing transmitter release. Lower
              the receptor density and the same agonist concentration moves it less, which is what tolerance looks like at a single
              synapse. The two cAMP readouts answer different questions. The first is the fall relative to this cell's own baseline,
              which does not depend on cyclase drive at all. The second is how much cAMP was actually removed, and that is what
              downstream effectors see: drag the cyclase to quiet and the same receptor occupancy removes almost nothing.
            </p>
          </div>
        </div>
      </div>
    </Figure>
  )
}

/* ==========================================================================
   Figure 4.2  The carbon dioxide ventilatory response
   ======================================================================== */

/** Control slope of the ventilatory response, L per min per mmHg. */
const S0 = 2.5
/** Control extrapolated x-intercept, mmHg. An estimate of, not the same as, the apnoeic threshold. */
const B0 = 37.6
/**
 * The metabolic hyperbola in minute-ventilation terms. With a carbon dioxide
 * output near 200 mL/min and a dead-space fraction near 0.3,
 * PaCO2 = 0.863 x VCO2 / VA gives VE x PaCO2 ~ 247.
 */
const K_MET = 246.6

const PX = Array.from({ length: 141 }, (_, i) => 30 + i * 0.25)

// A sedative-hypnotic flattens the slope by a mechanism of its own, and the
// penalty it adds grows with the opioid already on board: the combination is
// supra-additive rather than the sum of two separate insults, which is what
// Box 4.2 describes.
function slopeOf(dose: number, benzo: boolean): number {
  return S0 * (1 - 0.72 * dose) * (benzo ? 0.75 - 0.15 * dose : 1)
}
function thresholdOf(dose: number, benzo: boolean): number {
  return B0 + 10 * dose + (benzo ? 2 + 4 * dose : 0)
}

/**
 * Steady state: the point where the ventilatory response line crosses the
 * metabolic hyperbola. Solved by bisection on PaCO2.
 */
function operating(slope: number, b: number): { p: number; ve: number } {
  if (slope <= 0.001) return { p: Number.NaN, ve: Number.NaN }
  let lo = b + 1e-4
  let hi = 400
  for (let i = 0; i < 90; i++) {
    const mid = (lo + hi) / 2
    if (slope * (mid - b) - K_MET / mid > 0) hi = mid
    else lo = mid
  }
  const p = (lo + hi) / 2
  return { p, ve: K_MET / p }
}

const xAxis = { domain: [30, 65] as [number, number], step: 5, minor: 2.5, label: 'Arterial PCO₂ (mmHg)' }
const VE_MAX = 40
const yAxis = { domain: [0, VE_MAX] as [number, number], step: 10, minor: 5, label: 'Minute ventilation (L·min⁻¹)' }

export function FigureCO2() {
  const [dose, setDose] = useState(40)
  const [benzo, setBenzo] = useState(false)
  const d = dose / 100
  const slope = slopeOf(d, benzo)
  const b = thresholdOf(d, benzo)
  const op = operating(slope, b)
  const ctrl = operating(S0, B0)

  const hyperbola = useMemo<[number, number][]>(() => PX.map((x) => [x, K_MET / x]), [])
  // Clamped to the y-domain: the plot stops at 40 L/min and the rays would otherwise overrun it.
  const clampV = (v: number) => Math.max(0, Math.min(VE_MAX, v))
  const controlLine = useMemo<[number, number][]>(() => PX.map((x) => [x, clampV(S0 * (x - B0))]), [])
  // Cheap enough to recompute each render, and the compiler cannot preserve a memo here.
  const doseLine: [number, number][] = PX.map((x) => [x, clampV(slope * (x - b))])

  return (
    <Figure
      n="4.2" interactive
      title="The ventilatory response to carbon dioxide"
      actions={
        <>
          <Button small pressed={benzo} onClick={() => setBenzo((v) => !v)} title="A sedative-hypnotic given with the opioid">
            Add benzodiazepine
          </Button>
          <Button small onClick={() => { setDose(40); setBenzo(false) }}>Reset</Button>
        </>
      }
      caption={
        <>
          Minute ventilation against arterial PCO₂. The control response, in grey, rises with a slope near 2.5 L·min⁻¹·mmHg⁻¹ from an
          extrapolated intercept near 38 mmHg. That intercept estimates the apnoeic threshold in a sedated patient, but it is an
            extrapolation beyond the measured data rather than an observed point of apnoea. An opioid both flattens the slope and moves
          that intercept to the right. The curved line is the metabolic hyperbola, the hypercapnia that a given ventilation produces at
          constant carbon dioxide output; the working point is where the two cross. Raising the dose therefore does not simply reduce
          ventilation: it settles the patient at a higher PaCO₂ with ventilation only modestly reduced, which is why a sleepy
          postoperative patient can look as though they are breathing adequately. A sedative-hypnotic given alongside flattens the slope
          further.
        </>
      }
    >
      <FigGrid
        asideWidth={310}
        aside={
          <>
            <div>
              <PanelLabel>Opioid effect</PanelLabel>
              <Slider
                name="Dose" value={dose} min={0} max={100} step={1} onChange={setDose}
                format={(v) => String(Math.round(v))} unit="% of maximal effect" scale={['none', 'moderate', 'maximal']}
              />
            </div>
            <Readouts
              min={190}
              items={[
                { k: 'SLOPE', v: fmt.d2(slope), u: 'L·min⁻¹·mmHg⁻¹', ch: 'flow' },
                { k: 'INTERCEPT B', v: fmt.d1(b), u: 'mmHg', ch: 'art' },
                { k: 'STEADY PaCO₂', v: Number.isFinite(op.p) ? fmt.d1(op.p) : '–', u: 'mmHg', ch: 'art', delta: Number.isFinite(op.p) ? op.p - ctrl.p : undefined, deltaDigits: 1 },
                { k: 'STEADY V̇E', v: Number.isFinite(op.ve) ? fmt.d1(op.ve) : '–', u: 'L·min⁻¹', ch: 'flow', delta: Number.isFinite(op.ve) ? op.ve - ctrl.ve : undefined, deltaDigits: 1 },
              ]}
            />
            <p className="m-0 text-[14px] leading-[1.5] text-ink-2">
              Watch the intercept rather than the slope. Once it rises above the PaCO₂ you would consider normal, ventilating the
              patient to that value removes the only remaining stimulus to breathe.
            </p>
          </>
        }
      >
        <Plot w={470} h={330} x={xAxis} y={yAxis} label="Minute ventilation against arterial carbon dioxide tension, with and without an opioid">
          {(sx, sy) => (
            <>
              <path d={toPath(hyperbola, sx, sy)} stroke={ROLE.curve} strokeWidth={1.5} fill="none" />
              <text x={sx(58)} y={sy(K_MET / 58) - 8} fontSize={11} fill={ROLE.ink3} textAnchor="middle">metabolic hyperbola</text>

              <path d={toPath(controlLine, sx, sy)} stroke={ROLE.ink3} strokeWidth={1.5} strokeDasharray="5 4" fill="none" />
              <text x={sx(49)} y={sy(32)} fontSize={11.5} fill={ROLE.ink3} textAnchor="start">control</text>

              <path d={toPath(doseLine, sx, sy)} stroke={ROLE.antagonist} strokeWidth={2.4} fill="none" />

              {/* Extrapolated intercepts on the axis */}
              <path d={`M${sx(B0)} ${sy(0)}v7`} stroke={ROLE.ink3} strokeWidth={1.4} />
              <path d={`M${sx(b)} ${sy(0)}v9`} stroke={ROLE.antagonist} strokeWidth={2} />

              {/* Working points */}
              <circle cx={sx(ctrl.p)} cy={sy(ctrl.ve)} r={4.5} fill={ROLE.card} stroke={ROLE.ink3} strokeWidth={1.6} />
              {Number.isFinite(op.p) && (
                <>
                  <circle cx={sx(op.p)} cy={sy(op.ve)} r={6} fill={ROLE.antagonist} />
                  <path d={`M${sx(op.p)} ${sy(op.ve)}V${sy(0)}`} stroke={ROLE.antagonist} strokeWidth={1} strokeDasharray="3 3" />
                </>
              )}
            </>
          )}
        </Plot>
      </FigGrid>
    </Figure>
  )
}
