import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { M } from './Math'
import type { Course } from './course'

/** A labeled section of a front page: rubric on the left, content on the right. */
export function Section({ id, label, children, note }: { id: string; label: string; children: ReactNode; note?: ReactNode }) {
  return (
    <section id={id} className="flex flex-wrap gap-x-14 gap-y-5 py-14 md:py-20">
      <div className="flex-none basis-[200px] font-sans">
        <h2 className="label m-0 border-t-2 border-ink pt-3">{label}</h2>
        {note && <p className="mt-2.5 text-[14px] leading-[1.5] text-ink-3">{note}</p>}
      </div>
      <div className="min-w-0 flex-1 basis-[600px] border-t border-rule pt-3">{children}</div>
    </section>
  )
}

/** A product's table of contents: number, title, deck, governing relation, length. */
export function Contents({ course }: { course: Course }) {
  return (
    <div className="border-t border-rule">
      {course.lessons.map((l) => {
        const row = (
          <>
            <span className="flex-none font-sans text-[34px] font-semibold leading-none text-ink cond" style={{ width: 52, color: l.available ? undefined : 'var(--color-ink-3)' }}>
              {String(l.n).padStart(2, '0')}
            </span>
            <span className="flex min-w-0 flex-1 basis-[360px] flex-col gap-1.5">
              <span className="font-sans text-[21px] font-semibold leading-[1.25] tracking-[-0.01em]" style={{ color: l.available ? undefined : 'var(--color-ink-3)' }}>{l.title}</span>
              <span className="text-[16.5px] leading-[1.5] text-ink-2">{l.deck}</span>
            </span>
            <span className="hidden min-w-0 basis-[220px] items-center text-[18px] text-ink lg:flex">{l.relation ? <M t={l.relation} /> : null}</span>
            <span className="flex-none basis-[116px] text-right font-sans text-[13.5px] text-ink-3">
              {l.available ? <>{l.figures} figures · {l.minutes} min</> : 'In preparation'}
            </span>
          </>
        )
        const cls = 'flex flex-wrap items-baseline gap-x-7 gap-y-2 border-b border-rule py-5 no-underline'
        return l.available ? (
          <Link key={l.n} to={l.path} className={`${cls} group hover:bg-plate`}>{row}</Link>
        ) : (
          <div key={l.n} className={cls}>{row}</div>
        )
      })}
    </div>
  )
}
