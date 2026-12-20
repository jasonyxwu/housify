const { chromium } = require('playwright')
;(async () => {
  const b = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
  try {
    const p = await b.newPage({ viewport: { width: 1240, height: 800 }, deviceScaleFactor: 0.5 })
    p.on('pageerror', console.error)
    await p.goto('http://localhost:5173')
    await p.getByLabel('Apartment view').selectOption('0')
    await p.getByTitle('Top view', { exact: true }).click()
    await p.hover('#categories [title=Seating]')
    await p.click('#items button')
    await p.mouse.click(610, 155)
    await p.locator('#edit').waitFor({ state: 'hidden', timeout: 3000 })
    for (const name of ['Bedroom', 'Living room']) {
      await p.waitForTimeout(800)
      await p.screenshot({ path: 'test-results/' + name + '.jpg' })
      await p.getByRole('button', { name: 'Go to ' + name }).click({ timeout: 3500 })
    }
    await p.getByLabel('Apartment view').selectOption('all')
    if (await p.locator('.roomLink').count()) throw Error('Arrow in overview')
    await p.click('[title=undo]')
  } finally {
    await b.close()
  }
})()
