// Regenerate the precinct additions around the original southern library.
// Run from the repository root. See docs/angkor-wat-library-sources.md.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { temple } from './angkor-temple.mjs';
import { surroundings } from './angkor-surroundings.mjs';
import { bakeLighting,stripLighting } from './angkor-light.mjs';

const registry = 'data/site-3d-models.json';
const source = readFileSync(registry, 'utf8');
const manifest = JSON.parse(source);
const model = manifest.models.find(m => m.guideIds.includes('world-angkor-wat'));
const path = 'data/site-3d/' + model.file;
const original = readFileSync(path);
const end = 20 + original.readUInt32LE(12);
const gltf = JSON.parse(original.subarray(20, end));
stripLighting(gltf);
const primitives = gltf.meshes[0].primitives;
const northPrefix = 'Northern outer library · ';
const gatePrefix = 'Western entrance gate · ';
let prefix = northPrefix;
const layers = new Map();
const plan = JSON.parse(readFileSync('data/angkor-wat-precinct.json'));
function center(id) {
  const ring = plan.features.find(f => f.id === id).paths[0];
  return [0, 1].map(i => {
    const axis = ring.map(p => p[i]);
    return (Math.min(...axis) + Math.max(...axis)) / 2;
  });
}
const [lon, lat] = center('southern-outer-library');
const [east, north] = center('northern-outer-library');
const longitudeScale = 111320 * Math.cos(lat * Math.PI / 180);
let dx = (east - lon) * longitudeScale;
let dz = (lat - north) * 111320;

// Local coordinates in metres. Swap axes for the north/south transept.
let transverse = false;
let circuitAngle = 0;
let localAngle = 0;
function stream(part,material) {
  const name = prefix + part;
  if (!layers.has(name)) layers.set(name, { material, vertices: [] });
  assert.equal(layers.get(name).material,material);
  return layers.get(name).vertices;
}
function point(a,y,b) {
  if (localAngle) {
    const cos=Math.cos(localAngle),sin=Math.sin(localAngle);
    return [dx+a*cos-b*sin,y,dz+a*sin+b*cos];
  }
  const px = dx + (transverse ? -b : a), pz = dz + (transverse ? a : b);
  if (!circuitAngle) return [px,y,pz];
  // The gallery's eastern edge lies slightly south of its western edge.
  const cos = Math.cos(circuitAngle), sin = Math.sin(circuitAngle);
  return [255.6+(px-255.6)*cos-(pz+30)*sin,y,-30+(px-255.6)*sin+(pz+30)*cos];
}
function block(part, material, x, z, width, depth, bottom, top, taperX=0, taperZ=0) {
  const vertices = stream(part,material);
  const corners = [bottom, top].flatMap(y =>
    [[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j]) => {
      const a = x + i * (width / 2 - (y === top ? taperX : 0));
      const b = z + j * (depth / 2 - (y === top ? taperZ : 0));
      return point(a,y,b);
    }));
  for (const [a,b,c,d] of [[0,1,2,3],[7,6,5,4],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]]) {
    for (const index of [a,b,c,a,c,d]) vertices.push(...corners[index]);
  }
}

for (transverse of [false, true]) {
  const length = transverse ? 27.2 : 38.2;
  const width = transverse ? 10.3 : 11.4;
  const wall = transverse ? 8.4 : 13.45;
  const half = transverse ? 3.45 : 4.1;
  const stone = (...args) => block('sandstone', 1, ...args);
  const base = (...args) => block('platform', 0, ...args);
  const roof = (...args) => block('roof courses', 2, ...args);
  // Cross-shaped plinth with recessed middle course and projecting coping.
  for (const [y,h,inset] of [[-.03,.28,0],[.28,.51,.36],[.51,1.25,.78],[1.25,1.5,.38],[1.5,1.76,.08]]) {
    base(0,0,length-3.8-inset,width-inset,y,h);
  }
  for (const sign of [-1,1]) {
    for (let step=0; step<7; step++) {
      base(sign*(length/2-.17-step*.34),0,.34,3.6,0,(step+1)*1.76/7);
    }
    const front = length/2 - 2.5;
    for (const side of [-1,1]) {
      // Recessed window bays with deep jambs and continuous lintels.
      const bays = transverse ? [5.35,7.2] : [4.55,6.4,8.7,10.55,12.4];
      const z = side * half;
      const start = transverse ? 4.1 : 3.45;
      const mid = sign * (start + wall) / 2;
      stone(mid,z,wall-start,.82,1.76,2.85);
      stone(mid,z,wall-start,.82,4.12,4.8);
      stone(mid,z,wall-start,1.04,2.68,2.85);
      stone(mid,z,wall-start,1.12,4.66,4.88);
      let edge = start;
      for (const bay of bays) {
        stone(sign*(edge+bay-.55)/2,z,bay-.55-edge,.82,2.85,4.12);
        block('window recesses',0,sign*bay,z-side*.37,1.12,.07,2.85,4.12);
        edge = bay+.55;
      }
      stone(sign*(edge+wall)/2,z,wall-edge,.82,2.85,4.12);
      stone(sign*wall,side*(half+1.1)/2,.8,half-1.1,1.76,5.64);
      stone(sign*wall,side*1.22,1,.36,1.76,5.85);
      // Open porch, square columns and flared capitals.
      for (const p of [front,(front+wall)/2]) {
        for (const [y,h,w] of [[1.76,2.04,.95],[2.04,2.27,.74],[2.27,5.53,.56],[5.53,5.78,.74],[5.78,6,.96]]) {
          stone(sign*p,side*1.94,w,w,y,h);
        }
      }
      stone(sign*(wall+front)/2,side*1.94,front-wall+.8,.76,6,6.35);
      // Lower aisle roofs rise to meet the central vault.
      for (let i=0;i<4;i++) roof(mid,side*(half-.45-i*.26),wall-start,2.8-i*.52,4.88+i*.27,5.15+i*.27);
    }
    stone(sign*wall,0,.9,half*2,5.64,6.35);
    stone(sign*front,0,.92,5.14,6,6.35);
    // The end porches retain less roof masonry than the central hall.
    const courses = transverse ? 7 : sign < 0 ? 3 : 5;
    for (let i=0;i<courses;i++) {
      roof(sign*(front+wall)/2,0,front-wall+1.1-i*.13,5.45-i*.55,6.35+i*.33,6.68+i*.33);
    }
  }
  stone(0,0,wall*2,5.28,5.14,6.48);
  for (let i=0;i<9;i++) {
    const span = transverse ? wall : i<6 ? wall : 7.55;
    roof(0,0,span*2+.38,6.42-.38*i-.036*i*i,6.48+i*.34,6.82+i*.34);
  }
}

// Western gopura. Offsets are measured from the central passage on way 1092292990.
prefix = gatePrefix;
transverse = false;
dx = (103.861811 - lon) * longitudeScale;
dz = (lat - 13.412509) * 111320;
const base = (...args) => block('plinths',0,...args);
const stone = (...args) => block('columns and walls',1,...args);
const roof = (...args) => block('vaults and towers',2,...args);
function column(x,z,height,w) {
  stone(x,z,w*1.45,w*1.45,1.1,1.55);
  stone(x,z,w,w,1.55,height-.55);
  stone(x,z,w*1.48,w*1.48,height-.55,height,.15,.15);
}
// Gallery intervals stop at the five east-west passages. Two west-facing
// colonnades stand in front of a continuous eastern wall.
for (const [start,finish] of [[-119.8,-112.6],[-105.6,-36],[-29,-4.7],[4.7,28.5],[35.5,102.2],[109.2,116.5]]) {
  const z = (start+finish)/2, span = finish-start;
  base(0,z,8.65,span,0,1.1);
  stone(0,z,8.95,span,.88,1.1);
  stone(3.55,z,1,span,1.1,6);
  const bays = Math.round((span-1.4)/3.35);
  for (const x of [-3.45,-.15]) {
    for (let i=0;i<=bays;i++) column(x,start+.7+i*(span-1.4)/bays,5.6,.69);
    stone(x,z,1.12,span,5.6,6);
  }
  roof(0,z,9.1,span,6,6.38);
  roof(0,z,8.85,span,6.38,7.75,2.3);
  roof(0,z,4.35,span,7.75,8.55,1.5);
  roof(0,z,1.45,span,8.55,8.78);
}
// Central and subsidiary pavilions, then the two broader animal passages.
for (const z of [0,-32.5,32,-109.1,105.7]) {
  const main = z === 0, endGate = Math.abs(z)>90;
  const half = main ? 4.7 : 3.5;
  const opening = endGate ? 2.28 : main ? 1.85 : 1.42;
  const h = main ? 8.35 : endGate ? 7.95 : 7.1;
  const west = main ? -21.8 : -11.35, east = main ? 16 : 11.85;
  const span = east-west, mid = (west+east)/2;
  if (!endGate) {
    base(mid,z,span-3,2*half,0,1.1);
    for (const side of [-1,1]) for (let i=0;i<6;i++) {
      base(mid+side*(span/2-.15-.3*i),z,.3,opening*2+.7,0,(i+1)*1.1/6);
    }
  }
  for (const side of [-1,1]) {
    const wallZ = z+side*(half+opening)/2;
    if (endGate) base(mid,wallZ,span-3,half-opening,0,1.1);
    stone(0,wallZ,9.2,half-opening,1.1,h);
    for (const dir of [-1,1]) {
      const tip = dir<0 ? west+2.45 : east-2.45;
      const rows = Math.ceil((Math.abs(tip)-4.6)/3.5);
      for (let j=1;j<=rows;j++) column(dir*4.6+(tip-dir*4.6)*j/rows,z+side*(half-.94),h,.92);
      stone(dir*4.85,z+side*(opening+.28),.74,.56,1.1,h);
    }
    stone(mid,z+side*(half-.94),span-4,1.36,h,h+.55);
  }
  for (const x of [west+2.45,east-2.45]) {
    stone(x,z,1.25,half*2,h,h+.55);
    roof(x,z,1.55,half*2+.35,h+.55,h+.87);
    stone(x,z,1.3,half*2+.45,h+.87,h+1.13);
  }
  roof(mid,z,span-3.6,half*2+.55,h+.55,h+1);
  for (let i=0;i<4;i++) {
    roof(mid,z,span-3.75,half*(2-.42*i),h+1+i*.7,h+1.7+i*.7,0,half*.19);
  }
  if (endGate) continue;
  // Stepped, truncated masses leave the lost upper profiles unresolved.
  for (let tier=0;tier<(main?3:2);tier++) {
    const w = 2*half+1.25-tier*1.85, y = h+2.7+tier*2.14;
    roof(0,z,w,w,y,y+.43);
    stone(0,z,w+.32,w+.32,y+.43,y+.65,.28,.28);
    stone(0,z,w-.45,w-.45,y+.43,y+2.14,.62,.62);
    for (const side of [-1,1]) {
      for (const dir of [-1,1]) roof(side*(w/2-.82),z+dir*(w/2-.82),1.55,1.55,y+.43,y+2.25,.42,.42);
      stone(side*(w/2-.2),z,1.22,w*.42,y+.43,y+2.14,.18,.35);
      stone(0,z+side*(w/2-.2),w*.42,1.22,y+.43,y+2.14,.35,.18);
    }
  }
}

// First-level courtyard libraries. Glaize describes four openings but only
// two porticoes. Follow the longer east-west projections for the porticoes.
const innerIds = ['northern-inner-library','southern-inner-library'];
for (const id of innerIds) {
  prefix = id + ' · ';
  const [x,y] = center(id);
  dx = (x-lon)*longitudeScale;
  dz = (lat-y)*111320;
  const solid = (...args) => block('raised base',0,...args);
  const ashlar = (...args) => block('sandstone',1,...args);
  const vault = (...args) => block('vaults',2,...args);
  // A tall, coursed base and lateral stairs distinguish this pair from the
  // approach libraries. All elevations are estimated from courtyard level.
  for (const [bottom,top,inset] of [[0,.42,0],[.42,.85,.42],[.85,2.8,.92],[2.8,3.2,.55],[3.2,3.55,.16]]) {
    solid(0,0,20.6-inset,13-inset,bottom,top);
    solid(0,0,27.2-inset,10-inset,bottom,top);
  }
  for (const side of [-1,1]) {
    for (let i=0;i<13;i++) {
      const h = 3.55*(i+1)/13;
      solid(side*(16.57-i*.28),0,.28,5.6,0,h);
      solid(0,side*(9.95-i*.3),6.1,.30,0,h);
    }
    // Long walls are interrupted by the two lateral doorways.
    const z = side*5.36;
    for (const dir of [-1,1]) {
      const x = dir*5.35;
      ashlar(x,z,8.3,.78,3.55,4.7);
      ashlar(x,z,8.3,.78,6.65,7.35);
      ashlar(x,z,8.3,1.08,4.5,4.72);
      ashlar(x,z,8.3,1.15,7.24,7.52);
      for (let j=0;j<=4;j++) ashlar(dir*(1.55+1.92*j),z,.72,.86,4.7,6.65);
      for (let j=0;j<4;j++) {
        const bay = dir*(2.51+1.92*j);
        for (const offset of [-.36,0,.36]) ashlar(bay+offset,z,.14,.16,4.7,6.65);
      }
      ashlar(dir*1.39,z,.45,1.24,3.55,7.62);
      ashlar(side*9,dir*3.37,.84,4.16,3.55,7.45);
      ashlar(side*9,dir*1.42,1.35,.5,3.55,8.74);
      const porchZ = dir*2.36;
      for (const [b,t,w] of [[3.55,3.9,1.15],[3.9,4.15,.92],[4.15,8,.69],[8,8.4,1.04]]) {
        ashlar(side*12.2,porchZ,w,w,b,t);
      }
      ashlar(side*10.65,porchZ,4.3,.95,8.4,8.93);
    }
    ashlar(0,z,3.6,1.42,7.06,7.66);
    vault(0,z,4.8,1.58,7.66,9.48,2.1,0);
    ashlar(side*9,0,1.05,6.1,7.45,8.92);
    ashlar(side*12.2,0,1.13,6.04,8.4,8.94);
    vault(0,side*4.28,19.45,3.96,7.52,7.86);
    for (let i=0;i<5;i++) vault(0,side*(4.26-i*.32),19.35,3.86-i*.64,7.86+i*.28,8.14+i*.28);
  }
  ashlar(0,0,18.88,5.48,8.58,10.16);
  vault(0,0,19.76,6.58,10.16,10.54);
  for (let i=0;i<6;i++) {
    vault(0,0,19.64,6.45-i*.94,10.54+i*.47,11.01+i*.47,0,.42);
    for (const sign of [-1,1]) vault(sign*11.22,0,4.66,6.38-i*.94,8.93+i*.42,9.35+i*.42,0,.43);
  }
  vault(0,0,19.94,1.05,13.36,13.65);
}

function place(id) {
  prefix = id + ' · ';
  const [x,y] = center(id);
  dx = (x-lon)*longitudeScale;
  dz = (lat-y)*111320;
  transverse = false;
}
function pier(x,z,b,h,w) {
  stone(x,z,w*1.45,w*1.45,b,b+.28);
  stone(x,z,w,w,b+.28,h-.38);
  stone(x,z,w*1.55,w*1.55,h-.38,h);
}

place('terrace-of-honor');
// Two intersecting decks. Leave the ends open for the four stair flights.
for (transverse of [false,true]) {
  const reach = transverse ? 10.3 : 18.25;
  const deck = reach-4.1;
  base(0,0,2*deck,7.6,0,.38);
  stone(0,0,2*deck-.45,7.1,.38,1.08);
  base(0,0,2*deck,7.62,1.08,1.37);
  stone(0,0,2*deck-.7,5.5,1.37,3.6);
  base(0,0,2*deck,7.7,3.6,3.84);
  stone(0,0,2*deck+.26,8,3.84,4.1);
  for (const side of [-1,1]) {
    for (let i=0;i<16;i++) {
      const run = (reach-deck)/16;
      stone(side*(reach-(i+.5)*run),0,run,5.45,0,(i+1)*4.1/16);
    }
    for (const edge of [-1,1]) {
      const bays = transverse ? 1 : 5;
      for (let i=0;i<=bays;i++) {
        const x = side*(4.12+(deck-4.6)*i/bays);
        pier(x,edge*3.23,1.37,3.6,.52);
        base(x,edge*3.63,.4,.44,4.1,4.78);
      }
      // The naga rail is reduced to its horizontal run and flared terminal.
      stone(side*(deck+3.6)/2,edge*3.63,deck-3.6,.36,4.78,5.07);
      base(side*(deck-.24),edge*3.63,.45,.44,5.07,5.83,-.21,-.12);
    }
  }
}

place('cruciform-galleries');
// Four open courts between the three longitudinal walks and the cross aisle.
for (const x of [-9.55,9.55]) for (const z of [-12,12]) {
  base(x,z,11.4,16.3,0,.38);
  for (const side of [-1,1]) {
    stone(x+side*5.44,z,.52,16.3,.38,.95);
    stone(x,z+side*7.9,11.4,.5,.38,.95);
  }
  for (let i=0;i<9;i++) stone(Math.sign(x)*(4.03+i*.29),z,.29,3.3,.38,2.54-i*.24);
}
function gallery(start,finish,z,floor,outer=0) {
  const length = finish-start, mid = (start+finish)/2;
  const h = floor+4.6;
  const bays = Math.max(1,Math.round(length/3.1));
  base(mid,z,length,7.7,0,floor-.32);
  stone(mid,z,length,7.72,floor-.32,floor);
  for (const side of [-1,1]) {
    const inner = z+side*1.84;
    if (outer === side) {
      for (const [a,b] of [[start,Math.min(finish,-1.6)],[Math.max(start,1.6),finish]]) {
        if (b<=a) continue;
        stone((a+b)/2,inner,b-a,.58,floor,h);
        stone((a+b)/2,z+side*2.78,b-a,1.72,floor,floor+.48);
      }
      continue;
    }
    for (const [offset,top,w] of [[1.84,h,.53],[3.56,h-1.29,.42]]) {
      for (let i=0;i<=bays;i++) {
        const p = start+.38+(length-.76)*i/bays;
        if (!transverse && Math.abs(p)<1.45) continue;
        if (transverse && [0,24,-24].some(c=>Math.abs(p-c)<1.45)) continue;
        pier(p,z+side*offset,floor,top,w);
      }
      stone(mid,z+side*offset,length,w+.23,top,top+.34);
    }
    for (let i=0;i<4;i++) roof(mid,z+side*(2.91-i*.23),length,2.24-i*.46,h-.95+i*.33,h-.62+i*.33);
  }
  roof(mid,z,length,4.72,h+.34,h+.64);
  for (let i=0;i<5;i++) roof(mid,z,length,4.55-i*.73,h+.64+i*.4,h+1.04+i*.4,0,.34);
  roof(mid,z,length,1,h+2.64,h+2.85);
}
for (const side of [-1,0,1]) {
  const z = side*24;
  // Three rises and short flights toward the next enclosure. The step
  // heights and positions are estimates within the mapped passage length.
  gallery(-15.3,5,z,2.54,side);
  for (let i=0;i<3;i++) {
    const start = 5+i*3.4, y = 2.54+i*.72;
    gallery(start,start+3.4,z,y+.72,side);
    for (let j=0;j<3;j++) stone(start-.75+j*.3,z,.3,3.12,y,y+.24*(j+1));
    stone(start,z,.34,4.82,y+5.61,y+8.23,0,2.19);
  }
}
transverse = true;
gallery(-27.85,27.85,0,2.54);
for (const side of [-1,1]) {
  for (let i=0;i<12;i++) stone(side*(28.1+i*.5),0,.5,5.4,0,2.54*(12-i)/12);
}

// Third enclosure, measured along the centre lines of OSM way 785990329.
// Local x follows the arcade, local z points south (or west after a quarter turn).
circuitAngle = .012;
const west = 255.6, eastWall = 458.6, northWall = -116.1, southWall = 54.4;
const circuitPrefix = 'Outer temple gallery · ';
const pavilionPrefix = 'Western temple pavilion · ';
prefix = circuitPrefix;
function frame(x,z,turn) {
  dx = x;
  dz = z;
  transverse = turn;
}
function vaultRun(length,z,y,span) {
  roof(0,z,length,span+.24,y,y+.32);
  for (let i=0;i<5;i++) {
    roof(0,z,length,span*(1-i*.16),y+.32+i*.41,y+.73+i*.41,0,span*.075);
  }
  stone(0,z,length,span*.23,y+2.37,y+2.55);
}
function arcade(start,end,outward) {
  const length = end-start;
  if (transverse) dz = (start+end)/2;
  else dx = (start+end)/2;
  const bays = Math.round(length/3.18);
  base(0,0,length,8.15,0,.45);
  base(0,0,length,7.68,.45,2.18);
  stone(0,0,length,8.08,2.18,2.54);
  // 2.45 m clear passage between the inner relief wall and first column row.
  stone(0,-2.55*outward,length,.84,2.54,7.48);
  stone(0,-2.55*outward,length,1.12,2.54,3.1);
  for (const [offset,h,w] of [[.64,7.48,.64],[3.32,5.94,.49]]) {
    for (let i=0;i<=bays;i++) pier(-length/2+.46+(length-.92)*i/bays,offset*outward,2.54,h,w);
    stone(0,offset*outward,length,w+.37,h,h+.46);
  }
  vaultRun(length,-.96*outward,7.94,4.54);
  for (let i=0;i<5;i++) roof(0,(2.2-.27*i)*outward,length,3.43-.54*i,6.4+.31*i,6.71+.31*i);
}
for (const [z,out] of [[northWall,-1],[southWall,1]]) {
  frame(0,z,false);
  arcade(west+5.6,364.4,out);
  arcade(375.6,eastWall-5.6,out);
}
for (const [x,out] of [[west,1],[eastWall,-1]]) {
  frame(x,0,true);
  for (const [a,b] of [[northWall+5.6,-59.6],[-48.4,-36.8],[-23.2,-11.6],[-.4,southWall-5.6]]) {
    arcade(a,b,out);
  }
}

// A cruciform pavilion leaves both the through passage and the gallery walk open.
// Local x points into the court from the west or north.
function pavilion(x,z,turn,side,central=false,corner=false) {
  frame(x,z,turn);
  const half = central ? 6.8 : 5.6;
  const h = central ? 10.1 : corner ? 9.28 : 8.72;
  const porch = central ? 10.1 : 8.52;
  const inside = x===west && !corner ? 9.45 : 6.1;
  const mid = side*(porch-inside)/2;
  const span = porch+inside;
  base(0,0,11.2,half*2,0,2.27);
  stone(0,0,11.2,half*2,2.27,2.54);
  base(mid,0,span,7.6,0,2.24);
  stone(mid,0,span,7.82,2.24,2.54);
  for (const a of [-1,1]) {
    for (const b of [-1,1]) {
      stone(a*3.52,b*3.52,3.06,3.06,2.54,h);
      stone(a*3.52,b*3.52,3.45,3.45,2.54,3.08);
      stone(a*3.52,b*3.52,3.53,3.53,h-.55,h);
      stone(a*5.2,b*1.96,.6,.52,2.54,h-.42);
    }
    pier(side*(porch-.92),a*2.7,2.54,h-.68,.91);
    stone(mid,a*2.7,span,1.14,h-.68,h);
    stone(a*2.63,0,1.16,half*2,h-.6,h);
  }
  stone(side*(porch-.92),0,1.32,7.05,h-.68,h);
  for (let i=0;i<11;i++) stone(side*(porch+.16+i*.32),0,.32,5.58,0,2.54*(11-i)/11);
  dx += turn ? 0 : mid;
  dz += turn ? mid : 0;
  vaultRun(span+.45,0,h,7.16);
  stone(side*(span/2+.12),0,.38,7.56,h+.28,h+2.96,0,3.5);
  frame(x,z,!turn);
  vaultRun(half*2+.32,0,h,6.7);
  if (corner) {
    const end = z===northWall ? -1 : 1;
    base(end*7.05,0,3,7,0,2.54);
    for (let i=0;i<11;i++) stone(end*(8.7+i*.32),0,.32,5.6,0,2.54*(11-i)/11);
    for (const b of [-1,1]) pier(end*7.68,b*2.47,2.54,h,.75);
    dz += end*7.12;
    vaultRun(3.24,0,h,6.7);
  }
  frame(x,z,false);
  for (let i=0;i<(central?3:2);i++) {
    const w = 6.65-i*1.49, y = h+1.89+i*1.41;
    roof(0,0,w,w,y,y+.32);
    stone(0,0,w-.25,w-.25,y+.32,y+1.41,.51,.51);
  }
}
for (const [x,side] of [[west,-1],[eastWall,1]]) {
  for (const z of [northWall,southWall]) pavilion(x,z,false,side,false,true);
  prefix = x===west ? pavilionPrefix : circuitPrefix;
  for (const z of [-54,-30,-6]) pavilion(x,z,false,side,z===-30);
  prefix = circuitPrefix;
}
for (const [z,side] of [[northWall,-1],[southWall,1]]) pavilion(370,z,true,side);

// Loft rings around the current local axis. Each profile row gives the
// elevation, radius and optional lateral shift (used for tapering petals).
function radial(part,material,profile,count,outline=()=>1) {
  const vertices = stream(part,material);
  const rings = profile.map(([y,r,x=0,z=0])=>Array.from({length:count},(_,i)=>{
    const a = 2*Math.PI*i/count;
    const d = r*outline(a);
    return point(x+d*Math.cos(a),y,z+d*Math.sin(a));
  }));
  for (let j=1;j<rings.length;j++) {
    const lo=rings[j-1],hi=rings[j];
    for (let i=0;i<count;i++) {
      const k = (i+1)%count;
      vertices.push(...lo[i],...hi[i],...hi[k],...lo[i],...hi[k],...lo[k]);
    }
  }
  for (const j of [0,rings.length-1]) {
    const [y,,x=0,z=0] = profile[j];
    const center=point(x,y,z);
    const ring=rings[j];
    for (let i=0;i<count;i++) {
      const next=ring[(i+1)%count];
      if (j===0) vertices.push(...center,...ring[i],...next);
      else vertices.push(...center,...next,...ring[i]);
    }
  }
}
const templePrefix = 'Temple · ';
function group(id) {
  prefix = templePrefix + id + ' · ';
}
function court(y,...args) {
  block('Court '+y,material('Court '+y,[.58,.49,.38]),...args);
}
temple({frame,group,stone,base,roof,pier,vaultRun,radial,court});
circuitAngle=0;
function material(name,rgb) {
  const existing=gltf.materials.findIndex(m=>m.name===name);
  const index=existing<0?gltf.materials.length:existing;
  gltf.materials[index]={name,doubleSided:true,pbrMetallicRoughness:{
    baseColorFactor:[...rgb,1],metallicFactor:0,roughnessFactor:1
  }};
  return index;
}
function align(x,z,angle=0) {
  frame(x,z,false);
  localAngle=angle;
}
function project([x,y]) {
  return [(x-lon)*longitudeScale,(lat-y)*111320];
}
surroundings({plan,project,align,group,material,block,stone,base,roof,pier,vaultRun,radial});

// Replace only the named trailing layers. Keep the southern mesh and plan byte-for-byte.
const generated = [northPrefix,gatePrefix,circuitPrefix,pavilionPrefix,templePrefix,...[...innerIds,'terrace-of-honor','cruciform-galleries'].map(id => id + ' · ')];
while (generated.some(p => gltf.accessors.at(-1).name?.startsWith(p))) {
  const index = gltf.accessors.length - 1;
  assert.equal(primitives.at(-1).attributes.POSITION, index);
  assert.equal(gltf.accessors.at(-1).bufferView, index);
  primitives.pop();
  gltf.accessors.pop();
  gltf.bufferViews.pop();
}
const last = gltf.bufferViews.at(-1);
let offset = last.byteOffset + last.byteLength;
const chunks = [original.subarray(end+8,end+8+offset)];
for (const [name,{material,vertices}] of layers) {
  const points = Float32Array.from(vertices);
  const axes = [0,1,2].map(i => points.filter((_,j) => j%3 === i));
  const view = gltf.bufferViews.length;
  primitives.push({attributes:{POSITION:gltf.accessors.length},material});
  gltf.bufferViews.push({buffer:0,byteOffset:offset,byteLength:points.byteLength,target:34962});
  gltf.accessors.push({name,bufferView:view,componentType:5126,count:points.length/3,type:'VEC3',
    min:axes.map(axis=>axis.reduce((a,b)=>Math.min(a,b))),max:axes.map(axis=>axis.reduce((a,b)=>Math.max(a,b)))});
  chunks.push(Buffer.from(points.buffer));
  offset += points.byteLength;
}
offset=bakeLighting(gltf,chunks);
gltf.nodes[0].name = 'Angkor Wat precinct and central sanctuary';
gltf.buffers[0].byteLength = offset;
const json = Buffer.from(JSON.stringify(gltf));
const padding = Buffer.alloc((4-json.length%4)%4,32);
const header = Buffer.from(original.subarray(0,20));
header.writeUInt32LE(json.length+padding.length,12);
const bin = Buffer.from(original.subarray(end,end+8));
bin.writeUInt32LE(offset);
const result = Buffer.concat([header,json,padding,bin,...chunks]);
result.writeUInt32LE(result.length,8);
model.bytes = result.length;
model.sha256 = createHash('sha256').update(result).digest('hex');
model.vertexCount = primitives.reduce((sum,p)=>sum+gltf.accessors[p.attributes.POSITION].count,0);
model.triangleCount = model.vertexCount/3;
writeFileSync(path,result);
const start = source.indexOf('"id": "' + model.id + '"');
assert.ok(start >= 0);
let updated = source.slice(start);
for (const key of ['bytes','sha256','vertexCount','triangleCount']) {
  updated = updated.replace(new RegExp('"' + key + '": [^,]+,'), '"' + key + '": ' + JSON.stringify(model[key]) + ',');
}
writeFileSync(registry, source.slice(0,start) + updated);
