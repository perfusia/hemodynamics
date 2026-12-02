import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { Course } from '@/ui/course'
import { HEMODYNAMICS } from '@/hemodynamics/lessons/registry'
import { RECEPTORS } from '@/receptors/registry'
import { occupancy } from '@/receptors/model/theory'
import { fmtFold, useClock, useVisible } from '@/receptors/viz/anim'
import { ReceptorField } from '@/receptors/viz/kit'
import { Readouts } from '@/ui/Readouts'
import { fmt } from '@/ui/format'

const MiniHemo = lazy(() => import('@/hemodynamics/pages/MiniFigure'))

const CITATION = 'Waller, J. (2026). Titrate: Interactive curricula in the science of anesthesia and critical care [Computer software]. https://titrate.icu'

/** Receptor occupancy rising and falling with a slowly swept agonist concentration. */
function MiniReceptors() {
  const ref = useRef<HTMLDivElement>(null)
  const t = useClock(useVisible(ref))
  // Sweep log10([A]/K_A) between -1.5 and +1.5 over 24 seconds.
  const logA = 1.5 * Math.sin((t / 24) * 2 * Math.PI - Math.PI / 2)
  const rho = occupancy(Math.pow(10, logA), 1)
  return (
    <div ref={ref} className="flex flex-col gap-3">
      <ReceptorField t={t} n={18} rhoA={rho} freeA={0.06 + 0.94 * ((logA + 1.5) / 3)} w={560} h={190} label="A field of receptors binding and releasing agonist as its concentration rises and falls" />
      <Readouts
        min={84}
        items={[
          { k: 'AGONIST', v: fmtFold(logA), u: <>× K<sub>A</sub></>, ch: 'flow' },
          { k: 'OCCUPANCY', v: fmt.pct(rho), u: 'of receptors', ch: 'flow' },
        ]}
      />
    </div>
  )
}

function Product({ n, course, title, deck, facts, figure, cta }: {
  n: string; course: Course; title: string; deck: ReactNode; facts: string[]; figure: ReactNode; cta: string
}) {
  return (
    <article className="flex flex-wrap items-start gap-x-14 gap-y-8 border-t-2 border-ink py-10 md:py-14">
      <div className="min-w-0 flex-1 basis-[440px]">
        <div className="flex items-baseline gap-4 font-sans">
          <span className="cond text-[34px] font-semibold leading-none">{n}</span>
          <span className="label" style={{ fontSize: 13 }}>Titrate {course.name}</span>
        </div>
        <h2 className="mt-4 mb-4 font-sans font-semibold leading-[1.08] tracking-[-0.02em]" style={{ fontSize: 'clamp(28px, 3.4vw, 42px)', maxWidth: '16ch', textWrap: 'balance' }}>
          <Link to={course.base} className="no-underline">{title}</Link>
        </h2>
        <p className="m-0 mb-5 text-ink-2" style={{ fontSize: 18.5, lineHeight: 1.55, maxWidth: '34em', textWrap: 'pretty' }}>{deck}</p>
        <ol className="m-0 mb-6 flex list-none flex-col p-0 font-sans text-[15px]">
          {course.lessons.filter((l) => l.available).map((l) => (
            <li key={l.n} className="border-t border-rule">
              <Link to={l.path} className="flex gap-3 py-2 no-underline">
                <span className="cond w-6 flex-none font-semibold text-ink-3">{String(l.n).padStart(2, '0')}</span>
                <span>{l.title}</span>
              </Link>
            </li>
          ))}
        </ol>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <Link to={course.base} className="btn primary" style={{ minHeight: 46, paddingInline: 20 }}>{cta}</Link>
          <span className="font-sans text-[13.5px] text-ink-3">{facts.join(' · ')}</span>
        </div>
      </div>
      <div className="min-w-0 flex-1 basis-[440px] rounded-md border border-rule bg-plate p-4">{figure}</div>
    </article>
  )
}

function CiteCard() {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try { await navigator.clipboard.writeText(CITATION); setCopied(true); setTimeout(() => setCopied(false), 2000) } catch { /* clipboard blocked */ }
  }
  return (
    <div id="cite" className="flex flex-col gap-3 rounded-md border border-rule bg-plate p-5">
      <div className="label" style={{ fontSize: 13 }}>How to cite · APA 7</div>
      <p className="m-0 text-[16.5px] leading-[1.55]" style={{ paddingLeft: '2em', textIndent: '-2em' }}>
        Waller, J. (2026). <i>Titrate: Interactive curricula in the science of anesthesia and critical care</i> [Computer software]. https://titrate.icu
      </p>
      <button type="button" className="btn self-start" onClick={copy}>{copied ? 'Copied' : 'Copy citation'}</button>
    </div>
  )
}

const sum = (c: Course) => c.lessons.filter((l) => l.available).reduce((a, l) => a + l.figures, 0)
const count = (c: Course) => c.lessons.filter((l) => l.available).length

export default function SuiteHome() {
  useEffect(() => { document.title = 'Titrate · The science of anesthesia and critical care, from first principles' }, [])
  return (
    <div className="mx-auto max-w-[1280px] px-[var(--gutter)]">
      <header className="pt-14 pb-12 md:pt-24 md:pb-16">
        <div className="flex flex-wrap gap-x-[18px] gap-y-1.5 font-sans text-[12.5px] font-semibold uppercase tracking-[0.14em] text-ink-3 cond">
          <span>Titrate</span><span>Open source</span><span>Free</span>
        </div>
        <h1 className="mt-5 mb-6 font-sans font-semibold leading-[1.0] tracking-[-0.03em]" style={{ fontSize: 'clamp(42px, 6.6vw, 86px)', maxWidth: '15ch', textWrap: 'balance' }}>
          The science behind the bedside, from first principles
        </h1>
        <p className="m-0 text-ink-2" style={{ fontSize: 'clamp(19px, 2vw, 23px)', lineHeight: 1.5, maxWidth: '38em', textWrap: 'pretty' }}>
          Titrate is a set of interactive curricula in the physiology and pharmacology of anesthesia and critical care. Each one states
          its subject as mechanisms and equations, then puts them in the reader's hands: change an input, and watch what the body does.
        </p>
      </header>

      <Product
        n="01" course={HEMODYNAMICS}
        title="Cardiovascular physiology from first principles"
        deck="Arterial pressure, ventricular mechanics, vascular load, venous return, and vasoactive drugs, taught on one closed-loop model of the circulation that runs in the browser."
        facts={[`${count(HEMODYNAMICS)} lessons`, `${sum(HEMODYNAMICS)} interactive figures`, 'about 3 hours']}
        cta="Open Hemodynamics"
        figure={<Suspense fallback={<div className="h-[260px]" />}><MiniHemo /></Suspense>}
      />
      <Product
        n="02" course={RECEPTORS}
        title="Drug action from binding to bedside"
        deck="Receptor theory, G protein cascades, and ligand-gated channels, each drawn as a working mechanism and mapped onto the vasopressors, inotropes, hypnotics, opioids, and neuromuscular blockers."
        facts={[`${count(RECEPTORS)} lessons`, `${sum(RECEPTORS)} interactive figures`, 'about 2¾ hours']}
        cta="Open Receptors"
        figure={<MiniReceptors />}
      />

      <article className="flex flex-wrap items-baseline gap-x-14 gap-y-3 border-t-2 border-ink py-10">
        <div className="flex min-w-0 flex-1 basis-[440px] items-baseline gap-4 font-sans">
          <span className="cond text-[34px] font-semibold leading-none text-ink-3">03</span>
          <span className="label text-ink-3" style={{ fontSize: 13 }}>Titrate Kinetics · In preparation</span>
        </div>
        <p className="m-0 min-w-0 flex-1 basis-[440px] text-ink-2" style={{ fontSize: 17.5, lineHeight: 1.55, textWrap: 'pretty' }}>
          Pharmacokinetics and pharmacodynamics: compartment models, the effect site, context-sensitive half-time, and why an infusion
          behaves differently after eight hours than after one.
        </p>
      </article>

      <section id="about" className="flex flex-wrap gap-x-14 gap-y-5 border-t border-rule py-14 md:py-20">
        <div className="flex-none basis-[200px] font-sans">
          <h2 className="label m-0 border-t-2 border-ink pt-3">About</h2>
        </div>
        <div className="flex min-w-0 flex-1 basis-[600px] flex-wrap gap-x-12 gap-y-8 border-t border-rule pt-3">
          <div className="min-w-0 flex-1 basis-[380px]">
            <p className="m-0 mb-3.5" style={{ textWrap: 'pretty' }}>
              Titrate is written and built by James Waller, a student in the accelerated Bachelor of Science in Nursing program at
              Elmhurst University. Before nursing he spent ten years as a software engineer, most recently as a senior Android engineer
              working on distributed systems and mobile architecture.
            </p>
            <p className="m-0 mb-3.5" style={{ textWrap: 'pretty' }}>
              The premise is that clinical science is easier to keep when it is understood as a mechanism. A rule that has been derived
              can be rebuilt when it is forgotten, and it shows where it stops applying. So each curriculum starts from physics,
              chemistry, and physiology, works forward to practice, and checks its models against published reference values.
            </p>
            <p className="m-0" style={{ textWrap: 'pretty' }}>
              Titrate is an educational resource and is not clinical guidance. Corrections are welcome as issues on GitHub.
            </p>
          </div>
          <div className="min-w-0 flex-1 basis-[320px]"><CiteCard /></div>
        </div>
      </section>
    </div>
  )
}
