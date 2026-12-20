import { useEffect, useState } from 'react'
import {
  Box,
  Camera,
  Eye,
  Focus,
  House,
  Layers,
  Minus,
  PanelsTopLeft,
  Plus,
  Redo2,
  ShieldCheck,
  Sun,
  Undo2,
} from 'lucide-react'
import { LayoutPicker } from './LayoutPicker'
import { themes } from '../scene/themes'
import type { Editor, Plan } from '../types'

type ToolbarProps = {
  engine: Editor | null
  layout: Plan
  style: number
  onStyle: (id: number) => void
}

type Panel = 'lights' | 'walls' | 'roof' | null
const backgrounds = {
  Auto: 'Auto',
  Blackout: '#000000',
  Snow: '#ffffff',
  Sky: '#b4dffa',
  Sand: '#efdcc5',
  Slate: '#334051',
}
const themeOrder = [5, 6, 7, 0, 1, 2, 3, 4]

function CeilingPanel({ engine, open }: { engine: Editor; open: boolean }) {
  const { overhead } = engine
  const { height, opacity, lamps } = overhead.state
  const [{ selected, placing }, update] = useState({ selected: lamps.length - 1, placing: false })
  const lamp = lamps[selected]
  const full = lamps.length >= 10

  useEffect(() => {
    overhead.onChange(update)
    return () => {
      overhead.onChange(null)
      overhead.setEditing(false)
    }
  }, [overhead])

  useEffect(() => {
    overhead.setEditing(open)
  }, [overhead, open])

  function togglePlacement() {
    overhead.togglePlacement()
    if (overhead.active()) engine.view('top')
  }

  return (
    <article id="ceiling" hidden={!open}>
      <b>Ceiling</b>
      <label>
        Height <span>{height.toFixed(2)} m</span>
        <input
          type="range"
          min="2.4"
          max="4.8"
          step=".05"
          value={height}
          onChange={(e) => overhead.setRoom({ height: e.target.valueAsNumber })}
        />
      </label>
      <label>
        Ceiling opacity <span>{opacity}%</span>
        <input
          type="range"
          min="0"
          max="100"
          value={opacity}
          onChange={(e) => overhead.setRoom({ opacity: e.target.valueAsNumber })}
        />
      </label>
      <button id="placeLight" onClick={togglePlacement} disabled={!placing && full}>
        {placing ? 'Cancel placement' : full ? '10 lights maximum' : '+ Place light'}
      </button>
      <div hidden={!lamp}>
        <select
          title="Ceiling light"
          value={selected}
          onChange={(e) => overhead.select(+e.target.value)}
        >
          {lamps.map((_: unknown, i: number) => (
            <option key={i} value={i}>
              Downlight {i + 1}
            </option>
          ))}
        </select>
        <label>
          Brightness <span>{lamp?.level ?? 0}%</span>
          <input
            type="range"
            min="0"
            max="100"
            value={lamp?.level ?? 0}
            onChange={(e) => overhead.setLight({ level: e.target.valueAsNumber })}
          />
        </label>
        <label>
          <input
            type="checkbox"
            checked={!!lamp?.warm}
            onChange={(e) => overhead.setLight({ warm: e.target.checked })}
          />{' '}
          Warm white
        </label>
        <button id="removeLight" onClick={() => overhead.remove()}>
          Remove light
        </button>
      </div>
    </article>
  )
}

const wallPalette = {
  Linen: '#fff4db',
  Sand: '#dbbb93',
  Terracotta: '#c5755b',
  Sage: '#9bab8a',
  Mist: '#9ab8c7',
  Slate: '#415369',
}

function WallFinish({ engine }: { engine: Editor }) {
  const [index, setIndex] = useState(0)
  const [colors, setColors] = useState(() => ({ ...engine.wallColors }))
  const current = colors[index]

  function paint(color: string | null) {
    engine.paintWall(index, color)
    setColors((previous) => {
      const next = { ...previous }
      if (color === null) delete next[index]
      else next[index] = color
      return next
    })
  }

  if (!engine.wallOptions?.length) return null
  return (
    <div className="wallFinish">
      <label>
        Wall finish
        <select title="Wall finish" value={index} onChange={(e) => setIndex(+e.target.value)}>
          {engine.wallOptions.map(({ label, length }, i) => (
            <option key={i} value={i}>
              {label} · {length.toFixed(1)} m
            </option>
          ))}
        </select>
      </label>
      <div className="wallPalette">
        {Object.entries(wallPalette).map(([name, color]) => (
          <button
            key={name}
            title={name}
            aria-label={name}
            aria-pressed={current === color}
            style={{ background: color }}
            onClick={() => paint(color)}
          />
        ))}
      </div>
      <section>
        <input
          type="color"
          title="Wall color"
          aria-label="Wall color"
          value={current ?? '#ffffff'}
          onChange={(e) => paint(e.target.value)}
        />
        <button title="Reset wall finish" disabled={!current} onClick={() => paint(null)}>
          Reset wall
        </button>
      </section>
    </div>
  )
}

export function Toolbar({ engine, layout, style, onStyle }: ToolbarProps) {
  const [panel, setPanel] = useState<Panel>(null)
  const [protect, setProtect] = useState(() => localStorage.getItem('collisions') === 'true')
  const [background, setBackground] = useState(() => localStorage.getItem('backdrop') || 'Auto')
  const [opacity, setOpacity] = useState(() => Number(localStorage.getItem('wallOpacity') ?? 8))
  const [sun, setSun] = useState(80)
  const [lamp, setLamp] = useState(75)
  const blackout = background === backgrounds.Blackout

  useEffect(() => {
    engine?.opacity(opacity)
  }, [engine, opacity])

  useEffect(() => {
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') setPanel(null)
    }
    function closeOutside(event: PointerEvent) {
      if (!(event.target instanceof Element)) return
      if (engine?.overhead.active() && event.target.closest('main')) return
      if (!event.target.closest('article,#walls,#lights,#roof')) setPanel(null)
    }
    document.addEventListener('keydown', closeOnEscape)
    document.addEventListener('pointerdown', closeOutside)
    return () => {
      document.removeEventListener('keydown', closeOnEscape)
      document.removeEventListener('pointerdown', closeOutside)
    }
  }, [engine])

  function toggle(id: Panel) {
    setPanel((current) => (current === id ? null : id))
  }

  function adjustLighting(day: number, bulbs: number) {
    setSun(day)
    setLamp(bulbs)
    engine?.lighting(day / 100, bulbs / 100)
  }

  return (
    <>
      <header>
        <LayoutPicker layout={layout} />
        <section id="history">
          <button title="undo" aria-label="undo" onClick={() => engine?.action('undo')}>
            <Undo2 />
          </button>
          <button title="redo" aria-label="redo" onClick={() => engine?.action('redo')}>
            <Redo2 />
          </button>
        </section>
        <section id="tools">
          <button
            id="collisionToggle"
            title={'Collision detection ' + (protect ? 'on' : 'off')}
            aria-pressed={protect}
            aria-label="Prevent furniture overlap"
            onClick={() => {
              engine?.collisions(!protect)
              setProtect(!protect)
            }}
          >
            <ShieldCheck />
          </button>
          <button
            id="walls"
            title="Wall visibility"
            aria-label="Wall visibility"
            aria-expanded={panel === 'walls'}
            onClick={() => toggle('walls')}
          >
            <Eye />
          </button>
          <button
            id="lights"
            title="Lighting"
            aria-label="Lighting"
            aria-expanded={panel === 'lights'}
            onClick={() => toggle('lights')}
          >
            <Sun />
          </button>
          <button
            id="capture"
            title="Save current view as PNG"
            aria-label="Save current view as PNG"
            onClick={() => engine?.capture()}
          >
            <Camera />
            Render
          </button>
        </section>
      </header>
      <nav>
        <button
          id="roof"
          title="Ceiling"
          aria-label="Ceiling"
          aria-expanded={panel === 'roof'}
          onClick={() => toggle('roof')}
        >
          <Layers />
        </button>
        <button title="in" aria-label="in" onClick={() => engine?.view('in')}>
          <Plus />
        </button>
        <button title="home" aria-label="home" onClick={() => engine?.view('home')}>
          <Focus />
        </button>
        <button title="out" aria-label="out" onClick={() => engine?.view('out')}>
          <Minus />
        </button>
      </nav>
      <section id="styles">
        <select title="Building style" value={style} onChange={(e) => onStyle(+e.target.value)}>
          {themeOrder.map((i) => (
            <option key={i} value={i}>
              {themes[i][1]} {themes[i][0]}
            </option>
          ))}
        </select>
        <select
          title="Background"
          value={background}
          onChange={(e) => {
            setBackground(e.target.value)
            engine?.background(e.target.value)
          }}
        >
          {Object.entries(backgrounds).map(([name, value]) => (
            <option key={name} value={value}>
              {name}
            </option>
          ))}
        </select>
      </section>
      <footer>
        <button title="Dollhouse" onClick={() => engine?.view('home')}>
          <Box />
          Dollhouse
        </button>
        <button title="Top view" onClick={() => engine?.view('top')}>
          <PanelsTopLeft />
          Top view
        </button>
        <button title="Front" onClick={() => engine?.view('front')}>
          <House />
          Front
        </button>
      </footer>
      <article hidden={panel !== 'lights'}>
        <b>Lighting</b>
        <label>
          {blackout ? 'Sunlight off in Blackout' : 'Sunlight'}
          <input
            type="range"
            id="sun"
            disabled={blackout}
            value={sun}
            onChange={(e) => adjustLighting(e.target.valueAsNumber, lamp)}
          />
        </label>
        <label>
          Lamps
          <input
            type="range"
            id="lamp"
            value={lamp}
            onChange={(e) => adjustLighting(sun, e.target.valueAsNumber)}
          />
        </label>
      </article>
      {engine && <CeilingPanel engine={engine} open={panel === 'roof'} />}
      <article id="visibility" hidden={panel !== 'walls'}>
        <b>Wall visibility</b>
        <label>
          Near wall opacity <span>{opacity}%</span>
          <input
            type="range"
            min="0"
            max="100"
            step="1"
            value={opacity}
            onChange={(e) => setOpacity(e.target.valueAsNumber)}
          />
        </label>
        {engine && <WallFinish key={layout.id} engine={engine} />}
      </article>
    </>
  )
}
