// From the atlas root, optionally pass the public atlas origin.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { createStaticServer } from './static-server.mjs'

const ids = ['white-sands','olduvai','gobekli','catalhoyuk','pompeii']
const names = ["human-family","hadar-oldowan","gobekli-catalhoyuk-anatolia","gobekli-catalhoyuk-anatolia","pompeii-rome-ostia"].map(a=>'world-'+a+'.html')
const expected = {'index.html':ids,[names[0]]:ids.slice(0,2),[names[1]]:[ids[1]],[names[2]]:ids.slice(2,4),[names[4]]:[ids[4]]}
const dir = 'sites/landmarks/'
const files = fs.readdirSync(dir,{recursive:true}).filter(f=>fs.statSync(dir+f).isFile())
assert.equal(files.length,46)
for (const f of files) {
  const data = fs.readFileSync(dir+f)
  assert.ok(data.equals(fs.readFileSync('dist/'+dir+f)),f)
  if (f.endsWith('.js')||f.endsWith('.html')) assert.doesNotMatch(data.toString(),/file:\/\/|local-studies\/|My Drive|[A-Z]:\\Users/i)
}
let server, origin = process.argv[2]
if (!origin) {
  server=createStaticServer('dist')
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
  origin='http://127.0.0.1:'+server.address().port
}
const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader','--disable-extensions']})
try {
  const p=await browser.newPage({viewport:{width:1536,height:906},deviceScaleFactor:.8})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('favicon'))errors.push(m.text().slice(0,180))})
  const url=origin+'/sites/landmarks/index.html'
  for(const [name,keys] of Object.entries(expected)) {
    const res=await p.request.get(origin+'/sites/'+name)
    assert.ok(res.ok(),name)
    const body=await res.text()
    assert.equal(body.match(/class="landmarks"/g)?.length,1,name)
    for(const key of keys)assert.ok(body.includes('href="landmarks/index.html#'+key+'"'),name+' '+key)
  }
  console.log('Verified',Object.keys(expected).length,'guide and index pages')
  for(const f of files.filter(f=>!f.endsWith('.html'))) {
    const res=await p.request.get(origin+'/'+dir+f.replaceAll('\\','/'))
    assert.ok(res.ok()&&(await res.body()).equals(fs.readFileSync(dir+f)),f)
  }
  console.log('All scripts, credits and 37 public images match the approved release')
  const action=async (id,v)=>p.locator(id).evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event('input'))},v)
  for(const [idx,id] of ids.entries()){
    await p.goto(origin+'/sites/'+names[idx],{waitUntil:'domcontentloaded'})
    await p.locator('p.landmarks a[href$="#'+id+'"]').click()
    await p.locator('body[data-site='+id+']').waitFor({timeout:30000})
    assert.equal(p.url(),url+'#'+id)
    assert.equal(await p.locator('#article').getAttribute('href'),'../'+names[idx])
    assert.equal(await p.locator('#refs .paper').count(),3)
    await p.click('#light');await action('#angle',112);await p.click('#light')
    await p.click('#past')
    const n=await p.locator('#view option').count()
    assert.equal(n,[6,5,6,5,7][idx])
    for(let k=0;k<n;k++){
      await p.selectOption('#view',String(k))
      if(await p.isVisible('#roof')){await p.click('#roof');await p.click('#roof')}
      await action('#slider',await p.locator('#slider').getAttribute('max'))
      await action('#slider',0)
    }
    await p.selectOption('#view','0')
    await p.click('#today')
    await p.click('#region');await action('#slider',4);await p.click('#home');await p.click('#region')
    const total=await p.locator('#gallery button').count()
    assert.equal(total,[6,6,8,8,9][idx])
    for(let j=0;j<total;j++){
      await p.locator('#gallery button').nth(j).click()
      await p.locator('dialog img').evaluate(img=>img.decode())
      await p.locator('dialog img').click()
      assert.ok(await p.locator('#credit a').count())
      await p.keyboard.press('Escape')
    }
    await p.setViewportSize({width:412,height:850})
    await p.waitForTimeout(200)
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
    await p.setViewportSize({width:1536,height:906})
    await p.click('#article')
    await p.waitForURL(origin+'/sites/'+names[idx])
    console.log('PASS',id,n,'stops',total,'images and article return')
  }
  assert.deepEqual(errors,[])
}finally{await browser.close();server?.close()}
