 const step=70,ox=-4550,oz=-4060,W=77,H=36,G=[];for(let j=0;j<H;j++)for(let i=0;i<W;i++){let x=ox+i*step,z=oz+j*step,d=near(x,z),g=waterGap(x,z),jungle=metroJungle420(x,z);G.push({x,z,d,g,ok:d>64&&(jungle||g<10||z<-1900&&x<-2600),cost:1+Math.max(0,naturalGround(x,z)-70)*.013+Math.max(0,140-d)*.009});}
 let start=-1,sd=Infinity;for(let i=0;i<G.length;i++){let p=G[i],d=Math.hypot(p.x-L.x,p.z-L.z);if(p.ok&&d<sd){sd=d;start=i;}}
 let path=[],end=-1;if(start>=0){let dist=new Float64Array(G.length).fill(Infinity),prev=new Int32Array(G.length).fill(-1),done=new Uint8Array(G.length);dist[start]=0;for(let pass=0;pass<G.length;pass++){let at=-1,v=Infinity;for(let i=0;i<G.length;i++)if(!done[i]&&dist[i]<v){at=i;v=dist[i];}if(at<0)break;done[at]=1;let p=G[at];if(p.x<-3650&&p.g<-20&&Math.hypot(p.x-L.x,p.z-L.z)>1500){end=at;break;}let i=at%W,j=Math.floor(at/W);for(let [di,dj] of [[-1,0],[1,0],[0,1],[0,-1],[-1,1],[-1,-1],[1,1],[1,-1]]){let a=i+di,b=j+dj;if(a<0||a>=W||b<0||b>=H)continue;let id=b*W+a,q=G[id];if(!q.ok||done[id]||near((p.x+q.x)/2,(p.z+q.z)/2)<59)continue;let cost=v+step*Math.hypot(di,dj)*(p.cost+q.cost)/2*(1+.12*Math.sin(q.x*.009+q.z*.015));if(cost<dist[id]){dist[id]=cost;prev[id]=at;}}}if(end>=0){for(let at=end;at>=0;at=prev[at]){path.push([G[at].x,G[at].z]);if(at===start)break;}path.reverse();path.unshift([L.x,L.z]);}}
 let length=0,segments=[];if(path.length>2){let P=[path[0]];for(let i=1;i<path.length-1;i++){let a=path[i-1],b=path[i],c=path[i+1],q=[.14*a[0]+.72*b[0]+.14*c[0],.14*a[1]+.72*b[1]+.14*c[1]];P.push(near(...q)>70?q:b);}P.push(path.at(-1));for(let i=1;i<P.length;i++){let [x,z]=P[i-1],[bx,bz]=P[i],dx=bx-x,dz=bz-z,l2=dx*dx+dz*dz;if(l2<1)continue;let clearance=Math.min(near(x,z),near(bx,bz),near((x+bx)/2,(z+bz)/2)),w=Math.min(38+16*i/P.length,Math.max(20,clearance-34)),q={x,z,dx,dz,l2,a:w,b:w+1.2};if(used.some(p=>{let t=Math.max(0,Math.min(1,((p.x-x)*dx+(p.z-z)*dz)/l2));return Math.hypot(p.x-x-dx*t,p.z-z-dz*t)<w+5;})){segments=[];break;}segments.push(q);}
 if(segments.length){for(let q of segments){length+=Math.sqrt(q.l2);for(let i=Math.floor((Math.min(q.x,q.x+q.dx)-110)/240);i<=Math.floor((Math.max(q.x,q.x+q.dx)+110)/240);i++)for(let j=Math.floor((Math.min(q.z,q.z+q.dz)-110)/240);j<=Math.floor((Math.max(q.z,q.z+q.dz)+110)/240);j++){let k=i*10000+j,a=metroNature435.waterCells.get(k);if(!a)metroNature435.waterCells.set(k,a=[]);a.push(q);}}metroNature435.rivers.push({name:'Emerald River',points:P,segments});}}
 let peaks=[],range={name:'Emerald Jungle Mountains',x:L.x,z:L.z,peaks};for(let i=0;i<24&&peaks.length<5;i++){let a=i*2.399,r=L.bound+150+metroHash(i,436)*240,x=L.x+Math.cos(a)*r,z=L.z+Math.sin(a)*r;if(!metroJungle420(x,z)||waterGap(x,z)<70||near(x,z)<110||road(x,z)<90||peaks.some(q=>Math.hypot(q.x-x,q.z-z)<155))continue;let rx=145+metroHash(i,43)*95,rz=rx*(.62+metroHash(i,44)*.3),q={x,z,rx,rz,cs:Math.cos(a),sn:Math.sin(a),h:90+metroHash(i,436)*105,seed:i,bound:rx*2.3};peaks.push(q);metroNature435.peaks.push(q);}if(peaks.length)metroNature435.ranges.push(range);
 window.metroJungleNature436={lake:true,lakeCenter:[L.x,L.z],riverMeters:Math.round(length),peaks:peaks.length,riverSegments:segments.length,wetNodes:used.filter(p=>metroNatureWater435(p.x,p.z)<0).length};
}
metroJungleNature436();



// New cloud district appended to the original graph.
const cloudRoadNodes=[],rainbowRoads=[];
function buildCloudRoadNetwork(){
 const points=[[2070,840],[2250,950],[2440,1180],[2670,1330],[2870,1280],[3050,1100],[3230,930],[3420,840],[3520,840]],lengths=[],start=nodes[coast];let total=0,last=start;
 for(let [x,z] of points){total+=Math.hypot(x-last.x,z-last.z);lengths.push(total);last={x,z};}
 let prev=coast;
 for(let i=0;i<points.length;i++){let [x,z]=points[i],t=Math.min(1,lengths[i]/lengths[lengths.length-2]),height=start.y+(CLOUD_Y-start.y)*(t-.018*Math.sin(t*Math.PI*2)),id=N(x,z,height);edge(prev,id,2*LANE_WIDTH,false,true);let e=edges.at(-1);Object.assign(e,{lanes:1,cloudRoad:true,rainbow:true});rainbowRoads.push(e);prev=id;}
 const xs=[3520,3780,4040,4260],zs=[600,840,1080,1320],grid=zs.map((z,j)=>xs.map((x,i)=>i===0&&j===1?prev:N(x,z,CLOUD_Y)));
 function link(a,b){edge(a,b,2*LANE_WIDTH);Object.assign(edges.at(-1),{lanes:1,cloudRoad:true,cloudStreet:true});}
 for(let j=0;j<zs.length;j++)for(let i=0;i<xs.length;i++){let id=grid[j][i];cloudRoadNodes.push(id);if(i)link(grid[j][i-1],id);if(j)link(grid[j-1][i],id);}
 console.info('Cloud Kingdom road network',{nodes:cloudRoadNodes.length,rainbow:rainbowRoads.length,connected:networkConnected()});
}
// The former cloud kingdom is retired with the old map.
// Match the width of the destination street before the end of a motorway connector.
function prepareMotorwayTransitions(){
 let links=roadIncidence(),count=0;
 for(let e of edges.filter(e=>e.motorwayConnector&&e.lanes>1)){
  let aHigh=links[e.a].some(k=>k.high),bHigh=links[e.b].some(k=>k.high);if(aHigh===bHigh)continue;
  let end=aHigh?e.b:e.a,streets=links[end].filter(k=>k!==e&&!k.motorwayConnector&&!k.high&&!k.ramp&&!k.parking&&!k.dirt&&!k.oneWay&&!k.flowDir);
  if(!streets.length)continue;
  let lanes=Math.max(1,Math.min(e.lanes,Math.max(...streets.map(k=>k.lanes||1))));if(lanes>=e.lanes)continue;
  let len=Math.hypot(e.q.x-e.p.x,e.q.z-e.p.z);if(len<1)continue;
  let mouthMeters=Math.min(len*(links[end].length===2?.30:.43),Math.max(...links[end].map(k=>k.w*1.1666666667))/2+6);
  let start=Math.min(.54,Math.max(.12,(mouthMeters+4)/len)),finish=Math.min(.96,Math.max(start+.20,(mouthMeters+4+85)/len));
  e.widthProfiles=[{fromA:end===e.a,n:lanes,start,end:finish}];e.motorwayNarrowing={id:end,lanes,start,finish};count++;
 }return count;
}
const motorwayTransitionCount=prepareMotorwayTransitions();
// Allocate an outer auxiliary lane on the actual approach/departure side of each ramp.
function prepareAuxiliaryLanes(){let links=roadIncidence(),count=0;for(let id of freewayRampNodes){let ramp=links[id].find(e=>e.ramp),hs=links[id].filter(e=>e.high);if(!ramp||hs.length!==2)continue;let m=ramp.mergeHeading||ramp.q.clone().sub(ramp.p).setY(0).normalize(),exit=ramp.ramp==='exit';let e=hs.find(e=>{let d=(e.a===id?e.q:e.p).clone().sub(nodes[id]).setY(0).normalize();return (exit?-1:1)*(d.x*m.x+d.z*m.z)>.7;});if(!e||e.len<22)continue;let dir=exit?(e.b===id?1:-1):(e.a===id?1:-1),length=Math.min(125,e.len*.91);(e.auxiliary??=[]).push({id,side:dir,fromA:e.a===id,length,kind:ramp.ramp});count++;}return count;}const auxiliaryLaneCount=prepareAuxiliaryLanes();
for(let e of edges)if(e.high){motorwayJoins.add(e.a);motorwayJoins.add(e.b);}
console.info('Consolidated junctions / directional motorway links',compactedCount,interchangeCount);

// v218: replace prior reservations after the actual stops have been verified.
for(let e of edges){e.transitLane=false;delete e.v217TransitCandidate;}transitEdges.length=0;
console.info('Public transit corridors',transitEdges.length,'segments / reserved meters',Math.round(transitEdges.reduce((d,e)=>d+e.len,0)),'bus-only connector',eastBusLink.len);
const LANE_GROWTH=1.10*1.08,ROAD_WIDEN=1.06*LANE_GROWTH*1.15;LANE_WIDTH=7.4*ROAD_WIDEN;for(let e of edges){if(e.newCoastalRoad){const k=e.roadClass;e.w=e.parking?16:e.metroToll420?29.6:k==='highway'?29.6:k==='boulevard'?27.2:k==='connector'?25.6:k==='bridge'||k==='keys'?15.2:k==='scenic'?13.4:k==='residential'?11.8:13.6;}e.w*=e.parking?LANE_GROWTH*1.15:ROAD_WIDEN;if(e.metroExpansion420&&!e.parking&&!e.dirt&&!e.ramp&&!e.oneWay&&!e.flowDir){e.lanes=e.high||e.metroToll420||e.roadClass==='highway'||e.roadClass==='boulevard'?2:1;e.w=2*e.lanes*LANE_WIDTH;delete e.widthProfiles;}}window.metroLaneAudit432={segments:edges.filter(e=>e.metroExpansion420).length,wideSingleLanes:edges.filter(e=>e.metroExpansion420&&!e.oneWay&&!e.flowDir&&(e.lanes||1)===1&&e.w>2*LANE_WIDTH+.01).length};for(let b of transitStops){let e=b.e,d=e.q.clone().sub(e.p).setY(0).normalize(),n=new T.Vector3(-d.z,0,d.x);b.p.copy(e.p).lerp(e.q,b.t).addScaledVector(n,b.dir*(e.w/2+4.2));}
// Original mainland only. Keep existing road/node IDs; no eastern expansion is generated.
// Smooth abrupt vertical changes before constructing pavement, retaining bridge and parking elevations.
 {let links=roadIncidence(),original=nodes.map(n=>n.y);for(let pass=0;pass<5;pass++){let next=nodes.map(n=>n.y);for(let i=0;i<nodes.length;i++){let es=links[i];if(es.length<2||es.some(e=>!e.newCoastalRoad||e.bridge||e.parking||e.ramp))continue;let sum=0,w=0;for(let e of es){let n=e.a===i?e.q:e.p,d=Math.max(30,Math.hypot(n.x-nodes[i].x,n.z-nodes[i].z)),weight=1/d;sum+=n.y*weight;w+=weight;}let change=(sum/w-nodes[i].y)*.40;next[i]=Math.max(original[i]-12,Math.min(original[i]+12,nodes[i].y+change));}nodes.forEach((n,i)=>n.y=next[i]);}}
 limitRoadGrades(edges,nodes.length+2);
 // Audit actual paved widths including slip-road offset. Protect bridges after grade smoothing.
 function metroCrossings426(){let crossings=[],active=edges.filter(e=>!e.skiTunnel&&!e.cloudRoad&&!e.parking&&!e.ramp);for(let i=0;i<active.length;i++){let a=active[i],dx=a.q.x-a.p.x,dz=a.q.z-a.p.z;for(let j=i+1;j<active.length;j++){let b=active[j];if([a.a,a.b].some(id=>id===b.a||id===b.b))continue;let ux=b.q.x-b.p.x,uz=b.q.z-b.p.z,det=dx*uz-dz*ux;if(Math.abs(det)<1)continue;let x=b.p.x-a.p.x,z=b.p.z-a.p.z,t=(x*uz-z*ux)/det,u=(x*dz-z*dx)/det;if(t<.035||t>.965||u<.035||u>.965)continue;crossings.push({a,b,t,u});}}let fixed=new Set();for(let pass=0;pass<4;pass++){for(let q of crossings){let {a,b,t,u}=q;if(!a.metroExpansion420&&!b.metroExpansion420)continue;let ay=a.p.y+(a.q.y-a.p.y)*t,by=b.p.y+(b.q.y-b.p.y)*u;if(Math.abs(ay-by)>=8.8)continue;let upper=a.metroToll420?a:b.metroToll420?b:a.metroExpansion420&&!b.metroExpansion420?a:b.metroExpansion420&&!a.metroExpansion420?b:ay>=by?a:b;let delta=upper===a?by+9.5-ay:ay+9.5-by;if(delta>0&&delta<=18){upper.p.y+=delta;upper.q.y+=delta;upper.bridge=true;upper.metroRaised420=true;fixed.add(upper);}}for(let i=0;i<16;i++){let moved=false;for(let e of active){let rise=Math.hypot(e.q.x-e.p.x,e.q.z-e.p.z)*(e.high?.065:.085);if(e.p.y<e.q.y-rise){e.p.y=e.q.y-rise;moved=true;}if(e.q.y<e.p.y-rise){e.q.y=e.p.y-rise;moved=true;}}if(!moved)break;}}window.metroCrossings426={examined:crossings.length,raised:fixed.size,unresolved:crossings.filter(({a,b,t,u})=>Math.abs(a.p.y+(a.q.y-a.p.y)*t-b.p.y-(b.q.y-b.p.y)*u)<8.8).length};}
 function metroLowerJungle429(){let toll=metroTollEdges420,ids=[...new Set(toll.flatMap(e=>[e.a,e.b]))],set=new Set(ids),links=roadIncidence(),original=ids.map(id=>nodes[id].y);for(let id of ids){let p=nodes[id],land=waterGap(p.x,p.z),target=Math.max(5.5,Math.min(48,naturalGround(p.x,p.z)+.7));if(land<12)target=5.5; p.y=Math.min(p.y,target);p.y=Math.max(5.5,p.y);}
 for(let pass=0;pass<ids.length+3;pass++)for(let e of toll){let L=Math.hypot(e.q.x-e.p.x,e.q.z-e.p.z),limit=L*.035;if(e.p.y>e.q.y+limit)e.p.y=e.q.y+limit;if(e.q.y>e.p.y+limit)e.q.y=e.p.y+limit;}
 // Lower connected rainforest approaches rather than lifting the entire expressway to a village.
 let jungle=edges.filter(e=>e.metroExpansion420&&!e.metroToll420&&Math.min(e.p.z,e.q.z)<-1800);for(let pass=0;pass<nodes.length;pass++){let change=false;for(let e of jungle){let lim=Math.hypot(e.q.x-e.p.x,e.q.z-e.p.z)*.075;if(e.p.y>e.q.y+lim&&!set.has(e.a)){e.p.y=e.q.y+lim;change=true;}if(e.q.y>e.p.y+lim&&!set.has(e.b)){e.q.y=e.p.y+lim;change=true;}}if(!change)break;}
 // Keep the approach bridge only where water or a genuinely lower crossing requires it.
 for(let e of toll){let wet=false,over=false,dx=e.q.x-e.p.x,dz=e.q.z-e.p.z,L=Math.hypot(dx,dz)||1;for(let m=0;m<=Math.ceil(L/12);m++){let t=m/Math.ceil(L/12);for(let off of [0,-e.w/2-3,e.w/2+3])if(waterGap(e.p.x+dx*t-dz/L*off,e.p.z+dz*t+dx/L*off)<1)wet=true;}for(let k of edges){if(k===e||[e.a,e.b].some(i=>i===k.a||i===k.b))continue;let ux=k.q.x-k.p.x,uz=k.q.z-k.p.z,det=dx*uz-dz*ux;if(Math.abs(det)<1)continue;let x=k.p.x-e.p.x,z=k.p.z-e.p.z,t=(x*uz-z*ux)/det,u=(x*dz-z*dx)/det;if(t>0&&t<1&&u>0&&u<1&&e.p.y+(e.q.y-e.p.y)*t-k.p.y-(k.q.y-k.p.y)*u>=6.5)over=true;}e.bridge=wet||over;e.riverBridge=wet;e.metroRaised420=e.bridge;}
 window.metroRoadHeight429={beforeMax:Math.max(...original),afterMax:Math.max(...ids.map(id=>nodes[id].y)),nodes:ids.length};}
 function protectCoastalDecks(){
  const active=edges.filter(e=>!e.parking&&!e.cloudRoad&&!e.dirt),floor=new Map(),wetEdges=[];
  const raise=(id,h)=>floor.set(id,Math.max(floor.get(id)??-Infinity,h));
  function endpoint(e,id){let p=nodes[id].clone();if(e.ramp&&freewayRampNodes.has(id)&&e.mergeHeading){let h=active.find(k=>k.high&&(k.a===id||k.b===id)),d=e.mergeHeading;p.addScaledVector(new T.Vector3(-d.z,0,d.x),(h?.w||0)/2+e.w/2-.2);}return p;}
  for(let e of active){
   let A=endpoint(e,e.a),B=endpoint(e,e.b),dx=B.x-A.x,dz=B.z-A.z,l=Math.hypot(dx,dz)||1,nx=-dz/l,nz=dx/l,wet=false;
   let steps=Math.max(2,Math.ceil(l/9));
   for(let i=0;i<=steps&&!wet;i++)for(let off of [0,-e.w/2-2.6,e.w/2+2.6]){
    let t=i/steps;if(waterGap(A.x+dx*t+nx*off,A.z+dz*t+nz*off)<1){wet=true;break;}
   }
   if(wet&&!e.skiTunnel){e.bridge=true;e.riverBridge=true;wetEdges.push(e);raise(e.a,5.5);raise(e.b,5.5);}
   if(e.skiTunnel){raise(e.a,22);raise(e.b,22);}
  }
  // Preserve the vertical difference between a diamond's collector and its through deck.
  // An upward-only relaxation cannot pull a coastal bridge back below water.
  for(let [id,h] of floor)nodes[id].y=Math.max(nodes[id].y,h);
  for(let pass=0;pass<Math.min(100,nodes.length);pass++){
   let change=false;
   for(let e of active){
    if(e.underMotorway){let h=(e.p.y+e.q.y)*.5+9.5;for(let id of e.underMotorway.deckNodes)if(nodes[id].y<h-.001){nodes[id].y=h;change=true;}}
    let rise=Math.hypot(e.q.x-e.p.x,e.q.z-e.p.z)*(e.high?.065:.085);
    if(e.p.y<e.q.y-rise-.001){e.p.y=e.q.y-rise;change=true;}
    if(e.q.y<e.p.y-rise-.001){e.q.y=e.p.y-rise;change=true;}
   }
   if(!change)break;
  }
  // Retain bridges only for water or actual grade-separated crossings.
  const wetSet=new Set(wetEdges),crossings=new Set();
  for(let e of active){if(e.skiTunnel)continue;let A=endpoint(e,e.a),B=endpoint(e,e.b),dx=B.x-A.x,dz=B.z-A.z;if(dx*dx+dz*dz<1)continue;
   for(let k of active){if(k===e||k.skiTunnel||[e.a,e.b].some(id=>id===k.a||id===k.b))continue;let C=endpoint(k,k.a),D=endpoint(k,k.b),ux=D.x-C.x,uz=D.z-C.z,det=dx*uz-dz*ux;if(Math.abs(det)<.001)continue;let qx=C.x-A.x,qz=C.z-A.z,t=(qx*uz-qz*ux)/det,u=(qx*dz-qz*dx)/det;if(t<0||t>1||u<0||u>1)continue;let y=A.y+(B.y-A.y)*t,yy=C.y+(D.y-C.y)*u;if(y-yy>=6.5)crossings.add(e);}
  }
  for(let e of active){if(e.skiTunnel)continue;if(e.newCoastalRoad||e.controlledMotorway||e.interchangeCollector){e.bridge=!!e.metroRaised420||wetSet.has(e)||crossings.has(e);e.riverBridge=wetSet.has(e);}}
  console.info('v300 structural bridge audit',{water:wetSet.size,overpasses:crossings.size,groundRoads:active.filter(e=>!e.bridge&&!e.skiTunnel).length});
  console.info('v298 coastline audit',{wetBridges:wetEdges.length,lowestWetDeck:wetEdges.length?Math.min(...wetEdges.flatMap(e=>[e.p.y,e.q.y])):null,connected:networkConnected()});
 }
 protectCoastalDecks();metroCrossings426();metroLowerJungle429();metroSmoothRoads431();prepareJunctionLevels327();
metroProtectJunctionWidths451();
// Build 448: all-road footprint and vertical alignment audit, before terrain and traffic meshes.

function metroProtectJunctionWidths451(){
 let links=roadIncidence(),stats={minimum:150,shifted:0,removedShort:0,matchedBends:0},eligible=e=>!e.oneWay&&!e.flowDir&&!e.parking&&!e.dirt&&!e.ramp&&!e.busOnly;
 const L=e=>Math.hypot(e.q.x-e.p.x,e.q.z-e.p.z),junction=id=>links[id].filter(e=>!e.dirt&&!e.parking).length>=3||ring.includes(id)||freewayRampNodes.has(id);
 function uniform(e,n){let old=e.lanes||1;e.lanes=n;e.w=e.w*n/old;delete e.widthProfiles;delete e.motorwayNarrowing;}
 for(let e of edges){if(!eligible(e)||!e.widthProfiles?.length)continue;let len=L(e),profiles=[],old=e.widthProfiles,n=e.lanes||1;
 for(let p of old){let near=p.fromA?e.a:e.b,far=p.fromA?e.b:e.a,margin=junction(near)?150:Math.min(150,len*.3),other=junction(far)?150:0,span=Math.max(65,(n-p.n)*40),start=Math.max(margin,p.start*len),end=start+span;if(end>len-other||end>len-.01)continue;profiles.push({...p,start:start/len,end:end/len});stats.shifted++;}
 if(profiles.length!==old.length||profiles.length===2&&profiles[0].end+profiles[1].end>1){uniform(e,Math.max(1,Math.min(n,...old.map(p=>p.n))));stats.removedShort++;}else e.widthProfiles=profiles;
 }
 // At ordinary degree-two bends a lane must not vanish at the join.
 // Carry the wider section through the bend, except on ordinary local roads
 // where maintaining the smaller uniform width avoids widening into buildings.
 for(let pass=0;pass<Math.min(edges.length,60);pass++){let changed=false;for(let id=0;id<links.length;id++){let list=links[id];if(list.length!==2||junction(id)||!list.every(eligible))continue;let [a,b]=list,na=endLanes(a,id),nb=endLanes(b,id);if(na===nb)continue;let n=a.high||b.high||a.motorwayConnector||b.motorwayConnector?Math.max(na,nb):Math.min(na,nb);for(let e of list)if(endLanes(e,id)!==n){uniform(e,n);stats.matchedBends++;changed=true;}}if(!changed)break;}
 window.metroWidthAudit451=stats;console.info('Metro451 protected junction approaches',stats);
}

function metroRoadAudit448(){
 const minimum=25, designGap=27.5, stats={roads:edges.length,pairs:0,overlaps:0,removedRedundant:0,gradeAdjusted:0,raisedBridges:0,unresolved:[],sharedJunctionOverlaps:0,maxGrade:0,connectedBefore:networkConnected()};
 const planar=e=>Math.hypot(e.q.x-e.p.x,e.q.z-e.p.z)||1,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
 const protectedRoad=e=>e.high||e.metroToll420||e.ramp||e.parking||e.busBay||e.taxiBay||e.busOnly||e.oneWay||e.flowDir||e.skiTunnel||e.cloudRoad||e.underMotorway||e.motorwayConnector||ring.includes(e.a)||ring.includes(e.b)||transitStops.some(b=>b.e===e);
 let links=roadIncidence();
 function endpoint(e,id){const p=nodes[id].clone();if(e.ramp&&freewayRampNodes.has(id)&&e.mergeHeading){const h=links[id].find(k=>k.high),d=e.mergeHeading;p.addScaledVector(new T.Vector3(-d.z,0,d.x),(h?.w||0)/2+e.w/2-.2);}return p;}
 function record(e){const p=endpoint(e,e.a),q=endpoint(e,e.b),dx=q.x-p.x,dz=q.z-p.z,L=Math.hypot(dx,dz)||1;return {e,p,q,dx,dz,L,nx:-dz/L,nz:dx/L};}
 function proj(r,p){return clamp(((p.x-r.p.x)*r.dx+(p.z-r.p.z)*r.dz)/(r.L*r.L));}
 function footprint(r){const {e,p,dx,dz,nx,nz}=r,steps=Math.max(1,Math.ceil(r.L/24)),slices=[];for(let i=0;i<=steps;i++){const t=i/steps,w=widthAt(e,t)/2,x=p.x+dx*t,z=p.z+dz*t,lo=w+bayExtent(e,t,-1),hi=w+bayExtent(e,t,1);slices.push([{x:x-nx*lo,z:z-nz*lo},{x:x+nx*hi,z:z+nz*hi}]);}return slices;}
 const cross=(a,b,c)=>(b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x);
 function clip(subject,poly){let out=subject;const orientation=Math.sign(poly.reduce((sum,p,i)=>{let q=poly[(i+1)%poly.length];return sum+p.x*q.z-p.z*q.x;},0))||1;for(let i=0;i<poly.length&&out.length;i++){let a=poly[i],b=poly[(i+1)%poly.length],input=out;out=[];for(let j=0;j<input.length;j++){let p=input[j],q=input[(j+1)%input.length],u=cross(a,b,p)*orientation,v=cross(a,b,q)*orientation;if(u>=-1e-5)out.push(p);if((u>=0)!==(v>=0)&&Math.abs(u-v)>1e-10){let t=u/(u-v);out.push({x:p.x+(q.x-p.x)*t,z:p.z+(q.z-p.z)*t});}}}return out;}
 function collect(){let grid=new Map(),items=[],pairMap=new Map(),idx=new Map(edges.map((e,i)=>[e,i]));for(let e of edges){let r=record(e);if(r.L<.01)continue;let sections=footprint(r);for(let j=1;j<sections.length;j++){let poly=[sections[j-1][0],sections[j-1][1],sections[j][1],sections[j][0]],box={x0:Math.min(...poly.map(p=>p.x)),x1:Math.max(...poly.map(p=>p.x)),z0:Math.min(...poly.map(p=>p.z)),z1:Math.max(...poly.map(p=>p.z))},piece={r,poly,...box},near=new Set();for(let ix=Math.floor(box.x0/GRID_SIZE);ix<=Math.floor(box.x1/GRID_SIZE);ix++)for(let iz=Math.floor(box.z0/GRID_SIZE);iz<=Math.floor(box.z1/GRID_SIZE);iz++)for(let v of grid.get(ix*10000+iz)||[])near.add(v);
 for(let v of near){if(v.r.e===e||v.x1<box.x0||v.x0>box.x1||v.z1<box.z0||v.z0>box.z1)continue;let f=v.r.e,poly2=clip(poly,v.poly);if(poly2.length<3)continue;let area=Math.abs(poly2.reduce((sum,p,i)=>{let q=poly2[(i+1)%poly2.length];return sum+p.x*q.z-p.z*q.x;},0))/2;if(area<.25)continue;const common=[e.a,e.b].find(id=>id===f.a||id===f.b),junction=common!==undefined?nodes[common]:null;
 // Ordinary junctions and intended merge tapers are connections, not overpasses.
 let reach=common!==undefined?Math.max(e.w,f.w)*1.05+6:0;if(common!==undefined&&(e.ramp||f.ramp))reach=Math.max(reach,150);if(junction&&poly2.every(p=>Math.hypot(p.x-junction.x,p.z-junction.z)<=reach))continue;
 let key=idx.get(f)+':'+idx.get(e),entry=pairMap.get(key);if(!entry){entry={a:v.r,b:r,samples:[],shared:common!==undefined};pairMap.set(key,entry);}
 let centroid={x:poly2.reduce((n,p)=>n+p.x,0)/poly2.length,z:poly2.reduce((n,p)=>n+p.z,0)/poly2.length};for(let p of [...poly2,centroid])entry.samples.push({t:proj(v.r,p),u:proj(r,p),x:p.x,z:p.z});}
 spatialAdd(grid,piece,box.x0,box.x1,box.z0,box.z1);items.push(piece);}}
 stats.pairs=pairMap.size;return [...pairMap.values()];}
 const raw=(e,t)=>e.p.y+(e.q.y-e.p.y)*t;
 const height=(e,t)=>roadDeckY(e,t);
 // Sample the entire overlap polygon, not merely the intersection of road centre lines.
 function gap(q,fn=height){let lo=Infinity,hi=-Infinity;for(let p of q.samples){let d=fn(q.a.e,p.t)-fn(q.b.e,p.u);lo=Math.min(lo,d);hi=Math.max(hi,d);}return {lo,hi,clear:lo>=designGap||hi<=-designGap};}
 function redundant(e){if(protectedRoad(e)||!e.metroExpansion420||e.bridge||links[e.a].length<2||links[e.b].length<2)return false;let seen=new Set([e.a]),queue=[e.a];for(let i=0;i<queue.length;i++){if(queue[i]===e.b)return true;for(let k of links[queue[i]]){if(k===e||k.oneWay||k.flowDir||k.metroToll420||!!k.metroJungle439!==!!e.metroJungle439)continue;let id=k.a===queue[i]?k.b:k.a;if(!seen.has(id)){seen.add(id);queue.push(id);}}}return false;}
 let pairs=collect();stats.overlaps=pairs.length;
 // Remove only redundant overlapping expansion streets; never cut access to a town or the toll road.
 for(let q of pairs){if(!edges.includes(q.a.e)||!edges.includes(q.b.e)||gap(q,raw).clear)continue;let candidates=[q.a.e,q.b.e].filter(redundant).sort((a,b)=>planar(a)-planar(b));if(!candidates.length)continue;let e=candidates[0],i=edges.indexOf(e);edges.splice(i,1);if(!networkConnected()){edges.splice(i,0,e);continue;}links=roadIncidence();stats.removedRedundant++;}
 if(stats.removedRedundant)pairs=collect();
 const baseline=nodes.map(p=>p.y),floor=nodes.map((p,i)=>links[i].some(e=>e.riverBridge)?5.5:links[i].some(e=>e.skiTunnel)?22:Math.min(1.5,p.y));
 const fixed=nodes.map((p,i)=>links[i].some(e=>e.parking)||ring.includes(i));
 const limit=e=>{let L=planar(e);if(e.cloudRoad||e.skiTunnel||e.dirt)return L*.08;let z=e.level327,room=z?Math.max(1,L-z.a-z.b):L;return room*(e.high||e.metroToll420||e.ramp||e.motorwayConnector?.026:.038);};
 // Propagate a grade change through neighbours rather than creating a sudden bump.
 function propagate(values,seeds,dir,ceiling){let queue=[...seeds],inQ=new Set(queue);for(let i=0;i<queue.length;i++){if(i>nodes.length*30)return false;let id=queue[i];inQ.delete(id);for(let e of links[id]){let other=e.a===id?e.b:e.a,cap=limit(e),target=values[id]-dir*cap;if(dir*(target-values[other])<=.0005)continue;if(fixed[other]||target<floor[other]-.001||target>baseline[other]+ceiling)return false;values[other]=target;if(!inQ.has(other)){queue.push(other);inQ.add(other);}}}return true;}
 // First flatten steep links, including previously excluded structural and ramp approaches.
 let values=baseline.slice();for(let pass=0;pass<12;pass++){let changed=false;for(let e of edges){let a=e.a,b=e.b,cap=limit(e);if(Math.abs(values[a]-values[b])<=cap+.001)continue;let hi=values[a]>values[b]?a:b,lo=hi===a?b:a;for(let dir of [-1,1]){let id=dir===-1?hi:lo,target=dir===-1?values[lo]+cap:values[hi]-cap;if(fixed[id]||target<floor[id]||target>baseline[id]+55)continue;let trial=values.slice();trial[id]=target;if(propagate(trial,[id],dir,55)){values=trial;changed=true;break;}}}if(!changed)break;}
 const write=()=>{nodes.forEach((n,i)=>n.y=values[i]);};
 write();
 function lin(q,v){let lo=Infinity,hi=-Infinity;for(let p of q.samples){let a=q.a.e,b=q.b.e,d=v[a.a]*(1-p.t)+v[a.b]*p.t-v[b.a]*(1-p.u)-v[b.b]*p.u;lo=Math.min(lo,d);hi=Math.max(hi,d);}return {lo,hi};}
 function trySeparate(q,upper,amount,v){let lower=upper===q.a.e?q.b.e:q.a.e,up=[upper.a,upper.b],down=[lower.a,lower.b],best=null,cost=Infinity;
 for(let fraction of [1,.75,.5,.25,0]){let trial=v.slice(),raise=amount*fraction,drop=amount-raise,ok=true;for(let [ids,delta] of [[up,raise],[down,-drop]]){if(Math.abs(delta)<.0001)continue;for(let id of ids){if(fixed[id]||trial[id]+delta<floor[id]||trial[id]+delta>baseline[id]+55){ok=false;break;}trial[id]+=delta;}if(!ok||!propagate(trial,ids,Math.sign(delta),55)){ok=false;break;}}
 if(!ok)continue;let g=lin(q,trial),clear=upper===q.a.e?g.lo:-g.hi;if(clear<minimum+.5)continue;let n=trial.reduce((sum,h,i)=>sum+Math.abs(h-v[i]),0);for(let p of pairs){if(p===q||p.shared)continue;let before=lin(p,v),after=lin(p,trial);if((before.lo>=minimum||before.hi<=-minimum)&&after.lo<minimum&&after.hi>-minimum)n+=5000;}if(n<cost){cost=n;best=trial;}}
 return best?{v:best,cost,upper}:null;}
 const order=pairs.slice().sort((a,b)=>Number(b.a.e.metroToll420||b.b.e.metroToll420)-Number(a.a.e.metroToll420||a.b.e.metroToll420));
 for(let pass=0;pass<4;pass++){let changed=false;for(let q of order){if(q.shared)continue;let g=lin(q,values);if(g.lo>=designGap||g.hi<=-designGap)continue;let a=q.a.e,b=q.b.e,first=g.lo+g.hi>=0?a:b;let options=[];for(let e of [first,first===a?b:a]){let deficit=designGap-(e===a?g.lo:-g.hi);if(deficit>65)continue;let result=trySeparate(q,e,deficit,values);if(result)options.push(result);}options.sort((a,b)=>a.cost-b.cost);if(!options.length)continue;values=options[0].v;let upper=options[0].upper;if(!upper.bridge){upper.bridge=true;upper.metroRaised420=true;stats.raisedBridges++;}changed=true;}if(!changed)break;}
 write();
 // Mark all genuinely separated upper decks as bridges, including previously existing ones.
 for(let q of pairs){let g=lin(q,values);if(q.shared)continue;let upper=g.lo>=minimum?q.a.e:g.hi<=-minimum?q.b.e:null;if(upper&&!upper.bridge&&!upper.skiTunnel){upper.bridge=true;upper.metroRaised420=true;stats.raisedBridges++;}}
 for(let e of edges){e.len=e.p.distanceTo(e.q);if(e.high||e.ramp||e.motorwayConnector||e.metroToll420){delete e.level327;const L=planar(e),d=(e.q.y-e.p.y)/L;e.verticalGrade={a:0,b:0,l:L};}}
 stats.gradeAdjusted=values.filter((h,i)=>Math.abs(h-baseline[i])>.01).length;
 stats.connectedAfter=networkConnected();
 window.metroRoadAudit448={stats,pairs,minimum,designGap};window.metroFinalRoadPairs483=collect;
 console.info('Metro448 initial road audit',stats);
 return stats;
}
metroRoadAudit448();
for(let e of edges)e.len=e.p.distanceTo(e.q);for(let b of transitStops)b.p.y=b.e.p.y+(b.e.q.y-b.e.p.y)*b.t;
// Remove dangling motorway and elevated branches before constructing navigation and road meshes.
{let removed=0,changed=true;while(changed){changed=false;const links=roadIncidence();for(let i=edges.length-1;i>=0;i--){const e=edges[i];if(e.parking||e.skiTunnel||e.metroToll420||e.busBay||transitStops.some(b=>b.e===e))continue;const dangling=[e.a,e.b].some(id=>links[id].length===1&&(e.high||e.ramp||e.bridge||e.cloudRoad||nodes[id].y-naturalGround(nodes[id].x,nodes[id].z)>5));if(!dangling)continue;edges.splice(i,1);for(const list of [rainbowRoads]){let j=list.indexOf(e);if(j>=0)list.splice(j,1);}removed++;changed=true;}}window.metroDanglingRoads527=removed;}
// Real single-entry turnaround roundabouts at actual street ends. Preserve node and edge identities.
var terminalRoundabouts=new Map();{
 let links=roadIncidence();for(let id=0;id<nodes.length;id++){let list=links[id];if(list.length!==1)continue;let e=list[0],p=nodes[id];if(e.parking||e.bridge||e.high||e.ramp||e.dirt||e.oneWay||e.flowDir||e.busOnly||e.skiTunnel||e.cloudRoad||e.len<40)continue;
 let d=p.clone().sub(e.a===id?e.q:e.p).setY(0).normalize(),n=new T.Vector3(-d.z,0,d.x);
 for(let radius of (e.lanes>1?[24,21,18,16]:[19,17,15,13,12,11])){let half=(e.lanes>1?7:radius<15?5.5:6)*LANE_GROWTH*1.15,outer=radius+half,mouth=Math.min(outer+3,Math.hypot(e.p.x-e.q.x,e.p.z-e.q.z)*.385);if(mouth<radius+1.8||e.len<mouth+18)continue;
 let safe=true;for(let j=0;j<24;j++){let a=j*Math.PI/12,xx=p.x+Math.cos(a)*(outer+3),zz=p.z+Math.sin(a)*(outer+3);if(waterGap(xx,zz)<5||Math.abs(naturalGround(xx,zz)-p.y)>15){safe=false;break;}}if(!safe)continue;
 for(let k of edges){if(k===e)continue;let dx=k.q.x-k.p.x,dz=k.q.z-k.p.z,t=T.MathUtils.clamp(((p.x-k.p.x)*dx+(p.z-k.p.z)*dz)/(dx*dx+dz*dz||1),0,1);if(Math.hypot(p.x-k.p.x-t*dx,p.z-k.p.z-t*dz)<outer+k.w/2+5&&Math.abs(p.y-(k.p.y+(k.q.y-k.p.y)*t))<8){safe=false;break;}}if(!safe)continue;
 terminalRoundabouts.set(id,{id,e,p,d,n,radius,half,outer,inner:radius-half,mouth,approachY:p.y+((e.a===id?e.q.y:e.p.y)-p.y)*mouth/Math.max(1,Math.hypot(e.p.x-e.q.x,e.p.z-e.q.z))});break;}
 }
}
let terminalRuntimeGrid=new Map();for(let q of terminalRoundabouts.values()){let pad=Math.max(q.outer,q.mouth,q.e.w/2)+12;spatialAdd(terminalRuntimeGrid,q,q.p.x-pad,q.p.x+pad,q.p.z-pad,q.p.z+pad);}
function terminalCircleAt(xx,zz,ref,margin=0){if(!terminalRoundabouts)return null;let candidates=terminalRuntimeGrid&&margin<=12?spatialAt(terminalRuntimeGrid,xx,zz):terminalRoundabouts.values();for(let q of candidates){if(Math.abs(q.p.y-ref)>8)continue;let dx=xx-q.p.x,dz=zz-q.p.z,r=Math.hypot(dx,dz),u=dx*q.d.x+dz*q.d.z,v=dx*q.n.x+dz*q.n.z;if(r<q.inner-margin)continue;if(r<=q.outer+margin||u>=-q.mouth-margin&&u<=-q.radius*.43&&Math.abs(v)<=q.e.w/2+(q.outer-q.e.w/2)*T.MathUtils.clamp((u+q.mouth)/(q.mouth-q.radius*.43),0,1)+margin)return q;}return null;}
function terminalSurfaceY(q,xx,zz){let u=(xx-q.p.x)*q.d.x+(zz-q.p.z)*q.d.z;return T.MathUtils.lerp(q.approachY,q.p.y,smooth((u+q.mouth)/Math.max(1,q.mouth-q.radius*.65)));}
function terminalRoundCurve(A,B,q){let path=new T.CurvePath(),angle=2.24,point=a=>{let p=q.p.clone().addScaledVector(q.d,q.radius*Math.cos(a)).addScaledVector(q.n,q.radius*Math.sin(a));p.y=terminalSurfaceY(q,p.x,p.z);return p;},tangent=a=>q.d.clone().multiplyScalar(Math.sin(a)).addScaledVector(q.n,-Math.cos(a)),entry=point(angle),exit=point(-angle),r1=Math.min(13,A.p.distanceTo(entry)*.49),r2=Math.min(13,B.p.distanceTo(exit)*.49);
 path.add(new T.CubicBezierCurve3(A.p,A.p.clone().addScaledVector(A.d,r1),entry.clone().addScaledVector(tangent(angle),-r1),entry));let pieces=6;for(let i=0;i<pieces;i++){let a=angle-2*angle*i/pieces,b=angle-2*angle*(i+1)/pieces,k=4/3*q.radius*Math.tan((a-b)/4),p=point(a),z=point(b);path.add(new T.CubicBezierCurve3(p,p.clone().addScaledVector(tangent(a),k),z.clone().addScaledVector(tangent(b),-k),z));}path.add(new T.CubicBezierCurve3(exit,exit.clone().addScaledVector(tangent(-angle),r2),B.p.clone().addScaledVector(B.d,-r2),B.p));return path;}

// Monotone cubic vertical curves with a common tangent at every highway seam.
function prepareHighwayGrades(){
 let links=roadIncidence();
 const length=e=>Math.hypot(e.q.x-e.p.x,e.q.z-e.p.z)||1;
 function slope(e,id){
  let sign=e.a===id?1:-1,current=(e.q.y-e.p.y)/length(e)*sign;
  let other=links[id].find(k=>k!==e&&k.high)||links[id].find(k=>k!==e&&k.motorwayConnector);
  if(!other)return current;
  let incoming=-(other.a===id?1:-1)*(other.q.y-other.p.y)/length(other);
  if(current*incoming<=0)return 0;
  let l=length(e),m=length(other);return (l+m)/(l/current+m/incoming);
 }
 for(let e of edges)if(e.high||e.ramp||e.motorwayConnector){let L=length(e),d=(e.q.y-e.p.y)/L;let a=slope(e,e.a),b=-slope(e,e.b);if(e.ramp||e.motorwayConnector){a=0;b=0;}if(Math.abs(d)<1e-8){a=b=0;}else{a=Math.sign(d)*Math.min(Math.abs(d),Math.max(0,a*Math.sign(d)));b=Math.sign(d)*Math.min(Math.abs(d),Math.max(0,b*Math.sign(d)));}e.verticalGrade={a,b,l:L};}
}
function metroSmoothRoads431(){
 const active=edges.filter(e=>!e.cloudRoad&&!e.skiTunnel&&!e.dirt&&!e.parking&&!e.ramp),links=roadIncidence(),L=e=>Math.hypot(e.q.x-e.p.x,e.q.z-e.p.z)||1;
 const protectedNode=id=>links[id].some(e=>e.bridge||e.ramp||e.skiTunnel||e.cloudRoad||e.parking);
 let moved=0;for(let pass=0;pass<14;pass++){let changes=[];for(let id=0;id<nodes.length;id++){let a=links[id].filter(e=>active.includes(e));if(a.length!==2||protectedNode(id)||a.some(e=>e.high!==a[0].high))continue;let p=nodes[id],n=a.map(e=>e.a===id?e.q:e.p),d=a.map(L),target=(n[0].y*d[1]+n[1].y*d[0])/(d[0]+d[1]);if(Math.abs(p.y-target)<.12)continue;let v=p.y+(target-p.y)*.28;changes.push([id,v]);}for(let [id,v] of changes){nodes[id].y=v;moved++;}}
 // Limit average grades before creating continuous vertical curves. Keep structural decks fixed where feasible.
 for(let pass=0;pass<Math.min(150,nodes.length);pass++){let change=false;for(let e of active){let cap=L(e)*(e.high?.032:.036),d=e.q.y-e.p.y;if(Math.abs(d)<=cap+.002)continue;let hi=d>0?e.b:e.a,lo=d>0?e.a:e.b;if(!protectedNode(hi)){nodes[hi].y=nodes[lo].y+cap;change=true;}else if(!protectedNode(lo)){nodes[lo].y=nodes[hi].y-cap;change=true;}}if(!change)break;}
 window.metroRoadSmooth431={adjustments:moved,roads:active.length};
}
function prepareJunctionLevels327(){
 const links=roadIncidence(),length=e=>Math.hypot(e.q.x-e.p.x,e.q.z-e.p.z),isJunction=id=>links[id].filter(e=>!e.dirt&&!e.parking).length>=3&&!links[id].some(e=>e.high||e.ramp||e.skiTunnel),protectedNode=id=>links[id].some(e=>e.bridge||e.high||e.ramp||e.skiTunnel||e.parking);
 const roads=edges.filter(e=>!e.high&&!e.ramp&&!e.bridge&&!e.skiTunnel&&!e.dirt&&!e.parking&&!e.cloudRoad);
 for(const e of roads){const l=length(e),a=isJunction(e.a)?Math.min(50,l*.22):0,b=isJunction(e.b)?Math.min(50,l*.22):0;if(a||b)e.level327={a:Math.min(a,l),b:Math.min(b,l),l};}
 // Keep a short link flat rather than squeezing an uphill transition between intersections.
 for(let pass=0;pass<nodes.length;pass++){let changed=false;for(const e of roads){let {a,b,l}=e.level327||{a:0,b:0,l:length(e)},room=Math.max(0,l-a-b),limit=room*(e.level327?.030:.036),d=e.q.y-e.p.y;if(Math.abs(d)<=limit+.001)continue;let high=d>0?e.b:e.a,low=d>0?e.a:e.b;if(!protectedNode(high)){nodes[high].y=nodes[low].y+limit;changed=true;}else if(!protectedNode(low)){nodes[low].y=nodes[high].y-limit;changed=true;}}if(!changed)break;}
 for(const e of roads){if(!e.level327)continue;let {a,b,l}=e.level327;if(l<a+b&&Math.abs(e.p.y-e.q.y)>.002)delete e.level327;}
 console.info('Metro327 level junction approaches',roads.filter(e=>e.level327).length);
}
function roadDeckY(e,t){
 if(e.newCoastalRoad&&window.metroMiamiTerrain536?.grid){
  const x=e.p.x+(e.q.x-e.p.x)*t,z=e.p.z+(e.q.z-e.p.z)*t,groundY=terrainMeshHeight(x,z);
  if(!e.bridge)return groundY;
  const gap=waterGap(x,z),deck=Math.max(2.2,e.p.y+(e.q.y-e.p.y)*t);
  return gap>=25?groundY:T.MathUtils.lerp(deck,groundY,smooth(Math.max(0,gap)/25));
 }
 if(e.level327){const {a,b,l}=e.level327;let d=t*l;if(d<=a)return e.p.y;if(d>=l-b)return e.q.y;let u=Math.max(0,Math.min(1,(d-a)/Math.max(.001,l-a-b)));return e.p.y+(e.q.y-e.p.y)*u*u*(3-2*u);}
 let g=e.verticalGrade;if(!g)return e.p.y+(e.q.y-e.p.y)*t;let u=t*t,v=u*t;return (2*v-3*u+1)*e.p.y+(v-2*u+t)*g.a*g.l+(-2*v+3*u)*e.q.y+(v-u)*g.b*g.l;
}
prepareHighwayGrades();
function metroLocalVertical431(){
 const links=roadIncidence(),length=e=>Math.hypot(e.q.x-e.p.x,e.q.z-e.p.z)||1,eligible=e=>!e.high&&!e.ramp&&!e.cloudRoad&&!e.skiTunnel&&!e.parking&&!e.dirt;
 function slope(e,id){let sign=e.a===id?1:-1,current=sign*(e.q.y-e.p.y)/length(e),arms=links[id].filter(k=>!k.dirt&&!k.parking);if(arms.length!==2)return 0;let other=arms.find(k=>k!==e);if(!other||!eligible(other)||other.level327)return 0;let incoming=-(other.a===id?1:-1)*(other.q.y-other.p.y)/length(other);if(current*incoming<=0)return 0;return Math.sign(current)*Math.min(.036,2*Math.abs(current*incoming)/(Math.abs(current)+Math.abs(incoming)));}
 for(let e of edges)if(eligible(e)&&!e.level327&&!e.motorwayConnector)e.verticalGrade={a:slope(e,e.a),b:-slope(e,e.b),l:length(e)};
 let max=0,steep=0;for(let e of edges.filter(e=>eligible(e)||e.high)){let l=length(e),worst=0;for(let i=0;i<40;i++)worst=Math.max(worst,Math.abs(roadDeckY(e,(i+1)/40)-roadDeckY(e,i/40))*40/l);max=Math.max(max,worst);if(worst>.09)steep++;}
 window.metroRoadSmooth431={...window.metroRoadSmooth431,maxGrade:max,overNinePercent:steep};
}
metroLocalVertical431();
function metroVerifyRoads448(){const a=window.metroRoadAudit448;if(!a)return;let s=a.stats;for(let q of a.pairs){let min=Infinity,max=-Infinity;for(let p of q.samples){let d=roadDeckY(q.a.e,p.t)-roadDeckY(q.b.e,p.u);min=Math.min(min,d);max=Math.max(max,d);}if(min>=25+1.35||max<=-25-1.35)continue;if(q.shared)s.sharedJunctionOverlaps++;s.unresolved.push({roads:[q.a.e.a,q.a.e.b,q.b.e.a,q.b.e.b],clearance:Math.max(0,min,-max),toll:!!(q.a.e.metroToll420||q.b.e.metroToll420),x:Math.round(q.samples[0].x),z:Math.round(q.samples[0].z)});}s.steep=[];for(let e of edges){let L=Math.hypot(e.q.x-e.p.x,e.q.z-e.p.z)||1,max=0;for(let i=0;i<40;i++)max=Math.max(max,Math.abs(roadDeckY(e,(i+1)/40)-roadDeckY(e,i/40))*40/L);s.maxGrade=Math.max(s.maxGrade,max);if(max>(e.high||e.ramp||e.motorwayConnector?.045:.065))s.steep.push({a:e.a,b:e.b,grade:max,toll:!!e.metroToll420});}s.criticalCrossings=s.unresolved.filter(q=>q.clearance<5.5);s.clearanceTarget=25;s.minimumVehicleClearance=5.5;window.metroRoadAudit448=s;console.info('Metro454 final road audit',s);}
metroVerifyRoads448();
function goldenRoadHeight(){return null;}
function goldenThroughNode(){return false;}
function pavementStart(e){return mouth(e,e.a)/flat(e.p,e.q);}
function pavementEnd(e){return 1-mouth(e,e.b)/flat(e.p,e.q);}
// Regional stops are planned on real local road segments before terrain and scenery.
// Keep the original stop IDs and reuse existing bays where they already serve a district.
const regionalDistricts=[
 ['downtown','Alder Bay',325,510,380],['east','Saltmere',1510,475,380],
 ['desertGate','Highwater',315,-590,380],['eastDesert','Northbank',770,-760,350],
 ['oasis','Rivermark',-610,-815,400],['westDesert','Westhaven',-1260,-215,400],
 ['farWest','Briarfield',-1210,-1280,400],['northRidge','Stonebridge',-105/1.23,-1838/1.23,200/1.23],['westSummit','Bellford',-705/1.23,-1380/1.23,190/1.23],['ridgeTown','Market Quarter',318/1.23,-1472/1.23,200/1.23],['eastSummit','East Quay',873/1.23,-1433/1.23,180/1.23],['market','Maple Hollow',120,-1220,390],
 ['obsidian','Old Market',395,-875,360],['ember','Clearwater Point',1400,-265,360],
 ['basalt','Shoreline',1600,250,350],['geothermal','Sunward',1450,920,350],
 ['coast','Civic Quay',650,780,350],['port','Port Alder',910,550,350],
 ['snow','Frostvale',-1450,-1010,400],['forest','Oakridge',-1180,795,400],
 ['village','Southgrove',-310,1080,360],['farm','Lantern Quarter',-690,300,350],['keys','Brookfield',260,1500,350],['pineHollow','Pine Hollow',-1630/1.23,-810/1.23,185/1.23],['cedarRidge','Cedar Ridge',-1390/1.23,-1300/1.23,180/1.23],['mapleCreek','Millbrook',-1060/1.23,-1350/1.23,185/1.23]
].map(([key,name,x,z,r])=>[key,name,Math.round(x*1.23),Math.round(z*1.23),Math.round(r*1.23)]);regionalDistricts.push(...metroNewDistricts420);
function planRegionalStops(){
 let reserved=new Set();
 function clearance(p,e){for(let k of edges){if(k===e)continue;let dx=k.q.x-k.p.x,dz=k.q.z-k.p.z,t=T.MathUtils.clamp(((p.x-k.p.x)*dx+(p.z-k.p.z)*dz)/(dx*dx+dz*dz||1),0,1);if(Math.hypot(p.x-k.p.x-dx*t,p.z-k.p.z-dz*t)<k.w/2+4.8&&Math.abs(p.y-(k.p.y+(k.q.y-k.p.y)*t))<9)return false;}return lavaDistance(p.x,p.z)>12;}
 for(let [key,name,xx,zz,radius] of regionalDistricts){
  let existing=transitStops.filter(b=>!reserved.has(b)).sort((a,b)=>Math.hypot(a.p.x-xx,a.p.z-zz)-Math.hypot(b.p.x-xx,b.p.z-zz));
  let reuse=existing.find(b=>Math.hypot(b.p.x-xx,b.p.z-zz)<100);
  let best=null;
  if(!reuse)for(let e of edges){
   if(e.busBay||e.high||e.bridge||e.ramp||e.dirt||e.parking||e.oneWay||e.flowDir||e.skiRoad&&key!=='snow')continue;
   let l=Math.hypot(e.q.x-e.p.x,e.q.z-e.p.z),m=e.p.clone().lerp(e.q,.5),dist=Math.hypot(m.x-xx,m.z-zz);if(l<(key==='snow'?105:120)||dist>radius||Math.abs(e.q.y-e.p.y)/l>.095)continue;
   let d=e.q.clone().sub(e.p).setY(0).normalize(),n=new T.Vector3(-d.z,0,d.x);
   for(let dir of [1,-1]){let p=m.clone().addScaledVector(n,dir*(e.w/2+4.2));if(transitStops.some(b=>Math.hypot(b.p.x-p.x,b.p.z-p.z)<72))continue;
    let safe=true;for(let u of [-44,-28,0,28,44]){let at=p.clone().addScaledVector(d,u).addScaledVector(n,dir*6.9);if(!clearance(at,e)){safe=false;break;}}if(!safe)continue;
    let score=Math.hypot(p.x-xx,p.z-zz)+Math.abs(e.q.y-e.p.y)*.6-(e.busOnly?60:0);if(!best||score<best.score)best={e,dir,t:.5,length:l,p,score};
   }
  }
  let b=reuse;if(best){b={...best,id:transitStops.length+1,people:[],lastBus:-Infinity};b.e.busBay=b;transitStops.push(b);}
  if(!b)b=existing.find(b=>Math.hypot(b.p.x-xx,b.p.z-zz)<=radius);
  if(b){b.region=key;b.regionName=name;reserved.add(b);}
 }
 console.info('Regional transit stops',transitStops.length,transitStops.filter(b=>b.region).map(b=>b.regionName));
}
planRegionalStops();
// Revalidate all bus bays after all network widening and merging, before mesh generation.
function bendSafeBay(e,links){if(e.high||e.ramp||e.motorwayConnector||e.skiTunnel)return false;for(let id of [e.a,e.b]){let list=links[id];if(list.length!==2)continue;let other=list.find(k=>k!==e);if(!other)continue;let a=(e.a===id?e.q:e.p).clone().sub(nodes[id]).setY(0).normalize(),b=(other.a===id?other.q:other.p).clone().sub(nodes[id]).setY(0).normalize();if(a.dot(b)>-.94)return false;}return true;}
function validateTransitBays(){
 let links=roadIncidence(),original=transitStops.slice(),placed=[],relocated=0;
 for(let e of edges)delete e.busBay;
 function eligible(e){return bendSafeBay(e,links)&&!e.busBay&&!e.high&&!e.bridge&&!e.ramp&&!e.dirt&&!e.parking&&!e.oneWay&&!e.flowDir&&!e.widthProfiles&&Math.hypot(e.q.x-e.p.x,e.q.z-e.p.z)>=108;}
 function layout(e,dir,t){let l=Math.hypot(e.q.x-e.p.x,e.q.z-e.p.z),d=e.q.clone().sub(e.p).setY(0).normalize(),n=new T.Vector3(-d.z*dir,0,d.x*dir),center=e.p.clone().lerp(e.q,t),p=center.clone().addScaledVector(n,e.w/2+4.2);
  let margin=id=>Math.max(18,...links[id].map(k=>k.w*.65))+10;if(Math.abs(roadDeckY(e,Math.max(0,t-44/l))-roadDeckY(e,Math.min(1,t+44/l)))/88>.055)return null;
  if(t*l<44+margin(e.a)||(1-t)*l<44+margin(e.b)||placed.some(b=>Math.hypot(b.p.x-p.x,b.p.z-p.z)<65))return null;
  for(let u of [-44,-32,-20,-9,0,9,20,32,44]){let extent=8.4*LANE_GROWTH*bayEase367((44-Math.abs(u))/29),outside=Math.abs(u)<=10?13.2:extent;for(let offset of [e.w/2+.25,e.w/2+outside*.5,e.w/2+outside]){let q=center.clone().addScaledVector(d,u).addScaledVector(n,offset);if(lavaDistance(q.x,q.z)<9||waterGap(q.x,q.z)<5)return null;
   for(let k of edges){if(k===e)continue;let dx=k.q.x-k.p.x,dz=k.q.z-k.p.z,f=T.MathUtils.clamp(((q.x-k.p.x)*dx+(q.z-k.p.z)*dz)/(dx*dx+dz*dz||1),0,1),yy=k.p.y+(k.q.y-k.p.y)*f;if(Math.abs(q.y-yy)>7)continue;let off=Math.hypot(q.x-k.p.x-f*dx,q.z-k.p.z-f*dz);if(off<k.w/2+2.5)return null;}
  }}p.y=roadDeckY(e,t);return {e,dir,t,length:l,p};
 }
 for(let b of original){let old=b.p.clone(),chosen=edges.includes(b.e)&&eligible(b.e)?layout(b.e,b.dir,b.t):null;
  if(!chosen){let nearby=edges.filter(eligible).sort((a,d)=>Math.hypot((a.p.x+a.q.x)/2-old.x,(a.p.z+a.q.z)/2-old.z)-Math.hypot((d.p.x+d.q.x)/2-old.x,(d.p.z+d.q.z)/2-old.z));let score=Infinity;
   for(let e of nearby.slice(0,60))for(let t of [.5,.4,.6,.33,.67])for(let dir of [b.dir,-b.dir]){let v=layout(e,dir,t);if(!v)continue;let d=Math.hypot(v.p.x-old.x,v.p.z-old.z)+(dir===b.dir?0:8);if(d<score){score=d;chosen=v;}}
  }
  if(!chosen)continue;if(chosen.e!==b.e||chosen.dir!==b.dir||Math.abs(chosen.t-b.t)>.001)relocated++;
  Object.assign(b,chosen);b.e.busBay=b;placed.push(b);
 }
 // Restore regional coverage, then distribute further stops along safe streets.
 let nextStopId=Math.max(0,...original.map(b=>b.id))+1;
 function addStop(v,region=null){let b={...v,id:nextStopId++,people:[],lastBus:-Infinity};if(region){b.region=region[0];b.regionName=region[1];}b.e.busBay=b;placed.push(b);return b;}
 function findBay(cx,cz,radius,spacing=95){
   let best=null,score=Infinity;
   for(let e of edges.filter(eligible)){
     let mx=(e.p.x+e.q.x)/2,mz=(e.p.z+e.q.z)/2;if(Math.hypot(mx-cx,mz-cz)>radius+e.len*.5)continue;
     for(let t of [.5,.38,.62,.3,.7])for(let dir of [1,-1]){
       let v=layout(e,dir,t);if(!v)continue;
       let d=Math.hypot(v.p.x-cx,v.p.z-cz);if(d>radius||placed.some(b=>Math.hypot(b.p.x-v.p.x,b.p.z-v.p.z)<spacing))continue;
       let cost=d+Math.abs(e.p.y-e.q.y)*1.5;if(cost<score){score=cost;best=v;}
     }
   }return best;
 }
 for(let region of regionalDistricts){let [key,name,cx,cz,r]=region;
   if(placed.some(b=>b.region===key&&Math.hypot(b.p.x-cx,b.p.z-cz)<r*1.5))continue;
   let v=findBay(cx,cz,r*1.5,68);if(v){for(let b of placed)if(b.region===key){delete b.region;delete b.regionName;}addStop(v,region);}
 }
 const centers=[[-1630,-810],[-1390,-1300],[-1060,-1350],[-1500,-200],[-1350,200],[-650,-200],[-400,220],[220,-150],[480,80],[850,260],[350,520],[800,800],[1050,1000],[1800,280],[1850,800],[200,-1100],[630,-1000],[-250,800],[-450,-600]];
 for(let pass=0;pass<2&&placed.length<38;pass++)for(let [cx,cz] of centers){if(placed.length>=38)break;let v=findBay(cx,cz,pass?410:260,pass?100:155);if(v)addStop(v);}
 transitStops.splice(0,transitStops.length,...placed);console.info('Verified roadside bus bays',placed.length,'relocated',relocated,'removed unsafe',original.length-placed.length);return {placed:placed.length,relocated,removed:original.filter(b=>!placed.includes(b)).length};
}
const verifiedTransitBays=validateTransitBays();
// All lanes open to ordinary traffic; retain bus stops and bays.
for(const e of edges){e.transitLane=false;e.busOnly=false;}transitEdges.length=0;

// Dedicated taxi lay-bys, planned before terrain, sidewalks, buildings and roads.
const taxiLaybys=new Map();
function planTaxiLaybys(){
 let links=roadIncidence(),used=new Set();
 for(let e of edges){
  let l=Math.hypot(e.q.x-e.p.x,e.q.z-e.p.z);
  if(!bendSafeBay(e,links)||e.high||e.ramp||e.bridge||e.riverBridge||e.six||e.busOnly||e.oneWay||e.flowDir||e.dirt||e.parking||e.busBay||e.widthProfiles||e.auxiliary||ring.includes(e.a)||ring.includes(e.b)||e.w>44||(e.lanes||1)>2||l<100||Math.abs(e.q.y-e.p.y)/l>(e.skiRoad?.077:.065))continue;
  for(let dir of [1,-1]){
   let id=dir===1?e.a:e.b;if(used.has(id))continue;
   let margin=i=>Math.max(12,...links[i].map(k=>k.w*.57))+7;
   let d=e.q.clone().sub(e.p).setY(0).normalize(),n=new T.Vector3(-d.z*dir,0,d.x*dir);
   let found=false;
   for(let f of [.5,.4,.6,.33,.67]){
    if(f*l<36.3+margin(e.a)||(1-f)*l<36.3+margin(e.b))continue;
    let center=e.p.clone().lerp(e.q,f),p=center.clone().addScaledVector(n,e.w/2+3.74),curb=center.clone().addScaledVector(n,e.w/2+8.8);
    if(inParking(p.x,p.z,12)||lavaDistance(p.x,p.z)<15||inGoldenRiver(p.x,p.z))continue;
    if([...taxiLaybys.values()].some(b=>Math.hypot(b.p.x-p.x,b.p.z-p.z)<48)||transitStops.some(b=>Math.hypot(b.p.x-p.x,b.p.z-p.z)<65))continue;
    let safe=true;
    for(let u of [-36.3,-22,-11,0,11,22,36.3]){for(let offset of [e.w/2+.2,e.w/2+5.5,e.w/2+10.34]){
     let q=center.clone().addScaledVector(d,u).addScaledVector(n,offset);
     if(lavaDistance(q.x,q.z)<6||inGoldenRiver(q.x,q.z)||inParking(q.x,q.z,2)){safe=false;break;}
     for(let k of edges){if(k===e)continue;let dx=k.q.x-k.p.x,dz=k.q.z-k.p.z,t=Math.max(0,Math.min(1,((q.x-k.p.x)*dx+(q.z-k.p.z)*dz)/(dx*dx+dz*dz||1)));if(Math.abs(q.y-(k.p.y+(k.q.y-k.p.y)*t))>6)continue;if(Math.hypot(q.x-k.p.x-dx*t,q.z-k.p.z-dz*t)<k.w/2+3){safe=false;break;}}
     if(!safe)break;
    }if(!safe)break;}
    if(!safe)continue;
    p.y=curb.y=roadDeckY(e,f);let b={id,e,dir,f,t:dir===1?f:1-f,length:l,p,curb,d:d.clone().multiplyScalar(dir)};e.taxiBay=b;taxiLaybys.set(id,b);used.add(id);found=true;break;
   }
   if(found)break;
  }
 }
}
planTaxiLaybys();
planStreetParking();
// Convert a subset of safe taxi destinations into ordinary marked curbside parking.
for(const b of taxiLaybys.values()){if(b.id%3!==0)continue;const e=b.e;b.streetParking=true;e.parkingBay={side:b.dir,t:b.f,half:33,width:7.48,length:b.length,x:b.p.x,z:b.p.z,mission:true};}
function planStreetParking(){let chosen=[],links=roadIncidence();for(let e of edges){let length=Math.hypot(e.q.x-e.p.x,e.q.z-e.p.z);if(chosen.length>=56)break;if(!bendSafeBay(e,links)||e.high||e.ramp||e.bridge||e.dirt||e.parking||e.busBay||e.taxiBay||e.oneWay||e.flowDir||e.widthProfiles||e.auxiliary||e.busOnly||length<110||Math.abs(e.q.y-e.p.y)/length>.035)continue;let dx=(e.q.x-e.p.x)/length,dz=(e.q.z-e.p.z)/length;for(let side of [1,-1]){let t=.5,half=33,width=5.72,x=(e.p.x+e.q.x)/2-dz*side*(e.w/2+width/2),z=(e.p.z+e.q.z)/2+dx*side*(e.w/2+width/2);if(length*.5<half+Math.max(...[...links[e.a],...links[e.b]].map(k=>k.w*.7))+15||chosen.some(q=>Math.hypot(x-q.x,z-q.z)<90)||waterGap(x,z)<35||inParking(x,z,20))continue;let safe=true;for(let u of [-33,-16.5,0,16.5,33]){let xx=x+dx*u,zz=z+dz*u;if(waterGap(xx,zz)<20||edges.some(k=>{if(k===e)return false;let ax=k.q.x-k.p.x,az=k.q.z-k.p.z,f=Math.max(0,Math.min(1,((xx-k.p.x)*ax+(zz-k.p.z)*az)/(ax*ax+az*az||1)));return Math.hypot(xx-k.p.x-f*ax,zz-k.p.z-f*az)<k.w/2+11;})){safe=false;break;}}if(!safe)continue;e.parkingBay={side,t,half,width,length,x,z};chosen.push(e.parkingBay);break;}}}
// Audit again after street parking and terminal geometry have been planned. Never silently delete protected roads.
if(window.metroFinalRoadPairs483){let pairs=window.metroFinalRoadPairs483(),removed=0;for(const q of pairs){for(const road of [q.a,q.b]){let e=road.e;if(!e.parkingBay||e.parkingBay.mission)continue;let conflict=q.samples.some(p=>{let t=road===q.a?p.t:p.u,u=road===q.a?p.u:p.t,other=road===q.a?q.b.e:q.a.e,lateral=(p.x-road.p.x)*road.nx+(p.z-road.p.z)*road.nz;return Math.abs(roadDeckY(e,t)-roadDeckY(other,u))<6.85&&Math.sign(lateral)===e.parkingBay.side&&Math.abs(lateral)>widthAt(e,t)/2+.15;});if(conflict){delete e.parkingBay;removed++;}}}if(removed)pairs=window.metroFinalRoadPairs483();const issues=[];for(const q of pairs){let lo=Infinity,hi=-Infinity;for(const p of q.samples){let d=roadDeckY(q.a.e,p.t)-roadDeckY(q.b.e,p.u);lo=Math.min(lo,d);hi=Math.max(hi,d);}if(lo<6.85&&hi>-6.85)issues.push({roads:[q.a.e.a,q.a.e.b,q.b.e.a,q.b.e.b],clearance:Math.max(0,lo,-hi),x:Math.round(q.samples[0].x),z:Math.round(q.samples[0].z)});}window.metroFinalRoadAudit483={pairs:pairs.length,critical:issues,connected:networkConnected(),parkingBays:edges.filter(e=>e.parkingBay).length,removedConflictingParkingBays:removed};console.info('Metro483 final road geometry audit',window.metroFinalRoadAudit483);}

var metroFuelSites504=[],metroFuelState504={owner:'',tanks:{},last:null,session:null,saveAt:0,uiAt:0,notice:''};
function metroPlanFuel504(){
 const links=roadIncidence(),original=edges.slice(),rank=original.filter(e=>!e.high&&!e.ramp&&!e.bridge&&!e.skiTunnel&&!e.dirt&&!e.parking&&!e.oneWay&&!e.flowDir&&!e.cloudRoad&&!e.cloudStreet&&!e.busOnly&&!e.busBay&&!e.taxiBay&&!e.parkingBay&&links[e.a].length<=3&&links[e.b].length<=3&&Math.hypot(e.q.x-e.p.x,e.q.z-e.p.z)>=105&&Math.hypot(e.q.x-e.p.x,e.q.z-e.p.z)<=350&&Math.abs(e.q.y-e.p.y)<5).sort((a,b)=>Math.hypot(b.q.x-b.p.x,b.q.z-b.p.z)-Math.hypot(a.q.x-a.p.x,a.q.z-a.p.z));
 const gap=(p,e)=>{let dx=e.q.x-e.p.x,dz=e.q.z-e.p.z,t=Math.max(0,Math.min(1,((p.x-e.p.x)*dx+(p.z-e.p.z)*dz)/(dx*dx+dz*dz||1)));return Math.hypot(p.x-e.p.x-t*dx,p.z-e.p.z-t*dz)-e.w/2;};
 for(let e of rank){if(metroFuelSites504.length>=6)break;if(links[e.a].length>=4||links[e.b].length>=4)continue;let len=Math.hypot(e.q.x-e.p.x,e.q.z-e.p.z),dx=(e.q.x-e.p.x)/len,dz=(e.q.z-e.p.z)/len,off=e.w/2+27;
 for(let dir of [1,-1]){let a=dir===1?e.a:e.b,b=dir===1?e.b:e.a,A=nodes[a],B=nodes[b],ux=dx*dir,uz=dz*dir,nx=-uz,nz=ux,lead=Math.min(55,len*.30),yy=(A.y+B.y)/2,P={x:A.x+ux*lead+nx*off,z:A.z+uz*lead+nz*off,y:yy},Q={x:B.x-ux*lead+nx*off,z:B.z-uz*lead+nz*off,y:yy},mid={x:(P.x+Q.x)/2,z:(P.z+Q.z)/2,y:yy};
 const curveMiddle=(u,v,w,r)=>({x:(u.x+3*v.x+3*w.x+r.x)/8,y:(u.y+3*v.y+3*w.y+r.y)/8,z:(u.z+3*v.z+3*w.z+r.z)/8}),entryC1={x:A.x+ux*lead*.35,y:A.y+(yy-A.y)*.35,z:A.z+uz*lead*.35},entryC2={x:P.x-ux*lead*.35,y:A.y+(yy-A.y)*.65,z:P.z-uz*lead*.35},exitC1={x:Q.x+ux*lead*.35,y:yy+(B.y-yy)*.35,z:Q.z+uz*lead*.35},exitC2={x:B.x-ux*lead*.35,y:yy+(B.y-yy)*.65,z:B.z-uz*lead*.35},entryMid=curveMiddle(A,entryC1,entryC2,P),exitMid=curveMiddle(Q,exitC1,exitC2,B),routePoints=[A,entryMid,P,Q,exitMid,B];
 if(metroFuelSites504.some(v=>Math.hypot(v.x-mid.x,v.z-mid.z)<600)||Math.hypot(mid.x-40,mid.z-40)<130)continue;
 let safe=true;for(let seg=1;seg<routePoints.length;seg++){let p=routePoints[seg-1],q=routePoints[seg],count=Math.ceil(Math.hypot(q.x-p.x,q.z-p.z)/5);for(let k=1;k<count;k++){let t=k/count,v={x:p.x+(q.x-p.x)*t,z:p.z+(q.z-p.z)*t},vy=p.y+(q.y-p.y)*t;if(waterGap(v.x,v.z)<20||Math.abs(naturalGround(v.x,v.z)-vy)>8||inParking(v.x,v.z,18)){safe=false;break;}if(Math.hypot(v.x-A.x,v.z-A.z)<22||Math.hypot(v.x-B.x,v.z-B.z)<22)continue;if(edges.some(o=>o!==e&&gap(v,o)<9)){safe=false;break;}}if(!safe)break;}
 if(!safe)continue;for(let side of [-1,1]){let v={x:mid.x+nx*side*10,z:mid.z+nz*side*10};if(waterGap(v.x,v.z)<20||original.some(o=>gap(v,o)<4))safe=false;}if(!safe)continue;
 let pathIds=[a,...routePoints.slice(1,-1).map(p=>N(p.x,p.z,p.y)),b],segments=[];for(let k=1;k<pathIds.length;k++){edge(pathIds[k-1],pathIds[k],Math.max(8,LANE_WIDTH),false,false);let road=edges.at(-1);Object.assign(road,{oneWay:true,flowDir:1,lanes:1,roadClass:'local',metroFuel504:true,metroFuelCurve504:true});segments.push(road);}
 links[a].push(segments[0]);links[b].push(segments.at(-1));for(let k=0;k<pathIds.length-2;k++)links[pathIds[k+1]]=[segments[k],segments[k+1]];
 metroFuelSites504.push({id:metroFuelSites504.length+1,x:mid.x,z:mid.z,y:yy,ux,uz,nx,nz,e:segments[2],segments});break;
 }
 }window.metroFuelRoads504={stations:metroFuelSites504.length,oneWaySegments:metroFuelSites504.reduce((n,q)=>n+q.segments.length,0),curvedEntries:metroFuelSites504.length,curvedExits:metroFuelSites504.length};
}
try{metroPlanFuel504();}catch(e){console.warn('Fuel station site planning',e);}

const metroGradeLinks441=roadIncidence();
function gradeRoadRecord(e){function endpoint(id){let p=nodes[id].clone();if(e.ramp&&freewayRampNodes.has(id)&&e.mergeHeading){let high=edges.find(k=>k.high&&(k.a===id||k.b===id)),d=e.mergeHeading;p.addScaledVector(new T.Vector3(-d.z,0,d.x),(high?.w||0)/2+e.w/2-.2);}return p;}let p=endpoint(e.a),q=endpoint(e.b),dx=q.x-p.x,dz=q.z-p.z,r=Math.max(e.w, ...metroGradeLinks441[e.a].map(k=>k.w),...metroGradeLinks441[e.b].map(k=>k.w))/2+65;return {...e,p,q,dx,dz,l2:dx*dx+dz*dz||1,minX:Math.min(p.x,q.x)-r,maxX:Math.max(p.x,q.x)+r,minZ:Math.min(p.z,q.z)-r,maxZ:Math.max(p.z,q.z)+r};}
roadGrades=edges.filter(e=>!e.bridge&&!e.skiTunnel&&!e.cloudRoad).map(gradeRoadRecord);
roadClearanceGrid=new Map();for(let edge of edges.filter(e=>!e.skiTunnel&&!e.bridge&&(e.high||e.ramp||e.snowClimb||e.motorwayConnector))){let e=gradeRoadRecord(edge);spatialAdd(roadClearanceGrid,e,e.minX,e.maxX,e.minZ,e.maxZ);}
junctionGradeGrid=new Map();{let links=roadIncidence();for(let i=0;i<nodes.length;i++){let es=links[i];if(es.length<2||es.every(e=>e.bridge)||es.some(e=>e.cloudRoad||e.parking))continue;let p=nodes[i],r=Math.max(...es.map(e=>e.w))/2+22,low=Math.min(p.y,...es.map(e=>{let other=e.a===i?e.q:e.p;return p.y+(other.y-p.y)*Math.min(.39,r/Math.max(1,e.len));}));spatialAdd(junctionGradeGrid,{p,r,low},p.x-r-12,p.x+r+12,p.z-r-12,p.z+r+12);}}gradeGrid=new Map();for(let e of roadGrades)spatialAdd(gradeGrid,e,e.minX,e.maxX,e.minZ,e.maxZ);metroMountainCuts425=new Map();for(let e of edges){if(e.skiTunnel||e.cloudRoad||e.parking)continue;if(e.cloudStreet)continue;let dx=e.q.x-e.p.x,dz=e.q.z-e.p.z,l2=dx*dx+dz*dz;if(l2<1)continue;let pad=e.w/2+240;spatialAdd(metroMountainCuts425,{e,dx,dz,l2},Math.min(e.p.x,e.q.x)-pad,Math.max(e.p.x,e.q.x)+pad,Math.min(e.p.z,e.q.z)-pad,Math.max(e.p.z,e.q.z)+pad);}
const metroHeightGrid433=new Float32Array(921*821).fill(NaN);
metroShoreGrid433=new Float32Array(921*821).fill(NaN);

// Miami V2 keeps the original game systems and replaces its terrain with Miami's coastal lowlands.
const MIAMI_TERRAIN_ONLY_V2=false,MIAMI_WORLD_SCALE_V2=1;
const miamiMainlandV2=[[-4700,-4200],[940,-4200],[1200,-3600],[1310,-2800],[1430,-2050],[1350,-1180],[1590,-420],[1510,450],[1650,1350],[1530,2250],[1650,3200],[1870,4200],[-4700,4200]];
const miamiFloridaBayV2=[[-4700,-4200],[-4700,-3110],[-4220,-2960],[-3650,-3080],[-3100,-3510],[-2740,-4200]];
const miamiBiscayneBayV2=[[1040,-4200],[1650,-3520],[1620,-2670],[1880,-1830],[1700,-950],[1950,-80],[1730,830],[1930,1710],[1720,2630],[1990,3520],[2230,4200],[3050,4200],[3210,3440],[3020,2570],[3190,1680],[2980,730],[3080,-260],[2910,-1240],[3040,-2220],[2800,-3230],[2480,-4200]];
const miamiEllipseV2=(cx,cz,rx,rz,seed)=>Array.from({length:48},(_,i)=>{let a=i*Math.PI*2/48,w=1+.035*Math.sin(a*3+seed)+.022*Math.cos(a*5-seed);return [cx+Math.cos(a)*rx*w,cz+Math.sin(a)*rz*w];});
const miamiIslandsV2=[
 miamiEllipseV2(2990,1180,190,2340,1.4), // Saltmere barrier island
 miamiEllipseV2(2380,-2470,250,1080,2.1), // Key Biscayne
 miamiEllipseV2(2640,-900,85,190,.8), // Virginia Key
 miamiEllipseV2(2350,2820,72,115,1.2),
 miamiEllipseV2(2270,2460,55,82,2.6),
 miamiEllipseV2(2520,-3330,65,130,1.8),
 miamiEllipseV2(2700,-3600,48,90,3.2),
 miamiEllipseV2(2040,-3220,50,75,4.1),
 miamiEllipseV2(-4140,-3500,145,220,2.9),
 miamiEllipseV2(-3700,-3650,110,160,3.8)
];
const miamiWaterPathsV2=[
 {name:'Alder River',width:44,points:[[-2210,1320],[-1850,1190],[-1500,1080],[-1190,980],[-870,850],[-560,740],[-240,650],[70,535],[360,420],[650,310],[930,210],[1160,100],[1430,30]]},
 {name:'Little River',width:29,points:[[-570,2780],[-330,2580],[-120,2370],[120,2180],[390,2000],[660,1850],[920,1680],[1200,1570],[1480,1510]]},
 {name:'Northglass River',width:54,points:[[-3710,4100],[-3410,3420],[-3560,2750],[-3190,2110],[-3380,1430],[-3020,760],[-3230,80],[-2860,-600],[-3070,-1310],[-2670,-2040],[-2860,-2770],[-2490,-3510],[-2580,-4200]]},
 {name:'Westmere Run',width:37,points:[[-1880,4100],[-2210,3440],[-1970,2740],[-2310,2040],[-1980,1320],[-2270,590],[-1970,-160],[-2210,-920],[-1840,-1660],[-2110,-2420],[-1740,-3180],[-1810,-4200]]}
];
const miamiTreeIslandsV2=[
 [-3650,2980,180,240,2.2],[-3150,2150,150,180,2.6],[-2780,1280,210,145,2.4],[-3480,500,160,230,2.8],[-2950,-380,190,175,2.6],[-3400,-1440,220,160,2.4],[-2550,-2200,150,250,2.2],[-3050,-3110,190,140,2.5],[-1600,3120,130,180,2.1],[-1320,1510,100,145,2.0],[-1640,-420,135,180,2.0],[-1280,-2180,150,130,2.1]
];
function miamiRiverDistanceV2(x,z){let best=Infinity;for(const r of miamiWaterPathsV2){for(let i=1;i<r.points.length;i++){let [ax,az]=r.points[i-1],[bx,bz]=r.points[i],dx=bx-ax,dz=bz-az,den=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/den));best=Math.min(best,Math.hypot(x-ax-dx*t,z-az-dz*t)-r.width/2);}}return best;}
metroNature435=metroNature435||{lakes:[],rivers:[],ranges:[],peaks:[],waterCells:new Map()};
window.metroNature435={name:'Alder Reach',lakes:metroNature435.lakes.length,rivers:metroNature435.rivers.length,ranges:metroNature435.ranges.length,terrain:'fictional coastal highlands'};
const miamiTerrainGridWidth536=921,miamiTerrainGridHeight536=821,miamiTerrainHeightMin536=-6,miamiTerrainHeightMax536=28;
let miamiTerrainData536=null;
function miamiGridCoords536(x,z){let gx=Math.max(0,Math.min(920,(x+4600)/10)),gz=Math.max(0,Math.min(820,(z+4100)/10)),x0=Math.min(919,Math.floor(gx)),z0=Math.min(819,Math.floor(gz));return{x0,x1:x0+1,z0,z1:z0+1,u:gx-x0,v:gz-z0};}
function miamiSampleGap536(x,z){if(!miamiTerrainData536||x< -4600||x>4600||z< -4100||z>4100)return -127;let d=miamiTerrainData536.gap,q=miamiGridCoords536(x,z),a=d[q.z0*921+q.x0],b=d[q.z0*921+q.x1],c=d[q.z1*921+q.x0],f=d[q.z1*921+q.x1];return(a*(1-q.u)+b*q.u)*(1-q.v)+(c*(1-q.u)+f*q.u)*q.v;}
