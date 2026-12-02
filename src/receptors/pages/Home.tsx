import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { RECEPTORS } from '@/receptors/registry'
import { RX } from '@/receptors/content/refs'
import { Contents, Section } from '@/ui/Front'
import { RefList } from '@/ui/Cite'
import { HeroFigure } from './HeroFigure'

const HOME_REFS = [RX.black1983, RX.brunton2023, RX.flood2022, RX.gilman1987, RX.kenakin2022]

function Abstract() {
  const parts: [string, React.ReactNode][] = [
    ['Background', <>Every drug given in an operating room or an intensive care unit acts at a receptor, and the bedside effect is the end of a chain that starts with a binding event. Receptor pharmacology is usually learned as a table: drug, receptor, effect. The table can be recited without the mechanism that explains why a partial agonist can precipitate withdrawal, why a phosphodiesterase inhibitor still works when beta receptors are downregulated, or why neuromuscular block appears only after most receptors are occupied.</>],
    ['Purpose', <>Titrate Receptors teaches the chain itself. Each lesson states the relevant theory quantitatively, shows the signaling pathway as an animated mechanism that responds to the reader's inputs, and then maps the drugs of anesthesia and critical care onto it.</>],
    ['Method', <>Dose-response figures are computed from classical occupancy theory and the operational model of agonism. Pathway figures are driven by a small kinetic model of a G protein cascade: a receptor that binds by mass action, a G protein that switches on with GTP and off by hydrolysis, an effector enzyme, and a second messenger set by the balance of synthesis and breakdown. Channel figures use the Nernst and Goldman-Hodgkin-Katz equations.</>],
    ['Scope', <>Four lessons: receptor theory; G protein-coupled receptors through the vasopressors and inotropes; ligand-gated ion channels through the hypnotics and neuromuscular blockers; and inhibitory G protein signaling through the opioids and alpha-2 agonists. Each lesson defines its notation, ends with review questions, and cites its sources.</>],
    ['Limitations', <>The kinetic models are dimensionless teaching instruments. They reproduce the structure of signaling (amplification, saturation, reserve, opposition between pathways) and are not fitted to any tissue, species, or patient. Nothing here is dosing guidance.</>],
  ]
  return (
    <div className="flex max-w-[46em] flex-col gap-3.5">
      {parts.map(([k, v]) => (
        <p key={k} className="m-0">
          <b className="font-sans font-bold">{k}.</b> {v}
        </p>
      ))}
      <p className="m-0 mt-1.5 font-sans text-[14.5px] text-ink-2">
        <b className="text-ink">Keywords:</b> receptor theory; affinity; efficacy; partial agonist; G protein-coupled receptor; second messenger; ligand-gated ion channel; vasopressors; anesthetic pharmacology
      </p>
    </div>
  )
}

export default function Home() {
  useEffect(() => { document.title = 'Titrate Receptors · Drug action from binding to bedside' }, [])
  return (
    <div className="mx-auto max-w-[1280px] px-[var(--gutter)]">
      <header className="flex flex-wrap items-end gap-x-16 gap-y-8 pt-14 pb-10 md:pt-20">
        <div className="min-w-0 flex-1 basis-[620px]">
          <div className="flex flex-wrap gap-x-[18px] gap-y-1.5 font-sans text-[12.5px] font-semibold uppercase tracking-[0.14em] text-ink-3 cond">
            <span>Titrate Receptors</span><span>Version 1.0</span><span>December 2026</span>
          </div>
          <h1 className="mt-5 mb-6 font-sans font-semibold leading-[1.02] tracking-[-0.028em]" style={{ fontSize: 'clamp(40px, 6vw, 74px)', maxWidth: '14ch', textWrap: 'balance' }}>
            Drug action from binding to bedside
          </h1>
          <p className="m-0 text-ink-2" style={{ fontSize: 'clamp(19px, 2vw, 23px)', lineHeight: 1.5, maxWidth: '40em', textWrap: 'pretty' }}>
            An interactive curriculum in receptor pharmacology for anesthesia and critical care. Each pathway is drawn as a working
            mechanism, so the reader can change the drug, the dose, or the receptor and follow the signal to its effect.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/receptors/lessons/1" className="btn primary" style={{ minHeight: 48, paddingInline: 22 }}>Begin Lesson 1</Link>
            <a href="#contents" className="btn" style={{ minHeight: 48, paddingInline: 22 }}>See the curriculum</a>
          </div>
        </div>
        <dl className="flex-none basis-[300px] border-t-2 border-ink pt-3.5 font-sans text-[14.5px] leading-[1.5]">
          {[
            ['Author', <Link to="/#about">James Waller</Link>],
            ['Scope', `${RECEPTORS.lessons.length} lessons, ${RECEPTORS.lessons.reduce((a, l) => a + l.figures, 0)} interactive figures`],
            ['Reading time', 'About 2¾ hours'],
            ['License', 'MIT, open source'],
            ['Source', <a href={RECEPTORS.source}>GitHub</a>],
          ].map(([k, v], i) => (
            <div key={i} className="flex justify-between gap-4 border-rule py-2.5" style={{ borderTop: i ? '1px solid var(--color-rule)' : 'none' }}>
              <dt className="text-ink-3">{k}</dt>
              <dd className="m-0 text-right">{v}</dd>
            </div>
          ))}
        </dl>
      </header>

      <div className="pb-6">
        <HeroFigure />
      </div>

      <Section id="abstract" label="Abstract"><Abstract /></Section>
      <Section id="contents" label="Contents" note="Read in order. Lessons 2 to 4 use the vocabulary of Lesson 1.">
        <Contents course={RECEPTORS} />
      </Section>
      <Section id="related" label="Related" note="Where the signal goes after it leaves the cell.">
        <p className="m-0 mb-5 max-w-[46em]" style={{ textWrap: 'pretty' }}>
          Receptors ends at the cell: a vessel that constricts, a myocyte that contracts harder. Titrate Hemodynamics picks up from
          there. Its fifth lesson maps the same receptors onto the parameters of a closed-loop model of the circulation, so the effect
          of a vasopressor or an inotrope can be followed from the pressure-volume loop to the arterial waveform.
        </p>
        <Link to="/hemodynamics/lessons/5" className="btn" style={{ minHeight: 44 }}>Hemodynamics, Lesson 5: pharmacologic modulation →</Link>
      </Section>
      <Section id="references" label="References" note="General sources. Each lesson carries its own list.">
        <RefList refs={HOME_REFS} />
      </Section>
    </div>
  )
}
