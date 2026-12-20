import { edgeFor } from '../core/footprint'
import * as T from 'three'

// Plaster, timber, linen, upholstery, accent, second fabric, floor, floor detail.
export type Theme = [name: string, icon: string, sky: string, ground: string, palette?: string]
export const themes: Theme[] = [
  ['Soft Clay', '🏡', '#ffdfcf', '#f4b59f'],
  ['Kyoto House', '🎋', '#e5e6cc', '#91ae99', 'efe6c8 513528 fff5dd 849069 b74c28 bfa477 cfc58b 737655'],
  ['Brick Loft', '🏭', '#ebd8c7', '#87959d', 'b46249 292931 f6ddba 28525a c77630 3a5667 837771 71645d'],
  ['Sugar Pop', '🍬', '#ffe8f9', '#c7b3ff', 'ffb8da a16bd0 fff8e8 61dbcd ff6196 b695ff fff0de ffaacd'],
  ['Neon City', '🌃', '#433569', '#100f2b', '343265 14132e 948ddd 176787 ff399e 5537a6 211d42 645cb5'],
  ['Cream', '🤍', '#fff9ed', '#d4bfa9', 'f9eedb d4b898 fff8ed d8c4aa cfa686 ead8be eedfc9 e0d0ba'],
  ['Norwegian', '🌲', '#eef3f5', '#a2b9c2', 'f6f5ee c89e69 ffffff 486047 b26137 698b95 dbbc91 b89367'],
  ['Bauhaus', '🔴', '#e9ecf2', '#989dab', 'eeeeec 202129 ffffff 1650b0 e92a1a ffc40d b9b9bc 95959a'],
]
export function decorate(
  root: T.Object3D,
  layout: { footprint: number[][] },
  wallGroups: T.Object3D[],
  id: number,
): () => void {
  const [, , , , colors] = themes[id]

  const areas = layout.footprint
  const extras: (T.Mesh | T.Group)[] = []
  const materials = new Set<T.Material>()
  decorateFurniture(root, id)
  if (!colors) return () => {}
  const palette = colors.split(' ').map((h) => new T.Color('#' + h))
  function attach<M extends T.Mesh<T.BufferGeometry, T.Material>>(parent: T.Object3D, obj: M) {
    parent.add(obj)
    extras.push(obj)
    materials.add(obj.material)
    return obj
  }
  const tile = document.createElement('canvas')
  tile.width = tile.height = 256
  const c = tile.getContext('2d')
  if (!c) return () => {}
  c.fillStyle = palette[6].getStyle()
  c.fillRect(0, 0, 256, 256)
  c.fillStyle = c.strokeStyle = palette[7].getStyle()
  if (id === 3) {
    c.fillRect(0, 0, 128, 128)
    c.fillRect(128, 128, 128, 128)
  } else {
    c.lineWidth = id === 1 ? 9 : 2
    c.strokeRect(0, 0, 256, 256)
    if (id === 1) {
      c.fillRect(125, 0, 6, 256)
      for (let i = 0; i < 256; i += 5) {
        c.globalAlpha = 0.16
        c.fillRect(0, i, 256, 1)
      }
    }
    if (id === 6)
      for (let i = 0; i < 256; i += 32) {
        c.fillRect(0, i, 256, 1)
        c.fillRect((i * 3) % 256, i, 1, 32)
      }
    if (id === 2)
      for (let i = 0; i < 256; i += 32) {
        c.fillRect(0, i, 256, 2)
        c.fillRect((i * 3) % 256, i, 2, 32)
      }
  }
  const map = new T.CanvasTexture(tile)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.colorSpace = T.SRGBColorSpace
  map.repeat.setScalar([0, 0.5, 0.45, 0.85, 1, 0.66, 0.42, 1][id])
  const floor = attach(
    root,
    new T.Mesh(
      new T.ShapeGeometry(new T.Shape(areas.map(([x, z]) => new T.Vector2(x, -z)))),
      new T.MeshStandardMaterial({ map }),
    ),
  )
  floor.rotation.x = -Math.PI / 2
  floor.position.y = 0.005
  floor.receiveShadow = true
  for (const wall of wallGroups) {
    const [nx, nz] = wall.userData.inward
    const { x, z, a, b, w } = edgeFor(areas, [nx, nz])
    const frame = new T.Group()
    frame.position.set((x + a) / 2, 0, (z + b) / 2)
    frame.rotation.y = Math.atan2(nx, nz)
    wall.updateWorldMatrix(true, false)
    wall.attach(frame)
    extras.push(frame)
    function bar(u: number, y: number, width: number, height: number, col = palette[1], depth = 0.155) {
      const mat =
        id === 4 ? new T.MeshBasicMaterial({ color: col }) : new T.MeshStandardMaterial({ color: col })
      const o = attach(frame, new T.Mesh(new T.BoxGeometry(width, height, 0.085), mat))
      o.position.set(u, y, depth)
      return o
    }
    if (id === 5) {
      for (let j = 0; j < 3; j++) bar(0, 2.98 - j * 0.065, w, 0.075, palette[2], 0.12 + j * 0.035)
    }
    if (id === 6) {
      bar(0, 2.93, w, 0.18)
      for (let j = 0; j < 6; j++) bar(-w / 2 + 0.1 + j * 0.105, 1.5, 0.064, 3)
    }
    if (id === 7) {
      bar(0, 2.97, w, 0.09)
      bar(0, 0.09, w, 0.14)
      for (const u of [-w / 2 + 0.08, w / 2 - 0.08]) bar(u, 1.5, 0.09, 3)
    }
    if (id === 1) {
      bar(0, 2.86, w, 0.19)
      bar(0, 0.76, w, 0.09)
      for (let j = 0; j <= Math.round(w); j++) bar(-w / 2 + (w * j) / Math.round(w), 1.5, 0.085, 3)
      for (let j = 1; j < 6; j++) bar(0, 0.81 + j * 0.32, w, 0.022, palette[1], 0.117)
    }
    if (id === 2) {
      bar(0, 2.93, w, 0.18)
      bar(0, 0.12, w, 0.2)
      for (const side of [-1, 1]) bar(side * (w / 2 - 0.09), 1.5, 0.16, 3)
    }
    if (id === 3) {
      bar(0, 2.94, w, 0.15, palette[4])
      for (let j = 0; j < Math.ceil(w * 2.5); j++) {
        const o = attach(
          frame,
          new T.Mesh(
            new T.SphereGeometry(0.26, 16, 10),
            new T.MeshStandardMaterial({ color: palette[j % 2 ? 2 : 4] }),
          ),
        )
        o.position.set(-w / 2 + 0.18 + j * 0.4, 2.91, 0.23)
        o.scale.z = 0.42
      }
    }
    if (id === 4) {
      for (const y of [0.13, 2.94]) bar(0, y, w, 0.055, new T.Color(y < 1 ? '#00ffff' : '#ff33ba'))
      for (const side of [-1, 1]) bar(side * (w / 2 - 0.06), 1.5, 0.045, 3, new T.Color('#7cfaff'))
    }
  }
  return () => {
    for (const o of extras) {
      o.removeFromParent()
      if (o instanceof T.Mesh) o.geometry.dispose()
    }
    materials.forEach((m) => m.dispose())
    map.dispose()
  }
}

export function decorateFurniture(root: T.Object3D, id: number) {
  const palette = themes[id][4]?.split(' ').map((h) => new T.Color('#' + h))
  const mats = new Set<T.MeshStandardMaterial>()

  root.traverse((o) => {
    if (!(o instanceof T.Mesh)) return
    const m = o.material
    if (!m?.isMeshStandardMaterial || mats.has(m)) return
    mats.add(m)
    const base = (m.userData.source ??= m.color.clone())
    m.color.copy(base)
    if (!palette || m.userData.custom) return
    const { h, s, l } = base.getHSL({}, T.SRGBColorSpace)
    const index =
      l > 0.89 ? 2 : h > 0.48 ? 5 : h > 0.17 ? 3 : l < 0.48 ? 1 : h < 0.062 ? 4 : l > 0.77 ? 0 : 1
    if (id >= 5 && l > 0.73 && s > 0.1 && h < 0.17) {
      m.color.copy(palette[l > 0.87 ? 2 : 0])
      return
    }
    if (s > 0.08) m.color.lerp(palette[index], 0.92)
  })
}
