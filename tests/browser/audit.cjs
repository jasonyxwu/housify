const { chromium } = require('playwright')
;(async () => {
  const b = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
  try {
    const p = await b.newPage()
    p.on('pageerror', console.error)
    await p.addInitScript(() => {
      window.shifts = []
      new PerformanceObserver((l) =>
        l.getEntries().forEach((e) => {
          if (!e.hadRecentInput) shifts.push(e.value)
        }),
      ).observe({ type: 'layout-shift', buffered: true })
    })
    await p.route('**/*.woff2*', async (r) => {
      await new Promise((f) => setTimeout(f, 500))
      await r.continue()
    })
    await p.goto('http://localhost:5173')
    await p.waitForSelector('#categories button', { timeout: 6000 })
    await p.waitForTimeout(1000)
    console.log(await p.evaluate(() => [shifts, document.fonts.check('800 15px "Nunito Variable"')]))
    await p.click('#collisionToggle')
    await p.hover('#categories [title=Decor]')
    await p.click('#items button[data-type=vase]')
    await p.click('[title=duplicate]')
    console.log(await p.evaluate(() => JSON.parse(localStorage.getItem('clay-cottage-v1')).slice(-2)))
    for (const width of [1280, 1080, 768, 390]) {
      await p.setViewportSize({ width, height: 800 })
      console.log(
        width,
        await p.evaluate(() =>
          ['.layoutPicker', '#history', '#styles', '#tools', 'aside', '#edit', 'footer'].map((s) => {
            const r = document.querySelector(s).getBoundingClientRect()
            return [s, Math.round(r.left), Math.round(r.right), Math.round(r.top), Math.round(r.bottom)]
          }),
        ),
      )
    }
  } finally {
    await b.close()
  }
})()
