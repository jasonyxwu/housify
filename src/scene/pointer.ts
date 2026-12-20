import type { viewport } from './viewport'
import type { ceiling } from './ceiling'
import type { furnitureEditor } from './furnitureEditor'
import type { wallSystem } from './mounts'
import * as T from 'three'

import { inRoom } from './rooms'
export function bindPointer(
  vp: ReturnType<typeof viewport>,
  overhead: ReturnType<typeof ceiling>,
  editor: ReturnType<typeof furnitureEditor>,
  mounts: ReturnType<typeof wallSystem>,
) {
  const { canvas, cast, ray, scene, orbit } = vp
  let drag: { id: number; plane: T.Plane | null; offset: T.Vector3 } | null = null
  canvas.addEventListener(
    'pointerdown',
    (e) => {
      if (e.button !== 0 || drag) return
      const p = cast(e)
      if (overhead.place(p && inRoom(vp.room, p.x) ? p : null)) {
        e.stopImmediatePropagation()
        return
      }
      const objects = editor.objects
      let o = ray.intersectObjects(
        objects.filter((o) => o.visible && inRoom(vp.room, o.position.x)),
        true,
      )[0]?.object
      if (!o || !p) {
        editor.select(-1)
        return
      }
      while (o.parent !== scene) o = o.parent!
      editor.select(objects.indexOf(o as T.Group))
      orbit.enabled = false
      canvas.setPointerCapture(e.pointerId)
      const plane = o.userData.mount == null ? null : mounts.surface(o.userData.mount)
      const point = plane ? ray.ray.intersectPlane(plane, new T.Vector3()) : p
      drag = { id: e.pointerId, plane, offset: (point || o.position.clone()).sub(o.position) }
      editor.beginDrag()
    },
    true,
  )
  canvas.addEventListener('pointermove', (e) => {
    if (drag?.id !== e.pointerId) return
    const floor = cast(e)
    const p = (drag.plane ? ray.ray.intersectPlane(drag.plane, new T.Vector3()) : floor)?.sub(
      drag.offset,
    )
    if (p) editor.move(p)
  })
  function release(e: PointerEvent) {
    if (drag?.id !== e.pointerId) return
    drag = null
    orbit.enabled = true
    editor.endDrag()
  }
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'] as const)
    canvas.addEventListener(event, release)
}
