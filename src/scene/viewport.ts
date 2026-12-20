import type { Room } from './rooms'
import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

export function viewport(container: HTMLElement) {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true })
  const canvas = renderer.domElement
  container.append(canvas)
  canvas.style.display = 'block'
  renderer.setPixelRatio(Math.min(2, devicePixelRatio))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-7, 7, 5, -5, 0.01, 120)
  const orbit = new OrbitControls(camera, canvas)
  orbit.minZoom = 0.45
  orbit.maxZoom = 8
  orbit.maxPolarAngle = Math.PI * 0.495
  orbit.screenSpacePanning = true
  let dirty = true
  const invalidate = () => (dirty = true)
  orbit.addEventListener('change', invalidate)
  let elevation = 0
  function frameHeight(h: number) {
    const extra = Math.max(0, h - 3)
    const delta = (extra - elevation) * 0.5
    orbit.target.y += delta
    camera.position.y += delta
    elevation = extra
    resize()
    orbit.update()
  }
  function resize() {
    const w = container.clientWidth || 1,
      h = container.clientHeight || 1
    const width = Math.max(14.6, ((11 + elevation) * w) / h)
    Object.assign(camera, {
      left: -width / 2,
      right: width / 2,
      top: (width * h) / w / 2,
      bottom: (-width * h) / w / 2,
    })
    camera.updateProjectionMatrix()
    renderer.setSize(w, h)
    invalidate()
  }
  const observer = new ResizeObserver(resize)
  observer.observe(container)
  resize()
  let room: Room | undefined
  let arrow: HTMLButtonElement | undefined
  function focus(value?: Room, button?: HTMLButtonElement) {
    room = value
    arrow = button
    renderer.clippingPlanes = room
      ? [
          new T.Plane(new T.Vector3(1, 0, 0), -room.left + 0.12),
          new T.Plane(new T.Vector3(-1, 0, 0), room.right + 0.12),
        ]
      : []
    view('home')
  }
  function positionArrow() {
    if (!room || !arrow) return
    const dir = room.left === 1 ? -1 : 1
    const x = dir === 1 ? room.right : room.left
    const p = new T.Vector3(x, 1.65, -1.7).project(camera)
    const q = new T.Vector3(x + dir, 1.65, -1.7).project(camera)
    const b = canvas.getBoundingClientRect()
    const dx = (q.x - p.x) * b.width,
      dy = (p.y - q.y) * b.height
    const angle = Math.atan2(dy, dx)
    const clamp = T.MathUtils.clamp
    arrow.style.left =
      clamp(b.left + ((1 + p.x) * b.width) / 2 + 74 * Math.cos(angle), b.left + 76, b.right - 120) +
      'px'
    arrow.style.top =
      clamp(b.top + ((1 - p.y) * b.height) / 2 + 74 * Math.sin(angle), 155, b.bottom - 115) + 'px'
    arrow.style.flexDirection = dx < 0 ? 'row' : 'row-reverse'
    arrow.querySelector('svg')!.style.transform = 'rotate(' + angle + 'rad)'
  }
  function view(mode: string) {
    if (['left', 'right', 'up', 'down'].includes(mode)) {
      const s = new T.Spherical().setFromVector3(camera.position.clone().sub(orbit.target))
      const step = Math.PI / 12
      s.theta += mode === 'left' ? -step : mode === 'right' ? step : 0
      s.phi = T.MathUtils.clamp(
        s.phi + (mode === 'up' ? -step : mode === 'down' ? step : 0),
        0.0001,
        orbit.maxPolarAngle,
      )
      camera.position.setFromSpherical(s).add(orbit.target)
    } else if (mode === 'in' || mode === 'out')
      camera.zoom = T.MathUtils.clamp(camera.zoom * (mode === 'in' ? 1.22 : 1 / 1.22), 0.45, 8)
    else {
      const center = room ? (room.left + room.right) / 2 : 0
      orbit.target.set(center, (room ? 1.48 : 1) + elevation * 0.5, 0)
      camera.zoom = room ? 0.98 : 1
      camera.position.fromArray(
        mode === 'top' ? [0, 24, 0.001] : mode === 'front' ? [0, 5, 22] : [10, 15, 19],
      )
      camera.position.x += center
      camera.position.y += elevation * 0.5
    }
    camera.updateProjectionMatrix()
    orbit.update()
    invalidate()
  }
  view('home')
  const ray = new T.Raycaster(),
    plane = new T.Plane(new T.Vector3(0, 1, 0), 0)
  function cast(e: { clientX: number; clientY: number }) {
    const b = canvas.getBoundingClientRect()
    ray.setFromCamera(
      new T.Vector2(
        ((e.clientX - b.left) / b.width) * 2 - 1,
        1 - ((e.clientY - b.top) / b.height) * 2,
      ),
      camera,
    )
    return ray.ray.intersectPlane(plane, new T.Vector3())
  }

  function capture(color: string) {
    scene.background = new T.Color(color)
    try {
      renderer.render(scene, camera)
      return canvas.toDataURL()
    } finally {
      scene.background = null
      invalidate()
    }
  }
  renderer.setAnimationLoop(() => {
    if (dirty) {
      renderer.render(scene, camera)
      positionArrow()
      dirty = false
    }
  })
  function dispose() {
    observer.disconnect()
    renderer.setAnimationLoop(null)
    orbit.dispose()
    scene.traverse((o) => {
      if (o instanceof T.Mesh || o instanceof T.Line || o instanceof T.Sprite) {
        if (!(o instanceof T.Sprite)) o.geometry.dispose()
        for (const m of [o.material].flat()) m.dispose()
      }
    })
    scene.environment?.dispose()
    renderer.dispose()
    canvas.remove()
  }
  return {
    focus,
    get room() {
      return room
    },
    frameHeight,
    dispose,
    renderer,
    canvas,
    scene,
    camera,
    orbit,
    view,
    ray,
    cast,
    capture,
    invalidate,
  }
}
