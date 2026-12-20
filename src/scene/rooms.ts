export interface Room {
  name: string
  left: number
  right: number
}

export const cottageRooms: Room[] = [
  { name: 'Living room', left: -5, right: 1 },
  { name: 'Bedroom', left: 1, right: 5 },
]

export function inRoom(room: Room | undefined, x: number) {
  return !room || (x >= room.left && x < room.right)
}
