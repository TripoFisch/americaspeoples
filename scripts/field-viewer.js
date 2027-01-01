import {viewTools} from './scene-controls.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
let water
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
const $=s=>document.querySelector(s),el=(type,t='')=>{let a=document.createElement(type);a.textContent=t;return a}
const button=(t,fn,node)=>{let b=el('button',t);b.onclick=fn;node.append(b);return b}
const link=(n,t,u)=>{let a=el('a',t);a.href=u;a.target='_blank';a.rel='noopener noreferrer';n.append(a)}
const {catalog,photos}=window.guide
const canvas=$('canvas'),scene=new T.Scene(),cam=new T.PerspectiveCamera(43,1,.05,6000)
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
renderer.setPixelRatio(Math.min(devicePixelRatio,1.65))
renderer.localClippingEnabled=true
const orbit=new OrbitControls(cam,canvas)
 let showMarkers=true
 orbit.maxPolarAngle=Math.PI*.493
const hemi=new T.HemisphereLight(0xfff7e6,0xffe3ce,1.83)
const sun=new T.DirectionalLight(0xfff6ec,2.05)
sun.position.set(-.61,1,.58)
scene.add(hemi,sun,sun.target)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
renderer.shadowMap.autoUpdate=false
sun.castShadow=true
sun.shadow.mapSize.set(2048,2048)
function shade(){
 const r=Math.min(3800,Math.max(9,orbit.target.distanceTo(cam.position)*1.24))
 sun.target.position.copy(orbit.target)
 sun.position.set(-.61,1,.58).multiplyScalar(r*2.3).add(orbit.target)
 Object.assign(sun.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:.1,far:r*6})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.normalBias=Math.min(.04,r*.00045)
 sun.shadow.bias=-.00068
 renderer.shadowMap.needsUpdate=true
}
const plane=new T.Plane(),solar={value:new T.Vector3()},glow={value:0}
let blocks,cityOn=true,site,layer,view,study,request=0,group,dome,cut=false,off=false,walk=false,loading=false
async function read(key){
 const response=await fetch(window.guide.models[key])
 if(!response.ok)throw Error('Could not load '+key+'. Please retry.')
 return response.arrayBuffer()
}
const vec=(p)=>new T.Vector3(...p)
function mesh(bytes,mat){
 const dv=new DataView(bytes),size=dv.getUint32(12,true),json=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,size)))
 const group=new T.Group()
 function acc(k,type,n){
  const a=json.accessors[k],start=28+size+json.bufferViews[a.bufferView].byteOffset
  return new type(bytes,start,a.count*n)
 }
 for(const prim of json.meshes[0].primitives){
  const g=new T.BufferGeometry(),data=prim.attributes
  g.setAttribute('position',new T.BufferAttribute(acc(data.POSITION,Float32Array,3),3))
  const rgb=acc(data.COLOR_0,Uint8Array,4),c=new Float32Array(rgb.length/4*3)
  for(let j=0;j<rgb.length/4;j++)for(let i=0;i<3;i++)c[3*j+i]=Math.pow(rgb[4*j+i]/255,2.24)
  g.setAttribute('color',new T.BufferAttribute(c,3))
  g.setIndex(new T.BufferAttribute(acc(prim.indices,Uint16Array,1),1))
  g.computeVertexNormals()
  group.add(new T.Mesh(g,mat))
 }
 return group
}
function material(){
 let m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.91})
 if(site===2){
   m.onBeforeCompile=s=>{
    s.uniforms.ray=solar;s.uniforms.glow=glow
    s.vertexShader='varying vec3 wp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwp = position;')
    s.fragmentShader='varying vec3 wp; uniform vec3 ray; uniform float glow;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
     vec2 pass=wp.xz+(43.0-wp.y)*ray.xz;
     float lit=(1.0-smoothstep(4.1,4.48,length(pass)))*step(length(wp.xz),22.15)*step(wp.y,42.99);
     outgoingLight*=mix(1.0,0.58,glow*(1.0-smoothstep(20.7,22.0,length(wp.xz))));
     outgoingLight+=glow*lit*diffuseColor.rgb*vec3(1.65,1.27,.74);
     #include <opaque_fragment>`)
   }
 }
 return m
}
function inscription(s,w,h,y,z){
 const c=el('canvas');c.width=2048;c.height=110
 const x=c.getContext('2d')
 x.fillStyle='#6e5130';x.font='78px Georgia';x.textAlign='center'
 x.fillText(s,1024,83,2000)
 const m=new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false})
 m.map.colorSpace=T.SRGBColorSpace
 const o=new T.Mesh(new T.PlaneGeometry(w,h),m)
 o.position.set(0,y,z);group.add(o)
}
function render(){
 if(!group)return
 const d=cam.position.distanceTo(orbit.target)
 cam.near=Math.max(.005,d*.0008);cam.far=Math.max(d*4,Math.min(orbit.maxDistance*2.5,Math.max(600,d*25)));cam.updateProjectionMatrix()
 renderer.render(scene,cam)
 const holder=$('#pins')
 holder.replaceChildren()
 if(!showMarkers)return
 const reverse=cam.position.clone().sub(orbit.target).dot(vec(study.views[0][1]).sub(vec(study.views[0][2])))<0
 if(reverse&&[5,16,17].includes(site))return
 if(view&&!walk&&study.views[view]?.[3].length){
   const ids=study.views[view][3]
   const b=button('+   Photograph',()=>photograph(ids[0]),holder)
   Object.assign(b.style,{left:'50%',bottom:'44px',background:'#965322',fontSize:'14px',padding:'7px 14px'})
 }
 if(view||walk||cut||canvas.clientWidth<540)return
 const taken=[]
 for(const [i,[text,,target]] of study.views.entries()){
   if(i===0||site===2&&i===7||site===3&&layer===1&&[4,9,14,15,18,19,20,21].includes(i))continue
   const v=vec(target).project(cam)
   const x=(v.x+1)*canvas.clientWidth/2,y=(1-v.y)*canvas.clientHeight/2-27
   if(v.z>1||v.z<0||y<85||y>canvas.clientHeight-65||x<74||x>canvas.clientWidth-74||taken.some(([u,w])=>Math.abs(u-x)<154&&Math.abs(w-y)<42))continue
   const b=button(text,()=>focus(i),holder)
   Object.assign(b.style,{left:x+'px',top:y+'px'})
   taken.push([x,y])
 }
}
function resize(){
 const w=canvas.clientWidth,h=canvas.clientHeight
 renderer.setSize(w,h,false)
 cam.aspect=w/h;cam.updateProjectionMatrix()
 render()
}
new ResizeObserver(resize).observe(canvas)
orbit.addEventListener('change',queueDraw)
 let pendingFrame=0
 function queueDraw(){if(!pendingFrame)pendingFrame=requestAnimationFrame(()=>{pendingFrame=0;render()})}
 canvas.addEventListener('pointercancel',()=>last=null)
 canvas.addEventListener('lostpointercapture',()=>last=null)
function update(){
 if(!group)return
 if(water&&$('#stage')){
 water.position.y=+$('#stage').value
 $('#level').textContent='Relative water level '+water.position.y.toFixed(2)+' m'
 }
 plane.setComponents(...(site===7?[0,-1,0,.39]:site===2?[-1,0,0,0]:[0,0,-1,-.01]))
 group.traverse(o=>{if(o.material){o.material.clippingPlanes=cut?[plane]:[];o.material.clipShadows=true}})
 shade()
 if(dome)dome.visible=!off
 if(blocks)blocks.visible=cityOn&&group.name!=='remains'
 if($('#context'))$('#context').hidden=group.name==='remains'
 if($('#disclaimer'))$('#disclaimer').hidden=group.name==='remains'||!cityOn
 sun.castShadow=!['shells','khufu'].includes(group.name)
 glow.value=site===2&&!off?1:0
 if($('#hour')){
   const time=+$('#hour').value
   const rad=Math.PI/180,h=(time-12)*15*rad,d=+$('#season').value*rad,l=41.9*rad
   const alt=Math.sin(l)*Math.sin(d)+Math.cos(l)*Math.cos(d)*Math.cos(h)
   const north=Math.cos(l)*Math.sin(d)-Math.sin(l)*Math.cos(d)*Math.cos(h)
   const east=-Math.cos(d)*Math.sin(h)
   solar.value.set(-east/Math.max(.02,alt),1,north/Math.max(.02,alt))
   if(alt<=0)glow.value=0
   if(view===7&&alt>0&&glow.value){
     // Intersect the central solar ray with the floor, cylindrical drum or hemisphere.
     let q=solar.value.clone().normalize().negate()
     const R=21.65,r=Math.sqrt(q.x*q.x+q.z*q.z)
     const dist=alt<Math.SQRT1_2?2*R*alt:Math.min(R/Math.max(.001,r),2*R/alt)
     const to=new T.Vector3(0,43.27,0).addScaledVector(q,dist)
     const pos=new T.Vector3(-q.x*13,alt>.8?13:8,-q.z*13)
     cam.position.copy(pos);orbit.target.copy(to);orbit.update()
   }
   $('#reading').textContent=Math.floor(time)+':'+String(Math.round((time%1)*60)).padStart(2,'0')+'  ·  '+(off?'Dome removed':alt<=0?'Sun below horizon':Math.round(Math.asin(alt)/rad)+'° elevation')
 }
 render()
}
function panel(){
 const e=$('#custom');e.replaceChildren()
 const toggle=(name,fn,initial)=>{let b=button(name,()=>{b.classList.toggle('on',fn());update()},e);b.classList.toggle('on',initial);return b}
 if(site===3){
  toggle('City context',()=>cityOn=!cityOn,cityOn).id='context'
  const note=el('div','Illustrative housing and wall circuit. Neither is a parcel survey. Both periods use the same backdrop.')
  note.id='disclaimer';note.style.fontSize='12px';e.append(note)
 }
 if(site===2)toggle('Lift dome',()=>off=!off,off).id='lift'
 if(site===11){
 const a=el('div')
 a.innerHTML='<label id="level" for="stage"></label><input id="stage" type="range" min="-1.4" max="1.25" step=".01"><small>Explore inundation at a uniform height. Illustrative levels, without flow modeling.</small>'
 e.append(a);$('#stage').oninput=update;$('#stage').value=[-.18,-1.12,.08][layer]??-.18
 }
 if([2,4,7].includes(site))toggle('Cutaway',()=>cut=!cut,cut).id='cut'
 if([1,2,4].includes(site))toggle('Look around',()=>{walk=!walk;orbit.enabled=!walk;return walk},walk).id='walk'
 if(site===2){
  const a=el('div')
  a.innerHTML='<label for="season">Sun through the oculus</label><select id="season" style="width:100%;margin:6px 0"><option value="23.44">Summer solstice</option><option value="0">Equinox</option><option value="-23.44">Winter solstice</option></select><output id="reading"></output><input type="range" min="6" max="18" step=".25" value="12" id="hour" aria-label="Local solar time"><div style="font-size:12px">Local solar time · approximate direct beam. The slider follows the beam. Select an interior view to explore freely.</div>'
  e.append(a);$('#season').onchange=$('#hour').oninput=()=>{if(off)$('#lift').click();if(view!==7)focus(7);update()}
 }
}
function photograph(id){
 const [src,name,owner,url,rights,license]=photos[id]
 const big=$('#large'),credit=$('#credit')
 big.className='';big.alt=name;big.src=src
 credit.replaceChildren()
 if(url)link(credit,name,url);else credit.append(name)
 credit.append(' · '+owner+' · ')
 if(license)link(credit,rights,license);else credit.append(rights)
 $('#frame').scrollTo(0,0);$('dialog').showModal()
}
$('#large').onclick=()=>$('#large').classList.toggle('zoom')
$('#close').onclick=()=>$('dialog').close()
function focus(i){
 view=i
 $('#views').value=i
 const [title,pos,target,imgs]=study.views[i]
 orbit.maxPolarAngle=site===2&&i!==0?Math.PI*.984:Math.PI*.493
 if(walk){walk=false;orbit.enabled=true;$('#walk')?.classList.remove('on')}
 if(site===2&&i===6&&!off)$('#lift').click()
 if(site===2&&[0,1,2,3,4,5,7].includes(i)&&off)$('#lift').click()
 let p=vec(pos),t=vec(target)
 orbit.target.copy(t);cam.position.copy(p)
 if(i===0&&[0,1,5,16,17].includes(site))cam.position.sub(t).multiplyScalar(1.19).add(t)
 if(i===0&&site===7)cam.position.sub(t).multiplyScalar(.78).add(t)
 if(i===0&&site===20){orbit.target.set(335,0,0);cam.position.set(-260,438,188)}
 if(i===0&&cam.aspect<1.24)cam.position.sub(orbit.target).multiplyScalar(Math.min(2.18,1.37/cam.aspect)).add(orbit.target)
 shade();orbit.update()
 if(site===2&&i===7)update()
 note()
 const holder=$('#photos')
 holder.replaceChildren()
 $('#pLabel').hidden=!imgs.length
 for(const id of imgs){
  const b=button('',()=>photograph(id),holder),img=el('img')
  img.src=photos[id][0];img.alt=photos[id][1];b.title=img.alt
  b.append(img,el('b','+'))
 }
 render()
}

// Representational stone surface. Keep the recorded scans and their UVs intact.
// Material samples use only the listed rectangle, in top-left normalized photo coordinates.
// The location filter prevents applying a monument-specific sample to the surrounding city.
const finishes={
 0:[8,[.013,.46,.052,.125],.55,'Lion Gate stone',[0,6,15]],
 1:[12,[.685,.27,.085,.23],1.75,'Sanctuary rock'],
 2:[9,[.43,.264,.112,.039],1.9,'Rotunda plaster',[0,0,28]],
 3:[2,[.728,.67,.017,.175],.41,'Olympieion marble',[623,248,76]],
 4:[5,[.416,.165,.081,.135],1.18,'Rock-cut church stone'],
 5:[4,[.212,.12,.027,.214],.62,'Fountain façade'],
 6:[28,[.094,.55,.185,.235],2.83,'Rampart stone'],
 7:[43,[.32,.245,.192,.052],2.8,'Lowry masonry'],
 8:[48,[.437,.658,.133,.035],2.25,'Excavated masonry',[-45,10,79]],
 9:[52,[.437,.487,.092,.09],1.91,'North Acropolis rubble',[26,-80,75]],
 10:[35,[.02,.535,.36,.132],9.2,'Pyramid core masonry'],
 13:['hovewall',[.102,.426,.357,.185],3.65,'Hovenweep masonry'],
 18:['atlas:tulum-corner-detail',[.07,.21,.15,.088],.95,'Tulum limestone'],
 20:['atlas:angkor-wat-southern-outer-library',[.229,.387,.032,.095],.78,'Library sandstone',[0,0,21]],
 21:['atlas:machu-torreon-detail',[.053,.748,.422,.22],3.55,'Torreón masonry',[39,9,12]],
 22:['parthenon',[.197,.357,.028,.192],.8,'Parthenon marble']
}
const photoFinish={value:1}
function surfaceStudy(id){
 if(['khufu','shells','gizaold','mexica','atlas3','tikal820'].includes(id))return
 return finishes[site]
}
function stoneSample(group,id){
 const entry=surfaceStudy(id)
 $('#grain')?.remove()
 if(!entry)return
 const [key,box,width,label,area]=entry
 const panel=el('details');panel.id='grain'
 panel.append(el('summary',label+' · surface sample'))
 const row=el('p','A small area of this photograph supplies repeating grain and color on selected surfaces. The individual stones and joints are illustrative. The adapted sample retains its original license.')
 panel.append(row)
 const [,name,artist,url,rights,terms]=photos[key]
 if(url)link(panel,name+' · '+artist,url);else panel.append(name+' · '+artist)
 if(terms)link(panel,rights,terms);else panel.append(' · '+rights)
 button('View reference',()=>photograph(key),panel)
 const toggle=button('Photo surface',()=>{photoFinish.value=1-photoFinish.value;toggle.classList.toggle('on',!!photoFinish.value);render()},panel)
 toggle.classList.toggle('on',!!photoFinish.value)
 $('#layerNote').after(panel)
 const tile=new T.TextureLoader().load(window.samples?.[key]||photos[key][0],()=>render(),undefined,()=>{panel.querySelector('p').textContent='The surface image is unavailable.'})
 tile.colorSpace=T.SRGBColorSpace
 tile.anisotropy=4
 group.userData.surface=tile
 const crop=new T.Vector4(...box)
 const limit=new T.Vector3(...(area||[0,0,1e6]))
 const done=new Set()
 group.traverse(o=>{
  const m=o.material
  if(!m?.isMeshStandardMaterial||m.map||done.has(m))return
  if(site===13&&!/Masonry/.test(m.name)||site===18&&!/Limestone/.test(m.name))return
  done.add(m)
  const compile=m.onBeforeCompile,code=m.customProgramCacheKey()
  m.customProgramCacheKey=()=>code+'-grain'
  m.onBeforeCompile=function(s,r){
   compile.call(this,s,r)
   Object.assign(s.uniforms,{samplePhoto:{value:tile},sampleBox:{value:crop},sampleWidth:{value:width},sampleArea:{value:limit},sampleOn:photoFinish})
   s.vertexShader='varying vec3 samplePoint;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsamplePoint=(modelMatrix*vec4(position,1.)).xyz;')
   s.fragmentShader='varying vec3 samplePoint; uniform sampler2D samplePhoto; uniform vec4 sampleBox; uniform vec3 sampleArea; uniform float sampleWidth,sampleOn;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>',`
    vec3 sn=normalize(cross(dFdx(samplePoint),dFdy(samplePoint)));
    vec2 uvStone=vec2(abs(sn.x)>abs(sn.z)?samplePoint.z:samplePoint.x,samplePoint.y)/sampleWidth;
    vec2 stStone=1.-abs(mod(uvStone,2.)-1.);
    vec2 photoUV=sampleBox.xy+vec2(stStone.x,1.-stStone.y)*sampleBox.zw;
    vec3 pigment=texture2D(samplePhoto,vec2(photoUV.x,1.-photoUV.y)).rgb;
    vec2 secondTile=1.-abs(mod(uvStone*1.713+vec2(.27,.63),2.)-1.);
    vec2 secondUV=sampleBox.xy+vec2(secondTile.x,1.-secondTile.y)*sampleBox.zw;
    pigment=mix(pigment,texture2D(samplePhoto,vec2(secondUV.x,1.-secondUV.y)).rgb,.41+.15*sin(dot(uvStone,vec2(1.34,2.1))));
    vec3 avgSample=textureLod(samplePhoto,vec2(sampleBox.x+.5*sampleBox.z,1.-sampleBox.y-.5*sampleBox.w),3.).rgb;
    float influence=(1.-smoothstep(.24,.74,abs(sn.y)))*(1.-smoothstep(.19,.61,length(fwidth(uvStone))));
    influence*=1.-smoothstep(.91,1.,length(samplePoint.xz-sampleArea.xy)/sampleArea.z);
    influence*=1.-smoothstep(.19,.41,abs(diffuseColor.g-diffuseColor.r));
    diffuseColor.rgb*=mix(vec3(1.),clamp((pigment+.12)/(avgSample+.12),.5,1.46),influence*sampleOn*.53);
    #include <roughnessmap_fragment>
   `)
  }
 })
}

// Blend normals on contiguous sloped ground only. Do not alter positions or the hard edges of walls.
 function smoothGround(g){
 const p=g.attributes.position,n=g.attributes.normal;if(!n||!p)return
 const buckets=new Map()
 for(let i=0;i<p.count;i++){
 const y=n.getY(i)
 if(Math.abs(y)<.66)continue
 const k=[p.getX(i),p.getY(i),p.getZ(i)].map(x=>Math.round(x*500)).join('/')
 const v=buckets.get(k)||[];v.push(i);buckets.set(k,v)
 }
 for(const list of buckets.values()){
 if(list.length<2)continue
 const normal=new T.Vector3(),colors=g.attributes.color,c=new T.Vector3()
 for(const i of list){
 normal.add(new T.Vector3().fromBufferAttribute(n,i).multiplyScalar(Math.sign(n.getY(i))))
 if(colors)c.add(new T.Vector3().fromBufferAttribute(colors,i))
 }
 c.multiplyScalar(1/list.length);normal.normalize()
 for(const i of list){
 const s=Math.sign(n.getY(i)),a=new T.Vector3().fromBufferAttribute(n,i)
 if(s*normal.dot(a)<.86)continue
 n.setXYZ(i,s*normal.x,s*normal.y,s*normal.z)
 if(colors&&Math.abs(a.y)>.82){
 const v=new T.Vector3().fromBufferAttribute(colors,i)
 if(v.distanceTo(c)<.19)colors.setXYZ(i,c.x,c.y,c.z)
 }
 }
 if(colors)colors.needsUpdate=true
 }
 n.needsUpdate=true
 }
 function finish(o,id){
 const m=o.material
 if(id==='atlas12'&&m.color&&!m.userData.stoneToned){
 m.userData.stoneToned=true
 const c=m.color.clone().convertSRGBToLinear()
 m.color.lerp(c,.46)
 }
 if(/^atlas1[345]$/.test(id)&&o.geometry.attributes.color){
   const attr=o.geometry.attributes.color,c=new T.Color()
   for(let i=0;i<attr.count;i++){
    c.fromBufferAttribute(attr,i).convertSRGBToLinear()
    attr.setXYZ(i,c.r,c.g,c.b)
   }
 }
 if(!([0,6,7,8,9,10].includes(site)&&!['shells','khufu'].includes(id)||/Masonry|Yucatan_Limestone/.test(m.name)||/^atlas1[23]$/.test(id)))return
 if(m.map)return
 const height=site===10?1.04:site===9?.34:site===0?.43:site===8?.29:id==='atlas12'?.42:id==='atlas13'?.38:/Yucatan/.test(m.name)?.28:.14
 m.customProgramCacheKey=()=>'course-'+height
 m.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 masonryPos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nmasonryPos=(modelMatrix*vec4(position,1.)).xyz;')
   s.fragmentShader='varying vec3 masonryPos;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 norm=normalize(cross(dFdx(masonryPos),dFdy(masonryPos)));
   vec2 st=vec2(abs(norm.x)>abs(norm.z)?masonryPos.z:masonryPos.x,masonryPos.y)/${height};
   float fade=(1.-smoothstep(.09,.7,length(fwidth(st))))*(1.-smoothstep(.65,.855,abs(norm.y)));
   st.y+=.021*sin(st.x*3.1)+.016*sin(st.x*8.3);
   st.x=st.x*.48+fract(sin(floor(st.y)*17.67)*129.15);
   vec2 dist=abs(fract(st)-.5);
   float lip=smoothstep(.425,.49,max(dist.x*1.0,dist.y));
   float stoneVariation=fract(sin(dot(floor(st),vec2(43.65,16.13)))*1327.26);
   float mottling=.032*sin(dot(masonryPos,vec3(1.31,3.7,1.86)))+.035*cos(masonryPos.y*8.1+sin(masonryPos.z*1.4)+sin(masonryPos.x*3.));
   diffuseColor.rgb*=mix(1.,.91+.19*stoneVariation-.35*lip+mottling,fade);
   float up=smoothstep(.9,1.,abs(norm.y));
   float grain=sin(masonryPos.x*.76+sin(masonryPos.z*.35))*cos(masonryPos.z*.68+sin(masonryPos.x*.48));
   diffuseColor.rgb*=1.+up*.067*grain*(1.-smoothstep(.55,2.2,length(fwidth(masonryPos))));
   `)
 }
}
function note(){
 let prefix=''
 if(site===3&&layer===1&&[4,9,14,15,18,19,20,21].includes(view))prefix='This landmark was built later. Select c. 180 CE or Today to see it. '
 if(site===3&&view===21&&layer!==1)prefix='The Lyceum shows a schematic court and halls at the mapped site. '
 if(site===4&&view===4)prefix='The photograph is a comparison from Zelve. '
 const n=$('#layerNote');n.textContent=prefix+(study.views[view]?.[4]||'')+' '+study.notes[layer]
 if(!study.reading)return
 const {i,message,label,r}=study.reading
 if(view===0||view===i){
  const p=el('p',message);p.style.marginBottom='4px';n.append(p)
  link(n,'['+r+'] '+label,study.refs[r-1][1])
 }
}
async function show(k,reset=false){
 const gen=++request
 const id=Object.keys(study.layers)[k]
 document.body.dataset.layer='loading'
 $('#wait').hidden=false;$('#wait').textContent='Opening '+study.layers[id]+'…'
 try{
 const buf=await read(id),top=site===2?await read('dome'):null
 const context=site===3&&id!=='remains'?await read('quarters'):null
 // Decode embedded GLB bytes directly. The atlas blocks blob: network requests.
 const loader=new GLTFLoader().register(parser=>{
   parser.loadImageSource=async index=>{
     const img=parser.json.images[index]
     const data=await parser.getDependency('bufferView',img.bufferView)
     const bitmap=await createImageBitmap(new Blob([data],{type:img.mimeType}),{colorSpaceConversion:'none'})
     const texture=new T.Texture(bitmap)
     texture.needsUpdate=true
     return texture
   }
   return {name:'AtlasEmbeddedImages'}
 })
 const model=id.startsWith('atlas')?(await loader.parseAsync(buf,'')).scene:mesh(buf,material())
 if(gen!==request)return
 if(group){
   scene.remove(group);group.userData.surface?.dispose()
   group.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()})
 }
 if(site===8){
 study.views=id==='shells'?[catalog[8].views[6]]:catalog[8].views.slice(0,6)
 $('#views').replaceChildren(...study.views.map(([t],j)=>new Option(t,j)))
 if(group?.name==='shells'||id==='shells')reset=true
 }
 if(site===10){
 if(id==='khufu'||group?.name==='khufu')reset=true
 study.views=id==='khufu'?study.sections:catalog[site].views
 $('#views').replaceChildren(...study.views.map(([t],j)=>new Option(t,j)))
 }
 group=model
 group.name=id
 blocks=context?mesh(context,material()):null
 if(blocks)group.add(blocks)
 dome=top?mesh(top,material()):null
 if(dome){group.add(dome);inscription('M·AGRIPPA·L·F·COS·TERTIVM·FECIT',28,1.6,15.2,45.84)}
 if(site===5)inscription('CLEMENS XII PONT MAX',10,1.21,21.83,3.34)
 group.traverse(o=>{if(o.isMesh){
 finish(o,id);o.castShadow=o.receiveShadow=true
 if(o.material.map)o.material.map.anisotropy=8
 if(site===7||site===3||site===6||site===10||site===11||site===4)smoothGround(o.geometry)
 }})
 water=null
 if(site===11){
 water=new T.Mesh(new T.PlaneGeometry(80,50),new T.MeshStandardMaterial({color:0x388c90,transparent:true,opacity:.73,roughness:.32,side:T.DoubleSide}))
 water.rotation.x=-Math.PI/2;group.add(water)
 $('#stage').value=[-.18,-1.12,.08][k]
 }
 hemi.intensity=id==='atlas12'?1.26:1.83
 sun.intensity=id==='atlas12'?1.96:2.05
 stoneSample(group,id);scene.add(group)
 layer=k
 for(const [i,b] of [...$('#bar').children].entries())b.classList.toggle('on',i===k)
 note()
 if(reset)focus(0);else if(view>=study.views.length)focus(0)
 update()
 $('#wait').hidden=true
 document.body.dataset.layer=id
 }catch(e){$('#wait').textContent=e.message;console.error(e)}
}
function openSite(i){
 $('#pins').replaceChildren()
 site=i;study={...catalog[i]};view=0;cut=off=walk=false;orbit.enabled=true
 $('#place').textContent=study.place+'  /  '+String(order.indexOf(i)+1).padStart(2,'0')
 $('h1').textContent=study.title;$('h2').textContent=study.sub;$('#intro').textContent=study.intro
 $('#bar').replaceChildren()
 Object.values(study.layers).forEach((t,j)=>button(t,()=>show(j),$('#bar')))
 $('#refs').replaceChildren()
 study.refs.forEach(([t,u],j)=>link($('#refs'),'['+(j+1)+'] '+t,u))
 $('#views').replaceChildren(...study.views.map(([t],j)=>new Option(t,j)))
 $('#views').onchange=e=>focus(+e.target.value)
 places.value=i
 $('#more').textContent=['The three layers concern the Lion Gate precinct. See the next tab for Yazılıkaya.','This separate model has an independent scale and camera. The principal groups indicate placement only.','Solar geometry assumes a north-facing portico, a circular aperture and a level horizon. It omits rim shadow, indirect light, refraction, weather and obstructions. Lift the dome for a plan or cut through one side.','© OpenStreetMap contributors · ODbL. Terrarium heights from Mapzen. Terrain is graded around temples. Paths are indicative. The city is selective, without reconstructed household blocks. Some monuments are represented by their footprint or a simplified building type.','The modeled complex combines a cross-in-square plan with regional examples of cells, shafts and a dining hall. The illustration is not a survey of a single valley.','The poses of Oceanus, the Tritons, horses and allegorical figures are simplified. The large lettering is abbreviated.','Mapzen terrain with local grading. OpenStreetMap masonry traces show the relative layout. Main entrances and restored sections are approximate.'][i]||([7,8,9,10].includes(i)?'© OpenStreetMap contributors · ODbL. Terrain where used is adapted from Mapzen Terrarium.':i>=12?'Close views of selected built models use illustrative stone joints. Scans retain the original atlas textures.':'')
 orbit.minDistance=.23;orbit.maxDistance=i===12?95000:[3,6,8,9,10].includes(i)||i>=13?8600:490
 cam.near=i===12?2:orbit.maxDistance>500?.15:.035;cam.far=orbit.maxDistance*2.5;cam.updateProjectionMatrix();cam.updateProjectionMatrix()
 $('aside').scrollTop=0
 panel();show(0,true)
}
const order=[7,8,9,10,11,0,6,1,2,3,4,5,...catalog.slice(12).map((_,i)=>12+i)]
const places=el('select');places.id='places';places.setAttribute('aria-label','Choose a site')
places.style.cssText='color:#123438;background:#fffaf1;margin:auto 4px;width:min(66vw,420px);padding:7px 10px;font-size:16px'
order.forEach((i,k)=>places.add(new Option(String(k+1).padStart(2,'0')+'  ·  '+catalog[i].title,i)))
function go(i){location.hash=Object.keys(catalog[i].layers)[0]}
places.onchange=()=>go(+places.value)
button('←',()=>go(order.at(order.indexOf(site)-1)),$('nav'))
$('nav').append(places)
button('→',()=>go(order[(order.indexOf(site)+1)%order.length]),$('nav'))
function fromHash(){const i=catalog.findIndex(s=>Object.keys(s.layers)[0]===location.hash.slice(1));openSite(i<0?7:i)}
window.onhashchange=fromHash
$('#reset').onclick=()=>{showMarkers=true;cityOn=true;cut=off=walk=false;orbit.enabled=true;panel();focus(0);update()}
$('#expand').setAttribute('aria-label','Toggle full screen')
 $('#expand').onclick=()=>document.fullscreenElement?document.exitFullscreen():$('main').requestFullscreen()
function zoom(f){cam.position.sub(orbit.target).multiplyScalar(f).add(orbit.target);orbit.update();render()}
$('#plus').onclick=()=>zoom(.77);$('#minus').onclick=()=>zoom(1.28)
let last=null
canvas.addEventListener('pointerdown',e=>{if(walk){canvas.setPointerCapture(e.pointerId);last=[e.clientX,e.clientY]}})
canvas.addEventListener('pointerup',()=>last=null)
canvas.addEventListener('pointermove',e=>{
 if(!walk||!last)return
 const d=new T.Spherical().setFromVector3(orbit.target.clone().sub(cam.position))
 d.theta-=(e.clientX-last[0])*.004
 d.phi+=(e.clientY-last[1])*.004
 d.makeSafe()
 orbit.target.copy(cam.position).add(new T.Vector3().setFromSpherical(d))
 cam.lookAt(orbit.target);last=[e.clientX,e.clientY];render()
})
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||$('dialog').open||e.target.matches('select,input'))return
 let key=e.key.toLowerCase()
 if(!['w','s','a','d'].includes(key))return
 let v=cam.getWorldDirection(new T.Vector3());v.y=0;v.normalize()
 if(key==='a'||key==='d')v.cross(cam.up)
 v.multiplyScalar((key==='s'||key==='a'?-1:1)*(e.shiftKey?4:1)*Math.min(14,Math.max(.18,cam.position.distanceTo(orbit.target)*.031)))
 cam.position.add(v);orbit.target.add(v);render()
})
resize();fromHash()
viewTools({canvas,cam,orbit,home:()=>$('#reset').click(),redraw:()=>{shade();render()},labels:()=>{showMarkers=!showMarkers;render()},turnable:()=>!walk,limited:()=>!!study&&[5,16,17].includes(site)&&cam.position.clone().sub(orbit.target).dot(vec(study.views[0][1]).sub(vec(study.views[0][2])))<0})
