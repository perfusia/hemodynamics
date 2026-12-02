import { useMemo, useRef, useState } from 'react'
import {
  BASE_TIME, chlorideCurrent, fadeRatio, gatingTerms, mgRelief, nernst, nmdaCurrent, nmdaOccupancy, nmdaOpen,
  openChannelBlock,
  nmjOccupancy, occupancyAtTwitch, openProbability, tofCount, tofRatio, trainOfFour, twitch,
} from '@/receptors/model/channel'
import { ROLE, useClock, useVisible } from '@/receptors/viz/anim'
import { GabaScene, NmdaScene, NmjScene, TofBars } from '@/receptors/viz/ChannelScene'
import { Figure, FigGrid } from '@/ui/Figure'
import { Button, Chips, PanelLabel, Slider } from '@/ui/Controls'
import { Readouts } from '@/ui/Readouts'
import { Plot } from '@/viz/Plot'
import { line, type Scale } from '@/viz/scale'
import { fmt } from '@/ui/format'

/** Map data points through the plot scales into an SVG path. */
/** Ketamine dissociation constant and the open fraction treated as fully activating. */
const KET_KD = 0.6
const KET_REF = 0.35

const toPath = (pts: [number, number][], sx: Scale, sy: Scale) => line(pts.map(([x, y]) => [sx(x), sy(y)]))

const RESTING_VM = -65

/* ==========================================================================
   Figure 3.1  GABA-A and the chloride equilibrium potential
   ======================================================================== */

type Modulator = 'none' | 'benzo' | 'barb' | 'both'

const MODULATORS: { value: Modulator; label: string; title: string }[] = [
  { value: 'none', label: 'GABA alone', title: 'No modulator' },
  { value: 'benzo', label: 'Benzodiazepine', title: 'Raises opening frequency' },
  { value: 'barb', label: 'Barbiturate', title: 'Raises mean open time, and gates directly at high dose' },
  { value: 'both', label: 'Both', title: 'Frequency and duration together' },
]

/**
 * The chloride channel and its driving force. Two readings are available in
 * one figure: where E_Cl sits for the concentrations the reader sets, and how
 * two drug classes reach the same open probability by different routes.
 */
export function FigureGaba() {
  const ref = useRef<HTMLDivElement>(null)
  const visible = useVisible(ref)
  const [running, setRunning] = useState(true)
  const t = useClock(running && visible)
  const [clIn, setClIn] = useState(8)
  const [vm, setVm] = useState(RESTING_VM)
  const [gaba, setGaba] = useState(0.6)
  const [mod, setMod] = useState<Modulator>('none')
  const [dose, setDose] = useState(1)

  const eCl = nernst(110, clIn, -1)
  // Benzodiazepines multiply opening frequency; barbiturates multiply open
  // time and, at high dose, gate the channel without GABA.
  const freqFold = mod === 'benzo' || mod === 'both' ? 1 + 2.6 * dose : 1
  const timeFold = mod === 'barb' || mod === 'both' ? 1 + 2.6 * dose : 1
  const direct = mod === 'barb' || mod === 'both' ? Math.max(0, dose - 0.55) * 0.07 : 0
  const params = { gaba, freqFold, timeFold, direct }
  const pOpen = openProbability(params)
  const terms = gatingTerms(params)
  const current = chlorideCurrent(vm, eCl, pOpen, 1)
  const hyperpolarizing = current > 0

  // Open probability against GABA for each modulator, at the current dose.
  const curves = useMemo(() => {
    const xs = Array.from({ length: 121 }, (_, i) => Math.pow(10, -2 + (i / 120) * 3))
    const mk = (f: number, tf: number, d: number): [number, number][] =>
      xs.map((g) => [Math.log10(g), openProbability({ gaba: g, freqFold: f, timeFold: tf, direct: d }) * 100])
    return {
      none: mk(1, 1, 0),
      benzo: mk(1 + 2.6 * dose, 1, 0),
      barb: mk(1, 1 + 2.6 * dose, Math.max(0, dose - 0.55) * 0.9),
    }
  }, [dose])

  return (
    <div ref={ref}>
      <Figure
        n="3.1" interactive
        title="The GABA-A receptor and the chloride driving force"
        actions={
          <>
            <Button small onClick={() => { setClIn(8); setVm(RESTING_VM); setGaba(0.6); setMod('none'); setDose(1) }}>Reset</Button>
            <Button small onClick={() => setRunning((r) => !r)}>{running ? 'Pause' : 'Play'}</Button>
          </>
        }
        caption={
          <>
            Opening a chloride channel does not inhibit a neuron by itself. What inhibits is the direction of the resulting current,
            which is set by the sign of V<sub>m</sub> − E<sub>Cl</sub> (Eq. 3.2). With a mature chloride gradient, E<sub>Cl</sub> sits
            just below the resting potential, so chloride enters and the membrane is clamped near E<sub>Cl</sub> and away from
            threshold. Raise intracellular chloride, as in an immature neuron, and the same channel depolarizes. The curves show a
            benzodiazepine and a barbiturate raising open probability by different routes: one raises opening frequency, the other open
            duration. Watch both ends of the axis. At the left, with almost no GABA present, the benzodiazepine curve sits at zero
            because a pure modulator has nothing to modulate, while at high dose the barbiturate is already above it, gating the channel
            without GABA. At the right the benzodiazepine curve runs into the unmodulated one and stops: raising GABA's apparent potency
            cannot open the channel more often than saturating GABA already does. The barbiturate has no such limit, because a longer
            open time raises the maximum itself. That is the structural reason one drug has a ceiling and the other does not.
          </>
        }
      >
        <FigGrid
          asideWidth={320}
          aside={
            <>
              <div>
                <PanelLabel>Chloride gradient</PanelLabel>
                <Slider
                  name="Intracellular Cl⁻" sym="[Cl⁻]ᵢ" value={clIn} min={4} max={40} step={0.5} onChange={setClIn}
                  format={(v) => v.toFixed(1)} unit="mmol·L⁻¹" scale={['4', '20', '40']} band={[5, 12]}
                />
              </div>
              <div>
                <PanelLabel>Membrane and transmitter</PanelLabel>
                <div className="flex flex-col gap-3">
                  <Slider
                    name="Membrane potential" sym="Vₘ" value={vm} min={-90} max={-30} step={1} onChange={setVm}
                    format={(v) => String(Math.round(v))} unit="mV" scale={['−90', '−60', '−30']}
                  />
                  <Slider
                    name="Synaptic GABA" value={gaba} min={0} max={10} step={0.05} onChange={setGaba}
                    format={(v) => v.toFixed(2)} unit="× EC₅₀" scale={['0', '5', '10']}
                  />
                </div>
              </div>
              <div>
                <PanelLabel>Modulator</PanelLabel>
                <div className="flex flex-col gap-3">
                  <Chips label="Positive allosteric modulator" value={mod} onChange={setMod} options={MODULATORS} />
                  <Slider
                    name="Modulator dose" value={dose} min={0} max={1} step={0.02} onChange={setDose} disabled={mod === 'none'}
                    format={(v) => v.toFixed(2)} unit="relative" scale={['0', '0.5', '1']}
                  />
                </div>
              </div>
              <Readouts
                min={126}
                items={[
                  { k: <>E(Cl⁻)</>, v: fmt.i(eCl), u: 'mV', ch: 'ven' },
                  { k: 'DRIVING FORCE', v: fmt.i(vm - eCl), u: <>V<sub>m</sub> − E(Cl⁻), mV</> },
                  { k: 'OPEN PROB.', v: fmt.pct(pOpen), u: 'of channels', ch: 'flow' },
                  { k: 'CURRENT', v: hyperpolarizing ? 'inward Cl⁻' : Math.abs(vm - eCl) < 0.5 ? 'none' : 'outward Cl⁻', u: hyperpolarizing ? 'hyperpolarizing' : Math.abs(vm - eCl) < 0.5 ? 'at equilibrium' : 'depolarizing', ch: hyperpolarizing ? 'ven' : 'art' },
                  { k: 'OPENING FREQ.', v: `${fmt.d1(terms.freq)}×`, u: 'relative', ch: 'pa' },
                  { k: 'MEAN OPEN TIME', v: `${fmt.d1(terms.time / BASE_TIME)}×`, u: 'relative', ch: 'art' },
                ]}
              />
            </>
          }
        >
          <div className="flex flex-col gap-3">
            <GabaScene
              t={t} pOpen={pOpen} vm={vm} eCl={eCl} gaba={Math.min(1, gaba / 4)}
              benzo={mod === 'benzo' || mod === 'both' ? dose : 0}
              barb={mod === 'barb' || mod === 'both' ? dose : 0}
              w={460} h={250}
            />
            <Plot
              w={460} h={210}
              x={{ domain: [-2, 1], step: 1, label: <>log<tspan baselineShift="sub" fontSize={9}>10</tspan> [GABA] / EC<tspan baselineShift="sub" fontSize={9}>50</tspan></>, fmt: (v) => (v === 0 ? '1' : v === -1 ? '0.1' : v === -2 ? '0.01' : '10') }}
              y={{ domain: [0, 100], step: 25, minor: 12.5, label: 'Open probability (%)' }}
              label="Channel open probability against GABA concentration for each modulator"
            >
              {(sx, sy) => (
                <>
                  <path d={toPath(curves.none, sx, sy)} stroke={ROLE.ink3} strokeWidth={1.4} strokeDasharray="5 4" fill="none" />
                  <path d={toPath(curves.benzo, sx, sy)} stroke={ROLE.partial} strokeWidth={2.2} fill="none" opacity={mod === 'benzo' || mod === 'both' ? 1 : 0.4} />
                  <path d={toPath(curves.barb, sx, sy)} stroke={ROLE.antagonist} strokeWidth={2.2} fill="none" opacity={mod === 'barb' || mod === 'both' ? 1 : 0.4} />
                  <text x={sx(-0.55)} y={sy(16)} fontSize={11} fill={ROLE.ink3}>GABA alone</text>
                  <text x={sx(0.95)} y={sy(26)} fontSize={11} fill={ROLE.partial} textAnchor="end">benzodiazepine</text>
                  <text x={sx(0.95)} y={sy(12)} fontSize={11} fill={ROLE.antagonist} textAnchor="end">barbiturate</text>
                  {gaba > 0 && (
                    <>
                      <path d={`M${sx(Math.max(-2, Math.log10(gaba)))} ${sy(0)}V${sy(pOpen * 100)}`} stroke={ROLE.ink3} strokeWidth={1} strokeDasharray="3 3" />
                      <circle cx={sx(Math.max(-2, Math.log10(gaba)))} cy={sy(pOpen * 100)} r={5} fill={ROLE.agonist} stroke={ROLE.ink} strokeWidth={1.2} />
                    </>
                  )}
                </>
              )}
            </Plot>
          </div>
        </FigGrid>
      </Figure>
    </div>
  )
}

/* ==========================================================================
   Figure 3.2  The NMDA receptor
   ======================================================================== */

/**
 * The coincidence detector. Three conditions must hold at once, and the
 * figure lets each be withdrawn in turn. Ketamine is applied as an
 * open-channel block, so its effect appears only where the channel opens.
 */
export function FigureNmda() {
  const ref = useRef<HTMLDivElement>(null)
  const visible = useVisible(ref)
  const [running, setRunning] = useState(true)
  const t = useClock(running && visible)
  const [vm, setVm] = useState(-65)
  const [glu, setGlu] = useState(3)
  const [gly, setGly] = useState(3)
  const [mg, setMg] = useState(1)
  const [ket, setKet] = useState(0)

  const base = { glutamate: glu, glycine: gly, mg, vm }
  // Open-channel block requires open channels: the fraction occluded scales
  // with how often the channel is open at this membrane potential.
  const openNoBlock = nmdaOpen(base)
  // Open-channel block needs open channels, so it scales with how often the
  // channel is open at this membrane potential. KET_KD and KET_REF are the
  // dissociation constant and the open fraction taken as fully activating.
  const block = openChannelBlock(ket, KET_KD, openNoBlock / KET_REF)
  const p = { ...base, ketamineBlock: block }
  const open = nmdaOpen(p)
  const relief = mgRelief(mg, vm)

  const iv = useMemo(() => {
    const vs = Array.from({ length: 141 }, (_, i) => -100 + i)
    const mk = (k: number): [number, number][] =>
      vs.map((v) => {
        const q = { glutamate: glu, glycine: gly, mg, vm: v }
        const noBlock = nmdaOpen(q)
        const b = openChannelBlock(k, KET_KD, noBlock / KET_REF)
        return [v, nmdaCurrent({ ...q, ketamineBlock: b }, 1, 0)]
      })
    return { control: mk(0), drug: mk(ket) }
  }, [glu, gly, mg, ket])

  // Where the current is most inward: the negative-slope region runs from the
  // left of the plot up to here, so the annotation should not be hard-coded.
  const peakV = useMemo(() => {
    let best = iv.control[0]
    for (const pt of iv.control) if (pt[1] < best[1]) best = pt
    return best[0]
  }, [iv])

  const span = useMemo(() => {
    const all = [...iv.control, ...iv.drug].map(([, y]) => y)
    const lo = Math.min(...all, 0)
    return Math.max(1e-6, -lo)
  }, [iv])

  return (
    <div ref={ref}>
      <Figure
        n="3.2" interactive
        title="The NMDA receptor as a coincidence detector"
        actions={
          <>
            <Button small onClick={() => { setVm(-65); setGlu(3); setGly(3); setMg(1); setKet(0) }}>Reset</Button>
            <Button small onClick={() => setRunning((r) => !r)}>{running ? 'Pause' : 'Play'}</Button>
          </>
        }
        caption={
          <>
            Current against membrane potential. Three conditions must hold together: glutamate bound, a glycine-site co-agonist bound,
            and the membrane depolarized enough to expel the magnesium ion from the pore (Eq. 3.4). Withdraw any one and the current
            disappears, which is why the receptor reports coincidence rather than transmitter alone. The resulting curve has a region of
            negative slope conductance: up to about −25 mV, where the current peaks, depolarizing the membrane increases inward current,
            because relief of the block outruns the fall in driving force. Ketamine blocks inside the open pore, so its effect grows where the channel
            is already open and spares quiet synapses.
          </>
        }
      >
        <FigGrid
          asideWidth={320}
          aside={
            <>
              <div>
                <PanelLabel>Membrane</PanelLabel>
                <Slider
                  name="Membrane potential" sym="Vₘ" value={vm} min={-100} max={20} step={1} onChange={setVm}
                  format={(v) => String(Math.round(v))} unit="mV" scale={['−100', '−40', '+20']}
                />
              </div>
              <div>
                <PanelLabel>Agonists</PanelLabel>
                <div className="flex flex-col gap-3">
                  <Slider name="Glutamate" value={glu} min={0} max={10} step={0.1} onChange={setGlu} format={(v) => v.toFixed(1)} unit="× EC₅₀" scale={['0', '5', '10']} />
                  <Slider name="Glycine / D-serine" value={gly} min={0} max={10} step={0.1} onChange={setGly} format={(v) => v.toFixed(1)} unit="× EC₅₀" scale={['0', '5', '10']} />
                </div>
              </div>
              <div>
                <PanelLabel>Blockers</PanelLabel>
                <div className="flex flex-col gap-3">
                  <Slider name="Extracellular Mg²⁺" value={mg} min={0} max={3} step={0.05} onChange={setMg} format={(v) => v.toFixed(2)} unit="mmol·L⁻¹" scale={['0', '1.5', '3']} band={[0.7, 1.1]} />
                  <Slider name="Ketamine" value={ket} min={0} max={3} step={0.05} onChange={setKet} format={(v) => v.toFixed(2)} unit="× K_d" scale={['0', '1.5', '3']} />
                </div>
              </div>
              <Readouts
                min={190}
                items={[
                  { k: 'BOTH SITES BOUND', v: fmt.pct(nmdaOccupancy(base)), u: 'of receptors', ch: 'flow' },
                  { k: 'Mg²⁺ RELIEVED', v: fmt.pct(relief), u: 'at this Vₘ', ch: 'pa' },
                  { k: 'OPEN PROB.', v: fmt.pct(open), u: 'of receptors', ch: 'ven' },
                  { k: 'OCCLUDED', v: fmt.pct(block), u: 'by ketamine', ch: 'art' },
                ]}
              />
              <p className="m-0 text-[14px] leading-[1.5] text-ink-2">
                Set the membrane to −80 mV and raise ketamine: almost nothing happens, because the channels are shut and the drug has no
                open pore to enter. Depolarize to −20 mV and the same dose takes hold.
              </p>
            </>
          }
        >
          <div className="flex flex-col gap-3">
            <NmdaScene
              t={t} open={open} relief={relief} glutamate={Math.min(1, glu / 4)} glycine={Math.min(1, gly / 4)}
              mg={Math.min(1, mg / 2)} ketamine={block} w={460} h={250}
            />
            <Plot
              w={460} h={220}
              x={{ domain: [-100, 20], step: 20, minor: 10, label: <>Membrane potential (mV)</> }}
              y={{ domain: [-1, 0.5], step: 0.25, label: 'Current (relative, inward negative)', fmt: (v) => v.toFixed(2) }}
              label="Current against membrane potential for the NMDA receptor"
            >
              {(sx, sy) => (
                <>
                  <path d={`M${sx(-100)} ${sy(0)}H${sx(20)}`} stroke={ROLE.rule} strokeWidth={1.2} />
                  <path d={toPath(iv.control.map(([v, y]) => [v, y / span]), sx, sy)} stroke={ROLE.ink3} strokeWidth={1.5} strokeDasharray={ket > 0 ? '5 4' : undefined} fill="none" />
                  {ket > 0 && <path d={toPath(iv.drug.map(([v, y]) => [v, y / span]), sx, sy)} stroke={ROLE.antagonist} strokeWidth={2.4} fill="none" />}
                  <circle cx={sx(vm)} cy={sy(nmdaCurrent(p, 1, 0) / span)} r={5.5} fill={ket > 0 ? ROLE.antagonist : ROLE.ion} />
                  <path d={`M${sx(vm)} ${sy(0.25)}V${sy(-1)}`} stroke={ROLE.ink3} strokeWidth={0.9} strokeDasharray="3 3" opacity={0.6} />
                  <text x={sx(-96)} y={sy(-0.93)} fontSize={11} fill={ROLE.ink3}>negative slope region</text>
                  <path d={`M${sx(-98)} ${sy(-0.86)}H${sx(peakV)}`} stroke={ROLE.ink3} strokeWidth={1} />
                  <path d={`M${sx(peakV)} ${sy(-0.82)}V${sy(-0.9)}`} stroke={ROLE.ink3} strokeWidth={1} />
                </>
              )}
            </Plot>
          </div>
        </FigGrid>
      </Figure>
    </div>
  )
}

/* ==========================================================================
   Figure 3.3  The margin of safety at the neuromuscular junction
   ======================================================================== */

type Junction = 'normal' | 'upregulated'

const JUNCTIONS: { value: Junction; label: string; title: string }[] = [
  { value: 'normal', label: 'Normal junction', title: 'Adult endplate receptors only' },
  { value: 'upregulated', label: 'Upregulated', title: 'Extrajunctional receptors after burn, denervation, or immobility' },
]

/**
 * Receptor reserve at the motor endplate. The flat region is the margin of
 * safety, and it is the reason a monitored twitch can look normal while most
 * receptors are occupied.
 */
export function FigureNmj() {
  const ref = useRef<HTMLDivElement>(null)
  const visible = useVisible(ref)
  const [running, setRunning] = useState(true)
  const t = useClock(running && visible)
  const [occ, setOcc] = useState(0.5)
  const [junction, setJunction] = useState<Junction>('normal')
  const [depolarizing, setDepolarizing] = useState(false)

  const receptors = junction === 'upregulated' ? 2 : 1
  // Convert the chosen occupancy into the blocker concentration that produces it.
  const blocker = occ >= 1 ? 1e9 : occ / (1 - occ)
  const p = { blocker, receptors }
  const height = twitch(p)
  const tof = trainOfFour(p, !depolarizing)
  const ratio = tofRatio(tof)
  const count = tofCount(tof)

  const curves = useMemo(() => {
    const xs = Array.from({ length: 161 }, (_, i) => (i / 160) * 0.995)
    const mk = (r: number): [number, number][] => xs.map((o) => [o * 100, twitch({ blocker: o / (1 - o), receptors: r }) * 100])
    const mkFade = (r: number): [number, number][] =>
      xs.map((o) => [o * 100, twitch({ blocker: o / (1 - o), receptors: r }) * fadeRatio(o) * 100])
    return { normal: mk(1), up: mk(2), fadeNormal: mkFade(1), fadeUp: mkFade(2) }
  }, [])

  const onsetOcc = occupancyAtTwitch(0.95, { receptors })
  const blockOcc = occupancyAtTwitch(0.02, { receptors })

  return (
    <div ref={ref}>
      <Figure
        n="3.3" interactive
        title="The margin of safety at the motor endplate"
        actions={
          <>
            <Button small onClick={() => { setOcc(0.5); setJunction('normal'); setDepolarizing(false) }}>Reset</Button>
            <Button small onClick={() => setRunning((r) => !r)}>{running ? 'Pause' : 'Play'}</Button>
          </>
        }
        caption={
          <>
            Twitch height against receptor occupancy. The curve is flat until roughly three quarters of nicotinic receptors are
            occupied, then falls steeply over the next fifteen percentage points: this is receptor reserve from Lesson 1, measured at
            the junction by Paton and Waud. Two consequences follow. A single twitch is an insensitive monitor, since it is normal while
            most receptors are already blocked, and recovery of the twitch is not recovery of the junction. Train-of-four fade,
            the lower trace, appears earlier, an effect usually attributed to blockade of the presynaptic receptor that sustains transmitter
            mobilization. Upregulated extrajunctional receptors enlarge the pool, which leaves more receptors free in absolute number at
            any given fraction occupied, so the twitch survives to higher occupancies and more drug is needed to abolish it. Note that
            the resistance does not come from the blocker occupying a smaller fraction: fractional occupancy is set by concentration and
            affinity alone, and is the same whatever the receptor density.
          </>
        }
      >
        <FigGrid
          asideWidth={320}
          aside={
            <>
              <div>
                <PanelLabel>Receptor occupancy</PanelLabel>
                <Slider
                  name="Occupied by blocker" value={occ} min={0} max={0.99} step={0.005} onChange={setOcc}
                  format={(v) => `${Math.round(v * 100)}`} unit="%" scale={['0', '50', '99']}
                />
              </div>
              <div>
                <PanelLabel>Junction</PanelLabel>
                <div className="flex flex-col gap-3">
                  <Chips label="Receptor population" value={junction} onChange={setJunction} options={JUNCTIONS} />
                  <Button small pressed={depolarizing} onClick={() => setDepolarizing((d) => !d)} title="Phase I succinylcholine block shows no fade">
                    Depolarizing block (phase I)
                  </Button>
                </div>
              </div>
              <Readouts
                min={118}
                items={[
                  { k: 'TWITCH HEIGHT', v: fmt.pct(height), u: 'of control', ch: 'art' },
                  { k: 'TOF RATIO', v: height < 0.02 ? '–' : fmt.d2(ratio), u: 'T4 / T1', ch: 'ven' },
                  { k: 'TOF COUNT', v: String(count), u: 'of 4' },
                  { k: 'TWITCH FALLS AT', v: `${Math.round(onsetOcc * 100)}%`, u: 'occupancy', ch: 'flow' },
                  { k: 'ABOLISHED AT', v: `${Math.round(blockOcc * 100)}%`, u: 'occupancy', ch: 'load' },
                  { k: 'FREE RECEPTORS', v: fmt.pct((1 - nmjOccupancy(p)) * receptors), u: 'relative to normal' },
                ]}
              />
              <TofBars tof={tof} w={300} h={92} label={depolarizing ? 'Train-of-four · phase I, no fade' : 'Train-of-four'} />
            </>
          }
        >
          <div className="flex flex-col gap-3">
            <Plot
              w={460} h={250}
              x={{ domain: [0, 100], step: 25, minor: 12.5, label: 'Receptors occupied (%)' }}
              y={{ domain: [0, 100], step: 25, minor: 12.5, label: 'Twitch height (% of control)' }}
              label="Twitch height against receptor occupancy, showing the margin of safety"
            >
              {(sx, sy) => (
                <>
                  <path d={toPath(curves.normal, sx, sy)} stroke={junction === 'normal' ? ROLE.antagonist : ROLE.curve} strokeWidth={junction === 'normal' ? 2.4 : 1.3} fill="none" opacity={junction === 'normal' ? 1 : 0.5} />
                  <path d={toPath(curves.up, sx, sy)} stroke={junction === 'upregulated' ? ROLE.antagonist : ROLE.curve} strokeWidth={junction === 'upregulated' ? 2.4 : 1.3} fill="none" opacity={junction === 'upregulated' ? 1 : 0.5} />
                  {!depolarizing && (
                    <path d={toPath(junction === 'upregulated' ? curves.fadeUp : curves.fadeNormal, sx, sy)} stroke={ROLE.ion} strokeWidth={1.6} strokeDasharray="5 4" fill="none" />
                  )}
                  {/* The flat region: the margin of safety. */}
                  <path d={`M${sx(0)} ${sy(100)}H${sx(onsetOcc * 100)}`} stroke={ROLE.agonist} strokeWidth={3} opacity={0.5} />
                  <text x={sx(onsetOcc * 100) - 6} y={sy(100) + 15} fontSize={11.5} fill={ROLE.agonist} textAnchor="end">margin of safety</text>
                  {!depolarizing && <text x={sx(97)} y={sy(44)} fontSize={11} fill={ROLE.ion} textAnchor="end">T4 (fade)</text>}
                  <text x={sx(97)} y={sy(66)} fontSize={11} fill={ROLE.antagonist} textAnchor="end">T1</text>
                  <path d={`M${sx(occ * 100)} ${sy(0)}V${sy(100)}`} stroke={ROLE.ink3} strokeWidth={1} strokeDasharray="3 3" />
                  <circle cx={sx(occ * 100)} cy={sy(height * 100)} r={5.5} fill={ROLE.antagonist} />
                </>
              )}
            </Plot>
            <NmjScene t={t} occupancy={nmjOccupancy(p)} twitchHeight={height} depolarizing={depolarizing} w={460} h={240} />
          </div>
        </FigGrid>
      </Figure>
    </div>
  )
}
