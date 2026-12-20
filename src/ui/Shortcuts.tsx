import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Keyboard, X } from 'lucide-react'
import type { Editor } from '../types'

const rows = [
  ['Next / previous furniture', 'N / Shift N'],
  ['Move 5 cm / 25 cm', 'Arrows / Shift Arrows'],
  ['Rotate ±15° / ±45°', 'R or Shift R / [ ]'],
  ['Fine rotation ±1°', 'Shift [ or ]'],
  ['Duplicate', 'Ctrl D'],
  ['Delete', 'Del / Backspace'],
  ['Undo / redo', 'Ctrl Z / Ctrl Shift Z'],
  ['Front / top / dollhouse', '1 / 7 / 0'],
  ['Orbit camera', '4 6 8 2'],
  ['Zoom', '+ / −'],
  ['Collision protection', 'C'],
  ['Wall panel / lights / ceiling', 'V / L / H'],
  ['Blackout', 'B'],
  ['Cycle furniture model', 'M'],
  ['Furniture part picker', 'P'],
  ['Deselect or close', 'Esc'],
  ['Keyboard guide', '?'],
]

export function Shortcuts({ engine }: { engine: Editor | null }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [nav, setNav] = useState<HTMLElement | null>(null)
  useEffect(() => {
    setNav(document.querySelector('nav'))
    const dialog = ref.current
    if (!engine || !dialog) return
    let previous = 'Auto'
    const keydown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.isComposing || e.altKey) return
      const key = e.key.toLowerCase()
      if (dialog.open) {
        if (key === '?') dialog.close()
        return
      }
      if (key === '?') {
        e.preventDefault()
        dialog.showModal()
        return
      }
      if (
        e.target instanceof HTMLElement &&
        e.target.matches('input,select,textarea,[contenteditable]')
      ) {
        if (key === 'escape') e.target.blur()
        return
      }
      const action = engine.action
      const selected = document.querySelector<HTMLElement>('#edit')?.hidden === false
      const click = (id: string) => document.getElementById(id)?.click()
      const step = e.shiftKey ? 0.25 : 0.05
      const arrows: Record<string, number[]> = {
        arrowleft: [-step, 0],
        arrowright: [step, 0],
        arrowup: [0, -step],
        arrowdown: [0, step],
      }
      const modes: Record<string, string> = {
        '0': 'home',
        '1': 'front',
        '7': 'top',
        '4': 'left',
        '6': 'right',
        '8': 'up',
        '2': 'down',
        '+': 'in',
        '=': 'in',
        '-': 'out',
      }
      const panels: Record<string, string> = { v: 'walls', l: 'lights', c: 'collisionToggle', h: 'roof' }
      let run: (() => void) | undefined
      if (e.ctrlKey || e.metaKey) {
        if (key === 'z' || key === 'y') run = () => action(e.shiftKey || key === 'y' ? 'redo' : 'undo')
        if (key === 'd' && selected) run = () => action('duplicate')
      } else if (arrows[key] && selected) run = () => action('move', arrows[key])
      else if (modes[key]) run = () => engine.view(modes[key])
      else if (key === 'n') run = () => action('cycle', e.shiftKey ? -1 : 1)
      else if (key === 'escape') run = () => action('clear')
      else if (selected && ['backspace', 'delete'].includes(key)) run = () => action('delete')
      else if (selected && key === 'r')
        run = () => action('rotate', ((e.shiftKey ? -1 : 1) * Math.PI) / 12)
      else if (selected && ['BracketLeft', 'BracketRight'].includes(e.code))
        run = () =>
          action('rotate', ((e.code === 'BracketLeft' ? -1 : 1) * (e.shiftKey ? 1 : 45) * Math.PI) / 180)
      else if (selected && key === 'm') run = () => action('variant')
      else if (selected && key === 'p')
        run = () => document.querySelector<HTMLSelectElement>('#edit .part select')?.focus()
      else if (panels[key]) run = () => click(panels[key])
      else if (key === 'b')
        run = () => {
          const bg = document.querySelector<HTMLSelectElement>('[title="Background"]')
          if (!bg) return
          if (bg.value === '#000000') bg.value = previous
          else {
            previous = bg.value
            bg.value = '#000000'
          }
          bg.dispatchEvent(new Event('change', { bubbles: true }))
        }
      if (run) {
        e.preventDefault()
        if (!e.repeat || arrows[key] || modes[key] || key === 'r' || e.code.startsWith('Bracket')) run()
      }
    }
    document.addEventListener('keydown', keydown)
    return () => document.removeEventListener('keydown', keydown)
  }, [engine])
  return (
    <>
      {nav &&
        createPortal(
          <button
            title="Keyboard shortcuts (?)"
            aria-label="Keyboard shortcuts (?)"
            onClick={() => ref.current?.showModal()}
          >
            <Keyboard />
          </button>,
          nav,
        )}
      <dialog id="keys" ref={ref}>
        <button title="Close shortcuts" onClick={() => ref.current?.close()}>
          <X />
        </button>
        <h2>Keyboard shortcuts</h2>
        {rows.map(([label, keys]) => (
          <div key={label}>
            {label}
            <kbd>{keys}</kbd>
          </div>
        ))}
        <p>Use Command on Mac. Number keys work with or without a keypad.</p>
      </dialog>
    </>
  )
}
