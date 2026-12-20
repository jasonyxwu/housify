import { useMemo, useState } from 'react'
import { Copy, RotateCw, Trash2, X } from 'lucide-react'
import type { Editor, Selection } from '../types'
import { upholstery } from '../furniture/materials'
import { catalog } from '../furniture/catalog.js'

type Props = {
  engine: Editor | null
  item: Selection | null
  modelOptions: (type: string, style: number) => { name: string; image: string }[]
}

const palette = {
  Linen: '#fff4db',
  Sand: '#dcbb93',
  Oak: '#aa7045',
  Walnut: '#68402e',
  Ink: '#272938',
  Sage: '#8fae82',
  Forest: '#266659',
  Sky: '#82bce3',
  Cobalt: '#315ac4',
  Lilac: '#ad93dc',
  Blush: '#efa4ae',
  Clay: '#c36448',
  Tomato: '#de3732',
  Honey: '#f4b638',
}

export function Inspector({ engine, item, modelOptions }: Props) {
  return (
    <div id="edit" hidden={!item || !engine}>
      {item && engine && (
        <Details key={item.index} engine={engine} item={item} modelOptions={modelOptions} />
      )}
    </div>
  )
}

function Details({ engine, item, modelOptions }: Props & { item: Selection; engine: Editor }) {
  const { mount } = item
  const [key, setKey] = useState('')
  const part = item.parts.find((p) => p.key === key) ?? item.parts[0]
  const options = useMemo(
    () => modelOptions(item.type, item.style),
    [modelOptions, item.type, item.style],
  )
  const degrees = Math.round((item.angle * 180) / Math.PI) % 360
  const angle = degrees > 180 ? degrees - 360 : degrees < -180 ? degrees + 360 : degrees
  const send = (action: string) => engine.action(action)
  const apply = (color: string) => part && engine.action('part', { key: part.key, color })
  const end = () => send('endScale')
  const finishRange = { onPointerUp: end, onKeyUp: end, onBlur: end, onPointerCancel: end }
  return (
    <>
      <section className="heading">
        <b>{catalog.find((c) => c.type === item.type)?.name}</b>
        <button title="Deselect" data-do="clear" onClick={() => send('clear')}>
          <X />
        </button>
      </section>
      <div className="variants">
        {options.map(({ name, image }, i) => (
          <button
            key={i}
            title={name}
            aria-pressed={i === (item.variant || 0)}
            onClick={() => engine.action('variant', i)}
          >
            <img src={image} alt="" />
            {name}
          </button>
        ))}
      </div>
      <label>
        Size <span>{Math.round(item.scale * 100)}%</span>
        <input
          type="range"
          min=".4"
          max="2"
          step=".01"
          value={item.scale}
          {...finishRange}
          onChange={(e) => engine.action('scale', +e.target.value)}
        />
      </label>
      {mount ? (
        <div className="mountControls">
          <label>
            Mount on
            <select
              title="Mount on wall"
              value={mount.wall}
              onChange={(e) => {
                engine.action('mount', { wall: +e.target.value })
                end()
              }}
            >
              {engine.wallOptions.map((w, i) => (
                <option key={i} value={i}>
                  {w.label}
                </option>
              ))}
            </select>
          </label>
          {(['height', 'offset'] as const).map((field) => (
            <label key={field}>
              {field === 'height' ? 'Center height' : 'Along wall'}{' '}
              <span>{mount[field].toFixed(2)} m</span>
              <input
                title={field}
                type="range"
                min="0"
                max={
                  field === 'height'
                    ? engine.overhead.state.height
                    : engine.wallOptions[mount.wall].length
                }
                step=".01"
                value={mount[field]}
                {...finishRange}
                onChange={(e) => engine.action('mount', { [field]: e.target.valueAsNumber })}
              />
            </label>
          ))}
        </div>
      ) : (
        <label>
          Rotation <span>{angle}°</span>
          <input
            type="range"
            min="-180"
            max="180"
            step="1"
            value={angle}
            {...finishRange}
            onChange={(e) => engine.action('angle', (+e.target.value * Math.PI) / 180)}
          />
        </label>
      )}
      <section className="heading">
        <b>Finishes</b>
        <button data-do="resetColors" onClick={() => send('resetColors')}>
          Reset colors
        </button>
      </section>
      {['sofa', 'chair', 'pouf'].includes(item.type) && (
        <label className="fabric">
          Upholstery
          <select
            title="Upholstery material"
            value={item.fabric || 'Linen'}
            onChange={(e) => engine.action('fabric', e.target.value)}
          >
            {Object.keys(upholstery).map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
      )}
      <section className="part">
        <select title="Furniture part" value={part?.key ?? ''} onChange={(e) => setKey(e.target.value)}>
          {item.parts.map((p) => (
            <option key={p.key} value={p.key}>
              {p.label}
            </option>
          ))}
        </select>
        <input
          type="color"
          title="Custom color"
          value={part?.color ?? '#ffffff'}
          onChange={(e) => apply(e.target.value)}
        />
      </section>
      <div className="swatches">
        {Object.entries(palette).map(([name, hex]) => (
          <button
            key={name}
            title={name}
            data-color={hex}
            style={{ background: hex }}
            className={part?.color === hex ? 'chosen' : ''}
            onClick={() => apply(hex)}
          />
        ))}
      </div>
      <section className="actions">
        {!mount && (
          <button title="rotate" data-do="rotate" onClick={() => send('rotate')}>
            <RotateCw />
            Rotate
          </button>
        )}
        <button title="duplicate" data-do="duplicate" onClick={() => send('duplicate')}>
          <Copy />
          Copy
        </button>
        <button title="delete" data-do="delete" onClick={() => send('delete')}>
          <Trash2 />
        </button>
      </section>
    </>
  )
}
