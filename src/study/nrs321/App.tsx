import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Mark } from '../../ui/Logo'
import { useTheme, type ThemeChoice } from '../../ui/themeContext'
import {
  GAMES, GROUPS, ROUND, bucketsOf, cardCount, extend, itemsFor, knownIn, loadStore, missedItems, record, saveStore,
  secTitle, startSession, totals, type Game, type Mode, type Session, type Store,
} from './engine'

type View =
  | { v: 'home' }
  | { v: 'game'; id: string }
  | { v: 'play'; s: Session; again: () => Session }
  | { v: 'done'; s: Session; again: () => Session }

const chVar = (ch: string): CSSProperties => ({ ['--ch' as string]: `var(--color-${ch})` })
const pct = (a: number, b: number) => (b ? Math.round((100 * a) / b) : 0)

/* ------------------------------------------------------------------ chrome */

function ThemeToggle() {
  const { choice, setChoice, resolved } = useTheme()
  const next: Record<ThemeChoice, ThemeChoice> = { auto: resolved === 'dark' ? 'light' : 'dark', light: 'dark', dark: 'light' }
  const label = resolved === 'dark' ? 'Switch to day theme' : 'Switch to night theme'
  return (
    <button type="button" className="btn sm" onClick={() => setChoice(next[choice])} aria-label={label} title={label}>
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
        {resolved === 'dark' ? (
          <g fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="8" cy="8" r="3.2" /><path d="M8 1.5v1.6M8 12.9v1.6M1.5 8h1.6M12.9 8h1.6M3.4 3.4l1.1 1.1M11.5 11.5l1.1 1.1M3.4 12.6l1.1-1.1M11.5 4.5l1.1-1.1" /></g>
        ) : (
          <path d="M12.8 10.2A5.4 5.4 0 0 1 5.8 3.2a5.4 5.4 0 1 0 7 7z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        )}
      </svg>
      <span className="hidden sm:inline">{resolved === 'dark' ? 'Day' : 'Night'}</span>
    </button>
  )
}

function TopBar({ onHome }: { onHome: () => void }) {
  return (
    <header className="st-top">
      <div className="st-bar">
        <button type="button" className="st-brand" onClick={onHome} aria-label="All games">
          <Mark />
          <span className="flex flex-col leading-none font-sans">
            <span className="text-[18.5px] font-bold tracking-[-0.01em]">Titrate</span>
            <span className="mt-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-ink-3 cond">NRS 321 · Exam III</span>
          </span>
        </button>
        <ThemeToggle />
      </div>
    </header>
  )
}

function Readout({ k, v, u, ch }: { k: string; v: ReactNode; u?: string; ch?: string }) {
  return (
    <div className="ro">
      <div className="ro-k" style={ch ? { color: `var(--color-${ch})` } : undefined}>{k}</div>
      <div className="ro-v">{v}</div>
      {u && <div className="ro-u">{u}</div>}
    </div>
  )
}

/** A one-division calibration pulse, drawn in the game's channel color. */
function Cal() {
  return (
    <svg className="st-cal" width="30" height="14" viewBox="0 0 30 14" aria-hidden="true">
      <path d="M0 12.5h8V1.5h12v11h10" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  )
}

/* -------------------------------------------------------------------- home */

function Home({ store, open, review }: { store: Store; open: (id: string) => void; review: () => void }) {
  const t = totals(store)
  const missed = missedItems(store).length
  const all = GAMES.reduce((n, g) => n + cardCount(g), 0)
  return (
    <>
      <section className="st-hero">
        <p className="label st-kick">NRS 321 · Exam III · Modules 10 to 12</p>
        <h1 className="st-h1">Patho and pharm, <em>one clue at a time.</em></h1>
        <p className="st-lede">
          Nine sorting games for diabetes, thyroid, respiratory, fluids, electrolytes, and acid-base. Pick an answer and read
          the reason. Anything you miss comes back first in your next round.
        </p>
        <div className="readouts st-ro">
          <Readout k="CARDS SEEN" v={<>{t.seen}<span className="st-of">/{all}</span></>} />
          <Readout k="ANSWERED" v={t.answered} />
          <Readout k="ACCURACY" v={t.answered ? `${pct(t.right, t.answered)}%` : '--'} ch="flow" />
          <Readout k="TO REVIEW" v={missed} ch={missed ? 'art' : undefined} />
        </div>
        {missed > 0 && (
          <div className="mt-5">
            <button type="button" className="btn primary" onClick={review}>Review the {missed} card{missed === 1 ? '' : 's'} you missed</button>
          </div>
        )}
      </section>

      {GROUPS.map((gr) => (
        <section key={gr.id} className="st-group">
          <div className="st-ghead">
            <h2 className="label m-0">{gr.title}</h2>
            <p className="m-0">{gr.note}</p>
          </div>
          <div className="st-grid">
            {GAMES.filter((g) => g.group === gr.id).map((g) => (
              <GameCard key={g.id} g={g} store={store} onOpen={() => open(g.id)} />
            ))}
          </div>
        </section>
      ))}

      <p className="st-fine">
        Built from the NRS 321 Module 10 to 12 lessons and binder med sheets. Where a lesson and the textbook disagree, no card
        depends on the disputed point. Not the real exam: check anything doubtful against the course. Progress is saved in this
        browser only.
      </p>
    </>
  )
}

function GameCard({ g, store, onOpen }: { g: Game; store: Store; onOpen: () => void }) {
  const n = cardCount(g)
  const known = knownIn(store, g)
  const best = store.best[g.id]
  return (
    <button type="button" className="st-card" style={chVar(g.ch)} onClick={onOpen}>
      <span className="st-card-top">
        <span className="label st-chl"><Cal />{g.group === 'rx' ? 'Pharm' : 'Patho'}</span>
        {best !== undefined && <span className="st-best">Best {best}/{ROUND}</span>}
      </span>
      <span className="st-card-title">{g.title}</span>
      <span className="st-card-sub">{g.sub}</span>
      <span className="st-meter" aria-label={`${known} of ${n} cards known`}><span style={{ width: `${pct(known, n)}%` }} /></span>
      <span className="st-card-meta">{n} cards · {g.decks.length} deck{g.decks.length === 1 ? '' : 's'} · {known} known</span>
    </button>
  )
}

/* ------------------------------------------------------------- game setup */

function Setup({ g, store, start, back }: { g: Game; store: Store; start: (deckIds: string[] | null, mode: Mode) => void; back: () => void }) {
  const [sel, setSel] = useState<string[]>([])
  const [mode, setMode] = useState<Mode>('round')
  const chosen = sel.length ? sel : null
  const pool = itemsFor(g.id, chosen).length
  const toggle = (id: string) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))
  return (
    <section className="st-setup" style={chVar(g.ch)}>
      <button type="button" className="st-back" onClick={back}>All games</button>
      <p className="label st-kick st-chl"><Cal />{g.group === 'rx' ? 'Pharmacology' : 'Pathophysiology'}</p>
      <h1 className="st-h1 st-h1-sm">{g.title}</h1>
      <p className="st-lede">{g.sub}{g.help ? ` ${g.help}` : ''}</p>

      <h2 className="label st-step">Decks</h2>
      <div className="st-decks">
        <button type="button" className="st-deck" aria-pressed={sel.length === 0} onClick={() => setSel([])}>
          <span className="st-deck-t">All decks</span><span className="st-deck-n">{cardCount(g)}</span>
        </button>
        {g.decks.map((d) => {
          const known = d.cards.filter((c) => store.cards[c.id]?.last === 1).length
          return (
            <button key={d.id} type="button" className="st-deck" aria-pressed={sel.includes(d.id)} onClick={() => toggle(d.id)}>
              <span className="st-deck-t">{d.title}</span>
              <span className="st-deck-n">{known ? `${known}/` : ''}{d.cards.length}</span>
            </button>
          )
        })}
      </div>

      <h2 className="label st-step">Length</h2>
      <div className="seg" role="group" aria-label="Length">
        <button type="button" aria-pressed={mode === 'round'} onClick={() => setMode('round')}>Round of {Math.min(ROUND, pool)}</button>
        <button type="button" aria-pressed={mode === 'all'} onClick={() => setMode('all')}>Every card ({pool})</button>
        <button type="button" aria-pressed={mode === 'endless'} onClick={() => setMode('endless')}>Endless</button>
      </div>
      <p className="st-note">Rounds deal your missed cards first, then ones you have not seen.</p>

      <div className="mt-7">
        <button type="button" className="btn primary st-go" onClick={() => start(chosen, mode)}>Start</button>
      </div>
    </section>
  )
}

/* -------------------------------------------------------------------- play */

function Play({ s, store, answer, next, end }: {
  s: Session; store: Store; answer: (pick: number) => void; next: () => void; end: () => void
}) {
  const it = s.queue[s.i]
  const done = s.answers.length > s.i ? s.answers[s.i] : null
  const B = bucketsOf(it)
  const right = s.answers.filter((a) => a.ok).length
  const nextRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (!done) {
        const k = Number(e.key)
        if (k >= 1 && k <= B.length) { e.preventDefault(); answer(k - 1) }
      } else if (e.key === 'Enter' || e.key === ' ') {
        if (document.activeElement !== nextRef.current) { e.preventDefault(); next() }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [done, B.length, answer, next])

  useEffect(() => { if (done) nextRef.current?.focus({ preventScroll: true }) }, [done])

  const total = s.mode === 'endless' ? null : s.queue.length
  const st = store.cards[it.card.id]
  return (
    <section className="st-play" style={chVar(it.game.ch)}>
      <div className="st-hud">
        <button type="button" className="btn sm" onClick={end}>End</button>
        <span className="st-hud-t">{s.title}</span>
        <span className="st-hud-n tnum">{total ? `${s.i + 1} of ${total}` : `Card ${s.i + 1}`}</span>
        <span className="st-hud-n tnum">{right} right</span>
        <span className="st-hud-n tnum">Streak {s.streak}</span>
      </div>
      {total && <div className="st-prog" aria-hidden="true"><span style={{ width: `${pct(s.i + (done ? 1 : 0), total)}%` }} /></div>}

      <div className="st-plate">
        <div className="st-plate-head">
          <span className="label st-chl"><Cal />{it.game.title}</span>
          <span className="st-plate-deck">{it.deck.title}{!done && st && st.last === 0 ? ' · missed last time' : ''}</span>
        </div>
        <div className="st-plate-body">
          {it.deck.ask && <p className="label st-ask">{it.deck.ask}</p>}
          <p className="st-clue" aria-live="polite">{it.card.q}</p>
        </div>
      </div>

      <div className={`st-opts n${B.length}`}>
        {B.map((b, k) => {
          const cls = !done ? '' : k === it.card.a ? ' ok' : k === done.pick ? ' bad' : ' dim'
          return (
            <button key={b} type="button" className={`st-opt${cls}`} disabled={!!done} onClick={() => answer(k)}>
              <span className="st-key tnum" aria-hidden="true">{k + 1}</span>{b}
            </button>
          )
        })}
      </div>

      {done && (
        <div className={`st-fb ${done.ok ? 'ok' : 'bad'}`} role="status">
          <p className="st-verdict">{done.ok ? 'Correct.' : <>Not quite. The answer is <b>{B[it.card.a]}</b>.</>}</p>
          <p className="st-why">{it.card.why}</p>
          {secTitle(it.card.sec) && <p className="st-src">Course section {secTitle(it.card.sec)}</p>}
          <div className="st-fb-act">
            <button ref={nextRef} type="button" className="btn primary" onClick={next}>
              {total && s.i + 1 >= total ? 'See results' : 'Next card'}
            </button>
            <span className="st-hint">Enter for next{B.length ? ` · keys 1 to ${B.length} answer` : ''}</span>
          </div>
        </div>
      )}
    </section>
  )
}

/* -------------------------------------------------------------------- done */

function Done({ s, again, review, home }: { s: Session; again: () => void; review: () => void; home: () => void }) {
  const n = s.answers.length
  const right = s.answers.filter((a) => a.ok).length
  const misses = s.answers.map((a, i) => ({ a, it: s.queue[i] })).filter((x) => !x.a.ok)
  return (
    <section className="st-done">
      <p className="label st-kick">{s.title}</p>
      <h1 className="st-h1 st-h1-sm">{n === 0 ? 'No cards answered.' : right === n ? 'Clean sweep.' : 'Round complete.'}</h1>
      <div className="readouts st-ro">
        <Readout k="SCORE" v={<>{right}<span className="st-of">/{n}</span></>} />
        <Readout k="ACCURACY" v={n ? `${pct(right, n)}%` : '--'} ch="flow" />
        <Readout k="BEST STREAK" v={s.bestStreak} />
        <Readout k="MISSED" v={misses.length} ch={misses.length ? 'art' : undefined} />
      </div>
      <div className="st-actions">
        <button type="button" className="btn primary" onClick={again}>Play again</button>
        {misses.length > 0 && <button type="button" className="btn" onClick={review}>Review all missed cards</button>}
        <button type="button" className="btn" onClick={home}>All games</button>
      </div>

      {misses.length > 0 && (
        <>
          <h2 className="label st-step">What you missed</h2>
          <ol className="st-misses">
            {misses.map(({ a, it }) => {
              const B = bucketsOf(it)
              return (
                <li key={it.card.id}>
                  <p className="st-mq">{it.card.q}</p>
                  <p className="st-ma"><span className="st-no">{B[a.pick]}</span> <b>{B[it.card.a]}</b> <span className="st-mdeck">{it.deck.title}</span></p>
                  <p className="st-mw">{it.card.why}</p>
                </li>
              )
            })}
          </ol>
        </>
      )}
    </section>
  )
}

/* --------------------------------------------------------------------- app */

export default function App() {
  const [store, setStore] = useState<Store>(loadStore)
  const [view, setView] = useState<View>({ v: 'home' })

  useEffect(() => { saveStore(store) }, [store])

  const go = (v: View) => { setView(v); window.scrollTo({ top: 0 }) }
  const home = () => go({ v: 'home' })

  const reviewMisses = () => {
    const deal = () => startSession('misses', 'Missed cards', missedItems(store), 'all', store)
    const s = deal()
    if (s.queue.length) go({ v: 'play', s, again: () => startSession('misses', 'Missed cards', s.pool, 'all', store) })
  }

  const startGame = (g: Game, deckIds: string[] | null, mode: Mode) => {
    const title = deckIds && deckIds.length === 1 ? `${g.title}: ${g.decks.find((d) => d.id === deckIds[0])!.title}` : g.title
    const pool = itemsFor(g.id, deckIds)
    const again = () => startSession(g.id, title, pool, mode, loadStore())
    go({ v: 'play', s: startSession(g.id, title, pool, mode, store), again })
  }

  const answer = (pick: number) => {
    if (view.v !== 'play') return
    const s = view.s
    if (s.answers.length > s.i) return
    const ok = pick === s.queue[s.i].card.a
    const streak = ok ? s.streak + 1 : 0
    setStore((st) => record(st, s.queue[s.i].card.id, ok))
    setView({ ...view, s: { ...s, answers: [...s.answers, { id: s.queue[s.i].card.id, pick, ok }], streak, bestStreak: Math.max(s.bestStreak, streak) } })
  }

  const finish = (s: Session, again: () => Session) => {
    const right = s.answers.filter((a) => a.ok).length
    if (s.mode === 'round' && s.key !== 'misses' && s.answers.length === s.queue.length) {
      setStore((st) => ({ ...st, best: { ...st.best, [s.key]: Math.max(st.best[s.key] ?? 0, right) } }))
    }
    go({ v: 'done', s, again })
  }

  const next = () => {
    if (view.v !== 'play') return
    const s = view.s
    if (s.answers.length <= s.i) return
    if (s.mode !== 'endless' && s.i + 1 >= s.queue.length) return finish(s, view.again)
    setView({ ...view, s: extend({ ...s, i: s.i + 1 }) })
    window.scrollTo({ top: 0 })
  }

  const end = () => {
    if (view.v !== 'play') return
    const s = view.s
    finish({ ...s, queue: s.queue.slice(0, s.answers.length), mode: s.mode === 'round' ? 'all' : s.mode }, view.again)
  }

  let body: ReactNode
  if (view.v === 'home') {
    body = <Home store={store} open={(id) => go({ v: 'game', id })} review={reviewMisses} />
  } else if (view.v === 'game') {
    const g = GAMES.find((x) => x.id === view.id)!
    body = <Setup key={g.id} g={g} store={store} start={(d, m) => startGame(g, d, m)} back={home} />
  } else if (view.v === 'play') {
    body = <Play s={view.s} store={store} answer={answer} next={next} end={end} />
  } else {
    const again = view.again
    body = <Done s={view.s} again={() => go({ v: 'play', s: again(), again })} review={reviewMisses} home={home} />
  }

  return (
    <>
      <TopBar onHome={home} />
      <main className="st-wrap">{body}</main>
    </>
  )
}
