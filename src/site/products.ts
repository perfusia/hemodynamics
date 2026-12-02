import type { Course } from '@/ui/course'
import { HEMODYNAMICS } from '@/hemodynamics/lessons/registry'
import { RECEPTORS } from '@/receptors/registry'

/** Every product in the suite, in the order they are listed. */
export const PRODUCTS: Course[] = [HEMODYNAMICS, RECEPTORS]

export function productAt(pathname: string): Course | null {
  return PRODUCTS.find((p) => pathname === p.base || pathname.startsWith(`${p.base}/`)) ?? null
}
