import type { VariantFamily } from './catalog'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const names = {
  table: ['Pebble pair', 'Walnut waterfall'],
  triangle: ['Delta pedestal', 'Three petals'],
  desk: ['Studio trestle', 'Letter nook'],
  dining: ['Farmhouse', 'Tulip oval'],
  cabinet: ['Tambour', 'Mint lockers'],
  bed: ['Cloud scallop', 'Four poster'],
  nightstand: ['Drum', 'Open cubby'],
  shelf: ['Ladder', 'Staggered boxes'],
}
export const casegoods: VariantFamily = Object.fromEntries(
  Object.entries(names).map(([kind, list]) => [
    kind,
    list.map((name, i) => ({ name, build: () => build(kind, i) })),
  ]),
)

function build(kind: string, v: number): T.Group {
  const g = new T.Group(),
    both = [-1, 1]
  const wood = 0xb46f48,
    gold = 0xf4b661,
    cream = 0xffebce,
    green = 0x7caaa1,
    rose = 0xe58875,
    dark = 0x764637
  function add(
    f: string,
    c: T.ColorRepresentation,
    x: number,
    y: number,
    z: number,
    geo: T.BufferGeometry,
  ) {
    const m = new T.Mesh(geo, new T.MeshStandardMaterial({ color: c, roughness: 0.74 }))
    m.position.set(x, y, z)
    m.userData.finish = f
    m.castShadow = m.receiveShadow = true
    g.add(m)
    return m
  }
  const box = (
    f: string,
    c: T.ColorRepresentation,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r = 0.035,
  ) => add(f, c, x, y, z, new RoundedBoxGeometry(w, h, d, 2, r))
  const disk = (
    f: string,
    c: T.ColorRepresentation,
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    b = r,
    n = 36,
  ) => add(f, c, x, y, z, new T.CylinderGeometry(r, b, h, n))
  function feet(x: number, z: number, h: number) {
    for (const a of both) for (const b of both) disk('Legs', wood, a * x, h / 2, b * z, 0.05, h, 0.037)
  }
  function books(x: number, y: number, z: number) {
    for (let i = 0; i < 4; i++) {
      const h = 0.23 + ((i * 7) % 4) * 0.028
      box('Books', [rose, cream, gold, green][i], x + i * 0.082, y + h / 2, z, 0.078, h, 0.215, 0.01)
    }
  }
  switch (kind) {
    case 'table':
      if (v) {
        for (const i of both) box('Legs', dark, 0.675 * i, 0.25, 0, 0.12, 0.5, 0.81, 0.06)
        box('Tabletop', dark, 0, 0.46, 0, 1.465, 0.115, 0.81, 0.055)
        box('Shelf', wood, 0, 0.05, 0, 1.28, 0.055, 0.71)
        books(-0.26, 0.078, 0)
      } else
        for (const i of both) {
          const h = 0.416 + 0.079 * i
          disk('Legs', wood, 0.34 * i, h / 2, -0.09 * i, 0.145, h, 0.235)
          disk('Tabletop', i > 0 ? cream : green, 0.34 * i, h, -0.09 * i, 0.453, 0.079)
        }
      break
    case 'triangle':
      if (v)
        for (let i = 0; i < 3; i++) {
          const x = 0.385 * Math.sin(i * 2.094),
            z = 0.385 * Math.cos(i * 2.094)
          disk('Legs', dark, x, 0.22, z, 0.067, 0.44, 0.11)
          disk('Tabletop', [cream, rose, gold][i], x, 0.45, z, 0.368, 0.08)
        }
      else {
        disk('Legs', rose, 0, 0.222, 0, 0.146, 0.444, 0.36)
        disk('Rim', gold, 0, 0.413, 0, 0.804, 0.05, 0.76, 3)
        disk('Tabletop', cream, 0, 0.47, 0, 0.84, 0.08, 0.84, 3)
      }
      break
    case 'desk':
      box('Tabletop', v ? wood : cream, 0, 0.77, 0, 1.68, 0.092, 0.8)
      for (const i of both) {
        if (v) box('Legs', green, 0.735 * i, 0.37, 0, 0.095, 0.74, 0.74)
        else
          for (const j of both)
            box('Legs', wood, 0.604 * i, 0.378, 0.175 * j, 0.11, 0.766, 0.084).rotation.x = -j * 0.37
      }
      if (v) {
        box('Hutch', green, 0, 1, -0.36, 1.65, 0.43, 0.075)
        box('Shelf', wood, 0, 1.18, -0.245, 1.65, 0.069, 0.31)
        books(-0.61, 0.816, -0.195)
        for (const x of [-0.79, 0.41, 0.79]) box('Hutch', green, x, 1, -0.24, 0.063, 0.35, 0.318)
      } else box('Brace', wood, 0, 0.305, -0.194, 1.23, 0.079, 0.069)
      break
    case 'dining':
      if (v) {
        disk('Base', green, 0, 0.074, 0, 0.254, 0.148, 0.49)
        disk('Base', green, 0, 0.435, 0, 0.12, 0.59, 0.208)
        disk('Tabletop', cream, 0, 0.76, 0, 0.92, 0.105).scale.z = 0.731
      } else {
        for (const i of both)
          for (const j of both)
            box('Legs', dark, 0.6 * i, 0.37, 0, 0.112, 0.84, 0.114).rotation.x = j * 0.56
        box('Brace', dark, 0, 0.34, 0, 1.24, 0.09, 0.09)
        for (let j = -2; j <= 2; j++) box('Tabletop', wood, 0, 0.76, j * 0.218, 1.82, 0.11, 0.214, 0.017)
      }
      break
    case 'cabinet':
      feet(0.782, 0.194, 0.21)
      box('Frame', v ? cream : dark, 0, 0.55, 0, 1.85, 0.73, 0.58, 0.066)
      for (let i = -1; i <= 1; i++) {
        box('Doors', v ? green : wood, i * 0.586, 0.55, 0.29, 0.565, 0.62, 0.063)
        if (v)
          for (let j = 0; j < 3; j++)
            box('Vents', dark, i * 0.586, 0.731 - j * 0.05, 0.32, 0.247, 0.022, 0.015)
        else
          for (let j = -5; j <= 5; j++)
            disk('Fluting', wood, i * 0.586 + j * 0.049, 0.55, 0.322, 0.021, 0.571)
        disk('Handles', gold, i * 0.586 + 0.196, 0.547, 0.368, 0.024, 0.16)
      }
      break
    case 'bed':
      box('Frame', wood, 0, 0.19, 0, 2, 0.38, 3, 0.097)
      box('Mattress', cream, 0, 0.49, 0, 1.965, 0.33, 2.83, 0.143)
      if (v) {
        for (const i of both)
          for (const j of both) disk('Posts', dark, 0.934 * i, 1.09, 1.43 * j, 0.049, 2.18)
        for (const i of both) {
          box('Posts', dark, 0.934 * i, 2.14, 0, 0.08, 0.08, 2.92)
          box('Posts', dark, 0, 2.14, 1.43 * i, 1.93, 0.08, 0.08)
        }
        box('Headboard', wood, 0, 0.79, -1.427, 1.87, 0.9, 0.095)
      } else
        for (let i = -2; i <= 2; i++) {
          const h = 1.39 - 0.14 * Math.abs(i)
          box('Headboard', rose, i * 0.39, h / 2, -1.366, 0.405, h, 0.268, 0.134)
        }
      box('Quilt', v ? green : rose, 0, 0.676, 0.496, 2, 0.31, 2.014, 0.154)
      for (const i of both)
        box('Pillows', cream, i * 0.45, 0.8, -0.88, 0.86, 0.35, 0.61, 0.168).rotation.x = 0.21
      box('Throw', gold, 0, 0.84, 1.003, 2.01, 0.075, 0.532)
      for (const i of both) box('Trim', cream, 0, 0.878, 1.003 + 0.191 * i, 1.983, 0.01, 0.036)
      break
    case 'nightstand':
      if (v) {
        feet(0.298, 0.208, 0.18)
        for (const i of both) {
          box('Sides', green, 0.342 * i, 0.424, 0, 0.08, 0.537, 0.575)
          box('Shelf', cream, 0, 0.425 + i * 0.264, 0, 0.775, 0.086, 0.607)
        }
        books(-0.196, 0.205, 0)
      } else {
        disk('Base', dark, 0, 0.066, 0, 0.245, 0.132, 0.278)
        disk('Drum', wood, 0, 0.384, 0, 0.339, 0.536)
        disk('Top', cream, 0, 0.672, 0, 0.38, 0.081)
        disk('Band', gold, 0, 0.365, 0, 0.344, 0.025)
        for (const h of [0.25, 0.51]) box('Handles', gold, 0, h, 0.351, 0.14, 0.043, 0.049)
      }
      break
    case 'shelf':
      for (let j = 0; j < 5; j++) {
        const y = 0.07 + j * 0.477
        box('Shelves', wood, 0, y, 0, 1.23, 0.074, 0.452)
        if (j === 4) break
        if (v)
          for (const i of both)
            box('Dividers', green, (j % 2 ? 0.18 : -0.18) + i * 0.397, y + 0.238, 0, 0.072, 0.46, 0.427)
        books(j % 2 ? -0.09 : -0.31, y + 0.037, 0)
      }
      if (!v)
        for (const i of both)
          for (const j of both)
            box('Rails', dark, i * 0.536, 0.999, j * 0.14, 0.074, 2, 0.068).rotation.x = -j * 0.096
      break
  }
  return g
}
