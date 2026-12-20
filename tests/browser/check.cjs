require('node:fs').mkdirSync('test-results', { recursive: true })
const { chromium } = require('playwright')
;(async () => {
  const b = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
  try {
    const p = await b.newPage({ viewport: { width: 1240, height: 800 } })
    p.on('pageerror', console.error)
    p.on('console', (m) => {
      if (m.type() === 'error') console.log(m.text())
    })
    await p.goto('http://localhost:5173')
    await p.waitForTimeout(2500)
    await p.screenshot({ path: 'test-results/preview.jpg' })
    await p.hover('#categories [title=Seating]')
    await p.click('#items button', { timeout: 4000 })
    await p.click('[title=rotate]', { timeout: 3000 })
    await p.click('[title=undo]')
    await p.click('#lights')
    await p.click('footer button:nth-child(2)')
    const d = p.waitForEvent('download', { timeout: 10000 })
    await p.click('#capture')
    console.log((await d).suggestedFilename())
  } finally {
    await b.close()
  }
})()
