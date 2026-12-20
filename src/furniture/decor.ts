import type { VariantFamily } from './catalog'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
const names = {
  vase: ['Moon bottle', 'Double gourd'],
  mirror: ['Porthole', 'Pebble mirror'],
  sculpture: ['Balance', 'Orbit'],
  palm: ['Coconut tree', 'Twin palms'],
  pedestal: ['Roman column', 'Gallery block'],
  magazine: ['Book basket', 'Tiered library'],
  screen: ['Sunrise', 'Reeded oak'],
  planter: ['Garden row', 'Terrace pots'],
  clock: ['Mantel', 'Grandfather'],
  plant: ['Prickly pear', 'Rubber tree'],
  rug: ['Daisy', 'Checkerboard'],
  lamp: ['Mushroom', 'Paper lantern'],
  globe: ['Pearl trio', 'Halo'],
}
export const decor: VariantFamily = Object.fromEntries(
  Object.entries(names).map(([type, list]) => [
    type,
    list.map((name, i) => ({ name, build: () => build(type, i) })),
  ]),
)
function build(t: string, v: number): T.Group {
  const g = new T.Group(),
    wood = '#b67442',
    cream = '#fff2d8',
    red = '#de7659',
    mint = '#78aaa2',
    gold = '#eab25c',
    green = '#70994f'
  function part(
    geo: T.BufferGeometry,
    key: string,
    color: T.ColorRepresentation,
    x: number,
    y: number,
    z: number,
  ) {
    const m = new T.Mesh(geo, new T.MeshStandardMaterial({ color }))
    m.userData.finish = key
    m.position.set(x, y, z)
    m.castShadow = m.receiveShadow = true
    g.add(m)
    return m
  }
  const box = (
    k: string,
    c: T.ColorRepresentation,
    x: number,
    y: number,
    z: number,
    a: number,
    b: number,
    d: number,
  ) => part(new RoundedBoxGeometry(a, b, d, 2, 0.024), k, c, x, y, z)
  const cyl = (
    k: string,
    c: T.ColorRepresentation,
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    s = r,
  ) => part(new T.CylinderGeometry(r, s, h, 32), k, c, x, y, z)
  function egg(
    k: string,
    c: T.ColorRepresentation,
    x: number,
    y: number,
    z: number,
    a: number,
    b = a,
    d = a,
  ) {
    const m = part(new T.SphereGeometry(1, 24, 16), k, c, x, y, z)
    m.scale.set(a, b, d)
    return m
  }
  const ring = (
    k: string,
    c: T.ColorRepresentation,
    x: number,
    y: number,
    z: number,
    r: number,
    d: number,
  ) => part(new T.TorusGeometry(r, d, 12, 48), k, c, x, y, z)
  const foot = (r = 0.24) => cyl('Base', wood, 0, 0.045, 0, r, 0.09)
  function pot(x: number, y: number, r: number) {
    cyl('Pot', red, x, y + r * 0.85, 0, r, 1.7 * r, r * 0.75)
    cyl('Lip', cream, x, y + r * 1.58, 0, r * 1.05, 0.23 * r)
    cyl('Soil', '#613b29', x, y + r * 1.7, 0, r * 0.9, 0.025)
  }
  function leaves(x: number, y: number, r: number, n: number) {
    for (let i = 0; i < n; i++) {
      const a = i * 2.4,
        s = r * (i % 2 ? 0.75 : 1)
      egg(
        'Leaves',
        green,
        x + s * 0.76 * Math.sin(a),
        y + 0.32 * s,
        Math.cos(a) * s * 0.76,
        0.27 * s,
        0.1 * s,
        s,
      ).rotation.set(-0.3 - (i % 3) * 0.15, a, 0, 'YXZ')
    }
  }
  if (t === 'vase') {
    cyl('Foot', gold, 0, 0.04, 0, 0.16, 0.08)
    egg('Body', mint, 0, 0.27, 0, 0.27, 0.26, v ? 0.27 : 0.14)
    if (v) egg('Body', mint, 0, 0.56, 0, 0.17)
    cyl('Neck', mint, 0, v ? 0.71 : 0.54, 0, 0.081, 0.21)
    cyl('Lip', gold, 0, v ? 0.81 : 0.64, 0, 0.106, 0.047)
    cyl('Interior', wood, 0, v ? 0.835 : 0.665, 0, 0.069, 0.01)
  } else if (t === 'mirror') {
    box('Stand', wood, 0, 0.06, 0, 0.73, 0.12, 0.38)
    cyl('Stem', gold, 0, 0.42, 0, 0.035, 0.7)
    egg('Frame', wood, 0, 1, 0, 0.51, v ? 0.89 : 0.51, 0.078)
    egg('Glass', '#c4e3ed', 0, 1, 0.045, 0.456, v ? 0.83 : 0.456, 0.054)
    box('Gleam', cream, -0.18, 1.15, 0.099, 0.034, 0.27, 0.011).rotation.z = -0.48
  } else if (t === 'sculpture') {
    foot()
    if (v) {
      for (let i = 0; i < 3; i++) ring('Rings', gold, 0, 0.52, 0, 0.41, 0.027).rotation.y = i * 1.05
      egg('Core', red, 0, 0.52, 0, 0.17)
    } else {
      egg('Stone', mint, 0, 0.26, 0, 0.22, 0.19, 0.2)
      egg('Slab', red, 0, 0.5, 0, 0.42, 0.075, 0.15).rotation.z = 0.16
      egg('Ball', gold, 0.19, 0.69, 0, 0.12)
    }
  } else if (t === 'palm') {
    pot(0, 0, 0.31)
    for (const x of v ? [-0.15, 0.15] : [0]) {
      const h = x < 0 ? 0.66 : 1.25
      cyl('Trunk', wood, x, 0.5 + h / 2, 0, 0.043, h, 0.083)
      leaves(x, 0.5 + h, v ? 0.37 : 0.49, 11)
    }
  } else if (t === 'pedestal') {
    if (v) box('Stone', mint, 0, 0.51, 0, 0.57, 1.02, 0.57)
    else {
      foot(0.32)
      cyl('Shaft', cream, 0, 0.54, 0, 0.21, 0.94)
      for (let i = 0; i < 16; i++)
        cyl(
          'Fluting',
          cream,
          0.2 * Math.sin((i * Math.PI) / 8),
          0.54,
          0.2 * Math.cos((i * Math.PI) / 8),
          0.034,
          0.94,
        )
    }
    box('Cap', v ? wood : cream, 0, 1.04, 0, 0.69, 0.1, 0.69)
  } else if (t === 'magazine') {
    for (let i = 0; i <= v; i++) {
      box('Shelf', wood, 0, 0.05 + i * 0.42, 0, 0.8, 0.095, 0.36)
      for (let j = 0; j < 8; j++)
        box(
          ['Covers', 'Spines', 'Pages'][j % 3],
          [red, mint, cream][j % 3],
          -0.31 + j * 0.088,
          0.23 + i * 0.42,
          0,
          0.078,
          0.28 + (j % 3) * 0.03,
          0.26,
        )
      box('Rail', gold, 0, 0.18 + i * 0.42, 0.16, 0.8, 0.054, 0.04)
    }
    for (const x of [-0.4, 0.4]) box('Shelf', wood, x, v ? 0.41 : 0.2, 0, 0.06, v ? 0.82 : 0.4, 0.36)
  } else if (t === 'screen') {
    for (let i = -1; i <= 1; i++) {
      const x = i * 0.56,
        h = i ? 1.48 : 1.68
      if (v) for (let j = -3; j <= 3; j++) cyl('Reeds', wood, x + j * 0.078, 0.94, 0, 0.033, 1.68)
      else {
        box('Fabric', mint, x, h / 2 + 0.1, 0, 0.54, h, 0.09)
        egg('Fabric', mint, x, h + 0.1, 0, 0.27, 0.27, 0.045)
        egg('Sun', gold, x, h - 0.15, 0.049, 0.14, 0.14, 0.02)
      }
      box('Feet', wood, x, 0.06, 0, 0.48, 0.12, 0.34)
      box('Rail', wood, x, 0.24, 0, 0.56, 0.08, 0.125)
      if (v) box('Rail', wood, x, 1.7, 0, 0.56, 0.08, 0.125)
    }
  } else if (t === 'planter') {
    if (!v) box('Trough', mint, 0, 0.18, 0, 1.35, 0.36, 0.46)
    for (let i = -1; i <= 1; i++) {
      if (v) pot(i * 0.45, 0, i ? 0.18 : 0.25)
      leaves(i * 0.45, v ? (i ? 0.31 : 0.43) : 0.36, 0.23, 8)
    }
  } else if (t === 'clock') {
    const y = v ? 1.52 : 0.4
    box('Case', mint, 0, y / 2, 0, 0.54, y, 0.27)
    box('Foot', wood, 0, 0.045, 0, 0.68, 0.09, 0.36)
    if (v) {
      box('Inset', wood, 0, 0.64, 0.14, 0.42, 1, 0.04)
      box('Rod', gold, 0, 0.8, 0.18, 0.03, 0.84, 0.02)
      egg('Pendulum', gold, 0, 0.43, 0.2, 0.14, 0.14, 0.03)
    }
    cyl('Case', mint, 0, y, 0, 0.3, 0.29).rotation.x = Math.PI / 2
    cyl('Dial', cream, 0, y, 0.15, 0.25, 0.03).rotation.x = Math.PI / 2
    box('Hands', wood, 0, y + 0.1, 0.18, 0.02, 0.21, 0.02)
    box('Hands', wood, 0.061, y + 0.03, 0.18, 0.15, 0.022, 0.02).rotation.z = 0.46
  } else if (t === 'plant') {
    pot(0, 0, 0.24)
    if (v) {
      cyl('Stem', wood, 0, 0.87, 0, 0.025, 0.96)
      for (let i = 0; i < 6; i++) leaves(0, 0.6 + i * 0.15, 0.27, 3)
    } else {
      egg('Cactus', green, 0, 0.76, 0, 0.152, 0.45, 0.14)
      for (const s of [-1, 1]) {
        egg('Cactus', green, s * 0.21, 0.78 + s * 0.1, 0, 0.1, 0.25, 0.1).rotation.z = -s * 0.61
        egg('Flowers', red, s * 0.32, 0.99 + s * 0.1, 0, 0.065)
      }
    }
  } else if (t === 'rug') {
    if (v)
      for (let i = -2; i <= 2; i++)
        for (let j = -2; j <= 2; j++) {
          const a = (i + j) % 2
          box(a ? 'Checks' : 'Ground', a ? mint : cream, i * 0.55, 0.015, j * 0.42, 0.55, 0.03, 0.42)
        }
    else {
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5
        egg(
          'Petals',
          cream,
          0.77 * Math.sin(a),
          0.014,
          0.77 * Math.cos(a),
          0.4,
          0.018,
          0.63,
        ).rotation.y = a
      }
      egg('Center', gold, 0, 0.024, 0, 0.61, 0.023, 0.61)
    }
  } else {
    foot()
    const y = t === 'lamp' ? 1.52 : 0.64
    cyl('Stem', wood, 0, y / 2, 0, 0.035, y)
    if (t === 'lamp') {
      if (v) {
        cyl('Shade', cream, 0, y, 0, 0.29, 0.74)
        for (let i = -3; i <= 3; i++) cyl('Ribs', gold, 0, y + i * 0.112, 0, 0.296, 0.017)
      } else {
        cyl('Stem', wood, 0, 0.67, 0, 0.07, 1.27, 0.18)
        egg('Shade', red, 0, y, 0, 0.45, 0.29, 0.45)
        egg('Glass', cream, 0, y - 0.17, 0, 0.34, 0.16, 0.34)
      }
    } else if (v) {
      ring('Halo', gold, 0, y, 0, 0.46, 0.042)
      egg('Glass', cream, 0, y, 0, 0.246)
    } else
      for (let i = -1; i <= 1; i++) {
        cyl('Stem', wood, i * 0.175, 0.24, 0, 0.017, 0.38)
        egg('Glass', cream, i * 0.175, i ? 0.44 : 0.76, 0, 0.184)
      }
    const light = new T.PointLight(0xffcb88, 2, 4)
    light.position.set(0, y - 0.1, 0.23)
    g.add(light)
    g.children
      .filter((m) => ['Glass', 'Shade'].includes(m.userData.finish))
      .forEach((m) => {
        if (m instanceof T.Mesh) m.material.emissive.setHex(0x513313)
      })
  }
  return g
}
