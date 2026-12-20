import type { viewport } from './viewport'
import * as T from 'three'
import { edgeFor } from '../core/footprint'
export function wallDisplay(
  { scene, camera, orbit, invalidate }: ReturnType<typeof viewport>,
  walls: T.Object3D[],
  footprint: number[][],
) {
  let backdrop = 'Auto'
  const outlines: T.LineBasicMaterial[] = []
  const ghosts = walls.map((wall) => {
    const [nx, nz] = wall.userData.inward
    const { x, z, a, b } = edgeFor(footprint, [nx, nz])
    const geo = new T.PlaneGeometry(Math.hypot(a - x, b - z), 3)
    const panel = new T.Mesh(
      geo,
      new T.MeshBasicMaterial({
        transparent: true,
        side: T.DoubleSide,
        depthWrite: false,
        forceSinglePass: true,
      }),
    )
    panel.position.set((x + a) / 2, 1.5, (z + b) / 2)
    panel.rotation.y = Math.atan2(nx, nz)
    const outline = new T.LineBasicMaterial({ transparent: true, depthWrite: false })
    outlines.push(outline)
    panel.add(new T.LineSegments(new T.EdgesGeometry(geo), outline))
    scene.add(panel)
    return panel
  })
  function opacity(value: number) {
    localStorage.setItem('wallOpacity', String(value))
    ghosts.forEach((g, i) => {
      g.material.opacity = value / 100
      outlines[i].opacity = Math.min(1, value / 27)
    })
    cutaway()
    invalidate()
  }
  const direction = new T.Vector3()
  function cutaway() {
    camera.getWorldDirection(direction)
    for (const [i, wall] of walls.entries()) {
      const [x, z] = wall.userData.inward
      const ghost = ghosts[i]
      wall.visible = direction.x * x + direction.z * z < -0.012 || ghost.material.opacity === 1
      ghost.visible = !wall.visible && ghost.material.opacity > 0
      ghost.material.color.set(backdrop === '#000000' ? 0x424452 : 0xfff4e8)
      outlines[i].color.set(backdrop === '#000000' ? 0x888899 : 0xdca689)
    }
  }
  opacity(Number(localStorage.getItem('wallOpacity') ?? 8))
  orbit.addEventListener('change', cutaway)
  cutaway()
  const floor = new T.Mesh(
    new T.PlaneGeometry(80, 80),
    new T.ShadowMaterial({ color: 0x9a5143, opacity: 0.21 }),
  )
  floor.rotation.x = -Math.PI / 2
  floor.position.y = -0.32
  floor.receiveShadow = true
  scene.add(floor)
  return {
    floor, ghosts,
    opacity,
    background(value: string) {
      backdrop = value
      cutaway()
    },
  }
}
