// Bake the projection of the stonework onto the horizontal ground and court
// surfaces. The sun direction matches the atlas viewer, not a historical date.
import { crc32, deflateSync } from 'node:zlib';

function chunk(tag,data) {
  const out=Buffer.alloc(data.length+12);
  out.writeUInt32BE(data.length);
  out.write(tag,4);
  data.copy(out,8);
  out.writeUInt32BE(crc32(out.subarray(4,-4)),out.length-4);
  return out;
}
function grayscale(pixels,size) {
  const header=Buffer.alloc(13);
  header.writeUInt32BE(size,0);
  header.writeUInt32BE(size,4);
  header[8]=8;
  const rows=Buffer.alloc((size+1)*size);
  // A small separable blur keeps narrow shadow edges stable at oblique angles.
  const horizontal=Buffer.from(pixels);
  for (let i=size;i<pixels.length-size;i++) {
    horizontal[i]=(pixels[i-1]+2*pixels[i]+pixels[i+1])>>2;
  }
  for (let y=0;y<size;y++) for (let x=0;x<size;x++) {
    const i=y*size+x;
    rows[i+y+1]=(horizontal[i-size] + 2*horizontal[i] + horizontal[i+size])>>2;
    if (!y || y===size-1) rows[i+y+1]=255;
  }
  return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',header),
    chunk('IDAT',deflateSync(rows)),chunk('IEND',Buffer.alloc(0))]);
}

// The precinct GLB is unindexed. Rasterize only geometry above the floor.
function bake(meshes,floor,size,uv) {
  const pixels=Buffer.alloc(size*size,255);
  for (const points of meshes) {
    for (let i=0;i<points.length;i+=9) {
      if (Math.min(points[i+1],points[i+4],points[i+7])<floor+.05) continue;
      const tri=[];
      for (let j=i;j<i+9;j+=3) {
        const t=(points[j+1]-floor)/.78;
        const [u,v]=uv(points[j]-.55*t,points[j+2]-.30*t);
        tri.push([u*size,v*size]);
      }
      tri.sort((a,b)=>a[1]-b[1]);
      const [a,b,c]=tri;
      for (let row=Math.max(0,Math.ceil(a[1]-.5));row<Math.min(size,c[1]-.5);row++) {
        const y=row+.5;
        const xAt=(p,q)=>p[0]+(q[0]-p[0])*(y-p[1])/(q[1]-p[1]);
        const x0=xAt(a,c), x1=y<b[1]?xAt(a,b):xAt(b,c);
        const left=Math.max(0,Math.ceil(Math.min(x0,x1)-.5));
        const right=Math.min(size,Math.ceil(Math.max(x0,x1)-.5));
        if (right>left) pixels.fill(179,row*size+left,row*size+right);
      }
    }
  }
  return grayscale(pixels,size);
}

const label='Angkor court lighting';
export function stripLighting(gltf) {
  // Only strip the texture streams generated here. The original geometry and
  // materials remain the editable input for the next run.
  const saved=gltf.extras?.courtLighting;
  if (!saved) return;
  gltf.accessors.length=saved.accessors;
  gltf.bufferViews.length=saved.views;
  for (const p of gltf.meshes[0].primitives) delete p.attributes.TEXCOORD_0;
  for (const m of gltf.materials) delete m.pbrMetallicRoughness.baseColorTexture;
  delete gltf.images;
  delete gltf.textures;
  delete gltf.samplers;
  delete gltf.extras.courtLighting;
}

export function bakeLighting(gltf,chunks) {
  const {accessors,bufferViews,materials}=gltf;
  const primitives=gltf.meshes[0].primitives;
  const bin=Buffer.concat(chunks);
  let offset=bin.length;
  const meshes=primitives.map(p=>{
    const a=accessors[p.attributes.POSITION];
    return new Float32Array(bin.buffer,bin.byteOffset+bufferViews[a.bufferView].byteOffset,a.count*3);
  });
  gltf.extras={...gltf.extras,courtLighting:{accessors:accessors.length,views:bufferViews.length}};
  gltf.images=[];
  gltf.textures=[];
  gltf.samplers=[{magFilter:9729,minFilter:9729,wrapS:33071,wrapT:33071}];
  function append(bytes,target) {
    const id=bufferViews.length;
    bufferViews.push({buffer:0,byteOffset:offset,byteLength:bytes.length,target});
    const pad=Buffer.alloc((4-bytes.length%4)%4);
    chunks.push(bytes,pad);
    offset+=bytes.length+pad.length;
    return id;
  }
  for (const [floor,size,x0,z0,w,d] of [[0,4096,-270,-495,1195,940],[4.71,1024,296,-88,132,117],[20,1024,336,-64,68,70]]) {
    const uv=(x,z)=>[(x-x0)/w,(z-z0)/d];
    const image=bake(meshes,floor,size,uv);
    const index=gltf.images.length;
    gltf.images.push({name:label+' '+floor,bufferView:append(image),mimeType:'image/png'});
    gltf.textures.push({sampler:0,source:index});
    for (const [i,p] of primitives.entries()) {
      const a=accessors[p.attributes.POSITION];
      const mat=materials[p.material];
      if (floor===0?a.max[1]>0:mat.name!=='Court '+floor) continue;
      const textureCoords=new Float32Array(a.count*2);
      for (let j=0;j<a.count;j++) textureCoords.set(uv(meshes[i][j*3],meshes[i][j*3+2]),2*j);
      mat.pbrMetallicRoughness.baseColorTexture={index};
      p.attributes.TEXCOORD_0=accessors.length;
      accessors.push({name:label,bufferView:append(Buffer.from(textureCoords.buffer),34962),
        componentType:5126,count:a.count,type:'VEC2'});
    }
  }
  return offset;
}
