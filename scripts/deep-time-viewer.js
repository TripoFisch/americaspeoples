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
 const colors=[[0x59694b,0x796e53,0xc1b39c],[0x87714b,0xa6965c,0x7a864a],[0x9b794b,0xbd8554,0xe9c491],[0x82704a,0xaa7954,0xcfb790],[0x687651,0x9c975f,0xc1ae7f]][site].map(c=>new T.Color(c))
 let o=grid(256,256,(x,z,i,j)=>{
 const y=a[j*257+i],f=clamp((y-lo)/(hi-lo))*2
 cs.push(...colors[min(1,floor(f))].clone().lerp(colors[f<1?1:2],clamp(f-floor(f))).multiplyScalar(.975+noise(i/5,j/5)*.06).toArray())
 return [(i-128)*40,(y-base)*dial,(j-128)*40]
 },m)
 o.geometry.setAttribute('color',new T.Float32BufferAttribute(cs,3))
 for(let b of [-1,1])for(let axis of [0,1])grid(256,1,(u,v,i)=>{
 const x=axis?i:128+b*128,z=axis?128+b*128:i
 return [(x-128)*40,((v?a[z*257+x]:lo)-base)*dial-(v?0:200),(z-128)*40,u*10,v]
 },material(0x9b8875,'earth'))
 mark('Return to site',[0,15,0],-1)
}
function caveWall(path,h,base=0,scale=.55){
 const curve=new T.CurvePath();for(let i=1;i<path.length;i++)curve.add(new T.LineCurve3(V(path[i-1][0],0,path[i-1][1]),V(path[i][0],0,path[i][1])));const L=curve.getLength()
 const n=Math.ceil(L*8),pts=curve.getSpacedPoints(n),angle=pts.map((p,i)=>pts[min(i+1,n)].clone().sub(pts[max(0,i-1)]).normalize())
 function wall(u,v,i){
 const p=pts[i],dir=angle[i],t=base+v*(h(p.x,p.z)-base),a=u*L
 const f=sin(v*PI)*scale*(stone(a*.73,t*.83)+.39*noise(a*.5,t*3)+.31*sin(2.6*t+noise(a,t)*2))
 return [p.x+dir.z*f,t,p.z-dir.x*f,a/3,t/3]
 }
 const surface=material(0xffffff,'stone',false)
 if(site===0){
 surface.map=tex(17)
 surface.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`vec2 uvWall=1.-abs(mod(vMapUv,2.)-1.);
 diffuseColor.rgb*=texture2D(map,vec2(.035,.49)+uvWall*vec2(.19,.29)).rgb*1.35;`)}
 }
 grid(n,28,wall,surface)
 for(let j=0;j<n;j+=2){
 const p=pts[j],t=h(p.x,p.z)
 for(let b=0;b<4;b++)rocks(p.x+between(-.38,.38),base+rand()*.22,p.z+between(-.38,.38),between(.1,.47),0x948575)
 for(let b=0;b<1;b++)inst('rock',[p.x,between(base,t),p.z],[between(.1,.27),between(.12,.33),between(.17,.35)],new T.Color(0x988e80).multiplyScalar(between(.78,1.28)),[rand()*.5,rand()*6,rand()*.4])
 }
}
function dig(x,z,w,d,depth,stages=5){
 const colors=[0x645143,0x99724d,0xc6af88,0x886653,0xbd8d59,0x6c5950,0xa08a6b,0x867160,0xad7f64]
 const group=new T.Group();group.position.set(x,0,z);models.add(group)
 const layers=[]
 for(let k=0;k<stages;k++){
 const y=-depth*(k+1)/stages,height=depth/stages
 const band=new T.Group();group.add(band);layers.push(band)
 const layer=colors[k],bed=material(new T.Color(layer).multiplyScalar(2.25),'sand')
 const ripple=(x,z,k)=>k===0?0:height*(.15*sin(x*1.85+k+z*.57)+.096*stone(x*2,z*2+k))
 for(let side of [-1,1])for(let along of [true,false]){
 grid(64,4,(u,v)=>{
 const a=along?w*(u-.5):side*w/2,b=along?side*d/2:d*(u-.5)
 return [a,y+height*v+mix(ripple(a,b,k+1),ripple(a,b,k),v),b,u*(along?w:d)/1.4,v*.55]
 },bed,group)
 }
 grid(40,40,(u,v)=>{const a=w*(u-.5),b=d*(v-.5);return [a,y+height+ripple(a,b,k),b,a*.7,b*.7]},material(colors[k]),band)
 for(let j=0;j<120;j++){
 const p=rand()<.5,r=between(.012,.057)
 rocks(p?between(-w/2,w/2):w*(rand()<.5?-.5:.5),y+between(.12,.83)*height,p?d*(rand()<.5?-.5:.5):between(-d/2,d/2),r,rand()<.45?0xcbbca5:0x453a36,group)
 }
 }
 box(x,-depth-.08,z,w,.16,d,0x5a483b)
 for(let side of [-1,1]){
 box(x+side*(w/2+.02),-depth/2,z,.03,depth,d+.03,0x655245)
 box(x,-depth/2,z+side*(d/2+.02),w,.03+depth,.03,0x655245)
 }
 if(!then){
 for(let side of [-1,1])for(let t of [-1,1]){
 let X=x+w*.5*side,Z=z+d*.5*t
 rod([X,-.05,Z],[X,.43,Z],.024,0x554737)
 }
 for(let i=0;i<=Math.round(w);i++){
 let a=x+w*(i/Math.round(w)-.5);rod([a,.39,z-d*.5],[a,.39,z+d*.5],.006,0xe8d1a2)
 }
 for(let i=0;i<=Math.round(d);i++){
 let a=z+d*(i/Math.round(d)-.5);rod([x-w*.5,.39,a],[x+w*.5,.39,a],.006,0xe8d1a2)
 }
 for(let i=0;i<floor(depth*10);i++)box(x-w/2+.045,-depth+.05+i*.1,z-d/2+.045,.076,.1,.076,i%2?0xffffff:0xb5462d)
 }
 return k=>layers.forEach((b,j)=>b.visible=j>=k)
}
function den(){
 const P=([x,z])=>[(x-216)/30.2,(z-324)/30.2]
 const path=[[27,736],[48,710],[43,672],[61,560],[34,478],[9,487],[4,415],[35,370],[55,320],[130,240],[199,207],[271,226],[308,210],[357,126],[472,116],[516,138],[541,136],[573,187],[552,201],[521,195],[488,208],[374,210],[341,266],[342,330],[385,341],[422,335],[446,314],[469,308],[507,320],[543,305],[603,322],[679,346],[699,382],[793,441],[840,572],[889,580],[962,558],[963,604],[826,630],[800,598],[742,483],[720,463],[636,440],[604,439],[602,467],[546,472],[491,484],[407,484],[388,439],[338,435],[244,411],[205,430],[196,460],[199,610],[231,700],[222,737]].map(P)
 const pit=[[.28,-.02,5.16,4.36,3.5],[9.31,2.52,6.92,2.65,3],[6.25,-5.25,2.4,1.65,2.4]]
 const H=(x,z)=>2.22+1.05*exp(-((z-2)**2)/6)+3.3*exp(-((x+.8)**2)/29-(z*z)/18)+.32*stone(x,z)
 caveWall(path,H,-.15)
 const shape=new T.Shape(path.map(([x,z])=>new T.Vector2(x,-z)))
 for(let [x,z,w,d] of pit){
 shape.holes.push(new T.Path([[-1,-1],[-1,1],[1,1],[1,-1]].map(([a,b])=>new T.Vector2(x+a*(w/2+.016),-z+b*(d/2+.016)))))
 }
 const floorGeo=new T.ShapeGeometry(shape);floorGeo.rotateX(-PI/2)
 const fl=mesh(floorGeo,material(0xe3d1b7,'sand'));fl.position.y=.015
 const base=new T.ExtrudeGeometry(shape,{depth:3.72,bevelEnabled:false});base.rotateX(-PI/2);base.translate(0,-3.74,0)
 mesh(base,material(0x988776,'earth'))
 const levels=pit.map(p=>dig(...p))
 adjust=()=>levels.forEach(fn=>fn(5-dial))
 adjust()
 // Concave plan with a vaulted cover. Refine the roof triangles to follow the hall.
 const sh=new T.Shape(path.map(([x,z])=>new T.Vector2(x,-z)))
 const top=new T.ShapeGeometry(sh).toNonIndexed(),pts=top.attributes.position
 const vs=[],uv=[]
 function add(a,b,c,n){
 if(n>0){const e=a.clone().lerp(b,.5),f=b.clone().lerp(c,.5),g=c.clone().lerp(a,.5)
 add(a,e,g,n-1);add(e,b,f,n-1);add(g,f,c,n-1);add(e,f,g,n-1);return}
 for(const {x,y} of [a,b,c]){
 const z=-y,t=H(x,z)-.25+4.3*exp(-((x+.6)**2)/10-z*z/11)+1.85*exp(-((x+2.8)**2)/2-((z-9)**2)/30)+.43*stone(x*2,z*2)
 vs.push(x,t,z);uv.push(x*.41,z*.41)
 }
 }
 for(let j=0;j<pts.count;j+=3)add(...[0,1,2].map(i=>V().fromBufferAttribute(pts,j+i)),4)
 top.dispose();const outline=new T.CurvePath();for(let i=1;i<path.length;i++)outline.add(new T.LineCurve3(V(path[i-1][0],0,path[i-1][1]),V(path[i][0],0,path[i][1])))
 grid(620,8,(u,v)=>{
 const pos=outline.getPointAt(u),x=pos.x,z=pos.z
 return [x,H(x,z)-.65+v*(.82+4.3*exp(-((x+.6)**2)/10-z*z/11)+1.85*exp(-((x+2.8)**2)/2-((z-9)**2)/30)),z,30*u,2*v]
 },material(0xb6aa99,'stone'),roof)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();mesh(g,material(0xbeb5ac,'stone'),roof)
 for(let j=0;j<220;j++)rocks(between(-6,-.2),between(-.68,-.15),between(13.7,15.3),rand()*.63)
 if(!then){
 for(let j=0;j<38;j++)box(-3.05,.175,14.9-j*.265,1.47,.095,.253,j%4===0?0x937454:0xb29169)
 for(let s of [-1,1]){
 const x=-3.05+.71*s
 for(let i=0;i<=6;i++)rod([x,.18,5.08+1.6*i],[x,1.17,5.08+1.6*i],.041,0x7b5b41)
 rod([x,1.17,5.08],[x,1.17,14.68],.055,0x85643f)
 }
 }else for(let j=0;j<130;j++)rocks(-3+between(-1.52,1.52),.022,between(3.8,13.1),between(.02,.125),0x756759)
 mark('Main Chamber',[.5,.4,0],1);mark('East',[6.3,.6,-5.3],2);mark('South',[9.3,.6,2.8],3);mark('Entrance',[-3,1,12],4)
}
const denisova={
 name:'Denisova Cave',short:'Denisova',where:'Altai · Southern Siberia',past:'Pleistocene',roof:true,draw:den,land:'Anuy Valley',
 intro:['Three chambers preserve different parts of a long record. Slide through the deposits or add the vault and travel in from the entrance.','The walkway and strings are gone. The open sections remain as a teaching aid. Select a period to compare the evidence.'],
 slider:'Through the sediments · older → younger',steps:[
 'Deep section · deposits span roughly 300,000 years [1].',
 '250–170 thousand years ago · early Denisovan mitochondrial DNA [2].',
 'By the end of that interval Neanderthal DNA appears too [2].',
 'After 80,000 years ago · South adds substantial Denisovan evidence [1].',
 'About 45,000 years ago · first modern human sediment DNA here [2].',
 'Surface · much of the long sequence lies out of sight.'],
 views:[
 ['The three chambers',[8.1,0,3],[2,35,17],'The entrance is at lower left. Follow the Main Chamber toward two narrower galleries. The model follows the published plan orientation, with north toward the upper left.'],
 ['Main Chamber',[.4,-1,0],[-1.3,8.5,3.25],'The grid spans the excavation. The red and white staff is marked in ten-centimeter intervals. Fine sediments can preserve microscopic evidence of animals and traces of burning [3].'],
 ['East Chamber',[6.2,-.3,-5.3],[-1,5.5,1.53],'Main and East supplied much of the early chronological record. Different sedimentation rates prevent a simple depth-for-date match across rooms [1].'],
 ['South Chamber',[9.3,-.65,3],[1.3,8,2.4],'Renewed work here filled gaps in the other chambers. Evidence for several populations across the cave does not prove that they all used it together [1, 2].'],
 ['Entrance passage',[-3,1.45,4.9],[0,.5,9.5],'Show the roof for an approach through the entrance. The chamber rises into a high vault. Lighting is increased for visibility.']
 ],
 photos:[[13,'Limestone hillside'],[5,'Entrance stairs'],[8,'Chamber interior'],[17,'Weathered rock']],
 limit:'Interpretive cutaway. Bands show relative time. They are not continuous or synchronized beds. The East test square and all vertical profiles are illustrative.',
 method:'Plan proportions follow the 3 m bar in Jacobs et al., figure 1 [1]. The model simplifies bends, the vault, access structures and trenches. The slider shows a sequence of evidence. A mirrored sample of the weathered rock photograph textures the walls under the same license.',
 refs:[['UNESCO · Denisova Cave','https://whc.unesco.org/en/tentativelists/6625/'],['Published cave plan · Figure 1','https://www.nature.com/articles/s41467-025-60140-6/figures/1']]
}
function siteS(){
 const steps=[0,.552,1.139,1.712],off=[.06,-.032,.046,-.045],theta=[8,11,3,10]
 const survey=new T.MeshStandardMaterial({map:tex(35),side:T.DoubleSide})
 const strip=grid(650,116,(u,v)=>{
 const x=(u-.5)*2.15,z=(v-.5)*.342
 let y=.005*stone(x*21,z*21)+.002*stone(x*94,z*94)
 for(let i=0;i<4;i++){
 const t=theta[i]*PI/180,a=x+.856-steps[i],b=z-off[i]+x*.044
 const X=a*cos(t)-b*sin(t),Z=(a*sin(t)+b*cos(t))*(i%2?-1:1)
 const heel=((X+.074)/.055)**2+((Z-.001)/.048)**2
 const mid=((X+.014)/.076)**2+((Z-.012)/.043)**2
 const front=((X-.066)/.062)**2+((Z+.003)/.062)**2
 const f=min(heel,mid,front)
 y-=.031*clamp(1-f)**.77+.003*exp(-f*1.07)
 }
 return [x,y,z,(4+u*553)/561,1-(8+v*84)/430]
 },survey)
 box(0,-.103,0,2.152,.079,.345,0x987052)
 for(let side of [-1,1])for(let axis of [0,1])grid(400,1,(u,v)=>{
 const id=axis?(side===1?116:0)*651+Math.round(u*650):Math.round(u*116)*651+(side===1?650:0)
 const p=strip.geometry.attributes.position
 return [p.getX(id),v?p.getY(id):-.066,p.getZ(id)]
 },0xaa8160)
 for(let i=0;i<4;i++){
 const x=steps[i]-.856
 if(i<3){
 rod([x,.003,.25],[steps[i+1]-.856,.003,.25],.0023,0x4d392c)
 mark([552,587,573][i]+' mm',[(steps[i]+steps[i+1])/2-.856,.001,.39],4)
 }
 rod([x,.003,.21],[x,.003,.285],.0025,0x4d392c)
 }
 const raw=strip.geometry.attributes.position,orig=raw.array.slice()
 adjust=()=>{
 for(let i=0;i<raw.count;i++)raw.setY(i,orig[i*3+1]*(dial===3?1.65:1))
 raw.needsUpdate=true;strip.geometry.computeVertexNormals()
 survey.map=dial===1?null:tex(35)
 survey.color.set(dial===1?0xc7ad89:0xffffff)
 tex(35).offset.y=dial===2?-.35:0
 survey.needsUpdate=true
 }
 adjust()
}
function tracks(){
 if(view===4){siteS();return}
 // Approximate centers read from two portions of the open Site G diagram. Forward points down -Z.
 const left=[[.16,.03],[.42,.1],[.9,.015],[1.08,.045],[1.34,-.06],[1.58,.018],[1.84,-.04],[2.03,.018],[2.29,-.065],[2.55,-.02],[2.91,-.11],[3.74,-.08],[4.14,-.19],[4.4,-.26],[4.68,-.18]]
 const right=[[.19,.012],[.46,.095],[.86,.018],[1.13,.09],[1.32,-.01],[1.5,.068],[1.78,-.004],[2.07,.06],[2.34,-.018],[2.63,.04],[2.92,-.034],[3.2,.036],[3.56,.009]]
 const strips=[left,right],offsets=[-.62,.49]
 const stations=[[],[]]
 for(let j=0;j<2;j++)for(let [i,[z,x]] of strips[j].entries()){
 const X=x+offsets[j],Z=z-2.36,sign=i%2?1:-1
 stations[j].push([X,Z,j?.225:.18,sign,j===1?2:1])
 if(j===1)stations[j].push([X+sign*.014,Z+.045+sin(i)*.019,.209,sign,3])
 }
 const floorY=(x,z)=>.0032*stone(4*x,4*z)+.0009*noise(x*68,z*68)+.00027*hash(floor(x*450),floor(z*450))
 const slab=material(0xf2d5af,'ash')
 const slab2=material(0xeadaca,'ash')
 const sections=[[-1.25,-.11],[-.11,1.25]]
 const sheets=[]
 for(let j=0;j<2;j++){
 const [x0,x1]=sections[j]
 const o=grid(310,1300,(a,b)=>{let x=mix(x0,x1,a),z=mix(-2.68,2.68,b);return [x,floorY(x,z),z,x/1.3,z/1.3]},then?slab:slab2)
 const positions=o.geometry.attributes.position,initial=positions.array.slice(),cs=new T.BufferAttribute(new Float32Array(positions.count*3),3)
 o.geometry.setAttribute('color',cs);o.material.vertexColors=true
 const changes=[]
 for(const [px,pz,l,foot,track] of stations[j]){
 const angle=foot*.084+.055*sin(pz*3.6)
 for(let iy=max(0,floor((pz+2.68-.16)*1300/5.36));iy<min(1301,(pz+2.68+.16)*1300/5.36);iy++)for(let ix=max(0,floor((px-x0-.09)*310/(x1-x0)));ix<min(311,(px-x0+.09)*310/(x1-x0));ix++){
 const i=iy*311+ix,X=positions.getX(i)-px,Z=positions.getZ(i)-pz
 const x=foot*(X*cos(angle)+Z*sin(angle))/l,z=(Z*cos(angle)-X*sin(angle))/l
 function q(a,b,r,s){return ((x-a)/r)**2+((z-b)/s)**2}
 let d=min(q(.005,.304,.142,.184),q(.064,.069,.104,.241),q(.005,-.136,.202,.158),q(-.077,.176,.063,.185)+.51)
 for(let t=0;t<5;t++)d=min(d,q(-.131+t*.077,-.39+.013*t+.008*t*t,.062-t*.0067,.089-t*.011))
 if(d<1.35){
 const value=.021*max(0,1-d)**.78-.0017*exp(-(((d-1)/.19)**2))
 changes.push([i,value,track])
 }
 }
 }
 sheets.push(function(){
 positions.array.set(initial);cs.array.fill(1)
 for(let [i,d,k] of changes){
 if(k===3&&dial===1||k===2&&dial===2)continue
 const y=positions.getY(i),b=initial[3*i+1]-d*(dial===3?2.6:1)
 if(y<b&&d>0)continue
 positions.setY(i,b)
 const shade=1-clamp(d*29,-.1,.59);cs.setXYZ(i,shade,shade*.99,shade*.965)
 }
 cs.needsUpdate=positions.needsUpdate=true;o.geometry.computeVertexNormals()
 })
 }
 adjust=()=>sheets.forEach(s=>s());adjust()
 for(let i=0;i<5;i++)box(0,-.128-.115*i,0,2.51,.112,5.37,[0xb69979,0x87725c,0xc19362,0x655445,0x62483a][i])
 if(!then){
 for(let j=0;j<50;j++)box(-1.126,.009,-.5+j*.02,.049,.007,.02,j%5===0?0xb04c34:j%2?0xf2e3c8:0x252d30)
 for(let j=0;j<4;j++)box(.92,.022,-2.05-j*.15,.64,.055+j*.035,.15,j%2?0x987654:0xc4ac8c)
 }else{
 for(let s of [-1,1])box(2.75*s,-.13,0,3,.256,5.35,0xbfa07d)
 for(let s of [-1,1])box(0,-.13,5.35*s,8.5,.256,5.35,0xbfa07d)
 for(let j=0;j<170;j++){
 const x=between(-12,12),z=between(-11,11)
 if(abs(x)<1.5&&abs(z)<3.25)continue
 if(j%17===0)tree(x,-.18,z,between(1.6,3.5),2)
 for(let k=0;k<23;k++)inst('leaf',[x+rand()*.34,.04,z+rand()*.34],[.008,between(.18,.41),.009],0x958352,[rand()*.64,rand(),rand()-.5])
 }
 ground(30,30,(x,z)=>-.032+.25*stone(x*.38,z*.38)*clamp((hypot(x,z)-5)/3),'sand',160,160,2)
 for(let j=0;j<320;j++){let s=rand()<.5?-1:1,x=between(1.5,5)*s,z=between(-6,5);rocks(x,0,z,between(.02,.1),0xa78860)}
 }
 mark('G1',[-.689,.06,-.5],1);mark('G2 / G3',[.54,.06,-.58],2)
}
const laetoli={name:'Laetoli',short:'Laetoli',where:'Site G · Tanzania',past:'3.66 million years ago',draw:tracks,
 land:'Southern Serengeti',slider:'Separate overlapping impressions',
 steps:['Combined trackway · illustrative depth','Lift the G3 impressions to see G2','Lift G2 to isolate possible G3 impressions','Combined · depth increased 2.6× for visibility'],
 intro:['The protected trail is shown as an exposed teaching cast. Slide between the impressions or move close to a heel.','A possible walk over moist volcanic ash. Track centers follow selected published groups. Grass and trees give landscape context.'],
 views:[
 ['Walking side by side',[0,0,0],[.62,5.9,4.24],'One trail runs beside a second set of overlapping impressions. The two lines do not reveal who walked together or whether they were related [1, 2].'],
 ['G1 · smaller footprints',[-.65,-.005,-.521],[.14,.4,.42],'The depressions include a heel, an outer edge, the ball and a line of toes. The model uses a representative 18 cm print length. Estimates vary by method.'],
 ['G2 and G3 · overprinting',[.55,0,-.59],[.23,.47,.48],'Try isolating each trail. These proposed outlines show why successive footfalls complicate measurements. The second walker’s exact placement remains uncertain [1].'],
 ['Look along the trail',[0,.015,-.7],[.09,.68,3.34],'Low light brings out the rims of shallow depressions. Compare the exposed Site S test pit in the photographs. Site S is a separate discovery [3].'],
 ['Site S · measured steps',[0,0,.02],[0,1.96,1.43],'A separate test pit, L8. Read the three measured steps from left to right. The photo and color rendering come from the same published figure [3]. Heights are illustrative.']
 ],
 photos:[[35,'Site S · step measurements'],[20,'Impression detail'],[32,'Site G plan'],[34,'Laetoli landscape'],[23,'Museum cast'],[39,'Site S · test pit'],[26,'Site S · two trails']],
 limit:'Interpretive sample of Site G, with gaps compressed. The original trail was reburied for conservation. Site S photos are comparisons.',
 method:'The diagram linked under Site G plan informed selected center positions. Site S uses measured spacings with a texture sampled from the Masao et al. figure as cropped on Commons (CC BY-SA 4.0). The two Site G groups are juxtaposed to compare footfalls. Depths, toes and overlaps are synthetic. Approximate lengths of 180, 225 and 209 mm follow figures discussed by Masao and colleagues [3].',
 refs:[['Getty · conserving the trackway','https://www.getty.edu/projects/hominid-trackway-laetoli/conservation-program/'],['Smithsonian · Laetoli footprints','https://humanorigins.si.edu/evidence/behavior/footprints/laetoli-footprint-trails']]}

function hadarScene(){
 const channel=z=>-24+8*sin(.093*z)+3*cos(z*.16)
 const river=(x,z)=>abs(x-channel(z))
 const levee=(x,z)=>exp(-(((river(x,z)-6)/2.6)**2))
 const spread=(x,z)=>exp(-(((z-sin(.2*x)*2)/(5+clamp(x+18,0,40)*.35))**2))*clamp(1-(x-2)/24)*clamp((x+21)/6)
 const bed=(x,z)=>-.21+.025*sin(.48*x)+.115*stone(x*.14,z*.14)+.24*spread(x,z)
 const H=(x,z)=>{
 const r=river(x,z),s=spread(x,z),grain=.046*stone(x*1.87,z*1.87)
 if(then)return bed(x,z)-1.92*clamp((6-r)/2.8)+levee(x,z)*(.54-.52*exp(-((z/3)**2)))+grain-.34*s
 const hill=.5+.5*sin(x*.17+sin(z*.28))
 const cut=clamp((hypot(x,z)-1.2)/20)
 return bed(x,z)+grain+cut*(.135*x-1.44+3.4*abs(stone(x*.086,z*.086))+.92*hill-1.9*exp(-((sin(z*.23+x*.05)*2)**2)))-1.1*clamp((4-r)/4)
 }
 const surf=ground(96,88,H,then?'grass':'sand',340,320,6)
 const a=surf.geometry.attributes.position,cols=[]
 for(let i=0;i<a.count;i++){
 const x=a.getX(i),y=a.getY(i),z=a.getZ(i)
 const m=then?new T.Color(0xe1cc89).lerp(new T.Color(0xa0744e),spread(x,z)*.85):new T.Color(0xffd9ae).lerp(new T.Color(0xa66c49),clamp(.42+.34*sin(y*8)+.3*sin(y*18)))
 cols.push(...m.toArray())
 }
 surf.geometry.setAttribute('color',new T.Float32BufferAttribute(cols,3));surf.material.vertexColors=true
 for(let s of [-1,1])for(let w of [0,1])grid(220,38,(u,v)=>{
 const x=w?s*48:(u-.5)*96,z=w?(u-.5)*88:s*44
 return [x,mix(-10,H(x,z),v),z,u*14,v*3]
 },material(0xc8b799,'earth'))
 if(then){
 const water=new T.MeshStandardMaterial({color:0x708b7b,roughness:.32,transparent:true,opacity:.9,side:T.DoubleSide})
 grid(24,160,(u,v)=>{const z=(v-.5)*88,x=channel(z)+(u-.5)*10.7;return [x,-.55+.029*stone(x*2,z),z]},water)
 for(let j=0;j<165;j++){
 const x=between(-41,42),z=between(-41,41)
 if(river(x,z)>6.1&&spread(x,z)<.32&&(river(x,z)<12||rand()<.24))tree(x,H(x,z),z,between(1.7,5.8),2)
 }
 for(let j=0;j<1250;j++){
 const x=between(-45,45),z=between(-42,42)
 if(river(x,z)<6||spread(x,z)>.47)continue
 for(let q=0;q<8;q++)inst('leaf',[x+rand()*.18,H(x,z)+.12,z+rand()*.18],[.025,between(.28,.61),.028],0xac9a4e,[rand()-.4,rand(),rand()-.4])
 }
 }else{
 for(let j=0;j<5300;j++){
 let x=between(-41,43),z=between(-40,41)
 if(j<2300){x*=.095;z*=.12}
 const r=j<2300?between(.008,.055):between(.05,.3)
 rocks(x,H(x,z),z,r,rand()<.33?0x613d29:0xb18552)
 if(rand()<.014&&r>.08)tree(x,H(x,z),z,between(.3,1.3),2)
 }
 for(let j=0;j<7;j++)box(.31,H(.31,.18-j*.05)+.023,.18-j*.05,.054,.018,.05,j%2?0x322f26:0xf5ede0)
 for(let [x,z,l,t] of [[-.09,0,.21,.38],[.03,-.11,.13,1.33],[.13,.1,.062,.72],[-.24,.14,.126,-.28],[-.06,-.21,.13,1.9]]){
 const y=H(x,z)+.036,b=[x+cos(t)*l,y,z+sin(t)*l]
 rod([x,y,z],b,.012,0xd3b27a)
 for(let [u,v,w] of [[x,y,z],b])inst('rock',[u,v,w],[.031,.018,.024],0xd2b278,[.16,t,.28])
 }
 }
 const cut=new T.Group();models.add(cut)
 const ys=[-4.08,-2.64,-1.04,-.36,.07],colors=[0x73513d,0xb37141,0xbe956e,0xe2bc72]
 for(let j=0;j<4;j++){
 const step=new T.Group();cut.add(step)
 grid(100,10,(u,v)=>{
 let x=(u-.5)*13
 return [x,mix(ys[j],ys[j+1],v)+.07*sin(x*1.62)+.04*noise(x,1),.01,x/2,v]
 },material(colors[j],'sand'),step)
 box(0,(ys[j]+ys[j+1])/2,-.34,13,ys[j+1]-ys[j],.64,colors[j],0,step)
 }
 const waterFan=new T.Group();models.add(waterFan)
 grid(120,60,(u,v)=>{let x=u*37-21,z=(v-.5)*(1+u*17)+1.5*sin(x*.18);return [x,H(x,z)+.06,z]},new T.MeshStandardMaterial({color:0x9d7746,transparent:true,opacity:.76,side:T.DoubleSide}),waterFan)
 adjust=()=>{cut.visible=dial>0;cut.position.set(0,4.38,1.7);cut.children.forEach((g,j)=>g.visible=j<dial);waterFan.visible=then&&dial===4}
 adjust()
 mark(then?'Floodplain':'AL 288 setting',[0,.2,0],1)
 mark(then?'Channel':'Dry drainage',[channel(-11),H(channel(-11),-11),-11],2)
 mark('Sediment section',[0,4.45,1.7],3)
}
const hadar={name:'Hadar · Lucy',short:'Hadar',where:'Afar · Ethiopia',past:'3.2 million years ago',draw:hadarScene,land:'Lower Awash basin',
 intro:['In 1974, fragments of an Australopithecus afarensis skeleton were found eroding from sediment at AL 288. Explore a model of how a river deposit could become a discovery surface.','A possible floodplain before erosion. Switch on all four beds to follow sand escaping the river channel. The model does not propose how Lucy died.'],
 slider:'Lift a teaching section above the site',
 steps:['Landscape only','Basal sediment · schematic section','Add channel deposits','Add floodplain sediment','Add the sandstone sheet. In the past view, follow the spreading sediment fan.'],
 views:[
 ['From channel to outcrop',[0,0,0],[22,35,49],'The remains belong to an adult female of a small-bodied, upright-walking species. Use the two periods to compare erosion with deposition.'],
 ['The find surface',[0,.04,0],[.46,1,.74],()=>then?'The same viewpoint now falls on a reconstructed floodplain. Zoom out for the possible course of the river.':'The fragments and scale bar illustrate the size of a field observation. Open the museum photographs for the actual anatomy.'],
 ['A river changes course',[-31,0,-11],[14,12,19],'In the earlier landscape a meandering channel is bordered by higher banks. When the water breaches a bank it can spread a thin sheet of sand [1].'],
 ['Reading the sandstone',[0,2.22,1.68],[2,2,11],'Advance the slider to raise a section. The gold band represents the sandstone associated with AL 288. The thicker layers illustrate processes, without assigning measured depths.']
 ],
 photos:[[61,'Museum display'],[67,'Mounted skeleton'],[90,'Pelvis study'],[149,'Awash near Asaita']],
 limit:'Landscape interpretation. The fragment positions, channel and raised teaching section are schematic. Asaita is a modern river comparison elsewhere in Afar.',
 method:'The model follows the proposed crevasse-splay setting of the KH-1 sandstone [1]. The AL 333 paleosols in [2] come from a different locality. Regional pollen [3] cannot identify individual trees at AL 288.',
 refs:[['Smithsonian · AL 288-1','https://humanorigins.si.edu/evidence/human-fossils/fossils/al-288-1']]}

function wonderCave(){
 const axis=s=>1.75*sin(s*.083)+1.31*sin(s*.035)-1.8*exp(-(((s-120)/9)**2))
 const w=s=>7.5+1.6*sin(s*.127)+1.65*sin(s*.043)+1.8*exp(-(((s-119)/13)**2))+.44*stone(s*.45,2)
 const top=(s,u)=>3.65+1.33*cos(.089*s)+.57*sin(s*.225)+2.55*sqrt(clamp(1-u*u))+.37*stone(u*5,s*.75)
 const y=(x,s)=>.055*stone(x,s)+.58*sin(s*.026)*clamp((s-38)/35)
 const mat=material(0xe5d7c7,'stone',false)
 for(let sign of [-1,1]){
 grid(670,32,(a,b)=>{
 const s=a*139,v=sign*(1+.06*sin(PI*b)+.06*stone(s*.52,b*6)*sin(PI*b)),x=axis(s)+v*w(s)
 return [x,mix(-.28,top(s,sign),b),-s,s/5,b]
 },mat)
 grid(670,8,(a,b)=>{
 const s=a*139,x=axis(s)+sign*w(s)
 return [x,mix(-3.07,.08,b),-s,s/7,b]
 },material(0x9c7962,'earth'))
 for(let j=0;j<1240;j++){
 const s=139*rand(),x=axis(s)+sign*(w(s)-rand()*.78)
 rocks(x,y(x,s)+.04,-s,between(.1,.6))
 }
 }
 grid(80,590,(a,b)=>{
 const s=b*139,u=2*a-1,x=axis(s)+u*w(s)
 return [x,top(s,u),-s,x/4,s/4]
 },mat,roof)
 grid(60,30,(a,b)=>{const u=a*2-1,x=axis(139)+w(139)*u;return [x,mix(-3,top(139,u),b),-139+sin(b*PI)*stone(x,b*3),a*4,b*3]},mat)
 const cx=axis(30)+1.3
 for(let [s0,s1] of [[0,26],[26,34],[34,139]]){
 for(let side of (s0===26?[-1,1]:[0])){
 grid(65,Math.ceil((s1-s0)*5),(a,b)=>{
 const s=mix(s0,s1,b),left=axis(s)-w(s),right=axis(s)+w(s)
 const x=mix(side===1?cx+2.5:left,side===-1?cx-2.5:right,a)
 return [x,y(x,s),-s,x/4,s/4]
 },material(0xc9a174,'sand'))
 }
 }
 grid(35,10,(u,v)=>[mix(-7.5,7.5,u),-3.07+3.07*v,0,u*4,v],material(0x896245,'earth'))
 const pit=dig(cx,-30,5,8,2,6)
 adjust=()=>pit(6-dial);adjust()
 // Irregular flowstone behind the mouth.
 for(let k=0;k<26;k++){
 const a=rand()*tau,r=rand()*2.1,x=axis(20)+r*cos(a),z=-20+r*sin(a)*1.3,h=(1-r*.32)*between(3.1,6.1)
 grid(24,14,(u,v)=>{
 const t=tau*u,b=(.1+1.29*pow(1-v,1.71))*(.88+.14*sin(5*t)+.11*stone(cos(t)*4,v*8))
 return [x+b*cos(t),h*v,z+b*sin(t),u,2*v]
 },material(0xd8c29c,'stone'))
 }
 for(let j=0;j<1500;j++){
 const s=between(1,138),x=axis(s)+between(-.94,.94)*w(s)
 if(s>=25&&s<=35)continue
 rocks(x,y(x,s),-s,between(.024,.15),0x826143)
 }
 for(let j=0;j<220;j++){
 let x=cx+between(-1.38,1.18),z=-30+between(-1.36,1)
 inst('rock',[x,-1.976,z],[rand()*.072,.017,rand()*.052],j%5?0xa59c88:0x3d3734,[0,rand(),0])
 }
 if(!then){
 for(let j=0;j<145;j++){
 const s=j*.252,x=axis(s)-4.19
 box(x,.21,-s,1.36,.085,.25,j%3?0x9e7957:0xa98c66)
 if(j%7===0){
 for(let sign of [-1,1])rod([x+sign*.6,0,-s],[x+sign*.6,.94,-s],.032,0x5d4434)
 if(j>0)for(let sign of [-1,1])rod([x+sign*.6,.94,-s],[axis(s-1.764)-4.19+sign*.6,.94,-s+1.764],.029,0x5d4434)
 }
 }
 }
 for(let j=0;j<110;j++)rocks(between(-8,8),-.14,between(.12,.92),rand()*.44,0x67503f)
 mark('Cave mouth',[0,1,-1],1);mark('Stalagmite',[axis(20),5,-20],2);mark('Excavation 1',[cx,.86,-30],3);mark('Rear passage',[axis(108),1,-108],5)
}
const wonder={name:'Wonderwerk Cave',short:'Wonderwerk',where:'Northern Cape · South Africa',past:'Early Acheulean',draw:wonderCave,roof:true,land:'Kuruman Hills',
 intro:['Explore the long dolomite cavity. Follow the modern access route to Excavation 1 and compare the evidence for early burning.','Remove the access structures. The illustrated excavation stays open so you can locate evidence from about one million years ago.'],
 slider:'Excavation 1 · fill the section',steps:['Open floor · illustrative scatter of ash and bone','Cover the sample area','Two units restored','Half of the teaching section filled','Four units restored','Near the upper surface','Floor restored · excavation grid retained in modern view'],
 views:[
 ['The long cavity',[0,0,-67],[131,111,22],'The cave runs about 139 meters from the entrance. The north-facing mouth is at the near end. Follow the stops to see how far inside researchers found evidence of burning.'],
 ['Northern entrance',[0,2.8,-11],[0,.4,20],'Show the roof to look inside. The cave narrows irregularly, with a large flowstone mass partly obstructing the daylight.'],
 ['Stalagmite',[2.55,2,-20],[-4,3.2,9.3],'A large stalagmite stands partway into the passage. Excavation 1 is farther inside, behind this formation.'],
 ['Excavation 1',[3.8,-.5,-30],[3.1,9.7,5.7],'The earlier Stone Age deposits are about two meters deep. The section is roughly 30 meters from the mouth [1]. Use the slider to see how overlying deposits conceal the floor.'],
 ['Evidence of burning',[3.65,-1.97,-30],[.35,1.06,1.1],'With the slider at left, light and dark fragments stand for ashed plant material and burned bone. The popouts show real analytical results. The evidence does not establish a constructed hearth or how the fire began [1, 2].'],
 ['Rear passage',[1,1.8,-111],[1,1.29,14],'The depth and lack of daylight distinguish this area from the entrance. The model uses artificial lighting throughout for readability.']
 ],
 photos:[[200,'Lab photographs'],[201,'Bone analysis']],
 limit:'Dimensions follow published descriptions. Wall relief, access path, sediment bands and enlarged fragments are illustrative. Open the Zamani survey below to compare the actual cave.',
 method:'The axial profile approximates a 139 m long cave, with a large stalagmite near 20 m. The simplified strata do not correspond one-to-one with archaeological units. The model uses open laboratory figures. Zamani photographs and scan data remain on the project site.',
 refs:[['Zamani Project · photographs, plans and 3D surveys','https://zamaniproject.org/site-south-africa-wonderwerk-cave.html'],['2019 entrance scan · Zamani','https://sketchfab.com/models/7161373c7ccb48da9aa00e52214df1b8'],['Early Acheulean evidence · full study','https://pmc.ncbi.nlm.nih.gov/articles/PMC3356665/']]}

function dmanisiScene(){
 const profile=new T.MeshStandardMaterial({map:tex(131),side:T.DoubleSide,color:0xe8dacf,bumpMap:tex('stone'),bumpScale:.08})
 profile.onBeforeCompile=s=>s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`vec2 samplePoint=1.-abs(mod(vMapUv,2.)-1.);
 diffuseColor.rgb*=texture2D(map,vec2(.806,.24)+samplePoint*vec2(.163,.168)).rgb*1.58;`)
 const path=z=>-.3+.52*sin(z*.85)
 function height(x,z,k){
 const r=abs(x-path(z)),g=exp(-((r/1.48)**4)),j=.1*stone(x*.64,z*.64)
 if(k===0)return -4.18+.22*stone(x,z)
 if(k===1)return -2.03-1.91*g+j
 if(k===2)return -1.32-.17*g+j
 return .08*stone(x*.6,z*.6)
 }
 const trench=(x,z)=>max(abs(x)/6.1,abs(z)/4.8)+.032*stone(x,z)
 const modelsByLayer=[]
 for(let k=0;k<4;k++){
 const group=new T.Group();models.add(group);modelsByLayer.push(group)
 function surface(x,z){
 const h=height(x,z,k)
 if(then||k<3)return h
 const r=trench(x,z)
 return h-(1-clamp((r-.96)*25))*1.19-(1-clamp((r-.69)*28))*1.41-(1-clamp((r-.52)*31))*.46-.23*stone(x*1.1,z*1.1)*clamp((1-r)*10)
 }
 const mat=k===0?material(0x817971,'black'):k===3&&!then?profile:material([0,0xd9cbad,0xcdb48f,0xadb87a][k],then&&k===3?'grass':'sand')
 grid(300,235,(a,b)=>{
 const x=(a-.5)*20,z=(b-.5)*15,h=surface(x,z)
 return [x,h,z,x/2.5,(z+h)/2.5]
 },mat,group)
 for(let side of [-1,1])for(let axis of [0,1]){
 grid(168,18,(u,v)=>{
 const x=axis?side*10:(u-.5)*20,z=axis?(u-.5)*15:side*7.5
 return [x,mix(k?height(x,z,k-1):-6,height(x,z,k),v),z,u*6,v]
 },material([0x776b64,0xf6c575,0x97462b,0xd2ba9d][k],k===0?'black':'stone'),group)
 }
 for(let j=0;j<550;j++){
 const x=between(-9.7,9.7),z=between(-7.4,7.4)
 if(k===3&&!then&&trench(x,z)>1)continue
 rocks(x,surface(x,z),z,between(.03,k===0?.48:.16),k===0?0x423f39:0x98846e,group)
 }
 }
 const modern=new T.Group(),ancient=new T.Group()
 models.add(modern,ancient)
 if(!then){
 for(let side of [-1,1]){
 for(let j=0;j<80;j++)box(side*7.81,.17,-7.31+j*.184,1.7,.125,.178,0x947557,0,modern)
 for(let j=0;j<10;j++){
 const z=-7+j*1.55
 rod([side*6.95,.1,z],[side*6.95,1.19,z],.032,0x364442,modern)
 }
 rod([side*6.95,1.19,-7],[side*6.95,1.19,7],.04,0x364442,modern)
 for(let x of [-8,8]){
 const z=side*6.35
 box(x,.22,z,.61,.42,.61,0x827872,0,modern)
 box(x,2.51,z,.2,4.5,.2,0x454e50,0,modern)
 }
 }
 for(let n=0;n<11;n++)box(-4,-.07-n*.238,-1.5,.73,.062,.099,0x94795f,0,modern)
 for(let dir of [-1,1])rod([-4+.34*dir,-2.62,-1.5],[-4+.34*dir,.6,-1.5],.039,0x735337,modern)
 for(let s of [-1,1])for(let n=0;n<48;n++){
 const x=s*(.096+n*.194)
 const panel=new T.Mesh(new T.BoxGeometry(.209,.08,14.85),material(n%2?0xa4b4b0:0x7f9495))
 panel.position.set(x,6.1-.177*abs(x),0);panel.rotation.z=-.175*s;roof.add(panel)
 }
 for(let z of [-6.35,0,6.35])for(let s of [-1,1])rod([s*8,4.64,z],[0,6,z],.13,0x444e50,roof)
 for(let x of [-.84,.84])for(let z of [-.58,.58])rod([x,-3.24,z],[x,-2.39,z],.038,0x515c61,modern)
 box(0,-2.37,0,1.83,.1,1.3,0x948371,0,modern)
 }else{
 const saved=models;models=ancient
 for(let i=0;i<32;i++){
 const x=between(-9.7,9.7),z=between(-7.24,7.24)
 if(hypot(x,z)>6.3)tree(x,0,z,between(1.5,4))
 }
 models=saved
 }
 for(let k=0;k<4;k++){
 const g=modelsByLayer[k]
 for(let j=0;j<360;j++){
 const x=between(-9.98,9.98),minY=k===0?-6:height(x,7.5,k-1),maxY=height(x,7.5,k)
 const r=between(.013,.069)
 if(maxY-minY<.14)continue
 inst('rock',[x,between(minY+.07,maxY-.07),7.501],[r*1.43,r*.62,r*.35],k===0?0x414349:rand()<.48?0xcbb08d:0x5a4033,[.09,rand()*.14,rand()*.3],g)
 }
 }
 for(let [x,z,r] of [[1,.66,.22],[1.36,.5,.13],[1.17,.31,.098],[1.27,.93,.082]]){
 const p=modelsByLayer[2]
 workedStone(x,height(x,z,2)+r*(r>.2?.31:.08),z,r,r>.2,p)
 }
 adjust=()=>{
 modelsByLayer.forEach((g,i)=>g.visible=dial===0?i===3||i===0:i<=3-dial)
 // Cover the block edges without hiding the excavation in the upper mesh.
 if(!dial)for(let i=1;i<=2;i++){modelsByLayer[i].visible=true;modelsByLayer[i].children[0].visible=false;modelsByLayer[i].children.at(-1).visible=false}
 else for(let i=1;i<=2;i++){modelsByLayer[i].children[0].visible=true;modelsByLayer[i].children.at(-1).visible=true}
 modern.visible=!dial&&!then;ancient.visible=!dial&&then;roof.visible=modern.visible&&roofOn
 }
 finish();adjust()
 mark('Section',[.2,-1.9,7.5],1);mark('Gully',[0,.42,1.35],2);mark('Stone tools',[1.18,.44,.5],3)
}
const dmanisi={name:'Dmanisi',short:'Dmanisi',where:'Southern Caucasus · Georgia',past:'Early Pleistocene',draw:dmanisiScene,roof:true,land:'Mashavera valley',
 intro:['Look into a sheltered excavation, then strip the sediments back to basalt. The rock and channel fill explain why finds at similar depths can have different ages.','A possible surface before excavation, framed by trees. Peel back the deposits to explore a sequence of erosion and burial.'],
 slider:'Remove upper deposits',steps:['Full section · open the shelter with the roof control','B1 fill · about 1.77 million years ago','Channel cut into older deposits · Stratum A preserved on either side','Basalt surface beneath the sediment'],
 views:[
 ['The excavation',[0,-1,0],[11,15,19],'The stepped edges and viewing deck follow published photographs in broad outline. Change periods, then use the slider to expose the fill.'],
 ['The section',[0,-2.7,7.5],[0,1.6,10.4],'Dark basalt forms the base. The gold band is older sediment. Rust-colored B1 material fills the trough cut through it. Compare the contrasting geometries in the M5 and M6 sections [1].'],
 ['An erosion channel',[0,-3,0],[3,7,5],'The depression illustrates a collapse and erosion process. A younger deposit can extend all the way down to the basalt. Restore the fill by moving the slider one step left [1].'],
 ['Earlier travelers',[1.2,-1.21,.55],[.64,.85,1.04],'Dark shapes illustrate flakes and a core on a comparison surface. The first artifacts predate this fill. The tool record extends back to the 1.85–1.78 million year interval, before the famous fossil assemblage around 1.77 million years ago [2]. Open the tool photo for comparison.']
 ],
 photos:[[131,'Stepped section'],[129,'Exposed deposits'],[141,'Stone tools'],[123,'Chopper illustration']],
 limit:'Teaching block combining several profiles. The site is larger. Layer dimensions and object positions are illustrative. Modern shelter details are approximate.',
 method:'The geology follows Ferring and colleagues [1, 2]. The modern exposure uses a small mirrored sample of the stepped section photograph, under its same license. The geometry is not a laser scan. Dates describe the evidence sequence, not the modeled objects.',
 refs:[['Smithsonian · Dmanisi D2282','https://humanorigins.si.edu/evidence/human-fossils/fossils/d2282'],['Dmanisi · published excavation profiles','https://doi.org/10.1016/j.jhevol.2022.103254']]}

const sites=[denisova,laetoli,hadar,wonder,dmanisi]
const ids=['denisova','laetoli','hadar','wonderwerk','dmanisi']
let current,timeValue,roofOn=false,timer,frame
function button(el,txt,run){const b=document.createElement('button');b.textContent=txt;b.onclick=run;el.append(b);return b}
function link(el,txt,url){const a=document.createElement('a');a.textContent=txt;a.href=url;a.target='_blank';a.rel='noopener';el.append(a)}
function photo(k,txt){
 const [url,ref,au,lic,terms,title]=pics[k],e=$('#credit'),i=$('#zoom img')
 i.src=url;i.alt=txt;i.className='';e.replaceChildren();link(e,title,ref);e.append(' · '+au+' · ')
 if(terms)link(e,lic,terms);else e.append(lic)
 if(k<200)e.append(' · Display copy resized. '+([17,35,131].includes(k)?'A cropped sample also appears in the 3D study under the same license.':''))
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
 const light=[1.38*sin(phi),site===1?.48:1,1.38*cos(phi)]
 sun.target.position.copy(orbit.target);sun.position.copy(orbit.target).add(V(...light).multiplyScalar(2*r))
 sun.shadow.normalBias=r*.0007
 Object.assign(sun.shadow.camera,{near:.01,far:r*7,left:-r,right:r,top:r,bottom:-r})
 sun.shadow.camera.updateProjectionMatrix()
 scene.fog=new T.FogExp2(0xd7cfc1,.16/max(d,8))
 gl.render(scene,cam)
 const scale=d*2*Math.tan(cam.fov*PI/360)*100/canvas.clientHeight
 $('#scale').textContent='100 px ≈ '+(scale<1?(scale*100).toFixed(1)+' cm':scale>1000?(scale/1000).toFixed(1)+' km':scale.toFixed(scale<10?1:0)+' m')
 $('#pin').replaceChildren()
 if(!show)return
 const used=[]
 if(site===4&&view===1&&!regional){
 for(const [txt,x,y] of [['Basalt',1,-4.9],['A · older',-3.8,-2.84],['B1 · fill',.1,-2.46],['Overburden',2,-.53]]){
 if(dial>0&&y> -1||dial>1&&txt.startsWith('B1')||dial>2&&txt.startsWith('A'))continue
 const v=V(x,y,7.63).project(cam)
 if(v.z>1||v.z<0||cam.position.z<8)continue
 const label=document.createElement('button');label.style.pointerEvents='none';label.tabIndex=-1;label.textContent=txt;label.style.left=(1+v.x)*50+'%';label.style.top=(1-v.y)*50+'%';$('#pin').append(label)
 }
 return
 }
 for(let [txt,p,i] of marks){
 if(!regional&&(site===4&&i===3&&dial!==1||site===2&&i===3&&dial===0||site===4&&i===2&&dial>2))continue
 const v=V(...p).project(cam),x=(1+v.x)*canvas.clientWidth/2,y=(1-v.y)*canvas.clientHeight/2
 if(i===view&&!regional&&!(site===1&&view===4)||v.z<0||v.z>1||x<58||x>canvas.clientWidth-58||y<100||y>canvas.clientHeight-55||used.some(([a,b])=>abs(a-x)<135&&abs(b-y)<36))continue
 used.push([x,y])
 const el=button($('#pin'),txt,()=>i<0?region():go(i));el.style.left=x+'px';el.style.top=y+'px'
 }
}
function render(){cancelAnimationFrame(frame);frame=requestAnimationFrame(draw)}
function size(){const w=canvas.clientWidth,h=canvas.clientHeight;gl.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();render()}
function go(i,focus=true){
 if(regional){regional=false;dial=timeValue;build()}
 const wasS=site===1&&view===4
 view=(i+current.views.length)%current.views.length
 if(site===1&&wasS!==(view===4)){dial=0;build()}
 $('#view').value=view
 if(focus&&site===4){dial=[0,0,2,1][view];adjust()}
 if(focus&&site===2&&view===3&&dial===0){dial=4;adjust()}
 if(focus&&current.roof&&view!==0){roofOn=site===0&&view===4||site===3&&view===1;roof.visible=roofOn}
 if(focus&&site===3&&view===4){dial=0;adjust()}
 const [label,p,v,note]=current.views[view]
 $('h2').textContent=label;$('#note').textContent=typeof note==='function'?note():note
 if(focus){
 orbit.target.copy(V(...p));cam.position.copy(orbit.target).add(V(...v).multiplyScalar(cam.aspect<1?1.35:1));orbit.update()
 }
 update();render()
}
function update(){
 const atS=site===1&&view===4;$("#where").textContent=atS?"Site S · Tanzania":current.where
 $('#today').classList.toggle('on',!then);$('#past').classList.toggle('on',then)
 $('#region').textContent=regional?'Return to site':'Regional terrain'
 $('#roof').hidden=!current.roof||regional||site===4&&(dial>0||then);$('#roof').classList.toggle('on',roofOn)
 $('#roof').textContent=roofOn?'Remove roof':'Show roof'
 $('#period').hidden=regional;$('#period').style.display=regional||atS?'none':'flex'
 $('#abstract').textContent=regional?'Present relief · 10.24 km across, north at the far edge on reset. The marker locates the broader area. Return to the site for the interpreted close-up.':current.intro[+then]
 const sl=$('#slider')
 sl.min=regional?1:0;sl.max=regional?6:current.steps.length-1;sl.value=dial
 $('#slice label').textContent=regional?'Vertical exaggeration':current.slider
 if(site===1&&view===4&&!regional){
 $('#slice label').textContent='L8 · compare surfaces'
 $('output').textContent=['Photographic surface','Relief only','Published color relief · blue low to red high','Photo · depth increased 1.65×'][dial]
 $('#abstract').textContent='A separate sample from Site S. The rule shows step lengths in millimeters.'
 }else $('output').textContent=regional?dial+'× elevation · 40 m grid':current.steps[dial]
}
function region(){
 if(regional){go(view);return}
 regional=true;timeValue=dial;dial=1;build();orbit.target.set(0,0,0);cam.position.set(0,9400,8700);orbit.update()
 $('h2').textContent=current.land
 const a=window.relief[site]
 $('#note').textContent='Elevations range from '+min(...a)+' to '+max(...a)+' m in this window. The center is approximate. Elevation tiles from Mapzen Terrarium, sampled at 40 m. This surface is independent of the close model.'
 update();render()
}
function period(x){
 if(regional)return
 then=x;build();go(view,false)
}
function start(){
 site=max(0,ids.indexOf(location.hash.slice(1)))
 const guide=['neanderthal-fossils','laetoli','lucy','early-technology','earliest-activity'][site]
 $('#article').href='../world-'+guide+'.html'
 current=sites[site];regional=false;then=false;view=0;roofOn=false;dial=current.initial||0
 document.title=current.name+' · Deep time'
 $('#angle').value=site===1?-58:-36;$('#where').textContent=current.where;$('h1').textContent=current.name;$('#past').textContent=current.past
 $('#sites').replaceChildren()
 sites.forEach(({short},i)=>button($('#sites'),short,()=>{location.hash=ids[i]}).classList.toggle('on',site===i))
 $('#view').replaceChildren();current.views.forEach(([txt],i)=>$('#view').add(new Option(txt,i)))
 $('#gallery').replaceChildren()
 for(const [k,txt] of current.photos){
 const b=button($('#gallery'),'',()=>photo(k,txt)),img=new Image(),span=document.createElement('span')
 img.src=pics[k][0];img.alt=txt;span.textContent=txt+' ＋';b.append(img,span)
 }
 if(site===3){const a=document.createElement('div');a.style.gridColumn='1 / -1';link(a,'Open the Zamani site photos and scans ↗',current.refs[0][1]);$('#gallery').append(a)}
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
$('#roof').onclick=()=>{roofOn=!roofOn;roof.visible=roofOn;if(site===4)adjust();update();render()}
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
