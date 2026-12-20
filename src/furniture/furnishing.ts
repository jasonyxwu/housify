import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { makeItem } from './models'
import { decorateFurniture } from '../scene/themes'

export function furnishing(type: string, id: number, custom?: string): T.Group {
  const cream = id === 5,
    nord = id === 6,
    steel = id === 7
  if (id < 5 || !['sofa', 'chair', 'bed', 'table', 'lamp', 'nightstand'].includes(type)) {
    const o = makeItem(type, custom)
    if (custom)
      o.traverse((m) => {
        if (m instanceof T.Mesh && m.material?.color?.getHexString() === custom.slice(1))
          m.material.userData.custom = true
      })
    decorateFurniture(o, id)
    return o
  }
  const g = new T.Group()
  const frame = steel ? '#e3ecf6' : cream ? '#cead89' : '#b8824b'
  const cloth =
    custom ||
    (cream
      ? '#fff4da'
      : nord
        ? type === 'chair'
          ? '#b96839'
          : '#446562'
        : type === 'chair'
          ? '#df251f'
          : '#15151b')
  const soft = cream ? '#e3c7aa' : nord ? '#e5e1d4' : '#1651ba'
  function add(geo: T.BufferGeometry, c: T.ColorRepresentation, x: number, y: number, z: number) {
    const chrome = steel && c === frame
    const mat = new T.MeshStandardMaterial({
      color: c,
      metalness: chrome ? 1 : 0,
      roughness: chrome ? 0.12 : steel ? 0.42 : 0.91,
    })
    const o = new T.Mesh(geo, mat)
    o.position.set(x, y, z)
    g.add(o)
    return o
  }
  function box(
    c: T.ColorRepresentation,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r = 0.025,
  ) {
    return add(new RoundedBoxGeometry(w, h, d, 4, r), c, x, y, z)
  }
  function rod(
    c: T.ColorRepresentation,
    a: [number, number, number],
    b: [number, number, number],
    r = 0.035,
  ) {
    const p = new T.Vector3(...a),
      q = new T.Vector3(...b),
      m = p.clone().lerp(q, 0.5)
    add(
      new T.CylinderGeometry(r, r, p.distanceTo(q), 24),
      c,
      m.x,
      m.y,
      m.z,
    ).quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), q.sub(p).normalize())
  }
  function orb(
    c: T.ColorRepresentation,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) {
    const o = add(new T.SphereGeometry(1, 32, 20), c, x, y, z)
    o.scale.set(w, h, d)
    return o
  }
  const chair = type === 'chair',
    w = chair ? 1 : 2.55
  if (chair || type === 'sofa') {
    if (cream) {
      for (let i = 0; i < (chair ? 1 : 3); i++) {
        const x = chair ? 0 : (i - 1) * 0.78
        box(cloth, x, 0.31, 0, 0.94, 0.54, 1.12, 0.26)
        box(cloth, x, 0.73, -0.36, 0.98, 0.79, 0.46, 0.22).rotation.x = -0.16
      }
      for (const s of [-1, 1]) orb(cloth, s * w * 0.49, 0.52, 0, 0.22, 0.33, 0.57)
      orb(soft, -w * 0.25, 0.73, -0.02, 0.21, 0.21, 0.12)
    } else {
      for (const s of [-1, 1]) {
        const x = s * w * 0.5
        if (steel) {
          const pts = [
            [-0.4, 0.05],
            [0.46, 0.05],
            [0.46, 0.76],
            [-0.42, 0.76],
            [-0.42, 0.05],
          ]
          for (let i = 1; i < pts.length; i++)
            rod(frame, [x, pts[i - 1][1], pts[i - 1][0]], [x, pts[i][1], pts[i][0]], 0.046)
          box(cloth, x, 0.8, 0, 0.135, 0.065, 0.76)
        } else {
          for (const z of [-1, 1]) rod(frame, [x, 0.02, z * 0.48], [x, 0.71, z * 0.32], 0.05)
          box(frame, x, 0.74, 0, 0.125, 0.065, 0.91)
        }
      }
      box(frame, 0, 0.31, 0, w, 0.08, 0.9)
      box(cloth, 0, 0.49, 0, w - 0.09, 0.26, 0.97, 0.09)
      box(cloth, 0, 0.86, -0.36, w - 0.09, 0.62, 0.22, 0.08).rotation.x = -0.16
      if (!chair)
        box(steel ? '#ffbc09' : soft, -0.75, 0.83, -0.07, 0.42, 0.43, 0.2, 0.085).rotation.z = 0.22
    }
  } else if (type === 'table') {
    if (cream) {
      for (const [x, z, r] of [
        [-0.27, 0, 0.54],
        [0.29, 0.08, 0.39],
      ]) {
        rod(frame, [x, 0, z], [x, 0.42, z], r * 0.57)
        orb(custom || '#fff3da', x, 0.43, z, r, 0.11, r * 0.84)
      }
    } else {
      for (const x of [-0.6, 0.6])
        for (const z of [-0.34, 0.34]) {
          rod(frame, [x, 0, z], [x * 0.92, 0.46, z * 0.92])
          if (steel) rod(frame, [x, 0.04, z], [-x, 0.04, z])
        }
      const top = box(custom || (steel ? '#95b8c0' : frame), 0, 0.47, 0, 1.52, 0.085, 0.91, 0.04)
      if (steel)
        Object.assign(top.material, {
          transparent: true,
          opacity: 0.52,
          roughness: 0.11,
          metalness: 0.42,
        })
      box(soft, 0.26, 0.54, 0.05, 0.36, 0.05, 0.29)
    }
  } else if (type === 'lamp') {
    rod(frame, [0, 0, 0], [0, 0.07, 0], 0.23)
    rod(frame, [0, 0, 0], [0, 1.81, 0])
    const shade = steel
      ? orb(custom || '#f3f5ff', 0, 1.78, 0, 0.31, 0.31, 0.31)
      : add(new T.CylinderGeometry(0.19, 0.39, 0.42, cream ? 48 : 8), custom || '#ffe8c5', 0, 1.78, 0)
    shade.material.emissive.set('#ffc584')
    shade.material.emissiveIntensity = 0.58
    const l = new T.PointLight(steel ? 0xffefda : 0xffbb79, 3, 4)
    l.position.y = 1.52
    g.add(l)
  } else if (type === 'bed') {
    box(frame, 0, 0.23, 0, 2, 0.18, 3)
    box('#fff9ef', 0, 0.45, 0, 2, 0.32, 3, 0.14)
    box(cream ? soft : frame, 0, 0.7, -1.46, 2.1, 1.34, 0.24, cream ? 0.12 : 0.03)
    if (cream) for (let j = -3; j <= 3; j++) box(cloth, j * 0.285, 0.98, -1.37, 0.29, 0.9, 0.25, 0.12)
    for (const x of [-0.48, 0.48]) box('#fff9ee', x, 0.69, -0.97, 0.86, 0.21, 0.56, 0.1)
    box(custom || soft, 0, 0.61, 0.43, 2.05, 0.22, 2.16, 0.1)
    box(steel ? '#e32d25' : cloth, 0, 0.735, 0.92, 2.05, 0.06, 0.55)
  } else {
    box(custom || (steel ? '#fac014' : frame), 0, 0.39, 0, 0.7, 0.62, 0.62, cream ? 0.16 : 0.025)
    box(frame, 0, 0.45, 0.32, 0.23, 0.036, 0.045)
  }
  return g
}
