const transitStops=[],transitEdges=[];function auxiliaryExtent(e,t,side,kind=null){let w=0;for(let p of e.auxiliary||[]){if(p.side!==side||kind&&p.kind!==kind)continue;let distance=(p.fromA?t:1-t)*e.len;w=Math.max(w,LANE_WIDTH*smooth(1-distance/p.length));}return w;}function bayEase367(t){t=Math.max(0,Math.min(1,t));return t*t*t*(t*(t*6-15)+10);}
function bayExtent(e,t,side){let b=e.busBay,extent=auxiliaryExtent(e,t,side),tax=e.taxiBay,p=e.parkingBay;if(p&&p.side===side)extent=Math.max(extent,p.width*bayEase367((p.half-Math.abs((t-p.t)*p.length))/14.3));if(tax&&!tax.streetParking&&side===tax.dir)extent=Math.max(extent,6.8*1.10*1.10*bayEase367((36.3-Math.abs((t-tax.f)*tax.length))/25.3));if(!b||side!==b.dir)return extent;let v=(t-b.t)*b.length;return Math.max(extent,8.4*LANE_GROWTH*bayEase367((44-Math.abs(v))/29));}
function expandTransitCorridors(){let added=0;for(let e of edges){if(added>=24)break;let l=Math.hypot(e.q.x-e.p.x,e.q.z-e.p.z),mx=(e.p.x+e.q.x)/2,mz=(e.p.z+e.q.z)/2;if(e.lanes!==1||e.dirt||e.bridge||e.parking||e.high||e.oneWay||e.flowDir||e.skiRoad||e.widthProfiles||l<105||Math.abs(e.q.y-e.p.y)/l>.05||!((mx>-430&&mx<350&&mz>-360&&mz<420)||(mx>650&&mx<1200&&mz>-400&&mz<430)||(mx>350&&mx<1450&&mz>500&&mz<1350)))continue;
let safe=true;for(let t of [.22,.38,.5,.62,.78]){let x=e.p.x+(e.q.x-e.p.x)*t,z=e.p.z+(e.q.z-e.p.z)*t;for(let other of edges){if(other===e||other.a===e.a||other.a===e.b||other.b===e.a||other.b===e.b)continue;let dx=other.q.x-other.p.x,dz=other.q.z-other.p.z,f=Math.max(0,Math.min(1,((x-other.p.x)*dx+(z-other.p.z)*dz)/(dx*dx+dz*dz||1)));if(Math.hypot(x-other.p.x-f*dx,z-other.p.z-f*dz)<18+other.w/2+7){safe=false;break;}}if(!safe)break;}if(safe){e.w=36;e.lanes=2;e.transitLane=true;added++;}}return added;}
const expandedTransitCount=expandTransitCorridors();
function planTransit(){let eligible=edges.filter(e=>!e.high&&!e.bridge&&!e.dirt&&!e.parking&&!e.oneWay&&!e.flowDir&&!e.widthProfiles&&Math.hypot(e.q.x-e.p.x,e.q.z-e.p.z)>=150&&Math.abs(e.q.y-e.p.y)/Math.hypot(e.q.x-e.p.x,e.q.z-e.p.z)<.06);eligible.sort((a,b)=>Math.abs((a.p.x+a.q.x)/2-260)-Math.abs((b.p.x+b.q.x)/2-260));for(let e of eligible){if(transitStops.length>=22)break;let l=Math.hypot(e.q.x-e.p.x,e.q.z-e.p.z),d=e.q.clone().sub(e.p).setY(0).normalize(),n=new T.Vector3(-d.z,0,d.x);for(let dir of [transitStops.length%2?1:-1,transitStops.length%2?-1:1]){let p=e.p.clone().lerp(e.q,.5).addScaledVector(n,dir*(e.w/2+4.2));if(transitStops.some(b=>b.p.distanceTo(p)<125))continue;let safe=true;for(let u of [-43,-22,0,22,43]){let q=p.clone().addScaledVector(d,u).addScaledVector(n,dir*7);for(let k of edges){if(k===e)continue;let dx=k.q.x-k.p.x,dz=k.q.z-k.p.z,t=T.MathUtils.clamp(((q.x-k.p.x)*dx+(q.z-k.p.z)*dz)/(dx*dx+dz*dz||1),0,1);if(Math.hypot(q.x-k.p.x-dx*t,q.z-k.p.z-dz*t)<k.w/2+8){safe=false;break;}}if(!safe)break;}if(!safe)continue;let b={e,dir,t:.5,length:l,p,id:transitStops.length+1,people:[],lastBus:-Infinity};e.busBay=b;transitStops.push(b);break;}}for(let e of edges){if(e.lanes>=2&&e.len>=45&&!e.widthProfiles&&!e.dirt&&!e.bridge&&!e.parking&&!e.oneWay&&!e.flowDir&&(!e.high||e.lanes>=3)&&Math.abs(e.q.y-e.p.y)/Math.max(1,Math.hypot(e.q.x-e.p.x,e.q.z-e.p.z))<.075){e.transitLane=true;transitEdges.push(e);}}console.info('Transit stops / reserved corridors',transitStops.length,transitEdges.length,'widened',expandedTransitCount);}
planTransit();
// Classify local streets and preserve wide main roads. Retain existing stop IDs.
const roadLinks=nodes.map(()=>[]);for(let e of edges){roadLinks[e.a].push(e);roadLinks[e.b].push(e);}
for(let e of edges){e.transitLane=false;if(e.oneWay){e.w=12.6;continue;}if(e.parking){e.lanes=1;e.w=18;delete e.widthProfiles;continue;}if(e.dirt||e.flowDir)continue;let main=e.high||e.bridge||e.six,collector=e.collector&&e.len>=175&&[e.a,e.b].some(id=>roadLinks[id].some(k=>k!==e&&(k.high||k.collector&&k.len>=175)));e.lanes=main?(e.six?3:Math.max(2,e.lanes)):collector?2:1;e.w=2*e.lanes*LANE_WIDTH;delete e.widthProfiles;}
// Demand-weighted continuous bus corridors, including short approaches.
function transitStreetEligible(e){let l=Math.hypot(e.q.x-e.p.x,e.q.z-e.p.z);return !e.high&&!e.bridge&&!e.ramp&&!e.dirt&&!e.parking&&!e.oneWay&&!e.flowDir&&!e.volcanic&&!e.skiRoad&&!ring.includes(e.a)&&!ring.includes(e.b)&&l>=18&&Math.abs(e.q.y-e.p.y)/Math.max(1,l)<.075;}
function transitCorridor(from,to,allowMain=false){let dist=new Map([[from,0]]),prev=new Map(),q=[from];while(q.length){q.sort((a,b)=>dist.get(b)-dist.get(a));let u=q.pop();if(u===to)break;for(let e of roadLinks[u]){if(!transitStreetEligible(e)&&!(allowMain&&!e.dirt&&!e.parking&&!e.oneWay&&!e.flowDir&&!e.skiRoad))continue;let v=e.a===u?e.b:e.a,d=dist.get(u)+e.len*(allowMain&&e.high?.68:1);if(d<(dist.get(v)??Infinity)){dist.set(v,d);prev.set(v,{u,e});if(!q.includes(v))q.push(v);}}}let path=[];for(let u=to;u!==from;){let p=prev.get(u);if(!p)return [];path.unshift(p.e);u=p.u;}return path;}
transitEdges.length=0;
const transitDemand=new Map();
for(let [from,to,weight] of [[north,ne,3],[ne,east,2],[east,se,3],[south,se,2],[west,sw,2],[h2,e2,4],[e0,e4,5],[e2,e4,4],[e6,e2,5],[port,e1,3],[port,coast,3],[coast,e2,3],[e4,e3,2],[north,desertExit,3],[e0,port,3],[e3,coast,2]])for(let e of transitCorridor(from,to,true))transitDemand.set(e,(transitDemand.get(e)||0)+weight);
for(let b of transitStops)transitDemand.set(b.e,(transitDemand.get(b.e)||0)+2);
function reserveTransitPath(path){for(let e of path){if(!transitStreetEligible(e)||e.transitLane)continue;const previous=e.lanes||1;e.lanes=Math.max(2,previous+1);e.w=e.lanes*2*LANE_WIDTH;delete e.widthProfiles;e.transitLane=true;transitEdges.push(e);}}
const corridorCandidates=[[h3,e2],[e0,e4],[e6,e2],[e2,e4],[e0,e2],[north,ne],[ne,east],[east,se],[south,se],[west,sw],[e1,port],[port,coast],[coast,e2],[h2,ne],[north,nw],[sw,nw]].map(([from,to],i)=>{let path=transitCorridor(from,to);return {i,path,length:path.reduce((d,e)=>d+e.len,0),score:path.reduce((d,e)=>d+e.len*(transitDemand.get(e)||0),0)};}).filter(c=>c.path.length&&c.length>=100);
for(let c of corridorCandidates.filter(c=>c.i<2))reserveTransitPath(c.path);
corridorCandidates.sort((a,b)=>b.score/b.length-a.score/a.length||b.length-a.length);
for(let c of corridorCandidates){let additional=c.path.filter(e=>!e.transitLane);if(!additional.length||transitEdges.length>=24||additional.length+transitEdges.length>32)continue;reserveTransitPath(c.path);}
for(let e of edges){if(e.transitLane||!transitStreetEligible(e)||e.len>110)continue;if(roadLinks[e.a].some(k=>k.transitLane)&&roadLinks[e.b].some(k=>k.transitLane))reserveTransitPath([e]);}
edge(h2,e6,2*LANE_WIDTH);const eastBusLink=edges.at(-1);Object.assign(eastBusLink,{busOnly:true,lanes:1,flowDir:0,oneWay:false,transitLane:false});

// Bus-only regional connections are planned before terrain, intersections and scenery.
const regionalBusRoads=[],regionalBusBuild=[];
function buildRegionalBusLink(region,from,to){
 if(from===to||from<0||to<0||edges.some(e=>e.a===from&&e.b===to||e.a===to&&e.b===from))return false;
 const A=nodes[from],B=nodes[to],dx=B.x-A.x,dz=B.z-A.z,len=Math.hypot(dx,dz);if(len<100||len>700)return false;
 const nx=-dz/len,nz=dx/len;
 function pointSafe(p,q){
  let l=Math.hypot(q.x-p.x,q.z-p.z);if(l<48||Math.abs(q.y-p.y)>l*.085)return false;
  // Reject geometric crossings of other paved roads except at the actual joined endpoints.
  for(let e of edges){if(e.dirt)continue;let ux=q.x-p.x,uz=q.z-p.z,vx=e.q.x-e.p.x,vz=e.q.z-e.p.z,den=ux*vz-uz*vx;if(Math.abs(den)<.001)continue;let ex=e.p.x-p.x,ez=e.p.z-p.z,t=(ex*vz-ez*vx)/den,u=(ex*uz-ez*ux)/den;if(t>.003&&t<.997&&u>.003&&u<.997)return false;}
  let steps=Math.ceil(l/12);for(let i=0;i<=steps;i++){let t=i/steps,xx=p.x+(q.x-p.x)*t,zz=p.z+(q.z-p.z)*t,yy=p.y+(q.y-p.y)*t;
   if(outsideMainWorld(xx,zz)||lavaDistance(xx,zz)<21||oasisRadius(xx,zz)<1.6)return false;
   if(region==='snow'&&skiPisteDistance(xx,zz)<10)return false;
   if(Math.abs(naturalGround(xx,zz)-yy)>(region==='snow'?55:33))return false;
   if(Math.min(Math.hypot(xx-A.x,zz-A.z),Math.hypot(xx-B.x,zz-B.z))<43)continue;
   for(let e of edges){if(e.dirt)continue;let ex=e.q.x-e.p.x,ez=e.q.z-e.p.z,u=Math.max(0,Math.min(1,((xx-e.p.x)*ex+(zz-e.p.z)*ez)/(ex*ex+ez*ez||1))),gap=Math.hypot(xx-e.p.x-u*ex,zz-e.p.z-u*ez);
    if(gap<e.w*.57+13&&Math.abs(yy-(e.p.y+(e.q.y-e.p.y)*u))<20)return false;
   }
  }return true;
 }
 let choices=[[A,B]];for(let off of [55,-55,90,-90,135,-135,185,-185,230,-230]){let m=new T.Vector3((A.x+B.x)/2+nx*off,(A.y+B.y)/2,(A.z+B.z)/2+nz*off);choices.push([A,m,B]);}
 for(let pts of choices){if(!pts.slice(1).every((q,i)=>pointSafe(pts[i],q)))continue;
  let ids=[from,...pts.slice(1,-1).map(p=>N(p.x,p.z,p.y)),to],added=[];
  for(let i=1;i<ids.length;i++){edge(ids[i-1],ids[i],2*LANE_WIDTH);let e=edges.at(-1);Object.assign(e,{busOnly:true,lanes:1,flowDir:0,oneWay:false,transitLane:false,busRegion:region,volcanic:region==='volcano',skiRoad:region==='snow'});added.push(e);regionalBusRoads.push(e);roadLinks[e.a]??=[];roadLinks[e.b]??=[];roadLinks[e.a].push(e);roadLinks[e.b].push(e);}
  regionalBusBuild.push({region,from,to,meters:Math.round(added.reduce((n,e)=>n+e.len,0))});return true;
 }return false;
}
const regionalBusPairs=[
 ['desert',p=>p.x<520&&p.z< -900,[[desertA,oasisNode],[serviceNode,desertC],[oasisNode,southWest],[northWest,farWest],[marketNode,desertC],[westVillage,marketNode],[desertJoin,eastVillage],[desertB,marketNode]]],
 ['volcano',p=>p.x>1030&&p.z< -230,[[obsidianNorth,lavaVillage],[obsidianCenter,lavaJunction],[obsidianSouth,lavaVillage],[volcanicEntry,obsidianWest],[basaltWest,greenTerrace],[basaltMiddle,greenWest],[basaltCenter,greenWest],[basaltEntry,greenTerrace]]],
 ['snow',p=>p.x< -1120&&p.z> -80&&p.z<880,[[skiRoute[1],skiRoute[3]],[skiRoute[2],skiRoute[4]],[skiRoute[4],skiRoute[6]],[skiRoute[5],skiRoute[7]],[skiRoute[6],skiRoute[8]],[skiRoute[7],skiLot],[skiRoute[8],skiLot],[skiRoute[3],skiRoute[5]],[forest,skiRoute[2]],[forest,skiRoute[3]]]],
 ['coast',p=>p.x>470&&p.z>180,[[e2,port],[e0,port],[e1,coast],[port,coast],[e0,e2],[e3,e6]]],
 ['countryside',p=>p.x<250&&p.x> -1550&&p.z>280,[[farm,village],[forest,village],[lake,farm],[farm,south],[sw,village],[hill,farm]]]
];
for(let [region,within,pairs] of regionalBusPairs){let n=0;for(let [from,to] of pairs){if(n>=2)break;if(buildRegionalBusLink(region,from,to))n++;}
 if(n>=2)continue;
 // Search additional links between existing local junctions, favoring useful shortcuts over parallel roads.
 let candidates=nodes.map((p,i)=>({p,i,roads:roadLinks[i]||[]})).filter(q=>within(q.p)&&!ring.includes(q.i)&&!freewayRampNodes.has(q.i)&&q.roads.length>=2&&q.roads.length<=4&&q.roads.some(e=>!e.dirt&&!e.high&&!e.parking&&!e.oneWay&&!e.flowDir&&!e.busOnly)&&!q.roads.some(e=>e.parking||e.ramp));
 let options=[];for(let i=0;i<candidates.length;i++)for(let j=i+1;j<candidates.length;j++){let a=candidates[i],b=candidates[j],d=Math.hypot(a.p.x-b.p.x,a.p.z-b.p.z);if(d<150||d>620||Math.abs(a.p.y-b.p.y)>d*.11)continue;if(a.roads.some(e=>e.a===b.i||e.b===b.i))continue;let score=d+Math.abs(a.p.y-b.p.y)*2-30*(a.roads.length+b.roads.length);options.push({a:a.i,b:b.i,score});}options.sort((a,b)=>a.score-b.score);for(let q of options.slice(0,100)){if(n>=2)break;if(buildRegionalBusLink(region,q.a,q.b))n++;}
}
// Add reserved lanes on well-used regional station approaches, while keeping ordinary lanes.
function regionalLaneEligible(e){let len=Math.hypot(e.q.x-e.p.x,e.q.z-e.p.z);return !e.busOnly&&!e.high&&!e.bridge&&!e.ramp&&!e.dirt&&!e.parking&&!e.oneWay&&!e.flowDir&&!ring.includes(e.a)&&!ring.includes(e.b)&&len>=45&&Math.abs(e.q.y-e.p.y)/len<.055;}
for(let [region,within] of regionalBusPairs){let local=edges.filter(e=>regionalLaneEligible(e)&&within(e.p)&&within(e.q)&&!e.transitLane);let demand=new Map();const regionalStops=transitStops.filter(b=>within(b.p));for(let i=0;i<regionalStops.length;i++)for(let j=i+1;j<regionalStops.length;j++){let a=regionalStops[i].e,b=regionalStops[j].e;for(let k of transitCorridor(a.a,b.a,true))demand.set(k,(demand.get(k)||0)+1);}
 let budget=region==='snow'?3:5;while(budget--&&local.length){let score=e=>(demand.get(e)||0)*90+(transitDemand.get(e)||0)*45+(e.busBay?85:0)+[e.a,e.b].reduce((n,id)=>n+(roadLinks[id]||[]).filter(k=>k!==e&&(k.transitLane||k.busOnly)).length*110+Math.max(0,(roadLinks[id]?.length||0)-2)*28,0)+Math.min(e.len,220)*.08;local.sort((a,b)=>score(b)-score(a));let e=local.shift();if(score(e)<65)break;reserveTransitPath([e]);if(!e.transitLane){e.lanes=Math.max(2,(e.lanes||1)+1);e.w=2*e.lanes*LANE_WIDTH;delete e.widthProfiles;e.transitLane=true;transitEdges.push(e);}}
}
// All former transit roads and lanes are now public roads. Keep road connectivity, widths and bus stops.
for(let e of edges){if(e.busOnly)e.formerBusLink=true;e.busOnly=false;e.v217TransitCandidate=!!e.transitLane;e.transitLane=false;}transitEdges.length=0;
console.info('Former transit links opened to all vehicles',regionalBusBuild.length);
// Consolidate physically overlapping local intersections before road meshes are built.
const compactJunctions=new Set(),motorwayJoins=new Set();
function roadIncidence(){let links=nodes.map(()=>[]);for(let e of edges){links[e.a].push(e);links[e.b].push(e);}return links;}
function moveRoadEndpoint(e,from,to){if(e.a===from){e.a=to;e.p=nodes[to];}else if(e.b===from){e.b=to;e.q=nodes[to];}e.len=e.p.distanceTo(e.q);if(e.busBay){let b=e.busBay;b.length=Math.hypot(e.q.x-e.p.x,e.q.z-e.p.z);}}
function compactLocalJunctions(){let count=0;for(let pass=0;pass<40;pass++){let links=roadIncidence(),candidates=edges.filter(e=>!e.high&&!e.ramp&&!e.bridge&&!e.dirt&&!e.parking&&!e.oneWay&&!e.flowDir&&!e.busBay&&!ring.includes(e.a)&&!ring.includes(e.b)).filter(e=>{let a=links[e.a],b=links[e.b];if(a.some(k=>k.high||k.ramp||k.bridge||k.dirt||k.parking||k.oneWay||k.flowDir||k.busBay)||b.some(k=>k.high||k.ramp||k.bridge||k.dirt||k.parking||k.oneWay||k.flowDir||k.busBay))return false;return a.length>=3&&b.length>=3&&a.length+b.length<=6&&Math.abs(e.p.y-e.q.y)<3&&Math.hypot(e.p.x-e.q.x,e.p.z-e.q.z)<Math.min(65,Math.max(...a.map(k=>k.w))/2+Math.max(...b.map(k=>k.w))/2+12);}).sort((a,b)=>a.len-b.len);let done=false;for(let e of candidates){let a=e.a,b=e.b,others=[...links[a],...links[b]].filter(k=>k!==e),ends=others.map(k=>k.a===a||k.a===b?k.b:k.a);if(new Set(ends).size!==ends.length||ends.some(id=>id===a||id===b||Math.hypot(nodes[id].x-nodes[a].x,nodes[id].z-nodes[a].z)<20))continue;nodes[a].lerp(nodes[b],.5);edges.splice(edges.indexOf(e),1);for(let k of links[b])if(k!==e)moveRoadEndpoint(k,b,a);for(let k of links[a])if(k!==e)k.len=k.p.distanceTo(k.q);compactJunctions.add(a);count++;done=true;break;}if(!done)break;}return count;}
function pruneRedundantRoads(){
 let removed=[];
 function alternate(e,from,to,links){let q=[from],dist=new Map([[from,0]]);while(q.length){q.sort((a,b)=>dist.get(b)-dist.get(a));let u=q.pop();if(u===to)return dist.get(u);for(let k of links[u]){if(k===e||k.high||k.ramp||k.bridge||k.dirt||k.parking)continue;let dir=k.a===u?1:-1;if(k.flowDir&&k.flowDir!==dir||k.oneWay&&dir!==1)continue;let v=dir===1?k.b:k.a,c=dist.get(u)+k.len;if(c<(dist.get(v)??Infinity)){dist.set(v,c);if(!q.includes(v))q.push(v);}}}return Infinity;}
 for(let e of edges.slice().filter(e=>e.formerBusLink&&!e.busBay&&!e.high&&!e.ramp&&!e.bridge&&!e.dirt&&!e.parking&&!e.flowDir&&!e.oneWay&&e!==eastBusLink).sort((a,b)=>a.len-b.len)){let links=roadIncidence();if(links[e.a].length<3||links[e.b].length<3||ring.includes(e.a)||ring.includes(e.b))continue;let a=alternate(e,e.a,e.b,links),b=alternate(e,e.b,e.a,links);if(Math.max(a,b)>e.len*1.5||Math.max(a,b)-e.len>220)continue;let i=edges.indexOf(e);edges.splice(i,1);if(!networkConnected()){edges.splice(i,0,e);continue;}removed.push({a:e.a,b:e.b,len:Math.round(e.len),alternative:Math.round(Math.max(a,b))});}
 return removed;
}
// Audit complete shortcut chains, including two or more segments between the same local junctions.
function pruneParallelLocalPaths(){
 let removed=[];
 function alternate(path,from,to,links){let q=[from],dist=new Map([[from,0]]);while(q.length){q.sort((a,b)=>dist.get(b)-dist.get(a));let u=q.pop();if(u===to)return dist.get(u);for(let e of links[u]){if(path.includes(e)||e.high||e.ramp||e.dirt||e.parking||e.bridge)continue;let dir=e.a===u?1:-1;if(e.flowDir&&e.flowDir!==dir||e.oneWay&&dir!==1)continue;let v=dir===1?e.b:e.a,c=dist.get(u)+e.len;if(c<(dist.get(v)??Infinity)){dist.set(v,c);if(!q.includes(v))q.push(v);}}}return Infinity;}
 for(let pass=0;pass<24;pass++){let links=roadIncidence(),options=[];
 for(let i=0;i<nodes.length;i++){if(links[i].length<3||ring.includes(i))continue;
 for(let e of links[i]){if(!e.formerBusLink||e.busBay||e.high||e.ramp||e.flowDir||e.oneWay||e.parking||e.dirt)continue;let path=[e],k=e.a===i?e.b:e.a;while(links[k].length===2&&!ring.includes(k)){let f=links[k].find(v=>v!==path.at(-1));if(!f||!f.formerBusLink||f.busBay||f.high||f.ramp||f.flowDir||f.oneWay||path.includes(f))break;path.push(f);k=f.a===k?f.b:f.a;}if(k<=i||links[k].length<3||ring.includes(k))continue;
 let len=path.reduce((n,e)=>n+e.len,0),alt=Math.max(alternate(path,i,k,links),alternate(path,k,i,links));if(alt<=len*1.35&&alt-len<125)options.push({path,i,k,len,alt});}}
 options.sort((a,b)=>(a.alt/a.len)-(b.alt/b.len));let changed=false;
 for(let o of options){let saved=edges.slice();for(let e of o.path)edges.splice(edges.indexOf(e),1);if(!networkConnected()){edges.splice(0,edges.length,...saved);continue;}removed.push({a:o.i,b:o.k,len:Math.round(o.len),alternative:Math.round(o.alt)});changed=true;break;}
 if(!changed)break;
 }return removed;
}
const redundantRoads=[...pruneRedundantRoads(),...pruneParallelLocalPaths()];console.info('Removed redundant former transit shortcuts',redundantRoads);
const compactedCount=compactLocalJunctions();
// Replace direct local-road junctions on a through motorway by directional slip roads.
// The motorway's node and through lane count are preserved; no opposite-carriageway turn.
// Freeway access is via separate directional ramps, never local crossroads.
// Replace the entire old motorway and ramp network with two continuous corridors.
function buildMotorwayInterchanges(){
 for(let e of edges.slice().filter(e=>e.high||e.ramp||e===eastBusLink))edges.splice(edges.indexOf(e),1);
 freewayRampNodes.clear();motorwayJoins.clear();
 function main(ids,lanes){for(let i=1;i<ids.length;i++){edge(ids[i-1],ids[i],LANE_WIDTH*lanes*2,true);Object.assign(edges.at(-1),{lanes,flowDir:0,oneWay:false,motorwayRebuilt:true,six:lanes===3});}}
 function local(a,b,lanes=1){edge(a,b,LANE_WIDTH*2*lanes);Object.assign(edges.at(-1),{lanes,flowDir:0,oneWay:false,motorwayConnector:true});}
 function ramp(ids,kind,heading){for(let i=1;i<ids.length;i++){edge(ids[i-1],ids[i],LANE_WIDTH*2);Object.assign(edges.at(-1),{ramp:kind,rampFlow:1,flowDir:1,lanes:2,oneWay:false,mergeHeading:{x:heading.x,z:heading.z}});}}
 function pair(hub,exit,entry,dx,dz,lanes){
 let d=new T.Vector3(dx,0,dz),right=new T.Vector3(-dz,0,dx),off=LANE_WIDTH*lanes+LANE_WIDTH*.5,ex=nodes[exit],en=nodes[entry];
 let x1=ex.clone().addScaledVector(d,38).addScaledVector(right,off+10),x2=ex.clone().addScaledVector(d,70).addScaledVector(right,off+32);
 let y1=en.clone().addScaledVector(d,-38).addScaledVector(right,off+10),y2=en.clone().addScaledVector(d,-70).addScaledVector(right,off+32);
 const node=p=>N(p.x,p.z,p.y);
 ramp([exit,node(x1),node(x2),hub],'exit',d);ramp([hub,node(y2),node(y1),entry],'entry',d);
 freewayRampNodes.add(exit);freewayRampNodes.add(entry);
 }
 let start=N(320,275,0),curve1=N(410,235,0),curve2=N(480,155,0),straight=N(520,35,0);
 let eastOut=N(520,-5,0),westIn=N(520,-110,0),westOut=N(520,-290,0),eastIn=N(520,-410,0),end=N(520,-550,0);
 local(se,start,2);main([start,curve1,curve2,straight,eastOut,westIn,westOut,eastIn,end],2);local(end,h5,2);
 nodes[h1].set(650,nodes[h1].y,195);nodes[h2].set(405,nodes[h2].y,-195);
 for(let e of edges){if(e.a===h1||e.b===h1||e.a===h2||e.b===h2){e.len=e.p.distanceTo(e.q);delete e.widthProfiles;if(e.busBay)e.busBay.length=Math.hypot(e.q.x-e.p.x,e.q.z-e.p.z);}}
 local(h1,e5,2);pair(e5,eastOut,eastIn,0,-1,2);pair(h2,westOut,westIn,0,1,2);
 let ds=N(30,-450,nodes[desertExit].y),d1=N(35,-610),de=N(47,-795),di=N(66,-970),dt=N(85,-1040);
 local(desertExit,ds,2);main([ds,d1,de,di,dt],2);local(dt,desertD,2);
 nodes[desertJoin].set(-95,nodes[desertJoin].y,-880);
 for(let e of edges){if(e.a===desertJoin||e.b===desertJoin){e.len=e.p.distanceTo(e.q);delete e.widthProfiles;if(e.busBay)e.busBay.length=Math.hypot(e.q.x-e.p.x,e.q.z-e.p.z);}}
 pair(desertJoin,di,de,0,1,2);
 // Regional expressway bypass: resort gateway -> Desert Gateway -> volcanic region.
 function express(points,bridges){let ids=points.map(p=>typeof p==='number'?p:N(...p));let first=edges.length;main(ids,2);for(let i=first;i<edges.length;i++){let e=edges[i];e.regionalExpress=true;if(bridges.includes(i-first)){e.bridge=true;e.expressViaduct=true;}}return ids;}
 let resortStart=N(-1430,450,139),desertWest=N(-90,-1070,16);
 local(skiRoute[10],resortStart,2);
 express([resortStart,[-1340,270,128],[-1220,-50,107],[-1110,-450,80],[-900,-760,56],[-580,-850,34],[-300,-905,16],desertWest],[1,6]);
 local(desertWest,desertD,2);
 let desertEast=N(190,-1135,8),volcanoGate=N(1200,-1120,9);
 local(desertD,desertEast,2);
 // Consolidate the redundant two-way East City / volcano road into the expressway.
 // Preserve the existing city-side road and its bus bay, and all other volcanic streets.
 let cityAccess=nodes.findIndex(p=>Math.abs(p.x-900)<.1&&Math.abs(p.z+1050)<.1);
 let accessPath=[],links=roadIncidence(),seen=new Set([cityAccess]),queue=cityAccess<0?[]:[{id:cityAccess,path:[]}];
 while(queue.length){let u=queue.shift();if(u.id===volcanicEntry){accessPath=u.path;break;}
  for(let e of links[u.id]){if(e.high||e.ramp||e.dirt||e.parking||e.busBay||e.flowDir||e.oneWay||e.transitLane||e.busOnly)continue;
   let v=e.a===u.id?e.b:e.a,p=nodes[v];if(seen.has(v)||p.x<899||p.x>1351||p.z< -1120||p.z> -1020||v!==volcanicEntry&&links[v].length!==2)continue;
   seen.add(v);queue.push({id:v,path:[...u.path,e]});
  }
 }
 if(accessPath.length){
  for(let e of accessPath)edges.splice(edges.indexOf(e),1);
  let exit=N(760,-1180+35*(110/310),7-2*(110/310)),entry=N(1080,-1145+25*.5,7),bend=N(960,-1145,5);
  express([desertEast,[335,-1170,14],[470,-1180,14],[650,-1180,7],exit,bend,entry,volcanoGate],[1]);
  let outHeading=new T.Vector3(310,0,35).normalize(),inHeading=new T.Vector3(240,0,25).normalize();
  const point=(id,d,along,side)=>{let p=nodes[id].clone().addScaledVector(d,along).addScaledVector(new T.Vector3(-d.z,0,d.x),side);p.y=ground(p.x,p.z);return N(p.x,p.z,p.y);};
  // Right-side one-way off-ramp toward East City; the return entrance is separate.
  let off=LANE_WIDTH*2.5;
  let out1=point(exit,outHeading,45,off+12),out2=point(exit,outHeading,100,off+44);
  let in1=point(entry,inHeading,-100,off+38),in2=point(entry,inHeading,-45,off+12);
  ramp([exit,out1,out2,cityAccess],'exit',outHeading);
  ramp([cityAccess,in1,in2,entry],'entry',inHeading);
  freewayRampNodes.add(exit);freewayRampNodes.add(entry);
  for(let e of edges)if(e.ramp&&(e.a===exit||e.b===entry||[out1,out2,in1,in2].includes(e.a)||[out1,out2,in1,in2].includes(e.b)))e.volcanoAccess=true;
  local(volcanoGate,volcanicEntry,2);
  console.info('Volcano expressway: redundant local road consolidated; directional city access');
  return 4;
 }
 express([desertEast,[335,-1170,14],[470,-1180,14],[650,-1180,7],[960,-1145,5],volcanoGate],[1]);
 local(volcanoGate,volcanicEntry,2);
 return 3;
}
const interchangeCount=buildMotorwayInterchanges();

// Add an intermediate interchange only where two ramps can reach an existing road
// without crossing any unrelated road at the same grade.
function improveInterchanges333(){
 let added=0,removed=0;
 function nearSegment(p,a,b){let dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1)));return Math.hypot(p.x-a.x-dx*t,p.z-a.z-dz*t);}
 let links=roadIncidence();
 // Remove an obsolete dangling approach near the southern mainline only; preserve all connected destinations.
 for(let e of edges.slice()){if(e.high||e.ramp||e.dirt||e.parking||e.busBay||e.busOnly||e.bridge||e.flowDir||e.oneWay)continue;let leaf=links[e.a].length===1?e.a:links[e.b].length===1?e.b:-1;if(leaf<0||nodes[leaf].z<180||nodes[leaf].x<260||nodes[leaf].x>700||e.len>190)continue;let close=edges.filter(k=>k.high).some(k=>nearSegment(nodes[leaf],k.p,k.q)<35);if(!close)continue;let at=edges.indexOf(e);edges.splice(at,1);if(networkConnected()){removed++;break;}edges.splice(at,0,e);}
 for(let e of edges.slice().filter(e=>e.high&&e.regionalExpress&&!e.bridge&&!e.skiTunnel&&e.len>290)){
  if(added>=2)break;
  let d=e.q.clone().sub(e.p).setY(0).normalize(),n=new T.Vector3(-d.z,0,d.x),L=Math.hypot(e.q.x-e.p.x,e.q.z-e.p.z),A=e.p.clone().lerp(e.q,.30),B=e.p.clone().lerp(e.q,.70);
  if(Math.abs(e.p.y-e.q.y)/L>.05)continue;
  let candidates=nodes.map((p,i)=>({p,i,along:p.clone().sub(e.p).dot(d),side:p.clone().sub(e.p).dot(n)})).filter(q=>q.along>L*.42&&q.along<L*.58&&q.side>85&&q.side<150&&Math.abs(q.p.y-(A.y+B.y)/2)<12&&links[q.i]?.length>=1&&links[q.i].length<=2&&links[q.i].every(k=>!k.high&&!k.ramp&&!k.bridge&&!k.busBay&&!k.oneWay&&!k.flowDir&&!k.dirt&&!k.parking)).sort((a,b)=>Math.abs(a.side-110)-Math.abs(b.side-110));
  for(let hub of candidates){
   let offset=e.w/2+LANE_WIDTH,from=A.clone().addScaledVector(n,offset),to=B.clone().addScaledVector(n,offset);
   let P=from.clone().addScaledVector(d,40).addScaledVector(n,17),Q=to.clone().addScaledVector(d,-40).addScaledVector(n,17);
   let points=[[from,P,hub.p],[hub.p,Q,to]],clear=true;
   for(let path of points)for(let j=1;j<path.length&&clear;j++){let a=path[j-1],b=path[j],len=Math.hypot(a.x-b.x,a.z-b.z);if(len<25||Math.abs(a.y-b.y)/len>.085){clear=false;break;}for(let t of [.15,.3,.5,.7,.85]){let p=a.clone().lerp(b,t);if(waterGap(p.x,p.z)<12||edges.some(k=>k!==e&&k.a!==hub.i&&k.b!==hub.i&&nearSegment(p,k.p,k.q)<k.w/2+LANE_WIDTH+4&&Math.abs(p.y-(k.p.y+k.q.y)/2)<8)){clear=false;break;}}}
   if(!clear)continue;
   let at=edges.indexOf(e),oldCount=edges.length,nodeCount=nodes.length,exit=N(A.x,A.z,A.y),entry=N(B.x,B.z,B.y),out=N(P.x,P.z,P.y),into=N(Q.x,Q.z,Q.y);
   edges.splice(at,1);
   for(let [a,b] of [[e.a,exit],[exit,entry],[entry,e.b]]){edge(a,b,e.w,true);Object.assign(edges.at(-1),{lanes:e.lanes,flowDir:0,oneWay:false,motorwayRebuilt:true,regionalExpress:true});}
   for(let [a,b,kind] of [[exit,out,'exit'],[out,hub.i,'exit'],[hub.i,into,'entry'],[into,entry,'entry']]){edge(a,b,LANE_WIDTH*2);Object.assign(edges.at(-1),{ramp:kind,rampFlow:1,flowDir:1,lanes:2,oneWay:false,mergeHeading:{x:d.x,z:d.z}});}
   freewayRampNodes.add(exit);freewayRampNodes.add(entry);
   if(!networkConnected()){edges.splice(oldCount-1);edges.splice(at,0,e);nodes.splice(nodeCount);freewayRampNodes.delete(exit);freewayRampNodes.delete(entry);continue;}
   added++;links=roadIncidence();break;
  }
 }return {added,removed};
}
const interchange333Stats=improveInterchanges333();

// Snowpeak engineering: shared local approach, independent elevated deck and a through mountain tunnel.
const snowTunnelEdges=[];
function rebuildSnowpeakCorridor(){
 const mainSet=new Set(skiRoute);
 // Retire former parallel snow shortcuts only when the original public climb remains connected.
 const redundant=edges.filter(e=>e.formerBusLink&&e.busRegion==='snow'&&!e.busBay);
 for(let e of redundant){let i=edges.indexOf(e);edges.splice(i,1);if(!networkConnected())edges.splice(i,0,e);}
 // Replace the tunnel shortcut with a gently graded open climb.
 const openClimb=[[-1280,145],[-1440,85],[-1650,80],[-1845,165],[-1930,355],[-1855,570],[-1665,620],[-1535,550]];
 // Replace the acute forest fork with a connection at the existing farm-road junction.
 const approach=skiRoute[1],farmJunction=nodes.findIndex(p=>Math.abs(p.x+1100)<.01&&Math.abs(p.z-430)<.01);
 const entry=edges.find(e=>(e.a===approach||e.b===approach)&&!e.skiRoad&&!e.high&&!e.ramp&&!e.dirt);
 if(entry&&farmJunction>=0){let old=entry.a===approach?entry.b:entry.a;moveRoadEndpoint(entry,old,farmJunction);nodes[approach].set(-1300,32,345);entry.len=entry.p.distanceTo(entry.q);entry.skiAccess=true;}
 for(let i=0;i<openClimb.length;i++){let p=nodes[skiRoute[i+2]];p.x=openClimb[i][0];p.z=openClimb[i][1];}
 const route=skiRoute.slice(1,11),weights=[];let total=0;
 for(let i=1;i<route.length;i++){let a=nodes[route[i-1]],b=nodes[route[i]],l=Math.hypot(a.x-b.x,a.z-b.z),weight=l*(i===route.length-1?.60:i===route.length-2?.84:1);weights.push(weight);total+=weight;}
 const low=nodes[route[0]].y,high=nodes[route.at(-1)].y;let distance=0;
 for(let i=1;i<route.length-1;i++){distance+=weights[i-1];nodes[route[i]].y=low+(high-low)*distance/total;}
 for(let e of edges){e.len=e.p.distanceTo(e.q);if(e.busBay)e.busBay.length=Math.hypot(e.q.x-e.p.x,e.q.z-e.p.z);}
 // Preserve the existing road graph, make the outward mountain-side runs free-standing.
 for(let e of edges){
  if(e.skiTunnel||e.parking||e.dirt||e.busBay)continue;
  if(e.skiRoad&&mainSet.has(e.a)&&mainSet.has(e.b)){
   e.snowClimb=true;
   if(e.a!==skiLot&&e.b!==skiLot&&e.a!==skiGate&&e.b!==skiGate){
    let gaps=[.2,.4,.6,.8].map(t=>{let p=e.p.clone().lerp(e.q,t);return p.y-naturalGround(p.x,p.z);});
    if(gaps.filter(g=>g>3).length>=2){e.bridge=true;e.snowViaduct=true;}
   }
  }
  if(e.regionalExpress&&Math.min(e.p.x,e.q.x)<-1100&&Math.max(e.p.z,e.q.z)>-100){
   e.snowExpress=true;let gaps=[.2,.4,.6,.8].map(t=>{let p=e.p.clone().lerp(e.q,t);return p.y-naturalGround(p.x,p.z);});
   if(gaps.some(g=>g>6)){e.bridge=true;e.snowViaduct=true;}
  }
 }
 console.info('Snowpeak open climb / viaduct',edges.filter(e=>e.snowClimb).length,edges.filter(e=>e.snowViaduct).length);
}
rebuildSnowpeakCorridor();
// Convert crowded intersections to two well-separated junctions with a shared approach.
function simplifyLargeJunctions(){
 let merged=0;
 for(let pass=0;pass<100;pass++){
  let links=roadIncidence(),changed=false;
  for(let id=0;id<nodes.length;id++){
   if(ring.includes(id)||freewayRampNodes.has(id))continue;
   let arms=links[id],p=nodes[id];if(arms.length<=4)continue;
   let local=arms.filter(e=>!e.high&&!e.ramp&&!e.bridge&&!e.skiTunnel&&!e.oneWay&&!e.flowDir&&!e.dirt&&!e.parking);
   let options=[];
   for(let i=0;i<local.length;i++)for(let j=i+1;j<local.length;j++){
    let a=local[i],b=local[j],u=(a.a===id?a.q:a.p),v=(b.a===id?b.q:b.p),da=u.clone().sub(p).setY(0),db=v.clone().sub(p).setY(0),la=da.length(),lb=db.length();if(Math.min(la,lb)<65)continue;
    da.normalize();db.normalize();let dot=da.dot(db);if(dot<-.10)continue;let axis=da.clone().add(db).normalize();
    for(let reach of [105,96,88,80,75,70,65,58,50,42]){
     if(reach>Math.min(la,lb)*.64||a.busBay&&la-reach<95||b.busBay&&lb-reach<95)continue;
     let q=p.clone().addScaledVector(axis,reach);q.y=p.y+((u.y-p.y)/la+(v.y-p.y)/lb)*reach*.5;
     if(Math.abs(q.y-p.y)>reach*.08||Math.abs(q.y-u.y)>q.distanceTo(u)*.085||Math.abs(q.y-v.y)>q.distanceTo(v)*.085)continue;
     // Check the shared stem and new branches against unrelated roads and junctions.
     const width=Math.max(a.w,b.w),other=arms.filter(e=>e!==a&&e!==b);
     if(other.some(e=>{let k=(e.a===id?e.q:e.p).clone().sub(p).setY(0).normalize();return k.dot(axis)>.80;}))continue;
     let bad=false;
     for(let [A,B] of [[p,q],[q,u],[q,v]]){
      let dx=B.x-A.x,dz=B.z-A.z,len=Math.hypot(dx,dz);if(len<32){bad=true;break;}
      for(let k of edges){if(k===a||k===b||k.dirt)continue;let vx=k.q.x-k.p.x,vz=k.q.z-k.p.z,den=dx*vz-dz*vx;if(Math.abs(den)<.001)continue;let xx=k.p.x-A.x,zz=k.p.z-A.z,t=(xx*vz-zz*vx)/den,w=(xx*dz-zz*dx)/den;if(t>.025&&t<.975&&w>.025&&w<.975&&Math.abs(A.y+(B.y-A.y)*t-(k.p.y+(k.q.y-k.p.y)*w))<8){bad=true;break;}}
      if(bad)break;
     }
     if(bad)continue;
     let separation=Infinity;for(let k of edges){if(k===a||k===b||k.dirt)continue;let dx=k.q.x-k.p.x,dz=k.q.z-k.p.z,t=Math.max(0,Math.min(1,((q.x-k.p.x)*dx+(q.z-k.p.z)*dz)/(dx*dx+dz*dz||1)));if(Math.abs(q.y-(k.p.y+(k.q.y-k.p.y)*t))>8)continue;separation=Math.min(separation,Math.hypot(q.x-k.p.x-dx*t,q.z-k.p.z-dz*t)-k.w/2);}
     if(separation<width/2+5)continue;
     options.push({a,b,q,score:dot*100+Math.min(50,separation)+Math.min(100,reach)*.32});break;
    }
   }
   options.sort((a,b)=>b.score-a.score);
   if(!options.length)continue;
   let {a,b,q}=options[0],newId=N(q.x,q.z,q.y);moveRoadEndpoint(a,id,newId);moveRoadEndpoint(b,id,newId);
   let lanes=Math.max(1,a.lanes||1,b.lanes||1);edge(id,newId,2*LANE_WIDTH*lanes);Object.assign(edges.at(-1),{lanes,flowDir:0,oneWay:false,sharedApproach:true,sharedBranchId:newId});
   merged++;changed=true;break;
  }
  if(!changed)break;
 }
 const remaining=roadIncidence().map((es,id)=>({id,n:es.length})).filter(q=>q.n>4);
 console.info('Four-arm junction audit', {merged,remaining});
}
simplifyLargeJunctions();
// Desert Gateway: realign the western connector and both directional ramps.
// Keep every existing node/edge ID, bus stop and destination.
function softenDesertMotorwayLinks(){
 const locate=(x,z)=>nodes.findIndex(p=>Math.abs(p.x-x)<.01&&Math.abs(p.z-z)<.01);
 const edits=[[-90,-1070,-130,-1045,11.8],[-7.5,-865,-49,-849,4.1],[14.5,-833,-3,-830,2.8],[33.5,-932,29,-932,5.7],[11.5,-900,-3,-898,5.9]];
 let changed=new Set();
 for(let [ox,oz,x,z,y] of edits){let id=locate(ox,oz);if(id<0)continue;nodes[id].set(x,y,z);changed.add(id);}
 for(let e of edges){if(changed.has(e.a)||changed.has(e.b)){e.len=e.p.distanceTo(e.q);if(e.busBay)e.busBay.length=Math.hypot(e.q.x-e.p.x,e.q.z-e.p.z);e.desertSmooth=true;}}
}
softenDesertMotorwayLinks();
// Smooth acute desert bends without changing any destination or motorway ramp.
function repairDesertRoads(){
 let links=roadIncidence(),fixed=0,removed=0;
 const local=e=>!e.high&&!e.ramp&&!e.bridge&&!e.dirt&&!e.parking&&!e.oneWay&&!e.flowDir&&!e.busBay&&!e.motorwayConnector;
 function distance(p,e){let dx=e.q.x-e.p.x,dz=e.q.z-e.p.z,t=Math.max(0,Math.min(1,((p.x-e.p.x)*dx+(p.z-e.p.z)*dz)/(dx*dx+dz*dz||1)));return Math.hypot(p.x-e.p.x-dx*t,p.z-e.p.z-dz*t);}
 for(let id=0;id<nodes.length;id++){let p=nodes[id],es=links[id];if(p.z>-720||p.x>900||es.length!==2||!es.every(local)||ring.includes(id)||freewayRampNodes.has(id))continue;
 let A=es[0].a===id?es[0].q:es[0].p,B=es[1].a===id?es[1].q:es[1].p,da=A.clone().sub(p).setY(0).normalize(),db=B.clone().sub(p).setY(0).normalize();if(da.dot(db)<-.42)continue;
 let mid=A.clone().lerp(B,.5),old=p.clone(),best=null;for(let fraction of [.72,.56,.40,.25]){let q=old.clone().lerp(mid,fraction);if(Math.min(q.distanceTo(A),q.distanceTo(B))<52)continue;let u=A.clone().sub(q).setY(0).normalize(),v=B.clone().sub(q).setY(0).normalize();if(u.dot(v)>da.dot(db)-.12)continue;
 let clear=true;for(let e of edges){if(es.includes(e)||e.p===A||e.q===A||e.p===B||e.q===B)continue;if(Math.abs((e.p.y+e.q.y)/2-q.y)>10)continue;for(let k=1;k<=5;k++)for(let endpoint of [A,B]){let probe=q.clone().lerp(endpoint,k/6);if(distance(probe,e)<(Math.max(...es.map(x=>x.w))+e.w)/2+5)clear=false;}}if(clear){best=q;break;}}
 if(best){p.copy(best);for(let e of es){e.len=e.p.distanceTo(e.q);e.desertRepair=true;}fixed++;}
 }
 // Eliminate duplicate local links if connectivity is preserved.
 let seen=new Map();for(let e of edges.slice()){if(!local(e)||Math.max(e.p.z,e.q.z)>-720||Math.min(e.p.x,e.q.x)>900)continue;let key=Math.min(e.a,e.b)+':'+Math.max(e.a,e.b);if(!seen.has(key)){seen.set(key,e);continue;}let pos=edges.indexOf(e);edges.splice(pos,1);if(networkConnected())removed++;else edges.splice(pos,0,e);}
 console.info('Desert road geometry repair',{fixed,removed,connected:networkConnected()});
}
repairDesertRoads();
function organizeDesertJunctions(){
 const local=e=>!e.high&&!e.ramp&&!e.bridge&&!e.dirt&&!e.parking&&!e.oneWay&&!e.flowDir;
 let merged=0,aligned=0;
 function conflict(A,B,e){let dx=B.x-A.x,dz=B.z-A.z,ex=e.q.x-e.p.x,ez=e.q.z-e.p.z,den=dx*ez-dz*ex;if(Math.abs(den)<.001)return false;let px=e.p.x-A.x,pz=e.p.z-A.z,t=(px*ez-pz*ex)/den,u=(px*dz-pz*dx)/den;if(t<=.002||t>=.998||u<=.002||u>=.998)return false;return Math.abs(A.y+(B.y-A.y)*t-e.p.y-(e.q.y-e.p.y)*u)<9;}
 let links=roadIncidence();
 for(let id of [desertC,desertD]){
  for(let stub of (links[id]||[]).slice()){
   if(!local(stub)||stub.busBay||stub.motorwayConnector||stub.len>34)continue;
   let mid=stub.a===id?stub.b:stub.a,branch=links[mid];if(branch.length!==2)continue;
   let e=branch.find(v=>v!==stub);if(!e||!local(e)||e.motorwayConnector)continue;
   let end=e.a===mid?e.b:e.a,p=nodes[id],q=nodes[end];if(p.distanceTo(q)<75||edges.some(k=>k!==stub&&k!==e&&k.a!==id&&k.b!==id&&k.a!==end&&k.b!==end&&conflict(p,q,k)))continue;
   moveRoadEndpoint(e,mid,id);edges.splice(edges.indexOf(stub),1);e.desertRepair=true;merged++;links=roadIncidence();
  }
 }
 for(let id of nodes.map((p,i)=>i).filter(i=>nodes[i].z< -720&&nodes[i].x<900&&!ring.includes(i)&&!freewayRampNodes.has(i))){
  let arms=links[id].filter(local),p=nodes[id];if(arms.length<3||arms.length!==links[id].length)continue;
  let ends=arms.map(e=>e.a===id?e.b:e.a),original=p.clone();
  function score(q){let dirs=ends.map(i=>nodes[i].clone().sub(q).setY(0)),lens=dirs.map(v=>v.length());if(lens.some(l=>l<48))return Infinity;let max=-1,sum=0;dirs.forEach(v=>v.normalize());for(let i=0;i<dirs.length;i++)for(let j=i+1;j<dirs.length;j++){let d=dirs[i].dot(dirs[j]);max=Math.max(max,d);sum+=Math.max(0,d-.25)**2;}
   return max*5+sum*2+Math.hypot(q.x-original.x,q.z-original.z)*.003+Math.max(0,90-Math.min(...lens))*.013;}
  let best=original,bs=score(original);
  for(let dx=-80;dx<=80;dx+=10)for(let dz=-80;dz<=80;dz+=10){if(Math.hypot(dx,dz)>80)continue;let q=original.clone();q.x+=dx;q.z+=dz;let s=score(q);if(s>=bs)continue;let bad=ends.some(end=>edges.some(e=>!arms.includes(e)&&e.a!==end&&e.b!==end&&!e.dirt&&!e.parking&&conflict(q,nodes[end],e)));if(bad)continue;
   if(ends.some(end=>Math.abs(nodes[end].y-q.y)>Math.hypot(nodes[end].x-q.x,nodes[end].z-q.z)*.085+2))continue;best=q;bs=s;}
  if(best!==original){p.copy(best);for(let e of arms){e.len=e.p.distanceTo(e.q);if(e.busBay)e.busBay.length=Math.hypot(e.p.x-e.q.x,e.p.z-e.q.z);e.desertRepair=true;}aligned++;}
 }
 console.info('Desert junction layout',{merged,aligned,connected:networkConnected()});
}
organizeDesertJunctions();
// Reconcile independent at-grade desert street crossings before meshes and AI.
function reconcileDesertCrossings(){
 const local=e=>!e.high&&!e.ramp&&!e.bridge&&!e.dirt&&!e.parking&&!e.oneWay&&!e.flowDir&&!e.busBay&&!e.taxiBay&&!e.motorwayConnector&&!e.sharedApproach&&!e.widthProfiles&&!transitStops.some(b=>b.e===e);
 const desert=e=>Math.max(e.p.z,e.q.z)<-720&&Math.max(e.p.x,e.q.x)<900;
 let joined=0,removed=0;
 function crossing(a,b){if(a.a===b.a||a.a===b.b||a.b===b.a||a.b===b.b)return null;let dx=a.q.x-a.p.x,dz=a.q.z-a.p.z,ex=b.q.x-b.p.x,ez=b.q.z-b.p.z,den=dx*ez-dz*ex,la=Math.hypot(dx,dz),lb=Math.hypot(ex,ez);if(Math.abs(den)<.001||la<1||lb<1)return null;let px=b.p.x-a.p.x,pz=b.p.z-a.p.z,t=(px*ez-pz*ex)/den,u=(px*dz-pz*dx)/den;if(t<.005||t>.995||u<.005||u>.995)return null;let p=a.p.clone().lerp(a.q,t),q=b.p.clone().lerp(b.q,u);if(Math.abs(p.y-q.y)>2.5)return null;p.y=(p.y+q.y)/2;return {p,t,u,la,lb,sin:Math.abs(den)/(la*lb)};}
 function alternative(skip){let links=roadIncidence(),cost=new Map([[skip.a,0]]),queue=[skip.a];while(queue.length){queue.sort((a,b)=>cost.get(b)-cost.get(a));let id=queue.pop(),d=cost.get(id);if(id===skip.b)return d;for(let e of links[id]){if(e===skip||e.dirt||e.parking||e.high||e.ramp||e.oneWay||e.flowDir)continue;let k=e.a===id?e.b:e.a,n=d+e.len;if(n<(cost.get(k)??Infinity)){cost.set(k,n);if(!queue.includes(k))queue.push(k);}}}return Infinity;}
 function split(e,id){let oldB=e.b,oldQ=e.q,tail={...e,a:id,b:oldB,p:nodes[id],q:oldQ,len:nodes[id].distanceTo(oldQ),desertRepair:true};e.b=id;e.q=nodes[id];e.len=e.p.distanceTo(e.q);e.desertRepair=true;edges.push(tail);}
 for(let pass=0;pass<35;pass++){let changed=false,streets=edges.filter(e=>local(e)&&desert(e));
  outer:for(let i=0;i<streets.length;i++)for(let j=i+1;j<streets.length;j++){let a=streets[i],b=streets[j],c=crossing(a,b);if(!c)continue;
   let min=Math.max(a.w,b.w)*1.1667+34;
   if(c.sin>.57&&Math.min(c.t*c.la,(1-c.t)*c.la,c.u*c.lb,(1-c.u)*c.lb)>min&&!nodes.some(p=>Math.hypot(p.x-c.p.x,p.z-c.p.z)<min*.8&&Math.abs(p.y-c.p.y)<5)){
    let id=N(c.p.x,c.p.z,c.p.y);split(a,id);split(b,id);joined++;changed=true;break outer;
   }
   for(let e of [a,b].filter(e=>e.formerBusLink).sort((a,b)=>a.len-b.len)){if(alternative(e)>e.len*1.65+40)continue;let k=edges.indexOf(e);edges.splice(k,1);if(!networkConnected()){edges.splice(k,0,e);continue;}removed++;changed=true;break outer;}
  }
  if(!changed)break;
 }
 console.info('Desert at-grade crossing audit',{joined,removed,connected:networkConnected()});
}
reconcileDesertCrossings();
for(let [id,arms] of roadIncidence().entries())if(nodes[id].z< -720&&nodes[id].x<900&&arms.length===2&&arms.every(e=>!e.high&&!e.ramp&&!e.bridge&&!e.dirt&&!e.parking&&!e.oneWay&&!e.flowDir&&!e.motorwayConnector)){for(let e of arms)e.desertRepair=true;}
// Final topology audit after terrain-specific realignment.
simplifyLargeJunctions();
// Rebuild the street pattern with connected neighborhood blocks and parallel collectors.
// Preserve the backbone IDs for transit and saved destinations; add only verified road corridors.
function buildMetropolitanBlocks(){
 let added=0,links=roadIncidence(),original=edges.slice();
 const length=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const pointDist=(p,a,b)=>{let dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1)));return Math.hypot(p.x-a.x-t*dx,p.z-a.z-t*dz);};
 function allowed(a,b,anchorA,anchorB,skip){
  let l=length(a,b);if(l<55)return false;
  for(let i=0;i<=Math.ceil(l/7);i++){let t=i/Math.ceil(l/7),p={x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t};
   if(outsideMainWorld(p.x,p.z)||Math.abs(p.x)>1980||Math.abs(p.z)>1580||lavaDistance(p.x,p.z)<30||inParking(p.x,p.z,20)||oasisRadius(p.x,p.z)<2||skiPisteDistance(p.x,p.z)<20||Math.hypot(p.x-40,p.z-40)<75)return false;
   for(let e of edges){if(e===skip)continue;let shared=(e.a===anchorA||e.b===anchorA)&&length(p,nodes[anchorA])<39||(e.a===anchorB||e.b===anchorB)&&length(p,nodes[anchorB])<39;if(shared)continue;
    if(pointDist(p,e.p,e.q)<e.w/2+14)return false;}
  }return true;
 }
 const candidates=original.filter(e=>!e.high&&!e.ramp&&!e.bridge&&!e.dirt&&!e.parking&&!e.oneWay&&!e.flowDir&&!e.busOnly&&!e.busBay&&!e.skiRoad&&!e.volcanic&&length(e.p,e.q)>125&&length(e.p,e.q)<430&&Math.abs(e.p.y-e.q.y)<16&&!ring.includes(e.a)&&!ring.includes(e.b));
 candidates.sort((a,b)=>Math.sin(a.a*34.74+a.b*1.7)-Math.sin(b.a*34.74+b.b*1.7));
 for(let e of candidates){if(added>=32)break;if(links[e.a].length>=4||links[e.b].length>=4||e.len<145)continue;
  let d=length(e.p,e.q),nx=-(e.q.z-e.p.z)/d,nz=(e.q.x-e.p.x)/d;
  for(let side of [1,-1]){let offset=d>210?112:78,a={x:e.p.x+nx*offset*side,z:e.p.z+nz*offset*side},b={x:e.q.x+nx*offset*side,z:e.q.z+nz*offset*side};
   if(Math.abs(naturalGround(a.x,a.z)-e.p.y)>12||Math.abs(naturalGround(b.x,b.z)-e.q.y)>12)continue;
   if(!allowed(e.p,a,e.a,e.b,e)||!allowed(a,b,e.a,e.b,null)||!allowed(b,e.q,e.a,e.b,e))continue;
   let u=N(a.x,a.z,naturalGround(a.x,a.z)),v=N(b.x,b.z,naturalGround(b.x,b.z));links.push([],[]);
   for(let [i,j] of [[e.a,u],[u,v],[v,e.b]]){edge(i,j,2*LANE_WIDTH);let q=edges.at(-1);q.lanes=1;q.metropolitan=true;links[i].push(q);links[j].push(q);}
   added++;break;
  }
 }
 console.info('Metropolitan blocks',added,'new streets',added*3,'connected',networkConnected());
}
// The old network is retired before mesh generation, not overlaid with a second map.
// Hand-planned independent districts, scenic circuits, a barrier island and small coastal keys.
const coastalWorldLayout={"p":[[-90,40],[-90,90],[-90,122],[224,-111],[385,-178],[584,-299],[844,-345],[1019,-272],[326,118],[397,56],[638,-36],[825,-52],[1009,-49],[304,277],[464,277],[576,241],[782,122],[963,83],[215,534],[419,547],[555,471],[791,403],[1043,411],[246,703],[483,701],[661,724],[879,685],[1051,605],[360,864],[575,931],[715,894],[901,878],[1133,794],[370,1123],[565,1095],[717,1064],[878,1076],[1122,1033],[-648,-386],[-436,-450],[-247,-339],[-153,-224],[-660,-191],[-523,-219],[-396,-155],[-138,-82],[-803,64],[-636,59],[-369,76],[-170,85],[-834,289],[-625,338],[-386,338],[-120,298],[-833,502],[-651,520],[-371,625],[-276,579],[138,-1507],[318,-1472],[575,-1393],[873,-1433],[19,-1315],[332,-1277],[654,-1207],[884,-1150],[117,-998],[373,-1035],[639,-1012],[848,-908],[111,-700],[373,-774],[543,-801],[806,-714],[-1784,-520],[-1708,-540],[-1481,-518],[-1219,-497],[-1913,-173],[-1642,-299],[-1318,-253],[-1176,-193],[-1761,108],[-1587,-29],[-1313,-52],[-1132,22],[-1802,315],[-1540,262],[-1405,214],[-1223,236],[1686,-230],[1921,-290],[1736,53],[2043,-19],[1788,324],[2073,230],[1748,569],[1965,550],[1716,841],[1974,829],[1835,1097],[2054,1014],[1813,1237],[2077,1215],[246,-501],[925,-568],[-972,-474],[-1029,226],[1304,49],[1538,34],[1316,492],[1525,504],[1304,1181],[1574,1156],[-1402,-1636],[-732,-1378],[-1464,1046],[-271,1384],[-1857,-726],[-1783,-915],[-1673,-1279],[-1116,-1610],[-824,-1624],[-750,-1113],[-935,-873],[-1182,-643],[-504,-1488],[-228,-1562],[-1205,-1857],[-775,-1894],[-344,-1857],[148,-1820],[554,-1771],[849,-1648],[-1808,578],[-1697,824],[-1193,1230],[-898,1341],[-560,1415],[25,1328],[209,1242],[-517,818],[-480,1076],[627,1378],[836,1550],[806,1759],[381,1857],[-74,1863],[-547,1857],[-1015,1747],[-1378,1501],[-14,-534],[-109,-740],[-56,-438],[27,-903],[314,440],[415,418],[589,321],[1035,222],[-416,493],[-188,449],[231,-1590],[427,-1408],[207,-1276],[333,-1398],[495,-1250],[848,-1269],[-2,-1154],[353,-1211],[893,-1005],[146,-849],[285,-784],[339,-941],[475,-808],[760,-779],[-1937,-343],[-1409,-398],[-1216,-302],[-1875,-24],[-1362,-193],[-1184,-125],[-1798,217],[-1201,98],[1781,-311],[1689,-60],[1734,240],[1939,254],[1813,468],[1671,750],[1978,1082],[86,-252],[-76,527],[-1093,-515],[-821,-391],[-1816,-585],[-1855,-879],[-1696,-1134],[-1570,-1482],[-1230,-1634],[-940,-1697],[-808,-1490],[-709,-1243],[-871,-1015],[-976,-720],[-631,-1460],[-357,-1492],[-39,-1575],[-1773,447],[-1782,714],[-1554,907],[-1311,1071],[-1032,1250],[-738,1418],[-419,1365],[-116,1392],[-648,673],[-529,951],[-342,1207],[669,-253],[691,-193],[720,-157],[386,-103],[347,-78],[313,-47],[901,-41],[914,-104],[937,-144],[430,117],[370,139],[334,168],[778,862],[800,922],[829,958],[812,1056],[834,1116],[863,1152],[-768,143],[-711,173],[-679,206],[-309,344],[-307,408],[-291,451],[-1320,-492],[-1306,-555],[-1281,-594],[-1690,-690],[-1530,-725],[-1490,-865],[-1620,-935],[-1745,-840],[-1510,-1200],[-1365,-1175],[-1260,-1285],[-1360,-1420],[-1515,-1390],[-930,-1320],[-1045,-1210],[-1190,-1260],[-1180,-1420],[-1020,-1470],[-165,40],[45,40],[160,125],[440,-495],[690,-510],[1155,-675],[1190,-980],[1090,-1300],[0,720],[90,880]],"e":[[0,1,"parking"],[1,2,"parking"],[3,4,"local"],[4,5,"local"],[5,218,"local"],[218,6,"local"],[6,7,"local"],[3,8,"local"],[8,9,"local"],[4,221,"local"],[221,9,"local"],[5,10,"local"],[10,11,"local"],[6,11,"boulevard"],[11,224,"local"],[224,12,"local"],[7,12,"local"],[8,13,"local"],[13,14,"local"],[9,227,"local"],[227,14,"local"],[14,15,"local"],[10,15,"local"],[15,16,"local"],[11,16,"boulevard"],[16,17,"local"],[13,155,"local"],[155,18,"local"],[18,19,"boulevard"],[14,156,"local"],[156,19,"local"],[19,20,"boulevard"],[15,157,"local"],[157,20,"local"],[20,21,"boulevard"],[16,21,"boulevard"],[21,22,"boulevard"],[17,158,"local"],[158,22,"local"],[18,23,"local"],[23,24,"local"],[24,25,"local"],[20,25,"local"],[25,26,"local"],[21,26,"boulevard"],[26,27,"local"],[22,27,"local"],[23,28,"local"],[28,29,"local"],[24,29,"local"],[29,30,"local"],[25,30,"local"],[30,230,"local"],[230,31,"local"],[26,31,"boulevard"],[27,32,"local"],[28,33,"local"],[33,34,"local"],[29,34,"local"],[34,35,"local"],[30,35,"local"],[35,233,"local"],[233,36,"local"],[233,234,"residential"],[234,235,"residential"],[31,36,"boulevard"],[36,37,"local"],[32,37,"local"],[38,39,"local"],[39,40,"local"],[40,41,"local"],[38,42,"local"],[42,43,"boulevard"],[39,43,"boulevard"],[43,44,"boulevard"],[40,44,"local"],[44,45,"boulevard"],[41,45,"local"],[42,46,"local"],[46,47,"local"],[43,47,"boulevard"],[47,48,"local"],[44,48,"local"],[48,49,"local"],[46,236,"local"],[236,50,"local"],[50,51,"local"],[47,51,"boulevard"],[48,52,"local"],[52,239,"local"],[239,53,"local"],[49,53,"local"],[54,55,"local"],[51,55,"boulevard"],[55,56,"local"],[52,159,"local"],[159,56,"local"],[56,57,"local"],[53,160,"local"],[160,57,"local"],[58,161,"local"],[161,59,"local"],[59,162,"local"],[162,60,"local"],[60,61,"local"],[62,163,"local"],[163,63,"local"],[59,164,"local"],[164,63,"local"],[63,165,"local"],[165,64,"local"],[60,64,"boulevard"],[64,65,"local"],[61,166,"local"],[166,65,"local"],[62,167,"local"],[167,66,"local"],[66,67,"boulevard"],[63,168,"local"],[168,67,"local"],[67,68,"boulevard"],[64,68,"boulevard"],[65,169,"local"],[169,69,"local"],[66,170,"local"],[170,70,"local"],[70,171,"local"],[171,71,"local"],[67,172,"local"],[172,71,"local"],[71,173,"local"],[173,72,"local"],[68,72,"boulevard"],[72,73,"local"],[69,174,"local"],[174,73,"local"],[74,75,"local"],[75,76,"local"],[76,242,"local"],[242,77,"local"],[242,243,"residential"],[243,244,"residential"],[74,175,"local"],[175,78,"local"],[78,79,"local"],[75,79,"boulevard"],[76,176,"local"],[176,80,"local"],[80,81,"local"],[77,177,"local"],[177,81,"local"],[78,178,"local"],[178,82,"local"],[82,83,"boulevard"],[79,83,"boulevard"],[83,84,"boulevard"],[80,179,"local"],[179,84,"local"],[84,85,"boulevard"],[81,180,"local"],[180,85,"local"],[82,181,"local"],[181,86,"local"],[86,87,"local"],[83,87,"boulevard"],[87,88,"local"],[88,89,"local"],[85,182,"local"],[182,89,"local"],[90,183,"local"],[183,91,"local"],[90,184,"local"],[184,92,"local"],[91,93,"boulevard"],[92,185,"local"],[185,94,"local"],[94,186,"local"],[186,95,"local"],[93,95,"boulevard"],[94,187,"local"],[187,96,"local"],[96,97,"boulevard"],[95,97,"boulevard"],[96,188,"local"],[188,98,"local"],[97,99,"boulevard"],[98,100,"local"],[100,189,"local"],[189,101,"local"],[99,101,"boulevard"],[100,102,"local"],[101,103,"boulevard"],[41,190,"local"],[190,3,"local"],[57,191,"boulevard"],[191,23,"boulevard"],[71,104,"boulevard"],[104,4,"boulevard"],[73,105,"boulevard"],[105,7,"boulevard"],[77,192,"scenic"],[192,106,"scenic"],[106,193,"scenic"],[193,38,"scenic"],[85,107,"boulevard"],[107,46,"boulevard"],[12,108,"bridge"],[108,109,"bridge"],[109,92,"bridge"],[22,110,"bridge"],[110,111,"bridge"],[111,96,"bridge"],[37,112,"bridge"],[112,113,"bridge"],[113,102,"bridge"],[74,194,"scenic"],[194,118,"scenic"],[118,195,"scenic"],[195,119,"scenic"],[119,196,"scenic"],[196,120,"scenic"],[120,197,"scenic"],[197,114,"scenic"],[114,198,"scenic"],[198,121,"scenic"],[121,199,"scenic"],[199,122,"scenic"],[122,200,"scenic"],[200,115,"scenic"],[115,201,"scenic"],[201,123,"scenic"],[123,202,"scenic"],[202,124,"scenic"],[124,203,"scenic"],[203,125,"scenic"],[125,77,"scenic"],[115,204,"scenic"],[204,126,"scenic"],[126,205,"scenic"],[205,127,"scenic"],[127,206,"scenic"],[206,58,"scenic"],[114,128,"highway"],[128,129,"highway"],[129,130,"highway"],[130,131,"highway"],[131,132,"highway"],[132,133,"highway"],[133,61,"highway"],[86,207,"scenic"],[207,134,"scenic"],[134,208,"scenic"],[208,135,"scenic"],[135,209,"scenic"],[209,116,"scenic"],[116,210,"scenic"],[210,136,"scenic"],[136,211,"scenic"],[211,137,"scenic"],[137,212,"scenic"],[212,138,"scenic"],[138,213,"scenic"],[213,117,"scenic"],[117,214,"scenic"],[214,139,"scenic"],[139,140,"scenic"],[140,33,"scenic"],[55,215,"scenic"],[215,141,"scenic"],[141,216,"scenic"],[216,142,"scenic"],[142,217,"scenic"],[217,117,"scenic"],[35,143,"keys"],[143,144,"keys"],[144,145,"keys"],[145,146,"keys"],[146,147,"keys"],[147,148,"keys"],[148,149,"keys"],[149,150,"keys"],[150,116,"keys"],[151,152,"local"],[41,153,"boulevard"],[153,151,"boulevard"],[152,154,"local"],[154,66,"local"],[118,245,"residential"],[245,246,"residential"],[246,247,"residential"],[247,248,"residential"],[248,249,"residential"],[249,245,"residential"],[120,250,"residential"],[250,251,"residential"],[251,252,"residential"],[252,253,"residential"],[253,254,"residential"],[254,250,"residential"],[115,255,"residential"],[255,256,"residential"],[256,257,"residential"],[257,258,"residential"],[258,259,"residential"],[259,255,"residential"],[119,249,"residential"],[121,258,"residential"],[4,10,"local"],[29,35,"local"],[49,260,"local"],[260,0,"local"],[0,261,"boulevard"],[261,262,"boulevard"],[262,13,"boulevard"],[104,263,"connector"],[263,264,"highway"],[264,105,"highway"],[105,265,"highway"],[265,266,"highway"],[266,267,"highway"],[267,61,"connector"],[57,268,"connector"],[268,269,"highway"],[269,28,"connector"]]};
function rebuildCoastalWorld(){
 coastalWorldActive=true;edges.length=0;transitStops.length=0;transitEdges.length=0;freewayRampNodes.clear();motorwayJoins.clear();snowTunnelEdges.length=0;trailEdges.clear();ring.length=0;
 let ids=[],{p,e}=coastalWorldLayout; p=p.map(q=>q.slice());for(let [i,x,z] of [[128,-1170,-1780],[129,-775,-1805],[130,-344,-1775],[131,148,-1750],[132,554,-1695],[133,765,-1590],[265,1080,-750],[266,1110,-1050]])p[i]=[x,z];let oldAnchors=new Map([['-90,40',access],['-90,90',entrance],['-90,122',parkingEnd]]);
 let waterSegments=new Set(),bridgeNodes=new Set();
 for(let i=0;i<e.length;i++){let [a,b,k]=e[i],A=p[a],B=p[b];if(k==='bridge'||Array.from({length:25},(_,j)=>j/24).some(t=>waterGap(A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t)<9)){waterSegments.add(i);bridgeNodes.add(a);bridgeNodes.add(b);}}
 for(let i=0;i<p.length;i++){let [x,z]=p[i],y=bridgeNodes.has(i)?Math.max(6,naturalGround(x,z)):naturalGround(x,z),old=oldAnchors.get(x+','+z);if(old!==undefined){nodes[old].set(x,0,z);ids.push(old);}else ids.push(N(x,z,y));}
 for(let i=0;i<e.length;i++){let [a,b,k]=e[i],lanes=['boulevard','highway','connector'].includes(k)?2:1,bridge=waterSegments.has(i);edge(ids[a],ids[b],2*LANE_WIDTH*lanes,k==='highway',bridge);Object.assign(edges.at(-1),{lanes,flowDir:0,oneWay:false,newCoastalRoad:true,roadClass:k,riverBridge:bridge,motorwayConnector:k==='connector',parking:k==='parking',organicBend:k==='scenic'||k==='keys'||k==='local'||k==='residential'||k==='boulevard'});}

 // v296: continuous controlled-access western motorway into the northern ridge.
 const northIds=[114,128,129,130,131,132,133,61].map(i=>ids[i]);
 const northHigh=edges.filter(q=>q.high&&northIds.includes(q.a)&&northIds.includes(q.b));
 // Keep the tunnel approaches on an inland, gradual grade rather than dipping to the coast.
 for(let [i,y] of [[128,76],[129,52],[130,32],[131,32],[132,42],[133,52]])nodes[ids[i]].y=y;
 for(let q of northHigh)q.len=q.p.distanceTo(q.q);
 for(let q of edges)if(q.high&&!northHigh.includes(q)){q.high=false;q.roadClass='boulevard';q.motorwayConnector=false;q.organicBend=true;}
 const tunnel=northHigh.find(q=>q.a===ids[130]&&q.b===ids[131]||q.a===ids[131]&&q.b===ids[130]);
 if(tunnel){tunnel.skiTunnel=true;tunnel.northTunnel=true;tunnel.bridge=false;tunnel.riverBridge=false;snowTunnelEdges.push(tunnel);}
 const point=(x,z,y=naturalGround(x,z))=>N(x,z,y);
 const len=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const wet=(A,B)=>Array.from({length:21},(_,i)=>i/20).some(t=>waterGap(A.x+(B.x-A.x)*t,A.z+(B.z-A.z)*t)<12);
 const main=(a,b,bridge=false)=>{edge(a,b,4*LANE_WIDTH,true,bridge);Object.assign(edges.at(-1),{lanes:2,flowDir:0,newCoastalRoad:true,roadClass:'highway',controlledMotorway:true,riverBridge:bridge});};
 const local=(a,b,bridge=false)=>{edge(a,b,2*LANE_WIDTH,false,bridge);Object.assign(edges.at(-1),{lanes:1,newCoastalRoad:true,roadClass:'local',organicBend:true,interchangeCollector:true,riverBridge:bridge});};
 const slip=(a,b,kind,d)=>{edge(a,b,LANE_WIDTH,false,false);Object.assign(edges.at(-1),{lanes:1,ramp:kind,rampFlow:1,flowDir:1,mergeHeading:{x:d.x,z:d.z},controlledMotorway:true});};
 function diamond(a,b,anchor,span=135,offset=100){
  let A=nodes[a],B=nodes[b],L=len(A,B),d=B.clone().sub(A).setY(0).normalize(),n=new T.Vector3(-d.z,0,d.x),C=A.clone().lerp(B,.5);
  if(L<2*span+70)throw Error('Interchange segment too short');
  let old=edges.find(q=>q.high&&(q.a===a&&q.b===b||q.a===b&&q.b===a));if(old)edges.splice(edges.indexOf(old),1);
  const at=(u,v,y)=>point(C.x+d.x*u+n.x*v,C.z+d.z*u+n.z*v,y);
  const deck=u=>A.y+(B.y-A.y)*(.5+u/L);
  let localY=Math.max(5.5,Math.min(deck(0)-11,Math.max(5.5,naturalGround(C.x,C.z))));
  let gap=35,positions=[-span-gap,-span,span,span+gap],m=positions.map(u=>at(u,0,deck(u)));
  for(let [u,v] of [[a,m[0]],[m[0],m[1]],[m[1],m[2]],[m[2],m[3]],[m[3],b]])main(u,v,true);
  let hubs=[];
  for(let sign of [1,-1]){
   let travel=d.clone().multiplyScalar(sign),exit=sign===1?m[0]:m[3],entry=sign===1?m[2]:m[1],ex=sign===1?positions[0]:positions[3],en=sign===1?positions[2]:positions[1];
   let h=at(0,sign*offset,localY);hubs.push(h);
   let x1=at(ex+sign*48,sign*28,deck(ex)+(localY-deck(ex))*.20),x2=at(ex+sign*96,sign*52,deck(ex)+(localY-deck(ex))*.53);
   let y1=at(en-sign*40,sign*28,deck(en)+(localY-deck(en))*.20),y2=at(en-sign*80,sign*52,deck(en)+(localY-deck(en))*.53);
   for(let [u,v] of [[exit,x1],[x1,x2],[x2,h]])slip(u,v,'exit',travel);
   for(let [u,v] of [[h,y2],[y2,y1],[y1,entry]])slip(u,v,'entry',travel);
   freewayRampNodes.add(exit);freewayRampNodes.add(entry);
  }
  local(hubs[0],hubs[1],wet(nodes[hubs[0]],nodes[hubs[1]]));edges.at(-1).underMotorway={deckNodes:[m[1],m[2]]};
  let h=hubs.slice().sort((u,v)=>len(nodes[u],nodes[anchor])-len(nodes[v],nodes[anchor]))[0],H=nodes[h],P=nodes[anchor];
  // Connect directly to the existing street graph; avoid a collector running along an existing street.
  let localIds=new Set(edges.filter(q=>!q.high&&!q.ramp&&!q.interchangeCollector&&!q.parking).flatMap(q=>[q.a,q.b]));
  function connectionScore(id){let P=nodes[id],distance=len(H,P);if(distance<35||distance>400)return Infinity;let dx=P.x-H.x,dz=P.z-H.z,l2=dx*dx+dz*dz,penalty=0;
   for(let q of edges){if(q.a===id||q.b===id||q.a===h||q.b===h||q.high)continue;let ax=q.q.x-q.p.x,az=q.q.z-q.p.z,k2=ax*ax+az*az||1;for(let t of [.15,.30,.45,.60,.75,.90]){let x=H.x+t*dx,z=H.z+t*dz,u=Math.max(0,Math.min(1,((x-q.p.x)*ax+(z-q.p.z)*az)/k2)),d=Math.hypot(x-q.p.x-u*ax,z-q.p.z-u*az),y=H.y+(P.y-H.y)*t,yy=q.p.y+(q.q.y-q.p.y)*u;if(d<16&&Math.abs(y-yy)<9)penalty+=55;}
   }return distance+penalty+(id===anchor?0:18);}
  let best=[...localIds].map(id=>({id,c:connectionScore(id)})).sort((a,b)=>a.c-b.c)[0];if(best&&Number.isFinite(best.c))anchor=best.id;
  P=nodes[anchor];if(len(H,P)>190){let p=H.clone().lerp(P,.5),j=point(p.x,p.z,p.y);local(h,j,wet(H,p));local(j,anchor,wet(p,P));}else local(h,anchor,wet(H,P));
 }
 for(let q of northHigh.filter(q=>q.a===ids[114]||q.b===ids[114]||q.a===ids[61]||q.b===ids[61]))edges.splice(edges.indexOf(q),1);
 const spine=[[-1525,1025],[-1600,1000],[-1950,400],[-2070,120],[-2070,-550],[-2010,-850],[-1910,-1120],[-1740,-1420],[-1510,-1640]].map(([x,z])=>point(x,z,Math.max(6,naturalGround(x,z)+2)));
 local(ids[116],spine[0],wet(nodes[ids[116]],nodes[spine[0]]));Object.assign(edges.at(-1),{lanes:2,motorwayConnector:true,roadClass:'connector',motorwayApproach:true});
 for(let i=1;i<spine.length;i++){let a=spine[i-1],b=spine[i];main(a,b,wet(nodes[a],nodes[b])||i>=5);}
 main(spine.at(-1),ids[128],true);
 // No intermediate motorway interchanges: the original northern through edges remain intact.
 let end=point(825,-1505,nodes[ids[61]].y);main(ids[133],end,wet(nodes[ids[133]],nodes[end]));local(end,ids[61],wet(nodes[end],nodes[ids[61]]));Object.assign(edges.at(-1),{lanes:2,motorwayConnector:true,roadClass:'connector',motorwayApproach:true});
