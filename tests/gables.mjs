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
  const walk = (forward, right, metres) =>
    page.evaluate(
      ([f, r, d]) => {
        window.walkStudy.walk(f, r, d / 2.1)
        window.walkStudy.pose()
        return window.walkStudy.diagnostics().position
      },
      [forward, right, metres],
    )
  // The framed divider blocks the direct path, and the stairs work both ways.
  await walk(0, -1, 1)
  const blocked = await walk(1, 0, 6)
  assert.ok(blocked[2] > 0 && blocked[1] < 0.7)
  await walk(-1, 0, 2.5)
  await walk(0, 1, 2)
  const midpoint = await walk(1, 0, 1.8)
  assert.ok(midpoint[1] > 0.7 && midpoint[1] < 1.55)
  const upper = await walk(1, 0, 2)
  assert.ok(upper[1] > 1.6 && upper[2] < 0)
  await shot('landing')
  const lower = await walk(-1, 0, 4)
  assert.ok(lower[1] < 0.7)
  await walk(1, 0, 4)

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
  // The door only opens from the sidewalk, not from across Indiana Avenue.
  await page.keyboard.press('e')
  await panel.waitFor({ state: 'hidden' })
  await page.evaluate(() => window.walkStudy.jump(-27, 63.6, 270, 9))
  await page.waitForTimeout(500)
  await page.keyboard.press('e')
  await page.waitForTimeout(800)
  assert.equal(await panel.isVisible(), false)
  await page.evaluate(() => window.walkStudy.jump(-33.4, 63.6, 270, 9))
  await page.waitForTimeout(500)
  await page.keyboard.press('e')
  await panel.waitFor()
  await page.keyboard.press('e')
  await panel.waitFor({ state: 'hidden' })
  await page.evaluate(() => window.walkStudy.jump(-29, 58, 229, 18))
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
