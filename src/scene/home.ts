import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export function buildHome(scene: THREE.Object3D) {
  const home = new THREE.Group()
  home.name = 'Apricot apartment'
  scene.add(home)
  const mats = new Map<string, THREE.MeshStandardMaterial>(),
    geo = new Map<string, THREE.BufferGeometry>()
  function mesh(
    parent: THREE.Object3D,
    g: THREE.BufferGeometry,
    c: string,
    x: number,
    y: number,
    z: number,
  ) {
    let material = mats.get(c)
    if (!material) {
      material = new THREE.MeshStandardMaterial({ color: c, roughness: 0.83 })
      mats.set(c, material)
    }
    const obj = new THREE.Mesh(g, material)
    if (c === plaster || c === '#f7cec0') {
      obj.userData.plaster = true
      obj.material = obj.material.clone()
    }
    obj.position.set(x, y, z)
    obj.castShadow = obj.receiveShadow = true
    parent.add(obj)
    return obj
  }
  function box(
    p: THREE.Object3D,
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r = 0.025,
  ) {
    const key = [w, h, d, r].join()
    let geometry = geo.get(key)
    if (!geometry) {
      geometry = r ? new RoundedBoxGeometry(w, h, d, 2, r) : new THREE.BoxGeometry(w, h, d)
      geo.set(key, geometry)
    }
    return mesh(p, geometry, c, x, y, z)
  }
  const sphere = new THREE.SphereGeometry(1, 18, 12)
  function oval(
    p: THREE.Object3D,
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) {
    const o = mesh(p, sphere, c, x, y, z)
    o.scale.set(w, h, d)
    return o
  }
  function pot(p: THREE.Object3D, x: number, y: number, z: number, s: number) {
    const plant = new THREE.Group()
    plant.position.set(x, y, z)
    plant.scale.setScalar(s)
    p.add(plant)
    mesh(plant, new THREE.CylinderGeometry(0.27, 0.2, 0.45, 24), cream, 0, 0.23, 0)
    mesh(plant, new THREE.CylinderGeometry(0.28, 0.28, 0.08, 24), clay, 0, 0.427, 0)
    oval(plant, wood, 0, 0.46, 0, 0.24, 0.025, 0.24)
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4,
        t = 0.24 + i * 0.085
      const leaf = oval(
        plant,
        ['#558660', '#92b864', '#75974d'][i % 3],
        0.34 * Math.sin(t) * Math.cos(a),
        0.43 + 0.34 * Math.cos(t),
        0.34 * Math.sin(t) * Math.sin(a),
        0.112,
        0.39,
        0.065,
      )
      leaf.rotation.order = 'YXZ'
      leaf.rotation.y = Math.PI / 2 - a
      leaf.rotation.x = t
    }
  }
  const wood = '#af6841',
    trim = '#efb678',
    cream = '#fff2d8',
    plaster = '#ffe3c5',
    clay = '#e68058',
    sage = '#96b4a3'
  function facade(nx: number, nz: number) {
    const group = new THREE.Group()
    group.userData.inward = [nx, nz]
    home.add(group)
    return group
  }
  const back = facade(0, 1),
    left = facade(1, 0)
  let parent = home
  const b = (...args: [string, number, number, number, number, number, number, number?]) =>
    box(parent, ...args)
  b(wood, 0, -0.23, 0, 10.28, 0.35, 6.28, 0.12)
  b(trim, 0, -0.127, 0, 10.27, 0.19, 6.27, 0.08)
  for (let i = 0; i < 16; i++) {
    const split = ((i * 3) % 7) - 3
    for (const [a, e] of [
      [-5.1, split],
      [split, 5.1],
    ])
      b(
        ['#eab582', '#efbe90', '#edb986', '#f3c18c'][(i + (a === split ? 2 : 0)) % 4],
        (a + e) / 2,
        -0.049,
        -2.90625 + i * 0.3875,
        e - a - 0.008,
        0.098,
        0.384,
        0.012,
      )
  }
  // Windows use local coordinates, with the interior facing +Z.
  function windowWall(x: number, z: number, angle: number, width: number, opening: number) {
    const p = new THREE.Group()
    p.position.set(x, 0, z)
    p.rotation.y = angle
    parent.add(p)
    const w = (...args: [string, number, number, number, number, number, number, number?]) =>
      box(p, ...args)
    const edge = (width - opening) / 2
    for (const side of [-1, 1]) w(plaster, (side * (opening + edge)) / 2, 1.5, 0, edge, 3, 0.21, 0.012)
    w(plaster, 0, 0.41, 0, opening, 0.82, 0.21, 0.01)
    w(plaster, 0, 2.835, 0, opening, 0.33, 0.21, 0.01)
    const sky = w('#fdf6c9', 0, 1.745, -0.095, opening, 1.85, 0.015, 0)
    sky.castShadow = false
    sky.material.emissive.set('#ffefd1')
    sky.material.emissiveIntensity = 0.66
    for (const y of [0.83, 1.92, 2.65]) w(cream, 0, y, 0.04, opening, 0.076, 0.15)
    for (let j = -2; j <= 2; j++) w(cream, (j * opening) / 4, 1.74, 0.045, 0.075, 1.86, 0.15)
    w(trim, 0, 0.82, 0.09, opening + 0.34, 0.11, 0.44)
    w(wood, 0, 2.81, 0.18, opening + 0.62, 0.05, 0.05)
    for (const sign of [-1, 1]) {
      oval(p, trim, sign * (opening / 2 + 0.31), 2.81, 0.18, 0.07, 0.07, 0.07)
      for (let i = 0; i < 4; i++) {
        const fold = w(
          i % 2 ? '#ffc48e' : '#ffb68a',
          sign * (opening / 2 - 0.23 + 0.126 * i),
          1.73,
          0.215 + (i % 2) * 0.046,
          0.172,
          2.11 - i * 0.02,
          0.14,
          0.067,
        )
        fold.rotation.z = sign * 0.039
      }
    }
    const sill = new THREE.Group()
    sill.position.y = 0.875
    sill.userData.fixedHeight = true
    p.add(sill)
    pot(sill, -opening * 0.245, 0.005, 0.17, 0.36)
  }
  parent = back
  windowWall(-3, -3, 0, 4, 2.72)
  parent = left
  windowWall(-5, 0, Math.PI / 2, 6, 3.28)
  parent = back
  b(plaster, 0, 1.5, -3, 2, 3, 0.21, 0.01)
  b('#f7cec0', 3, 1.5, -3, 4, 3, 0.21, 0.035)
  parent = new THREE.Group()
  parent.userData.partition = true
  home.add(parent)
  b(plaster, 1, 1.49, -1.75, 0.17, 2.98, 2.5, 0.035)
  b(cream, 1, 2.98, -1.75, 0.21, 0.08, 2.54)
  parent = back
  b(cream, 0, 3, -3, 10.23, 0.075, 0.26)
  parent = left
  b(cream, -5, 3, 0, 0.26, 0.075, 6.15)
  b(cream, -5, 0.09, 0, 0.27, 0.18, 6)
  parent = back
  b(cream, 0, 0.09, -3, 10, 0.18, 0.27)
  parent = facade(0, -1)
  windowWall(2, 3, Math.PI, 6, 3.1)
  b(plaster, -3, 1.5, 3, 4, 3, 0.21)
  b(cream, 0, 3, 3, 10.23, 0.075, 0.26)
  b(cream, 0, 0.09, 3, 10, 0.18, 0.27)
  b(sage, -3, 1.13, 2.86, 1.35, 2.26, 0.1)
  b(cream, -3, 2.3, 2.85, 1.52, 0.09, 0.15)
  for (const x of [-3.72, -2.28]) b(cream, x, 1.15, 2.85, 0.09, 2.3, 0.15)
  oval(parent, wood, -2.51, 1.04, 2.76, 0.07, 0.07, 0.07)
  parent = facade(-1, 0)
  windowWall(5, 0, -Math.PI / 2, 6, 2.9)
  b(cream, 5, 3, 0, 0.26, 0.075, 6.15)
  b(cream, 5, 0.09, 0, 0.27, 0.18, 6)
  parent = home
  // Woven rugs
  for (const [x, z, a, d, color, rim] of [
    [-2.46, 0.32, 2.06, 1.63, '#ffebc9', '#d19062'],
    [3, 0.36, 1.63, 1.85, '#e3a195', '#fff0cd'],
  ] as const) {
    oval(home, color, x, 0.012, z, a, 0.026, d)
    for (const f of [0.88, 0.92]) {
      const ring = mesh(home, new THREE.TorusGeometry(f, 0.006, 6, 80), rim, x, 0.025, z)
      ring.rotation.x = -Math.PI / 2
      ring.scale.set(a, d, 1)
    }
  }
  // Galley
  b(sage, -0.05, 0.42, -2.54, 1.82, 0.84, 0.71)
  for (let i = -1; i <= 1; i++) {
    b('#b0c9ab', -0.05 + 0.59 * i, 0.443, -2.168, 0.565, 0.73, 0.055)
    b(wood, -0.05 + 0.59 * i, 0.69, -2.118, 0.19, 0.045, 0.06)
  }
  b(cream, -0.05, 0.89, -2.54, 1.9, 0.108, 0.81)
  b('#7b8780', -0.31, 0.95, -2.54, 0.72, 0.02, 0.43)
  b('#495853', -0.31, 0.96, -2.54, 0.63, 0.014, 0.35)
  b(wood, -0.31, 1.115, -2.8, 0.055, 0.35, 0.055)
  b(wood, -0.31, 1.28, -2.71, 0.055, 0.055, 0.23)
  pot(home, 0.54, 0.95, -2.57, 0.49)
  for (const y of [1.63, 2.29]) {
    parent = new THREE.Group()
    parent.userData.fixedHeight = true
    parent.userData.minimumY = 1.42
    parent.position.y = y
    back.add(parent)
    b(trim, -0.05, 0, -2.71, 1.73, 0.09, 0.38)
    for (let i = 0; i < 3; i++) {
      const x = (y < 2 ? -0.59 : 0.1) + i * 0.24
      mesh(
        parent,
        new THREE.CylinderGeometry(0.096, 0.096, 0.23, 20),
        [cream, clay, cream][i],
        x,
        0.16,
        -2.69,
      )
      b(wood, x, 0.289, -2.69, 0.18, 0.04, 0.18)
    }
    if (y > 2) pot(parent, -0.56, 0.05, -2.69, 0.37)
  }
  pot(home, -4.35, 0, 2.22, 1.32)
  return home
}
