import {chromium} from 'playwright'
import {createStaticServer} from './static-server.mjs'
import {strict as assert} from 'node:assert'
import fs from 'node:fs'
let origin=process.argv[2],server
if(!origin){
 server=createStaticServer('dist')
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
 origin='http://127.0.0.1:'+server.address().port
}
const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader','--disable-extensions']})
try{
 const page=await browser.newPage({viewport:{width:1540,height:960}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error'&&!m.text().includes('favicon'))errors.push(m.text().slice(0,200))})
 await page.goto(origin+'/sites/chaco.html#roads')
 await page.locator('#chaco-explorer button').first().click()
 const root=page.locator('#chaco-explorer')
 await page.waitForSelector('#chaco-explorer[data-ready=yes]',{timeout:95000})
 assert.equal(await root.locator('#view').inputValue(),'0')
 const height=await root.locator('#height').innerText()
 await root.locator('#km').evaluate(e=>{e.value=470;e.dispatchEvent(new Event('input'))})
 assert.notEqual(await root.locator('#height').innerText(),height)
 const select=root.locator('#view')
 assert.equal(await select.locator('option').count(),30)
 for(let i=0;i<30;i++){
  await select.selectOption(String(i))
  await root.locator('#photos img').evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())))
 }
 await select.selectOption('3')
 await root.locator('#then').click()
 await root.locator('#roof').click()
 await root.locator('#now').click()
 await select.selectOption('18')
 await root.locator('#photos button').last().click()
 await root.locator('dialog[open] img').evaluate(e=>e.decode())
 await root.locator('#close').click()
 console.log('Guide, roads, 30 views, reconstruction, roof and panel passed')
 await page.goto(origin+'/sites/chaco-3d/index.html')
 await page.waitForSelector('body[data-ready=yes]',{timeout:95000})
 assert.equal(await page.locator('#view').inputValue(),'2')
 for(const name of ['land.js','chaco-app.js','chaco-data.js','open.js',...fs.readdirSync('sites/chaco-3d/photos').map(x=>'photos/'+x)]){
  const res=await page.request.get(origin+'/sites/chaco-3d/'+name)
  assert.ok(res.ok()&&(await res.body()).equals(fs.readFileSync('sites/chaco-3d/'+name)),name)
 }
 console.log('Pueblo Bonito, four scripts and 44 photographs passed')
 assert.deepEqual(errors,[])
}finally{await browser.close();server?.close()}
