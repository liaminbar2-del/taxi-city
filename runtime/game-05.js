function junctionCurve(a,ad,ai,b,bd,bi,id){let ar=Math.min(.43,mouth(a,id)/Math.max(1,flat(a.p,a.q))),br=Math.min(.43,mouth(b,id)/Math.max(1,flat(b.p,b.q))),A=lane(a,ad,1-ar,ai),B=lane(b,bd,br,bi),reach=Math.min(A.p.distanceTo(B.p)*.48,30);if(freewayRampNodes.has(id)&&(a.ramp||b.ramp))return new T.CubicBezierCurve3(A.p,A.p.clone().addScaledVector(A.d,reach),B.p.clone().addScaledVector(B.d,-reach),B.p);let circle=terminalRoundabouts?.get(id);if(circle&&a===b)return terminalRoundCurve(A,B,circle);if(transitBend(id)||((a.busOnly||a.transitLane)&&(b.busOnly||b.transitLane)))return bendLaneCurve(A,B,id);let base=new T.CubicBezierCurve3(A.p,A.p.clone().addScaledVector(A.d,reach),B.p.clone().addScaledVector(B.d,-reach),B.p),smoothCurve=bendLaneCurve(A,B,id),angle=A.d.angleTo(B.d);if(angle>.20&&angle<2.72&&adj[id].length>=3){let ok=true;for(let i=1;i<12;i++){let q=smoothCurve.getPoint(i/12);if(!roadFootprint(q.x,q.z,q.y,.1)){ok=false;break;}}if(ok)return smoothCurve;}return base;}
function laneMoves(e,dir,id,index){let d=lane(e,dir,1).d,n=endLanes(e,id),all=outgoing(id).filter(k=>k.e!==e&&!k.e.dirt&&!k.e.parking&&freewayMovement(e,dir,id,k)).map(k=>{let v=lane(k.e,k.dir,0).d,angle=d.angleTo(v),cross=d.clone().cross(v).y;return {...k,angle,turn:angle<.48?0:cross<0?1:-1};});index=Math.min(index,n-1);if(freewayRampNodes.has(id))return all.filter(k=>!k.e.ramp||index===0).map(k=>({...k,turn:k.e.ramp?1:0,li:Math.min(index,endLanes(k.e,id)-1)}));let valid=all.filter(k=>k.turn===0||n===1||k.turn===1&&(index===0||e.transitLane&&index===1)||k.turn===-1&&index===n-1);if(!valid.length&&all.length&&adj[id].length===2)valid=[all.slice().sort((a,b)=>a.angle-b.angle)[0]];return valid.filter(k=>!freewayRampNodes.has(id)||!k.e.ramp||index===0).map(k=>({...k,li:e.ramp&&k.e.ramp?Math.min(index,endLanes(k.e,id)-1):k.e.ramp?0:k.turn===1?(k.e.transitLane&&index>0?1:0):k.turn===-1?endLanes(k.e,id)-1:Math.min(index,endLanes(k.e,id)-1)}));}
// Directed lane boundaries are shared by GPS, dashboard and painted intersection guides.
function laneBorderWidths(e,dir,t,index){let f=dir===1?t:1-t,w=widthAt(e,f),n=e.lanes||1,half=e.w/((e.oneWay||e.flowDir?1:2)*n*2),off=laneOffset(e,index,f),inner=e.oneWay||e.flowDir?-w/2:0;if(e.oneWay)return {left:Math.max(.1,w/2-.45),right:Math.max(.1,w/2-.45)};if(e.ramp)return {left:Math.max(.1,half-.15),right:Math.max(.1,half-.15)};let right=index>0?(laneOffset(e,index-1,f)+off)/2:w/2-.45,left=index<n-1?(laneOffset(e,index+1,f)+off)/2:inner;if(right<=off+.1)right=Math.min(w/2-.12,off+half);if(left>=off-.1)left=Math.max(inner,off-half);return {left:Math.max(.1,off-left),right:Math.max(.1,right-off)};}
function junctionLaneSamples(a,ad,ai,b,bd,bi,id){
 let curve=junctionCurve(a,ad,ai,b,bd,bi,id),len=curve.getLength(),count=Math.max(2,Math.min(180,Math.ceil(len/.85))),ar=Math.min(.43,mouth(a,id)/Math.max(1,flat(a.p,a.q))),br=Math.min(.43,mouth(b,id)/Math.max(1,flat(b.p,b.q))),A=laneBorderWidths(a,ad,1-ar,ai),B=laneBorderWidths(b,bd,br,bi),samples=[];
 for(let i=0;i<=count;i++){let t=i/count,p=curve.getPointAt(t),d=curve.getTangentAt(t).setY(0).normalize(),normal=new T.Vector3(-d.z,0,d.x),left=T.MathUtils.lerp(A.left,B.left,t),right=T.MathUtils.lerp(A.right,B.right,t);samples.push({p,d,left,right,l:p.clone().addScaledVector(normal,-left),r:p.clone().addScaledVector(normal,right)});}return samples;
}
// Intersection markings: real lane extensions may cross when different signal phases use them.
function junctionGuides(id){
 dashJunctionGuides.delete(id);const onRing=ringSet.has(id);if(internalMotorway(id)&&!freewayRampNodes.has(id))return;let {arms,corners}=junctionShape(id);if(arms.length<2&&!onRing)return;
 const marks=[],grid=new Map(),cell=.9,multi=onRing||arms.length>2;
 function inside(p){let yy=onRing?null:junctionHeightAt(id,p.x,p.z);if(yy!==null&&Number.isFinite(yy))p.y=yy;return roadFootprint(p.x,p.z,p.y,-.05);}
 // Suppress only geometrically overlapping parallel strokes, never intersecting movements.
 function duplicate(a,b){
  let dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);if(len<.001)return true;
  let ux=dx/len,uz=dz/len,mx=(a.x+b.x)/2,mz=(a.z+b.z)/2,ix=Math.floor(mx/cell),iz=Math.floor(mz/cell);
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)for(let k of grid.get((ix+i)+','+(iz+j))||[]){
   if(Math.abs(ux*k.ux+uz*k.uz)<.985)continue;
   let along=(mx-k.mx)*k.ux+(mz-k.mz)*k.uz,side=Math.abs((mx-k.mx)*k.uz-(mz-k.mz)*k.ux);
   if(side<.23&&Math.abs(along)<(len+k.len)*.5-.05)return true;
  }
  let key=ix+','+iz;if(!grid.has(key))grid.set(key,[]);grid.get(key).push({mx,mz,ux,uz,len});return false;
 }
 function add(points,solid,color=white){
  if(points.length<2)return;let pieces=[],travel=0;
  for(let i=1;i<points.length;i++){
   let a=points[i-1],b=points[i],len=flat(a,b);if(len<.001)continue;
   let d=b.clone().sub(a).setY(0).normalize(),n=new T.Vector3(-d.z,0,d.x),mid=a.clone().lerp(b,.5);
   if(!inside(a)||!inside(mid)||!inside(b)||multi&&duplicate(a,b)){travel+=len;continue;}
   let offset=0;while(offset<len-.00001){let period=multi?4.0:9,ink=multi?1.65:4.5,phase=(travel+offset)%period,paint=solid||phase<ink,step=solid?len-offset:Math.min(len-offset,Math.max(.00001,(paint?ink:period)-phase));
    if(paint){let p=a.clone().lerp(b,offset/len),q=a.clone().lerp(b,(offset+step)/len),verts=[];for(let pos of [p,q])for(let side of [-1,1]){let v=pos.clone().addScaledVector(n,(multi?.13:.10)*side);verts.push(v.x,v.y+.25,v.z);}batchRoad(verts,[0,2,1,1,2,3],color);pieces.push([p,q]);}offset+=step;
   }travel+=len;
  }if(pieces.length)marks.push({points,solid,color,pieces});
 }
 function connect(a,b,oa,ob,solid,color){let A=a.center.clone().addScaledVector(a.n,oa),B=b.center.clone().addScaledVector(b.n,ob),reach=Math.min(A.distanceTo(B)*.38,mouth(a.e,id)*.85,mouth(b.e,id)*.85);let c=new T.CubicBezierCurve3(A,A.clone().addScaledVector(a.d,-reach),B.clone().addScaledVector(b.d,-reach),B);add(c.getSpacedPoints(Math.max(3,Math.ceil(c.getLength()/.65))),solid,color);}
 if(freewayRampNodes.has(id)){let [a,b]=arms.filter(a=>a.e.high);if(a&&b){for(let off of metroCenterMarkOffsets493(a.e))connect(a,b,off,-off,metroCenterSolid495(a.e)&&metroCenterSolid495(b.e),white);let n=Math.min(a.e.lanes||1,b.e.lanes||1);for(let k=1;k<n;k++)for(let side of [-1,1])connect(a,b,side*a.w*k/a.e.lanes,-side*b.w*k/b.e.lanes,false,white);let ramp=arms.find(q=>q.e.ramp);if(ramp){for(let side of [-1,1]){let pa=a.center.clone().addScaledVector(a.n,side*(a.w-.45)),pb=b.center.clone().addScaledVector(b.n,-side*(b.w-.45));let onRampSide=pa.distanceTo(ramp.center)+pb.distanceTo(ramp.center)<a.center.distanceTo(ramp.center)+b.center.distanceTo(ramp.center);connect(a,b,side*(a.w-.45),-side*(b.w-.45),!onRampSide,white);}}}dashJunctionGuides.set(id,marks);return;}
 // Extend both painted boundaries of each legal lane, including the outer curb-side boundary of a through lane.
 function paintedBoundary(arm,dir,li,side){let e=arm.e,f=arm.t,t=dir===1?f:1-f,w=widthAt(e,f),off=laneOffset(e,li,f),bw=laneBorderWidths(e,dir,t,li),target=(dir===arm.dir?1:-1)*(off+(side==='l'?-bw.left:bw.right)),candidates=[-w/2+.45,w/2-.45];
  if(!e.flowDir&&!e.oneWay)candidates.push(...metroCenterMarkOffsets493(e));for(let k=1;k<(e.lanes||1);k++){if(e.flowDir)candidates.push(w*(.5-k/e.lanes));else if(!(e.transitLane&&k===e.lanes-1)){let v=metroLaneMarkOffset479(e,f,k);if(v<w/2-.5)candidates.push(v,-v);}}return candidates.reduce((best,v)=>Math.abs(v-target)<Math.abs(best-target)?v:best,candidates[0]);}
 function movementGuides(){let moves=[];for(let e of adj[id]){if(e.dirt||e.parking)continue;let dir=e.b===id?1:-1;if(e.oneWay&&dir!==1||e.flowDir&&dir!==e.flowDir)continue;let count=endLanes(e,id);for(let li=0;li<count;li++)for(let m of laneMoves(e,dir,id,li)){if(onRing&&!!e.oneWay===!!m.e.oneWay)continue;moves.push({e,dir,li,m});}}
  // Draw through movements first so coincident turn guides cannot suppress them.
  moves.sort((a,b)=>(a.m.turn!==0)-(b.m.turn!==0)||a.m.angle-b.m.angle);
  for(let {e,dir,li,m} of moves){let a=arms.find(v=>v.e===e),b=arms.find(v=>v.e===m.e);if(!onRing&&m.turn===0&&a&&b){for(let side of ['l','r'])connect(a,b,paintedBoundary(a,dir,li,side),paintedBoundary(b,m.dir,m.li,side),false,white);continue;}
   let samples=junctionLaneSamples(e,dir,li,m.e,m.dir,m.li,id);if(samples.length<2)continue;for(let side of ['l','r']){let pts=samples.map(v=>v[side]);if(!onRing&&a&&b){let start=a.center.clone().addScaledVector(a.n,paintedBoundary(a,dir,li,side)),end=b.center.clone().addScaledVector(b.n,paintedBoundary(b,m.dir,m.li,side)),deltaA=start.clone().sub(pts[0]),deltaB=end.clone().sub(pts[pts.length-1]);pts=pts.map((p,i)=>{let t=i/(pts.length-1),wa=Math.max(0,1-t*4),wb=Math.max(0,1-(1-t)*4);return p.clone().addScaledVector(deltaA,wa*wa).addScaledVector(deltaB,wb*wb);});}add(pts,false,white);}
  }
 }
 if(onRing){movementGuides();dashJunctionGuides.set(id,marks);return;}
 // Solid edge markings follow the curb; internal movement markings are dashed.
 for(let {a,b,pts} of corners){
  if(pts.length<2)continue;
  const points=pts.map((p,i)=>{
   if(i===0)return a.left.clone().addScaledVector(a.n,-.45);
   if(i===pts.length-1)return b.right.clone().addScaledVector(b.n,.45);
   let d=pts[i+1].clone().sub(pts[i-1]).setY(0).normalize(),n=new T.Vector3(-d.z,0,d.x);
   let q=p.clone().addScaledVector(n,.45),r=p.clone().addScaledVector(n,-.45);
   let iq=roadFootprint(q.x,q.z,q.y,-.08),ir=roadFootprint(r.x,r.z,r.y,-.08);
   if(iq!==ir)return iq?q:r;
   return q.distanceToSquared(nodes[id])<r.distanceToSquared(nodes[id])?q:r;
  });add(points,true,white);
 }
 if(multi)movementGuides();
 // Keep same-direction lane markings on ordinary two-arm bends.
 if(!multi){let [a,b]=arms;let ca=metroCenterMarkOffsets493(a.e),cb=metroCenterMarkOffsets493(b.e);if(ca.length&&cb.length){if(ca.length===2&&cb.length===2){for(let off of ca)connect(a,b,off,-off,a.e.high&&b.e.high,white);}else connect(a,b,0,0,a.e.high&&b.e.high&&metroCenterSolid495(a.e)&&metroCenterSolid495(b.e),white);}
  if(!a.e.flowDir&&!b.e.flowDir){let n=Math.min(endLanes(a.e,id),endLanes(b.e,id));for(let k=1;k<n;k++)for(let side of [-1,1])connect(a,b,side*a.w*k/endLanes(a.e,id),-side*b.w*k/endLanes(b.e,id),false,white);}
  else if(a.e.flowDir&&b.e.flowDir){let n=Math.min(endLanes(a.e,id),endLanes(b.e,id));for(let k=1;k<n;k++)connect(a,b,a.w*(1-2*k/endLanes(a.e,id)),-b.w*(1-2*k/endLanes(b.e,id)),false,white);}
 }
 dashJunctionGuides.set(id,marks);
}
// Preserve the full carriageway at fuel access junctions, including the trimmed road mouths.
function metroFuelSidewalkConflict524(p){
 if(!footprintGrid)initFootprintGrid();
 for(const e of spatialAt(footprintGrid,p[0],p[2])){
  if(e.high||e.ramp||e.dirt)continue;
  const dx=e.q.x-e.p.x,dz=e.q.z-e.p.z,l=Math.hypot(dx,dz);
  if(l<.01)continue;
  const raw=((p[0]-e.p.x)*dx+(p[2]-e.p.z)*dz)/(l*l);
  if(raw<0||raw>1)continue;
  const nearA=raw*l<mouth(e,e.a)+e.w+5&&adj[e.a].some(k=>k.metroFuel504);
  const nearB=(1-raw)*l<mouth(e,e.b)+e.w+5&&adj[e.b].some(k=>k.metroFuel504);
  if(!nearA&&!nearB)continue;
  if(Math.abs(p[1]-roadDeckY(e,raw))>1.25)continue;
  const lateral=(dx*(p[2]-e.p.z)-dz*(p[0]-e.p.x))/l;
  if(Math.abs(lateral)<widthAt(e,raw)/2+bayExtent(e,raw,Math.sign(lateral))-.025)return true;
 }
 return false;
}
function safeSidewalk(v,ix,c){let out=[],verts=[];const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],inside=p=>roadFootprint(p[0],p[2],p[1],-.035)||metroFuelSidewalkConflict524(p);function emit(a,b,d,depth){let ab=mid(a,b),bd=mid(b,d),da=mid(d,a),center=[(a[0]+b[0]+d[0])/3,(a[1]+b[1]+d[1])/3,(a[2]+b[2]+d[2])/3],n=[a,b,d,ab,bd,da,center].filter(inside).length;if(!n){let i=verts.length/3;verts.push(...a,...b,...d);out.push(i,i+1,i+2);return;}if(n===7||depth>=5)return;emit(a,ab,da,depth+1);emit(ab,b,bd,depth+1);emit(da,bd,d,depth+1);emit(ab,bd,da,depth+1);}for(let k=0;k<ix.length;k+=3)emit(v.slice(ix[k]*3,ix[k]*3+3),v.slice(ix[k+1]*3,ix[k+1]*3+3),v.slice(ix[k+2]*3,ix[k+2]*3+3),0);if(out.length)batchRoad(verts,out,c);}
function mergeJunction(id){if(freewayRampNodes.has(id)||motorwayJoins.has(id))return true;let es=adj[id].filter(e=>!e.dirt&&!e.parking);if(es.length!==3||es.some(e=>e.high||e.ramp)||es.filter(e=>e.flowDir).length!==2)return false;let ds=es.map(e=>(e.a===id?e.q:e.p).clone().sub(nodes[id]).setY(0).normalize());return ds.some((d,i)=>ds.some((q,j)=>j>i&&d.dot(q)>.55));}
 function freewayMovement(e,dir,id,k){if(!freewayRampNodes.has(id))return true;let d=lane(e,dir,1).d,v=lane(k.e,k.dir,0).d;if(e.ramp){let m=e.mergeHeading||d;return k.e.high&&e.ramp==='entry'&&m.x*v.x+m.z*v.z>.70;}if(k.e.ramp){let m=k.e.mergeHeading||v;return e.high&&k.e.ramp==='exit'&&m.x*d.x+m.z*d.z>.70;}return e.high&&k.e.high&&d.dot(v)>.65;}
// Sidewalks use a single fixed-width ribbon at each outer road boundary.
function walkWidth(e){if(e.parking)return 2.35;if(e.metroFuel504)return 2.1;return e.roadClass==='scenic'||e.roadClass==='keys'?1.35:e.roadClass==='residential'?1.9:e.roadClass==='boulevard'?3.15:2.35;}
function walkEdge(e,t,side,offset=0){if(e.high||e.ramp){let bounds=motorwayBounds(e,t);return motorwayPoint(e,t,bounds[side<0?0:1]+side*offset);}let d=e.q.clone().sub(e.p).setY(0).normalize(),p=e.p.clone().lerp(e.q,t);p.y=roadDeckY(e,t);return p.addScaledVector(new T.Vector3(-d.z,0,d.x),side*(widthAt(e,t)/2+bayExtent(e,t,side)+offset));}
function sidewalkRibbon(points,widths){let v=[],ix=[],cv=[],ci=[],bevel=[],bi=[];for(let i=0;i<points.length;i++){let p=points[i],w=widths[i],q=w.clone().sub(p).setY(0),n=q.clone().normalize(),inner=p.clone().addScaledVector(n,.075),outer=p.clone().addScaledVector(q,1);v.push(inner.x,inner.y+.29,inner.z,outer.x,outer.y+.29,outer.z);cv.push(inner.x,inner.y+.15,inner.z,inner.x,inner.y+.265,inner.z);let lip=inner.clone().addScaledVector(n,.055);bevel.push(inner.x,inner.y+.265,inner.z,lip.x,lip.y+.296,lip.z);if(i){let j=i*2;ix.push(j-2,j,j-1,j-1,j,j+1);ci.push(j-2,j-1,j,j-1,j+1,j);bi.push(j-2,j,j-1,j-1,j,j+1);}}safeSidewalk(v,ix,0xbfc3c4);safeSidewalk(cv,ci,0xe3e1da);safeSidewalk(bevel,bi,0xe3e1da);}
function motorwayAmenity(e){return !!(e.high||e.ramp||e.motorwayConnector||e.motorwayApproach||e.snowClimb||e.bridge||e.metroRaised420);}
function amenityPoint(e,t,side,offset=0){return e.high||e.ramp?motorwayPoint(e,t,motorwayBounds(e,t)[side<0?0:1]+side*offset):walkEdge(e,t,side,offset);}
function amenityRange(e){return e.high||e.ramp?motorwayRange(e):[pavementStart(e),pavementEnd(e)];}
function amenityOpening(e,t,side){
 let l=flat(e.p,e.q);for(let id of [e.a,e.b]){
 let distance=(id===e.a?t:1-t)*l;if(distance>Math.min(76,l*.5))continue;
 if(!freewayRampNodes.has(id)&&!e.motorwayApproach)continue;
 let p=amenityPoint(e,t,side,1.05),q=amenityPoint(e,t,side,2.45);
 if(roadFootprint(p.x,p.z,p.y,.12)||roadFootprint(q.x,q.z,q.y,.12))return true;
 }return false;
}
const dashBarrierSegments=[];const highway307Stats={edges:0,corners:0,seams:0,medianRuns:0,reflectors:0};function roadsideBarrier(points){
 if(points.length<2)return;
 for(let i=1;i<points.length;i++){let a=points[i-1],b=points[i];dashBarrierSegments.push({x:(a.x+b.x)/2,z:(a.z+b.z)/2,a,b});}
 let rail=[],ix=[],posts=[],pi=[];
 const profile=[[-.065,.70],[-.115,.76],[-.055,.82],[-.115,.89],[-.065,.96],[.035,.96],[.085,.89],[.025,.82],[.085,.76],[.035,.70]],N=profile.length;
 for(let i=0;i<points.length;i++){
 let p=points[i],d=points[Math.min(i+1,points.length-1)].clone().sub(points[Math.max(0,i-1)]).setY(0).normalize(),normal=new T.Vector3(-d.z,0,d.x);
 for(let [off,h] of profile){let q=p.clone().addScaledVector(normal,off);rail.push(q.x,p.y+h,q.z);}
 if(i)for(let j=0;j<N;j++){let a=(i-1)*N+j,b=(i-1)*N+(j+1)%N,c=i*N+j,e=i*N+(j+1)%N;ix.push(a,c,b,b,c,e);}
 if(i%3===0||i===points.length-1){let j=posts.length/3;for(let h of [.29,1.04])for(let [u,v] of [[-.08,-.075],[.08,-.075],[.08,.075],[-.08,.075]]){let q=p.clone().addScaledVector(d,u).addScaledVector(normal,v);posts.push(q.x,p.y+h,q.z);}for(let f=0;f<4;f++){let a=j+f,b=j+(f+1)%4;pi.push(a,b,a+4,b,b+4,a+4);}pi.push(j+4,j+5,j+6,j+4,j+6,j+7);}
 }
 if(ix.length)batchRoad(rail,ix,0x9da5a8);if(pi.length)batchRoad(posts,pi,0x626a70);
}
function clearMotorwayFurniture(p){return !roadFootprint(p.x,p.z,p.y,.08);}
function highway307Ribbon(inner,outer){
 if(inner.length<2||inner.length!==outer.length)return;let v=[],ix=[],curb=[],ci=[],drain=[],di=[];
 for(let i=0;i<inner.length;i++){let p=inner[i],q=outer[i],d=q.clone().sub(p).setY(0).normalize(),a=p.clone().addScaledVector(d,.10),b=p.clone().addScaledVector(d,.34);
 for(let o of [p,q])v.push(o.x,o.y+.28,o.z);
 curb.push(p.x,p.y+.15,p.z,p.x,p.y+.28,p.z);
 for(let o of [a,b])drain.push(o.x,o.y+.286,o.z);
 if(i){let k=i*2;ix.push(k-2,k,k-1,k-1,k,k+1);ci.push(k-2,k-1,k,k-1,k+1,k);di.push(k-2,k,k-1,k-1,k,k+1);}}
 batchRoad(v,ix,0xbfc3c4);batchRoad(curb,ci,0xe3e1da);batchRoad(drain,di,0x747b7d);
}
function highway307Reflectors(points){let distance=0,next=8,verts=[],indices=[];for(let i=1;i<points.length;i++){let a=points[i-1],b=points[i],l=flat(a,b);if(l<.001)continue;let d=b.clone().sub(a).setY(0).normalize(),n=new T.Vector3(-d.z,0,d.x);while(next<=distance+l){let p=a.clone().lerp(b,(next-distance)/l),k=verts.length/3;for(let sign of [-1,1]){let q=p.clone().addScaledVector(d,sign*.13).addScaledVector(n,.082);verts.push(q.x,q.y+.88,q.z,q.x,q.y+.99,q.z);}indices.push(k,k+2,k+1,k+1,k+2,k+3);next+=16;highway307Stats.reflectors++;}distance+=l;}if(indices.length)batchRoad(verts,indices,0xf4f1d5);}
function highway307Run(inside,outside,fence){if(inside.length<2)return;highway307Ribbon(inside,outside);roadsideBarrier(fence);highway307Reflectors(fence);}

/* Use the actual road mouth cross sections for both edge ribbons and their corner joins. */
function highway309Width(e){return motorwayAmenity(e)||e.bridge?2.6:walkWidth(e);}
function highway309Section(e,t,side){
 let w=highway309Width(e);return {p:walkEdge(e,t,side,.18),q:walkEdge(e,t,side,w),f:walkEdge(e,t,side,Math.max(.72,w-.18))};
}
function highway309Clear(s){for(let t of [.28,.56,.86]){let m=s.p.clone().lerp(s.q,t);if(roadFootprint(m.x,m.z,m.y,.025))return false;}return true;}
function highway309Joinable(a,b){for(let t of [.25,.5,.75])for(let across of [.12,.5,.88]){let m=a.p.clone().lerp(b.p,t).lerp(a.q.clone().lerp(b.q,t),across);if(roadFootprint(m.x,m.z,m.y,.025))return false;}return true;}
function highway309Emit(samples,rail=true,continuous=false){if(continuous){highway307Ribbon(samples.map(s=>s.p),samples.map(s=>s.q));if(rail){const fence=samples.map(s=>s.f);roadsideBarrier(fence);highway307Reflectors(fence);}return;}samples=samples.map(s=>{if(highway309Clear(s))return s;const n=s.q.clone().sub(s.p).setY(0).normalize();for(let d of [.35,.7,1.05,1.4]){const t={p:s.p.clone().addScaledVector(n,d),q:s.q.clone().addScaledVector(n,d),f:s.f.clone().addScaledVector(n,d)};if(highway309Clear(t))return t;}return s;});let inside=[],outside=[],fence=[],last=null;function flushWalk(){if(inside.length>1)highway307Ribbon(inside,outside);inside=[];outside=[];last=null;}function flushRail(){if(fence.length>1){roadsideBarrier(fence);highway307Reflectors(fence);}fence=[];}
 for(let sample of samples){if(!highway309Clear(sample)){flushWalk();}else{if(last&&!highway309Joinable(last,sample))flushWalk();inside.push(sample.p);outside.push(sample.q);last=sample;}if(rail){if(!clearMotorwayFurniture(sample.f)){flushRail();continue;}if(fence.length&&[.25,.5,.75].some(t=>!clearMotorwayFurniture(fence.at(-1).clone().lerp(sample.f,t))))flushRail();fence.push(sample.f);}}flushWalk();flushRail();}
function buildMotorwayAmenities(e,range=null,median=true){
 let [a,b]=range||amenityRange(e);if(b<=a)return;highway307Stats.edges++;let l=flat(e.p,e.q),count=Math.max(2,Math.ceil((b-a)*l/.9));
 for(let side of [-1,1]){let samples=[];for(let i=0;i<=count;i++)samples.push(highway309Section(e,a+(b-a)*i/count,side));highway309Emit(samples,true,e.bridge||e.metroRaised420||(!e.ramp&&[e.a,e.b].every(id=>internalMotorway(id))));}
 if(median&&e.high&&!e.ramp&&!e.oneWay&&!e.flowDir){let lo=internalMotorway(e.a)?0:a+Math.min(.07,9/l),hi=internalMotorway(e.b)?1:b-Math.min(.07,9/l);if(hi>lo){let pts=[],steps=Math.max(2,Math.ceil((hi-lo)*l/3));for(let i=0;i<=steps;i++)pts.push(motorwayPoint(e,lo+(hi-lo)*i/steps,0));roadsideBarrier(pts);highway307Reflectors(pts);highway307Stats.medianRuns++;}}
}
function highway307Corner(id){
 let arms=adj[id]||[];if(arms.length<2||ringSet.has(id)||!arms.some(motorwayAmenity))return;
 if(internalMotorway(id)){
 let hs=arms.filter(e=>e.high);if(hs.length===2){let [a,b]=hs,ta=a.a===id?0:1,tb=b.a===id?0:1;
 for(let sa of [-1,1]){let A=highway309Section(a,ta,sa),opts=[-1,1].map(sb=>highway309Section(b,tb,sb)).sort((x,y)=>A.f.distanceTo(x.f)-A.f.distanceTo(y.f)),B=opts[0],len=A.f.distanceTo(B.f);
 if(len<.025||len>Math.max(22,a.w,b.w))continue;let samples=[],n=Math.max(2,Math.ceil(len/.6));for(let i=0;i<=n;i++){let t=i/n;samples.push({p:A.p.clone().lerp(B.p,t),q:A.q.clone().lerp(B.q,t),f:A.f.clone().lerp(B.f,t)});}highway309Emit(samples,true);highway307Stats.seams++;}}return;
 }
 let shape=junctionShape(id);
 for(let {a,b,pts} of shape.corners){
 let rail=motorwayAmenity(a.e)||motorwayAmenity(b.e);
 // Every corner gets a walkway, including the local/local corner of a mixed junction.
 let A=highway309Section(a.e,a.t,a.dir),B=highway309Section(b.e,b.t,-b.dir);
 let samples=[];for(let i=0;i<pts.length;i++){
 let p=pts[i],t=i/Math.max(1,pts.length-1),d=pts[Math.min(i+1,pts.length-1)].clone().sub(pts[Math.max(0,i-1)]).setY(0).normalize(),normal=new T.Vector3(d.z,0,-d.x);
 let expected=A.q.clone().sub(A.p).lerp(B.q.clone().sub(B.p),t).setY(0);
 let test=p.clone().addScaledVector(normal,.85),other=p.clone().addScaledVector(normal,-.85),pos=roadFootprint(test.x,test.z,test.y,.015),neg=roadFootprint(other.x,other.z,other.y,.015);
 if(pos&&!neg||pos===neg&&normal.dot(expected)<0)normal.negate();
 let w=T.MathUtils.lerp(highway309Width(a.e),highway309Width(b.e),smooth(t));
 let sample={p:p.clone().addScaledVector(normal,.18),q:p.clone().addScaledVector(normal,w),f:p.clone().addScaledVector(normal,w-.18)};
 // Exact endpoints: the road and corner share the same vertices, not approximate normals.
 if(i===0)sample=A;else if(i===pts.length-1)sample=B;
 samples.push(sample);}
 highway309Emit(samples,rail);highway307Stats.corners++;
 }
}

function buildSidewalk(e){if(e.parking&&(e.a===parkingEnd||e.b===parkingEnd))return;if(e.skiTunnel){if(e.high){let [a,b]=amenityRange(e),portal=Math.min(.045,12/Math.max(1,flat(e.p,e.q)));if(portal>a)buildMotorwayAmenities(e,[a,Math.min(b,portal)],false);if(b>1-portal)buildMotorwayAmenities(e,[Math.max(a,1-portal),b],false);}return;}if(motorwayAmenity(e)){buildMotorwayAmenities(e);return;}if(e.oneWay&&ringSet.has(e.a)&&ringSet.has(e.b))return;let l=flat(e.p,e.q);if(l<.01)return;let a=Math.max(0,(mouth(e,e.a)-.35)/l),b=Math.min(1,1-(mouth(e,e.b)-.35)/l);if(e.parking&&e.b===entrance)b=1;if(e.parking&&e.a===entrance)a=0;if(b<=a)return;for(let side of [-1,1]){let p=[],q=[],steps=Math.max(1,Math.ceil((b-a)*l/.95));for(let i=0;i<=steps;i++){let t=T.MathUtils.lerp(a,b,i/steps);p.push(walkEdge(e,t,side));q.push(walkEdge(e,t,side,walkWidth(e)));}sidewalkRibbon(p,q);}}
function curbCorners(id){if(id===entrance||id===parkingEnd||ringSet.has(id))return;if(adj[id].some(motorwayAmenity)){highway307Corner(id);return;}if(internalMotorway(id))return;for(let {a,b,pts} of junctionShape(id).corners){const wa=a.e.bridge?2.6:walkWidth(a.e),wb=b.e.bridge?2.6:walkWidth(b.e);let outer=[];for(let i=0;i<pts.length;i++){let p=pts[i],d=pts[Math.min(i+1,pts.length-1)].clone().sub(pts[Math.max(0,i-1)]).setY(0).normalize(),n=new T.Vector3(d.z,0,-d.x);if(i===0)n=a.n.clone();if(i===pts.length-1)n=b.n.clone().negate();let q=p.clone().addScaledVector(n,1.4),other=p.clone().addScaledVector(n,-1.4);if(roadFootprint(q.x,q.z,q.y,.08)&&!roadFootprint(other.x,other.z,other.y,.08))n.negate();let t=i/Math.max(1,pts.length-1);outer.push(p.clone().addScaledVector(n,T.MathUtils.lerp(wa,wb,smooth(t))));}if(pts.length>1){pts=pts.slice();pts[0]=walkEdge(a.e,a.t,a.dir);pts[pts.length-1]=walkEdge(b.e,b.t,-b.dir);outer[0]=walkEdge(a.e,a.t,a.dir,wa);outer[outer.length-1]=walkEdge(b.e,b.t,-b.dir,wb);}sidewalkRibbon(pts,outer);if(adj[id].length>=2&&motorwayAmenity(a.e)&&motorwayAmenity(b.e)&&!freewayRampNodes.has(id)){let run=[];for(let p of outer){if(roadFootprint(p.x,p.z,p.y,.4)){roadsideBarrier(run);run=[];}else run.push(p);}roadsideBarrier(run);}}}
function laneOffset(e,index=0,t=.5){let n=e.lanes||1,w=widthAt(e,t),lw=e.flowDir?e.w/n:e.w/(2*n);return e.oneWay?0:e.widthProfiles?Math.min(w/2-lw/2,Math.max(lw/2,(n-Math.min(n-1,index)-.5)*lw)):e.w/2-(Math.min(n-1,index)+.5)*lw;}
function roadPaintArrow(e,t,dir,index=0,turn=0){
 let q=lane(e,dir,dir===1?t:1-t,index),d=q.d.clone().setY(0).normalize(),n=new T.Vector3(-d.z,0,d.x),p=q.p,turns=Array.isArray(turn)?turn:[turn],bounds=laneBorderWidths(e,dir,dir===1?t:1-t,index),arrowScale=Math.min(1,Math.max(.22,(Math.min(bounds.left,bounds.right)-.18)/2.7));if(!turns.length)return;if(t*flat(e.p,e.q)<3.5||(1-t)*flat(e.p,e.q)<3.5)return;
 function polygon(points,indices){let v=[];for(let [u,w] of points){let q=p.clone().addScaledVector(n,u*arrowScale).addScaledVector(d,w);q.y=surfaceY(q.x,q.z,e);if(!roadFootprint(q.x,q.z,q.y,-.35))return;v.push(q.x,q.y+.25,q.z);}batchRoad(v,indices,white);}
 function shaft(ax,ay,bx,by){let dx=bx-ax,dy=by-ay,l=Math.hypot(dx,dy),nx=-dy/l*.19,ny=dx/l*.19;polygon([[ax+nx,ay+ny],[ax-nx,ay-ny],[bx+nx,by+ny],[bx-nx,by-ny]],[0,1,2,1,3,2]);}
 function head(x,y,dx,dy){let l=Math.hypot(dx,dy);dx/=l;dy/=l;polygon([[x,y],[x-dx*1.15-dy*.65,y-dy*1.15+dx*.65],[x-dx*1.15+dy*.65,y-dy*1.15-dx*.65]],[0,1,2]);}
 shaft(0,-2.4,0,.15);
 if(turns.includes(0)){shaft(0,0,0,2.1);head(0,2.8,0,1);}
 for(let k of [-1,1])if(turns.includes(k)){shaft(0,-.15,0,.55);shaft(0,.55,k*.45,1.05);shaft(k*.45,1.05,k*1.65,1.05);head(k*2.35,1.05,k,0);}
}
function laneTurn(e,id,index){let dir=e.b===id?1:-1;let incoming=e.q.clone().sub(e.p).setY(0).normalize().multiplyScalar(dir),n=endLanes(e,id),turns=[];for(let other of adj[id]){if(other===e||other.dirt||other.parking)continue;let out=other.a===id?1:-1;if(other.oneWay&&out!==1||other.flowDir&&other.flowDir!==out)continue;let d=other.q.clone().sub(other.p).setY(0).normalize().multiplyScalar(out),angle=incoming.angleTo(d),turn=angle<.48?0:incoming.clone().cross(d).y<0?1:-1;if(turn===0||n===1||turn===1&&index===0||turn===-1&&index===n-1||adj[id].length===2)turns.push(turn);}return turns.length?[...new Set(turns)]:[0];}
await boot('Building road surfaces…');
for(const e of edges){let l=flat(e.p,e.q);if(!Number.isFinite(l)||l<.01)continue;if(e.parking&&(e.a===parkingEnd||e.b===parkingEnd))continue;if(e.high||e.ramp){buildMotorwaySurface(e);continue;}let a=pavementStart(e),b=e.parking&&e.b===entrance?1:pavementEnd(e);strip(e,0,e.w,e.cloudStreet?0x8195ab:e.dirt?0x96744e:0x42474d,.15,e.dirt||(e.oneWay&&!e.metroFuel504)||ringSet.has(e.a)?0:Math.max(0,a-.55/l),e.dirt||(e.oneWay&&!e.metroFuel504)||ringSet.has(e.b)?1:Math.min(1,b+.55/l));if(e.auxiliary&&b>a){let normal=e.q.clone().sub(e.p).setY(0).normalize();normal.set(-normal.z,0,normal.x);for(let side of [-1,1]){let v=[],ix=[],steps=Math.max(2,Math.ceil((b-a)*l/2));for(let i=0;i<=steps;i++){let t=a+(b-a)*i/steps,p=e.p.clone().lerp(e.q,t),w=widthAt(e,t)/2,ext=auxiliaryExtent(e,t,side);for(let off of [w-.2,w+ext]){let q=p.clone().addScaledVector(normal,side*off);v.push(q.x,q.y+.15,q.z);}if(i){let j=i*2;ix.push(j-2,j,j-1,j-1,j,j+1);}}batchRoad(v,ix,0x42474d);}}}
for(let i=0;i<nodes.length;i++){if(adj[i].length<2||ringSet.has(i)||goldenThroughNode(i)||i===entrance||i===parkingEnd)continue;joint(i,Math.max(...adj[i].map(e=>e.w))/2,adj[i].every(e=>e.cloudStreet)?0x8195ab:0x42474d,.16);}for(let id of freewayRampNodes)buildMotorwayMergeDeck(id);
// Structural bridge deck, pedestrian/maintenance paths and barriers.
function buildBridgeStructure(e){
 if(!e.bridge)return;
 let hw=e.high||e.ramp,[a,b]=hw?motorwayRange(e):[pavementStart(e),pavementEnd(e)],l=flat(e.p,e.q);if(l<1||b<=a)return;
 let d=e.q.clone().sub(e.p).setY(0).normalize(),normal=new T.Vector3(-d.z,0,d.x),walk=2.6,n=Math.max(2,Math.ceil((b-a)*l/4));
 const center=t=>{let p=hw?motorwayCenter(e,t):e.p.clone().lerp(e.q,t);p.y=roadDeckY(e,t);return p;};
 const at=(t,s,o,h)=>{let w=hw?motorwayBounds(e,t)[s<0?0:1]:s*(widthAt(e,t)/2+bayExtent(e,t,s));let p=hw?motorwayPoint(e,t,w+s*o):center(t).addScaledVector(normal,w+s*o);p.y+=h;return p;};
 function ribbon(A,B,color){let v=[],ix=[];for(let i=0;i<=n;i++){let t=a+(b-a)*i/n;for(let p of [A(t),B(t)])v.push(p.x,p.y,p.z);if(i){let j=i*2;ix.push(j-2,j,j-1,j-1,j,j+1);}}batchRoad(v,ix,color);}
 ribbon(t=>at(t,1,walk+.18,-1.35),t=>at(t,-1,walk+.18,-1.35),0x747a80);for(let side of [-1,1])ribbon(t=>at(t,side,walk+.12,-1.25),t=>at(t,side,walk+.12,-.95),0x8c9294);
 for(let s of [-1,1]){if(motorwayAmenity(e)){continue;}ribbon(t=>at(t,s,0,.31),t=>at(t,s,walk+.18,.31),0xbfc3c4);
  ribbon(t=>at(t,s,0,.15),t=>at(t,s,0,.31),0xe3e1da);
  ribbon(t=>at(t,s,walk+.18,.31),t=>at(t,s,walk+.18,-1.35),0x858b90);
  ribbon(t=>at(t,s,.12,.16),t=>at(t,s,.12,.92),0x9ca1a4);
  ribbon(t=>at(t,s,.12,.92),t=>at(t,s,.46,.92),0xb9bdbe);
  ribbon(t=>at(t,s,.46,.92),t=>at(t,s,.46,.31),0x92989c);
  for(let h of [.65,1.45]){ribbon(t=>at(t,s,walk-.13,h),t=>at(t,s,walk-.13,h+.095),0x606d75);ribbon(t=>at(t,s,walk-.20,h+.095),t=>at(t,s,walk-.06,h+.095),0x9ea9ae);}
  let count=Math.max(1,Math.ceil((b-a)*l/2.8));for(let i=0;i<=count;i++){let t=a+(b-a)*i/count,p=at(t,s,walk-.13,.31),u=p.clone().addScaledVector(d,-.075),v=p.clone().addScaledVector(d,.075);batchRoad([u.x,u.y,u.z,v.x,v.y,v.z,u.x,u.y+1.24,u.z,v.x,v.y+1.24,v.z],[0,2,1,1,2,3],0x626f77);}
 }
 let span=(b-a)*l,count=Math.max(1,Math.ceil(span/24)),used=[];
 for(let i=1;i<=count;i++){let nominal=a+(b-a)*i/(count+1),chosen=null;
  for(let shift of [0,5,-5,10,-10,15,-15,20,-20]){let t=nominal+shift/l;if(t<=a+.03||t>=b-.03||used.some(u=>Math.abs(t-u)*l<12))continue;let p=center(t),floor=terrainMeshHeight(p.x,p.z),height=p.y-floor-1.35;if(height<2)continue;if(edges.some(k=>k!==e&&dist(p.x,p.z,k).d<k.w/2+5&&surfaceY(p.x,p.z,k)<p.y-2&&surfaceY(p.x,p.z,k)>floor-2))continue;chosen={t,p,floor,height};break;}
  if(!chosen){for(let side of [-1,1]){let p=center(nominal).addScaledVector(normal,side*(e.w/2+1.6)),floor=terrainMeshHeight(p.x,p.z),height=p.y-floor-1.35;if(height<2||!Number.isFinite(height)||edges.some(k=>k!==e&&dist(p.x,p.z,k).d<k.w/2+2&&surfaceY(p.x,p.z,k)<p.y-2&&surfaceY(p.x,p.z,k)>floor-2))continue;let pier=box(2.8,height,3.8,0x93989d,p.x,floor+height/2,p.z);pier.rotation.y=Math.atan2(d.x,d.z);}continue;}let {t,p,floor,height}=chosen;used.push(t);let pier=box(3.6,height,4.8,0x93989d,p.x,floor+height/2,p.z);pier.rotation.y=Math.atan2(d.x,d.z);let collar=box(4.0,.32,5.15,0xa4a5a1,p.x,p.y-1.95,p.z);collar.rotation.y=pier.rotation.y;let footing=box(4.25,.45,5.4,0x858b89,p.x,floor+.15,p.z);footing.rotation.y=pier.rotation.y;let cap=box(Math.min(e.w+walk*2,18),1.05,5.8,0xa5aaad,p.x,p.y-1.35,p.z);cap.rotation.y=Math.atan2(d.x,d.z);
 }
}
for(let e of edges)if(e.bridge)buildBridgeStructure(e);
const rainbowColors=[0xd76b7f,0xe6a26c,0xead487,0x86cfa5,0x78b6e9,0xa597d7];
for(let e of rainbowRoads){let a=pavementStart(e),b=pavementEnd(e),band=e.w/6;for(let i=0;i<6;i++)strip(e,(i-2.5)*band,band+.025,rainbowColors[i],.176,a,b);}

function buildSnowTunnel(e){
 const l=flat(e.p,e.q),a=Math.min(.045,12/Math.max(1,l)),b=1-a;if(b<=a)return;
 const d=e.q.clone().sub(e.p).setY(0).normalize(),n=new T.Vector3(-d.z,0,d.x),r=e.w/2+3.3,wall=5.5,arch=7.4;
 const at=(t,x,y)=>{let p=e.p.clone().lerp(e.q,t).addScaledVector(n,x);p.y=roadDeckY(e,Math.max(0,Math.min(1,t)))+y;return p;};
 let lightV=[],lightI=[];
 function surface(x0,y0,x1,y1,color,start=a,end=b){if(end<=start)return;let v=[],ix=[],steps=Math.max(1,Math.ceil(l*(end-start)/4));for(let i=0;i<=steps;i++){let t=start+(end-start)*i/steps;for(let p of [at(t,x0,y0),at(t,x1,y1)])v.push(p.x,p.y,p.z);if(i){let j=2*i;ix.push(j-2,j,j-1,j-1,j,j+1);}}if(color===0xfff4d8){let off=lightV.length/3;lightV.push(...v);lightI.push(...ix.map(i=>i+off));}else batchRoad(v,ix,color);}
 function panel(t,x0,y0,x1,y1,depth,color){let p=at(t,(x0+x1)/2,(y0+y1)/2);let o=box(Math.abs(x1-x0),Math.abs(y1-y0),depth,color,p.x,p.y,p.z);o.rotation.y=Math.atan2(d.x,d.z);return o;}
 function crossSection(t,R,H,W){let points=[[-R,.17],[-R,W]];for(let j=1;j<=32;j++){let theta=Math.PI-j*Math.PI/32;points.push([R*Math.cos(theta),W+H*Math.sin(theta)]);}points.push([R,.17]);return points;}
 // Continuous tunnel service-path railing, set on the outer wall side so the walking surface stays clear.
 for(let side of [-1,1]){
 surface(side*(r-.12),.65,side*(r-.12),.76,0x929da2);
 surface(side*(r-.12),1.05,side*(r-.12),1.16,0x929da2);
 for(let m=5;m<(b-a)*l-3;m+=8){let t=a+m/l;surface(side*(r-.15),.25,side*(r-.15),1.16,0x707c80,t,t+.12/l);}
 }
 // Matte segmented lining, light lower walls and a clean drainage channel behind the curb.
 for(let side of [-1,1]){
  surface(side*(e.w/2+.15),.22,side*(r-.15),.22,0xa4a7a4);
  surface(side*(e.w/2+.15),.15,side*(e.w/2+.15),.22,0xd3d5d0);
  surface(side*(r-.23),.235,side*(r-.52),.235,0x353b3f);
  surface(side*r,.15,side*r,wall,0xa3a4a0);
  surface(side*(r-.025),.25,side*(r-.025),3.1,0xe2e2da);surface(side*(r-.052),1.18,side*(r-.052),1.24,0xb6bab7);
  surface(side*(r-.045),2.85,side*(r-.045),3.00,0x63787d);
  surface(side*(r-.07),.45,side*(r-.07),.55,0x565d60);
  for(let m=4;m<(b-a)*l-2;m+=8){let t=a+m/l;
   surface(side*(r-.055),.29,side*(r-.055),2.8,0xb1b5b1,t,t+.045/l);
   surface(side*(e.w/2+.25),.24,side*(e.w/2+.65),.24,0xfff4d8,t,t+.28/l);
  }
 }
 for(let j=0;j<32;j++){let u=j*Math.PI/32,v=(j+1)*Math.PI/32;surface(r*Math.cos(u),wall+arch*Math.sin(u),r*Math.cos(v),wall+arch*Math.sin(v),j%4===0?0x9fa5a4:0xb6b9b5);}
 // Thin transverse expansion joints, not raised obstacles.
 for(let m=18;m<(b-a)*l-8;m+=18){let t=a+m/l;for(let j=0;j<20;j++){let u=j*Math.PI/20,v=(j+1)*Math.PI/20;surface((r-.025)*Math.cos(u),wall+(arch-.025)*Math.sin(u),(r-.025)*Math.cos(v),wall+(arch-.025)*Math.sin(v),0x828783,t,t+.045/l);}}
 // Thick portal rings with a flat headwall and flared retaining walls joining the mountain.
 for(let [t,dir] of [[a,-1],[b,1]]){
  let outer=crossSection(t,r+2.1,arch+1.65,wall+.3),inner=crossSection(t,r,arch,wall),verts=[],ix=[];
  for(let j=0;j<inner.length;j++){for(let q of [inner[j],outer[j]]){let p=at(t,q[0],q[1]);verts.push(p.x,p.y,p.z);}if(j){let k=j*2;ix.push(k-2,k,k-1,k-1,k,k+1);}}batchRoad(verts,ix,0xc1c3bd);
  let start=Math.max(0,t-5/l),end=Math.min(1,t+5/l);
  for(let j=0;j<32;j++){let u=j*Math.PI/32,v=(j+1)*Math.PI/32;surface((r+1.15)*Math.cos(u),wall+(arch+1)*Math.sin(u),(r+1.15)*Math.cos(v),wall+(arch+1)*Math.sin(v),0xa4a7a1,start,end);}
  for(let side of [-1,1]){surface(side*(r+1.15),.1,side*(r+1.15),wall+.1,0x9c9f99,start,end);
   let wing=at(t+dir*30/l,side*(r+10),0),base=at(t,side*(r+2.1),0),top=base.clone();top.y+=10.5;let endTop=wing.clone();endTop.y+=2.1;
   batchRoad([base.x,base.y,base.z,top.x,top.y,top.z,wing.x,wing.y,wing.z,endTop.x,endTop.y,endTop.z],[0,2,1,1,2,3],0x9d9f99);
   let cap=at(t,side*(r+3.2),wall+1.5);panel(t,side*(r+3.2)-.55,wall+.9,side*(r+3.2)+.55,wall+2.1,1.1,0x545b5e);
  }
 }
 // Two ceiling cable trays and bright luminaire rows, closer spacing at both portals.
 for(let side of [-1,1]){let xx=side*r*.48,yy=wall+arch*Math.sqrt(1-.48*.48)-.27;surface(xx-.20,yy,xx+.20,yy,0x555e62);surface(xx-.23,yy-.07,xx-.23,yy+.07,0x757d7e);
  for(let m=3;m<(b-a)*l-2;){let t=a+m/l,near=Math.min(m,(b-a)*l-m)<65,half=near?1.9:1.45;surface(xx-.43,yy-.06,xx+.43,yy-.06,0xfff4d8,t-half/l,t+half/l);m+=near?7:13;}
 }
 // Emergency signs and cabinets placed on the service walk, with illuminated green faces.
 for(let m=35;m<(b-a)*l-20;m+=65){let t=a+m/l;for(let side of [-1,1]){let p=at(t,side*(r-.32),1.25),cab=box(.30,1.25,1.0,0xb13a30,p.x,p.y,p.z);cab.rotation.y=Math.atan2(d.x,d.z);let q=at(t+.012,side*(r-.17),2.5),sign=box(.16,.64,1.4,0x1a8a60,q.x,q.y,q.z);sign.rotation.y=Math.atan2(d.x,d.z);sign.material=new T.MeshStandardMaterial({color:0x238d63,emissive:0x13754d,emissiveIntensity:.9,roughness:.5});}}
 // Ventilation fans attached to the roof, well clear of buses and trucks.
 for(let m of [50,Math.floor((b-a)*l/2),(b-a)*l-50]){if(m<20||m>(b-a)*l-20)continue;let t=a+m/l;
  for(let side of [-1,1]){let p=at(t,side*3.7,wall+arch-1.55),fan=new T.Mesh(new T.CylinderGeometry(.86,.86,3.5,18,1,true),M(0x8f989a));fan.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d);fan.position.copy(p);scene.add(fan);
   for(let dir of [-1,1]){let q=p.clone().addScaledVector(d,dir*1.72),disk=new T.Mesh(new T.CircleGeometry(.78,18),new T.MeshStandardMaterial({color:0x454b50,side:T.DoubleSide}));disk.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),d);disk.position.copy(q);scene.add(disk);}
  }
 }
 if(lightI.length){let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(lightV,3));g.setIndex(lightI);g.computeVertexNormals();scene.add(new T.Mesh(g,new T.MeshBasicMaterial({color:0xfff5e3,side:T.DoubleSide,toneMapped:false})));}
}
for(let e of snowTunnelEdges)buildSnowTunnel(e);
// Generate new lane markings from current road width.
// Connect road sides to the rendered ground without changing genuine bridges.
function fillRoadEdge(points){let v=[],ix=[];for(let i=0;i<points.length;i++){let p=points[i],bottom=Math.min(p.y+.10,skiMeshHeight(p.x,p.z)-.15);v.push(p.x,p.y+.14,p.z,p.x,bottom,p.z);if(i){let j=i*2;ix.push(j-2,j,j-1,j-1,j,j+1);}}if(ix.length)batchRoad(v,ix,0x797a70);}
function supportGroundRoads(){for(let e of edges){if(e.bridge||e.skiTunnel||e.cloudRoad)continue;if(e.high||e.ramp){let [a,b]=motorwayRange(e),steps=Math.max(2,Math.ceil(e.len*(b-a)/3));for(let side of [-1,1]){let pts=[];for(let i=0;i<=steps;i++){let t=a+(b-a)*i/steps;pts.push(motorwayPoint(e,t,motorwayBounds(e,t)[side===-1?0:1]));}fillRoadEdge(pts);}continue;}let l=flat(e.p,e.q);if(l<.01)continue;let a=e.dirt||(e.oneWay&&!e.metroFuel504)||ringSet.has(e.a)?0:mouth(e,e.a)/l,b=e.dirt||(e.oneWay&&!e.metroFuel504)||ringSet.has(e.b)?1:1-mouth(e,e.b)/l;if(b<=a)continue;let n=Math.max(2,Math.ceil((b-a)*l/3)),d=e.q.clone().sub(e.p).setY(0).normalize(),normal=new T.Vector3(-d.z,0,d.x);for(let side of [-1,1]){let pts=[];for(let i=0;i<=n;i++){let t=a+(b-a)*i/n,p=e.p.clone().lerp(e.q,t);p.y=roadDeckY(e,t);pts.push(p.addScaledVector(normal,side*(widthAt(e,t)/2+bayExtent(e,t,side))));}fillRoadEdge(pts);}}for(let id=0;id<nodes.length;id++){if(ringSet.has(id)||internalMotorway(id)||adj[id].some(e=>e.bridge)&&!adj[id].some(e=>e.desertSmooth&&!e.bridge))continue;let p=junctionShape(id).poly;if(p.length>=3)fillRoadEdge([...p,p[0]]);}}
supportGroundRoads();
function metroElevatedSupports520(){
 const stats={piers:0,blocked:0}; 
 for(const e of edges){
  if(e.bridge||e.skiTunnel)continue;
  const l=flat(e.p,e.q);if(l<8)continue;
  const hw=e.high||e.ramp,dir=e.q.clone().sub(e.p).setY(0).normalize();
  const center=t=>{let p=hw?motorwayCenter(e,t):e.p.clone().lerp(e.q,t);p.y=roadDeckY(e,t);return p;};
  const count=Math.max(1,Math.ceil(l/24));
  for(let i=0;i<count;i++){
   let nominal=(i+.5)/count,chosen=null,raised=false;
   for(let shift of [0,5,-5,10,-10]){
    let t=nominal+shift/l;if(t<=.04||t>=.96)continue;
    let p=center(t),floor=terrainMeshHeight(p.x,p.z),height=p.y-floor-.65;
    if(!Number.isFinite(height)||height<2.8)continue;raised=true;
    if(!footprintGrid)initFootprintGrid();
    if(spatialAt(footprintGrid,p.x,p.z).some(k=>{if(k===e)return false;let q=dist(p.x,p.z,k),y=surfaceY(p.x,p.z,k);return q.d<k.w/2+4&&y<p.y-1.5&&y>floor-2;}))continue;
    chosen={p,floor,height};break;
   }
   if(!chosen){if(raised){let added=0;for(let side of [-1,1]){let p=center(nominal).addScaledVector(new T.Vector3(-dir.z,0,dir.x),side*(e.w/2+1.5)),floor=terrainMeshHeight(p.x,p.z),height=p.y-floor-.65;if(!Number.isFinite(height)||height<2.8)continue;if(spatialAt(footprintGrid,p.x,p.z).some(k=>k!==e&&dist(p.x,p.z,k).d<k.w/2+2&&surfaceY(p.x,p.z,k)<p.y-1.5&&surfaceY(p.x,p.z,k)>floor-2))continue;let pier=box(2.8,height,3.8,0x93989d,p.x,floor+height/2,p.z);pier.rotation.y=Math.atan2(dir.x,dir.z);stats.piers++;added++;}if(!added)stats.blocked++;}continue;}
   const {p,floor,height}=chosen;
   const pier=box(3.2,height,3.8,0x93989d,p.x,floor+height/2,p.z);
   pier.rotation.y=Math.atan2(dir.x,dir.z);
   const cap=box(Math.min(e.w+3,18),.7,4.4,0xa5aaad,p.x,p.y-.35,p.z);cap.rotation.y=pier.rotation.y;
   stats.piers++;
  }
 }
 window.metroElevatedSupports520=stats;
}
metroElevatedSupports520();
// Single authoritative curbside layout: three equal longitudinal stalls, with tapered ends belonging to the outer stalls.
function streetParkingSlots488(e){const p=e.parkingBay;if(!p)return [];const span=p.half*2/3;return Array.from({length:3},(_,j)=>{let a=-p.half+j*span,b=j===2?p.half:a+span,u=(a+b)/2,t=p.t+u/p.length;return {a,b,t,index:j,reserved:!!p.mission&&j===1};});}
function streetParkingPoint488(e,u,outer=false){const p=e.parkingBay,t=p.t+u/p.length,base=widthAt(e,t)/2,extent=bayExtent(e,t,p.side),offset=p.side*(base+(outer?Math.max(0,extent-.23):Math.min(.20,extent*.25))),q=mapRoadPoint(e,t,offset);return {...q,y:roadDeckY(e,t)+.04};}
function streetParkingOutline488(e,slot){let n=Math.max(1,Math.ceil((slot.b-slot.a)/1.5)),outer=Array.from({length:n+1},(_,j)=>streetParkingPoint488(e,slot.a+(slot.b-slot.a)*j/n,true));return [streetParkingPoint488(e,slot.a),...outer,streetParkingPoint488(e,slot.b)];}
function streetParkingCenter488(e,slot){const p=e.parkingBay,u=(slot.a+slot.b)/2,t=slot.t,base=widthAt(e,t)/2,extent=bayExtent(e,t,p.side),q=mapRoadPoint(e,t,p.side*(base+extent/2));return {...q,y:roadDeckY(e,t)};}
function streetParkingContains488(e,slot,q){if(!q)return false;let p=e.parkingBay,dx=e.q.x-e.p.x,dz=e.q.z-e.p.z,l=Math.hypot(dx,dz)||1,ux=dx/l,uz=dz/l,ax=q.x-e.p.x,az=q.z-e.p.z,t=(ax*ux+az*uz)/l,u=(t-p.t)*p.length,lateral=(-ax*uz+az*ux)*p.side-widthAt(e,t)/2;if(u<slot.a||u>slot.b||lateral<.45||lateral>bayExtent(e,t,p.side)+.35)return false;return !Number.isFinite(q.y)||Math.abs(q.y-roadDeckY(e,t))<3;}
function streetParkingFree488(lot,bodies){return lot.slots.filter(slot=>!slot.reserved&&!bodies.some(q=>streetParkingContains488(lot.e,slot,q)));}
function streetParkingBodies488(){return [...parkedCars.map(g=>g.position),...ai.filter(a=>a.g?.parent).map(a=>a.g.position),...[...peers.values()].map(a=>a.g?.position).filter(Boolean),{x,y,z}];}
function paintStreetParking(e){let p=e.parkingBay,side=p.side,l=p.length,n=e.q.clone().sub(e.p).setY(0).normalize(),normal=new T.Vector3(-n.z,0,n.x);function point(t,offset,lift=.23){let q=e.p.clone().lerp(e.q,t).addScaledVector(normal,side*offset);q.y=roadDeckY(e,t)+lift;return q;}
 let v=[],ix=[],a=p.t-p.half/l,b=p.t+p.half/l;for(let i=0;i<=30;i++){let t=a+(b-a)*i/30,outer=e.w/2+bayExtent(e,t,side);for(let q of [point(t,e.w/2-.16,.17),point(t,outer,.17)])v.push(q.x,q.y,q.z);if(i){let j=i*2;ix.push(j-2,j,j-1,j-1,j,j+1);}}batchRoad(v,ix,0x42474d);
 function line(t,u,o0,o1){let pts=[point(t,o0),point(u,o0),point(u,o1),point(t,o1)];batchRoad(pts.flatMap(q=>[q.x,q.y,q.z]),[0,1,2,0,2,3],white);}
 const slots=streetParkingSlots488(e);
 for(let i=1;i<slots.length;i++){let t=p.t+slots[i].a/l;line(t-.09/l,t+.09/l,widthAt(e,t)/2+.20,widthAt(e,t)/2+bayExtent(e,t,side)-.23);}
 // The road-facing edge is dashed; tapered ends are never marked as separate spaces.
 for(let i=0;i<Math.ceil(p.half*2/7);i++){let u=-p.half+i*7,t=p.t+u/l,end=p.t+Math.min(p.half,u+3.4)/l;line(t,end,e.w/2+.15,e.w/2+.29);}
 // Follow the actual curved curb rather than a rectangular outline.
 const outline=slots.flatMap(q=>streetParkingOutline488(e,q).slice(1,-1));for(let i=1;i<outline.length;i++){let a=outline[i-1],b=outline[i],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);if(len<.01)continue;let nx=-dz/len*.09,nz=dx/len*.09;batchRoad([a.x+nx,a.y+.19,a.z+nz,b.x+nx,b.y+.19,b.z+nz,b.x-nx,b.y+.19,b.z-nz,a.x-nx,a.y+.19,a.z-nz],[0,1,2,0,2,3],white);}}
function metroMarkBounds479(e){let a=pavementStart(e),b=pavementEnd(e),L=flat(e.p,e.q)||1;for(let id of [e.a,e.b])if(ringSet.has(id)&&!e.oneWay){let fromA=e.a===id;for(let i=0;i<=Math.ceil(L*2);i++){let t=fromA?i/(L*2):1-i/(L*2);if(t<0||t>1)break;let px=e.p.x+(e.q.x-e.p.x)*t,pz=e.p.z+(e.q.z-e.p.z)*t;if(Math.hypot(px-40,pz-40)>43.3){if(fromA)a=t;else b=t;break;}}}return [a,b];}
function metroCenterSolid495(e){return (e.lanes||1)>1;}
function metroCenterMarkOffsets493(e){return e.dirt||e.parking||e.oneWay||e.flowDir||e.ramp?[]:e.high&&metroCenterSolid495(e)?[-.28,.28]:[0];}
function metroLaneMarkOffset479(e,t,k){return e.widthProfiles||e.motorwayNarrowing?Math.min(k*LANE_WIDTH,widthAt(e,t)/2-.60):widthAt(e,t)*k/(2*(e.lanes||1));}
function paintRoadDetails(e){if(e.parkingBay)paintStreetParking(e);if(e.parking&&(e.a===parkingEnd||e.b===parkingEnd))return;if(e.high||e.ramp){paintMotorwayDetails(e);return;}let l=flat(e.p,e.q);if(!Number.isFinite(l)||l<.01||e.dirt)return;let [a,b]=metroMarkBounds479(e);if(b<=a)return;if(e.oneWay){if(e.metroFuel504){for(let side of [-1,1])strip(e,side*(e.w/2-.35),.16,white,.235,a,b);let site=metroFuelSites504.find(q=>q.segments.includes(e));let span=(b-a)*l;for(let d=a*l+5;d<=b*l-4;d+=Math.max(12,Math.min(22,span/2))){let t=d/l;if(site&&site.e===e&&metroFuelPumps505(site).some(p=>Math.abs(t-p.t)*l<9))continue;roadPaintArrow(e,t,1,0,0);}if(site&&site.e!==e&&span>=8&&span<13)roadPaintArrow(e,(a+b)/2,1,0,0);}else if(ringSet.has(e.a)&&ringSet.has(e.b)){for(let side of [-1,1])strip(e,side*(e.w/2-.45),.22,white,.235,a,b);}return;}
 const n=e.lanes||1,dir=e.q.clone().sub(e.p).setY(0).normalize(),normal=new T.Vector3(-dir.z,0,dir.x);
 function line(t,u,offset,width,color){let v=[];for(let f of [t,(t+u)/2,u]){let p=e.p.clone().lerp(e.q,f).addScaledVector(normal,offset(f));p.y=roadDeckY(e,f);if(!roadFootprint(p.x,p.z,p.y,-.08)||ringSet.size&&Math.abs(p.y)<5&&Math.hypot(p.x-40,p.z-40)<42.7)return;if(Math.abs(offset(f))>widthAt(e,f)/2-.9&&parkingDrivewayAt(p.x,p.z,.1))return;}for(let f of [t,u])for(let sign of [-1,1]){let p=e.p.clone().lerp(e.q,f).addScaledVector(normal,offset(f)+sign*width/2);p.y=roadDeckY(e,f);v.push(p.x,p.y+.235,p.z);}batchRoad(v,[0,2,1,1,2,3],color);}
 const dashed=(offset,width,color,solid=false,valid=()=>true)=>{let step=solid?2:9,mark=solid?2:4.5;for(let d=a*l;d<b*l;d+=step){let t=d/l,u=Math.min(b,(d+mark)/l);if(u>t&&valid(t)&&valid(u))line(t,u,offset,width,color);}};
 for(let side of [-1,1]){dashed(t=>side*(widthAt(e,t)/2+bayExtent(e,t,side)-.45),.22,white,true);if(e.auxiliary)for(let d=a*l;d<b*l;d+=9){let t=d/l,u=Math.min(b,(d+4.5)/l);if(auxiliaryExtent(e,(t+u)/2,side)>1.5&&u>t)line(t,u,f=>side*(widthAt(e,f)/2-.15),.25,white);}}if(e.parking){for(let t of [.42,.72])if(t>a+3/l&&t<b-3/l)for(let dir of [-1,1])roadPaintArrow(e,t,dir,0,0);return;}
 if(e.flowDir){for(let k=1;k<n;k++)dashed(t=>widthAt(e,t)*(.5-k/n),.20,white);}
 else{for(let offset of metroCenterMarkOffsets493(e))dashed(()=>offset,.25,white,metroCenterSolid495(e));for(let k=1;k<n;k++)for(let side of [-1,1]){if(e.transitLane&&k===n-1)continue;if(e.motorwayNarrowing||e.widthProfiles)dashed(t=>side*Math.min(k*LANE_WIDTH,widthAt(e,t)/2-.60),.25,white,false,t=>widthAt(e,t)/2>k*LANE_WIDTH+.8);else dashed(t=>side*metroLaneMarkOffset479(e,t,k),.25,white);}}
 // Bridge barriers and sidewalks are generated with the deck.
}
const transitJunctionPaths=new Map();
function paintTransitConnections(){for(let id=0;id<nodes.length;id++){if(ringSet.has(id))continue;let arms=adj[id].filter(e=>e.transitLane||e.busOnly);if(arms.length<2)continue;let paths=[],shape=junctionShape(id),exclusive=transitBend(id)&&arms.every(e=>e.busOnly);
 if(exclusive){let poly=shape.poly,tri=T.ShapeUtils.triangulateShape(poly.map(p=>new T.Vector2(p.x,p.z)),[]);batchRoad(poly.flatMap(p=>[p.x,p.y+.185,p.z]),tri.flat(),0x98504c);}
 for(let e of arms){let dir=e.b===id?1:-1,d=lane(e,dir,1).d;let m=outgoing(id).filter(v=>(v.e.transitLane||v.e.busOnly)&&v.e!==e&&freewayMovement(e,dir,id,v)).map(v=>({...v,angle:d.angleTo(lane(v.e,v.dir,0).d)})).filter(v=>v.angle<2.65).sort((a,b)=>(a.angle-(a.e.busOnly?.8:0))-(b.angle-(b.e.busOnly?.8:0)))[0];if(!m)continue;
 let pts=junctionLaneSamples(e,dir,0,m.e,m.dir,0,id);if(pts.length<2)continue;let samples=[];
 for(let i=1;i<pts.length;i++){let A=pts[i-1],B=pts[i],mid=A.p.clone().lerp(B.p,.5);if(!exclusive&&!roadFootprint(mid.x,mid.z,mid.y,.6))continue;
 let verts=[];for(let q of [A,B])for(let side of [-1,1]){let p=q.p.clone().addScaledVector(new T.Vector3(-q.d.z,0,q.d.x),side*(LANE_WIDTH-.6)/2);verts.push(p.x,p.y+.185,p.z);}if(!exclusive){let multi=adj[id].length>2;if(!multi||i%4===1){batchRoad(verts,[0,2,1,1,2,3],0x98504c);samples.push([A.p,B.p]);}}else samples.push([A.p,B.p]);}
 if(samples.length)paths.push(samples);
 }if(paths.length)transitJunctionPaths.set(id,paths);}}
function paintTransitRoads(){for(let b of transitStops){let e=b.e,d=e.q.clone().sub(e.p).setY(0).normalize(),n=new T.Vector3(-d.z,0,d.x),v=[],ix=[],edgeV=[],edgeI=[];for(let i=0;i<=176;i++){let t=b.t+(i*.5-44)/b.length,w=widthAt(e,t)/2,p=e.p.clone().lerp(e.q,t),outer=w+bayExtent(e,t,b.dir);p.y=roadDeckY(e,t);for(let off of [w-.28,outer]){let q=p.clone().addScaledVector(n,b.dir*off);v.push(q.x,q.y+.174,q.z);}for(let off of [outer-.25,outer-.08]){let q=p.clone().addScaledVector(n,b.dir*off);edgeV.push(q.x,q.y+.235,q.z);}if(i){let j=i*2;ix.push(j-2,j,j-1,j-1,j,j+1);edgeI.push(j-2,j,j-1,j-1,j,j+1);}}batchRoad(v,ix,asphalt);}
 for(let e of transitEdges){let l=flat(e.p,e.q),a=mouth(e,e.a)/l,b=1-mouth(e,e.b)/l;if(b<=a)continue;if(e.busOnly){strip(e,0,e.w-.6,0x98504c,.184,a,b);continue;}let approach=Math.min(25/l,(b-a)/3);
  for(let side of [-1,1]){let off=side*(e.w/2-LANE_WIDTH/2),boundary=side*(e.w/2-LANE_WIDTH);
   strip(e,off,LANE_WIDTH-.65,0x98504c,.184,a+approach,b-approach);
   for(let [lo,hi] of [[a,a+approach],[b-approach,b]])for(let t=lo;t<hi;t+=6/l){strip(e,off,LANE_WIDTH-.65,0x98504c,.184,t,Math.min(hi,t+3.2/l));strip(e,boundary,.27,white,.24,t,Math.min(hi,t+3.2/l));}
   strip(e,boundary,.30,white,.24,a+approach,b-approach);
   let glyphs=['111|101|110|101|111','101|101|101|101|111','111|100|111|001|111'],d=e.q.clone().sub(e.p).setY(0).normalize(),n=new T.Vector3(-d.z,0,d.x);
   for(let m=a*l+approach*l+12;m<(b-approach)*l-5;m+=80){let p=e.p.clone().lerp(e.q,m/l).addScaledVector(n,off),v=[],ix=[];
    for(let k=0;k<3;k++)for(let row=0;row<5;row++){let cells=glyphs[k].split('|')[row];for(let col=0;col<3;col++){if(cells[col]!=='1')continue;let u=(k*4+col-5)*.30*side,w=(2-row)*.85*side,base=v.length/3;for(let [du,dw] of [[-.13,-.38],[.13,-.38],[-.13,.38],[.13,.38]]){let q=p.clone().addScaledVector(n,u+du).addScaledVector(d,w+dw);q.y=e.p.y+(e.q.y-e.p.y)*(m/l+(w+dw)/l);v.push(q.x,q.y+.251,q.z);}ix.push(base,base+2,base+1,base+1,base+2,base+3);}}
    batchRoad(v,ix,white);
   }
  }
 }flushRoads();}
paintTransitRoads();paintTransitConnections();
for(let b of taxiLaybys.values()){
 let e=b.e,n=new T.Vector3(-b.d.z,0,b.d.x),v=[],ix=[];
 for(let i=0;i<=132;i++){let f=b.f+(i*.55-36.3)/b.length,w=widthAt(e,f)/2,p=e.p.clone().lerp(e.q,f);p.y=roadDeckY(e,f);for(let off of [w-.28,w+bayExtent(e,f,b.dir)]){let q=p.clone().addScaledVector(n,off);v.push(q.x,q.y+.174,q.z);}if(i){let k=i*2;ix.push(k-2,k,k-1,k-1,k,k+1);}}batchRoad(v,ix,0x42474d);
 // White dotted entry and exit line, plus the bay's outer edge.
 for(let i=-31.9;i<31.9;i+=4.4){let f=b.f+i/b.length,t=b.f+(i+2.2)/b.length;strip(e,b.dir*(e.w/2-.12),.22,white,.24,f,t);}
}
flushRoads();
// Trace the same approach backwards through simple continuations, without crossing another junction.
function approachMarkAt(edge,dir,meters,graph=adj){
 let e=edge,d=dir,left=meters,visited=new Set();
 while(e&&!visited.has(e)){visited.add(e);let len=flat(e.p,e.q),from=d===1?e.a:e.b,to=d===1?e.b:e.a;
 if(left<=len){let t=d===1?1-left/len:left/len,lo=mouth(e,e.a)/len,hi=1-mouth(e,e.b)/len;
 if(t>=lo+4/len&&t<=hi-4/len)return {e,dir:d,t};return null;}
 left-=len;if(graph[from].length!==2||ringSet.has(from))return null;
 let k=graph[from].find(v=>v!==e);if(!k||k.dirt||k.parking||k.oneWay||k.lanes!==e.lanes||!!k.busOnly!==!!e.busOnly||!!k.transitLane!==!!e.transitLane)return null;
 let kd=k.b===from?1:-1;if(k.flowDir&&k.flowDir!==kd)return null;
 let a=e.q.clone().sub(e.p).setY(0).normalize().multiplyScalar(d),b=k.q.clone().sub(k.p).setY(0).normalize().multiplyScalar(kd);if(a.dot(b)<.80)return null;e=k;d=kd;
 }return null;
}
function approachTurns(e,d,id,k){return [...new Set(laneMoves(e,d,id,k).filter(m=>!m.e.busOnly||e.busOnly||e.transitLane&&k===0).map(m=>m.turn))];}
const paintedAdvanceArrows=new Set(),gantrySites=[],roadSignPanels=[],roadSignLocations=[];
const roadSignHebrew={'Golden City':'עיר העשירים','Golden River':'נהר הזהב','Red Suspension Bridge':'הגשר האדום','Coast / Downtown':'דרך החוף / מרכז העיר','Golden Palace District':'רובע הארמונות','Golden Marina':'מרינת הזהב','Royal Palace District':'רובע ארמונות המלוכה','Golden Shopping Boulevard':'שדרת הקניות היוקרתית','Marina Promenade':'טיילת המרינה','Golden Bus Terminal':'מסוף אוטובוסים הזהב','Golden City Loop':'קו עיר העשירים','Golden City Gateway':'כניסה לעיר העשירים','Golden City Central':'מרכז עיר העשירים','Golden City Marina':'מרינת עיר העשירים','Downtown':'מרכז העיר','East City':'העיר המזרחית','Luxury Hills':'שכונת היוקרה','Farmland':'אזור חקלאי','Pine Forest':'יער האורנים','Country Village':'הכפר','Harbour':'הנמל','Coast Road':'דרך החוף','West Desert Village':'כפר מדברי מערבי','Far West Village':'הכפר המערבי הרחוק','East Desert Village':'כפר מדברי מזרחי','Oasis':'נווה מדבר','Desert Market':'שוק המדבר','Snowpeak Ski Resort':'אתר הסקי','Obsidian City':'עיר אובסידיאן','Ember Village':'כפר אמבר','Basalt Heights':'רמת בזלת','Green Terrace':'טרסה ירוקה','Geothermal Park':'פארק גיאותרמי','City':'העיר','Spawn Parking':'חניון ההתחלה','Magma Crater':'לוע הר הגעש','Ash Peak':'פסגת האפר','Lava Lookout':'תצפית הלבה'};
const metroGuideNames447={"Bay City Downtown":["מרכז עיר המפרץ","Centro de Ciudad Bahía","Centre de la ville de la baie"],"Ocean Beach":["חוף האוקיינוס","Playa del Océano","Plage de l’Océan"],"North Junction":["צומת הצפון","Cruce Norte","Carrefour Nord"],"North Bay":["מפרץ צפוני","Bahía Norte","Baie Nord"],"Lake Country":["ארץ האגמים","Región de los Lagos","Pays des Lacs"],"Westport":["נמל מערבי","Puerto Oeste","Port Ouest"],"Mountain National Park":["פארק ההרים הלאומי","Parque Nacional de Montaña","Parc national des montagnes"],"Northern Ridge":["הרכס הצפוני","Cresta Norte","Crête Nord"],"West Summit":["פסגה מערבית","Cumbre Oeste","Sommet Ouest"],"Ridge Town":["עיירת הרכס","Pueblo de la Cresta","Ville de la Crête"],"East Summit":["פסגה מזרחית","Cumbre Este","Sommet Est"],"North Town":["עיירת הצפון","Pueblo Norte","Ville Nord"],"Industrial District":["אזור תעשייה","Distrito Industrial","Quartier industriel"],"North Beach":["חוף צפוני","Playa Norte","Plage Nord"],"Beachfront Hotels":["מלונות החוף","Hoteles de Playa","Hôtels du littoral"],"Beach Park":["פארק החוף","Parque de la Playa","Parc de la plage"],"South Bay":["מפרץ דרומי","Bahía Sur","Baie Sud"],"City Marina":["מרינת העיר","Marina de la Ciudad","Marina de la ville"],"Highland Scenic Route":["דרך נופי ההרים","Ruta Panorámica de Montaña","Route panoramique des hauteurs"],"Cypress Wetlands":["ביצות הברושים","Humedales de Cipreses","Marais des cyprès"],"South Village":["כפר דרומי","Aldea Sur","Village Sud"],"West Gardens":["גני המערב","Jardines del Oeste","Jardins de l’Ouest"],"Southern Islands":["איי הדרום","Islas del Sur","Îles du Sud"],"Pine Hollow":["עמק האורנים","Valle de los Pinos","Vallon des pins"],"Cedar Ridge":["רכס הארזים","Cresta de Cedros","Crête des cèdres"],"Maple Creek":["נחל האדר","Arroyo de Arces","Ruisseau des érables"],"Rainforest Village":["כפר יער הגשם","Aldea de la Selva","Village de la forêt tropicale"],"Canopy Village":["כפר הצמרות","Aldea del Dosel","Village de la canopée"],"Emerald Village":["כפר האזמרגד","Aldea Esmeralda","Village Émeraude"],"Orchid Valley":["עמק הסחלבים","Valle de Orquídeas","Vallée des orchidées"],"Fern Ridge":["רכס השרכים","Cresta de Helechos","Crête des fougères"],"Cedar Falls":["מפלי הארזים","Cascadas de Cedros","Chutes des cèdres"],"Palm Heights":["רמת הדקלים","Alturas de Palmeras","Hauteurs des palmiers"],"Cloud Forest":["יער העננים","Bosque Nuboso","Forêt de nuages"],"Bamboo Hollow":["עמק הבמבוק","Valle del Bambú","Vallon des bambous"],"Kapok Village":["כפר הקפוק","Aldea Kapok","Village Kapok"],"Mist Valley":["עמק הערפל","Valle de la Niebla","Vallée de la brume"],"Silver Ridge":["רכס הכסף","Cresta de Plata","Crête d’argent"],"Pine Crossing":["צומת האורנים","Cruce de Pinos","Carrefour des pins"],"North Haven":["מקלט צפוני","Refugio Norte","Havre Nord"],"Highland Town":["עיירת ההרים","Pueblo de Montaña","Ville des hauteurs"],"West Valley":["עמק מערבי","Valle Oeste","Vallée Ouest"],"Oak Ridge":["רכס האלונים","Cresta de Robles","Crête des chênes"],"Riverside West":["גדת הנהר המערבית","Ribera Oeste","Rive Ouest"],"Meadow Creek":["נחל האחו","Arroyo del Prado","Ruisseau des prés"],"Maple Hills":["גבעות האדר","Colinas de Arces","Collines des érables"],"Willow Ford":["מעבר הערבות","Vado de Sauces","Gué des saules"],"Sandstone Bay":["מפרץ אבן החול","Bahía de Arenisca","Baie du grès"],"East Cliffs":["מצוקי המזרח","Acantilados del Este","Falaises de l’Est"],"Port Victoria":["נמל ויקטוריה","Puerto Victoria","Port Victoria"],"Coral Point":["נקודת האלמוגים","Punta Coral","Pointe du corail"],"Seabrook":["נחל הים","Arroyo Marino","Ruisseau marin"],"Greenfields":["שדות ירוקים","Campos Verdes","Champs verts"],"River Junction":["מפגש הנהרות","Cruce de Ríos","Confluent des rivières"],"West Cape":["כף מערבי","Cabo Oeste","Cap Ouest"],"Rosewood":["יער הסיסם","Bosque de Palisandro","Bois de rose"],"River Fern":["שרך הנהר","Helecho del Río","Fougère de la rivière"],"Wild Orchid":["סחלב פראי","Orquídea Silvestre","Orchidée sauvage"],"Mosswood":["יער הטחב","Bosque de Musgo","Bois de mousse"],"Highland Canopy":["צמרות ההרים","Dosel de Montaña","Canopée des hauteurs"],"Riverbank Village":["כפר גדת הנהר","Aldea de la Ribera","Village de la rive"],"Banyan Hamlet":["כפר הבניאן","Aldea del Baniano","Hameau du banian"],"Macaw Hollow":["עמק התוכים","Valle de Guacamayos","Vallon des aras"],"Waterfall Village":["כפר המפלים","Aldea de las Cascadas","Village des cascades"],"Lotus Crossing":["צומת הלוטוס","Cruce del Loto","Carrefour du lotus"],"Mahogany Valley":["עמק המהגוני","Valle de Caoba","Vallée de l’acajou"],"Rainhill Village":["כפר גבעת הגשם","Aldea de la Colina Lluviosa","Village de la colline pluvieuse"],"Forest Gate":["שער היער","Puerta del Bosque","Porte de la forêt"],"City":["העיר","Ciudad","Ville"]};
const signNativeFill447=CanvasRenderingContext2D.prototype.fillText,signNativeMeasure447=CanvasRenderingContext2D.prototype.measureText;
function signLang447(){try{const l=localStorage.getItem('taxi-language');return ['en','he','es','fr'].includes(l)?l:'en';}catch{return 'en';}}
function signIsHebrew(){return signLang447()==='he';}
function signName(name,he=signIsHebrew()){const l=he?'he':signLang447(),i=['he','es','fr'].indexOf(l);if(i<0)return name;if(metroGuideNames447[name])return metroGuideNames447[name][i];if(l==='he'&&roadSignHebrew[name])return roadSignHebrew[name];try{return tr(name);}catch{return name;}}
function signDistance447(m){let l=signLang447(),km=m>=1000,n=km?Math.round(m/100)/10:Math.round(m);return n+' '+(l==='he'?(km?'ק״מ':'מ׳'):(km?'km':'m'));}
