for(let side of [-1,1]){for(let j=0;j<Math.ceil(skiResort.w/10);j++){let len=skiResort.w/Math.ceil(skiResort.w/10),xx=skiResort.x-skiResort.w/2+(j+.5)*len,zz=skiResort.z+side*skiResort.d/2;skiFoundation(xx,zz,len+.05,.8,skiY+.15);}for(let j=0;j<Math.ceil(skiResort.d/10);j++){let len=skiResort.d/Math.ceil(skiResort.d/10),xx=skiResort.x+side*skiResort.w/2,zz=skiResort.z-skiResort.d/2+(j+.5)*len;skiFoundation(xx,zz,.8,len+.05,skiY+.15);}}
for(let side of [-1,1]){let xx=skiResort.x+skiResort.w/2-2,zz=skiResort.z+side*13;box(.55,1.3,.55,0x677581,xx,skiY+.80,zz);box(.59,.18,.59,0xe5e8ea,xx,skiY+1.25,zz);}

parkingPavedBox(skiResort.w-4,.12,7,0xbfc3c4,skiResort.x,skiY+.19,skiResort.z-21,walkGrain);
for(let i=0;i<23;i++){let xx=skiResort.x-75+i*6.5;box(.15,.035,12,white,xx-3.25,skiY+.181,skiResort.z+33);box(.15,.035,12,white,xx+3.25,skiY+.181,skiResort.z+33);box(6.5,.035,.18,white,xx,skiY+.181,skiResort.z+39);if(i%5===0){let g=car([0x355a77,0xe6e2d7,0x983f45,0x526575][i%4]);g.position.set(xx,skiY+.15,skiResort.z+33);g.rotation.y=Math.PI;parkedCars.push(g);}}
for(let i=0;i<13;i++){let xx=skiResort.x-65+i*10;box(4.5,.035,.18,white,xx,skiY+.182,skiResort.z);}for(let dx of [-54,0,54]){parkingArrow(skiResort.x+dx,skiY+.203,skiResort.z-6,Math.PI/2);parkingArrow(skiResort.x+dx,skiY+.203,skiResort.z+6,-Math.PI/2);}
for(let i=0;i<6;i++){let xx=skiResort.x-68+i*26;box(2,.12,2,0x9ba7ae,xx,skiY+.26,skiResort.z-21);let pole=cyl(.13,5.7,0x566471,xx,skiY+2.9,skiResort.z-21);box(1.3,.19,.44,0xcbd5da,xx,skiY+5.85,skiResort.z-21);}
function resortSign(text,xx,zz,yy){if([-5,0,5].some(dx=>roadFootprint(xx+dx,zz,yy,1)||transitStops.some(b=>Math.hypot(b.p.x-xx-dx,b.p.z-zz)<15)))return;let canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;let d=canvas.getContext('2d');d.fillStyle='#22495e';d.fillRect(0,0,512,128);d.strokeStyle='#d8e4eb';d.lineWidth=5;d.strokeRect(5,5,502,118);d.fillStyle='#f5fafc';d.font='bold 34px Arial';d.textAlign='center';d.fillText(text,256,76,480);let m=new T.Mesh(new T.PlaneGeometry(12,3),new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),side:T.DoubleSide}));m.position.set(xx,yy+3.5,zz);scene.add(m);for(let side of [-1,1])cyl(.13,3.5,0x566471,xx+side*5,yy+1.75,zz);}
resortSign('SNOWPEAK SUMMIT',skiResort.x+52,skiResort.z-18,skiY+.15);resortSign('TICKETS · RENTAL',skiResort.x-55,skiResort.z-21,skiY+.25);resortSign('GONDOLA',-1738,440,skiMeshHeight(-1738,440));
// Groomed slopes are colored on the actual terrain; route markers follow the actual mesh.
function skiFoundation(xx,zz,w,d,top){let low=Math.min(...[-1,0,1].flatMap(a=>[-1,0,1].map(b=>skiMeshHeight(xx+a*w/2,zz+b*d/2))))-.35;let height=Math.max(.35,top-low);return box(w,height,d,0x899398,xx,top-height/2,zz);}
function skiMeshHeight(xx,zz){if(Math.abs(xx)>4600||Math.abs(zz)>4100)return terrainMeshHeight(xx,zz);return metroSample433(xx,zz);}
for(let trail of skiTrails){for(let i=1;i<trail.points.length;i++){let [ax,az]=trail.points[i-1],[bx,bz]=trail.points[i],dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz),nx=-dz/len,nz=dx/len;for(let at=5;at<len-5;at+=23){for(let side of [-1,1]){let xx=ax+dx*at/len+nx*side*trail.width/2,zz=az+dz*at/len+nz*side*trail.width/2;if(!clearLand(xx,zz,.7))continue;let yy=skiMeshHeight(xx,zz);cyl(.09,1.65,0x35495a,xx,yy+.825,zz);box(.52,.38,.12,trail.color,xx,yy+1.55,zz);}}}}
if(!coastalWorldActive){missionNodes.push(skiGate);jobArt['Ski Resort']='mountain';jobArt['Ski Return']='mountain';sites.push({name:'Snowpeak Ski Resort',x:skiResort.x,z:skiResort.z});}if(!coastalWorldActive)labels.push(['Snowpeak Ski Resort',skiResort.x,skiResort.z]);else{for(let g of [...scene.children])if(!retiredSkiScene.has(g))scene.remove(g);obs.splice(retiredSkiObs);}
function skiTick(now){if(coastalWorldActive)return;let near=Math.hypot(x-skiResort.x,z-skiResort.z)<900;for(let g of northChairs)g.visible=near;for(let g of gondolas)g.visible=near;if(near){northChairs.forEach((g,i)=>{let t=(Date.now()/110000+i/northChairs.length)%1;g.position.copy(northLiftCurve.getPointAt(t));});gondolas.forEach((g,i)=>{let c=liftCurves[i%2],t=(Date.now()/145000+Math.floor(i/2)/10)%1;if(i%2)t=1-t;g.position.copy(c.getPointAt(t));});}scratches.visible=zoom>=5;scratches.children.forEach((m,i)=>m.visible=i<Math.ceil((100-condition)/8));}

await boot('Finishing coastal scenery…');const retiredVolcanoScene=new Set(scene.children),retiredVolcanoObs=obs.length,retiredVolcanoSites=sites.length,retiredVolcanoLabels=labels.length;
const lavaCanvas=document.createElement('canvas');lavaCanvas.width=lavaCanvas.height=128;{let ctx=lavaCanvas.getContext('2d'),img=ctx.createImageData(128,128);for(let j=0;j<128;j++)for(let i=0;i<128;i++){let u=i/128*Math.PI*2,v=j/128*Math.PI*2,a=Math.sin(u*3+Math.sin(v*2)*1.7)+Math.cos(v*4+Math.sin(u*2)*2),glow=Math.max(0,1-Math.abs(a)*1.15),k=(j*128+i)*4;img.data[k]=Math.round(92+163*glow);img.data[k+1]=Math.round(19+196*glow*glow);img.data[k+2]=Math.round(9+52*glow**3);img.data[k+3]=255;}ctx.putImageData(img,0,0);}
const lavaTexture=new T.CanvasTexture(lavaCanvas);lavaTexture.colorSpace=T.SRGBColorSpace;lavaTexture.wrapS=lavaTexture.wrapT=T.RepeatWrapping;
const lavaMaterial=new T.MeshBasicMaterial({map:lavaTexture,side:T.DoubleSide,toneMapped:false});const lavaMeshes=[];
function lavaRibbon(stream){let vertices=[],uvs=[],indices=[],travel=0,previous=null;for(let k=1;k<stream.points.length;k++){let [ax,az]=stream.points[k-1],[bx,bz]=stream.points[k],dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz),count=Math.ceil(len/4),nx=-dz/len,nz=dx/len;for(let j=k===1?0:1;j<=count;j++){let t=j/count,xx=ax+dx*t,zz=az+dz*t,half=stream.width/2*(.85+.13*Math.sin((travel+len*t)*.09)),idx=vertices.length/3;for(let side of [-1,0,1]){let px=xx+nx*half*side,pz=zz+nz*half*side;vertices.push(px,skiMeshHeight(px,pz)+.20,pz);uvs.push((side+1)*.5,(travel+len*t)/21);}if(previous!==null)for(let n=0;n<2;n++)indices.push(previous+n,idx+n,previous+n+1,previous+n+1,idx+n,idx+n+1);previous=idx;}travel+=len;}let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));g.setIndex(indices);g.computeBoundingSphere();let m=new T.Mesh(g,lavaMaterial);scene.add(m);lavaMeshes.push(m);}
if(!coastalWorldActive)for(let stream of lavaStreams)lavaRibbon(stream);
function lavaPoolMesh(cx,cz,rx,rz){let vertices=[],uv=[],indices=[],segments=48,rings=7;for(let r=0;r<=rings;r++)for(let i=0;i<=segments;i++){let a=i/segments*Math.PI*2,xx=cx+Math.cos(a)*rx*r/rings,zz=cz+Math.sin(a)*rz*r/rings;vertices.push(xx,skiMeshHeight(xx,zz)+.24,zz);uv.push((xx-cx)/28,(zz-cz)/28);if(r>0&&i>0){let n=r*(segments+1)+i,k=n-segments-1;indices.push(k-1,n-1,k,k,n-1,n);}}let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeBoundingSphere();let m=new T.Mesh(g,lavaMaterial);scene.add(m);lavaMeshes.push(m);}
if(!coastalWorldActive){for(let v of [volcano,secondaryVolcano])lavaPoolMesh(v.x,v.z,v.crater,v.crater);for(let p of lavaPools)lavaPoolMesh(p.x,p.z,p.rx,p.rz);}
// Basalt buildings with warm inset windows, roof terraces and grounded foundations.
const volcanicBuildings=[],volcanicTownCounts=[];
const geothermalSites=[{name:'Geothermal Park',x:1880,z:-465},{name:'Green Terrace',x:1845,z:-260}];
const volcanicPlazas=[];
for(let town of (coastalWorldActive?[]:volcanicTowns)){let count=0;
for(let zz of town.zs)for(let xx of town.xs){let seed=Math.abs(xx*13+zz*7),w=town.kind===0?19+seed%5:16+seed%6,d=town.kind===0?18+seed%5:15+seed%5;if(!clearLand(xx,zz,Math.hypot(w,d)/2+2))continue;
let heights=[[-1,-1],[-1,1],[1,-1],[1,1],[0,0]].map(([a,b])=>skiMeshHeight(xx+a*w/2,zz+b*d/2)),lo=Math.min(...heights),base=Math.max(...heights)+.12;if(base-lo>8)continue;
let floors=town.kind===0?2+seed%3:town.kind===2?1+seed%3:1+seed%2,h=floors*4.5+1.4,wall=[0x3c3b40,0x554441,0x45484b,0x696064][seed%4],roof=[0x524442,0x6b4d43,0x514d51][town.kind],trim=0x79655a;
queueBuildingBox(w+.3,base-lo+.5,d+.3,0x4c4744,xx,(base+lo-.5)/2,zz,'stone');queueBuildingBox(w,h,d,wall,xx,base+h/2,zz,'stone');queueBuildingBox(w+1,.6,d+1,roof,xx,base+h+.3,zz,'roof');
for(let side of [-1,1]){queueBuildingBox(w+.6,.85,.4,trim,xx,base+h+.9,zz+side*d/2,'stone');for(let f=0;f<floors;f++)for(let a=-1;a<=1;a++){let wy=base+3.15+f*4.5;queueBuildingBox(2.65,2.45,.18,0x262428,xx+a*w*.26,wy,zz+side*(d/2+.10));queueBuildingBox(2.18,1.98,.20,seed%3?0xb07d54:0xd29b60,xx+a*w*.26,wy,zz+side*(d/2+.18),'glass');}}
if(town.kind===0){queueBuildingBox(w*.78,.55,3.1,trim,xx,base+4.5,zz+d/2+1.4,'stone');queueBuildingBox(w*.72,.7,1.6,0x884d35,xx,base+4.85,zz+d/2+1.4);queueBuildingBox(3,1.6,3,0x79726f,xx+w*.22,base+h+1.05,zz-d*.24,'concrete');}
if(town.kind===1){queueBuildingBox(w*.44,1.2,d*.42,roof,xx,base+h+.85,zz,'stone');queueBuildingBox(1.1,2.6,1.1,0x61524a,xx+w*.28,base+h+1.3,zz-d*.28,'stone');}
if(town.kind===2){queueBuildingBox(w*.65,.5,2.0,0x91837b,xx,base+4.1,zz+d/2+1,'stone');queueBuildingBox(w*.65,.8,.16,0x5f6770,xx,base+4.8,zz+d/2+2,'glass');}
queueBuildingBox(3,3.8,.22,0x201e1e,xx,base+1.9,zz+d/2+.19);queueBuildingBox(4,.3,2.4,0x746960,xx,base+.12,zz+d/2+1.2,'stone');
obs.push({x:xx,z:zz,w,d,height:h+1,baseY:base,color:'#'+wall.toString(16).padStart(6,'0'),architecture:{wall,roof,trim,glass:0xd1814b,shape:'terrace'}});volcanicBuildings.push({x:xx,z:zz,w,d,town:town.name});count++;}
volcanicTownCounts.push(count);}
// Varied basalt lodges, workshops and hillside buildings fill the gaps between the three towns.
function volcanicFacility(xx,zz,w,d,h,kind,seed){if(coastalWorldActive)return false;
 if(!clearLand(xx,zz,Math.hypot(w,d)/2+2))return false;
 let heights=[[-1,-1],[-1,1],[1,-1],[1,1],[0,0]].map(([a,b])=>skiMeshHeight(xx+a*w/2,zz+b*d/2)),lo=Math.min(...heights),base=Math.max(...heights)+.13;if(base-lo>10)return false;
 let wall=kind==='green'?0x928678:kind==='industry'?0x514b4a:0x494046,roof=kind==='green'?0x65634d:0x463d3d,glass=kind==='green'?0x71929b:0xc88b55;
 const part=(w,h,d,col,x,y,z,mat='')=>queueBuildingBox(w,h,d,col,x,y,z,mat);
 part(w+.3,base-lo+.5,d+.3,0x625751,xx,(base+lo-.5)/2,zz,'stone');
 part(w,h,d,wall,xx,base+h/2,zz,'stone');part(w+1,.5,d+1,roof,xx,base+h+.25,zz,'roof');
 if(kind==='industry'){part(w*.65,2.5,d*.57,0x69666a,xx,base+h+1.25,zz,'concrete');for(let side of [-1,1]){part(2.5,5,2.5,0x727073,xx+side*w*.27,base+h+2.5,zz-d*.26,'concrete');part(2.9,.4,2.9,0x514c4b,xx+side*w*.27,base+h+5,zz-d*.26);}}
 else {part(w*.7,.5,d*.55,roof,xx,base+h+.75,zz,'roof');part(w*.7,.34,2.6,0x6e6057,xx,base+3.7,zz+d/2+1.1,'stone');part(w*.69,.8,.15,0x54575b,xx,base+4.1,zz+d/2+2.25);}
 for(let side of [-1,1]){for(let f=0;f<Math.max(1,Math.floor(h/4));f++){for(let j=-1;j<=1;j++){let yy=base+2.3+f*3.8;part(2.4,1.9,.18,0x29262b,xx+j*w*.27,yy,zz+side*(d/2+.10));part(2.0,1.55,.2,glass,xx+j*w*.27,yy,zz+side*(d/2+.18),'glass');}}for(let j=-1;j<=1;j++)part(.18,1.8,2.1,glass,xx+side*(w/2+.12),base+2.8,zz+j*d*.25,'glass');}
 part(3,3.1,.25,0x262529,xx,base+1.55,zz+d/2+.2);part(4.2,.28,2.8,0x898178,xx,base+.15,zz+d/2+1.3,'stone');
 obs.push({x:xx,z:zz,w,d,height:h+(kind==='industry'?5:1),baseY:base,color:'#'+wall.toString(16).padStart(6,'0'),architecture:{wall,roof,glass,trim:0x79685d,shape:'terrace'},volcanic:true});return true;
}
let fillCount=0;for(let zz=-1615;zz<=-1195;zz+=46)for(let xx=1050;xx<=1710;xx+=48){if(volcanoMask(xx,zz)<.53||fillCount>=50)continue;let k=Math.abs(xx*13+zz*7);if(volcanicFacility(xx,zz,13+k%6,14+k%5,7+k%7,'lodge',k))fillCount++;}
let greenCount=0;for(let zz=-535;zz<=-195;zz+=44)for(let xx=1740;xx<=2010;xx+=43){let k=Math.abs(xx*13+zz*7);if(greenCount>=35||Math.hypot(xx-1880,zz+465)<52)continue;if(volcanicFacility(xx,zz,15+k%6,14+k%6,7+k%5,'green',k))greenCount++;}
let industrialCount=0;for(let [xx,zz] of [[1865,-465],[1905,-465],[1880,-505],[1875,-425],[1720,-1165],[1655,-1205]])if(volcanicFacility(xx,zz,28,24,9,'industry',xx))industrialCount++;
// Additional volcanic basalt formations and green terrace groves.
 for(let kind of [0,1]){let list=[];for(let i=0;i<600;i++){let xx=kind?1715+(i*77.91%305):1060+(i*113.71%960),zz=kind?-565+(i*53.73%410):-1630+(i*83.63%1150);if(!clearLand(xx,zz,5)||(!kind&&volcanoMask(xx,zz)<.3)||volcanicSceneryHash(xx,zz)<.42)continue;list.push([xx,zz,i]);}if(!list.length)continue;let mesh=new T.InstancedMesh(kind?new T.IcosahedronGeometry(1,1):new T.CylinderGeometry(.78,1,1,6),M(kind?0x70824d:0x51464a),list.length),trunks=kind?new T.InstancedMesh(new T.CylinderGeometry(.3,.48,1,6),M(0x625043),list.length):null,o=new T.Object3D();list.forEach(([xx,zz,i],j)=>{let yy=skiMeshHeight(xx,zz),h=3+i%6,r=1.7+i%3*.55;if(trunks){o.position.set(xx,yy+h/2,zz);o.scale.set(1,h,1);o.rotation.set(0,i,0);o.updateMatrix();trunks.setMatrixAt(j,o.matrix);}o.position.set(xx,yy+(kind?h+r*.4:h*.5),zz);o.scale.set(r,kind?r*.9:h,r);o.rotation.set(.05,i*.87,.08);o.updateMatrix();mesh.setMatrixAt(j,o.matrix);});mesh.computeBoundingSphere();scene.add(mesh);if(trunks){trunks.computeBoundingSphere();scene.add(trunks);}}
 // Decorative circular basalt island, low enough not to obscure the view.
{let p=lavaTurnCenter,yy=skiMeshHeight(p.x,p.z);let base=yy-.3;let disk=new T.Mesh(new T.CylinderGeometry(22,22,.65,48),M(0x594b44));disk.position.set(p.x,base+.6,p.z);scene.add(disk);let inner=new T.Mesh(new T.CylinderGeometry(15,15,.22,48),M(0x39393a));inner.position.set(p.x,base+.99,p.z);scene.add(inner);let mon=new T.Mesh(new T.DodecahedronGeometry(5,0),M(0x343238));mon.position.set(p.x,base+5,p.z);mon.scale.set(.65,1.45,.72);scene.add(mon);volcanicPlazas.push({x:p.x,z:p.z,r:22});}
for(let site of geothermalSites){sites.push(site);labels.push([site.name,site.x,site.z]);}
console.info('Volcanic town buildings',volcanicTownCounts,'new lodges',fillCount,'green terraces',greenCount,'facilities',industrialCount);
{let rocks=[];for(let i=0;i<450;i++){let xx=1040+(i*137.91%995),zz=-1610+(i*91.73%1080);if(xx>2020||zz<-1620||volcanicSceneryHash(xx,zz)>smooth((volcanoMask(xx,zz)-.08)/.65)||lavaDistance(xx,zz)<7||!clearLand(xx,zz,3))continue;rocks.push([xx,zz,i]);}if(rocks.length){let m=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),M(0x423d39),rocks.length),o=new T.Object3D();rocks.forEach(([xx,zz,i],j)=>{let a=1.5+i%5*.65;o.position.set(xx,skiMeshHeight(xx,zz)+a*.42,zz);o.scale.set(a*1.3,a*.85,a);o.rotation.set(.25,i*2.4,.17);o.updateMatrix();m.setMatrixAt(j,o.matrix);});m.computeBoundingSphere();scene.add(m);}}
for(let town of volcanicTowns){sites.push({name:town.name,x:town.x,z:town.z});labels.push([town.name,town.x,town.z]);}
sites.push({name:'Magma Crater',x:volcano.x,z:volcano.z},{name:'Lava Lookout',x:1710,z:-1530},{name:'Ash Peak',x:secondaryVolcano.x,z:secondaryVolcano.z});labels.push(['Magma Crater',volcano.x,volcano.z],['Lava Lookout',1710,-1530],['Ash Peak',secondaryVolcano.x,secondaryVolcano.z]);
for(let t of ['Volcano Tour','Obsidian Transfer','Ember Village Ride','Basalt Heights Ride'])jobArt[t]='mountain';
function animateLava(now){if(coastalWorldActive)return;let near=Math.hypot(x-1710,z+1150)<1050;for(let m of lavaMeshes)m.visible=near;if(near){lavaTexture.offset.y=-(now*.00018)%1;lavaTexture.offset.x=Math.sin(now*.0004)*.08;}}
if(coastalWorldActive){for(let g of [...scene.children])if(!retiredVolcanoScene.has(g))scene.remove(g);obs.splice(retiredVolcanoObs);sites.splice(retiredVolcanoSites);labels.splice(retiredVolcanoLabels);volcanicPlazas.length=0;}
await boot('Preparing navigation map…');
const balance=document.createElement('div');balance.style.cssText='position:fixed;right:12px;top:12px;background:#142337;color:white;padding:9px;border-radius:8px;z-index:20';document.body.append(balance);$('hud').style.display='none';
try{const p=JSON.parse(localStorage.getItem('taxi-progress-v1')||'null');if(p){loadDriverStats(p.driverStats);cash=Number.isFinite(p.cash)?p.cash:250;rating=Number.isFinite(p.rating)?p.rating:5;rides=Number.isFinite(p.rides)?p.rides:0;for(const n of p.discovered||[])discovered.add(n);owned=garageOwned(p);vehicle=fleet[garageSelected(p,owned)];ownedBuses=new Set([0,...(p.ownedBuses||[]).filter(i=>busFleet[i])]);busVehicle=busFleet[ownedBuses.has(p.selectedBus)?p.selectedBus:0];}}catch(e){}
function saveProgress(){/* Account progress is saved by cloudSave. */}

setInterval(()=>{balance.textContent='$'+Math.floor(cash);},300);

// Solid oriented vehicle footprints and swept movement.
const driveWarning=document.createElement('div');driveWarning.style.cssText='position:fixed;top:65px;left:50%;transform:translateX(-50%);background:#542b25ed;color:white;padding:12px 22px;border-radius:9px;z-index:25;display:none;pointer-events:none;font:bold 15px Arial';document.body.append(driveWarning);
let warningUntil=0,lastPenalty=0,offTime=0,wrongTime=0,fastTime=0;
function warnDrive(message,now,loss){if(metroTestActive383?.stage===1&&/Wrong lane|Speed limit|Return to the road|Collision|Vehicle contact|BUS ONLY|BUS \/ TAXI/.test(message)){metroTestActive383.violation=message;}if(now-lastPenalty<1800)return;lastPenalty=now;if(readyOnline&&!metroTestActive383){driverStats.qualityEvents449++;driverStats.qualityLoss449+=Math.max(0,Number(loss)||0);}warningUntil=now+3000;driveWarning.textContent=message;if(job&&job.stage===1){comfort=Math.max(.2,comfort-loss);driveWarning.textContent+=' · Passenger rating reduced';}}
function boxesOverlap(px,pz,ph,pw,pd,qx,qz,qh,qw,qd){let u=[Math.cos(ph),-Math.sin(ph)],v=[Math.sin(ph),Math.cos(ph)],a=[Math.cos(qh),-Math.sin(qh)],b=[Math.sin(qh),Math.cos(qh)],dx=qx-px,dz=qz-pz;const dot=(j,k)=>j[0]*k[0]+j[1]*k[1];return [u,v,a,b].every(k=>Math.abs(dx*k[0]+dz*k[1])<pw*Math.abs(dot(u,k))+pd*Math.abs(dot(v,k))+qw*Math.abs(dot(a,k))+qd*Math.abs(dot(b,k))-.015);}
// Low-restitution game contacts: no damage, debris, or deformation.
function contactNormal(px,pz,ph,pw,pd,qx,qz,qh,qw,qd){
 let u=[Math.cos(ph),-Math.sin(ph)],v=[Math.sin(ph),Math.cos(ph)],a=[Math.cos(qh),-Math.sin(qh)],b=[Math.sin(qh),Math.cos(qh)],dx=qx-px,dz=qz-pz,best=null;
 const dot=(j,k)=>j[0]*k[0]+j[1]*k[1];
 for(let k of [u,v,a,b]){let center=dx*k[0]+dz*k[1],depth=pw*Math.abs(dot(u,k))+pd*Math.abs(dot(v,k))+qw*Math.abs(dot(a,k))+qd*Math.abs(dot(b,k))-Math.abs(center);if(depth<-.015)return null;if(!best||depth<best.depth){let sign=center<0?-1:1;best={x:k[0]*sign,z:k[1]*sign,depth};}}
 return best;
}
function collisionMass(kind){return kind==='truck'?5.4:kind==='bus'?4.5:kind==='van'?1.7:1;}
function contactImpulse(a,b,n){
 let closing=(a.vx-b.vx)*n.x+(a.vz-b.vz)*n.z;if(closing<.15)return null;
 let restitution=.10,impulse=(1+restitution)*closing/(1/a.mass+1/b.mass);
 return {closing,a:{vx:a.vx-impulse*n.x/a.mass,vz:a.vz-impulse*n.z/a.mass},b:{vx:b.vx+impulse*n.x/b.mass,vz:b.vz+impulse*n.z/b.mass}};
}
let playerSlideX=0,playerSlideZ=0,playerImpactCooldown=0,playerImpactRock=0,playerWheelTravel=0;
const parkedImpactStates=new WeakMap();
function parkedImpactState(g){let a=parkedImpactStates.get(g);if(!a){a={g,v:0,parked:true};parkedImpactStates.set(g,a);}return a;}
function contactBody(a){if(!a)return {vx:-Math.sin(h)*s+playerSlideX,vz:-Math.cos(h)*s+playerSlideZ,mass:busMode?4.5:1.1};let g=a.g,v=a.parked?0:a.v||0,angle=g.rotation.y;if(a.impactRemaining>0)return {vx:a.impactVX||0,vz:a.impactVZ||0,mass:collisionMass(g.userData.kind)};return {vx:-Math.sin(angle)*v,vz:-Math.cos(angle)*v,mass:collisionMass(g.userData.kind)};}
function applyContactVelocity(a,velocity,n,force){
 if(!a){let fx=-Math.sin(h),fz=-Math.cos(h),forward=velocity.vx*fx+velocity.vz*fz;s=T.MathUtils.clamp(forward,busMode?-8.5:-12,busMode?busVehicle.max:vehicle.max);playerSlideX=T.MathUtils.clamp(velocity.vx-fx*s,-6,6);playerSlideZ=T.MathUtils.clamp(velocity.vz-fz*s,-6,6);playerImpactCooldown=.28;playerImpactRock=T.MathUtils.clamp((n.x*Math.cos(h)-n.z*Math.sin(h))*force*.0015,-.035,.035);return;}
 let g=a.g,fx=-Math.sin(g.rotation.y),fz=-Math.cos(g.rotation.y);a.v=a.parked?0:Math.max(0,Math.min(22,velocity.vx*fx+velocity.vz*fz));a.braking=true;a.impactRemaining=.15+Math.min(.24,force*.009);
 let scale=Math.min(1,5.5/Math.max(.01,Math.hypot(velocity.vx,velocity.vz)));a.impactVX=velocity.vx*scale;a.impactVZ=velocity.vz*scale;a.impactCooldown=.35;
}
function resolveVehicleContact(a,b,n,now){if(!n)return false;if(!ownsCitySimulation()&&(!a||!b)){let result=contactImpulse(contactBody(a),contactBody(b),n);if(!result||playerImpactCooldown>0)return false;let normal=a?{x:-n.x,z:-n.z}:n;applyContactVelocity(null,a?result.b:result.a,normal,result.closing);if(result.closing>2.8){warnDrive('Vehicle contact',now,Math.min(.16,result.closing*.005));playContactSound(result.closing);}return true;}if((a?a.impactCooldown:playerImpactCooldown)>0||(b?b.impactCooldown:playerImpactCooldown)>0)return false;let result=contactImpulse(contactBody(a),contactBody(b),n);if(!result)return false;applyContactVelocity(a,result.a,n,result.closing);applyContactVelocity(b,result.b,{x:-n.x,z:-n.z},result.closing);
 if(result.closing>3.2){markTrafficIncident(a,now,result.closing);markTrafficIncident(b,now,result.closing);if(!a||!b){incidentWarningAt=now+4500;}}
 if((!a||!b)&&result.closing>2.8){warnDrive('Vehicle contact',now,Math.min(.16,result.closing*.005));playContactSound(result.closing);}return true;}
function bodyNormal(a,ax,az,ah,b,bx,bz,bh){return contactNormal(ax,az,ah,a?.g.userData.hitW||taxi.userData.hitW,a?.g.userData.hitL||taxi.userData.hitL,bx,bz,bh,b?.g.userData.hitW||taxi.userData.hitW,b?.g.userData.hitL||taxi.userData.hitL);}
let vehicleCollisionGrid=new Map(),lastOverlapSweep=0,lastGridRefresh=-Infinity,lastPostOverlap=-Infinity;
function refreshVehicleCollisionGrid(){vehicleCollisionGrid.clear();for(let a of ai){let p=a.g.position;spatialAdd(vehicleCollisionGrid,a,p.x-24,p.x+24,p.z-24,p.z+24);}}
function nearbyTraffic(px,pz){return spatialAt(vehicleCollisionGrid,px,pz);}
function deepVehicleOverlap(a,b){let p=a.position,q=b.position;if(Math.abs(p.y-q.y)>2.5||Math.hypot(p.x-q.x,p.z-q.z)>24)return false;let n=contactNormal(p.x,p.z,a.rotation.y,a.userData.hitW||2.22,a.userData.hitL||4.73,q.x,q.z,b.rotation.y,b.userData.hitW||2.22,b.userData.hitL||4.73);return !!n&&n.depth>.60;}
function resolveVehicleOverlaps(now,post){let host=ownsCitySimulation(),removed=new Set(),remote=[...peers.values()].filter(p=>now-p.last<2500);for(let a of ai){let g=a.g,hit=deepVehicleOverlap(g,taxi);if(host&&!hit&&post)hit=remote.some(p=>deepVehicleOverlap(g,p.g));g.userData.overlapHidden=hit||isLocallyCleared(g);if(hit&&host&&!incidentActive(a,now))removed.add(a);}
if(host&&post&&now-lastOverlapSweep>=200){lastOverlapSweep=now;refreshVehicleCollisionGrid();for(let a of ai){if(removed.has(a))continue;let g=a.g,p=g.position;for(let b of nearbyTraffic(p.x,p.z)){if(b===a||removed.has(b))continue;if(deepVehicleOverlap(g,b.g)&&!incidentActive(a,now)&&!incidentActive(b,now)){let victim=a.index>b.index?a:b;removed.add(victim);if(victim===a)break;}}}}
if(removed.size)for(let i=ai.length-1;i>=0;i--)if(removed.has(ai[i]))recycleTrafficAt(i,now);
for(let g of parkedCars)g.userData.overlapHidden=deepVehicleOverlap(g,taxi)||isLocallyCleared(g);for(let peer of peers.values())peer.g.userData.overlapHidden=false;}
const trafficProxyGeometry=new Map();function setTrafficLOD(g,low){if(g._lowDetail===low)return;g._lowDetail=low;if(low&&!g._proxy){let u=g.userData,w=(u.hitW||2.22)*2,l=(u.hitL||4.73)*2,h=u.bodyHeight||3.1,proxy=new T.Group();g._detailParts=[...g.children];for(let part of g._detailParts)optimizeTrafficMatrices(part);let heavy=u.kind==='bus'||u.kind==='truck'||u.kind==='van',half=l/2,hw=w/2,bodyTop=heavy?h*.46:h*.58,paint=u.bodyColor||0xaebac4;function body(sections,color){let key=JSON.stringify(sections),geo=trafficProxyGeometry.get(key);if(!geo){let q=vehicleShellData(sections);geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(q.v,3));geo.setIndex(q.ix);geo.computeVertexNormals();geo.computeBoundingSphere();trafficProxyGeometry.set(key,geo);}proxy.add(new T.Mesh(geo,vehiclePaint(color)));}
body([[-half,hw*.82,.66,bodyTop-.18],[-half+.32,hw,.62,bodyTop],[half-.32,hw,.62,bodyTop],[half,hw*.82,.66,bodyTop-.18]],paint);
let front=heavy?-half*.92:-half*.47,back=heavy?half*.91:half*.65;body([[front,hw*.84,bodyTop-.05,heavy?h-.25:bodyTop+.08],[front+(heavy?.25:half*.35),hw*.77,bodyTop-.05,h-.08],[back-(heavy?.25:half*.32),hw*.77,bodyTop-.05,h-.08],[back,hw*.84,bodyTop-.05,heavy?h-.25:bodyTop+.08]],0x405360);
for(let w of wheelPivots(g)){let u=w.userData,r=u.radius,key='wheel470:'+r;let geo=trafficProxyGeometry.get(key);if(!geo){geo=new T.CylinderGeometry(r,r,.58,12);geo.rotateZ(Math.PI/2);trafficProxyGeometry.set(key,geo);}let tire=new T.Mesh(geo,vehiclePaint(0x222428));tire.position.set(w.position.x,r,w.position.z);proxy.add(tire);}g.add(proxy);g._proxy=proxy;}if(g._proxy){g._proxy.visible=low;for(let m of g._detailParts)m.visible=!low||m===g._npcIndicatorGroup||g.userData.rearLights?.includes(m)||m.material===trafficFront||m===g._hazardLamps;}}
let cityRenderMatrixPass=false;const trafficMatrixOptimized=new WeakSet();
function optimizeTrafficMatrices(g){if(trafficMatrixOptimized.has(g))return;trafficMatrixOptimized.add(g);const original=g.updateMatrixWorld;g.updateMatrixWorld=function(force){if(cityRenderMatrixPass&&!this.visible)return;return original.call(this,force);};}
function updateTrafficVisibility(px=x,pz=z){let range=perfTrafficRange;for(let a of ai){let g=a.g,p=g.position;optimizeTrafficMatrices(g);g.visible=!g.userData.overlapHidden&&Math.abs(p.x-px)<range&&Math.abs(p.z-pz)<range;if(g.visible)setTrafficLOD(g,Math.hypot(p.x-px,p.z-pz)>(perfMode==='low'||perfFrameAverage>30?70:145));}for(let g of parkedCars){optimizeTrafficMatrices(g);g.visible=!g.userData.overlapHidden&&Math.abs(g.position.x-px)<range&&Math.abs(g.position.z-pz)<range;if(g.visible)setTrafficLOD(g,Math.hypot(g.position.x-px,g.position.z-pz)>85);}for(let peer of peers.values()){optimizeTrafficMatrices(peer.g);let p=peer.g.position;peer.g.visible=Math.abs(p.x-px)<range&&Math.abs(p.z-pz)<range;}}
// Track genuine blocked driving, never waiting at a light or holding the brake.
function advanceStuckContact(state,g,now,x,z,trying){
 if(!trying)return null;
 if(!g)return state&&now-state.last<=300?state:null;
 if(!state||state.g!==g||now-state.last>300||Math.hypot(x-state.x,z-state.z)>1.2)return {g,start:now,last:now,x,z};
 return {...state,last:now};
}
function noteStuckBlocker(g){stuckContactNow=g;}
function locallyClearBlocker(g){g.userData.stuckHidden={x:g.position.x,z:g.position.z};g.userData.overlapHidden=true;g.visible=false;}
function isLocallyCleared(g){let mark=g.userData.stuckHidden;if(!mark)return false;let p=g.position;if(Math.hypot(p.x-x,p.z-z)>25||Math.hypot(p.x-mark.x,p.z-mark.z)>19){delete g.userData.stuckHidden;return false;}return true;}
var metroStuck438=null,metroRecoverAfter438=0,metroBlocked438=false;
function metroRecoverPlayer438(now){
 const choices=[],origin={x,z,y,h},toll=metroTollPosition437(x,z,y),paid=metroTollAdmitted437||metroTollPass420()>Date.now();
 const forestOrigin=metroJungle420(x,z),forestSide=toll?(paid&&(toll.e!==metroTollEdges420[0]||toll.t>=.24)&&Math.hypot(x-metroTollEdges420.at(-1).q.x,z-metroTollEdges420.at(-1).q.z)<Math.hypot(x-metroTollEdges420[0].p.x,z-metroTollEdges420[0].p.z)):forestOrigin;
 const allow=e=>!e.high&&!e.ramp&&!e.metroToll420&&!e.skiTunnel&&!e.cloudRoad&&!e.busOnly&&!!e.metroJungle439===forestSide;
 function add(e,t,side,width){if(!allow(e)||!Number.isFinite(t)||t<=.04||t>=.96)return;let p=mapRoadPoint(e,t,side*(widthAt(e,t)/2+width/2)),dy=roadDeckY(e,t),dx=e.q.x-e.p.x,dz=e.q.z-e.p.z,head=Math.atan2(-dx*side,-dz*side);if(waterGap(p.x,p.z)<4||dy<0)return;let d=Math.hypot(p.x-x,p.z-z);if(toll&&!paid){let entry=toll.e===metroTollEdges420[0]?metroTollEdges420[0].p:metroTollEdges420.at(-1).q;if(Math.hypot(p.x-entry.x,p.z-entry.z)>650)return;}choices.push({p,dy,head,d});}
 for(let e of edges){if(e.parkingBay){let b=e.parkingBay;for(let slot of streetParkingSlots488(e))add(e,slot.t,b.side,bayExtent(e,slot.t,b.side));}if(e.taxiBay&&!e.taxiBay.streetParking){let b=e.taxiBay;add(e,b.f,b.dir,6.8*1.10*1.10);}}
 choices.sort((a,b)=>a.d-b.d);for(let q of choices){if(q.d<7)continue;let safe=false;try{x=q.p.x;z=q.p.z;y=q.dy;h=q.head;safe=roadFootprint(x,z,y,1)&&!solidAt(x,z,h)&&!nearbyTraffic(x,z).some(a=>Math.abs(a.g.position.y-y)<3&&Math.hypot(a.g.position.x-x,a.g.position.z-z)<(busMode?16:10))&&!Array.from(peers.values()).some(a=>Math.abs(a.pos.y-y)<3&&Math.hypot(a.pos.x-x,a.pos.z-z)<15);}finally{if(!safe){x=origin.x;z=origin.z;y=origin.y;h=origin.h;}}if(!safe)continue;s=0;clearDriveInput();playerWheelTravel=0;taxi.position.set(x,y+.15,z);taxi.rotation.y=h;metroGateLast423=null;metroTollAdmitted437=false;metroStuck438=null;metroRecoverAfter438=now+12000;dashForce=true;try{if(target>=0)route();}catch{}try{metroNotify405('driver','ride',signIsHebrew()?'הרכב הועבר למפרץ עצירה פנוי':'Vehicle recovered to a free roadside bay');}catch{}return true;}metroRecoverAfter438=now+3000;return false;
}
function finishStuckContact(now){if(!readyOnline||metroTestActive383||metroBlockingMap410()||busAnimation||now<metroRecoverAfter438||inputPaused()){metroStuck438=null;return;}let trying=(drive.gas>.10||drive.reverse)&&drive.brake<.12,blocked=metroBlocked438||!!stuckContactNow;if(!trying||!blocked||Math.abs(s)>2){metroStuck438=null;return;}if(!metroStuck438||Math.hypot(x-metroStuck438.x,z-metroStuck438.z)>2.5)metroStuck438={x,z,at:now};else if(now-metroStuck438.at>=6500)metroRecoverPlayer438(now);}
var metroPedHitPos489=new T.Vector3();
function metroPedestrianAlert489(en,he){let el=$('metroPedestrianAlert489');if(!el){el=document.createElement('div');el.id='metroPedestrianAlert489';el.setAttribute('role','alert');el.setAttribute('aria-live','assertive');el.style.cssText='position:fixed;top:calc(95px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);z-index:190;width:min(430px,calc(100vw - 28px));box-sizing:border-box;padding:12px 16px;border:1px solid #c8a665;border-radius:12px;background:#102638f7;color:#fff;font:700 14px/1.4 system-ui,Arial,sans-serif;text-align:center;box-shadow:0 7px 25px #0008';document.body.append(el);}el.dir=signIsHebrew()?'rtl':'ltr';el.textContent=metroTestText383(en,he);el.style.display='block';clearTimeout(el._hide489);el._hide489=setTimeout(()=>{el.style.display='none';},5000);}
function metroEmsQueuePedestrian489(subject,actor,now){
 let st=metroEms485;if(!st||!actor?.parent)return null;let pos=actor.getWorldPosition(new T.Vector3()),best=null;
 for(let e of walkableRoads||[]){if(!e?.p||!e?.q||!Number.isFinite(e.len)||e.len<1)continue;let dx=e.q.x-e.p.x,dz=e.q.z-e.p.z,den=dx*dx+dz*dz;if(den<1)continue;let t=T.MathUtils.clamp(((pos.x-e.p.x)*dx+(pos.z-e.p.z)*dz)/den,.01,.99);for(let side of [-1,1]){let p=sidewalkPoint(e,t,side),distance=p.distanceToSquared(pos);if(!best||distance<best.distance)best={e,t,side,distance};}}
 if(!best||best.distance>65*65)return null;let near=ai.filter(a=>a.g?.parent&&a.e===best.e).sort((a,b)=>Math.abs(a.t-best.t)-Math.abs(b.t-best.t)),dir=near[0]?.dir??best.side,callT=dir===1?best.t:1-best.t,laneIndex=near.find(a=>a.dir===dir)?.li??0;
 let ev={id:'ems:'+Math.round(now)+':'+(++st.serial),p:pos.clone(),e:best.e,at:Date.now(),stage:'queued',kind:'pedestrian'},call={incident:null,ev,e:best.e,dir,t:callT,li:laneIndex,created:now,kind:'pedestrian',side:best.side,injuredSubject:subject,injuredActor:actor,injuredVisible:actor.visible,injuredParent:actor.parent,injuryLocalPos:actor.position.clone(),injuryLocalRot:actor.rotation.clone(),cityKey:missionDistrict(pos)};st.events.unshift(ev);st.events=st.events.slice(0,24);st.queue.push(call);return call;
}
function metroPedDownPose489(actor,heading){
 let rig=actor?.userData?.human;if(!rig)return;
 let parent=actor.parent,world=actor.getWorldPosition(new T.Vector3()),floor=ground(world.x,world.z)+.16,local=parent?parent.worldToLocal(new T.Vector3(world.x,floor,world.z)):new T.Vector3(world.x,floor,world.z);
 actor.position.copy(local);actor.rotation.set(0,heading-(parent?.rotation.y||0),0);
 rig.body.position.set(0,.27,0);rig.body.rotation.set(0,0,Math.PI/2);rig.body.scale.set(1,1,1);
 rig.head.rotation.set(0,0,0);for(let leg of rig.legs){leg.hip.rotation.set(.08,0,0);leg.knee.rotation.x=.12;}
 for(let arm of rig.arms){arm.shoulder.rotation.set(0,0,0);arm.elbow.rotation.x=.18;}rig.moving=false;rig.gait=0;
 actor.userData.metroPedInjured489=true;
}
function metroStarOfDavid489(parent){
 let star=new T.Group();parent.add(star);
 const pts=[[[0,.48],[-.42,-.24]],[[-.42,-.24],[.42,-.24]],[[.42,-.24],[0,.48]],[[0,-.48],[-.42,.24]],[[-.42,.24],[.42,.24]],[[.42,.24],[0,-.48]]];
 for(let edge of pts){let [a,b]=edge,dx=b[0]-a[0],dy=b[1]-a[1],bar=box(Math.hypot(dx,dy),.075,.055,0x1268d8,(a[0]+b[0])/2,(a[1]+b[1])/2,0,star);bar.rotation.z=Math.atan2(dy,dx);}
 return star;
}
function metroPedestrianMarker489(call){
 if(!call?.injuredActor?.parent)return;
 let actor=call.injuredActor,world=actor.getWorldPosition(new T.Vector3()),group=new T.Group();scene.add(group);
 let cones=Array.from({length:6},()=>makeIncidentCone(group));
 for(let i=0;i<cones.length;i++){let a=i*Math.PI/3;cones[i].position.set(world.x+Math.cos(a)*4.5,world.y+.02,world.z+Math.sin(a)*4.5);}
 let star=metroStarOfDavid489(group);
 call.injuryVisual489={group,star,cones};
}
function metroPedestrianMarkerTick489(){
 for(let q of metroEms485.queue)if(q.kind==='pedestrian'&&q.injuryVisual489){let a=q.injuredActor;if(!a?.parent)continue;let p=a.getWorldPosition(new T.Vector3());q.injuryVisual489.star.position.set(p.x,p.y+3.0,p.z);q.injuryVisual489.star.quaternion.copy(camera.quaternion);q.injuryVisual489.group.visible=Math.hypot(p.x-x,p.z-z)<perfTrafficRange+90;}
 for(let j of metroEmsJobs489())for(let q of j.calls||[])if(q.kind==='pedestrian'&&q.injuryVisual489){let a=q.injuredActor;if(!a?.parent)continue;let p=a.getWorldPosition(new T.Vector3());q.injuryVisual489.star.position.set(p.x,p.y+3.0,p.z);q.injuryVisual489.star.quaternion.copy(camera.quaternion);q.injuryVisual489.group.visible=Math.hypot(p.x-x,p.z-z)<perfTrafficRange+90;}
}
function metroPedestrianReturnToScene489(call){
 let actor=call?.injuredActor;if(!actor)return;
 if(actor.parent&&actor.parent!==call.injuredParent)actor.parent.remove(actor);
 if(call.injuredParent&&actor.parent!==call.injuredParent)call.injuredParent.add(actor);
 if(call.injuryLocalPos)actor.position.copy(call.injuryLocalPos);
 if(call.injuryLocalRot)actor.rotation.copy(call.injuryLocalRot);
 actor.visible=true;metroPedDownPose489(actor,call.injuredHeading||0);
 if(!call.injuryVisual489)metroPedestrianMarker489(call);
}
function metroEmsReleasePedestrian489(call){
 if(!call)return;
 if(call.injuryVisual489){scene.remove(call.injuryVisual489.group);call.injuryVisual489=null;}
 let subject=call.injuredSubject,actor=call.injuredActor;
 if(subject?.population489){let pop=subject.population489;pop.actor=null;Object.assign(pop,metroPedSlot489(pop.id,(pop.generation||0)+1));subject.population489=null;subject.e=null;subject.injured489=false;}
 else if(subject){subject.injured489=false;subject.evacuated489=true;}
 if(actor){
  actor.userData.metroPedInjured489=false;
  if(actor.parent&&actor.parent!==call.injuredParent)actor.parent.remove(actor);
  if(call.injuredParent&&actor.parent!==call.injuredParent)call.injuredParent.add(actor);
  if(call.injuryLocalPos)actor.position.copy(call.injuryLocalPos);
  if(call.injuryLocalRot)actor.rotation.copy(call.injuryLocalRot);
  actor.visible=false;
 }
 call.injuredActor=null;call.injuredSubject=null;
}
function metroPedestrianImpact489(px,pz,ph,now,playerControlled=false){
 if(!playerControlled||Math.abs(s)<6)return false;let hw=(taxi.userData.hitW||2.2)+.55,hl=(taxi.userData.hitL||4.7)+.65,ux=Math.cos(ph),uz=-Math.sin(ph),vx=Math.sin(ph),vz=Math.cos(ph),hits=[];
 for(let w of sidewalkWalkers)if(w?.actor?.visible&&!w.injured489)hits.push([w,w.actor]);
 for(let p of pedestrians)if(p?.person?.visible&&!p.injured489)hits.push([p,p.person]);
 for(let [subject,actor] of hits){if(actor.userData.metroPedInjured489)continue;let p=actor.getWorldPosition(metroPedHitPos489);if(Math.abs(p.y-y)>4)continue;let dx=p.x-px,dz=p.z-pz;if(Math.abs(dx*ux+dz*uz)>hw||Math.abs(dx*vx+dz*vz)>hl)continue;let call=metroEmsQueuePedestrian489(subject,actor,now);if(!call)continue;subject.injured489=true;if(subject.population489)subject.population489.injured489=true;call.injuredHeading=ph;metroPedDownPose489(actor,ph);metroPedestrianMarker489(call);s=0;playerSlideX=playerSlideZ=0;metroPedestrianAlert489('Pedestrian injured — ambulance requested','הולך רגל נפגע — אמבולנס הוזעק');return true;}
 return false;
}
function playerVehicleContact(px,pz,ph,now,playerControlled=false){if(metroTestActive383)return false;if(metroPedestrianImpact489(px,pz,ph,now,playerControlled))return true;
// Remote player vehicles are non-solid to the local player; NPC collisions remain enabled.
for(let a of nearbyTraffic(px,pz)){if(a.g.userData.overlapHidden||!a.g.parent)continue;let g=a.g;if(Math.abs(g.position.y-y)>2.8||Math.hypot(px-g.position.x,pz-g.position.z)>19)continue;let n=bodyNormal(null,px,pz,ph,a,g.position.x,g.position.z,g.rotation.y);if(n&&n.depth>.015){noteStuckBlocker(g);if(!resolveVehicleContact(null,a,n,now)){let inward=(-Math.sin(h)*s+playerSlideX)*n.x+(-Math.cos(h)*s+playerSlideZ)*n.z;if(inward>0){s*=.18;playerSlideX*=.45;playerSlideZ*=.45;}}return true;}}
 for(let g of parkedCars){if(g.userData.overlapHidden||Math.abs(g.position.y-y)>2.8||Math.hypot(px-g.position.x,pz-g.position.z)>19)continue;let a=parkedImpactState(g),n=bodyNormal(null,px,pz,ph,a,g.position.x,g.position.z,g.rotation.y);if(n&&n.depth>.015){noteStuckBlocker(g);if(!resolveVehicleContact(null,a,n,now)){s*=.18;playerSlideX*=.45;playerSlideZ*=.45;}return true;}}return false;
}
function trafficVehicleContact(a,p,heading,nearby,now){let g=a.g;for(const peer of peers.values()){let q=peer.pos;if(now-peer.last>2500||Math.abs(q.y-p.y)>3||Math.hypot(p.x-q.x,p.z-q.z)>20)continue;if(boxesOverlap(p.x,p.z,heading,g.userData.hitW||2.22,g.userData.hitL||4.73,q.x,q.z,peer.h,2.22,4.73)){a.v=0;a.braking=true;return true;}}
 if(vehicleHitsPlayer(g,p,heading)){let n=bodyNormal(a,p.x,p.z,heading,null,x,z,h);if(!resolveVehicleContact(a,null,n,now))a.v=0;a.braking=true;return true;}
 for(let b of nearby){if(b===a||Math.abs(b.g.position.y-p.y)>3||Math.hypot(b.g.position.x-p.x,b.g.position.z-p.z)>20)continue;let n=bodyNormal(a,p.x,p.z,heading,b,b.g.position.x,b.g.position.z,b.g.rotation.y);if(n&&n.depth>.015){a.v=0;a.braking=true;a.directorContactAt??=now;return true;}}
 for(let other of parkedCars){if(other===g||Math.abs(other.position.y-p.y)>3||Math.hypot(other.position.x-p.x,other.position.z-p.z)>20)continue;let b=parkedImpactState(other),n=bodyNormal(a,p.x,p.z,heading,b,other.position.x,other.position.z,other.rotation.y);if(n&&n.depth>.015){a.v=0;a.braking=true;return true;}}a.directorContactAt=null;return false;
}
function safeBumpMove(a,px,pz){let g=a.g,p=g.position,ref=p.y-.15,yy=surfaceHeight(px,pz,ref),w=g.userData.hitW||2.22,l=g.userData.hitL||4.73,angle=g.rotation.y;if(Math.abs(yy-ref)>.6||!roadFootprint(px,pz,yy,1.6)&&!inParking(px,pz,0))return null;if(!collisionGrid)initCollisionGrid();
 if(outsideMainWorld(px,pz))return null;
 for(let o of spatialAt(collisionGrid.obs,px,pz)){if(boxesOverlap(px,pz,angle,w,l,o.x,o.z,0,o.w/2,o.d/2))return null;}
 for(let t of spatialAt(collisionGrid.trees,px,pz))if(boxesOverlap(px,pz,angle,w,l,t.x,t.z,0,.8,.8))return null;
 if(Math.abs(yy-y)<2.8&&boxesOverlap(px,pz,angle,w,l,x,z,h,taxi.userData.hitW,taxi.userData.hitL))return null;
 for(let b of ai){if(b===a||Math.abs(b.g.position.y-yy)>2.8||Math.hypot(px-b.g.position.x,pz-b.g.position.z)>20)continue;if(boxesOverlap(px,pz,angle,w,l,b.g.position.x,b.g.position.z,b.g.rotation.y,b.g.userData.hitW||2.22,b.g.userData.hitL||4.73))return null;}
 for(let b of parkedCars){if(b===g||Math.abs(b.position.y-yy)>2.8||Math.hypot(px-b.position.x,pz-b.position.z)>20)continue;if(boxesOverlap(px,pz,angle,w,l,b.position.x,b.position.z,b.rotation.y,b.userData.hitW||2.22,b.userData.hitL||4.73))return null;}
 return yy+.15;
}
function stepTrafficImpact(a,dt){a.impactCooldown=Math.max(0,(a.impactCooldown||0)-dt);if(!(a.impactRemaining>0))return false;
 let g=a.g,p=g.position,dx=(a.impactVX||0)*dt,dz=(a.impactVZ||0)*dt,ox=(a.impactOffsetX||0)+dx,oz=(a.impactOffsetZ||0)+dz,limit=a.parked?.55:1.35;
 if(Math.hypot(ox,oz)>limit){let k=limit/Math.hypot(ox,oz);dx=ox*k-(a.impactOffsetX||0);dz=oz*k-(a.impactOffsetZ||0);}
 let yy=safeBumpMove(a,p.x+dx,p.z+dz);if(yy!==null){p.x+=dx;p.z+=dz;p.y=yy;a.impactOffsetX=(a.impactOffsetX||0)+dx;a.impactOffsetZ=(a.impactOffsetZ||0)+dz;rollVehicleWheels(g,dx*(-Math.sin(g.rotation.y))+dz*(-Math.cos(g.rotation.y)),0,dt);}
 let decay=Math.exp(-dt*9);a.impactVX*=decay;a.impactVZ*=decay;a.impactRemaining=Math.max(0,a.impactRemaining-dt);a.v*=Math.exp(-dt*5);a.braking=true;for(let l of g.userData.rearLights||[])l.material=trafficBrake;return true;
}
function offsetTrafficPoint(a,p,dt){let ox=a.impactOffsetX||0,oz=a.impactOffsetZ||0;if(Math.abs(ox)+Math.abs(oz)<.001){p._impactX=0;p._impactZ=0;return p;}let decay=Math.exp(-dt*1.9);p._impactX=ox*decay;p._impactZ=oz*decay;let bx=p.x,bz=p.z;p.x+=p._impactX;p.z+=p._impactZ;if(!a.specialPark&&!roadFootprint(p.x,p.z,p.y,-.1)){p.x=bx;p.z=bz;p._impactX=p._impactZ=0;}let yy=surfaceHeight(p.x,p.z,p.y);if(Math.abs(yy-p.y)<.7)p.y=yy;return p;}
function overlapCar(px,pz,ph,qx,qz,qh,qw,qd){return boxesOverlap(px,pz,ph,taxi.userData.hitW,taxi.userData.hitL,qx,qz,qh,qw,qd);}
function vehicleHitsPlayer(g,p,heading){return Math.abs(p.y-y)<2.8&&Math.hypot(p.x-x,p.z-z)<19&&boxesOverlap(p.x,p.z,heading,g.userData.hitW||2.22,g.userData.hitL||4.73,x,z,h,taxi.userData.hitW,taxi.userData.hitL);}
let collisionGrid=null;function initCollisionGrid(){collisionGrid={obs:new Map(),trees:new Map()};for(let o of obs)spatialAdd(collisionGrid.obs,o,o.x-o.w/2-7,o.x+o.w/2+7,o.z-o.d/2-7,o.z+o.d/2+7);for(let q of trees)spatialAdd(collisionGrid.trees,q,q.x-8,q.x+8,q.z-8,q.z+8);}
function solidAt(px,pz,ph){if(metroTestActive383)return !metroCourseInside383(px,pz,-3);if(oasisRadius(px,pz)<1.12||lavaDistance(px,pz)<2.5)return true;if(!collisionGrid)initCollisionGrid();if(metroTollSolid437(px,pz,ph)||terrainBlocked(px,pz,ph)||workZoneSolid(px,pz,ph))return true;if(outsideMainWorld(px,pz))return true;for(const o of spatialAt(collisionGrid.obs,px,pz)){if(Math.abs(px-o.x)>o.w/2+6||Math.abs(pz-o.z)>o.d/2+6)continue;for(let v of o.solidVolumes?.length?o.solidVolumes:[o]){if(Number.isFinite(v.baseY)&&Number.isFinite(v.height)&&(y+taxi.userData.bodyHeight<v.baseY||y>v.baseY+v.height))continue;if(overlapCar(px,pz,ph,v.x,v.z,v===o?(o.angle||0):0,v.w/2,v.d/2))return true;}}for(const g of [...nearbyTraffic(px,pz).map(a=>a.g),...parkedCars]){if(g.userData.overlapHidden||!g.parent)continue;if(Math.abs(g.position.y-y)<2.8&&Math.hypot(px-g.position.x,pz-g.position.z)<19&&overlapCar(px,pz,ph,g.position.x,g.position.z,g.rotation.y,g.userData.hitW||2.22,g.userData.hitL||4.73)){if(trackSolidBlocker)noteStuckBlocker(g);return true;}}for(const q of spatialAt(collisionGrid.trees,px,pz)){if(q.stormRemoved)continue;if(Math.hypot(px-q.x,pz-q.z)<7&&overlapCar(px,pz,ph,q.x,q.z,0,.8,.8))return true;}return false;}
function junctionHeightAt(id,px,pz){let data=junctionShape(id),poly=data.meshPoly||data.poly;if(poly.length<3)return null;let tris=data.fastRoadTriangles||(data.fastRoadTriangles=(data.roadTriangles||(data.roadTriangles=T.ShapeUtils.triangulateShape(poly.map(p=>new T.Vector2(p.x,p.z)),[]))).map(([i,j,k])=>{let a=poly[i],b=poly[j],d=poly[k],ux=b.x-a.x,uz=b.z-a.z,vx=d.x-a.x,vz=d.z-a.z;return {a,b,d,ux,uz,vx,vz,den:ux*vz-uz*vx};}).filter(t=>Math.abs(t.den)>=1e-8));for(let {a,b,d,ux,uz,vx,vz,den} of tris){let qx=px-a.x,qz=pz-a.z,u=(qx*vz-qz*vx)/den,v=(ux*qz-uz*qx)/den;if(u>=-.0001&&v>=-.0001&&u+v<=1.0001)return a.y+(b.y-a.y)*u+(d.y-a.y)*v;}return null;}
function surfaceHeight(px,pz,ref){if(metroTestActive383)return metroCourse383.y;if(metroCourseInside383(px,pz)&&Math.abs(ref-metroCourse383.y)<10)return metroCourse383.y;
 let access=parkingDrivewayAt(px,pz,.30);if(access&&Math.abs(ref-access.y)<8)return access.y;let terminal=terminalCircleAt(px,pz,ref,1.5);if(terminal)return terminalSurfaceY(terminal,px,pz);let motorway=goldenRoadHeight(px,pz,1.2);if(motorway!==null)return motorway;
 if(Math.abs(px-parking.x)<=parking.w/2&&Math.abs(pz-parking.z)<=parking.d/2&&Math.abs(ref-nodes[parkingEnd].y)<8)return nodes[parkingEnd].y;
 if(!footprintGrid)initFootprintGrid();if(!coastalWorldActive&&Math.abs(px-skiResort.x)<skiResort.w/2&&Math.abs(pz-skiResort.z)<skiResort.d/2&&Math.abs(ref-nodes[skiLot].y)<10)return nodes[skiLot].y;
 let hw=motorwayHeightAt(px,pz,ref,1.9);let best=hw,score=hw===null?Infinity:Math.abs(hw-ref)*3;const rr=Math.hypot(px-40,pz-40);if(ringSet.size&&rr>=27.3&&rr<=42.8&&Math.abs(ref)<6)return 0;
 for(let id of spatialAt(junctionGrid,px,pz)){if(Math.abs(nodes[id].y-ref)>8)continue;let yy=junctionHeightAt(id,px,pz);if(yy!==null&&Math.abs(yy-ref)<10){let k=Math.abs(yy-ref)*3;if(k<score){score=k;best=yy;}}}if(best!==null&&score<.45)return best;
 for(const e of spatialAt(footprintGrid,px,pz)){if(e.high||e.ramp)continue;let dx=e.q.x-e.p.x,dz=e.q.z-e.p.z,l2=dx*dx+dz*dz;if(l2<.001)continue;let len=Math.sqrt(l2),raw=((px-e.p.x)*dx+(pz-e.p.z)*dz)/l2,t=T.MathUtils.clamp(raw,0,1),d=Math.hypot(px-e.p.x-dx*t,pz-e.p.z-dz*t),yy=roadDeckY(e,t),k=d+Math.abs(yy-ref)*3,side=Math.sign(dx*(pz-e.p.z)-dz*(px-e.p.x)),pad=e.dirt?1.6:2.7;if(raw>=-pad/len&&raw<=1+pad/len&&d<widthAt(e,t)/2+bayExtent(e,t,side)+pad&&k<score&&Math.abs(yy-ref)<10){best=yy;score=k;}}
 return best===null?skiMeshHeight(px,pz)-.15:best;
}
function terrainBlocked(px,pz,ph){if(metroEastRidge426(px,pz)>.25&&!roadFootprint(px,pz,y,.5))return true;if(coastalWorldActive&&px<METRO_EXT_W420/2&&waterGap(px,pz)<8&&!roadFootprint(px,pz,y,1.2))return true;if(outsideMainWorld(px,pz)||inGoldenRiver(px,pz)&&goldenRoadHeight(px,pz,-.2)===null)return true;let cy=surfaceHeight(px,pz,y),on=roadFootprint(px,pz,cy,1.8)||inParking(px,pz,0);if(Math.abs(cy-y)>(on?2.8:1.8))return true;let sn=Math.sin(ph),cs=Math.cos(ph);for(const f of (busMode?[-5.4*busVehicle.length,3.95*busVehicle.length]:[-2.95*vehicle.length,2.95*vehicle.length]))for(const l of (busMode?[-1.95,1.95]:[-2.13,2.13])){let xx=px-sn*f+cs*l,zz=pz-cs*f-sn*l,sy=surfaceHeight(xx,zz,cy),wheelOn=roadFootprint(xx,zz,sy,1.6)||inParking(xx,zz,0);if(Math.abs(sy-cy)>(wheelOn?2.8:2.1))return true;if(!wheelOn&&(skiMeshHeight(xx,zz)>sy+1.8||coastalWorldActive&&xx<METRO_EXT_W420/2&&waterGap(xx,zz)<6))return true;}return false;}
// Wheel contacts use the actual rendered ground, not the analytical height field.

function metroContactPlane470(contacts,ref){
 let n=contacts.length;if(n<3)return {a:0,b:0,c:ref};let mx=0,mz=0,my=0;
 for(let q of contacts){mx+=q.x;mz+=q.z;my+=q.y;}mx/=n;mz/=n;my/=n;
 let xx=0,zz=0,xz=0,xy=0,zy=0;for(let q of contacts){let dx=q.x-mx,dz=q.z-mz,dy=q.y-my;xx+=dx*dx;zz+=dz*dz;xz+=dx*dz;xy+=dx*dy;zy+=dz*dy;}
 let det=xx*zz-xz*xz,a=det>1e-5?(xy*zz-zy*xz)/det:0,b=det>1e-5?(zy*xx-xy*xz)/det:0;
 a=Math.max(-.38,Math.min(.38,a));b=Math.max(-.48,Math.min(.48,b));return {a,b,c:my-a*mx-b*mz};
}
function metroWheelMount470(g,w){
 let X=w.position.x,Z=w.position.z,offsetY=0,sx=1,sy=1,sz=1;
 for(let p=w.parent;p&&p!==g;p=p.parent){X=X*p.scale.x+p.position.x;Z=Z*p.scale.z+p.position.z;offsetY=offsetY*p.scale.y+p.position.y;sx*=p.scale.x;sy*=p.scale.y;sz*=p.scale.z;}
 return {x:X,z:Z,offsetY,sx,sy,sz};
}
function metroContactHeight470(xx,zz,ref,fallback,maxDelta=2.8){
 let height=surfaceHeight(xx,zz,ref)+.15;
 return Number.isFinite(height)&&Math.abs(height-fallback)<=maxDelta?height:fallback;
}
function alignChassis(g,ref,dt,lean=0,dive=0,gradeHint=0){
 let wheels=wheelPivots(g);if(wheels.length<4||!Number.isFinite(ref))return;
 let h=g.rotation.y,cs=Math.cos(h),sn=Math.sin(h),p=g.position,contacts=[],heavy=['bus','truck','van'].includes(g.userData.kind),limit=heavy?.30:.23,centre=ref+.15;
 // Project each axle onto the rendered surface. The same calculation works for 4/6 wheels and long buses.
 for(let w of wheels){let mount=metroWheelMount470(g,w),xx=p.x+cs*mount.x+sn*mount.z,zz=p.z-sn*mount.x+cs*mount.z,expected=centre-Math.tan(gradeHint)*mount.z;
  let yy=metroContactHeight470(xx,zz,ref,expected,Math.max(1.45,Math.abs(mount.z)*.43+.55));contacts.push({...mount,w,y:yy});}
 let fit=metroContactPlane470(contacts,centre),basePitch=-Math.atan(fit.b),baseRoll=Math.atan(fit.a*Math.cos(basePitch)),k=1-Math.exp(-Math.max(.001,dt)*(heavy?12:17));
 let state=g._chassis470,changed=!state||state.wheels!==wheels||Math.hypot(p.x-state.x,p.z-state.z)>Math.max(8,dt*100)||Math.abs(fit.c-(state?.y??fit.c))>2.3;
 let pitch=T.MathUtils.clamp(basePitch+dive,-.46,.46),roll=T.MathUtils.clamp(baseRoll+lean,-.34,.34);
 g.rotation.order='YXZ';g.rotation.x=changed?pitch:T.MathUtils.lerp(g.rotation.x,pitch,k);g.rotation.z=changed?roll:T.MathUtils.lerp(g.rotation.z,roll,k);
 let cx=Math.cos(g.rotation.x),sx=Math.sin(g.rotation.x),cz=Math.cos(g.rotation.z),sz=Math.sin(g.rotation.z),vertical=Math.max(.65,cx*cz),originY=fit.c;
 // A bounded body offset, rather than extending a wheel outside its arch.
 let low=-Infinity,high=Infinity;
 for(let q of contacts){let base=cx*sz*q.x-sx*q.z+vertical*q.offsetY,offset=q.y-base;low=Math.max(low,offset-limit*vertical);high=Math.min(high,offset+limit*vertical);}
 if(low<=high)originY=T.MathUtils.clamp(originY,low,high);else originY=(low+high)*.5;
 g.position.y=originY;g._smoothChassisY=originY;g._chassis470={x:p.x,z:p.z,y:originY,wheels};
 for(let q of contacts){let w=q.w,u=w.userData,base=cx*sz*q.x-sx*q.z+vertical*q.offsetY,compression=T.MathUtils.clamp((q.y-originY-base)/vertical,-limit,limit);
  // Cancel the model's length/height scaling on the tire so a limousine and SUV keep round wheels.
  w.scale.set(1/Math.max(.1,q.sx),1/Math.max(.1,q.sy),1/Math.max(.1,q.sz));w.position.y=(u.radius+compression)/Math.max(.1,q.sy);
 }
}

function metroGradeDrive424(dt){if(metroTestActive383||busAnimation||Math.abs(s)<.035&&drive.gas<.015)return;let dir=Math.abs(s)>.035?Math.sign(s):drive.reverse?-1:1,dx=-Math.sin(h)*dir,dz=-Math.cos(h)*dir,front=surfaceHeight(x+dx*3,z+dz*3,y),back=surfaceHeight(x-dx*3,z-dz*3,y),grade=T.MathUtils.clamp((front-back)/6,-.16,.16);if(!Number.isFinite(grade)||drive.brake>.02)return;let velocity=Math.abs(s),delta=-grade*9.81*dt;if(drive.gas>.015&&grade>0)delta*=.55;if(drive.gas<.015&&velocity<.3)return;s=dir*Math.max(0,Math.min(busMode?busVehicle.max:vehicle.max,velocity+delta));}
function alignVehicle(dt){taxi.rotation.y=h;rollVehicleWheels(taxi,playerWheelTravel,roadWheelAngle,dt);let st=taxi._drivePose470,acc=st?T.MathUtils.clamp((s-st.s)/Math.max(.01,dt),-12,12):0,turn=st?Math.atan2(Math.sin(h-st.h),Math.cos(h-st.h))/Math.max(.01,dt):0;taxi._drivePose470={s,h};let lean=T.MathUtils.clamp(-turn*Math.abs(s)*.0012+playerImpactRock*.15,-.032,.032),dive=T.MathUtils.clamp(-acc*.0019,-.022,.022);alignChassis(taxi,y,dt,lean,dive);}
function moveSolid(dt,now,oldHeading){if(metroFirstCourseLocked490()){s=0;playerSlideX=playerSlideZ=playerWheelTravel=0;return;}if(metroTestActive383&&Date.now()<metroTestActive383.countdownUntil){s=0;playerSlideX=playerSlideZ=0;playerWheelTravel=0;return;}
 playerImpactCooldown=Math.max(0,playerImpactCooldown-dt);playerImpactRock*=Math.exp(-dt*7);playerWheelTravel=0;
 if(Math.abs(s)<.02&&drive.gas<.01&&Math.hypot(playerSlideX,playerSlideZ)<.02){s=0;return;}
 if(solidAt(x,z,h))h=oldHeading;
 // Move the bus around its rear axle rather than rotating the long body at its center.
  let turn=busMode?Math.atan2(Math.sin(h-oldHeading),Math.cos(h-oldHeading)):0,mid=busMode?oldHeading+turn/2:h;
  let lateral=busMode&&dt>0?-turn*5.4/dt:0;
  let vx=-Math.sin(mid)*s+Math.cos(mid)*lateral+playerSlideX,vz=-Math.cos(mid)*s-Math.sin(mid)*lateral+playerSlideZ,travel=Math.hypot(vx,vz)*dt,steps=Math.max(1,Math.ceil(travel/.22)),dx=vx*dt/steps,dz=vz*dt/steps;
 for(let i=0;i<steps;i++){if(playerVehicleContact(x+dx,z+dz,h,now,true)){metroBlocked438=true;break;}
  trackSolidBlocker=true;let blocked;try{blocked=solidAt(x+dx,z+dz,h);}finally{trackSolidBlocker=false;}if(!blocked){x+=dx;z+=dz;y=surfaceHeight(x,z,y);playerWheelTravel+=dx*(-Math.sin(h))+dz*(-Math.cos(h));continue;}
  metroBlocked438=true;let impact=Math.abs(s),sign=Math.sign(s);s=0;playerSlideX=playerSlideZ=0;if(impact>2){let retreat=Math.min(.23,impact*.008),bx=x+Math.sin(h)*sign*retreat,bz=z+Math.cos(h)*sign*retreat;if(!solidAt(bx,bz,h)){x=bx;z=bz;}warnDrive('Collision! Drive carefully',now,.10);playContactSound(impact);}break;
 }
 let decay=Math.exp(-dt*(7-3*localWeather.power));playerSlideX*=decay;playerSlideZ*=decay;
}
// Road-edge warning uses the actual paved footprint, including junctions and bus bays.
const roadExit={active:false,outSince:null,inSince:null,lastSample:-Infinity,lastAlert:-Infinity,pulseUntil:0,input:'keyboard'};
const roadExitNotice=document.createElement('div');
roadExitNotice.setAttribute('role','status');roadExitNotice.setAttribute('aria-live','polite');
roadExitNotice.style.cssText='position:fixed;top:109px;left:50%;transform:translateX(-50%);z-index:25;display:none;pointer-events:none;max-width:90vw;box-sizing:border-box;padding:10px 18px;border:1px solid #ffb4a8;border-radius:9px;background:#812b27ed;color:white;font:bold 14px Arial;text-align:center;box-shadow:0 4px 15px #0004';
document.body.append(roadExitNotice);
function roadExitMessage(){return signIsHebrew()?'אזהרה: יצאת מהכביש — חזור לנתיב':'WARNING: OFF ROAD — RETURN TO THE LANE';}
function roadExitHaptics(){
 try{
  if(roadExit.input==='touch'){if(typeof navigator.vibrate==='function')navigator.vibrate([95,55,95]);return;}
  if(roadExit.input!=='controller')return;
  let p=controller();if(!p)return;
  let a=p.vibrationActuator;
  if(a?.playEffect){let type=a.effects?.includes('dual-rumble')||!a.effects?'dual-rumble':a.effects[0];if(type==='dual-rumble'){Promise.resolve(a.playEffect(type,{startDelay:0,duration:230,strongMagnitude:.36,weakMagnitude:.65})).catch(()=>{});return;}}
  let actuators=Array.from(p.hapticActuators||[]);for(let act of actuators)if(act?.pulse)Promise.resolve(act.pulse(.55,230)).catch(()=>{});
 }catch(e){/* Unsupported hardware: visual and audible warning remain available. */}
}
function roadExitBeep(){
 try{if(!audioEffects||document.hidden)return;initSound();let play=()=>{if(!soundCtx||soundCtx.state!=='running'||!fxGain||!roadExit.active)return;let t=soundCtx.currentTime+.015;tone(880,t,.105,.16,fxGain,'sine');tone(660,t+.15,.115,.14,fxGain,'sine');};if(soundCtx?.state==='running')play();else if(soundCtx)soundCtx.resume().then(play).catch(()=>{});}catch(e){}
}
function clearRoadExit(){if(roadExit.active){roadExit.active=false;dashForce=true;}roadExit.outSince=roadExit.inSince=null;roadExit.pulseUntil=0;roadExitNotice.style.display='none';}
function updateRoadExit(now){if(metroTestActive383){clearRoadExit();return;}
 if(document.hidden||inputPaused()||busAnimation||richMode||planetMode||georgeFlight||richFlight||window.taxiUpdating){clearRoadExit();return;}
 if(touchKeys.size)roadExit.input='touch';else if(keys.has('KeyW')||keys.has('KeyA')||keys.has('KeyS')||keys.has('KeyD')||keys.has('Space'))roadExit.input='keyboard';else if(controllerEnabled&&device&&(drive.wheel||drive.gas>.03||drive.brake>.03||Math.abs(drive.steer)>.08))roadExit.input='controller';
 if(now-roadExit.lastSample>=180){
  roadExit.lastSample=now;
  const moving=Math.abs(s)>1.6,park=inParking(x,z,2);
  let outside=false;
  if(!park){
   const cs=Math.cos(h),sn=Math.sin(h),half=busMode?1.75:1.65,front=busMode?5.3*busVehicle.length:2.65*vehicle.length,rear=busMode?-3.8*busVehicle.length:-2.65*vehicle.length;
   const on=(xx,zz)=>inParking(xx,zz,.8)||roadFootprint(xx,zz,surfaceHeight(xx,zz,y),.65);
   if(!on(x,z))outside=true;
   else for(let side of [-1,1]){let f=front,r=rear;if(!on(x-sn*f+cs*side*half,z-cs*f-sn*side*half)&&!on(x-sn*r+cs*side*half,z-cs*r-sn*side*half)){outside=true;break;}}
  }
  if(outside&&(moving||roadExit.active)){roadExit.inSince=null;if(roadExit.outSince===null)roadExit.outSince=now;if(!roadExit.active&&now-roadExit.outSince>=420){roadExit.active=true;roadExit.lastAlert=-Infinity;dashForce=true;}}
  else{roadExit.outSince=null;if(roadExit.inSince===null)roadExit.inSince=now;if(roadExit.active&&now-roadExit.inSince>=420)clearRoadExit();}
 }
 if(!roadExit.active)return;
 if(Math.abs(s)>1.6&&now-roadExit.lastAlert>=3100){roadExit.lastAlert=now;roadExit.pulseUntil=now+350;roadExitBeep();roadExitHaptics();dashForce=true;}
 roadExitNotice.textContent=roadExitMessage();roadExitNotice.dir=signIsHebrew()?'rtl':'ltr';roadExitNotice.style.display='block';
 let shake=roadExit.input==='keyboard'&&now<roadExit.pulseUntil?Math.sin((roadExit.pulseUntil-now)*.09)*2.5:0;
 roadExitNotice.style.transform='translateX(calc(-50% + '+shake.toFixed(2)+'px))';
}
function drawRoadExitOverlay(c,now){
 if(!roadExit.active)return;
 c.save();c.globalAlpha=1;c.shadowBlur=0;c.lineWidth=3;c.strokeStyle='#f56557';c.strokeRect(3,3,610,432);
 let offset=roadExit.input==='keyboard'&&now<roadExit.pulseUntil?Math.sin((roadExit.pulseUntil-now)*.09)*2:0;
 c.translate(offset,0);c.fillStyle='#9a322b';c.beginPath();c.roundRect(68,80,480,50,9);c.fill();c.strokeStyle='#ffb5a8';c.lineWidth=1.5;c.stroke();c.fillStyle='#fff';c.font='bold 17px Arial';c.textAlign='center';c.textBaseline='middle';c.direction=signIsHebrew()?'rtl':'ltr';metroNavText410(c,roadExitMessage(),308,105,450);c.restore();
}
function drivingFeedback(now,dt){let nearest=null,dd=Infinity;let candidates=footprintGrid?spatialAt(footprintGrid,x,z):edges;for(const e of candidates){let a=dist(x,z,e);if(Math.abs(a.y-y)<5&&a.d<dd){nearest=e;dd=a.d;}}let moving=Math.abs(s)>3,onRoad=nearest&&roadFootprint(x,z,y,1);let reserved=false;if(nearest?.transitLane){let dx=nearest.q.x-nearest.p.x,dz=nearest.q.z-nearest.p.z,l=Math.hypot(dx,dz)||1,offset=Math.abs(dx*(z-nearest.p.z)-dz*(x-nearest.p.x))/l;let t=T.MathUtils.clamp(((x-nearest.p.x)*dx+(z-nearest.p.z)*dz)/(l*l),0,1),a=mouth(nearest,nearest.a),b=mouth(nearest,nearest.b),crossingZone=t*l<a+22||(1-t)*l<b+22;reserved=!crossingZone&&offset>nearest.w/2-LANE_WIDTH&&offset<nearest.w/2;}if(nearest?.busOnly&&!busMode&&moving&&now>warningUntil)warnDrive('BUS ONLY — use another road',now,.03);else if(reserved&&!job&&!busMode&&moving&&now>warningUntil)warnDrive('BUS / TAXI lane — active jobs only',now,.03);offTime=moving&&!onRoad&&!inParking(x,z,2)?offTime+dt:0;fastTime=moving&&onRoad&&Math.abs(s)*100/60>speedLimit(nearest)+3?fastTime+dt:0;let wrong=false;if(onRoad&&!nearest.dirt&&!nearest.parking&&dd>2&&s>3){let vx=nearest.q.x-nearest.p.x,vz=nearest.q.z-nearest.p.z,cross=vx*(z-nearest.p.z)-vz*(x-nearest.p.x),forward=-Math.sin(h)*vx-Math.cos(h)*vz;wrong=cross*forward<0&&Math.abs(forward)>Math.hypot(vx,vz)*.7;}wrongTime=wrong?wrongTime+dt:0;if(offTime>1.5){warnDrive('Return to the road',now,.10);offTime=0;}else if(wrongTime>2){warnDrive('Wrong lane! Keep to your lane',now,.10);wrongTime=0;}else if(fastTime>2){warnDrive('Speed limit exceeded',now,.10);fastTime=0;}if(now<incidentWarningAt){driveWarning.textContent=weatherMapText('Vehicle contact — slow down and stop safely','התנגשות — האט ועצור בבטחה');warningUntil=Math.max(warningUntil,incidentWarningAt);}driveWarning.style.display=now<warningUntil?'block':'none';let stars=document.getElementById('liveStars');if(stars){let n=Math.max(1,Math.round(comfort*5));stars.textContent='★'.repeat(n)+'☆'.repeat(5-n);}}

function crossingActor(g,index){return humanRig(g,index,false);}
function pedestrianIcon(walking,on){
 let cv=document.createElement('canvas');cv.width=cv.height=128;let ctx=cv.getContext('2d');ctx.fillStyle='#151b20';ctx.fillRect(0,0,128,128);let color=on?(walking?'#38f080':'#ff4651'):(walking?'#203b2d':'#3b2428');ctx.fillStyle=color;ctx.strokeStyle=color;ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=13;
