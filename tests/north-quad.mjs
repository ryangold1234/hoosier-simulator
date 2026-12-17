import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM,
  args: ['--enable-unsafe-swiftshader'],
})
const folder = 'reports/' + (process.argv[2] || 'north')
await mkdir(folder, { recursive: true })
try {
  const page = await browser.newPage({ viewport: { width: 900, height: 534 }, reducedMotion: 'reduce' })
  page.setDefaultTimeout(480000)
  const errors = []
  page.on('pageerror', (e) => {
    errors.push(e.message)
    console.error(e.message)
  })
  await page.goto((process.env.BASE_URL || 'http://localhost:4241/') + '?study&gpu=gl')
  await page.waitForFunction(() => !!window.walkStudy)
  for (const [name, pose] of Object.entries({
    prebys: [654, -755, 122, 8],
    ...(process.argv[2]==='after' ? { entrance:[648,-732,90,12], hall:[681,-724,45,6] } : {}),
    garage: [660, -747, 229, 10],
    bridge: [660, -592, 0, 6],
    hodge: [720, -551, 345, 13],
    plant: [614, -762, 300, 15],
    chilled: [300, -962, 145, 8],
    rail: [658, -748, 0, 6],
  })) {
    if(process.env.ONLY && !process.env.ONLY.split(',').includes(name))continue
    if(name==='hall'){
      const distances = await page.evaluate(()=>{
        const g=window.walkStudy
        g.jump(657,-724,90,0)
        return [[1,0,27],[0,-1,5],[0,1,5],[-1,0,27]].map(([f,r,d])=>g.walk(f,r,d/6.48)*4)
      })
      for (const [i,d] of [27,5,5,27].entries()) assert(Math.abs(distances[i]-d)<.01,'Prebys walk '+distances)
    }
    await page.evaluate((p) => window.walkStudy.jump(...p), pose)
    for (const time of ['afternoon', 'night']) {
      await page.evaluate((t) => {
        const d = document.querySelector('#dayTime')
        d.value = t
        d.dispatchEvent(new Event('change'))
      }, time)
      await page.waitForTimeout(1600)
      await page.screenshot({ path: folder + '/' + name + '-' + time + '.jpg', quality: 93 })
      console.log(name, time, await page.evaluate(() => window.walkStudy.diagnostics().position))
    }
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
