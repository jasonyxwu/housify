import type { FinishSlot } from './finishes'

export const upholstery = {
  Linen: 0.97,
  Velvet: 0.86,
  Leather: 0.52,
}
export type Fabric = keyof typeof upholstery

export function setFabric(slots: FinishSlot[], fabric: Fabric = 'Linen') {
  for (const slot of slots) {
    if (/legs|wood|chrome|pedestal|base|rail|button|metal|stand/i.test(slot.label)) continue
    for (const m of slot.materials) {
      if (m.metalness > 0.2) continue
      m.metalness = 0
      m.roughness = upholstery[fabric] ?? upholstery.Linen
      m.userData.fixedRoughness = true
    }
  }
}
