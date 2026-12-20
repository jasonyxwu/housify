import { Mesh, type Object3D, type MeshStandardMaterial } from 'three'

export interface FinishSlot {
  key: string
  label: string
  color: string
  materials: Set<MeshStandardMaterial>
}

const common: Record<string, string> = {
  b37348: 'Wood',
  e3a76a: 'Trim',
  fff2d8: 'Ivory accents',
  ff8852: 'Coral accents',
  '885537': 'Dark details',
  '629058': 'Deep leaves',
  '98bd68': 'Light leaves',
  '78a971': 'Leaves',
}
const mainNames: Record<string, string> = {
  sofa: 'Upholstery',
  chair: 'Upholstery',
  lamp: 'Shade',
  globe: 'Globe',
  bed: 'Duvet',
  plant: 'Pot',
  cabinet: 'Doors',
  table: 'Tabletop',
  shelf: 'Shelves',
  nightstand: 'Cabinet',
  rug: 'Weave',
  pouf: 'Petals',
  stool: 'Seat',
  triangle: 'Tabletop',
  dining: 'Tabletop',
}
const named: Record<string, Record<string, string>> = {
  sofa: {
    b37348: 'Legs',
    fff2d8: 'Left pillow',
    ff8852: 'Right pillow',
    ea7745: 'Right button',
    efc896: 'Left button',
  },
  chair: { b37348: 'Legs', fff2d8: 'Pillow', efc896: 'Button' },
  bed: {
    b37348: 'Frame',
    e3a76a: 'Headboard',
    fff2d8: 'Linen',
    f9ca84: 'Left pillow',
    ff8852: 'Right pillow',
    ffcf95: 'Throw',
  },
  lamp: { b37348: 'Base', e3a76a: 'Stem', fff2d8: 'Rim' },
  table: { b37348: 'Legs & edge', '7ba8a1': 'Book cover' },
  nightstand: { b37348: 'Legs', e3a76a: 'Drawers', '885537': 'Handles' },
  globe: { b37348: 'Base', e3a76a: 'Stem' },
}
// Capture assignments before user recoloring. Parts can share the same visible color.
export function finishes(group: Object3D, type: string, id: number, base: string): FinishSlot[] {
  const slots = new Map<string, FinishSlot>()
  const bespoke = id >= 5 && ['sofa', 'chair', 'lamp', 'table', 'nightstand', 'bed'].includes(type)
  group.traverse((o) => {
    if (!(o instanceof Mesh) || !o.material.color) return
    const source: string = (o.material.userData.source || o.material.color).getHexString()
    if (o.userData.finish) o.material = o.material.clone()
    const m = o.material

    let name: string | undefined = o.userData.finish
    if (!name && bespoke) {
      if (m.metalness > 0.9) name = 'Chrome'
      else if (m.emissive?.getHex()) name = 'Shade'
      else if (type === 'chair' || type === 'sofa')
        name =
          o.position.y > 0.8 && o.position.z > -0.2
            ? 'Pillow'
            : o.position.y > 0.8
              ? 'Backrest'
              : o.position.y >= 0.49 && o.position.z >= 0
                ? 'Seat & arms'
                : 'Frame'
      else if (type === 'bed')
        name =
          o.position.z < -1.2
            ? 'Headboard'
            : o.position.y < 0.4
              ? 'Frame'
              : o.position.y > 0.72
                ? 'Throw'
                : o.position.z < -0.5
                  ? 'Pillows'
                  : o.position.y < 0.6
                    ? 'Mattress'
                    : 'Duvet'
      else if (type === 'table')
        name = o.position.y > 0.52 ? 'Book' : o.position.y > 0.37 ? 'Tabletop' : 'Base'
      else name = type === 'lamp' ? 'Stand' : o.position.z > 0.3 ? 'Handle' : 'Cabinet'
    }
    name ??=
      source === base.slice(1)
        ? mainNames[type] || 'Main color'
        : named[type]?.[source] || common[source]
    const key = name || 'accent-' + source
    let slot = slots.get(key)
    if (!slot) {
      slot = {
        key,
        label: name || 'Accent ' + (slots.size + 1),
        materials: new Set(),
        color: '#' + m.color.getHexString(),
      }
      slots.set(key, slot)
    }
    slot.materials.add(m)
  })
  return [...slots.values()]
}
export function paint(slots: FinishSlot[], colors?: Record<string, string>) {
  for (const s of slots) {
    const value = colors?.[s.key] || s.color
    for (const m of s.materials) {
      m.color.set(value)
      if (m.emissive?.getHex() || m.userData.luminous) {
        m.userData.luminous = true
        m.userData.originalGlow ??= m.emissive.clone()
        if (colors?.[s.key]) m.emissive.set(value)
        else m.emissive.copy(m.userData.originalGlow)
      }
    }
  }
}
