import type { PrimitiveKit } from './primitives'
export function baseSeating(
  type: string,
  { c, oak, honey, white, peach, box, ball, cyl, pair, feet }: PrimitiveKit,
): boolean {
  switch (type) {
    case 'diningChair':
      feet(0.19, 0.19, 0.43, 0.035)
      box(oak, 0, 0.435, 0, 0.54, 0.076, 0.54)
      box(c, 0, 0.49, 0.015, 0.525, 0.11, 0.48, 0.054)
      for (const i of pair) cyl(oak, i * 0.2, 0.7, -0.24, 0.035, 0.56)
      box(c, 0, 0.935, -0.24, 0.56, 0.25, 0.11, 0.054)
      break
    case 'pouf':
      cyl(honey, 0, 0.095, 0, 0.33, 0.19)
      for (let j = 0; j < 8; j++) {
        const a = (j * Math.PI) / 4
        ball(c, 0.29 * Math.sin(a), 0.28, 0.29 * Math.cos(a), 0.29, 0.41, 0.39).rotation.y = a
      }
      ball('#ffdb89', 0, 0.36, 0, 0.43, 0.3, 0.43)
      break
    case 'chair':
    case 'sofa': {
      const wide = type === 'sofa',
        w = wide ? 2.65 : 1.24,
        n = wide ? 3 : 1,
        width = (w - 0.4) / n
      feet(w / 2 - 0.19, 0.36, 0.2)
      box(c, 0, 0.29, 0, w, 0.32, 1.04, 0.13)
      box(c, 0, 0.69, -0.39, w, 0.93, 0.29, 0.14).rotation.x = -0.09
      for (let i = 0; i < n; i++) {
        const x = (i - (n - 1) / 2) * width
        box(c, x, 0.5, 0.105, width, 0.26, 0.89, 0.112).userData.finish = 'Seat cushions'
        const back = box(c, x, 0.91, -0.18, width, 0.67, 0.29, 0.14)
        back.rotation.x = -0.14
        back.userData.finish = 'Back cushions'
      }
      for (const i of pair) {
        box(c, i * (w / 2 - 0.115), 0.58, 0.02, 0.25, 0.59, 1.02, 0.12).userData.finish = 'Armrests'
        if (wide || i === 1) {
          const x = i * (w / 2 - 0.49)
          box(i === 1 && wide ? peach : white, x, 0.86, 0.12, 0.52, 0.52, 0.225, 0.112).rotation.set(
            -0.27,
            -i * 0.27,
            -i * 0.21,
          )
          ball(i === 1 && wide ? '#ea7745' : '#efc896', x - i * 0.032, 0.89, 0.232, 0.046)
        }
      }
      break
    }
    case 'stool':
      feet(0.159, 0.159, 0.398, 0.045)
      cyl(honey, 0, 0.386, 0, 0.29, 0.075)
      ball(c, 0, 0.463, 0, 0.63, 0.19, 0.63)
      break
    default:
      return false
  }
  return true
}
