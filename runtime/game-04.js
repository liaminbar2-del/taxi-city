function miamiSampleHeight536(x,z){if(!miamiTerrainData536)return NaN;let d=miamiTerrainData536,q=miamiGridCoords536(x,z),items=[[q.z0*921+q.x0,(1-q.u)*(1-q.v)],[q.z0*921+q.x1,q.u*(1-q.v)],[q.z1*921+q.x0,(1-q.u)*q.v],[q.z1*921+q.x1,q.u*q.v]],sum=0,total=0;for(const[k,w]of items)if(w>0&&d.gap[k]>=0){sum+=d.height[k]*w;total+=w;}if(total>.001)return sum/total;let best=-1,dist=Infinity;for(let j=Math.max(0,q.z0-2);j<=Math.min(820,q.z1+2);j++)for(let i=Math.max(0,q.x0-2);i<=Math.min(920,q.x1+2);i++){let k=j*921+i;if(d.gap[k]>=0){let r=(i-q.x0-q.u)**2+(j-q.z0-q.v)**2;if(r<dist){dist=r;best=k;}}}return best>=0?d.height[best]:NaN;}
async function miamiLoadTerrain536(){if(miamiTerrainData536)return true;try{const terrainParts=await Promise.all(Array.from({length:22},(_,part)=>fetch(new URL('runtime/miami-dem-2021.part-'+String(part).padStart(2,'0')+'.bin?v=546',document.baseURI),{cache:'force-cache'}).then(response=>{if(!response.ok)throw new Error('DEM tile unavailable: '+response.status);return response.arrayBuffer();})));const bitmap=await createImageBitmap(new Blob(terrainParts,{type:'image/png'}));if(bitmap.width!==921||bitmap.height!==821)throw new Error('Unexpected DEM grid dimensions');const canvas=document.createElement('canvas');canvas.width=bitmap.width;canvas.height=bitmap.height;const context=canvas.getContext('2d',{willReadFrequently:true});context.drawImage(bitmap,0,0);bitmap.close?.();const pixels=context.getImageData(0,0,canvas.width,canvas.height).data,height=new Float32Array(921*821),gap=new Float32Array(921*821);for(let i=0;i<height.length;i++){const k=i*4,value=pixels[k]*256+pixels[k+1],edge=pixels[k+2],distance=edge&127;height[i]=miamiTerrainHeightMin536+value/65535*(miamiTerrainHeightMax536-miamiTerrainHeightMin536);gap[i]=edge&128?distance:-Math.max(.1,distance);}miamiTerrainData536={height,gap};window.metroMiamiTerrain536={source:'Miami-Dade County and GPI Geospatial, 2021 5-ft hydro-enforced DEM',grid:[921,821],sampleSpacingGameMeters:10,extent:{west:-80.2866666667,east:-80.1266666667,south:25.705,north:25.835},heightMeters:[miamiTerrainHeightMin536,miamiTerrainHeightMax536]};console.info('Loaded measured Miami terrain',window.metroMiamiTerrain536);return true;}catch(error){console.warn('Measured Miami terrain could not be loaded; using fallback terrain',error);window.metroMiamiTerrain536={source:'fallback',error:String(error)};return false;}}
metroJungle420=()=>false;
metroEastRidge426=()=>0;
metroBoundary427=(x,z)=>Math.min(4600-Math.abs(x),4100-Math.abs(z));
metroRiverGap427=(x,z)=>miamiTerrainData536?miamiSampleGap536(x,z):miamiRiverDistanceV2(x,z);
metroRawWaterGap433=function(x,z){
 if(miamiTerrainData536)return miamiSampleGap536(x,z);
 const mainland=polyGap(x,z,miamiMainlandV2),bay=-polyGap(x,z,miamiBiscayneBayV2);
 let land=Math.min(mainland,bay,-polyGap(x,z,miamiFloridaBayV2));
 for(const island of miamiIslandsV2)land=Math.max(land,polyGap(x,z,island));
 const bankNoise=3.2*Math.sin(x*.019+z*.013)+2.1*Math.sin(x*.041-z*.027)+1.2*Math.cos(z*.063+x*.052);
 return Math.min(land+bankNoise,miamiRiverDistanceV2(x,z),metroBoundary427(x,z));
};
metroCleanIslands465=async function(){
 metroIslandMask465=null;
 metroShoreGrid433?.fill(NaN);
 window.metroIslandAudit465={mode:'Miami V2',retainedIslands:miamiIslandsV2.length,gridMeters:20};
};
function miamiLandHeightV2(x,z){
 const measured=miamiSampleHeight536(x,z);if(Number.isFinite(measured))return measured;
 const ridgeLine=890+90*Math.sin(z*.00085)+36*Math.sin(z*.0024);
 const westLowland=.65+1.1*smooth((x+4400)/5700);
 const sandyFlatlands=1.35*smooth((z-350)/2300)*Math.exp(-(((x-70)/1850)**2));
 const bigCypress=2.0*(1-smooth((x+2800)/1300))*smooth((z-650)/1100);
 const limestoneRidge=5.3*Math.exp(-(((x-ridgeLine)/420)**2))*smooth((z+3300)/800)*smooth((4100-z)/900);
 const ridgeShoulder=1.4*Math.exp(-(((x-ridgeLine)/980)**2));
 const coastMarsh=1.2*smooth((x-940)/240)*(1-smooth((x-1520)/420));
 let hammock=0;for(const [cx,cz,rx,rz,h] of miamiTreeIslandsV2)hammock=Math.max(hammock,h*Math.exp(-((((x-cx)/rx)**2+((z-cz)/rz)**2)*1.15)));
 const gentleTexture=.16*Math.sin(x*.012+z*.008)+.11*Math.cos(z*.020-x*.014)+.08*Math.sin((x-z)*.037);
 return Math.max(.15,Math.min(10.8,westLowland+sandyFlatlands+bigCypress+limestoneRidge+ridgeShoulder-coastMarsh+hammock+gentleTexture));
}
coastalTerrain=function(x,z){
 const gap=waterGap(x,z);
 if(gap<=0)return -15+Math.max(0,1+gap/40)*3;
 const h=miamiLandHeightV2(x,z);
 if(miamiTerrainData536&&Number.isFinite(h))return T.MathUtils.lerp(-1.9,h,smooth(gap/10));
 return T.MathUtils.lerp(-1.9,h,smooth(gap/22));
};
terrainMeshHeight=(x,z)=>coastalTerrain(x,z);
metroTerrainTint432=function(x,z,h){
 const gap=waterGap(x,z),elevation=miamiSampleHeight536(x,z),ground=Number.isFinite(elevation)?elevation:h;let color;
 if(x>1700&&gap<52&&ground<2.6)color=new T.Color(0xd7c99d); // Atlantic-facing Miami Beach sand
 else if(gap<42&&ground<2.6)color=new T.Color(0x718a73); // bay and wetland shore
 else if(ground<.7)color=new T.Color(0x536d50); // low wet ground
 else if(ground<2.3)color=new T.Color(0x72885b);
 else if(ground<5.5)color=new T.Color(0x879565); // subtle limestone ridge and higher ground
 else color=new T.Color(0xa29b73);
 const mottle=.98+.018*Math.sin(x*.031+z*.017)+.014*Math.cos(z*.047-x*.029),elevationShade=1+Math.max(-.05,Math.min(.065,(ground-1)*.006));
 return color.multiplyScalar(mottle*elevationShade);
};
function miamiBuildRiverSurfaces535(){
 if(miamiBuildRiverSurfaces535.done)return;
 miamiBuildRiverSurfaces535.done=true;
 if(miamiTerrainData536)return; // measured ground data supplies the real drainage and shorelines
 const material=new T.MeshStandardMaterial({color:0x58aab4,roughness:.33,metalness:.03,transparent:true,opacity:.96,depthWrite:false,side:T.DoubleSide});
 for(const channel of miamiWaterPathsV2){
  const positions=[],indices=[],pts=channel.points;
  for(let i=0;i<pts.length;i++){
   const before=pts[Math.max(0,i-1)],after=pts[Math.min(pts.length-1,i+1)],dx=after[0]-before[0],dz=after[1]-before[1],len=Math.hypot(dx,dz)||1,nx=-dz/len,nz=dx/len,half=channel.width*.5;
   positions.push(pts[i][0]+nx*half,-1.72,pts[i][1]+nz*half,pts[i][0]-nx*half,-1.72,pts[i][1]-nz*half);
   if(i){const k=i*2;indices.push(k-2,k-1,k,k-1,k+1,k);}
  }
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));geometry.setIndex(indices);geometry.computeVertexNormals();
  const mesh=new T.Mesh(geometry,material);mesh.position.y=0;mesh.scale.set(MIAMI_WORLD_SCALE_V2,1,MIAMI_WORLD_SCALE_V2);mesh.frustumCulled=false;mesh.userData.metroMiamiRiver535=true;mesh.matrixAutoUpdate=false;mesh.updateMatrix();scene.add(mesh);
 }
}
function miamiPrepareWorld535(){
 if(miamiPrepareWorld535.ready)return;
 miamiPrepareWorld535.ready=true;
 scene.background=new T.Color(0xcbe1ea);
 terrainMaterial.map=null;terrainMaterial.bumpMap=null;terrainMaterial.bumpScale=0;terrainMaterial.envMapIntensity=0;terrainMaterial.vertexColors=true;terrainMaterial.needsUpdate=true;
 miamiBuildRiverSurfaces535();
}
function miamiTerrainOnlyRender535(now){
 if(!miamiTerrainOnlyRender535.ready){
  miamiTerrainOnlyRender535.ready=true;
  scene.fog=null;scene.background=new T.Color(0xcbe1ea);terrainMaterial.map=null;terrainMaterial.bumpMap=null;terrainMaterial.bumpScale=0;terrainMaterial.envMapIntensity=0;terrainMaterial.vertexColors=true;terrainMaterial.needsUpdate=true;
  renderer.domElement.id='miamiTerrainCanvas535';
  renderer.domElement.style.cssText+=';position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;display:block!important;touch-action:none!important;z-index:0!important';
  for(const entry of terrainChunkMeshes){const mesh=entry.mesh;mesh.scale.set(MIAMI_WORLD_SCALE_V2,1,MIAMI_WORLD_SCALE_V2);mesh.matrixAutoUpdate=true;mesh.updateMatrix();mesh.frustumCulled=false;mesh.userData.metroMiamiTerrain535=true;}
  for(const object of scene.children)if(object.userData?.metroStormSea401){object.scale.set(MIAMI_WORLD_SCALE_V2,1,MIAMI_WORLD_SCALE_V2);object.matrixAutoUpdate=true;object.updateMatrix();object.frustumCulled=false;}
  miamiBuildRiverSurfaces535();
  const style=document.createElement('style');style.textContent='#miamiTerrainPanel535{position:fixed;z-index:2147483647;top:14px;right:14px;max-width:min(390px,calc(100vw - 28px));padding:16px 18px;border-radius:16px;background:#102b33e8;border:1px solid #c9f4e766;box-shadow:0 12px 34px #06202855;color:#f3fbf5;font:14px/1.55 Arial,sans-serif;backdrop-filter:blur(10px);direction:rtl}#miamiTerrainPanel535 strong{display:block;font-size:19px;margin-bottom:4px}#miamiTerrainPanel535 p{margin:8px 0 12px;color:#d9e9df}#miamiTerrainPanel535 .miamiLegend535{display:flex;flex-wrap:wrap;gap:6px}#miamiTerrainPanel535 .miamiLegend535 span{padding:4px 8px;border-radius:999px;background:#ffffff18;border:1px solid #ffffff20}#miamiTerrainPanel535 .miamiButtons535{display:flex;gap:7px;margin-top:12px}#miamiTerrainPanel535 button{border:1px solid #ffffff55;border-radius:9px;padding:7px 12px;background:#ffffff1c;color:#fff;font:bold 16px Arial;cursor:pointer}#miamiTerrainPanel535 .miamiScale535{font-size:12px;color:#b5d3cb;margin-top:9px}';document.head.append(style);
  const panel=document.createElement('section');panel.id='miamiTerrainPanel535';panel.lang='he';panel.innerHTML='<strong>מיאמי V2 · מפת שטח</strong><div>קרקע טבעית בלבד · מפרץ ביסקיין, פלורידה ביי, נהר מיאמי והאוורגליידס</div><p>השטח האמיתי נמוך וכמעט שטוח: ביצות, איי מנגרובים ורכס אבן גיר עדין. אין באזור הרים.</p><div class="miamiLegend535"><span>אוורגליידס וביצות</span><span>רכס אבן גיר</span><span>מנגרובים וחוף</span><span>מפרץ ונהר</span><span>איי פלורידה ביי</span></div><div class="miamiButtons535"><button type="button" data-miami-zoom535="in" aria-label="הגדל">＋</button><button type="button" data-miami-zoom535="out" aria-label="הקטן">－</button><button type="button" data-miami-zoom535="reset">איפוס תצוגה</button></div><div class="miamiScale535">גודל המפה: 16.1 × 14.35 ק״מ · פי 1.75 מהמפה הקודמת<br>גרירה להזזה · גלגלת או כפתורים לשינוי זום</div>';document.body.append(panel);
  miamiTerrainOnlyRender535.distance=0;miamiTerrainOnlyRender535.centerX=0;miamiTerrainOnlyRender535.centerZ=0;
  const reset=()=>{const a=innerWidth/Math.max(1,innerHeight),v=Math.tan(camera.fov*Math.PI/360);miamiTerrainOnlyRender535.distance=Math.max(16100/(2*v*a),14350/(2*v))*1.12;miamiTerrainOnlyRender535.centerX=0;miamiTerrainOnlyRender535.centerZ=0;};
  reset();
  const mapCanvas=document.createElement('canvas');mapCanvas.id='miamiMapCanvas535';mapCanvas.style.cssText='position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;display:block!important;touch-action:none!important;z-index:0!important;background:#5daab5';document.body.append(mapCanvas);renderer.domElement.style.setProperty('display','none','important');miamiTerrainOnlyRender535.mapCanvas=mapCanvas;
  const drawMap=()=>{miamiTerrainOnlyRender535.dirty=false;const dpr=Math.min(2,window.devicePixelRatio||1),w=innerWidth,h=innerHeight;if(mapCanvas.width!==Math.round(w*dpr)||mapCanvas.height!==Math.round(h*dpr)){mapCanvas.width=Math.round(w*dpr);mapCanvas.height=Math.round(h*dpr);}const ctx=mapCanvas.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);const sea=ctx.createLinearGradient(0,0,w,h);sea.addColorStop(0,'#73bbc0');sea.addColorStop(.55,'#5caab5');sea.addColorStop(1,'#367f94');ctx.fillStyle=sea;ctx.fillRect(0,0,w,h);const base=Math.min(w/16100,h/14350)*.92,zoom=Math.max(.58,Math.min(3.4,23000/(miamiTerrainOnlyRender535.distance||23000))),sc=base*zoom,ox=w/2-miamiTerrainOnlyRender535.centerX*sc,oy=h/2-miamiTerrainOnlyRender535.centerZ*sc;const p=(q)=>[ox+q[0]*MIAMI_WORLD_SCALE_V2*sc,oy+q[1]*MIAMI_WORLD_SCALE_V2*sc];const shape=(pts)=>{ctx.beginPath();for(let i=0;i<pts.length;i++){const q=p(pts[i]);if(i)ctx.lineTo(q[0],q[1]);else ctx.moveTo(q[0],q[1]);}ctx.closePath();};const fill=(pts,color)=>{shape(pts);ctx.fillStyle=color;ctx.fill();};const line=(pts,color,width,alpha=1)=>{if(!pts.length)return;ctx.beginPath();let q=p(pts[0]);ctx.moveTo(q[0],q[1]);for(let i=1;i<pts.length;i++){const a=p(pts[i-1]),b=p(pts[i]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];ctx.quadraticCurveTo(a[0],a[1],m[0],m[1]);if(i===pts.length-1)ctx.lineTo(b[0],b[1]);}ctx.strokeStyle=color;ctx.globalAlpha=alpha;ctx.lineWidth=Math.max(.8,width*MIAMI_WORLD_SCALE_V2*sc);ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke();ctx.globalAlpha=1;};
  fill(miamiBiscayneBayV2,'#83c9c2');fill(miamiFloridaBayV2,'#91cdbd');shape(miamiMainlandV2);const land=ctx.createLinearGradient(ox,oy,ox+16100*sc,oy+14350*sc);land.addColorStop(0,'#a7b47b');land.addColorStop(.34,'#91a873');land.addColorStop(.7,'#85a377');land.addColorStop(1,'#9caf7e');ctx.fillStyle=land;ctx.fill();ctx.save();shape(miamiMainlandV2);ctx.clip();
  fill([[-4700,-4100],[-300,-4100],[-760,-3350],[-1450,-2860],[-2750,-2630],[-4100,-2860],[-4700,-3220]],'rgba(191,185,133,.36)');
  fill([[-4680,-2820],[-2890,-2580],[-1720,-2190],[-1220,-1290],[-1450,-230],[-1040,830],[-1410,2020],[-1050,3170],[-2240,4080],[-4680,4110]],'rgba(74,123,82,.43)');
  fill([[-4700,2100],[-3320,1900],[-2350,2450],[-1860,3310],[-2150,4140],[-4700,4140]],'rgba(54,111,76,.25)');
  const rng=(()=>{let n=24879;return()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296;};})();for(let i=0;i<255;i++){const x=-4350+rng()*3300,z=-350+rng()*3950;if(x>-1250&&z<1900)continue;const q=p([x,z]),rx=(24+rng()*58)*MIAMI_WORLD_SCALE_V2*sc,ry=(13+rng()*30)*MIAMI_WORLD_SCALE_V2*sc;ctx.beginPath();ctx.ellipse(q[0],q[1],Math.max(.7,rx),Math.max(.5,ry),rng()*.8,0,Math.PI*2);ctx.fillStyle=i%4===0?'rgba(39,91,64,.46)':'rgba(56,111,75,.36)';ctx.fill();}
  ctx.strokeStyle='rgba(220,230,177,.22)';ctx.lineWidth=.75;for(let z=-2700;z<4000;z+=260){ctx.beginPath();for(let x=-4550;x<=-850;x+=70){const zz=z+Math.sin(x*.0028+z*.0015)*42+Math.sin(x*.006)*13,q=p([x,zz]);if(x===-4550)ctx.moveTo(q[0],q[1]);else ctx.lineTo(q[0],q[1]);}ctx.stroke();}
  ctx.restore();
  const ridge=[[720,-3890],[860,-3200],[760,-2500],[980,-1750],[910,-980],[1090,-220],[920,600],[1130,1420],[1010,2240],[1260,3090],[1420,3990]];line(ridge,'#d4c890',180,.32);line(ridge,'#b8b77f',92,.58);line([[1050,-3700],[1190,-2850],[1080,-1900],[1260,-900],[1160,100],[1380,1150],[1240,2200],[1500,3300]],'#536f4b',78,.38);
  ctx.save();shape(miamiMainlandV2);ctx.strokeStyle='#537a61';ctx.lineWidth=Math.max(1,18*MIAMI_WORLD_SCALE_V2*sc);ctx.stroke();ctx.restore();
  for(let i=0;i<miamiIslandsV2.length;i++){const pts=miamiIslandsV2[i];fill(pts,i<3?'#9eaa76':'#8ea36d');shape(pts);ctx.strokeStyle=i===0?'#d8c99c':'#56785b';ctx.lineWidth=Math.max(1.1,(i===0?18:12)*MIAMI_WORLD_SCALE_V2*sc);ctx.stroke();}
  for(const river of miamiWaterPathsV2)line(river.points,'#399eaf',river.width,river.width>35?.93:.82);
  for(const item of [['BIG CYPRESS',-3540,-3240],['EVERGLADES',-2760,1010],['BISCAYNE BAY',2260,350],['FLORIDA BAY',-3890,3480],['ATLANTIC RIDGE',1110,-930]]){const q=p([item[1],item[2]]);ctx.font='700 '+Math.max(9,Math.min(16,12*zoom))+'px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=3;ctx.strokeStyle='rgba(247,246,222,.75)';ctx.strokeText(item[0],q[0],q[1]);ctx.fillStyle='#385e55';ctx.fillText(item[0],q[0],q[1]);}
  const northX=34,northY=innerHeight-118;ctx.fillStyle='rgba(9,42,50,.58)';ctx.beginPath();ctx.arc(northX+16,northY+16,18,0,Math.PI*2);ctx.fill();ctx.fillStyle='#f0f5df';ctx.font='bold 12px Arial';ctx.textAlign='center';ctx.fillText('N',northX+16,northY-7);ctx.beginPath();ctx.moveTo(northX+16,northY-1);ctx.lineTo(northX+9,northY+16);ctx.lineTo(northX+16,northY+12);ctx.lineTo(northX+23,northY+16);ctx.closePath();ctx.fill();const bar=Math.min(110,2000*MIAMI_WORLD_SCALE_V2*sc);ctx.fillStyle='rgba(9,42,50,.72)';ctx.fillRect(24,innerHeight-56,bar+28,34);ctx.fillStyle='#f3f6e6';ctx.fillRect(36,innerHeight-38,bar,3);ctx.font='12px Arial';ctx.textAlign='left';ctx.fillText('2 ק״מ',36,innerHeight-43);
  };
  miamiTerrainOnlyRender535.drawMap=drawMap;miamiTerrainOnlyRender535.dirty=true;drawMap();
  panel.addEventListener('click',()=>{miamiTerrainOnlyRender535.dirty=true;drawMap();});
  let mapDrag535=null;mapCanvas.addEventListener('pointerdown',e=>{mapDrag535={x:e.clientX,y:e.clientY};mapCanvas.setPointerCapture(e.pointerId);});mapCanvas.addEventListener('pointermove',e=>{if(!mapDrag535)return;const scale=Math.min(innerWidth/16100,innerHeight/14350)*.92*Math.max(.58,Math.min(3.4,23000/(miamiTerrainOnlyRender535.distance||23000)));miamiTerrainOnlyRender535.centerX-=(e.clientX-mapDrag535.x)/scale;miamiTerrainOnlyRender535.centerZ+=(e.clientY-mapDrag535.y)/scale;mapDrag535={x:e.clientX,y:e.clientY};miamiTerrainOnlyRender535.dirty=true;drawMap();});mapCanvas.addEventListener('pointerup',()=>mapDrag535=null);mapCanvas.addEventListener('pointercancel',()=>mapDrag535=null);mapCanvas.addEventListener('wheel',e=>{e.preventDefault();miamiTerrainOnlyRender535.distance=Math.max(6200,Math.min(50000,miamiTerrainOnlyRender535.distance*Math.exp(e.deltaY*.001)));miamiTerrainOnlyRender535.dirty=true;drawMap();},{passive:false});window.addEventListener('resize',()=>{miamiTerrainOnlyRender535.dirty=true;drawMap();});
  let drag=null,canvas=renderer.domElement;canvas.addEventListener('pointerdown',e=>{if(e.target.closest('#miamiTerrainPanel535'))return;drag={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);});
  canvas.addEventListener('pointermove',e=>{if(!drag)return;const scale=miamiTerrainOnlyRender535.distance*2*Math.tan(camera.fov*Math.PI/360)/Math.max(1,innerHeight);miamiTerrainOnlyRender535.centerX-=(e.clientX-drag.x)*scale;miamiTerrainOnlyRender535.centerZ+=(e.clientY-drag.y)*scale;drag={x:e.clientX,y:e.clientY};});
  canvas.addEventListener('pointerup',()=>drag=null);canvas.addEventListener('pointercancel',()=>drag=null);
  canvas.addEventListener('wheel',e=>{e.preventDefault();miamiTerrainOnlyRender535.distance=Math.max(6200,Math.min(50000,miamiTerrainOnlyRender535.distance*Math.exp(e.deltaY*.001)));},{passive:false});
  window.addEventListener('resize',reset);
 }
 const canvas=renderer.domElement,panel=document.getElementById('miamiTerrainPanel535');
 if(panel)for(const element of Array.from(document.body.children))if(element!==canvas&&element!==panel&&element!==miamiTerrainOnlyRender535.mapCanvas)element.style.setProperty('display','none','important');
 const terrain=new Set(terrainChunkMeshes.map(entry=>entry.mesh));
 for(const object of scene.children){const keep=object.isLight||terrain.has(object)||object.userData?.metroStormSea401||object.userData?.metroMiamiRiver535;object.visible=!!keep;}
 coastalSeaTime.value=now*.001;metroWaveTick476(now);metroWaterSky473.value.copy(scene.background);metroWaterLight473.value=1;
 const aspect=innerWidth/Math.max(1,innerHeight),v=Math.tan(camera.fov*Math.PI/360),distance=miamiTerrainOnlyRender535.distance||23000;
 camera.far=60000;camera.position.set(miamiTerrainOnlyRender535.centerX,distance,miamiTerrainOnlyRender535.centerZ);camera.lookAt(miamiTerrainOnlyRender535.centerX,0,miamiTerrainOnlyRender535.centerZ);camera.aspect=aspect;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
 if(miamiTerrainOnlyRender535.mapCanvas){if(miamiTerrainOnlyRender535.dirty)miamiTerrainOnlyRender535.drawMap();return;}renderer.render(scene,camera);
}

// Fit the complete street network to the measured Miami ground before meshes, buildings and street furniture are placed.
async function miamiGroundRoads549(){
 await miamiLoadTerrain536();
 if(!miamiTerrainData536)return;


// Build connected, water-safe Miami infill streets from measured dry land.
function metroMiamiNeighborhoods555(){
 if(window.metroMiamiNeighborhoods555)return window.metroMiamiNeighborhoods555;
 const land=(x,z,margin=48)=>miamiSampleGap536(x,z)>margin&&miamiSampleHeight536(x,z)>-.35&&miamiSampleHeight536(x,z)<18&&!metroJungle420(x,z);
 const dryLink=(a,b)=>{const len=Math.hypot(b.x-a.x,b.z-a.z),steps=Math.max(3,Math.ceil(len/24));for(let i=0;i<=steps;i++){const t=i/steps,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t;if(miamiSampleGap536(x,z)<12)return false;}return true;};
  function connectorSafe(a,mid,b){if(miamiSampleGap536(a.x,a.z)<18||miamiSampleGap536(b.x,b.z)<18)return false;let state=true,transitions=0;for(const [p,q] of [[a,mid],[mid,b]]){const len=Math.hypot(q.x-p.x,q.z-p.z),steps=Math.max(3,Math.ceil(len/24));for(let i=1;i<steps;i++){const t=i/steps,dry=miamiSampleGap536(p.x+(q.x-p.x)*t,p.z+(q.z-p.z)*t)>=12;if(dry!==state){transitions++;state=dry;}}}const finish=miamiSampleGap536(b.x,b.z)>=12;if(finish!==state)transitions++;return transitions<=4;}
 const freewayNodes=new Set(edges.filter(e=>e.miamiFreeway566).flatMap(e=>[e.a,e.b])),originalNodes=[...new Set(edges.flatMap(e=>[e.a,e.b]))].filter(id=>!freewayNodes.has(id)),sites=[],cellSize=220,nodeCells=new Map();
 const cellKey=(x,z)=>Math.floor(x/cellSize)+':'+Math.floor(z/cellSize);
 function indexNode(id){const p=nodes[id],key=cellKey(p.x,p.z);if(!nodeCells.has(key))nodeCells.set(key,[]);nodeCells.get(key).push(id);}
 const roadAdj=new Map();for(const id of originalNodes)roadAdj.set(id,[]);for(const e of edges)if(!e.miamiFreeway566&&roadAdj.has(e.a)&&roadAdj.has(e.b)){roadAdj.get(e.a).push(e.b);roadAdj.get(e.b).push(e.a);}
 let rootId=originalNodes[0],rootDistance=Infinity;for(const id of originalNodes){const p=nodes[id],d=Math.hypot(p.x+94.5,p.z-122);if(d<rootDistance){rootDistance=d;rootId=id;}}
 const connected=[],visited=new Set(),queue=rootId===undefined?[]:[rootId];if(rootId!==undefined)visited.add(rootId);for(let head=0;head<queue.length;head++){const id=queue[head];connected.push(id);for(const next of roadAdj.get(id)||[])if(!visited.has(next)){visited.add(next);queue.push(next);}}for(const id of connected)indexNode(id);
 function nearestRoad(x,z){let best=Infinity,cx=Math.floor(x/cellSize),cz=Math.floor(z/cellSize);for(let ring=0;ring<9&&(ring===0||(ring-1)*cellSize<best);ring++)for(let dx=-ring;dx<=ring;dx++)for(let dz=-ring;dz<=ring;dz++){if(ring&&Math.abs(dx)!==ring&&Math.abs(dz)!==ring)continue;for(const id of nodeCells.get((cx+dx)+':'+(cz+dz))||[]){const p=nodes[id],d=Math.hypot(p.x-x,p.z-z);if(d<best)best=d;}}return best;}
 const pointDistanceSq=(px,pz,ax,az,bx,bz)=>{const dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((px-ax)*dx+(pz-az)*dz)/(dx*dx+dz*dz||1)));return (px-ax-dx*t)**2+(pz-az-dz*t)**2;};
 function segmentDistanceSq(a,b,c,d){
  const orient=(p,q,r)=>(q.x-p.x)*(r.z-p.z)-(q.z-p.z)*(r.x-p.x),o1=orient(a,b,c),o2=orient(a,b,d),o3=orient(c,d,a),o4=orient(c,d,b);
  if(((o1<=0&&o2>=0)||(o1>=0&&o2<=0))&&((o3<=0&&o4>=0)||(o3>=0&&o4<=0)))return 0;
  return Math.min(pointDistanceSq(a.x,a.z,c.x,c.z,d.x,d.z),pointDistanceSq(b.x,b.z,c.x,c.z,d.x,d.z),pointDistanceSq(c.x,c.z,a.x,a.z,b.x,b.z),pointDistanceSq(d.x,d.z,a.x,a.z,b.x,b.z));
 }
 function clearLink(from,to){
  const a=nodes[from],b=nodes[to],aminX=Math.min(a.x,b.x),amaxX=Math.max(a.x,b.x),aminZ=Math.min(a.z,b.z),amaxZ=Math.max(a.z,b.z);
  for(const e of edges){if(e.a===from||e.a===to||e.b===from||e.b===to)continue;const pad=(e.w+12)*.5+5,eminX=Math.min(e.p.x,e.q.x),emaxX=Math.max(e.p.x,e.q.x),eminZ=Math.min(e.p.z,e.q.z),emaxZ=Math.max(e.p.z,e.q.z);if(amaxX+pad<eminX||aminX-pad>emaxX||amaxZ+pad<eminZ||aminZ-pad>emaxZ)continue;if(segmentDistanceSq(a,b,e.p,e.q)<pad*pad)return false;}
  return true;
 }
 for(let z=-3950;z<=3950;z+=260)for(let x=-4450;x<=4100;x+=260){const sx=x+(metroHash(x,z+564)-.5)*105,sz=z+(metroHash(z,x+564)-.5)*105;if(!land(sx,sz,56))continue;sites.push({x:sx,z:sz,rank:metroHash(Math.round(sx),Math.round(sz)+564)});}
 const centers=[],regions=[];
 const addRoad=(a,b,owner,kind='residential',allowBridge=false)=>{if(a===b||!allowBridge&&!dryLink(nodes[a],nodes[b])||!clearLink(a,b))return null;edge(a,b,kind==='boulevard'?17:12,false,false);const e=edges.at(-1);Object.assign(e,{lanes:1,flowDir:0,oneWay:false,newCoastalRoad:true,roadClass:kind,metroRegion434:owner,miamiRebuilt555:true,high:false,bridge:false,ramp:null,riverBridge:false});return e;};
 function connectToDistrict(hub,owner,anchors){
  const options=anchors.map(id=>({id,d:Math.hypot(nodes[id].x-nodes[hub].x,nodes[id].z-nodes[hub].z)})).filter(q=>q.d>130&&q.d<2550).sort((a,b)=>a.d-b.d);
  for(const candidate of options.slice(0,56)){
   const a=nodes[hub],b=nodes[candidate.id],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz)||1,nx=-dz/len,nz=dx/len;
   for(const bend of [-.10,.10,-.20,.20,-.30,.30,-.40,.40,0]){
    const edgeStart=edges.length,mx=(a.x+b.x)*.5+nx*len*bend,mz=(a.z+b.z)*.5+nz*len*bend,mid={x:mx,z:mz,y:miamiSampleHeight536(mx,mz)};
    if(!connectorSafe(a,mid,b))continue;
    const id=N(mid.x,mid.z,mid.y),first=addRoad(hub,id,owner,'boulevard',true),second=first&&addRoad(id,candidate.id,owner,'boulevard',true);
    if(first&&second)return true;
    edges.length=edgeStart;
   }
  }
  const step=190,goalCells=new Map(),goals=options.filter(q=>nodes[q.id]&&miamiSampleGap536(nodes[q.id].x,nodes[q.id].z)>18).slice(0,240);
  const routeKey=(gx,gz)=>gx+':'+gz;
  for(const goal of goals){const p=nodes[goal.id],gx=Math.round(p.x/step),gz=Math.round(p.z/step);for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){const x=(gx+dx)*step,z=(gz+dz)*step;if(Math.hypot(x-p.x,z-p.z)>step*.78)continue;const k=routeKey(gx+dx,gz+dz);if(!goalCells.has(k))goalCells.set(k,[]);goalCells.get(k).push(goal.id);}}
  if(!goals.length)return false;
  const routeCellSize=220,routeEdges=new Map(),routeCell=(x,z)=>Math.floor(x/routeCellSize)+':'+Math.floor(z/routeCellSize);
  for(const e of edges){if(!e?.p||!e?.q)continue;const pad=(e.w+12)*.5+5;for(let x=Math.floor((Math.min(e.p.x,e.q.x)-pad)/routeCellSize);x<=Math.floor((Math.max(e.p.x,e.q.x)+pad)/routeCellSize);x++)for(let z=Math.floor((Math.min(e.p.z,e.q.z)-pad)/routeCellSize);z<=Math.floor((Math.max(e.p.z,e.q.z)+pad)/routeCellSize);z++){const k=routeCell(x*routeCellSize,z*routeCellSize);if(!routeEdges.has(k))routeEdges.set(k,[]);routeEdges.get(k).push(e);}}
  const clearSegment=(a,b,from=-1,to=-1)=>{if(!a||!b)return false;const minX=Math.min(a.x,b.x),maxX=Math.max(a.x,b.x),minZ=Math.min(a.z,b.z),maxZ=Math.max(a.z,b.z),seen=new Set();for(let x=Math.floor(minX/routeCellSize);x<=Math.floor(maxX/routeCellSize);x++)for(let z=Math.floor(minZ/routeCellSize);z<=Math.floor(maxZ/routeCellSize);z++)for(const e of routeEdges.get(routeCell(x*routeCellSize,z*routeCellSize))||[]){if(seen.has(e)||!e?.p||!e?.q)continue;seen.add(e);if(from>=0&&(e.a===from||e.b===from)||to>=0&&(e.a===to||e.b===to))continue;const pad=(e.w+12)*.5+5;if(maxX+pad<Math.min(e.p.x,e.q.x)||minX-pad>Math.max(e.p.x,e.q.x)||maxZ+pad<Math.min(e.p.z,e.q.z)||minZ-pad>Math.max(e.p.z,e.q.z))continue;if(segmentDistanceSq(a,b,e.p,e.q)<pad*pad)return false;}return dryLink(a,b);};
  const pointLand=(x,z)=>miamiSampleGap536(x,z)>18&&miamiSampleHeight536(x,z)>-.35&&miamiSampleHeight536(x,z)<18&&!metroJungle420(x,z);
  const open=[],cost=new Map(),came=new Map(),closed=new Set(),start=nodes[hub],sgx=Math.round(start.x/step),sgz=Math.round(start.z/step);
  for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){if(!dx&&!dz)continue;const gx=sgx+dx,gz=sgz+dz,x=gx*step,z=gz*step,k=routeKey(gx,gz),p={x,z};if(Math.hypot(x-start.x,z-start.z)>step*1.25||!pointLand(x,z)||!clearSegment(start,p,hub,-1))continue;const g=Math.hypot(x-start.x,z-start.z);cost.set(k,g);came.set(k,null);open.push({gx,gz,x,z,k,g,f:g});}
  let found=null,expanded=0;
  const heuristic=(x,z)=>{let best=Infinity;for(const id of goals){const p=nodes[id];if(p)best=Math.min(best,Math.hypot(p.x-x,p.z-z));}return best;};
  while(open.length&&expanded<1500&&!found){let pick=0;for(let i=1;i<open.length;i++)if(open[i].f<open[pick].f)pick=i;const cur=open.splice(pick,1)[0];if(closed.has(cur.k)||cur.g!==cost.get(cur.k))continue;closed.add(cur.k);expanded++;
   for(const id of goalCells.get(cur.k)||[]){const p=nodes[id];if(!p||Math.hypot(p.x-cur.x,p.z-cur.z)>step*.78||!clearSegment(cur,p,-1,id))continue;found={key:cur.k,id};break;}
   if(found)break;
   for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const gx=cur.gx+dx,gz=cur.gz+dz,x=gx*step,z=gz*step,k=routeKey(gx,gz);if(closed.has(k)||!pointLand(x,z))continue;const p={x,z};if(!clearSegment(cur,p))continue;const next=cur.g+Math.hypot(dx*step,dz*step);if(next>4300||next>=(cost.get(k)??Infinity))continue;cost.set(k,next);came.set(k,cur.k);open.push({gx,gz,x,z,k,g:next,f:next+heuristic(x,z)});}
  }
  if(found){const path=[];for(let k=found.key;k;k=came.get(k)){const [gx,gz]=k.split(':').map(Number);path.push({x:gx*step,z:gz*step});}path.reverse();const routeStart=edges.length;let previous=hub;for(const p of path){const id=N(p.x,p.z,miamiSampleHeight536(p.x,p.z));if(!addRoad(previous,id,owner,'boulevard')){edges.length=routeStart;return false;}previous=id;}if(addRoad(previous,found.id,owner,'boulevard'))return true;edges.length=routeStart;}
  return false;
 }
 for(let built=0;built<144&&sites.length;built++){
  let best=-1,bestScore=-Infinity;
  for(let i=0;i<sites.length;i++){const q=sites[i],network=nearestRoad(q.x,q.z);if(network<115||network>2500)continue;const spacing=centers.length?Math.min(...centers.map(p=>Math.hypot(p.x-q.x,p.z-q.z))):900;if(spacing<200)continue;const score=Math.min(spacing,720)-network*.32+q.rank*18;if(score>bestScore){bestScore=score;best=i;}}
  if(best<0)break;
  const site=sites.splice(best,1)[0],key='miamiDistrict555_'+String(centers.length+1).padStart(2,'0'),rotation=(site.rank-.5)*.34,radius=180+site.rank*24,ca=Math.cos(rotation),sa=Math.sin(rotation),offsets=[-.82,-.41,0,.41,.82],grid=[],edgeStart=edges.length;
  for(let row=0;row<offsets.length;row++){const rowIds=[];for(let col=0;col<offsets.length;col++){const along=offsets[col]*radius+(metroHash(row*11+col,Math.round(site.x)+956)-.5)*26,across=offsets[row]*radius+(metroHash(col*17+row,Math.round(site.z)+956)-.5)*26,x=site.x+ca*along-sa*across,z=site.z+sa*along+ca*across;rowIds.push(land(x,z,24)?N(x,z,miamiSampleHeight536(x,z)):-1);}grid.push(rowIds);}
  const districtIds=grid.flat().filter(id=>id>=0);if(!districtIds.length)continue;
  const hub=districtIds.reduce((best,id)=>Math.hypot(nodes[id].x-site.x,nodes[id].z-site.z)<Math.hypot(nodes[best].x-site.x,nodes[best].z-site.z)?id:best,districtIds[0]);
  for(let row=0;row<5;row++)for(let col=0;col<4;col++){const from=grid[row][col],to=grid[row][col+1];if(from<0||to<0||metroHash(row*7+col,Math.round(site.x)+956)<.06)continue;addRoad(from,to,key,row===2?'boulevard':'residential');}
  for(let col=0;col<5;col++)for(let row=0;row<4;row++){const from=grid[row][col],to=grid[row+1][col];if(from<0||to<0||metroHash(col*9+row,Math.round(site.z)+956)<.06)continue;addRoad(from,to,key,col===2?'boulevard':'residential');}
  for(const option of districtIds.map(id=>({id,d:Math.hypot(nodes[id].x-site.x,nodes[id].z-site.z)})).sort((a,b)=>a.d-b.d).slice(0,2))addRoad(hub,option.id,key,'local');
  if(edges.length-edgeStart<8){edges.length=edgeStart;continue;}
  const anchors=centers.length?[...connected,...centers.map(p=>p.hub)]:connected;
  let districtConnected=false;try{districtConnected=connectToDistrict(hub,key,anchors);}catch(error){edges.length=edgeStart;console.warn('Miami district connector skipped',key,error);}if(!districtConnected){edges.length=edgeStart;continue;}
  const regionRoads=edges.slice(edgeStart),record={key,name:'Miami District '+String(centers.length+1).padStart(2,'0'),cx:site.x,cz:site.z,r:radius+28,kind:'city',ids:districtIds,roads:regionRoads,expandedCoverage:true};
  regions.push(record);centers.push({x:site.x,z:site.z,hub});const reachable=new Set([hub]);for(let pass=0;pass<districtIds.length;pass++){let changed=false;for(const e of regionRoads){if(reachable.has(e.a)&&!reachable.has(e.b)){reachable.add(e.b);changed=true;}else if(reachable.has(e.b)&&!reachable.has(e.a)){reachable.add(e.a);changed=true;}}if(!changed)break;}for(const id of reachable)if(!connected.includes(id)){connected.push(id);indexNode(id);}window.metroUrbanGrids424=(window.metroUrbanGrids424||[]).concat(record);regionalDistricts.push([key,record.name,site.x,site.z,record.r]);
 }
 const result={districts:regions.length,roads:regions.reduce((n,r)=>n+r.roads.length,0),centers:regions.map(r=>({name:r.name,x:Math.round(r.cx),z:Math.round(r.cz)})),source:'Miami-Dade dry-land infill grid',layout:'connected irregular neighborhood blocks; zero water intersections'};
 window.metroMiamiNeighborhoods555=result;console.info('Miami neighborhood rebuild',JSON.stringify(result));return result;
}
metroMiamiNeighborhoods555();
 const used=new Set(edges.flatMap(e=>[e.a,e.b]));
 for(const id of used){const p=nodes[id],gap=waterGap(p.x,p.z);p.y=gap>0?terrainMeshHeight(p.x,p.z):2.2;}
 let bridges=0;
 for(const e of edges){
  const dx=e.q.x-e.p.x,dz=e.q.z-e.p.z,length=Math.hypot(dx,dz),samples=Math.max(2,Math.ceil(length/12));
  e.bridge=Array.from({length:samples+1},(_,i)=>i/samples).some(t=>waterGap(e.p.x+dx*t,e.p.z+dz*t)<0);
  e.riverBridge=e.bridge;e.high=!!e.miamiFreeway566;e.ramp=e.miamiFreewayRamp566||null;e.rampFlow=e.ramp?1:undefined;e.motorwayConnector=!!e.miamiFreewayAccess566;e.motorwayApproach=!!e.miamiFreewayAccess566||!!e.ramp;e.controlledMotorway=!!e.miamiFreeway566;e.metroToll420=false;
  delete e.level327;delete e.verticalGrade;e.len=e.p.distanceTo(e.q);
  if(e.bridge)bridges++;
 }
 // Keep water roads only when they form a clean land-to-land bridge; remove submerged spurs and water junctions.
  const bridgeAtNode=new Map();
  for(const e of edges)if(e.bridge)for(const id of [e.a,e.b]){if(!bridgeAtNode.has(id))bridgeAtNode.set(id,[]);bridgeAtNode.get(id).push(e);}
  const seenWaterEdges=new Set(),removedWaterEdges=new Set();let keptBridgeComponents=0;
  for(const start of edges){if(!start.bridge||seenWaterEdges.has(start))continue;const component=[],componentNodes=new Set(),queue=[start];seenWaterEdges.add(start);
   while(queue.length){const e=queue.pop();component.push(e);componentNodes.add(e.a);componentNodes.add(e.b);for(const id of [e.a,e.b])for(const next of bridgeAtNode.get(id)||[])if(!seenWaterEdges.has(next)){seenWaterEdges.add(next);queue.push(next);}}
   const submerged=[...componentNodes].filter(id=>miamiSampleGap536(nodes[id].x,nodes[id].z)<-2);
   const shoreAccess=[...componentNodes].filter(id=>miamiSampleGap536(nodes[id].x,nodes[id].z)>=-2);
   const cleanCrossing=shoreAccess.length>=2&&submerged.every(id=>(bridgeAtNode.get(id)||[]).filter(e=>component.includes(e)).length===2);
   if(cleanCrossing)keptBridgeComponents++;else for(const e of component)removedWaterEdges.add(e);
  }
  if(removedWaterEdges.size){for(let i=edges.length-1;i>=0;i--)if(removedWaterEdges.has(edges[i]))edges.splice(i,1);for(const region of window.metroUrbanGrids424||[])region.roads=region.roads.filter(e=>!removedWaterEdges.has(e));}
  bridges=edges.filter(e=>e.bridge).length;
  const freewayEdges=edges.filter(e=>e.miamiFreeway566),freewayAccess=edges.filter(e=>e.miamiFreewayAccess566),badFreewayJunctions=nodes.map((p,id)=>({id,arms:edges.filter(e=>e.a===id||e.b===id)})).filter(q=>q.arms.some(e=>e.miamiFreeway566)&&q.arms.some(e=>!e.miamiFreeway566&&!e.miamiFreewayAccess566)).length;window.metroMiamiRoads549={streets:edges.length,bridges,bridgeCrossings:keptBridgeComponents,removedWaterEdges:removedWaterEdges.size,highways:freewayEdges.length,freewayAccess:freewayAccess.length,badFreewayJunctions};
}
await miamiGroundRoads549();
// Cache only generated terrain data, keyed to the exact road and nature configuration.
const metroTerrainCacheKey441=(()=>{let h=2166136261;let raw=JSON.stringify({revision:549,coast:coastalWorldActive,nodes:nodes.map(p=>[p.x,p.y,p.z]),edges:edges.map(e=>[e.a,e.b,e.w,!!e.bridge,!!e.high,!!e.ramp,!!e.skiTunnel,!!e.cloudRoad,e.widthProfiles,e.verticalGrade,e.level327,e.auxiliary,e.busBay?.t,e.taxiBay?.f,e.parkingBay?.t]),nature:metroNature435&&[metroNature435.lakes,metroNature435.peaks,metroNature435.rivers.map(r=>r.segments)],circles:[...terminalRoundabouts.values()].map(q=>[q.id,q.radius,q.outer])});for(let i=0;i<raw.length;i++){h^=raw.charCodeAt(i);h=Math.imul(h,16777619);}return 'terrain441:'+raw.length+':'+(h>>>0);})();
let metroTerrainDB441=null,metroTerrainCacheHit441=false;
function metroTerrainRead441(){return new Promise(resolve=>{let settled=false,timer=setTimeout(()=>finish(false),350);function finish(hit){if(settled)return;settled=true;clearTimeout(timer);resolve(hit);}try{if(!window.indexedDB)return finish(false);let req=indexedDB.open('metro-world-cache',1);req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('terrain'))req.result.createObjectStore('terrain');};req.onerror=()=>finish(false);req.onsuccess=()=>{metroTerrainDB441=req.result;if(settled)return;try{let get=metroTerrainDB441.transaction('terrain').objectStore('terrain').get(metroTerrainCacheKey441);get.onerror=()=>finish(false);get.onsuccess=()=>{if(settled)return;let v=get.result;if(v?.height?.length===metroHeightGrid433.length&&v?.shore?.length===metroShoreGrid433.length&&(!coastalWorldActive||v?.islandMask?.length===461*411)){metroHeightGrid433.set(v.height);metroShoreGrid433.set(v.shore);if(v.islandMask)metroIslandMask465=v.islandMask;metroTerrainCacheHit441=true;finish(true);}else finish(false);};}catch{finish(false);}};}catch{finish(false);}});}
function metroTerrainWrite441(){if(!metroTerrainDB441||metroTerrainCacheHit441)return;try{let tx=metroTerrainDB441.transaction('terrain','readwrite'),store=tx.objectStore('terrain');store.clear();store.put({height:metroHeightGrid433,shore:metroShoreGrid433,islandMask:metroIslandMask465},metroTerrainCacheKey441);tx.onerror=()=>{};}catch{}}
await miamiLoadTerrain536();
await metroTerrainRead441();
 await metroCleanIslands465();
function metroVertex433(i,j){i=Math.max(0,Math.min(920,i));j=Math.max(0,Math.min(820,j));let k=j*921+i,h=metroHeightGrid433[k];if(Number.isNaN(h)){h=terrainMeshHeight(i*10-4600,j*10-4100);metroHeightGrid433[k]=h;}return h;}
function metroVertexAt433(x,z){return metroVertex433(Math.round((x+4600)/10),Math.round((z+4100)/10));}
function metroSample433(x,z,shore=false){let fx=Math.max(0,Math.min(920,(x+4600)/10)),fz=Math.max(0,Math.min(820,(z+4100)/10)),i=Math.min(919,Math.floor(fx)),j=Math.min(819,Math.floor(fz)),u=fx-i,v=fz-j,k=j*921+i,grid=shore?metroShoreGrid433:metroHeightGrid433;let A=grid[k],B=grid[k+1],C=grid[k+921],D=grid[k+922];if(!Number.isFinite(A+B+C+D)){const get=shore?(a,b)=>waterGap(a*10-4600,b*10-4100):metroVertex433;A=get(i,j);B=get(i+1,j);C=get(i,j+1);D=get(i+1,j+1);}return u+v<=1?A+(B-A)*u+(C-A)*v:D+(C-D)*(1-u)+(B-D)*(1-v);}
function metroNormals433(g){let p=g.attributes.position,n=g.attributes.normal;for(let k=0;k<p.count;k++){let i=Math.round((p.getX(k)+4600)/10),j=Math.round((p.getZ(k)+4100)/10),dx=(metroVertex433(i+1,j)-metroVertex433(i-1,j))/20,dz=(metroVertex433(i,j+1)-metroVertex433(i,j-1))/20,len=Math.hypot(dx,1,dz);n.setXYZ(k,-dx/len,1/len,-dz/len);}n.needsUpdate=true;}
// Correct terrain mesh interpolation where it rises through an actual paved deck. Preserve tunnel roofs and cloud roads.
let metroTerrainCorrections483=0;if(!MIAMI_TERRAIN_ONLY_V2)for(const e of edges){if(e.skiTunnel||e.cloudRoad||e.cloudStreet||e.dirt)continue;let dx=e.q.x-e.p.x,dz=e.q.z-e.p.z,L=Math.hypot(dx,dz);if(L<2)continue;let count=Math.ceil(L/5);for(let i=0;i<=count;i++){let t=i/count,w=widthAt(e,t)/2,deck=roadDeckY(e,t);for(let side of [-.95,0,.95]){let xx=e.p.x+dx*t-dz/L*w*side,zz=e.p.z+dz*t+dx/L*w*side;if(Math.abs(xx)>4600||Math.abs(zz)>4100||metroSample433(xx,zz)<=deck-.12)continue;let ix=Math.min(919,Math.max(0,Math.floor((xx+4600)/10))),iz=Math.min(819,Math.max(0,Math.floor((zz+4100)/10)));for(let j of [iz,iz+1])for(let k of [ix,ix+1]){let at=j*921+k,old=metroVertex433(k,j);if(old>deck-.35){metroHeightGrid433[at]=deck-.35;metroTerrainCorrections483++;}}}}}window.metroTerrainCorrections483=metroTerrainCorrections483;
await boot('Creating terrain…');let geo=new T.PlaneGeometry(WORLD_WIDTH,WORLD_HEIGHT,WORLD_COLS-1,WORLD_ROWS-1);geo.rotateX(-Math.PI/2);geo.translate(WORLD_CENTER_X,0,0);let v=geo.attributes.position;for(let i=0;i<v.count;i++){v.setY(i,metroVertexAt433(v.getX(i),v.getZ(i)));if(i>0&&i%16384===0)await boot('Creating terrain '+Math.round(100*i/v.count)+'%…');}metroNormals433(geo);let colors=new Float32Array(v.count*3);for(let i=0;i<v.count;i++){if(i>0&&i%32768===0)await boot('Coloring terrain '+Math.round(100*i/v.count)+'%…');let x=v.getX(i),z=v.getZ(i),c=metroTerrainTint432(x,z,v.getY(i));let slope=1-Math.max(0,geo.attributes.normal.getY(i));if(v.getY(i)>58&&!coastalWorldActive&&!metroJungle420(x,z))c.lerp(new T.Color(0x8b887c),Math.min(.64,slope*1.75)*smooth((v.getY(i)-58)/55));colors[i*3]=c.r;colors[i*3+1]=c.g;colors[i*3+2]=c.b;}geo.setAttribute('color',new T.BufferAttribute(colors,3));const uv=geo.attributes.uv;for(let i=0;i<v.count;i++)uv.setXY(i,v.getX(i)/16,v.getZ(i)/16);uv.needsUpdate=true;const terrainMaterial=new T.MeshStandardMaterial({vertexColors:true,map:terrainGrain,bumpMap:terrainGrain,bumpScale:.23,roughness:.97,envMapIntensity:.12,flatShading:false});const terrainChunkMeshes=[];
// Remove only terrain triangles that cross the actual tunnel mouth/headroom, not the mountain roof.
function snowTunnelTerrainCut(points){if(MIAMI_TERRAIN_ONLY_V2)return false;
 for(let e of snowTunnelEdges){let dx=e.q.x-e.p.x,dz=e.q.z-e.p.z,l=Math.hypot(dx,dz)||1,r=e.w/2+3.3,lo=Infinity,hi=-Infinity,left=Infinity,right=-Infinity,lowY=Infinity,highY=-Infinity;
  for(let p of points){let t=((p.x-e.p.x)*dx+(p.z-e.p.z)*dz)/(l*l),side=(dx*(p.z-e.p.z)-dz*(p.x-e.p.x))/l,rel=p.y-roadDeckY(e,Math.max(0,Math.min(1,t)));lo=Math.min(lo,t*l);hi=Math.max(hi,t*l);left=Math.min(left,side);right=Math.max(right,side);lowY=Math.min(lowY,rel);highY=Math.max(highY,rel);}
  if(hi<0||lo>l||left>r+.6||right< -r-.6)continue;
  // Remove triangles that span the actual clear opening, not only triangles with a centroid inside it.
  if(lowY<13.6&&highY>.18&&(lo<42||hi>l-42||lowY<12.9))return true;
 }return false;
}
function terrainTiles(source){const cols=WORLD_COLS,rows=WORLD_ROWS,block=50,attrs=['position','normal','color','uv'];for(let z0=0;z0<rows-1;z0+=block)for(let x0=0;x0<cols-1;x0+=block){let nx=Math.min(block,cols-1-x0),nz=Math.min(block,rows-1-z0),stride=nx+1,g=new T.BufferGeometry();for(let name of attrs){let attr=source.attributes[name],size=attr.itemSize,arr=new Float32Array((nx+1)*(nz+1)*size);for(let z=0;z<=nz;z++){let start=((z0+z)*cols+x0)*size;arr.set(attr.array.subarray(start,start+(nx+1)*size),z*stride*size);}g.setAttribute(name,new T.BufferAttribute(arr,size));}let idx=[];for(let z=0;z<nz;z++)for(let x=0;x<nx;x++){let a=z*stride+x,b=a+stride,d=a+1,q=b+1;let pp=g.attributes.position;for(let tri of [[a,b,d],[b,q,d]]){if(!snowTunnelEdges.length){idx.push(...tri);continue;}let points=tri.map(k=>({x:pp.getX(k),y:pp.getY(k),z:pp.getZ(k)}));if(!snowTunnelTerrainCut(points))idx.push(...tri);}}g.setIndex(idx);g.computeBoundingSphere();let mesh=new T.Mesh(g,terrainMaterial);mesh.matrixAutoUpdate=false;mesh.updateMatrix();scene.add(mesh);terrainChunkMeshes.push({mesh,center:g.boundingSphere.center,r:g.boundingSphere.radius});}}
if(!MIAMI_TERRAIN_ONLY_V2)terrainTiles(geo);
// Keep the original dense city mesh and use coarser independently culled outer terrain.
var metroTerrainTiles429=[];
async function metroOuterTerrain420(){let mat=terrainMaterial;let tile=1000;for(let zz=-METRO_EXT_H420/2;zz<METRO_EXT_H420/2;){let z1=Math.min(METRO_EXT_H420/2,zz+tile,zz<-2100?-2100:zz<2100?2100:METRO_EXT_H420/2);for(let xx=-METRO_EXT_W420/2;xx<METRO_EXT_W420/2;){let x1=Math.min(METRO_EXT_W420/2,xx+tile,xx<-2600?-2600:xx<2600?2600:METRO_EXT_W420/2);if(!MIAMI_TERRAIN_ONLY_V2&&xx>=-2600&&x1<=2600&&zz>=-2100&&z1<=2100){xx=x1;continue;}let spacing=10,nx=Math.round((x1-xx)/spacing),nz=Math.round((z1-zz)/spacing),g=new T.PlaneGeometry(x1-xx,z1-zz,nx,nz);g.rotateX(-Math.PI/2);g.translate((xx+x1)/2,0,(zz+z1)/2);let a=g.attributes.position,colors=[];for(let i=0;i<a.count;i++){let px=a.getX(i),pz=a.getZ(i),h=metroVertexAt433(px,pz);a.setY(i,h);let c=metroTerrainTint432(px,pz,h);
colors.push(c.r,c.g,c.b);g.attributes.uv.setXY(i,px/16,pz/16);}g.attributes.uv.needsUpdate=true;metroTerrainTiles429.push({x0:xx,x1,z0:zz,z1,nx,nz,a});g.setAttribute('color',new T.Float32BufferAttribute(colors,3));metroNormals433(g);g.computeBoundingSphere();let mesh=new T.Mesh(g,mat);mesh.matrixAutoUpdate=false;mesh.updateMatrix();scene.add(mesh);terrainChunkMeshes.push({mesh,center:g.boundingSphere.center,r:g.boundingSphere.radius});xx=x1;}zz=z1;await boot('Connecting terrain…');}window.metroTerrain433={sharedGrid:[921,821],spacing:10,tiles:terrainChunkMeshes.length};}
await metroOuterTerrain420();
 // Inspect actual triangle-interpolated terrain after the terrain has been generated.
 function metroTerrainAudit478(){const report={roads:0,terrainIntrusions:0,points:[],criticalRoadPairs:window.metroRoadAudit448?.criticalCrossings?.length??null,unresolvedRoadPairs:window.metroRoadAudit448?.unresolved?.length??null};for(const e of edges){if(e.skiTunnel||e.cloudRoad||e.cloudStreet||e.dirt)continue;const dx=e.q.x-e.p.x,dz=e.q.z-e.p.z,len=Math.hypot(dx,dz);if(len<2)continue;report.roads++;let worst=null,n=Math.max(2,Math.ceil(len/5));for(let i=0;i<=n;i++){let t=i/n,w=widthAt(e,t)/2;for(let side of [-.94,0,.94]){let xx=e.p.x+dx*t-dz/len*w*side,zz=e.p.z+dz*t+dx/len*w*side;if(Math.abs(xx)>4600||Math.abs(zz)>4100)continue;let d=metroSample433(xx,zz)-roadDeckY(e,t);if(d>.12&&(!worst||d>worst.depth))worst={a:e.a,b:e.b,x:Math.round(xx),z:Math.round(zz),depth:+d.toFixed(2)};}}if(worst){report.terrainIntrusions++;report.points.push(worst);}}return report;}
 window.metroTerrainAudit478=metroTerrainAudit478();console.info('Metro478 terrain and road audit',window.metroTerrainAudit478);
// Reflective sea beyond the eastern coastline, beneath the cloud approach.
// Animated coastal water: two independent normal-scale ripple patterns and a shallow turquoise shelf.
const coastalWaterTextures=[],coastalSeaTime={value:0},metroWaterStorm473={value:0},metroWaterSky473={value:new T.Color(0xa9c4d4)},metroWaterLight473={value:1};
const metroWaveCanvas476=document.createElement('canvas');metroWaveCanvas476.width=metroWaveCanvas476.height=96;const metroWaveCtx476=metroWaveCanvas476.getContext('2d');metroWaveCtx476.fillStyle='black';metroWaveCtx476.fillRect(0,0,96,96);const metroWaveTex476=new T.CanvasTexture(metroWaveCanvas476);metroWaveTex476.minFilter=T.LinearFilter;metroWaveTex476.magFilter=T.LinearFilter;metroWaveTex476.generateMipmaps=false;const metroWaveSize476=new T.Vector2(METRO_EXT_W420+4400,METRO_EXT_H420+4400);let metroWaveAt476=-Infinity;
function metroWaveTick476(now){if(now-metroWaveAt476<850)return;metroWaveAt476=now;let N=96,W=metroWaveSize476.x,H=metroWaveSize476.y,im=metroWaveCtx476.getImageData(0,0,N,N),a=im.data;for(let j=0;j<N;j++)for(let i=0;i<N;i++){let xx=(i+.5-N/2)*W/N,zz=(j+.5-N/2)*H/N,p=0;for(let q of weatherCells){if(Math.abs(xx-q.x)>q.r||Math.abs(zz-q.z)>q.r)continue;let factor=q.cyclone?1:q.kind==='Thunderstorm'?.82:q.kind==='Rain'?.35:q.kind==='Sandstorm'?.40:.12;p=Math.max(p,stormField(q,xx-q.x,zz-q.z)*factor);}let k=(j*N+i)*4,v=Math.round(a[k]*.68+Math.min(255,p*120)*.32);a[k]=a[k+1]=a[k+2]=v;a[k+3]=255;}metroWaveCtx476.putImageData(im,0,0);metroWaveTex476.needsUpdate=true;}
// Shared sea and lake surface, with local storm field and moving wave normals.
{let cv=document.createElement('canvas');cv.width=cv.height=256;let ctx=cv.getContext('2d'),im=ctx.createImageData(256,256);
 for(let j=0;j<256;j++)for(let i=0;i<256;i++){let u=i/256*Math.PI*2,v=j/256*Math.PI*2,h=128+34*Math.sin(4*u+3*v+Math.sin(v*3)*.8)+25*Math.cos(7*u-5*v)+14*Math.sin(15*u+9*v),k=(j*256+i)*4;im.data[k]=im.data[k+1]=im.data[k+2]=h;im.data[k+3]=255;}ctx.putImageData(im,0,0);
 let bump=new T.CanvasTexture(cv);bump.wrapS=bump.wrapT=T.RepeatWrapping;bump.repeat.set(190,155);coastalWaterTextures.push(bump);
 let g=new T.PlaneGeometry(METRO_EXT_W420+4400,METRO_EXT_H420+4400,340,315);g.rotateX(-Math.PI/2);let a=g.attributes.position,col=[],coast=[],deep=new T.Color(0x103d63),shallow=new T.Color(0x68c5b5),middle=new T.Color(0x247e9e);
 for(let i=0;i<a.count;i++){let x=a.getX(i),z=a.getZ(i),dist=Math.max(0,-waterGap(x,z)),c=shallow.clone().lerp(middle,smooth(dist/100)).lerp(deep,smooth((dist-85)/380));col.push(c.r,c.g,c.b);coast.push(-waterGap(x,z));}
 g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setAttribute('shoreDistance',new T.Float32BufferAttribute(coast,1));
 const seaMaterial=new T.MeshStandardMaterial({vertexColors:true,bumpMap:bump,bumpScale:.045,roughness:.13,metalness:.05,envMapIntensity:1.0});
 seaMaterial.onBeforeCompile=shader=>{
 shader.uniforms.seaTime=coastalSeaTime;shader.uniforms.waveField476={value:metroWaveTex476};shader.uniforms.waveSize476={value:metroWaveSize476};shader.uniforms.waterSky473=metroWaterSky473;shader.uniforms.waterLight473=metroWaterLight473;
 shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nattribute float shoreDistance; varying vec3 seaWorld; varying float seaShore; varying float waveStrength476; uniform float seaTime; uniform sampler2D waveField476; uniform vec2 waveSize476;').replace('#include <begin_vertex>','#include <begin_vertex>\nvec2 waveUV476=position.xz/waveSize476+.5;waveUV476.y=1.0-waveUV476.y;waveStrength476=texture2D(waveField476,clamp(waveUV476,0.0,1.0)).r*2.0;float ocean473=smoothstep(35.0,210.0,shoreDistance);float shore473=smoothstep(0.0,14.0,shoreDistance);transformed.y+=shore473*(.055+.36*ocean473)*(.65+waveStrength476*1.8)*(sin(dot(position.xz,vec2(.043,.027))-seaTime*.95)+.42*sin(dot(position.xz,vec2(-.074,.047))+seaTime*1.26));').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nseaWorld=(modelMatrix*vec4(transformed,1.0)).xyz;seaShore=shoreDistance;');
 shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform float seaTime,waterLight473; varying float waveStrength476;uniform vec3 waterSky473;varying vec3 seaWorld;varying float seaShore;\nfloat waveNoise473(vec2 p){return sin(dot(p,vec2(.135,.083))-seaTime*1.4)*.53+sin(dot(p,vec2(-.22,.17))+seaTime*1.7)*.27+sin(dot(p,vec2(.57,.41))-seaTime*2.3)*.13+sin(dot(p,vec2(-1.22,.91))+seaTime*3.1)*.07;}').replace('#include <color_fragment>','#include <color_fragment>\nvec2 sw=seaWorld.xz;float deep473=smoothstep(35.0,210.0,seaShore);float waves473=waveNoise473(sw);float edge473=1.0-smoothstep(2.0,19.0,abs(seaShore));float broken473=.55+.45*sin(dot(sw,vec2(.41,-.29))+seaTime*.7);float foam473=edge473*smoothstep(.22,.74,sin(seaShore*.48-seaTime*1.4+waves473*2.7))*broken473*.75;foam473+=deep473*waveStrength476*smoothstep(.54,.86,waves473)*.34;vec3 view473=normalize(cameraPosition-seaWorld);float fres473=pow(1.0-clamp(view473.y,0.0,1.0),4.0);diffuseColor.rgb*=.87+.19*waves473;diffuseColor.rgb=mix(diffuseColor.rgb,waterSky473,fres473*.58);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72,.84,.82)*(.25+.75*waterLight473),clamp(foam473,0.0,.78));').replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nfloat eps473=.12;float sx473=(waveNoise473(seaWorld.xz+vec2(eps473,0.0))-waveNoise473(seaWorld.xz-vec2(eps473,0.0)))/(2.0*eps473);float sz473=(waveNoise473(seaWorld.xz+vec2(0.0,eps473))-waveNoise473(seaWorld.xz-vec2(0.0,eps473)))/(2.0*eps473);normal=normalize(normal+mat3(viewMatrix)*vec3(-sx473,0.0,-sz473)*(.70+waveStrength476*1.6));');
 };
 seaMaterial.customProgramCacheKey=()=> 'coastal-ocean-v476';let sea=new T.Mesh(g,seaMaterial);sea.renderOrder=1;sea.userData.metroStormSea401=true;sea.position.y=-1.9;sea.matrixAutoUpdate=false;sea.updateMatrix();scene.add(sea);
}
const adj=nodes.map(()=>[]);for(let e of edges){adj[e.a].push(e);adj[e.b].push(e)}const flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);function taper(e,t){return widthAt(e,t)/e.w;}function strip(e,off,w,c,lift,start=0,end=1){if(end<=start)return;let d=e.q.clone().sub(e.p),n=new T.Vector3(-d.z,0,d.x).normalize(),vv=[],idx=[],steps=Math.max(1,Math.ceil(e.len*(end-start)/2));for(let i=0;i<=steps;i++){let a=e.p.clone().lerp(e.q,start+(end-start)*i/steps);for(let side of [-1,1]){let k=a.clone().addScaledVector(n,(off+side*w/2)*taper(e,start+(end-start)*i/steps));k.y=roadDeckY(e,start+(end-start)*i/steps);vv.push(k.x,k.y+lift,k.z)}if(i){let j=i*2;idx.push(j-2,j,j-1,j-1,j,j+1)}}if(c===0xbfc3c4||c===0xe3e1da)safeSidewalk(vv,idx,c);else batchRoad(vv,idx,c)}// Continuous road junctions: asphalt and sidewalk are separate layers.
const ringSet=new Set(ring);
// Motorway surface is generated as an unbroken ribbon, independent from traffic graph junctions.
const motorwaySurfaceGrid=new Map();
function internalMotorway(id){let a=adj[id]||[];return a.filter(e=>e.high).length===2&&a.every(e=>e.high||e.ramp);}
function motorwayRange(e){return [internalMotorway(e.a)?0:pavementStart(e),internalMotorway(e.b)?1:pavementEnd(e)];}
function rampEndpoint(e,id){let p=nodes[id].clone();if(!e.ramp||!freewayRampNodes.has(id))return p;let high=adj[id].find(k=>k.high),d=e.mergeHeading,off=(high?.w||0)/2+e.w/2;if(d)p.addScaledVector(new T.Vector3(-d.z,0,d.x),off-.2);return p;}
function motorwayCenter(e,t){let p=e.ramp?rampEndpoint(e,e.a).lerp(rampEndpoint(e,e.b),t):e.p.clone().lerp(e.q,t);p.y=roadDeckY(e,t);return p;}
function motorwayNormal(e,t){let a=motorwayCenter(e,0),b=motorwayCenter(e,1),d=b.sub(a).setY(0).normalize(),normal=new T.Vector3(-d.z,0,d.x);
 if(!e.high)return normal;
 function at(id){if(!internalMotorway(id))return normal.clone();let other=adj[id].find(k=>k.high&&k!==e);if(!other)return normal.clone();let q=other.q.clone().sub(other.p).setY(0).normalize();if(q.dot(d)<0)q.negate();let m=new T.Vector3(-q.z,0,q.x).add(normal).normalize();return m.multiplyScalar(1/Math.max(.75,m.dot(normal)));}
 // Shared, mitered cross sections at each internal node; normals blend only close to the joint.
 let l=Math.max(1,Math.hypot(e.q.x-e.p.x,e.q.z-e.p.z)),reach=Math.min(.4,25/l);
 if(t<reach)return at(e.a).lerp(normal,t/reach);if(t>1-reach)return at(e.b).lerp(normal,(1-t)/reach);return normal;
}
function motorwayPoint(e,t,off){return motorwayCenter(e,t).addScaledVector(motorwayNormal(e,t),off);}
function motorwayBounds(e,t){let w=widthAt(e,t)/2;return [-w-auxiliaryExtent(e,t,-1),w+auxiliaryExtent(e,t,1)];}
const MOTORWAY_CELL=16;
function addMotorwayTriangle(a,b,c){let ux=b.x-a.x,uz=b.z-a.z,vx=c.x-a.x,vz=c.z-a.z,den=ux*vz-uz*vx;if(Math.abs(den)<1e-8)return;let tri={a,b,c,ux,uz,vx,vz,den};for(let ix=Math.floor((Math.min(a.x,b.x,c.x)-3)/MOTORWAY_CELL);ix<=Math.floor((Math.max(a.x,b.x,c.x)+3)/MOTORWAY_CELL);ix++)for(let iz=Math.floor((Math.min(a.z,b.z,c.z)-3)/MOTORWAY_CELL);iz<=Math.floor((Math.max(a.z,b.z,c.z)+3)/MOTORWAY_CELL);iz++){let key=ix*10000+iz;if(!motorwaySurfaceGrid.has(key))motorwaySurfaceGrid.set(key,[]);motorwaySurfaceGrid.get(key).push(tri);}}
function motorwayHeightAt(x,z,ref,margin=0){let best=null,score=Infinity;for(let {a,b,c,ux,uz,vx,vz,den} of motorwaySurfaceGrid.get(Math.floor(x/MOTORWAY_CELL)*10000+Math.floor(z/MOTORWAY_CELL))||EMPTY_CELL){
 let dx=x-a.x,dz=z-a.z,u=(dx*vz-dz*vx)/den,v=(ux*dz-uz*dx)/den,y,gap=0;
 if(u>=-.00001&&v>=-.00001&&u+v<=1.00001)y=a.y+(b.y-a.y)*u+(c.y-a.y)*v;
 else{if(margin<=0)continue;gap=Infinity;for(let [P,Q] of [[a,b],[b,c],[c,a]]){let dx=Q.x-P.x,dz=Q.z-P.z,t=Math.max(0,Math.min(1,((x-P.x)*dx+(z-P.z)*dz)/(dx*dx+dz*dz||1))),d=Math.hypot(x-P.x-dx*t,z-P.z-dz*t);if(d<gap){gap=d;y=P.y+(Q.y-P.y)*t;}}if(gap>margin)continue;}
 let d=Math.abs(y-ref);if(d<8&&d+gap*.7<score){score=d+gap*.7;best=y;}
 }return best;}
function buildMotorwaySurface(e){let [a,b]=motorwayRange(e);if(b<=a)return;let len=motorwayCenter(e,0).distanceTo(motorwayCenter(e,1));if(!internalMotorway(e.a))a=Math.max(0,a-.18/Math.max(1,len));if(!internalMotorway(e.b))b=Math.min(1,b+.18/Math.max(1,len));let steps=Math.max(2,Math.ceil((b-a)*len/2)),v=[],ix=[],last=null;
 for(let i=0;i<=steps;i++){let t=a+(b-a)*i/steps,[left,right]=motorwayBounds(e,t),p=motorwayPoint(e,t,left),q=motorwayPoint(e,t,right);v.push(p.x,p.y+.15,p.z,q.x,q.y+.15,q.z);
 if(last){let j=i*2;ix.push(j-2,j,j-1,j-1,j,j+1);addMotorwayTriangle(last[0],p,last[1]);addMotorwayTriangle(last[1],p,q);}last=[p,q];}batchRoad(v,ix,0x42474d);

}
// Pave the exact merge/diverge trajectories, including the part between the highway and slip road.
 function buildMotorwayMergeDeck(id){
  if(!freewayRampNodes.has(id))return;
  let ramp=adj[id].find(e=>e.ramp),high=adj[id].filter(e=>e.high);if(!ramp||high.length!==2)return;
  const exiting=ramp.ramp==='exit',rd=ramp.a===id?1:-1;
  for(let e of high){let hd=exiting?(e.b===id?1:-1):(e.a===id?1:-1),travel=(hd===1?e.q.clone().sub(e.p):e.p.clone().sub(e.q)).setY(0).normalize(),m=ramp.mergeHeading;if(!m||travel.x*m.x+travel.z*m.z<.7)continue;
   let a=exiting?e:ramp,b=exiting?ramp:e,ad=exiting?hd:-rd,bd=exiting?rd:hd;
   let curve=junctionCurve(a,ad,0,b,bd,0,id),length=curve.getLength(),count=Math.max(8,Math.ceil(length/1.2)),v=[],ix=[],last=null;
   let wa=(a.ramp?a.w:a.w/(2*a.lanes))/2+.45,wb=(b.ramp?b.w:b.w/(2*b.lanes))/2+.45;
   for(let i=0;i<=count;i++){let t=i/count,p=curve.getPoint(t),d=curve.getTangent(t).setY(0).normalize(),normal=new T.Vector3(-d.z,0,d.x),w=T.MathUtils.lerp(wa,wb,t),l=p.clone().addScaledVector(normal,-w),r=p.clone().addScaledVector(normal,w);
    v.push(l.x,l.y+.165,l.z,r.x,r.y+.165,r.z);if(last){let j=i*2;ix.push(j-2,j,j-1,j-1,j,j+1);addMotorwayTriangle(last[0],l,last[1]);addMotorwayTriangle(last[1],l,r);}last=[l,r];
   }batchRoad(v,ix,0x42474d);
  }
 }
 function paintMotorwayDetails(e){let [a,b]=motorwayRange(e),l=motorwayCenter(e,0).distanceTo(motorwayCenter(e,1));if(b<=a||l<.1)return;
 function line(offset,width,solid=false,filter=()=>true){let step=solid?2:9,ink=solid?2:4.5;for(let d=a*l;d<b*l;d+=step){let t=d/l,u=Math.min(b,(d+ink)/l);if(u<=t||!filter((t+u)/2))continue;let v=[];for(let f of [t,u])for(let side of [-1,1]){let p=motorwayPoint(e,f,offset(f)+side*width/2);v.push(p.x,p.y+.235,p.z);}batchRoad(v,[0,2,1,1,2,3],white);}}
 for(let side of [-1,1]){line(t=>side*(widthAt(e,t)/2+auxiliaryExtent(e,t,side)-.4),.22,true,t=>!amenityOpening(e,t,side));if(e.ramp&&side===1)for(let k=1;k<e.lanes;k++)line(t=>-widthAt(e,t)/2+widthAt(e,t)*k/e.lanes,.22);if(e.high){line(t=>side*(widthAt(e,t)/2-.2),.23,false,t=>auxiliaryExtent(e,t,side)>1.6);for(let k=1;k<e.lanes;k++)line(t=>side*widthAt(e,t)*k/(2*e.lanes),.24,false);}}
 if(e.high){for(let offset of metroCenterMarkOffsets493(e))line(()=>offset,metroCenterSolid495(e)?.15:.25,metroCenterSolid495(e));for(let side of [-1,1]){for(let m=Math.ceil(a*l/12)*12+2;m<b*l-3;m+=12){let t=m/l,u=Math.min(b,t+.32/l),off=side*(widthAt(e,t)/2+auxiliaryExtent(e,t,side)-.82);if(amenityOpening(e,t,side))continue;let pts=[];for(let f of [t,u])for(let d of [-.30,.30]){let p=motorwayPoint(e,f,off+d);pts.push(p.x,p.y+.24,p.z);}batchRoad(pts,[0,2,1,1,2,3],0x767c7d);}}}
}

const grade=e=>Math.abs(e.q.y-e.p.y)/Math.max(1,flat(e.p,e.q));
const slopeNode=i=>adj[i].some(e=>grade(e)>.035);
const roadBatches=new Map(),roadTextureMaterials=new Map();
const metroWetCanvas473=document.createElement('canvas');metroWetCanvas473.width=metroWetCanvas473.height=128;const metroWetCtx473=metroWetCanvas473.getContext('2d');metroWetCtx473.fillStyle='black';metroWetCtx473.fillRect(0,0,128,128);const metroWetTex473=new T.CanvasTexture(metroWetCanvas473);metroWetTex473.minFilter=T.LinearFilter;metroWetTex473.magFilter=T.LinearFilter;metroWetTex473.generateMipmaps=false;let metroWetAt473=-Infinity;
function metroRoadWetTick473(now){if(now-metroWetAt473<2500)return;metroWetAt473=now;const c=metroWetCtx473,N=128,W=METRO_EXT_W420,H=METRO_EXT_H420,im=c.getImageData(0,0,N,N),a=im.data;for(let k=0;k<a.length;k+=4){let v=Math.max(0,Math.round(a[k]*.976)-1);a[k]=a[k+1]=a[k+2]=v;a[k+3]=255;}for(const q of weatherCells){if(q.kind!=='Rain'&&q.kind!=='Thunderstorm')continue;let x0=Math.max(0,Math.floor((q.x-q.r)/W*N+N/2)),x1=Math.min(N-1,Math.ceil((q.x+q.r)/W*N+N/2)),z0=Math.max(0,Math.floor((q.z-q.r)/H*N+N/2)),z1=Math.min(N-1,Math.ceil((q.z+q.r)/H*N+N/2));for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){let p=stormField(q,(i+.5-N/2)*W/N-q.x,(j+.5-N/2)*H/N-q.z);if(p<=0)continue;let k=(j*N+i)*4,v=Math.max(a[k],Math.min(255,Math.round(255*p)));a[k]=a[k+1]=a[k+2]=v;}}c.putImageData(im,0,0);metroWetTex473.needsUpdate=true;}
function roadTextureMaterial(color,texture){if(!roadTextureMaterials.has(color)){let m=new T.MeshStandardMaterial({color:texture===asphaltGrain?new T.Color(color).lerp(new T.Color(0x656561),.22):color,map:texture,bumpMap:texture,bumpScale:texture===asphaltGrain?.035:.055,roughness:texture===asphaltGrain?.91:.94,envMapIntensity:.20,side:T.DoubleSide});if(texture===asphaltGrain){m.onBeforeCompile=sh=>{sh.uniforms.metroWetMap473={value:metroWetTex473};sh.uniforms.metroWetSize473={value:new T.Vector2(METRO_EXT_W420,METRO_EXT_H420)};sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 metroRoadWorld473;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nmetroRoadWorld473=(modelMatrix*vec4(transformed,1.0)).xyz;');sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D metroWetMap473;uniform vec2 metroWetSize473;varying vec3 metroRoadWorld473;').replace('#include <color_fragment>','#include <color_fragment>\nvec2 metroWetUV473=metroRoadWorld473.xz/metroWetSize473+.5;metroWetUV473.y=1.0-metroWetUV473.y;float wet473=texture2D(metroWetMap473,clamp(metroWetUV473,0.0,1.0)).r;diffuseColor.rgb*=1.0-wet473*.34;').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.19,wet473);');};m.customProgramCacheKey=()=> 'metro-local-wet-road-473';}roadTextureMaterials.set(color,m);}return roadTextureMaterials.get(color);}

const roadChunkMeshes=[],ROAD_CHUNK=384;
function batchRoad(v,ix,c){
 let locals=new Map();
 for(let i=0;i+2<ix.length;i+=3){
  let a=ix[i]*3,b=ix[i+1]*3,d=ix[i+2]*3;
  let cx=Math.floor((v[a]+v[b]+v[d])/(3*ROAD_CHUNK)),cz=Math.floor((v[a+2]+v[b+2]+v[d+2])/(3*ROAD_CHUNK)),key=c+':'+cx+':'+cz;
  let batch=roadBatches.get(key);if(!batch){batch={c,v:[],ix:[]};roadBatches.set(key,batch);}
  let map=locals.get(key);if(!map){map=new Map();locals.set(key,map);}
  for(let at of [a,b,d]){let index=map.get(at);if(index===undefined){index=batch.v.length/3;batch.v.push(v[at],v[at+1],v[at+2]);map.set(at,index);}batch.ix.push(index);}
 }
}
function flushRoads(){for(const b of roadBatches.values()){let c=b.c;if(!b.ix.length)continue;let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.v,3));g.setIndex(b.ix);g.computeVertexNormals();g.computeBoundingSphere();let m=M(c);m.side=T.DoubleSide;let tex=c===asphalt||c===0x42474d||c===0x50565b?asphaltGrain:c===walk||c===0xbfc3c4||c===0xe3e1da?walkGrain:c===0x96744e?terrainGrain:null;if(!tex&&(c===0x9da5a8||c===0x626a70)){m.metalness=.52;m.roughness=.45;m.envMapIntensity=.65;m.side=T.DoubleSide;}if(tex){let uv=[];for(let i=0;i<b.v.length;i+=3)uv.push(b.v[i]/8,b.v[i+2]/8);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));m=roadTextureMaterial(c,tex);}let mesh=new T.Mesh(g,m);mesh.matrixAutoUpdate=false;mesh.updateMatrix();scene.add(mesh);roadChunkMeshes.push({mesh,center:g.boundingSphere.center,r:g.boundingSphere.radius});}roadBatches.clear();}
function surfaceY(x,z,e){let dx=e.q.x-e.p.x,dz=e.q.z-e.p.z,t=T.MathUtils.clamp(((x-e.p.x)*dx+(z-e.p.z)*dz)/(dx*dx+dz*dz),0,1);return roadDeckY(e,t)}
// Shared road-mouth geometry: each boundary is generated once and reused.
const junctionGeometry=new Map(),dashJunctionGuides=new Map();
function motorwayBend(id){let arms=adj[id];if(arms.length!==2||arms.some(e=>e.oneWay||e.dirt||e.parking))return false;return arms.every(e=>e.ramp&&e.flowDir===1)||arms.every(e=>!e.flowDir&&(e.high||e.motorwayConnector))&&arms.some(e=>e.high);}
function transitBend(id){let arms=adj[id];return motorwayBend(id)||arms.length===2&&arms.every(e=>e.metroFuelCurve504&&e.oneWay&&e.flowDir===1)||arms.length===2&&arms.every(e=>!e.oneWay&&!e.flowDir&&!e.parking&&!e.dirt)&&(arms.every(e=>e.high)||arms.every(e=>e.snowClimb||e.skiAccess)||arms.every(e=>e.desertRepair)||arms.every(e=>e.rainbow)||arms.every(e=>e.organicBend)||arms.every(e=>e.newCoastalRoad&&!e.high&&!e.ramp&&!e.bridge&&e.lanes===arms[0].lanes)||arms.every(e=>e.formerBusLink)||arms.every(e=>e.busOnly)||arms.every(e=>e.transitLane));}
function bendCenterCurve(a,b,id){let A=a.center,B=b.center,angle=a.d.clone().negate().angleTo(b.d),factor=angle<.02?.34:(4/3)*Math.tan(angle/4)/Math.max(.001,Math.tan(angle/2));let ra=flat(A,nodes[id]),rb=flat(B,nodes[id]);let p=A.clone().addScaledVector(a.d,-ra*factor),q=B.clone().addScaledVector(b.d,-rb*factor);let slope=(arm)=>{let lo=Math.max(0,arm.t-.002),hi=Math.min(1,arm.t+.002);return (roadDeckY(arm.e,hi)-roadDeckY(arm.e,lo))*arm.dir/Math.max(.001,(hi-lo)*flat(arm.e.p,arm.e.q));};p.y=A.y-slope(a)*ra*factor;q.y=B.y-slope(b)*rb*factor;return new T.CubicBezierCurve3(A,p,q,B);}
function bendLaneCurve(A,B,id){let angle=A.d.angleTo(B.d),factor=angle<.02?.34:(4/3)*Math.tan(angle/4)/Math.max(.001,Math.tan(angle/2));let dx=B.p.x-A.p.x,dz=B.p.z-A.p.z,det=A.d.x*B.d.z-A.d.z*B.d.x,span=flat(A.p,B.p),ra=span*.34,rb=ra;if(Math.abs(det)>.02){let t=(dx*B.d.z-dz*B.d.x)/det,u=(A.d.x*dz-A.d.z*dx)/det;if(t>0&&u>0){ra=t*factor;rb=u*factor;}}let p=A.p.clone().addScaledVector(A.d,Math.min(ra,span*.85)),q=B.p.clone().addScaledVector(B.d,-Math.min(rb,span*.85));p.y=T.MathUtils.lerp(A.p.y,B.p.y,.33);q.y=T.MathUtils.lerp(A.p.y,B.p.y,.67);return new T.CubicBezierCurve3(A.p,p,q,B.p);}

function junctionShape(id){if(junctionGeometry.has(id))return junctionGeometry.get(id);let p=nodes[id],arms=adj[id].filter(e=>!e.dirt&&(!e.oneWay||e.metroFuel504)).map(e=>{let l=flat(e.p,e.q),dir=e.a===id?1:-1,t=dir===1?mouth(e,id)/l:1-mouth(e,id)/l,d=e.ramp?motorwayCenter(e,dir===1?1:0).sub(motorwayCenter(e,dir===1?0:1)).setY(0).normalize():(dir===1?e.q:e.p).clone().sub(p).setY(0).normalize(),n=e.high?motorwayNormal(e,t).multiplyScalar(dir):new T.Vector3(-d.z,0,d.x),center=e.high||e.ramp?motorwayCenter(e,t):e.p.clone().lerp(e.q,t),w=widthAt(e,t)/2;if(!e.high&&!e.ramp)center.y=roadDeckY(e,t);return {e,dir,t,d,n,center,w,angle:Math.atan2(d.z,d.x),left:center.clone().addScaledVector(n,w+bayExtent(e,t,dir)),right:center.clone().addScaledVector(n,-w-bayExtent(e,t,-dir))};}).sort((a,b)=>a.angle-b.angle);
let corners=[],poly=[];if(arms.length===2&&transitBend(id)){let [a,b]=arms,c=bendCenterCurve(a,b,id),count=Math.max(12,Math.ceil(c.getLength()/.75)),left=[],right=[];for(let i=0;i<=count;i++){let t=i/count,p=c.getPoint(t),d=c.getTangent(t).setY(0).normalize(),n=new T.Vector3(-d.z,0,d.x),w=T.MathUtils.lerp(a.w,b.w,t);left.push(p.clone().addScaledVector(n,-w));right.push(p.clone().addScaledVector(n,w));}left[0]=a.left.clone();left[count]=b.right.clone();right[0]=a.right.clone();right[count]=b.left.clone();corners=[{a,b,pts:left},{a:b,b:a,pts:right.slice().reverse()}];poly=[...left,...right.reverse()];let data={arms,corners,poly,busBend:true};junctionGeometry.set(id,data);return data;}if(arms.length>=2)for(let i=0;i<arms.length;i++){let a=arms[i],b=arms[(i+1)%arms.length],A=a.left,B=b.right,reach=Math.min(A.distanceTo(B)*(a.d.dot(b.d)>.25?.38:.43),mouth(a.e,id)*.83,mouth(b.e,id)*.83),curve=new T.CubicBezierCurve3(A,A.clone().addScaledVector(a.d,-reach),B.clone().addScaledVector(b.d,-reach),B),pts=curve.getSpacedPoints(Math.max(3,Math.ceil(curve.getLength()/1.2)));corners.push({a,b,pts});poly.push(a.right,...pts);}
// Fuel access junctions must retain every road mouth even when shallow-angle curves overlap.
if(arms.length>=2&&arms.some(a=>a.e.metroFuel504)&&arms.some(a=>!a.e.metroFuel504)){
 const points=arms.flatMap(a=>[a.left,a.right]).sort((a,b)=>a.x-b.x||a.z-b.z);
 const cross=(a,b,c)=>(b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x);
 const hull=arr=>{let h=[];for(const p of arr){while(h.length>=2&&cross(h[h.length-2],h[h.length-1],p)<=1e-7)h.pop();h.push(p);}return h;};
 const lo=hull(points),hi=hull(points.slice().reverse());const boundary=lo.slice(0,-1).concat(hi.slice(0,-1));
 if(boundary.length>=3){poly=boundary;corners=[];for(let i=0;i<arms.length;i++){let a=arms[i],b=arms[(i+1)%arms.length],start=boundary.indexOf(a.left),end=boundary.indexOf(b.right);if(start<0||end<0)continue;let pts=[a.left];for(let k=(start+1)%boundary.length;k!==end&&pts.length<=boundary.length;k=(k+1)%boundary.length)pts.push(boundary[k]);pts.push(b.right);if(pts.length===2)corners.push({a,b,pts: Array.from({length:Math.max(2,Math.ceil(flat(a.left,b.right)/.7)+1)},(_,j)=>a.left.clone().lerp(b.right,j/Math.max(1,Math.ceil(flat(a.left,b.right)/.7))))});}}
}
let data={arms,corners,poly};junctionGeometry.set(id,data);return data;}
function joint(id,r,c,lift){if(internalMotorway(id))return;let data=junctionShape(id),poly=data.poly;if(poly.length<3)return;
 let shape=poly.map(p=>new T.Vector2(p.x,p.z)),tri=T.ShapeUtils.triangulateShape(shape,[]);
 let area=0,covered=0;for(let i=0,j=shape.length-1;i<shape.length;j=i++)area+=shape[j].x*shape[i].y-shape[i].x*shape[j].y;area=Math.abs(area)*.5;
 for(let [a,b,d] of tri){let p=shape[a],q=shape[b],t=shape[d];covered+=Math.abs((q.x-p.x)*(t.y-p.y)-(q.y-p.y)*(t.x-p.x))*.5;}
 if(data.arms.length>=2&&(!tri.length||covered<area*.98)){let center=nodes[id].clone(),index=poly.length;poly=[...poly,center];tri=[];for(let i=0;i<index;i++){let a=poly[i],b=poly[(i+1)%index];if(Math.abs((a.x-center.x)*(b.z-center.z)-(a.z-center.z)*(b.x-center.x))>.0001)tri.push([index,i,(i+1)%index]);}data.meshPoly=poly;}
 let v=poly.flatMap(p=>[p.x,p.y+lift,p.z]);batchRoad(v,tri.flat(),c);if(c===0x42474d||c===asphalt||c===0x8195ab)data.roadTriangles=tri;}
// Unified road finish: clean intersection mouths, raised curbs and consistent markings.
// Road geometry is immutable during normal play. Cache exact junction setbacks after construction.
let runtimeRoadCache=false;const runtimeMouthCache=new WeakMap();
function mouth(e,id){if(!runtimeRoadCache)return calculateMouth(e,id);let memo=runtimeMouthCache.get(e);if(!memo){memo=new Map();runtimeMouthCache.set(e,memo);}if(memo.has(id))return memo.get(id);let value=calculateMouth(e,id);memo.set(id,value);return value;}
function calculateMouth(e,id){if(internalMotorway(id)){if(freewayRampNodes.has(id))return Math.min(flat(e.p,e.q)*.34,e.ramp?18:24);return Math.min(flat(e.p,e.q)*.28,18);}let terminal=terminalRoundabouts?.get(id);if(terminal?.e===e)return terminal.mouth;if(adj[id].length<2)return 0; if(adj[id].length===2){if(motorwayBend(id)){let desert=adj[id].some(k=>k.desertSmooth);return Math.min(flat(e.p,e.q)*(desert?.43:.36),Math.max(desert?30:20,...adj[id].map(k=>k.w*(desert?1.15:.85))));}if(transitBend(id))return Math.min(flat(e.p,e.q)*(adj[id].every(k=>k.snowClimb)?.42:.38),Math.max(adj[id].every(k=>k.snowClimb)?42:28,...adj[id].map(k=>k.w*1.42)));return Math.min(flat(e.p,e.q)*.3,Math.max(5,...adj[id].map(k=>k.w/2)));}let w=Math.max(...adj[id].map(k=>k.w)),l=flat(e.p,e.q);if(!e.newCoastalRoad||adj[id].some(k=>k.parking))return Math.min(l*.39,w/2+5);let d=(e.a===id?e.q:e.p).clone().sub(nodes[id]).setY(0).normalize(),minAngle=Math.min(...adj[id].filter(k=>k!==e).map(k=>d.angleTo((k.a===id?k.q:k.p).clone().sub(nodes[id]).setY(0).normalize()))),desired=w/2+10+Math.max(0,1.48-minAngle)*22,cap=l*.39;if(e.busBay){let b=e.busBay;cap=Math.min(cap,Math.max(w/2+5,(e.a===id?b.t:1-b.t)*l-48));}if(e.taxiBay){let b=e.taxiBay;cap=Math.min(cap,Math.max(w/2+5,(e.a===id?b.f:1-b.f)*l-37));}return Math.min(cap,desired);}
// Connect adjacent road mouths with curved curb corners, rather than isolated strips.
// Only build raised sidewalk triangles outside the paved road footprint.
const junctionPadMemo=new Map();function junctionSearchPad(id){if(runtimeRoadCache&&junctionPadMemo.has(id))return junctionPadMemo.get(id);let pad=Math.max(10,...adj[id].map(e=>mouth(e,id)+e.w/2+12));if(runtimeRoadCache)junctionPadMemo.set(id,pad);return pad;}
let footprintGrid=null,junctionGrid=null;function initFootprintGrid(){footprintGrid=new Map();junctionGrid=new Map();for(let e of edges){let pad=e.w/2+12;spatialAdd(footprintGrid,e,Math.min(e.p.x,e.q.x)-pad,Math.max(e.p.x,e.q.x)+pad,Math.min(e.p.z,e.q.z)-pad,Math.max(e.p.z,e.q.z)+pad);}for(let id=0;id<nodes.length;id++){if(adj[id].length<2||ringSet.has(id)||internalMotorway(id))continue;let p=nodes[id],pad=junctionSearchPad(id);spatialAdd(junctionGrid,id,p.x-pad,p.x+pad,p.z-pad,p.z+pad);}}function roadFootprint(x,z,y,margin=.35){if(metroTestActive383&&metroCourse383&&Math.abs(y-metroCourse383.y)<2)return metroCourseRoad385(x-metroCourse383.x,z-metroCourse383.z,margin);let access=parkingDrivewayAt(x,z,margin);if(access&&Math.abs(y-access.y)<2)return true;if(terminalCircleAt(x,z,y,margin))return true;let motorway=goldenRoadHeight(x,z,margin);if(motorway!==null&&Math.abs(y-motorway)<2.5)return true;let rr=Math.hypot(x-40,z-40);if(ringSet.size&&Math.abs(y)<6&&rr>=27.5-margin&&rr<=42.5+margin)return true;let mh=motorwayHeightAt(x,z,y,Math.max(0,Math.min(2.6,margin)));if(mh!==null&&Math.abs(mh-y)<2.5)return true;if(!footprintGrid)initFootprintGrid();for(let e of spatialAt(footprintGrid,x,z)){if(e.high||e.ramp)continue;let dx=e.q.x-e.p.x,dz=e.q.z-e.p.z,l2=dx*dx+dz*dz;if(l2<.001)continue;let raw=((x-e.p.x)*dx+(z-e.p.z)*dz)/l2,l=Math.sqrt(l2),a=e.dirt||(e.oneWay&&!e.metroFuel504)||ringSet.has(e.a)?0:mouth(e,e.a)/l,b=e.dirt||(e.oneWay&&!e.metroFuel504)||ringSet.has(e.b)?1:1-mouth(e,e.b)/l;if(raw<a-margin/l||raw>b+margin/l)continue;let t=T.MathUtils.clamp(raw,0,1),yy=roadDeckY(e,t);if(Math.abs(yy-y)>2)continue;let lateral=(dx*(z-e.p.z)-dz*(x-e.p.x))/l;if(Math.abs(lateral)<widthAt(e,t)/2+bayExtent(e,t,Math.sign(lateral))+margin)return true;}
for(let id of spatialAt(junctionGrid,x,z)){if(Math.abs(nodes[id].y-y)>8)continue;let jy=junctionHeightAt(id,x,z);if(jy!==null&&Math.abs(jy-y)>2.5)continue;let max=junctionSearchPad(id);if(Math.abs(nodes[id].x-x)>max||Math.abs(nodes[id].z-z)>max)continue;let poly=junctionShape(id).poly,inside=false,min=Infinity;for(let i=0,j=poly.length-1;i<poly.length;j=i++){let a=poly[i],b=poly[j];if((a.z>z)!==(b.z>z)&&x<(b.x-a.x)*(z-a.z)/(b.z-a.z)+a.x)inside=!inside;let dx=b.x-a.x,dz=b.z-a.z,t=T.MathUtils.clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1),0,1);let ex=x-a.x-t*dx,ez=z-a.z-t*dz;min=Math.min(min,ex*ex+ez*ez);}if(inside&&(margin>=0||min>=margin*margin)||margin>0&&min<margin*margin)return true;}
return false;}
function edgePaint(e,side){let l=flat(e.p,e.q),n=Math.ceil(l/2);for(let i=0;i<n;i++){let a=Math.max(i/n,mouth(e,e.a)/l),b=Math.min((i+1)/n,1-mouth(e,e.b)/l);if(b<=a)continue;let t=(a+b)/2;let p=e.p.clone().lerp(e.q,t),d=e.q.clone().sub(e.p).setY(0).normalize();p.y=roadDeckY(e,t);if(bayExtent(e,t,side)>.05&&Math.floor(t*l/3)%2)continue;p.addScaledVector(new T.Vector3(-d.z,0,d.x),side*(e.w/2-.45)*taper(e,t));if(!footprintGrid)initFootprintGrid();let blocked=spatialAt(footprintGrid,p.x,p.z).some(k=>{if(k===e)return false;let dx=k.q.x-k.p.x,dz=k.q.z-k.p.z,u=T.MathUtils.clamp(((p.x-k.p.x)*dx+(p.z-k.p.z)*dz)/(dx*dx+dz*dz||1),0,1);return Math.abs(p.y-T.MathUtils.lerp(k.p.y,k.q.y,u))<2&&Math.hypot(p.x-k.p.x-dx*u,p.z-k.p.z-dz*u)<k.w*taper(k,u)/2-.6;});if(!blocked)strip(e,side*(e.w/2-.45),.24,white,.21,a,b);}}
