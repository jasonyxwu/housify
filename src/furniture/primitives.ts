import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export function primitives(c: THREE.ColorRepresentation) {
  const g = new THREE.Group()
  const oak = '#b37348',
    honey = '#e3a76a',
    white = '#fff2d8',
    peach = '#ff8852',
    dark = '#885537'
  const materials = new Map<THREE.ColorRepresentation, THREE.MeshStandardMaterial>()
  function add(
    geo: THREE.BufferGeometry,
    col: THREE.ColorRepresentation,
    x: number,
    y: number,
    z: number,
  ) {
    if (!materials.has(col))
      materials.set(col, new THREE.MeshStandardMaterial({ color: col, roughness: 0.81 }))
    const m = new THREE.Mesh(geo, materials.get(col))
    m.position.set(x, y, z)
    m.castShadow = m.receiveShadow = true
    g.add(m)
    return m
  }
  const box = (
    col: THREE.ColorRepresentation,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r = 0.04,
  ) => add(new RoundedBoxGeometry(w, h, d, 3, r), col, x, y, z)
  function ball(
    col: THREE.ColorRepresentation,
    x: number,
    y: number,
    z: number,
    w: number,
    h = w,
    d = w,
  ) {
    const m = add(new THREE.SphereGeometry(1, 20, 14), col, x, y, z)
    m.scale.set(w / 2, h / 2, d / 2)
    return m
  }
  const cyl = (
    col: THREE.ColorRepresentation,
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    b = r,
  ) => add(new THREE.CylinderGeometry(r, b, h, 32), col, x, y, z)
  const pair = [-1, 1]
  function feet(x: number, z: number, h: number, r = 0.062) {
    for (const i of pair)
      for (const j of pair) {
        const m = cyl(oak, x * i, h / 2, z * j, r, h, r * 0.73)
        m.rotation.set(-j * 0.1, 0, i * 0.1)
      }
  }
  function pot(x: number, y: number, z: number, s: number, col: THREE.ColorRepresentation) {
    cyl(col, x, y + 0.22 * s, z, 0.235 * s, 0.44 * s, 0.17 * s)
    cyl(col, x, y + 0.4 * s, z, 0.25 * s, 0.075 * s)
    cyl(dark, x, y + 0.44 * s, z, 0.215 * s, 0.012 * s)
    for (let i = 0; i < 12; i++) {
      const a = i * 2.4,
        b = 0.22 + i * 0.091,
        len = s * (0.92 - i * 0.036)
      const dir = new THREE.Vector3(Math.cos(a) * Math.sin(b), Math.cos(b), Math.sin(a) * Math.sin(b))
      const leaf = ball(
        ['#629058', '#98bd68', '#78a971'][i % 3],
        x,
        y + 0.425 * s,
        z,
        0.23 * s,
        len,
        0.095 * s,
      )
      leaf.position.addScaledVector(dir, len * 0.46)
      leaf.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir)
    }
  }
  return { g, c, oak, honey, white, peach, dark, add, box, ball, cyl, pair, feet, pot }
}

export type PrimitiveKit = ReturnType<typeof primitives>
