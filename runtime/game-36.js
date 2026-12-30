// Miami 551: a restrained surface-detail pass over the existing game world.
// Road, parcel, vehicle, phone and gameplay positions remain owned by the original game.
const miamiSurfaceTexture551 = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(256, 256);
  let seed = 550551;
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const random = seed / 4294967296;
    const broad = Math.sin(x * .052 + y * .031) * Math.cos(y * .047 - x * .018);
    const fine = Math.sin(x * .43 + y * .17) * Math.sin(y * .31 - x * .23);
    const value = Math.max(238, Math.min(255, 249 + broad * 2.2 + fine * 1.7 + (random - .5) * 4.2));
    const i = (y * 256 + x) * 4;
    image.data[i] = value;
    image.data[i + 1] = Math.min(255, value + 1);
    image.data[i + 2] = Math.max(0, value - 2);
    image.data[i + 3] = 255;
  }
  ctx.putImageData(image, 0, 0);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  texture.needsUpdate = true;
  return texture;
})();

function miamiSurfaceColor551(x, z, elevation, original) {
  const gap = waterGap(x, z);
  const h = Number.isFinite(elevation) ? elevation : 1.5;
  let ground = new T.Color(0x89946f);
  if (gap < 0) {
    ground.set(gap < -28 ? 0x526a70 : 0x66847f);
  } else {
    const beach = x > 1750 && gap < 68 && h < 3.7;
    if (beach) ground.set(0xd8c49d);
    else {
      const westWetland = smooth((-x - 1650) / 1250) * smooth((4.1 - h) / 3.8);
      const bayEdge = smooth((42 - gap) / 42) * smooth((3.8 - h) / 3.6);
      ground.lerp(new T.Color(0x647d5d), westWetland * .48);
      ground.lerp(new T.Color(0x748977), bayEdge * .30);
      ground.lerp(new T.Color(0x9b967b), smooth((h - 5.2) / 4.4) * .32);
    }
  }
  const broad = .5 + .5 * Math.sin(x * .0027 + z * .0019 + Math.sin(z * .0011)) * Math.cos(z * .0023 - x * .0013);
  const patches = .5 + .5 * Math.sin(x * .014 + z * .009) * Math.cos(z * .012 - x * .006);
  const variation = .955 + broad * .045 + patches * .022;
  ground.multiplyScalar(variation);
  return original.clone().lerp(ground, gap < 0 ? .12 : .30);
}

// Give the existing DEM terrain a little readable soil, limestone and grass texture.
// Its measured elevations, coastline and shoreline geometry are untouched.
for (const entry of terrainChunkMeshes) {
  const geometry = entry.mesh.geometry;
  const positions = geometry.attributes.position;
  const colors = geometry.attributes.color;
  if (!positions || !colors) continue;
  const original = new T.Color();
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i), z = positions.getZ(i);
    const h = miamiSampleHeight536(x, z);
    original.fromBufferAttribute(colors, i);
    const color = miamiSurfaceColor551(x, z, h, original);
    colors.setXYZ(i, color.r, color.g, color.b);
  }
  colors.needsUpdate = true;
}

// Keep the original Miami water shader and restore fine terrain detail to its land mesh.
miamiPrepareWorld535 = function () {
  if (miamiPrepareWorld535.ready) return;
  miamiPrepareWorld535.ready = true;
  scene.background = new T.Color(0xcbe1ea);
  terrainMaterial.map = miamiSurfaceTexture551;
  terrainMaterial.bumpMap = miamiSurfaceTexture551;
  terrainMaterial.bumpScale = .065;
  terrainMaterial.roughness = .96;
  terrainMaterial.envMapIntensity = .08;
  terrainMaterial.vertexColors = true;
  terrainMaterial.needsUpdate = true;
  miamiBuildRiverSurfaces535();
};

// Refine only the existing façade materials; all building meshes and footprints stay put.
for (const [key, material] of architectureMaterials) {
  const kind = key.slice(key.indexOf(':') + 1);
  if (kind === 'plaster') {
    material.roughness = .91;
    material.bumpScale = .055;
  } else if (kind === 'brick' || kind === 'stone') {
    material.roughness = .9;
    material.bumpScale = .11;
  } else if (kind === 'roof') {
    material.roughness = .87;
    material.bumpScale = .075;
  }
  material.needsUpdate = true;
}

// Keep the animated Biscayne water, while calming its overly bright horizon reflection.
const miamiSeaMesh551 = scene.children.find(object => object.userData?.metroStormSea401);
if (miamiSeaMesh551?.material?.onBeforeCompile) {
  const seaMaterial = miamiSeaMesh551.material;
  const originalCompile = seaMaterial.onBeforeCompile;
  seaMaterial.onBeforeCompile = (shader, activeRenderer) => {
    originalCompile(shader, activeRenderer);
    shader.fragmentShader = shader.fragmentShader
      .replace('diffuseColor.rgb*=.87+.19*waves473;', 'diffuseColor.rgb*=.82+.12*waves473;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.055,.24,.28),.25);')
      .replace('fres473*.58', 'fres473*.32');
  };
  seaMaterial.customProgramCacheKey = () => 'coastal-ocean-v551';
  seaMaterial.roughness = .22;
  seaMaterial.envMapIntensity = .55;
  seaMaterial.needsUpdate = true;
}

window.metroMiamiSurface551 = {
  terrain: 'Miami-Dade DEM elevations and coast retained; natural surface texture refined',
  water: 'animated Biscayne water retained; horizon reflection balanced',
  roads: 'existing road network and grades retained',
  buildings: 'existing footprints and meshes retained; façade materials refined'
};
