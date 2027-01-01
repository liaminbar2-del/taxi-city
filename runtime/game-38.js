
// Miami compact world finish: visible waterways and an explicit vehicle inventory.
const miamiRiverMaterials573={
 outer:new T.MeshStandardMaterial({color:0x315f70,roughness:.36,metalness:.04,transparent:true,opacity:.82,depthWrite:false,side:T.DoubleSide}),
 water:new T.MeshStandardMaterial({color:0x52a8b7,roughness:.24,metalness:.06,transparent:true,opacity:.96,depthWrite:false,side:T.DoubleSide})
};
const miamiRiverGroup573=new T.Group();miamiRiverGroup573.name='Miami river channels';scene.add(miamiRiverGroup573);
function miamiRiverRibbon573(river,width,material,y){
 const curve=new T.CatmullRomCurve3(river.points.map(([x,z])=>new T.Vector3(x,y,z)),false,'centripetal');
 const points=curve.getPoints(Math.max(100,river.points.length*24)),positions=[],indices=[];
 for(let i=0;i<points.length;i++){const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz)||1,nx=-dz/len,nz=dx/len,p=points[i];positions.push(p.x+nx*width*.5,y,p.z+nz*width*.5,p.x-nx*width*.5,y,p.z-nz*width*.5);if(i){const k=i*2;indices.push(k-2,k-1,k,k-1,k+1,k);}}
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));geometry.setIndex(indices);geometry.computeVertexNormals();const mesh=new T.Mesh(geometry,material);mesh.renderOrder=4;mesh.frustumCulled=false;miamiRiverGroup573.add(mesh);
}
for(const river of fictionalRivers543){miamiRiverRibbon573(river,river.width*1.16,miamiRiverMaterials573.outer,-1.56);miamiRiverRibbon573(river,river.width*.82,miamiRiverMaterials573.water,-1.49);}
const paintTerrainLayerMiami573=paintTerrainLayer;
paintTerrainLayer=function(){
 paintTerrainLayerMiami573();
 mc.save();mc.lineCap='round';mc.lineJoin='round';
 for(const river of fictionalRivers543){const draw=(color,width)=>{mc.beginPath();river.points.forEach(([x,z],i)=>i?mc.lineTo((x+4600)*MAP_SCALE,(z+4100)*MAP_SCALE):mc.moveTo((x+4600)*MAP_SCALE,(z+4100)*MAP_SCALE));mc.strokeStyle=color;mc.lineWidth=width*MAP_SCALE;mc.stroke();};draw('#315f70',river.width*1.20);draw('#52a8b7',river.width*.82);}
 mc.restore();
};
metroMapBase433=null;metroMapLand433=null;metroMapRoads433=null;
try{paintMap();drawWorldMap();}catch(error){console.warn('Miami river map refresh skipped',error);}
window.metroVehicleCatalog573={
 carsOnRoad:roadCarCatalog.length,carsForSale:fleet.filter(v=>!v.service&&v.price>0).length,
 busesOnRoad:5,busesForSale:busFleet.filter(v=>v.price>0).length,
 trucksOnRoad:3,trucksForSale:0,playerCar:vehicle.name,playerCarColor:vehicle.color
};
window.metroFictionalWorld553={name:'Miami coastal metro',landScale:window.metroMiamiCompactWorld573?.scale??.78,terrain:'low coastal plain with beach, bay, lakes and three visible rivers',largeCities:2,cities:9,villages:12,roads:window.metroMiamiRoads549,settlements:window.metroMiamiNeighborhoods555,buildings:window.metroMiamiDevelopment553,vehicles:window.metroVehicleCatalog573};
console.info('Miami compact world',window.metroFictionalWorld553);
