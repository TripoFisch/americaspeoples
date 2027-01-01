import {viewTools} from './scene-controls.js'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
const host=document.getElementById('chaco-explorer')
const root=host?.shadowRoot||document, prefix=host?'chaco-3d/':''
const $=s=>root.querySelector(s),V=(...p)=>new T.Vector3(...p),{tiles,plans,roads}=window.land, {pics,refs}=window.chData
const canvas=$('canvas'), renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
renderer.setPixelRatio(Math.min(1.6,devicePixelRatio))
const scene=new T.Scene(),cam=new T.PerspectiveCamera(44,1,.08,150000),orbit=new OrbitControls(cam,canvas)
orbit.minDistance=1.2;orbit.maxDistance=169000;orbit.maxPolarAngle=Math.PI*.499
const sun=new T.DirectionalLight(0xffefda,1.92)
sun.position.set(-.66,.85,.64);scene.add(sun,sun.target,new T.HemisphereLight(0xf4f6ff,0xffe2be,2.04))
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false
sun.shadow.mapSize.set(2048,2048)
sun.shadow.bias=-.00042;sun.castShadow=true
let current=1,past=false,roof=false,labels=true,roadOn=true,busy=true
const {cos,sin,PI,hypot}=Math,TAU=2*PI
let seed=239
function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
function choose(a,b){return a+random()*(b-a)}
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t
const pos=(p,y)=>V(p[0],y,p[1]),lerp=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)]
const center=p=>[0,1].map(i=>(Math.max(...p.map(v=>v[i]))+Math.min(...p.map(v=>v[i])))/2)
const topo=[],patches=[],airmaps=[]
const modern={value:1}
async function decode([x,z,w,h,s,str]){
 let stream=new Blob([Uint8Array.from(atob(str),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))
 const data=new Int16Array(await new Response(stream).arrayBuffer())
 for(let r=0;r<=h;r++)for(let i=r*(w+1)+1;i<(r+1)*(w+1);i++)data[i]+=data[i-1]
 return {x,z,w,h,s,data}
}
function surface(x,z){
 for(let k=topo.length-1;k>=0;k--){
  const t=topo[k],u=(x-t.x)/t.s,v=(z-t.z)/t.s
  if(u<0||v<0||u>t.w||v>t.h)continue
  const a=Math.min(Math.floor(u),t.w-1),b=Math.min(Math.floor(v),t.h-1),n=t.w+1,i=b*n+a,d=t.data
  return mix(mix(d[i],d[i+1],u-a),mix(d[i+n],d[i+n+1],u-a),v-b)/32
 }
 return 0
}
const landMat=new T.MeshStandardMaterial({vertexColors:true,roughness:1,flatShading:false,side:T.DoubleSide})
landMat.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 terrain;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nterrain=position;')
 s.fragmentShader='varying vec3 terrain;\n'+s.fragmentShader.replace('#include <color_fragment>',`
 #include <color_fragment>
 vec3 normalT=normalize(cross(dFdx(terrain),dFdy(terrain)));
 float rockT=1.-smoothstep(.6,.95,abs(normalT.y));
 float detailT=1.-smoothstep(1.,10.,length(fwidth(terrain)));
 float strata=sin(terrain.y*2.+.6*sin(terrain.x*.19)+.7*sin(terrain.z*.17));
 float band=.028*sin(terrain.y*.61+sin(terrain.z*.061)+sin(terrain.x*.055))+.044*sin(terrain.y*1.33+terrain.x*.2);
 float split=dot(terrain.xz,vec2(.6,.8))+.31*sin(.87*terrain.y)+.43*sin(.34*terrain.z);
 float stone=(.13*sin(split*1.13+strata*.13)+.05*sin(terrain.y*4.31+cos(split*.16))+.086*sin(2.81*split+sin(terrain.y*.53)));
 diffuseColor.rgb*=1.+rockT*(band+stone*(1.-smoothstep(2.,10.,length(fwidth(terrain)))));
 float grit=fract(sin(dot(floor(terrain*8.),vec3(7.71,23.3,16.1)))*735.6);
 diffuseColor.rgb*=1.+detailT*(rockT*.055*strata+.11*(grit-.5));
 `)
}
function ground(k){
 const {x,z,w,h,s,data:d}=topo[k],n=w+1
 const layer=landMat.clone()
 const map=loaderTex.load(window.chData.ortho[k],()=>render())
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 layer.onBeforeCompile=shader=>{
  landMat.onBeforeCompile(shader)
  shader.uniforms.ortho={value:map}
  shader.uniforms.bounds={value:new T.Vector4(x,z,w*s,h*s)}
  shader.uniforms.modern=modern
  shader.fragmentShader='uniform sampler2D ortho; uniform vec4 bounds; uniform float modern;\n'+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
    vec2 projected=(terrain.xz-bounds.xy)/bounds.zw;
    vec3 captured=texture2D(ortho,vec2(projected.x,1.-projected.y)).rgb;
    float hill=clamp(dot(diffuseColor.rgb,vec3(.7,1.5,.42)),.47,1.38);
    float edge=min(min(projected.x,1.-projected.x)*bounds.z,min(projected.y,1.-projected.y)*bounds.w);
    float blendT=modern*mix(.84,.38,rockT)*smoothstep(0.,12.,edge);
    diffuseColor.rgb=mix(diffuseColor.rgb,captured*vec3(1.07,1.012,.954)*mix(.85,hill,.44),blendT);
    #include <roughnessmap_fragment>
  `)
 }
 airmaps.push(layer)
 const sub=k===0?[topo[1],...topo.slice(11)]:k===1?topo.slice(2,11):[]
 const step=k===0?1:k===1?2:1
 const breaks=sub.map(q=>[(q.x-x)/s,(q.z-z)/s,(q.x+q.w*q.s-x)/s,(q.z+q.h*q.s-z)/s])
 const max=k===0?160:k===1?256:192
 for(let j=0;j<h;j+=max)for(let i=0;i<w;i+=max){
 const W=Math.min(max,w-i),H=Math.min(max,h-j)
 const patch=new T.Group(),list=[]
 for(const stride of [step,k===0?2:k===1?4:3]){
 let coords=[],colors=[],idx=[]
 const nx=Math.ceil(W/stride)+1,ny=Math.ceil(H/stride)+1
 for(let b=0;b<ny;b++)for(let a=0;a<nx;a++){
 const c=i+Math.min(a*stride,W),r=j+Math.min(b*stride,H),p=r*n+c,y=d[p]/32,X=x+c*s,Z=z+r*s
 coords.push(X,y,Z)

 const grad=hypot((d[p+1]??d[p])-(d[p-1]??d[p]),(d[p+n]??d[p])-(d[p-n]??d[p]))/(64*s)
 const rock=clamp(grad*1.74,0,1)
 const drift=k===0?0:sin(X*.032+sin(Z*.028))+cos(Z*.046-X*.013)+sin(X*.007+Z*.009)
 const xx=(d[p+1]??d[p])-(d[p-1]??d[p]),zz=(d[p+n]??d[p])-(d[p-n]??d[p])
 const factor=k===0?9:k===1?4:1.34
 const relief=clamp((xx-zz)*factor/(s*92),-.47,.33)
 const basin=clamp((y-80)/110,-1,1)
 const l=choose(.92,1.04)+drift*.019+rock*(.042*cos(y*1.72)-.054)+relief*.8+basin*.035
 const scrub=clamp((.31-grad)*(1.46+drift*.6)-basin*.19,.02,.9)
 colors.push(l*(.49-.32*scrub),l*(.327-.052*rock-.124*scrub),l*(.216-.065*rock-.079*scrub))
 if(a&&b){
 const C=c-stride*.5,R=r-stride*.5
 if(breaks.some(([l,t,u,v])=>C>l+stride*.52&&C<u-stride*.52&&R>t+stride*.52&&R<v-stride*.52))continue
 const q=b*nx+a
 idx.push(q-nx-1,q-1,q-nx,q-nx,q-1,q)
 }
 }
 if(!idx.length)continue
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(coords,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(idx);g.computeVertexNormals()
 const mesh=new T.Mesh(g,layer);mesh.receiveShadow=true
 patch.add(mesh);list.push(mesh)
 }
 if(list.length){scene.add(patch);patches.push({patch,list,c:V(x+(i+W/2)*s,d[j*n+i]/32,z+(j+H/2)*s),size:max*s,k})}
 }
}
function shade(){
 const r=clamp(cam.position.distanceTo(orbit.target)*1.1,12,2200)
 sun.target.position.copy(orbit.target);sun.position.set(-.66,.85,.64).multiplyScalar(r*2.6).add(orbit.target)
 Object.assign(sun.shadow.camera,{left:-r,right:r,bottom:-r,top:r,near:.3,far:r*7});sun.shadow.camera.updateProjectionMatrix()
 renderer.shadowMap.needsUpdate=true
}

const circles=[],construction=new T.Group(),covers=new T.Group(),walls=[],materials=new Map(),dummy=new T.Object3D()
let context=0,plinth
const loaderTex=new T.TextureLoader()
const samples={
 65:[.045,.253,.14,.065,1.8],4:[.025,.84,.45,.125,3.9],25:[.025,.33,.91,.63,4.6],49:[.46,.58,.49,.26,3.2],
 87:[.425,.535,.08,.15,1.5],93:[.21,.36,.37,.28,5],108:[.025,.44,.39,.52,3.4],123:[.025,.11,.323,.79,2.7],133:[.69,.37,.185,.44,3.1]}
function texture(key){
 if(materials.has(key))return materials.get(key)
 let mat=new T.MeshStandardMaterial({color:0xffffff,roughness:.98})
 if(samples[key]){
  const [u,v,w,h,r]=samples[key]
  let tex=loaderTex.load(window.chData.textures[key],()=>render())
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  mat.map=tex
  mat.customProgramCacheKey=()=>String(key)
  mat.onBeforeCompile=s=>{
   s.vertexShader='varying vec2 roomUV;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   vec2 dims=vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));
   roomUV=vec2((uv.x-.5)*dims.x,(uv.y-.5)*dims.y+instanceMatrix[3].y)/vec2(${r.toFixed(2)},${(r*h/w*.78).toFixed(3)});
   `)
   s.fragmentShader='varying vec2 roomUV;\n'+s.fragmentShader.replace('#include <map_fragment>',`
    vec2 tileUV=1.-abs(mod(roomUV,2.)-1.);
    vec4 sampleColor=texture2D(map,vec2(${u.toFixed(3)},${(1-v-h).toFixed(3)})+tileUV*vec2(${w.toFixed(3)},${h.toFixed(3)}));
    diffuseColor.rgb*=mix(sampleColor.rgb,vec3(.36,.204,.108),.24);
   `)
  }
 }
 materials.set(key,mat);return mat
}
let groups
const colors=[0xb49066,0xd0ac7e,0x735339,0x423325,0x9a724e,0x533d2c]
function block(x,y,z,w,h,d,angle=0,m=0,cover=false){
 if(h<=0||w<=0||d<=0)return
 const id=m+'_'+cover
 if(!groups.has(id))groups.set(id,{m,cover,items:[]})
 groups.get(id).items.push([x,y+h*.5,z,w,h,d,angle,choose(.84,1.065)])
}
function beam(a,b,y,h,d,m,cover=false){
 block((a[0]+b[0])/2,y,(a[1]+b[1])/2,hypot(a[0]-b[0],a[1]-b[1])+.055,h,d,-Math.atan2(b[1]-a[1],b[0]-a[0]),m,cover)
}
function join(a,b,y,h,d,m,door=false){
 const L=hypot(a[0]-b[0],a[1]-b[1])
 if(door&&h>1.7&&L>2.5){
 const p=lerp(a,b,.5-.38/L),q=lerp(a,b,.5+.38/L)
 join(a,p,y,h,d,m);join(q,b,y,h,d,m)
 beam(p,q,y+1.45,.18,d+.12,-2)
 beam(p,q,y+1.63,h-1.63,d,m)
 }else{
 beam(a,b,y-.75,h+.75,d,m)
 if(!past){
  let n=Math.ceil(L/.58)
  for(let j=0;j<n;j++)beam(lerp(a,b,j/n),lerp(a,b,(j+1)/n),y+h-.04,choose(.07,.27),d*choose(.86,1.07),-1)
 }
 }
}
function wall(a,b,h,d=.68,door=false){
 const p=lerp(a,b,.5),y=plinth??Math.min(surface(...a),surface(...b),surface(...p))
 join(a,b,y,h,d,context,door)
 if(h>2.3){
 const n=Math.floor(hypot(a[0]-b[0],a[1]-b[1])/.62)
 for(let j=0;j<n;j++){
  const [x,z]=lerp(a,b,(j+.5)/n)
  for(let v=2.22;v<h;v+=2.53)block(x,y+v,z,.135,.14,d+.15,-Math.atan2(b[1]-a[1],b[0]-a[0]),-2)
 }
 }
}
function ring(c,r,y,h,d,size=44,m=context,from=0,to=TAU){
 function pt(a){return [c[0]+r*cos(a),c[1]+r*sin(a)]}
 for(let j=0;j<size;j++)beam(pt(mix(from,to,j/size)),pt(mix(from,to,(j+1)/size)),y,h,d,m)
}
function kiva(x,z,r,large=false){
 const p=[x,z],base=plinth??surface(x,z),depth=large?2.48:1.22,low=base-depth
 circles.push([x,z,r,low,base])
 const n=large?34:18
 const entry=large?.57/r:0
 ring(p,r,low-.15,depth-.14,.52,n*2,context,entry,TAU-entry)
 ring(p,r,base+.08,past?.88:.32,.55,n*2,context,entry,TAU-entry)
 for(let j=0;j<n;j++){
  if(large&&(j===0||j===n-1))continue
  const a=j*TAU/n
  ring(p,r,base-.31,.41,.54,2,context,a+.15/r,a+TAU/n-.15/r)
  block(x+r*cos(a),base-.27,z+r*sin(a),.28,.32,.065,PI/2-a,-3)
 }
 for(let i=0;i<(large?2:1);i++)ring(p,r-.96+i*.49,low,.32+i*.29,.61,n*2,context,entry*1.25,TAU-entry*1.25)
 if(large)for(let j=0;j<10;j++)block(x+r-2.68+j*.31,low,z,.32,(j+1)*depth/10,1.09,0,context)
 const disk=new T.Mesh(new T.CylinderGeometry(r,r,.2,56),new T.MeshStandardMaterial({color:0xb69771}))
 disk.position.set(x,low-.09,z);disk.receiveShadow=true;construction.add(disk)
 ring(p,r*.103,low,.24,.17,18,-4)
 if(large){
 for(const s of [-1,1]){
 for(const d of [-1,1]){
 const X=x+s*r*.4,Z=z+d*r*.4
 block(X,low,Z,1.36,.38,1.36,0,context);block(X,low+.38,Z,.73,.071,.73,0,-3)
 if(past)block(X,low,Z,.48,depth+1.05,.48,0,-2,true)
 }
 for(const t of [-1,1]){
 block(x+s*r*.41+t*.69,low,z,.22,.42,r*.58,0,context)
 block(x+s*r*.41,low,z+t*r*.285,1.56,.42,.2,0,context)
 }
 }
 }
 if(past){
 for(let j=-12;j<=12;j++){
 const reach=Math.sqrt(r*r-(j*r/13)**2)
 const X=x+j*r/13
 if(Math.abs(X-x)<.51){
  for(let s of [-1,1])block(X,base+.98,z+s*(reach+.5)*.5,r/12.45,.22,reach-.5,0,-1,true)
 }else block(X,base+.98,z,r/12.45,.22,reach*2,0,-1,true)
 }
 ladder(x,z+.58,0,depth+1.2,low)
}
}
function finishBlocks(){
 for(let {m,cover,items} of groups.values()){
 let mesh=new T.InstancedMesh(new T.BoxGeometry(),texture(m),items.length)
 for(let [j,[x,y,z,w,h,d,angle,l]] of items.entries()){
 dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,angle,0);dummy.updateMatrix()
 mesh.setMatrixAt(j,dummy.matrix);mesh.setColorAt(j,new T.Color(m>0?0xffffff:colors[-m]).multiplyScalar(l))
 }
 mesh.castShadow=mesh.receiveShadow=true
 ;(cover?covers:construction).add(mesh)
 }
}
function roomGrid(x,z,angle,L,D,n,k,h){
 function P(a,b){return [x+a*cos(angle)-b*sin(angle),z+a*sin(angle)+b*cos(angle)]}
 for(let i=0;i<n;i++)for(let j=0;j<k;j++){
 let a=i*L/n,b=j*D/k,w=L/n,d=D/k
 const t=past?h-2.38*Math.min(j,Math.floor(h/2.5)-1):choose(.31,Math.max(.5,h*.66))
 wall(P(a,b),P(a+w,b),t,.65,j>0&&i%2===0);wall(P(a,b),P(a,b+d),t*.89,.54,i%2===1)
 if(i===n-1)wall(P(a+w,b),P(a+w,b+d),t)
 if(j===k-1)wall(P(a,b+d),P(a+w,b+d),t,.63,true)
 const c=P(a+w/2,b+d/2)
 if(past)block(c[0],(plinth??surface(...c))+t-.23,c[1],w,.21,d,-angle,-1,true)
 }
}

function bonito(){
 context=4;plinth=69.2
 const P=(x,z)=>[(x-326)*.232,(z-316)*.234]
 // Paired points trace the outer wall and the inner edge of the room ranges on the NPS plan.
 const range=[
 [17,419,78,395],[23,343,84,346],[44,257,101,256],[62,191,121,220],[91,129,145,175],[140,70,180,132],[198,30,218,104],[241,18,244,102],[287,14,284,102],[338,20,324,103],[392,38,364,114],[449,72,409,130],[504,104,453,170],[556,132,478,204],[601,165,519,230],[638,211,558,266],[673,286,603,305],[698,389,656,387]]
 for(let i=1;i<range.length;i++){
 const [a,b,c,d]=range[i-1],[e,f,g,h]=range[i]
 const u=P(a,b),v=P(e,f),w=P(c,d),t=P(g,h)
 const n=Math.ceil(hypot(v[0]-u[0],v[1]-u[1])/4.3),rows=i>12?5:i<4?3:4
 for(let j=0;j<n;j++){
 const A=lerp(u,v,j/n),B=lerp(u,v,(j+1)/n),C=lerp(w,t,j/n),D=lerp(w,t,(j+1)/n)
 for(let k=0;k<rows;k++){
 const p=lerp(A,C,k/rows),q=lerp(B,D,k/rows),r=lerp(A,C,(k+1)/rows),s=lerp(B,D,(k+1)/rows)
 const fallen=i>=10&&i<=13&&j<3
 const H=past?2.58*Math.max(1,(i<4||i>14?3:4)-k):fallen?choose(.17,.73):choose(.75,1.13)*Math.max(.52,(i<4?2:i<10?4.6:5.7)-k*.85)
 wall(p,q,H,k===0?.91:.53,k!==0&&j%2===0);wall(p,r,H*.94,.58,k%2===1)
 if(k===rows-1)wall(r,s,H*.9,.47,j%2===0)
 if(past)for(let z=0;z<6;z++)beam(lerp(p,r,(z+.5)/6),lerp(q,s,(z+.5)/6),plinth+H-.22,.22,hypot(r[0]-p[0],r[1]-p[1])/5.6,-1,true)
 }
 }
 }
 roomGrid(-58,20,0,50,3.55,11,1,2.5)
 roomGrid(5,20,-.07,72,3.7,15,1,2.5)
 roomGrid(-5.4,-40,1.56,64,3.1,13,1,2.58)
 for(const [x,z,r] of [[326,316,36],[262,179,31],[214,149,24],[164,165,18],[198,189,18],[174,220,20],[158,261,11],[130,303,14],[123,337,11],[99,372,19],[140,400,18],[260,397,11],[334,390,20],[313,240,16],[322,201,19],[286,122,18],[337,140,23],[375,118,15],[415,142,17],[417,196,22],[462,205,16],[464,156,16],[492,226,15],[526,207,19],[503,264,17],[540,253,17],[520,308,15],[483,326,15],[482,360,15],[550,290,16],[565,337,20],[618,326,22]]){
  kiva(...P(x,z),r*.224,r>28)
 }
 if(past){
 for(let x of [-52,-35,-22,19,39,55])ladder(x,17-x*.043,PI,2.55)
 for(let x of [-46,-29,-7,6,34,52]){
  const p=range.reduce((prev,v)=>Math.abs(P(v[2],v[3])[0]-x)<Math.abs(P(prev[2],prev[3])[0]-x)?v:prev)
  const q=P(p[2],p[3]);ladder(q[0],q[1]+1,0,2.65)
 }
 }
 // The large boulder field belongs to the present view only.
 if(!past){
 const g=new T.DodecahedronGeometry(1,0),m=new T.MeshStandardMaterial({color:0xb48a59,flatShading:true})
 for(let j=0;j<81;j++){
  const x=choose(32,68),z=choose(-71,-33)+(x-50)*.41
  const a=new T.Mesh(g,m),r=choose(.45,3.8)
  a.scale.set(r,r*.84,r*.72);a.position.set(x,surface(x,z)+r*.13,z)
  a.rotation.set(random(),random(),random());a.castShadow=a.receiveShadow=true;construction.add(a)
 }
 }
}
function buildings(){
 seed=583;groups=new Map();circles.length=0
 bonito()
 function base(n,m){
 context=m;const pts=plans[n],c=center(pts)
 plinth=surface(...c)
 if(n==='Chetro Ketl')plinth=73.6
 if(n==='Casa Rinconada')plinth=80
 if(n==='Pueblo del Arroyo')plinth=66.5
 for(let i=1;i<pts.length;i++){
 const a=pts[i-1],b=pts[i],s=Math.ceil(hypot(a[0]-b[0],a[1]-b[1])/5)
 for(let j=0;j<s;j++){
 const u=lerp(a,b,j/s),v=lerp(a,b,(j+1)/s)
 beam(u,v,Math.min(surface(...u),surface(...v))-.46,past?1.46:choose(.7,1.3),.87,m)
 }
 }
 }
 base('Chetro Ketl',25)
 roomGrid(591,18,-.318,144,18,31,4,7.7)
 roomGrid(727,-23,1.12,63,11,14,2,5.1)
 roomGrid(599,27,.64,59,10,12,2,5.2)
 for(const [x,z,r] of [[713,42,10.1],[529,9,2.65],[545,9,2.65],[580,-6,2.48],[614,48,5.1],[679,24,5.4],[692,19,5.1]])kiva(x,z,r,r>9)
 if(past)for(let i=0;i<6;i++)ladder(617+i*16,30-i*5,-.318,2.6)
 for(let i=0;i<15;i++){
 let x=641+i*3.8,z=22-i*1.26
 block(x,plinth,z,.84,past?2.7:1.18,.78,.31,25)
 }
 base('Pueblo del Arroyo',87)
 roomGrid(-396,-84,-.83,50,14,11,3,7.74)
 roomGrid(-388,-79,.67,42,12,9,3,5.2)
 roomGrid(-359,-115,.21,37,9,8,2,5.2)
 for(let p of [[-350,-91,5.4],[-355,-72,4.6],[-341,-101,3.7]])kiva(...p)
 for(let r of [5.3,7.9,10.2])ring([-390,-102],r,plinth-1,past?3.9:1.8,.56)
 for(let i=0;i<14;i++){const a=i*TAU/14;wall([-390+5.3*cos(a),-102+5.3*sin(a)],[-390+10.2*cos(a),-102+10.2*sin(a)],past?2.9:.83)}
 base('Kin Kletso',49);roomGrid(-748,-564,.463,43,21,10,5,5.21)
 for(let p of [[-740,-553,4],[-731,-544,3.4],[-720,-542,4]])kiva(...p)
 context=65;plinth=80;kiva(106,631,10.3,true)
 for(let s of [-1,1])roomGrid(102,631+s*12.6,0,8,3.6,2,1,2.7)
 for(const n of ['Bc50 Ruin','Bc59 Ruin','Tseh So Ruin (Bc51)','Casa Chiquita','New Alto']){
 base(n,0)
 const [x,z]=center(plans[n]);roomGrid(x-8,z-8,.04,16,10,4,2,2.62);kiva(x,z+5,3.3)
 }
 base('Pueblo Alto',0);roomGrid(360,-1062,-.028,109,17,23,4,2.65)
 for(let s of [360,452])roomGrid(s,-1047,0,15,34,3,7,2.65)
 for(let a of [381,422,448])kiva(a,-1034,5)
 base('Hungo Pavi Great House',108)
 roomGrid(2784,1196,.11,98,17,23,4,5.2)
 for(let x of [2782,2867])roomGrid(x,1212+(x-2782)*.1,.11,15,22,4,5,2.7)
 kiva(2831,1234,6.2)
 base('Wijiji',93);roomGrid(8180,4031,-.235,59,13,14,3,5.16)
 for(let x of [8180,8226]){roomGrid(x,4040-(x-8180)*.234,-.235,12,21,3,5,5.16);kiva(x+8,4051-(x-8180)*.234,3.9)}
 base('Una Vida',123);plinth=undefined
 roomGrid(4319,3100,-.595,71,13,16,3,5.1);roomGrid(4378,3061,.81,42,11,9,2,5.1)
 kiva(4375,3112,6.2)
 base('Penasco Blanco',133)
 for(let i=0;i<24;i++){
 const a=i*TAU/24
 if(i>14&&i<21)continue
 roomGrid(-3657+52*cos(a),-2461+52*sin(a),a+PI/2+.13,13.65,13,3,3,5.14)
 }
 for(let n of ['Penasco Blanco Great Kiva 1','Penasco Blanco Great Kiva 2'])kiva(...center(plans[n]),n.endsWith('1')?6.9:9.81,true)
 // South Mesa plan after the Chaco Research Archive description.
 context=0;plinth=surface(270,2695)
 roomGrid(251,2672,0,38,17,10,4,5.17)
 roomGrid(251,2689,0,8,17,2,4,2.65)
 roomGrid(281,2689,0,8,17,2,4,2.65)
 for(let j=0;j<20;j++){
  const a=PI*j/20,b=PI*(j+1)/20
  wall([270+19*cos(a),2705+12*sin(a)],[270+19*cos(b),2705+12*sin(b)],past?1.62:.39)
 }
 kiva(270,2699,4)
 for(let s of [-1,1])kiva(270+s*13,2684,3.05)
 base('Kin Bineola Great House',0)
 roomGrid(-16407,5820,-.192,110,21,23,5,5.25)
 for(let [x,z,w] of [[-16403,5840,16],[-16366,5834,22],[-16312,5821,17]])roomGrid(x,z,-.192,w,30,4,7,5.19)
 plinth=surface(-16408,5900);kiva(-16408,5900,13.6,true)
 base('Kin Klizhin',0)
 roomGrid(-10142,3182,.42,8.6,20,2,5,5.26)
 roomGrid(-10136,3189,.42,5.74,10,2,3,2.65)
 kiva(-10143,3197,2.6)
 ring([-10143,3197],2.61,plinth,past?7.9:5.45,.6)
 kiva(-10141,3187,1.65);kiva(-10146,3201,1.85)
 finishBlocks()
}

function ladder(x,z,angle,h,y=plinth){
 const pole=(a,b,r)=>{
 const A=V(...a),B=V(...b),D=B.clone().sub(A)
 const post=new T.Mesh(new T.CylinderGeometry(r*.87,r,D.length(),7),new T.MeshStandardMaterial({color:0x72533a}))
 post.quaternion.setFromUnitVectors(V(0,1,0),D.normalize());post.position.copy(A.lerp(B,.5));post.castShadow=true;covers.add(post)
 }
 const P=(a,b)=>[x+cos(angle)*a+.19*b*sin(angle),y+b,z+sin(angle)*a-.19*b*cos(angle)]
 for(let u of [-.29,.29])pole(P(u,0),P(u,h+.84),.059)
 for(let j=.24;j<h+.42;j+=.31)pole(P(-.343,j),P(.343,j),.041)
}

function profile(){
 const path=roads.nodes.slice(0,5).map(a=>a.pos)
 const cumulative=[0]
 path.slice(1).forEach(([x,z],i)=>cumulative.push(cumulative[i]+hypot(x-path[i][0],z-path[i][1])))
 const length=cumulative.at(-1)
 function at(t){
 const d=length*t
 let j=1
 while(j<4&&d>cumulative[j])j++
 return lerp(path[j-1],path[j],(d-cumulative[j-1])/(cumulative[j]-cumulative[j-1]))
 }
 const series=Array.from({length:501},(_,j)=>surface(...at(j/500)))
 const min=Math.min(...series),max=Math.max(...series),Y=y=>6+49*(max-y)/(max-min)
 const line=series.map((v,j)=>j*.594+','+Y(v)).join(' ')
 $('#cross').innerHTML='<polygon fill="#dcc6a5" points="0,60 '+line+' 297,60"/><polyline fill="none" stroke="#955328" stroke-width="1.4" points="'+line+'"/><text y="78" font-size="11">Pueblo Alto</text><text x="296" y="78" font-size="11" text-anchor="end">Kutz Canyon</text><path stroke="#1f4c4e" d="M0 0 V61" id="cursor" stroke-width="2"/>'
 function move(jump){
 const t=+$('#km').value/1000,p=at(t),y=surface(...p)
 $('#cursor').setAttribute('transform','translate('+297*t+' 0)')
 $('#height').textContent=(length*t/1000).toFixed(1)+' km from Pueblo Alto · '+Math.round(1800+y).toLocaleString('en-US')+' m elevation'
 if(!jump)return
 orbit.target.copy(pos(p,y));cam.position.copy(orbit.target).add(V(275,540,660))
 roadOn=true;shade();orbit.update();refresh()
 }
 $('#km').oninput=()=>move(true)
 $('#cross').onclick=e=>{$('#km').value=clamp(e.offsetX/$('#cross').clientWidth*1000,0,1000);move(true)}
 move(false)
}
function bushes(){
 // Small irregular clumps on the canyon floor, leaving the buildings and plaza clear.
 const geo=new T.IcosahedronGeometry(1,0)
 const m=new T.MeshStandardMaterial({flatShading:true,color:0xffffff})
 const group=new T.InstancedMesh(geo,m,32000)
 let j=0
 for(const [cx,cz,r] of [[0,0,320],[670,30,300],[-733,-540,155],[-357,-90,160],[106,631,180],[2831,1222,170],[4370,3103,200],[8207,4043,140],[-3657,-2461,210]]){
  for(let i=0;i<2400;i++){
   const x=cx+choose(-r,r),z=cz+choose(-r,r),y=surface(x,z)
   if(Math.abs(surface(x+1,z)-y)>.52||Math.abs(surface(x,z+1)-y)>.52||hypot(x-cx,z-cz)<(cx===106?24:r*.39))continue
   if(sin(x*.057+sin(z*.039))+sin(x*.23-z*.13)<-.45)continue
   const size=choose(.24,.96)
   for(let l=0;l<2&&j<32000;l++){
    dummy.position.set(x+l*.38*size,y+size*.21,z);dummy.rotation.set(.15,choose(0,6),.19)
    dummy.scale.set(size*.73,size*choose(.35,.68),size*choose(.44,.82))
    dummy.updateMatrix();group.setMatrixAt(j,dummy.matrix)
    group.setColorAt(j++,new T.Color(l?0x77754a:0x606646).multiplyScalar(choose(.67,1.13)))
   }
  }
 }
 group.count=j;group.receiveShadow=true;group.castShadow=true;scene.add(group)
}

const edits=[]
function grade(){
 edits.length=0
 // Lower the floor within the surviving rim. Keep all other measured terrain.
 for(const [x,z,r,low,y] of circles){
 for(const {x:X,z:Z,w,h,s,data:d} of topo.slice(2)){
 if(x<X||x>X+w*s||z<Z||z>Z+h*s)continue
 for(let i=Math.max(0,Math.floor((x-X-r-2)/s));i<=Math.min(w,(x-X+r+2)/s);i++)
 for(let j=Math.max(0,Math.floor((z-Z-r-2)/s));j<=Math.min(h,(z-Z+r+2)/s);j++){
  const u=hypot(X+i*s-x,Z+j*s-z)
  if(u<r+1.8){
  const p=j*(w+1)+i
  edits.push([d,p,d[p]])
  d[p]=Math.round(mix((low-.24)*32,d[p],clamp((u-r-.15)/1.65,0,1)))
  }
 }
 }
 }
}
const routes=new T.Group()
function lanes(){
 roads.nodes[0].pos=center(plans['Pueblo Alto'])
 const points=new Map(roads.nodes.map(v=>[v.id,v.pos]))
 for(let {from,to,status} of roads.edges){
 const a=points.get(from),b=points.get(to),L=hypot(a[0]-b[0],a[1]-b[1]),n=Math.ceil(L/8)
 const solid=status==='documented-connection'
 for(let width of [2.2,14,142]){
 const dir=[(b[1]-a[1])/L*width,(a[0]-b[0])/L*width],ps=[],idx=[]
 for(let j=0;j<=n;j++){
  const p=lerp(a,b,j/n)
  for(const s of [-1,1]){
   const x=p[0]+dir[0]*s,z=p[1]+dir[1]*s
   ps.push(x,surface(x,z)+(width>100?18:width>5?3:.34),z)
  }
  if(j&&(solid||Math.floor(j*L/n/500)%2===0))idx.push(j*2-2,j*2-1,j*2,j*2,j*2-1,j*2+1)
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(ps,3));g.setIndex(idx)
 const line=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide,color:solid?0xffbc22:0xffffff,transparent:true,opacity:.96,depthTest:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-3,depthWrite:false}))
 line.userData.width=width;line.renderOrder=4;routes.add(line)
 }
 }
}
const views=[
 ['Great North Road', [0,-41000],[0,136000,17100], 'Follow the northward corridor from Pueblo Alto to the Kutz Canyon edge. The two northern links are comparisons. Their places have different histories.',[16,130]],
 ['Chaco Canyon',[1800,970],[-1540,6720,6980],'Trace the wash between mesa tops. Select a great house or follow the corridor north from Pueblo Alto.',[14,7,12,99]],
 ['Pueblo Bonito',[0,-17],[-86,89,159],'The great house curves around two plazas. The north and east room ranges rose above the southern edge. Compare the exposed rooms with an interpretation of the upper stories.',[17,11,5,12]],
 ['Great Kiva A',[0,0],[6,10,13],'Look for two bench levels and an entry stair, wall niches, four support bases and rectangular floor features. Stair placement and fittings are interpretive. The plan and comparison photographs show the limits of the evidence.',[17,16]],
 ['North range',[-7,-59],[-35,24,-46],'Inspect the curving back wall, horizontal masonry and beam sockets. The northeast rockfall is shown only in the modern period.',[5,4,13]],
 ['Central plazas',[-6,-7],[32,17,49],'Look across the dividing rooms toward the stepped ranges. The wall heights are estimates.',[16,17,19]],
 ['Chetro Ketl',[672,22],[133,102,148],'Compare the long back range, plaza kiva and line of supports. Examine the timber ends and coursed masonry in the close-ups.',[21,25,29,42]],
 ['Chetro Ketl kiva',[713,42],[13,14,14],'The circular chamber sits inside a much larger complex. Use the photographs to inspect the masonry courses and compare adjacent kivas.',[29,28,21]],
 ['Pueblo del Arroyo',[-357,-90],[-61,83,92],'The river-side house and circular tri-wall building stand west of Pueblo Bonito. The inner rooms are schematic.',[85,87,86]],
 ['Kin Kletso',[-734,-544],[43,40,52],'Compare the compact rectangular room block with Pueblo Bonito. Larger sandstone blocks appear in the photograph of McElmo-style masonry.',[49,43,45]],
 ['Casa Rinconada',[106,631],[-13,23,24],'A great kiva across the wash. Compare the stepped bench, support positions and wall niches from above and from within.',[65,56,59]],
 ['South-side houses',[232,689],[180,270,215],'Small houses lie east of Casa Rinconada. Outer traces represent three mapped groups. Interior room layouts illustrate scale.',[61,65]],
 ['Pueblo Alto',[414,-1028],[-65,132,148],'At the mesa edge, look north along the Great North Road. The road starts at the mapped house here, refining the earlier rounded anchor.',[130,129]],
 ['New Alto',[198,-1032],[26,32,36],'A much smaller building west of Pueblo Alto. Switch to the regional view to see the road context.',[129,130]],
 ['Casa Chiquita',[-1317,-1008],[34,32,42],'A compact house along the western canyon corridor. Internal partitions are illustrative.',[161,162]],
 ['Peñasco Blanco',[-3657,-2461],[-85,147,159],'A curving room block occupies the high ground. The mapped outline and great kivas constrain the layout. The upper stories are conjectural.',[133,134]],
 ['Hungo Pavi',[2831,1222],[66,69,93],'Look through a framed opening and examine beam ends at the wall face. The stairway photograph shows the relationship to the cliff.',[105,108,115,96]],
 ['Una Vida',[4370,3103],[127,97,115],'The visitor trail passes wall remnants below the cliffs. Open the photographs for the stone doorway and the public rock imagery.',[123,125,119,122]],
 ['Una Vida rock imagery',[4340,3080],[51,89,97],'Use the two photographs to inspect the markings. The second image is contrast-enhanced by its photographer. This camera locates the trail area, without pinning the panel.',[119,122]],
 ['Wijiji',[8207,4043],[23,68,68],'The eastern building has two wings and a central court. Compare the window and surviving courses with the reconstruction.',[93,92]],
 ['Tsin Kletsin',[270,2695],[55,62,70],'A proposed South Mesa arrangement combines the reported rectangular northern range, arced plaza and three kivas. Only the location is mapped here.',[]],
 ['Jackson Stairway',[927,-275],[-103,94,132],'From the canyon floor, trace the changes in gradient at the north wall. The camera marks a mapped stairway area. Individual steps are unresolved.',[36]]
]
for(const n of roads.nodes.slice(1))views.push([n.name,n.pos,[1900,4020,3520],n.precision+' '+(n.id==='salmon'||n.id==='aztec'?'Regional context only. The dashed line does not identify a surveyed road.':'The corridor direction is approximate between published anchors.'),[]])
const names={4:'Masonry detail',5:'Back wall',11:'Aligned openings',16:'Plaza from above',17:'Kiva plan view',21:'Timber in place',25:'Wall courses',29:'Adjacent kivas',49:'McElmo masonry',65:'Inside the kiva',85:'House layout',96:'Cliff stairway',105:'Opening',108:'Beam end',119:'Panel · NPS',122:'Enhanced panel',123:'Doorway',130:'Plan'}

views.push(['Kin Klizhin',[-10142,3194],[34,29,27],'The tower kiva distinguishes this outlier southwest of Chaco Canyon. The surviving height, interior arrangement and roofs are approximate.',[160]],['Kin Bineola',[-16348,5835],[43,135,148],'A western outlier with an E-shaped room block and a separate great kiva. Close foundations follow the mapped plan while room partitions and story counts are interpretive.',[]])

function gallery(i){
 const [name,url,,author,license,terms]=pics[i]
 const photo=$('#crop img');photo.className='';photo.alt=name.slice(5);photo.src=prefix+'photos/c'+i+'.jpg'
 const e=$('#credit');e.replaceChildren()
 link(e,name.slice(5),url);e.append(' · '+author+' · ')
 if(terms)link(e,license,terms);else e.append(license)
 e.append(' · Resized for display'+([19,28,29,61].includes(i)?' · Visitors blurred':''))
 $('dialog').showModal()
}
function link(e,t,u){let a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener';a.textContent=t;e.append(a)}
function visit(i){
 $('#profile').hidden=!(i===0||i===12||i>=22&&i<26)
 current=i;$('#view').value=i
 const [name,p,delta,note,ids]=views[i]
 const target=pos(p,surface(...p)+(i===3||i===10||i===7?-1:1))
 orbit.target.copy(target)
 cam.position.copy(target).add(V(...delta).multiplyScalar(cam.aspect<1?1.35:1))
 $('#intro').textContent=note;$('h1').textContent=name
 $('#photos').replaceChildren()
 for(let id of ids){
 const b=document.createElement('button'),img=document.createElement('img'),span=document.createElement('span')
 img.src=prefix+'photos/c'+id+'.jpg';img.alt=pics[id][0].slice(5)
 span.textContent=(names[id]||'Photograph')+' ＋'
 b.append(img,span);b.onclick=()=>gallery(id);$('#photos').append(b)
 }
 $('aside').scrollTop=0
 shade();orbit.update();refresh()
}
function roadWidth(){return cam.position.distanceTo(orbit.target)}
function render(){
 if(busy)return
 const dist=roadWidth()
 cam.near=clamp(dist*.0005,.07,40);cam.far=Math.min(260000,Math.max(16000,dist*3));cam.updateProjectionMatrix()
 scene.fog=new T.FogExp2(0xd9d6c9,.48/Math.max(4500,dist*1.6))
 for(const {list,c,size,k} of patches){
 const range=c.distanceTo(cam.position)
 const detail=range<Math.max(size*3.8,1600)
 list[0].visible=detail
 if(list[1])list[1].visible=!detail
 }
 modern.value=past?0:1
 routes.visible=roadOn
 for(const m of routes.children)m.visible=m.userData.width===(dist>12600?142:dist>1350?14:2.2)
 covers.visible=roof&&past
 renderer.render(scene,cam)
 const holder=$('#pins');holder.replaceChildren()
 const scale=dist*2*Math.tan(22*PI/180)/canvas.clientHeight*100
 $('#scale').textContent='100 px ≈ '+(scale>1000?(scale/1000).toFixed(1)+' km':scale.toFixed(scale<10?1:0)+' m')
 if(!labels)return
 const used=[]
 for(const [i,[name,p]] of views.entries()){
 if(i<2||i===current||dist>16000&&i<22&&i!==12||dist>440&&[3,4,5,7,18].includes(i)||dist>6300&&[11,13,21].includes(i)||dist<180)continue
 const pt=pos(p,surface(...p)+4).project(cam),x=canvas.clientWidth*(pt.x+1)/2,y=canvas.clientHeight*(1-pt.y)/2-15
 if(pt.z>1||pt.z<0||x<65||x>canvas.clientWidth-65||y<60||y>canvas.clientHeight-62||used.some(([a,b])=>Math.abs(a-x)<128&&Math.abs(b-y)<34))continue
 const button=document.createElement('button')
 button.textContent=name;button.style.left=x+'px';button.style.top=y+'px';button.onclick=()=>visit(i)
 holder.append(button);used.push([x,y])
 }
}
function refresh(){
 $('#now').classList.toggle('on',!past);$('#then').classList.toggle('on',past)
 $('#roof').hidden=!past
 $('#roof').textContent=roof?'Remove roofs':'Show roofs'
 $('#roof').classList.toggle('on',roof);$('#labels').classList.toggle('on',labels);$('#roads').classList.toggle('on',roadOn)
 $('#source').textContent=(past?'Interpretive reconstruction · late 11th–12th centuries. ':'Surviving walls · estimated profiles on modern terrain. ')+(current>=28?'Western outlier · 2 m terrain sampled from the 2016 half-meter LiDAR survey.':current===0||current>=22?'Regional elevation grid, about 80 m spacing.':'2016 NCALM LiDAR · half-meter source sampled at 1 m near buildings, 8 m across the canyon. Local grading at kivas.')
 shade();render()
}
function period(value){
 if(value===past)return
 past=value;roof=value
 for(let o of [construction,covers]){
 o.traverse(m=>{m.geometry?.dispose();if(m.isInstancedMesh)m.dispose()});o.clear()
 }
 for(const [d,p,original] of edits.reverse())d[p]=original
 buildings();grade();refresh()
}
function resize(){
 const w=canvas.clientWidth,h=canvas.clientHeight
 renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();render()
}
async function main(){
 topo.push(...await Promise.all(tiles.map(decode)))
 scene.add(construction,covers,routes)
 buildings();grade()
 topo.forEach((_,i)=>ground(i))
 lanes();profile();bushes()
 views.forEach(([s],i)=>$('#view').add(new Option(s,i)))
 for(let [text,u] of refs)link($('#refs'),text,u)
 const d=document.createElement('details');d.innerHTML='<summary>Photographs and wall textures</summary>'
 for(let id of new Set(views.flatMap(v=>v[4]).concat(Object.keys(samples).map(Number)))){
 let [name,url,,author,lic,terms]=pics[id]
 link(d,name.slice(5)+' · '+author,url)
 if(terms)link(d,lic,terms);else d.append(lic)
 if(samples[id])d.append(' · Sampled, tinted and repeated on the model under this license.')
 }
 $('aside').append(d)
 $('#view').onchange=e=>visit(+e.target.value)
 $('#basin').onclick=()=>{roadOn=true;visit(0)}
 $('#canyon').onclick=()=>visit(1);$('#reset').onclick=()=>visit(current)
 $('#prev').onclick=()=>visit((current+views.length-1)%views.length)
 $('#next').onclick=()=>visit((current+1)%views.length)
 $('#now').onclick=()=>period(false);$('#then').onclick=()=>period(true)
 $('#roof').onclick=()=>{roof=!roof;refresh()}
 $('#roads').onclick=()=>{roadOn=!roadOn;refresh()}
 $('#labels').onclick=()=>{labels=!labels;render();$('#labels').classList.toggle('on',labels)}
 $('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():(host||document.documentElement).requestFullscreen()
 $('#close').onclick=()=>$('dialog').close()
 $('#crop img').onclick=e=>e.target.classList.toggle('big')
 const onkey=e=>{
 if($('dialog').open||e.target.matches('select,input')||e.ctrlKey||e.altKey)return
 let key=e.key.toLowerCase()
 if(!['w','a','s','d'].includes(key))return
 const v=cam.getWorldDirection(V());v.y=0;v.normalize()
 if(key==='a'||key==='d')v.cross(cam.up)
 v.multiplyScalar(clamp(roadWidth()*.041,.2,180)*(e.shiftKey?4:1)*('as'.includes(key)?-1:1))
 cam.position.add(v);orbit.target.add(v);shade();render()
 }
 ;(host?root:document).addEventListener('keydown',onkey)
 orbit.addEventListener('change',render)
 orbit.addEventListener('end',()=>{shade();render()})
 new ResizeObserver(resize).observe(canvas);resize()
 busy=false
 $('#wait').hidden=true
 visit(host||location.hash==='#roads'?0:2);(host||document.body).dataset.ready='yes'
}
main().catch(e=>{$('#wait').textContent=e.message;console.error(e)})
viewTools({canvas,cam,orbit,home:()=>{if(!busy)visit(current===0?0:1)},redraw:()=>{if(!busy){shade();render()}},labels:()=>$('#labels').click()})
