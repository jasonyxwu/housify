import { preserveDetails } from './wallDetails'
import { openSave } from '../core/storage'
import { contains } from '../core/footprint'
import * as T from 'three'

interface LightState {
  x: number
  z: number
  level: number
  warm: boolean
}
interface Room {
  height: number
  opacity: number
  lamps: LightState[]
}
type Listener = ((ui: { selected: number; placing: boolean }) => void) | null

function validRoom(value: unknown): value is Room {
  if (!value || typeof value !== 'object') return false
  const d = value as Partial<Room>
  return (
    Number.isFinite(d.height) &&
    Number.isFinite(d.opacity) &&
    Array.isArray(d.lamps) &&
    d.lamps.length <= 10 &&
    d.lamps.every((l) => l && [l.x, l.z, l.level].every(Number.isFinite))
  )
}

export function ceiling(
  scene: T.Object3D,
  footprint: number[][],
  walls: T.Object3D[],
  ghosts: T.Object3D[],
  key: string,
  invalidate: () => void,
  warn: (message: string) => void,
  onHeight: (h: number) => void = () => {},
) {
  const initial: Room = { height: 3, opacity: 0, lamps: [] }
  const file = openSave(key + '-ceiling', initial, validRoom, warn)
  const state: Room = file.value
  const face = new T.Shape(footprint.map(([x, z]) => new T.Vector2(x, -z)))
  const roof = new T.Mesh(
    new T.ShapeGeometry(face),
    new T.MeshStandardMaterial({
      color: 0xfff6ea,
      side: T.DoubleSide,
      transparent: true,
      depthWrite: false,
    }),
  )
  roof.rotation.x = -Math.PI / 2
  scene.add(roof)
  const fixtures = new T.Group()
  scene.add(fixtures)
  let editing = false,
    notify: Listener = null
  let previousHeight: number | undefined
  let selected = state.lamps.length - 1,
    placing = false
  const trim = new T.CylinderGeometry(0.2, 0.2, 0.09, 36)
  const diffuser = new T.CylinderGeometry(0.165, 0.165, 0.035, 36)
  function refresh() {
    walls.forEach((w) => {
      w.scale.y = state.height / 3
      preserveDetails(w, state.height)
    })
    ghosts.forEach((g) => {
      g.scale.y = state.height / 3
      g.position.y = state.height / 2
    })
    roof.position.y = state.height + 0.045
    roof.material.opacity = state.opacity / 100
    roof.visible = state.opacity > 0
    fixtures.position.y = state.height
    fixtures.children.forEach((g, i) => {
      const d = state.lamps[i]
      const [rim, glass, light] = g.children as [
        T.Mesh<T.CylinderGeometry, T.MeshStandardMaterial>,
        T.Mesh<T.CylinderGeometry, T.MeshStandardMaterial>,
        T.SpotLight,
        T.Object3D,
      ]
      g.position.set(d.x, 0, d.z)
      rim.material.color.set(i === selected && editing ? 0xff744b : 0x76706a)
      light.color.set(d.warm ? '#ffcf93' : '#f4f9ff')
      light.intensity = d.level * 0.12
      glass.material.emissive.copy(light.color)
      glass.material.emissiveIntensity = d.level * 0.024
    })
    if (previousHeight !== state.height) {
      previousHeight = state.height
      onHeight(state.height)
    }
    file.write(state)
    invalidate()
    notify?.({ selected, placing })
  }
  function rebuild() {
    for (const g of fixtures.children)
      g.children.forEach((o) => {
        if (o instanceof T.Mesh) o.material.dispose()
      })
    fixtures.clear()
    for (const d of state.lamps) {
      const g = new T.Group()
      const rim = new T.Mesh(trim, new T.MeshStandardMaterial({ metalness: 0.55, roughness: 0.28 }))
      const glass = new T.Mesh(diffuser, new T.MeshStandardMaterial())
      rim.position.y = -0.05
      glass.position.y = -0.102
      const light = new T.SpotLight(0xffffff, 8, 10, Math.PI * 0.31, 0.62, 2)
      light.position.y = -0.15
      light.target.position.y = -3
      g.add(rim, glass, light, light.target)
      fixtures.add(g)
    }
    refresh()
  }
  function place(p: { x: number; z: number } | null | undefined) {
    if (!placing) return false
    if (!p || !contains(footprint, p, 0.21)) return true
    state.lamps.push({ x: p.x, z: p.z, level: 75, warm: true })
    selected = state.lamps.length - 1
    placing = false
    rebuild()
    return true
  }
  rebuild()
  return {
    state,
    place,
    active: () => placing,
    onChange(fn: Listener) {
      notify = fn
    },
    setEditing(value: boolean) {
      editing = value
      if (!editing) placing = false
      refresh()
    },
    togglePlacement() {
      placing = !placing && state.lamps.length < 10
      refresh()
    },
    setRoom(patch: Partial<Pick<Room, 'height' | 'opacity'>>) {
      Object.assign(state, patch)
      refresh()
    },
    select(index: number) {
      selected = index
      refresh()
    },
    setLight(patch: Partial<LightState>) {
      Object.assign(state.lamps[selected], patch)
      refresh()
    },
    remove() {
      if (selected < 0) return
      state.lamps.splice(selected, 1)
      selected = state.lamps.length - 1
      rebuild()
    },
  }
}
