// Structures on the precinct perimeter and the later Buddhist monuments.
// Positions and extents come from the selected OSM rings (see source notes).
export function surroundings({plan,project,align,group,material,block,stone,base,roof,pier,vaultRun,radial}) {
  const sides=[-1,1];
  function ring(id) {
    return plan.features.find(f=>f.id===id).paths[0].map(project);
  }
  function bounds(id) {
    const points=ring(id);
    return [0,1].map(i=>{
      const values=points.map(p=>p[i]);
      const a=Math.min(...values), b=Math.max(...values);
      return [(a+b)/2,b-a];
    });
  }
  group('perimeter');
  for (const wall of plan.features.filter(f=>f.layer==='wall')) {
    const points=ring(wall.id);
    for(let i=1;i<points.length;i++) {
      const [x,z]=points[i-1], [u,v]=points[i];
      const len=Math.hypot(u-x,v-z);
      align((x+u)/2,(z+v)/2,Math.atan2(v-z,u-x));
      base(0,0,len+.4,1.78,-.04,.52);
      base(0,0,len+.32,1.28,.52,3.98);
      stone(0,0,len+.35,1.63,3.98,4.24);
      base(0,0,len+.34,1.58,4.24,4.65,0,.54);
    }
  }

  // The smaller cardinal gates share a passage and two short flanking wings.
  // Local x faces out, with the north and south plans rotated to match the wall.
  for (const id of ['north-gate','south-gate','east-gate']) {
    group(id);
    const east=id==='east-gate';
    const [[x,width],[z,depth]]=bounds(id);
    const angle=east?0:id==='north-gate'?-Math.PI/2:Math.PI/2;
    const gx=east?x-5:x;
    const gz=east?z:z+(id==='north-gate'?.55:-.55);
    const half=(east?depth:width)/2;
    const h=east?8.65:7.75;
    const size=east?5.2:3.65;
    align(gx,gz,angle+Math.PI/2);
    base(0,0,half*2,2*size,0,1.28);
    stone(0,0,half*2,2*size+.18,1.28,1.53);
    for (const side of sides) {
      const len=half-5;
      stone(side*(5+len/2),0,len,2*size-.8,1.53,h-1.23);
      for (const face of sides) {
        for (let j=0;j<4;j++) {
          const p=side*(6.42+j*(len-2.7)/3);
          base(p,face*(size-.37),1.71,.18,2.46,5.29);
          for(const edge of sides) stone(p+edge*.91,face*(size-.3),.24,.4,2.21,5.64);
          stone(p,face*(size-.29),2.22,.45,5.29,5.65);
        }
      }
    }
    vaultRun(half*2,0,h-1.23,size*2+.26);
    align(gx,gz,angle);
    const front=east?20:11.4;
    const back=east?11.5:11.2;
    const mid=(front-back)/2;
    base(mid,0,front+back,7.43,0,1.25);
    stone(mid,0,front+back,7.84,1.25,1.53);
    for (const side of sides) {
      const end=side>0?front:back;
      for (let i=0;i<8;i++) stone(side*(end+.195+i*.39),0,.39,4.85,0,1.53*(8-i)/8);
      for (const b of sides) {
        stone(side*3.07,b*3,4.24,2.94,1.53,h);
        stone(side*3.07,b*3,4.48,3.21,h-.49,h);
        const count=Math.ceil((end-5)/3.5);
        for (let i=1;i<=count;i++) pier(side*(4.87+(end-5.75)*i/count),b*2.58,1.53,h-.55,.72);
        stone(mid,b*2.58,front+back,1,h-.55,h);
      }
      stone(side*(end-.82),0,1.15,6.7,h-.55,h);
      stone(side*end,0,.58,7.51,h+.28,h+3.08,0,3.6);
    }
    align(gx+mid*Math.cos(angle),gz+mid*Math.sin(angle),angle);
    vaultRun(front+back,0,h,7.21);
    align(gx,gz,angle);
    for(let i=0;i<3;i++) {
      const w=7.75-i*1.39;
      roof(0,0,w,w,h+1.87+i*.77,h+2.64+i*.77,.46,.46);
    }
  }

  // Pagoda colours and profiles are schematic. No photograph is embedded.
  const red=material('Fired roof tile',[.57,.235,.134]);
  const ochre=material('Ochre trim',[.87,.65,.32]);
  const white=material('Pale plaster',[.88,.84,.72]);
  const dark=material('Recessed openings',[.16,.15,.13]);
  const laterite=material('Weathered laterite',[.46,.28,.19]);
  const tile=(...args)=>block('tiles',red,...args);
  const plaster=(...args)=>block('plaster',white,...args);
  const trim=(...args)=>block('trim',ochre,...args);
  for(const id of ['northern-pagoda','southern-pagoda']) {
    group(id);
    const north=id==='northern-pagoda';
    const [[x,w],[z,d]]=bounds(id);
    const [[a,b],[u,v]]=ring(id);
    align(x,z,Math.atan2(v-b,u-a));
    const lx=w/2-.54, lz=d/2-1;
    const outer=north?plaster:trim;
    base(0,0,lx*2,lz*2,0,.54);
    outer(0,0,lx*2,lz*2,.54,1.26);
    plaster(0,0,lx*2+.04,lz*2+.04,1.26,1.53);
    plaster(0,0,lx*2-8.2,lz*2-5.2,1.53,7.27);
    for (const side of sides) {
      for (let i=0;i<=8;i++) {
        const p=(lx-.52)*(i/4-1);
        outer(p,side*(lz-.44),.51,.51,1.53,6.94);
        outer(p,side*(lz-.44),.86,.86,6.58,6.99);
        if(i>=2&&i<=6) {
          block('shutters',dark,p,side*(lz-2.58),1.45,.17,2.38,5.59);
          trim(p,side*(lz-2.55),1.87,.3,5.59,5.85);
        }
      }
      for(let i=-2;i<=2;i++) outer(side*(lx-.52),i*(lz-.44)/3,.52,.52,1.53,6.99);
      for(let i=0;i<6;i++) outer(side*(lx+.13+.26*i),0,.26,4.8,0,1.53*(6-i)/6);
      block('shutters',dark,side*(lx-4.08),0,.21,3.05,1.53,5.83);
      outer(0,side*(lz-.45),lx*2,.32,2.24,2.46);
      for(let i=-21;i<=21;i++) outer(i*lx/22,side*(lz-.45),.16,.19,1.53,2.24);
    }
    const offset=north?1.92:0;
    if(north) plaster(0,0,2*lx,2*lz,6.91,7.23);
    for(let i=0;i<3;i++) {
      const span=lx+.77-i*1.88-offset;
      const depth=lz+.84-i*1.93;
      const y=7.02+1.48*i;
      outer(offset,0,span*2,depth*2,y-.22,y+.1);
      tile(offset,0,span*2,depth*2,y+.1,i===2?14.55:y+1.72,i===2?0:1.94,i===2?depth-.12:2.31);
      for(const s of sides) for(const t of sides) {
        trim(offset+s*(span-.14),t*(depth-.14),.38,.37,y,y+.93,.16,.15);
      }
    }
    for(const sign of sides) {
      const end=offset+sign*(lx-3.04-offset);
      plaster(end,0,.29,2*lz-6.28,10,14.6,0,lz-3.2);
      trim(end,0,.49,.49,14.2,15.69,.21,.21);
    }
    trim(offset,0,2*(lx-2.96-offset),.4,14.47,14.74);
  }
  group('chey-non-stupa');
  const [[sx],[sz]]=bounds('chey-non-stupa');
  align(sx,sz);
  // Use the low surviving profile visible in the photograph.
  for(let i=0;i<5;i++) {
    const w=8.47-i*.93;
    block('terraces',laterite,0,0,w,w,i*.29,(i+1)*.29,.18,.18);
  }
  for(let i=0;i<10;i++) {
    const r=2.04-i*.172;
    radial('masonry',laterite,[[1.45+i*.255,r],[1.705+i*.255,r-.086]],12);
  }
  for(const id of ['north-pagoda-west-stupa','north-pagoda-east-stupa']) {
    group(id);
    const [[x],[z]]=bounds(id);
    align(x,z);
    for(let i=0;i<4;i++) stone(0,0,2.48-i*.33,2.48-i*.33,i*.51,i*.51+.51);
    radial('spire',1,[[2.04,.78],[2.67,.61],[3.88,.32],[4,.42],[4.2,.33],[5.35,.04]],12);
  }
}
