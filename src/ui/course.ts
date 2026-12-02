/** Curriculum metadata shared by the navigation, product home pages and each lesson. */
export interface LessonMeta {
  n: number
  path: string
  title: string
  /** Short label for navigation. */
  short: string
  deck: string
  kicker: string
  /** Governing relation, TeX. */
  relation: string
  figures: number
  minutes: number
  available: boolean
}

/** One product in the Titrate suite: a sequence of lessons under a base path. */
export interface Course {
  id: string
  /** Product name as shown beside the wordmark, e.g. "Hemodynamics". */
  name: string
  /** Base path without a trailing slash, e.g. "/hemodynamics". */
  base: string
  lessons: LessonMeta[]
  /** Extra page listed after the lessons in navigation, and linked after the last lesson. */
  extra?: { to: string; label: string; long: string }
  revised: string
  source: string
}

export const available = (c: Course) => c.lessons.filter((l) => l.available)
