const X0 = -4600, Z0 = -4100, TILE = 400;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const key = (x, z) => `${x}:${z}`;

export async function loadRoads(onProgress = () => {}) {
  const metaResponse = await fetch('/miami-world/roads-meta.json?v=552');
  if (!metaResponse.ok) throw new Error('Miami road index unavailable');
  const meta = await metaResponse.json();
  const parts = await Promise.all(Array.from({length:meta.parts},async(_,i)=>{
    const response = await fetch(`/miami-world/roads-${String(i).padStart(2, '0')}.bin?v=552`);
    if (!response.ok) throw new Error(`Road data ${i + 1}/${meta.parts} unavailable`);
    const part=await response.arrayBuffer();
    onProgress((i + 1) / meta.parts);
    return part;
  }));
  const text = await new Response(new Blob(parts).stream().pipeThrough(new DecompressionStream('gzip'))).text();
  const data = JSON.parse(text);
  return new MiamiRoads(data.names, data.roads, meta);
}

function surfaceTexture(T, kind) {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 128;
  const context = canvas.getContext('2d'), data = context.createImageData(128, 128);
  let seed = kind === 'asphalt' ? 91672 : 33821;
  for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const noise = seed / 4294967296, k = (y * 128 + x) * 4;
    const joint = kind === 'walk' && (x % 32 < 2 || y % 32 < 2);
    const gray = kind === 'asphalt' ? 158 + noise * 38 : joint ? 174 + noise * 14 : 218 + noise * 20;
    data.data[k] = gray; data.data[k + 1] = gray; data.data[k + 2] = kind === 'asphalt' ? gray - 2 : gray - 7;
    data.data[k + 3] = 255;
  }
  context.putImageData(data, 0, 0);
  const texture = new T.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

class StripBuilder {
  constructor() { this.positions = []; this.uvs = []; this.colors = []; }
  quad(a, b, c, d, color, v0 = 0, v1 = 1) {
    const vertices = [a, b, c, b, d, c];
    const uv = [0,v0,1,v0,0,v1,1,v0,1,v1,0,v1];
    for (const p of vertices) { this.positions.push(...p); this.colors.push(...color); }
    this.uvs.push(...uv);
  }
  triangle(a,b,c,color){
    for(const p of [a,b,c]){this.positions.push(...p);this.colors.push(...color);}
    this.uvs.push(0,0,1,0,1,1);
  }
  mesh(T, material) {
    if (!this.positions.length) return null;
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(this.positions, 3));
    geometry.setAttribute('normal', new T.Float32BufferAttribute(Array(this.positions.length / 3).fill([0,1,0]).flat(), 3));
    geometry.setAttribute('uv', new T.Float32BufferAttribute(this.uvs, 2));
    geometry.setAttribute('color', new T.Float32BufferAttribute(this.colors, 3));
    const mesh = new T.Mesh(geometry, material);
    mesh.frustumCulled = true;
    return mesh;
  }
}

export class MiamiRoads {
  constructor(names, roads, meta) {
    this.names = names; this.roads = roads; this.meta = meta;
    this.tiles = new Map(); this.segments = [];
    const endpoints=new Map(),pointKey=(x,z)=>`${Math.round(x/3)}:${Math.round(z/3)}`;
    for(const road of roads){const c=road[2];for(const [x,z] of [[c[0],c[1]],[c[c.length-2],c[c.length-1]]]){const k=pointKey(x,z),entry=endpoints.get(k)||{x,z,count:0,width:0};entry.count++;entry.width=Math.max(entry.width,road[1]);endpoints.set(k,entry);}}
    this.junctions=new Map();
    for(const entry of endpoints.values())if(entry.count>=3){
      const tx=clamp(Math.floor((entry.x-X0)/TILE),0,22),tz=clamp(Math.floor((entry.z-Z0)/TILE),0,20),k=key(tx,tz);
      if(!this.junctions.has(k))this.junctions.set(k,[]);
      this.junctions.get(k).push(entry);
    }
    for (let roadId = 0; roadId < roads.length; roadId++) {
      const [nameId, width, coordinates] = roads[roadId];
      for (let j = 0; j < coordinates.length - 2; j += 2) {
        const ax = coordinates[j], az = coordinates[j + 1], bx = coordinates[j + 2], bz = coordinates[j + 3];
        const length = Math.hypot(bx - ax, bz - az);
        if (length < 1) continue;
        const segment = { ax, az, bx, bz, length, width, nameId, roadId,
          junctionA:j===0&&(endpoints.get(pointKey(ax,az))?.count||0)>=3,
          junctionB:j===coordinates.length-4&&(endpoints.get(pointKey(bx,bz))?.count||0)>=3 };
        const index = this.segments.push(segment) - 1;
        const tx = clamp(Math.floor(((ax + bx) / 2 - X0) / TILE), 0, 22);
        const tz = clamp(Math.floor(((az + bz) / 2 - Z0) / TILE), 0, 20);
        const tile = key(tx, tz);
        if (!this.tiles.has(tile)) this.tiles.set(tile, []);
        this.tiles.get(tile).push(index);
      }
    }
  }
  material(T) {
    if (this.materials) return this.materials;
    this.materials = {
      asphalt: new T.MeshStandardMaterial({ map: surfaceTexture(T, 'asphalt'), vertexColors: true, roughness: .96, side: T.DoubleSide }),
      walk: new T.MeshStandardMaterial({ map: surfaceTexture(T, 'walk'), vertexColors: true, roughness: .94, side: T.DoubleSide }),
      markings: new T.MeshStandardMaterial({ color: 0xf2edda, roughness: .8, side: T.DoubleSide }),
    };
    return this.materials;
  }
  tile(T, terrain, tx, tz) {
    const group = new T.Group(), asphalt = new StripBuilder(), walk = new StripBuilder(), markings = new StripBuilder(),rails=new StripBuilder();
    const list = this.tiles.get(key(tx, tz)) || [];
    for (const index of list) {
      const s = this.segments[index], count = Math.ceil(s.length / 12);
      const nx = -(s.bz - s.az) / s.length, nz = (s.bx - s.ax) / s.length;
      for (let i = 0; i < count; i++) {
        const t0 = i / count, t1 = (i + 1) / count;
        const x0 = s.ax + (s.bx - s.ax) * t0, z0 = s.az + (s.bz - s.az) * t0;
        const x1 = s.ax + (s.bx - s.ax) * t1, z1 = s.az + (s.bz - s.az) * t1;
        const y0 = terrain.roadHeight(x0, z0), y1 = terrain.roadHeight(x1, z1);
        const at = (x,y,z,o) => [x + nx*o, y, z + nz*o];
        const half = s.width / 2, color = [.31, .34, .35];
        asphalt.quad(at(x0,y0,z0,-half), at(x0,y0,z0,half), at(x1,y1,z1,-half), at(x1,y1,z1,half), color, t0*s.length/8, t1*s.length/8);
        const land0 = terrain.gap(x0,z0) >= 0, land1 = terrain.gap(x1,z1) >= 0;
        if (land0 && land1 && !(s.junctionA&&t0*s.length<8) && !(s.junctionB&&(1-t1)*s.length<8)) {
          for (const side of [-1, 1]) {
            const inner = side * (half + .15), outer = side * (half + 2.25);
            const walkY0 = y0 + .1;
            const walkY1 = y1 + .1;
            walk.quad(at(x0,walkY0,z0,inner), at(x0,walkY0,z0,outer), at(x1,walkY1,z1,inner), at(x1,walkY1,z1,outer), [.84,.83,.78], t0*s.length/3, t1*s.length/3);
            markings.quad(at(x0,y0+.018,z0,side*(half-.45)), at(x0,y0+.018,z0,side*(half-.31)), at(x1,y1+.018,z1,side*(half-.45)), at(x1,y1+.018,z1,side*(half-.31)), [.8,.79,.74]);
          }
        }
        if(!land0||!land1)for(const side of [-1,1]){
          const o=side*(half+.18);
          rails.quad(at(x0,y0+.28,z0,o),at(x0,y0+.75,z0,o),at(x1,y1+.28,z1,o),at(x1,y1+.75,z1,o),[.69,.74,.73]);
        }
        const stripeLength = s.length / count;
        if (Math.floor((i * stripeLength) / 11) % 2 === 0 && s.length > 25) {
          markings.quad(at(x0,y0+.025,z0,-.055), at(x0,y0+.025,z0,.055), at(x1,y1+.025,z1,-.055), at(x1,y1+.025,z1,.055), [.88,.86,.74]);
        }
      }
    }
    for(const junction of this.junctions.get(key(tx,tz))||[]){
      const inner=junction.width/2+.35,outer=inner+2.25,cx=junction.x,cz=junction.z,color=[.31,.34,.35],walkColor=[.84,.83,.78];
      const asphaltPoint=(x,z)=>[x,terrain.roadHeight(x,z)+.025,z],walkPoint=(x,z)=>[x,terrain.roadHeight(x,z)+.1,z];
      const square=(builder,r,level,color)=>builder.quad(level(cx-r,cz-r),level(cx-r,cz+r),level(cx+r,cz-r),level(cx+r,cz+r),color);
      const corner=(x0,z0,x1,z1)=>walk.quad(walkPoint(cx+x0,cz+z0),walkPoint(cx+x0,cz+z1),walkPoint(cx+x1,cz+z0),walkPoint(cx+x1,cz+z1),walkColor);
      square(asphalt,inner,asphaltPoint,color);
      corner(-outer,-outer,-inner,-inner);corner(inner,-outer,outer,-inner);
      corner(-outer,inner,-inner,outer);corner(inner,inner,outer,outer);
    }
    const materials = this.material(T);
    for (const [builder, material] of [[asphalt,materials.asphalt],[walk,materials.walk],[markings,materials.markings],[rails,materials.markings]]) {
      const mesh = builder.mesh(T, material);
      if (mesh) group.add(mesh);
    }
    return group;
  }
  nearest(x, z, radius = 400) {
    let result = null, distance = radius;
    const tx = Math.floor((x - X0) / TILE), tz = Math.floor((z - Z0) / TILE);
    for (let dz=-1; dz<=1; dz++) for (let dx=-1; dx<=1; dx++) for (const index of this.tiles.get(key(tx+dx,tz+dz)) || []) {
      const s = this.segments[index], vx=s.bx-s.ax, vz=s.bz-s.az;
      const t=clamp(((x-s.ax)*vx+(z-s.az)*vz)/(s.length*s.length),0,1);
      const px=s.ax+vx*t, pz=s.az+vz*t, d=Math.hypot(x-px,z-pz);
      if (d<distance) { distance=d; result={ x:px,z:pz,heading:Math.atan2(vx,vz),name:this.names[s.nameId],distance:d }; }
    }
    return result;
  }
  nearby(x,z,radius=1000) {
    const tx0=Math.floor((x-radius-X0)/TILE),tx1=Math.floor((x+radius-X0)/TILE);
    const tz0=Math.floor((z-radius-Z0)/TILE),tz1=Math.floor((z+radius-Z0)/TILE);
    const result=[];
    for(let tz=tz0;tz<=tz1;tz++)for(let tx=tx0;tx<=tx1;tx++)for(const index of this.tiles.get(key(tx,tz))||[])result.push(this.segments[index]);
    return result;
  }
}
