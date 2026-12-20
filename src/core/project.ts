import { edges } from './footprint'
import type { Piece, Plan } from '../types'
import { openSave } from './storage'
import { catalog } from '../furniture/catalog'

export function item(type: string, x: number, z: number, angle = 0): Piece {
  return { type, x, z, angle, color: catalog.find((o) => o.type === type)!.color, scale: 1 }
}
export function furnitureFile(key: string, layout: Plan, warn: (message: string) => void) {
  const data = layout.items.map(([type, x, z, a]) => item(String(type), Number(x), Number(z), Number(a)))
  const file = openSave(
    key,
    data,
    (rows) =>
      Array.isArray(rows) &&
      rows.every(
        (d) =>
          d &&
          catalog.some((entry) => entry.type === d.type) &&
          [d.x, d.z, d.angle, d.scale].every(Number.isFinite) &&
          d.scale > 0 &&
          /^#[0-9a-f]{6}$/i.test(d.color) &&
          (!d.mount ||
            (Number.isInteger(d.mount.wall) &&
              layout.footprint[d.mount.wall] &&
              Number.isFinite(d.mount.offset) &&
              Number.isFinite(d.mount.height))),
      ),
    warn,
  )
  const rows: Piece[] = file.value
  // Existing plans had fixed art. Seed once and remember intentional deletion.
  const marker = key + '-art-v1'
  if (!localStorage.getItem(marker) && !rows.some((d) => d.mount)) {
    edges(layout.footprint).forEach(({ w }, wall) => {
      if (!layout.id && wall !== 0) return
      const offsets = layout.id ? [0.111 * w, 0.813 * w] : [7.48, 8.52]
      offsets.forEach((offset, variant) =>
        rows.push({
          ...item('art', 0, 0),
          variant,
          scale: layout.id ? 0.9 : 1,
          mount: { wall, offset, height: 1.99 },
        }),
      )
    })
  }
  return {
    value: rows,
    write(next: Piece[]) {
      if (file.write(next)) localStorage.setItem(marker, '1')
    },
  }
}
