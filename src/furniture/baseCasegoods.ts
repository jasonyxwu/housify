import type { PrimitiveKit } from './primitives'
import * as THREE from 'three'

export function baseCasegoods(
  type: string,
  { c, oak, honey, white, peach, dark, add, box, ball, cyl, pair, feet, pot }: PrimitiveKit,
): boolean {
  switch (type) {
    case 'triangle': {
      const shape = new THREE.Shape()
      shape.moveTo(-0.69, 0.37)
      shape.lineTo(0.69, 0.37)
      shape.quadraticCurveTo(0.87, 0.37, 0.75, 0.2)
      shape.lineTo(0.1, -0.77)
      shape.quadraticCurveTo(0, -0.92, -0.1, -0.77)
      shape.lineTo(-0.75, 0.2)
      shape.quadraticCurveTo(-0.87, 0.37, -0.69, 0.37)
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: 0.05,
        bevelThickness: 0.025,
        bevelSize: 0.025,
        bevelSegments: 4,
      })
      add(geo, c, 0, 0.42, 0).rotation.x = -Math.PI / 2
      for (const [x, z] of [
        [-0.53, -0.22],
        [0.53, -0.22],
        [0, 0.54],
      ])
        cyl(oak, x, 0.206, z, 0.074, 0.412, 0.045)
      pot(-0.3, 0.495, -0.13, 0.26, white)
      break
    }
    case 'desk':
      feet(0.65, 0.25, 0.75, 0.055)
      box(honey, 0, 0.77, 0, 1.65, 0.1, 0.8)
      box(c, 0.49, 0.58, 0, 0.46, 0.32, 0.73)
      for (const y of [0.51, 0.65]) box(white, 0.49, y, 0.37, 0.17, 0.036, 0.055)
      box('#567177', -0.18, 0.845, 0.04, 0.55, 0.046, 0.34, 0.02)
      box('#436572', -0.18, 1.025, -0.17, 0.55, 0.36, 0.04, 0.018).rotation.x = -0.2
      box('#cce4de', -0.18, 1.025, -0.144, 0.51, 0.314, 0.014, 0.007).rotation.x = -0.2
      pot(0.55, 0.82, -0.13, 0.42, c)
      break
    case 'dining':
      cyl(oak, 0, 0.06, 0, 0.34, 0.12, 0.44)
      cyl(honey, 0, 0.405, 0, 0.09, 0.62, 0.21)
      cyl(c, 0, 0.76, 0, 0.83, 0.1)
      pot(0, 0.81, 0, 0.43, white)
      for (const i of pair) {
        cyl(white, i * 0.54, 0.825, 0, 0.172, 0.03)
        cyl('#e6b894', i * 0.54, 0.842, 0, 0.135, 0.007)
        cyl(white, i * 0.54, 0.847, 0, 0.127, 0.007)
      }
      break
    case 'cabinet':
      feet(0.78, 0.19, 0.23)
      box(oak, 0, 0.55, 0, 1.85, 0.72, 0.58, 0.055)
      for (const i of pair) {
        box(c, 0.45 * i, 0.55, 0.284, 0.88, 0.635, 0.074)
        ball(honey, 0.095 * i, 0.55, 0.345, 0.081)
        for (let j = 0; j < 6; j++) box(c, i * (0.32 + j * 0.09), 0.55, 0.32, 0.043, 0.54, 0.026)
      }
      pot(0.56, 0.91, 0, 0.55, white)
      for (const [i, col] of [peach, white, c].entries())
        box(col, -0.51, 0.95 + i * 0.078, 0, 0.45, 0.08, 0.33).rotation.y = i * 0.13
      break
    case 'table':
      feet(0.46, 0.19, 0.415, 0.074)
      cyl(oak, 0, 0.39, 0, 0.65, 0.068).scale.z = 0.55
      cyl(c, 0, 0.46, 0, 0.77, 0.11).scale.z = 0.58
      box('#7ba8a1', -0.22, 0.55, 0, 0.33, 0.064, 0.24, 0.012).rotation.y = 0.25
      box(white, -0.23, 0.607, 0, 0.3, 0.05, 0.215, 0.01).rotation.y = -0.08
      pot(0.27, 0.515, 0, 0.29, white)
      break
    case 'bed':
      feet(0.85, 1.27, 0.24, 0.09)
      box(oak, 0, 0.29, 0, 2, 0.28, 3, 0.09)
      box(honey, 0, 0.78, -1.39, 2, 1.26, 0.22, 0.11)
      box(white, 0, 0.55, 0.08, 1.97, 0.4, 2.81, 0.155)
      box(c, 0, 0.686, 0.496, 2, 0.29, 2.01, 0.14)
      box(c, 0, 0.826, -0.352, 2, 0.14, 0.35, 0.07)
      for (const i of pair) {
        box(white, 0.47 * i, 0.875, -0.951, 0.89, 0.3, 0.62, 0.15).rotation.x = 0.23
        box(i === 1 ? peach : '#f9ca84', 0.39 * i, 1.021, -0.71, 0.51, 0.44, 0.18, 0.09).rotation.set(
          -0.45,
          0,
          -i * 0.14,
        )
      }
      box('#ffcf95', 0, 0.842, 1.026, 2.01, 0.065, 0.48, 0.032)
      for (const z of [0.858, 0.91, 1.14, 1.19]) box(white, 0, 0.876, z, 1.96, 0.008, 0.023)
      break
    case 'nightstand':
      feet(0.29, 0.227, 0.2)
      box(c, 0, 0.445, 0, 0.78, 0.57, 0.626, 0.07)
      for (const h of [0.326, 0.565]) {
        box(honey, 0, h, 0.311, 0.69, 0.215, 0.05)
        ball(dark, 0, h, 0.364, 0.082)
      }
      pot(0, 0.73, 0, 0.42, white)
      break
    case 'shelf': {
      box(oak, 0, 1, -0.184, 1.24, 2, 0.064)
      for (const i of pair) box(c, i * 0.58, 1, 0, 0.085, 2, 0.46)
      for (let j = 0; j < 5; j++) {
        const y = 0.08 + j * 0.47
        box(c, 0, y, 0, 1.16, 0.08, 0.45)
        if (j === 4) break
        const flip = j % 2 ? 1 : -1
        for (let i = 0; i < 5; i++) {
          const h = 0.273 + 0.044 * ((i + j) % 3)
          box(
            [peach, white, '#7faaa8', '#99b577', '#f6c468'][(i + j) % 5],
            flip * (0.468 - i * 0.106),
            y + 0.04 + h / 2,
            0.023,
            0.097,
            h,
            0.283,
            0.014,
          )
        }
        if (j % 2) pot(-0.27, y + 0.04, 0, 0.283, white)
        else box('#efbf89', 0.27, y + 0.17, 0.023, 0.43, 0.26, 0.33)
      }
      break
    }
    default:
      return false
  }
  return true
}
