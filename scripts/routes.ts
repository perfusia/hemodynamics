/**
 * Post-build step for GitHub Pages, which has no server-side rewrites.
 *
 * Writes a copy of dist/index.html at every application route so that a deep
 * link is served with status 200 and with its own title, description, and
 * link-preview tags. Unknown paths get the same shell as 404.html, and the
 * client router redirects them home.
 *
 * Keep this list in step with src/router/index.tsx.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { HEMODYNAMICS } from '../src/hemodynamics/lessons/registry.ts'
import { RECEPTORS } from '../src/receptors/registry.ts'

const SITE = 'https://titrate.icu'
const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist')

interface Page { path: string; title: string; description: string; image: string }

const pages: Page[] = [
  {
    path: '/hemodynamics',
    title: 'Titrate Hemodynamics · Cardiovascular physiology from first principles',
    description: 'An interactive, first-principles curriculum in hemodynamics for anesthesia and critical care. Every figure is computed by a closed-loop model of the circulation that runs in the browser.',
    image: '/og-hemodynamics.png',
  },
  {
    path: '/hemodynamics/model',
    title: 'The model and its validation · Titrate Hemodynamics',
    description: 'The lumped-parameter model of the circulation behind every Titrate Hemodynamics figure: equations, assumptions, and validation against adult reference values.',
    image: '/og-hemodynamics.png',
  },
  {
    path: '/receptors',
    title: 'Titrate Receptors · Drug action from binding to bedside',
    description: 'An interactive curriculum in receptor pharmacology for anesthesia and critical care: receptor theory, G protein cascades, and ligand-gated ion channels, each drawn as a working mechanism.',
    image: '/og-receptors.png',
  },
]
for (const course of [HEMODYNAMICS, RECEPTORS]) {
  for (const l of course.lessons.filter((x) => x.available)) {
    pages.push({
      path: l.path,
      title: `${l.n}. ${l.title} · Titrate ${course.name}`,
      description: l.deck,
      image: `/og-${course.id}.png`,
    })
  }
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const shell = readFileSync(join(dist, 'index.html'), 'utf8')

function setMeta(html: string, attr: 'name' | 'property', key: string, value: string): string {
  const re = new RegExp(`(<meta ${attr}="${key}" content=")[^"]*(")`)
  if (!re.test(html)) throw new Error(`routes: index.html has no <meta ${attr}="${key}">`)
  return html.replace(re, `$1${esc(value)}$2`)
}

for (const p of pages) {
  let html = shell
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(p.title)}</title>`)
  html = setMeta(html, 'name', 'description', p.description)
  html = setMeta(html, 'property', 'og:title', p.title)
  html = setMeta(html, 'property', 'og:description', p.description)
  html = setMeta(html, 'property', 'og:url', `${SITE}${p.path}`)
  html = setMeta(html, 'property', 'og:image', `${SITE}${p.image}`)
  html = setMeta(html, 'name', 'twitter:title', p.title)
  html = setMeta(html, 'name', 'twitter:description', p.description)
  html = setMeta(html, 'name', 'twitter:image', `${SITE}${p.image}`)
  const out = join(dist, p.path, 'index.html')
  mkdirSync(dirname(out), { recursive: true })
  writeFileSync(out, html)
}
writeFileSync(join(dist, '404.html'), shell)
console.log(`routes: wrote ${pages.length} pages and 404.html`)
