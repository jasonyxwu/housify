import { allowed } from '../../src/core/collision.ts'
import { Group, Mesh, BoxGeometry, CylinderGeometry } from 'three'
import assert from 'node:assert/strict'
const group = (geo) => new Group().add(new Mesh(geo))
const a = group(new CylinderGeometry(0.5, 0.5, 1, 64)),
  b = a.clone()
b.position.set(0.8, 0, 0.8)
assert(allowed([a, b], 0))
b.position.set(0.6, 0, 0.6)
assert(!allowed([a, b], 0))
b.position.set(1, 0, 0)
assert(allowed([a, b], 0))
const table = group(new BoxGeometry(2, 0.1, 1))
table.children[0].position.y = 1
table.add(new Mesh(new BoxGeometry(0.15, 2, 0.15)))
const stool = group(new BoxGeometry(0.3, 0.5, 0.3))
stool.position.x = 0.6
assert(allowed([table, stool], 1))
stool.position.x = 0.1
assert(!allowed([table, stool], 1))
stool.scale.setScalar(0.1)
stool.position.x = 0
assert(!allowed([table, stool], 1))
console.log('Collision checks passed')
