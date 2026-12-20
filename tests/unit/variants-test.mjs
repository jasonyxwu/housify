import assert from 'node:assert/strict'
import { Box3 } from 'three'
import { catalog } from '../../src/furniture/catalog.ts'
import { makeModel, modelNames } from '../../src/furniture/variants.ts'
import { finishes, paint } from '../../src/furniture/finishes.ts'
for (const { type, color } of catalog) {
  assert.equal(modelNames(type).length, 3, type)
  for (const style of [0, 7])
    for (let variant = 0; variant < 3; variant++) {
      const o = makeModel(type, style, variant)
      const box = new Box3().setFromObject(o)
      assert(box.min.toArray().concat(box.max.toArray()).every(Number.isFinite), type)
      const slots = finishes(o, type, style, color)
      assert(slots.length, type)
      paint(slots, { [slots[0].key]: '#abcdef' })
      if (['lamp', 'globe'].includes(type)) assert(o.getObjectByProperty('isPointLight', true))
    }
}
console.log(catalog.length + ' model families tested, 3 variants each across two styles')
