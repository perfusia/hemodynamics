import { useCallback, useRef } from 'react'
import { CASCADE_DEFAULT, responseOf, step, type CascadeParams } from '@/receptors/model/cascade'
import { ROLE, ease, telegraph, useFrame, useVisible, type LigandKind } from './anim'
import { Arrow, Bilayer, Channel, Drift, Enzyme, Flow, GPCR, GProtein, Gauge, Node, Region, Scene, Tag } from './kit'

interface S { g: number; m: number; rAct: number; gAct: number; ca: number; tension: number }

export interface GqSceneProps {
  /** Fraction of receptors occupied by agonist, 0 to 1. */
  occupancy: number
  /** Fraction occupied by a competing antagonist, 0 to 1. */
  blocked?: number
  /** Relative efficacy of the agonist at this receptor, 0 to 1. */
  efficacy?: number
  /** Free agonist in the bath, 0 to 1, for the drifting ligands. */
  bath: number
  bathAntagonist?: number
  /** Overrides for the kinetic sketch (receptor density, and so on). */
  params?: Partial<CascadeParams>
  running?: boolean
  ligand?: string
  receptor?: string
  receptorSub?: string
  kind?: LigandKind
}

const W = 760
const H = 430
const MY = 112

/**
 * The Gq pathway in vascular smooth muscle, from agonist binding to tension.
 * The drawing is driven by the cascade model: the G protein cycles at the
 * model's GTP-bound fraction, IP3 follows its synthesis and breakdown, and
 * calcium and tension follow IP3 with their own lags.
 */
export function GqScene({
  occupancy, blocked = 0, efficacy = 1, bath, bathAntagonist = 0, params, running = true,
  ligand = 'Norepinephrine', receptor = 'α₁ receptor', receptorSub = 'Gq-coupled', kind = 'agonist',
}: GqSceneProps) {
  const ref = useRef<HTMLDivElement>(null)
  const visible = useVisible(ref)
  const p: CascadeParams = { ...CASCADE_DEFAULT, ...params, stimulus: occupancy * efficacy }
  const mMax = p.kSyn / p.kDeg

  const advance = useCallback((s: S, dt: number, t: number): S => {
    const bound = telegraph(0, t, occupancy, 1.3)
    const c = step({ g: s.g, m: s.m }, p, dt)
    const gOn = telegraph(1, t, c.g, 1.1, 3)
    const ca = ease(s.ca, responseOf(c.m, p), dt, 0.5)
    return {
      g: c.g, m: c.m,
      rAct: ease(s.rAct, bound ? efficacy : 0, dt, 0.18),
      gAct: ease(s.gAct, gOn ? 1 : 0, dt, 0.28),
      ca,
      tension: ease(s.tension, ca, dt, 1.2),
    }
    // p is rebuilt each render from primitives listed below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [occupancy, efficacy, p.receptors, p.kOn, p.kOff, p.kSyn, p.kDeg, p.inhibition, p.basal, p.k50, p.hill])

  const { state: s, t } = useFrame<S>(() => ({ g: 0, m: 0, rAct: 0, gAct: 0, ca: 0, tension: 0 }), advance, running && visible)

  const boundNow = telegraph(0, t, occupancy, 1.3)
  const blockedNow = !boundNow && telegraph(0, t, blocked / Math.max(1 - occupancy, 1e-6), 1.3, 11)
  const ip3 = Math.min(1, s.m / mMax)
  const plc = s.gAct

  return (
    <div ref={ref}>
      <Scene w={W} h={H} label={`${ligand} at the ${receptor}: the Gq pathway from receptor to smooth muscle tension`}>
        <Region x={14} y={18}>Extracellular</Region>
        <Region x={14} y={MY + 54}>Cytosol</Region>

        <Drift n={30} level={bath} box={{ x: 8, y: 30, w: 420, h: MY - 52 }} t={t} kind={kind} seed={1} />
        {bathAntagonist > 0 && <Drift n={30} level={bathAntagonist} box={{ x: 8, y: 26, w: 420, h: MY - 46 }} t={t} kind="antagonist" seed={2} />}
        <Tag x={300} y={30} anchor="start" size={12} color={ROLE[kind]}>{ligand}</Tag>

        <Bilayer y={MY} w={W} />

        {/* Receptor and G protein */}
        <GPCR x={150} y={MY} bound={boundNow ? kind : blockedNow ? 'antagonist' : null} act={s.rAct} />
        <Tag x={150} y={MY - 56} size={12.5} weight={700} sub={receptorSub}>{receptor}</Tag>
        <GProtein x={212} y={MY + 62} act={s.gAct} family="q" dx={128} dy={-2} />

        {/* Effector and its products */}
        <Enzyme x={392} y={MY} act={plc} label="PLCβ" />
        <Tag x={392} y={MY - 22} size={11} weight={500} color={ROLE.ink2}>Phospholipase C</Tag>
        <Tag x={470} y={MY + 23} size={11} weight={700} color={ROLE.ink2}>PIP₂</Tag>
        <Arrow from={[452, MY + 19]} to={[420, MY + 19]} color={ROLE.ink3} width={1} />
        <Node x={548} y={MY + 18} label="DAG" act={ip3} w={50} h={22} />
        <Arrow from={[575, MY + 20]} to={[618, MY + 64]} color={ROLE.ink3} width={1.1} opacity={0.4 + 0.6 * ip3} />
        <Node x={650} y={MY + 78} label="PKC" act={ip3} w={56} sub="inhibits MLC phosphatase" />

        <Flow from={[392, MY + 70]} to={[262, 318]} rate={ip3} t={t} n={9} color={ROLE.messenger} r={3} seed={1} />
        <Tag x={300} y={MY + 112} size={12} weight={700} color={ROLE.messenger}>IP₃</Tag>

        {/* Sarcoplasmic reticulum */}
        <rect x={96} y={330} width={330} height={78} rx={18} fill={ROLE.plate} stroke={ROLE.rule} strokeWidth={1.2} />
        <Region x={116} y={398}>Sarcoplasmic reticulum</Region>
        <Drift n={34} level={1 - 0.45 * s.ca} box={{ x: 104, y: 340, w: 314, h: 44 }} t={t} shape="dot" color={ROLE.ion} r={2.6} seed={4} speed={0.6} />
        <Channel x={250} y={322} h={8} w={34} open={ip3} label="IP₃ receptor" labelBelow={false} />
        <Flow from={[250, 322]} to={[430, 262]} rate={s.ca} t={t} n={10} color={ROLE.ion} r={2.8} seed={2} spread={9} />

        {/* Cytosolic calcium and the contractile chain */}
        <Drift n={26} level={s.ca} box={{ x: 420, y: 218, w: 150, h: 76 }} t={t} shape="dot" color={ROLE.ion} r={2.8} seed={5} />
        <Tag x={446} y={214} size={12} weight={700} color={ROLE.ion} anchor="start">Ca²⁺</Tag>
        <Arrow from={[572, 262]} to={[606, 262]} color={ROLE.ink3} width={1.1} opacity={0.35 + 0.65 * s.ca} />
        <Node x={664} y={262} label="Ca²⁺-calmodulin" act={s.ca} w={112} color={ROLE.ion} />
        <Arrow from={[664, 277]} to={[664, 300]} color={ROLE.ink3} width={1.1} opacity={0.35 + 0.65 * s.ca} />
        <Node x={664} y={316} label="MLCK" act={s.ca} w={70} color={ROLE.ion} />
        <Arrow from={[664, 331]} to={[664, 352]} color={ROLE.ink3} width={1.1} opacity={0.35 + 0.65 * s.tension} />
        <Node x={664} y={368} label="Myosin LC-P" act={s.tension} w={96} color={ROLE.antagonist} />
        <Arrow from={[650, MY + 92]} to={[650, 246]} color={ROLE.ink3} width={1} dash="3 3" opacity={0.3 + 0.5 * ip3} />

        <Gauge x={470} y={404} w={150} value={s.tension} label="Tension" color={ROLE.antagonist} />
      </Scene>
    </div>
  )
}
