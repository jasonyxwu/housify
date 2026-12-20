import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Armchair } from 'lucide-react'
import type { Editor } from '../types'
import { catalog, categories } from '../furniture/catalog.js'

type Props = {
  engine: Editor | null
  thumbnail: (type: string, style: number, variant: number) => string
  style: number
}
type Category = keyof typeof categories
type Drag = { x: number; y: number; id: number; moving: boolean }
const groups = Object.keys(categories) as Category[]

export function Library({ engine, thumbnail, style }: Props) {
  const [current, setCurrent] = useState<Category | null>(null)
  const [preview, setPreview] = useState<{ x: number; y: number; src: string } | null>(null)
  const rail = useRef<HTMLElement>(null)
  const drawer = useRef<HTMLDivElement>(null)
  const items = useRef<HTMLDivElement>(null)
  const timer = useRef<number | undefined>(undefined)
  const hover = useRef<number | undefined>(undefined)
  const drag = useRef<Drag | null>(null)
  const suppressClick = useRef(false)
  const focusFirst = useRef(false)

  function stopTimers() {
    clearTimeout(timer.current)
    clearTimeout(hover.current)
  }
  function cancel() {
    drag.current = null
    setPreview(null)
  }
  function close() {
    stopTimers()
    setCurrent(null)
    cancel()
  }
  function open(name: Category) {
    stopTimers()
    if (!drag.current) setCurrent(name)
  }
  useEffect(() => {
    const outside = (e: PointerEvent) => {
      if (!rail.current?.contains(e.target as Node)) close()
    }
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => {
      stopTimers()
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [])
  useEffect(close, [style])
  function focusCard() {
    items.current?.querySelector<HTMLButtonElement>('button:not([hidden])')?.focus()
  }
  useLayoutEffect(() => {
    const aside = rail.current,
      panel = drawer.current
    const active = aside?.querySelector<HTMLElement>('[aria-expanded=true]')
    if (!aside || !panel || !active || !items.current) return
    items.current.scrollTop = 0
    const middle =
      active.getBoundingClientRect().top - aside.getBoundingClientRect().top + active.offsetHeight / 2
    panel.style.top =
      Math.max(0, Math.min(middle - panel.offsetHeight / 2, aside.clientHeight - panel.offsetHeight)) +
      'px'
    if (focusFirst.current) focusCard()
    focusFirst.current = false
  }, [current])

  return (
    <aside
      ref={rail}
      className={preview ? 'dragging' : ''}
      onPointerEnter={() => clearTimeout(timer.current)}
      onPointerLeave={(e) => {
        clearTimeout(hover.current)
        if (!drag.current && e.pointerType === 'mouse') timer.current = window.setTimeout(close, 260)
      }}
    >
      <b>
        <Armchair /> Furniture
      </b>
      <div id="categories">
        {groups.map((name) => (
          <button
            key={name}
            title={name}
            aria-expanded={current === name}
            onPointerEnter={(e) => {
              if (e.pointerType !== 'mouse') return
              stopTimers()
              if (!current) open(name)
              else hover.current = window.setTimeout(() => open(name), 110)
            }}
            onPointerLeave={() => clearTimeout(hover.current)}
            onClick={() => open(name)}
            onKeyDown={(e) => {
              if (e.key !== 'ArrowRight') return
              e.preventDefault()
              if (current === name) focusCard()
              else {
                focusFirst.current = true
                open(name)
              }
            }}
          >
            <img alt="" src={thumbnail(categories[name][0], style, 0)} draggable={false} />
            {name}
          </button>
        ))}
      </div>
      <div id="drawer" ref={drawer} hidden={!current} onPointerEnter={stopTimers}>
        <section>
          <strong>{current}</strong>
          <button title="Close furniture drawer" onClick={close}>
            ×
          </button>
        </section>
        <small>Click to add or drag into the room</small>
        <div id="items" ref={items}>
          {catalog.map(({ type, name }) => {
            const src = thumbnail(type, style, 0)
            return (
              <button
                key={type}
                data-type={type}
                title={'Add ' + name}
                hidden={!current || !categories[current].includes(type)}
                onClick={(e) => {
                  if (!suppressClick.current || !e.detail) {
                    engine?.add(type)
                    close()
                  }
                  suppressClick.current = false
                }}
                onPointerDown={(e) => {
                  if (e.button !== 0 || drag.current) return
                  suppressClick.current = false
                  drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId, moving: false }
                  e.currentTarget.setPointerCapture(e.pointerId)
                }}
                onPointerMove={(e) => {
                  const d = drag.current
                  if (!d || d.id !== e.pointerId) return
                  if (!d.moving && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 6) return
                  d.moving = true
                  suppressClick.current = true
                  setPreview({ x: e.clientX, y: e.clientY, src })
                }}
                onPointerUp={(e) => {
                  const d = drag.current
                  if (!d || d.id !== e.pointerId) return
                  if (d.moving) {
                    if (document.elementFromPoint(e.clientX, e.clientY)?.closest('main'))
                      engine?.add(type, e)
                    close()
                  } else cancel()
                }}
                onPointerCancel={cancel}
                onLostPointerCapture={cancel}
              >
                <img alt="" src={src} draggable={false} />
                {name}
              </button>
            )
          })}
        </div>
      </div>
      {preview &&
        createPortal(
          <img id="dragPreview" src={preview.src} alt="" style={{ left: preview.x, top: preview.y }} />,
          document.body,
        )}
    </aside>
  )
}
