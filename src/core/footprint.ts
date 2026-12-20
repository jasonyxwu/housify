// Convex plans use clockwise coordinates in the top view, positive Z down.
export type Footprint = readonly (readonly number[])[]
export const defaultFootprint = [
  [-5, -3],
  [5, -3],
  [5, 3],
  [-5, 3],
]

export function edges(footprint: Footprint) {
  return footprint.map(([x, z], i) => {
    const [a, b] = footprint[(i + 1) % footprint.length]
    const w = Math.hypot(a - x, b - z)
    return { x, z, a, b, w, nx: (z - b) / w, nz: (a - x) / w }
  })
}

export function edgeFor(footprint: Footprint, [nx, nz]: readonly number[]) {
  const { x, z, a, b, w } = edges(footprint).find((e) => e.nx * nx + e.nz * nz > 0.999)!
  return { x, z, a, b, w }
}

export function contains(footprint: Footprint, p: { x: number; z: number }, margin = 0) {
  return edges(footprint).every(({ x, z, nx, nz }) => (p.x - x) * nx + (p.z - z) * nz > margin)
}

export function constrain<D extends object>(footprint: Footprint, d: D, x: number, z: number) {
  const boundary = edges(footprint)
  // Project repeatedly for tight corners where one correction can cross another edge.
  for (let pass = 0; pass < 8; pass++) {
    let moved = false
    for (const { x: a, z: b, nx, nz } of boundary) {
      const delta = 0.28 - (x - a) * nx - (z - b) * nz
      if (delta <= 0) continue
      moved = true
      x += delta * nx
      z += delta * nz
    }
    if (!moved) break
  }
  return Object.assign(d, { x, z })
}
