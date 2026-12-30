// Coordinates in the local frame of the outer temple galleries. The slight
// rotation is applied by the mesh writer. Elevations are relative to the causeway.
export function temple({ frame, group, stone, base, roof, pier, vaultRun, radial, court }) {
  const signs = [-1,1];
  const second = 4.7;
  const summit = 20;
  const cx = 369.7, cz = -30;

  function stairs(direction,start,length,width,lo,hi,count) {
    const tread = length/count;
    for (let i=0;i<count;i++) {
      stone(direction*(start+tread*(i+.5)),0,tread,width,lo,hi-(hi-lo)*i/count);
    }
  }

  // A two-sided gallery. Shallow backing panels distinguish false windows
  // from open balustered windows without adding photographs to the stone.
  function windows(length,z,y,bays,isOpen) {
    const step = length/bays;
    stone(0,z,length,.68,y,y+1.24);
    stone(0,z,length,.68,y+3.36,y+4.8);
    stone(0,z,length,.96,y+1.05,y+1.28);
    stone(0,z,length,.93,y+3.32,y+3.49);
    const gap = Math.min(1.64,step*.62);
    for (let i=0;i<bays;i++) {
      const x = -length/2+(i+.5)*step;
      for (const side of signs) stone(x+side*(step+gap)/4,z,(step-gap)/2,.68,y+1.24,y+3.36);
      if (!isOpen(i)) base(x,z,gap,.21,y+1.24,y+3.36);
      for (let j=-2;j<=2;j++) stone(x+j*gap/5,z,.132,.51,y+1.24,y+3.36);
    }
  }

  group('middle-gallery');
  frame(362.8,-30,false);
  for (const [bottom,top,inset] of [[0,.55,0],[.55,1.12,.86],[1.12,3.98,1.6],[3.98,4.36,.91],[4.36,second,.38]]) {
    base(0,0,122.5-inset,102.4-inset,bottom,top);
  }
  court(4.71,0,0,121.85,101.75,second-.14,second+.01);
  const xs = [305.4,cx,420], zs = [-79,-54,cz,-6,18];
  function corridor(a,b,c,side) {
    const turn = side==='west' || side==='east';
    const outward = side==='west' || side==='south' ? 1 : -1;
    const length = b-a;
    const mid = (a+b)/2;
    frame(turn?c:mid,turn?mid:c,turn);
    const bays = Math.max(1,Math.round(length/3.2));
    windows(length,2.29*outward,second,bays,i=>side==='west' && b>10 && i===bays-1);
    windows(length,-2.29*outward,second,bays,i=>side==='north'||side==='east'||(side==='south'&&i%4===0));
    stone(0,0,length,5.96,second+4.8,second+5.14);
    vaultRun(length,0,second+5.14,6.05);
  }
  for (const [side,z] of [['north',zs[0]],['south',zs[4]]]) {
    for (let j=0;j<2;j++) {
      const a=xs[j]+4.42,b=xs[j+1]-4.42,door=(a+b)/2;
      corridor(a,door-1.6,z,side);
      corridor(door+1.6,b,z,side);
      frame(door,z,true);
      const dir = side==='south'?1:-1;
      stone(0,0,6.5,3.24,second+4.8,second+5.14);
      vaultRun(7.35,0,second+5.14,4.1);
      stairs(dir,3.18,5.4,3.24,0,second,18);
    }
  }
  for (const [side,x] of [['west',xs[0]],['east',xs[2]]]) {
    const axes = side==='west'?zs:[zs[0],cz,zs[4]];
    for (let j=1;j<axes.length;j++) corridor(axes[j-1]+4.42,axes[j]-4.42,x,side);
  }

  function gate(x,z,y,turn,corner,extend) {
    frame(x,z,turn);
    const h = y+(corner?5.85:6.34);
    for (const a of signs) for (const b of signs) {
      stone(a*2.89,b*2.89,2.83,2.83,y,h);
      stone(a*2.89,b*2.89,3.14,3.14,y,y+.42);
      stone(a*2.89,b*2.89,3.15,3.15,h-.48,h);
    }
    for (const side of signs) {
      if (!extend(side)) continue;
      const len = extend(side);
      base(side*(4+len/2),0,len,6.56,0,y);
      for (const sign of signs) {
        pier(side*(3.35+len),sign*2.36,y,h-.5,.72);
        stone(side*(4+len/2),sign*2.36,len,.93,h-.5,h);
      }
      stone(side*(3.35+len),0,1.08,6.48,h-.5,h);
      frame(x+(turn?0:side*(4+len/2)),z+(turn?side*(4+len/2):0),turn);
      vaultRun(len+.54,0,h,6.52);
      stone(side*len/2,0,.6,6.72,h+.27,h+2.86,0,3.14);
      frame(x,z,turn);
    }
    vaultRun(9.08,0,h,6.67);
    frame(x,z,!turn);
    vaultRun(8.98,0,h,6.67);
    for (let i=0;i<(corner?3:2);i++) {
      const w=6.66-i*1.42, bottom=h+1.85+i*1.32;
      roof(0,0,w,w,bottom,bottom+.24);
      stone(0,0,w-.25,w-.25,bottom+.24,bottom+1.32,.5,.5);
    }
  }
  for (const x of [xs[0],xs[2]]) for (const z of [zs[0],zs[4]]) {
    gate(x,z,second,false,true,()=>0);
    for (const turn of [true,false]) {
      frame(x,z,turn);
      stairs(turn?Math.sign(z-cz):Math.sign(x-cx),4,5.23,4.62,0,second,18);
    }
  }
  for (const z of [-54,cz,-6]) gate(xs[0],z,second,false,false,side=>side<0?6:3);
  for (const [x,z,turn,dir] of [[cx,zs[0],true,-1],[cx,zs[4],true,1],[xs[2],cz,false,1]]) {
    gate(x,z,second,turn,false,side=>side===dir?7:3);
    frame(x,z,turn);
    stairs(dir,11,5.28,5.94,0,second,18);
  }

  // The small upper libraries face a raised crosswalk below the summit stairs.
  const libraryX=321.25;
  for (const sign of signs) {
    group(sign<0?'north-upper-library':'south-upper-library');
    const z = cz+sign*14.2;
    frame(libraryX,z,false);
    const y = second+1.5;
    base(0,0,16.4,9.78,second,y);
    stone(0,0,16.85,10.06,y-.25,y);
    for (const side of signs) {
      for (const dir of signs) {
        frame(libraryX+dir*3.7,z,false);
        windows(4.48,side*3.52,y,2,()=>false);
      }
      frame(libraryX,z,false);
      stone(0,side*3.52,3.17,.84,y+3.65,y+4.84);
      roof(0,side*3.65,4.1,1.05,y+4.84,y+6.83,1.94,0);
      for (const dir of signs) {
        stone(side*5.68,dir*2.54,.89,2.48,y,y+4.8);
        pier(side*7.56,dir*2.42,y,y+4.56,.57);
        stone(side*6.68,dir*2.42,2.98,.79,y+4.56,y+4.99);
      }
      stone(side*5.68,0,1.06,3.34,y+3.98,y+4.89);
      stairs(side,8.34,1.15,3.9,second,y,6);
      if (side===sign) {
        frame(libraryX,z,true);
        stairs(side,4.88,1.88,4.03,second,y,7);
        frame(libraryX,z,false);
      }
    }
    vaultRun(16.84,0,y+4.97,6.51);
    for (const side of signs) roof(0,side*3.26,12.08,2.13,y+4.8,y+5.68,0,.82);
  }
  group('upper-library-walk');
  for (const turn of [false,true]) {
    const length=turn?19.3:12.4;
    frame(libraryX,cz,turn);
    for (let i=-2;i<=2;i++) for (const side of signs) {
      pier(i*(length-1)/4,side*1.36,second,second+1.2,.45);
    }
    stone(0,0,length,3.68,second+1.2,second+1.5);
  }

  // Bakan. The temple floor is 20 m above our causeway datum. The central
  // tower adds 42 m. The corner heights and intermediate proportions are estimates.
  group('central-gallery');
  frame(cx,cz,false);
  for (const [lo,hi,w,taper] of [
    [second,5.46,63.5,0],[5.46,6.18,62.8,.52],[6.18,10.1,61.6,.91],
    [10.1,10.48,60.4,0],[10.48,11.17,60.86,-.34],[11.17,11.78,61.87,0],
    [11.78,12.65,59.86,.54],[12.65,17.85,58.6,1.04],[17.85,18.35,57.36,0],
    [18.35,19.16,57.54,-.63],[19.16,19.57,59.12,0],[19.57,20,59.64,0]
  ]) {
    if (hi===summit) court(summit,0,0,w,w,lo,hi,taper,taper);
    else (hi-lo>2?base:stone)(0,0,w,w,lo,hi,taper,taper);
  }
  // Three stairs on each side, with a longer approach on the west axis.
  for (const turn of [false,true]) for (const side of signs) {
    for (const offset of [-24.6,0,24.6]) {
      frame(cx+(turn?offset:0),cz+(turn?0:offset),turn);
      const main = !turn && side<0 && offset===0;
      const run = main?13.55:9.05, width=main?6.45:5.33;
      const from = main?second+1.5:second;
      stairs(side,28.76,run,width,from,summit,38);
      for (let i=0;i<10;i++) for (const dir of signs) {
        base(side*(28.76+(i+.5)*run/10),dir*(width/2+.31),run/10,.68,from,
          summit+.28-i*(summit-from)/10);
      }
      stone(side*28.65,0,2.27,width+.24,19.48,20.02);
    }
  }

  // Open galleries around four courts. The outer face has balusters, the
  // inner face has a lower aisle, and the two axial galleries meet at the shrine.
  function highWalk(x,z,turn,len,outer) {
    frame(x,z,turn);
    const bays=Math.round(len/2.84);
    for (const side of signs) {
      if (side===outer) {
        windows(len,side*1.64,summit,bays,()=>true);
        continue;
      }
      for (let i=0;i<=bays;i++) {
        const p=-len/2+.38+(len-.76)*i/bays;
        pier(p,side*1.58,summit,24.8,.59);
        pier(p,side*3.34,summit,23.45,.43);
      }
      stone(0,side*1.58,len,.86,24.8,25.23);
      stone(0,side*3.34,len,.71,23.45,23.81);
      for (let i=0;i<4;i++) roof(0,side*(2.85-i*.2),len,2.13-i*.4,23.81+i*.36,24.17+i*.36);
    }
    vaultRun(len,0,25.23,4.57);
  }
  for (const turn of [false,true]) for (const sign of signs) {
    const offset=sign*24.6;
    for (const half of signs) {
      const mid=half*12.22;
      highWalk(cx+(turn?offset:mid),cz+(turn?mid:offset),turn,16.7,turn?-sign:sign);
    }
    highWalk(cx+(turn?0:sign*15),cz+(turn?sign*15:0),turn,12.5,0);
    frame(cx+(turn?0:offset),cz+(turn?offset:0),!turn);
    for (const a of signs) for (const b of signs) {
      stone(a*2.95,b*2.95,2.48,2.48,20,26.25);
      stone(a*2.95,b*2.95,2.8,2.8,25.86,26.45);
    }
    vaultRun(10.34,0,26.45,7.96);
    frame(cx+(turn?0:offset),cz+(turn?offset:0),turn);
    vaultRun(8.66,0,26.45,7.34);
  }

  function sanctuary(id,x,z,central) {
    group(id);
    const size=central?1:.737;
    const level=h=>summit+size*h;
    frame(x,z,false);
    const w=central?13.8:10.25;
    base(0,0,w,w,20,level(1.2));
    stone(0,0,w+.23,w+.23,level(1.2),level(1.66));
    for (const a of signs) for (const b of signs) {
      stone(a*4.08*size,b*4.08*size,4.46*size,4.46*size,level(1.66),level(11.25));
      for (const h of [1.68,2.32,8.9,9.78,10.62]) {
        roof(a*4.08*size,b*4.08*size,4.95*size,4.95*size,level(h),level(h+.46));
      }
    }
    for (const turn of [false,true]) {
      frame(x,z,turn);
      for (const dir of signs) {
        // Paired vestibules leading to the central sanctuary.
        for (let step=0;step<(central?2:1);step++) {
          const d=(6.86+step*3.45)*size, h=level(9.5-step*1.72);
          for (const b of signs) {
            pier(dir*(d+1.21*size),b*2.8*size,20,h-.47,.88*size);
            stone(dir*d,b*2.82*size,4.56*size,1.08*size,h-.47,h);
          }
          stone(dir*d,0,4.59*size,7.4*size,h,h+.36);
          roof(dir*d,0,4.72*size,7.85*size,h+.36,h+3.46*size,0,3.54*size);
          stone(dir*(d+2.29*size),0,.43,8.15*size,h+.24,h+3.84*size,0,3.86*size);
        }
      }
    }
    frame(x,z,false);
    // Stepped square profile with projections along the axes and at the corners.
    const lobes=a=>1+.07*Math.cos(8*a)+.034*Math.cos(16*a)+.037*Math.cos(4*a);
    function band(name,material,profile,outline=lobes) {
      radial(name,material,profile.map(([h,r])=>[level(h),size*r]),48,outline);
    }
    band('shoulders',1,[[9.85,7.36],[10.85,7.72],[11.2,7.77],[11.87,7.16]]);
    function petals(h,r,height,width,count,shift) {
      for (let i=0;i<count;i++) {
        const angle=(i+shift)*Math.PI*2/count;
        const rows=[[0,.86,1],[.34,1,1.035],[.72,.58,1],[1,.06,.935]];
        radial('lotus and antefixes',1,rows.map(([t,b,d])=>[
          level(h+t*height),width*b*size,r*size*d*Math.cos(angle),r*size*d*Math.sin(angle)
        ]),6);
      }
    }
    for (let i=0;i<4;i++) {
      const h=11.82+i*4.65, r=7.24-i*1.04;
      band('cornices',2,[[h,r],[h+.48,r+.26],[h+.84,r+.26],[h+1.13,r-.29]]);
      band('upper tiers',1,[[h+1.1,r-.25],[h+3.75,r-.72],[h+4.69,r-1.02]]);
      petals(h+.69,r-.02,3.15-i*.23,.72-i*.063,16,.5);
      for (const turn of [false,true]) {
        frame(x,z,turn);
        for (const side of signs) {
          const p=side*(r-.15)*size;
          stone(p,0,1.9*size,r*.66*size,level(h+.86),level(h+3.35));
          base(side*(r+.83)*size,0,.17,r*.4*size,level(h+.98),level(h+3.14));
          stone(p,0,2.02*size,r*.77*size,level(h+3.34),level(h+5.28),.41*size,r*.36*size);
        }
      }
      frame(x,z,false);
    }
    for (let i=0;i<3;i++) {
      const h=30.4+i*2.95, r=3.33-.77*i;
      band('lotus core',2,[[h,r],[h+.52,r+.11],[h+2.99,r-.74]]);
      petals(h+.29,r,3.71-i*.19,.66-i*.092,12,i*.5);
    }
    band('summit',1,[[39.22,1.19],[40.12,1.06],[40.71,.79],[41.36,.68],[42,.19]]);
  }
  for (const a of signs) for (const b of signs) {
    sanctuary((b<0?'north':'south')+(a<0?'west':'east')+'-tower',cx+a*24.6,cz+b*24.6,false);
  }
  sanctuary('central-tower',cx,cz,true);
}
