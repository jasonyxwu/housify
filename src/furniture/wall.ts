import { Box3, type Mesh } from 'three'
import type { VariantFamily } from './catalog'
import { primitives } from './primitives'

const wood = '#af6841',
  clay = '#e68058',
  sage = '#96b4a3',
  sun = '#f7ba46'
const names = {
  art: ['Green hills', 'Midnight garden'],
  wallShelf: ['Box shelf', 'Two tiers'],
  wallMirror: ['Scalloped', 'Tall oval'],
}

export const wallVariants: VariantFamily = Object.fromEntries(
  Object.entries(names).map(([type, labels]) => [
    type,
    labels.map((name, i) => ({
      name,
      build: () => wallItem(type, i + 1),
    })),
  ]),
)

export function wallItem(type: string, v = 0, color?: string) {
  const { g, box, ball, cyl, pot, white, pair } = primitives(wood)
  function finish(mesh: Mesh, name: string) {
    mesh.userData.finish = name
    return mesh
  }
  if (type === 'art') {
    finish(box(color || wood, 0, 0, 0.0375, 0.87, 1.09, 0.075, 0.023), 'Frame')
    finish(box(v === 2 ? '#354d64' : white, 0, 0, 0.086, 0.8, 1.02, 0.025, 0.01), 'Paper')
    finish(ball(v === 1 ? clay : sun, 0.12, 0.16, 0.104, 0.328, 0.328, 0.021), v === 2 ? 'Moon' : 'Sun')
    if (v === 2) {
      for (let i = 0; i < 7; i++) {
        const x = (i - 3) * 0.092,
          h = 0.52 - 0.045 * Math.abs(i - 3)
        finish(
          ball(i % 2 ? sage : '#5e9687', x, -0.21, 0.122 + i * 0.004, 0.134, h, 0.019),
          'Leaves',
        ).rotation.z = -x * 1.23
      }
      for (const [x, y] of [
        [-0.24, 0.29],
        [-0.12, 0.165],
        [0.28, 0.37],
        [-0.26, 0.02],
      ]) {
        finish(ball(white, x, y, 0.108, 0.039, 0.039, 0.02), 'Stars')
      }
    } else {
      finish(ball(v ? sage : clay, -0.105, -0.135, 0.116, 0.44, 0.58, 0.02), 'Far hill')
      finish(ball(v ? '#588875' : '#eaa36f', 0.122, -0.225, 0.131, 0.388, 0.404, 0.02), 'Near hill')
    }
  } else if (type === 'wallMirror') {
    const frame = color || '#cd905b'
    if (v === 1)
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6
        finish(ball(frame, 0.39 * Math.sin(a), 0.39 * Math.cos(a), 0.04, 0.24, 0.24, 0.08), 'Petals')
      }
    for (const [r, z, c, name] of [
      [0.43, 0.04, frame, 'Frame'],
      [0.385, 0.078, '#b8d9e1', 'Glass'],
    ] as const) {
      const ring = finish(cyl(c, 0, 0, z, r, z === 0.04 ? 0.08 : 0.026), name)
      ring.rotation.x = Math.PI / 2
      if (v === 2) ring.scale.z = 1.41
    }
    for (const i of pair)
      finish(
        box('#effaff', -0.12 + i * 0.055, 0.074, 0.094, i > 0 ? 0.03 : 0.066, 0.472, 0.009),
        'Reflection',
      ).rotation.z = -0.53
  } else if (type === 'wallShelf') {
    const timber = color || '#ca8754'
    const plank = (y: number) => finish(box(timber, 0, y, 0.164, 1.26, 0.074, 0.328, 0.023), 'Shelf')
    function books(x: number, y: number) {
      for (let i = 0; i < 5; i++) {
        const h = 0.24 + 0.027 * ((i * 3) % 5)
        finish(
          box(
            [clay, sage, sun, white, '#597a93'][i],
            x + i * 0.084,
            y + h / 2,
            0.16,
            0.08,
            h,
            0.2,
            0.009,
          ),
          'Books',
        )
        finish(box(white, x + i * 0.084, y + 0.064, 0.261, 0.066, 0.018, 0.007), 'Spine bands')
      }
    }
    plank(0)
    books(-0.478, 0.037)
    const start = g.children.length
    pot(0.37, 0.037, 0.17, 0.29, clay)
    g.children
      .slice(start)
      .forEach((obj, i) => (obj.userData.finish = i < 2 ? 'Pot' : i === 2 ? 'Soil' : 'Leaves'))
    if (v) {
      plank(0.51)
      for (const i of pair)
        finish(
          box(
            v === 1 ? timber : '#614136',
            i * 0.584,
            0.255,
            v === 1 ? 0.164 : 0.061,
            0.067,
            0.51,
            v === 1 ? 0.328 : 0.092,
          ),
          v === 1 ? 'Shelf' : 'Supports',
        )
      if (v === 2) {
        books(0.057, 0.547)
        finish(ball(sage, -0.34, 0.668, 0.17, 0.225, 0.259, 0.225), 'Vase')
        finish(cyl(sage, -0.34, 0.795, 0.17, 0.052, 0.117), 'Vase')
      }
    }
    const { min, max } = new Box3().setFromObject(g, true)
    for (const part of g.children) part.position.y -= (min.y + max.y) / 2
  }
  return g
}
