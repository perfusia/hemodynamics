import { useCallback, useRef, type ReactNode } from 'react'
import { CASCADE_DEFAULT, steady, step } from '@/receptors/model/cascade'
import { ROLE, ease, telegraph, useFrame, useVisible, type LigandKind } from './anim'
import { Arrow, Bilayer, Channel, Drift, Flow, GProtein, Ligand, Region, Scene, Tag } from './kit'

/**
 * The inhibitory (Gi/Go) synapse, drawn as one scene: a presynaptic terminal
 * above, the cleft, and a postsynaptic neuron below. The same receptor sits in
 * both membranes, and the two arms of the cascade are shown separately: the
 * alpha subunit inhibiting adenylyl cyclase, and the liberated beta-gamma
 * dimer closing presynaptic calcium channels and opening postsynaptic GIRK.
 */

const clamp01 = (v: number) => Math.max(0, Math.min(1, v))

/* ---------------------------------------------------------------------------
   Physiology
   ------------------------------------------------------------------------ */

/** Maximal fractional reduction in presynaptic calcium current at full Gi. */
const CA_INHIB = 0.7
/** Cooperativity of transmitter release on calcium entry (Dodge & Rahamimoff). */
const CA_POWER = 4
/** GIRK conductance at full Gi, relative to the resting leak conductance. */
const GK_MAX = 1.6
/** Transmitter-driven excitatory conductance at control release, same units. */
const GE_MAX = 1.2

const E_LEAK = -65
const E_K = -90
const E_EXC = 0

export interface SynapseState {
  gi: number
  camp: number
  gCa: number
  pr: number
  gK: number
  gE: number
  /** Postsynaptic membrane potential, mV. */
  vm: number
}

/** Membrane potential from three conductances in parallel with the leak. */
function potential(gK: number, gE: number): number {
  return (E_LEAK + gK * E_K + gE * E_EXC) / (1 + gK + gE)
}

/**
 * Steady state of the inhibitory synapse.
 *
 * `occupancy` is the fraction of receptors bound, `receptors` the receptor
 * density relative to normal, and `ptx` applies pertussis toxin, which
 * uncouples the receptor from Gi/Go entirely.
 */
export function synapseSteady(occupancy: number, receptors: number, ptx: boolean): SynapseState {
  const stimulus = ptx ? 0 : clamp01(occupancy)
  const gi = steady({ ...CASCADE_DEFAULT, stimulus, receptors: Math.max(receptors, 0) }).g
  const gCa = 1 - CA_INHIB * gi
  const pr = Math.pow(gCa, CA_POWER)
  const gK = GK_MAX * gi
  const gE = GE_MAX * pr
  return { gi, camp: 1 - gi, gCa, pr, gK, gE, vm: potential(gK, gE) }
}

/* ---------------------------------------------------------------------------
   Local drawing primitives
   ------------------------------------------------------------------------ */

/**
 * A seven-helix receptor that can sit either way round in a membrane. The
 * presynaptic terminal's floor faces the cleft, so its receptors bind from
 * below, which the kit's upward-facing GPCR cannot express.
 */
function Receptor7TM({
  x, yTop, h = 36, facing = 'up', bound = null, act = 0, label, sub,
}: {
  x: number; yTop: number; h?: number; facing?: 'up' | 'down'
  bound?: LigandKind | null; act?: number; label?: ReactNode; sub?: ReactNode
}) {
  const hw = 8
  const gap = 3
  const pitch = hw + gap
  const x0 = x - (7 * hw + 6 * gap) / 2
  const top = yTop - 9
  const bot = yTop + h + 9
  const on = act > 0.5
  const stroke = on ? ROLE.agonist : ROLE.ink
  const up = facing === 'up'
  const extY = up ? top : bot
  const cytY = up ? bot : top
  const bulge = up ? -9 : 9
  const helices: ReactNode[] = []
  const loops: string[] = []
  for (let i = 0; i < 7; i++) {
    const hx = x0 + i * pitch
    const swing = i === 5 ? act * 8 : 0
    helices.push(
      <rect
        key={i} x={hx} y={top} width={hw} height={bot - top} rx={hw / 2}
        fill={on ? 'color-mix(in oklab, var(--color-flow) 16%, var(--color-card))' : ROLE.card}
        stroke={stroke} strokeWidth={1.25}
        transform={swing ? `rotate(${up ? -swing : swing} ${hx + hw / 2} ${extY})` : undefined}
      />,
    )
    if (i < 6) {
      const a = hx + hw / 2
      const b = a + pitch
      const outside = i % 2 === 1
      const yy = outside ? extY : cytY
      const bl = outside ? bulge : -bulge
      loops.push(`M${a} ${yy}Q${(a + b) / 2} ${yy + bl * 1.9} ${b} ${yy}`)
    }
  }
  return (
    <g>
      <path d={loops.join('')} stroke={stroke} strokeWidth={1.05} fill="none" opacity={0.7} />
      {helices}
      {bound && <Ligand x={x} y={up ? top - 3 : bot + 3} kind={bound} r={6} />}
      {label && <Tag x={x} y={up ? top - 24 : top - 16} size={12} weight={700} sub={sub}>{label}</Tag>}
    </g>
  )
}

/** An effector enzyme in the membrane whose catalytic lobe projects to one side. */
function MembraneEnzyme({
  x, yTop, h = 36, up = true, act = 0, label, w = 50, color = ROLE.messenger,
}: { x: number; yTop: number; h?: number; up?: boolean; act?: number; label: ReactNode; w?: number; color?: string }) {
  const a = clamp01(act)
  const top = up ? yTop - 32 : yTop - 4
  const bot = up ? yTop + h + 4 : yTop + h + 32
  return (
    <g>
      <rect
        x={x - w / 2} y={top} width={w} height={bot - top} rx={13}
        fill={`color-mix(in oklab, ${color} ${Math.round(a * 34)}%, var(--color-card))`}
        stroke={a > 0.25 ? color : ROLE.ink} strokeWidth={1.4}
      />
      <text x={x} y={up ? yTop - 10 : yTop + h + 18} textAnchor="middle" fontSize={12} fontWeight={700} fill={ROLE.ink}>
        {label}
      </text>
    </g>
  )
}

/* ---------------------------------------------------------------------------
   The scene
   ------------------------------------------------------------------------ */

const W = 780
const H = 480
const PRE_MY = 196
const MEM_H = 36
const CLEFT_TOP = PRE_MY + MEM_H
const POST_MY = 352

interface S { g: number; m: number; rAct: number; gAct: number; camp: number; vm: number }

export interface SynapseSceneProps {
  /** Fraction of receptors occupied by agonist, 0 to 1. */
  occupancy: number
  /** Receptor density relative to normal. Tolerance lowers it. */
  receptors: number
  /** Pertussis toxin: uncouples the receptor from Gi/Go. */
  ptx?: boolean
  /** Free agonist in the cleft, 0 to 1, for the drifting ligands. */
  bath: number
  ligand?: string
  receptor?: string
  running?: boolean
}

export function SynapseScene({
  occupancy, receptors, ptx = false, bath, ligand = 'Fentanyl', receptor = 'μ opioid receptor', running = true,
}: SynapseSceneProps) {
  const ref = useRef<HTMLDivElement>(null)
  const visible = useVisible(ref)
  const stimulus = ptx ? 0 : clamp01(occupancy)
  const p = { ...CASCADE_DEFAULT, stimulus, receptors: Math.max(receptors, 0) }

  const advance = useCallback((s: S, dt: number, t: number): S => {
    const bound = telegraph(0, t, clamp01(occupancy), 1.3)
    const c = step({ g: s.g, m: s.m }, p, dt)
    const gOn = telegraph(1, t, c.g, 1.1, 3)
    const gCa = 1 - CA_INHIB * c.g
    const gK = GK_MAX * c.g
    const gE = GE_MAX * Math.pow(gCa, CA_POWER)
    return {
      g: c.g, m: c.m,
      rAct: ease(s.rAct, bound && !ptx ? 1 : 0, dt, 0.18),
      gAct: ease(s.gAct, gOn ? 1 : 0, dt, 0.28),
      camp: ease(s.camp, 1 - c.g, dt, 0.6),
      // Membrane time constant, about 50 ms.
      vm: ease(s.vm, potential(gK, gE), dt, 0.05),
    }
    // p is rebuilt from the primitives listed here on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [occupancy, ptx, p.receptors, p.kOn, p.kOff, p.basal])

  const { state: s, t } = useFrame<S>(
    () => ({ g: 0, m: 0, rAct: 0, gAct: 0, camp: 1, vm: potential(0, GE_MAX) }),
    advance,
    running && visible,
  )

  const boundNow = !ptx && telegraph(0, t, clamp01(occupancy), 1.3)
  const gi = s.g
  const gCa = 1 - CA_INHIB * gi
  const pr = Math.pow(gCa, CA_POWER)
  const girk = clamp01(gi)

  return (
    <div ref={ref}>
      <Scene w={W} h={H} label={`${ligand} at the ${receptor}: presynaptic inhibition of calcium entry and postsynaptic potassium conductance`}>
        {/* Presynaptic terminal */}
        <path
          d={`M${26} ${CLEFT_TOP}V${48}Q${26} ${26} ${48} ${26}H${464}Q${486} ${26} ${486} ${48}V${CLEFT_TOP}Z`}
          fill={ROLE.plate} stroke={ROLE.rule} strokeWidth={1.2}
        />
        <Region x={40} y={44}>Presynaptic terminal</Region>
        <Bilayer x={26} y={PRE_MY} w={460} />

        {/* cAMP falling as the alpha subunit inhibits adenylyl cyclase */}
        <Drift n={26} level={s.camp} box={{ x: 44, y: 58, w: 190, h: 96 }} t={t} shape="dot" color={ROLE.messenger} r={3} seed={7} />
        <Tag x={62} y={74} anchor="start" size={11.5} weight={700} color={ROLE.messenger}>cAMP</Tag>

        {/* Synaptic vesicles at the active zone */}
        <Drift n={8} level={1} box={{ x: 392, y: 62, w: 86, h: 110 }} t={t} shape="dot" color={ROLE.ink2} r={6} speed={0.35} seed={11} />
        <Tag x={436} y={54} size={11.5} weight={700} color={ROLE.ink2}>Vesicles</Tag>

        <Receptor7TM x={100} yTop={PRE_MY} facing="down" bound={boundNow ? 'agonist' : null} act={s.rAct} label={receptor} sub="presynaptic" />
        <GProtein x={165} y={170} act={s.gAct} family="i" dx={40} dy={0} />
        <MembraneEnzyme x={270} yTop={PRE_MY} act={s.camp} label="AC" />
        <Tag x={270} y={150} size={11} weight={500} color={ROLE.ink2}>Adenylyl cyclase</Tag>
        <Arrow from={[226, 172]} to={[245, 172]} color={ROLE.gprotein} width={1.5} inhibit opacity={0.25 + 0.75 * gi} />

        {/* Beta-gamma closing the voltage-gated calcium channel */}
        <Channel x={360} y={PRE_MY} open={gCa} label="Ca²⁺ channel" sub="N / P-Q type" />
        <Arrow from={[146, 182]} to={[336, 190]} color={ROLE.gprotein} width={1.5} inhibit bend={-54} opacity={0.2 + 0.8 * gi} />
        <Tag x={238} y={126} size={11} weight={700} color={ROLE.gprotein}>βγ</Tag>
        <Flow from={[360, 300]} to={[360, 150]} rate={gCa} t={t} n={8} color={ROLE.ion} r={3} seed={3} />
        <Tag x={384} y={168} anchor="start" size={11.5} weight={700} color={ROLE.ion}>Ca²⁺</Tag>

        {/* Transmitter release */}
        <Flow from={[438, 240]} to={[424, 344]} rate={pr} t={t} n={9} color={ROLE.ink2} r={3.4} spread={14} seed={5} />

        {/* Cleft */}
        <Region x={40} y={CLEFT_TOP + 20}>Synaptic cleft</Region>
        <Drift n={20} level={bath} box={{ x: 44, y: CLEFT_TOP + 28, w: 300, h: 72 }} t={t} kind="agonist" seed={1} />
        <Tag x={180} y={CLEFT_TOP + 20} anchor="start" size={12} color={ROLE.agonist}>{ligand}</Tag>

        {/* Postsynaptic neuron */}
        <Bilayer y={POST_MY} w={W} />
        <rect x={0} y={POST_MY + MEM_H} width={W} height={H - POST_MY - MEM_H} fill={ROLE.plate} opacity={0.5} />
        <Region x={14} y={H - 10}>Postsynaptic neuron</Region>

        <Receptor7TM x={100} yTop={POST_MY} facing="up" bound={boundNow ? 'agonist' : null} act={s.rAct} />
        <GProtein x={170} y={408} act={s.gAct} family="i" dx={26} dy={0} />
        <Channel x={300} y={POST_MY} open={girk} label="GIRK" sub="Kir3, βγ-gated" />
        <Arrow from={[150, 420]} to={[278, 402]} color={ROLE.gprotein} width={1.5} bend={-26} opacity={0.2 + 0.8 * gi} />
        <Flow from={[300, 430]} to={[300, 262]} rate={girk} t={t} n={8} color={ROLE.antagonist} r={3} seed={9} />
        <Tag x={324} y={286} anchor="start" size={11.5} weight={700} color={ROLE.antagonist}>K⁺</Tag>

        <Channel x={424} y={POST_MY} open={pr} label="AMPA" sub="transmitter-gated" labelBelow />
        <Tag x={620} y={424} size={15} weight={700} color={ROLE.ink} sub="membrane potential">
          {`${s.vm.toFixed(0)} mV`}
        </Tag>
      </Scene>
    </div>
  )
}
