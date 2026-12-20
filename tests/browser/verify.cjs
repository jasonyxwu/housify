const { chromium } = require('playwright')
;(async () => {
  const b = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
  try {
    const p = await b.newPage()
    p.on('pageerror', console.error)
    p.on('console', (m) => {
      if (m.type() === 'error') console.log(m.text().slice(0, 200))
    })
    for (const id of ['wedge', 'peak', 'studio']) {
      await p.goto('http://localhost:5173/?layout=' + id)
      await p.hover('#categories [title=Lighting]')
      await p.click('[title="Add Floor lamp"]', { timeout: 5000 })
      await p.locator('#edit input[type=range] >> nth=0').fill('1.54')
      console.log(
        id,
        await p.locator('#edit span').first().innerText(),
        await p.locator('#items button').count(),
      )
      for (const value of ['1', '2', '3', '4', '0']) {
        await p.selectOption('[title="Building style"]', value)
        await p.waitForTimeout(120)
      }
      await p.selectOption('[title="Background"]', '#000000')
      await p.click('#lights')
      await p.waitForSelector('#sun:visible')
      await p.click('#walls')
      await p.waitForSelector('#sun', { state: 'hidden' })
      await p.locator('#visibility input[type=range]').fill('16')
      await p.selectOption('[title="Background"]', 'Auto')
      await p.waitForTimeout(400)
    }
  } finally {
    await b.close()
  }
})()
