import type { Object3D } from 'three'

// Wall height scales the mounting points, but props retain their physical size.
export function preserveDetails(wall: Object3D, height: number) {
  const factor = height / 3
  wall.traverse((detail) => {
    if (!detail.userData.fixedHeight) return
    const data = detail.userData
    data.anchorY ??= detail.position.y
    const mountingY = Math.min(
      data.maximumY ?? Infinity,
      Math.max(data.minimumY ?? 0, data.anchorY * factor),
    )
    detail.position.y = mountingY / factor
    detail.scale.y = 1 / factor
  })
}
