import type { VariantFamily } from './catalog'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const wood = '#a56540',
  blush = '#cb7861',
  ivory = '#ffeac7',
  green = '#739f8c',
  gold = '#e5ae52'
function variant(name: string, draw: (kit: ReturnType<typeof seatingKit>) => void) {
  return {
    name,
    build() {
      const group = new T.Group()
      draw(seatingKit(group))
      return group
    },
  }
}

function seatingKit(group: T.Group) {
  function part(
    finish: string,
    color: T.ColorRepresentation,
    geo: T.BufferGeometry,
    x: number,
    y: number,
    z: number,
  ) {
    const mesh = new T.Mesh(geo, new T.MeshStandardMaterial({ color, roughness: 0.77 }))
    mesh.position.set(x, y, z)
    mesh.userData.finish = finish
    mesh.receiveShadow = mesh.castShadow = true
    group.add(mesh)
    return mesh
  }
  function block(
    f: string,
    c: T.ColorRepresentation,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r = 0.06,
  ) {
    return part(f, c, new RoundedBoxGeometry(w, h, d, 3, r), x, y, z)
  }
  function oval(
    f: string,
    c: T.ColorRepresentation,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) {
    const mesh = part(f, c, new T.SphereGeometry(1, 32, 18), x, y, z)
    mesh.scale.set(w / 2, h / 2, d / 2)
    return mesh
  }
  function cylinder(
    f: string,
    c: T.ColorRepresentation,
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    b = r,
  ) {
    return part(f, c, new T.CylinderGeometry(r, b, h, 40), x, y, z)
  }
  function rod(
    a: [number, number, number],
    b: [number, number, number],
    r = 0.034,
    c = wood,
    f = 'Legs',
  ) {
    const start = new T.Vector3(...a),
      end = new T.Vector3(...b),
      mid = start.clone().lerp(end, 0.5)
    const mesh = cylinder(f, c, ...mid.toArray(), r, start.distanceTo(end))
    mesh.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), end.sub(start).normalize())
  }
  function legs(x: number, z: number, h: number, r = 0.045) {
    for (const i of [-1, 1])
      for (const j of [-1, 1]) rod([x * i, 0.01, z * j], [x * i * 0.87, h, z * j * 0.87], r)
  }
  return { block, oval, cylinder, rod, legs }
}
const sides = [-1, 1]
export const seating: VariantFamily = {
  sofa: [
    variant('Corner chaise', ({ block, legs }) => {
      legs(1.27, 0.38, 0.21)
      block('Frame', wood, 0, 0.19, 0, 2.84, 0.17, 1.06)
      block('Frame', wood, 0.91, 0.19, 0.79, 1, 0.17, 0.96)
      block('Upholstery', green, 0, 0.61, -0.443, 2.86, 0.91, 0.25, 0.12)
      for (const i of [-1, 0, 1]) {
        block(
          'Seat cushions',
          green,
          i * 0.86,
          0.39,
          i === 1 ? 0.48 : 0.1,
          0.87,
          0.27,
          i === 1 ? 1.6 : 0.86,
          0.116,
        )
        block('Back cushions', green, i * 0.86, 0.81, -0.21, 0.85, 0.68, 0.314, 0.15).rotation.x = -0.13
      }
      for (const i of sides) {
        block('Upholstery', green, i * 1.35, 0.48, 0, 0.18, 0.58, 1.07, 0.09)
        block('Throw pillows', ivory, i * 1.012, 0.733, 0.078, 0.43, 0.45, 0.2, 0.1).rotation.set(
          -0.23,
          -0.13 * i,
          -i * 0.29,
        )
      }
      for (const x of [0.56, 1.24]) block('Legs', wood, x, 0.08, 1.1, 0.09, 0.16, 0.09)
    }),
    variant('Cloud crescent', ({ oval, cylinder }) => {
      cylinder('Base', wood, 0, 0.12, 0, 1.17, 0.24).scale.z = 0.42
      oval('Seat cushions', ivory, 0, 0.36, 0, 2.79, 0.56, 1.29)
      for (let i = -6; i <= 6; i++) {
        const a = i * 0.25,
          h = 1.012 - (0.36 * Math.abs(a) ** 3) / 3.375
        oval(
          'Upholstery',
          ivory,
          1.19 * Math.sin(a),
          h / 2 + 0.119,
          -0.493 * Math.cos(a),
          0.484,
          h,
          0.489,
        )
      }
      for (const i of sides)
        oval('Throw pillows', blush, 0.79 * i, 0.769, -0.064, 0.484, 0.454, 0.281).rotation.z = 0.44 * i
    }),
  ],
  chair: [
    variant('Fireside wingback', ({ block, oval, legs }) => {
      legs(0.419, 0.366, 0.334)
      block('Seat cushions', blush, 0, 0.385, 0, 1.04, 0.324, 0.986, 0.15)
      block('Upholstery', blush, 0, 0.953, -0.368, 1.075, 1.264, 0.328, 0.16).rotation.x = -0.112
      for (const i of sides) {
        oval('Wings', blush, 0.474 * i, 1.179, -0.211, 0.231, 0.804, 0.569)
        block('Wings', blush, 0.459 * i, 0.666, 0.02, 0.24, 0.501, 0.942, 0.12)
        for (const y of [0.829, 1.133])
          oval('Buttons', gold, 0.173 * i, y, -0.192 - (y - 0.953) * 0.112, 0.05, 0.05, 0.052)
      }
    }),
    variant('Sling lounge', ({ block, rod }) => {
      for (const i of sides) {
        const x = 0.461 * i
        rod([x, 0.018, -0.486], [x, 0.655, 0.319], 0.045)
        rod([x, 0.018, 0.477], [x, 0.672, -0.289], 0.045)
        rod([x, 0.652, 0.377], [x, 0.696, -0.33], 0.045, wood, 'Arms')
      }
      block('Seat cushions', green, 0, 0.414, 0.035, 0.864, 0.195, 0.93, 0.082).rotation.x = -0.184
      block('Back cushions', green, 0, 0.775, -0.444, 0.872, 1.01, 0.211, 0.102).rotation.x = -0.349
      block('Headrest', ivory, 0, 1.119, -0.457, 0.715, 0.262, 0.14, 0.069).rotation.x = -0.349
    }),
  ],
  stool: [
    variant('Hourglass', ({ cylinder }) => {
      cylinder('Pedestal', blush, 0, 0.144, 0, 0.081, 0.288, 0.269)
      cylinder('Pedestal', blush, 0, 0.367, 0, 0.271, 0.165, 0.081)
      cylinder('Trim', gold, 0, 0.282, 0, 0.105, 0.037)
      cylinder('Seat', ivory, 0, 0.472, 0, 0.28, 0.051)
    }),
    variant('Workshop high stool', ({ rod, cylinder }) => {
      for (let j = 0; j < 3; j++) {
        const a = (j * 2 * Math.PI) / 3
        rod(
          [0.279 * Math.cos(a), 0.007, 0.279 * Math.sin(a)],
          [0.148 * Math.cos(a), 0.698, 0.148 * Math.sin(a)],
          0.031,
        )
      }
      cylinder('Seat', green, 0, 0.722, 0, 0.317, 0.079)
      cylinder('Footrest', wood, 0, 0.229, 0, 0.253, 0.028)
    }),
  ],
  pouf: [
    variant('Macaron', ({ oval, cylinder }) => {
      cylinder('Base', wood, 0, 0.057, 0, 0.291, 0.114)
      for (const y of [0.146, 0.344]) oval('Upholstery', '#cf8f99', 0, y, 0, 1, 0.303, 1)
      cylinder('Piping', ivory, 0, 0.244, 0, 0.437, 0.065)
      oval('Buttons', gold, 0, 0.49, 0, 0.076, 0.028, 0.076)
    }),
    variant('Patchwork cube', ({ block }) => {
      block('Base', wood, 0, 0.06, 0, 0.562, 0.12, 0.562)
      block('Upholstery', green, 0, 0.213, 0, 0.714, 0.312, 0.714, 0.101)
      for (const i of sides)
        for (const j of sides)
          block(
            i === j ? 'Seat cushions' : 'Accent panels',
            i === j ? green : ivory,
            0.178 * i,
            0.387,
            0.178 * j,
            0.354,
            0.214,
            0.354,
            0.078,
          )
    }),
  ],
  diningChair: [
    variant('Spindle chair', ({ legs, cylinder, rod, block }) => {
      legs(0.222, 0.205, 0.456, 0.028)
      cylinder('Seat', gold, 0, 0.458, 0, 0.301, 0.092)
      for (let j = -2; j <= 2; j++)
        rod([j * 0.098, 0.47, -0.176], [j * 0.125, 1.077, -0.28], 0.018, wood, 'Spindles')
      block('Backrest', gold, 0, 1.062, -0.28, 0.626, 0.093, 0.09)
    }),
    variant('Tulip chair', ({ cylinder, oval }) => {
      cylinder('Pedestal', ivory, 0, 0.06, 0, 0.102, 0.12, 0.259)
      cylinder('Pedestal', ivory, 0, 0.247, 0, 0.054, 0.32, 0.079)
      oval('Shell', ivory, 0, 0.427, 0, 0.654, 0.182, 0.624)
      oval('Shell', ivory, 0, 0.649, -0.206, 0.652, 0.694, 0.181).rotation.x = -0.273
      oval('Seat cushions', blush, 0, 0.501, 0.064, 0.512, 0.121, 0.471)
    }),
  ],
}
