// Miami 553: refine the original world in place without changing roads, controls or missions.
const miamiGroundScratch553=new T.Color();
const miamiGroundLawn553=new T.Color(0x89846d);
const miamiGroundSand553=new T.Color(0xdcc9a7);
const miamiGroundLimestone553=new T.Color(0xbfb5a2);
function miamiGroundColor553(x,z,h,original){
 const gap=waterGap(x,z);if(gap<0)return original;
 const atlanticReach=smooth((x-930)/360),isBeach=atlanticReach*(1-smooth(gap/92))*smooth((5.6-h)/5.6),shore=1-smooth(gap/62);
 const color=miamiGroundScratch553.setHex(0xb5aa96);
 const wide=.5+.5*Math.sin(x*.0026+z*.0021+Math.sin(z*.0014))*Math.cos(z*.0023-x*.0015);
 const blocks=.5+.5*Math.sin(x*.012+z*.009)*Math.cos(z*.011-x*.007);
 const lowland=smooth((-x-980)/1050)*smooth((5.8-h)/10),vegetation=.045+lowland*.105+blocks*.035+(wide-.5)*.025;
 color.lerp(miamiGroundLawn553,vegetation);
 color.lerp(miamiGroundLimestone553,smooth((h-2.5)/15)*.055);
 color.lerp(miamiGroundSand553,Math.max(isBeach*.94,shore*.12));
 color.multiplyScalar(.955+wide*.055+blocks*.022);
 return color.lerp(original,.035);
}

// The Miami-Dade elevation surface remains intact; only the land-cover palette changes.
for(const entry of terrainChunkMeshes){
 const geometry=entry.mesh.geometry,positions=geometry.attributes.position,colors=geometry.attributes.color;
 if(!positions||!colors)continue;
 const original=new T.Color();
 for(let i=0;i<positions.count;i++){
  const x=positions.getX(i),z=positions.getZ(i),h=miamiSampleHeight536(x,z);
  original.fromBufferAttribute(colors,i);
  const color=miamiGroundColor553(x,z,h,original);
  colors.setXYZ(i,color.r,color.g,color.b);
 }
 colors.needsUpdate=true;
}
terrainMaterial.needsUpdate=true;

// Remove the old fictional jungle canopy from the map layer and redraw the existing city map.
metroJungleMapTrees433=[];
metroMapBase433=null;metroMapLand433=null;metroMapRoads433=null;
try{paintMap();drawWorldMap();}catch(error){console.warn('Miami map refresh skipped',error);}

// Traffic already uses the full 35-shape car catalog. Keep those models and refine their paint response.
for(const material of trafficPaints.values()){
 material.clearcoat=Math.max(material.clearcoat||0,.94);
 material.clearcoatRoughness=Math.min(material.clearcoatRoughness||.24,.20);
 material.envMapIntensity=Math.max(material.envMapIntensity||0,1.02);
 material.needsUpdate=true;
}
if(streetLampMaterial){streetLampMaterial.metalness=.22;streetLampMaterial.roughness=.38;streetLampMaterial.needsUpdate=true;}
if(signalHoodMat){signalHoodMat.metalness=.16;signalHoodMat.roughness=.72;signalHoodMat.needsUpdate=true;}
if(humanMaterial){humanMaterial.roughness=.78;humanMaterial.envMapIntensity=.19;humanMaterial.needsUpdate=true;}

// Replace the placeholder bicycle blocks with a compact city-bike and articulated rider model.
function metroUpgradeBicycle553(record,index){
 const group=record.g;
 for(const child of [...group.children]){child.traverse?.(object=>object.geometry?.dispose?.());}
 group.clear();
 const frameColors=[0x2f777a,0x527f55,0xb45e3f,0x4e6482,0x92733f,0x5d7771,0x35566b,0xa77a45];
 const frame=new T.MeshStandardMaterial({color:frameColors[index%frameColors.length],metalness:.48,roughness:.42});
 const rubber=new T.MeshStandardMaterial({color:0x1d2225,roughness:.94});
 const metal=new T.MeshStandardMaterial({color:0x899398,metalness:.78,roughness:.34});
 const darkMetal=new T.MeshStandardMaterial({color:0x343b3e,metalness:.58,roughness:.46});
 const cloth=new T.MeshStandardMaterial({color:[0x285d72,0x586a46,0x8b493e,0x343e52,0xa37b39,0x477366,0x5b5049,0x39735e][index%8],roughness:.88});
 const pants=new T.MeshStandardMaterial({color:[0x29333b,0x353d3a,0x3d3333,0x303641,0x49413a,0x303b3d,0x3c3c3b,0x303c33][index%8],roughness:.93});
 const skin=new T.MeshStandardMaterial({color:[0xc68e70,0xd2a17d,0xa96f54,0xe0b18c][index%4],roughness:.88});
 const helmet=new T.MeshStandardMaterial({color:[0xe6bd4c,0x3f6974,0xd5d8d1,0x8e4d43][index%4],metalness:.05,roughness:.48});
 const rod=(a,b,r,material,radial=8)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),delta=B.clone().sub(A),mesh=new T.Mesh(new T.CylinderGeometry(r,r,delta.length(),radial),material);mesh.position.copy(A).add(B).multiplyScalar(.5);mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());group.add(mesh);return mesh;};
 const wheelZ=[-.70,.70],wheelGeo=new T.TorusGeometry(.34,.026,10,36);
 for(const z of wheelZ){
  const tire=new T.Mesh(wheelGeo,rubber);tire.rotation.y=Math.PI/2;tire.position.set(0,.36,z);group.add(tire);
  for(const side of [-1,1]){
   const x=side*.035,hub=new T.Mesh(new T.CylinderGeometry(.045,.045,.12,12),metal);hub.rotation.z=Math.PI/2;hub.position.set(x,.36,z);group.add(hub);
   for(let spoke=0;spoke<12;spoke++){let a=spoke*Math.PI/6;rod([x,.36,z],[x,.36+Math.sin(a)*.315,z+Math.cos(a)*.315],.006,metal,5);}
  }
 }
 const rear=[0,.36,.70],front=[0,.36,-.70],crank=[0,.48,0],seat=[0,.91,.22],stem=[0,.94,-.46];
 for(const [a,b,r] of [[rear,crank,.027],[crank,front,.027],[front,seat,.026],[seat,rear,.026],[seat,crank,.024],[front,stem,.024]])rod(a,b,r,frame,8);
 rod([-.22,.93,-.46],[.22,.93,-.46],.022,darkMetal,8);
 rod([-.17,.79,.23],[.17,.79,.23],.035,darkMetal,8);
 rod([-.12,.48,.0],[.12,.48,.0],.045,metal,10);
 rod([-.20,.45,.02],[-.31,.45,.02],.018,darkMetal,8);rod([.20,.51,-.02],[.31,.51,-.02],.018,darkMetal,8);
 const lamp=new T.Mesh(new T.SphereGeometry(.065,12,8),new T.MeshStandardMaterial({color:0xf0ece1,emissive:0x493b25,roughness:.35}));lamp.position.set(0,.95,-.52);group.add(lamp);
 const tail=new T.Mesh(new T.BoxGeometry(.12,.10,.08),new T.MeshStandardMaterial({color:0xa83c35,emissive:0x30100d}));tail.position.set(0,.92,.32);group.add(tail);
 const torso=new T.Mesh(new T.CapsuleGeometry(.16,.38,5,10),cloth);torso.position.set(0,1.17,-.08);torso.rotation.x=-.18;group.add(torso);
 const neck=new T.Mesh(new T.CylinderGeometry(.065,.075,.12,10),skin);neck.position.set(0,1.43,-.15);group.add(neck);
 const head=new T.Mesh(new T.SphereGeometry(.145,18,14),skin);head.position.set(0,1.56,-.18);head.scale.set(.88,1.08,.92);group.add(head);
 const shell=new T.Mesh(new T.SphereGeometry(.16,18,10,0,Math.PI*2,0,Math.PI*.60),helmet);shell.position.set(0,1.64,-.19);group.add(shell);
 for(const side of [-1,1]){
  rod([side*.12,1.30,-.11],[side*.17,1.13,-.34],.052,cloth,9);
  rod([side*.17,1.13,-.34],[side*.19,.96,-.46],.042,cloth,9);
  const glove=new T.Mesh(new T.SphereGeometry(.047,8,6),darkMetal);glove.position.set(side*.19,.96,-.46);group.add(glove);
  const pedalZ=side===1?.12:-.12,pedalY=side===1?.53:.43;
  rod([side*.09,.94,.02],[side*.11,pedalY,pedalZ],.068,pants,8);
  rod([side*.11,pedalY,pedalZ],[side*.10,.23,pedalZ+.03],.055,pants,8);
  rod([side*.10,.23,pedalZ+.03],[side*.10,.19,pedalZ-.08],.05,darkMetal,8);
  const shoe=new T.Mesh(new T.BoxGeometry(.12,.075,.21),darkMetal);shoe.position.set(side*.10,.17,pedalZ-.03);group.add(shoe);
 }
 group.userData.realisticCityBike553=true;
}
for(let i=0;i<(nav306Bikes||[]).length;i++)metroUpgradeBicycle553(nav306Bikes[i],i);

let removedMiamiStatues553=0;
scene.traverse(object=>{
 const signature=[object.name,object.userData?.kind,object.userData?.type,object.userData?.name,object.userData?.landmark].filter(Boolean).join(' ').toLowerCase();
 if(/\b(statue|sculpture|monument|bust)\b/.test(signature)&&object!==scene){object.visible=false;removedMiamiStatues553++;}
});
const MIAMI_PRESENTATION_SCALE566=.78;if(coastalWorldActive){scene.scale.setScalar(MIAMI_PRESENTATION_SCALE566);scene.updateMatrixWorld(true);}window.metroMiamiWorld553={terrain:'one continuous Miami limestone palette with soft lowland, vegetation and beach transitions',phoneMap:'city view set 22% wider; neighborhood roads and existing map labels retained',gameViewScale:MIAMI_PRESENTATION_SCALE566,freeway:window.metroMiamiRoads549,buildings:window.metroMiamiDevelopment553,trafficModels:'existing 35-shape catalog retained with refined paint response',pedestrians:'existing articulated people models show high detail closer to the player',bicycles:(nav306Bikes||[]).length,decorativeStatuesHidden:removedMiamiStatues553};
console.info('Miami world refresh',window.metroMiamiWorld553);
