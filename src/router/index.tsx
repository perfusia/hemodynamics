import { Suspense, type ReactNode } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import App from '@/App'
import SuiteHome from '@/site/SuiteHome'
import {
  HemoHome, HemoLesson1, HemoLesson2, HemoLesson3, HemoLesson4, HemoLesson5, ModelPage,
  RxHome, RxLesson1, RxLesson2, RxLesson3, RxLesson4,
} from './lazy'

const wait = (el: ReactNode) => (
  <Suspense fallback={<div className="mx-auto max-w-[1360px] px-[var(--gutter)] py-24 font-sans text-ink-3">Loading…</div>}>{el}</Suspense>
)

/**
 * Path routing. GitHub Pages has no server-side rewrites, so the build writes
 * a copy of index.html at every route listed here (scripts/routes.ts); keep
 * the two in step. Version 2 hash links are redirected in index.html.
 */
export const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      { index: true, element: <SuiteHome /> },
      { path: 'hemodynamics', element: wait(<HemoHome />) },
      { path: 'hemodynamics/lessons/1', element: wait(<HemoLesson1 />) },
      { path: 'hemodynamics/lessons/2', element: wait(<HemoLesson2 />) },
      { path: 'hemodynamics/lessons/3', element: wait(<HemoLesson3 />) },
      { path: 'hemodynamics/lessons/4', element: wait(<HemoLesson4 />) },
      { path: 'hemodynamics/lessons/5', element: wait(<HemoLesson5 />) },
      { path: 'hemodynamics/model', element: wait(<ModelPage />) },
      { path: 'receptors', element: wait(<RxHome />) },
      { path: 'receptors/lessons/1', element: wait(<RxLesson1 />) },
      { path: 'receptors/lessons/2', element: wait(<RxLesson2 />) },
      { path: 'receptors/lessons/3', element: wait(<RxLesson3 />) },
      { path: 'receptors/lessons/4', element: wait(<RxLesson4 />) },
      // GitHub Pages serves 404.html for any unlisted path, which boots the app
      // here. An unknown path inside a product lands on that product rather
      // than the suite front door.
      { path: 'hemodynamics/*', element: <Navigate to="/hemodynamics" replace /> },
      { path: 'receptors/*', element: <Navigate to="/receptors" replace /> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])
