import { lazy } from 'react'

/** Route-level code splitting: each product home, lesson and the model page load on demand. */
export const HemoHome = lazy(() => import('@/hemodynamics/pages/Home'))
export const HemoLesson1 = lazy(() => import('@/hemodynamics/lessons/lesson1/Lesson1'))
export const HemoLesson2 = lazy(() => import('@/hemodynamics/lessons/lesson2/Lesson2'))
export const HemoLesson3 = lazy(() => import('@/hemodynamics/lessons/lesson3/Lesson3'))
export const HemoLesson4 = lazy(() => import('@/hemodynamics/lessons/lesson4/Lesson4'))
export const HemoLesson5 = lazy(() => import('@/hemodynamics/lessons/lesson5/Lesson5'))
export const ModelPage = lazy(() => import('@/hemodynamics/pages/ModelPage'))

export const RxHome = lazy(() => import('@/receptors/pages/Home'))
export const RxLesson1 = lazy(() => import('@/receptors/lessons/lesson1/Lesson1'))
export const RxLesson2 = lazy(() => import('@/receptors/lessons/lesson2/Lesson2'))
export const RxLesson3 = lazy(() => import('@/receptors/lessons/lesson3/Lesson3'))
export const RxLesson4 = lazy(() => import('@/receptors/lessons/lesson4/Lesson4'))
