"""Build the interpretive Machu Picchu ridge. See docs/machu-picchu-model.md."""
from pathlib import Path
import json, math, numpy as np, re, hashlib, random, struct, sys
from PIL import Image
from scipy.ndimage import map_coordinates
from scipy.spatial import Delaunay, ConvexHull
from shapely.geometry import Polygon
import shapely

folder=Path(sys.argv[1])
info=json.load(open('data/guide-maps/machu-picchu-osm-outlines.json',encoding='utf8'))
a,b,c,d=info['bounds']
def pixel(lon,lat):
    return ((lon+180)/360*32768-9780)*256-.5,((1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*32768-17592)*256-.5
e,f=pixel(a,d)
g,south=pixel(c,b)
sources=json.loads(Path('data/guide-terrain/sources.json').read_text(encoding='utf8'))
for tile in next(row for row in sources['maps'] if row['id']=='machu-picchu')['tiles']:
    path=folder/'-'.join(tile['url'].split('/')[-2:])
    if hashlib.sha256(path.read_bytes()).hexdigest()!=tile['sha256']:
        raise ValueError('Terrain input does not match guide: '+str(path))
tiles=np.vstack([np.hstack([np.asarray(Image.open(folder/f'{i}-{j}.png'),dtype=float)[:,:,:3] for i in [9780,9781]]) for j in [17592,17593]])
dem=tiles@np.array([256,1,1/256])-32768
def elev(x,z):
    return map_coordinates(dem,[f+(south-f)*np.atleast_1d(z)/600,e+(g-e)*np.atleast_1d(x)/1200],order=1)-2400
polys,lines=[[np.array(re.findall(r'[\d.]+',s),float).reshape(-1,2) for s in info[k]] for k in ['buildings','walls']]
rng=random.Random(1912)
rand=rng.uniform
R=np.random.default_rng(1912)
scale=.55
def xy(p):
    return (np.array(p)-[600,300])*scale
def point(p,y):
    return (p[0],y,p[1])
def unit(v):
    return v/np.linalg.norm(v)
def perp(v):
    return np.array([-v[1],v[0]])
stone=np.array([194,184,163])
grass=np.array([138,168,86])
earth=np.array([182,151,105])
faces=[]
def face(c,*p):
    faces.append((p,c))
def panel(a,b,y,t,c):
    face(c,point(a,y),point(b,y),point(b,t),point(a,t))
def slab(a,b,w,y,t,c=stone,top=None):
    n=perp(unit(b-a))*w/2
    pts=[a-n,b-n,b+n,a+n]
    for p,q in zip(pts,pts[1:]+pts[:1]):
        panel(p,q,y,t,c)
    face(c if top is None else top,*[point(p,t) for p in pts])

# Store independent faces to keep architectural edges sharp in the atlas shader.
def bake():
    # Orthographic depth along the atlas viewer's sun. Densely sample building
    # faces only. The distant landscape receives no architectural shadows.
    from scipy.ndimage import maximum_filter
    atlas=np.full((2048,2048),-999,dtype='f')
    def project(p):
        return (p[:,[0,2]]-p[:,1:2]*np.array([[.55,.30]])/.78)*4+[680,980]
    geometry=faces[land_count:]
    for k in range(0,len(geometry),1500):
        coords=np.array([(*p,p[-1]) if len(p)==3 else p for p,c in geometry[k:k+1500]])
        a,b,c,d=coords.transpose(1,0,2)
        for u in np.linspace(0,1,11):
            s=a*(1-u)+b*u
            t=d*(1-u)+c*u
            samples=np.linspace(s,t,10).reshape(-1,3)
            x,z=project(samples).astype(int).clip(0,2047).T
            np.maximum.at(atlas,(z,x),samples[:,1])
    depth=maximum_filter(atlas,size=3)
    for k in range(0,len(faces),12000):
        batch=faces[k:k+12000]
        pts=np.array([p for ps,col in batch for p in ps])
        x,z=project(pts).round().astype(int).clip(0,2047).T
        delta=depth[z,x]-pts[:,1]
        dark=np.clip((delta-.53)/1.05,0,1)
        factor=1-dark[:,None]*[.43,.39,.33]
        j=0
        for i,(ps,col) in enumerate(batch):
            faces[k+i]=(ps,col*factor[j:j+len(ps)])
            j+=len(ps)

def save():
    bake()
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
    for start in range(0,len(faces),15000):
        pts=[];colors=[];idx=[]
        for ps,c in faces[start:start+15000]:
            i=len(pts)
            pts.extend(ps)
            colors.extend(c)
            idx.extend([i,i+1,i+2])
            if len(ps)==4:idx.extend([i,i+2,i+3])
        count+=len(idx)//3
        rgb=np.clip(np.asarray(colors),0,255).astype('u1')
        rgba=np.column_stack((rgb,np.full(len(rgb),255,'u1')))
        prims.append(dict(attributes=dict(POSITION=pack(np.array(pts,'<f4'),5126,'VEC3'),COLOR_0=pack(rgba,5121,'VEC4')),indices=pack(np.array(idx,'<u2'),5123,'SCALAR'),material=0))
    data=b''.join(blocks)
    scene=dict(asset=dict(version='2.0',copyright='Plan © OpenStreetMap contributors, ODbL 1.0 | USGS via Mapzen | Americas Peoples'),scene=0,scenes=[dict(nodes=[0])],nodes=[dict(mesh=0)],meshes=[dict(primitives=prims)],materials=[dict(doubleSided=True,pbrMetallicRoughness=dict(metallicFactor=0))],buffers=[dict(byteLength=len(data))],bufferViews=views,accessors=access)
    s=json.dumps(scene,separators=(',',':')).encode()
    s+=b' '*(-len(s)%4)
    buf=struct.pack('<4sIII4s',b'glTF',2,len(s)+len(data)+28,len(s),b'JSON')+s+struct.pack('<I4s',len(data),b'BIN\0')+data
    print('vertices',sum(a['count'] for a in access if a['componentType']==5126),len(buf),count,hashlib.sha256(buf).hexdigest())
    Path(sys.argv[2]).write_bytes(buf)


# Broad-scale relief from Terrarium. Cut level pads into the coarse DEM under
# each compound. Heights and interpolated steps here are illustrative.
pads=[]
def pad(poly,y,margin=1):
    pads.append((Polygon(poly).buffer(margin,join_style=2),y))
rooms=[]
for i,r in enumerate(polys):
    poly=Polygon(xy(r))
    rect=np.array(poly.minimum_rotated_rectangle.exterior.coords[:4])
    mid=rect.mean(0)
    if np.linalg.norm(rect[1]-rect[0])<np.linalg.norm(rect[2]-rect[1]):
        rect=np.roll(rect,1,axis=0)
    y=round(elev(*((mid/scale)+[600,300]))[0]*2)/2
    if i in (37,38,39):y=40
    if i==46:y=31
    if i in (8,9,10,0):y=34
    rooms.append((rect,y))
    pad(rect,y,.65)
sun=xy([671,316])
rock=xy([488,112])
gate=xy([614,452])
condor=xy([712,215])
hut=xy([593,554])
for center,w,d,y in [(sun,6,6,28),(rock,7,6,54),(gate,5,4,51),(condor,7,6,31),(hut,7,4,71)]:
    pad(center+np.array([[-w,-d],[w,-d],[w,d],[-w,d]]),y)
pad(xy([[536,215],[560,204],[589,246],[554,266]]),40)
pad(xy([[540,92],[602,224],[643,208],[577,64]]),37)
# South approach agricultural flights, with paths breaking the risers.
flights=[]
for n in range(15):
    z=459+n*7.6
    a=xy([522-n*1.6,z+24]);b=xy([661+n*4,z-12])
    if n>9:a[0]+=7
    y=52+n*1.65
    flights.append((a,b,y))


def surface(q,shade=False):
    x,z=q.T
    y=elev(x/scale+600,z/scale+300)
    blend=np.full(len(q),10.)
    for poly,hgt in pads:
        x0,z0,x1,z1=poly.bounds
        k=np.flatnonzero((x>x0-5)&(z>z0-5)&(x<x1+5)&(z<z1+5))
        dist=shapely.distance(poly,shapely.points(q[k]))
        sel=dist<blend[k]
        k=k[sel];dist=dist[sel]
        blend[k]=dist
        y[k]=hgt
    t=np.minimum(1,blend/4)
    y=y*(1-t)+elev(x/scale+600,z/scale+300)*t
    # Set back the slope under the stepped terraces.
    for a,b,t in flights:
        along=(x-a[0])/(b[0]-a[0])
        dz=z-a[1]-along*(b[1]-a[1])
        dist=np.maximum(np.maximum(-along,along-1)*(b[0]-a[0]),np.abs(dz-2.1)-2.1)
        y=np.minimum(y,t-1.1+np.maximum(0,dist)*1.35)
    return y

def terrain():
    points=[]
    for bounds,step in [((-680,-886,706,580),16),((-240,-222,265,240),5),((-77,-168,194,151),1.36)]:
        x0,z0,x1,z1=bounds
        q=np.mgrid[x0:x1:step,z0:z1:step].reshape(2,-1).T
        points.append(q+R.uniform(-.24,.24,q.shape)*step)
    for poly,y in pads:
        for ring in [poly,poly.buffer(1.1,join_style=2)]:
            p=np.asarray(ring.exterior.coords)
            for a,b in zip(p,p[1:]):
                points.append(np.linspace(a,b,1+int(np.linalg.norm(b-a)/3),endpoint=False))
    q=np.unique(np.vstack(points).round(3),axis=0)
    heights=surface(q)
    mesh=Delaunay(q).simplices
    mesh=mesh[np.max(np.ptp(q[mesh],axis=1),axis=1)<33]
    centers=q[mesh].mean(1)
    x,z=centers.T
    wilderness=np.maximum(np.abs((x-24+.24*z)/151),abs(z)/195)
    mix=np.clip((wilderness-.83)*3+R.normal(0,.09,len(x)),0,1)[:,None]
    shade=1+.07*np.sin(x*.16)*np.cos(z*.22)+R.normal(0,.042,len(x))
    colors=(grass*(1-mix)+[56,103,75]*mix)*shade[:,None]
    # Occlusion under the masonry and sunlight from the viewer's southeast.
    for poly,hgt in pads[:88]:
        a,b,c,d=poly.bounds
        k=np.flatnonzero((x>a-4)&(x<c+2)&(z>b-3)&(z<d+2))
        colors[k[shapely.contains_xy(poly,x[k]+1.45,z[k]+.9)]]*=.67
        colors[k[shapely.contains_xy(poly,x[k],z[k])]]*=.89
    vertices=list(zip(q[:,0],heights,q[:,1]))
    for (i,j,k),col in zip(mesh,colors):
        face(col,vertices[k],vertices[j],vertices[i])
    print('terrain',len(faces))
terrain()
land_count=len(faces)

# Independently sample both sides of each mapped wall to step the coping.
for i,line in enumerate(lines):
    path=xy(line)
    for start,end in zip(path,path[1:]):
        length=np.linalg.norm(start-end)
        if length<.1:continue
        pts=np.linspace(start,end,1+math.ceil(length/3.7))
        n=perp(unit(end-start))
        ht=surface(pts)
        sides=np.stack([surface(pts+k*n) for k in (-1.8,1.8)])
        top=np.maximum(ht,sides.max(0))+.34
        for j,(a,b) in enumerate(zip(pts,pts[1:])):
            if np.linalg.norm(a-rock)<8 or np.linalg.norm(a-gate)<5:continue
            h1,h2=top[j:j+2]
            bottom=ht[j:j+2].min()-2.6
            l,r=a-.4*n,b-.4*n
            u,v=a+.4*n,b+.4*n
            for p,q in [(l,r),(u,v)]:
                face(stone*rand(.73,.89),point(p,bottom),point(q,bottom),point(q,h2),point(p,h1))
            face(stone,point(l,h1),point(r,h2),point(v,h2),point(u,h1))
            for p,q,cap in [(l,u,h1),(r,v,h2)]:
                panel(p,q,bottom,cap,stone*.79)
            if abs(h1-h2)<1.15 and abs(sides[0,j]-sides[1,j])>1:
                side=n*np.sign(sides[0,j]-sides[1,j])
                face(grass*.85,point(a-.35*side,h1-.12),point(b-.35*side,h2-.12),point(b-side*2,h2-.12),point(a-side*2,h1-.12))

for j,(a,b,y) in enumerate(flights):
    c,d,_=flights[j+1] if j<14 else (a+[0,4],b+[0,4],0)
    # Continuous turf decks and deep stone returns on the exposed edges.
    for k in range(32):
        l=k/32;r=(k+1)/32
        face(grass*rand(.9,1.02),point(a+(b-a)*l,y),point(a+(b-a)*r,y),point(c+(d-c)*r,y),point(c+(d-c)*l,y))
    for p,q in [(a,c),(b,d)]:panel(p,q,y-14,y,stone*.73)
    slab(a,b,.61,y-13,y+.05,stone*.83)
    a=a-perp(unit(b-a))*.315;b=b-perp(unit(b-a))*.315
    for j in range(2):
        for k in range(45):
            panel(a+(b-a)*k/45,a+(b-a)*(k+.99)/45,y-1.64+j*.81,y-.87+j*.81,stone*rand(.69,.95))
    p=a+(b-a)*.72
    for j in range(8):
        t=p+[0,j*.525-4]
        slab(t-[1,0],t+[1,0],.57,y-6,y-1.4+j*.21,stone)
print('terraces',len(faces))

# Walls assembled around trapezoidal voids, with scaled joints on both
# elevations. Treat the principal masonry separately from rubble enclosures.
def wall(a,b,y,height,openings=(),w=.62,fine=False):
    dist=np.linalg.norm(b-a)
    u=unit(b-a);n=perp(u)
    count=max(1,round(height/(.62 if fine else .71)))
    dh=height/count
    for row in range(count):
        low=row*dh;high=low+dh
        l=r=0
        for x,sill,lintel,width in [*openings,(dist,0,height,0)]:
            if low+.5*dh<sill or low+.5*dh>lintel:continue
            lo=(width*.5)*(1-.28*(low-sill)/(lintel-sill))
            hi=(width*.5)*(1-.28*(high-sill)/(lintel-sill))
            p=a+l*u;q=a+(x-lo)*u
            s=a+r*u;t=a+(x-hi)*u
            left=w*.5*(1-.14*low/height)
            right=w*.5*(1-.14*high/height)
            for sign in [-1,1]:
                A=p+n*left*sign;B=q+n*left*sign
                C=s+n*right*sign;D=t+n*right*sign
                num=max(1,round(np.linalg.norm(q-p)/rand(1.05,1.95)))
                seams=[0]+[(j+rand(-.27,.27))/num for j in range(1,num)]+[1]
                base=stone*(.85 if row==0 else 1)
                face(stone*.54,point(A,y+low),point(B,y+low),point(D,y+high),point(C,y+high))
                for start,end in zip(seams,seams[1:]):
                    offset=n*sign*rand(.009,.045)
                    m=A+(B-A)*(start+.001)+offset
                    o=A+(B-A)*(end-.001)+offset
                    skew=rand(-.035,.035)/num if not fine else 0
                    v=C+(D-C)*(start+.002+skew)+offset
                    k=C+(D-C)*(end-.002+skew)+offset
                    face(base*rand(.83,1.14),point(m,y+low+.01),point(o,y+low+.01),point(k,y+high-.013),point(v,y+high-.013))
            for P,Q in [(p,s),(q,t)]:
                face(stone*.78,point(P-n*left,y+low),point(P+n*left,y+low),point(Q+n*right,y+high),point(Q-n*right,y+high))
            if row==count-1 or openings:
                face(stone,point(s-n*right,y+high),point(t-n*right,y+high),point(t+n*right,y+high),point(s+n*right,y+high))
            l=x+lo;r=x+hi

def gable(a,b,y,h):
    center=(a+b)/2
    n=perp(unit(b-a))*.23
    for k in (-1,1):
        face(stone*.94,point(a+n*k,y),point(b+n*k,y),point(center+n*k,y+h))
        # Inset ventilator and projecting stone lintel.
        u=unit(b-a)
        p=center+n*k*1.04
        panel(p-.33*u,p+.33*u,y+.18*h,y+.49*h,stone*.23)
        slab(p-.52*u,p+.52*u,.18,y+.5*h,y+.5*h+.16)
        for j in range(1,6):
            mid=center+n*k*1.016
            off=(a-b)*.5*(1-j/6)
            panel(mid-off,mid+off,y+h*j/6,y+h*j/6+.026,stone*.51)
    for p in [a,b]:
        face(stone,point(p-n,y),point(p+n,y),point(center+n,y+h),point(center-n,y+h))
def thatch(rect,y,h):
    a,b,c,d=rect
    u=unit(b-a);v=unit(d-a)
    for sign in (1,-1):
        left=(a+d)/2-u*.65;right=(b+c)/2+u*.65
        depth=np.linalg.norm(d-a)/2+.7
        for j in range(40):
            p=left+(right-left)*j/40;q=p+(right-left)/40
            bottom=y-rand(.18,.4)
            m=p+v*depth*sign;k=q+v*depth*sign
            face(earth*rand(.96,1.34),point(m,bottom),point(k,bottom),point(q,y+h),point(p,y+h))
            panel(m,k,bottom-.24,bottom,earth*.68)
    slab(left,right,.48,y+h-.21,y+h+.09,earth*1.08)
def room(rect,y,i):
    a,b,c,d=rect
    for p,q in zip(rect,np.roll(rect,-1,axis=0)):
        slab(p,q,.74,y-4,y+.03,stone*.7)
    face(earth*.84,*[point(p,y+.045) for p in rect])
    if i==88:
        slab(hut-[6.5,0],hut+[6.5,0],8.1,y-7,y,stone*.78,grass)
    if i==37:
        p=xy(polys[37])
        for m,k in [(0,1),(1,2),(7,0)]:
            wall(p[m],p[k],y,4.5,[],1.35,True)
        u=unit(p[1]-p[0])
        for j in range(7):
            t=p[0]+(p[1]-p[0])*(j+1)/8+perp(u)*.74
            panel(t-.38*u,t+.38*u,y+1.9,y+3.1,stone*.34)
        slab(p[0]+perp(u)*1.6,p[1]+perp(u)*1.6,1.4,y,y+.85)
        return
    if i==38:
        wall(a,b,y,4.1,[(j*np.linalg.norm(b-a)/4,1.2,3.47,1.38) for j in (1,2,3)],1.08,True)
        wall(b,c,y,2.4);wall(d,a,y,2.4)
        slab(c,d,.8,y,y+.38)
        return
    roof=i in [32,34,36,88]
    peaked=roof or i in [33,35,3,4,10,15,18,21,23,25,31,44,47,54,61,63,67,70,76,81,85]
    h=3.05 if peaked else rng.choice([1.45,1.87,2.25,2.72])
    if i in [9,46]:h=3.45
    length=np.linalg.norm(a-b)
    if min(length,np.linalg.norm(c-b))<1.9:return
    for j,(p,q) in enumerate(zip(rect,np.roll(rect,-1,axis=0))):
        gap=[]
        if j==2:gap=[(length*.5,0,2.16,1.24)]
        if j==0 and h>2.5:gap=[(length*k/3,1.28,2.36,.92) for k in (1,2)]
        wall(p,q,y,h,gap,fine=i==9)
        if peaked and j%2:gable(p,q,y+h,np.linalg.norm(q-p)*.61)
    if roof:thatch(rect,y+h,np.linalg.norm(b-c)*.61+.26)
for i,(rect,y) in enumerate(rooms):
    room(rect,y,i)
room(hut+np.array([[-4,-2.3],[4,-2.3],[4,2.3],[-4,2.3]]),71,88)
print('rooms',len(faces))

def boulder(center,y,rx,rz,h,lean=0):
    # Faceted natural granite with a broken rather than axis-aligned crown.
    pts=[]
    for j,s in [(0,.82),(.53,1),(1,.66)]:
        for i in range(8):
            t=(i+rand(-.3,.3))*math.pi/4
            p=center+[math.cos(t)*rx*s+j*lean,math.sin(t)*rz*s]
            pts.append(point(p,y+h*(j+rand(-.1,.07))))
    hull=ConvexHull(pts)
    for a,b,c in hull.simplices:face(stone*rand(.68,1.02),pts[a],pts[b],pts[c])
def stairs(a,b,y,t,width):
    n=perp(unit(b-a))*width/2
    num=math.ceil(abs(t-y)/.24)
    for i in range(num):
        p=a+(b-a)*i/num
        h=y+(t-y)*i/num
        slab(p-n,p+n,np.linalg.norm(b-a)/num+.04,h-5,h,stone*rand(.79,1.03))

# Torreón: curved, battered drum above a natural cleft.
for dx,dz,rx,rz,lean in [(-3,1,2.2,3.3,1.25),(2.8,.7,2.5,3.7,-1.3),(0,-2.4,4.4,2.6,0)]:
    boulder(sun+[dx,dz],26.92,rx,rz,5.1,lean)
slab(sun+[-3,1],sun+[3,1],.8,28,31,stone*.29)
def arc(angle,r):
    return sun+np.array([math.cos(angle),math.sin(angle)])*r
for j in range(7):
    for k in range(28):
        if j in (3,4,5) and k in (3,4,11,12):continue
        c=stone*rand(.9,1.1)
        a=k*math.pi/28;b=a+math.pi/28
        y=31.75+j*.48
        r=4.85-j*.06
        for rad in [r,r-.69]:
            face(c,point(arc(a,rad),y),point(arc(b,rad),y),point(arc(b,rad-.06),y+.48),point(arc(a,rad-.06),y+.48))
            face(stone*.57,point(arc(a,rad+.004),y),point(arc(b,rad+.004),y),point(arc(b,rad+.001),y+.024),point(arc(a,rad+.001),y+.024))
        panel(arc(a,r+.01),arc(a+.0035,r+.01),y,y+.48,stone*.6)
        for t in [a,b]:
            face(c,point(arc(t,r),y),point(arc(t,r-.69),y),point(arc(t,r-.75),y+.48),point(arc(t,r-.06),y+.48))
        face(c,*[point(arc(t,rr),y+.48) for t,rr in [(a,r-.06),(b,r-.06),(b,r-.75),(a,r-.75)]])
        if not j:face(earth,point(sun,32),point(arc(a,r),32),point(arc(b,r),32))
for dx in [-4.52,4.52]:
    wall(sun+[dx,-4],sun+[dx,0],31.75,3.36,[],.72,True)
wall(sun+[-4.8,-4],sun+[4.8,-4],31.75,3.36,[(2,0,2.25,1.3),(6.3,1.4,2.7,1.1)],.72,True)
slab(sun+[-4.72,-2],sun+[4.72,-2],4,30.5,32,stone,earth)
stairs(sun+[-5.9,4],sun+[-5.9,-4],28,32,1.65)
boulder(sun,31.86,2.1,1.5,1.1)
# Intihuatana and the terraced spur.
for i in range(5):
    r=8.2+i*1.92
    y=54-i*1.48
    pts=[rock+[r*math.cos(k*math.pi/6),r*1.18*math.sin(k*math.pi/6)] for k in range(12)]
    for p,q in zip(pts,pts[1:]+pts[:1]):
        face(grass*.98,point(rock,y),point(p,y),point(q,y))
        slab(p,q,.54,y-10,y+.07,stone*.79)
boulder(rock,53.75,2.4,2.05,1.36)
for dx,dz,w,d,h,y in [(-.3,0,3.25,2.4,.56,54.58),(.2,0,2.12,1.9,.43,55.14),(.02,.3,1.05,1.0,1.02,55.57)]:
    t=rock+[dx,dz]
    slab(t-[w/2,0],t+[w/2,0],d,y,y+h,stone*1.04)
stairs(rock+[1,21],rock+[1,8],45,54,1.5)
# Wing-like outcrops and low projecting floor stone at the Condor.
boulder(condor+[-3,-2],30.75,2.3,3.25,6.3,1.22)
boulder(condor+[3,-1],30.7,3.45,2.66,5.08,2.2)
boulder(condor+[0,2.4],30.99,1.1,1.82,.36)
wall(condor+[-6,-4],condor+[6,-4],31,4.8,[(i,1,3.3,1.1) for i in (4,6,8)])
# Paired stone basins.
rect,y=rooms[46]
mirrors=rect.mean(0)
u=unit(rect[1]-rect[0])
for p in [mirrors-u*.82,mirrors+u*.82]:
    for i in range(24):
        a=i*math.pi/12;b=(i+1)*math.pi/12
        def ring(t,r,h):return point(p+[math.cos(t)*r,math.sin(t)*r],y+h)
        face(stone,ring(a,.61,.04),ring(b,.61,.04),ring(b,.47,.27),ring(a,.47,.27))
        face(stone*1.1,ring(a,.47,.27),ring(b,.47,.27),ring(b,.34,.27),ring(a,.34,.27))
        face(stone*.6,ring(a,.34,.27),ring(b,.34,.27),ring(b,.34,.12),ring(a,.34,.12))
        face(np.array([90,126,128]),point(p,y+.12),ring(a,.34,.12),ring(b,.34,.12))
# Lintel and jambs on the southern entrance.
u=unit(np.array([1.,-.25]))
wall(gate-u*6,gate+u*6,51,3.72,[(6,0,2.83,2.25)],1.14,True)
slab(gate-u*2,gate+u*2,1.57,54.09,54.93)
stairs(gate+[0,11],gate,55,51,2.5)
# Quarry field between the gate and the plaza.
for i in range(98):
    p=xy([rand(536,592),rand(272,361)])
    y=elev(*(p/scale+[600,300]))[0]
    size=rand(.6,2.18)
    boulder(p,y-size*.56,size,size*.72,size*1.42)
print('mirrors',mirrors)

# Sand and gravel paths on the main spine. Follow the cut ground surface.
def path(points,width):
    for a,b in zip(points,points[1:]):
        v=perp(unit(b-a))*width/2
        grid=np.linspace(a,b,2+int(np.linalg.norm(b-a)/.68))
        left=grid+v;right=grid-v
        l=surface(left)+.13;r=surface(right)+.13
        for k in range(1,len(grid)):
            face(earth*rand(1,1.18),point(left[k-1],l[k-1]),point(left[k],l[k]),point(right[k],r[k]),point(right[k-1],r[k-1]))
path(xy([[614,452],[607,428],[611,393],[602,357],[607,317],[592,266],[582,254],[557,236]]),1.73)
path(xy([[582,254],[613,286],[631,299],[652,309],[659,322]]),1.4)
path(xy([[557,236],[535,220],[528,204],[531,182],[508,159],[490,149]]),1.55)
path(xy([[584,254],[602,241],[611,227],[655,211],[665,180],[685,166]]),1.3)
# The isolated trees give a sense of scale beside the open green.
def tree(p,height):
    base=surface(p[None,:])[0]
    slab(p-[.18,0],p+[.18,0],.39,base-.5,base+height*.76,earth*.5)
    for j in range(10):
        t=j*2.4
        size=height*rand(.13,.26)
        pos=p+np.array([math.cos(t),math.sin(t)])*height*.19
        y=base+height*(.55+.03*j)
        tint=np.array([79,125,58])*rand(.84,1.22)
        coords=[point(pos+[size*math.cos(a),size*math.sin(a)],y+rand(-.4,.4)) for a in np.arange(6)*math.pi/3]
        for a,b in zip(coords,coords[1:]+coords[:1]):
            face(tint,a,b,point(pos,y+size))
            face(tint*.78,b,a,point(pos,y-size))
for x,z,hgt in [(573,174,7.4),(553,141,5.7),(575,181,4.4)]:
    tree(xy([x,z]),hgt)

save()
