const SIZE = 921 * 821;
const X0 = -4600, Z0 = -4100;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export async function loadTerrain(onProgress = () => {}) {
  const parts = await Promise.all(Array.from({length:22},async(_,i)=>{
    const name = `/runtime/miami-dem-2021.part-${String(i).padStart(2, '0')}.bin?v=552`;
    const response = await fetch(name);
    if (!response.ok) throw new Error(`Terrain data ${i + 1}/22 unavailable`);
    const part=await response.arrayBuffer();
    onProgress((i + 1) / 22);
    return part;
  }));
  const bitmap = await createImageBitmap(new Blob(parts, { type: 'image/png' }));
  if (bitmap.width !== 921 || bitmap.height !== 821) throw new Error('Invalid Miami terrain grid');
  const canvas = document.createElement('canvas');
  canvas.width = bitmap.width; canvas.height = bitmap.height;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  context.drawImage(bitmap, 0, 0);
  bitmap.close?.();
  const pixels = context.getImageData(0, 0, 921, 821).data;
  const heights = new Float32Array(SIZE), shores = new Float32Array(SIZE);
  for (let i = 0; i < SIZE; i++) {
    const k = i * 4, encoded = pixels[k] * 256 + pixels[k + 1];
    heights[i] = -6 + encoded / 65535 * 34;
    const shore = pixels[k + 2];
    shores[i] = shore & 128 ? shore & 127 : -Math.max(.1, shore & 127);
  }
  return new MiamiTerrain(heights, shores);
}

export class MiamiTerrain {
  constructor(heights, shores) {
    this.heights = heights;
    this.shores = shores;
    this.tiles = new Map();
  }
  read(grid, x, z) {
    const gx = clamp((x - X0) / 10, 0, 919.999), gz = clamp((z - Z0) / 10, 0, 819.999);
    const ix = Math.floor(gx), iz = Math.floor(gz), u = gx - ix, v = gz - iz, k = iz * 921 + ix;
    const a = grid[k], b = grid[k + 1], c = grid[k + 921], d = grid[k + 922];
    return a * (1-u)*(1-v) + b*u*(1-v) + c*(1-u)*v + d*u*v;
  }
  gap(x, z) { return this.read(this.shores, x, z); }
  height(x, z) { return Math.max(.16, this.read(this.heights, x, z)); }
  surface(x, z) { return this.gap(x, z) < 0 ? -2.4 : this.height(x, z); }
  roadHeight(x, z) {
    // Keep streets attached to Miami's low, measured ground. Water crossings
    // use a low causeway deck instead of the old, visibly floating 2.5 m slab.
    return this.gap(x, z) < 0 ? .78 : this.height(x, z) + .07;
  }
  color(x, z) {
    const gap = this.gap(x, z), h = this.height(x, z);
    if (gap < 0) return [0.14, .33, .4];
    const v = Math.sin(x * .013 + z * .017) * .035 + Math.sin(z * .029 - x * .023) * .025;
    if (x > 2500 && gap < 80) {
      const t = clamp(gap / 80, 0, 1);
      return [.64 - .33*t + v, .51 - .21*t + v, .31 - .21*t + v];
    }
    const wet = gap < 35 ? .09 : 0;
    return [.13 + .007*h + v-wet, .23 + .008*h + v, .11 + .004*h + v-wet];
  }
  tile(T, tx, tz, tileSize = 400) {
    const x0 = X0 + tx * tileSize, z0 = Z0 + tz * tileSize;
    const x1 = Math.min(4600, x0 + tileSize), z1 = Math.min(4100, z0 + tileSize);
    const nx = Math.max(1, Math.round((x1 - x0) / 20)), nz = Math.max(1, Math.round((z1 - z0) / 20));
    const positions = [], colors = [], indices = [];
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
      const x = x0 + (x1 - x0) * i / nx, z = z0 + (z1 - z0) * j / nz;
      positions.push(x, this.surface(x, z), z);
      colors.push(...this.color(x, z));
    }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    geometry.setIndex(indices); geometry.computeVertexNormals();
    return new T.Mesh(geometry, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: T.DoubleSide }));
  }
}
