import raw from './games.json'

/**
 * NRS 321 Exam III games: data model, persistence, and deck building.
 * Card text is plain text. Progress lives in this browser only.
 */

export type ChannelKey = 'art' | 'ven' | 'pa' | 'flow' | 'load'
export type Group = 'rx' | 'px'

export interface Card { id: string; q: string; a: number; why: string; sec: string }
export interface Deck { id: string; title: string; ask: string; buckets?: string[]; cards: Card[] }
export interface Game {
  id: string; title: string; sub: string; help: string; group: Group; ch: ChannelKey
  buckets?: string[]; decks: Deck[]
}
export interface Item { card: Card; deck: Deck; game: Game }

interface Data { sections: Record<string, string>; games: Game[] }
const DATA = raw as Data

export const GAMES: Game[] = DATA.games
export const SECTIONS: Record<string, string> = DATA.sections
export const GROUPS: { id: Group; title: string; note: string }[] = [
  { id: 'rx', title: 'Pharmacology', note: 'The binder drugs: what each one does, what to watch, and when to hold it.' },
  { id: 'px', title: 'Pathophysiology', note: 'Read the picture: which disorder, which imbalance, which acid-base state.' },
]

export function bucketsOf(it: { deck: Deck; game: Game }): string[] {
  return it.deck.buckets ?? it.game.buckets ?? []
}

export function cardCount(g: Game): number {
  return g.decks.reduce((n, d) => n + d.cards.length, 0)
}

const ITEMS: Item[] = GAMES.flatMap((game) => game.decks.flatMap((deck) => deck.cards.map((card) => ({ card, deck, game }))))
const BY_ID = new Map(ITEMS.map((it) => [it.card.id, it]))

export function itemsFor(gameId: string, deckIds: string[] | null): Item[] {
  return ITEMS.filter((it) => it.game.id === gameId && (!deckIds || deckIds.includes(it.deck.id)))
}

/* ------------------------------------------------------------------ store */

export interface CardStat { n: number; r: number; last: 0 | 1 }
export interface Store { v: 1; cards: Record<string, CardStat>; best: Record<string, number> }

const KEY = 'titrate.nrs321.e3.v1'

export function loadStore(): Store {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null') as Store | null
    if (s && s.v === 1 && s.cards && s.best) return s
  } catch { /* storage unavailable */ }
  return { v: 1, cards: {}, best: {} }
}

export function saveStore(s: Store): void {
  try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* storage unavailable */ }
}

export function record(s: Store, id: string, ok: boolean): Store {
  const prev = s.cards[id] ?? { n: 0, r: 0, last: 1 }
  return { ...s, cards: { ...s.cards, [id]: { n: prev.n + 1, r: prev.r + (ok ? 1 : 0), last: ok ? 1 : 0 } } }
}

/** Cards whose most recent answer was wrong, across every game. */
export function missedItems(s: Store): Item[] {
  return Object.entries(s.cards)
    .filter(([id, st]) => st.last === 0 && BY_ID.has(id))
    .map(([id]) => BY_ID.get(id)!)
}

/** Unique cards whose latest answer was right, for a game's progress bar. */
export function knownIn(s: Store, g: Game): number {
  let k = 0
  for (const d of g.decks) for (const c of d.cards) if (s.cards[c.id]?.last === 1) k++
  return k
}

export function totals(s: Store): { answered: number; right: number; seen: number } {
  let answered = 0, right = 0, seen = 0
  for (const id in s.cards) {
    if (!BY_ID.has(id)) continue
    const st = s.cards[id]
    answered += st.n; right += st.r; seen++
  }
  return { answered, right, seen }
}

/* --------------------------------------------------------------- sessions */

export type Mode = 'round' | 'all' | 'endless'
export const ROUND = 15

export interface Answer { id: string; pick: number; ok: boolean }
export interface Session {
  key: string            // best-score key: game id, or 'misses'
  title: string
  mode: Mode
  pool: Item[]
  queue: Item[]
  i: number
  answers: Answer[]
  streak: number
  bestStreak: number
}

export function shuffle<T>(xs: T[]): T[] {
  const a = xs.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Misses first, then cards never seen, then the rest; shuffled within each tier. */
function prioritized(pool: Item[], s: Store): Item[] {
  const missed: Item[] = [], unseen: Item[] = [], rest: Item[] = []
  for (const it of pool) {
    const st = s.cards[it.card.id]
    if (!st) unseen.push(it)
    else if (st.last === 0) missed.push(it)
    else rest.push(it)
  }
  return [...shuffle(missed), ...shuffle(unseen), ...shuffle(rest)]
}

export function startSession(key: string, title: string, pool: Item[], mode: Mode, s: Store): Session {
  const queue = mode === 'round' ? shuffle(prioritized(pool, s).slice(0, ROUND)) : shuffle(pool)
  return { key, title, mode, pool, queue, i: 0, answers: [], streak: 0, bestStreak: 0 }
}

/** Endless mode deals a fresh shuffle when the queue runs out. */
export function extend(sess: Session): Session {
  if (sess.mode !== 'endless' || sess.i < sess.queue.length) return sess
  return { ...sess, queue: [...sess.queue, ...shuffle(sess.pool)] }
}

export function secTitle(sec: string): string {
  return SECTIONS[sec] ?? ''
}
