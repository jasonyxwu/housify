import { edges, type Footprint } from './footprint'
import { MeshBVH } from 'three-mesh-bvh'
import {
  type Object3D,
  type Mesh,
  type BufferGeometry,
  Box3,
  Matrix4,
  Vector3,
  Ray,
  DoubleSide,
} from 'three'

// Furniture meshes are rigid in their group frame. Cache just the local bounds.
type Rectangle = NonNullable<ReturnType<typeof rectangle>>
interface Part {
  box: Box3
  geo: BufferGeometry
  matrix: Matrix4
  inv: Matrix4
}
function isMesh(obj: Object3D): obj is Mesh<BufferGeometry> {
  return 'isMesh' in obj && obj.isMesh === true
}
const bounds = new WeakMap<Object3D, Box3>()
function rectangle(group: Object3D) {
  if (!bounds.has(group)) {
    group.updateWorldMatrix(true, true)
    const inv = group.matrixWorld.clone().invert()
    const box = new Box3()
    group.traverse((o) => {
      if (!isMesh(o) || !o.visible) return
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox()
      box.union(
        o.geometry.boundingBox!.clone().applyMatrix4(new Matrix4().multiplyMatrices(inv, o.matrixWorld)),
      )
    })
    bounds.set(group, box)
  }
  const { min, max } = bounds.get(group)!
  if (!Number.isFinite(min.x)) return null
  const { position: p, rotation: r, scale: s } = group
  const c = Math.cos(r.y),
    t = Math.sin(r.y)
  const u = ((min.x + max.x) * s.x) / 2,
    v = ((min.z + max.z) * s.z) / 2
  return {
    x: p.x + c * u + t * v,
    z: p.z - t * u + c * v,
    axes: [
      [c, -t],
      [t, c],
    ],
    w: ((max.x - min.x) * Math.abs(s.x)) / 2,
    h: ((max.z - min.z) * Math.abs(s.z)) / 2,
  }
}

function radius(a: Rectangle, x: number, z: number) {
  const [c, t] = a.axes[0]
  return a.w * Math.abs(c * x + t * z) + a.h * Math.abs(c * z - t * x)
}

function overlaps(a: Rectangle, b: Rectangle) {
  for (const axes of [a.axes, b.axes]) {
    for (const [x, z] of axes) {
      const distance = Math.abs((a.x - b.x) * x + (a.z - b.z) * z)
      if (distance >= radius(a, x, z) + radius(b, x, z) - 1e-6) return false
    }
  }
  return true
}

// The oriented bounds are a cheap rejection only. Check actual triangles on contact.
const parts = new WeakMap<Object3D, { matrix: Matrix4; list: Part[] }>()
function meshes(group: Object3D) {
  group.updateMatrixWorld(true)
  const old = parts.get(group)
  if (old?.matrix.equals(group.matrixWorld)) return old.list
  const list: Part[] = []
  group.traverse((o) => {
    if (!isMesh(o) || !o.visible) return
    const geo = o.geometry
    if (!geo.boundingBox) geo.computeBoundingBox()
    const box = geo.boundingBox!.clone().applyMatrix4(o.matrixWorld)
    // Allow flush contact, including coplanar feet on the same floor.
    const center = box.getCenter(new Vector3())
    const size = box.getSize(new Vector3())
    const scale = size
      .clone()
      .fromArray(size.toArray().map((v) => Math.max(0.95, 1 - 0.002 / Math.max(v, 0.001))))
    const matrix = new Matrix4().makeScale(scale.x, scale.y, scale.z)
    matrix.setPosition(center.clone().sub(center.clone().multiply(scale))).multiply(o.matrixWorld)
    box.expandByScalar(-0.0009)
    list.push({ box, geo, matrix, inv: matrix.clone().invert() })
  })
  parts.set(group, { matrix: group.matrixWorld.clone(), list })
  return list
}
function inside(a: Part, b: Part) {
  if (!a.box.containsBox(b.box)) return false
  const p = new Vector3()
    .fromBufferAttribute(b.geo.attributes.position, 0)
    .applyMatrix4(b.matrix)
    .applyMatrix4(a.inv)
  const ray = new Ray(p, new Vector3(0.733, 0.391, 0.577).normalize())
  return (a.geo.boundsTree as MeshBVH).raycast(ray, DoubleSide).length % 2 === 1
}
function contact(a: Part, b: Part) {
  if (!a.box.intersectsBox(b.box)) return false
  for (const g of [a.geo, b.geo]) g.boundsTree ??= new MeshBVH(g, { indirect: true })
  const relative = new Matrix4().multiplyMatrices(a.inv, b.matrix)
  return (
    (a.geo.boundsTree as MeshBVH).intersectsGeometry(b.geo, relative) || inside(a, b) || inside(b, a)
  )
}
export function allowed(objects: readonly Object3D[], index: number) {
  const obj = objects[index]
  if (obj.userData.type === 'rug') return true
  const a = rectangle(obj)
  if (!a) return true
  for (const other of objects) {
    if (other === obj || other.userData.type === 'rug') continue
    const b = rectangle(other)
    if (!b || !overlaps(a, b)) continue
    const candidates = meshes(other)
    if (meshes(obj).some((m) => candidates.some((n) => contact(m, n)))) return false
  }
  return true
}

// Test the original location first, then search at 5 cm increments.
export function nearby(objects: readonly Object3D[], index: number, footprint: Footprint) {
  const a = rectangle(objects[index])
  if (!a) return true

  const p = objects[index].position
  const ox = a.x - p.x,
    oz = a.z - p.z
  const xs = footprint.map(([x]) => x),
    zs = footprint.map(([, z]) => z)
  const planes = edges(footprint).map(({ x, z, nx, nz }) => [
    nx,
    nz,
    nx * x + nz * z + radius(a, nx, nz),
  ])
  const fits = (x: number, z: number) => {
    a.x = x + ox
    a.z = z + oz
    for (const [nx, nz, d] of planes) if (a.x * nx + a.z * nz < d - 1e-6) return false
    const px = p.x,
      pz = p.z
    p.set(x, p.y, z)
    const ok = allowed(objects, index)
    p.set(px, p.y, pz)
    return ok
  }
  if (fits(p.x, p.z)) return true
  const candidates = []
  for (let i = Math.ceil(Math.min(...xs) * 20); i <= Math.max(...xs) * 20; i++)
    for (let j = Math.ceil(Math.min(...zs) * 20); j <= Math.max(...zs) * 20; j++) {
      const x = i / 20,
        z = j / 20
      candidates.push({ x, z, d: (x - p.x) ** 2 + (z - p.z) ** 2 })
    }
  candidates.sort((a, b) => a.d - b.d)
  const spot = candidates.find(({ x, z }) => fits(x, z))
  if (!spot) return false
  p.set(spot.x, p.y, spot.z)
  return true
}
