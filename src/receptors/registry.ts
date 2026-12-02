import type { Course, LessonMeta } from '@/ui/course'

export const LESSONS: LessonMeta[] = [
  {
    n: 1, path: '/receptors/lessons/1', short: 'Receptor theory',
    title: 'Binding, efficacy, and the dose-response curve',
    deck: 'The law of mass action at a receptor, affinity and efficacy as separate properties, full and partial agonists, receptor reserve, and the two kinds of antagonism.',
    kicker: 'Receptor theory',
    relation: String.raw`\dfrac{E}{E_{m}}=\dfrac{\tau[A]}{K_A+(1+\tau)[A]}`,
    figures: 3, minutes: 35, available: true,
  },
  {
    n: 2, path: '/receptors/lessons/2', short: 'G proteins',
    title: 'G protein-coupled receptors: vasopressors and inotropes',
    deck: 'The G protein cycle, the Gq and Gs cascades in vascular smooth muscle and the cardiac myocyte, and the receptor profile of each catecholamine, vasopressin, and the phosphodiesterase inhibitors.',
    kicker: 'Adrenergic and vasopressin signaling',
    relation: String.raw`\alpha_1 \to G_q,\quad \beta \to G_s,\quad \alpha_2 \to G_i`,
    figures: 3, minutes: 45, available: true,
  },
  {
    n: 3, path: '/receptors/lessons/3', short: 'Ion channels',
    title: 'Ligand-gated ion channels: hypnotics and neuromuscular blockers',
    deck: 'The GABA-A receptor and the chloride equilibrium potential, the NMDA receptor and its magnesium block, and the nicotinic receptor at the neuromuscular junction with its margin of safety.',
    kicker: 'Fast synaptic transmission',
    relation: String.raw`E_{\mathrm{Cl}}=\dfrac{RT}{zF}\ln\dfrac{[\mathrm{Cl}^-]_o}{[\mathrm{Cl}^-]_i}`,
    figures: 3, minutes: 45, available: true,
  },
  {
    n: 4, path: '/receptors/lessons/4', short: 'Inhibitory signaling',
    title: 'Inhibitory G proteins: opioids and alpha-2 agonists',
    deck: 'The Gi cascade at the presynaptic terminal and the postsynaptic membrane, the mu opioid receptor, dexmedetomidine at the locus coeruleus, and tolerance as receptor regulation.',
    kicker: 'Gi signaling',
    relation: String.raw`G_i:\ \downarrow \mathrm{cAMP},\ \uparrow g_{K},\ \downarrow g_{Ca}`,
    figures: 2, minutes: 40, available: true,
  },
]

export const RECEPTORS: Course = {
  id: 'receptors',
  name: 'Receptors',
  base: '/receptors',
  lessons: LESSONS,
  revised: 'December 2026',
  source: 'https://github.com/perfusia/hemodynamics',
}
