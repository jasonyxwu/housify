import { wallItem } from './wall'
import { catalog, categories } from './catalog'
import { primitives } from './primitives'
import { baseDecor } from './baseDecor'
import { baseSeating } from './baseSeating'
import { baseCasegoods } from './baseCasegoods'

export { catalog }

export function makeItem(type: string, color?: string) {
  if (categories.Wall.includes(type)) return wallItem(type, 0, color)
  const kit = primitives(color || catalog.find((i) => i.type === type)?.color || '#fff')
  for (const build of [baseSeating, baseCasegoods, baseDecor]) {
    if (build(type, kit)) break
  }
  return kit.g
}
