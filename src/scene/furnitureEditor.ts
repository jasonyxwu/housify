import * as T from 'three'
import type { FinishSlot } from '../furniture/finishes'
import { paint } from '../furniture/finishes'
import { modelNames } from '../furniture/variants'
import type { wallSystem } from './mounts'
import { categories, catalog } from '../furniture/catalog'
import { allowed, nearby } from '../core/collision'
import { history } from '../core/history'
import { constrain } from '../core/footprint'
import { item, furnitureFile } from '../core/project'
import { createPiece, disposePiece, selectionRing } from './pieces'
import type { Plan, Piece, Selection, Callbacks } from '../types'
import type { viewport } from './viewport'
import type { lightingRig } from './lighting'

import { inRoom } from './rooms'
export function furnitureEditor(
  viewportState: ReturnType<typeof viewport>,
  layout: Plan,
  key: string,
  rig: ReturnType<typeof lightingRig>,
  onSelect: (selection: Selection | null) => void,
  { warn, blocked }: Callbacks,
  appearance: { style: number; background: string },
  mounts: ReturnType<typeof wallSystem>,
) {
  const { scene, camera, cast, invalidate } = viewportState
  function footprint() {
    const r = viewportState.room
    return r
      ? [
          [r.left, -3],
          [r.right, -3],
          [r.right, 3],
          [r.left, 3],
        ]
      : layout.footprint
  }
  const file = furnitureFile(key, layout, warn)
  let data: Piece[] = file.value
  const objects: T.Group[] = []
  let selected = -1,
    drag = false,
    moved = false
  const snapshots = history()
  const record = () => snapshots.record(data)
  const save = () => file.write(data)
  const ring = selectionRing(scene)
  const place = (d: Piece, x: number, z: number) => constrain(footprint(), d, x, z)
  function select(i: number) {
    if (i >= 0 && !inRoom(viewportState.room, objects[i].position.x)) i = -1
    selected = i
    ring.visible = i >= 0
    if (i >= 0) {
      const { x, z } = data[i]
      const mounted = data[i].mount
      ring.visible = !mounted
      const size = new T.Box3().setFromObject(objects[i]).getSize(new T.Vector3())
      ring.scale.set(size.x * 0.62 + 0.12, size.z * 0.65 + 0.12, 1)
      ring.position.set(x, 0.09, z)
      const slots: FinishSlot[] = objects[i].userData.finishes
      onSelect({
        ...data[i],
        mount: objects[i].userData.placement,
        style: appearance.style,
        index: i,
        parts: slots.map(({ key, label, color }) => ({
          key,
          label,
          color: data[i].colors?.[key] || color,
        })),
      })
    } else onSelect(null)
    invalidate()
  }
  function update(i: number) {
    const d = data[i],
      o = objects[i]
    if (d.mount) mounts.position(d, o)
    else o.position.set(d.x, 0, d.z)
    o.scale.setScalar(d.scale)
    o.rotation.y = d.angle
    invalidate()
  }
  let protect = localStorage.getItem('collisions') === 'true'
  function collisions(value: boolean) {
    protect = value
    localStorage.setItem('collisions', String(value))
  }

  function rebuild(i: number, adding: boolean | 'swap' = false) {
    objects.forEach(disposePiece)
    objects.length = 0
    data.forEach((d, index) => {
      const o = createPiece(d, appearance.style, rig)
      objects.push(o)
      scene.add(o)
      update(index)
    })
    const outside = (index: number) => !inRoom(viewportState.room, objects[index].position.x)
    if (adding === true && data[i]?.mount && (outside(i) || (protect && !allowed(objects, i)))) {
      const m = data[i].mount
      const origin = m.offset
      const side = mounts.sides[m.wall]
      for (let j = 1; j <= Math.ceil(side.w * 20); j++) {
        m.offset = origin + (j % 2 ? 1 : -1) * Math.ceil(j / 2) * 0.1
        update(i)
        if (!outside(i) && (!protect || allowed(objects, i))) break
      }
      m.offset = objects[i].userData.placement.offset
      adding = 'swap'
    }
    if (adding === 'swap' && (outside(i) || (protect && !allowed(objects, i)))) {
      blocked('Move this piece to make room for that model')
      data = snapshots.rollback()
      return rebuild(i)
    }
    if (adding === true && protect && !data[i].mount) {
      if (!nearby(objects, i, footprint())) {
        blocked('No free space for this item')
        data = snapshots.rollback()
        return rebuild(-1)
      }
      const { x, z } = objects[i].position
      Object.assign(data[i], { x, z })
    }

    rig.refresh(appearance.style, appearance.background, objects)
    select(i)
  }
  function commit(i: number, adding: boolean | 'swap' = false) {
    rebuild(i, adding)
    save()
  }
  rebuild(-1)
  save()
  function add(type: string, event?: { clientX: number; clientY: number }) {
    const drop = event ? cast(event) : null
    record()
    const count = data.filter((o) => o.type === type).length
    const wedge = layout?.id === 'wedge'
    data.push(
      place(
        item(type, 0, 0),
        (viewportState.room
          ? (viewportState.room.left + viewportState.room.right) / 2
          : wedge
            ? -2
            : 0) +
          ((count % 5) - 2) * 0.5,
        wedge ? -0.4 : layout.id ? 0.65 : 1.95,
      ),
    )
    if (categories.Wall.includes(type))
      data.at(-1)!.mount = mounts.locate(
        event ? viewportState.ray.ray : undefined,
        viewportState.room,
      )
    else if (drop) place(data.at(-1)!, drop.x, drop.z)
    commit(data.length - 1, true)
  }
  let resizing = false
  function action(k: string, value?: unknown) {
    const v = typeof value === 'number' ? value : undefined
    if (drag) return
    if (k === 'clear') return select(-1)
    if (k === 'cycle' && data.length && v !== undefined) {
      let i = selected < 0 && v < 0 ? 0 : selected
      for (let n = 0; n < data.length; n++) {
        i = (i + v + data.length) % data.length
        if (inRoom(viewportState.room, objects[i].position.x)) return select(i)
      }
      return
    }
    if (k === 'endScale') {
      resizing = false
      return
    }
    if (k === 'undo' || k === 'redo') {
      const result = snapshots.restore(k, data)
      if (!result) return
      data = result
      return commit(-1)
    }
    const d = data[selected]
    if (!d) return
    if (d.mount && ['angle', 'rotate'].includes(k)) return
    if (k === 'variant') {
      const total = modelNames(d.type).length
      const choice = v ?? ((d.variant || 0) + 1) % total
      if ((d.variant || 0) === choice || choice < 0 || choice >= total) return
      record()
      d.variant = choice
      return commit(selected, 'swap')
    }
    if (!['scale', 'angle', 'mount'].includes(k) || !resizing) record()
    resizing = k === 'scale' || k === 'angle' || k === 'mount'
    if (k === 'delete') {
      data.splice(selected, 1)
      return commit(-1)
    }
    if (k === 'duplicate') {
      if (d.mount) data.push({ ...d, mount: { ...d.mount, offset: d.mount.offset + 1 } })
      else data.push(place({ ...d }, d.x + (d.x > 3 ? -1 : 1), d.z + (d.z > 1 ? -0.5 : 0.5)))
      return commit(data.length - 1, true)
    }
    const before = { ...d }
    const escaping =
      protect && k === 'scale' && v !== undefined && v < before.scale && !allowed(objects, selected)
    if (k === 'fabric' && (value === 'Linen' || value === 'Leather' || value === 'Velvet')) {
      d.fabric = value
      return commit(selected)
    }
    if (k === 'part') {
      const part = value as { key: string; color: string }
      d.colors = { ...d.colors, [part.key]: part.color }
      paint(objects[selected].userData.finishes, d.colors)
      select(selected)
      save()
      return
    }
    if (k === 'resetColors') {
      delete d.colors
      delete d.custom
      d.color = catalog.find((o) => o.type === d.type)!.color
      return commit(selected)
    }
    if (k === 'rotate') d.angle += v ?? Math.PI / 4
    if (k === 'angle' && v !== undefined) d.angle = v
    if (k === 'mount' && d.mount) {
      const next = value as Partial<NonNullable<Piece['mount']>>
      d.mount = { ...d.mount, ...next }
      if (next.wall !== undefined) d.mount.offset = mounts.sides[next.wall].w / 2
    }
    const delta = value as [number, number]
    if (k === 'move' && d.mount) {
      d.mount = { ...d.mount, offset: d.mount.offset + delta[0], height: d.mount.height - delta[1] }
    } else if (k === 'move') {
      const right = new T.Vector3(1, 0, 0).applyQuaternion(camera.quaternion)
      place(
        d,
        d.x + right.x * delta[0] - right.z * delta[1],
        d.z + right.z * delta[0] + right.x * delta[1],
      )
    }
    if (k === 'scale') d.scale = Number(v)

    update(selected)
    if (
      !inRoom(viewportState.room, objects[selected].position.x) ||
      (protect && !allowed(objects, selected) && !escaping)
    ) {
      Object.assign(d, before)
      update(selected)
      blocked()
    }
    if (d.mount) d.mount = { ...objects[selected].userData.placement }
    select(selected)
    save()
  }

  function move(p: T.Vector3) {
    if (!data[selected]) return
    if (!moved) {
      record()
      moved = true
    }
    const d = data[selected]
    if (d.mount) {
      const old = d.mount
      const side = mounts.sides[old.wall]
      d.mount = { ...old, offset: (p.x - side.x) * side.nz - (p.z - side.z) * side.nx, height: p.y }
      update(selected)
      if (
        !inRoom(viewportState.room, objects[selected].position.x) ||
        (protect && !allowed(objects, selected))
      ) {
        d.mount = old
        update(selected)
      } else d.mount = { ...objects[selected].userData.placement }
      select(selected)
      return
    }
    const { x, z } = d
    place(d, p.x, p.z)
    const tx = d.x,
      tz = d.z
    function tryMove(u: number, v: number) {
      place(d, u, v)
      update(selected)
      return !protect || allowed(objects, selected)
    }
    if (!tryMove(tx, tz)) {
      // Slide along either free axis, then approach the surface to millimetre precision.
      let bx = x,
        bz = z
      if (tryMove(tx, z)) {
        bx = d.x
        bz = d.z
      }
      if (tryMove(x, tz) && Math.hypot(d.x - tx, d.z - tz) < Math.hypot(bx - tx, bz - tz)) {
        bx = d.x
        bz = d.z
      }
      let hi = 1,
        lo = 0
      for (let i = 0; i < 10 && Math.hypot(tx - bx, tz - bz) * (hi - lo) > 0.001; i++) {
        const t = (lo + hi) / 2
        if (tryMove(bx + (tx - bx) * t, bz + (tz - bz) * t)) lo = t
        else hi = t
      }
      tryMove(bx + (tx - bx) * lo, bz + (tz - bz) * lo)
    }
    ring.position.set(d.x, 0.09, d.z)
  }
  function capture(color: string) {
    ring.visible = false
    try {
      return viewportState.capture(color)
    } finally {
      ring.visible = selected >= 0
    }
  }
  return {
    objects,
    action,
    select,
    collisions,
    add,
    move,
    capture,
    syncWalls() {
      data.forEach((d, i) => {
        if (d.mount) update(i)
      })
      if (data[selected]?.mount) select(selected)
    },
    refresh: () => rebuild(selected),
    beginDrag() {
      drag = true
      moved = false
    },
    endDrag() {
      drag = false
      if (moved) save()
    },
  }
}
