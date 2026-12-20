import { disposePiece } from './pieces'
import * as T from 'three'
import { makeModel, modelNames } from '../furniture/variants'

export function createThumbnails() {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true })
  renderer.setSize(240, 160)
  const scene = new T.Scene(),
    cam = new T.OrthographicCamera(-1.5, 1.5, 1, -1, 0.01, 100)
  const light = new T.DirectionalLight(0xfff4df, 2.2)
  light.position.set(-3, 6, 4)
  scene.add(light, new T.HemisphereLight(0xfffaf4, 0xffdac5, 2))
  const images = new Map<string, string>()
  function modelOptions(type: string, style: number) {
    return modelNames(type).map((name, index) => ({ name, image: thumbnail(type, style, index) }))
  }
  function thumbnail(type: string, style: number, variant: number) {
    const key = [type, style, variant].join('-')
    const cached = images.get(key)
    if (cached) return cached
    const obj = makeModel(type, style, variant)
    scene.add(obj)
    const box = new T.Box3().setFromObject(obj),
      center = box.getCenter(new T.Vector3())
    cam.position.copy(center).add(new T.Vector3(4, 4, 9))
    cam.lookAt(center)
    cam.updateMatrixWorld()
    box.applyMatrix4(cam.matrixWorldInverse)
    cam.zoom = 0.94 / Math.max(Math.abs(box.min.x) / 1.5, box.max.x / 1.5, -box.min.y, box.max.y)
    cam.updateProjectionMatrix()
    renderer.render(scene, cam)
    const image = renderer.domElement.toDataURL()
    images.set(key, image)
    disposePiece(obj)
    return image
  }
  return { thumbnail, modelOptions, dispose: () => renderer.dispose() }
}
