import type { Piece } from '../types'
export function history(limit = 80) {
  const undo: string[] = [],
    redo: string[] = []
  function record(data: Piece[]) {
    undo.push(JSON.stringify(data))
    if (undo.length > limit) undo.shift()
    redo.length = 0
  }
  function restore(direction: string, data: Piece[]): Piece[] | null {
    const [from, to] = direction === 'undo' ? [undo, redo] : [redo, undo]
    if (!from.length) return null
    to.push(JSON.stringify(data))
    return JSON.parse(from.pop()!)
  }
  return { record, restore, rollback: () => JSON.parse(undo.pop()!) }
}
