// Run after packaging. Supply the atlas origin as an optional argument for public smoke checks.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {createStaticServer} from './static-server.mjs'
const server=process.argv[2]?null:createStaticServer('dist')
if(server)await new Promise(r=>server.listen(0,'127.0.0.1',r))
const origin=process.argv[2]||'http://127.0.0.1:'+server.address().port
const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader','--disable-extensions']})
try{
 const page=await browser.newPage({viewport:{width:1440,height:920},deviceScaleFactor:.75})
 const errors=[]
 page.on('pageerror',err=>errors.push(err.message))
 page.on('console',msg=>{
   if(msg.type()==='error'&&!/favicon.ico|cloudflareinsights/.test(msg.location().url))errors.push(msg.text().slice(0,150))
 })
 const enter=slug=>page.goto(origin+'/sites/'+slug,{waitUntil:'domcontentloaded'})
 const click=selector=>page.locator(selector).click()
 const check=async()=>{
   const panel=page.locator('.pm-panel')
   await click('.pm-tools > button')
   const press=async name=>panel.getByRole('button',{name,exact:true}).click()
   await press('Rotate left')
   for(const name of ['Rotate right','Raise camera','Lower camera','Zoom in','Zoom out'])await press(name)
   const spin=panel.getByRole('button',{name:'Start or stop rotation'})
   await spin.click()
   assert.equal(await spin.getAttribute('aria-pressed'),'true')
   await page.waitForTimeout(220)
   await spin.click()
   assert.equal(await spin.getAttribute('aria-pressed'),'false')
   const labels=panel.getByRole('button',{name:'Toggle labels'})
   if(await labels.isVisible()){await labels.click();await labels.click()}
   await press('Return to overview')
   if(await panel.isVisible())await click('.pm-tools > button')
   const scene=page.locator('canvas').first()
   for(const key of ['ArrowRight','ArrowDown','-','=','r'])await scene.press(key)
   await page.setViewportSize({width:390,height:844})
   await page.waitForTimeout(140)
   assert(await page.evaluate(()=>{
     const button=document.querySelector('.pm-tools > button'),b=button.getBoundingClientRect()
     return b.right<=innerWidth+1&&document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)===button
   }),'The mobile view control must remain reachable')
   await page.setViewportSize({width:1440,height:920})
 }
 for(const [slug,ready] of [['field-studies/index.html#hadrian','body[data-layer="hadrian"]'],['chaco-3d/index.html','body[data-ready="yes"]'],['deep-time/index.html#denisova','body[data-site="denisova"]'],['landmarks/index.html#pompeii','body[data-site="pompeii"]'],['four-corners-3d/index.html','body[data-site="area0"]']]){
  await enter(slug)
  await page.waitForSelector(ready,{timeout:90000})
  await check()
  console.log('Controls passed',slug)
 }
 const pages=['index','four-corners','cortez-area','chaco','chaco-culture','salmon','aztec','lowry','sand-canyon','castle-rock','canyons-of-the-ancients','hovenweep','hovenweep-castle','mesa-verde','canyon-de-chelly']
 for(const slug of pages){
   const res=await page.request.get(origin+'/sites/'+slug+'.html')
   const body=await res.text()
   assert.ok(res.ok()&&body.includes('four-corners-3d/index.html'),slug)
 }
 for(const id of ['square','palace','balcony']){
  await enter('four-corners-3d/index.html#'+id)
  await page.waitForSelector('body[data-site="'+id+'"]')
  await click('#related button:first-child')
  await page.waitForSelector('body[data-asset$="photogrammetry"]',{timeout:60000})
  await check()
  console.log('Scan passed',id)
 }
 assert.deepEqual(errors,[])
}finally{await browser.close();server?.close()}
