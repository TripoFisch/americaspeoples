/** On-demand, zero-dependency, CSP-safe WebGL glTF 2.0 (.glb) site viewer.
 *  Fetches nothing over the network until the user explicitly activates Load 3D.
 */
import { hydrateGuideReturnLinks } from './guide-return';

interface Annotation {
  id: string;
  label: string;
  overviewLabel?: string;
  recordId?: string;
  position: [number, number, number];
  dates?: string;
  summary?: string;
  camera?: { position: [number, number, number]; target: [number, number, number]; minAspect?: number };
}

interface ViewerVariant {
  id: string;
  shortLabel: string;
  title: string;
  src: string;
  bytes: number;
  classificationLabel: string;
  isObserved: boolean;
}

interface ViewerConfig {
  id: string;
  title: string;
  src: string;
  bytes: number;
  classificationLabel: string;
  isObserved?: boolean;
  camera: { position: [number, number, number]; target: [number, number, number]; fovDeg: number };
  annotations: Annotation[];
  initialFocus?: string;
  variants?: ViewerVariant[];
}

interface ParsedPrimitive {
  positions: Float32Array;
  normals: Float32Array;
  colors: Float32Array | null;
  uvs: Float32Array | null;
  indices: Uint32Array | Uint16Array | null;
  baseColor: [number, number, number, number];
  textureIndex: number | null;
  doubleSided: boolean;
}

interface ParsedGLB {
  primitives: ParsedPrimitive[];
  images: { data: Uint8Array; mimeType: string }[];
  boundsMin: [number, number, number];
  boundsMax: [number, number, number];
}

const GLB_MAGIC = 0x46546c67;
const CHUNK_JSON = 0x4e4f534a;
const CHUNK_BIN = 0x004e4942;

const TYPE_COMPONENTS: Record<string, number> = {
  SCALAR: 1,
  VEC2: 2,
  VEC3: 3,
  VEC4: 4,
  MAT2: 4,
  MAT3: 9,
  MAT4: 16,
};

function formatMB(bytes: number): string {
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
}

function mat4Identity(): Float32Array {
  const m = new Float32Array(16);
  m[0] = m[5] = m[10] = m[15] = 1;
  return m;
}

function mat4Multiply(a: Float32Array, b: Float32Array): Float32Array {
  const out = new Float32Array(16);
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      out[c * 4 + r] =
        a[r] * b[c * 4] +
        a[4 + r] * b[c * 4 + 1] +
        a[8 + r] * b[c * 4 + 2] +
        a[12 + r] * b[c * 4 + 3];
    }
  }
  return out;
}

function mat4FromTRS(t?: number[], r?: number[], s?: number[]): Float32Array {
  const tx = t?.[0] ?? 0, ty = t?.[1] ?? 0, tz = t?.[2] ?? 0;
  const qx = r?.[0] ?? 0, qy = r?.[1] ?? 0, qz = r?.[2] ?? 0, qw = r?.[3] ?? 1;
  const sx = s?.[0] ?? 1, sy = s?.[1] ?? 1, sz = s?.[2] ?? 1;
  const x2 = qx + qx, y2 = qy + qy, z2 = qz + qz;
  const xx = qx * x2, xy = qx * y2, xz = qx * z2;
  const yy = qy * y2, yz = qy * z2, zz = qz * z2;
  const wx = qw * x2, wy = qw * y2, wz = qw * z2;
  return new Float32Array([
    (1 - (yy + zz)) * sx, (xy + wz) * sx, (xz - wy) * sx, 0,
    (xy - wz) * sy, (1 - (xx + zz)) * sy, (yz + wx) * sy, 0,
    (xz + wy) * sz, (yz - wx) * sz, (1 - (xx + yy)) * sz, 0,
    tx, ty, tz, 1,
  ]);
}

function mat4Perspective(fovRad: number, aspect: number, near: number, far: number): Float32Array {
  const f = 1 / Math.tan(fovRad / 2);
  const nf = 1 / (near - far);
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, -1,
    0, 0, 2 * far * near * nf, 0,
  ]);
}

function mat4LookAt(eye: [number, number, number], target: [number, number, number]): Float32Array {
  let zx = eye[0] - target[0], zy = eye[1] - target[1], zz = eye[2] - target[2];
  let len = Math.hypot(zx, zy, zz) || 1;
  zx /= len; zy /= len; zz /= len;
  let xx = 1 * zz - 0 * zy, xy = 0 * zx - 0 * zz, xz = 0 * zy - 1 * zx;
  len = Math.hypot(xx, xy, xz);
  if (len < 1e-5) {
    xx = 1; xy = 0; xz = 0;
  } else {
    xx /= len; xy /= len; xz /= len;
  }
  const yx = zy * xz - zz * xy;
  const yy = zz * xx - zx * xz;
  const yz = zx * xy - zy * xx;
  return new Float32Array([
    xx, yx, zx, 0,
    xy, yy, zy, 0,
    xz, yz, zz, 0,
    -(xx * eye[0] + xy * eye[1] + xz * eye[2]),
    -(yx * eye[0] + yy * eye[1] + yz * eye[2]),
    -(zx * eye[0] + zy * eye[1] + zz * eye[2]),
    1,
  ]);
}

function readAccessor(gltf: any, bin: Uint8Array, accessorIndex: number): { data: Float32Array | Uint32Array | Uint16Array | Uint8Array; numComponents: number; count: number; normalized: boolean } {
  const acc = gltf.accessors[accessorIndex];
  if (!acc) throw new Error('Missing glTF accessor ' + accessorIndex);
  const bv = gltf.bufferViews[acc.bufferView];
  if (!bv) throw new Error('Missing glTF bufferView for accessor ' + accessorIndex);
  const numComponents = TYPE_COMPONENTS[acc.type];
  if (!numComponents) throw new Error('Unsupported accessor type ' + acc.type);
  const count: number = acc.count;
  const byteOffset = (bv.byteOffset ?? 0) + (acc.byteOffset ?? 0);
  const compSize = acc.componentType === 5126 || acc.componentType === 5125 ? 4 : acc.componentType === 5123 || acc.componentType === 5122 ? 2 : 1;
  const stride = bv.byteStride && bv.byteStride > compSize * numComponents ? bv.byteStride : 0;

  const readScalar = (view: DataView, pos: number): number => {
    switch (acc.componentType) {
      case 5126: return view.getFloat32(pos, true);
      case 5125: return view.getUint32(pos, true);
      case 5123: return view.getUint16(pos, true);
      case 5122: return view.getInt16(pos, true);
      case 5121: return view.getUint8(pos);
      case 5120: return view.getInt8(pos);
      default: throw new Error('Unsupported glTF componentType ' + acc.componentType);
    }
  };

  if (!stride && (byteOffset % compSize === 0)) {
    const slice = bin.buffer.slice(bin.byteOffset + byteOffset, bin.byteOffset + byteOffset + count * numComponents * compSize);
    if (acc.componentType === 5126) return { data: new Float32Array(slice), numComponents, count, normalized: !!acc.normalized };
    if (acc.componentType === 5125) return { data: new Uint32Array(slice), numComponents, count, normalized: !!acc.normalized };
    if (acc.componentType === 5123) return { data: new Uint16Array(slice), numComponents, count, normalized: !!acc.normalized };
    if (acc.componentType === 5121) return { data: new Uint8Array(slice), numComponents, count, normalized: !!acc.normalized };
  }

  const view = new DataView(bin.buffer, bin.byteOffset, bin.byteLength);
  const effectiveStride = stride || compSize * numComponents;
  const out = acc.componentType === 5125 ? new Uint32Array(count * numComponents) : new Float32Array(count * numComponents);
  for (let i = 0; i < count; i++) {
    const base = byteOffset + i * effectiveStride;
    for (let c = 0; c < numComponents; c++) {
      out[i * numComponents + c] = readScalar(view, base + c * compSize);
    }
  }
  return { data: out, numComponents, count, normalized: !!acc.normalized };
}

function computeNormals(pos: Float32Array, indices: Uint32Array | Uint16Array | null): Float32Array {
  const normals = new Float32Array(pos.length);
  const triCount = indices ? Math.floor(indices.length / 3) : Math.floor(pos.length / 9);
  for (let t = 0; t < triCount; t++) {
    const i0 = indices ? indices[t * 3] : t * 3;
    const i1 = indices ? indices[t * 3 + 1] : t * 3 + 1;
    const i2 = indices ? indices[t * 3 + 2] : t * 3 + 2;
    const ax = pos[i1 * 3] - pos[i0 * 3], ay = pos[i1 * 3 + 1] - pos[i0 * 3 + 1], az = pos[i1 * 3 + 2] - pos[i0 * 3 + 2];
    const bx = pos[i2 * 3] - pos[i0 * 3], by = pos[i2 * 3 + 1] - pos[i0 * 3 + 1], bz = pos[i2 * 3 + 2] - pos[i0 * 3 + 2];
    const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
    for (const idx of [i0, i1, i2]) {
      normals[idx * 3] += nx; normals[idx * 3 + 1] += ny; normals[idx * 3 + 2] += nz;
    }
  }
  for (let i = 0; i < normals.length; i += 3) {
    const len = Math.hypot(normals[i], normals[i + 1], normals[i + 2]) || 1;
    normals[i] /= len; normals[i + 1] /= len; normals[i + 2] /= len;
  }
  return normals;
}

function parseGLB(buffer: ArrayBuffer): ParsedGLB {
  if (buffer.byteLength < 20) throw new Error('3D file is empty or truncated.');
  const dv = new DataView(buffer);
  const magic = dv.getUint32(0, true);
  const version = dv.getUint32(4, true);
  const totalLen = dv.getUint32(8, true);
  if (magic !== GLB_MAGIC || version !== 2) throw new Error('Unsupported 3D format (expected binary glTF 2.0).');
  if (totalLen > buffer.byteLength) throw new Error('Incomplete glTF 2.0 file.');

  let offset = 12;
  let gltf: any = null;
  let bin = new Uint8Array(0);
  while (offset + 8 <= totalLen) {
    const chunkLen = dv.getUint32(offset, true);
    const chunkType = dv.getUint32(offset + 4, true);
    const chunkStart = offset + 8;
    if (chunkStart + chunkLen > buffer.byteLength) throw new Error('Corrupt glTF chunk length.');
    if (chunkType === CHUNK_JSON) {
      gltf = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, chunkStart, chunkLen)));
    } else if (chunkType === CHUNK_BIN) {
      bin = new Uint8Array(buffer, chunkStart, chunkLen);
    }
    offset = chunkStart + chunkLen;
  }
  if (!gltf) throw new Error('glTF JSON header missing.');
  if (Array.isArray(gltf.extensionsRequired) && gltf.extensionsRequired.includes('KHR_draco_mesh_compression')) {
    throw new Error('This model uses Draco mesh compression, which requires an uncompressed glTF 2.0 re-export.');
  }

  const images: { data: Uint8Array; mimeType: string }[] = [];
  for (const img of gltf.images ?? []) {
    if (img.bufferView !== undefined && gltf.bufferViews?.[img.bufferView]) {
      const bv = gltf.bufferViews[img.bufferView];
      const off = bv.byteOffset ?? 0;
      images.push({
        data: bin.slice(off, off + bv.byteLength),
        mimeType: img.mimeType || 'image/jpeg',
      });
    } else {
      images.push({ data: new Uint8Array(0), mimeType: 'image/png' });
    }
  }

  const primitives: ParsedPrimitive[] = [];
  const boundsMin: [number, number, number] = [Infinity, Infinity, Infinity];
  const boundsMax: [number, number, number] = [-Infinity, -Infinity, -Infinity];

  const visitNode = (nodeIdx: number, parentWorld: Float32Array) => {
    const node = gltf.nodes?.[nodeIdx];
    if (!node) return;
    const local = node.matrix
      ? new Float32Array(node.matrix)
      : mat4FromTRS(node.translation, node.rotation, node.scale);
    const world = mat4Multiply(parentWorld, local);

    if (node.mesh !== undefined && gltf.meshes?.[node.mesh]) {
      const mesh = gltf.meshes[node.mesh];
      for (const prim of mesh.primitives ?? []) {
        if (prim.mode !== undefined && prim.mode !== 4) continue;
        const posAcc = prim.attributes?.POSITION;
        if (posAcc === undefined) continue;
        const posRaw = readAccessor(gltf, bin, posAcc);
        const vertCount = posRaw.count;
        const positions = new Float32Array(vertCount * 3);
        for (let i = 0; i < vertCount; i++) {
          const x = posRaw.data[i * 3], y = posRaw.data[i * 3 + 1], z = posRaw.data[i * 3 + 2];
          const wx = world[0] * x + world[4] * y + world[8] * z + world[12];
          const wy = world[1] * x + world[5] * y + world[9] * z + world[13];
          const wz = world[2] * x + world[6] * y + world[10] * z + world[14];
          positions[i * 3] = wx; positions[i * 3 + 1] = wy; positions[i * 3 + 2] = wz;
          if (wx < boundsMin[0]) boundsMin[0] = wx;
          if (wy < boundsMin[1]) boundsMin[1] = wy;
          if (wz < boundsMin[2]) boundsMin[2] = wz;
          if (wx > boundsMax[0]) boundsMax[0] = wx;
          if (wy > boundsMax[1]) boundsMax[1] = wy;
          if (wz > boundsMax[2]) boundsMax[2] = wz;
        }

        let indices: Uint32Array | Uint16Array | null = null;
        if (prim.indices !== undefined) {
          const idxRaw = readAccessor(gltf, bin, prim.indices);
          if (idxRaw.data instanceof Uint32Array || idxRaw.data instanceof Uint16Array) {
            indices = idxRaw.data;
          } else {
            const out = new Uint32Array(idxRaw.count);
            for (let i = 0; i < idxRaw.count; i++) out[i] = idxRaw.data[i];
            indices = out;
          }
        }

        let normals: Float32Array;
        if (prim.attributes?.NORMAL !== undefined) {
          const normRaw = readAccessor(gltf, bin, prim.attributes.NORMAL);
          normals = new Float32Array(vertCount * 3);
          for (let i = 0; i < vertCount; i++) {
            const x = normRaw.data[i * 3], y = normRaw.data[i * 3 + 1], z = normRaw.data[i * 3 + 2];
            const nx = world[0] * x + world[4] * y + world[8] * z;
            const ny = world[1] * x + world[5] * y + world[9] * z;
            const nz = world[2] * x + world[6] * y + world[10] * z;
            const len = Math.hypot(nx, ny, nz) || 1;
            normals[i * 3] = nx / len; normals[i * 3 + 1] = ny / len; normals[i * 3 + 2] = nz / len;
          }
        } else {
          normals = computeNormals(positions, indices);
        }

        const linearToSRGB = (v: number): number =>
          v <= 0 ? 0 : v >= 1 ? 1 : Math.pow(v, 1 / 2.2);

        let colors: Float32Array | null = null;
        if (prim.attributes?.COLOR_0 !== undefined) {
          const colRaw = readAccessor(gltf, bin, prim.attributes.COLOR_0);
          colors = new Float32Array(vertCount * 3);
          const isFloatLinear = colRaw.data instanceof Float32Array;
          const scale = colRaw.data instanceof Uint8Array ? 255 : colRaw.data instanceof Uint16Array ? 65535 : 1;
          for (let i = 0; i < vertCount; i++) {
            const r = colRaw.data[i * colRaw.numComponents] / scale;
            const g = colRaw.data[i * colRaw.numComponents + 1] / scale;
            const b = colRaw.data[i * colRaw.numComponents + 2] / scale;
            colors[i * 3] = isFloatLinear ? linearToSRGB(r) : r;
            colors[i * 3 + 1] = isFloatLinear ? linearToSRGB(g) : g;
            colors[i * 3 + 2] = isFloatLinear ? linearToSRGB(b) : b;
          }
        }

        let uvs: Float32Array | null = null;
        if (prim.attributes?.TEXCOORD_0 !== undefined) {
          const uvRaw = readAccessor(gltf, bin, prim.attributes.TEXCOORD_0);
          uvs = new Float32Array(vertCount * 2);
          for (let i = 0; i < vertCount; i++) {
            uvs[i * 2] = uvRaw.data[i * 2];
            uvs[i * 2 + 1] = uvRaw.data[i * 2 + 1];
          }
        }

        const mat = prim.material !== undefined ? gltf.materials?.[prim.material] : null;
        const pbr = mat?.pbrMetallicRoughness;
        const texRef = pbr?.baseColorTexture?.index;
        const texSource = texRef !== undefined ? gltf.textures?.[texRef]?.source ?? null : null;
        const hasBaseFactor = Array.isArray(pbr?.baseColorFactor);
        const rawFactor = hasBaseFactor
          ? pbr.baseColorFactor
          : texSource !== null || colors
            ? [1, 1, 1, 1]
            : [0.85, 0.78, 0.68, 1.0];
        const baseColor: [number, number, number, number] = hasBaseFactor
          ? [
              linearToSRGB(rawFactor[0] ?? 1),
              linearToSRGB(rawFactor[1] ?? 1),
              linearToSRGB(rawFactor[2] ?? 1),
              rawFactor[3] ?? 1,
            ]
          : [rawFactor[0] ?? 1, rawFactor[1] ?? 1, rawFactor[2] ?? 1, rawFactor[3] ?? 1];

        primitives.push({
          positions,
          normals,
          colors,
          uvs,
          indices,
          baseColor,
          textureIndex: typeof texSource === 'number' ? texSource : null,
          doubleSided: mat?.doubleSided === true,
        });
      }
    }
    for (const child of node.children ?? []) visitNode(child, world);
  };

  const scene = gltf.scenes?.[gltf.scene ?? 0];
  const rootNodes: number[] = scene?.nodes ?? (gltf.nodes?.length ? [0] : []);
  const identity = mat4Identity();
  for (const idx of rootNodes) visitNode(idx, identity);

  if (!primitives.length) throw new Error('No triangle geometry found in glTF 2.0 model.');
  return { primitives, images, boundsMin, boundsMax };
}

interface SceneRenderer {
  render(mvp: Float32Array, width: number, height: number): void;
  dispose(): void;
  readonly modeLabel: string;
}

function compileShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader {
  if (gl.isContextLost()) throw new Error('WebGL context lost.');
  const shader = gl.createShader(type);
  if (!shader) throw new Error('Could not allocate WebGL shader.');
  gl.shaderSource(shader, source.trim());
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(shader) || (gl.isContextLost() ? 'WebGL context lost during compile' : 'Shader compile failed');
    gl.deleteShader(shader);
    throw new Error(info);
  }
  return shader;
}

/** Pure 2D Canvas painter's-algorithm fallback when WebGL is blocked or unavailable. */
class SoftwareSceneRenderer implements SceneRenderer {
  readonly modeLabel = 'software 3D';
  private ctx: CanvasRenderingContext2D;
  private tris: {
    x0: number; y0: number; z0: number;
    x1: number; y1: number; z1: number;
    x2: number; y2: number; z2: number;
    r: number; g: number; b: number;
  }[] = [];

  constructor(canvas: HTMLCanvasElement, parsed: ParsedGLB) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D canvas fallback unavailable.');
    this.ctx = ctx;
    const sunX = 0.54, sunY = 0.77, sunZ = 0.30;
    const fillX = -0.50, fillY = 0.44, fillZ = -0.75;
    let totalTris = 0;
    for (const p of parsed.primitives) {
      totalTris += p.indices ? Math.floor(p.indices.length / 3) : Math.floor(p.positions.length / 9);
    }
    const stride = Math.max(1, Math.ceil(totalTris / 100000));
    for (const p of parsed.primitives) {
      const count = p.indices ? Math.floor(p.indices.length / 3) : Math.floor(p.positions.length / 9);
      const [br, bg, bb] = p.baseColor;
      for (let t = 0; t < count; t += stride) {
        const i0 = p.indices ? p.indices[t * 3] : t * 3;
        const i1 = p.indices ? p.indices[t * 3 + 1] : t * 3 + 1;
        const i2 = p.indices ? p.indices[t * 3 + 2] : t * 3 + 2;
        const nx = (p.normals[i0 * 3] + p.normals[i1 * 3] + p.normals[i2 * 3]) / 3;
        const ny = (p.normals[i0 * 3 + 1] + p.normals[i1 * 3 + 1] + p.normals[i2 * 3 + 1]) / 3;
        const nz = (p.normals[i0 * 3 + 2] + p.normals[i1 * 3 + 2] + p.normals[i2 * 3 + 2]) / 3;
        const nlen = Math.hypot(nx, ny, nz) || 1;
        const diff =
          Math.max(0, (nx * sunX + ny * sunY + nz * sunZ) / nlen) * 0.72 +
          Math.max(0, (nx * fillX + ny * fillY + nz * fillZ) / nlen) * 0.16 +
          0.28;
        const cr = p.colors ? (p.colors[i0 * 3] + p.colors[i1 * 3] + p.colors[i2 * 3]) / 3 : 1;
        const cg = p.colors ? (p.colors[i0 * 3 + 1] + p.colors[i1 * 3 + 1] + p.colors[i2 * 3 + 1]) / 3 : 1;
        const cb = p.colors ? (p.colors[i0 * 3 + 2] + p.colors[i1 * 3 + 2] + p.colors[i2 * 3 + 2]) / 3 : 1;
        this.tris.push({
          x0: p.positions[i0 * 3], y0: p.positions[i0 * 3 + 1], z0: p.positions[i0 * 3 + 2],
          x1: p.positions[i1 * 3], y1: p.positions[i1 * 3 + 1], z1: p.positions[i1 * 3 + 2],
          x2: p.positions[i2 * 3], y2: p.positions[i2 * 3 + 1], z2: p.positions[i2 * 3 + 2],
          r: Math.min(255, Math.round(br * cr * diff * 255)),
          g: Math.min(255, Math.round(bg * cg * diff * 255)),
          b: Math.min(255, Math.round(bb * cb * diff * 255)),
        });
      }
    }
  }

  render(mvp: Float32Array, width: number, height: number): void {
    const ctx = this.ctx;
    ctx.fillStyle = '#E3E8EB';
    ctx.fillRect(0, 0, width, height);
    const projected: { sx0: number; sy0: number; sx1: number; sy1: number; sx2: number; sy2: number; depth: number; r: number; g: number; b: number }[] = [];
    const halfW = width * 0.5;
    const halfH = height * 0.5;
    for (const t of this.tris) {
      const w0 = mvp[3] * t.x0 + mvp[7] * t.y0 + mvp[11] * t.z0 + mvp[15];
      const w1 = mvp[3] * t.x1 + mvp[7] * t.y1 + mvp[11] * t.z1 + mvp[15];
      const w2 = mvp[3] * t.x2 + mvp[7] * t.y2 + mvp[11] * t.z2 + mvp[15];
      if (w0 <= 0.1 || w1 <= 0.1 || w2 <= 0.1) continue;
      const sx0 = ((mvp[0] * t.x0 + mvp[4] * t.y0 + mvp[8] * t.z0 + mvp[12]) / w0 + 1) * halfW;
      const sy0 = (1 - (mvp[1] * t.x0 + mvp[5] * t.y0 + mvp[9] * t.z0 + mvp[13]) / w0) * halfH;
      const sx1 = ((mvp[0] * t.x1 + mvp[4] * t.y1 + mvp[8] * t.z1 + mvp[12]) / w1 + 1) * halfW;
      const sy1 = (1 - (mvp[1] * t.x1 + mvp[5] * t.y1 + mvp[9] * t.z1 + mvp[13]) / w1) * halfH;
      const sx2 = ((mvp[0] * t.x2 + mvp[4] * t.y2 + mvp[8] * t.z2 + mvp[12]) / w2 + 1) * halfW;
      const sy2 = (1 - (mvp[1] * t.x2 + mvp[5] * t.y2 + mvp[9] * t.z2 + mvp[13]) / w2) * halfH;
      // Back-face cull in screen space (canvas Y points down, CCW front faces have negative cross)
      if ((sx1 - sx0) * (sy2 - sy0) - (sy1 - sy0) * (sx2 - sx0) > 0) continue;
      if (Math.max(sx0, sx1, sx2) < 0 || Math.min(sx0, sx1, sx2) > width || Math.max(sy0, sy1, sy2) < 0 || Math.min(sy0, sy1, sy2) > height) continue;
      projected.push({ sx0, sy0, sx1, sy1, sx2, sy2, depth: (w0 + w1 + w2) / 3, r: t.r, g: t.g, b: t.b });
    }
    projected.sort((a, b) => b.depth - a.depth);
    ctx.lineWidth = 0.75;
    for (const p of projected) {
      const col = `rgb(${p.r},${p.g},${p.b})`;
      ctx.fillStyle = col;
      ctx.strokeStyle = col;
      ctx.beginPath();
      ctx.moveTo(p.sx0, p.sy0);
      ctx.lineTo(p.sx1, p.sy1);
      ctx.lineTo(p.sx2, p.sy2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  dispose(): void {
    this.tris = [];
  }
}

class GLSceneRenderer implements SceneRenderer {
  readonly modeLabel = 'WebGL';
  private gl: WebGLRenderingContext;
  private program: WebGLProgram;
  private buffers: WebGLBuffer[] = [];
  private textures: (WebGLTexture | null)[] = [];
  private drawCalls: {
    pos: WebGLBuffer;
    norm: WebGLBuffer;
    col: WebGLBuffer | null;
    uv: WebGLBuffer | null;
    idx: WebGLBuffer | null;
    idxType: number;
    count: number;
    baseColor: [number, number, number, number];
    texture: WebGLTexture | null;
    doubleSided: boolean;
  }[] = [];
  private disposed = false;
  private onTextureReady: () => void;
  private locs: {
    aPos: number; aNorm: number; aCol: number; aUV: number;
    uMVP: WebGLUniformLocation | null;
    uBaseColor: WebGLUniformLocation | null;
    uHasColor: WebGLUniformLocation | null;
    uHasTex: WebGLUniformLocation | null;
    uTex: WebGLUniformLocation | null;
  };
  private uintExt: OES_element_index_uint | null = null;
  private isWebGL2 = false;

  constructor(canvas: HTMLCanvasElement, parsed: ParsedGLB, onTextureReady: () => void = () => {}) {
    this.onTextureReady = onTextureReady;
    const attempts: [string, WebGLContextAttributes][] = [
      ['webgl2', { antialias: true, alpha: false }],
      ['webgl', { antialias: true, alpha: false }],
      ['webgl', { antialias: false, alpha: false }],
    ];
    let gl: WebGLRenderingContext | null = null;
    let isGl2 = false;
    for (const [kind, attrs] of attempts) {
      const ctx = canvas.getContext(kind, attrs) as WebGLRenderingContext | null;
      if (ctx && !ctx.isContextLost()) {
        gl = ctx;
        isGl2 = kind === 'webgl2';
        break;
      }
    }
    if (!gl) throw new Error('WebGL is unavailable in this browser.');
    this.gl = gl;
    this.isWebGL2 = isGl2;
    if (!this.isWebGL2) {
      this.uintExt = gl.getExtension('OES_element_index_uint');
    }

    const vsSrc = `
precision highp float;
attribute vec3 aPos;
attribute vec3 aNorm;
attribute vec3 aCol;
attribute vec2 aUV;
uniform mat4 uMVP;
uniform float uHasColor;
varying vec3 vNorm;
varying vec3 vCol;
varying vec2 vUV;
void main() {
  gl_Position = uMVP * vec4(aPos, 1.0);
  vNorm = aNorm;
  vCol = uHasColor > 0.5 ? aCol : vec3(1.0);
  vUV = aUV;
}`;
    const fsSrc = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec4 uBaseColor;
uniform float uHasTex;
uniform sampler2D uTex;
varying vec3 vNorm;
varying vec3 vCol;
varying vec2 vUV;
void main() {
  vec3 n = normalize(vNorm);
  if (!gl_FrontFacing) n = -n;
  vec3 sun = normalize(vec3(0.55, 0.78, 0.30));
  vec3 fill = normalize(vec3(-0.4, 0.35, -0.6));
  float diff = max(dot(n, sun), 0.0) * 0.72 + max(dot(n, fill), 0.0) * 0.16 + 0.28;
  vec3 albedo = uBaseColor.rgb * vCol;
  if (uHasTex > 0.5) {
    albedo *= texture2D(uTex, vUV).rgb;
  }
  gl_FragColor = vec4(albedo * diff, uBaseColor.a);
}`;
    const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
    const prog = gl.createProgram();
    if (!prog) throw new Error('Failed to create WebGL program.');
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(prog) || 'WebGL program link failed.');
    }
    this.program = prog;
    this.locs = {
      aPos: gl.getAttribLocation(prog, 'aPos'),
      aNorm: gl.getAttribLocation(prog, 'aNorm'),
      aCol: gl.getAttribLocation(prog, 'aCol'),
      aUV: gl.getAttribLocation(prog, 'aUV'),
      uMVP: gl.getUniformLocation(prog, 'uMVP'),
      uBaseColor: gl.getUniformLocation(prog, 'uBaseColor'),
      uHasColor: gl.getUniformLocation(prog, 'uHasColor'),
      uHasTex: gl.getUniformLocation(prog, 'uHasTex'),
      uTex: gl.getUniformLocation(prog, 'uTex'),
    };

    for (const prim of parsed.primitives) {
      const upload = (target: number, data: ArrayBufferView) => {
        const b = gl.createBuffer();
        if (!b) throw new Error('Failed to allocate GPU buffer.');
        gl.bindBuffer(target, b);
        gl.bufferData(target, data, gl.STATIC_DRAW);
        this.buffers.push(b);
        return b;
      };
      const pos = upload(gl.ARRAY_BUFFER, prim.positions);
      const norm = upload(gl.ARRAY_BUFFER, prim.normals);
      const col = prim.colors ? upload(gl.ARRAY_BUFFER, prim.colors) : null;
      const uv = prim.uvs ? upload(gl.ARRAY_BUFFER, prim.uvs) : null;

      let idx: WebGLBuffer | null = null;
      let idxType: number = gl.UNSIGNED_SHORT;
      let count = prim.positions.length / 3;
      if (prim.indices) {
        count = prim.indices.length;
        if (prim.indices instanceof Uint32Array) {
          if (!this.isWebGL2 && !this.uintExt) {
            throw new Error('Browser WebGL lacks 32-bit index support for this mesh.');
          }
          idxType = gl.UNSIGNED_INT;
        }
        idx = upload(gl.ELEMENT_ARRAY_BUFFER, prim.indices);
      }
      this.drawCalls.push({
        pos, norm, col, uv, idx, idxType, count,
        baseColor: prim.baseColor,
        texture: null,
        doubleSided: prim.doubleSided,
      });
    }

    // Decode embedded textures asynchronously using createImageBitmap (no blob: img URLs needed).
    void this.decodeTextures(parsed);
  }

  private async decodeTextures(parsed: ParsedGLB): Promise<void> {
    if (!parsed.images.length || typeof createImageBitmap !== 'function') return;
    const gl = this.gl;
    let uploadedAny = false;
    for (let i = 0; i < parsed.images.length; i++) {
      if (this.disposed || gl.isContextLost()) return;
      const img = parsed.images[i];
      if (!img.data.byteLength) {
        this.textures.push(null);
        continue;
      }
      try {
        const blob = new Blob([img.data], { type: img.mimeType });
        const bitmap = await createImageBitmap(blob);
        if (this.disposed || gl.isContextLost()) { bitmap.close(); return; }
        const tex = gl.createTexture();
        if (!tex) { bitmap.close(); this.textures.push(null); continue; }
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bitmap);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        bitmap.close();
        this.textures.push(tex);
        for (let p = 0; p < parsed.primitives.length; p++) {
          if (parsed.primitives[p].textureIndex === i) this.drawCalls[p].texture = tex;
        }
        uploadedAny = true;
      } catch {
        this.textures.push(null);
      }
    }
    if (uploadedAny && !this.disposed) this.onTextureReady();
  }

  render(mvp: Float32Array, width: number, height: number): void {
    const gl = this.gl;
    gl.viewport(0, 0, width, height);
    gl.clearColor(0.89, 0.92, 0.93, 1.0);
    gl.enable(gl.DEPTH_TEST);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    gl.useProgram(this.program);
    gl.uniformMatrix4fv(this.locs.uMVP, false, mvp);

    for (const dc of this.drawCalls) {
      if (dc.doubleSided) gl.disable(gl.CULL_FACE);
      else gl.enable(gl.CULL_FACE);
      gl.bindBuffer(gl.ARRAY_BUFFER, dc.pos);
      gl.enableVertexAttribArray(this.locs.aPos);
      gl.vertexAttribPointer(this.locs.aPos, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, dc.norm);
      gl.enableVertexAttribArray(this.locs.aNorm);
      gl.vertexAttribPointer(this.locs.aNorm, 3, gl.FLOAT, false, 0, 0);

      if (dc.col && this.locs.aCol >= 0) {
        gl.bindBuffer(gl.ARRAY_BUFFER, dc.col);
        gl.enableVertexAttribArray(this.locs.aCol);
        gl.vertexAttribPointer(this.locs.aCol, 3, gl.FLOAT, false, 0, 0);
        gl.uniform1f(this.locs.uHasColor, 1);
      } else if (this.locs.aCol >= 0) {
        gl.disableVertexAttribArray(this.locs.aCol);
        gl.uniform1f(this.locs.uHasColor, 0);
      }

      if (dc.uv && dc.texture && this.locs.aUV >= 0) {
        gl.bindBuffer(gl.ARRAY_BUFFER, dc.uv);
        gl.enableVertexAttribArray(this.locs.aUV);
        gl.vertexAttribPointer(this.locs.aUV, 2, gl.FLOAT, false, 0, 0);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, dc.texture);
        gl.uniform1i(this.locs.uTex, 0);
        gl.uniform1f(this.locs.uHasTex, 1);
      } else {
        if (this.locs.aUV >= 0) gl.disableVertexAttribArray(this.locs.aUV);
        gl.uniform1f(this.locs.uHasTex, 0);
      }

      gl.uniform4fv(this.locs.uBaseColor, dc.baseColor);
      if (dc.idx) {
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, dc.idx);
        gl.drawElements(gl.TRIANGLES, dc.count, dc.idxType, 0);
      } else {
        gl.drawArrays(gl.TRIANGLES, 0, dc.count);
      }
    }
  }

  dispose(): void {
    this.disposed = true;
    const gl = this.gl;
    for (const b of this.buffers) gl.deleteBuffer(b);
    for (const t of this.textures) if (t) gl.deleteTexture(t);
    gl.deleteProgram(this.program);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
}

function mount3DViewer(root: HTMLElement): void {
  const configEl = root.querySelector<HTMLScriptElement>('script[data-site-3d-config]');
  if (!configEl?.textContent) return;
  const config = JSON.parse(configEl.textContent) as ViewerConfig;

  const fallbackEl = root.querySelector<HTMLElement>('[data-3d-fallback]');
  const stageEl = root.querySelector<HTMLElement>('[data-3d-stage]');
  const statusEl = root.querySelector<HTMLElement>('[data-3d-status]');
  const loadBtn = root.querySelector<HTMLButtonElement>('[data-load-3d]');
  const cancelBtn = root.querySelector<HTMLButtonElement>('[data-cancel-3d]');
  const unloadBtn = root.querySelector<HTMLButtonElement>('[data-unload-3d]');
  const labelsBtn = root.querySelector<HTMLButtonElement>('[data-3d-action="labels"]');
  const toolbarEl = root.querySelector<HTMLElement>('[data-3d-toolbar]');
  const badgeEl = root.querySelector<HTMLElement>('[data-3d-badge]');
  const titleEl = root.querySelector<HTMLElement>('[data-3d-title]');
  const focusSelect = root.querySelector<HTMLSelectElement>('[data-3d-focus]');
  const variantBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-3d-variant]')];
  let canvas = root.querySelector<HTMLCanvasElement>('[data-3d-canvas]');
  const pinsEl = root.querySelector<HTMLElement>('[data-3d-pins]');
  if (!fallbackEl || !stageEl || !statusEl || !loadBtn || !cancelBtn || !unloadBtn || !toolbarEl || !canvas || !pinsEl) return;

  const variants: ViewerVariant[] =
    config.variants && config.variants.length
      ? config.variants
      : [
          {
            id: config.id,
            shortLabel: config.title,
            title: config.title,
            src: config.src,
            bytes: config.bytes,
            classificationLabel: config.classificationLabel,
            isObserved: config.isObserved !== false,
          },
        ];
  let activeVariant: ViewerVariant = variants[0];
  const parsedCache = new Map<string, ParsedGLB>();

  let controller: AbortController | null = null;
  let renderer: SceneRenderer | null = null;
  let showLabels = true;
  let rafPending = false;

  const syncVariantUI = () => {
    for (const btn of variantBtns) {
      btn.setAttribute('aria-pressed', String(btn.dataset['3dVariant'] === activeVariant.id));
    }
    if (badgeEl) {
      badgeEl.textContent = activeVariant.classificationLabel;
      badgeEl.classList.toggle('site-3d-badge-observed', activeVariant.isObserved);
      badgeEl.classList.toggle('site-3d-badge-reconstruction', !activeVariant.isObserved);
    }
    if (titleEl) titleEl.textContent = activeVariant.title;
    if (!renderer) {
      loadBtn.textContent = `Load interactive 3D model (${formatMB(activeVariant.bytes)})`;
    }
  };

  const freshCanvas = (): HTMLCanvasElement => {
    const next = canvas!.cloneNode(false) as HTMLCanvasElement;
    canvas!.replaceWith(next);
    canvas = next;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(300, Math.round((stageEl.clientWidth || 800) * dpr));
    canvas.height = Math.max(200, Math.round((stageEl.clientHeight || 500) * dpr));
    return canvas;
  };

  const dx = config.camera.position[0] - config.camera.target[0];
  const dy = config.camera.position[1] - config.camera.target[1];
  const dz = config.camera.position[2] - config.camera.target[2];
  const initialRadius = Math.hypot(dx, dy, dz) || 100;
  const initialYaw = Math.atan2(dx, dz);
  const initialPitch = Math.asin(Math.max(-0.98, Math.min(0.98, dy / initialRadius)));

  let yaw = initialYaw;
  let pitch = initialPitch;
  let radius = initialRadius;
  let target: [number, number, number] = [...config.camera.target];
  let minRadius = initialRadius * 0.15;
  let maxRadius = initialRadius * 2.8;

  let pendingFocus = config.initialFocus;
  const leaders = new Map<HTMLElement, HTMLElement>();
  const pinNodes: { el: HTMLAnchorElement | HTMLButtonElement; pos: [number, number, number] }[] = [];
  for (const ann of config.annotations) {
    if (!ann.recordId && !ann.overviewLabel) continue;
    const a = ann.recordId ? document.createElement('a') : document.createElement('button');
    a.className = 'site-3d-pin';
    if (a instanceof HTMLAnchorElement) {
      a.href = '../#review/' + encodeURIComponent(ann.recordId!);
    } else {
      a.type = 'button';
      a.addEventListener('click',()=>focusOn(ann.id));
    }
    a.textContent = ann.overviewLabel ?? ann.label;
    if (ann.dates || ann.summary) a.title = [ann.dates, ann.summary].filter(Boolean).join(' — ');
    pinsEl.appendChild(a);
    pinNodes.push({ el: a, pos: ann.position });
  }

  // Keep the photo independent of camera state so closing it restores the exact view.
  for (const dialog of root.querySelectorAll<HTMLDialogElement>('dialog[data-detail-id]')) {
    const ann = config.annotations.find(a=>a.id===dialog.dataset.detailId);
    const photo = dialog.querySelector<HTMLImageElement>('img[data-photo]');
    const toggle = dialog.querySelector<HTMLButtonElement>('[data-magnify]');
    const scroller = dialog.querySelector<HTMLElement>('.detail-scroll');
    if (!ann || !photo || !toggle || !scroller) continue;
    function zoom(on:boolean, x=.5, y=.5) {
      dialog.classList.toggle('enlarged',on);
      toggle!.textContent = on ? 'Fit photo' : 'Enlarge';
      toggle!.setAttribute('aria-pressed',String(on));
      scroller!.scrollLeft = x*scroller!.scrollWidth - scroller!.clientWidth/2;
      scroller!.scrollTop = y*scroller!.scrollHeight - scroller!.clientHeight/2;
    }
    toggle.addEventListener('click',()=>zoom(!dialog.classList.contains('enlarged')));
    photo.addEventListener('click',e=>{
      const r=photo.getBoundingClientRect();
      zoom(!dialog.classList.contains('enlarged'),(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);
    });
    const open = () => {
      if (!photo.hasAttribute('src')) photo.src=photo.dataset.photo!;
      dialog.showModal();
      zoom(false);
    };
    const toolbarButton = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-photo-open]')).find(b=>b.dataset.photoOpen===ann.id);
    toolbarButton?.addEventListener('click',open);
    const pin=document.createElement('button');
    pin.type='button'; pin.dataset.photoFocus=ann.id;
    pin.className='site-3d-pin photo-pin';
    pin.textContent=toolbarButton?.textContent ?? '＋ Photo';
    pin.setAttribute('aria-haspopup','dialog');
    pin.addEventListener('click',open);
    pinsEl.appendChild(pin);
    pinNodes.push({el:pin,pos:ann.position});
  }
  const updateCameraBounds = (parsed: ParsedGLB) => {
    const span = Math.hypot(
      parsed.boundsMax[0] - parsed.boundsMin[0],
      parsed.boundsMax[1] - parsed.boundsMin[1],
      parsed.boundsMax[2] - parsed.boundsMin[2],
    );
    if (span > 0) {
      minRadius = Math.max(1.2, span * 0.012);
      for (const {camera,recordId} of config.annotations) {
        if (!camera || recordId) continue;
        const distance = Math.hypot(...camera.position.map((v,i)=>v-camera.target[i]));
        minRadius = Math.min(minRadius, Math.max(1.2,distance*.45));
      }
      maxRadius = span * 2.5;
    }
  };

  const drawFrame = () => {
    rafPending = false;
    if (!renderer || !canvas || stageEl.hidden) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssW = Math.max(1, canvas.clientWidth);
    const cssH = Math.max(1, canvas.clientHeight);
    const w = Math.round(cssW * dpr);
    const h = Math.round(cssH * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const eye: [number, number, number] = [
      target[0] + radius * Math.cos(pitch) * Math.sin(yaw),
      target[1] + radius * Math.sin(pitch),
      target[2] + radius * Math.cos(pitch) * Math.cos(yaw),
    ];
    const proj = mat4Perspective((config.camera.fovDeg * Math.PI) / 180, cssW / cssH, Math.max(0.25, radius * 0.005), Math.max(2000, radius * 8));
    const view = mat4LookAt(eye, target);
    const mvp = mat4Multiply(proj, view);
    renderer.render(mvp, w, h);

    pinsEl.hidden = !showLabels;
    if (showLabels) {
      const occupied: {x:number;y:number;half:number}[] = [];
      for (const pin of pinNodes) {
        const leader = leaders.get(pin.el);
        if (leader) leader.hidden = true;
        const [x, y, z] = pin.pos;
        const cx = mvp[0] * x + mvp[4] * y + mvp[8] * z + mvp[12];
        const cy = mvp[1] * x + mvp[5] * y + mvp[9] * z + mvp[13];
        const cw = mvp[3] * x + mvp[7] * y + mvp[11] * z + mvp[15];
        if (cw <= 0.01) {
          pin.el.hidden = true;
          continue;
        }
        const ndcX = cx / cw;
        const ndcY = cy / cw;
        if (Math.abs(ndcX) > 1.05 || Math.abs(ndcY) > 1.05) {
          pin.el.hidden = true;
          continue;
        }
        let shift=0;
        if (pin.el instanceof HTMLButtonElement) {
          const x=(ndcX*.5+.5)*cssW, y=(.5-ndcY*.5)*cssH;
          const half=10+(pin.el.textContent?.length ?? 0)*3.65;
          const detail = pin.el.classList.contains('photo-pin');
          const close = radius < initialRadius*.25 || focusSelect?.value===config.annotations.find(a=>a.position===pin.pos)?.id;
          if (detail) {
            if (Math.hypot(pin.pos[0]-target[0],pin.pos[1]-target[1],pin.pos[2]-target[2])>radius*1.2) {
              pin.el.hidden=true;
              continue;
            }
            shift=100;
          }
          if (config.id==='hovenweep-cajon-mesa' && !detail) {
            // Stack the three closely grouped canyon names, keeping their anchors visible.
            shift=[0,34,-34,68,-68,102,-102].find(dy=>y+dy>28 && y+dy<cssH &&
              !occupied.some(p=>Math.abs(x-p.x)<half+p.half && Math.abs(y+dy-p.y)<28)) ?? 0;
          }
          if ((detail ? !close : radius < initialRadius*.25) || x<half || x>cssW-half || y+shift<28 || y+shift>cssH ||
              occupied.some(p=>Math.abs(x-p.x)<half+p.half && Math.abs(y+shift-p.y)<28)) {
            pin.el.hidden=true;
            continue;
          }
          occupied.push({x,y:y+shift,half});
        }
        if (shift && (shift < 0 || shift > 26)) {
          let line = leader;
          if (!line) {
            line = document.createElement('span');
            line.className = 'site-pin-leader';
            line.setAttribute('aria-hidden','true');
            pinsEl!.prepend(line);
            leaders.set(pin.el,line);
          }
          const anchorY = (0.5-ndcY*0.5)*cssH;
          line.style.left = ((ndcX*.5+.5)*cssW).toFixed(1)+'px';
          line.style.top = (anchorY+Math.min(0,shift)).toFixed(1)+'px';
          line.style.height = (shift>0 ? shift-20 : -shift)+'px';
          line.classList.toggle('anchor-top',shift>0);
          line.hidden=false;
        }
        pin.el.hidden = false;
        pin.el.style.left = ((ndcX * 0.5 + 0.5) * cssW).toFixed(1) + 'px';
        pin.el.style.top = ((0.5 - ndcY * 0.5) * cssH + shift).toFixed(1) + 'px';
      }
    }
  };

  const scheduleDraw = () => {
    if (!rafPending) {
      rafPending = true;
      requestAnimationFrame(drawFrame);
    }
  };

  const caption=document.createElement('p');
  caption.className='site-view-caption';
  caption.hidden=true;
  stageEl.after(caption);
  const spinButton = document.createElement('button');
  spinButton.type = 'button';
  spinButton.setAttribute('data-3d-action', 'spin');
  spinButton.setAttribute('aria-pressed', 'false');
  spinButton.textContent = 'Spin';
  toolbarEl.insertBefore(spinButton, toolbarEl.querySelector('[data-3d-action="reset"]'));
  let spinFrame = 0;
  let lastSpin = 0;
  function stopSpin() {
    cancelAnimationFrame(spinFrame);
    spinFrame = 0;
    spinButton.setAttribute('aria-pressed', 'false');
    spinButton.textContent = 'Spin';
  }
  function spinStep(now: number) {
    if (!renderer || !root.isConnected || document.hidden) { stopSpin(); return; }
    if (now - lastSpin >= 33) {
      yaw += Math.min(now-lastSpin, 64) * .00022;
      lastSpin = now;
      scheduleDraw();
    }
    spinFrame = requestAnimationFrame(spinStep);
  }
  root.addEventListener('pointerdown', (event) => {
    if (event.target !== spinButton) stopSpin();
  });
  stageEl.addEventListener('keydown', stopSpin);
  root.addEventListener('focusout', event => {
    if (!root.contains(event.relatedTarget as Node | null)) stopSpin();
  });
  const resetCamera = () => {
    stopSpin();
    caption.hidden=true;
    yaw = initialYaw;
    pitch = initialPitch;
    radius = initialRadius;
    target = [...config.camera.target];
    if (focusSelect) focusSelect.value = '__overview__';
    scheduleDraw();
  };

  const unloadModel = (message?: string) => {
    stopSpin();
    caption.hidden=true;
    controller?.abort();
    controller = null;
    renderer?.dispose();
    renderer = null;
    stageEl.hidden = true;
    toolbarEl.hidden = true;
    unloadBtn.hidden = true;
    cancelBtn.hidden = true;
    fallbackEl.hidden = false;
    loadBtn.hidden = false;
    loadBtn.disabled = false;
    for (const btn of variantBtns) btn.disabled = false;
    loadBtn.textContent = `Load 3D model (${formatMB(activeVariant.bytes)})`;
    statusEl.textContent = message ?? '';
  };

  const fetchParsedVariant = async (variant: ViewerVariant, signal: AbortSignal): Promise<{ parsed: ParsedGLB; bytes: number }> => {
    const cached = parsedCache.get(variant.id);
    if (cached) return { parsed: cached, bytes: variant.bytes };
    statusEl.textContent = `Downloading ${variant.shortLabel} (${formatMB(variant.bytes)})…`;
    const response = await fetch(variant.src, { signal });
    if (!response.ok) throw new Error(`HTTP ${response.status} while loading 3D model.`);
    let buffer: ArrayBuffer;
    if (response.body && typeof response.body.getReader === 'function') {
      const reader = response.body.getReader();
      const total = Number(response.headers.get('Content-Length')) || variant.bytes;
      const chunks: Uint8Array[] = [];
      let received = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
        received += value.byteLength;
        statusEl.textContent = `Downloading ${variant.shortLabel}… ${formatMB(received)} / ${formatMB(total)}`;
      }
      const merged = new Uint8Array(received);
      let pos = 0;
      for (const c of chunks) { merged.set(c, pos); pos += c.byteLength; }
      buffer = merged.buffer;
    } else {
      buffer = await response.arrayBuffer();
    }
    statusEl.textContent = 'Parsing glTF 2.0 geometry…';
    const parsed = parseGLB(buffer);
    parsedCache.set(variant.id, parsed);
    return { parsed, bytes: buffer.byteLength };
  };

  const loadVariant = async (variant: ViewerVariant, preserveCamera: boolean) => {
    controller?.abort();
    controller = new AbortController();
    const prevVariant = activeVariant;
    activeVariant = variant;
    syncVariantUI();
    loadBtn.disabled = true;
    cancelBtn.hidden = false;
    for (const btn of variantBtns) btn.disabled = true;
    try {
      const { parsed, bytes } = await fetchParsedVariant(variant, controller.signal);
      updateCameraBounds(parsed);
      fallbackEl.hidden = true;
      stageEl.hidden = false;
      renderer?.dispose();
      renderer = null;
      try {
        renderer = new GLSceneRenderer(freshCanvas(), parsed, scheduleDraw);
      } catch {
        renderer = new SoftwareSceneRenderer(freshCanvas(), parsed);
      }
      toolbarEl.hidden = false;
      loadBtn.hidden = true;
      cancelBtn.hidden = true;
      unloadBtn.hidden = false;
      if (preserveCamera) scheduleDraw();
      else if (pendingFocus) {
        focusOn(pendingFocus);
        pendingFocus = config.initialFocus;
      } else resetCamera();
      statusEl.textContent = `Loaded ${variant.title} (${formatMB(bytes)}, ${renderer.modeLabel}). Drag to orbit, scroll to zoom, Shift+drag to pan.`;
    } catch (err) {
      if ((err as Error).name === 'AbortError') {
        if (preserveCamera && renderer) {
          activeVariant = prevVariant;
          syncVariantUI();
          cancelBtn.hidden = true;
          statusEl.textContent = `Switch cancelled. Showing ${activeVariant.title}.`;
        } else {
          unloadModel('3D download cancelled. Showing static documentation photograph.');
        }
      } else {
        unloadModel(`Could not load interactive 3D view (${(err as Error).message}). Showing static photograph fallback.`);
        loadBtn.textContent = `Retry 3D model (${formatMB(activeVariant.bytes)})`;
      }
    } finally {
      controller = null;
      for (const btn of variantBtns) btn.disabled = false;
    }
  };

  loadBtn.addEventListener('click', () => {
    if (renderer) return;
    void loadVariant(activeVariant, false);
  });

  for (const btn of variantBtns) {
    btn.addEventListener('click', () => {
      const next = variants.find((v) => v.id === btn.dataset['3dVariant']);
      if (!next) return;
      if (renderer) {
        if (next.id === activeVariant.id) return;
        void loadVariant(next, true);
      } else {
        activeVariant = next;
        syncVariantUI();
      }
    });
  }

  function focusOn(val: string) {
    stopSpin();
    if (focusSelect) focusSelect.value = val;
    if (val === '__overview__') {
      resetCamera();
      return;
    }
    const ann = config.annotations.find((a) => a.id === val);
    if (!ann) return;
    caption.textContent = ann.summary ? ann.label+' · '+ann.summary : '';
    caption.hidden = !ann.summary;
    if (ann.camera) {
      const fdx = ann.camera.position[0] - ann.camera.target[0];
      const fdy = ann.camera.position[1] - ann.camera.target[1];
      const fdz = ann.camera.position[2] - ann.camera.target[2];
      const fr = Math.hypot(fdx, fdy, fdz) || 60;
      target = [...ann.camera.target];
      // Keep architectural views framed when a portrait canvas narrows the horizontal field of view.
      const minAspect = ann.camera.minAspect ?? (ann.recordId ? 0 : 1.12);
      const fit = canvas?.clientWidth ? Math.max(1, minAspect * canvas.clientHeight / canvas.clientWidth) : 1;
      radius = Math.max(minRadius, Math.min(maxRadius, fr * fit));
      yaw = Math.atan2(fdx, fdz);
      pitch = Math.max(0.06, Math.min(1.48, Math.asin(Math.max(-0.98, Math.min(0.98, fdy / fr)))));
    } else {
      target = [ann.position[0], ann.position[1], ann.position[2]];
      radius = Math.max(minRadius, Math.min(maxRadius, 52));
      pitch = 0.42;
    }
    scheduleDraw();
  }
  focusSelect?.addEventListener('change', () => focusOn(focusSelect.value));
  for (const link of document.querySelectorAll<HTMLElement | SVGElement>('[data-camera-link]')) {
    const destination = config.annotations.find(a=>a.id===link.dataset.cameraLink);
    if (!destination) continue;
    link.addEventListener('click', () => {
      if (renderer) focusOn(destination.id);
      else {
        pendingFocus=destination.id;
        if (!controller) statusEl.textContent = `Selected view · ${destination.label}`;
      }
    });
  }

  cancelBtn.addEventListener('click', () => {
    controller?.abort();
  });

  unloadBtn.addEventListener('click', () => {
    unloadModel();
  });

  toolbarEl.addEventListener('click', async (event) => {
    const btn = (event.target as Element).closest<HTMLButtonElement>('[data-3d-action]');
    if (!btn) return;
    const action = btn.dataset['3dAction'];
    if (action === 'spin') {
      if (spinFrame) stopSpin();
      else {
        spinButton.setAttribute('aria-pressed', 'true');
        spinButton.textContent = 'Stop';
        lastSpin = performance.now();
        spinFrame = requestAnimationFrame(spinStep);
      }
      return;
    }
    stopSpin();
    if (action === 'left') { yaw -= 0.25; scheduleDraw(); }
    if (action === 'right') { yaw += 0.25; scheduleDraw(); }
    if (action === 'up') { pitch = Math.min(1.48, pitch + 0.16); scheduleDraw(); }
    if (action === 'down') { pitch = Math.max(0.12, pitch - 0.16); scheduleDraw(); }
    if (action === 'in') { radius = Math.max(minRadius, radius * 0.8); scheduleDraw(); }
    if (action === 'out') { radius = Math.min(maxRadius, radius * 1.25); scheduleDraw(); }
    if (action === 'reset') { resetCamera(); }
    if (action === 'labels') {
      showLabels = !showLabels;
      if (labelsBtn) labelsBtn.textContent = showLabels ? 'Hide labels' : 'Show labels';
      scheduleDraw();
    }
    if (action === 'fullscreen') {
      try {
        if (document.fullscreenElement === root) await document.exitFullscreen();
        else await root.requestFullscreen();
      } catch {
        statusEl.textContent = 'Full screen unavailable in this browser.';
      }
      scheduleDraw();
    }
  });

  stageEl.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); yaw -= 0.18; scheduleDraw(); }
    if (event.key === 'ArrowRight') { event.preventDefault(); yaw += 0.18; scheduleDraw(); }
    if (event.key === 'ArrowUp') { event.preventDefault(); pitch = Math.min(1.48, pitch + 0.12); scheduleDraw(); }
    if (event.key === 'ArrowDown') { event.preventDefault(); pitch = Math.max(0.12, pitch - 0.12); scheduleDraw(); }
    if (event.key === '+' || event.key === '=') { event.preventDefault(); radius = Math.max(minRadius, radius * 0.82); scheduleDraw(); }
    if (event.key === '-') { event.preventDefault(); radius = Math.min(maxRadius, radius * 1.22); scheduleDraw(); }
    if (event.key === 'r' || event.key === 'R') { event.preventDefault(); resetCamera(); }
    if (event.key === 'l' || event.key === 'L') {
      event.preventDefault();
      showLabels = !showLabels;
      if (labelsBtn) labelsBtn.textContent = showLabels ? 'Hide labels' : 'Show labels';
      scheduleDraw();
    }
  });

  let dragging = false;
  let panning = false;
  let lastX = 0, lastY = 0;
  stageEl.addEventListener('pointerdown', (event) => {
    if ((event.target as Element)?.closest('.site-3d-pin')) return;
    dragging = true;
    panning = event.button === 2 || event.shiftKey;
    lastX = event.clientX;
    lastY = event.clientY;
    stageEl.setPointerCapture(event.pointerId);
  });
  stageEl.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    const dxPx = event.clientX - lastX;
    const dyPx = event.clientY - lastY;
    lastX = event.clientX;
    lastY = event.clientY;
    if (panning) {
      const scale = radius * 0.0022;
      const rightX = Math.cos(yaw), rightZ = -Math.sin(yaw);
      const fwdX = -Math.sin(yaw), fwdZ = -Math.cos(yaw);
      target[0] -= (dxPx * rightX - dyPx * fwdX) * scale;
      target[2] -= (dxPx * rightZ - dyPx * fwdZ) * scale;
    } else {
      yaw -= dxPx * 0.0048;
      pitch = Math.max(0.1, Math.min(1.48, pitch + dyPx * 0.0048));
    }
    scheduleDraw();
  });
  const endDrag = () => { dragging = false; panning = false; };
  stageEl.addEventListener('pointerup', endDrag);
  stageEl.addEventListener('pointercancel', endDrag);
  stageEl.addEventListener('lostpointercapture', endDrag);
  stageEl.addEventListener('contextmenu', (event) => event.preventDefault());
  stageEl.addEventListener('wheel', (event) => {
    event.preventDefault();
    stopSpin();
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 400 : 1;
    const factor = Math.exp(Math.max(-.25, Math.min(.25, event.deltaY*unit*.0013)));
    radius = Math.max(minRadius, Math.min(maxRadius, radius * factor));
    scheduleDraw();
  }, { passive: false });

  window.addEventListener('resize', scheduleDraw);
  document.addEventListener('fullscreenchange', scheduleDraw);
}

hydrateGuideReturnLinks();
for (const viewer of document.querySelectorAll<HTMLElement>('[data-site-3d]')) {
  mount3DViewer(viewer);
}
