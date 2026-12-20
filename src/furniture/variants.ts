import type { VariantFamily } from './catalog'
import { seating } from './seating'
import { casegoods } from './casegoods'
import { decor } from './decor'
import { decorateFurniture } from '../scene/themes'
import { furnishing } from './furnishing'

import { wallVariants } from './wall'

const families: VariantFamily = { ...seating, ...casegoods, ...decor, ...wallVariants }
export function modelNames(type: string): string[] {
  return ['Classic', ...(families[type] || []).map((option) => option.name)]
}
export function makeModel(
  type: string,
  style: number,
  variant = 0,
  custom?: string,
): import('three').Group {
  const option = families[type]?.[variant - 1]
  if (!option) return furnishing(type, style, custom)
  const group = option.build()
  decorateFurniture(group, style)
  return group
}
