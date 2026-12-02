import type { ReactNode } from 'react'
import { ROLE, bounce, rnd, telegraph } from './anim'
import { Bilayer, Drift, Flow, Ligand, Region, Scene, Tag } from './kit'

/**
 * Scenes for the ligand-gated channels of Lesson 3. Each one draws a pore
 * through a bilayer with its agonist sites, and shows the permeant ion moving
 * in the direction its electrochemical gradient dictates.
 */

/* ---------------------------------------------------------------------------
   Shared pore
   ------------------------------------------------------------------------ */

/**
 * A pentameric channel seen from the side: two outer subunits with an
 * extracellular vestibule, drawn so that the pore width tracks `open`.
 * `sites` places agonist pockets on the vestibule shoulders.
 */
function Pore({
  x, y, h, open, w = 54, color, sites = [], blocked = false,
}: {
  x: number; y: number; h: number; open: number; w?: number; color: string
  sites?: ({ filled: boolean; kind?: 'agonist' | 'partial' } | null)[]
  blocked?: boolean
}) {
  const o = Math.max(0, Math.min(1, open))
  const pore = 2.5 + o * 10
  const half = (w - pore) / 2
  const top = y - 16
  const bot = y + h + 10
  const on = o > 0.25
  const fill = on ? `color-mix(in oklab, ${color} 18%, var(--color-card))` : ROLE.card
  const stroke = on ? color : ROLE.ink
  // Each half is a funnel: wide at the extracellular mouth, narrow in the membrane.
  const leftHalf = `M${x - pore / 2 - half - 7} ${top}L${x - pore / 2 - half + 1} ${y - 2}V${bot - 6}Q${x - pore / 2 - half + 1} ${bot} ${x - pore / 2 - half + 7} ${bot}H${x - pore / 2 - 4}Q${x - pore / 2} ${bot} ${x - pore / 2} ${bot - 6}V${y - 2}L${x - pore / 2 - 2} ${top}Z`
  const rightHalf = `M${x + pore / 2 + half + 7} ${top}L${x + pore / 2 + half - 1} ${y - 2}V${bot - 6}Q${x + pore / 2 + half - 1} ${bot} ${x + pore / 2 + half - 7} ${bot}H${x + pore / 2 + 4}Q${x + pore / 2} ${bot} ${x + pore / 2} ${bot - 6}V${y - 2}L${x + pore / 2 + 2} ${top}Z`
  return (
    <g>
      <path d={leftHalf} fill={fill} stroke={stroke} strokeWidth={1.5} strokeLinejoin="round" />
      <path d={rightHalf} fill={fill} stroke={stroke} strokeWidth={1.5} strokeLinejoin="round" />
      {o < 0.1 && !blocked && <path d={`M${x - 4} ${y + h / 2}H${x + 4}`} stroke={ROLE.ink} strokeWidth={2.4} strokeLinecap="round" />}
      {sites.map((s, i) => {
        const sx = x + (i === 0 ? -1 : 1) * (pore / 2 + half / 2 + 1)
        return (
          <g key={i}>
            <circle cx={sx} cy={top + 7} r={5.6} fill={ROLE.card} stroke={s?.filled ? ROLE.agonist : ROLE.rule} strokeWidth={1.3} />
            {s?.filled && <Ligand x={sx} y={top + 7} kind={s.kind ?? 'agonist'} r={4} />}
          </g>
        )
      })}
    </g>
  )
}

/* ---------------------------------------------------------------------------
   GABA-A
   ------------------------------------------------------------------------ */

/**
 * The GABA-A receptor with its chloride current. The channel flickers at the
 * model's open probability, and chloride moves in the direction set by
 * (Vm - E_Cl): inward, and therefore hyperpolarizing, whenever the membrane
 * sits above the chloride equilibrium potential.
 */
export function GabaScene({
  t, pOpen, vm, eCl, gaba, benzo = 0, barb = 0, w = 460, h = 250,
}: {
  t: number
  /** Open probability from the gating model, 0 to 1. */
  pOpen: number
  vm: number
  eCl: number
  /** Synaptic GABA, 0 to 1, for the drifting transmitter. */
  gaba: number
  benzo?: number
  barb?: number
  w?: number; h?: number
}) {
  const my = 92
  const mh = 38
  const cx = w / 2
  const drive = vm - eCl
  // Inward chloride flux hyperpolarizes; the sign of the driving force sets direction.
  const inward = drive > 0
  const rate = Math.min(1, Math.abs(drive) / 30) * pOpen
  const open = telegraph(7, t, pOpen, 0.45, 2) ? Math.max(0.35, pOpen) : 0.04
  return (
    <Scene w={w} h={h} label="The GABA-A receptor: a chloride channel whose current direction follows the chloride equilibrium potential">
      <Region x={12} y={16}>Extracellular</Region>
      <Region x={12} y={h - 8}>Cytosol</Region>
      <Drift n={26} level={gaba} box={{ x: 8, y: 24, w: w - 16, h: my - 48 }} t={t} kind="agonist" seed={1} r={3.2} />
      <Tag x={16} y={40} anchor="start" size={11.5} color={ROLE.agonist}>GABA</Tag>
      <Bilayer y={my} w={w} h={mh} />
      <Pore x={cx} y={my} h={mh} open={open} color={ROLE.ion} sites={[{ filled: gaba > 0.08 }, { filled: gaba > 0.25 }]} />
      <Tag x={cx} y={my - 30} size={12.5} weight={700} sub="pentamer, 2 GABA sites">GABA-A</Tag>

      {/* Chloride moving through the pore, in the direction the gradient sets. */}
      <Flow
        from={inward ? [cx, my - 10] : [cx, my + mh + 16]}
        to={inward ? [cx, my + mh + 20] : [cx, my - 14]}
        rate={rate} t={t} n={8} color={ROLE.ion} r={3.1} spread={5} seed={4} speed={1.1}
      />
      <Tag x={cx + 34} y={my + mh / 2 + 6} anchor="start" size={12} weight={700} color={ROLE.ion}>Cl⁻</Tag>

      {/* Modulator sites, drawn on the subunit interfaces rather than the pore. */}
      {benzo > 0 && (
        <g>
          <circle cx={cx - 52} cy={my + 8} r={7} fill={`color-mix(in oklab, ${ROLE.partial} ${Math.round(40 + benzo * 40)}%, var(--color-card))`} stroke={ROLE.partial} strokeWidth={1.3} />
          <Tag x={cx - 52} y={my - 6} size={10.5} weight={700} color={ROLE.partial}>BZD</Tag>
        </g>
      )}
      {barb > 0 && (
        <g>
          <circle cx={cx + 52} cy={my + 8} r={7} fill={`color-mix(in oklab, ${ROLE.antagonist} ${Math.round(40 + barb * 40)}%, var(--color-card))`} stroke={ROLE.antagonist} strokeWidth={1.3} />
          <Tag x={cx + 52} y={my - 6} size={10.5} weight={700} color={ROLE.antagonist}>Barb</Tag>
        </g>
      )}

      {/* Membrane potential and the chloride equilibrium potential on one scale. */}
      <MembraneScale x={28} y={h - 46} w={w - 56} vm={vm} eCl={eCl} />
    </Scene>
  )
}

/** A horizontal voltage scale marking Vm, E_Cl, and the firing threshold. */
function MembraneScale({ x, y, w, vm, eCl, threshold = -50 }: { x: number; y: number; w: number; vm: number; eCl: number; threshold?: number }) {
  const lo = -100
  const hi = -20
  const px = (v: number) => x + ((Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo)) * w
  return (
    <g>
      <path d={`M${x} ${y}H${x + w}`} stroke={ROLE.rule} strokeWidth={1.2} />
      {[-100, -80, -60, -40, -20].map((v) => (
        <g key={v}>
          <path d={`M${px(v)} ${y - 3}V${y + 3}`} stroke={ROLE.rule} strokeWidth={1} />
          <text x={px(v)} y={y + 15} textAnchor="middle" fontSize={9.5} fill={ROLE.ink3}>{v}</text>
        </g>
      ))}
      <path d={`M${px(threshold)} ${y - 10}V${y + 4}`} stroke={ROLE.ink3} strokeWidth={1.1} strokeDasharray="3 2" />
      <text x={px(threshold)} y={y - 14} textAnchor="middle" fontSize={9.5} fill={ROLE.ink3}>threshold</text>
      <g>
        <path d={`M${px(eCl)} ${y - 9}V${y + 9}`} stroke={ROLE.ion} strokeWidth={2} />
        <text x={px(eCl)} y={y + 25} textAnchor="middle" fontSize={10.5} fontWeight={700} fill={ROLE.ion}>E(Cl⁻)</text>
      </g>
      <circle cx={px(vm)} cy={y} r={5} fill={ROLE.ink} />
      <text x={px(vm)} y={y - 11} textAnchor="middle" fontSize={10.5} fontWeight={700} fill={ROLE.ink} paintOrder="stroke" stroke={ROLE.card} strokeWidth={3}>Vm</text>
    </g>
  )
}

/* ---------------------------------------------------------------------------
   NMDA
   ------------------------------------------------------------------------ */

/**
 * The NMDA receptor: two agonist requirements and a magnesium ion sitting in
 * the pore. The ion is drawn inside the channel while the block holds and
 * leaves when depolarization relieves it; calcium then enters.
 */
export function NmdaScene({
  t, open, relief, glutamate, glycine, mg, ketamine = 0, w = 460, h = 250,
}: {
  t: number
  /** Open probability after agonists, magnesium, and any blocker. */
  open: number
  /** Fraction of the magnesium block relieved, 0 to 1. */
  relief: number
  glutamate: number
  glycine: number
  /** Extracellular magnesium, scaled 0 to 1 for the drawing. */
  mg: number
  ketamine?: number
  w?: number; h?: number
}) {
  const my = 86
  const mh = 38
  const cx = w / 2
  const gate = glutamate > 0.08 && glycine > 0.08
  const flick = gate && telegraph(11, t, Math.max(open, 0.02), 0.4, 5)
  const poreOpen = flick ? Math.max(0.4, open) : 0.05
  // The magnesium ion rides in the pore while the block holds.
  const mgIn = mg > 0.02 && relief < 0.75
  const mgY = my + mh / 2 + (1 - relief) * 4 + Math.sin(t * 3) * 1.5
  return (
    <Scene w={w} h={h} label="The NMDA receptor: glutamate, a co-agonist, and relief of the magnesium block are all required">
      <Region x={12} y={16}>Extracellular</Region>
      <Region x={12} y={h - 8}>Cytosol</Region>
      <Drift n={16} level={glutamate} box={{ x: 8, y: 22, w: (w - 16) / 2 - 8, h: my - 46 }} t={t} kind="agonist" seed={1} r={3.2} />
      <Drift n={16} level={glycine} box={{ x: w / 2 + 8, y: 22, w: (w - 16) / 2 - 8, h: my - 46 }} t={t} kind="partial" seed={2} r={3.2} />
      <Tag x={14} y={38} anchor="start" size={11} color={ROLE.agonist}>Glutamate</Tag>
      <Tag x={w - 14} y={38} anchor="end" size={11} color={ROLE.partial}>Glycine</Tag>
      {mg > 0.02 && <Drift n={10} level={mg} box={{ x: 8, y: my - 34, w: w - 16, h: 22 }} t={t} shape="dot" color={ROLE.messenger} r={3.4} seed={6} speed={0.7} />}

      <Bilayer y={my} w={w} h={mh} />
      <Pore
        x={cx} y={my} h={mh} open={poreOpen} color={ROLE.ion} blocked={mgIn}
        sites={[{ filled: glutamate > 0.08 }, { filled: glycine > 0.08, kind: 'partial' }]}
      />
      <Tag x={cx} y={my - 32} size={12.5} weight={700} sub="glutamate + glycine">NMDA</Tag>

      {mgIn && (
        <g>
          <circle cx={cx} cy={mgY} r={5.4} fill={ROLE.messenger} />
          <text x={cx + 12} y={mgY + 4} fontSize={10.5} fontWeight={700} fill={ROLE.messenger}>Mg²⁺</text>
        </g>
      )}
      {ketamine > 0 && (
        <g>
          <rect x={cx - 5} y={my + mh / 2 - 14} width={10} height={10} rx={1.5} fill={ROLE.antagonist} opacity={0.45 + 0.55 * ketamine} />
          <Tag x={cx + 42} y={my + 2} anchor="start" size={10.5} weight={700} color={ROLE.antagonist}>ketamine</Tag>
        </g>
      )}

      <Flow from={[cx, my - 12]} to={[cx, my + mh + 28]} rate={open} t={t} n={8} color={ROLE.ion} r={3.2} spread={5} seed={4} speed={1.1} />
      <Tag x={cx + 36} y={my + mh + 24} anchor="start" size={12} weight={700} color={ROLE.ion}>Ca²⁺, Na⁺</Tag>
      <Drift n={18} level={open} box={{ x: 40, y: my + mh + 34, w: w - 80, h: h - (my + mh + 52) }} t={t} shape="dot" color={ROLE.ion} r={2.8} seed={9} />
    </Scene>
  )
}

/* ---------------------------------------------------------------------------
   Neuromuscular junction
   ------------------------------------------------------------------------ */

/**
 * The motor endplate: a nerve terminal releasing acetylcholine onto a field
 * of nicotinic receptors, some occupied by a non-depolarizing blocker. The
 * point of the picture is the count: the twitch survives until very few
 * receptors remain free.
 */
export function NmjScene({
  t, occupancy, twitchHeight, n = 16, depolarizing = false, w = 460, h = 240,
}: {
  t: number
  /** Fraction of receptors occupied by the blocker, 0 to 1. */
  occupancy: number
  /** Twitch height as a fraction of control, for the muscle shading. */
  twitchHeight: number
  n?: number
  /** Succinylcholine: the "blocker" is itself an agonist and holds the channel open. */
  depolarizing?: boolean
  w?: number; h?: number
}) {
  const my = 128
  const mh = 34
  const pitch = (w - 48) / n
  // A deterministic subset is occupied, so the count on screen matches the number.
  const occupied = (i: number) => rnd(i * 13 + 7, 2) < occupancy
  const release = 0.35 + 0.3 * bounce(t * 0.45)
  return (
    <Scene w={w} h={h} label="The motor endplate: acetylcholine competing with a neuromuscular blocking drug for nicotinic receptors">
      {/* Nerve terminal */}
      <path d={`M24 10H${w - 24}Q${w - 10} 10 ${w - 10} 26V58Q${w - 10} 74 ${w - 24} 74H24Q10 74 10 58V26Q10 10 24 10Z`} fill={ROLE.plate} stroke={ROLE.rule} strokeWidth={1.2} />
      <Region x={26} y={30}>Motor nerve terminal</Region>
      <Drift n={16} level={0.85} box={{ x: 26, y: 36, w: w - 52, h: 30 }} t={t} kind="agonist" seed={3} r={3} speed={0.8} />

      {/* Synaptic cleft */}
      <Region x={26} y={92}>Synaptic cleft</Region>
      <Drift n={30} level={release} box={{ x: 20, y: 80, w: w - 40, h: my - 92 }} t={t} kind="agonist" seed={1} r={3} />
      {occupancy > 0.02 && <Drift n={26} level={occupancy} box={{ x: 20, y: 80, w: w - 40, h: my - 92 }} t={t} kind="antagonist" seed={2} r={3.2} />}

      <Bilayer y={my} w={w} h={mh} />
      {Array.from({ length: n }, (_, i) => {
        const x = 24 + pitch * (i + 0.5)
        const occ = occupied(i)
        // A free receptor flickers open with transmitter; an occupied one cannot.
        const lit = !occ && telegraph(i + 40, t, 0.55, 0.5, 7)
        const held = depolarizing && occ
        const openAmt = held ? 0.8 : lit ? 0.7 : 0.05
        const color = held ? ROLE.antagonist : ROLE.ion
        return (
          <g key={i}>
            <Pore
              x={x} y={my} h={mh} open={openAmt} w={Math.min(30, pitch - 3)} color={color}
              sites={[{ filled: occ || lit, kind: occ ? 'partial' : 'agonist' }]}
              blocked={occ && !depolarizing}
            />
            {occ && !depolarizing && (
              <rect x={x - 4.2} y={my - 24.5} width={8.4} height={8.4} rx={1.2} fill={ROLE.antagonist} />
            )}
          </g>
        )
      })}

      {/* Muscle fiber: shading follows the twitch. */}
      <rect
        x={14} y={my + mh + 14} width={w - 28} height={h - (my + mh + 26)} rx={6}
        fill={`color-mix(in oklab, ${ROLE.antagonist} ${Math.round(twitchHeight * 26)}%, var(--color-plate))`}
        stroke={ROLE.rule} strokeWidth={1.1}
      />
      <Region x={26} y={my + mh + 30}>Muscle fiber</Region>
      <text x={w - 26} y={my + mh + 31} textAnchor="end" fontSize={11.5} fontWeight={700} fill={ROLE.ink} style={{ fontVariantNumeric: 'tabular-nums' }}>
        twitch {Math.round(twitchHeight * 100)}%
      </text>
    </Scene>
  )
}

/** A four-bar train-of-four display. */
export function TofBars({ tof, w = 200, h = 86, label = 'Train-of-four' }: { tof: number[]; w?: number; h?: number; label?: ReactNode }) {
  const base = h - 24
  const bw = 26
  const gap = 14
  const x0 = (w - (bw * 4 + gap * 3)) / 2
  return (
    <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label="Train-of-four twitch heights" className="block h-auto w-full font-sans" style={{ background: ROLE.card }}>
      <text x={x0} y={12} fontSize={10.5} fontWeight={700} letterSpacing="0.08em" fill={ROLE.ink3} style={{ textTransform: 'uppercase' }}>{label}</text>
      <path d={`M${x0 - 6} ${base}H${x0 + bw * 4 + gap * 3 + 6}`} stroke={ROLE.rule} strokeWidth={1.2} />
      {tof.map((v, i) => {
        const bh = Math.max(1, v * (base - 20))
        const x = x0 + i * (bw + gap)
        return (
          <g key={i}>
            <rect x={x} y={base - bh} width={bw} height={bh} rx={2} fill={v >= 0.05 ? ROLE.ion : ROLE.rule} opacity={v >= 0.05 ? 1 : 0.5} />
            <text x={x + bw / 2} y={base + 13} textAnchor="middle" fontSize={10} fill={ROLE.ink3}>T{i + 1}</text>
          </g>
        )
      })}
    </svg>
  )
}
