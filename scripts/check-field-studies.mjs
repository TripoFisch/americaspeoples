// Run from the atlas root after packaging. Optional argument is the published atlas origin.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {createStaticServer} from './static-server.mjs'
import {createHash} from 'node:crypto'

const dir='dist/sites/field-studies/'
const source=fs.readFileSync(dir+'data.js','utf8')
assert(!/(?:file:\/\/|My Drive|Private album|[A-Z]:\\\\Users)/i.test(source))
const {catalog,photos,models}=JSON.parse(source.slice('window.guide='.length))
assert.equal(catalog.length,23)
for (const s of catalog) {
  for (const v of s.views.concat(s.sections||[])) for (const id of v[3]) assert(photos[id])
  for (const k in s.layers) assert(models[k])
}
const hash=b=>createHash('sha256').update(b).digest('hex')
for (const name of fs.readdirSync(dir)) assert.equal(hash(fs.readFileSync(dir+name)),hash(fs.readFileSync('sites/field-studies/'+name)))
const slugs=fs.readdirSync('dist/sites').filter(f=>f.endsWith('.html')&&fs.readFileSync('dist/sites/'+f,'utf8').includes('class="field-studies"'))
assert.equal(slugs.length,17)
let server,origin=process.argv[2]
if(!origin){
 server=createStaticServer('dist')
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
 origin='http://127.0.0.1:'+server.address().port
}
const browser=await chromium.launch({channel:process.env.BROWSER_PATH?undefined:'msedge',executablePath:process.env.BROWSER_PATH,args:['--enable-unsafe-swiftshader','--disable-extensions','--no-first-run']})
try{
 const page=await browser.newPage({viewport:{width:1210,height:785}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',e=>{if(e.type()==='error'&&!e.text().includes('favicon'))errors.push(e.text().slice(0,180))})
 const base=origin+'/sites/field-studies/index.html'
 await page.goto(base)
 await page.waitForFunction(()=>document.body.dataset.layer==='lowry1170',null,{timeout:90000})
 await page.evaluate(async()=>{for(const [url] of Object.values(window.guide.photos)){const im=new Image();im.src=url;await im.decode()}})
 console.log('Photos decoded',Object.keys(photos).length)
 for(const slug of slugs){
   const response=await page.request.get(origin+'/sites/'+slug)
   assert(response.ok()&&(await response.text()).includes('class="field-studies"'),slug)
 }
 console.log('Guide links',slugs.length)
 for(const [i,s] of catalog.entries()){
   await page.selectOption('#places',String(i))
   for(const [j,key] of Object.keys(s.layers).entries()){
     if(j)await page.locator('#bar button').nth(j).click()
     await page.waitForFunction(k=>document.body.dataset.layer===k,key,{timeout:90000})
     await page.locator('#photos img').evaluateAll(xs=>Promise.all(xs.map(x=>x.decode())))
   }
   console.log('OK',s.title)
 }
 assert.deepEqual(errors,[])
} finally { await browser.close(); if(server)server.close() }
