import { useCallback, useRef } from 'react'
import { CASCADE_DEFAULT, responseOf, step, type CascadeParams } from '@/receptors/model/cascade'
import { ROLE, ease, telegraph, useFrame, useVisible, type LigandKind } from './anim'
import { Arrow, Bilayer, Channel, Drift, Enzyme, Flow, GPCR, GProtein, Gauge, Node, Region, Scene, Tag } from './kit'

interface S { g: number; m: number; rAct: number; gAct: number; pka: number; ca: number; force: number }

export interface GsSceneProps {
  /** Fraction of beta receptors occupied by agonist, 0 to 1. */
  occupancy: number
  /** Free agonist in the bath, 0 to 1. */
  bath: number
  /** Receptor density relative to normal; below 1 is downregulation. */
  receptors?: number
  /** Phosphodiesterase inhibition, 0 to 1, which slows cAMP breakdown. */
  pdeInhibition?: number
  /** Gi tone opposing adenylyl cyclase, 0 to 1. */
  giTone?: number
  running?: boolean
  ligand?: string
  receptorLabel?: string
  kind?: LigandKind
}

const W = 760
const H = 440
const MY = 104

/**
 * The Gs pathway in a cardiac myocyte, from beta receptor to contractile
 * force. Gs activates adenylyl cyclase; cAMP activates protein kinase A,
 * which phosphorylates the L-type calcium channel, phospholamban, and
 * troponin I. The drawing is driven by the cascade model, so lowering
 * receptor density or inhibiting phosphodiesterase changes it the way the
 * equations say it should.
 */
export function GsScene({
  occupancy, bath, receptors = 1, pdeInhibition = 0, giTone = 0, running = true,
  ligand = 'Dobutamine', receptorLabel = 'β₁ receptor', kind = 'agonist',
}: GsSceneProps) {
  const ref = useRef<HTMLDivElement>(null)
  const visible = useVisible(ref)
  const kDeg = CASCADE_DEFAULT.kDeg * (1 - Math.min(0.95, pdeInhibition))
  const p: CascadeParams = {
    ...CASCADE_DEFAULT,
    stimulus: occupancy,
    receptors,
    kDeg,
    inhibition: giTone,
    basal: 0.06,
  }
  const mMax = CASCADE_DEFAULT.kSyn / CASCADE_DEFAULT.kDeg

  const advance = useCallback((s: S, dt: number, t: number): S => {
    const bound = telegraph(0, t, occupancy, 1.2)
    const c = step({ g: s.g, m: s.m }, p, dt)
    const gOn = telegraph(1, t, c.g, 1.05, 3)
    const pka = ease(s.pka, responseOf(c.m, p), dt, 0.45)
    const ca = ease(s.ca, pka, dt, 0.8)
    return {
      g: c.g, m: c.m,
      rAct: ease(s.rAct, bound ? 1 : 0, dt, 0.16),
      gAct: ease(s.gAct, gOn ? 1 : 0, dt, 0.26),
      pka, ca,
      force: ease(s.force, ca, dt, 1.1),
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [occupancy, p.receptors, p.kOn, p.kOff, p.kSyn, p.kDeg, p.inhibition, p.basal, p.k50, p.hill])

  const { state: s, t } = useFrame<S>(() => ({ g: 0, m: 0, rAct: 0, gAct: 0, pka: 0, ca: 0, force: 0 }), advance, running && visible)
  const boundNow = telegraph(0, t, occupancy, 1.2)
  const camp = Math.min(1, s.m / mMax)

  return (
    <div ref={ref}>
      <Scene w={W} h={H} label={`${ligand} at the ${receptorLabel} of a cardiac myocyte: the Gs pathway from receptor to contractile force`}>
        <Region x={14} y={18}>Extracellular</Region>
        <Region x={14} y={MY + 52}>Myocyte cytosol</Region>

        <Drift n={28} level={bath} box={{ x: 8, y: 26, w: 400, h: MY - 48 }} t={t} kind={kind} seed={1} />
        <Tag x={286} y={30} anchor="start" size={12} color={ROLE[kind]}>{ligand}</Tag>

        <Bilayer y={MY} w={W} />

        <GPCR x={140} y={MY} bound={boundNow ? kind : null} act={s.rAct} />
        <Tag x={140} y={MY - 54} size={12.5} weight={700} sub={receptors < 0.95 ? `${Math.round(receptors * 100)}% of normal density` : 'Gs-coupled'}>{receptorLabel}</Tag>
        <GProtein x={206} y={MY + 60} act={s.gAct} family="s" dx={132} dy={-4} />

        <Enzyme x={380} y={MY} act={s.gAct} label="AC" sub="Adenylyl cyclase" w={50} />
        <Flow from={[380, MY + 66]} to={[300, 214]} rate={camp} t={t} n={8} color={ROLE.messenger} r={3} seed={1} />
        <Tag x={300} y={200} size={12.5} weight={700} color={ROLE.messenger}>cAMP</Tag>

        {/* Phosphodiesterase: the exit route for cAMP */}
        <Node x={168} y={214} label="PDE3" act={1 - pdeInhibition} w={58} color={ROLE.ink3} />
        <Arrow from={[268, 210]} to={[200, 210]} color={ROLE.ink3} width={1.1} opacity={0.35 + 0.65 * camp} />
        <Tag x={232} y={236} size={10.5} weight={500} color={ROLE.ink3}>breakdown</Tag>
        {pdeInhibition > 0.05 && (
          <>
            <Arrow from={[168, 268]} to={[168, 234]} color={ROLE.antagonist} width={1.6} inhibit />
            <Tag x={168} y={286} size={11.5} weight={700} color={ROLE.antagonist}>Milrinone</Tag>
          </>
        )}

        <Arrow from={[332, 214]} to={[392, 214]} color={ROLE.ink3} width={1.2} opacity={0.3 + 0.7 * camp} />
        <Node x={442} y={214} label="PKA" act={s.pka} w={60} />

        {/* Three PKA targets */}
        <Arrow from={[472, 206]} to={[530, 150]} color={ROLE.ink3} width={1.1} opacity={0.3 + 0.7 * s.pka} />
        <Arrow from={[472, 214]} to={[560, 252]} color={ROLE.ink3} width={1.1} opacity={0.3 + 0.7 * s.pka} />
        <Arrow from={[452, 232]} to={[452, 330]} color={ROLE.ink3} width={1.1} opacity={0.3 + 0.7 * s.pka} />

        <Channel x={592} y={MY} open={s.pka} label="L-type Ca²⁺" w={40} />
        <Flow from={[592, MY + 50]} to={[560, 212]} rate={s.ca} t={t} n={7} color={ROLE.ion} r={2.8} seed={6} />
        <Node x={640} y={258} label="Phospholamban" act={s.pka} w={118} sub="relieves SERCA inhibition" color={ROLE.ion} />
        <Node x={452} y={346} label="Troponin I" act={s.pka} w={88} sub="speeds relaxation" color={ROLE.ion} />

        {/* Sarcoplasmic reticulum and the calcium transient */}
        <rect x={520} y={300} width={220} height={66} rx={16} fill={ROLE.plate} stroke={ROLE.rule} strokeWidth={1.2} />
        <Region x={534} y={357}>Sarcoplasmic reticulum</Region>
        <Drift n={30} level={0.35 + 0.6 * s.pka} box={{ x: 528, y: 308, w: 204, h: 34 }} t={t} shape="dot" color={ROLE.ion} r={2.6} seed={4} speed={0.7} />
        <Flow from={[600, 300]} to={[560, 230]} rate={s.ca} t={t} n={6} color={ROLE.ion} r={2.6} seed={7} spread={8} />

        <Gauge x={40} y={332} w={160} value={camp} label="cAMP" color={ROLE.messenger} />
        <Gauge x={40} y={372} w={160} value={s.force} label="Contractile force" color={ROLE.antagonist} />
        <Gauge x={40} y={412} w={160} value={s.ca} label="Ca²⁺ transient" color={ROLE.ion} />
      </Scene>
    </div>
  )
}
