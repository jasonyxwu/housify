import { ChevronDown, ArrowRight, LayoutGrid, Sofa, BedDouble } from 'lucide-react'
import { useLayoutEffect, useRef, useState } from 'react'
import type { Editor } from '../types'
import { cottageRooms } from '../scene/rooms'
import './rooms.css'

export function RoomViews({ engine }: { engine: Editor }) {
  const [room, setRoom] = useState<number | null>(null)
  const link = useRef<HTMLButtonElement>(null)
  const Icon = [LayoutGrid, Sofa, BedDouble][(room ?? -1) + 1]
  const next = room === 0 ? 1 : 0
  useLayoutEffect(() => {
    if (room === null) return
    return engine.focusRoom(cottageRooms[room], link.current!)
  }, [room, engine])
  return (
    <>
      <label className="roomViews">
        <Icon />
        <select
          aria-label="Apartment view"
          value={room ?? 'all'}
          onChange={(e) => setRoom(e.target.value === 'all' ? null : Number(e.target.value))}
        >
          <option value="all">Entire apartment</option>
          {cottageRooms.map((r, i) => (
            <option key={i} value={i}>
              {r.name}
            </option>
          ))}
        </select>
        <ChevronDown />
      </label>
      {room !== null && (
        <button
          ref={link}
          className="roomLink"
          aria-label={'Go to ' + cottageRooms[next].name}
          onClick={() => setRoom(next)}
        >
          <ArrowRight />
          {cottageRooms[next].name}
        </button>
      )}
    </>
  )
}
