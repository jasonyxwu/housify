import type { Group } from 'three'
import type { ceiling } from './scene/ceiling'
export interface Plan {
  id: string
  name: string
  build: (root: Group) => void
  footprint: number[][]
  items: (string | number)[][]
}
export interface Mount {
  wall: number
  offset: number
  height: number
}
export interface Piece {
  fabric?: import('./furniture/materials').Fabric
  mount?: Mount
  type: string
  color: string
  x: number
  z: number
  angle: number
  scale: number
  custom?: boolean
  variant?: number
  colors?: Record<string, string>
}
export interface Selection extends Piece {
  index: number
  style: number
  parts: { key: string; label: string; color: string }[]
}
export interface Editor {
  focusRoom: (room: import('./scene/rooms').Room, link: HTMLButtonElement) => () => void
  wallOptions: { label: string; length: number }[]
  wallColors: Record<number, string>
  paintWall: (index: number, color: string | null) => void
  action: (key: string, value?: unknown) => void
  add: (type: string, event?: { clientX: number; clientY: number }) => void
  overhead: ReturnType<typeof ceiling>
  collisions: (active: boolean) => void
  opacity: (value: number) => void
  lighting: (sun: number, lamps: number) => void
  style: (id: number) => void
  background: (value: string) => void
  view: (mode: string) => void
  capture: () => void
  dispose: () => void
}
export interface Callbacks {
  warn: (message: string) => void
  blocked: (message?: string) => void
  setBackground: (css: string) => void
  download: (data: string) => void
}
