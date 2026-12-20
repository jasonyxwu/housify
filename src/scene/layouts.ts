import { buildHome } from './home'
import { defaultFootprint, edges } from '../core/footprint'

export const defaultPlan = {
  id: '',
  name: 'Clay Cottage',
  build: buildHome,
  footprint: defaultFootprint,
  items: [
    ['sofa', -2.6, -1, 0],
    ['table', -2.6, 0.6, 0],
    ['chair', -0.55, 1, -1.98],
    ['lamp', -4.35, -1.5, 0],
    ['bed', 3, -1, 0],
    ['nightstand', 4.55, -1.9, 0],
  ],
}

import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// Footprints in metres, clockwise in plan. Each wall faces the interior.
const plans = [
  {
    id: 'wedge',
    name: 'Mint Triangle',
    footprint: [
      [-5, -3],
      [5, -3],
      [-5, 3],
    ],
    walls: [0, 2],
    paint: 0xb7daca,
    accent: 0xf9a877,
    floor: 0xf3c291,
    items: [
      ['sofa', -2.3, -2.07],
      ['lamp', -4.2, -2.15],
      ['table', -2.4, -0.68],
      ['chair', -3.93, 0.51, 2.15],
      ['plant', -4.42, 1.7],
      ['shelf', 0.5, -2.52],
      ['stool', 1.95, -2.43],
    ],
  },
  {
    id: 'peak',
    name: 'Rose Triangle',
    footprint: [
      [-5, 3],
      [0, -3],
      [5, 3],
    ],
    walls: [0, 1],
    paint: 0xf1c4ba,
    accent: 0x86b1ac,
    floor: 0xeac199,
    items: [
      ['bed', 0, 0.9],
      ['nightstand', -1.54, 0.14],
      ['lamp', 1.54, 0.1],
      ['plant', 0, -1.93],
      ['chair', -2.64, 1.87, 0.82],
      ['stool', -1.66, 2.14],
      ['shelf', 3, 1.7, -0.876],
      ['plant', 3.85, 2.52],
    ],
  },
  {
    id: 'studio',
    name: 'Blue Studio',
    footprint: [
      [-4, -3],
      [4, -3],
      [4, 3],
      [-4, 3],
    ],
    walls: [0, 3],
    paint: 0xb2cce2,
    accent: 0xe9a25d,
    floor: 0xeac39c,
    items: [
      ['bed', -2.35, -1.14],
      ['nightstand', -0.75, -2.19],
      ['lamp', -3.56, -2.34],
      ['plant', -3.32, 1.94],
      ['shelf', -3.58, 1, Math.PI / 2],
      ['sofa', 1.63, -1.86],
      ['lamp', 3.49, -2.11],
      ['rug', 1.6, 0.31],
      ['table', 1.55, 0.03],
      ['chair', 3.07, 1.14, -2.27],
      ['plant', 0.03, -2.46],
      ['stool', 0.04, 1.36],
    ],
  },
]
function build(scene: T.Object3D, { footprint, paint, accent, floor }: (typeof plans)[number]) {
  const wood = 0xc18255,
    trim = 0xffefcf
  const outline = new T.Shape(footprint.map(([x, z]) => new T.Vector2(x, -z)))
  function mesh(parent: T.Object3D, geo: T.BufferGeometry, color: number, x = 0, y = 0, z = 0) {
    const m = new T.Mesh(geo, new T.MeshStandardMaterial({ color, roughness: 0.81 }))
    if (color === paint) m.userData.plaster = true
    m.position.set(x, y, z)
    m.castShadow = m.receiveShadow = true
    parent.add(m)
    return m
  }
  const slab = mesh(
    scene,
    new T.ExtrudeGeometry(outline, {
      depth: 0.24,
      bevelSize: 0.05,
      bevelThickness: 0.05,
      bevelSegments: 3,
    }),
    floor,
    0,
    -0.29,
  )
  slab.rotation.x = -Math.PI / 2
  // Crop the floorboard joints to the polygon.
  for (let z = -2.7; z < 3; z += 0.38) {
    const hits: number[] = []
    footprint.forEach(([a, b], i) => {
      const [c, d] = footprint[(i + 1) % footprint.length]
      if (b < z != d < z) hits.push(a + ((z - b) * (c - a)) / (d - b))
    })
    mesh(
      scene,
      new T.BoxGeometry(Math.abs(hits[0] - hits[1]), 0.002, 0.012),
      0xd79e74,
      (hits[0] + hits[1]) / 2,
      0,
      z,
    )
  }
  for (const [i, { x, z, a: X, b: Z, w, nx, nz }] of edges(footprint).entries()) {
    const wall = new T.Group()
    wall.position.set((x + X) / 2, 0, (z + Z) / 2)
    wall.rotation.y = -Math.atan2(Z - z, X - x)
    wall.userData.inward = [nx, nz]
    scene.add(wall)
    const box = (col: number, u: number, y: number, d: number, a: number, b: number, c: number) =>
      mesh(wall, new RoundedBoxGeometry(a, b, c, 2, 0.026), col, u, y, d)
    const l = w * 0.38,
      center = -w * 0.075
    box(paint, 0, 0.47, 0, w, 0.94, 0.15)
    box(paint, 0, 2.78, 0, w, 0.44, 0.15)
    for (const s of [-1, 1]) {
      const side = w / 2 - l / 2 - s * center
      box(paint, (s * (w - side)) / 2, 1.75, 0, side, 1.64, 0.15)
    }
    box(trim, 0, 3, 0, w + 0.1, 0.08, 0.21)
    box(trim, 0, 0.08, 0.08, w, 0.16, 0.08)
    box(wood, center, 0.92, 0.13, l + 0.35, 0.1, 0.42)
    box(trim, center, 2.56, 0.07, l + 0.12, 0.09, 0.14)
    box(trim, center, 1.82, 0.05, l, 0.045, 0.06)
    for (let j = -2; j <= 2; j++) box(trim, center + (j * l) / 4, 1.75, 0.05, 0.06, 1.6, 0.08)
    box(wood, center, 2.74, 0.21, l + 0.88, 0.07, 0.07)
    for (const s of [-1, 1]) {
      for (let j = -2; j <= 2; j++) {
        const cloth = mesh(
          wall,
          new T.CylinderGeometry(0.068, 0.086, 1.84, 14),
          j % 2 ? trim : accent,
          center + (s * l) / 2 + j * 0.115,
          1.79,
          0.21,
        )
        cloth.scale.z = 1.25
      }
      const a = s < 0 ? -w * 0.389 : w * 0.313
      const shelf = new T.Group()
      shelf.userData.fixedHeight = true
      shelf.userData.minimumY = shelf.userData.maximumY = 1.08
      shelf.position.set(a, 1.08, 0)
      wall.add(shelf)
      mesh(shelf, new RoundedBoxGeometry(1.18, 0.075, 0.28, 2, 0.026), wood, 0, 0, 0.19)
      for (let j = 0; j < 5; j++) {
        const h = 0.23 + 0.08 * Math.cos(j * 2)
        mesh(
          shelf,
          new RoundedBoxGeometry(0.14, h, 0.18, 2, 0.026),
          [accent, trim, 0x76a88d, 0xe38e71, trim][j],
          -0.4 + j * 0.16,
          0.04 + h / 2,
          0.2,
        )
      }
    }
  }
}
export const layouts = plans.map((plan) => ({
  ...plan,
  build: (scene: T.Object3D) => build(scene, plan),
  items: plan.items.map(([type, x, z, angle = 0]) => [type, x, z, angle]),
}))
