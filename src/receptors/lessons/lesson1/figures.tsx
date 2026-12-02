import { useMemo, useRef, useState } from 'react'
import {
  doseRatio, ec50, emax, logspace, occupancy, occupancyCompetitive, occupancyTwo, reserveRatio,
  response, responseCompetitive, responseTwo, type Agonist,
} from '@/receptors/model/theory'
import { ROLE, fmtFold, useClock, useVisible } from '@/receptors/viz/anim'
import { ReceptorField } from '@/receptors/viz/kit'
import { Figure, FigGrid } from '@/ui/Figure'
import { Button, Chips, PanelLabel, Slider } from '@/ui/Controls'
import { Readouts } from '@/ui/Readouts'
import { Plot } from '@/viz/Plot'
import { line, type Scale } from '@/viz/scale'
import { fmt } from '@/ui/format'

/** Map data points through the plot scales into an SVG path. */
const toPath = (pts: [number, number][], sx: Scale, sy: Scale) => line(pts.map(([x, y]) => [sx(x), sy(y)]))

const KA = (
  <>
    K<tspan baselineShift="sub" fontSize={9}>A</tspan>
  </>
)

const LOG_LO = -3
const LOG_HI = 3
const XS = logspace(LOG_LO, LOG_HI, 160)

/** Shared log-concentration axis: labeled in multiples of K_A. */
const xAxis = {
  domain: [LOG_LO, LOG_HI] as [number, number],
  step: 1,
  label: <>log<tspan baselineShift="sub" fontSize={9}>10</tspan> [A] / {KA}</>,
  fmt: (v: number) => (v === 0 ? '1' : v > 0 ? `10${sup(v)}` : `10${sup(v)}`),
}
function sup(v: number): string {
  const map: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶' }
  return String(v).split('').map((c) => map[c] ?? c).join('')
}
const pctAxis = (label: string) => ({ domain: [0, 100] as [number, number], step: 25, minor: 12.5, label })

/* ==========================================================================
   Figure 1.1  Occupancy
   ======================================================================== */

/**
 * The binding curve, with a field of individual receptors beneath it. The
 * curve is the time average of the field, which is what makes a "fraction
 * occupied" meaningful for a single receptor.
 */
export function FigureOccupancy() {
  const ref = useRef<HTMLDivElement>(null)
  const visible = useVisible(ref)
  const [logA, setLogA] = useState(0)
  const [running, setRunning] = useState(true)
  const t = useClock(running && visible)
  const a = Math.pow(10, logA)
  const rho = occupancy(a, 1)
  const curve = useMemo<[number, number][]>(() => XS.map((x) => [Math.log10(x), occupancy(x, 1) * 100]), [])

  return (
    <div ref={ref}>
      <Figure
        n="1.1" interactive
        title="Occupancy as a function of concentration"
        actions={<Button small onClick={() => setRunning((r) => !r)}>{running ? 'Pause' : 'Play'}</Button>}
        caption={
          <>
            The Hill-Langmuir relation (Eq. 1.2) plotted against log concentration, with a strip of membrane below it. Each receptor
            binds and releases independently; the curve is the fraction occupied at any instant, averaged over the population. Half the
            receptors are occupied when the concentration equals K<sub>A</sub>, and moving from 10% to 90% occupancy takes a
            roughly eighty-one-fold change in concentration, which is why the curve is drawn on a logarithmic axis.
          </>
        }
      >
        <FigGrid
          aside={
            <>
              <div>
                <PanelLabel>Agonist concentration</PanelLabel>
                <Slider
                  name="Agonist" value={logA} min={LOG_LO} max={LOG_HI} step={0.05} onChange={setLogA}
                  format={fmtFold} unit={<>× K<sub>A</sub></>} scale={['0.001', '1', '1000']}
                />
              </div>
              <Readouts
                min={116}
                items={[
                  { k: 'OCCUPANCY', v: fmt.pct(rho), u: 'of receptors', ch: 'flow' },
                  { k: 'FREE RECEPTORS', v: fmt.pct(1 - rho), u: 'unoccupied' },
                ]}
              />
              <p className="m-0 text-[14px] leading-[1.5] text-ink-2">
                At 100 × K<sub>A</sub> the curve is almost flat: adding more agonist cannot raise occupancy much further, because
                there are few free receptors left to occupy. This saturation, not potency, is what sets a ceiling on binding.
              </p>
            </>
          }
        >
          <div className="flex flex-col gap-3">
            <Plot w={460} h={250} x={xAxis} y={pctAxis('Receptors occupied (%)')} label="Fractional occupancy against log agonist concentration">
              {(sx, sy) => (
                <>
                  <path d={toPath(curve, sx, sy)} stroke={ROLE.agonist} strokeWidth={2.2} fill="none" />
                  <path d={`M${sx(LOG_LO)} ${sy(50)}H${sx(0)}M${sx(0)} ${sy(50)}V${sy(0)}`} stroke={ROLE.ink3} strokeWidth={1} strokeDasharray="4 4" fill="none" />
                  <text x={sx(LOG_LO) + 6} y={sy(50) - 6} fontSize={11.5} fill={ROLE.ink3}>50% at {KA}</text>
                  <circle cx={sx(logA)} cy={sy(rho * 100)} r={5.5} fill={ROLE.agonist} />
                  <path d={`M${sx(logA)} ${sy(0)}V${sy(rho * 100)}`} stroke={ROLE.agonist} strokeWidth={1} strokeDasharray="3 3" />
                </>
              )}
            </Plot>
            <ReceptorField
              t={t} n={14} rhoA={rho} freeA={(logA - LOG_LO) / (LOG_HI - LOG_LO)} w={460} h={160}
              label="A strip of membrane in which each receptor binds and releases agonist independently"
            />
          </div>
        </FigGrid>
      </Figure>
    </div>
  )
}

/* ==========================================================================
   Figure 1.2  Efficacy and receptor reserve
   ======================================================================== */

const AGONISTS: { id: string; name: string; note: string; ag: Agonist }[] = [
  { id: 'full', name: 'High efficacy', note: 'τ = 100', ag: { ka: 1, tau: 100 } },
  { id: 'mod', name: 'Moderate', note: 'τ = 10', ag: { ka: 1, tau: 10 } },
  { id: 'partial', name: 'Partial', note: 'τ = 1', ag: { ka: 1, tau: 1 } },
  { id: 'weak', name: 'Weak partial', note: 'τ = 0.25', ag: { ka: 1, tau: 0.25 } },
]

/**
 * Occupancy against response for agonists that share one affinity and differ
 * only in efficacy. It separates two ideas that the word "strong" conflates:
 * where the curve sits (potency) and how high it reaches (efficacy).
 */
export function FigureEfficacy() {
  const [id, setId] = useState('full')
  const [reserve, setReserve] = useState(100)
  const sel = AGONISTS.find((x) => x.id === id) ?? AGONISTS[0]
  const ag: Agonist = { ka: 1, tau: (sel.ag.tau * reserve) / 100 }
  const occ = useMemo<[number, number][]>(() => XS.map((x) => [Math.log10(x), occupancy(x, 1) * 100]), [])
  const curves = useMemo(
    () => AGONISTS.map((x) => ({
      id: x.id,
      pts: XS.map((v) => [Math.log10(v), response(v, { ka: 1, tau: (x.ag.tau * reserve) / 100 }) * 100] as [number, number]),
    })),
    [reserve],
  )
  const e50 = ec50(ag)

  return (
    <Figure
      n="1.2" interactive
      title="Efficacy, potency, and receptor reserve"
      actions={<Button small onClick={() => { setId('full'); setReserve(100) }}>Reset</Button>}
      caption={
        <>
          Response curves from the operational model (Eq. 1.3) for four agonists with identical affinity (K<sub>A</sub> = 1) that
          differ only in efficacy, τ. Efficacy sets the ceiling; because the tissue amplifies, it also shifts potency. The grey curve is
          occupancy. A high-efficacy agonist reaches a half-maximal response at about 1% occupancy, the gap called receptor reserve, and
          responds to irreversible receptor loss by shifting right before its maximum falls. A partial agonist has no reserve to spend,
          so the same loss lowers its ceiling at once.
        </>
      }
    >
      <FigGrid
        aside={
          <>
            <div>
              <PanelLabel>Agonist</PanelLabel>
              <Chips
                label="Agonist efficacy" value={id} onChange={setId}
                options={AGONISTS.map((x) => ({ value: x.id, label: <>{x.name} <span className="text-ink-3">{x.note}</span></> }))}
              />
            </div>
            <div>
              <PanelLabel>Receptors remaining</PanelLabel>
              <Slider
                name="Receptors" value={reserve} min={5} max={100} step={1} onChange={setReserve}
                format={(v) => String(Math.round(v))} unit="%" scale={['5', '50', '100']}
              />
            </div>
            <Readouts
              min={122}
              items={[
                { k: 'MAX RESPONSE', v: fmt.pct(emax(ag)), u: 'of tissue max', ch: 'flow' },
                { k: 'EC₅₀', v: fmtFold(Math.log10(e50)), u: <>× K<sub>A</sub></> },
                { k: 'OCC. AT EC₅₀', v: fmt.pct(occupancy(e50, 1)), u: 'of receptors', ch: 'load' },
                { k: 'RESERVE', v: `${fmt.d1(reserveRatio(ag))}×`, u: <>K<sub>A</sub> / EC₅₀</> },
              ]}
            />
            <p className="m-0 text-[14px] leading-[1.5] text-ink-2">
              Lower the receptors remaining and watch which curve moves and which one falls. The slider removes receptors rather than
              occupying them, which is the Furchgott experiment and not competition: a high-efficacy agonist spends its reserve and
              shifts right, while a partial agonist has none to spend and loses its ceiling at once.
            </p>
          </>
        }
      >
        <Plot w={460} h={300} x={xAxis} y={pctAxis('Response (% of tissue maximum)')} label="Response against log concentration for agonists differing in efficacy">
          {(sx, sy) => (
            <>
              <path d={toPath(occ, sx, sy)} stroke={ROLE.ink3} strokeWidth={1.3} strokeDasharray="5 4" fill="none" />
              <text x={sx(2.1)} y={sy(88)} fontSize={11.5} fill={ROLE.ink3} textAnchor="middle">occupancy</text>
              {curves.map((c) => (
                <path key={c.id} d={toPath(c.pts, sx, sy)} stroke={c.id === id ? ROLE.agonist : ROLE.curve} strokeWidth={c.id === id ? 2.4 : 1.2} fill="none" opacity={c.id === id ? 1 : 0.55} />
              ))}
              <path d={`M${sx(Math.log10(e50))} ${sy(0)}V${sy((emax(ag) * 100) / 2)}H${sx(LOG_LO)}`} stroke={ROLE.agonist} strokeWidth={1} strokeDasharray="3 3" fill="none" />
              <circle cx={sx(Math.log10(e50))} cy={sy((emax(ag) * 100) / 2)} r={5} fill={ROLE.agonist} />
              <text x={sx(Math.log10(e50))} y={sy(0) + 32} fontSize={11.5} fill={ROLE.agonist} textAnchor="middle">EC₅₀</text>
            </>
          )}
        </Plot>
      </FigGrid>
    </Figure>
  )
}

/* ==========================================================================
   Figure 1.3  Antagonism
   ======================================================================== */

type Mode = 'competitive' | 'irreversible' | 'partial'

const MODES: { value: Mode; label: string }[] = [
  { value: 'competitive', label: 'Competitive' },
  { value: 'irreversible', label: 'Irreversible' },
  { value: 'partial', label: 'Partial agonist' },
]

const FULL: Agonist = { ka: 1, tau: 30 }
const PARTIAL: Agonist = { ka: 1, tau: 0.8 }

/**
 * The three ways a second drug changes an agonist's curve: a surmountable
 * rightward shift, a fall in maximum, and the dual behavior of a partial
 * agonist, which raises a low response and lowers a high one.
 */
export function FigureAntagonism() {
  const ref = useRef<HTMLDivElement>(null)
  const visible = useVisible(ref)
  const [mode, setMode] = useState<Mode>('competitive')
  const [logB, setLogB] = useState(0.5)
  const [logA, setLogA] = useState(0)
  const [running, setRunning] = useState(true)
  const t = useClock(running && visible)
  const b = Math.pow(10, logB)
  const a = Math.pow(10, logA)

  const control = useMemo<[number, number][]>(() => XS.map((x) => [Math.log10(x), response(x, FULL) * 100]), [])
  const treated = useMemo<[number, number][]>(() => {
    const f = mode === 'competitive'
      ? (x: number) => responseCompetitive(x, FULL, b, 1)
      : mode === 'irreversible'
        ? (x: number) => response(x, { ...FULL, tau: FULL.tau / (1 + b) })
        : (x: number) => responseTwo(x, FULL, b, PARTIAL)
    return XS.map((x) => [Math.log10(x), f(x) * 100])
  }, [mode, b])

  const resp =
    mode === 'competitive' ? responseCompetitive(a, FULL, b, 1)
      : mode === 'irreversible' ? response(a, { ...FULL, tau: FULL.tau / (1 + b) })
        : responseTwo(a, FULL, b, PARTIAL)
  // Irreversible inactivation needs two different fractions, and conflating
  // them is easy. The surviving fraction is 1/(1 + [B]/K_B); the agonist then
  // occupies occupancy(a) OF THOSE SURVIVORS, which is what the readout
  // reports. The membrane drawing needs the share of the original pool
  // instead, so it takes the product. The inactivated fraction does not depend
  // on agonist at all.
  const left = 1 / (1 + b)
  const occAofLeft = occupancy(a, 1)
  const occA =
    mode === 'partial' ? occupancyTwo(a, 1, b, 1).a
      : mode === 'competitive' ? occupancyCompetitive(a, 1, b, 1)
        : occAofLeft * left
  const occB = mode === 'irreversible' ? 1 - left : occupancyTwo(a, 1, b, 1).p
  const kindB = mode === 'partial' ? 'partial' : 'antagonist'

  return (
    <div ref={ref}>
      <Figure
        n="1.3" interactive
        title="Three ways to oppose an agonist"
        actions={<Button small onClick={() => setRunning((r) => !r)}>{running ? 'Pause' : 'Play'}</Button>}
        caption={
          <>
            A high-efficacy agonist (τ = 30) alone, in grey, and in the presence of a second drug, in color. A competitive antagonist
            shifts the curve to the right by the dose ratio 1 + [B]/K<sub>B</sub> and is surmountable: enough agonist restores the full
            response. An irreversible antagonist removes receptors, so once the reserve is spent the maximum falls and no amount of
            agonist recovers it. A partial agonist competes for the same site but contributes its own small stimulus, so it raises the
            response when agonist is scarce and caps it when agonist is plentiful.
          </>
        }
      >
        <FigGrid
          asideWidth={320}
          aside={
            <>
              <div>
                <PanelLabel>Second drug</PanelLabel>
                <Chips label="Mode of antagonism" value={mode} onChange={setMode} options={MODES} />
              </div>
              <div>
                <PanelLabel>Concentrations</PanelLabel>
                <div className="flex flex-col gap-3">
                  <Slider
                    name={mode === 'partial' ? 'Partial agonist' : 'Antagonist'} value={logB} min={-1} max={2.5} step={0.05}
                    onChange={setLogB} format={fmtFold} unit={<>× K<sub>B</sub></>} scale={['0.1', '10', '320']}
                  />
                  <Slider
                    name="Agonist" value={logA} min={LOG_LO} max={LOG_HI} step={0.05}
                    onChange={setLogA} format={fmtFold} unit={<>× K<sub>A</sub></>} scale={['0.001', '1', '1000']}
                  />
                </div>
              </div>
              <Readouts
                min={112}
                items={[
                  { k: 'RESPONSE', v: fmt.pct(resp), u: 'of tissue max', ch: 'art' },
                  mode === 'competitive'
                    ? { k: 'DOSE RATIO', v: `${fmt.d1(doseRatio(b, 1))}×`, u: 'rightward shift' }
                    : mode === 'irreversible'
                      ? { k: 'MAX RESPONSE', v: fmt.pct(emax({ ...FULL, tau: FULL.tau / (1 + b) })), u: 'ceiling now' }
                      : { k: 'CEILING', v: fmt.pct(emax(PARTIAL)), u: 'partial agonist' },
                  mode === 'irreversible'
                    ? { k: 'AGONIST BOUND', v: fmt.pct(occAofLeft), u: 'of those left', ch: 'flow' }
                    : { k: 'AGONIST BOUND', v: fmt.pct(occA), u: 'of receptors', ch: 'flow' },
                  mode === 'irreversible'
                    ? { k: 'INACTIVATED', v: fmt.pct(occB), u: 'of the pool', ch: 'art' }
                    : { k: 'BLOCKER BOUND', v: fmt.pct(occB), u: 'of receptors', ch: mode === 'partial' ? 'pa' : 'art' },
                ]}
              />
            </>
          }
        >
          <div className="flex flex-col gap-3">
            <Plot w={460} h={250} x={xAxis} y={pctAxis('Response (% of tissue maximum)')} label="Agonist response curves with and without a second drug">
              {(sx, sy) => (
                <>
                  <path d={toPath(control, sx, sy)} stroke={ROLE.ink3} strokeWidth={1.4} strokeDasharray="5 4" fill="none" />
                  <text x={sx(-2.3)} y={sy(92)} fontSize={11.5} fill={ROLE.ink3}>alone</text>
                  <path d={toPath(treated, sx, sy)} stroke={mode === 'partial' ? ROLE.partial : ROLE.antagonist} strokeWidth={2.4} fill="none" />
                  <circle cx={sx(logA)} cy={sy(resp * 100)} r={5.5} fill={mode === 'partial' ? ROLE.partial : ROLE.antagonist} />
                  <path d={`M${sx(logA)} ${sy(0)}V${sy(resp * 100)}`} stroke={ROLE.ink3} strokeWidth={1} strokeDasharray="3 3" />
                </>
              )}
            </Plot>
            <ReceptorField
              t={t} n={14} rhoA={occA} rhoB={occB} kindB={kindB} freeA={(logA - LOG_LO) / (LOG_HI - LOG_LO)} freeB={(logB + 1) / 3.5}
              w={460} h={160} seed={3}
              label="Receptors occupied by agonist, by the second drug, or free"
            />
          </div>
        </FigGrid>
      </Figure>
    </div>
  )
}
