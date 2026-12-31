"""Acropolis of Athens. Usage: python scripts/acropolis-model.py classical|standing output.glb"""
from pathlib import Path
import math, json, numpy as np, random, struct, hashlib, sys
from math import sin,cos,pi
from scipy.spatial import Delaunay
from shapely.geometry import Polygon
import shapely

if sys.argv[1] not in ('classical','standing'):raise ValueError('Expected classical or standing')
ancient=sys.argv[1]=='classical'
rand=random.Random(438).uniform
A=np.array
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
        return (p[:,[0,2]]-p[:,1:2]*np.array([[.55,.30]])/.78)*4+[870,940]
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
    scene=dict(asset=dict(version='2.0',copyright='Plan © OpenStreetMap contributors, ODbL 1.0 | Americas Peoples'),scene=0,scenes=[dict(nodes=[0])],nodes=[dict(mesh=0)],meshes=[dict(primitives=prims)],materials=[dict(doubleSided=True,pbrMetallicRoughness=dict(metallicFactor=0))],buffers=[dict(byteLength=len(data))],bufferViews=views,accessors=access)
    s=json.dumps(scene,separators=(',',':')).encode()
    s+=b' '*(-len(s)%4)
    buf=struct.pack('<4sIII4s',b'glTF',2,len(s)+len(data)+28,len(s),b'JSON')+s+struct.pack('<I4s',len(data),b'BIN\0')+data
    print('vertices',sum(a['count'] for a in access if a['componentType']==5126),len(buf),count,hashlib.sha256(buf).hexdigest())
    Path(sys.argv[2]).write_bytes(buf)


cream=A([241,228,201])
warm=A([218,190,157])
shade=A([175,151,121])
terra=A([189,106,69])
blue=A([63,102,126])
olive=A([101,117,70])
# Simplified OSM wall ring in east/south metres about 23.726 E, 37.9716 N.
outline=A([[-105,-34],[-96,-42],[-74,-49],[-47,-60],[-37,-64],[-35,-73],[-6,-74],[22,-79],[30,-79],[43,-70],[54,-73],[69,-76],[80,-75],[90,-62],[99,-58],[118,-50],[130,-50],[147,-37],[174,-32],[182,-15],[205,33],[165,40],[93,49],[45,56],[23,51],[-14,40],[-49,28],[-83,16],[-102,14],[-103,1],[-113,-7],[-112,-21]],float)
poly=Polygon(outline)
def top(x,z):
    return -max(0,min(9,(-x+4)*.067))-np.clip((-z-47)*.34,0,3.4)-max(0,x-87)*.029
def ground(x,z):
    return -32-np.clip(z*.11,-6,15)+min(1,max(0,(-x-90)/50))*max(0,1-abs(z+11)/60)*15
def quad(ps,c):face(A(c),*ps)
def band(p,q,lo,hi,c):
    quad([point(p,lo[0]),point(q,lo[1]),point(q,hi[1]),point(p,hi[0])],c)
def tiles(p,q,n):return [p+(q-p)*k/n for k in range(n)]
rim=[]
for p,q in zip(outline,np.roll(outline,-1,axis=0)):
    rim+=tiles(p,q,math.ceil(np.linalg.norm(p-q)/4))
pts=A(rim+[[x+rand(-1,1),z+rand(-1,1)] for x in range(-110,205,4) for z in range(-78,56,4) if shapely.contains_xy(poly,x,z)])
faces_idx=Delaunay(pts).simplices
for tri in pts[faces_idx]:
    if shapely.contains_xy(poly,*tri.mean(0)):
        quad([point(p,top(*p)) for p in tri[::-1]],A([209,187,151])*rand(.976,1.024))
for i,p in enumerate(rim):
    q=rim[i-1]
    low=[top(*v)-rand(9,12) for v in [p,q]]
    # Continuous defensive wall and irregular limestone escarpment.
    if -19<p[1]<-6 and p[0]<-106:continue
    for j in range(5):
        u,v=top(*p),top(*q)
        band(p,q,[u-3*(j+1),v-3*(j+1)],[u-3*j+.02,v-3*j+.02],warm*rand(.72,.97))
    band(p,q,[u,v],[u+.78,v+.78],cream*.85)
    slab(p,q,1.55,(u+v)/2-.76,(u+v)/2+.8,warm,cream)
def layer(p,j):
    t=j/5
    d=unit(p-[42,-8])
    return point(p+d*(t*(14+5*sin(.28*p[0]))+rand(-1.4,1.4)),(top(*p)-10)*(1-t)+(ground(*p)-4)*t+rand(-2,2))
rings=[[layer(p,j) for p in rim] for j in range(6)]
for a,b in zip(rings,rings[1:]):
    for i in range(len(a)):
        k=rand(.66,1.04)
        quad([a[i-1],b[i-1],a[i]],shade*k)
        quad([a[i],b[i-1],b[i]],warm*k)
# Lower slopes. Elevations describe relative levels, not a measured surface.
def under(p):
    x,z=p
    if not ancient:
        for o,r in [([-128,98],40),([155,141],52)]:
            d=np.linalg.norm(p-o)
            if d<r+26:
                angle=.115 if o[0]<0 else -.2
                zlocal=(z-o[1])*cos(angle)-(x-o[0])*sin(angle)
                t=np.clip((d-r-4)/22,0,1)
                rise=np.clip((-zlocal-1)/19,0,1)*np.clip((d-17)/32,0,1)
                return (-51+rise*14)*(1-t)+ground(x,z)*t
    return ground(x,z)
for x in range(-225,258,7):
    for z in range(-155,202,7):
        ps=A([[x,z],[x,z+7],[x+7,z+7],[x+7,z]])
        quad([point(p,under(p)) for p in ps],A([154,157,102])*(rand(.986,1.014)+.047*sin(x*.09+sin(z*.12))+.05*cos(z*.06+x*.03)))
land_count=len(faces)
def loc(x,z,y=0,angle=-.22):
    X=A([cos(angle),sin(angle)])
    Z=perp(X)
    return lambda a,b:A([x,z])+X*a+Z*b
def box(f,x,z,w,d,y,h,c=cream):
    slab(f(x-w*.5,z),f(x+w*.5,z),d,y,y+h,c)
def roundel(p,y,r,h,c,n=12,r2=None):
    ring=[A([cos(2*pi*i/n),sin(2*pi*i/n)]) for i in range(n)]
    for a,b in zip(ring,ring[1:]+ring[:1]):
        s,t=p+a*r,p+b*r
        u,v=p+a*(r if r2 is None else r2),p+b*(r if r2 is None else r2)
        quad([point(s,y),point(t,y),point(v,y+h),point(u,y+h)],c)
        quad([point(u,y+h),point(v,y+h),point(p,y+h)],c)
def foundation(f,w,d,y,n=3,step=.32):
    for i in range(n,0,-1):
        box(f,0,0,w+2*(i-1)*step,d+2*(i-1)*step,y-i*step-(3 if i==n else 0),step+(3 if i==n else 0),cream*(1-.04*i))
def column(f,x,z,y,h,r,ionic=False,flutes=12,broken=1):
    p=f(x,z)
    if ionic:
        roundel(p,y,r*1.45,h*.056,cream,12,r)
        roundel(p,y+h*.045,r*1.25,h*.026,warm)
    n=flutes*2
    d=A([[cos(i*2*pi/n),sin(i*2*pi/n)] for i in range(n)])*A([1 if i%2==0 else .942 for i in range(n)])[:,None]
    levels=[0,.3,.62,.94] if broken==1 else list(np.linspace(0,.94*broken,4))
    for j,(b,t) in enumerate(zip(levels,levels[1:])):
        rad=lambda k:r*(1-.235*k+.035*sin(pi*k))
        a=p+d*rad(b);u=p+d*rad(t)
        base=cream*rand(.92,1.02)
        for i in range(n):
            quad([point(a[i-1],y+b*h),point(a[i],y+b*h),point(u[i],y+t*h),point(u[i-1],y+t*h)],base*(.91 if i%2 else 1))
    if broken<1:
        roundel(p,y+.94*broken*h,r*.85,.045,warm)
        return
    roundel(p,y+h*.932,r*.81,h*.045,cream,12,r*1.18)
    box(f,x,z,2.38*r,2.38*r,y+h*.974,h*.026,cream)
    if ionic:
        for sign in [-1,1]:
            # Volute disks on either side of the cushion.
            for side in [-1,1]:
                a=f(x+sign*r*.94,z+side*r*.84)
                for i in range(10):
                    def curl(t):return point(a+(f(cos(t)*r*.4,0)-f(0,0)),y+h*.954+sin(t)*r*.4)
                    quad([point(a,y+h*.954),curl(i*pi/5),curl((i+1)*pi/5)],warm if i%2 else cream)


def gable(f,w,d,y,rise,complete=True):
    # Pediment recess, raking cornices and parallel ranks of cover tiles.
    for sign in [-1,1]:
        x=sign*w/2
        if complete:
            quad([point(f(x,-d/2),y),point(f(x,d/2),y),point(f(x,0),y+rise)],shade)
        for s in [-1,1]:
            t=1 if complete else .23
            for j in range(2):
                a,b=f(x,s*d/2),f(x,s*d/2*(1-t))
                band(a,b,[y+j*.16,y+t*rise+j*.16],[y+.15+j*.16,y+t*rise+.15+j*.16],cream if j else warm)
    if not complete:return
    for side in [-1,1]:
        for i in range(18):
            u,v=i/18,(i+1)/18
            quad([point(f(x,side*d/2*t),y+rise*(1-t)+.28) for x,t in [(-w/2,u),(w/2,u),(w/2,v),(-w/2,v)]],cream*rand(.8,.97))
        for x in np.arange(-w/2,w/2,.65):
            a,b=f(x,0),f(x,side*d/2)
            for delta in [-.06,.06]:
                e=f(delta,0)-f(0,0)
                quad([point(a+e,y+rise+.29),point(b+e,y+.29),point(b,y+.4),point(a,y+rise+.4)],cream)
    box(f,0,0,w,.42,y+rise+.25,.32,cream)
def beam(f,a,b,y,r=1,doric=True):
    p,q=f(*a),f(*b)
    d=unit(q-p)
    v=perp(d)
    for rise,depth,width,color in [(0,1.2,1.78,cream),(1.2,.14,1.94,warm),(1.34,1.21,1.84,cream),(2.55,.22,2.2,warm),(2.77,.32,2.51,cream)]:
        slab(p-d*r,q+d*r,width*r,y+rise*r,y+(rise+depth)*r,color)
    if doric:
        for t in np.linspace(0,1,round(np.linalg.norm(q-p)/(r*2.14))+1):
            mid=p+(q-p)*t
            for s in [-1,1]:
                m=mid+v*s*.94*r
                slab(m-d*.38*r,m+d*.38*r,.12*r,y+1.34*r,y+2.55*r,blue if ancient else warm)
                for off in [-.21,0,.21]:
                    u=m+d*off*r+v*s*.065*r
                    slab(u-d*.06*r,u+d*.06*r,.075*r,y+1.36*r,y+2.55*r,shade if not ancient else A([44,68,91]))
def courses(f,p,q,y,h,width=.86):
    a,b=f(*p),f(*q)
    n=max(1,int(np.linalg.norm(a-b)/2.6))
    for j in range(math.ceil(h/.84)):
        div=[0]+[(k+.5*(j%2))/n for k in range(1,n)]+[1]
        for l,r in zip(div,div[1:]):
            slab(a+(b-a)*l,a+(b-a)*r,width,y+j*.84,y+min(h,(j+1)*.84)-.012,cream*rand(.78,1))
def parthenon():
    f=loc(54,10,angle=-.225)
    y=1.45
    foundation(f,69.5,30.88,y,3,.49)
    for x in np.linspace(-33,33,25):
        box(f,x,0,2.735,28.5,y,.05,cream*rand(.85,1))
    xs=np.linspace(-33.6,33.6,17)
    zs=np.linspace(-14.33,14.33,8)
    for side in [-1,1]:
        x=side*33.6
        for z in zs:
            column(f,x,z,y,10.43,.955,flutes=20)
        beam(f,[x,zs[0]],[x,zs[-1]],y+10.43)
        for j,z in enumerate(np.linspace(-10,10,6)):
            column(f,side*28,z,y+.26,10.17,.82,flutes=15,broken=1 if ancient or side>0 or j%3 else .38)
        z=side*14.33
        for j,x in enumerate(xs[1:-1],1):
            column(f,x,z,y,10.43,.955,flutes=20,broken=.12+.07*(j%4) if not ancient and (6<=j<=10 or (side>0 and j==5)) else 1)
        if ancient:beam(f,[xs[0],z],[xs[-1],z],y+10.43)
        else:
            for i,j in [(0,4 if side>0 else 5),(11,16)]:beam(f,[xs[i],z],[xs[j],z],y+10.43)
        for i,(a,b) in enumerate([(-24,-13),(-13,5),(5,24)]):
            courses(f,(a,side*10.5),(b,side*10.5),y,12.3 if ancient else [6,2.1,7.2][i])
        for sign in [-1,1]:
            courses(f,(side*24,sign*10.55),(side*24,sign*2.5),y,12 if ancient else 6.6)
        if ancient:
            box(f,side*24,0,1.24,5,y+9,3,cream)
            box(f,side*24,0,.34,4.96,y,9,A([99,69,45]))
    courses(f,(-10,-10),(-10,10),y,12 if ancient else 2.3)
    if ancient:
        for z in [-4,4]:
            for x in [-20,-14]:column(f,x,z,y,11.5,.68,True)
    gable(f,70,31.8,y+13.52,3.52,ancient)
parthenon()

def maiden(f,x,z,y):
    # Stylised draped supports, deliberately distinct from sculptural scans.
    p=f(x,z)
    box(f,x,z,.88,.85,y,.17)
    for bot,r,t,r2 in [(.17,.35,1.05,.26),(1.05,.26,1.25,.21),(1.25,.21,1.57,.29),(1.57,.29,1.69,.11),(1.69,.11,1.79,.092),(1.79,.092,1.91,.165),(1.91,.165,2.13,.18),(2.13,.21,2.25,.26),(2.25,.26,2.42,.36)]:
        roundel(p,y+bot,r,t-bot,cream,12,r2)
    for a in np.arange(0,2*pi,.39):
        roundel(p+.299*A([cos(a),sin(a)]),y+.17,.054,.92,cream,5,.018)
    for s in [-1,1]:
        roundel(f(x+s*.296,z+.045),y+.97,.071,.64,cream,8,.084)
    roundel(f(x,z-.17),y+1.62,.137,.58,warm)
    for side in [-1,1]:
        roundel(f(x+side*.137,z-.07),y+1.54,.054,.55,warm,7,.076)
        box(f,x+side*.14,z+.255,.14,.23,y+.17,.08)
    roundel(f(x,z+.162),y+1.89,.037,.09,cream,6,.012)
    box(f,x,z,.79,.79,y+2.41,.15)
def erechtheion():
    f=loc(42,-55,angle=-.06)
    y=.35
    foundation(f,22.7,11.6,y)
    for s in [-1,1]:
        courses(f,(-11.35,s*5.48),(7.3,s*5.48),y,6.45,.61)
        courses(f,(7.3,s*5.48),(7.3,s*1.6),y,6.45,.61)
        courses(f,(-11.2,s*5.32),(-11.2,s*1.25),y-2.9,4.2,.62)
    for z in np.linspace(-5.18,5.18,6):
        column(f,10.85,z,y,6.47,.39,True,16)
        column(f,-11.15,z,y+1.1,5.37,.36,True)
    for x in [-11.14,10.85]:beam(f,(x,-5.16),(x,5.16),y+6.47,.51,False)
    for z in [-5.35,5.35]:beam(f,(-11.12,z),(10.85,z),y+6.47,.51,False)
    if ancient:gable(f,23.7,12,y+8.05,1.32)
    # Northern entrance sits below the east porch.
    box(f,-9,-9,11,7,-4,1.2)
    for x in np.linspace(-13.7,-4.3,4):
        column(f,x,-12,-2.8,7.7,.43,True,16)
    for x in [-13.7,-4.3]:
        column(f,x,-9,-2.8,7.7,.43,True)
        beam(f,(x,-12),(x,-5.4),4.9,.55,False)
    beam(f,(-13.7,-12),(-4.3,-12),4.9,.55,False)
    box(f,-9,-9,11.4,7.7,6.55,.25)
    box(f,-7.6,7.72,6.5,4.66,-1.35,3.05,warm)
    box(f,-7.6,7.72,6.8,4.92,1.7,.22)
    for x in np.linspace(-10.28,-4.92,4):maiden(f,x,9.4,1.92)
    for x in [-10.28,-4.92]:maiden(f,x,7.04,1.92)
    for j in range(4):box(f,-7.6,7.72,6.46+j*.16,4.85+j*.15,4.48+j*.23,.23,cream if j%2 else warm)
    # Old Temple foundations to the south.
    f=loc(36,-30,angle=-.08)
    for s in [-1,1]:
        box(f,0,s*9.6,41,1.3,-.75,1.06,shade)
        box(f,s*20,0,1.4,19,-.75,1.11,warm)
        box(f,0,s*6.4,33,1,-.75,1,warm)
    for x in [-16,-8,2,16]:box(f,x,0,1,13,-.7,1.15,shade)
erechtheion()


def gateway():
    f=loc(-77,-13,angle=-.227)
    y=-4.43
    foundation(f,25,19,y)
    for side in [-1,1]:
        x=side*11.5
        for z in [-8.8,-5.55,-2.3,2.3,5.55,8.8]:
            column(f,x,z,y,8.52,.78,flutes=16,broken=.46 if not ancient and side>0 and z==-5.55 else 1)
        beam(f,(x,-8.8),(x,8.8),y+8.52,.79)
        z=side*9.24
        courses(f,(-11.5,z),(11.5,z),y,8.6 if ancient else 5,.9)
        for i in [-8,-3.8,.4]:column(f,i,side*2.65,y,8.52,.482,True,16)
        # Five gates, with the widest opening on axis.
        for a,b in [(1.98,3.17),(5.05,6.51),(8.05,9.25)]:
            box(f,3.4,side*(a+b)/2,1,b-a,y,8.52,warm)
        box(f,3.4,side*5.63,1,7.3,y+5.26,3.26)
        for x in np.arange(-11,11,1.65):
            if ancient or x<2:box(f,x,0,.52,18.9,y+8.52,.59)
    box(f,3.4,0,1,4.02,y+6.63,1.9)
    if ancient:gable(f,26,20.2,y+10.96,2.2)
    for s,d in [(-1,13),(1,5)]:
        g=loc(*f(-11,s*(9.5+d/2)),angle=-.227)
        foundation(g,12,d,y-.5)
        for sign in [-1,1]:
            courses(g,(sign*5.6,-d/2),(sign*5.6,d/2),y-.5,5.7 if ancient else 3.9)
        courses(g,(-5.6,s*(d/2-.28)),(5.6,s*(d/2-.28)),y-.5,5.7)
        for x in [-3.85,0,3.85]:column(g,x,-s*(d/2-.52),y-.5,5.74,.51)
        beam(g,(-5,-s*(d/2-.52)),(5,-s*(d/2-.52)),y+5.24,.54)
        if ancient:gable(g,12.75,d+1.2,y+6.94,1.43)
    # Ramp, flanking steps and the west approach.
    for i in range(70):
        v=y-i*.249
        box(f,-12.8-i*.7,0,.71,12,v-5,5,cream if i%2 else warm)
    if not ancient:
        g=loc(-102,-22,angle=-.227)
        foundation(g,5,5,-8)
        box(g,0,0,4.3,4.3,-8,8.6,shade)
        box(g,0,0,5.1,5.1,.6,.58,warm)
        g=loc(-124,-2.1,angle=-.227)
        for sign in [-1,1]:
            box(g,0,sign*7.8,6,8,-26,15,shade)
            box(g,0,sign*2.55,3.5,2.25,-23,11,warm)
        box(g,0,0,3.6,8,-12.4,1.55)
    # Nike and its high western bastion.
    g=loc(-97.65,8.9,angle=-.055)
    box(g,0,0,12.6,10.9,-24,17.86,shade)
    foundation(g,8.16,5.42,-5.2,3,.29)
    for side in [-1,1]:
        x=side*3.72
        for z in np.linspace(-2.31,2.31,4):column(g,x,z,-5.2,4.04,.274,True,14)
        beam(g,(x,-2.3),(x,2.3),-1.16,.38,False)
        courses(g,(-2.13,side*2.3),(2.05,side*2.3),-5.2,4.22,.46)
        beam(g,(-3.72,side*2.3),(3.72,side*2.3),-1.16,.38,False)
    box(g,-2.13,0,.45,4.6,-5.2,4.15)
    if ancient:gable(g,8.8,5.95,.02,.74)
gateway()

def theatre(cx,cz,radius,rows,base,roman):
    g=loc(cx,cz,angle=.115 if roman else -.2)
    def p(r,a):return g(r*cos(a),-r*sin(a))
    for j in range(rows):
        r=11+(radius-11)*j/rows
        t=r+(radius-11)/rows
        y=base+j*.41
        for k in range(60):
            a=k*pi/60
            b=a+pi/60
            step=k%5==0
            h=y-(.13 if step else 0)
            c=warm*rand(.85,1) if step else cream*rand(.78,1.01)
            if not roman and j>14+4*sin(k*.55):c=shade*rand(.67,.94)
            quad([point(p(r,a),h),point(p(t,a),h),point(p(t,b),h),point(p(r,b),h)],c)
            band(p(r,a),p(r,b),[h-.65,h-.65],[h,h],c*.83)
            if j==0:quad([point(g(0,0),base-.34),point(p(r,a),base-.34),point(p(r,b),base-.34)],cream)
            if j==rows-1:band(p(t,a),p(t,b),[-53,-53],[h,h],warm)
    box(g,0,6,radius*2,12,base-2,1.68,cream)
    for s in [-1,1]:
        for j in range(rows):
            r=11+(radius-11)*(j+.5)/rows
            box(g,s*r,0,(radius-11)/rows+.01,.35,-52,base+j*.41+51.8,warm)
        box(g,0,s*3.6,19,.42,base-.31,.04,shade)
        for j in range(2):box(g,0,6+2*(s+1)+j,52,1,base-.4,.56+j*.34,warm)
    # Open arches on the Roman stage wall.
    for j in range(3 if roman else 1):
        y=base+6.65*j
        for i in range(-6,7):
            if (not roman and i%2==0) or (roman and j==2 and abs(i)>4):continue
            x=i*5.65
            box(g,x,13,2.26,3.5,y-1,5.24 if roman else 3.5,warm)
            if not roman or i==6 or (j==2 and i==4):continue
            for k in range(10):
                a=k*pi/10
                b=(k+1)*pi/10
                u=x+2.825+1.72*cos(a)
                v=x+2.825+1.72*cos(b)
                ha=y+4.16+1.72*sin(a)
                hb=y+4.16+1.72*sin(b)
                for z in [11.26,14.74]:
                    band(g(u,z),g(v,z),[ha,hb],[y+6.65,y+6.65],warm*rand(.85,1))
                quad([point(g(u,z),ha) for z in [11.26,14.74]]+[point(g(v,z),hb) for z in [14.74,11.26]],shade)
            box(g,x,13,2.28,3.5,y+4.15,2.5,warm)
            box(g,x+2.825,13,5.67,3.8,y+6.56,.24,cream)
    if not roman:
        for a in np.linspace(.04,pi-.04,35):
            h=loc(*p(10.1,a),angle=pi/2-a-.2)
            box(h,0,0,.8,.78,base-.4,.64)
            box(h,0,-.33,.8,.17,base+.24,.69)
if not ancient:
    theatre(-128,98,39.8,33,-48,True)
    theatre(154,140,49,38,-49,False)
    g=loc(-1,112,angle=.117)
    for i in range(30):
        box(g,-74+i*5,0,3.4,4,-48,rand(6,10),shade)
        box(g,-74+i*5,8,1.34,1.34,-48,rand(2,5),warm)
    # Circular shrine to Rome and Augustus, in fragments.
    for i in range(9):
        a=i*2*pi/9
        roundel(A([115+3*cos(a),-3+3*sin(a)]),-1,.42,rand(1.1,1.6),cream)
else:
    # Earlier theatre shown as a conjectural timber viewing area.
    g=loc(154,134,angle=-.21)
    for i in range(18):
        for s in [-1,1]:
            box(g,s*(17+i*.9),-8,.8,26,-49,3+i*.52,A([145,99,61]))
        box(g,0,-21-i*.9,35+1.8*i,.8,-49,3+i*.52,A([163,122,84]))
    box(g,0,5,37,6,-48,5,terra)

# Terrace fragments indicate the scale of secondary precincts only.
for x,z,w,d in [(-34,14,36,14),(2,28,32,11),(126,-29,29,12),(157,12,25,18)]:
    f=loc(x,z,angle=.26 if x<1 else -.22)
    for a,b in [((-1,-1),(-1,1)),((-1,1),(1,1)),((1,1),(1,-1))]:
        p,q=[f(i*w/2,j*d/2) for i,j in [a,b]]
        for u,v in zip(tiles(p,q,12),tiles(p,q,12)[1:]+[q]):
            slab(u,v,.93,top(*u)-1,top(*u)+rand(.32,.98),warm)
    for i in range(36):
        p=f(rand(-w/2,w/2),rand(-d/2,d/2))
        box(loc(*p),0,0,rand(.5,1.54),rand(.56,.9),top(*p)-.25,rand(.4,.96),stone*rand(.87,1.12))

def tree(p,y,h,thin):
    roundel(p,y-1,.29,h*.53+1,shade*.63,6)
    c=olive*rand(.66,1.1)
    r=h*(.15 if thin else .44)
    roundel(p,y+h*.33,r*.44,h*.21,c*.81,7,r)
    roundel(p,y+h*.54,r,h*.36,c,7,r*.47)
    roundel(p,y+h*.9,r*.47,h*.1,c*1.1,7,.1)
for i in range(490):
    p=A([rand(-211,238),rand(-143,185)])
    x,z=p
    if poly.distance(shapely.Point(*p))<24 or x<-90 and -39<z<32:continue
    if min(np.linalg.norm(p-[-128,98]),np.linalg.norm(p-[154,140]))<57:continue
    if -97<x<92 and 86<z<145:continue
    tree(p,ground(*p),rand(4,12),i%3==0)
tree(A([21,-55]),top(21,-55),6,False)

save()
