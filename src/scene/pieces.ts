import type { Piece } from '../types'
import type { lightingRig } from './lighting'
import * as T from 'three'
import { setFabric } from '../furniture/materials'
import { makeModel } from '../furniture/variants'
import { finishes, paint } from '../furniture/finishes'
import { catalog } from '../furniture/catalog'

export function createPiece(
  d: Piece,
  current: number,
  { shadow, glowMap }: ReturnType<typeof lightingRig>,
) {
  const { type, color } = d
  const o = makeModel(
    type,
    current,
    d.variant,
    d.custom || color !== catalog.find((entry) => entry.type === type)?.color ? color : undefined,
  )
  o.userData.type = type
  o.userData.finishes = finishes(o, type, current, color)
  if (['sofa', 'chair', 'pouf'].includes(type)) setFabric(o.userData.finishes, d.fabric)
  paint(o.userData.finishes, d.colors)
  o.traverse(shadow)
  if (d.custom || color !== catalog.find((entry) => entry.type === type)?.color)
    o.traverse((m) => {
      if (m instanceof T.Mesh && m.material?.color?.getHexString() === color.slice(1))
        m.material.userData.custom = true
    })
  const bulb = o.getObjectByProperty('isPointLight', true)
  if (bulb) {
    const halo = new T.Sprite(
      new T.SpriteMaterial({
        map: glowMap,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    )
    halo.scale.setScalar(1.65)
    halo.position.y = type === 'lamp' ? 0.22 : 0
    halo.raycast = () => {}
    bulb.add(halo)
  }

  return o
}
export function disposePiece(o: T.Object3D) {
  o.removeFromParent()
  o.traverse((m) => {
    if (m instanceof T.Mesh) m.geometry.dispose()
    if (m instanceof T.Mesh || m instanceof T.Sprite) {
      if (Array.isArray(m.material)) m.material.forEach((material) => material.dispose())
      else m.material.dispose()
    }
  })
}
export function selectionRing(scene: T.Scene) {
  const ring = new T.Mesh(
    new T.RingGeometry(0.97, 1, 80),
    new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide, transparent: true, opacity: 0.95 }),
  )
  ring.rotation.x = -Math.PI / 2
  scene.add(ring)
  return ring
}
