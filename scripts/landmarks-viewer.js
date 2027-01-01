import {viewTools} from './scene-controls.js'
import {ConvexGeometry} from 'three/addons/geometries/ConvexGeometry.js'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
const $=s=>document.querySelector(s),V=(...p)=>new T.Vector3(...p),{sin,cos,PI,hypot,sqrt,abs,min,max,floor,exp,pow}=Math, tau=2*PI, clamp=(a,b=0,c=1)=>max(b,min(c,a)),mix=(a,b,t)=>a+(b-a)*t
let seed=55, rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),between=(a,b)=>mix(a,b,rand())
const hash=(x,z)=>{let h=Math.imul(x,374761393)+Math.imul(z,668265263);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296}
function noise(x,z){
 let i=floor(x),j=floor(z),a=x-i,b=z-j
 a=a*a*(3-2*a);b=b*b*(3-2*b)
 return mix(mix(hash(i,j),hash(i+1,j),a),mix(hash(i,j+1),hash(i+1,j+1),a),b)-.5
}
const stone=(x,z)=>noise(x,z)+.42*noise(x*3,z*3)+.19*noise(x*8,z*8)+.09*noise(x*17,z*17)
const canvas=$('canvas'),gl=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true})
gl.setPixelRatio(min(1.65,devicePixelRatio));gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap
const scene=new T.Scene(),cam=new T.PerspectiveCamera(42,1,.01,1e4),orbit=new OrbitControls(cam,canvas)
orbit.maxPolarAngle=PI*.493;orbit.minDistance=.16;orbit.maxDistance=22000
const sun=new T.DirectionalLight(0xffefd4,2.7),sky=new T.HemisphereLight(0xebf4ff,0xc19069,1.7)
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00018
scene.add(sun,sun.target,sky)
let site=0,view=0,then=false,show=true,regional=false,dial=0,models,roof,marks,adjust,ready=false,groups,mats
const cache={},textures={},loader=new T.TextureLoader()
function rockTexture(col,layer=false){
 const c=document.createElement('canvas');c.width=c.height=512
 const ctx=c.getContext('2d'),im=ctx.createImageData(512,512),tint=new T.Color(col).convertLinearToSRGB()
 for(let j=0;j<512;j++)for(let i=0;i<512;i++){
  const x=i/49,y=j/49,h=stone(x,y),b=layer?sin(y*12+2*noise(x*.4,y)+.5*sin(x)):0
  const v=.985+.215*h+.081*b+.09*noise(x*20,y*20)+.11*(hash(i,j)-.5)-.08*(b<-.94),p=(512*j+i)*4
  im.data[p]=255*tint.r*v;im.data[p+1]=255*tint.g*v;im.data[p+2]=255*tint.b*v;im.data[p+3]=255
 }
 ctx.putImageData(im,0,0);return new T.CanvasTexture(c)
}
function tex(k){
 if(!textures[k]){
 const m=typeof k==='number'?loader.load(window.maps[k],()=>render()):rockTexture(...({stone:[0xaca293,true],sand:[0xc3a783],earth:[0xaa7955,true],ash:[0xb9aa98],grass:[0x89905d],black:[0x534e49,true]}[k]))
 m.wrapS=m.wrapT=T.MirroredRepeatWrapping;m.colorSpace=T.SRGBColorSpace;m.anisotropy=4;textures[k]=m
 }
 return textures[k]
}
function material(c,k='',smooth=true){
 if(c?.isMaterial)return c
 let id=[c,k,smooth].join()
 if(!mats.has(id)){
 const opt={color:c,side:T.DoubleSide,roughness:.98,flatShading:!smooth}
 if(k)Object.assign(opt,{map:tex(k),bumpMap:tex(k),bumpScale:.06})
 mats.set(id,new T.MeshStandardMaterial(opt))
 }
 return mats.get(id)
}
function mesh(geo,m,parent=models){
 const obj=new T.Mesh(geo,material(m));obj.castShadow=obj.receiveShadow=true;parent.add(obj);return obj
}
function grid(nx,nz,fn,m,parent=models){
 const a=[],uv=[],ix=[]
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
  let u=i/nx,v=j/nz,[x,y,z,s=u,t=v]=fn(u,v,i,j);a.push(x,y,z);uv.push(s,t)
  const k=j*(nx+1)+i
  if(i*j)ix.push(k-nx-2,k-1,k,k-nx-2,k,k-nx-1)
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals()
 return mesh(g,m,parent)
}
const dummy=new T.Object3D(),unit={box:new T.BoxGeometry(),rock:new T.IcosahedronGeometry(1,0),ball:new T.IcosahedronGeometry(1,2),pole:new T.CylinderGeometry(1,1,1,10),leaf:new T.ConeGeometry(1,1,6)}
function inst(type,p,size,c,rot=[0,0,0],parent=models,mat=0xffffff){
 const m=material(mat),key=type+parent.id+'-'+m.id
 if(!groups.has(key))groups.set(key,{type,m,parent,items:[]})
 groups.get(key).items.push([p,size,c,rot])
}
function finish(){
 for(const {type,m,parent,items} of groups.values()){
 const g=new T.InstancedMesh(unit[type],m,items.length)
 items.forEach(([p,size,c,rot],i)=>{
 dummy.position.set(...p);dummy.scale.set(...size)
 if(rot.isQuaternion)dummy.quaternion.copy(rot);else dummy.rotation.set(...rot)
 dummy.updateMatrix();g.setMatrixAt(i,dummy.matrix);g.setColorAt(i,new T.Color(c))
 });g.castShadow=g.receiveShadow=true;parent.add(g)
 }
 groups.clear()
}
function box(x,y,z,w,h,d,c,angle=0,parent=models,mat){inst('box',[x,y,z],[w,h,d],c,[0,angle,0],parent,mat)}
function rod(p,q,r,c,parent=models){
 const a=V(...p),b=V(...q),v=b.clone().sub(a)
 inst('pole',a.lerp(b,.5).toArray(),[r,v.length(),r],c,new T.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize()),parent)
}
function rocks(x,y,z,r,c=0x928272,parent=models){
 inst('rock',[x,y,z],[r,r*between(.4,1),r*between(.65,1.45)],new T.Color(c).multiplyScalar(between(.62,1.2)),[rand(),rand()*6,rand()],parent)
}
function tree(x,y,z,h,style=0){
 const trunk=0x614738
 rod([x,y-.2,z],[x,y+h*.73,z],.036*h,trunk)
 if(style===1){for(let k=0;k<6;k++)inst('leaf',[x,y+h*(.38+k*.102),z],[h*(.235-k*.029),h*.42,h*(.235-k*.029)],k%2?0x475c3e:0x314939,[0,rand()*3,0]);return}
 const wide=style===2?.58:.32
 for(let k=0;k<9;k++){
  const a=k*2.4,r=h*wide*rand(),u=x+r*cos(a),v=z+r*sin(a),b=y+h*(.78+rand()*.21)-r*.33
  rod([x,y+h*.43,z],[u,b,v],.011*h,trunk)
  inst('rock',[u,b,v],[wide*h*.58,h*(style===2?.09:.224),wide*h*.52],new T.Color(style===2?0x727843:0x557142).multiplyScalar(between(.6,1.22)),[.1,rand(),.1])
 }
}
function mark(t,p,i){marks.push([t,p,i])}
function ground(w,d,height,k='sand',u=140,v=140,tx=4,c=0xffffff){
 return grid(u,v,(a,b)=>{let x=(a-.5)*w,z=(b-.5)*d;return [x,height(x,z),z,x/tx,z/tx]},material(c,k))
}
const surfaces=new Map()
 function softRelief(id){
 if(!surfaces.has(id)){
 const src=window.relief[id]
 const arr=src.map((n,k)=>{
 if(k<257||k>=src.length-257||k%257===0||k%257===256)return n
 return n*.76+.06*(src[k-1]+src[k+1]+src[k-257]+src[k+257])
 })
 surfaces.set(id,arr)
 }
 return surfaces.get(id)
 }
 function valley(){
 const a=softRelief(site),lo=Math.min(...a),hi=Math.max(...a),base=a[128*257+128]
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide})
 let cs=[]
 const colors=[[0xf7f1dc,0xb5a374,0x74634e],[0x87714b,0xa6965c,0x7a864a],[0x655731,0xba8e50,0xffdf92],[0x515b38,0xa68554,0xe2ca90],[0x687651,0x9c975f,0xc1ae7f]][site].map(c=>new T.Color(c))
 let o=grid(256,256,(x,z,i,j)=>{
 const y=a[j*257+i],f=clamp((y-lo)/(hi-lo))*2
 cs.push(...colors[min(1,floor(f))].clone().lerp(colors[f<1?1:2],clamp(f-floor(f))).multiplyScalar(.98+noise(i/5,j/5)*.045-.20*(y%(site===3?4:site===0?100:25)===0)).toArray())
 return [(i-128)*40,(y-base)*dial/(site?1:8),(j-128)*40]
 },m)
 o.geometry.setAttribute('color',new T.Float32BufferAttribute(cs,3))
 for(let b of [-1,1])for(let axis of [0,1])grid(256,1,(u,v,i)=>{
 const x=axis?i:128+b*128,z=axis?128+b*128:i
 return [(x-128)*40,((v?a[z*257+x]:lo)-base)*dial/(site?1:8)-(v?0:200),(z-128)*40,u*10,v]
 },material(0x9b8875,'earth'))
 if(!site&&then){
 const water=mesh(new T.PlaneGeometry(2450,5200),new T.MeshStandardMaterial({color:0x598e9a,side:T.DoubleSide,transparent:true,opacity:.8}))
 water.rotation.x=-PI/2;water.position.set(-150,(1200-base)*dial/8,0)
 }
 mark('Return to site',[0,15,0],-1)
}
function group(parent=models){let g=new T.Group();parent.add(g);return g}
function patch(id,x,y,w,h,color=0xffffff){
 const m=material(color,id)
 m.customProgramCacheKey=()=>[id,x,y,w,h].join()
 m.onBeforeCompile=s=>s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`vec2 p=1.-abs(mod(vMapUv,2.)-1.); diffuseColor.rgb*=mix(vec3(0.72,0.61,0.47),texture2D(map,vec2(${x.toFixed(4)},${(1-y-h).toFixed(4)})+p*vec2(${w.toFixed(4)},${h.toFixed(4)})).rgb,${id===104?0.26:0.74});`)
 return m
}
function beam(a,b,y,h,d,c,parent=models,mat){
 const [x,z]=a,[X,Z]=b
 box((x+X)/2,y+h/2,(z+Z)/2,hypot(X-x,Z-z),h,d,c,-Math.atan2(Z-z,X-x),parent,mat)
}
function wall(a,b,y,h,d,c,parent=models,k=0){
 const dx=b[0]-a[0],dz=b[1]-a[1],l=hypot(dx,dz)
 const n=Math.ceil(l/.68),rows=Math.ceil(h/.256),ch=h/rows
 for(let j=0;j<rows;j++){
 let u=0
 for(let i=0;i<n+1&&u<.999;i++){
 const v=i===n?1:min(1,(i+1-(j%2?.46:0)+between(-.13,.13))/n)
 const p=t=>[a[0]+dx*t,a[1]+dz*t]
 beam(p(u),p(v),y+j*ch,ch*.98,d*between(.93,1.06),new T.Color(c).multiplyScalar(between(.68,1.18)),parent,k||undefined)
 u=v
 }
 }
}
function pathLine(ps,r,c,parent=models){
 for(let i=1;i<ps.length;i++)rod(ps[i-1],ps[i],r,c,parent)
}
function band(t,color,height,depth,width,z,parent=models){
 box(0,height-depth/2,z,width,depth,t,color,0,parent)
}
function disk(x,y,z,r,h,c,n=24,parent=models,rt=r){
 let o=mesh(new T.CylinderGeometry(rt,r,h,n),c,parent);o.position.set(x,y+h/2,z);return o
}
function stoneLine(p,q,y,h){wall(p,q,y,h,.44,0xc39e72)}
function grasses(x,y,z,n,r=1){
 for(let i=0;i<n;i++)inst('leaf',[x+rand()*.35*r,y+.11*r,z+rand()*.35*r],[.021*r,between(.22,.62)*r,.022*r],rand()<.48?0x999557:0xb59855,[rand()-.3,rand()*3,rand()-.5])
}

function playa(){
 const stages=[]
 const bed=(x,z)=>.006*stone(x*3,z*3)+.003*sin(x*27+z*3+.7*sin(z*7))+.001*noise(x*77,z*77)
 function relief(x,z){
 const t=clamp((max(abs(x)/4,abs(z)/7)-1)/2.5)
 return bed(x,z)+t*(then?.16*stone(x*.4,z*.3)-.025*x:.9+1.4*stone(x*.1,z*.09)+.44*sin(x*.81+z*.21)+.024*sin(x*15+z*3))
 }
 const m=material(then?0xe0c7a6:0xfff7e6,'ash')
 m.onBeforeCompile=s=>{
 s.uniforms.gypsum={value:tex(29)}
 s.fragmentShader='uniform sampler2D gypsum;\n'+s.fragmentShader.replace('#include <map_fragment>',`vec2 q=vMapUv;
 vec3 dune=texture2D(gypsum,vec2(.14,.44)+(.5-.5*cos(q*4.7))*vec2(.45,.36)).rgb;
 float blend=smoothstep(1.,2.4,max(abs(q.x)/2.,abs(q.y)/3.5));
 diffuseColor.rgb*=mix(texture2D(map,q).rgb,vec3(.77,.74,.66)+.32*dune,blend);`)
 }
 
 for(const [a,b,c,d] of [[-100,-4,-105,105],[4,100,-105,105],[-4,4,-105,-7],[-4,4,7,105]]){
 grid(146,165,(u,v)=>{const x=mix(a,b,u),z=mix(c,d,v);return [x,relief(x,z),z,x/2,z/2]},m)
 }
 if(then){
 const lake=new T.MeshStandardMaterial({color:0x6b9d9e,roughness:.29,side:T.DoubleSide})
 grid(25,140,(u,v)=>{const x=5+u*95,z=(v-.5)*210;return [x,-.169+.011*sin(x*4+sin(z)),z]},lake)
 }
 for(let k=0;k<440;k++){
 let x=between(-48,then?7:48),z=between(-44,44)
 if(abs(x)<5&&abs(z)<8)continue
 grasses(x,relief(x,z),z,12,between(.7,2.4))
 }
 const sand=material(then?0xe0c7a7:0xfff7e7,'ash')
 const nx=550,nz=1120
 const patchGeo=grid(nx,nz,(a,b)=>{let x=(a-.5)*8,z=(b-.5)*14;return [x,bed(x,z),z,x/2,z/2]},sand).geometry
 const p=patchGeo.attributes.position,orig=p.array.slice(),colors=new T.BufferAttribute(new Float32Array(p.count*3),3)
 patchGeo.setAttribute('color',colors);sand.vertexColors=true
 function print(x,z,l,side,a,type,n){
 const list=[]
 for(let i=max(0,floor((x-l+4)*nx/8));i<=min(nx,(x+l+4)*nx/8);i++)
 for(let j=max(0,floor((z-l+7)*nz/14));j<=min(nz,(z+l+7)*nz/14);j++){
 const k=j*(nx+1)+i,dx=(p.getX(k)-x)/l,dz=(p.getZ(k)-z)/l,X=side*(dx*cos(a)+dz*sin(a)),Z=dz*cos(a)-dx*sin(a)
 const f=(u,v,r,s)=>((X-u)/r)**2+((Z-v)/s)**2
 let t=min(f(0,.28,.136,.185),f(.065,.04,.098,.24),f(0,-.145,.192,.161))
 for(let e=0;e<5;e++)t=min(t,f(-.139+.076*e,-.37+.006*e*e,.059-.004*e,.079-.008*e))
 if(type==='mammoth')t=f(0,0,.456,.49)+.07*noise(X*13,Z*13)
 if(type==='sloth')t=min(f(0,.11,.226,.38),f(.058,-.24,.162,.22),f(-.061,-.408,.035,.157))
 if(t<1.35)list.push([k,(.032*pow(max(0,1-t),.74)-.004*exp(-(((t-1)/.19)**2)))*(l/.24)**.83])
 }
 stages.push([n,list])
 }
 for(let i=-9;i<=9;i++){
 const side=i%2?1:-1
 print(-.64+side*.084+.091*sin(i),.677*i,.235,side,.065*side,'person',0)
 print(.64+side*.061+.074*cos(i),.71*i+.14,.235,side,PI-.05*side,'person',3)
 }
 for(let i=0;i<6;i++)print(-1.08+(i%2?.044:-.044),2.6-i*.272,.132,i%2?1:-1,-.06,'child',1)
 for(let i=-3;i<=3;i++){
 print(i*1.12,-2.1+i*.13+(i%2?.29:-.29),.51,1,PI*.53,'mammoth',2)
 print(i*.98,-.4+i*.25+(i%2?.11:-.11),.42,1,PI*.55,'sloth',2)
 }
 adjust=()=>{
 p.array.set(orig);colors.array.fill(1)
 for(let [n,list] of stages)if(dial>=n)for(let [k,d] of list){
 const y=orig[k*3+1]-d*(dial===4?1.95:1)
 if(d>0&&y>p.getY(k))continue
 p.setY(k,y)
 const f=clamp(1-11*d,.31,1.1)
 colors.setXYZ(k,f,f*.994,f*.965)
 }
 p.needsUpdate=colors.needsUpdate=true;patchGeo.computeVertexNormals()
 marks.length=0;mark('Outward',[-.63,.025,3.56],1)
 if(dial>0)mark('Small prints',[-1.1,.025,1.75],2)
 if(dial>1)mark('Crossing',[.03,.03,-2.1],3)
 if(dial>2)mark('Return',[.65,.03,2.95],4)
 }
 adjust()
 if(!then)for(let i=0;i<20;i++)box(-1.39,.023,1.46+i*.05,.044,.014,.05,i%2?0x37312c:0xfff4cf)
}
const sands={id:'white-sands',short:'White Sands',name:'White Sands',where:'Tularosa Basin · New Mexico',land:'Lake Otero basin',past:'Late Pleistocene',initial:3,draw:playa,
 intro:['Follow two lines across the exposed playa. A half-buried trail can emerge briefly when moisture changes the color of the surface.','Walk a wet margin of ancient Lake Otero, before modern dunes formed. Use the slider to trace a possible order of track formation.'],
 slider:'Read the crossings',steps:['A larger walker goes outward.','Small footprints appear alongside.','Mammoth and ground sloth tracks cross.','A return trail follows roughly the same route.','All tracks · depth increased 1.95×'],
 select(i){dial=[3,0,1,2,3,3][i];adjust()},
 views:[
 ['Two journeys',[-.21,0,0],[2.1,9.9,10.6],'This compressed section illustrates how crossing prints establish relative time. In the earlier view, open Regional terrain to see a possible lake level.'],
 ['Outbound',[-.7,0,3.48],[.43,.87,.97],'A heel, a narrower arch and a broad forefoot record a moving foot. Rotate the light to see the toes. These contours are modeled examples.'],
 ['A smaller walker',[-.96,.01,1.9],[.1,1.51,1.43],'Small tracks appear intermittently. One explanation is that a larger walker carried a child and set them down for part of the journey [1]. The modern ruler spans one meter.'],
 ['Animal crossings',[0,0,-1.32],[.12,3.81,3.76],'Compare rounded mammoth impressions and elongated ground sloth tracks. Superposition can reveal sequence, without showing a face-to-face encounter.'],
 ['A return path',[.63,.015,2.95],[.13,1.71,-2.63],'The original route extends far beyond this sample. Track shape alone cannot establish the identity or relationship of the walkers.'],
 ['Shore and dunes',[2,0,1],[-12,5,13],'Compare modern gypsum dunes with a possible muddy lakeshore. This broader view places the same compressed trail against two different surfaces.']
 ],photos:[[301,'Dated track surface'],[3,'Bear impressions'],[1,'Dune field from above'],[22,'Gypsum flats'],[29,'Surface ripples'],[21,'Paleoenvironment artwork']],
 limit:'An illustrative trackway, not a mold of the original surface. The dated strata in the NPS photograph and studies [2, 3] are separate from the crossing story [1].',
 method:'Representative foot sizes and step lengths illustrate human and animal movement. Distances are compressed. The central lake window uses a 1,200 m water plane on present topography as a comparison. Regional terrain is intentionally coarse to avoid marking fragile tracks.',
 refs:[['National Park Service · original 3D footprint models','https://www.nps.gov/whsa/learn/nature/silt-to-simulation.htm'],['NPS · the out-and-back trail','https://www.nps.gov/whsa/learn/news/nr100920.htm'],['Geological background · Tularosa Basin','https://nmgs.nmt.edu/publications/guidebooks/downloads/53/53_p0029_p0051.pdf']]}

function drawGorge(){
 const width=198,D=156
 const river=z=>-14+7*sin(.068*z)+.07*z+2*cos(z*.11)
 const h=(x,z)=>{
 const r=abs(x-river(z))
 if(then)return -.06+.32*stone(x*.11,z*.1)+.009*x-1.15*exp(-(((x+18)/9)**2+((z+2)/12)**2))-.08*clamp(10-x)*sin(z*.25)
 const base=clamp((r-3+2.5*stone(x*.15,z*.19))/32)
 const g=base*16+.62*sin(base*18)+1.87*stone(x*.072,z*.088)+.33*stone(x*.72,z*.53)
 const level=clamp(1.52-max(abs(x)/6.35,abs(z)/6.35))
 return mix(g-8,.037*stone(x,z),level)
 }
 let terrain=patch(59,.15,.38,.3,.26,0xf4dfba)
 terrain.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 terrainPos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nterrainPos=position;')
 s.fragmentShader='varying vec3 terrainPos;\n'+s.fragmentShader.replace('#include <map_fragment>',`vec3 p=terrainPos;
 vec2 u=vec2(p.x+p.y,p.z+p.y*.53)*.061;
 vec3 a=texture2D(map,vec2(.15,.36)+(1.-abs(mod(u,2.)-1.))*vec2(.30,.26)).rgb;
 float b=sin(p.y*3.2)+.28*sin(p.y*11.);
 diffuseColor.rgb*=vec3(.36,.26,.19)+a*.47+.042*b;
 `)
 }
 for(let [x0,x1,z0,z1] of [[-99,-3,-78,78],[3,99,-78,78],[-3,3,-78,-3],[-3,3,3,78]]){
 grid(x1-x0>6?240:18,z1-z0>80?340:165,(u,v)=>{
 const x=mix(x0,x1,u),z=mix(z0,z1,v)
 return [x,h(x,z),z,x/10,z/10]
 },then?material(0xccb573,'grass'):terrain)
 }
 for(let s of [-1,1])for(let axis of [0,1])grid(280,26,(u,v)=>{
 let x=axis?99*s:(u-.5)*width,z=axis?(u-.5)*D:78*s
 return [x,mix(-16,h(x,z),v),z,u*13,v*5]
 },material(0xca8462,'earth'))
 const pond=new T.MeshStandardMaterial({color:0x739b89,roughness:.28,side:T.DoubleSide})
 if(then)grid(42,68,(a,b)=>{let x=-35+32*a,z=-24+44*b;return [x,-.48+.018*stone(x,z),z]},pond)
 for(let j=0;j<3500;j++){
 const x=between(-90,90),z=between(-72,72),y=h(x,z)
 if(abs(x)<6&&abs(z)<6||then&&y<-.43)continue
 if(j%(then?13:87)===0&&hypot(x,z)>6)tree(x,y,z,between(2,then?6.4:3.2),2)
 if(then||j%4===0)grasses(x,y,z,8,between(.5,2.3))
 if(!then)rocks(x,y,z,between(.07,.52),0x96674c)
 }
 const bands=[0x977553,0xc48353,0xe0cab0,0xaf7450,0x847063],layers=[]
 for(let j=0;j<5;j++){
 const g=group();layers.push(g)
 const y=-(j+1)*.47
 box(0,y+.235,0,6,.47,6,0xffffff,0,g,material(bands[j],'sand'))
 for(let s of [-1,1])for(let d of [0,1])grid(60,7,(u,v)=>{
 const t=(u-.5)*6,side=s*(2.979+.013*stone(t,v))
 return [d?t:side,y+.47*v+.039*sin(t*2.4),d?side:t,t*.6,.5*v]
 },material(bands[j],'ash'))
 }
 const finds=group()
 for(let i=0;i<128;i++){
 let x=between(-2.8,2.8),z=between(-2.8,2.8)
 const r=between(.022,.09)
 inst('rock',[x,-1.844,z],[r,.39*r,.78*r],i%2?0x40372e:0x857764,[rand(),rand(),rand()],finds)
 }
 for(let j=0;j<15;j++){
 let x=between(-2.4,2.4),z=between(-2.4,2.4)
 rod([x,-1.83,z],[x+.21,-1.823,z+.1],.025,0xdccca3,finds)
 inst('rock',[x,-1.825,z],[.046,.032,.055],0xdec9ad,[0,0,0],finds)
 }
 workedStone(0,-1.795,.02,.151,true,finds)
 workedStone(.19,-1.828,.11,.087,false,finds)
 workedStone(.114,-1.834,.23,.058,false,finds)
 if(!then){
 for(let i=-3;i<=3;i++){
 rod([-3,.16,i],[3,.16,i],.007,0xf6e2b3)
 rod([i,.16,-3],[i,.16,3],.007,0xf6e2b3)
 }
 for(let x of [-3,3])for(let z of [-3,3])rod([x,0,z],[x,.54,z],.037,0x71472a)
 for(let i=0;i<18;i++)box(-2.8,-.1*i,-2.8,.082,.1,.082,i%2?0xf6efe0:0xac3325)
 }
 adjust=()=>{layers.forEach((g,i)=>g.visible=i>=dial);finds.visible=dial===4}
 adjust()
 mark('Trench',[0,.24,0],1);mark(then?'Spring':'Channel',[-18,then?0:-7,-2],3)
}
const olduvai={id:'olduvai',short:'Olduvai',name:'Olduvai Gorge',where:'FLK Zinj · Tanzania',land:'Olduvai and the side gorge',past:'1.84 million years ago',draw:drawGorge,initial:4,select(i){dial=i===3&&then?0:4;adjust()},
 slider:'Peel back the teaching trench',steps:['Surface restored','First cut · upper sediment','Deeper cut · changing sediment','Light band · a volcanic marker','Illustrative finds level · stones and bone fragments'],
 intro:['Compare an eroded gorge with a landscape before incision. The teaching trench keeps the same position in both periods.','A possible wooded patch near fresh water. A spring and ponds may have drawn hominins and animals here [1, 3].'],
 views:[
 ['Two landscapes',[-7,0,0],[51,48,64],'The modern gorge exposes beds that accumulated in very different surroundings. Try the earlier period to remove the ravine and see one proposed habitat.'],
 ['The excavation',[0,-1.03,0],[2.32,7.9,4.16],'Move the slider to expose a sample surface. Light volcanic deposits can connect sections across a landscape. The grid is one meter square.'],
 ['Stone and bone',[0,-1.78,.02],[.51,.58,.62],'Illustrative material on the exposed floor. Researchers use marks, associations and spatial patterns to test how remains accumulated [2]. Compare the museum artifacts.'],
 ['Water and woodland',[-18,-.35,-2],[5,16,19],'In the past view, the shallow pool and its wooded margin illustrate a proposed freshwater refuge. Today, erosion has opened the landscape.'],
 ['The gorge wall',[-10,-1,12],[-11,6,12],'Switch to Today for the exposed slopes. In the regional terrain view, look for the junction of the gorges.']
 ],photos:[[42,'Gorge viewpoint'],[59,'Eroded beds'],[81,'Ancient lake and springs'],[49,'Stratigraphic column'],[41,'Stone tools'],[48,'Fossil comparison']],
 limit:'The near view is a geological illustration. Its slopes, trench, layer thicknesses, finds and vegetation are representative. Photographs include comparisons across Olduvai.',
 method:'The 1.84 Ma FLK Zinj landscape draws on published freshwater and paleoecology interpretations. The block is separate from the sampled regional elevation grid. A repeated sample from the gorge photograph supplies surface color.',
 refs:[['Olduvai Geochronology and Archaeology Project','https://www.olduvaiproject.org/project/'],['Freshwater spring study · full paper','https://olduvaiproject.org/wp-content/uploads/a-spring-and-wooded-habitat-at-flk-zinj-and-their-relevance-to-origins-of.pdf']]}

function drawTepe(){
 const lime=patch(104,.4,.47,.04,.043),later=group(),wood=0x745138
 ground(95,95,(x,z)=>-.1+clamp((hypot(x,z)-30)/9)*(noise(x/6,z/6)*3-.11*hypot(x,z)+2),'earth')
 function pillar(x,z,h,a,detail=false){
 const g=group();g.position.set(x,0,z);g.rotation.y=a
 const s=h/5.5
 g.scale.setScalar(s)
 box(0,2.16,0,.58,4.32,1.13,0xfff4dc,0,g,lime)
 box(0,4.91,-.13,.66,1.18,2.23,0xfff4dc,0,g,lime)
 if(!detail)return
 const c=0xdcc498
 for(let d of [-1,1]){
 pathLine([[d*.3,3.83,-.27],[d*.3,2.18,-.39],[d*.3,1.77,.54],[d*.14,1.73,.59]],.059,c,g)
 for(let j=0;j<5;j++)rod([d*.15,1.74-j*.042,.59],[d*.021,1.7-j*.042,.59],.019,c,g)
 }
 box(0,1.29,0,.66,.2,1.19,c,0,g)
 for(let j=-3;j<=3;j++)box(j*.079,1.29,.6,.036,.124,.02,wood,0,g)
 inst('ball',[.308,2.75,.12],[.051,.145,.39],c,[.28,0,0],g)
 inst('rock',[.31,2.91,.48],[.062,.136,.196],c,[0,0,0],g)
 for(let j of [-1,1]){
 pathLine([[.31,2.75,j*.27+.1],[.31,2.51,j*.32+.12],[.31,2.48,j*.32+.21]],.033,c,g)
 inst('leaf',[.32,3.05,.46+j*.055],[.045,.16,.052],c,[0,0,0],g)
 }
 pathLine([[.31,2.72,-.17],[.31,2.52,-.31],[.31,2.33,-.23]],.065,c,g)
 }
 function ring(x,z,w,d,n,pairs,levels,id){
 disk(x,-.13,z,w,.15,material(0xceba91,'sand'),48).scale.z=d/w
 for(let k=0;k<levels;k++){
 const pt=t=>[x+(w+k*1.32)*cos(t)+.35*sin(t*3),z+(d+k*1.19)*sin(t)+.25*cos(t*4)]
 for(let j=0;j<48;j++){
 const a=tau*j/48,p=pt(a),q=pt(a+tau/48)
 if(abs(j-11.5)<(id==='A'?6:1.2))continue
 wall(p,q,0,then?2.64-k*.64:.35+1.6*noise(j*.24,x+k),.76,0xd4bc98)
 if(!k)beam(p,q,.03,.4,1.65,0xb59d7b)
 }
 }
 for(let j=0;j<n;j++){
 const a=tau*j/n+.12
 if(abs(a-PI/2)<.21)continue
 pillar(x+(w-.42)*cos(a),z+(d-.42)*sin(a),then?3.25:between(1.1,3.36),-PI/2-a)
 }
 for(let [u,v] of pairs)pillar((u-385)/17.2,(v-806)/17.2,id==='D'?5.5:then?4.4:3.45,.19,id==='D')
 const top=id==='D'?5.61:4.55
 for(let i=0;i<28;i++){
 let a=i*tau/28
 rod([x,top,z],[x+w*cos(a),2.76,z+d*sin(a)],.094,wood,roof)
 }
 disk(x,2.84,z,w+.14,top-2.68,material(0xb69964,'earth'),48,roof,.5).scale.z=d/w
 mark('Building '+id,[x,then?top+.3:3.9,z],({D:1,C:3,B:4,A:5})[id])
 }
 ring(-3.78,-11.27,7.65,5.88,12,[[276,582],[361,569]],1,'D')
 ring(9.3,1.45,6.54,5.8,10,[[517,819],[586,803]],3,'C')
 ring(-7.91,5.7,5.51,4.28,10,[[208,914],[259,893]],1,'B')
 ring(-3.8,18.28,4.72,5.24,8,[[298,1102],[347,1097]],1,'A')
 for(let i=-3;i<=3;i++)for(let j=0;j<2;j++){
 const x=i*5,z=-19-j*3.6+rand()*.4
 for(let [p,q] of [[[x,z],[x+5,z]],[[x,z],[x,z-3.6]],[[x,z-3.6],[x+5,z-3.6]]])wall(p,q,0,between(.5,1.42),.53,0xb49c7a,later)
 }
 for(let i=0;i<1400;i++){
 let x=between(-22,22),z=between(-21,21)
 if([[-4,-11,8],[9,1,10],[-8,6,6],[-4,18,6]].every(([a,b,r])=>hypot(x-a,z-b)>r))rocks(x,0,z,between(.12,.43),0xbd9e76)
 }
 adjust=()=>later.visible=dial===1;adjust()
}
const tepe={id:'gobekli',name:'Göbekli Tepe',short:'Göbekli Tepe',where:'Şanlıurfa · Türkiye',land:'The limestone ridge',draw:drawTepe,past:'Early Neolithic',roof:true,initial:0,
 slider:'Compare building forms',steps:['Round enclosures','Add later rectangular walls for comparison'],
 select(i){if(i&&then)roof.visible=roofOn=false},
 intro:['Explore four excavated enclosures. The modern shelter is omitted so you can look straight down.','Try removing the hypothetical roofs. These structures changed over time. The comparison brings different phases together [1, 2].'],
 views:[['Four enclosures',[0,0,1],[10,49,39],'Compare the arrangement with the plan below. Researchers have proposed a shared geometric design for B, C and D [1].'],
 ['The pair in D',[-4,2.45,-13],[1,5,10],'Two tall central stones stand inside a ring of smaller uprights. Look for the T profile from the side.'],
 ['Arms and fox',[-1.23,2.48,-13.68],[2.7,.44,1.44],'Look for a bent arm, fingers above the belt and a fox on the flank. Compare this simplified carving with the two detail photographs.'],
 ['Nested walls of C',[9,1,1],[3,19,9],'Successive circuits narrow the space around the pair. The opening faces the approach from the south.'],
 ['Across B',[-8,1.4,6],[-3,5,7],'Walk around the uprights and look back toward the much larger Building D.'],
 ['The southern approach',[-4,1,18],[4,6,10],'A is drawn with a wide opening. Move the comparison slider and zoom out to see how differently a row of rectangular rooms partitions space.']],
 photos:[[133,'Excavation plan'],[100,'Enclosure'],[104,'T pillars'],[303,'Arm and fox'],[306,'Building D detail'],[308,'Museum replica'],[111,'Excavations'],[119,'Ridge']],
 limit:'Central pairs and enclosure sizes follow the linked plan approximately. Individual blocks, relief shapes, the later rooms and roof forms are illustrative.',
 method:'Plan distances use a scale of about 17 pixels per meter on the displayed source image. A crop from the pillar photograph supplies stone tone. The third paper is a speculative interpretation and does not determine the geometry.',
 refs:[['German Archaeological Institute · field photographs','https://www.dainst.org/blogs/goebekli-tepe-in-images/594'],['Building D · excavation team','https://artsandculture.google.com/asset/building-d-g%C3%B6bekli-tepe/6AF23w0Z3LUmFA?hl=en']]}

function drawHouses(){
 const base=(x,z)=>-max(0,hypot(x,z)-7)*.26
 ground(110,110,(x,z)=>min(-.14,base(x,z)-.5)+noise(x/3,z/3)*.17,'sand')
 const plaster=0xe3cba7,clay=0xaf7852,timber=0x755032,white=0xffefd1,ochre=0xa04725
 const mud=patch(139,.32,.56,.056,.058)
 const shell=group(),detail=group()
 function ladder(x,y,z,h,p){
 for(let i of [-.27,.27])rod([x+i,y,z],[x+i,y+h+.6,z-.8],.055,timber,p)
 for(let j=.28;j<h+.44;j+=.31)rod([x-.27,y+j,z-.8*j/(h+.6)],[x+.27,y+j,z-.8*j/(h+.6)],.036,timber,p)
 }
 function house(x,y,z,w,d,h,main=false){
 const p=main?models:shell,r=main?roof:shell
 box(x,y-2.2,z,w,4.4,d,main?plaster:0xc59b73,0,p)
 const a=x-w/2,b=z-d/2
 for(let t of [-1,1]){
 const H=then?h:between(.35,1.3)
 box(x,y+H/2,z+t*(d-.35)/2,w,H,.35,main&&then?white:plaster,0,p,then?undefined:mud)
 const K=then?h:between(.48,1.43)
 box(x+t*(w-.36)/2,y+K/2,z,.36,K,d-.6,plaster,0,p,then?undefined:mud)
 if(!then)for(let j=0;j<16;j++)rocks(a+rand()*w,y+H,z+t*(d-.35)/2,.14,0xc39c79,p)
 }
 if(!then){
 if(!main)box(x-.86,y+.3,z,d*.045,.6,d-.72,0xbc916d,0,p)
 return
 }
 const Y=y+h
 for(let i=.3;i<w;i+=.54)if(i<w-2||i>w-1)rod([a+i,Y,b],[a+i,Y,b+d],.094,timber,r)
 for(let [X,Z,W,D] of [[0,0,w-2,d],[w-1,0,1,d],[w-2,0,1,d-2],[w-2,d-1,1,1]])
 box(a+X+W/2,Y+.14,b+Z+D/2,W,.2,D,0xd4ae80,0,r)
 ladder(a+w-1.5,y,b+d-.86,h,p)
 if(!main&&rand()<.45){
 box(x,Y+.266,z,2,.05,1.43,ochre,0,r)
 for(let j=-4;j<=4;j++)box(x+j*.21,Y+.297,z,.048,.021,1.41,plaster,0,r)
 }
 }
 for(let i=-4;i<=4;i++)for(let j=-5;j<=5;j++){
 if(!i&&!j||hypot(i,j)>5.1||rand()<.09)continue
 const x=i*8.65,z=j*6.96
 house(x,max(-max(0,hypot(x,z)-9)*.22,base(x,z)),z,8.45,6.78,between(2.48,3.48))
 }
 house(0,0,0,8.45,6.78,2.95,true)
 if(then){
 for(let j=0;j<19;j++)for(let i=0;i<9;i++)box(.51+i*.084,.019,.03+j*.059,.081,.025,.054,(j+i)%4?0xb27b45:0x825d38)
 for(let j=0;j<6;j++)rod([-.2+.087*j,.09,2.64],[-.22+.087*j,.12,1.55],.037,0x86542c)
 }
 const H=then?2.95:.74
 for(let [x,z,w,d] of [[-2.42,-1.14,.32,4.1],[-2.42,2.39,.32,1.38],[-3.27,.24,1.45,.3],[.17,-1.65,5.2,.29],[3.87,-1.65,.42,.29]]){
 box(x,H/2,z,w,H,d,plaster)
 }
 for(let i=0;i<5;i++){
 const x=-1.58+i*1.23
 for(let t of [-1,1]){
 box(x,.255,-2.43+t*.47,1.16,.51,.099,0xdabe9a)
 box(x+t*.54,.255,-2.43,.11,.51,.94,0xdabe9a)
 }
 if(then)for(let k=0;k<75;k++)inst('rock',[x+between(-.44,.44),.33+rand()*.08,-2.43+between(-.39,.39)],[.067,.048,.058],0xbb8942)
 }
 for(let z of [-.58,1.97])box(-1.2,.16,z,2.13,.32,1.83,white)
 box(-1.16,.34,.5,2.23,.68,.39,plaster)
 function horn(x,y,z,d,r){
 let a=[x,y,z]
 for(let i=1;i<=9;i++){
 const t=i/9,b=[x+r*.22*sin(t*PI),y+r*t*t,z+d*r*sin(t*1.94)]
 rod(a,b,r*(.17-.016*i),i<4?0xd9b688:0x805b3c,detail);a=b
 }
 }
 for(let j=0;j<3;j++)horn(-1.88+j*.69,.65,.52,1,.46)
 if(then){
 box(-2.235,1.71,.51,.09,1.28,1.76,0x8e6344,0,detail)
 inst('rock',[-2.02,1.61,.53],[.22,.365,.24],0xd2af80,[0,0,.24],detail)
 for(let t of [-1,1])horn(-2.04,1.77,.53+t*.16,t,.63)
 for(let i=0;i<21;i++)for(let j=0;j<3;j++)box(-1.94+i*.28,1.26+j*.19,3.017,.159,.159,.018,ochre,0,detail)
 for(let x of [-1.94,3.62])for(let z of [-1.23,2.85])rod([x,0,z],[x,3,z],.112,timber)
 }
 for(let [x,z] of [[3.28,1.23],[1.16,1.92]]){
 disk(x,0,z,.58,.11,0x794a30)
 for(let j=0;j<23;j++)rocks(x+.59*cos(j*tau/23),.14,z+.59*sin(j*tau/23),.123,clay)
 if(then&&x>2){
 inst('ball',[x,.16,z],[.62,.61,.62],clay)
 box(x-.591,.25,z,.12,.27,.38,0x392115)
 }
 }
 for(let i=0;i<8;i++){
 let x=between(.1,2.85),z=between(-1.18,-.81)
 inst('ball',[x,.18,z],[.167,.204,.167],clay,[0,0,0],detail)
 disk(x,.32,z,.1,.09,clay,18,detail);disk(x,.409,z,.083,.004,timber,18,detail)
 }
 adjust=()=>{shell.visible=dial>0;detail.visible=dial!==1};adjust()
 mark('House 52',[0,then?3.7:1.3,0],1);mark('Horn bench',[-1,.92,.52],2);mark('Bins',[1,.68,-2.53],3)
}
const catal={id:'catalhoyuk',name:'Çatalhöyük',short:'Çatalhöyük',where:'East Mound · Türkiye',land:'Konya Plain',past:'Neolithic household',draw:drawHouses,roof:true,initial:2,
 slider:'House and neighbors',steps:['Isolate the detailed house','Settlement without small finds','Settlement with household details'],
 select(i){if(i&&then)roof.visible=roofOn=false;dial=i===1?0:2;adjust()},
 intro:['Follow the low partitions from a central living area into narrower rooms. The excavated remains span many building episodes [3].','A possible household before the fire that damaged Building 52 [1]. Use Show roof to see how a ladder might reach a connected roofscape.'],
 views:[['A mound of houses',[0,0,0],[24,30,31],'Compare adjacent roof levels with exposed house plans. The neighboring houses illustrate density. Their footprints are schematic.'],
 ['Inside Building 52',[0,.4,0],[.3,10,3.5],'West is left. A narrow partition separates rooms 91 and 92 from the larger space 94. Space 93 runs along the north side.'],
 ['Horns on the bench',[-1.41,1,.52],[2.39,.68,.53],'Three horn cores on the bench. In the household view a horned skull faces into the room. Compare the museum display in the gallery.'],
 ['Storage bins',[.85,.38,-2.45],[.92,3.31,.44],'Low walls divide the northern storage space into bins. The contents here suggest one use.'],
 ['Cooking and entry',[2.44,.7,1.62],[-2.25,1.49,-1.72],'Fire installations help trace cooking activities [2]. The ladder and oven placement are proposed. The painted band is an illustrative pattern.']],
 photos:[[142,'Excavation'],[154,'South Area'],[139,'Room surfaces'],[145,'Platforms'],[137,'Horn display'],[159,'Aurochs mural'],[164,'Across the plain'],[174,'Site collection']],
 limit:'Building 52 guides the room relationships. Dimensions, roofs, neighboring buildings, interior colors and movable objects are interpretive. Today shows exposed archaeology without protective shelters.',
 method:'The excavation report describes the western platforms, horn bench and northern storage rooms. The surrounding mound is a cutaway illustration. Exposed walls sample the room photograph.',
 refs:[['Building 52 · excavation archive','https://www.catalhoyuk.com/archive_reports/2005/ar05_13.html'],['Çatalhöyük Research Project','https://www.catalhoyuk.com/']]}

function drawForum(){
 const blocks=group(),roads=group(),marble=0xe2d9c3,tile=0xa64e32,brick=0xba7651,stone=0xad9376,ash=0x81766b
 const mortar=patch(217,.42,.46,.056,.05)
 ground(750,750,()=>-.19,'grass',90,90,11)
 for(const [street,ps] of window.forum){
 const h=then?between(3.9,6.2):between(.6,2.41)
 for(let i=1;i<ps.length;i++){
 const p=ps[i-1],q=ps[i]
 if(street){beam(p,q,-.18,.13,4.7,ash,roads);continue}
 beam(p,q,-.15,h,.56,then?0xd5ab86:stone,blocks)
 if(then)beam(p,q,h-.16,.26,1.07,tile,blocks)
 }
 if(then){
 const shape=new T.Shape(ps.map(([x,z])=>new T.Vector2(x,-z)))
 let o=mesh(new T.ShapeGeometry(shape),material(0xca7951,'earth'),blocks);o.rotation.x=-PI/2;o.position.y=h
 }
 }
 adjust=()=>{roads.visible=dial>=1;blocks.visible=dial===2};adjust()
 box(1,-.134,-13,195,.08,175,0xb49f82)
 for(let x of [-19,19])for(let i=0;i<80;i++)box(x,.16,i*1.43-54,3.24,.09,1.4,0xbfaf95)
 for(let j=0;j<20;j++)for(let i=0;i<12;i++)box(-86+i*5.6,.119,36+j*1.3,5.55,.069,1.264,new T.Color(0xc09878).multiplyScalar(between(.88,1.04)))
 for(let i=0;i<16;i++){
 const z=(i%8)*7.9-27,x=i<8?-15.86:15.86
 box(x,.25,z,1.22,.27,2.5,stone)
 if(then)box(x,.83,z,1.07,.98,2.12,marble)
 }
 box(0,-.06,0,45,.25,127,0xbcb296)
 for(let i=-9;i<=9;i++)for(let j=-28;j<=28;j++){
 if(!then&&rand()<.19)continue
 box(i*1.8,.091,j*2.04,1.78,.08,2.02,new T.Color(0xd7cfb7).multiplyScalar(between(.8,1.09)))
 }
 function col(x,z,b,h,r,red=false,ok=false){
 const H=then||ok?h:between(.35,h*.79),c=red?brick:marble
 box(x,b+.115,z,r*2.8,.23,r*2.8,marble)
 const pole=(y,l,R,k)=>inst('pole',[x,y+l/2,z],[R,l,R],k)
 pole(b+.23,.16,r*1.19,marble)
 const n=Math.ceil(H/(red?.23:1.1))
 for(let i=0;i<n;i++)pole(b+.39+H*i/n,H/n*.99,r*(1-i*.125/n),new T.Color(c).multiplyScalar(between(.84,1.05)))
 if(red||r>.62){
 const count=red?20:24
 for(let j=0;j<count;j++){
 const a=tau*j/count,dx=cos(a)*r,dz=sin(a)*r
 rod([x+dx*.97,b+.39,z+dz*.97],[x+dx*.85,b+.39+H,z+dz*.85],r*.067,red?0xad6244:0xe9dfcd)
 }
 }
 if(then||ok){
 for(let j=0;j<3;j++)pole(b+H+.39+j*.116,.12,r*(1.03+j*.16),marble)
 box(x,b+H+.8,z,r*2.92,.16,r*2.92,marble)
 }
 }
 function hall(x,z,w,d,h,face=0){
 box(x,-.05,z,w,.29,d,0xc6af8d)
 const path=[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]
 for(let i=0;i<4;i++){
 const p=path[i],q=path[(i+1)%4],n=Math.ceil(hypot(p[0]-q[0],p[1]-q[1])/3)
 for(let j=0;j<n;j++){
 if(i===face&&abs((j+.5)/n-.5)<.129)continue
 const pt=u=>[mix(p[0],q[0],u/n),mix(p[1],q[1],u/n)]
 const H=then?h:between(.67,min(5,h))
 beam(pt(j),pt(j+1),0,H,.82,then?0xdac39d:0xffffff,models,then?undefined:mortar)
 if(then)beam(pt(j),pt(j+1),.31,1.19,.86,0x974936)
 }
 }
 }
 function pitched(x,z,w,d,y,rise,along=false){
 const g=group(roof);g.position.set(x,y,z);g.rotation.y=along?PI/2:0
 for(let t of [-1,1]){
 const len=hypot(w/2,rise)
 inst('box',[w*t/4,rise/2,0],[len,.26,d],tile,[0,0,-t*Math.atan2(rise,w/2)],g)
 for(let j=-d/2;j<=d/2;j+=.49)rod([0,rise+.16,j],[w*t/2,.16,j],.069,0xd07c54,g)
 }
 for(let i=0;i<16;i++)for(let t of [-1,1])box(0,rise*(i+.5)/16,t*(d/2-.33),w*(1-(i+.5)/16),rise/16,.28,marble,0,g)
 }
 for(let t of [-1,1]){
 for(let j=0;j<=30;j++){
 let z=-53+j*3.72,ok=t===-1&&j>=18&&j<=21||t===1&&j>=24&&j<=26
 col(t*17.9,z,.1,4.7,.39,false,ok)
 if(then||ok&&j!==(t<0?21:26))box(t*17.9,5.91,z+1.86,1.23,.75,3.78,marble)
 if(then&&j%2===0)col(t*17.9,z,6.27,2.81,.29)
 }
 box(t*20.6,6.26,2.8,6,.32,115,tile,0,roof)
 box(t*20.6,10.12,2.8,6.2,.38,115,tile,0,roof)
 for(let j=-4;j<=4;j++){
 const z=j*11.4
 box(t*14.6,.54,z,2.42,.87,2.22,stone);box(t*14.6,1.09,z,2.61,.26,2.47,marble)
 }
 }
 function temple(x,z,w,d,h){
 const r=w/14
 box(x,1.36,z,w,2.86,d,stone);box(x,2.86,z,w+.48,.24,d+.52,marble)
 for(let j=0;j<14;j++)box(x,(j+1)*.106,z+d/2+(13.5-j)*.41,w*.86,(j+1)*.212,.421,marble)
 for(let i=0;i<6;i++)col(x+(i-2.5)*w/6,z+d/2-1.31,3,h,r)
 for(let t of [-1,1])for(let j=1;j<4;j++)col(x+t*w*5/12,z+d/2-1.31-j*2.6,3,h,r)
 for(let t of [-1,1])box(x+t*(w/2-.55),3+(then?h:1.38)/2,z-4.8,1.03,then?h:1.38,d-10,stone)
 box(x,3+h+.97,z,w+.55,1.12,d+.32,marble,0,roof)
 pitched(x,z,w+1.5,d+1,4.5+h,w*.234)
 }
 temple(0,-74.5,14,29,8)
 hall(-39,-2,34,55,2);temple(-39,-7,11,19,6.6)
 for(let t of [-1,1])for(let j=0;j<13;j++)col(-39+t*13,-25+j*3.9,.1,4,.39,false,j===5)
 hall(-55,48.5,65,26,1)
 for(let t of [-1,1]){
 for(let j=0;j<12;j++)col(-81+j*4.59,48.5+t*7.44,.1,9,.78,true)
 for(let j=1;j<=2;j++)col(t<0?-81:-30.51,41.06+j*4.96,.1,9,.78,true)
 }
 for(let j=0;j<6;j++)box(-84-j*.53,.16*(j+1),48.5,.55,.32*(j+1),12,marble)
 pitched(-55,48.5,27,66,10.03,5,true)
 hall(-40,-53,34,39,1)
 for(let j=0;j<8;j++)box(-41,then?2.5:.93,-71+j*4.8,31,then?5:1.86,.44,stone)
 box(-24,1.31,-31,1.45,.38,3.9,marble);for(let i of [-1,1])box(-24,.57,-31+i*1.57,1.29,1.12,.38,stone)
 for(let j=0;j<5;j++)disk(-24,1.495,-32.38+j*.68,.31-j*.029,.02,ash)
 hall(53,-69,53,41,3)
 for(let j=0;j<12;j++)col(52+5.5*cos(tau*j/12),-69+5.5*sin(tau*j/12),.12,4.31,.35)
 disk(52,5.22,-69,6.6,2.8,tile,12,roof,.04)
 for(let t of [-1,1])for(let j=0;j<10;j++)box(29+j*4.86,then?2.6:.98,-69+t*17.5,.46,then?5.2:1.96,6,stone)
 hall(39,-16,28,17,3);hall(61,15,66,44,3)
 for(let t of [-1,1])for(let j=0;j<15;j++)col(37+j*3.41,15+t*14,.1,5,.43)
 for(let j=0;j<3;j++)hall(-16+j*16,71,15.6,19,0)
 for(let [l,p,i] of [['Jupiter',[0,9,-62],1],['Basilica',[-52,6,49],2],['Apollo',[-39,7,0],3],['Market',[52,7,-69],4],['Measures',[-24,2,-31],5],['Eumachia',[61,6,15],6]])mark(l,p,i)
}
const pompeii={id:'pompeii',name:'Pompeii',short:'Pompeii',where:'Civic Forum · Italy',land:'Pompeii and the Vesuvian slopes',draw:drawForum,past:'Before the eruption',roof:true,initial:2,
 slider:'Surrounding city',steps:['Civic core','Add mapped streets','Streets and surrounding blocks'],
 intro:['Follow the long plaza from the Basilica toward the Temple of Jupiter. Compare a standing stretch of colonnade with its broken neighbors [2].','A possible intact Forum. Earthquake repairs and changes were still shaping the district before the eruption [1, 3].'],
 views:[['The civic center',[2,1,-9],[81,129,166],'Zoom out for the surrounding city. The close model follows the axis of the plaza. North is upper right when the plaza is upright.'],
 ['Temple of Jupiter',[0,5,-65],[6,6,32],'Climb the broad stair visually and compare the surviving podium with a proposed six-column front.'],
 ['Inside the Basilica',[-58,3,48.5],[32,3,1],'Two long rows of brick columns divide the hall into aisles. The stepped tribunal stands at the far end.'],
 ['Sanctuary of Apollo',[-39,3,-5],[6,16,28],'A raised temple stands in a separate porticoed court alongside the Forum.'],
 ['The Macellum',[52,1,-69],[19,26,18],'Twelve supports mark a round structure in the middle of the market. Switch periods to try a possible canopy.'],
 ['Public measures',[-24,1.36,-31],[4.2,3.6,1.29],'The Mensa Ponderaria used cavities of different capacities. Dark circles indicate openings schematically. See the gallery for the actual stone.'],
 ['Building of Eumachia',[61,2,15],[-37,38,26],'The large court on the east side belongs to a complicated sequence of civic construction [3].']],
 photos:[[190,'Across the Forum'],[236,'Jupiter podium'],[181,'Colonnade'],[195,'Column details'],[192,'Forum detail'],[205,'Basilica columns'],[217,'Masonry'],[264,'Excavated remains'],[271,'Basilica detail']],
 limit:'The focus is the Forum district. Heights, survival, roofs and furnishings are illustrated. Simplified outer blocks show context and do not reconstruct individual houses.',
 method:'Mapped extents were rotated to align the Forum. Street paths and surrounding outlines come from OpenStreetMap contributors, adapted under ODbL 1.0. A cropped masonry photograph colors the lower walls.',
 refs:[['Pompeii Archaeological Park · guide','https://pompeiisites.org/wp-content/uploads/A-Guide-to-the-Pompeii-Excavations-2.pdf'],['© OpenStreetMap contributors · ODbL','https://www.openstreetmap.org/copyright']]}

const sites=[sands,olduvai,tepe,catal,pompeii]
const ids=sites.map(s=>s.id)
let current,timeValue,roofOn=false,timer,frame
function button(el,txt,run){const b=document.createElement('button');b.textContent=txt;b.onclick=run;el.append(b);return b}
function link(el,txt,url){const a=document.createElement('a');a.textContent=txt;a.href=url;a.target='_blank';a.rel='noopener';el.append(a)}
function photo(k,txt){
 const [url,ref,au,lic,terms,title]=pics[k],e=$('#credit'),i=$('#zoom img')
 i.src=url;i.alt=txt;i.className='';e.replaceChildren();link(e,title,ref);e.append(' · '+au+' · ')
 if(terms)link(e,lic,terms);else e.append(lic)
 e.append(' · Display copy resized. '+([181,190,195,236].includes(+k)?'Visitors blurred. ':'')+''+([29,59,104,139,217].includes(k)?'A cropped sample also appears in the 3D study under the same license.':''))
 $('dialog').showModal()
}
function dispose(){
 if(!models)return
 models.traverse(o=>{if(o.isInstancedMesh)o.dispose();else if(o.geometry)o.geometry.dispose();if(o.material&&!mats.has(o.material))o.material.dispose()})
 for(const m of mats.values())m.dispose()
 scene.remove(models)
}
function build(){
 ready=false;dispose();seed=372+site
 groups=new Map();mats=new Map();models=new T.Group();roof=new T.Group()
 scene.add(models);models.add(roof);roof.visible=roofOn;marks=[];adjust=null
 if(regional)valley();else current.draw()
 finish()
 ready=true;render()
}
function draw(){
 if(!ready)return
 const d=cam.position.distanceTo(orbit.target),r=clamp(d*1.14,.27,8200)
 cam.near=max(.002,d*.001);cam.far=max(300,4.8*d,regional?32000:0);cam.updateProjectionMatrix()
 const phi=+$('#angle').value*PI/180
 const light=[1.38*sin(phi),site===0?.48:1,1.38*cos(phi)]
 sun.target.position.copy(orbit.target);sun.position.copy(orbit.target).add(V(...light).multiplyScalar(2*r))
 sun.shadow.normalBias=r*.0007
 Object.assign(sun.shadow.camera,{near:.01,far:r*7,left:-r,right:r,top:r,bottom:-r})
 sun.shadow.camera.updateProjectionMatrix()
 scene.fog=new T.FogExp2(0xd7cfc1,.16/max(d,8))
 gl.render(scene,cam)
 const scale=(regional&&site===0?8:1)*d*2*Math.tan(cam.fov*PI/360)*100/canvas.clientHeight
 $('#scale').textContent='100 px ≈ '+(scale<1?(scale*100).toFixed(1)+' cm':scale>1000?(scale/1000).toFixed(1)+' km':scale.toFixed(scale<10?1:0)+' m')
 $('#pin').replaceChildren()
 if(!show)return
 const used=[]
 for(let [txt,p,i] of marks){
 const v=V(...p).project(cam),x=(1+v.x)*canvas.clientWidth/2,y=(1-v.y)*canvas.clientHeight/2
 if(i===view&&!regional||v.z<0||v.z>1||x<58||x>canvas.clientWidth-58||y<100||y>canvas.clientHeight-55||used.some(([a,b])=>abs(a-x)<135&&abs(b-y)<36))continue
 used.push([x,y])
 const el=button($('#pin'),txt,()=>i<0?region():go(i));el.style.left=x+'px';el.style.top=y+'px'
 }
}
function render(){cancelAnimationFrame(frame);frame=requestAnimationFrame(draw)}
function size(){const w=canvas.clientWidth,h=canvas.clientHeight;gl.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();render()}
function go(i,focus=true){
 if(regional){regional=false;dial=timeValue;build()}
 view=(i+current.views.length)%current.views.length
 $('#view').value=view
 if(focus&&current.select)current.select(view)
 const [label,p,v,note]=current.views[view]
 $('h2').textContent=label;$('#note').textContent=typeof note==='function'?note():note
 if(focus){
 orbit.target.copy(V(...p));cam.position.copy(orbit.target).add(V(...v).multiplyScalar(cam.aspect<1?1.35:1));orbit.update()
 }
 update();render()
}
function update(){
 $("#where").textContent=current.where
 $('#today').classList.toggle('on',!then);$('#past').classList.toggle('on',then)
 $('#region').textContent=regional?'Return to site':'Regional terrain'
 $('#roof').hidden=!current.roof||regional||!then;$('#roof').classList.toggle('on',roofOn)
 $('#roof').textContent=roofOn?'Remove roof':'Show roof'
 $('#period').hidden=regional;$('#period').style.display=regional?'none':'flex'
 $('#abstract').textContent=regional?'Present relief · '+(site===0?'81.92':'10.24')+' km across, north at the far edge on reset. The marker locates the broader area. Return to the site for the interpreted close-up.':current.intro[+then]
 const sl=$('#slider')
 sl.min=regional?1:0;sl.max=regional?6:current.steps.length-1;sl.value=dial
 $('#slice label').textContent=regional?'Vertical exaggeration':current.slider
 $('output').textContent=regional?dial+'× elevation · '+(site===0?320:40)+' m grid':current.steps[dial]
}
function region(){
 if(regional){go(view);return}
 regional=true;timeValue=dial;dial=site===3?6:3;build();orbit.target.set(0,0,0);cam.position.set(0,9400,8700);orbit.update()
 $('h2').textContent=current.land
 const a=window.relief[site]
 $('#note').textContent=(site===0&&then?'Blue shows a schematic central window flooded to 1,200 m on modern relief. It is not a traced shoreline. ':'')+'Elevations range from '+min(...a)+' to '+max(...a)+' m in this window. The center is approximate. Elevation tiles from Mapzen Terrarium, sampled at '+(site===0?320:40)+' m. This surface is independent of the close model.'
 update();render()
}
function period(x){
 if(regional)return
 then=x;roofOn=then&&current.roof===true&&view===0;build();go(view,false)
}
function start(){
 site=max(0,ids.indexOf(location.hash.slice(1)))
 $('#article').href='../world-'+["human-family","hadar-oldowan","gobekli-catalhoyuk-anatolia","gobekli-catalhoyuk-anatolia","pompeii-rome-ostia"][site]+'.html'
 current=sites[site];regional=false;then=false;view=0;roofOn=false;dial=current.initial||0
 document.title=current.name+' · Deep time'
 $('#angle').value=site===0?-58:-36;$('#where').textContent=current.where;$('h1').textContent=current.name;$('#past').textContent=current.past
 $('#sites').replaceChildren()
 sites.forEach(({short},i)=>button($('#sites'),short,()=>{location.hash=ids[i]}).classList.toggle('on',site===i))
 $('#view').replaceChildren();current.views.forEach(([txt],i)=>$('#view').add(new Option(txt,i)))
 $('#gallery').replaceChildren()
 for(const [k,txt] of current.photos){
 const b=button($('#gallery'),'',()=>photo(k,txt)),img=new Image(),span=document.createElement('span')
 img.src=pics[k][0];img.alt=txt;span.textContent=txt+' ＋';b.append(img,span)
 }
 $('#limits').textContent=current.limit
 const e=$('#refs');e.replaceChildren();$('#evidence').open=false
 e.append(current.method)
 for(let [t,u] of current.refs)link(e,t,u)
 link(e,'Elevation · Mapzen / AWS Terrain Tiles','https://registry.opendata.aws/terrain-tiles/')
 papers[site].forEach(([t,u,by,url],i)=>{
 const a=document.createElement('div');a.className='paper';a.textContent='['+(i+1)+'] '+by;link(a,t,u);link(a,'View in Consensus ↗',url);e.append(a)
 })
 $('aside').scrollTop=0;$('#status').hidden=true
 build();go(0);document.body.dataset.site=ids[site]
}
$('#view').onchange=e=>go(+e.target.value);$('#back').onclick=()=>go(view-1);$('#next').onclick=()=>go(view+1)
$('#home').onclick=()=>{if(regional){orbit.target.set(0,0,0);cam.position.set(0,9400,8700);orbit.update()}else go(view)}
$('#region').onclick=region
$('#roof').onclick=()=>{roofOn=!roofOn;roof.visible=roofOn;update();render()}
$('#today').onclick=()=>period(false);$('#past').onclick=()=>period(true)
$('#slider').oninput=e=>{
 dial=+e.target.value;update()
 if(adjust){adjust();render()}else build()
}
$('#angle').oninput=render
 $('#light').onclick=()=>{const x=$('#sunbox');x.hidden=!x.hidden;$('#light').classList.toggle('on',!x.hidden)}
 $('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
$('#labels').onclick=()=>{show=!show;$('#labels').classList.toggle('on',show);render()}
$('#zoom img').onclick=e=>e.target.classList.toggle('big')
$('#close').onclick=()=>$('dialog').close()
document.onkeydown=e=>{
 if($('dialog').open||e.target.matches('input,select')||e.ctrlKey||e.altKey)return
 const k=e.key.toLowerCase()
 if(!['w','a','s','d'].includes(k))return
 const v=cam.getWorldDirection(V());v.y=0;v.normalize()
 if('ad'.includes(k))v.cross(cam.up)
 v.multiplyScalar(cam.position.distanceTo(orbit.target)*.044*(e.shiftKey?4:1)*('as'.includes(k)?-1:1))
 orbit.target.add(v);cam.position.add(v);render()
}
orbit.addEventListener('change',render);new ResizeObserver(size).observe(canvas);size()
window.addEventListener('hashchange',start)
start()

// A diagram of conchoidal flaking, with a striking platform and distinct dorsal ridges.
// Shapes are deliberately illustrative and do not reproduce a catalogued find.
function workedStone(x,y,z,r,core,parent){
 const points=[],n=core?11:8
 for(let i=0;i<n;i++){
 const a=i*tau/n,q=.75+.25*hash(i,Math.floor(r*1000))
 points.push(V(r*q*cos(a),r*(.09*hash(i,9)-.09),r*q*.77*sin(a)))
 points.push(V(r*q*.74*cos(a),-r*(core?.36:.08),r*q*.61*sin(a)))
 }
 if(core){
 for(let i=0;i<6;i++)points.push(V(r*(.42*cos(i*tau/6)-.16),r*(.46+.15*hash(i,32)),r*.39*sin(i*tau/6)))
 }else{
 points.push(V(-r*.62,r*.28,0),V(r*.43,r*.12,r*.065),V(-r*.53,r*.21,r*.34))
 }
 const shape=new ConvexGeometry(points),attr=shape.getAttribute('position')
 const cols=[]
 for(let j=0;j<attr.count;j++){
 const val=.69+hash(Math.floor(j/3),18)*.31
 cols.push(val,val*.95,val*.84)
 }
 shape.setAttribute('color',new T.Float32BufferAttribute(cols,3))
 const m=new T.MeshStandardMaterial({roughness:.66,color:core?0x756758:0x978368,flatShading:true,vertexColors:true})
 const piece=mesh(shape,m,parent);piece.position.set(x,y,z);piece.rotation.y=hash(75,Math.floor(r*1000))*3
}
viewTools({canvas,cam,orbit,home:()=>{if(ready)go(0)},redraw:render,labels:()=>$('#labels').click()})
