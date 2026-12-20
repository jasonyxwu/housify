require('node:fs').mkdirSync('test-results', { recursive: true })
const { chromium } = require('playwright'),
  assert = require('node:assert/strict')
;(async () => {
  const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
  try {
    const p = await browser.newPage()
    p.setDefaultTimeout(4000)
    p.on('pageerror', console.error)
    await p.goto('http://localhost:5173')
    await p.waitForSelector('#categories button')
    const press = (k) => p.keyboard.press(k)
    const read = () => p.evaluate(() => JSON.parse(localStorage.getItem('clay-cottage-v1')))
    const initial = (await read()).length
    await press('n')
    await p.selectOption('#edit .part select', 'Seat cushions')
    await p.click('[title=Cobalt]')
    await p.selectOption('#edit .part select', 'Left pillow')
    await p.click('[title=Tomato]')
    await p.screenshot({ path: 'test-results/inspector.jpg' })
    await press('ArrowRight')
    await press('r')
    await press('Shift+BracketRight')
    assert.equal(Math.round(((await read())[0].angle * 180) / Math.PI), 16)
    await press('Control+d')
    assert.equal((await read()).length, initial + 1)
    await press('Control+z')
    assert.equal((await read()).length, initial)
    await press('c')
    await press('b')
    await press('4')
    await press('?')
    assert(await p.isVisible('#keys'))
    await press('Escape')
    await p.reload()
    await p.waitForSelector('#categories button')
    await press('n')
    for (const [key, color] of [
      ['Seat cushions', '#315ac4'],
      ['Left pillow', '#de3732'],
    ]) {
      await p.selectOption('#edit .part select', key)
      assert.equal(await p.inputValue('#edit input[type=color]'), color)
    }
    console.log('Keyboard and color checks passed')
  } finally {
    await browser.close()
  }
})()
