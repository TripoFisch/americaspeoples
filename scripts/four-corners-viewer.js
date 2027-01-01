import {viewTools} from './scene-controls.js'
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
orbit.maxPolarAngle=PI*.494;orbit.minDistance=.16;orbit.maxDistance=30000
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
function group(parent=models){let g=new T.Group();parent.add(g);return g}
function patch(id,x,y,w,h,color=0xffffff){
 const m=material(color,id)
 m.customProgramCacheKey=()=>[id,x,y,w,h].join()
 m.onBeforeCompile=s=>s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`vec2 p=1.-abs(mod(vMapUv,2.)-1.); diffuseColor.rgb*=mix(vec3(0.72,0.61,0.47),texture2D(map,vec2(${x.toFixed(4)},${(1-y-h).toFixed(4)})+p*vec2(${w.toFixed(4)},${h.toFixed(4)})).rgb,${id===104?0.26:0.58});`)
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

import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
let backdrop=null
const rock=0xb87d50,sand=0xd3a56e,beamwood=0x63412b
function terrain(w,d,fn,kind='sand'){
 ground(w,d,fn,kind,232,200,15)
 for(let j=0;j<1250;j++){
 let x=between(-w*.48,w*.48),z=between(-d*.48,d*.48),y=fn(x,z)
 if(abs(x)<w*.32&&abs(z)<d*.27)continue
 if(j%7===0)tree(x,y,z,between(1.8,4),1)
 else if(j%3)grasses(x,y,z,11,1.74)
 else rocks(x,y,z,between(.22,1.12),sand)
 }
}
function steps(x,y,z,h,p=models){
 for(let s of [-1,1])rod([x+s*.27,y,z],[x+s*.27,y+h+1,z-.88],.052,beamwood,p)
 for(let i=.3;i<h+.9;i+=.32)rod([x-.27,y+i,z-.88*i/(h+1)],[x+.27,y+i,z-.88*i/(h+1)],.043,beamwood,p)
}
function room(x,y,z,w,d,n=1,mat=0xb99069,p=models,intact=false){
 const full=then||intact,h=full?2.53*n:between(.38,2.38)*n,s=.32
 const panel=(X,Z,W,H,D,Y=0)=>{if(H>.01)box(X,y+Y+H/2,Z,W,H,D,0xffffff,0,p,mat)}
 box(x,y-.065,z,w,.15,d,0xb98f60,0,p)
 for(let t of [-1,1])panel(x+t*(w-s)/2,z,s,h,d)
 panel(x,z-d/2,w,h,s)
 const f=z+d/2
 for(let i=0;i<h;i+=2.53){
 const H=min(h-i,2.53),A=i?.42:.79,B=i?.75:.16,C=i?.59:1.55
 for(let t of [-1,1])panel(x+t*(w+A)/4,f,(w-A)/2,H,s,i)
 panel(x,f,A,min(B,H),s,i);panel(x,f,A,H-B-C,s,i+B+C)
 if(H>B+C)box(x,y+i+B+C,f,A+.43,.14,.41,beamwood,0,p)
 if(H>2.33){
 for(let a=-w/2+.27;a<w/2;a+=.58)rod([x+a,y+i+2.28,f-d],[x+a,y+i+2.28,f+.27],.073,beamwood,p)
 if(i+2.53<h)box(x,y+i+2.4,z,w,.18,d,0xbc885c,0,p)
 }
 }
 if(then&&!intact)box(x,y+h-.14,z,w,.2,d,0xd0a879,0,roof)
 else if(intact)box(x,y+h-.14,z,w,.2,d,0xb38861,0,p)
 else for(let i=0;i<8;i++)rocks(x+between(-w/2,w/2),y+h,f,.165,sand,p)
}
function kiva(x,y,z,r,great=false,standing=false){
 let H=standing||then?great?3:1.63:1.02,N=great?48:32,pt=(i,R=r)=>[x+R*sin(i*tau/N),z+R*cos(i*tau/N)]
 disk(x,y,z,r,.06,0xad794f)
 for(let i=0;i<N;i++){
 const a=pt(i),b=pt(i+1)
 if(i>0&&i<N-1)wall(a,b,y,H,.41,0xc79364)
 beam(pt(i,r-.48),pt(i+1,r-.48),y,.41,.58,sand)
 if(i%(great?3:4)===0)beam(pt(i,r-.55),pt(i+1,r-.55),y+.41,.34,.48,rock)
 }
 disk(x,y+.05,z,.44,.08,0x573d30)
 if(great)for(let a of [-1,1]){
 for(let b of [-1,1]){disk(x+a*r*.41,y,z+b*r*.41,.49,.36,0xcbb082)
 if(then||standing)rod([x+a*r*.41,y+.34,z+b*r*.41],[x+a*r*.41,y+H+.5,z+b*r*.41],.187,beamwood)}
 for(let t of [-1,1])box(x+a*r*.35+t*.57,y+.24,z,.21,.48,r*.52,rock)
 }
 if(then||standing){
 const g=standing&&!then?models:roof
 for(let i=0;i<N;i++){
 const [a,b]=pt(i),[u,v]=pt(i,.55)
 rod([a,y+H,b],[u,y+H+.5,v],.102,beamwood,g)
 }
 const top=mesh(new T.CylinderGeometry(.55,r+.17,.52,N,1,true),material(0xe2caad,'earth'),g)
 top.position.set(x,y+H+.25,z)
 steps(x,y,z+.63,H+.55,g)
 }
}
function pueblo(az){
 const W=az?23:26,D=az?11:7,w=4.3,d=4.4,z0=-26
 terrain(208,161,(x,z)=>-.17+clamp((hypot(x,z)-55)/34)*(stone(x/18,z/16)*3+.04*abs(z)))
 const m=patch(54,.13,.2,.17,.18)
 for(let j=0;j<4+D;j++)for(let i=0;i<W;i++){
 if(j>=4&&i>2&&i<W-4)continue
 if(j>5&&i>W-4&&!az&&j>D+1)continue
 let x=(i-(W-1)*.5)*w,z=z0+j*d
 let n=j<2&&i>2&&i<W-3?3:j<4||j<7&&i<3?2:1
 room(x,0,z,w,d,n,m,models,!az&&abs(x)<4.4&&j<2)
 if(then&&j===3&&i%6===3)steps(x,0,z+3,5)
 }
 for(let i=-1;i<=1;i+=2)for(let j=0;j<(az?4:3);j++)kiva(i*29,0,-5+j*8,3.25)
 kiva(0,0,az?14:8,az?7.6:7,true,az)
 if(!az)kiva(0,7.59,-23.8,3.78)
 else for(let j=0;j<26;j++)beam([-45+3.5*j,39-abs(j-13)*.82],[-41.5+3.5*j,39-abs(j-12)*.82],0,then?1.91:.54,.62,rock)
 mark('Great kiva',[0,4,az?14:8],1);mark('North rooms',[0,6,-15],2)
}

function tower(x,y,z,r,n=2,shape=24){
 const h=n*2.43
 for(let j=0;j<h/.225;j++){
 let R=r-j*.012
 for(let i=0;i<shape;i++){
 let a=tau*(i+(j%2)*.45)/shape
 if(!then&&j>h/.225*(.61+.24*sin(a*2)+.15*cos(a*3)))continue
 if(abs(sin(a))<.21&&cos(a)>0&&(j<7||j>12&&j<16))continue
 if(j>11&&j<14&&i%6===0)continue
 box(x+R*sin(a),y+.112+j*.225,z+R*cos(a),R*tau/shape,.221,.39,new T.Color(0xc29168).multiplyScalar(between(.69,1.11)),a)
 }
 }
 if(then){disk(x,y+h,z,r-.15,.18,beamwood,32,roof);steps(x,y,z+r+.76,h)}
}
function rim(kind){
 const raw=(x,z)=>z-6+2.5*sin(.19*x)+sin(.08*x)
 const ledge=(x,z)=>kind===4?-9:-.1-9*clamp(raw(x,z)/2)+.19*min(0,z+10)
 terrain(104,82,ledge)
 for(let i=-45;i<46;i+=1.35){
 const z=6-raw(i,6)
 for(let j=0;j<6;j++)inst('rock',[i,-8.4+j*1.45,z+.05],[2.35,1.34,1.14+rand()],new T.Color(0xbf8350).multiplyScalar(between(.75,1.21)),[0,.07*rand(),.05])
 }
 const block=(x,z,y,r)=>{
 grid(60,36,(u,v)=>{let a=tau*u,R=r*(1.1+.15*v+stone(sin(a)*2+v,cos(a)*2+v*4)*.26+sin(24*v)*.036);return [x+R*sin(a),y-v*(y+10),z+R*cos(a),u*6,v*5]},material(0xc68a62,'sand'))
  disk(x,y-.32,z,r*1.14,.35,rock,10)
 }
 const m=material(0xf9e8c6,'stone')
 if(kind===0){block(1,8,1,3.05);tower(1,1,8,1.85);room(-6,-9,12,4,3,1,m);room(-10,-9,12,4,3,1,m)}
 if(kind===1){block(0,11,-1,3);tower(0,-1,11,1.95);room(-6,0,-1,4.6,4,2,m);room(-10,0,-2,3.4,3,1,m);block(10,11,-3,3);room(10,-3,11,3.2,3,1,m)}
 if(kind===2){tower(-10,0,1,2.1);for(let i=-2;i<=2;i++)room(5+i*3.3,0,-4+i*i*.85,3.3,3.6,i===0?2:1,m);kiva(4,0,2,2.32)}
 if(kind===3){for(let i=-3;i<=3;i++){room(4*i,0,-5,4,4,2,m);if(i!==0)room(4*i,0,-1,4,4,1,m)}
 kiva(-6,0,-11,3);disk(0,-9.03,14,3,.13,0x528280).scale.z=.43
 for(let i=0;i<6;i++)tree(i*1.2-4,-9,16,3)}
 if(kind===4){block(1,15,-5.2,4);tower(1,-5.2,15,2.6);for(let i of [-1,1]){kiva(i*7,-9,15,3.15);room(i*6,-9,9,4,3,1,m)}kiva(-1,-9,22,3.4)}
 if(kind===5){block(0,9,6,6);tower(-2,6,9,2);room(2,6,9,3.8,4,1,m)
 for(let i=-4;i<=4;i++){room(i*4,-9,17+2*cos(i),4,3.5,1,m);if(abs(i)>1)room(i*4,-9,12,4,4,1,m)}
 for(let i of [-1,1])kiva(i*9,-9,23,3.2)}
}
function sandCanyon(){
 terrain(200,176,(x,z)=>-.12-clamp((hypot(x,z)-63)/14)*12)
 for(let i=0;i<13;i++){
 const a=tau*i/13,x=46*sin(a),z=43*cos(a)
 for(let j=-2;j<=2;j++)for(let l=0;l<(abs(j)>1?3:2);l++)room(x+3.7*j,0,z+3.6*l,3.7,3.6,l===0?2:1,patch(54,.13,.2,.17,.18))
 kiva(x,0,z+9,3.01)
 const p=a=>[62*sin(a),62*cos(a)];wall(p(a),p(a+tau/13),0,then?2:.6,.52,0xc99875)
 }
 tower(-16,0,0,2.48);kiva(5,0,2,7,true)
}

function pit(){
 terrain(85,76,(x,z)=>-.1-1.18*clamp((3.9-max(abs(x),abs(z)))*2)+.032*max(0,abs(z)-11))
 for(let i of [-1,1]){
 for(let j of [-1,1]){if(then)rod([i*2,-1.34,j*2],[i*2,2,j*2],.14,beamwood);else disk(i*2,-1.3,j*2,.16,.09,beamwood)}
 for(let j=-9;j<=9;j++){
 let a=j*.37
 rod([a,0,i*3.69],[a*.57,2,i*2],.11,beamwood,roof)
 rod([i*3.69,0,a],[i*2,2,a*.57],.11,beamwood,roof)
 }
 }
 for(let t=0;t<4;t++){
 const g=group(roof);g.rotation.y=t*PI/2
 grid(8,8,(u,v)=>[(u-.5)*(7.64-3.42*v),.11+2.07*v,3.82-1.71*v],material(0xf6d0a5,'earth'),g)
 }
 for(let i of [-1,1]){box(i*1.32,2.14,0,1.6,.26,4.2,rock,0,roof);box(0,2.14,i*1.32,1.06,.26,1.6,rock,0,roof)}
 disk(0,-1.27,1,.46,.08,0x4a3831)
 if(then)steps(0,-1.26,.52,3.6)
 for(let i=0;i<12;i++)tree(between(-18,18),0,between(-18,-10),between(3,6),1)
}
function alcove(kind){
 const [radius,H,D,rows,counts]=[
 [44,33,14,3,[16,15,9]],[24,30,10,2,[10,7]],[73,43,20,3,[29,24,13]],[55,58,19,3,[18,15,11]],[62,35,17,3,[23,21,15]],[29,26,10,2,[9,7]],[27,45,10,2,[7,5]],[46,31,13,2,[17,12]]
 ][kind]
 const lift=kind===6?13:0,edge=x=>D+4-4*pow(x/radius,2),w=radius*2.63
 const groundY=(x,z)=>-lift-.16-(kind<6?clamp((z-edge(x))/4)*19:0)+min(1,abs(z)/32)*noise(x/14,z/11)*.21
 terrain(w,124,groundY,'sand')
 if(kind<6)grid(235,65,(u,t)=>{let x=w*(u-.5),y=-.14-t*19
 return [x,y,edge(x)+4*t+sin(t*28)*.17+stone(x/7,t*6)*.78+.98,x/6,y/4]},material(0xd29772,'sand'))
 const slope=(x,t)=>-8+(D+12)*pow(abs(t-.27)/.73,1.75)+pow(abs(x/radius),3)*D+stone(x/5,t*24)*1.22
 backdrop=group()
 const stratum=material(0xe6b790,'sand')
 for(let j=0;j<28;j++){
 const face=(u,v)=>{let t=(j+v)/28,x=(u-.5)*w;return [x,H*t-lift+sin(x/18)*.37-.48,slope(x,t)+sin(PI*v)*.38,x/5,t*H/4]}
 grid(196,5,face,j%6===0?material(0xe6b387,'ash'):stratum,backdrop)
 }
 grid(196,18,(u,v)=>{const x=(u-.5)*w;return [x,H-.48-lift+sin(x/18)*.37+v*stone(x/15,v*4),mix(slope(x,1),-60,v),x*.1,v*13]},stratum,backdrop)
 grid(196,1,uStrip,stratum,backdrop)
 function uStrip(u,v){const x=(u-.5)*w;return [x,mix(H-.48-lift+sin(x/18)*.37+stone(x/15,4),-lift-1,v),-60,x*.1,v*9]}
 for(let t of [-1,1])grid(32,72,(u,v)=>[t*w/2,v*H-.48-lift+sin(t*w/36)*.37,mix(-60,slope(t*w/2,v),u),u*13,v*7],stratum)
 if(lift){
 grid(108,44,(u,v)=>{let a=tau*u;return [(21+4*v+stone(u*25,v*5))*sin(a),-lift*v,-3+(10+3*v+stone(u*20,v*5))*cos(a),u*15,v*3]},stratum);disk(0,-.12,-3,21,.14,stratum,44).scale.z=.51
 for(let i=-5;i<=5;i++)room(i*3.45,-lift,14,3.45,3,1,patch(54,.13,.2,.17,.18))
 }
 const mat=patch(kind===4?259:144,.16,.37,.1,.1)
 for(let j=0;j<rows;j++){
 let n=counts[j]
 for(let i=0;i<n;i++){
 const W=kind===4?3.35+(i%3)*.28:3.81,x=(i-(n-1)/2)*3.81
 const z=2.2+3.68*j+pow(abs(x/radius),3)*D
 if(j===rows-1&&i%5===2||kind===2&&abs(x)<7&&j>0)continue
 const h=kind===6&&j===0?2:j===0?(i%3===1?3:2):j===1&&i%4===1?2:1
 room(x,0,z,W,3.68,h,kind===6&&j===0?0xe8dbbf:mat)
 if(then&&h>=2&&j===1)steps(x,0,z+2.79,2.55)
 }
 }
 if(kind===0)tower(-22,0,12,2.3,3)
 if(kind===1){
 for(let i=0;i<27;i++)rod([-12+.44*i,2.41,7],[-12+.44*i,2.41,9.2],.117,beamwood)
 box(-6,2.57,8.2,12,.17,2.1,rock)
 steps(-8,0,10,2.58)
 }
 if(kind===2){disk(0,.012,5,1.8,.06,0x639496);for(let i=-1;i<=1;i++)steps(i*2,0,6,4.95)}
 const num=[6,2,8,2,5,1,0,2][kind]
 for(let i=0;i<num;i++){
 const x=(i-(num-1)/2)*(kind===1?9:7.6)
 kiva(x,0,(rows===3?13.7:10.18)+(kind===2?2:0),2.64)
 }
 for(let j=0;j<460;j++){
 let x=between(-w*.48,w*.48),z=between(16,36)
 if(abs(x)>radius*.69)rocks(x,groundY(x,z),z,between(.24,2.23),rock)
 }
 if(kind>=6){
 grid(120,3,(u,v)=>[(u-.5)*w,-lift+.21,37+3*v+3*sin(9*u)],0x876c53)
 for(let j=0;j<22;j++){let x=between(-39,39);tree(x,-lift,between(27,33),between(2,6))}
 }
 mark('Room detail',[0,3,6],1)
}
function cliff(id,title,g,start,stop,period,info,pics,k,span,area){
 const y=k===6?-4:3
 return [id,title,g,...area,start,stop,period,info,pics,()=>alcove(k),[0,y,6],[span*.29,span*.28,span],[
 ['Rooms under stone',[0,2.35,6],[3,3,15],'Inspect wall openings, beams and changing room heights. Rotate toward the sides to see the depth of the shelter.'],
 ['From across the canyon',[0,6,8],[-span*.71,span*.49,span*1.64],'The rock profile is a sectional reconstruction. Regional terrain shows the surrounding land separately.']]]
}

const groupsMeta=[
 ['Chaco & San Juan',36.47,-107.95,56320,'Two centers north of Chaco developed across several generations. Regional settlement continued as relationships changed [1]. The Great North Road is treated separately from possible connections beyond its mapped segments [2].',[['Great house plan · Salmon', 'https://archaeologicalsocietynm.org/wp-content/uploads/2021/09/7-fitzgerald.gx-1982-asnm-collected-papers-in-honor-of-john-w.-runyan.pdf#page=92'],['Aztec West · NPS','https://www.nps.gov/azru/learn/historyculture/engineering-in-aztec-ruins.htm'],['Salmon museum','https://www.salmonruins.com/']]],
['Canyons & Hovenweep',37.43,-108.9,23040,'Compare large room groups, isolated towers and settlement around canyon heads. Castle Rock research considers the wider landscape [1]. Sand Canyon pottery offers another way to study social change [2].',[['Lowry · BLM','https://www.blm.gov/sites/default/files/docs/2025-04/Lowry-Pueblo-brochure.pdf'],['Castle Rock & Sand Canyon · Crow Canyon','https://www.crowcanyon.org/ResearchReports/SiteTesting/Text/Ts_20'],['Painted Hand · BLM','https://www.blm.gov/visit/painted-hand-pueblo'],['Holly · NPS','https://www.nps.gov/hove/planyourvisit/holly.htm'],['Horseshoe & Hackberry · NPS','https://www.nps.gov/hove/planyourvisit/horseshoe.htm'],['Cutthroat · NPS','https://www.nps.gov/places/cutthroatcastle.htm']]],
['Mesa Verde',37.18,-108.5,15360,'The mesa top and the alcoves preserve different periods. Tree rings help date timber use [1]. Comparisons with other canyons can illuminate local building histories [2].',[['Cliff dwellings · NPS','https://www.nps.gov/meve/learn/historyculture/cliff_dwellings_home.htm'],['Long House · NPS','https://home.nps.gov/meve/learn/historyculture/cd_long_house.htm'],['Mesa top · NPS','https://www.nps.gov/meve/']]],
['Tsegi Canyon',36.72,-110.5,25600,'The three settlements overlap in time. Excavators found meaningful differences between Betatakin and Keet Seel [1]. A dated beam helps date a construction event, not every room [2]. Area markers are intentionally grouped.',[['Navajo National Monument · NPS','https://www.nps.gov/nava/'],['Tsegi geology and history','https://irma.nps.gov/DataStore/FileSource/Get/652349?filename=nava_gre_rpt_view.pdf'],['Park access and stewardship','https://www.nps.gov/nava/planyourvisit/guidedtours.htm']]],
['Canyon de Chelly',36.15,-109.39,25600,'This is a living Diné landscape. The canyon holds ancestral Pueblo places, later Hopi connections and Diné homes and fields. Studies of land tenure [1] and Diné guides’ histories [2] bring different perspectives to the park account.',[['Canyon history · NPS','https://www.nps.gov/cach/learn/historyculture/index.htm'],['People and place · NPS','https://www.nps.gov/articles/dechelly.htm'],['Access and respect','https://www.nps.gov/cach/planyourvisit/index.htm']]]]

const sites=[
 ['chaco','Chaco Canyon',1,36.06,-107.96,850,1150,'Great houses and roads','Enter the detailed Chaco study to follow the Great North Road over the terrain, then move down to the great houses, smaller buildings and rock imagery. The regional date range highlights the great-house era. Earlier and later histories extend beyond it.',[],null],
 ['salmon','Salmon Pueblo',1,36.70,-108.03,1068,1280,'Late 1000s','A long, stepped rear range with short wings. The elevated kiva in the range and the separate great kiva in the plaza make different uses of vertical space. Later residents adapted this layout [1].',[1,3,4,8],()=>pueblo(false),[0,2,-7],[70,72,100],[
 ['Plaza kiva',[0,1,8],[9,11,14],'Compare the four supports and paired floor features with the later roof reconstruction at Aztec.'],
 ['Upper kiva',[0,7,-23],[8,12,11],'The upper room is carried on a simplified solid range. Its support height today is schematic.']]],
 ['aztec-west','Aztec West',1,36.83,-108.00,1100,1300,'1100s','Follow the long wings toward the enclosing plaza wall. The great kiva in the modern view represents a twentieth-century reconstruction. The other roofs illustrate a possible earlier arrangement.',[17,22,28,42],()=>pueblo(true),[0,2,1],[70,83,116],[
 ['Great kiva',[0,1,14],[8,9,14],'Look for the contrast between the reconstructed roof and neighboring exposed rooms. Select the earlier view and remove roofs to see the interior.'],
 ['North rooms',[0,2,-13],[7,12,16],'Rows of rooms share walls. Projecting beam ends indicate proposed floor levels. Individual door positions are illustrative.']]],
['lowry','Lowry Pueblo',2,37.59,-108.93,1060,1250,'Around 1170','Compare the small kivas within the house and the larger, separate gathering space. The house grew in stages. BLM identifies an expansion from 1085 to 1170.',[54],['lowrynow','lowry1170']],
 ['sand-canyon','Sand Canyon Pueblo',2,37.39,-108.81,1240,1280,'Late 1200s','A teaching plan of room clusters, enclosed space, tower and great kiva. Clusters are arranged for comparison. The detailed research maps are linked below [2].',[54,61],sandCanyon,[0,2,0],[74,111,131],[['Room group',[0,1,50],[9,13,16],'Compare a cluster kiva with the larger structure in the center.'],['Great kiva',[5,1,2],[11,12,13],'Try removing the roofs to examine floor features.']]],
 ['castle-rock','Castle Rock Pueblo',2,37.34,-108.82,1250,1280,'Late 1200s','Look above the lower room blocks for a separate elevated platform on the butte. The broader landscape is part of the archaeological question [1].',[61,54],()=>rim(5),[0,0,11],[32,23,39]],
 ['painted-hand','Painted Hand',2,37.46,-108.92,1200,1300,'1200s','A round tower on a sandstone boulder and small rooms tucked below. This is a structural study. No handprints have been invented.',[73,78],()=>rim(0),[0,0,7],[16,9,23]],
 ['square','Square Tower Group',2,37.38,-109.08,1200,1300,'Around 1277','Explore the Little Ruin Canyon terrain and the cluster around its head. Compare the separate measured Castle surface with this larger reconstruction.',[110,123,131],['hovenweep-square-tower-as-is','hovenweep-square-tower-1277ce']],
 ['holly','Holly',2,37.40,-109.05,1200,1300,'1200s','A tower rests on an isolated block. Look across the gap toward the rim rooms and compare the broken walls with the Holly photograph.',[103],()=>rim(1),[0,0,7],[-23,13,30]],
 ['horseshoe','Horseshoe',2,37.41,-109.05,1200,1300,'1200s','Follow the curve of the house opposite a separate tower. Change the light to bring out the masonry joints.',[110,131],()=>rim(2),[0,0,0],[21,17,30]],
 ['hackberry','Hackberry',2,37.40,-109.04,1200,1300,'1200s','The spring is the focus here. Orbit below the rim to see how the settlement relates to a water source. Its extent is illustrative.',[123],()=>rim(3),[0,-2,1],[-24,18,34]],
 ['cutthroat','Cutthroat Castle',2,37.45,-109.02,1200,1300,'1200s','A different setting on low terraces. Compare the number of round chambers with the elevated masonry above them.',[110,123],()=>rim(4),[0,-5,13],[21,14,28]],
['mesa-top','Mesa-top pithouse',3,37.18,-108.49,550,700,'Around 600','The posts carry a sloping earth-covered roof over a shallow excavated floor. Today shows a teaching cutaway of the floor and post positions. This example predates the cliff settlements.',[],pit,[0,.2,0],[8,8,11]],
 ['chapin','Chapin Mesa',3,37.18,-108.48,1200,1290,'Around 1260','Compare the same canyon terrain with different structure heights. Select Cliff Palace or Balcony House for the close models.',[144,164],['mesa-verde-chapin-canyons-as-is','mesa-verde-chapin-canyons-1260ce']],
 cliff('palace','Cliff Palace',3,1190,1280,'Mid 1200s','A stepped community under a broad stone shelter. The simplified chambers represent part of a much larger plan. Open the photographic scan for actual surviving surfaces.',[144,150,164,171],0,65,[37.17,-108.47]),
 cliff('balcony','Balcony House',3,1200,1290,'1200s','Notice the projecting timber balcony and the two round chambers. The park identifies 38 rooms here. This cutaway focuses on the front range.',[183,217],1,38,[37.16,-108.46]),
 cliff('long-house','Long House',3,1200,1290,'1200s','The water source, ladders and unusually broad gathering space distinguish this study. The park describes over 150 rooms. This model condenses the back ranges.',[144,164],2,105,[37.19,-108.55]),
cliff('betatakin','Betatakin',4,1250,1300,'Late 1200s','A compact village beneath a very high alcove. Compare the overall form with the more extended, varied rooms at Keet Seel [1]. The park describes about 120 rooms.',[220,226,231],3,94,[36.72,-110.5]),
 cliff('keet-seel','Keet Seel',4,1200,1300,'Late 1200s','The long settlement includes a greater variety of rooms and kivas. Compare the irregular front with the timber and masonry details in the photographs.',[258,259,261,263],4,92,[36.72,-110.5]),
 cliff('inscription','Inscription House',4,1250,1300,'Late 1200s','A tree-ring date of 1274 places construction here in the same broad period. This generic sheltered-room study deliberately omits inscriptions, precise location and access. Photographs show neighboring sites.',[226,259],5,49,[36.72,-110.5]),
cliff('white-house','White House',5,1050,1300,'1200s','Look for a light plastered wall on the upper ledge and the second group of rooms below. The relationship between these levels is the focus. The canyon floor has changed over time.',[304,322,335],6,67,[36.15,-109.45]),
 cliff('antelope','Antelope House',5,1050,1300,'1200s','Canyon del Muerto branches away from the main canyon. Compare the long sheltered front with the vertical separation at White House. The photographs show the surviving stone and cliff context.',[337,340,344],7,76,[36.23,-109.4]),
 ['dineland','Diné canyon landscape',5,36.13,-109.4,1700,2026,'Before 1864','An illustrative section of cultivated floodplain. Forced removal during the Long Walk in 1864 disrupted life here. The 1868 treaty enabled return. Diné families continue to care for these lands [1, 2]. No individual family holdings are mapped.',[366,373,284],dineland,[0,1,0],[42,111,49],[['Water and fields',[1,0,6],[28,14,20],'Land use and water vary by season. Agricultural plots are schematic. The comparison photograph of a hogan is from Navajo National Monument.']]]]
function dineland(){
 const h=(x,z)=>-.42+39*clamp((abs(z+4*sin(x*.079))-24)/6)+stone(x/19,z/7)*clamp((abs(z)-18)/5)*5
 terrain(223,170,h)
 for(const side of [-1,1]){
 const cliff=grid(310,95,(u,v)=>{
 const x=223*(u-.5),y=-.46+v*39.5
 const z=side*(23.05+5.59*v+.43*stone(x/4,v*12)+.22*sin(v*65+sin(x/7)))-4*sin(x*.079)
 return [x,y,z,x/10,y/5]
 },material(0xdb9570,'sand'))
 const shades=[]
 for(let j=0;j<=95;j++)for(let i=0;i<=310;i++){
 const v=j/95,phase=sin(33*v+.56*sin(i*.04))+.42*sin(133*v)
 shades.push(1,.81+.11*phase,.72+.13*phase)
 }
 cliff.geometry.setAttribute('color',new T.Float32BufferAttribute(shades,3));cliff.material.vertexColors=true
 }
 grid(170,3,(u,v)=>[(u-.5)*220,-.26,7+sin(13*u)*5+v*4],0x647e74)
 for(let i=-12;i<=12;i++){
 let x=i*6.6
 tree(x,-.42,14+sin((x/220+.5)*13)*4,between(3,6))
 if(i%4===0)continue
 for(let j=0;j<9;j++)for(let l=0;l<11;l++)inst('leaf',[x+.52*j,.12,-13+l*1.2],[.24,1.18,.28],j%2?0x88904a:0x9e954b)
 }
 if(then)for(let x of [-18,26]){
 disk(x,-.4,-16,2.8,1.36,rock,8);disk(x,.96,-16,2.9,1.63,0x86502e,8,models,.48)
 box(x+2.65,.26,-16,.37,1.38,.81,beamwood)
 }
}

const ids=sites.map(s=>s[0])
let current,timeValue,roofOn=false,timer,frame
function button(el,txt,run){const b=document.createElement('button');b.textContent=txt;b.onclick=run;el.append(b);return b}
function link(el,txt,url){const a=document.createElement('a');a.textContent=txt;a.href=url;a.target='_blank';a.rel='noopener';el.append(a)}
function photo(k,txt){
 const [url,ref,au,lic,terms,title]=pics[k],e=$('#credit'),i=$('#zoom img')
 i.src=url;i.alt=txt;i.className='';e.replaceChildren();link(e,title,ref);e.append(' · '+au+' · ')
 if(terms)link(e,lic,terms);else e.append(lic)
 e.append(' · Display copy resized. '+([].includes(+k)?'Visitors blurred. ':'')+''+([54,144,183,259].includes(k)?'A cropped sample also appears in the 3D study under the same license.':''))
 $('dialog').showModal()
}
function dispose(){
 if(!models)return
 models.traverse(o=>{if(o.isInstancedMesh)o.dispose();else if(o.geometry)o.geometry.dispose();if(o.material&&!mats.has(o.material))[o.material].flat().forEach(m=>{if(m.map?.image?.close){m.map.image.close();m.map.dispose()}m.dispose()})})
 for(const m of mats.values())m.dispose()
 scene.remove(models)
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

 if(backdrop){
 const diff=cam.position.clone().sub(orbit.target)
 backdrop.visible=diff.z>diff.length()*.49&&diff.y<diff.length()*.49
 $('#cutnote').hidden=backdrop.visible
 }
 gl.render(scene,cam)
 const scale=(regional?factor:1)*d*2*Math.tan(cam.fov*PI/360)*100/canvas.clientHeight
 $('#scale').textContent='100 px ≈ '+(scale<1?(scale*100).toFixed(1)+' cm':scale>1000?(scale/1000).toFixed(1)+' km':scale.toFixed(scale<10?1:0)+' m')
 $('#pin').replaceChildren()
 if(!show)return
 const used=[]
 for(let [txt,p,i] of marks){
 const v=V(...p).project(cam),x=(1+v.x)*canvas.clientWidth/2,y=(1-v.y)*canvas.clientHeight/2+(regional&&!area&&i===-3?43:0)
 if(i===view&&!regional||v.z<0||v.z>1||x<58||x>canvas.clientWidth-58||y<100||y>canvas.clientHeight-55||used.some(([a,b])=>abs(a-x)<135&&abs(b-y)<36))continue
 used.push([x,y])
 const el=button($('#pin'),txt,()=>regional?jump(i):go(i));el.style.left=x+'px';el.style.top=y+'px'
 }
}
function render(){cancelAnimationFrame(frame);frame=requestAnimationFrame(draw)}
function size(){const w=canvas.clientWidth,h=canvas.clientHeight;gl.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();render()}

let area=0,factor=1,generation=0,extra='',stops=[],moveTo,row,regionYear=0
const areas=[['Four Corners',36.5,-109.05,204800],...groupsMeta]
const active=(s)=>!regionYear||regionYear>=s[5]&&regionYear<=s[6]
function reliefView(){
 const [,lat,lon,width]=areas[area],a=window.relief[area],c=a[131584]
 let colors=[],step=20
 factor=width/5120
 const h=(i,j)=>a[clamp(j,0,512)*513+clamp(i,0,512)]
 const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide})
 const mesh=grid(512,512,(u,v,i,j)=>{
 const e=h(i,j),r=clamp((e-1250)/1750),grad=hypot(h(i+1,j)-h(i-1,j),h(i,j+1)-h(i,j-1))/(factor*40)
 const tint=new T.Color(0xb0764a).lerp(new T.Color(0xddd09e),clamp(r*2.4)).lerp(new T.Color(0x4a674b),clamp((r-.35)*2.25)).lerp(new T.Color(0xe2d9c6),clamp((r-.86)*7))
 colors.push(...tint.lerp(new T.Color(0x995833),clamp(grad*1.6)).multiplyScalar(.94+noise(i/13,j/13)*.19).toArray())
 return [(i-256)*step,(e-c)*dial/factor,(j-256)*step]
 },m)
 mesh.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const pin=(t,la,lo,id)=>{
 const x=(lo-lon)*111320*cos(lat*PI/180)/factor,z=(lat-la)*111320/factor,y=(h(Math.round(x/step)+256,Math.round(z/step)+256)-c)*dial/factor
 rod([x,y,z],[x,y+182,z],10,0x243633);disk(x,y+170,z,49,20,0xf8d48f,14)
 mark(t,[x,y+290,z],id)
 }
 if(!area)groupsMeta.forEach(([name,la,lo],i)=>{if(sites.some(s=>s[2]===i+1&&active(s)))pin(name,la,lo,-i-1)})
 else if(area===4){let s=sites.find(s=>s[2]===4&&active(s));if(s)pin('Tsegi group',lat,lon,ids.indexOf(s[0]))}
 else sites.forEach((s,i)=>{if(s[2]===area&&active(s))pin(s[1],s[3],s[4],i)})
}
function focus(){
 let [title,p,v,note]=stops[view]
 $('#view').value=view;$('#note').textContent=note; $('h2').textContent=title
 $('#back').disabled=$('#next').disabled=stops.length<2
 moveTo=()=>{orbit.target.copy(V(...p));cam.position.copy(orbit.target).add(V(...v).multiplyScalar(max(1,1.19/cam.aspect)));orbit.update();render()}
 moveTo()
}
function go(i){view=(i+stops.length)%stops.length;focus()}
function jump(i){
 if(i===0){location.href='../chaco-3d/index.html';return}
 if(i<0){area=-i;extra="";regional=true;dial=2;start();return}
 if(ids[i]===location.hash.slice(1))openSite();else location.hash=ids[i]
}
function openSite(){
 let id=location.hash.slice(1)
 regional=!ids.includes(id);site=max(0,ids.indexOf(id));area=regional?0:sites[site][2];then=false;extra='';dial=area?2:4;regionYear=0;start()
}
async function original(id,g){
 const m=catalog.find(a=>a.id===id)
 let data
 if(location.protocol==='file:'){
 await new Promise((yes,no)=>{const s=document.createElement('script');s.src='models/'+id+'.js';s.onload=yes;s.onerror=no;document.body.append(s)})
 if(g!==generation)return
 data=Uint8Array.from(atob(window.archData),c=>c.charCodeAt(0)).buffer;window.archData=null
 }else{
 let r=await fetch((id.startsWith('lowry')?'../field-studies/':'../models/')+m.file)
 if(!r.ok)throw Error(id)
 data=await r.arrayBuffer()
 }
 const obj=(await new GLTFLoader().register(parser=>{
 parser.loadImageSource=async index=>{
 const img=parser.json.images[index],bytes=await parser.getDependency('bufferView',img.bufferView)
 const bitmap=await createImageBitmap(new Blob([bytes],{type:img.mimeType}),{colorSpaceConversion:'none'})
 const texture=new T.Texture(bitmap);texture.needsUpdate=true;return texture
 }
 return {name:'AtlasEmbeddedImages'}
 }).parseAsync(data,'')).scene
 if(g!==generation)return
 models.add(obj);obj.traverse(o=>{if(o.isMesh){if(id.startsWith('lowry'))soften(o.geometry);o.castShadow=o.receiveShadow=true;if(o.material.map)o.material.map.anisotropy=8}})
 let b=new T.Box3().setFromObject(obj),center=b.getCenter(V()),span=b.getSize(V()).length()
 orbit.maxDistance=span*5
 let p=m.camera?.target||center.toArray(),v=m.camera?V(...m.camera.position).sub(V(...p)).toArray():[span*.48,span*.65,span*.85]
 stops=[[m.title,p,v,m.scaleNote||m.provenance.method],['Above',center.toArray(),[0,span*1.36,.001],'Use the wheel to inspect the plan.'],['Reverse side',p,[-v[0],v[1],-v[2]],'A photographic mesh can end at the boundary of the scan. Recenter or select the opening view to return.']]
 if(id.startsWith('lowry')){
 stops[0][1]=[11,1,0];stops[0][2]=[38,46,47]
 stops.push(['Great kiva',[66,0,40],[9,14,14],'The great kiva is separate from the main house.'],['Main block',[10,0,5],[16,19,19],'Compare the earlier layout with the standing walls.'])
 }
 for(const a of m.annotations||[]){
 if(!a.position)continue
 const span=id.includes('chapin')?78:32
 mark(a.label,a.position,stops.length);stops.push([a.label,a.position,[span*.56,span*.76,span],a.summary||m.scaleNote])
 }
 const e=$('#refs');e.append(' '+m.provenance.creator+' · '+m.provenance.method)
 if(m.provenance.sourcePage)link(e,'Model source',m.provenance.sourcePage)
 if(m.license?.url)link(e,m.license.name,m.license.url)
}

async function start(keep=false){
 let g=++generation
 const old=cam.position.clone(),tar=orbit.target.clone(),last=view
 ready=false;backdrop=null;$("#cutnote").hidden=true;dispose();row=sites[site];current=row;view=0;seed=511+site;groups=new Map();mats=new Map();marks=[];models=group(scene);roof=group(models);roof.visible=then&&roofOn
 const [name,lat,lon,width,story,refs]=areas[area],map=regional||!row[10],originalId=regional?"":extra||(Array.isArray(row[10])?row[10][+then]:'')
 if(!regional&&!row[10]){area=1;regional=true;dial=2}
 orbit.maxDistance=regional?29000:420;orbit.minDistance=regional?120:.61
 const status=$('#status');status.hidden=false;status.textContent='Opening '+(regional?name:row[1])+'…'
 $('#where').textContent=regional?'Regional relief · north up on reset':name+' · '+row[5]+'–'+row[6]+' CE'
 $('h1').textContent=regional?name:row[1]
 $('#sites').replaceChildren()
 groupsMeta.forEach(([n],j)=>button($('#sites'),n,()=>{regionYear=0;jump(-1-j)}).classList.toggle('on',j===area-1))
 const select=$('#place');select.replaceChildren(new Option('Choose a site…',''))
 for(let j=1;j<6;j++){
 let section=document.createElement('optgroup');section.label=groupsMeta[j-1][0]
 sites.forEach((s,i)=>{if(s[2]===j)section.append(new Option(s[1],i))});select.add(section)
 }
 select.value=regional?'':site
 $('#region').textContent=regional&&area?'All regions':'Regional terrain'
 $('#region').hidden=regional;$('#all').hidden=regional&&!area
 $('#labels').hidden=false;$('#period').style.display=regional||extra?'none':'flex'
 $('#today').classList.toggle('on',!then);$('#past').classList.toggle('on',then);$('#past').textContent=row[7]
 $('#roof').hidden=regional||!!originalId||!then||row[0]==='dineland';$('#roof').textContent=roofOn?'Remove roofs':'Show roofs'
 $('#abstract').textContent=regional?(story||'Choose a region or a pin. Filter the map by an approximate date to compare the places in this collection. Shared dates do not imply common ancestry or direct roads.'):row[8]
 $('#slice').hidden=!regional
 const sl=$('#slider');sl.min=1;sl.max=6;sl.value=dial
 $('#slice label').textContent='Vertical exaggeration';$('output').textContent=dial+'×  ·  '+Math.round(width/256)+' m sampling'
 const e=$('#refs');e.replaceChildren();$('#evidence').open=false
 for(let [t,u] of refs||[])link(e,t,u)
 link(e,'Elevation · Mapzen Terrain Tiles','https://registry.opendata.aws/terrain-tiles/')
 if(area)papers[area-1].forEach(([t,u],j)=>link(e,'['+(j+1)+'] '+t,u))
 $('#limits').textContent=regional?'Present elevation with approximate markers for public areas. Dates filter selected examples, not all occupation. No routes are implied.':originalId?'See model credits and survey limits below.':'Illustrative reconstruction. The room groups, nearby terrain, heights and present wall survival are approximate. Photos include regional comparisons. Close views are independent of the elevation grid.'
 const related=$('#related');related.replaceChildren()
 const gallery=$('#gallery');gallery.replaceChildren()
 if(regional){
 const yr=document.createElement('select');yr.id='date';yr.setAttribute('aria-label','Filter sites by date')
 for(let k of [0,600,1080,1140,1220,1260,1280,1800,1864,1868,2026])yr.add(new Option(k?k+' CE':'All periods',k))
 yr.value=regionYear;yr.onchange=()=>{regionYear=+yr.value;start(true)}
 related.append(yr)
 if(!area)groupsMeta.forEach(([n],i)=>{if(sites.some(s=>s[2]===i+1&&active(s)))button(related,n,()=>jump(-1-i))})
 else sites.forEach((s,i)=>{if(s[2]===area&&active(s)&&i)button(related,s[1],()=>jump(i))})
 if(!area||area===1){if(!regionYear||active(sites[0])){link(related,'Chaco · 22+ stops','../chaco-3d/index.html');link(related,'Great North Road','../chaco-3d/index.html#roads')}}
 if(related.children.length===1)related.append('No matching models in this selection. Try All periods.')
 reliefView()
 stops=[['Read the landscape',[0,0,0],[0,11300,10900],'Choose a marker or a place in the list. Raised relief helps show drainages. Select 1× for the natural scale.'],['Low angle',[0,0,0],[-7700,4600,7150],'Drag around a canyon to compare the valley floor with the uplands.']]
 }else{
 row[9].forEach((k,i)=>{
 const name=({1:'Salmon Pueblo',17:'Aztec West',54:'Masonry detail',103:'Holly tower',144:'Cliff Palace',183:'Balcony House',220:'Betatakin',258:'Keet Seel',284:'Hogan · comparison',304:'White House',337:'Antelope overlook',340:'Antelope House'})[k]||'Photo '+(i+1)
 const b=button(gallery,'',()=>photo(k,name)),img=new Image(),s=document.createElement('span')
 img.src=pics[k][0];img.alt=name;s.textContent=name+' ＋';b.append(img,s)
 })
 for(let [key,label] of ({square:[['hovenweep-castle-photogrammetry','Castle scan'],['hovenweep-little-ruin-canyon-lidar','LiDAR'],['hovenweep-cajon-mesa','Cajon Mesa']],palace:[['mesa-verde-cliff-palace-photogrammetry','Cliff Palace scan']],balcony:[['mesa-verde-balcony-house-photogrammetry','Balcony House scan']]}[row[0]]||[]))
 button(related,extra===key?'Return to model':label,()=>{extra=extra===key?'':key;start()})
 if(originalId){
 try{await original(originalId,g)}catch(err){if(g===generation){status.textContent='Could not open this model. Choose another place.';console.error(err)}return}
 if(g!==generation)return
 }else{row[10]();stops=[['Overview',row[11],row[12],row[0]==='dineland'?'Follow the stream from above. The upper fields are shown schematically in both views.':then?'A possible earlier form. Hide the roofs to examine the arrangement.':'Today emphasizes surviving features in a simplified setting. Change periods to compare the same angle.'],...(row[13]||[])]}
 }
 $("#labels").hidden=!marks.length;finish();ready=true
 $('#view').replaceChildren(...stops.map(([s],i)=>new Option(s,i)))
 view=keep?min(last,stops.length-1):0;focus()
 if(keep){cam.position.copy(old);orbit.target.copy(tar);orbit.update()}
 document.title=$('h1').textContent+' · Four Corners';status.hidden=true
 document.body.dataset.site=regional?'area'+area:row[0];document.body.dataset.asset=originalId
 if(!keep)$('aside').scrollTop=0
 render()
}
$('#view').onchange=e=>go(+e.target.value);$('#back').onclick=()=>go(view-1);$('#next').onclick=()=>go(view+1)
$('#place').onchange=e=>{if(e.target.value!=='')jump(+e.target.value)}
$('#home').onclick=()=>go(0)
$('#all').onclick=()=>{if(location.hash)location.hash='';else{area=0;regional=true;regionYear=0;dial=4;start()}}
$('#region').onclick=()=>{regionYear=0;jump(-area)}
$('#roof').onclick=()=>{roof.visible=roofOn=!roofOn;$('#roof').textContent=roofOn?'Remove roofs':'Show roofs';render()}
$('#past').onclick=()=>{roofOn=then=true;start(true)}
$('#today').onclick=()=>{roofOn=then=false;start(true)}
$('#slider').oninput=e=>{dial=+e.target.value;clearTimeout(timer);timer=setTimeout(()=>{if(regional)start(true)},105)}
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
window.addEventListener('hashchange',openSite)
openSite()


function soften(g){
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
viewTools({canvas,cam,orbit,home:()=>{if(ready)go(0)},redraw:render,labels:()=>$('#labels').click(),limited:()=>!!extra&&extra.endsWith('photogrammetry')&&stops.length>0&&cam.position.clone().sub(orbit.target).dot(V(...stops[0][2]))<0})
