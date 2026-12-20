import { useEffect, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { defaultPlan, layouts } from '../scene/layouts'
import { edges } from '../core/footprint'
import type { Plan } from '../types'
import '../styles/layoutPicker.css'

type PlanEdge = { x: number; z: number; a: number; b: number; w: number }
const names: Record<string, string> = {
  '': 'Clay Cottage',
  wedge: 'Corner lounge',
  peak: 'Loft bedroom',
  studio: 'Open studio',
}
const openings = [
  [2, 2.72],
  [3, 2.9],
  [3, 3.1],
  [3, 3.28],
]

function Furniture({ type }: { type: string }) {
  switch (type) {
    case 'bed':
      return (
        <>
          <rect x="-1" y="-1.5" width="2" height="3" rx=".1" />
          <path d="M-1 -.55H1M-1 -.36H1" />
          {[-0.89, 0.05].map((x) => (
            <rect key={x} x={x} y="-1.32" width=".83" height=".58" rx=".1" fill="white" />
          ))}
        </>
      )
    case 'sofa':
      return (
        <>
          <rect x="-1.325" y="-.52" width="2.65" height="1.04" rx=".15" />
          <path d="M-1.12 .5V-.25H1.12V.5M-.37 -.25V.5M.37 -.25V.5" fill="none" />
        </>
      )
    case 'chair':
      return (
        <>
          <rect x="-.62" y="-.52" width="1.24" height="1.04" rx=".14" />
          <rect x="-.4" y="-.28" width=".8" height=".77" rx=".1" />
        </>
      )
    case 'shelf':
      return <rect x="-.62" y="-.23" width="1.24" height=".46" />
    case 'nightstand':
      return <rect x="-.39" y="-.31" width=".78" height=".62" />
    case 'table':
      return <ellipse rx=".77" ry=".44" fill="#eed9b9" />
    case 'plant':
      return <circle r=".34" fill="#89aa93" />
    case 'lamp':
      return (
        <>
          <circle r=".29" fill="#ffebaf" />
          <path d="M-.2 -.2L.2 .2M-.2 .2L.2 -.2" />
        </>
      )
    case 'stool':
      return <circle r=".315" />
    default:
      return null
  }
}

function Preview({ plan }: { plan: Plan }) {
  return (
    <svg
      className="blueprint"
      aria-hidden="true"
      viewBox="-5.4 -3.4 10.8 6.8"
      stroke="#354a50"
      strokeWidth=".18"
      strokeLinejoin="round"
    >
      <polygon points={plan.footprint.join(' ')} fill="#fffcf5" />
      {!plan.id && (
        <>
          <path d="M1 -3V-.5" />
          <rect x="-1" y="-2.9" width="1.9" height=".7" fill="#eadbc6" strokeWidth=".06" />
        </>
      )}
      {edges(plan.footprint).map(({ x, z, w, a, b }: PlanEdge, i: number) => {
        const [center, width] = plan.id ? [w * 0.425, w * 0.38] : openings[i]
        return (
          <g
            key={i}
            transform={`translate(${x} ${z}) rotate(${(Math.atan2(b - z, a - x) * 180) / Math.PI}) translate(${center} 0)`}
          >
            <rect x={-width / 2} y="-.09" width={width} height=".18" fill="#def4ff" strokeWidth=".04" />
            <path d={`M${-width / 2} 0h${width}`} strokeWidth=".035" />
          </g>
        )
      })}
      {plan.items.map(([type, x, z, a = 0], i) => (
        <g
          key={i}
          transform={`translate(${x} ${z}) rotate(${(-Number(a) * 180) / Math.PI})`}
          fill="#cbdcd8"
          strokeWidth=".065"
        >
          <Furniture type={String(type)} />
        </g>
      ))}
    </svg>
  )
}

function dimensions({ footprint }: Plan) {
  const span = (axis: number) => {
    const values = footprint.map((p) => p[axis])
    return Math.max(...values) - Math.min(...values)
  }
  const area =
    Math.abs(
      edges(footprint).reduce((sum: number, { x, z, a, b }: PlanEdge) => sum + x * b - z * a, 0),
    ) / 2
  return `${area} m² · ${span(0)} × ${span(1)} m`
}

export function LayoutPicker({ layout }: { layout: Plan }) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    function outside(e: Event) {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    function close(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpen(false)
        root.current?.querySelector('button')?.focus()
      }
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      document.removeEventListener('keydown', close)
    }
  }, [open])
  return (
    <div ref={root} className="layoutPicker">
      <button
        title="Layout"
        aria-label={'Layout: ' + (names[layout.id] ?? layout.name)}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <Preview plan={layout} />
        <span>{names[layout.id] ?? layout.name}</span>
        <ChevronDown />
      </button>
      {open && (
        <div className="plans">
          {[defaultPlan, ...layouts].map((plan) => (
            <button
              key={plan.id}
              data-layout={plan.id}
              aria-pressed={plan.id === layout.id}
              onClick={() => {
                setOpen(false)
                if (plan.id !== layout.id)
                  location.search = plan.id ? '?layout=' + encodeURIComponent(plan.id) : ''
              }}
            >
              <Preview plan={plan} />
              <span>
                {names[plan.id] ?? plan.name}
                <small>{dimensions(plan)}</small>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
