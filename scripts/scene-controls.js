// Shared controls for the Three.js studies. Each viewer keeps its own opening position.
import {Spherical, Vector3} from 'three'
export function viewTools({canvas,cam,orbit,home,redraw,labels,turnable=()=>true,limited=()=>false}){
 const parent=canvas.parentElement
 const make=(tag,cls,text='')=>{const el=document.createElement(tag);el.className=cls;el.textContent=text;return el}
 const style=make('style','',`
 .pm-tools{position:absolute;right:12px;bottom:54px;display:flex;flex-direction:column;gap:5px;align-items:flex-end;z-index:6;pointer-events:none;font:600 13px/1.35 system-ui}
 .pm-tools button,.pm-panel{pointer-events:auto}
 .pm-tools button{background:#173833;color:#fff;border:1px solid #f8edcd;border-radius:7px;min-width:34px;min-height:35px;padding:7px 10px;font:600 13px/1.35 system-ui;cursor:pointer}
 .pm-tools button:hover,.pm-tools button[aria-pressed=true]{color:#172f2c;background:#ffdb91}
 .pm-panel,.pm-side{color:#fff;background:#122f2cf7;border:1px solid #fff9dfad;border-radius:10px;box-shadow:0 4px 24px #122b2955;padding:10px}
 .pm-side{padding:6px 10px;font-size:12px;max-width:230px}
 .pm-tools [hidden]{display:none!important}
 .pm-panel{display:grid;gap:6px;grid-template-columns:repeat(3,minmax(0,1fr));width:min(260px,80vw)}
 #foot,footer span{background:#16352feb!important;color:#fff!important;text-shadow:none!important} .pm-panel span{grid-column:1/-1;color:#f7edce;font:12px/1.45 system-ui}
 .pm-tools button:focus-visible,button:focus-visible,canvas:focus-visible,select:focus-visible{outline:3px solid #efad49;outline-offset:2px;box-shadow:0 0 0 5px #142b29}
 #pin button,#pins button{background:#153632f5!important;color:#fff!important;border:1px solid #fff1cd!important;text-shadow:none!important}
 #pin button:hover,#pins button:hover{background:#f6d78c!important;color:#152e28!important}
 canvas{touch-action:none;cursor:grab}canvas:active{cursor:grabbing}
 @media(max-width:950px){.pm-hint{display:none}#tools ~ .pm-tools{bottom:100px}} @media(max-width:650px){.pm-tools{right:7px;bottom:36px}.pm-side{max-width:166px}.pm-panel{max-height:214px;overflow:auto}.pm-tools button{padding:5px 6px;font-size:12px}}
 `)
 parent.append(style)
 const sun=parent.querySelector('#sunbox')
 if(sun)sun.style.bottom='104px'
 canvas.tabIndex=0
 const compass=make('div','pm-hint')
 compass.style.cssText='color:#fff;background:#16352fe8;font:600 12px system-ui;position:absolute;left:12px;bottom:51px;padding:6px 9px;pointer-events:none;border-radius:5px;z-index:4;max-width:50%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap'
 parent.append(compass)
 let timer
 const info=()=>{
 const root=canvas.getRootNode(),sel=root.querySelector('#views,#view')
 const txt=root.querySelector('#view')?root.querySelector('aside h2')?.textContent||sel?.selectedOptions?.[0]?.textContent:sel?.selectedOptions?.[0]?.textContent
 const m=cam.position.distanceTo(orbit.target)
 const text=(txt?txt+'  ·  ':'')+(m>1000?(m/1000).toFixed(1)+' km':m.toFixed(m<10?1:0)+' m')+' to center'
 if(compass.textContent!==text)compass.textContent=text
 compass.hidden=canvas.clientWidth<680||!root.querySelector('#cutnote')?.hidden&&!!root.querySelector('#cutnote')
 clearTimeout(timer);timer=setTimeout(()=>compass.hidden=true,2300)
 }
 orbit.addEventListener('change',info)
 compass.hidden=true
 canvas.setAttribute('aria-label','3D view. Drag to orbit or use the arrow keys. Plus and minus zoom. R returns to the overview.')
 const tools=make('div','pm-tools'),note=make('div','pm-side','Beyond the captured face · R to return'),panel=make('div','pm-panel')
 const launch=make('button','','View controls')
 launch.setAttribute('aria-expanded','false');panel.hidden=note.hidden=true
 tools.append(note,panel,launch);parent.append(tools)
 let spin=false,last=0,frame=0
 function button(name,t,fn){
 const b=make('button','',name);b.title=t;b.setAttribute('aria-label',t);b.onclick=fn;panel.append(b);return b
 }
 function stop(){cancelAnimationFrame(frame);spin=false;play.textContent='Spin';play.setAttribute('aria-pressed','false')}
 function setOpen(on){panel.hidden=!on;launch.setAttribute('aria-expanded',String(on));launch.textContent=on?'Close controls':'View controls';note.hidden=on||!limited()}
 launch.onclick=()=>setOpen(panel.hidden)
 function move(theta,phi,zoom=1){
 if(!turnable())home()
 const p=new Spherical().setFromVector3(cam.position.clone().sub(orbit.target))
 p.theta+=theta;p.phi=Math.max(.018,Math.min(orbit.maxPolarAngle,p.phi+phi))
 p.radius=Math.min(orbit.maxDistance,Math.max(orbit.minDistance,p.radius*zoom))
 cam.position.copy(orbit.target).add(new Vector3().setFromSpherical(p))
 orbit.update()
 }
 const acts={ArrowLeft:()=>move(-.23,0),ArrowRight:()=>move(.23,0),ArrowUp:()=>move(0,-.17),ArrowDown:()=>move(0,.17),'+':()=>move(0,0,.79),'-':()=>move(0,0,1.26),r:()=>{stop();home()},l:labels}
 button('Left','Rotate left',acts.ArrowLeft);button('Higher','Raise camera',acts.ArrowUp);button('Right','Rotate right',acts.ArrowRight)
 button('−','Zoom out',acts['-']);button('Lower','Lower camera',acts.ArrowDown);button('+','Zoom in',acts['+'])
 function animate(now){
 if(!canvas.isConnected){stop();return}if(!spin)return;if(!turnable()){home();stop();return}
 if(now-last>=33){move(Math.min(68,now-last)*.00022,0);last=now}
 frame=requestAnimationFrame(animate)
 }
 const play=button('Spin','Start or stop rotation',()=>{if(spin)return stop();if(!turnable())home();spin=true;play.textContent='Stop';play.setAttribute('aria-pressed','true');last=performance.now();frame=requestAnimationFrame(animate)})
 button('Overview','Return to overview',acts.r)
 const labelButton=button('Labels','Toggle labels',acts.l)
 const sync=()=>{const x=!!parent.querySelector('#labels[hidden]');if(labelButton.hidden!==x)labelButton.hidden=x}
 sync();new MutationObserver(sync).observe(parent,{subtree:true,attributes:true,attributeFilter:['hidden']})
 panel.append(make('span','','Drag to rotate · Right-drag to pan · Scroll to zoom · R for overview · L for labels'))
 canvas.addEventListener('keydown',e=>{
 const key=e.key==='='?'+':e.key.length===1?e.key.toLowerCase():e.key
 if(!e.ctrlKey&&!e.altKey&&!e.metaKey&&acts[key]){e.preventDefault();stop();acts[key]()}
 })
 canvas.addEventListener('pointerdown',()=>{canvas.focus({preventScroll:true});stop();setOpen(false)})
 canvas.addEventListener('wheel',stop,{passive:true})
 const root=parent.getRootNode()
 root.addEventListener('change',stop)
 window.addEventListener('hashchange',stop)
 root.addEventListener('click',e=>{if(e.isTrusted&&!tools.contains(e.target)){stop();setOpen(false)}})
 root.addEventListener('keydown',e=>{
 if(e.key==='Escape'){stop();setOpen(false)}
 if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&e.target!==canvas&&!e.target.matches('select,input,textarea')&&!root.querySelector('dialog[open]')&&e.key.toLowerCase()==='r'){stop();home()}
 })
 orbit.rotateSpeed=.72;orbit.zoomSpeed=.83;orbit.panSpeed=.87
 orbit.addEventListener('change',()=>{const hidden=!panel.hidden||!limited();if(note.hidden!==hidden)note.hidden=hidden})
 orbit.addEventListener('end',redraw)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 return {stop}
}
