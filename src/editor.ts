import * as T from 'three'
import { wallSystem } from './scene/mounts'
import { viewport } from './scene/viewport'
import { lightingRig } from './scene/lighting'
import { wallDisplay } from './scene/walls'
import { ceiling } from './scene/ceiling'
import { bindPointer } from './scene/pointer'
import { decorate, themes } from './scene/themes'
import { furnitureEditor } from './scene/furnitureEditor'
import type { Plan, Editor, Callbacks, Selection } from './types'

export function init(
  container: HTMLElement,
  onSelect: (selection: Selection | null) => void,
  layout: Plan,
  ui: Callbacks,
): Editor {
  const vp = viewport(container)
  const home = new T.Group()
  layout.build(home)
  vp.scene.add(home)
  const rig = lightingRig(vp, home)
  const walls: T.Object3D[] = [],
    partitions: T.Object3D[] = []
  home.traverse((o) => {
    if (o.userData.inward) walls.push(o)
    if (o.userData.partition) partitions.push(o)
    rig.shadow(o)
  })
  const cutaway = wallDisplay(vp, walls, layout.footprint)
  const key = 'clay-cottage-v1' + (layout.id ? '-' + layout.id : '')
  const mounts = wallSystem(layout, walls, key, vp.invalidate, ui.warn)
  let syncHeight = () => {}
  const overhead = ceiling(
    vp.scene,
    layout.footprint,
    [...walls, ...partitions],
    cutaway.ghosts,
    key,
    vp.invalidate,
    ui.warn,
    (h) => {
      vp.frameHeight(h)
      syncHeight()
    },
  )
  const saved = Number(localStorage.getItem('buildingStyle'))
  const appearance = {
    style: themes[saved] ? saved : 0,
    background: localStorage.getItem('backdrop') || 'Auto',
  }
  let cleanup = () => {}
  function backdrop() {
    const { style, background } = appearance
    ui.setBackground(
      background === 'Auto'
        ? 'radial-gradient(ellipse at 47% 40%,' + themes[style][2] + ',' + themes[style][3] + ')'
        : background,
    )
    cutaway.background(background)
  }
  function decorateRoom() {
    cleanup()
    const sy = walls[0].scale.y
    walls.forEach((w) => (w.scale.y = 1))
    cleanup = decorate(home, layout, walls, appearance.style)
    walls.forEach((w) => (w.scale.y = sy))
    mounts.applyPaint(true)
    backdrop()
  }
  decorateRoom()
  const pieces = furnitureEditor(vp, layout, key, rig, onSelect, ui, appearance, mounts)
  vp.orbit.addEventListener('change', pieces.syncWalls)
  syncHeight = pieces.syncWalls
  const opacity = (v: number) => {
    cutaway.opacity(v)
    pieces.syncWalls()
  }
  bindPointer(vp, overhead, pieces, mounts)
  return {
    focusRoom(room, link) {
      pieces.select(-1)
      cutaway.floor.visible = false
      vp.focus(room, link)
      return () => {
        pieces.select(-1)
        cutaway.floor.visible = true
        vp.focus()
      }
    },
    wallOptions: mounts.wallOptions,
    wallColors: mounts.wallColors,
    paintWall: mounts.paintWall,
    overhead,
    collisions: pieces.collisions,
    opacity,
    view: vp.view,
    action: pieces.action,
    add: pieces.add,
    lighting: (sun, lamps) => rig.adjust(sun, lamps, pieces.objects),
    style(id) {
      appearance.style = id
      localStorage.setItem('buildingStyle', String(id))
      decorateRoom()
      pieces.refresh()
    },
    background(value) {
      appearance.background = value
      localStorage.setItem('backdrop', value)
      backdrop()
      rig.refresh(appearance.style, value, pieces.objects)
    },
    capture() {
      ui.download(
        pieces.capture(
          appearance.background === 'Auto' ? themes[appearance.style][2] : appearance.background,
        ),
      )
    },
    dispose() {
      cleanup()
      rig.glowMap.dispose()
      vp.dispose()
    },
  }
}
