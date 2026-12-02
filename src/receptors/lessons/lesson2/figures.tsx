import { useMemo, useState } from 'react'
import { CASCADE_DEFAULT, steady } from '@/receptors/model/cascade'
import { logspace, occupancy } from '@/receptors/model/theory'
import {
  AGENTS, COUPLING, PDE_INHIBITION, RECEPTOR_LABEL, directEffects, pressureIndex, reflexHeartRate,
  type Receptor,
} from '@/receptors/model/adrenergic'
import { ROLE, bathLevel, fmtFold } from '@/receptors/viz/anim'
import { GqScene } from '@/receptors/viz/GqScene'
import { GsScene } from '@/receptors/viz/GsScene'
import { Figure, FigGrid } from '@/ui/Figure'
import { Button, Chips, PanelLabel, Segmented, Slider } from '@/ui/Controls'
import { Readouts } from '@/ui/Readouts'
import { Plot } from '@/viz/Plot'
import { line, type Scale } from '@/viz/scale'
import { fmt } from '@/ui/format'

const toPath = (pts: [number, number][], sx: Scale, sy: Scale) => line(pts.map(([x, y]) => [sx(x), sy(y)]))

/* ==========================================================================
   Figure 2.1  The two cascades side by side
   ======================================================================== */

type Pathway = 'gq' | 'gs'

/**
 * The same architecture in two tissues. Switching pathway swaps the receptor,
 * the G protein, the effector, and the second messenger, but the shape of the
 * chain is identical, which is the point of the figure.
 */
export function FigureCascades() {
  const [path, setPath] = useState<Pathway>('gq')
  const [logA, setLogA] = useState(-0.3)
  const [running, setRunning] = useState(true)
  const occ = occupancy(Math.pow(10, logA), 1)
  const ss = steady({ ...CASCADE_DEFAULT, stimulus: occ })
  const mMax = CASCADE_DEFAULT.kSyn / CASCADE_DEFAULT.kDeg

  return (
    <Figure
      n="2.1" interactive
      title="One architecture, two second messengers"
      actions={
        <>
          <Segmented
            label="Pathway" value={path} onChange={setPath}
            options={[{ value: 'gq', label: 'Gq · α₁ · vessel' }, { value: 'gs', label: 'Gs · β₁ · myocyte' }]}
          />
          <Button small onClick={() => setRunning((r) => !r)}>{running ? 'Pause' : 'Play'}</Button>
        </>
      }
      caption={
        <>
          The Gq pathway in vascular smooth muscle and the Gs pathway in a cardiac myocyte, driven by the same kinetic model. Both run
          receptor to G protein to effector enzyme to second messenger to response, and both amplify at every step: a minority of
          occupied receptors drives a near-maximal effect. What differs is the output. Gq raises inositol trisphosphate and releases
          stored calcium, which constricts the vessel; Gs raises cyclic AMP and activates protein kinase A, which phosphorylates the
          calcium handling proteins and strengthens contraction. The readouts give the steady state that the model settles to; the gauges
          inside the drawing show the live value climbing toward it, so after a change in concentration the two agree only once the
          cascade has equilibrated.
        </>
      }
    >
      <div className="flex flex-col gap-5">
        {path === 'gq' ? (
          <GqScene occupancy={occ} bath={bathLevel(logA)} running={running} />
        ) : (
          <GsScene occupancy={occ} bath={bathLevel(logA)} running={running} />
        )}
        <div className="flex flex-wrap gap-x-8 gap-y-5 border-t border-rule pt-4 font-sans">
          <div className="min-w-0 flex-1 basis-[260px]">
            <PanelLabel>Agonist concentration</PanelLabel>
            <Slider
              name={path === 'gq' ? 'Norepinephrine' : 'Dobutamine'} value={logA} min={-2.5} max={2} step={0.05}
              onChange={setLogA} format={fmtFold} unit={<>× K<sub>A</sub></>} scale={['0.003', '1', '100']}
            />
            <p className="m-0 mt-3 text-[14px] leading-[1.5] text-ink-2">
              <b className="text-ink">Coupling.</b> {path === 'gq' ? COUPLING.a1.effect : COUPLING.b1.effect}
            </p>
          </div>
          <div className="min-w-0 flex-1 basis-[420px]">
            <Readouts
              min={118}
              items={[
                { k: 'OCCUPANCY', v: fmt.pct(occ), u: 'of receptors', ch: 'flow' },
                { k: 'G PROTEIN ON', v: fmt.pct(ss.g), u: 'GTP-bound', ch: 'load' },
                { k: path === 'gq' ? 'IP₃' : 'cAMP', v: fmt.pct(ss.m / mMax), u: 'of maximum', ch: 'pa' },
                { k: path === 'gq' ? 'TENSION' : 'FORCE', v: fmt.pct(ss.response), u: 'at steady state', ch: 'art' },
              ]}
            />
          </div>
        </div>
      </div>
    </Figure>
  )
}

/* ==========================================================================
   Figure 2.2  Receptor profiles and the bedside consequence
   ======================================================================== */

const ORDER: Receptor[] = ['a1', 'a2', 'b1', 'b2', 'd1', 'v1']

/**
 * Each agent's receptor profile as a bar chart, with the direction of the
 * hemodynamic consequence computed from it. The reflex can be switched off,
 * which is how the figure separates a drug's direct effect from the body's
 * answer to it.
 */
export function FigureProfiles() {
  const [id, setId] = useState('norepinephrine')
  const [dose, setDose] = useState(0.6)
  const [reflex, setReflex] = useState(true)
  const agent = AGENTS.find((a) => a.id === id) ?? AGENTS[0]
  const e = directEffects(agent, dose)
  const dP = pressureIndex(e)
  const dHR = e.chronotropy - 1 + reflexHeartRate(dP, reflex ? 1 : 0)
  const pde = (PDE_INHIBITION[agent.id] ?? 0) * dose

  const arrow = (v: number, eps = 0.03) => (v > eps ? '↑' : v < -eps ? '↓' : '→')
  const strength = (v: number) => {
    const a = Math.abs(v)
    if (a < 0.03) return 'unchanged'
    if (a < 0.12) return 'slight'
    if (a < 0.3) return 'moderate'
    return 'marked'
  }

  return (
    <Figure
      n="2.2" interactive
      title="Receptor profile, dose, and the net hemodynamic effect"
      actions={<Button small onClick={() => { setId('norepinephrine'); setDose(0.6); setReflex(true) }}>Reset</Button>}
      caption={
        <>
          Relative receptor activity for each agent, with the direction of the resulting change in tone, contractility, and heart rate.
          The activities are ordinal teaching values that encode the emphasis of each drug across its receptors; they are not affinities
          and cannot be used to compare doses. Turning the baroreflex off separates the direct effect from the reflex answer, which is the
          only way to make sense of phenylephrine slowing the heart it never stimulated, or of isoproterenol raising rate twice over.
        </>
      }
    >
      <FigGrid
        asideWidth={320}
        aside={
          <>
            <div>
              <PanelLabel>Agent</PanelLabel>
              <Chips label="Vasoactive agent" value={id} onChange={setId} options={AGENTS.map((a) => ({ value: a.id, label: a.name }))} />
            </div>
            <div>
              <PanelLabel>Dose, as a fraction of the usual range</PanelLabel>
              <Slider
                name="Dose" value={dose} min={0} max={1} step={0.02} onChange={setDose}
                format={(v) => `${Math.round(v * 100)}`} unit="%" scale={['low', 'mid', 'high']}
              />
              {agent.dose && <p className="m-0 mt-1.5 text-[13px] text-ink-3">Usual range {agent.dose}</p>}
            </div>
            <div>
              <PanelLabel>Baroreflex</PanelLabel>
              <Segmented
                label="Baroreflex" value={reflex ? 'on' : 'off'} onChange={(v) => setReflex(v === 'on')}
                options={[{ value: 'on', label: 'Intact' }, { value: 'off', label: 'Blocked' }]}
              />
            </div>
            <Readouts
              min={104}
              items={[
                { k: 'TONE', v: arrow(e.tone - 1), u: strength(e.tone - 1), ch: 'art' },
                { k: 'INOTROPY', v: arrow(e.inotropy - 1), u: strength(e.inotropy - 1), ch: 'flow' },
                { k: 'PRESSURE', v: arrow(dP), u: strength(dP), ch: 'art' },
                { k: 'HEART RATE', v: arrow(dHR), u: strength(dHR), ch: 'ven' },
              ]}
            />
            <p className="m-0 text-[14px] leading-[1.5] text-ink-2">{agent.note}</p>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <svg viewBox="0 0 460 210" className="block h-auto w-full font-sans" role="img" aria-label={`Relative receptor activity of ${agent.name}`}>
            {ORDER.map((r, i) => {
              const v = (agent.at[r] ?? 0) * dose
              const y = 16 + i * 32
              const col = r === 'a1' || r === 'v1' ? ROLE.antagonist : r === 'a2' ? ROLE.gprotein : ROLE.agonist
              return (
                <g key={r}>
                  <text x={34} y={y + 13} textAnchor="end" fontSize={14} fontWeight={700} fill={ROLE.ink}>{RECEPTOR_LABEL[r]}</text>
                  <text x={44} y={y + 13} fontSize={10.5} fill={ROLE.ink3}>G{COUPLING[r].g}</text>
                  <rect x={76} y={y} width={330} height={18} rx={3} fill={ROLE.plate} stroke={ROLE.rule} strokeWidth={0.8} />
                  {v > 0.005 && <rect x={76} y={y} width={Math.max(3, v * 330)} height={18} rx={3} fill={col} />}
                  <text x={416} y={y + 13} fontSize={12} fill={v > 0.005 ? ROLE.ink : ROLE.ink3} style={{ fontVariantNumeric: 'tabular-nums' }}>
                    {v > 0.005 ? v.toFixed(2) : '–'}
                  </text>
                </g>
              )
            })}
            {pde > 0.01 && (
              <g>
                <text x={34} y={16 + 6 * 32 + 13} textAnchor="end" fontSize={12} fontWeight={700} fill={ROLE.messenger}>PDE3</text>
                <rect x={76} y={16 + 6 * 32} width={330} height={18} rx={3} fill={ROLE.plate} stroke={ROLE.rule} strokeWidth={0.8} />
                <rect x={76} y={16 + 6 * 32} width={Math.max(3, pde * 330)} height={18} rx={3} fill={ROLE.messenger} />
                <text x={416} y={16 + 6 * 32 + 13} fontSize={12} fill={ROLE.ink}>{pde.toFixed(2)}</text>
              </g>
            )}
          </svg>
          <p className="m-0 font-sans text-[13px] leading-[1.5] text-ink-3">
            Bars show activity at the labeled receptor at this dose, and each receptor has its own potency, so the profile changes shape
            as the dose rises rather than simply growing. Red marks the constrictors (α₁, V₁), teal the β and dopaminergic receptors
            that increase output or dilate, violet the α₂ receptors, whose postsynaptic vascular subtype constricts while the
            presynaptic one restrains transmitter release. Milrinone acts below the receptor, on phosphodiesterase 3, so its bar sits
            apart from the others.
          </p>
        </div>
      </FigGrid>
    </Figure>
  )
}

/* ==========================================================================
   Figure 2.3  Downregulation and the case for bypassing the receptor
   ======================================================================== */

const LOGS = logspace(-2.5, 2, 140)

/**
 * Why a phosphodiesterase inhibitor still works when beta receptors are
 * downregulated. The beta agonist curve collapses as receptor density falls,
 * because its stimulus enters at the top of the chain; milrinone acts on
 * cAMP breakdown, below the receptor, so its effect is preserved.
 */
export function FigureDownregulation() {
  const [density, setDensity] = useState(1)
  const [pde, setPde] = useState(0)
  const [logA, setLogA] = useState(0)

  const mMax = CASCADE_DEFAULT.kSyn / CASCADE_DEFAULT.kDeg
  const kDeg = CASCADE_DEFAULT.kDeg * (1 - Math.min(0.95, pde))

  const curveAt = useMemo(
    () => (dens: number, inhibition: number): [number, number][] =>
      LOGS.map((a) => {
        const occ = occupancy(a, 1)
        const ss = steady({
          ...CASCADE_DEFAULT,
          stimulus: occ,
          receptors: dens,
          kDeg: CASCADE_DEFAULT.kDeg * (1 - Math.min(0.95, inhibition)),
          basal: 0.06,
        })
        return [Math.log10(a), ss.response * 100]
      }),
    [],
  )

  const normal = useMemo(() => curveAt(1, 0), [curveAt])
  const current = useMemo(() => curveAt(density, pde), [curveAt, density, pde])

  const occ = occupancy(Math.pow(10, logA), 1)
  const ss = steady({ ...CASCADE_DEFAULT, stimulus: occ, receptors: density, kDeg, basal: 0.06 })
  const rest = steady({ ...CASCADE_DEFAULT, stimulus: 0, receptors: density, kDeg, basal: 0.06 })

  return (
    <Figure
      n="2.3" interactive
      title="Downregulation, and why milrinone does not care"
      actions={<Button small onClick={() => { setDensity(1); setPde(0); setLogA(0) }}>Reset</Button>}
      caption={
        <>
          Response of the Gs cascade to a β agonist as receptor density falls, which is what chronic catecholamine exposure in heart
          failure produces. The grey curve is the normal receptor complement. Because the agonist's stimulus enters at the top of the
          chain, losing receptors lowers the whole curve once the reserve is spent. Inhibiting phosphodiesterase raises cAMP by slowing
          its breakdown instead, which is a step below the receptor, so the effect survives downregulation and adds to whatever
          β stimulation remains. Note that the resting response rises with phosphodiesterase inhibition even at zero agonist, since basal
          cyclase activity is no longer being cleared as quickly.
        </>
      }
    >
      <FigGrid
        asideWidth={300}
        aside={
          <>
            <div>
              <PanelLabel>Receptor density</PanelLabel>
              <Slider
                name="β receptors" value={density} min={0.1} max={1} step={0.02} onChange={setDensity}
                format={(v) => String(Math.round(v * 100))} unit="% of normal" scale={['10', '55', '100']}
              />
            </div>
            <div>
              <PanelLabel>Phosphodiesterase 3 inhibition</PanelLabel>
              <Slider
                name="Milrinone" value={pde} min={0} max={0.8} step={0.02} onChange={setPde}
                format={(v) => String(Math.round(v * 100))} unit="% slowed" scale={['none', '40', '80']}
              />
            </div>
            <div>
              <PanelLabel>β agonist</PanelLabel>
              <Slider
                name="Dobutamine" value={logA} min={-2.5} max={2} step={0.05} onChange={setLogA}
                format={fmtFold} unit={<>× K<sub>A</sub></>} scale={['0.003', '1', '100']}
              />
            </div>
            <Readouts
              min={112}
              items={[
                { k: 'cAMP', v: fmt.pct(ss.m / mMax), u: 'of maximum', ch: 'pa' },
                { k: 'FORCE', v: fmt.pct(ss.response), u: 'of maximum', ch: 'art' },
                { k: 'AT REST', v: fmt.pct(rest.response), u: 'no agonist', ch: 'ink3' },
              ]}
            />
          </>
        }
      >
        <div className="flex flex-col gap-3">
          <Plot
            w={460} h={260}
            x={{ domain: [-2.5, 2], step: 1, label: <>log<tspan baselineShift="sub" fontSize={9}>10</tspan> [β agonist] / K<tspan baselineShift="sub" fontSize={9}>A</tspan></>, fmt: (v) => (v === 0 ? '1' : `10${v < 0 ? '⁻' : ''}${['⁰', '¹', '²', '³'][Math.abs(v)] ?? ''}`) }}
            y={{ domain: [0, 100], step: 25, minor: 12.5, label: 'Contractile force (% of maximum)' }}
            label="Contractile force against beta agonist concentration at different receptor densities"
          >
            {(sx, sy) => (
              <>
                <path d={toPath(normal, sx, sy)} stroke={ROLE.ink3} strokeWidth={1.4} strokeDasharray="5 4" fill="none" />
                <text x={sx(1.5)} y={sy(96)} fontSize={11.5} fill={ROLE.ink3} textAnchor="middle">normal receptors</text>
                <path d={toPath(current, sx, sy)} stroke={ROLE.antagonist} strokeWidth={2.4} fill="none" />
                <circle cx={sx(logA)} cy={sy(ss.response * 100)} r={5.5} fill={ROLE.antagonist} />
                <path d={`M${sx(logA)} ${sy(0)}V${sy(ss.response * 100)}`} stroke={ROLE.ink3} strokeWidth={1} strokeDasharray="3 3" />
                <path d={`M${sx(-2.5)} ${sy(rest.response * 100)}H${sx(2)}`} stroke={ROLE.messenger} strokeWidth={1} strokeDasharray="2 4" />
                <text x={sx(-2.4)} y={sy(rest.response * 100) - 6} fontSize={11} fill={ROLE.messenger}>resting force</text>
              </>
            )}
          </Plot>
          <GsScene
            occupancy={occ} bath={bathLevel(logA)} receptors={density} pdeInhibition={pde}
            ligand="Dobutamine" receptorLabel="β₁ receptor"
          />
        </div>
      </FigGrid>
    </Figure>
  )
}
