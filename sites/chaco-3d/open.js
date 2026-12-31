// Load the same viewer in the guide only on request.
;(function(){
 const host=document.getElementById('chaco-explorer')
 const button=host.querySelector('button')
 button.onclick=async()=>{
  button.disabled=true
  button.textContent='Loading Chaco terrain…'
  try{
   const response=await fetch('chaco-3d/index.html')
   if(!response.ok)throw Error(response.status)
   const page=new DOMParser().parseFromString(await response.text(),'text/html')
   const root=host.attachShadow({mode:'open'})
   const style=page.querySelector('style')
   style.textContent=style.textContent.replace(/\bbody\b/g,':host')+' :host{display:block}header{height:auto;min-height:64px;padding:10px} :host(:fullscreen){overflow:auto}'
   page.querySelectorAll('script').forEach(el=>el.remove())
   root.append(style,...page.body.children)
   host.focus({preventScroll:true})
   for(const name of ['land','chaco-data','chaco-app'])await new Promise((ok,fail)=>{
    const el=document.createElement('script')
    el.onload=ok;el.onerror=fail;el.src='chaco-3d/'+name+'.js';document.head.append(el)
   })
  }catch(e){
   const p=document.createElement('p')
   p.textContent='Could not load terrain here. Use the standalone links above.'
   ;(host.shadowRoot||host).replaceChildren(p)
  }
 }
})()
