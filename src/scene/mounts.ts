import { inRoom, type Room } from './rooms'
import * as T from 'three'
import { edges } from '../core/footprint'
import { openSave } from '../core/storage'
import type { Plan, Piece, Mount } from '../types'

export function wallSystem(
  plan: Plan,
  walls: T.Object3D[],
  key: string,
  invalidate: () => void,
  warn: (msg: string) => void,
) {
  const sides = edges(plan.footprint).map((edge) => {
    const wall = walls.find((o) => {
      const [x, z] = o.userData.inward
      return x * edge.nx + z * edge.nz > 0.999
    })!
    return { ...edge, wall }
  })
  const wallOptions = sides.map(({ nx, nz, w }, i) => ({
    label:
      'Wall ' +
      (i + 1) +
      ' · ' +
      (Math.abs(nx) > 0.01 ? (nx > 0 ? 'Left' : 'Right') : nz > 0 ? 'Back' : 'Front'),
    length: w,
  }))
  const file = openSave(
    key + '-paint',
    {},
    (v) =>
      v &&
      typeof v === 'object' &&
      Object.values(v).every((c) => typeof c === 'string' && /^#[a-f0-9]{6}$/i.test(c)),
    warn,
  )
  const wallColors: Record<number, string> = file.value
  function applyPaint(refresh = false) {
    sides.forEach(({ wall }, i) =>
      wall.traverse((o) => {
        if (!(o instanceof T.Mesh) || !o.userData.plaster) return
        const m = o.material
        if (refresh) m.userData.untinted = m.color.clone()
        m.color.copy(m.userData.untinted)
        if (wallColors[i]) m.color.set(wallColors[i])
      }),
    )
    invalidate()
  }
  function paintWall(i: number, color: string | null) {
    if (color) wallColors[i] = color
    else delete wallColors[i]
    applyPaint()
    file.write(wallColors)
  }
  function surface(index: number) {
    const s = sides[index]
    const normal = new T.Vector3(s.nx, 0, s.nz)
    return new T.Plane(normal, -s.x * s.nx - s.z * s.nz - 0.116)
  }
  function locate(ray?: T.Ray, room?: Room): Mount {
    const first = sides.findIndex(
      (s) => s.wall.visible && (s.nz !== 0 || inRoom(room, s.x + s.nx * 0.116)),
    )
    const index = Math.max(0, first)
    const side = sides[index]
    let best = {
      wall: index,
      offset: room && side.nz ? ((room.left + room.right) / 2 - side.x) * side.nz : side.w * 0.75,
      height: 1.8,
    }
    if (!ray) return best
    let distance = Infinity
    sides.forEach((s, wall) => {
      if (!s.wall.visible) return
      const p = ray.intersectPlane(surface(wall), new T.Vector3())
      if (!p || !inRoom(room, p.x + s.nx * 0.116) || p.y < 0 || p.y > s.wall.scale.y * 3) return
      const offset = (p.x - s.x) * s.nz - (p.z - s.z) * s.nx
      if (offset < 0 || offset > s.w || p.distanceTo(ray.origin) >= distance) return
      distance = p.distanceTo(ray.origin)
      best = { wall, offset, height: p.y }
    })
    return best
  }
  function position(d: Piece, o: T.Group) {
    const mount = d.mount!
    const s = sides[mount.wall]
    const size: T.Vector3 = (o.userData.localSize ??= new T.Box3()
      .setFromObject(o)
      .getSize(new T.Vector3()))
    const half = (size.x * d.scale) / 2 + 0.025
    const dy = (size.y * d.scale) / 2 + 0.025
    const room = s.wall.scale.y * 3
    const x = T.MathUtils.clamp(mount.offset, half, s.w - half)
    const y = T.MathUtils.clamp(mount.height, dy, room - dy)
    d.x = s.x + s.nz * x + s.nx * 0.116
    d.z = s.z - s.nx * x + s.nz * 0.116
    d.angle = Math.atan2(s.nx, s.nz)
    o.position.set(d.x, y, d.z)
    o.userData.mount = mount.wall
    o.visible = s.wall.visible
    o.userData.placement = { wall: mount.wall, offset: x, height: y }
  }
  return { wallOptions, wallColors, paintWall, applyPaint, sides, surface, locate, position }
}
