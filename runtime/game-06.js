function signText447(c,value,x,y,maxW,size,maxLines=1){const words=String(value).trim().split(/\s+/);let rows=[];for(let f=size;f>=12;f-=2){c.font='bold '+f+'px Arial, sans-serif';rows=[words[0]||''];for(let w of words.slice(1)){let candidate=rows.at(-1)+' '+w;if(signNativeMeasure447.call(c,candidate).width<=maxW)rows[rows.length-1]=candidate;else rows.push(w);}if(rows.length<=maxLines&&rows.every(q=>signNativeMeasure447.call(c,q).width<=maxW)){rows.forEach((q,i)=>signNativeFill447.call(c,q,x,y+(i-(rows.length-1)/2)*f*1.12));return;}}c.font='bold 12px Arial';signNativeFill447.call(c,String(value),x,y);}
function signBackground447(c,W,H,color){c.fillStyle=color;c.fillRect(0,0,W,H);c.strokeStyle='#f4f6f5';c.lineWidth=Math.max(4,H*.018);c.beginPath();c.roundRect(W*.025,H*.035,W*.95,H*.93,12);c.stroke();c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';}
function paintRoadSignPanel(record,he=signIsHebrew()){
 const {canvas,texture,dest,meters,arrows,color}=record,c=canvas.getContext('2d'),W=canvas.width,H=canvas.height;signBackground447(c,W,H,color);c.direction=signIsHebrew()?'rtl':'ltr';signText447(c,signName(dest,he),W/2,H*.28,W*.86,H*.15,2);signText447(c,signDistance447(meters),W/2,H*.59,W*.85,H*.11);c.direction='ltr';signText447(c,arrows,W/2,H*.81,W*.86,H*.20);texture.needsUpdate=true;
}
function makeRoadSignPanel(dest,meters,arrows,color='#185b49',ratio=1.7){
 let canvas=document.createElement('canvas');canvas.height=512;canvas.width=Math.round(512*ratio);let texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;let item={canvas,texture,dest,meters,arrows,color};roadSignPanels.push(item);paintRoadSignPanel(item);return new T.MeshBasicMaterial({map:texture,side:T.FrontSide});
}
function refreshRoadSigns(he){for(let item of roadSignPanels)paintRoadSignPanel(item,he);for(const sign of metroSigns416)sign.repaint447?.();for(const b of transitStops)b.repaintSigns328?.();for(const [line,mat] of busSigns){const c=mat.map?.image?.getContext('2d');if(!c)continue;c.fillStyle='#141b20';c.fillRect(0,0,384,80);c.fillStyle='#ffc34c';c.font='bold 43px Arial';c.fillText(line+(line===71?' GOLDEN CITY':' CITY LINK'),12,55,360);mat.map.needsUpdate=true;}}
function rememberRoadSign(p,d,dest,meters,arrows){let item=roadSignLocations.find(s=>Math.hypot(s.x-p.x,s.z-p.z)<2&&s.dx*d.x+s.dz*d.z>.95);if(!item){item={x:p.x,y:p.y,z:p.z,dx:d.x,dz:d.z,destinations:[],meters,arrows};roadSignLocations.push(item);}if(!item.destinations.includes(dest))item.destinations.push(dest);return item;}

function signedDestination(move,id){
 let e=move.e,dir=move.dir,seen=new Set([e]),far=dir===1?e.q:e.p,at=dir===1?e.b:e.a,initial=nodes[id],v=far.clone().sub(initial).setY(0).normalize();if(e.golden&&e.high)return v.x>0?'Golden City':'Coast / Downtown';
 // Follow the outgoing road through intermediate geometry nodes to choose a real district.
 for(let i=0;i<5&&adj[at].length===2;i++){let k=adj[at].find(q=>!seen.has(q)&&!q.dirt&&!q.parking);if(!k)break;seen.add(k);let next=k.a===at?k.b:k.a,p=nodes[next],delta=p.clone().sub(far).setY(0).normalize();if(delta.dot(v)<.3)break;far=p;at=next;}
 let candidates=labels.filter(([name,xx,zz])=>name!=='Spawn Parking'&&((xx-initial.x)*v.x+(zz-initial.z)*v.z)>25);
 if(!candidates.length)candidates=labels.filter(([name])=>name!=='Spawn Parking');
 return candidates.slice().sort((a,b)=>Math.hypot(a[1]-far.x,a[2]-far.z)-Math.hypot(b[1]-far.x,b[2]-far.z))[0]?.[0]||'City';
}
function overheadGuide(at,approach,d,id,meters){
 let e=at.e,t=at.t,center=e.p.clone().lerp(e.q,t),v=e.q.clone().sub(e.p).setY(0).normalize().multiplyScalar(at.dir),n=new T.Vector3(-v.z,0,v.x);
 if(gantrySites.some(p=>Math.hypot(p.x-center.x,p.z-center.z)<140&&p.direction.dot(v)>.85)||[...(window.metroSignRegistry444||[]),...(metro405Cameras||[]).map(q=>q.group.position),...roadSignLocations].some(p=>Math.hypot(p.x-center.x,p.z-center.z)<50))return;
 let moves=laneMoves(approach,d,id,0).concat(laneMoves(approach,d,id,Math.max(0,approach.lanes-1))).filter(m=>!m.e.busOnly),unique=[];for(let m of moves)if(!unique.some(q=>q.e===m.e))unique.push(m);
 if(!unique.length)return;let site=center.clone();site.direction=v.clone();gantrySites.push(site);
 let g=new T.Group();g.position.copy(center);g.rotation.y=Math.atan2(-v.x,-v.z);scene.add(g);
 let half=widthAt(e,t)/2+Math.max(bayExtent(e,t,1),bayExtent(e,t,-1))+3.5,top=20.5,steel=0x87939e;if([-1,1].some(side=>{let p=center.clone().addScaledVector(n,side*half);return roadFootprint(p.x,p.z,roadDeckY(e,t),1.1)||transitStops.some(b=>Math.hypot(b.p.x-p.x,b.p.z-p.z)<15);})){scene.remove(g);gantrySites.pop();return;}
 for(let side of [-1,1]){let p=center.clone().addScaledVector(n,side*half),base=ground(p.x,p.z)-center.y;box(1.7,.55,1.7,0x94999b,side*half,base+.275,0,g);box(.62,top-base,.72,steel,side*half,(top+base)/2,0,g);}
 box(half*2+1,.65,.72,steel,0,top,0,g);box(half*2+1,.3,.34,0xa3adb5,0,top+1.1,0,g);
 let roadLanes=e.lanes||1,lw=widthAt(e,t)/(2*roadLanes),panelW=Math.max(1.5,Math.min(lw-.32,9.8)),panelH=panelW/1.65;
 for(let k=0;k<roadLanes;k++){let legal=laneMoves(approach,d,id,k).filter(m=>!m.e.busOnly);if(!legal.length)continue;legal.sort((a,b)=>Math.abs(a.turn)-Math.abs(b.turn));let m=legal[0],other=legal.find(q=>q.turn!==m.turn),dest=signedDestination(m,id),arrows=({0:'↑',1:'↗','-1':'↖'})[m.turn]+(other?' '+({0:'↑',1:'↗','-1':'↖'})[other.turn]:'');
 let mat=makeRoadSignPanel(dest,meters,arrows,m.turn===0?'#07528b':'#176b47',panelW/panelH),panel=new T.Mesh(new T.PlaneGeometry(panelW,panelH),mat);let off=laneOffset(e,k,t);box(panelW+.16,panelH+.12,.22,0x4b555c,off,top-panelH/2,.0,g);panel.position.set(off,top-panelH/2,.13);g.add(panel);rememberRoadSign(center,v,dest,meters,arrows);
 }
}
function paintAdvanceGuidance(id){
 if(ringSet.has(id)||motorwayJoins.has(id)&&!freewayRampNodes.has(id))return;let roads=adj[id].filter(e=>!e.dirt&&!e.parking&&!e.oneWay);if(roads.length<3)return;
 for(let e of roads){let dir=e.b===id?1:-1;if(e.flowDir&&e.flowDir!==dir)continue;let turns=Array.from({length:e.lanes||1},(_,k)=>approachTurns(e,dir,id,k));if(!turns.some(a=>a.length))continue;
 let head=signals.find(j=>j.id===id)?.heads.find(h=>h.e===e),base=head?head.reach+(head.stopOffset??5.0):mouth(e,id);
 let speed=speedLimit(e),distances=speed<=30?[8,28]:speed<=50?[10,35,65]:speed<=70?[12,45,85]:[15,55,105];
 if(e.high){let ramp=adj[id].find(k=>k.ramp==='exit');if(!ramp||!freewayMovement(e,dir,id,{e:ramp,dir:1}))continue;let aux=e.auxiliary?.find(a=>a.id===id&&a.kind==='exit');base=aux?.length||0;distances=[80,175,325];}
 for(let meters of distances){let at=approachMarkAt(e,dir,base+meters);if(!at)continue;let key=edges.indexOf(at.e)+':'+at.dir+':'+Math.round(at.t*flat(at.e.p,at.e.q));if(paintedAdvanceArrows.has(key))continue;paintedAdvanceArrows.add(key);for(let k=0;k<turns.length;k++)if(turns[k].length&&(!e.high||k===0))roadPaintArrow(at.e,at.t,at.dir,k,turns[k]);}
 if(e.high){let at=approachMarkAt(e,dir,base+325);if(at&&at.e.high)overheadGuide(at,e,dir,id,base+325);}
 }
}
function startRoadDetails(){let jobs=[...edges.map(e=>({p:e.p,run:()=>{buildSidewalk(e);paintRoadDetails(e);nav308RoadFinish(e);}})),...nodes.map((p,i)=>({p,run:()=>{if(adj[i].length>=2){if(!ringSet.has(i)){try{curbCorners(i);}catch(err){console.warn('Sidewalk detail',i,err);}}try{junctionGuides(i);}catch(err){console.warn('Lane detail',i,err);}if(!ringSet.has(i))paintAdvanceGuidance(i);}}}))];jobs.sort((a,b)=>Math.hypot(a.p.x-x,a.p.z-z)-Math.hypot(b.p.x-x,b.p.z-z));let i=0,pending=0,firstFlush=true;function step(){if(document.hidden){requestAnimationFrame(step);return;}let start=performance.now(),budget=perfFrameAverage>32?1.0:2.2;do{try{jobs[i++].run();}catch(e){console.warn('Road detail failed',i,e);}pending++;}while(i<jobs.length&&performance.now()-start<budget);if(pending>=(firstFlush?12:55)||i>=jobs.length){flushRoads();pending=0;firstFlush=false;}if(i<jobs.length)requestAnimationFrame(step);else console.info('Road details complete',jobs.length);}if(jobs.length)requestAnimationFrame(step);}
flushRoads();
// Single counterclockwise circulating lane with a continuous annular surface.
function ringSurface(inner,outer,y,c){let g=new T.RingGeometry(inner,outer,192);g.rotateX(-Math.PI/2);let material=M(c);if(c===0x42474d||c===0xe4e0d5){let p=g.attributes.position,uv=[];for(let i=0;i<p.count;i++)uv.push((p.getX(i)+40)/8,(p.getZ(i)+40)/8);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));material=roadTextureMaterial(c,c===0x42474d?asphaltGrain:walkGrain);}let m=new T.Mesh(g,material);m.position.set(40,y,40);scene.add(m);}
if(ringSet.size){ringSurface(27.5,42.5,.17,0x42474d);ringSurface(27.85,28.06,.225,white);ringSurface(25.2,27.3,.28,0xbfc3c4);let inner=[];for(let j=0;j<=64;j++){let a=j*Math.PI/32;inner.push(new T.Vector3(40+25.4*Math.cos(a),0,40+25.4*Math.sin(a)));}roadsideBarrier(inner);let samples=[];for(let j=0;j<=160;j++){let a=j*Math.PI/80,c=Math.cos(a),d=Math.sin(a);samples.push({p:new T.Vector3(40+42.8*c,0,40+42.8*d),q:new T.Vector3(40+45.2*c,0,40+45.2*d),f:new T.Vector3(40+45*c,0,40+45*d)});}highway309Emit(samples);}
// Paved ring, flared entrance, raised island and yield marking use the same turnaround geometry as the AI.
function terminalApron(q){let pts=[[-q.mouth,-q.e.w/2],[-q.mouth,q.e.w/2],[-q.radius*.43,q.outer],[-q.radius*.43,-q.outer]];return pts.map(([u,v])=>{let p=q.p.clone().addScaledVector(q.d,u).addScaledVector(q.n,v);p.y=terminalSurfaceY(q,p.x,p.z);return p;});}
for(let q of terminalRoundabouts.values()){let apron=terminalApron(q);batchRoad(apron.flatMap(p=>[p.x,p.y+.17,p.z]),[0,1,2,0,2,3],0x42474d);function ring(inner,outer,dy,col){let v=[],ix=[];for(let i=0;i<=80;i++){let a=i*Math.PI/40;for(let rr of [inner,outer])v.push(q.p.x+Math.cos(a)*rr,(inner>=q.inner?terminalSurfaceY(q,q.p.x+Math.cos(a)*rr,q.p.z+Math.sin(a)*rr):q.p.y)+dy,q.p.z+Math.sin(a)*rr);if(i){let k=i*2;ix.push(k-2,k,k-1,k-1,k,k+1);}}batchRoad(v,ix,col);}ring(q.inner,q.outer,.175,0x42474d);ring(q.inner,q.inner+Math.min(1.25,q.half*.19),.195,0xa77967);ring(q.inner+Math.min(1.25,q.half*.19),q.inner+Math.min(1.25,q.half*.19)+.20,.235,white);ring(q.inner-.7,q.inner,.28,0xe4e0d5);ring(Math.max(.5,q.inner-2.5),q.inner-.7,.28,0xbfc3c4);let outerRun=[];for(let j=0;j<=100;j++){let a=j*Math.PI/50,c=Math.cos(a),d=Math.sin(a),rr=q.outer+.30,px=q.p.x+c*rr,pz=q.p.z+d*rr,py=terminalSurfaceY(q,px,pz);outerRun.push({p:new T.Vector3(px,py,pz),q:new T.Vector3(q.p.x+c*(rr+2.3),py,q.p.z+d*(rr+2.3)),f:new T.Vector3(q.p.x+c*(rr+2.1),py,q.p.z+d*(rr+2.1))});}highway309Emit(outerRun,false);for(let side of [-1,1]){let p=[],w=[];for(let i=0;i<=32;i++){let t=i/32,u=T.MathUtils.lerp(-q.mouth,-q.radius*.43,t),off=T.MathUtils.lerp(q.e.w/2,q.outer,t),a=q.p.clone().addScaledVector(q.d,u).addScaledVector(q.n,side*off);a.y=terminalSurfaceY(q,a.x,a.z);p.push(a);w.push(a.clone().addScaledVector(q.n,side*walkWidth(q.e)));}sidewalkRibbon(p,w);} {let verts=[],ix=[];for(let i=0;i<80;i++){let a=i*Math.PI/40,b=(i+1)*Math.PI/40,m=(a+b)/2,dx=Math.cos(m)*q.outer,dz=Math.sin(m)*q.outer;if(dx*q.d.x+dz*q.d.z< -q.outer*.42)continue;let j=verts.length/3;for(let t of [a,b])for(let rr of [q.outer-.42,q.outer-.23]){let xx=q.p.x+Math.cos(t)*rr,zz=q.p.z+Math.sin(t)*rr;verts.push(xx,terminalSurfaceY(q,xx,zz)+.235,zz);}ix.push(j,j+2,j+1,j+1,j+2,j+3);}batchRoad(verts,ix,white);let v=[],ix2=[];for(let k=0;k<4;k++){let u=-q.mouth+1.3,off=(k+.5)*q.e.w/8,pts=[[u,off-.32],[u,off+.32],[u-.72,off]];let j=v.length/3;for(let [a,b] of pts){let p=q.p.clone().addScaledVector(q.d,a).addScaledVector(q.n,-b);v.push(p.x,terminalSurfaceY(q,p.x,p.z)+.24,p.z);}ix2.push(j,j+1,j+2);}batchRoad(v,ix2,white);let end=-Math.max(q.inner+1,q.radius*.48);for(let u=-q.mouth;u<end;u+=metroCenterSolid495(q.e)?2:4){let a=q.p.clone().addScaledVector(q.d,u),b=q.p.clone().addScaledVector(q.d,Math.min(end,u+(metroCenterSolid495(q.e)?2:1.65)));a.y=terminalSurfaceY(q,a.x,a.z);b.y=terminalSurfaceY(q,b.x,b.z);if(terminalCircleAt(a.x,a.z,a.y,.05)&&terminalCircleAt(b.x,b.z,b.y,.05))ringMark([a,b],.22);} }let island=new T.Mesh(new T.CylinderGeometry(q.inner-.65,q.inner-.65,.45,48),M(0x809663));island.position.set(q.p.x,q.p.y+.12,q.p.z);scene.add(island);for(let i=0;i<10;i++){let a=i*Math.PI/5,p=q.p.clone().addScaledVector(q.d,Math.cos(a)*(q.inner-3)).addScaledVector(q.n,Math.sin(a)*(q.inner-3));let shrub=new T.Mesh(new T.IcosahedronGeometry(1.25,1),M(0x577d45));shrub.scale.y=.65;shrub.position.set(p.x,p.y+.86,p.z);scene.add(shrub);}}
flushRoads();
function ringMark(points,width=.21){let v=[],ix=[];for(let i=0;i<points.length;i++){let p=points[i],d=points[Math.min(i+1,points.length-1)].clone().sub(points[Math.max(0,i-1)]).setY(0).normalize(),n=new T.Vector3(-d.z,0,d.x);for(let side of [-1,1]){let q=p.clone().addScaledVector(n,side*width/2);v.push(q.x,q.y+.23,q.z);}if(i){let j=i*2;ix.push(j-2,j,j-1,j-1,j,j+1);}}batchRoad(v,ix,white);}
if(ringSet.size){let entries=edges.filter(e=>!e.oneWay&&(ringSet.has(e.a)||ringSet.has(e.b)));for(let e of entries){let id=ringSet.has(e.a)?e.a:e.b,dir=e.b===id?1:-1,[a,b]=metroMarkBounds479(e),f=dir===1?b:a,L=flat(e.p,e.q);if(L<1)continue;let d=e.q.clone().sub(e.p).setY(0).normalize().multiplyScalar(dir),normal=new T.Vector3(-d.z,0,d.x),p=e.p.clone().lerp(e.q,f),w=widthAt(e,f)/2;p.y=roadDeckY(e,f);for(let off=.6;off<w-.4;off+=1.3){let q=p.clone().addScaledVector(normal,off),u=q.clone().addScaledVector(normal,.8);if(roadFootprint(q.x,q.z,q.y,-.1)&&roadFootprint(u.x,u.z,u.y,-.1))ringMark([q,u],.28);}}for(let i=0;i<240;i++){let a=i*Math.PI/120,b=(i+1)*Math.PI/120,m=(a+b)/2,p=new T.Vector3(40+41.95*Math.cos(m),0,40+41.95*Math.sin(m));if(entries.some(e=>dist(p.x,p.z,e).d<widthAt(e,ringSet.has(e.a)?0:1)/2+.3))continue;ringMark([new T.Vector3(40+41.95*Math.cos(a),0,40+41.95*Math.sin(a)),new T.Vector3(40+41.95*Math.cos(b),0,40+41.95*Math.sin(b))]);}
}

// Outer roundabout sidewalk, interrupted at actual entry roads.
if(ringSet.size){let v=[],ix=[],curb=[],ci=[];for(let i=0;i<192;i++){let a=i*Math.PI/96,b=(i+1)*Math.PI/96,mid=(a+b)/2,px=40+43.8*Math.cos(mid),pz=40+43.8*Math.sin(mid);if(edges.some(e=>!e.oneWay&&dist(px,pz,e).d<e.w/2+1.7))continue;let k=v.length/3;for(let t of [a,b])for(let radius of [42.55,45.1])v.push(40+radius*Math.cos(t),.29,40+radius*Math.sin(t));ix.push(k,k+2,k+1,k+1,k+2,k+3);let n=curb.length/3;for(let t of [a,b])for(let y of [.17,.29])curb.push(40+42.55*Math.cos(t),y,40+42.55*Math.sin(t));ci.push(n,n+2,n+1,n+1,n+2,n+3);}batchRoad(v,ix,0xbfc3c4);batchRoad(curb,ci,0xe3e1da);flushRoads();ringSurface(26.5,27.5,.28,0xe4e0d5);cyl(26.5,.26,0x8baa70,40,.13,40);cyl(22,.35,0x83a963,40,.18,40);}
// Landscaped central island; every decorative object is inside the non-driving island.
if(ringSet.size){ringSurface(24.7,26.4,.284,0x9caa80);ringSurface(19.3,19.65,.363,0xc2bcaa);let dummy=new T.Object3D(),shrub=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),M(0x527d42),24),flowers=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),M(0xe5b953),48);for(let i=0;i<24;i++){let a=i*Math.PI/12,r=16.7;dummy.position.set(40+Math.cos(a)*r,.82,40+Math.sin(a)*r);dummy.scale.set(1.25,.65,1.25);dummy.rotation.y=a;dummy.updateMatrix();shrub.setMatrixAt(i,dummy.matrix);}for(let i=0;i<48;i++){let a=i*Math.PI/24;dummy.position.set(40+Math.cos(a)*23,.42,40+Math.sin(a)*23);dummy.scale.set(.32,.23,.32);dummy.updateMatrix();flowers.setMatrixAt(i,dummy.matrix);}shrub.computeBoundingSphere();flowers.computeBoundingSphere();scene.add(shrub,flowers);}

await boot('Building traffic lights…');
const signalHardwareChunks=new Map(),signalHardwareMeshes=[],signalUnitBox=new T.BoxGeometry(1,1,1),signalUnitCylinder=new T.CylinderGeometry(.5,.5,1,12),signalUnitLens=new T.CircleGeometry(1,32),signalRimGeometry=new T.TorusGeometry(.32,.032,6,24),signalHoodGeometry=(()=>{let v=[],ix=[];for(let i=0;i<=16;i++){let a=.10+(Math.PI-.20)*i/16;for(let z of [0,1])v.push(Math.cos(a),Math.sin(a),z);if(i){let k=i*2;ix.push(k-2,k-1,k,k-1,k+1,k);}}let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();return g;})();
const signalDummy=new T.Object3D(),signalMatrix=new T.Matrix4(),signalHoodMat=new T.MeshStandardMaterial({color:0x22292e,roughness:.81,side:T.DoubleSide});
function signalStatic(g,geo,mat,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0){
 g.updateMatrixWorld(true);signalDummy.position.set(x,y,z);signalDummy.rotation.set(rx,ry,rz);signalDummy.scale.set(sx,sy,sz);signalDummy.updateMatrix();signalMatrix.multiplyMatrices(g.matrixWorld,signalDummy.matrix);
 let p=g.position,key=Math.floor(p.x/256)+':'+Math.floor(p.z/256)+':'+geo.uuid+':'+mat.uuid;
 let batch=signalHardwareChunks.get(key);if(!batch){batch={geo,mat,items:[]};signalHardwareChunks.set(key,batch);}batch.items.push(signalMatrix.clone());
}
function signalBox(g,x,y,z,w,h,d,col,rx=0,ry=0,rz=0){signalStatic(g,signalUnitBox,M(col),x,y,z,w,h,d,rx,ry,rz);}
function signalPole(g,x,y,z,r,h,col){signalStatic(g,signalUnitCylinder,M(col),x,y,z,r*2,h,r*2);}
const signalLedTexture=(()=>{let cv=document.createElement('canvas');cv.width=cv.height=128;let ctx=cv.getContext('2d');ctx.fillStyle='#68717a';ctx.fillRect(0,0,128,128);let grad=ctx.createRadialGradient(53,42,4,64,64,64);grad.addColorStop(0,'#ffffff');grad.addColorStop(.7,'#e2e7ed');grad.addColorStop(1,'#626a72');ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);for(let y=5;y<128;y+=8)for(let x=5;x<128;x+=8){ctx.fillStyle='#ffffff91';ctx.beginPath();ctx.arc(x,y,2.5,0,7);ctx.fill();}let tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;return tex;})();
const signalColors=[0xff2735,0xffbf22,0x25ef68],signalOffColors=[0x51252a,0x51452a,0x254537];
const signalArrowTextures=new Map();
function signalArrowTexture(turn){if(signalArrowTextures.has(turn))return signalArrowTextures.get(turn);let cv=document.createElement('canvas');cv.width=cv.height=128;let c=cv.getContext('2d');c.fillStyle='#111917';c.fillRect(0,0,128,128);c.translate(64,64);c.rotate(turn*Math.PI/2);c.fillStyle='#fff';c.beginPath();for(let [i,p] of [[0,[-13,39]],[1,[13,39]],[2,[13,-6]],[3,[32,-6]],[4,[0,-42]],[5,[-32,-6]],[6,[-13,-6]]])if(i)c.lineTo(...p);else c.moveTo(...p);c.closePath();c.fill();let t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;signalArrowTextures.set(turn,t);return t;}
function paintSignalBulbs(head){let fault=head.junction?.hydroFault408> Date.now()/1000,flash=fault&&head.junction.hydroFlash408&&Math.floor(Date.now()/500)%2===0,visual=fault?(flash?1:-1):head.state;let key=visual+':'+head.arrowTurn;if(head._lastLampState===key)return;head._lastLampState=key;head.bulbs.forEach((b,k)=>{let on=signalLampOn(visual,k);b.m.color.setHex(on?b.c:signalOffColors[k]);let map=k===2&&head.state===2&&head.arrowTurn!==null&&head.arrowTurn!==undefined?signalArrowTexture(head.arrowTurn):signalLedTexture;if(b.m.map!==map){b.m.map=map;b.m.needsUpdate=true;}});}
function makeSignalHousing(g,x,y,z,bulbs,scale=1){
 let S=scale;signalBox(g,x,y,z-.34*S,1.18*S,2.72*S,.11*S,0x373b3c);signalBox(g,x,y,z-.28*S,1.28*S,2.86*S,.15*S,0x25292b);for(let side of [-1,1])for(let h of [-1.12,1.12])signalBox(g,x+side*.55*S,y+h*S,z-.22*S,.075*S,.075*S,.09*S,0x8c9090);signalBox(g,x,y,z-.18*S,1.12*S,2.68*S,.20*S,0x646862);signalBox(g,x,y,z,.99*S,2.51*S,.58*S,0x222629);for(let side of [-1,1])signalBox(g,x+side*.48*S,y,z+.31*S,.052*S,2.34*S,.07*S,0x45494a);
 for(let k=0;k<3;k++){
  let ly=y+(.80-k*.80)*S;
  signalStatic(g,signalRimGeometry,M(0x14191d),x,ly,z+.388*S,S,S,S);
  // Lens is in FRONT of the opaque housing, with no cover in its line of sight.
  let lens=new T.Mesh(signalUnitLens,bulbs[k].m);lens.scale.set(.294*S,.294*S,1);lens.position.set(x,ly,z+.408*S);g.add(lens);
  // An open upper arc only. No cylindrical end caps, no rotation across the lens.
  signalStatic(g,signalHoodGeometry,signalHoodMat,x,ly,z+.33*S,.355*S,.355*S,.29*S);
 }

}
function finishSignalHardware(){for(let b of signalHardwareChunks.values()){let m=new T.InstancedMesh(b.geo,b.mat,b.items.length);for(let i=0;i<b.items.length;i++)m.setMatrixAt(i,b.items[i]);m.computeBoundingSphere();m.matrixAutoUpdate=false;scene.add(m);signalHardwareMeshes.push(m);}signalHardwareChunks.clear();}

function paintCrossingLandings(e,center,d,w){
 const n=new T.Vector3(d.z,0,-d.x),L=flat(e.p,e.q);
 for(let side of [-1,1]){
  if(e.bridge||e.high||e.ramp)continue;
  const width=Math.min(walkWidth(e)-.30,1.65),base=w/2+.24;
  if(width<.55)continue;
  function point(u,v){let p=center.clone().addScaledVector(d,u).addScaledVector(n,side*(base+v));p.y=surfaceY(p.x,p.z,e);return p;}
  let pts=[point(-1.58,0),point(1.58,0),point(1.58,width),point(-1.58,width)],safe=true;
  for(let u of [-1.58,0,1.58])for(let v of [0,width/2,width]){let p=point(u,v);if(roadFootprint(p.x,p.z,p.y,.08))safe=false;}
  if(!safe)continue;
  let verts=pts.flatMap(p=>[p.x,p.y+.308,p.z]);batchRoad(verts,[0,1,2,0,2,3],0xe3e1da);
  for(let u=-1.3;u<1.31;u+=.33)for(let v=.12;v<Math.min(width,.68);v+=.24){let p=point(u,v),a=p.clone().addScaledVector(d,-.08).addScaledVector(n,-.065),b=p.clone().addScaledVector(d,.08).addScaledVector(n,-.065),c=p.clone().addScaledVector(d,.08).addScaledVector(n,.065),q=p.clone().addScaledVector(d,-.08).addScaledVector(n,.065);batchRoad([a,b,c,q].flatMap(k=>[k.x,k.y+.321,k.z]),[0,1,2,0,2,3],0xbba16f);}
 }
}

const signals=[];const roadRank=e=>e.high?4:e.roadClass==='boulevard'?3:e.roadClass==='bridge'||e.roadClass==='keys'||e.roadClass==='scenic'?2:1;const chosenSignalNodes=new Set();const signalCandidates=nodes.map((p,i)=>({p,i,arms:adj[i].filter(e=>!e.dirt&&!e.parking&&!e.oneWay)})).filter(o=>o.arms.length>=3&&!o.arms.some(e=>e.high||e.ramp)&&(o.arms.filter(e=>roadRank(e)>=3).length>=1||o.arms.length>=4)&&o.arms.every(e=>e.len>=48)).sort((a,b)=>b.arms.filter(e=>roadRank(e)>=3).length-a.arms.filter(e=>roadRank(e)>=3).length||b.arms.length-a.arms.length);for(let o of signalCandidates){if([...chosenSignalNodes].every(i=>Math.hypot(nodes[i].x-o.p.x,nodes[i].z-o.p.z)>125))chosenSignalNodes.add(o.i);}nodes.forEach((p,i)=>{if(!chosenSignalNodes.has(i))return;let arms=adj[i].filter(e=>!e.dirt&&!e.parking&&!e.oneWay);if(ringSet.has(i)||arms.length<3||internalMotorway(i)||arms.some(e=>e.high)||mergeJunction(i)&&arms.length<=3)return;arms=arms.filter(e=>!e.flowDir||e.flowDir===(e.b===i?1:-1));if(arms.length<2)return;let plans=[];
// Reserve zebra, stop line and queue space before installing a signal.
 for(let e of arms){let l=flat(e.p,e.q),other=e.a===i?e.b:e.a,min=mouth(e,i)+2.2,max=l-mouth(e,other)-16,d=(e.a===i?e.q:e.p).clone().sub(p).setY(0).normalize(),n=new T.Vector3(d.z,0,-d.x),best=null;
  if(max>=min)for(let reach=min;reach<=Math.min(max,min+9)+.001;reach+=1.5){let u=e.a===i?reach/l:1-reach/l,w=widthAt(e,u),center=e.p.clone().lerp(e.q,u);center.y=surfaceY(center.x,center.z,e);
   let valid=true;for(let along of [-1.65,0,1.65,5.9])for(let side of [-1,0,1]){let q=center.clone().addScaledVector(d,along).addScaledVector(n,side*(w/2-.65));q.y=surfaceY(q.x,q.z,e);if(!roadFootprint(q.x,q.z,q.y,.15)){valid=false;break;}}if(!valid)continue;
   for(let offset of [1.15,1.6,2.1,2.55,3.1,3.8,4.5]){let pole=center.clone().addScaledVector(n,w/2+offset);if(e.parkingBay&&Math.abs(u-e.parkingBay.t)*l<e.parkingBay.half+6)continue;pole.y=surfaceY(pole.x,pole.z,e);if(roadFootprint(pole.x,pole.z,pole.y,.9)||transitStops.some(b=>Math.hypot(b.p.x-pole.x,b.p.z-pole.z)<16))continue;best={e,l,reach,u,w,d,center,offset,overhead:w>=36||offset>2.55};break;}if(best)break;
  }if(!best&&max>=min){for(let reach=min;reach<=Math.min(max,min+19);reach+=1.5){let u=e.a===i?reach/l:1-reach/l,w=widthAt(e,u),center=e.p.clone().lerp(e.q,u);center.y=surfaceY(center.x,center.z,e);let fits=[-1.7,0,1.7,5.9].every(v=>[-1,0,1].every(k=>{let q=center.clone().addScaledVector(d,v).addScaledVector(n,k*(w/2-.8));q.y=surfaceY(q.x,q.z,e);return roadFootprint(q.x,q.z,q.y,.12);}));if(!fits)continue;for(let offset of [5,5.5,6,7]){let pole=center.clone().addScaledVector(n,w/2+offset);if(!roadFootprint(pole.x,pole.z,pole.y,.9)&&!transitStops.some(b=>Math.hypot(b.p.x-pole.x,b.p.z-pole.z)<16)){best={e,l,reach,u,w,d,center,offset,overhead:true};break;}}if(best)break;}}if(!best&&l>28){
    // Compact signals use a stop line but omit a zebra when there is not enough pavement.
    let reach=Math.min(l*.44,Math.max(l*.19,Math.min(min,l-13))),u=e.a===i?reach/l:1-reach/l,w=widthAt(e,u),center=e.p.clone().lerp(e.q,u);center.y=surfaceY(center.x,center.z,e);
    let chosen=null;for(let off of [1.5,2.5,4,6,8,12,16,22,30,40]){for(let side of [1,-1]){let pole=center.clone().addScaledVector(n,side*(w/2+off));if(!roadFootprint(pole.x,pole.z,center.y,.9)&&!transitStops.some(b=>Math.hypot(b.p.x-pole.x,b.p.z-pole.z)<16)){chosen={off,side};break;}}if(chosen)break;}
    if(chosen)best={e,l,reach,u,w,d,center,offset:chosen.off,poleSide:chosen.side,overhead:true,noCrossing:true};
   }if(best)plans.push(best);
 }
 if(plans.length<2||plans.length!==arms.length)return;let heads=[];for(let {e,reach,w,d,center,offset,overhead,poleSide=1,noCrossing=false} of plans){overhead=overhead||w>=36||e.high;let g=new T.Group();g.position.copy(center);g.position.addScaledVector(d,-w/2-2);g.rotation.y=Math.atan2(d.x,d.z);scene.add(g);let z=w/2+2;
// Paint on actual road grade instead of floating flat boxes on inclines.
function crossingPaint(x0,x1,z0,z1){let v=[];for(let [xx,zz] of [[x0,z0],[x1,z0],[x1,z1],[x0,z1]]){let q=g.localToWorld(new T.Vector3(xx,0,zz));q.y=surfaceY(q.x,q.z,e);v.push(q.x,q.y+.23,q.z);}batchRoad(v,[0,1,2,0,2,3],white);}
if(!noCrossing){let count=Math.max(3,Math.floor((w-.9)/1.3)),step=(w-.9)/count,ink=Math.min(.85,step*.62);for(let j=0;j<count;j++){let k=-w/2+.45+(j+.5)*step;crossingPaint(k-ink/2,k+ink/2,z-1.7,z+1.7);}}
if(!noCrossing)paintCrossingLandings(e,center,d,w);
let stopOffset=noCrossing?2.0:5.0;
crossingPaint(e.flowDir?-w/2+.45:.2,w/2-.45,z+stopOffset-.2,z+stopOffset+.2);
let px=poleSide*(w/2+offset),hx=overhead?w/4:px,hy=overhead?7.1:5.05;
if(overhead){signalPole(g,px,4.2,z,.22,8.4,0x69747b);signalBox(g,(px+hx)/2,8.36,z,Math.abs(px-hx)+.6,.24,.26,0x69747b);signalBox(g,hx,7.95,z,.17,.82,.19,0x57636b);}
else signalPole(g,px,2.96,z,.15,5.92,0x7d8990);
signalBox(g,px,.19,z,.68,.30,.68,0x959b9b);signalBox(g,px,.65,z,.39,.65,.39,0x59656a);
let bulbs=signalColors.map(c=>({c,m:new T.MeshBasicMaterial({color:0x363c40,map:signalLedTexture,toneMapped:false,side:T.FrontSide})}));
makeSignalHousing(g,hx,hy,z,bulbs);signalBox(g,hx,hy-1.46,z-.12,.30,.16,.42,0x6a757d);
// One signal head per approach, including two-lane streets.
g.updateMatrixWorld(true);
heads.push({d,bulbs,g,w,e,reach,offset,noCrossing,stopOffset,pole:g.localToWorld(new T.Vector3(px,0,z)),signalBox:g.localToWorld(new T.Vector3(hx,hy,z)),crossCenter:g.localToWorld(new T.Vector3(0,0,z)),state:0,walk:false,walkTime:0});}let junction={p,id:i,heads,active:0,mode:'green',elapsed:0,round:0,walkDuration:14};heads.forEach((a,i)=>{a.phaseIndex=i;a.phaseCount=heads.length;a.junction=junction;});signals.push(junction);heads[0].state=2;heads.forEach(paintSignalBulbs);});
finishSignalHardware();
// Inverted-triangle give-way signs at roundabout approaches and motorway entry ramps.
const yieldShape=new T.Shape();yieldShape.moveTo(-1.35,1);yieldShape.lineTo(1.35,1);yieldShape.lineTo(0,-1.45);yieldShape.closePath();
const yieldInner=new T.Shape();yieldInner.moveTo(-.96,.73);yieldInner.lineTo(.96,.73);yieldInner.lineTo(0,-1.01);yieldInner.closePath();
const yieldOuterGeo=new T.ShapeGeometry(yieldShape),yieldInnerGeo=new T.ShapeGeometry(yieldInner),yieldOuterMat=new T.MeshBasicMaterial({color:0xc5262d,side:T.DoubleSide}),yieldInnerMat=new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide}),yieldPoleGeo=new T.CylinderGeometry(.095,.095,3.9,8),yieldPoleMat=new T.MeshStandardMaterial({color:0x7b8287});
for(let id of [...ringSet,...terminalRoundabouts.keys(),...freewayRampNodes])for(let e of adj[id]){if(ringSet.has(id)||terminalRoundabouts.has(id)?e.oneWay||e.high||e.parking||e.dirt:e.ramp!=='entry')continue;let dir=e.b===id?1:-1;if(e.flowDir&&e.flowDir!==dir)continue;let l=flat(e.p,e.q),t=Math.max(.1,1-(mouth(e,id)+8)/l),p=lane(e,dir,t,0),right=new T.Vector3(-p.d.z,0,p.d.x),base=p.p.clone().addScaledVector(right,(e.flowDir?e.w/2:e.w/(2*(e.lanes||1)))+1.5),group=new T.Group();group.position.copy(base);group.rotation.y=Math.atan2(-p.d.x,-p.d.z);let pole=new T.Mesh(yieldPoleGeo,yieldPoleMat);pole.position.y=1.95;group.add(pole);let outer=new T.Mesh(yieldOuterGeo,yieldOuterMat),inner=new T.Mesh(yieldInnerGeo,yieldInnerMat);outer.position.set(0,3.5,.12);inner.position.set(0,3.5,.14);group.add(outer,inner);scene.add(group);}
flushRoads();
await boot('Building city…');const obs=[];for(let q of terminalRoundabouts.values()){let side=Math.max(2,(q.inner-2)*Math.SQRT2);obs.push({x:q.p.x,z:q.p.z,w:side,d:side,baseY:q.p.y,height:.75,color:'#809663',turnaroundIsland:true});}function dist(x,z,e){let p=e.ramp?motorwayCenter(e,0):e.p,q=e.ramp?motorwayCenter(e,1):e.q,dx=q.x-p.x,dz=q.z-p.z,t=Math.max(0,Math.min(1,((x-p.x)*dx+(z-p.z)*dz)/(dx*dx+dz*dz||1)));return {d:Math.hypot(x-p.x-dx*t,z-p.z-dz*t),y:roadDeckY(e,t)}}const roofColors=[0xf4e9d7,0x9cb8cc,0xe69a72,0x637f91,0xd4c0a2,0xb9d5d0,0xf5cf83,0xa5a6b7,0xd7e4e8,0x8eaa91];
const modelCatalog=Array.from({length:60},(_,id)=>({id,family:Math.floor(id/10),style:id%10}));
// Material maps are shared by instanced meshes; no per-building downloads or extra draw calls per brick.
const buildingBoxes=new Map(),architectureMaterials=new Map(),architectureTextures=new Map(),buildingCullMeshes=[],litWindowMaterials=[],roofBatches=new Map(),treeCullMeshes=[];
function architectureTexture(kind){if(architectureTextures.has(kind))return architectureTextures.get(kind);let cv=document.createElement('canvas');cv.width=cv.height=256;let ctx=cv.getContext('2d'),im=ctx.createImageData(256,256),seed=7293;for(let yy=0;yy<256;yy++)for(let xx=0;xx<256;xx++){let x=xx/2,y=yy/2;seed=(Math.imul(seed,1664525)+1013904223)>>>0;let v=235-(seed/4294967296)*18;if(kind==='plaster'){v=228-13*Math.sin(x*.27+y*.19)*Math.sin(y*.32-x*.14)-(seed/4294967296)*13;}else if(kind==='brick'){let row=Math.floor(y/8),u=(x+(row%2)*12)%24;v=y%8<.7||u<.65?166:221+(row%3)*5-(seed/4294967296)*15-9*Math.cos(x*.43+y*.3);}else if(kind==='stone'){v=y%16<.7||(x+Math.floor(y/16)%2*16)%32<.7?170:232-(seed/4294967296)*25+7*Math.sin(x*.35)*Math.cos(y*.57);}else if(kind==='timber'){v=y%12===0?151:231-15*Math.abs(Math.sin(x*.23+y*.27))-(seed/4294967296)*12;}else if(kind==='glass'){let rim=x<3||y<3||x>124||y>124,mullion=Math.abs(x-64)<1.2;v=rim?95:mullion?120:172+47*Math.sin(y*.021)+14*Math.cos((x-y)*.05)+9*Math.sin(x*.19)*Math.sin(y*.12);}else if(kind==='roof'){let row=Math.floor(y/9),u=(x+(row%2)*5)%10;v=y%9<.85||u<.6?155:207+26*Math.sin(u*Math.PI/10)-(seed/4294967296)*14;}else if(kind==='concrete'){v=(x%32<.45||y%32<.45)?198:233-(seed/4294967296)*15-9*Math.sin(x*.078)*Math.cos(y*.13);}else if(kind==='awning'){v=Math.floor(x/12)%2?235:148;}else if(kind==='door'){v=x<4||x>123||y<4||y>123?111:Math.abs(x-64)<1.5?150:205-20*Math.sin(y*.023);}let k=(yy*256+xx)*4;v+=4*Math.sin(x*.49+y*.17)*Math.cos(y*.61-x*.31);im.data[k]=im.data[k+1]=im.data[k+2]=Math.max(0,Math.min(255,v));im.data[k+3]=255;}ctx.putImageData(im,0,0);let tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());architectureTextures.set(kind,tex);return tex;}
function architectureMaterial(color,kind){if(!kind)return M(color);let key=color+':'+kind;if(!architectureMaterials.has(key)){let lit=kind.startsWith('litGlass'),glass=kind==='glass'||lit,tex=architectureTexture(glass?'glass':kind);let mat=new T.MeshStandardMaterial({color,map:tex,bumpMap:glass?null:tex,bumpScale:glass?0:kind==='brick'||kind==='stone'?.09:.035,roughness:glass?.17:kind==='roof'?.82:.87,metalness:glass?.31:0,envMapIntensity:glass?.95:.23,emissive:lit?([0xffd29a,0xd3e5ff,0xffebc4][Number(kind.slice(-1))%3]||0xffd29a):0x000000,emissiveIntensity:0});architectureMaterials.set(key,mat);if(lit){mat.userData.windowGroup=Number(kind.slice(-1))||0;litWindowMaterials.push(mat);}}return architectureMaterials.get(key);}
function queueBuildingBox(w,h,d,c,x,y,z,kind='',angle=0){if(kind==='glass'&&h>1.2&&Math.min(w,d)<.2&&Math.abs(Math.sin(x*12.9898+y*78.233+z*37.719)*43758.5453)%1<.44)kind='litGlass'+Math.abs(Math.round(x*11+y*17+z*13)%9);
 const detail=(kind==='glass'||kind.startsWith('litGlass'))&&Math.max(w,h,d)<4.5||Math.min(w,h,d)<.48&&Math.max(w,h,d)<22&&kind!=='glass'&&!kind.startsWith('litGlass'),key=Math.floor(x/240)+','+Math.floor(z/240)+','+kind+','+detail;
 if(!buildingBoxes.has(key))buildingBoxes.set(key,{kind,detail,items:[]});buildingBoxes.get(key).items.push([w,h,d,x,y,z,c,angle]);}
function finishBuildingBoxes(){let unit=new T.BoxGeometry(1,1,1),o=new T.Object3D(),color=new T.Color();
 for(let {kind,detail,items} of buildingBoxes.values()){let m=new T.InstancedMesh(unit,architectureMaterial(0xffffff,kind),items.length);
  for(let i=0;i<items.length;i++){let [w,h,d,x,y,z,c,angle]=items[i];o.position.set(x,y,z);o.rotation.set(0,angle||0,0);o.scale.set(w,h,d);o.updateMatrix();m.setMatrixAt(i,o.matrix);let shade=.90+.10*(Math.abs(Math.sin(x*17.17+y*3.7+z*4.11)*9127.3)%1);color.setHex(c).multiplyScalar(shade);m.setColorAt(i,color);}
  m.userData.fineArchitecture=detail;m.matrixAutoUpdate=false;m.updateMatrix();m.computeBoundingSphere();buildingCullMeshes.push(m);scene.add(m);}
 buildingBoxes.clear();finishRoofBatches();finishAssets361();
}
async function metroFinishBuildings512(){let unit=new T.BoxGeometry(1,1,1),o=new T.Object3D(),color=new T.Color();
 let sliceAt=performance.now();for(let {kind,detail,items} of buildingBoxes.values()){if(performance.now()-sliceAt>=24){window.metroBootCheckpoint511?.(97);await new Promise(resolve=>setTimeout(resolve,0));sliceAt=performance.now();}let m=new T.InstancedMesh(unit,architectureMaterial(0xffffff,kind),items.length);
  for(let i=0;i<items.length;i++){let [w,h,d,x,y,z,c,angle]=items[i];o.position.set(x,y,z);o.rotation.set(0,angle||0,0);o.scale.set(w,h,d);o.updateMatrix();m.setMatrixAt(i,o.matrix);let shade=.90+.10*(Math.abs(Math.sin(x*17.17+y*3.7+z*4.11)*9127.3)%1);color.setHex(c).multiplyScalar(shade);m.setColorAt(i,color);}
  m.userData.fineArchitecture=detail;m.matrixAutoUpdate=false;m.updateMatrix();m.computeBoundingSphere();buildingCullMeshes.push(m);scene.add(m);}
 buildingBoxes.clear();finishRoofBatches();finishAssets361();
}
// Shared architectural specification used by the 3D world and both map styles.
function architectureSpec(f,k,desert){
 const roof=[0xa45e49,0x596b78,0x735b4e,0x9a6c51,0x52606b,0x8b493e,0x647577,0x80614d,0x4c535d,0x945e43][k];
 if(desert)return {wall:[0xc6a16e,0xcda978,0xb58b5c,0xd7b98c,0xa98355][k%5],trim:0xe0c69b,glass:0x594e3b,roof:k%2===0?[0xa98a4c,0x8c7143,0xb39557,0x927442,0xa48955][Math.floor(k/2)]:[0x95734e,0xa88a61,0x826347,0xb5966f,0x9f8056][Math.floor(k/2)],shape:k%2===0?'round':'terrace'};
 return {wall:f===0?[0xa7b5bf,0x9baebd,0xd1d5d3,0x899aa9,0xb6c3c9][k%5]:f===1?[0xb76c4c,0xd5a283,0xe4d5bd,0x9c6251,0xc18b64][k%5]:roofColors[k],trim:f===0?[0x556b7c,0xdce4e6,0x647987][k%3]:f===4?0xe9e9e2:0xe8dfce,glass:[0x51758c,0x6a899b,0x3c6179,0x7197a8,0x476c83][k%5],roof:f===4?0x45545c:f===0?0x687984:f===2?0x737a7e:f===1?0x8b8580:roof,shape:f===3||f===5?(k%3===0?'hip':'gable'):'flat'};
}
function architecturalRoof(w,d,height,color,x,y,z,shape,angle=0){
 const key=shape+':'+Math.floor(x/240)+':'+Math.floor(z/240);
 if(!roofBatches.has(key))roofBatches.set(key,{shape,items:[]});roofBatches.get(key).items.push([w,d,height,color,x,y,z,angle]);
}
function finishRoofBatches(){
 const verts=[-.54,0,-.54,.54,0,-.54,-.54,0,.54,.54,0,.54,0,1,-.54,0,1,.54],idx=[0,2,5,0,5,4,1,4,5,1,5,3,0,4,1,2,3,5,0,1,3,0,3,2];
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setIndex(idx);g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,0,1,1,1,.5,0,.5,1],2));g=g.toNonIndexed();g.computeVertexNormals();
 let hip=new T.BufferGeometry();hip.setAttribute('position',new T.Float32BufferAttribute([-.54,0,-.54,.54,0,-.54,-.54,0,.54,.54,0,.54,0,1,-.24,0,1,.24],3));hip.setIndex([0,2,5,0,5,4,1,4,5,1,5,3,0,4,1,2,3,5,0,1,3,0,3,2]);hip.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,0,1,1,1,.5,.25,.5,.75],2));hip.computeVertexNormals();let shed=new T.BufferGeometry(),o=new T.Object3D(),col=new T.Color();shed.setAttribute('position',new T.Float32BufferAttribute([-.52,0,-.52,.52,0,-.52,-.52,0,.52,.52,0,.52,-.52,1,-.52,-.52,1,.52],3));shed.setIndex([0,2,5,0,5,4,1,4,5,1,5,3,0,4,1,2,3,5,0,1,3,0,3,2]);shed.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,0,1,1,1,0,0,0,1],2));shed.computeVertexNormals();
 for(let {shape,items} of roofBatches.values()){let mesh=new T.InstancedMesh(shape==='hip'?hip:shape==='shed'?shed:g,architectureMaterial(0xffffff,'roof'),items.length);for(let i=0;i<items.length;i++){let [w,d,h,c,x,y,z,angle]=items[i];o.position.set(x,y,z);o.rotation.set(0,angle||0,0);o.scale.set(w,h,d);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);mesh.setColorAt(i,col.setHex(c));}mesh.computeBoundingSphere();mesh.matrixAutoUpdate=false;buildingCullMeshes.push(mesh);scene.add(mesh);}roofBatches.clear();
}
function building(x,z,type){if(coastalWorldActive)return false;
 const {family:f,style:k}=modelCatalog[type];
 const w=(f===4?27:18)+k%3*2,d=(f===4?25:19)+(k%4)*2;
 if((Math.abs(x+500)<65&&z<-210&&z>-900)||inParking(x,z,Math.hypot(w,d)/2+5)||Math.hypot(x-40,z-40)<55+Math.hypot(w,d)/2||edges.some(e=>dist(x,z,e).d<roadClearance(e)+Math.hypot(w,d)/2+9)||obs.some(o=>Math.abs(x-o.x)<(w+o.w)/2+5&&Math.abs(z-o.z)<(d+o.d)/2+5))return false;
 let low=Infinity,high=-Infinity;for(let i=0;i<=4;i++)for(let j=0;j<=4;j++){let g=ground(x-w/2+w*i/4,z-d/2+d*j/4);low=Math.min(low,g);high=Math.max(high,g)}
 if(high-low>7)return false;
 const y=high+.15,desert=desertBlend(x,z)>.45||z<-1000&&x<300,spec=architectureSpec(f,k,desert),c=spec.wall,trim=spec.trim,glass=spec.glass,h=[24+k*4,15+k*2,7+k%4*3,6+k%3*2,8+k%4*2,5+k%3*2][f];
 const wallKind=desert?'plaster':f===1?'brick':f===5?'timber':f===0||f===4?'concrete':'plaster';const B=(bw,bh,bd,col,xx,yy,zz)=>{if(bw>0&&bh>0&&bd>0){let material=col===glass?'glass':col===c&&Math.min(bw,bh,bd)>1?wallKind:col===spec.roof&&Math.min(bw,bd)>3?'roof':'';queueBuildingBox(bw,bh,bd,col,x+xx,y+yy,z+zz,material);}};
 const facade=[];const detail=(bw,bh,bd,col,xx,yy,zz)=>{B(bw,bh,bd,col,xx,yy,zz);facade.push([bw,bh,bd,col,xx,yy,zz]);};
 const record=height=>obs.push({x,z,w,d,type,height,baseY:y,color:'#'+c.toString(16).padStart(6,'0'),architecture:spec,facade});
 function windowPanel(side,offset,yy,ww,hh,sill=false){let front=side<2,sign=side%2?1:-1,depth=(front?d:w)/2;
 function pane(wi,hi,th,col,u,v,lift){if(front)B(wi,hi,th,col,offset+u,yy+v,sign*(depth+lift));else B(th,hi,wi,col,sign*(depth+lift),yy+v,offset+u);}
 pane(ww+.28,hh+.28,.10,0x555c60,0,0,.055);pane(ww+.15,hh+.15,.12,trim,0,0,.12);
 pane(ww-.10,hh-.10,.10,glass,0,0,.20);pane(.075,hh-.09,.10,trim,0,0,.28);if((Math.floor(offset*10)+Math.floor(yy*10)+k)%3===0){pane(ww*.43,hh*.62,.035,0xaaa9a0,-ww*.24,-hh*.11,.235);}if(f!==0)pane(ww-.14,.035,.045,0x697276,0,hh*.36,.275);
 if(yy>5&&f!==0)pane(ww-.12,.07,.10,trim,0,-hh*.18,.28);
 if(sill)pane(ww+.38,.15,.34,trim,0,-hh/2-.12,.25);
 }
 function entry(width=2.7,height=3,wallDepth=d/2){detail(width+.52,height+.35,.20,trim,0,height/2,wallDepth+.10);detail(width,height,.18,0x4e4b45,0,height/2,wallDepth+.23);detail(.14,height*.82,.08,0x9babb0,0,height*.52,wallDepth+.35);detail(width+.9,.20,1.1,0xa6a39a,0,.12,wallDepth+.45);}
 B(w,y-low+.45,d,desert?c:0xb5b2a7,0,(low-y-.45)/2,0);
 if(desert){
  if(spec.shape==='round'){let r=Math.min(w,d)*.43;let hut=new T.Mesh(new T.CylinderGeometry(r*.93,r,5,24),architectureMaterial(c,'plaster'));hut.position.set(x,y+2.5,z);scene.add(hut);let roof=new T.Mesh(new T.ConeGeometry(r*1.2,5,24),architectureMaterial(spec.roof,'roof'));roof.position.set(x,y+7.5,z);scene.add(roof);let band=new T.Mesh(new T.CylinderGeometry(r*.96,r*.97,.24,16),M(trim));band.position.set(x,y+4.65,z);scene.add(band);detail(2.7,3.2,.34,trim,0,1.6,r*.94);detail(2.2,2.9,.35,0x483626,0,1.45,r*.96);for(let sign of [-1,1]){detail(.28,1.0,1.32,0x544331,sign*r*.96,3.1,0);detail(.35,.17,1.62,trim,sign*r*.97,2.50,0);}}
  else {let bw=w*.85,bd=d*.8;detail(bw,5,bd,c,0,2.5,0);detail(w*.92,.55,d*.87,spec.roof,0,5.275,0);
   for(let sign of [-1,1]){detail(bw+.32,.65,.36,trim,0,5.9,sign*bd/2);detail(.36,.65,bd,trim,sign*bw/2,5.9,0);for(let q of [-1,1]){detail(1.65,1.35,.18,trim,q*bw*.30,3.0,sign*(bd/2+.08));detail(1.35,1.08,.15,glass,q*bw*.30,3,sign*(bd/2+.20));detail(.12,1.35,1.45,trim,sign*(bw/2+.08),3,q*bd*.25);detail(.14,1.08,1.12,glass,sign*(bw/2+.19),3,q*bd*.25);}}
   entry(2.3,2.9,bd/2);for(let q=-3;q<=3;q++)detail(.25,.24,bd*.95,0x745337,q*bw*.14,5.67,0);if(k%4===1){detail(bw*.35,1.9,bd*.32,c,-bw*.21,6.5,-bd*.2);detail(bw*.38,.18,bd*.35,trim,-bw*.21,7.54,-bd*.2);}else{detail(3.3,.17,2.1,spec.roof,0,3.65,bd/2+.85);for(let q of [-1,1])detail(.16,3.6,.16,0x745337,q*1.48,1.8,bd/2+1.66);}}
  if(spec.shape==='terrace'){let bw=w*.85,bd=d*.8;for(let j=0;j<4;j++)detail(.30,.28,.32,0x967348,bw/2+.08,4.65,-bd*.30+j*bd*.20);detail(1.2,.20,1.4,0x8c6c49,-bw*.18,6.02,bd*.22);}record(spec.shape==='round'?10:7.7);return true;
 }
 B(w,h,d,c,0,h/2,0);
 B(w+.35,.35,d+.35,trim,0,.35,0);for(let side of [-1,1]){B(w+.10,.55,.22,trim,0,.60,side*(d/2+.08));B(.22,.55,d+.10,trim,side*(w/2+.08),.60,0);for(let q of [-1,1]){B(.32,h,.32,trim,side*(w/2-.10),h/2,q*(d/2-.10));}}
 let store=f===2,office=f===0,house=f===3||f===5,lux=f===4,apartment=f===1;
 let step=office?3.65:house?3.6:4,first=store?6:2.8;
 for(let yy=first;yy<h-1.1;yy+=step){for(let side=0;side<4;side++){
  let span=side<2?w:d,spacing=office?3.3:house?5.4:lux?5.2:4.5,n=Math.max(1,Math.floor((span-2)/spacing));for(let i=0;i<n;i++){let u=-span/2+span*(i+.5)/n;if(yy<3.4&&side===1&&Math.abs(u)<2.2)continue;windowPanel(side,u,yy,office?2.45:house?2.5:lux?3.4:2.7,office?2.65:house?1.9:2.15,!office);}
 }}
 entry(office?4:store?3.3:lux?3.6:2.7,office?3.5:3);if(!office){for(let sign of [-1,1]){detail(.18,.45,.18,0x545d60,sign*1.8,2.65,d/2+.32);detail(.13,.25,.065,0xe6dcc2,sign*1.8,2.65,d/2+.43);}}if(house||lux){for(let sign of [-1,1]){detail(.16,.18,d*.9,0x656a66,sign*(w/2+.08),h-.08,0);detail(.12,h-.3,.12,0x777e77,sign*(w/2+.11),(h-.3)/2,d*.40);}}
 if(office){
  // Alternate facade panels, rooftop mechanical plant and recessed entrance trim.
  for(let side of [-1,1]){for(let j=-2;j<=2;j++)B(.17,h,.17,trim,j*w*.20,h/2,side*(d/2+.24));for(let j=-2;j<=2;j++)B(.17,h,.17,trim,side*(w/2+.24),h/2,j*d*.20);}
  for(let yy=3.6;yy<h;yy+=7.3)B(w+.27,.19,d+.27,trim,0,yy,0);
  detail(w+1,.55,d+1,spec.roof,0,h+.275,0);let top=4+k%4*3,bw=w*(.45+k%3*.15);detail(bw,top,d*.65,c,0,h+top/2,0);detail(bw+.35,.35,d*.65+.35,trim,0,h+top+.17,0);detail(bw*.70,1.2,d*.32,0x65747d,0,h+top+.9,0);if(k%2===0)detail(.42,6,.42,0x747b80,0,h+top+3,0);
  detail(5.5,.28,2.7,trim,0,3.75,d/2+1);for(let side of [-1,1])detail(.36,3.6,.36,trim,side*2.25,1.8,d/2+1.95);for(let side of [-1,1])detail(1.4,1.0,1.55,0x677881,side*bw*.23,h+top+1.6,0);
 }else if(apartment){
  for(let yy=4;yy<h;yy+=4){B(w+.25,.19,d+.25,trim,0,yy,0);for(let side of (k%3===0?[-1,1]:[1])){B(w*.82,.30,1.9,trim,0,yy,side*(d/2+.75));B(w*.82,.72,.15,glass,0,yy+.5,side*(d/2+1.65));for(let q of [-1,1])B(.13,.78,1.85,trim,q*w*.405,yy+.5,side*(d/2+.72));}}
  detail(w+1,.55,d+1,spec.roof,0,h+.275,0);detail(w*.26,1.5,d*.23,trim,w*.25,h+1,-d*.24);for(let side of [-1,1]){detail(w,.55,.25,trim,0,h+.6,side*d/2);detail(.25,.55,d,trim,side*w/2,h+.6,0);}for(let yy=4;yy<h;yy+=8){B(.85,.56,.36,0xd5d7d2,w*.36,yy+1.45,d/2+.28);B(.55,.28,.08,0x68747d,w*.36,yy+1.45,d/2+.49);}
 }else if(store){
  let shopColor=[0x287d86,0xaa5442,0x4c6584,0xb88c43,0x526c51][k%5];for(let sign of [-1,1]){detail(w*.30,2.85,.15,glass,sign*w*.28,1.82,d/2+.21);B(.14,2.85,.16,trim,sign*w*.28,1.82,d/2+.30);}
  detail(w*.9,.85,.20,shopColor,0,3.55,d/2+.22);for(let sign of [-1,1])detail(.26,2.9,.25,trim,sign*w*.44,1.75,d/2+.24);for(let j=-1;j<=1;j++)detail(w*.13,.17,.10,0xe9e5d9,j*w*.19,3.55,d/2+.35);for(let j=0;j<8;j++)B(w*.9/8,.18,2.45,j%2?0xf3eee1:shopColor,-w*.45+w*.9*(j+.5)/8,4.13,d/2+1);
  detail(w+.5,.48,d+.5,spec.roof,0,h+.24,0);detail(w*.52,1.8,d*.52,trim,0,h+1,0);
 }else if(house){
  architecturalRoof(w,d,3+k%4,spec.roof,x,y+h,z,spec.shape);detail(.9,2.8,.9,0x907b6a,-w*.27,h+2.2,-d*.18);detail(1.12,.18,1.12,0x6b6057,-w*.27,h+3.65,-d*.18);for(let sign of [-1,1]){detail(.18,.22,d*1.05,trim,sign*w*.51,h+.08,0);detail(.23,.42,.23,trim,sign*w*.51,h-.30,d*.41);}if(spec.shape==='gable')detail(.22,.18,d*1.07,spec.roof,0,h+3+k%4+.04,0);
  detail(4.6,.25,1.7,trim,0,3.45,d/2+.60);for(let sign of [-1,1])detail(.22,3.15,.22,trim,sign*2.05,1.58,d/2+1.18);
  if(k%2===1){for(let sign of [-1,1])detail(1.15,1.65,.16,0x765b46,sign*w*.36,2.7,d/2+.23);}
  if(f===5){detail(w*.5,.18,1.9,0x9c8b71,0,.18,d/2+.75);}
 }else if(lux){
  detail(w*.65,5,d*.65,trim,-w*.12,h+2.5,0);detail(w*.72,.5,d*.72,spec.roof,-w*.12,h+5.25,0);detail(w*.56,3,.18,glass,-w*.12,h+2.5,d*.33);
  detail(w*.75,.24,2.5,trim,0,h+.1,d/2+.95);detail(w*.74,.75,.12,glass,0,h+.60,d/2+2.15);for(let sign of [-1,1])detail(.16,.8,2.4,trim,sign*w*.36,h+.6,d/2+.95);
  detail(w*.60,.35,d*.12,trim,0,3.4,d/2+.75);detail(4.5,2.8,.16,0x666d70,w*.28,1.4,-d/2-.1);for(let j=0;j<5;j++)B(4.35,.075,.13,0x929da4,w*.28,.55+j*.43,-d/2-.20);for(let side of [-1,1])detail(.26,3.15,.26,trim,side*w*.25,1.58,d/2+1.5);
 }
 record(h);return true;
}
let count=0;const usedModels=new Set();
function district(x0,x1,z0,z1,step,families){if(coastalWorldActive)return;let n=0;for(let x=x0;x<x1;x+=step)for(let z=z0;z<z1;z+=step){let ids=modelCatalog.filter(m=>families.includes(m.family)).map(m=>m.id);let id=ids.find(i=>!usedModels.has(i))??ids[n++%ids.length];if(building(x,z,id))usedModels.add(id);}}
// Entirely new procedural mainland architecture, seeded by geographic location.
// 800 individual parcels, multiple massing families; shared instanced geometry limits draw calls.
const metropolisParcels=[],metroParcelGrid=new Map(),worldLots=[],urbanGroundPatches=[];

const metroFamilies=['cottage','farmhouse','chalet','bungalow','townhouse','villa','courtyard','duplex','corner-shop','market','cafe','showroom','warehouse','apartment','hotel','office','stepped-tower','glass-tower'];
const architectureCatalog=[];const usedMetroDesigns=new Set(),metroDesignPools=new Map();
// Separate shape profiles, not paint-only variants. 120 houses, 30 rural homes, 40 shops, 80 larger buildings.
for(let [category,counts] of [['house',[[0,15],[3,15],[4,18],[5,25],[6,22],[7,25]]],['rural',[[0,8],[1,8],[2,9],[3,5]]],['shop',[[8,10],[9,10],[10,10],[11,10]]],['building',[[12,8],[13,20],[14,10],[15,14],[16,14],[17,14]]]])for(let [family,count] of counts)for(let i=0;i<count;i++){let id=architectureCatalog.length;architectureCatalog.push({id,category,family,form:i%8,palette:(i*3+family)%8,profile:i,span:.86+((i*7+family)%13)*.025,depth:.88+((i*7+family)%11)*.031,rise:.86+((i*5+family)%9)*.035});}
window.metroArchitectureCatalog362=architectureCatalog.map(a=>({...a}));
function selectMetroDesign(zone,seed,forced){let families=(forced||zone==='village')?[3,4,5,6,7]:zone==='downtown'?[8,9,10,11,13,14,15,16,17]:zone==='coastal'?[5,6,8,10,11,13,14,15,17]:zone==='industrial'?[8,9,11,12,15]:zone==='luxury'?[3,5,6,7,14]:zone==='mountain'?[3,4,5,7]:[3,4,5,6,7,8,9,10,13];let rural=false,key=families.join(',')+':'+rural,candidates=metroDesignPools.get(key);if(!candidates){candidates=architectureCatalog.filter(a=>families.includes(a.family)&&(rural?a.category==='rural':a.category!=='rural'));if(!candidates.length)candidates=architectureCatalog.filter(a=>a.category===(rural?'rural':'house'));metroDesignPools.set(key,candidates);}let start=Math.floor(seed*candidates.length);for(let i=0;i<candidates.length;i++){let a=candidates[(start+i)%candidates.length];if(!usedMetroDesigns.has(a.id))return a;}return candidates[start];}
const streetParkingBays=edges.filter(e=>e.parkingBay).map(e=>e.parkingBay);var parkingDriveways=[];
function lotOccupied(x,z,w,d,margin=3){if(metroFuelSites504.some(q=>Math.hypot(q.x-x,q.z-z)<24+Math.hypot(w,d)/2+margin))return true;if(streetParkingBays.some(p=>Math.hypot(p.x-x,p.z-z)<31+Math.hypot(w,d)/2+margin)||parkingDriveways.some(p=>parkingDrivewayAt(x,z,Math.hypot(w,d)/2+margin,p)))return true;return worldLots.some(o=>Math.abs(x-o.x)<(w+o.w)/2+margin&&Math.abs(z-o.z)<(d+o.d)/2+margin);}
function reserveWorldLots(){
 const candidates=[['mall',620,600,64,52],['mall',-840,160,60,46],['garage',-260,-130,45,38],['parking',850,-480,76,40],['parking',-1050,430,76,40],['parking',315,-1100,52,40],['parking',-115,-1500,48,36],['parking',-710,155,52,40],['parking',1060,720,60,42],['construction',600,-200,38,34],['construction',-650,230,36,32],['construction',1250,300,42,38],['construction',-1150,-370,38,34],['plaza',350,170,55,48],['plaza',600,660,48,45],['plaza',70,610,40,42],['park',-130,370,72,50],['park',-350,130,65,55],['park',-850,-20,65,58],['park',-1110,180,60,48],['park',1545,380,40,42],['sport',-80,845,66,48],['sport',-1140,-335,58,44],['parking',435,-760,54,44],['parking',730,395,54,37],['parking',1510,120,46,38],['parking',-1100,-80,54,42],['depot',510,-1030,66,62],['depot',235,-740,58,58],['market',-1335,-320,48,40],['market',-350,-345,42,36],['beach',1650,650,28,48],['beach',1480,830,34,42]];
 for(let [kind,cx,cz,w,d] of candidates){if(!['mall','market','construction'].includes(kind))continue;let best=null,radius=Math.hypot(w,d)/2;
 for(let r of [0,20,40,60,85,110]){for(let j=0;j<(r?12:1);j++){let x=cx+Math.cos(j*Math.PI/6)*r,z=cz+Math.sin(j*Math.PI/6)*r;
 if(waterGap(x,z)<radius+7||inParking(x,z,radius+9)||lotOccupied(x,z,w,d,12)||edges.some(e=>dist(x,z,e).d<e.w/2+radius+9+(e.busBay||e.taxiBay?10:0)))continue;
 let h=[ground(x,z),...[-1,1].flatMap(a=>[-1,1].map(b=>ground(x+a*w/2,z+b*d/2)))];if(Math.max(...h)-Math.min(...h)>2.8)continue;
 let nearest=Math.min(...edges.filter(e=>!e.high&&!e.bridge&&!e.parking).map(e=>dist(x,z,e).d));if(nearest>105)continue;best={kind,x,z,w,d,y:Math.max(...h)+.12};break;}if(best)break;}if(best)worldLots.push(best);}
}
reserveWorldLots();
function reserveConnectedParking(){
 let chosen=[],candidates=[];
 for(let e of edges){if(e.high||e.ramp||e.bridge||e.dirt||e.parking||e.busOnly||e.busBay||e.taxiBay||e.parkingBay||e.oneWay||e.flowDir||e.motorwayConnector)continue;
  let dx=e.q.x-e.p.x,dz=e.q.z-e.p.z,l=Math.hypot(dx,dz);if(l<95||Math.abs(e.q.y-e.p.y)/l>.055)continue;dx/=l;dz/=l;
  for(let t of [.35,.5,.65])for(let side of [-1,1]){
   let w=42,d=30,road=e.p.clone().lerp(e.q,t),nx=-dz*side,nz=dx*side,rad=Math.abs(nx)*w/2+Math.abs(nz)*d/2,offset=e.w/2+rad+16,x=road.x+nx*offset,z=road.z+nz*offset;
   if(waterGap(x,z)<Math.hypot(w,d)/2+12||inParking(x,z,45)||lotOccupied(x,z,w,d,9))continue;
   let hs=[];for(let a of [-1,0,1])for(let b of [-1,0,1])hs.push(skiMeshHeight(x+a*w/2,z+b*d/2));
   if(Math.max(...hs)-Math.min(...hs)>1.7)continue;
   let blocked=false;for(let a of [-1,-.5,0,.5,1])for(let b of [-1,-.5,0,.5,1]){let px=x+a*w/2,pz=z+b*d/2;if(edges.some(k=>dist(px,pz,k).d<k.w/2+6)){blocked=true;break;}}
   if(blocked)continue;
   let lot={kind:'parking',x,z,w,d,y:hs[4],preferredRoad:e};
   let p=parkingAccessCandidate(lot,e);if(p)candidates.push({lot,p,cost:p.length+Math.abs(p.b.y-p.a.y)*5});
  }
 }
 candidates.sort((a,b)=>a.cost-b.cost);
 for(let {lot} of candidates){if(chosen.length>=4)break;if(chosen.some(o=>Math.hypot(o.x-lot.x,o.z-lot.z)<390)||lotOccupied(lot.x,lot.z,lot.w,lot.d,12))continue;let access=parkingAccessCandidate(lot,lot.preferredRoad);if(!access)continue;worldLots.push(lot);parkingDriveways.push(access);chosen.push(lot);}
 console.info('v300 connected public parking',{lots:chosen.length,driveways:parkingDriveways.length});
}
// Detached public car parks removed; only the original spawn parking is retained.
function parkingProfile(p,t){t=Math.max(0,Math.min(1,t));let u=t*(p.heights.length-1),i=Math.min(p.heights.length-2,Math.floor(u));return p.heights[i]+(p.heights[i+1]-p.heights[i])*(u-i);}
function parkingAccessWidth(p,t){return p.width+3.2*(1-smooth(t*p.length/8));}
function parkingDrivewayAt(x,z,margin=0,only=null){for(let p of only?[only]:(parkingDriveways||[])){let dx=x-p.a.x,dz=z-p.a.z,t=(dx*p.dx+dz*p.dz)/p.length,side=Math.abs(dx*p.dz-dz*p.dx);if(t>=-margin/p.length&&t<=1+margin/p.length&&side<=parkingAccessWidth(p,t)/2+margin){let u=Math.max(0,Math.min(1,t));return {p,t:u,y:parkingProfile(p,u)};}}return null;}
function parkingAccessCandidate(lot,e){
 let dx=e.q.x-e.p.x,dz=e.q.z-e.p.z,l=Math.hypot(dx,dz);if(l<60)return null;
 let t=((lot.x-e.p.x)*dx+(lot.z-e.p.z)*dz)/(l*l);if(t<.22||t>.78)return null;
 let v=e.p.clone().lerp(e.q,t),side=Math.sign(dx*(lot.z-v.z)-dz*(lot.x-v.x))||1;
 v.x-=dz/l*side*(e.w/2-1);v.z+=dx/l*side*(e.w/2-1);v.y=roadDeckY(e,t);
 let ox=v.x-lot.x,oz=v.z-lot.z,scale=Math.min(lot.w/2/Math.max(.001,Math.abs(ox)),lot.d/2/Math.max(.001,Math.abs(oz)));
 let b=new T.Vector3(lot.x+ox*Math.max(0,scale-.13),0,lot.z+oz*Math.max(0,scale-.13));b.y=skiMeshHeight(b.x,b.z);
 let length=Math.hypot(b.x-v.x,b.z-v.z);if(length<9||length>75)return null;
 let p={a:v,b,length,dx:(b.x-v.x)/length,dz:(b.z-v.z)/length,width:8.8,lot,heights:[]},steps=Math.max(5,Math.ceil(length/2.5));
 for(let i=0;i<=steps;i++){
  let u=i/steps,xx=v.x+(b.x-v.x)*u,zz=v.z+(b.z-v.z)*u,h=skiMeshHeight(xx,zz),y=T.MathUtils.lerp(v.y,h,smooth(u*length/10));
  if(i===steps)y=b.y;if(i&&Math.abs(y-p.heights[i-1])>length/steps*.13+.13)return null;p.heights.push(y);
  for(let off of [-4.5,0,4.5]){let x=xx-p.dz*off,z=zz+p.dx*off;if(waterGap(x,z)<8||worldLots.some(o=>o!==lot&&Math.abs(x-o.x)<o.w/2+3&&Math.abs(z-o.z)<o.d/2+3)||edges.some(k=>k!==e&&dist(x,z,k).d<k.w/2+3)||parkingDriveways.some(k=>parkingDrivewayAt(x,z,1,k)))return null;if(i>2&&Math.abs(skiMeshHeight(x,z)-y)>1.1)return null;}
 }
 return p;
}
function paintParkingDriveways(){for(let p of parkingDriveways){
 let verts=[],idx=[],steps=Math.max(5,Math.ceil(p.length/1.8)),left=[],right=[];
 for(let i=0;i<=steps;i++){let t=i/steps,x=p.a.x+(p.b.x-p.a.x)*t,z=p.a.z+(p.b.z-p.a.z)*t,y=parkingProfile(p,t),w=parkingAccessWidth(p,t)/2;
  let a=new T.Vector3(x-p.dz*w,y,z+p.dx*w),b=new T.Vector3(x+p.dz*w,y,z-p.dx*w);left.push(a);right.push(b);verts.push(a.x,a.y+.17,a.z,b.x,b.y+.17,b.z);if(i){let k=i*2;idx.push(k-2,k,k-1,k-1,k,k+1);}
 }
 batchRoad(verts,idx,0x42474d);fillRoadEdge(left);fillRoadEdge(right);
 for(let side of [-1,1]){let v=[],ix=[];for(let i=0;i<=steps;i++){let t=i/steps,x=p.a.x+(p.b.x-p.a.x)*t,z=p.a.z+(p.b.z-p.a.z)*t,y=parkingProfile(p,t)+.235,w=parkingAccessWidth(p,t)/2-.24;for(let o of [-.065,.065])v.push(x-p.dz*(side*w+o),y,z+p.dx*(side*w+o));if(i){let k=i*2;ix.push(k-2,k,k-1,k-1,k,k+1);}}batchRoad(v,ix,white);}
 if(p.width>=6){for(let d=2;d<p.length-2;d+=6){let a=d/p.length,b=Math.min(p.length-2,d+3)/p.length;if(b<=a)continue;let v=[];for(let t of [a,b])for(let o of [-.09,.09])v.push(p.a.x+(p.b.x-p.a.x)*t-p.dz*o,parkingProfile(p,t)+.24,p.a.z+(p.b.z-p.a.z)*t+p.dx*o);batchRoad(v,[0,2,1,1,2,3],white);}}
  let points=[left[0],left.at(-1),right.at(-1),right[0]].map(q=>({x:q.x,z:q.z}));
 urbanGroundPatches.push({x:(p.a.x+p.b.x)/2,z:(p.a.z+p.b.z)/2,w:Math.abs(p.a.x-p.b.x)+p.width,d:Math.abs(p.a.z-p.b.z)+p.width,color:0x42474d,kind:'parkingAccess',points});
}flushRoads();}
function metroHash(a,b=0){let n=Math.sin(a*12.9898+b*78.233)*43758.5453;return n-Math.floor(n);}
function metroZone(x,z){if(miamiTerrainData536){if(x>2700)return 'coastal';if(x>650&&x<1900&&z>-1150&&z<2350)return 'downtown';if(x>1200&&waterGap(x,z)<240)return 'coastal';if(x< -2100&&waterGap(x,z)<600)return 'wetland';if(x< -1350)return 'suburban';if(z>1800&&x> -500)return 'industrial';if(x> -400&&x<850&&z< -900)return 'luxury';return 'suburban';}if(metroJungle420(x,z))return 'village';if(z>2300&&Math.abs(x-420)<1300)return 'downtown';if(x>2550&&x<3500&&z>-850&&z<100)return 'downtown';if(metroOuter420(x,z)&&waterGap(x,z)>38)return 'suburban';if(northwestVillageAreas.some(([vx,vz,level,r])=>Math.hypot(x-vx,z-vz)<r+35))return 'village';x/=1.23;z/=1.23;
 if(z< -680&&x< -480||z<-950&&x<1020)return 'mountain';
 if(z>390&&x< -430)return 'wetland';
 if(z< -400&&x> -250&&x<950)return 'industrial';
 if(x>1200&&z<1100)return 'coastal';
 if(z>1300)return 'island';
 if(x>260&&x<1000&&z> -330&&z<750)return 'downtown';
 if(x>=-200&&x<=260&&z>-360&&z<950)return 'suburban';
 if(x<-850&&z<370)return 'suburban';
 if(x> -700&&x< -220&&z<400)return 'luxury';
 return 'suburban';
}
function metroParcel(x,z,serial,frontage=true,forcedRural=false,regionalZone=null){
 if(lotOccupied(x,z,36,36,5)||(!regionalZone&&(x<-2500||x>2500||Math.abs(z)>2020))||(regionalZone&&(Math.abs(x)>4550||Math.abs(z)>4050))||waterGap(x,z)<36||!miamiTerrainData536&&(lavaDistance(x,z)<27||oasisRadius(x,z)<2.2||skiPisteDistance(x,z)<24)||!coastalWorldActive&&Math.hypot(x-skiResort.x,z-skiResort.z)<155||ringSet.size&&Math.hypot(x-40,z-40)<78||inParking(x,z,24))return false;
 let zone=forcedRural?'village':regionalZone||metroZone(x,z);if(zone==='wetland'||zone==='mountain'&&metroHash(x,z)<.90)return false;
 let seed=metroHash(x,z),v=metroHash(z,x),design=selectMetroDesign(zone,seed,forcedRural),family=design.family,style=design.form,variant=design.palette,tower=family>=15,hotel=family===14,warehouse=family===12,apartment=family===13,shop=family>=8&&family<=11,villa=family===5||family===6;
 let w0=[10,15,12,15,11,22,23,14,15,23,13,25,29,20,26,24,27,29][family],d0=[11,13,12,10,15,17,21,15,13,19,12,18,25,20,23,22,25,24][family];
 let w=(w0+style*.62+v*3)*design.span,d=(d0+variant*.63+seed*3)*design.depth;
 let r=Math.hypot(w+3,d+3)/2+4,near=new Set([-96,0,96].flatMap(dx=>[-96,0,96].flatMap(dz=>spatialAt(footprintGrid,x+dx,z+dz))));
 let facing=0,bestFront=Infinity,frontRoad=null;
 for(let e of near){if(e.high||e.ramp||e.bridge||e.parking)continue;let dx=e.q.x-e.p.x,dz=e.q.z-e.p.z,t=Math.max(0,Math.min(1,((x-e.p.x)*dx+(z-e.p.z)*dz)/(dx*dx+dz*dz||1))),ax=e.p.x+t*dx-x,az=e.p.z+t*dz-z,score=Math.hypot(ax,az)-e.w/2;if(score<bestFront){bestFront=score;frontRoad=e;facing=Math.abs(ax)>Math.abs(az)?(ax>0?1:3):(az>0?0:2);}}
 let swapped=facing%2===1,W=swapped?d:w,D=swapped?w:d;
 const orient=(a,b)=>facing===0?[a,b]:facing===1?[b,-a]:facing===2?[-a,-b]:[-b,a];
 if([...near].some(e=>dist(x,z,e).d<e.w/2+(e.busBay||e.taxiBay?13:e.high?12:6)+r))return false;
 if(spatialAt(junctionGrid,x,z).some(id=>adj[id].length>=3&&Math.hypot(x-nodes[id].x,z-nodes[id].z)<Math.max(...adj[id].map(e=>mouth(e,id)))+r+3))return false;
 if(spatialAt(metroParcelGrid,x,z).some(o=>Math.abs(x-o.x)<(W+3+o.w)/2+5&&Math.abs(z-o.z)<(D+3+o.d)/2+5))return false;
 if(obs.some(o=>!o.architectureFamily&&Math.abs(x-o.x)<(W+3+o.w)/2+5&&Math.abs(z-o.z)<(D+3+o.d)/2+5))return false;
 let hs=[[-1,-1],[-1,1],[1,-1],[1,1],[0,0]].map(([a,b])=>skiMeshHeight(x+a*W/2,z+b*D/2)),low=Math.min(...hs)-.35,y=Math.max(...hs)+.1;if(y-low>(forcedRural?6.5:5.8)||y>(forcedRural?155:125))return false;
 let h=tower?(zone==='downtown'?family===15?52:family===16?92:132:family===15?25:family===16?43:62)+style*(zone==='downtown'?9.2:5.8)+variant*1.1:hotel?(zone==='coastal'?22:15)+style*3.2:apartment?9+style*3.1:warehouse?6+style*.8:villa?6+style*.63:shop?4.5+style*.58:[4.5,6.2,7.5,4.2,8.5,7,7,6][family]+variant*.38;
 h*=design.rise;
 if(miamiTerrainData536&&zone==='downtown'&&tower)h=Math.min(218,h);
