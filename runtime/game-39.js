// Road and vehicle refresh for Biscayne Shift v608.
const miamiRoadBuilderBase608=miamiGroundRoads549;
miamiGroundRoads549=async function(){
 const result=await miamiRoadBuilderBase608();
 const quality=metroRepairRoadGraph608();
 const freeways=metroAddMiamiFreeways608();
 try{prepareHighwayGrades();metroLocalVertical431();}catch(error){console.warn('v608 highway grade refresh skipped',error);}
 window.metroMiamiRoadRefresh608={...quality,...freeways};
 console.info('Miami road refresh v608',window.metroMiamiRoadRefresh608);
 return result;
};

function metroLandLink608(a,b,clearance=12){
 const length=Math.hypot(b.x-a.x,b.z-a.z),steps=Math.max(3,Math.ceil(length/24));
 for(let i=0;i<=steps;i++){const t=i/steps,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t;if(miamiSampleGap536(x,z)<clearance)return false;}
 return true;
}
function metroRoadIncidence608(){
 const adj=new Map();
 for(const e of edges){if(e.skiTunnel||e.cloudRoad||e.cloudStreet||e.dirt||e.parking||e.a===e.b)continue;if(!adj.has(e.a))adj.set(e.a,[]);if(!adj.has(e.b))adj.set(e.b,[]);adj.get(e.a).push(e);adj.get(e.b).push(e);}
 return adj;
}
function metroRoadComponents608(adj){
 const seen=new Set(),components=[];
 for(const start of adj.keys()){if(seen.has(start))continue;const comp=[],stack=[start];seen.add(start);while(stack.length){const id=stack.pop();comp.push(id);for(const e of adj.get(id)||[]){const next=e.a===id?e.b:e.a;if(!seen.has(next)){seen.add(next);stack.push(next);}}}components.push(comp);}
 return components.sort((a,b)=>b.length-a.length);
}
function metroSegmentDistanceSq608(a,b,c,d){
 const orient=(p,q,r)=>(q.x-p.x)*(r.z-p.z)-(q.z-p.z)*(r.x-p.x);
 const o1=orient(a,b,c),o2=orient(a,b,d),o3=orient(c,d,a),o4=orient(c,d,b);
 if(((o1<=0&&o2>=0)||(o1>=0&&o2<=0))&&((o3<=0&&o4>=0)||(o3>=0&&o4<=0)))return 0;
 const pd=(p,x,y)=>{const dx=y.x-x.x,dz=y.z-x.z,t=Math.max(0,Math.min(1,((p.x-x.x)*dx+(p.z-x.z)*dz)/(dx*dx+dz*dz||1)));return (p.x-x.x-dx*t)**2+(p.z-x.z-dz*t)**2;};
 return Math.min(pd(a,c,d),pd(b,c,d),pd(c,a,b),pd(d,a,b));
}
function metroRoadJoinClear608(idA,idB){
 const a=nodes[idA],b=nodes[idB],minX=Math.min(a.x,b.x),maxX=Math.max(a.x,b.x),minZ=Math.min(a.z,b.z),maxZ=Math.max(a.z,b.z);
 for(const e of edges){if(e.skiTunnel||e.cloudRoad||e.cloudStreet||e.dirt||e.parking||e.a===idA||e.b===idA||e.a===idB||e.b===idB)continue;const pad=(e.w+14)*.5+6,eminX=Math.min(e.p.x,e.q.x),emaxX=Math.max(e.p.x,e.q.x),eminZ=Math.min(e.p.z,e.q.z),emaxZ=Math.max(e.p.z,e.q.z);if(maxX+pad<eminX||minX-pad>emaxX||maxZ+pad<eminZ||minZ-pad>emaxZ)continue;if(metroSegmentDistanceSq608(a,b,e.p,e.q)<pad*pad)return false;}
 return true;
}
function metroAddLocalJoin608(idA,idB,owner){
 if(idA===idB||!metroLandLink608(nodes[idA],nodes[idB],16)||!metroRoadJoinClear608(idA,idB))return false;
 edge(idA,idB,2*LANE_WIDTH,false,false);const e=edges.at(-1);
 Object.assign(e,{lanes:1,flowDir:0,oneWay:false,newCoastalRoad:true,roadClass:'residential',metroRegion434:owner||'miami-network-join-608',miamiRoadJoin608:true,high:false,bridge:false,ramp:null,riverBridge:false});
 return true;
}
function metroRepairRoadGraph608(){
 const before=metroRoadComponents608(metroRoadIncidence608()).length;
 let danglingFixed=0,componentLinks=0;
 for(let pass=0;pass<45;pass++){
  const adj=metroRoadIncidence608(),byRegion=new Map();let best=null;
  for(const [other,otherArms] of adj){if(otherArms.length<2)continue;for(const owner of new Set(otherArms.map(e=>e.metroRegion434).filter(Boolean))){if(!byRegion.has(owner))byRegion.set(owner,[]);byRegion.get(owner).push(other);}}
  for(const [id,arms] of adj){if(arms.length!==1||!arms[0].miamiRebuilt555||miamiSampleGap536(nodes[id].x,nodes[id].z)<90)continue;
   const owner=arms[0].metroRegion434;for(const other of byRegion.get(owner)||[]){if(other===id)continue;const d=Math.hypot(nodes[id].x-nodes[other].x,nodes[id].z-nodes[other].z);if(d>230||d<38||!metroLandLink608(nodes[id],nodes[other],18)||!metroRoadJoinClear608(id,other))continue;if(!best||d<best.d)best={id,other,d,owner};}
  }
  if(!best||!metroAddLocalJoin608(best.id,best.other,best.owner))break;
  danglingFixed++;
 }
 for(let pass=0;pass<10;pass++){
  const adj=metroRoadIncidence608(),components=metroRoadComponents608(adj);if(components.length<2)break;
  const core=new Set(components[0]);let best=null;
  for(let ci=1;ci<components.length;ci++)for(const id of components[ci])for(const other of components[0]){const d=Math.hypot(nodes[id].x-nodes[other].x,nodes[id].z-nodes[other].z);if(d>620||d<28||!metroLandLink608(nodes[id],nodes[other],22)||!metroRoadJoinClear608(id,other))continue;if(!best||d<best.d)best={id,other,d};}
  if(!best||!metroAddLocalJoin608(best.id,best.other,null))break;
  componentLinks++;
 }
 const after=metroRoadComponents608(metroRoadIncidence608()).length,adj=metroRoadIncidence608();
 let unresolvedRegionalEnds=0;for(const [id,arms] of adj)if(arms.length===1&&arms[0].miamiRebuilt555&&miamiSampleGap536(nodes[id].x,nodes[id].z)>90)unresolvedRegionalEnds++;
 return {roadComponentsBefore:before,roadComponentsAfter:after,repairedRoadEnds:danglingFixed,joinedRoadComponents:componentLinks,remainingRegionalDeadEnds:unresolvedRegionalEnds};
}

function metroAddMiamiFreeways608(){
 if(window.metroMiamiFreewaysAdded608)return window.metroMiamiFreewaysAdded608;
 const regions=(window.metroUrbanGrids424||[]).filter(r=>r.kind==='large-city'||r.kind==='city');
 const hubs=regions.map(r=>{const id=r.ids.reduce((best,n)=>Math.hypot(nodes[n].x-r.cx,nodes[n].z-r.cz)<Math.hypot(nodes[best].x-r.cx,nodes[best].z-r.cz)?n:best,r.ids[0]);return {r,id,x:nodes[id].x,z:nodes[id].z};}).filter(q=>Number.isFinite(q.x+q.z));
 const pairs=[];
 for(let i=0;i<hubs.length;i++)for(let j=i+1;j<hubs.length;j++){const a=hubs[i],b=hubs[j],d=Math.hypot(a.x-b.x,a.z-b.z);if(d>=1350&&d<=3900)pairs.push({a,b,d});}
 pairs.sort((a,b)=>b.d-a.d);
 const used=new Set(),made=[];let routeSerial=0;
 for(const pair of pairs){
  if(made.length>=2)break;
  if(used.has(pair.a.id)||used.has(pair.b.id))continue;
  const dx=pair.b.x-pair.a.x,dz=pair.b.z-pair.a.z,len=pair.d,ux=dx/len,uz=dz/len,nx=-uz,nz=ux,start={x:pair.a.x+ux*145,z:pair.a.z+uz*145},finish={x:pair.b.x-ux*145,z:pair.b.z-uz*145},bendChoices=[0,.08,-.08,.16,-.16,.24,-.24,.32,-.32];
  let chosen=null;
  for(const bend of bendChoices){const cx=(start.x+finish.x)*.5+nx*len*bend,cz=(start.z+finish.z)*.5+nz*len*bend,points=[];let safe=true;
   for(let k=0;k<=24;k++){const t=k/24,u=1-t,x=u*u*start.x+2*u*t*cx+t*t*finish.x,z=u*u*start.z+2*u*t*cz+t*t*finish.z;if(miamiSampleGap536(x,z)<24){safe=false;break;}if(k>0&&k%4===0&&k<24)points.push({x,z});}
   if(safe&&metroLandLink608(nodes[pair.a.id],start,20)&&metroLandLink608(finish,nodes[pair.b.id],20)){chosen={points,bend};break;}
  }
  if(!chosen)continue;
  const startId=N(start.x,start.z,miamiSampleHeight536(start.x,start.z)),endId=N(finish.x,finish.z,miamiSampleHeight536(finish.x,finish.z));
  const path=[startId,...chosen.points.map(p=>N(p.x,p.z,miamiSampleHeight536(p.x,p.z))),endId];
  const route='miamiFreeway608_'+(++routeSerial);
  edge(pair.a.id,startId,2*LANE_WIDTH,false,false);let rampIn=edges.at(-1);Object.assign(rampIn,{lanes:1,flowDir:0,oneWay:false,newCoastalRoad:true,roadClass:'motorwayRamp',motorwayConnector:true,motorwayApproach:true,miamiFreewayAccess566:true,miamiFreewayRamp566:'entry',ramp:'entry',rampFlow:1,miamiFreewayRoute608:route});
  for(let k=1;k<path.length;k++){edge(path[k-1],path[k],4*LANE_WIDTH,false,false);const e=edges.at(-1);Object.assign(e,{lanes:4,flowDir:0,oneWay:false,newCoastalRoad:true,roadClass:'highway',high:true,bridge:false,riverBridge:false,miamiFreeway566:true,controlledMotorway:true,miamiFreewayRoute608:route,metroFreeway608:true});}
  edge(endId,pair.b.id,2*LANE_WIDTH,false,false);let rampOut=edges.at(-1);Object.assign(rampOut,{lanes:1,flowDir:0,oneWay:false,newCoastalRoad:true,roadClass:'motorwayRamp',motorwayConnector:true,motorwayApproach:true,miamiFreewayAccess566:true,miamiFreewayRamp566:'exit',ramp:'exit',rampFlow:1,miamiFreewayRoute608:route});
  used.add(pair.a.id);used.add(pair.b.id);made.push({route,from:pair.a.r.name,to:pair.b.r.name,length:Math.round(pair.d),segments:path.length-1,bend:chosen.bend});
 }
 const report={corridors:made.length,details:made,waterCrossings:0};
 window.metroMiamiFreewaysAdded608=report;return report;
}

let metroVehicleMaterials608=null;
function metroRefreshVehicle608(g,kind='car',id=0){
 if(!g||!g.userData||g.userData.metroVehicleRefresh608)return g;
 const u=g.userData,bus=kind==='bus',truck=kind==='truck',van=kind==='van',carKind=kind==='car',w=u.hitW||1.65,l=u.hitL||3.4,h=u.bodyHeight||2.6,side=w*1.015;
 const mats=metroVehicleMaterials608||(metroVehicleMaterials608={seam:new T.MeshStandardMaterial({color:0x263139,roughness:.82}),bright:new T.MeshStandardMaterial({color:0xdce4e7,metalness:.58,roughness:.32}),rubber:new T.MeshStandardMaterial({color:0x30363b,roughness:.78})}),seam=mats.seam,bright=mats.bright,rubber=mats.rubber;
 const put=(sx,sy,sz,color,x,y,z)=>box(sx,sy,sz,color,x,y,z,g);
 if(carKind){
  for(const s of [-1,1]){
   const x=s*side;
   for(const z of [-l*.08,l*.31]){put(.028,.57,.035,seam,x,1.02,z);put(.055,.045,.20,bright,x+s*.015,1.42,z-.13);}
   put(.07,.10,l*1.18,0x303840,s*w*.94,.70,0);
   put(.12,.075,.20,0xeab55d,x+s*.02,1.18,-l*.48);
   put(.10,.075,.18,0xe7e6dc,x+s*.02,1.24,l*.47);
   put(.44,.05,.05,bright,x,0.92,-l*.69);
  }
  for(const s of [-1,1]){put(.17,.12,.06,0xe8f0ed,s*w*.66,1.53,-l-.055);put(.17,.12,.06,0xd84346,s*w*.68,1.40,l+.045);}
  put(w*.40,.18,.08,0x252c32,0,.82,-l-.10);put(w*.44,.18,.10,0x30363b,0,.78,l+.10);
  put(.72,.18,.035,0xf1efe4,0,1.03,-l-.16);put(.72,.18,.035,0xf1efe4,0,1.02,l+.16);
  for(let j=0;j<3;j++){put(.32,.035,.045,0x738089,0,1.04+j*.045,-l-.19);}
  put(.14,.10,.27,rubber,0,h+.02,l*.34);
 }else if(bus){
  for(const s of [-1,1]){
   const x=s*side;
   for(const z of [-l*.55,l*.18]){put(.045,2.28,.055,seam,x,2.52,z);put(.08,.48,.08,bright,x+s*.03,1.73,z-.12);}
   put(.055,.15,l*1.62,0xe4bb5e,x,1.10,0);put(.055,.09,l*1.66,0xe9eef0,x,1.01,0);
   for(let z=-l*.55;z<=l*.55;z+=l*.35)put(.045,.08,.08,0xe9a43a,x,1.68,z);
   for(let z=-l*.45;z<=l*.45;z+=l*.23)put(.035,.06,.035,0xb2b8b8,s*w*.28,2.10,z);
  }
  if(Math.abs(id)%5===4){for(let j=-3;j<=3;j++)put(.09,2.55,.055,0x343b40,side*.43,2.62,j*.12);}
  put(w*.35,.12,.05,0xf4f1e6,0,1.22,-l-.16);put(w*.35,.12,.05,0xf4f1e6,0,1.22,l+.16);
 }else{
  for(const s of [-1,1]){
   const x=s*side;
   for(let z=-l*.44;z<=l*.48;z+=truck?1.05:.82)put(.045,h*.62,.055,0x76838a,x,h*.57,z);
   put(.055,.13,l*1.62,0xe5c65f,x,1.12,0);put(.055,.09,l*1.65,0xd8e2e5,x,1.02,0);
   for(let z=-l*.58;z<=l*.58;z+=l*.30)put(.06,.06,.14,0xe5a240,x,1.52,z);
  }
  for(let s of [-1,1])put(.06,h*.72,.08,bright,s*w*.72,h*.55,l+.08);
  put(.035,h*.68,.06,seam,0,h*.52,l+.10);put(w*.62,.13,.05,0xf2efe3,0,1.20,-l-.16);put(w*.62,.13,.05,0xf2efe3,0,1.18,l+.16);
 }
 const sx=carKind?.80:bus?.76:van?.78:.72,sy=carKind?.88:bus?.91:.88,sz=carKind?.82:bus?.84:van?.81:.84;
 g.scale.set(sx,sy,sz);u.hitW*=sx;u.hitL*=sz;if(Number.isFinite(u.bodyHeight))u.bodyHeight*=sy;u.metroVehicleRefresh608=true;u.metroVehicleClass608=kind;return g;
}
const heavyVehicleBase608=heavyVehicle;
heavyVehicle=function(id,kind){return metroRefreshVehicle608(heavyVehicleBase608(id,kind),kind,id);};
const trafficCarBase608=trafficCar;
trafficCar=function(id,force,paintOverride=null){return metroRefreshVehicle608(trafficCarBase608(id,force,paintOverride),force||'car',id);};
