import type { viewport } from './viewport'
import * as T from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
export function lightingRig(
  { scene, renderer, invalidate }: ReturnType<typeof viewport>,
  home: T.Group,
) {
  let current = 0,
    backdrop = 'Auto',
    brightness = 0.8
  const sky = new T.HemisphereLight(0xfff4eb, 0xffc7a4, 1.8)
  const sun = new T.DirectionalLight(0xffecd3, 2.1)
  sun.position.set(4, 9, 5)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 0.1, far: 28 })
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.normalBias = 0.013
  sun.shadow.bias = -0.0002
  sun.shadow.radius = 4
  scene.add(sky, sun)
  const cartoon = { value: 0 }
  let realism = 0,
    daylight = 0.8
  function illuminate() {
    const v = [0, 0.25, 0.9, -0.8, 0.65, 0.43, 0.63, 0.83][current]
    const black = backdrop === '#000000'
    sky.visible = sun.visible = !black
    sky.color.set(
      [0xfff4eb, 0xfff7dc, 0xd3e4ff, 0xffeffe, 0x997bff, 0xfff6eb, 0xddefff, 0xffffff][current],
    )
    sun.color.set(current === 4 ? 0x659aff : current >= 6 ? 0xfffaf5 : 0xffecd3)
    home.traverse((o) => {
      if (!(
        o instanceof T.Mesh &&
        o.material instanceof T.MeshStandardMaterial &&
        o.material.emissive.getHex()
      ))
        return
      o.material.emissiveIntensity = black ? 0 : current === 4 ? 0.05 : 0.66
    })
    cartoon.value = black ? 0 : Math.max(0, -v)
    realism = Math.max(0, v)
    if (realism && !scene.environment) {
      const env = new RoomEnvironment(),
        gen = new T.PMREMGenerator(renderer)
      scene.environment = gen.fromScene(env, 0.04).texture
      gen.dispose()
      env.dispose()
    }
    scene.environmentIntensity = black ? 0 : current === 7 ? 0.56 : 0.42 * realism
    sky.intensity = (0.45 + 1.75 * daylight) * (1 - 0.65 * realism)
    sun.position.set(4 - 10 * realism, 9 - 4 * realism, 5)
    sun.intensity = daylight * (2.8 + 1.2 * realism)
    if (current >= 5) {
      sun.intensity *= 0.7
      sky.intensity *= 0.84
    }
    sun.shadow.radius = 4 - 3 * realism
    scene.traverse((o) => {
      if (!(o instanceof T.Mesh && o.material instanceof T.MeshStandardMaterial)) return
      const m = o.material
      if (m.userData.fixedRoughness || m.metalness > 0.5) return
      m.userData.baseRoughness ??= m.roughness
      m.roughness = m.userData.baseRoughness * (1 - 0.48 * realism)
    })
    invalidate()
  }
  function shade(shader: Parameters<T.Material['onBeforeCompile']>[0]) {
    shader.uniforms.cartoon = cartoon
    shader.fragmentShader =
      'uniform float cartoon;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
   float facing=abs(dot(normal,normalize(vViewPosition)));
   vec3 ink=mix(vec3(.13,.053,.029),floor(outgoingLight*5.+.55)/5.+.035,smoothstep(.19,.25,facing));
   outgoingLight=mix(outgoingLight,ink,cartoon);
   #include <opaque_fragment>`,
      )
  }
  function shadow(o: T.Object3D) {
    if (!(o instanceof T.Mesh) || o.material.transparent) return
    if (o.material instanceof T.MeshStandardMaterial) o.material.onBeforeCompile = shade
    o.castShadow = true
    o.receiveShadow = true
  }
  const glowCanvas = document.createElement('canvas')
  glowCanvas.width = glowCanvas.height = 128
  const ctx = glowCanvas.getContext('2d')
  if (!ctx) throw new Error('Cannot draw lamp glow')
  const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  gradient.addColorStop(0, '#ffe8aa')
  gradient.addColorStop(0.42, '#ffb54368')
  gradient.addColorStop(1, '#ffa02000')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 128, 128)
  const glowMap = new T.CanvasTexture(glowCanvas)
  function lights(objects: T.Object3D[]) {
    objects.forEach((obj) =>
      obj.traverse((o) => {
        if (o instanceof T.Sprite) o.material.opacity = brightness * 0.85
        if (
          o instanceof T.Mesh &&
          o.material instanceof T.MeshStandardMaterial &&
          o.material.emissive.getHex()
        ) {
          o.material.userData.power ??= o.material.emissiveIntensity
          o.material.emissiveIntensity = o.material.userData.power * brightness * 1.6
        }
        if (o instanceof T.PointLight) {
          o.userData.baseIntensity ??= o.intensity
          o.intensity = o.userData.baseIntensity * brightness * 2.4
        }
      }),
    )
    invalidate()
  }

  return {
    shadow,
    glowMap,
    refresh(style: number, background: string, objects: T.Object3D[]) {
      current = style
      backdrop = background
      illuminate()
      lights(objects)
    },
    adjust(sunLevel: number, lampLevel: number, objects: T.Object3D[]) {
      daylight = sunLevel
      brightness = lampLevel
      illuminate()
      lights(objects)
    },
  }
}
