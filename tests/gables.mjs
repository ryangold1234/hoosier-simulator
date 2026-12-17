import { chromium } from 'playwright'
import assert from 'node:assert/strict'

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM,
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 1280, height: 760 } })
  page.setDefaultTimeout(300000)
  const errors = []
  page.on('pageerror', (e) => {
    errors.push(e.message)
    console.error(e.message)
  })
  await page.goto((process.env.BASE_URL || 'http://localhost:4190/') + '?study&gpu=gl&place=GABLES')
  const panel = page.locator('#gablesMeal')
  const click = async (name) => {
    console.log(name)
    await panel.getByRole('button', { name }).click()
  }
  const shot = async (name) => {
    await page.waitForTimeout(900)
    await page.screenshot({ path: 'reports/' + name + '.jpg', quality: 94 })
  }
  const entry = () => page.evaluate(() => localStorage.getItem('bloomington.bucket.v1.gables'))
  await panel.waitFor()
  await shot('dining')
  for (const item of ['Becker Double Decker', 'Mendoza Burger']) {
    await click('Go to counter')
    assert.match(await panel.innerText(), /15\.95/)
    if (item.startsWith('Becker')) await shot('counter')
    await click(item)
    if (item.startsWith('Becker')) await shot('pickup')
    await click('Pick up tray')
    await click('Sit at booth')
    for (let i = 0; i < 4; i++) {
      await panel.getByText(i + ' of 4 bites').waitFor()
      if (item.startsWith('Becker')) {
        assert.equal(await entry(), null)
        if (i === 0 || i === 2) await shot('bite' + i)
      }
      await click('Take a bite')
    }
    await click('Stand up')
    assert.equal(await entry(), '1')
  }
  await page.keyboard.press('e')
  await panel.waitFor({ state: 'hidden' })
  await page.keyboard.press('e')
  await panel.waitFor()
  await panel.getByText('Go to counter').waitFor()
  await page.evaluate(() => window.walkStudy.jump(-21, 63.8, 270, 11))
  await page.waitForTimeout(4000)
  await shot('facade')
  await page.evaluate(() => {
    const time = document.querySelector('#dayTime')
    time.value = 'night'
    time.dispatchEvent(new Event('change'))
  })
  await shot('neon')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
