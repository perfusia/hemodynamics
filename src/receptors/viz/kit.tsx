import { useId, type ReactNode } from 'react'
import { ROLE, bounce, fieldStates, rnd, type LigandKind } from './anim'

/**
 * Drawing kit for the Receptors figures. Everything is SVG in user units, so
 * a scene scales with its container and follows the theme through CSS
 * variables. Shapes carry meaning as well as color: an agonist is a disc, an
 * antagonist a square, a partial agonist a triangle.
 */

/* ---------------------------------------------------------------------------
   Scene frame
   ------------------------------------------------------------------------ */

export function Scene({ w, h, label, children }: { w: number; h: number; label: string; children: ReactNode }) {
  return (
    <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label} className="block h-auto w-full font-sans" style={{ overflow: 'hidden', background: ROLE.card }}>
      {children}
    </svg>
  )
}

/** Phospholipid bilayer: two leaflets of head groups with their tails facing in. */
export function Bilayer({ x = 0, y, w, h = 36 }: { x?: number; y: number; w: number; h?: number }) {
  const id = useId().replace(/:/g, '')
  const step = 13.5
  const r = 4.2
  return (
    <g aria-hidden="true">
      <defs>
        <pattern id={`bl-${id}`} x={x} y={y} width={step} height={h} patternUnits="userSpaceOnUse">
          <path d={`M${step / 2 - 1.7} ${r * 2}V${h / 2 - 2}M${step / 2 + 1.7} ${r * 2}V${h / 2 - 2}M${step / 2 - 1.7} ${h - r * 2}V${h / 2 + 2}M${step / 2 + 1.7} ${h - r * 2}V${h / 2 + 2}`} stroke={ROLE.rule} strokeWidth={0.8} fill="none" opacity={0.55} />
          <circle cx={step / 2} cy={r + 0.5} r={r} fill={ROLE.plate} stroke={ROLE.rule} strokeWidth={0.8} opacity={0.9} />
          <circle cx={step / 2} cy={h - r - 0.5} r={r} fill={ROLE.plate} stroke={ROLE.rule} strokeWidth={0.8} opacity={0.9} />
        </pattern>
      </defs>
      <rect x={x} y={y} width={w} height={h} fill={`url(#bl-${id})`} />
    </g>
  )
}

/** Small uppercase region label ("Extracellular", "Cytosol"). */
export function Region({ x, y, children, anchor = 'start' }: { x: number; y: number; children: ReactNode; anchor?: 'start' | 'middle' | 'end' }) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize={10.5} fontWeight={700} letterSpacing="0.1em" fill={ROLE.ink3} style={{ textTransform: 'uppercase' }}>
      {children}
    </text>
  )
}

/** Text label, optionally with a leader line to the thing it names. */
export function Tag({
  x, y, children, anchor = 'middle', size = 12, weight = 600, color = ROLE.ink, to, sub,
}: {
  x: number; y: number; children: ReactNode; anchor?: 'start' | 'middle' | 'end'; size?: number; weight?: number; color?: string
  to?: [number, number]; sub?: ReactNode
}) {
  return (
    <g>
      {to && <path d={`M${x} ${y - size * 0.35}L${to[0]} ${to[1]}`} stroke={ROLE.ink3} strokeWidth={0.8} fill="none" />}
      <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight={weight} fill={color} paintOrder="stroke" stroke={ROLE.card} strokeWidth={3} strokeLinejoin="round">
        {children}
      </text>
      {sub && (
        <text x={x} y={y + size + 1} textAnchor={anchor} fontSize={size - 1.5} fill={ROLE.ink3} paintOrder="stroke" stroke={ROLE.card} strokeWidth={3} strokeLinejoin="round">
          {sub}
        </text>
      )}
    </g>
  )
}

/** Arrow between two points. `inhibit` ends in a bar instead of a head. */
export function Arrow({
  from, to, color = ROLE.ink2, width = 1.4, inhibit = false, dash, opacity = 1, bend = 0,
}: {
  from: [number, number]; to: [number, number]; color?: string; width?: number; inhibit?: boolean; dash?: string; opacity?: number; bend?: number
}) {
  const [x1, y1] = from
  const [x2, y2] = to
  const dx = x2 - x1
  const dy = y2 - y1
  const len = Math.hypot(dx, dy) || 1
  const ux = dx / len
  const uy = dy / len
  // Control point for an optional curve, offset perpendicular to the chord.
  const cx = (x1 + x2) / 2 - uy * bend
  const cy = (y1 + y2) / 2 + ux * bend
  const tx = x2 - cx
  const ty = y2 - cy
  const tl = Math.hypot(tx, ty) || 1
  const ax = tx / tl
  const ay = ty / tl
  const head = 6.5
  return (
    <g opacity={opacity} aria-hidden="true">
      <path d={bend ? `M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}` : `M${x1} ${y1}L${x2} ${y2}`} stroke={color} strokeWidth={width} fill="none" strokeDasharray={dash} strokeLinecap="round" />
      {inhibit ? (
        <path d={`M${x2 - ay * 6} ${y2 + ax * 6}L${x2 + ay * 6} ${y2 - ax * 6}`} stroke={color} strokeWidth={width + 0.8} strokeLinecap="round" />
      ) : (
        <path d={`M${x2} ${y2}L${x2 - ax * head - ay * head * 0.55} ${y2 - ay * head + ax * head * 0.55}L${x2 - ax * head + ay * head * 0.55} ${y2 - ay * head - ax * head * 0.55}Z`} fill={color} />
      )}
    </g>
  )
}

/* ---------------------------------------------------------------------------
   Ligands and particles
   ------------------------------------------------------------------------ */

/** One ligand glyph: disc (agonist), square (antagonist), triangle (partial agonist). */
export function Ligand({ x, y, kind = 'agonist', r = 4.6, color, opacity = 1 }: { x: number; y: number; kind?: LigandKind; r?: number; color?: string; opacity?: number }) {
  const c = color ?? ROLE[kind]
  if (kind === 'antagonist') return <rect x={x - r * 0.9} y={y - r * 0.9} width={r * 1.8} height={r * 1.8} rx={1} fill={c} opacity={opacity} />
  if (kind === 'partial') return <path d={`M${x} ${y - r * 1.15}L${x + r * 1.1} ${y + r * 0.8}L${x - r * 1.1} ${y + r * 0.8}Z`} fill={c} opacity={opacity} />
  return <circle cx={x} cy={y} r={r} fill={c} opacity={opacity} />
}

/**
 * Free particles drifting in a box. `level` (0 to 1) sets how many of the
 * `n` are visible, so a concentration can rise and fall without any state.
 */
export function Drift({
  n, level, box, t, kind = 'agonist', color, r = 3.6, speed = 1, seed = 0, shape = 'ligand',
}: {
  n: number; level: number; box: { x: number; y: number; w: number; h: number }; t: number
  kind?: LigandKind; color?: string; r?: number; speed?: number; seed?: number; shape?: 'ligand' | 'dot'
}) {
  const out: ReactNode[] = []
  const shown = Math.max(0, Math.min(1, level)) * n
  for (let i = 0; i < n; i++) {
    const o = Math.max(0, Math.min(1, shown - i))
    if (o <= 0) break
    const k = i + seed * 97
    const vx = (0.02 + 0.05 * rnd(k, 1)) * speed
    const vy = (0.02 + 0.05 * rnd(k, 2)) * speed
    const px = box.x + r + (box.w - 2 * r) * bounce(rnd(k, 3) + t * vx)
    const py = box.y + r + (box.h - 2 * r) * bounce(rnd(k, 4) + t * vy)
    out.push(
      shape === 'dot'
        ? <circle key={i} cx={px} cy={py} r={r} fill={color ?? ROLE[kind]} opacity={o} />
        : <Ligand key={i} x={px} y={py} kind={kind} r={r} color={color} opacity={o} />,
    )
  }
  return <g aria-hidden="true">{out}</g>
}

/**
 * Particles streaming along a straight path, as ions through an open pore or
 * a messenger leaving its enzyme. `rate` (0 to 1) sets density and speed.
 */
export function Flow({
  from, to, rate, t, n = 7, color = ROLE.ion, r = 2.8, spread = 5, seed = 0, speed = 0.7,
}: {
  from: [number, number]; to: [number, number]; rate: number; t: number; n?: number; color?: string; r?: number; spread?: number; seed?: number; speed?: number
}) {
  const out: ReactNode[] = []
  const q = Math.max(0, Math.min(1, rate))
  if (q <= 0.005) return null
  const shown = q * n
  for (let i = 0; i < n; i++) {
    const o = Math.max(0, Math.min(1, shown - i))
    if (o <= 0) break
    const k = i + seed * 53
    const ph = (rnd(k, 1) + t * speed * (0.45 + 0.55 * q) * (0.8 + 0.4 * rnd(k, 2))) % 1
    const jx = (rnd(k, 6) - 0.5) * spread
    const jy = (rnd(k, 7) - 0.5) * spread
    const fade = Math.min(1, ph * 6, (1 - ph) * 6)
    out.push(<circle key={i} cx={from[0] + (to[0] - from[0]) * ph + jx} cy={from[1] + (to[1] - from[1]) * ph + jy} r={r} fill={color} opacity={o * fade} />)
  }
  return <g aria-hidden="true">{out}</g>
}

/* ---------------------------------------------------------------------------
   Membrane proteins
   ------------------------------------------------------------------------ */

/**
 * A small receptor for receptor fields: a stalk through the membrane with a
 * binding pocket facing out. The pocket shows what occupies it, and the
 * intracellular end lights when the receptor is in its active state.
 */
export function MiniReceptor({
  x, y, h = 36, bound = null, active = false,
}: { x: number; y: number; h?: number; bound?: LigandKind | null; active?: boolean }) {
  const top = y - 7
  const bot = y + h + 4
  const col = active ? ROLE.agonist : ROLE.ink2
  // A parallel-sided protein body spanning the bilayer, with a binding cleft
  // cut into the extracellular face and a rounded cytosolic end. Parallel
  // rather than tapered, so it reads as a receptor embedded in the membrane
  // rather than as a vessel standing on it.
  const body = [
    `M${x - 10} ${bot - 5}`,
    `Q${x - 10} ${bot} ${x - 5} ${bot}`,
    `L${x + 5} ${bot}`,
    `Q${x + 10} ${bot} ${x + 10} ${bot - 5}`,
    `L${x + 10} ${top}`,
    `L${x + 5.8} ${top}`,
    `Q${x + 5.2} ${top + 5.4} ${x} ${top + 5.6}`,
    `Q${x - 5.2} ${top + 5.4} ${x - 5.8} ${top}`,
    `L${x - 10} ${top}`,
    'Z',
  ].join('')
  return (
    <g>
      <path d={body} fill={ROLE.card} stroke={col} strokeWidth={active ? 2 : 1.4} strokeLinejoin="round" />
      {bound && <Ligand x={x} y={top + 2} kind={bound} r={4.8} />}
    </g>
  )
}

/**
 * A G protein-coupled receptor drawn as seven transmembrane helices. `act`
 * (0 to 1) swings the sixth helix outward on the cytosolic side, the movement
 * that opens the G protein binding cleft.
 */
export function GPCR({
  x, y, h = 36, bound = null, act = 0, label, sub,
}: { x: number; y: number; h?: number; bound?: LigandKind | null; act?: number; label?: ReactNode; sub?: ReactNode }) {
  const hw = 8.5
  const gap = 3.5
  const pitch = hw + gap
  const x0 = x - (7 * hw + 6 * gap) / 2
  const top = y - 9
  const bot = y + h + 9
  const on = act > 0.5
  const stroke = on ? ROLE.agonist : ROLE.ink
  const helices: ReactNode[] = []
  const loops: string[] = []
  for (let i = 0; i < 7; i++) {
    const hx = x0 + i * pitch
    const swing = i === 5 ? act * 9 : i === 4 ? act * 2 : 0
    helices.push(
      <rect
        key={i} x={hx} y={top} width={hw} height={bot - top} rx={hw / 2}
        fill={on ? 'color-mix(in oklab, var(--color-flow) 16%, var(--color-card))' : ROLE.card}
        stroke={stroke} strokeWidth={1.3}
        transform={swing ? `rotate(${-swing} ${hx + hw / 2} ${top})` : undefined}
      />,
    )
    if (i < 6) {
      const a = hx + hw / 2
      const b = a + pitch
      // Loops alternate: extracellular after even helices, cytosolic after odd ones.
      const outside = i % 2 === 1
      const yy = outside ? top : bot
      const bulge = outside ? -9 : 9
      loops.push(`M${a} ${yy}Q${(a + b) / 2} ${yy + bulge * 1.9} ${b} ${yy}`)
    }
  }
  return (
    <g>
      <path d={loops.join('')} stroke={stroke} strokeWidth={1.1} fill="none" opacity={0.75} />
      <path d={`M${x0 + hw / 2} ${top}q-9 -12 -17 -17`} stroke={stroke} strokeWidth={1.1} fill="none" opacity={0.75} />
      <path d={`M${x0 + 6 * pitch + hw / 2} ${bot}q9 13 19 15`} stroke={stroke} strokeWidth={1.1} fill="none" opacity={0.75} />
      {helices}
      {bound && <Ligand x={x} y={top - 3} kind={bound} r={6.2} />}
      {label && <Tag x={x} y={top - 22} size={12.5} weight={700} sub={sub}>{label}</Tag>}
    </g>
  )
}

/**
 * Heterotrimeric G protein on the inner leaflet. `act` (0 to 1) exchanges GDP
 * for GTP and slides the alpha subunit toward its effector by (dx, dy).
 */
export function GProtein({
  x, y, act = 0, family = 's', dx = 150, dy = 0, color = ROLE.gprotein,
}: { x: number; y: number; act?: number; family?: 'q' | 's' | 'i' | 'o'; dx?: number; dy?: number; color?: string }) {
  const a = Math.max(0, Math.min(1, act))
  const ax = x + a * dx
  const ay = y + a * dy
  const gtp = a > 0.2
  return (
    <g>
      <g transform={`translate(${x - 26 - a * 10} ${y + 6 + a * 4})`}>
        <circle cx={0} cy={0} r={10.5} fill={ROLE.card} stroke={color} strokeWidth={1.4} />
        <circle cx={13} cy={3} r={8.5} fill={ROLE.card} stroke={color} strokeWidth={1.4} />
        <text x={0} y={4} textAnchor="middle" fontSize={11} fontWeight={600} fill={color}>β</text>
        <text x={13} y={7} textAnchor="middle" fontSize={10} fontWeight={600} fill={color}>γ</text>
      </g>
      <g transform={`translate(${ax} ${ay})`}>
        <ellipse cx={0} cy={0} rx={19} ry={13} fill={gtp ? color : ROLE.card} stroke={color} strokeWidth={1.5} />
        <text x={0} y={4.5} textAnchor="middle" fontSize={12.5} fontWeight={700} fill={gtp ? 'var(--color-on-ink)' : color}>
          α<tspan fontSize={9} dy={2.5}>{family}</tspan>
        </text>
        <g transform="translate(0 23)">
          <rect x={-15} y={-8.5} width={30} height={15} rx={3} fill={ROLE.card} stroke={gtp ? color : ROLE.rule} strokeWidth={1} />
          <text x={0} y={2.8} textAnchor="middle" fontSize={9.5} fontWeight={700} fill={gtp ? color : ROLE.ink3}>{gtp ? 'GTP' : 'GDP'}</text>
        </g>
      </g>
    </g>
  )
}

/** Membrane-bound effector enzyme (adenylyl cyclase, phospholipase C). `act` 0 to 1. */
export function Enzyme({
  x, y, h = 36, act = 0, label, sub, w = 46, color = ROLE.messenger,
}: { x: number; y: number; h?: number; act?: number; label: ReactNode; sub?: ReactNode; w?: number; color?: string }) {
  const a = Math.max(0, Math.min(1, act))
  return (
    <g>
      <path
        d={`M${x - w / 2} ${y - 5}Q${x - w / 2} ${y - 11} ${x - w / 2 + 6} ${y - 11}H${x + w / 2 - 6}Q${x + w / 2} ${y - 11} ${x + w / 2} ${y - 5}V${y + h + 10}Q${x + w / 2} ${y + h + 26} ${x} ${y + h + 26}Q${x - w / 2} ${y + h + 26} ${x - w / 2} ${y + h + 10}Z`}
        fill={`color-mix(in oklab, ${color} ${Math.round(a * 34)}%, var(--color-card))`}
        stroke={a > 0.25 ? color : ROLE.ink} strokeWidth={1.4}
      />
      <text x={x} y={y + h / 2 + 8} textAnchor="middle" fontSize={12} fontWeight={700} fill={ROLE.ink}>{label}</text>
      {sub && <Tag x={x} y={y - 18} size={11} weight={500} color={ROLE.ink2}>{sub}</Tag>}
    </g>
  )
}

/**
 * Ion channel: two half-barrels through the membrane. `open` (0 to 1) widens
 * the pore. Pair it with <Flow> for the ions.
 */
export function Channel({
  x, y, h = 36, open = 0, label, sub, w = 44, color = ROLE.ion, labelBelow = false,
}: { x: number; y: number; h?: number; open?: number; label?: ReactNode; sub?: ReactNode; w?: number; color?: string; labelBelow?: boolean }) {
  const o = Math.max(0, Math.min(1, open))
  const pore = 2 + o * 9
  const half = (w - pore) / 2
  const top = y - 8
  const bot = y + h + 8
  const on = o > 0.3
  const fill = on ? `color-mix(in oklab, ${color} 16%, var(--color-card))` : ROLE.card
  const stroke = on ? color : ROLE.ink
  return (
    <g>
      <rect x={x - pore / 2 - half} y={top} width={half} height={bot - top} rx={7} fill={fill} stroke={stroke} strokeWidth={1.4} />
      <rect x={x + pore / 2} y={top} width={half} height={bot - top} rx={7} fill={fill} stroke={stroke} strokeWidth={1.4} />
      {o < 0.12 && <path d={`M${x - 3} ${y + h / 2}H${x + 3}`} stroke={ROLE.ink} strokeWidth={2.2} strokeLinecap="round" />}
      {label && (
        <Tag x={x} y={labelBelow ? bot + 16 : top - (sub ? 20 : 8)} size={12} weight={700} sub={sub}>{label}</Tag>
      )}
    </g>
  )
}

/** Soluble protein or complex in the cytosol: a labeled capsule whose fill follows its activity. */
export function Node({
  x, y, label, sub, act = 0, color = ROLE.messenger, w = 74, h = 26, shape = 'capsule',
}: { x: number; y: number; label: ReactNode; sub?: ReactNode; act?: number; color?: string; w?: number; h?: number; shape?: 'capsule' | 'box' }) {
  const a = Math.max(0, Math.min(1, act))
  return (
    <g>
      <rect
        x={x - w / 2} y={y - h / 2} width={w} height={h} rx={shape === 'capsule' ? h / 2 : 4}
        fill={`color-mix(in oklab, ${color} ${Math.round(a * 30)}%, var(--color-card))`}
        stroke={a > 0.25 ? color : ROLE.rule} strokeWidth={a > 0.25 ? 1.6 : 1.2}
      />
      <text x={x} y={y + 4.2} textAnchor="middle" fontSize={12} fontWeight={700} fill={ROLE.ink}>{label}</text>
      {sub && <text x={x} y={y + h / 2 + 13} textAnchor="middle" fontSize={10.5} fill={ROLE.ink3}>{sub}</text>}
    </g>
  )
}

/** Horizontal bar gauge for an output such as tension or cAMP. */
export function Gauge({
  x, y, w = 120, value, label, color = ROLE.ink, h = 8, marks,
}: { x: number; y: number; w?: number; value: number; label: ReactNode; color?: string; h?: number; marks?: number[] }) {
  const v = Math.max(0, Math.min(1, value))
  return (
    <g>
      <text x={x} y={y - 5} fontSize={11} fontWeight={700} fill={ROLE.ink2}>{label}</text>
      <text x={x + w} y={y - 5} fontSize={11} fontWeight={700} textAnchor="end" fill={ROLE.ink} style={{ fontVariantNumeric: 'tabular-nums' }}>{Math.round(v * 100)}%</text>
      <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={ROLE.plate} stroke={ROLE.rule} strokeWidth={0.8} />
      <rect x={x} y={y} width={Math.max(h, v * w)} height={h} rx={h / 2} fill={color} opacity={v < 0.01 ? 0 : 1} />
      {marks?.map((m) => <path key={m} d={`M${x + m * w} ${y - 2}V${y + h + 2}`} stroke={ROLE.ink3} strokeWidth={1} />)}
    </g>
  )
}

/* ---------------------------------------------------------------------------
   Receptor field
   ------------------------------------------------------------------------ */

/**
 * A strip of membrane with individual receptors binding and releasing ligand.
 * Occupancy is shown the way it exists: as the fraction of receptors that
 * happen to be occupied at this instant.
 */
export function ReceptorField({
  t, n = 22, rhoA, rhoB = 0, pActive = 1, freeA, freeB = 0, kindA = 'agonist', kindB = 'antagonist', w = 640, h = 170, seed = 0, label,
}: {
  t: number; n?: number; rhoA: number; rhoB?: number; pActive?: number
  /** Free ligand density in the bath, 0 to 1. */
  freeA: number; freeB?: number
  kindA?: LigandKind; kindB?: LigandKind; w?: number; h?: number; seed?: number; label: string
}) {
  const my = h - 74
  const states = fieldStates(n, t, rhoA, rhoB, pActive, seed)
  const pitch = (w - 40) / n
  return (
    <Scene w={w} h={h} label={label}>
      <Region x={12} y={16}>Extracellular</Region>
      <Region x={12} y={h - 8}>Cytosol</Region>
      <Drift n={46} level={freeA} box={{ x: 6, y: 22, w: w - 12, h: my - 40 }} t={t} kind={kindA} seed={1 + seed} />
      {freeB > 0 && <Drift n={46} level={freeB} box={{ x: 6, y: 22, w: w - 12, h: my - 40 }} t={t} kind={kindB} seed={2 + seed} />}
      <Bilayer y={my} w={w} />
      {states.map((s, i) => (
        <MiniReceptor key={i} x={20 + pitch * (i + 0.5)} y={my} bound={s.bound === 'a' ? kindA : s.bound === 'b' ? kindB : null} active={s.active} />
      ))}
    </Scene>
  )
}
