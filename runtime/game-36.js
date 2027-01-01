// Fictional terrain materials for Alder Reach.
// The existing map, road graph, vehicle controls, accounts and gameplay stay in place.
const fictionalSurfaceTexture551 = (() => {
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
    const value = Math.max(220, Math.min(255, 239 + broad * 5.2 + fine * 3.1 + (random - .5) * 8.2));
    const i = (y * 256 + x) * 4;
    image.data[i] = value; image.data[i + 1] = Math.min(255, value + 1); image.data[i + 2] = Math.max(0, value - 3); image.data[i + 3] = 255;
  }
  ctx.putImageData(image, 0, 0);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace; texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); texture.needsUpdate = true;
  return texture;
})();

function fictionalSurfaceColor551(x,z,elevation,original) {
  const gap=waterGap(x,z),h=Number.isFinite(elevation)?elevation:fictionalTerrainHeight543(x,z);
  let ground=new T.Color(0x87956d);
  if(gap<0)ground.set(gap< -28?0x536b70:0x6b8980);
  else {
    const forest=fictionalForestStrength543(x,z),ridge=fictionalRangeStrength543(x,z);
    ground.lerp(new T.Color(0x58744f),Math.min(.62,forest*.52));
    ground.lerp(new T.Color(0x878980),smooth((h-58)/105)*(.30+ridge*.24));
    ground.lerp(new T.Color(0xb8bdb1),smooth((h-175)/70)*.46);
    ground.lerp(new T.Color(0xbcae88),(1-smooth(gap/42))*.22);
  }
  const broad=.5+.5*Math.sin(x*.0027+z*.0019+Math.sin(z*.0011))*Math.cos(z*.0023-x*.0013);
  const patches=.5+.5*Math.sin(x*.014+z*.009)*Math.cos(z*.012-x*.006);
  return original.clone().lerp(ground.multiplyScalar(.96+broad*.045+patches*.022),gap<0?.12:.34);
}

for(const entry of terrainChunkMeshes) {
  const geometry=entry.mesh.geometry,positions=geometry.attributes.position,colors=geometry.attributes.color;
  if(!positions||!colors)continue;
  const original=new T.Color();
  for(let i=0;i<positions.count;i++){
    const x=positions.getX(i),z=positions.getZ(i),h=fictionalTerrainHeight543(x,z);
    original.fromBufferAttribute(colors,i);
    const color=fictionalSurfaceColor551(x,z,h,original);colors.setXYZ(i,color.r,color.g,color.b);
  }
  colors.needsUpdate=true;
}

miamiPrepareWorld535=function(){
  if(miamiPrepareWorld535.ready)return;
  miamiPrepareWorld535.ready=true;scene.background=new T.Color(0xc5d8dc);
  terrainMaterial.map=fictionalSurfaceTexture551;terrainMaterial.bumpMap=fictionalSurfaceTexture551;
  terrainMaterial.bumpScale=.065;terrainMaterial.roughness=.96;terrainMaterial.envMapIntensity=.08;
  terrainMaterial.vertexColors=true;terrainMaterial.needsUpdate=true;miamiBuildRiverSurfaces535();
};

for(const [key,material] of architectureMaterials){
  const kind=key.slice(key.indexOf(':')+1);
  if(kind==='plaster'){material.roughness=.91;material.bumpScale=.055;}
  else if(kind==='brick'||kind==='stone'){material.roughness=.9;material.bumpScale=.11;}
  else if(kind==='roof'){material.roughness=.87;material.bumpScale=.075;}
  material.needsUpdate=true;
}

const fictionalSeaMesh551=scene.children.find(object=>object.userData?.metroStormSea401);
if(fictionalSeaMesh551?.material?.onBeforeCompile){
  const seaMaterial=fictionalSeaMesh551.material,originalCompile=seaMaterial.onBeforeCompile;
  seaMaterial.onBeforeCompile=(shader,activeRenderer)=>{
    originalCompile(shader,activeRenderer);
    shader.fragmentShader=shader.fragmentShader
      .replace('diffuseColor.rgb*=.87+.19*waves473;','diffuseColor.rgb*=.82+.12*waves473;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.055,.24,.28),.25);')
      .replace('fres473*.58','fres473*.32');
  };
  seaMaterial.customProgramCacheKey=()=> 'fictional-coastal-ocean-v551';
  seaMaterial.roughness=.22;seaMaterial.envMapIntensity=.55;seaMaterial.needsUpdate=true;
}

window.metroFictionalSurface551={
  terrain:'Alder Reach: fictional mountain ridge, green valleys, forest belts and shoreline',
  water:'shared fictional rivers, lakes and animated coastal water',
  roads:'existing connected road graph and grades fitted to the new terrain',
  buildings:'existing footprints and meshes retained; façade materials refined'
};
