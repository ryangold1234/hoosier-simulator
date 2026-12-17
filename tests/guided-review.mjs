// Run with both review servers started. Stub only the expensive renderer to
// exercise the injected controller independently from the real scene captures.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
try {
  for (const [port,total] of [[4300,16],[4301,7]]) {
    const page=await browser.newPage()
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.route('**/*',route=>route.request().resourceType()==='document'?route.continue():route.abort())
    await page.addInitScript(()=>{
      window.walkStudy={
        diagnostics:()=>({time:document.querySelector('#dayTime').value}),
        jump:(...args)=>window.lastPose=args,enterHodge(){},hodge:()=>true,
        roomPose:(...args)=>window.lastPose=args,
      }
    })
    await page.goto('http://127.0.0.1:'+port+'/')
    const ui=page.locator('aside').filter({has:page.locator('summary')})
    await ui.locator('select option').last().waitFor({state:'attached'})
    assert.equal(await ui.locator('select option').count(),total)
    await ui.locator('#light').click()
    page.once('dialog',d=>d.accept('Check sign'))
    await ui.locator('#flag').click()
    for(let i=1;i<total;i++)await ui.locator('#next').click()
    assert.equal(new URL(page.url()).hash,'#'+total)
    await ui.locator('#retry').click()
    assert.equal(await ui.locator('p').textContent(),'Recheck · Check sign')
    assert.equal(await page.locator('#dayTime').inputValue(),'night')
    await ui.locator('#pass').click()
    assert(await ui.locator('#retry').isDisabled())
    const download=page.waitForEvent('download')
    await ui.locator('#export').click()
    assert.match((await download).suggestedFilename(),/review.json$/)
    assert.deepEqual(errors,[])
    console.log(port,total,'stops and report passed')
    await page.close()
  }
} finally { await browser.close() }
