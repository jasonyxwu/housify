import { useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { init } from './editor'
import { defaultPlan, layouts } from './scene/layouts'
import { themes } from './scene/themes'
import { createThumbnails } from './scene/thumbnails'
import { Inspector } from './ui/Inspector'
import { Library } from './ui/Library'
import { RoomViews } from './ui/RoomViews'
import { Toolbar } from './ui/Toolbar'
import { Shortcuts } from './ui/Shortcuts'
import type { Editor, Selection } from './types'

const id = new URLSearchParams(location.search).get('layout')
const layout = layouts.find((p) => p.id === id) ?? defaultPlan
const initialStyle = Number(localStorage.getItem('buildingStyle'))

function App() {
  const host = useRef<HTMLElement>(null)
  const [session, setSession] = useState<{
    engine: Editor
    images: ReturnType<typeof createThumbnails>
  } | null>(null)
  const [item, select] = useState<Selection | null>(null)
  const [style, setStyle] = useState(themes[initialStyle] ? initialStyle : 0)
  const [warning, warn] = useState('')
  const [notice, setNotice] = useState('')
  useLayoutEffect(() => {
    let timer: number
    const engine = init(host.current!, select, layout, {
      warn,
      blocked(message = 'Furniture would overlap') {
        setNotice(message)
        clearTimeout(timer)
        timer = window.setTimeout(() => setNotice(''), 1250)
      },
      setBackground(css) {
        document.body.style.background = css
      },
      download(data) {
        const a = document.createElement('a')
        a.download = 'Clay Cottage.png'
        a.href = data
        a.click()
      },
    })
    const images = createThumbnails()
    setSession({ engine, images })
    document.fonts
      .load('800 15px "Nunito Variable"')
      .catch(() => {})
      .finally(() => document.body.classList.add('ready'))
    return () => {
      clearTimeout(timer)
      engine.dispose()
      images.dispose()
    }
  }, [])
  return (
    <>
      <main ref={host} />
      {session && (
        <>
          {layout === defaultPlan && <RoomViews engine={session.engine} />}
          <Toolbar
            layout={layout}
            engine={session.engine}
            style={style}
            onStyle={(id) => {
              session.engine.style(id)
              setStyle(id)
            }}
          />
          <Library engine={session.engine} style={style} thumbnail={session.images.thumbnail} />
          <Inspector engine={session.engine} item={item} modelOptions={session.images.modelOptions} />
          <Shortcuts engine={session.engine} />
        </>
      )}
      <output hidden={!notice}>{notice}</output>
      {warning && (
        <div id="saveWarning" role="alert">
          {warning}
        </div>
      )}
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
