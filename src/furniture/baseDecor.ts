import type { PrimitiveKit } from './primitives'
import * as THREE from 'three'

export function baseDecor(
  type: string,
  { g, c, oak, honey, white, peach, dark, add, box, ball, cyl, pair, feet, pot }: PrimitiveKit,
): boolean {
  switch (type) {
    case 'vase': {
      const profile = [
        [0.16, 0],
        [0.18, 0.025],
        [0.235, 0.29],
        [0.23, 0.38],
        [0.198, 0.46],
        [0.105, 0.58],
        [0.089, 0.63],
        [0.094, 0.72],
        [0.11, 0.74],
        [0.11, 0.765],
        [0.075, 0.765],
        [0.07, 0.61],
      ]
      const vase = add(
        new THREE.LatheGeometry(
          profile.map(([x, y]) => new THREE.Vector2(x, y)),
          96,
        ),
        c,
        0,
        0,
        0,
      )
      const pos = vase.geometry.attributes.position
      for (let i = 0; i < pos.count; i++) {
        const k = 1 + 0.026 * Math.cos(24 * Math.atan2(pos.getX(i), pos.getZ(i)))
        pos.setXYZ(i, k * pos.getX(i), pos.getY(i), k * pos.getZ(i))
      }
      vase.geometry.computeVertexNormals()
      cyl(dark, 0, 0.615, 0, 0.078, 0.01)
      for (const i of [-1, 0, 1]) {
        const h = i === 0 ? 0.65 : 0.5
        cyl(oak, i * 0.102, 0.71 + h / 2, 0, 0.008, h).rotation.z = -i * 0.39
        ball(i === 0 ? '#f2c47c' : white, i * 0.22, 0.71 + h, 0, 0.096, 0.35, 0.075).rotation.z =
          -i * 0.39
      }
      break
    }
    case 'mirror':
      box(oak, 0, 0.045, 0, 0.76, 0.09, 0.43)
      for (const [col, w, z] of [
        [c, 0.84, 0],
        ['#aed2d6', 0.75, 0.045],
      ] as const) {
        box(col, 0, 0.73, z, w, 1.32, 0.065, 0.015)
        cyl(col, 0, 1.39, z, w / 2, 0.065).rotation.x = Math.PI / 2
      }
      for (const i of pair)
        box('#e1f3ed', i * 0.071, 1.12, 0.081, i === 1 ? 0.04 : 0.083, 0.69, 0.009).rotation.z = -0.46
      break
    case 'sculpture':
      cyl('#e9d8c4', 0, 0.29, 0, 0.24, 0.58)
      cyl(dark, 0, 0.595, 0, 0.212, 0.03)
      add(new THREE.TorusKnotGeometry(0.206, 0.058, 120, 12, 2, 3), c, 0, 0.931, 0).rotation.y = 0.27
      break
    case 'palm':
      cyl(c, 0, 0.248, 0, 0.32, 0.496, 0.232)
      cyl(dark, 0, 0.496, 0, 0.294, 0.017)
      for (let i = 0; i < 15; i++) {
        const a = i * 2.4,
          r = 0.19 + 0.034 * i,
          h = 1.32 - 0.056 * i
        const dir = new THREE.Vector3(r * Math.sin(a), h, r * Math.cos(a))
        const stem = cyl('#587849', 0, 0, 0, 0.009, dir.length())
        stem.position.copy(dir).multiplyScalar(0.5)
        stem.position.y += 0.49
        stem.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize())
        const leaf = ball(
          ['#416e4c', '#71a161', '#87ad68'][i % 3],
          dir.x,
          h + 0.49,
          dir.z,
          0.305,
          0.729,
          0.076,
        )
        leaf.rotation.set(0.47 + i * 0.079, a, 0.16, 'YXZ')
      }
      break
    case 'pedestal':
      cyl(c, 0, 0.45, 0, 0.254, 0.9)
      for (let i = 0; i < 26; i++) {
        const a = (i * Math.PI) / 13
        cyl(c, 0.25 * Math.cos(a), 0.45, 0.25 * Math.sin(a), 0.027, 0.84)
      }
      for (const y of [0.03, 0.87]) cyl(c, 0, y, 0, 0.299, 0.06)
      break
    case 'magazine':
      for (const i of pair) {
        for (const j of pair) box(oak, 0.34 * i, 0.233, 0, 0.043, 0.568, 0.05).rotation.x = j * 0.55
        box(c, 0, 0.284, 0.109 * i, 0.66, 0.342, 0.043).rotation.x = i * 0.52
        cyl(honey, 0, 0.47, i * 0.147, 0.022, 0.788).rotation.z = Math.PI / 2
      }
      for (const [j, col] of [white, '#e39662', '#87a99c'].entries()) {
        box(col, (j - 1) * 0.175, 0.364, j * 0.032 - 0.035, 0.258, 0.441, 0.029, 0.01).rotation.z =
          (j - 1) * -0.13
      }
      break
    case 'screen':
      for (const i of [-1, 0, 1]) {
        const start = g.children.length
        box(c, 0, 0.835, 0, 0.654, 1.43, 0.055)
        cyl(c, 0, 1.55, 0, 0.327, 0.055).rotation.x = Math.PI / 2
        for (const j of pair) cyl(oak, j * 0.326, 0.775, 0, 0.024, 1.55)
        add(new THREE.TorusGeometry(0.326, 0.024, 10, 32, Math.PI), oak, 0, 1.55, 0)
        for (let j = -4; j <= 4; j++) box(white, j * 0.065, 0.828, 0.03, 0.012, 1.354, 0.007)
        const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -i * 0.56)
        for (const m of g.children.slice(start)) {
          m.position.applyQuaternion(q).add(new THREE.Vector3(i * 0.605, 0, i === 0 ? -0.09 : 0.09))
          m.quaternion.premultiply(q)
        }
      }
      break
    case 'planter':
      feet(0.57, 0.135, 0.31, 0.034)
      box(c, 0, 0.409, 0, 1.39, 0.37, 0.425, 0.075)
      box(dark, 0, 0.593, 0, 1.28, 0.018, 0.34)
      for (let i = -2; i <= 2; i++) pot(0.246 * i, 0.356, 0, i % 2 ? 0.55 : 0.48, c)
      break
    case 'clock':
      cyl(oak, 0, 0.046, 0, 0.255, 0.092)
      cyl(honey, 0, 0.619, 0, 0.042, 1.134)
      cyl(c, 0, 1.369, 0, 0.379, 0.155).rotation.x = Math.PI / 2
      cyl(white, 0, 1.369, 0.081, 0.328, 0.02).rotation.x = Math.PI / 2
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6
        box(
          dark,
          0.28 * Math.sin(a),
          1.369 + 0.28 * Math.cos(a),
          0.096,
          0.014,
          0.048,
          0.012,
        ).rotation.z = -a
      }
      for (const [a, h] of [
        [-0.98, 0.175],
        [1.049, 0.251],
      ])
        box(
          dark,
          (h / 2) * Math.sin(a),
          1.369 + (h / 2) * Math.cos(a),
          0.11,
          0.021,
          h,
          0.02,
        ).rotation.z = -a
      ball(peach, 0, 1.369, 0.13, 0.058)
      break
    case 'globe': {
      cyl(oak, 0, 0.055, 0, 0.18, 0.11, 0.26)
      cyl(honey, 0, 0.71, 0, 0.032, 1.26)
      ball(oak, 0, 1.325, 0, 0.29, 0.11, 0.29)
      const globe = ball(c, 0, 1.56, 0, 0.52)
      globe.material.emissive.set(c)
      globe.material.emissiveIntensity = 0.57
      globe.castShadow = false
      const light = new THREE.PointLight(0xffbd69, 3.2, 4)
      light.position.y = 1.56
      g.add(light)
      break
    }
    case 'plant':
      pot(0, 0, 0, 1.14, c)
      break
    case 'lamp': {
      cyl(oak, 0, 0.05, 0, 0.2, 0.1, 0.24)
      cyl(honey, 0, 0.91, 0, 0.034, 1.7)
      ball(oak, 0, 1.66, 0, 0.15)
      const shade = cyl(c, 0, 1.81, 0, 0.234, 0.45, 0.37)
      shade.material.emissive.set(c)
      shade.material.emissiveIntensity = 0.57
      cyl(white, 0, 1.59, 0, 0.371, 0.022)
      cyl(white, 0, 2.036, 0, 0.235, 0.019)
      const light = new THREE.PointLight(0xffbd69, 3.2, 4)
      light.position.y = 1.53
      g.add(light)
      break
    }
    case 'rug':
      for (const [r, col, h] of [
        [1.5, c, 0.026],
        [1.39, white, 0.028],
        [1.35, c, 0.03],
        [1.29, white, 0.032],
        [1.265, c, 0.034],
      ] as const) {
        const disk = cyl(col, 0, h / 2, 0, r, h)
        disk.scale.z = 0.68
        disk.castShadow = false
      }
      break
    default:
      return false
  }
  return true
}
