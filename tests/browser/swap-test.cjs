require('node:fs').mkdirSync('test-results', { recursive: true })
const { chromium } = require('playwright'),
  assert = require('node:assert/strict')
;(async () => {
  const b = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
  try {
    const p = await b.newPage()
    p.setDefaultTimeout(5000)
    p.on('pageerror', console.error)
    const read = () => p.evaluate(() => JSON.parse(localStorage.getItem('clay-cottage-v1')))
    await p.goto('http://localhost:5173')
    await p.waitForSelector('#categories button')
    await p.keyboard.press('n')
    const original = (await read())[0]
    await p.click('.variants button:nth-child(2)')
    assert.deepEqual((await read())[0], { ...original, variant: 1 })
    await p.keyboard.press('m')
    assert.equal((await read())[0].variant, 2)
    await p.keyboard.press('Control+z')
    assert.equal((await read())[0].variant, 1)
    await p.reload()
    await p.waitForSelector('#categories button')
    await p.keyboard.press('n')
    assert.equal(await p.getAttribute('.variants button:nth-child(2)', 'aria-pressed'), 'true')
    await p.screenshot({ path: 'test-results/models-preview.jpg' })
    await p.keyboard.press('n')
    await p.keyboard.press('n')
    await p.keyboard.press('m')
    assert.equal((await read())[2].variant, 1)
    console.log('Sofa and chair swaps, transform preservation, history and reload passed')
  } finally {
    await b.close()
  }
})()
