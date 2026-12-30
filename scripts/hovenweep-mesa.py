"""Run from repository root. Arguments: cache directory and output GLB."""
import sys, runpy, json, struct, hashlib, random, math
from pathlib import Path
from math import sin,cos,pi
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import map_coordinates, gaussian_filter, distance_transform_edt
from scipy.spatial import Delaunay, cKDTree

root=Path(sys.argv[1])
utm=runpy.run_path('scripts/prepare-hovenweep-3d.py')['wgs84_to_utm12n']
groups=dict(cajon=(660989,4129523),square=(670118,4139265),holly=(673457,4141035),
            horseshoe=(674413,4142055),hackberry=(674784,4141970),
            cutthroat=(678463,4145988),goodman=(700697,4142677))
mosaics={}
for name,(e,n) in groups.items():
    a=np.zeros((1400,1400),'f')
    for f in sorted(root.glob('dem-*.npy')):
        _,x,y=f.stem.split('-')
        i=int(x)-e+700
        j=n+700-int(y)
        if -512<i<1400 and -512<j<1400:
            sl=np.s_[max(0,j):j+512,max(0,i):i+512]
            v=np.load(f)[max(0,-j):1400-j,max(0,-i):1400-i]
            a[sl]=np.maximum(a[sl],v)
    assert a[700,700]>1000,name
    mask=np.pad(a>1000,1)
    weights=np.clip(distance_transform_edt(mask)[1:-1,1:-1]/140,0,1)
    mosaics[name]=(a,weights)
    if len(sys.argv)==2:
        dz,dx=np.gradient(gaussian_filter(a,1))
        pic=Image.fromarray(np.clip(145+200*(dx+dz),0,255).astype('u1')).convert('RGB').resize((560,560))
        d=ImageDraw.Draw(pic)
        for x in range(0,560,40):
            for y in range(0,560,40):
                d.point((x,y),'red')
            d.text((x,5),str(int(x*2.5-700)),'red')
            d.text((0,x),str(int(x*2.5-700)),'red')
        d.ellipse((276,276,284,284),outline='red')
        pic.save(root/(name+'.png'))
if len(sys.argv)==2:sys.exit()

# Fit the inverse projection over this small rectangle and validate residuals.
def basis(x,z):
    return np.stack([(x/30000)**i*(z/20000)**j for i in range(5) for j in range(5-i)],axis=-1)
grid=np.array([(lon,lat,*utm(lon,lat)) for lon in np.linspace(-109.26,-108.66,14)
               for lat in np.linspace(37.25,37.49,10)])
lon,lat,e,n=grid.T
tiles=[(int(f.stem.split('-')[1]),int(f.stem.split('-')[2]),f) for f in sorted(root.glob('13-*.png'))]
x0=min(t[0] for t in tiles)
z0=min(t[1] for t in tiles)
regional=np.zeros(((max(t[1] for t in tiles)-z0+1)*256,(max(t[0] for t in tiles)-x0+1)*256),'f')
for x,z,f in tiles:
    i,j=(x-x0)*256,(z-z0)*256
    regional[j:j+256,i:i+256]=np.asarray(Image.open(f),dtype=float)[:,:,:3]@[256,1,1/256]-32768
assert regional.min()>500
pixels=np.stack([((1-np.arcsinh(np.tan(np.radians(lat)))/pi)*4096-z0)*256-.5,
                 ((lon+180)/360*8192-x0)*256-.5],1)
B=basis(e-680000,4140000-n)
coeff=np.linalg.lstsq(B,pixels,rcond=None)[0]
assert abs(B@coeff-pixels).max()<.001
def height(x,z):
    y=map_coordinates(regional,(basis(x,z)@coeff).T,order=1,mode='nearest')
    for name,(e,n) in groups.items():
        i=x+680000-e+699.5
        j=z-4140000+n+699.5
        k=(i>=0)&(i<1399)&(j>=0)&(j<1399)
        if not k.any(): continue
        a,w=mosaics[name]
        ij=[j[k],i[k]]
        b=map_coordinates(w,ij,order=1)
        fine=map_coordinates(a,ij,order=1)
        y[k]+=np.where(fine>1000,b*(fine-y[k]),0)
    return y-1600


rng=np.random.default_rng(1221)
random.seed(1221)
centers=np.array([[e-680000,4140000-n] for e,n in groups.values()])
def lattice(x,z,w,h,step):
    v=np.mgrid[-w:w+1:step,-h:h+1:step].reshape(2,-1).T
    return v+[x,z]+rng.uniform(-.18,.18,v.shape)*step
pts=lattice(0,-400,24900,12100,119)
samples=np.vstack((centers,centers[1]+[-215,-140],centers[1]+[128,132]))
for w,s in [(900,29),(235,6),(61,1.28)]:
    pts=pts[cKDTree(samples).query(pts,p=np.inf)[0]>w+s*.4]
    for x,z in samples:
        a=lattice(x,z,w,w,s)
        pts=np.vstack((pts,a[cKDTree(pts).query(a)[0]>s*.48]))
x,z=pts.T
y=height(x,z)
assert np.isfinite(y).all() and y.min()>-500
faces=Delaunay(pts).simplices[:,::-1]
# Trim long border triangles.
faces=faces[np.max(np.ptp(pts[faces],axis=1),axis=1)<300]
v=np.stack([x,y,z],1)
u,v1,v2=v[faces].transpose(1,0,2)
normal=np.cross(v1-u,v2-u)
norm=np.zeros_like(v)
for i in range(3):np.add.at(norm,faces[:,i],normal)
norm/=np.maximum(1e-9,np.linalg.norm(norm,axis=1,keepdims=True))
slope=1-norm[:,1]
d=cKDTree(samples).query(pts)[0]
shadow=(norm@[-.57,.65,-.48]-.65)*np.where(d>750,2.3,.72)
shade=np.clip(1+shadow,.46,1.38)
green=np.clip(.32+.19*np.sin(x*.015+np.sin(z*.04))+.09*np.cos(z*.02)+y*.001+rng.normal(0,.19,len(x)),0,1)
rock=np.clip(slope*12,0,1)[:,None]
rgb=(np.array([205,158,113])-green[:,None]*[99,52,47])*(1-rock)+rock*[222,163,112]
rgb*=shade[:,None]*rng.uniform(.93,1.06,(len(x),1))
meshes=[(v,rgb,faces)]
def ground(p):
    return float(height(*np.array([p]).T)[0])
def square():
    buf=Path('data/site-3d/hovenweep-square-tower-as-is.glb').read_bytes()
    n=struct.unpack_from('<I',buf,12)[0]
    g=json.loads(buf[20:20+n])
    def read(i):
        acc=g['accessors'][i]
        view=g['bufferViews'][acc['bufferView']]
        return np.frombuffer(buf,{5126:'<f4',5125:'<u4',5123:'<u2',5121:'u1'}[acc['componentType']],offset=28+n+view.get('byteOffset',0)+acc.get('byteOffset',0),count=acc['count']*(3 if acc['type']=='VEC3' else 1))
    # Feather the existing canyon mesh into the one-metre data at the original anchors.
    local=read(15).reshape(259,374,3)[:,:,1]
    u=pts[:,0]+9882
    w=pts[:,1]-735
    blend=np.clip(np.minimum(373-abs(u),257-abs(w))/35,0,1)
    mapped=map_coordinates(local,[(w+258)/2,(u+373.5)*373/747],order=1,mode='nearest')-15.48
    v[:,1]+=blend*(mapped-v[:,1])
    for m,c in zip(g['meshes'],[[202,139,84],[55,38,24],[177,125,83],[218,165,110]]):
        p=m['primitives'][0]
        a=read(p['attributes']['POSITION']).reshape(-1,3)
        f=read(p['indices']).reshape(-1,3)
        if p['material']==3:
            _,idx,inv=np.unique(np.round(a/.22),axis=0,return_index=True,return_inverse=True)
            a=a[idx]
            f=inv.reshape(-1)[f]
            f=f[(np.diff(np.sort(f),axis=1)>0).all(1)]
        meshes.append((a+[-9882,-15.48,735],np.tile(c,(len(a),1)),f))
        print(m['name'],a.min(0),a.max(0))
square()

# Architectural studies. Offsets are illustrative, relative to public map markers.
verts=[];colors=[];tri=[]
def rings(levels,c):
    m=len(levels[0])
    for j,ring in enumerate(levels):
        k=len(verts)
        verts.extend(ring)
        colors.extend(np.asarray(c)*rng.uniform(.9,1.06,(m,1))*(.78 if not j else 1))
        if j:
            for i in range(m):
                a=k+i
                b=k+(i+1)%m
                tri.extend([[a-m,a,b],[a-m,b,b-m]])
    for i in range(1,m-1):tri.append([k,k+i+1,k+i])
def rock(p,y,r,h,c,m=8,ratio=.85):
    a=np.arange(m)*2*pi/m
    base=np.column_stack([np.cos(a),np.sin(a)*ratio])*r*rng.uniform(.83,1.16,(m,1))
    rings([[(x,y+dy*h,z) for x,z in p+base*w] for w,dy in [(.68,-.62),(1,.36),(.76,.84),(.43 if m==5 else .69,1)]],c)
def wall(p,q,y,h,holes=False,width=.52,small=False):
    delta=q-p
    length=np.linalg.norm(delta)
    t=delta/length
    b=np.array([-t[1],t[0]])
    def slab(l,r,bot,top,w,c):
        corners=[p+t*i+b*j*w for i,j in [(l,-1),(r,-1),(r,1),(l,1)]]
        rings([[(x,v,z) for x,z in corners] for v in [bot,top]],c)
    slab(0,length,y-2,y,width/2,[156,97,57])
    for j in range(math.ceil(h/.25)):
        bot=y+j*.25
        gap=holes and (j in range(6,10) or j in range(16,19))
        parts=[(0,length*.4),(length*.6,length)] if gap else [(0,length)]
        if small:
            # Rows of small apertures and broken upper courses in visitor views.
            slots=[length*i/5 for i in range(1,5)] if j in [3,8,13] else []
            parts=list(zip([0]+[s+.09 for s in slots],[s-.09 for s in slots]+[length]))
            if j>h/.25-6:parts=[(l,min(r,length*.42)) for l,r in parts]
        for l,r in parts:
            while l<r-.02:
                end=min(r,l+random.uniform(.55,1.22))
                if r-end<.26:end=r
                if j<h/.25-1.5 or random.random()>.23:
                    slab(l,end,bot,bot+.25,width/2+random.uniform(-.02,.026),np.array([212,155,95])*random.uniform(.72,1.08))
                l=end
def loop(p,outline,y,h,small=False):
    for i,a in enumerate(outline):
        q=p+outline[i-1]
        wall(q,p+a,y,h*random.uniform(.88,1.06),np.linalg.norm(q-p-a)>2.4,small=small)
def circle(p,y,r,h,half=False):
    a=np.linspace(0,pi if half else 2*pi,13 if half else 17)
    loop(p,np.stack([np.cos(a),np.sin(a)],1)[:None if half else -1]*r,y,h)
def rooms(p,y,w,h,n=1,small=False):
    loop(p,np.array([[-w,-1.75],[w,-1.75],[w,1.75],[-w,1.75]]),y,h,small)
    for i in range(1,n):
        x=w*(2*i/n-1)
        wall(p+[x,-1.75],p+[x,1.75],y,h*.73)
annotations=[]
def view(id,label,p,y,eye,summary,pin=None):
    pos=[float(p[0]),round(y,2),float(p[1])]
    row=dict(id='mesa-'+id,label=label,position=pos,camera=dict(position=(np.array(pos)+eye).tolist(),target=pos,minAspect=1.35),summary=summary)
    if pin:row['overviewLabel']=pin
    annotations.append(row)
def place(name,offset):
    p=centers[list(groups).index(name)]+offset
    return p,ground(p)
p,y=place('square',[-203,-148])
print('Castle ground',y)
view('square','Square Tower Group',p+[160,132],y,[-120,440,475],'Trace Little Ruin Canyon from the rim to its floor. The next viewer compares the surviving masonry, a reconstruction and bare earth.','Square Tower')
view('castle','Hovenweep Castle',p,-12,[19,23,-36],'Look along the rim at the stepped walls. This simplified scan also appears at higher resolution in the Square Tower viewer.')
p,y=place('holly',[-34,-15])
rock(p,y,5.6,3.4,[182,120,79])
rooms(p,y+3.4,2.55,5.3,2,True)
q=p+[16,-9]
rooms(q,ground(q),4,3.25,2)
rock(p+[10,4],y-1,3.5,2.2,[157,103,71])
view('holly','Holly Tower and Holly House',p,y+3,[-19,14,26],'Two rooms sit high on a sandstone boulder. Look beyond the tower toward the second building on the rim.','Holly')
p,y=place('horseshoe',[-14,-13])
circle(p,y,5.6,3.4,True)
circle(p+[0,2.6],y,1.85,2.35)
for a in [.53,1.57,2.61]:
    wall(p+[1.85*cos(a),2.6+1.85*sin(a)],p+[5.55*cos(a),5.55*sin(a)],y,2)
view('horseshoe','Horseshoe House',p,y+1,[-9,19,19],'Follow the D-shaped outer wall and the smaller circular enclosure. The partitions suggest rooms around the central space.','Horseshoe')
view('forks','Horseshoe and Hackberry canyons',p+[165,186],y-12,[58,549,555],'Two branches cut into the mesa. Compare the ledges at each canyon head with the long finger of land between them.')
p,y=place('hackberry',[-16,0])
for i in range(3):
    q=p+[8*i-8,-4*i]
    rooms(q,ground(q),4,.65,2)
for j in range(4):
    q=p+[2,4+j*2]
    wall(q,q+[9,-2],ground(q),.55)
view('hackberry','Hackberry',p,y,[-22,23,31],'Low wall lines suggest a settlement at the canyon head. These outlines illustrate the scale of the remains. Individual rooms are uncertain.','Hackberry')
p,y=place('cutthroat',[-12,11])
for side in [-1,1]:
    outline=np.array([[.12,-2.8],[3.6,-2.6],[5.6,-.6],[5.1,3.3],[2.75,5.3],[.1,5.05]])*[side,1]
    if side<0:outline=outline[::-1]
    rings([[(x,y+dy,z) for x,z in p+outline*w] for w,dy in [(.66,-4),(.74,.6),(1.04,1.9),(1,2.6)]],[199,147,98])
a=np.linspace(0,pi,15)
arch=np.stack([np.cos(a),np.sin(a)],1)*4.3
for i in range(1,len(arch)):
    wall(p+arch[i-1],p+arch[i],y+2.6,2.1+3.8*abs(cos(a[i]))+random.uniform(-.55,.4))
wall(p+arch[0],p+[.5,0],y+2.6,5.9)
wall(p+[-.5,0],p+arch[-1],y+2.6,4.3)
circle(p+[0,2],y+2.6,1.48,5.2)
for dx,dz in [(-14,-5),(10,-8)]:
    q=p+[dx,dz]
    circle(q,ground(q),2.3,3)
view('cutthroat','Cutthroat Castle',p,y+4,[20,23,27],'Look down into the D-shaped tower and its inner chamber. Neighboring round towers show another building form.','Cutthroat')
p,y=place('cajon',[-27,-47])
circle(p,y,2.3,3.6)
q=p+[-12,2]
rooms(q,ground(q),4,2.9,2)
rooms(p+[6,4],ground(p+[6,4]),3,1.2,2)
view('cajon','Cajon',p+[-5,0],y+1,[-18,23,31],'Compare the western building with the tower on the canyon edge. The positions here cannot reproduce seasonal shadow alignments.','Cajon')
p,y=place('goodman',[0,0])
# Schematic distribution based on the published inventory, with low unroofed walls.
for i,(dx,dz) in enumerate([(-52,-56),(-19,-64),(18,-58),(52,-52),(63,-26),(61,4),
                             (55,33),(28,49),(-12,54),(-55,46),(-65,17),(-58,-15),(-23,-25)]):
    q=p+[dx,dz]
    rooms(q,ground(q),11,.52,5)
    for j in range(9 if i<10 else 8):
        center=q+[(j%3-1)*6.7,5.5+j//3*6.2]
        a=np.arange(12)*pi/6
        h=ground(center)
        rings([[(center[0]+r*cos(t),h+k,center[1]+r*sin(t)) for t in a]
               for r,k in [(2.94,-1),(2.83,.4),(2.41,.4),(2.35,.04)]],[163,111,72])
circle(p,ground(p),8,.62)
for dz in range(-57,48,7):
    q=p+[76,dz]
    wall(q,q+[0,7],ground(q),.62)
view('goodman','Goodman Point Pueblo',p,y,[11,169,138],'Crow Canyon identified 13 room blocks, at least 114 kivas and one great kiva. This diagram illustrates those counts. The arrangement is schematic.','Goodman Point')
for name,(x,z) in zip(groups,centers):
    for i in range(470):
        q=np.array([x,z])+rng.uniform(-165,165,2)
        if min(np.linalg.norm(q-np.array(a['position'])[::2]) for a in annotations)<(97 if name=='goodman' else 12):continue
        a=mosaics[name][0]
        j,k=np.round(q-[x,z]+700).astype(int)
        base=a[k,j]-1600.
        r=random.uniform(.52,2.1)
        if i%4:
            rock(q,base,r,1.38*r,np.array([76,88,53])*random.uniform(.7,1.17),5)
        else:rock(q,base,r,r*.64,[177,132,92],6)
# Project soft contact shadows onto the mesh from plants, structures and boulders.
for points,_,_ in [(np.array(verts),None,None)]:
    s=points[:,::2]
    nearby=cKDTree(pts)
    dy=(points[:,1]-meshes[0][0][nearby.query(s)[1],1]).clip(0,12)
    shade_pts=np.vstack([s+dy[:,None]*[t,t*.48] for t in [0,.25,.5,.75]])
    distances=cKDTree(shade_pts).query(pts)[0]
    rgb*=1-.48*np.exp(-(distances[:,None]/1.27)**2)
meshes.append((verts,colors,tri))
# Intermediate views give each canyon a setting between the regional and wall scales.
for name,label,offset in [('holly','Keeley Canyon',[-110,110]),('cutthroat','Cutthroat drainage',[-90,35]),('cajon','Cajon canyon head',[-55,-10]),('goodman','Goodman Point landscape',[0,0])]:
    p,y=place(name,offset)
    view(name+'-terrain',label,p,y,[65,365,410],'Follow the contours around the group. The camera looks across sampled elevation data. The vegetation is illustrative.')
camera=dict(position=[-800,32600,24500],target=[-800,30,1100],fovDeg=45)
(root/'camera.json').write_text(json.dumps(dict(camera=camera,annotations=annotations,initialFocus=None)))

def save():

    blocks=[];views=[];access=[];prims=[]
    def pack(v,typ,kind):
        raw=v.tobytes()
        views.append(dict(buffer=0,byteOffset=sum(map(len,blocks)),byteLength=len(raw)))
        blocks.append(raw+b'\0'*(-len(raw)%4))
        acc=dict(bufferView=len(views)-1,count=len(v),componentType=typ,type=kind)
        if typ==5121:acc['normalized']=True
        if typ==5126:acc.update(min=v.min(0).tolist(),max=v.max(0).tolist())
        access.append(acc)
        return len(access)-1
    count=0
    for pts,colors,idx in meshes:
        idx=np.array(idx).ravel()
        count+=len(idx)//3
        rgba=np.column_stack((colors,np.full(len(pts),255))).clip(0,255).astype('u1')
        large=len(pts)>65535
        prims.append(dict(attributes=dict(POSITION=pack(np.array(pts,'<f4'),5126,'VEC3'),COLOR_0=pack(rgba,5121,'VEC4')),indices=pack(idx.astype('<u4' if large else '<u2'),5125 if large else 5123,'SCALAR'),material=0))
    data=b''.join(blocks)
    scene=dict(asset=dict(version='2.0',copyright='USGS 3DEP and Mapzen | John Toeppen, Castle, simplified, CC BY 4.0 | HABS | Americas Peoples'),scene=0,scenes=[dict(nodes=[0])],nodes=[dict(mesh=0)],meshes=[dict(primitives=prims)],materials=[dict(doubleSided=True,pbrMetallicRoughness=dict(metallicFactor=0))],buffers=[dict(byteLength=len(data))],bufferViews=views,accessors=access)
    s=json.dumps(scene,separators=(',',':')).encode()
    s+=b' '*(-len(s)%4)
    buf=struct.pack('<4sIII4s',b'glTF',2,len(s)+len(data)+28,len(s),b'JSON')+s+struct.pack('<I4s',len(data),b'BIN\0')+data
    print('vertices',sum(a['count'] for a in access if a['componentType']==5126),len(buf),count,hashlib.sha256(buf).hexdigest())
    Path(sys.argv[2]).write_bytes(buf)


save()
