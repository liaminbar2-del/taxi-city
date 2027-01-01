function paintMiniMap(){if(metroTestActive383){let c=mini.getContext('2d');c.clearRect(0,0,420,420);c.save();c.beginPath();c.arc(210,210,210,0,Math.PI*2);c.clip();metroTestDrawMap385(c,0,0,420,420);c.restore();return;}if(richMode){richMap(false);return;}if(planetMode){planetMap(false);return;}let c=mini.getContext('2d'),k=coastalWorldActive ? .358 : .65,X=v=>210+(v-x)*k,Z=v=>210+(v-z)*k;c.clearRect(0,0,420,420);c.save();c.beginPath();c.arc(210,210,210,0,Math.PI*2);c.clip();c.fillStyle='#add9ed';c.fillRect(0,0,420,420);let sx=(x+METRO_EXT_W420/2-210/k)*MAP_SCALE,sy=(z+METRO_EXT_H420/2-210/k)*MAP_SCALE,sw=420/k*MAP_SCALE;let ax=Math.max(0,sx),ay=Math.max(0,sy),bx=Math.min(mapArt.width,sx+sw),by=Math.min(mapArt.height,sy+sw);if(bx>ax&&by>ay)c.drawImage(mapArt,ax,ay,bx-ax,by-ay,(ax-sx)*k/MAP_SCALE,(ay-sy)*k/MAP_SCALE,(bx-ax)*k/MAP_SCALE,(by-ay)*k/MAP_SCALE);drawMapDetails(c,X,Z,k,true);drawMapWorkDetails(c,X,Z,k);drawTrafficFlow(c,X,Z,k);if(mapShowWeather)drawWeatherMap(c,X,Z,k,{bounds:[12,12,408,408],compact:true});mapRoute(c,X,Z,3.6);let path=remainingMapRoute(),travel=0,nextArrow=20;for(let i=1;i<path.length;i++){let a=path[i-1],b=path[i],d=Math.hypot(a.x-b.x,a.z-b.z);if(d<.01)continue;while(nextArrow<=travel+d){let f=(nextArrow-travel)/d,px=X(a.x+(b.x-a.x)*f),pz=Z(a.z+(b.z-a.z)*f);if(px>5&&px<415&&pz>5&&pz<415){c.save();c.translate(px,pz);c.rotate(Math.atan2(b.x-a.x,-(b.z-a.z)));c.fillStyle='white';c.beginPath();c.moveTo(0,-4);c.lineTo(3,2);c.lineTo(0,0);c.lineTo(-3,2);c.fill();c.restore();}nextArrow+=55;}travel+=d;}if(target>=0){c.fillStyle='#ffc32b';c.beginPath();let p=busMode&&busLine?(busAnchor(busLine.stops[busStopIndex])?.p||nodes[target]):job?(stopPosition(target)?.p||nodes[target]):(dashNav.target===target?dashNav.goal||nodes[target]:nodes[target]);c.arc(X(p.x),Z(p.z),10,0,7);c.fill();c.strokeStyle='white';c.stroke()}megaIcons(c,X,Z);georgeMap(c,X,Z,true);drawLiveMapObjects(c,X,Z,k,true);nav333Alerts(c,X,Z,420,420);metroFuelMap504(c,p=>({x:X(p.x),y:Z(p.z)}),420,420);drawPeerMarkers(c,X,Z,true);drawBusStopMarkers(c,X,Z,k);metroCameraMap414(c,X,Z,0,0,420,420,1.1);c.translate(210,210);c.rotate(-h);c.fillStyle='#ffb52b';c.strokeStyle='white';c.lineWidth=4;c.beginPath();c.moveTo(0,-17);c.lineTo(12,12);c.lineTo(0,6);c.lineTo(-12,12);c.closePath();c.fill();c.stroke();c.restore();c.fillStyle='#344756';c.beginPath();c.arc(210,22,20,0,7);c.fill();c.fillStyle='white';c.font='bold 22px Arial';c.textAlign='center';c.fillText('N',210,30);let label=(target>=0?roadDistanceLabel(remainingRoadDistance())+' · '+routeEtaLabel()+' · '+(signIsHebrew()?'הגעה ':'ETA ')+routeArrivalLabel():'M · WORLD MAP')+' · '+weatherLabel();if(miniLabel.textContent!==label)miniLabel.textContent=label}
// Road safety and scenery extension
const limitBadge=document.createElement('div');limitBadge.style.cssText='position:fixed;bottom:65px;left:calc(50% + 150px);background:white;border:6px solid #d71920;border-radius:40px;padding:10px 18px;color:#111;font:bold 25px Arial;z-index:15';document.body.append(limitBadge);
const props=[];const metroSigns416=[];window.metroSignRegistry444=metroSigns416;let fineCooldown=0,warningSince=0,mud=0;const policeCase=null; // Retained as an inactive navigation compatibility sentinel.
function speedLimit(e){if(e.high&&!e.ramp&&e.newCoastalRoad)return 125;if(e.newCoastalRoad)return e.parking?20:e.high?100:e.roadClass==='scenic'?60:e.bridge||e.roadClass==='keys'?70:e.roadClass==='boulevard'?60:e.roadClass==='residential'?30:40;return e.cloudStreet?50:e.rainbow?70:e.ramp?70:e.busOnly?50:e.parking?20:e.dirt?40:e.high?100:e.bridge?80:e.golden||e.volcanic?50:Math.abs(e.p.x)>1100?80:50;}
for(let i=0;i<edges.length;i+=4){let e=edges[i];if(e.dirt)continue;let d=e.q.clone().sub(e.p).normalize(),p=walkEdge(e,.5,1,Math.min(1.3,walkWidth(e)*.7));if(roadFootprint(p.x,p.z,p.y,.6)||inParking(p.x,p.z,1)||obs.some(o=>Math.abs(o.x-p.x)<o.w/2+.5&&Math.abs(o.z-p.z)<o.d/2+.5))continue;let g=new T.Group();g.position.set(p.x,p.y+.26,p.z);g.rotation.y=Math.atan2(d.x,d.z);cyl(.12,3.65,0x777777,0,1.825,-.14,g);let cv=document.createElement('canvas');cv.width=cv.height=128;let c=cv.getContext('2d');c.fillStyle='white';c.beginPath();c.arc(64,64,60,0,7);c.fill();c.strokeStyle='#d71920';c.lineWidth=12;c.stroke();c.fillStyle='#111';c.font='bold 48px Arial';c.textAlign='center';c.fillText(speedLimit(e),64,81);let m=new T.Mesh(new T.PlaneGeometry(2.5,2.5),new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true,side:T.DoubleSide}));m.position.set(0,4.15,.14);g.add(m);scene.add(g);props.push({g,until:0});metroSigns416.push({e,t:.5,dir:1,type:'speed',value:speedLimit(e),x:p.x,y:g.position.y,z:p.z,height:4.15,image:cv});}
for(let xx=-1250;xx<-950;xx+=38)for(let zz=1050;zz<1190;zz+=38)building(xx,zz,50+Math.abs(Math.round(xx+zz))%10);
function nearestHudRoad(){let nearby=dashSpatial(edges,130,dashRoadBounds),best=null,score=Infinity;for(let e of nearby){let q=dist(x,z,e),k=q.d+Math.abs(q.y-y)*3;if(k<score){score=k;best=e;}}if(best&&score<130)return best;for(let e of edges){let q=dist(x,z,e),k=q.d+Math.abs(q.y-y)*3;if(k<score){score=k;best=e;}}return best||edges[0];}
function extra(now,dt){if(busMode&&!busLine&&now-busChoiceOrigin.at>10000&&Math.hypot(x-busChoiceOrigin.x,z-busChoiceOrigin.z)>120){busLineCache=null;renderBusBoard();}let e=nearestHudRoad(),lim=speedLimit(e);limitBadge.textContent=lim;if(!job&&!busMode){updateOfferRoadDistances();board.querySelectorAll('[data-distance]').forEach(el=>{let o=offers[+el.dataset.distance];if(o)el.textContent=roadDistanceLabel(offerRoadCache.results.get(o.a));});}
for(let p of props){if(p.until&&now>=p.until){p.until=0;p.g.visible=true;}if(!p.until&&Math.hypot(p.g.position.x-x,p.g.position.z-z)<3&&Math.abs(s)>1){p.g.visible=false;p.until=now+20000;}}
if(e.dirt&&dist(x,z,e).d<e.w/2&&Math.abs(s)>2)mud=Math.min(1,mud+dt*.08);for(let o of taxi.children[0].children){if(o.material?.metalness===.38&&o.material.color.getHex()!==0x344a59)o.material.color.set(0xffc728).lerp(new T.Color(0x80613c),mud*.65);}
updateDispatch(now);updateFleetApp(now);}

const riders=new T.Group();taxi.add(riders);
const waiting=new T.Group();scene.add(waiting);
// Original city residents: smooth anatomical silhouettes, varied clothes, and shared articulated LOD geometry.
const humanTemplates=new Map(),humanMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:.85,metalness:0,envMapIntensity:.13});
const humanShapes=new Map();
function humanShape(kind,high){
 let key=kind+':'+high;if(humanShapes.has(key))return humanShapes.get(key);
 let n=high?24:10,geo;
 if(kind==='sphere')geo=new T.SphereGeometry(1,n,high?16:8);
 else if(kind==='box')geo=new T.BoxGeometry(1,1,1);
 else {
  let profiles={torso:[[.72,-1],[.84,-.87],[.79,-.43],[.84,.04],[.99,.57],[1,.72],[.80,.94],[.48,1]],head:[[.02,-1],[.35,-.98],[.57,-.90],[.72,-.76],[.82,-.59],[.91,-.40],[.98,-.14],[1,.12],[.98,.38],[.94,.59],[.83,.78],[.64,.92],[.34,.99],[.02,1]],limb:[[.50,-1],[.67,-.82],[.89,-.50],[1,.03],[.94,.52],[.70,.88],[.42,1]],hair:[[.02,-1],[.83,-.70],[1,-.22],[1,.30],[.86,.75],[.51,.94],[.02,1]],shoe:[[.12,-1],[.85,-.88],[1,-.40],[.92,.40],[.60,.85],[.08,1]]};
  geo=new T.LatheGeometry(profiles[kind].map(([x,y])=>new T.Vector2(x,y)),n);
 }
 let non=geo.index?geo.toNonIndexed():geo.clone();geo.dispose();humanShapes.set(key,non);return non;
}
function humanTemplate(index,high){
 let key=index+':'+high;if(humanTemplates.has(key))return humanTemplates.get(key);
 let skin=[0xecc3a5,0xca9879,0x9f7456,0x76503c,0xe0b297,0xb58261][index%6],shirt=[0x3e5563,0x778b9c,0x914c43,0x677b63,0xc3aa88,0x544d6d,0xddd8cd,0x38434c,0x52585b,0x2b5062,0x95684f,0x837b70][index%12],pants=[0x353b43,0x49596c,0x343238,0x827566,0x273747,0x4e504c][index%6],hair=[0x312821,0x50382a,0x202023,0x9b7854,0x3b302c,0x6b5140][(index*5)%6],shoe=index%3===0?0xd8d7cd:0x26282a,coat=index%4===1||index%4===3,longHair=index%4===2,formal=index%6===5,wide=index%4===0?1.08:index%4===1?.91:index%4===2?.98:1.02,groups=Array.from({length:10},()=>[]);
 const color=(c,f)=>new T.Color(c).multiplyScalar(f).getHex();
 function part(slot,kind,col,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0){groups[slot].push({kind,col,x,y,z,sx,sy,sz,rx,ry,rz});}
 const P=(...args)=>part(...args);
 // Torso, pelvis, clothing folds, collar and seams.
 P(0,'sphere',pants,0,.91,.018,.225*wide,.16,.145);
 P(0,'torso',shirt,0,1.27,.005,.255*wide,.345,.158);P(0,'sphere',shirt,0,1.43,.005,.258*wide,.157,.152);
 P(0,'sphere',skin,0,1.608,0,.079,.133,.079);
 P(0,'sphere',color(shirt,.77),0,.997,-.022,.224*wide,.043,.153);
 if(high){
  for(let side of [-1,1]){
   P(0,'sphere',color(shirt,.91),side*.16*wide,1.14,-.112,.075,.17,.038,0,0,side*.21);
   P(0,'sphere',color(shirt,1.10),side*.102,1.523,-.105,.092,.048,.041,0,0,side*.25);
   if(coat||formal){P(0,'sphere',color(shirt,.81),side*.10,1.38,-.162,.038,.18,.022,0,0,-side*.27);P(0,'box',color(shirt,.65),side*.16,1.19,-.157,.105,.015,.022,0,0,side*.08);}
  }
  if(coat||formal){P(0,'box',0x303338,0,1.25,-.171,.015,.40,.018);for(let j=0;j<4;j++)P(0,'sphere',0xaaa7a1,.018,1.1+j*.095,-.182,.012,.012,.008);}
  if(formal)P(0,'sphere',0x34404a,0,1.38,-.182,.035,.16,.021);if(index>=12){for(let side of [-1,1]){P(0,'sphere',color(shirt,.68),side*.145*wide,1.11,-.154,.065,.048,.012);P(0,'sphere',color(shirt,1.08),side*.14*wide,1.16,-.153,.061,.012,.015);}P(0,'box',color(shirt,.73),0,.99,-.139,.40*wide,.023,.026);}
  if(index%5===2){let bag=[0x33383c,0x5d6559,0x6a4b3b,0x334861][index%4];P(0,'sphere',bag,0,1.30,.21,.225,.28,.125);P(0,'box',color(bag,1.3),0,1.28,.326,.24,.018,.018);for(let side of [-1,1])P(0,'sphere',0x45494b,side*.174,1.35,-.13,.031,.24,.024);}if(index%4===0){P(0,'sphere',color(shirt,.78),.18,1.39,-.16,.068,.075,.015);P(0,'box',color(shirt,1.2),.18,1.43,-.17,.11,.016,.014);}
 }
 // A separate head joint allows small, natural looking movements.
 P(1,'head',skin,0,.125,0,.137+(index%4)*.003,.192+(index%3)*.006,.128);
 P(1,'sphere',skin,0,.036,-.052,.103,.075,.086);
 P(1,'hair',hair,0,.221,.022,.145,.119,.133);if(high){for(let j=0;j<7;j++){let a=(j-3)*.025;P(1,'sphere',color(hair,j%2?.94:1.10),a,.267+Math.cos(j*.7)*.017,-.032,.031,.045,.078,0,0,(index%2?.30:-.25));}}
 P(1,'sphere',hair,0,.15,.094,.144,longHair?.22:.13,.074);
 if(longHair)for(let side of [-1,1])P(1,'sphere',hair,side*.126,.085,.034,.045,.18,.088);
 for(let side of [-1,1]){
  P(1,'sphere',skin,side*.137,.105,.004,.030,.050,.030);
  if(high){
   P(1,'sphere',color(skin,.86),side*.145,.105,-.007,.015,.027,.012);
   P(1,'sphere',color(skin,.77),side*.053,.157,-.115,.040,.021,.014);P(1,'sphere',0xddd8d0,side*.053,.155,-.125,.024,.008,.007);
   P(1,'sphere',[0x524139,0x4a5450,0x38302a][index%3],side*.053,.155,-.134,.009,.009,.004);
   P(1,'sphere',0x24262a,side*.053,.155,-.138,.005,.006,.002);P(1,'sphere',0xf5ede2,side*.053-.003,.158,-.141,.0025,.0025,.001);
   P(1,'sphere',hair,side*.053,.181,-.115,.034,.006,.010,0,0,side*.08);
   P(1,'sphere',color(skin,1.04),side*.076,.087,-.102,.042,.034,.033);
  }
 }
 P(1,'sphere',skin,0,.119,-.119,.021,.052,.028);P(1,'sphere',skin,0,.090,-.141,.028,.021,.027);
 if(high){for(let side of [-1,1])P(1,'sphere',color(skin,.88),side*.018,.087,-.137,.011,.010,.012);P(1,'sphere',color(skin,.66),0,.038,-.126,.038,.007,.008);P(1,'sphere',color(skin,.9),0,.027,-.124,.035,.009,.009);if(index%6===3)P(1,'sphere',color(hair,1.3),0,.015,-.046,.104,.060,.086);}
 if(index%6===1){for(let side of [-1,1])P(1,'sphere',0x343b40,side*.055,.156,-.133,.051,.026,.014);P(1,'box',0x343b40,0,.161,-.14,.04,.009,.012);}
 if(index%6===4){P(1,'sphere',0x535d64,0,.255,.006,.154,.087,.148);P(1,'sphere',0x535d64,0,.215,-.106,.133,.017,.117);}
 for(let side of [-1,1]){
  let leg=side<0?2:4,arm=side<0?6:8;
  P(leg,'limb',pants,0,-.19,.015,.111*wide,.235,.114);
  P(leg+1,'limb',pants,0,-.16,.008,.087*wide,.205,.091);
  P(leg+1,'sphere',shoe,0,-.365,-.073,.100,.077,.165);
  if(high){P(leg+1,'sphere',color(shoe,1.2),0,-.407,-.072,.104,.026,.169);for(let k=0;k<3;k++)P(leg+1,'box',color(shoe,1.5),0,-.305,-.065-k*.033,.083,.01,.013);P(leg+1,'sphere',color(pants,.8),0,-.015,-.06,.08,.026,.033);}
  P(arm,'limb',shirt,0,-.12,0,.088,.177,.09);
  P(arm+1,'limb',coat||formal?shirt:skin,0,-.12,0,.063,.157,.066);
  P(arm+1,'sphere',skin,0,-.274,-.008,.061,.083,.044);
  if(high){P(arm+1,'sphere',skin,side*.048,-.255,-.032,.022,.049,.023,0,0,-side*.3);for(let k=0;k<3;k++)P(arm+1,'sphere',skin,(k-1)*.026,-.331,-.008,.015,.033,.021);if(index%4===0)P(arm+1,'sphere',0x88867f,0,-.211,0,.066,.017,.066);}
 }
 const matrix=new T.Matrix4(),normalMatrix=new T.Matrix3(),tmp=new T.Vector3(),rot=new T.Quaternion(),euler=new T.Euler(),pos=new T.Vector3(),scale=new T.Vector3();
 let geometries=groups.map(parts=>{let v=[],n=[],colors=[];for(let p of parts){let geom=humanShape(p.kind,high),a=geom.attributes.position,b=geom.attributes.normal,col=new T.Color(p.col);matrix.compose(pos.set(p.x,p.y,p.z),rot.setFromEuler(euler.set(p.rx,p.ry,p.rz)),scale.set(p.sx,p.sy,p.sz));normalMatrix.getNormalMatrix(matrix);for(let i=0;i<a.count;i++){tmp.fromBufferAttribute(a,i).applyMatrix4(matrix);v.push(tmp.x,tmp.y,tmp.z);tmp.fromBufferAttribute(b,i).applyNormalMatrix(normalMatrix);n.push(tmp.x,tmp.y,tmp.z);colors.push(col.r,col.g,col.b);}}let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeBoundingSphere();return g;});
 humanTemplates.set(key,geometries);return geometries;
}
let humanBuildBudget=2;function setHumanLOD(rig,high){if(rig.high===high)return;if(high&&!humanTemplates.has(rig.index+':true')){if(humanBuildBudget<=0)return;humanBuildBudget--;}let geo=humanTemplate(rig.index,high);for(let i=0;i<rig.meshes.length;i++)rig.meshes[i].geometry=geo[i];rig.high=high;}
function humanRig(parent,i,seated=false){
 const actor=new T.Group(),body=new T.Group(),head=new T.Group(),legs=[],arms=[],joints=[body,head];parent.add(actor);actor.add(body);head.position.set(0,1.63,0);body.add(head);
 for(let side of [-1,1]){let hip=new T.Group(),knee=new T.Group();hip.position.set(side*.122,.86,0);body.add(hip);knee.position.y=-.39;hip.add(knee);legs.push({hip,knee});joints.push(hip,knee);}
 for(let side of [-1,1]){let shoulder=new T.Group(),elbow=new T.Group();shoulder.position.set(side*.269,1.465,0);body.add(shoulder);elbow.position.y=-.30;shoulder.add(elbow);arms.push({shoulder,elbow});joints.push(shoulder,elbow);}
 let index=((Math.floor(i)||0)%24+24)%24,geometry=humanTemplate(index,false),meshes=joints.map((joint,k)=>{let m=new T.Mesh(geometry[k],humanMaterial);joint.add(m);return m;});
 actor.scale.set(seated?1:.95+(index%5)*.025,seated?1:.94+(index%6)*.023,seated?1:.96+(index%4)*.025);const rig={actor,body,head,legs,arms,seated,index,meshes,high:false,moving:false,offset:index*.73,gait:0,phase:index*.83,lastPose:0,baseY:0};actor.userData.human=rig;poseHuman(rig,0,0);return rig;
}
function poseHuman(rig,now,dt){
 let phase=rig.phase,idle=now*.0011+rig.offset;
 if(rig.seated){rig.body.position.y=-.54;rig.body.rotation.set(.035,Math.sin(idle)*.025,0);rig.head.rotation.set(.025+Math.sin(idle*.7)*.035,Math.sin(idle*.55)*.14,Math.sin(idle)*.025);for(let l of rig.legs){l.hip.rotation.set(Math.PI/2,0,0);l.knee.rotation.x=-Math.PI/2;}for(let a of rig.arms){a.shoulder.rotation.set(.34,0,0);a.elbow.rotation.x=.85;}return;}
 rig.gait+=(Number(rig.moving)-rig.gait)*(1-Math.exp(-Math.max(.016,dt)*8));rig.phase+=dt*(6.35+rig.index%5*.30);phase=rig.phase;let gait=rig.gait;
 rig.body.position.y=Math.abs(Math.sin(phase))*gait*.016+Math.sin(idle)*.004;rig.body.position.x=Math.cos(phase)*gait*.014;rig.body.rotation.set(gait*.04,Math.sin(phase)*gait*.045,Math.cos(phase)*gait*.025);
 rig.head.rotation.set(-gait*.025+Math.sin(idle*.74)*.025,Math.sin(idle*.63)*.19*(1-gait*.8),Math.sin(idle*.8)*.025);
 for(let [i,l] of rig.legs.entries()){let a=Math.sin(phase+i*Math.PI);l.hip.rotation.set(a*.49*gait,0,(i?1:-1)*.025);l.knee.rotation.x=-Math.max(0,-a)*.68*gait;}
 for(let [i,a] of rig.arms.entries()){let wave=Math.sin(phase+i*Math.PI);a.shoulder.rotation.set(-wave*.38*gait+Math.sin(idle+i)*.026,0,(i?1:-1)*.07);a.elbow.rotation.x=.10+(.17+Math.max(0,wave)*.25)*gait;}
}
function animateHuman(actor,now,moving,offset=0){let rig=actor?.userData.human;if(!rig)return;rig.moving=!!moving;rig.offset=offset%100;}
let lastHumanLOD=0;const humanLODPosition=new T.Vector3();
let metroHumanAt348=0;function updateHumanModels(now,dt){
 if(metroMobile348&&perfMode!=='high'){if(now-metroHumanAt348<(autoRenderTier>=2?75:45))return;dt=Math.min(.1,(now-metroHumanAt348)/1000);metroHumanAt348=now;}let cabinVisible=zoom<5||renderer.xr.isPresenting,check=now-lastHumanLOD>250;if(check){lastHumanLOD=now;humanBuildBudget=2;}
 function visit(actor,inside=false){if(!actor?.visible)return;let rig=actor.userData.human;if(!rig||actor.userData.metroPedInjured489)return;if(check){let p=actor.getWorldPosition(humanLODPosition),distance=Math.hypot(p.x-x,p.z-z);setHumanLOD(rig,inside&&cabinVisible||distance<(perfFrameAverage>30?30:72));}poseHuman(rig,now,Math.min(.10,Math.max(.001,dt)));}
 for(let w of sidewalkWalkers)visit(w.actor);for(let g of cityEventVisitors)visit(g);for(let p of pedestrians)visit(p.person);for(let b of transitStops)for(let p of b.people)visit(p.actor);
 for(let g of waiting.children)visit(g);for(let g of busWaiting.children)visit(g);if(cabinVisible&&!busMode)for(let g of riders.children)visit(g,true);if(busMode&&busRiderGroup&&(cabinVisible||busAnimation))for(let g of busRiderGroup.children)visit(g,true);
}
function person(parent,px,py,pz,seated,i){let rig=humanRig(parent,i,seated),g=rig.actor;g.position.set(px,py-(seated?0:.43),pz);return g;}
function buildTransitStations(){
 const steel=0x4b565b,aluminium=0x929b9c,glassMat=new T.MeshStandardMaterial({color:0xa7c9cc,transparent:true,opacity:.22,roughness:.18,metalness:0,depthWrite:false,side:T.DoubleSide});
 for(let b of transitStops){let e=b.e,d=e.q.clone().sub(e.p).setY(0).normalize().multiplyScalar(b.dir),n=new T.Vector3(-d.z,0,d.x),edge=walkEdge(e,b.t,b.dir),p=edge.clone().addScaledVector(n,2.0),g=new T.Group();g.position.copy(p);g.rotation.y=Math.atan2(-d.x,-d.z);scene.add(g);b.shelter=g;b.waitPoint=p;b.direction=d;b.normal=n;
 const B=(w,h,l,c,x,y,z)=>box(w,h,l,c,x,y,z,g),len=7.2,wide=2.4,back=1.05;
 // Compact open-front shelter, integrated in the existing sidewalk. No oversized concrete island.
 for(let zz of [-3.4,0,3.4]){B(.13,2.82,.13,steel,back,1.69,zz);B(.25,.07,.25,aluminium,back,.33,zz);}
 for(let zz of [-3.4,3.4])B(.12,2.67,.12,steel,-1.03,1.61,zz);
 for(let zz of [-3.45,3.45]){let beam=B(2.45,.13,.16,steel,0,3.06,zz);beam.rotation.z=-.055;}
 let roof=B(2.62,.13,7.52,0x657175,0,3.12,0);roof.rotation.z=-.055;
 for(let xx of [-1.27,1.27])B(.09,.20,7.52,steel,xx,3.11+xx*(-.055),0);
 B(.10,.07,6.85,0xe9eddf,-.25,3.01,0);
 for(let zz of [-1.7,1.7]){let pane=new T.Mesh(new T.BoxGeometry(.055,2.24,3.25),glassMat);pane.position.set(back,1.73,zz);g.add(pane);for(let yy of [.64,2.84])B(.08,.06,3.3,aluminium,back,yy,zz);for(let yy of [1.42,1.54])B(.07,.035,3.25,0xdce7e1,back-.035,yy,zz);}
 for(let zz of [-3.4,3.4]){let pane=new T.Mesh(new T.BoxGeometry(1.40,2.19,.055),glassMat);pane.position.set(.35,1.73,zz);g.add(pane);B(1.42,.07,.08,aluminium,.35,.64,zz);B(1.42,.07,.08,aluminium,.35,2.84,zz);}
 // Slatted seat with supporting frame; free front and end for wheelchair access.
 for(let j=0;j<4;j++)B(.15,.065,3.55,0xa38a6c,.18+j*.16,.86,.25);
 for(let j=0;j<3;j++)B(.06,.14,3.55,0xa38a6c,.87,1.03+j*.17,.25);
 for(let zz of [-1.20,1.7]){B(.56,.12,.12,steel,.49,.79,zz);B(.09,.52,.11,steel,.75,.54,zz);}
 // Bus flag and actual passenger-information board, with locally translated labels.
 // Advance bus signs are built by installRoadsideSpeedSigns363, not on the shelter.
 let cv=document.createElement('canvas');cv.width=512;cv.height=384;let c=cv.getContext('2d'),tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;
 let sign=new T.Mesh(new T.PlaneGeometry(.86,.63),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}));sign.position.set(-.65,3.10,-4.596); // Do not attach the obsolete shelter flag.
 let info=document.createElement('canvas');info.width=384;info.height=512;let ic=info.getContext('2d'),it=new T.CanvasTexture(info);it.colorSpace=T.SRGBColorSpace;B(.11,1.30,.92,steel,.97,2.02,-2.55);let board=new T.Mesh(new T.PlaneGeometry(.86,1.22),new T.MeshBasicMaterial({map:it,side:T.DoubleSide}));board.rotation.y=-Math.PI/2;board.position.set(.90,2.02,-2.55);g.add(board);
 b.repaintSigns328=()=>{let he=signIsHebrew();c.fillStyle='#185b78';c.fillRect(0,0,512,384);c.fillStyle='#fff';c.textAlign='center';c.fillRect(196,36,120,99);c.fillStyle='#185b78';c.fillRect(209,48,94,44);for(let xx of [217,295]){c.beginPath();c.arc(xx,118,9,0,7);c.fill();}c.fillStyle='white';c.font='bold 59px Arial';c.fillText(he?'תחנה':'BUS STOP',256,220,475);c.font='bold 56px Arial';c.fillText(String(b.id),256,310);tex.needsUpdate=true;
 ic.fillStyle='#f5f4ec';ic.fillRect(0,0,384,512);ic.fillStyle='#24485c';ic.fillRect(0,0,384,90);ic.fillStyle='#fff';ic.textAlign='center';ic.font='bold 30px Arial';ic.fillText(he?'מידע לנוסעים':'TRANSIT INFO',192,55,355);ic.fillStyle='#253e49';ic.font='bold 25px Arial';ic.fillText((he?'תחנה ':'STOP ')+b.id,192,130);for(let j=0;j<5;j++){ic.fillStyle='#d6dedc';ic.fillRect(20,161+j*63,344,2);ic.fillStyle='#49788d';ic.fillRect(24,176+j*63,26,24);ic.fillStyle='#697a7f';ic.fillRect(70,184+j*63,266,5);}it.needsUpdate=true;};b.repaintSigns328();
 for(let i=0;i<3;i++){let q=p.clone().addScaledVector(d,(i-1)*1.95).addScaledVector(n,-.65);let actor=person(scene,q.x,q.y+.34,q.z,false,b.id*3+i);actor.rotation.y=Math.atan2(n.x,n.z);b.people.push({actor,home:actor.position.clone(),start:0,hiddenUntil:0});}
 }
}
function beginBusBoarding(b,a){let now=performance.now();b.lastBus=now;let available=b.people.filter(p=>!p.start&&now>=(p.hiddenUntil||0)),count=Math.min(available.length,busDemand(b,a.g.userData.line));for(let i=0;i<count;i++){let p=available[i];p.start=now+650+i*750;p.boardBus=a.g;p.actor.visible=true;}if(isTransferStop(b)){boardTransfers(b,a.g.userData.line,count);if(a.step%4===0)addTransfers(b,a.g.userData.line,2);}}
function tickTransit(now){for(let b of transitStops){let near=Math.hypot(b.p.x-x,b.p.z-z)<perfPedRange+45;b.shelter.visible=Math.hypot(b.p.x-x,b.p.z-z)<perfViewRange+80;for(let p of b.people){if(p.start){if(!p.boardBus||!p.boardBus.parent){p.start=0;p.boardBus=null;p.actor.position.copy(p.home);}else{let t=Math.max(0,Math.min(1,(now-p.start)/1350)),dest=p.boardBus.localToWorld(new T.Vector3(p.boardBus.userData.hitW+.05,.63,-(p.boardBus.userData.hitL-.12)+2.7));p.actor.position.copy(p.home).lerp(dest,t);p.actor.rotation.y=Math.atan2(p.home.x-dest.x,p.home.z-dest.z);if(near)animateHuman(p.actor,now,t>0&&t<1,b.id);if(t>=1){p.hiddenUntil=now+22000;p.start=0;p.boardBus=null;}}}else if(now>=p.hiddenUntil){p.actor.position.copy(p.home);if(near)animateHuman(p.actor,now,false,b.id);}p.actor.visible=near&&(!!p.start||now>=p.hiddenUntil);}}}
buildTransitStations();

function drawBusStopMarkers(ctx,X,Z,k){if(!busMode||!busLine)return;ctx.save();ctx.textAlign='center';ctx.font='bold 11px Arial';for(let i=busStopIndex;i<busLine.stops.length;i++){let b=busLine.stops[i],xx=X(b.p.x),zz=Z(b.p.z);if(xx<0||zz<0||xx>ctx.canvas.width||zz>ctx.canvas.height)continue;ctx.fillStyle=i===busStopIndex?'#007bb6':'#516d87';ctx.beginPath();ctx.arc(xx,zz,i===busStopIndex?10:7,0,Math.PI*2);ctx.fill();ctx.strokeStyle='white';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='white';ctx.fillText(String(i+1),xx,zz+4);}ctx.restore();}
function metroBusStopValid454(b){if(!b?.e||!Number.isFinite(b.t)||b.e.busBay!==b||b.e.high||b.e.ramp||b.e.skiTunnel||b.e.bridge||b.e.dirt)return false;let l=b.e.len||b.length;return b.t*l>=48&&(1-b.t)*l>=48&&waterGap(b.p.x,b.p.z)>2&&Number.isFinite(b.p.y);}function busAnchor(b){return {e:b.e,dir:b.dir,t:b.dir===1?b.t:1-b.t,p:b.p.clone(),d:b.direction.clone()};}
function busStopName(b){let nearest=labels.slice().sort((a,d)=>Math.hypot(a[1]-b.p.x,a[2]-b.p.z)-Math.hypot(d[1]-b.p.x,d[2]-b.p.z))[0];return (b.regionName||nearest?.[0]?tr(b.regionName||nearest[0])+' · ':'')+(isTransferStop(b)?(signIsHebrew()?'תחנת מעבר ':'Transfer hub '):tr('Stop')+' ')+b.id;}
function makeBusLines(stops,distance,approach){let ranked=stops.map(b=>({b,d:approach(b)})).filter(q=>Number.isFinite(q.d)&&q.d<1400).sort((a,b)=>a.d-b.d),lines=[];
 for(let i=0;i<3;i++){let best=null;for(let seed of ranked.slice(i,i+5)){let chosen=[seed.b],left=stops.filter(b=>b!==seed.b),legs=[0],total=seed.d;while(chosen.length<[6,7,9][i]){let a=chosen.at(-1),opts=left.map(b=>({b,d:distance(a,b)})).filter(q=>Number.isFinite(q.d)&&q.d>0&&total+q.d<=1500).sort((a,b)=>a.d-b.d);if(!opts.length)break;let q=opts[0];chosen.push(q.b);legs.push(q.d);total+=q.d;left=left.filter(b=>b!==q.b);}if(chosen.length<2||lines.some(l=>l.stops.map(b=>b.id).join(',')===chosen.map(b=>b.id).join(',')))continue;let line={number:[12,24,36][i],name:['City Loop','East Express','Regional Link'][i],stops:chosen,legs,approach:seed.d};if(!best||chosen.length>best.stops.length)best=line;}if(best)lines.push(best);}return lines;}
function regionalLeg(from,to,weighted=true,trace=false,excluded=null){
 if(!from?.e||!to?.e||!Number.isFinite(from.t)||!Number.isFinite(to.t)||from.t<0||from.t>1||to.t<0||to.t>1||excluded===metroAvoidToll449&&(from.e.metroToll420||to.e.metroToll420))return null;
 let ids=new Map(edges.map((e,i)=>[e,i])),key=k=>ids.get(k.e)+':'+k.dir,goal=key(to),first={e:from.e,dir:from.dir},sk='start',records=new Map([[sk,{cost:0,meters:0,highway:0}]]),queue=[{...first,k:sk,cost:0}];
 if(from.e===to.e&&from.dir===to.dir&&to.t>=from.t){let meters=(to.t-from.t)*from.e.len;return {meters,highway:from.e.high?meters:0,cost:meters,...(trace?{path:[first]}:{})};}
 while(queue.length){queue.sort((a,b)=>b.cost-a.cost);let u=queue.pop(),rec=records.get(u.k);if(rec.cost!==u.cost)continue;if(u.k===goal){let meters=to.e.len*to.t;let path;if(trace){path=[{e:u.e,dir:u.dir}];for(let k=rec;k?.previous;){path.unshift(k.previous);k=records.get(k.previous.k);}}return {meters:rec.meters+meters,highway:rec.highway+(to.e.high?meters:0),cost:rec.cost+(weighted?regionalRoadCost(to.e,to.dir):to.e.len)*to.t,...(trace?{path}:{})};}
  let id=u.dir===1?u.e.b:u.e.a,portion=u.k===sk?1-from.t:1,meters=u.e.len*portion,cost=rec.cost+(weighted?regionalRoadCost(u.e,u.dir):u.e.len)*portion;
  for(let k of outgoing(id,true)){if((excluded===metroAvoidToll449?k.e.metroToll420:k.e===excluded)||k.e.dirt||k.e.parking||k.e===u.e&&adj[id].length>1||!freewayMovement(u.e,u.dir,id,k))continue;let vk=key(k),nextCost=cost+(weighted?busTurnCost(u.e,u.dir,k.e,k.dir,id):0);if(nextCost>=(records.get(vk)?.cost??Infinity))continue;records.set(vk,{cost:nextCost,meters:rec.meters+meters,highway:rec.highway+(u.e.high?meters:0),...(trace?{previous:u}:{})});queue.push({...k,k:vk,cost:nextCost});}
 }return null;
}
let busChoiceOrigin={x:Infinity,z:Infinity,at:0};const regionalBusLegCache=new Map();
function metroDynamicBus452(lines,get,leg){
 const stops=transitStops,ranked=stops.map(b=>({b,d:get(busAnchor(b))})).filter(q=>Number.isFinite(q.d)&&q.d<6500).sort((a,b)=>a.d-b.d);if(!ranked.length)return;
 let jungle=stops.filter(b=>metroJungle420(b.p.x,b.p.z)),specs=[['short',800,3],['medium',2200,5],['regional',4800,6],['long',11000,8],['jungle',14000,7]];
 for(let [i,[kind,goal,count]] of specs.entries()){
 let seeds=ranked.slice(0,Math.min(18,ranked.length));if(kind==='jungle'){let js=ranked.filter(q=>jungle.includes(q.b));if(js.length&&Math.random()<.5)seeds=js.slice(0,8);else if(!jungle.length)continue;}
 let seed=pick(seeds),chosen=[seed.b],legs=[0],distance=0,highway=0,toll=false;
 for(let j=1;j<count;j++){let a=chosen.at(-1),remain=goal-distance;if(remain<140)break;let from=busAnchor(a),map=nodeRoadDistances(from.dir===1?from.e.b:from.e.a),wanted=remain/Math.max(1,count-j),opts=stops.filter(b=>!chosen.includes(b)).map(b=>({b,d:distanceFromAnchor(from,busAnchor(b),map),jungle:jungle.includes(b)})).filter(q=>Number.isFinite(q.d)&&q.d>=100&&q.d<remain*1.4+150);
 if(kind==='jungle'&&!chosen.some(b=>jungle.includes(b))&&j>=Math.min(3,count-1)){opts=opts.filter(q=>q.jungle);}
 opts=opts.map(q=>({...q,score:Math.abs(q.d-wanted)+Math.random()*Math.max(120,wanted*.45)-(kind==='jungle'&&q.jungle?wanted*.65:0)})).sort((a,b)=>a.score-b.score);
 let found=false;for(let q of opts.slice(0,8)){let d=leg(a,q.b);if(!d||!Number.isFinite(d.meters)||d.meters<80||distance+d.meters>goal*1.4+200)continue;chosen.push(q.b);legs.push(d.meters);distance+=d.meters;highway+=d.highway||0;found=true;break;}if(!found)break;
 }if(chosen.length<2||kind==='jungle'&&!chosen.some(b=>jungle.includes(b)))continue;
 let names=[metro405L('Local shuttle','קו מקומי','Línea local','Navette locale'),metro405L('District service','קו שכונות','Línea de barrio','Ligne de quartier'),metro405L('Regional connection','קו אזורי','Conexión regional','Liaison régionale'),metro405L('Intercity express','אקספרס בין־עירוני','Exprés interurbano','Express interurbain'),metro405L('Jungle explorer','קו הג׳ונגל','Línea selva','Ligne jungle')];
 lines.push({number:70+i,name:names[i],stops:chosen,legs,approach:seed.d,highway,jungle:chosen.some(b=>jungle.includes(b)),dynamic452:true});
 }
 // A dedicated jungle line should use reachable existing stops, not invent a stop.
 if(jungle.length&&!lines.some(l=>l.stops.some(b=>jungle.includes(b)))){let a=ranked.find(q=>!jungle.includes(q.b))||ranked[0],dest=metroShuffle452(jungle.filter(b=>b!==a.b));for(let b of dest.slice(0,10)){let d=leg(a.b,b);if(!d)continue;lines.push({number:74,name:metro405L('Jungle express','אקספרס ג׳ונגל','Exprés selva','Express jungle'),stops:[a.b,b],legs:[0,d.meters],approach:a.d,highway:d.highway,jungle:true,dynamic452:true});break;}}
}

function busLines(){let night=metroNight449();if(busLineCache&&busLines.night===night)return busLineCache;busLines.night=night;
 let memo=new Map(),maps=new Map(),get=fromCurrentRoad();
 let local=transitStops.map(b=>({b,d:get(busAnchor(b))})).filter(q=>Number.isFinite(q.d)).sort((a,b)=>a.d-b.d).slice(0,Math.min(22,transitStops.length)).map(q=>q.b);if(local.length<3)local=transitStops;
 let lines=makeBusLines(local,(a,b)=>{let k=a.id+':'+b.id;if(!memo.has(k)){let from=busAnchor(a);memo.set(k,regionalLeg(from,busAnchor(b))?.meters??Infinity);}return memo.get(k);},b=>get(busAnchor(b)));
 let specs=[
 [41,'Westmere Express',['downtown','desertGate','eastDesert','oasis','market']],
 [42,'Western District Link',['downtown','desertGate','oasis','westDesert','farWest']],
 [51,'Granite Ridge Express',['east','obsidian','ember','basalt']],
 [52,'Alder Reach Regional',['downtown','east','basalt','geothermal','obsidian']],
 [61,'Highland Valley Connector',['eastDesert','desertGate','obsidian','ember']],
 [62,'Harborlands Express',['port','coast','east','basalt','geothermal']],
 [81,'Midtown Express',['downtown','farm','forest','snow']],
 [82,'Westmere Shuttle',['village','forest','snow']],
 [83,'Northgate & Market',['snow','forest','westDesert','oasis','market']],
 [91,'Countryside Shuttle',['downtown','farm','village','port']],
 [92,'Coastal Shuttle',['village','port','coast','east']],
 [43,'North County Local',['farWest','westDesert','oasis','market','eastDesert']],
 [53,'Harbor Island Shuttle',['obsidian','ember','basalt','geothermal']],
 [84,'Mainland–Island Express',['snow','forest','desertGate','obsidian','basalt']],
 [44,'Cypress Market Shuttle',['westDesert','oasis','market']],
 [54,'Ocean Park Link',['obsidian','basalt','geothermal']],
 [85,'Midtown Shuttle',['forest','snow']],
 [63,'Westmere Link',['farWest','westDesert','desertGate','snow']],
 [93,'Village & Forest Link',['farm','village','forest']],
 [64,'North Bay Coast Link',['market','eastDesert','coast','port']],
 [94,'Northwest Villages',['westDesert','pineHollow','cedarRidge','mapleCreek','oasis']],
 [95,'Mountain Village Shuttle',['pineHollow','cedarRidge','mapleCreek']],
 [96,'Alder Reach Regional Express',['snow','forest','downtown','east','desertGate','oasis','market','basalt','obsidian']],
 [97,'Harbor to Westmere',['port','coast','east','downtown','farm','village','forest','snow']],
 [98,'Three Regions Intercity',['farWest','westDesert','oasis','desertGate','east','basalt','geothermal','ember']]
 ];
 if(night)specs.unshift([101,metro405L('Night Downtown','לילה – מרכז העיר','Nocturno Centro','Nuit Centre'),['downtown','east','port','coast']],[102,metro405L('Night North','לילה – צפון','Nocturno Norte','Nuit Nord'),['downtown','desertGate','market','eastDesert']],[103,metro405L('Night Villages','לילה – כפרים','Nocturno Pueblos','Nuit Villages'),['village','farm','forest','downtown']]);let byRegion=new Map(transitStops.filter(b=>b.region).map(b=>[b.region,b])),cache=regionalBusLegCache;
 const leg=(a,b)=>{let k=a.id+':'+b.id;if(!cache.has(k))cache.set(k,regionalLeg(busAnchor(a),busAnchor(b)));return cache.get(k);};
 for(let [number,name,keys] of specs){
  let chosen=keys.map(k=>byRegion.get(k)).filter(Boolean);if(chosen.length<2)continue;
  let options=[chosen,chosen.slice().reverse()].map(stops=>{let approach=get(busAnchor(stops[0])),legs=[0],highway=0;if(!Number.isFinite(approach))return null;for(let i=1;i<stops.length;i++){let d=leg(stops[i-1],stops[i]);if(!d)return null;legs.push(d.meters);highway+=d.highway;}return {number,name,stops,legs,approach,highway};}).filter(Boolean);
  options.sort((a,b)=>a.approach-b.approach);if(options.length)lines.push(options[0]);
 }
 metroDynamicBus452(lines,get,leg);busChoiceOrigin={x,z,at:performance.now()};
 let eligible=lines.filter(l=>Number.isFinite(l.approach)&&l.stops.length>=2&&l.stops.every(b=>metroBusStopValid454(b))),ordered=[],seen=new Set();
 for(let l of eligible){l.distance=l.legs.reduce((a,b)=>a+b,0);l.band=metroTripBand452(l.distance);l.jungle=l.stops.some(b=>metroJungleTrip452(b.p,null));}
 function take(list){let l=metroShuffle452(list.filter(q=>!seen.has(q.number)))[0];if(l){ordered.push(l);seen.add(l.number);}}
 for(let band of metroShuffle452(['short','medium','regional','long','jungle']))take(eligible.filter(l=>band==='jungle'?l.jungle:l.band===band));
 if(night)take(eligible.filter(l=>l.number>=101&&l.number<=103));
 for(let l of metroShuffle452(eligible))if(!seen.has(l.number)){ordered.push(l);seen.add(l.number);}
 busLineCache=ordered;return busLineCache;
}
// Fixed line quote, distributed evenly across remaining stops with no completion bonus.
function estimateBusReward(line){if(Number.isFinite(line.payout))return line.payout;let distance=Math.max(0,line.legs.reduce((a,b)=>a+b,0)),approach=Math.min(6500,Math.max(0,line.approach||0)),jungle=line.jungle||line.stops.some(b=>metroJungleTrip452(b.p,null)),base=5000+distance*1.65+approach*.40+Math.max(0,line.stops.length-2)*320;return Math.round(base*busFareMultiplier()*(jungle?1.35:1)/100)*100+(jungle?500:0);}
function busStopShare(line){return Math.floor(estimateBusReward(line)/line.stops.length);}
function busInstallment(line,index,earned){let remaining=Math.max(0,estimateBusReward(line)-earned),count=Math.max(1,line.stops.length-index);return Math.ceil(remaining/count);}
function busPayDetails(line=null){return '<small style="display:block;line-height:1.5">'+(line?tr('Total line payout')+' $'+estimateBusReward(line).toLocaleString('en-US')+' · '+tr('Per stop')+' ≈ $'+busInstallment(line,busStopIndex,busEarned).toLocaleString('en-US'):tr('Line payout range')+' '+metro405L('Varies by distance','משתנה לפי מרחק','Según distancia','Selon distance')+' · '+tr('Pay depends on distance and stops'))+'</small>';}
// Rugged fleet terminal: shared UI state, one canvas and a mounted physical screen.
// No offscreen physical phone texture is needed.
let busAppIndex=0,busAppLines=[],busAppLast=-Infinity,busAppPreview=null,busAppHitboxes=[],busDeclined=new Set(),busOfferRetry=0;
const busAppLex={'Bus driver':'נהג אוטובוס','New line offer':'הצעת קו חדשה','Decline':'לא עכשיו','Waiting for a line':'ממתין להצעת קו','Accept line':'התחל קו','Fleet terminal':'מסוף נהג','Choose line':'בחירת קו','Local service':'קו מקומי','Intercity service':'קו בין־עירוני','Start line':'הפעל קו','Next line':'הקו הבא','Previous line':'הקו הקודם','Next stop':'התחנה הבאה','Stops':'תחנות','First stop':'תחנה ראשונה','Line payout':'תשלום לקו','Passengers':'נוסעים','Completed':'הושלמו','In service':'בנסיעה','Ready':'מוכן','No lines available':'אין קווים זמינים','Cancel line':'בטל קו','On board':'באוטובוס','Line':'קו','Refresh':'רענן','Boarding passengers':'העלאת נוסעים','Total distance':'מרחק כולל','Earned':'הכנסה','Route overview':'מפת הקו'};
function busAppT(k){return tr(k);}
function busAppSelected(){return busLine||busAppLines[busAppIndex]||null;}
// Bus dispatch is HUD-only; no windshield phone or mount.
function makePlayerBus(){
 let g=new T.Group(),paint=busVehicle.color;const variant=busFleet.indexOf(busVehicle),trimColor=[0x283b47,0x28423c,0x2f394c,0x4a4234,0x333649][variant]||0x283b47,roofColor=[0xe3e7e6,0xd6e1dd,0xcfd7df,0xe9e4da,0xd9dbe2][variant]||0xe3e7e6;g.userData.busVariant=variant;taxi.add(g);g.visible=false;busRiderGroup=new T.Group();g.add(busRiderGroup);const cabin=new T.Group();cabin.name='Bus interior detail';g.add(cabin);g.userData.cabinDetail=cabin;cabin.visible=false;
 const rubber=0x202b32,bright=0xb9c8ca,lower=0x1b667b;
 // Independent painted body panels, shallow curved fascia and open wheel wells.
 const glass=new T.MeshStandardMaterial({color:0xc8e1e8,transparent:true,opacity:.065,metalness:0,roughness:.16,envMapIntensity:.55,depthWrite:false,side:T.DoubleSide});
 const windGlass=glass.clone();windGlass.opacity=.028;
 function pane(w,height,d,px,py,pz,mat=glass){let m=new T.Mesh(new T.BoxGeometry(w,height,d),mat);m.position.set(px,py,pz);g.add(m);return m;}
 function quad(points,mat){let v=points.flat(),geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex([0,1,2,0,2,3]);geo.computeVertexNormals();let m=new T.Mesh(geo,mat);g.add(m);return m;}
 function bodyMat(c){let m=vehiclePaint(c);return m;}
 box(3.66,.28,16.35,0x49565c,0,1.02,0,g);box(3.76,.18,16.40,0x203641,0,1.25,0,g);box(3.86,.065,16.25,0x58616a,0,1.37,0,g);box(1.62,.018,15.9,0x666c70,0,1.415,0,g);for(let side of [-1,1]){box(.045,.028,14.9,0xaea99c,side*.70,1.43,0,cabin);for(let zz of [-4.8,-1.8,1.2,4.2,6.4])box(.22,.04,.34,0xa5afb0,side*1.35,4.33,zz,cabin);}for(let j=0;j<3;j++)box(.13,.05,.16,variant%2?0x9b9e98:0x59646a,.74+j*.17,2.04,-6.30,cabin);
for(let side of [-1,1])for(let zz of [-3.95,5.4]){let inner=1.10,outer=2.13,w=outer-inner,px=side*(outer+inner)/2;box(w,.14,2.52,0x5b6469,px,2.06,zz,g);box(.14,.86,2.52,0x454e54,side*inner,1.66,zz,g);for(let e of [-1,1])box(w,.86,.15,0x454e54,px,1.66,zz+e*1.22,g);box(w,.055,2.42,0x687278,px,2.155,zz,g);}
for(let side of [-1,1]){for(let [a,b] of (side<0?[[-8.08,8.08]]:[[-8.08,-7.00],[-5.40,1.52],[3.88,8.08]])){box(.065,.79,b-a,0x7c868b,side*2.025,1.81,(a+b)/2,g);box(.095,.10,b-a,0x303c43,side*1.99,2.22,(a+b)/2,g);}box(.10,.12,14.8,0xdbe2df,side*1.63,4.27,0,g);box(.045,.026,15.8,0xe7b845,side*.79,1.434,0,g);for(let zz of [-4,-1.5,1,3.5,6])box(.34,.06,.80,0xdce7e7,side*.94,4.36,zz,g);}
 // Roof has a beveled shoulder instead of a single square slab.
 formed(g,roofColor,[[-8.43,1.72,4.38,4.54],[-8.10,2.13,4.38,4.72],[8.10,2.13,4.38,4.72],[8.43,1.72,4.38,4.54]]);
 box(2.10,.22,5.10,0xc4ced0,0,4.78,1.15,g);
 for(let i=0;i<11;i++)box(1.78,.035,.10,0x77868a,0,4.91,-.85+i*.39,g);
 // Front and rear are curved at the corners, while the cockpit remains transparent.
 for(let dir of [-1,1]){
   let front=dir===-1,z=dir*8.43;
   const sections=[[-2.10,dir*8.08],[-1.77,z], [1.77,z],[2.10,dir*8.08]];
   for(let i=0;i<3;i++){let [a,az]=sections[i],[b,bz]=sections[i+1];
     const panel=(lo,hi,mat)=>quad([[a,lo,az],[b,lo,bz],[b,hi,bz],[a,hi,az]],mat);
     panel(.87,2.25,bodyMat(paint));panel(.82,1.14,bodyMat(lower));panel(2.25,2.38,bodyMat(rubber));panel(2.38,front?4.04:3.76,front?windGlass:glass);panel(front?4.04:3.76,4.48,bodyMat(trimColor));
   }
   box(3.50,.24,.19,rubber,0,1.01,z+dir*.04,g);
   box(3.42,.075,.12,bright,0,1.22,z+dir*.035,g);
   for(let side of [-1,1]){box(.13,1.81,.15,rubber,side*1.79,3.19,z-dir*.01,g);}
 }
 box(.065,1.69,.065,rubber,0,3.19,-8.415,g);
 installRainWindshield(g,3.40,1.57,0,2.43,-8.48,0);
 // Segmented side windows and arch-shaped wheel openings; doors keep clear passages.
 for(let side of [-1,1]){
   let segments=side<0?[[-8.08,8.08]]:[[-8.08,-7.00],[-5.40,1.52],[3.88,8.08]];
   for(let [a,b] of segments){let len=b-a,mid=(a+b)/2;
     const n=Math.max(1,Math.ceil(len/.12));let bottom=z=>{let q=Math.min(Math.abs(z+3.95),Math.abs(z-5.4));return q<1.01?Math.max(.78,.90+Math.sqrt(1.01*1.01-q*q)):.78;};
     let verts=[],idx=[];for(let i=0;i<=n;i++){let z=a+len*i/n;verts.push(side*2.115,bottom(z),z,side*2.115,2.26,z);if(i){let j=i*2;idx.push(j-2,j-1,j,j-1,j+1,j);}}
     let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(idx);geo.computeVertexNormals();g.add(new T.Mesh(geo,bodyMat(paint)));
     box(.12,.14,len,lower,side*2.125,2.19,mid,g);
     box(.12,.13,len,rubber,side*2.125,2.38,mid,g);box(.15,.19,len,rubber,side*2.125,4.13,mid,g);box(.15,.22,len,roofColor,side*2.125,4.40,mid,g);
     let windows=Math.max(1,Math.ceil(len/2.25));for(let j=0;j<windows;j++){let w=len/windows,z=a+(j+.5)*w;pane(.055,1.62,Math.max(.03,w-.085),side*2.13,3.25,z);box(.075,.045,Math.max(.03,w-.12),bright,side*2.157,3.99,z,g);box(.10,1.77,.085,rubber,side*2.13,3.25,a+j*w,g);}
     box(.10,1.77,.085,rubber,side*2.13,3.25,b,g);
   }
   for(let z of [-3.95,5.4])carArchTrim(g,side*2.13,z,.90,rubber);
   for(let z of [-3.35,-.7,4.35,7.1]){if(side===1&&z>1&&z<3.5)continue;box(.05,.055,1.10,bright,side*2.145,1.58,z,g);box(.07,.08,.25,rubber,side*2.16,1.79,z+.29,g);}
 }
 // Front and center double doors, with actual glass and slim frames.
 for(let zz of [-6.20,2.70])for(let side of [-1,1]){
   let width=zz<0?.80:1.18,door=new T.Group();door.position.set(2.14,2.48,zz+side*width/2);g.add(door);
   box(.12,.76,width-.035,paint,0,-1.08,0,door);box(.13,.14,width-.035,rubber,0,1.42,0,door);box(.13,.12,width-.035,rubber,0,-.65,0,door);
   for(let edge of [-1,1])box(.14,2.72,.09,rubber,0,.03,edge*(width/2-.045),door);
   let panel=new T.Mesh(new T.BoxGeometry(.064,1.96,width-.18),glass);panel.position.y=.40;door.add(panel);
   box(.15,.07,.13,0xcad5d4,0,.11,side*.19,door);busDoors.push({door,z:door.position.z,side,slide:width-.055});
 }
 for(let [zz,len] of [[-6.20,1.60],[2.70,2.36]]){box(.36,.16,len,0x4c5558,1.96,1.02,zz,g);box(.10,.08,len,0xe8b84f,2.14,1.11,zz,g);box(.36,.08,len,0x6d7478,1.77,1.36,zz,g);box(.16,.22,len+.16,rubber,2.12,4.02,zz,g);for(let edge of [-1,1]){box(.16,2.80,.09,rubber,2.12,2.48,zz+edge*len/2,g);box(.075,2.65,.06,0xd8b64b,1.97,2.48,zz+edge*(len/2+.03),g);}}
 function lamp(kind,w,hh,px,py,pz,color,side=0){
   let mat=new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:0,roughness:.24});
   let o=new T.Mesh(new T.BoxGeometry(w,hh,.085),mat);o.position.set(px,py,pz);g.add(o);busLights.push({kind,side,mat});
 }
 for(let side of [-1,1]){
   vehicleWheel(g,side*1.95,-3.95,.90,.68);vehicleWheel(g,side*1.95,5.4,.90,.68);
   box(.48,.10,.22,rubber,side*2.26,3.90,-8.02,g);box(.27,.63,.38,rubber,side*2.47,3.67,-7.98,g);box(.21,.49,.04,0xa5bec9,side*2.47,3.67,-7.77,g);
   box(.88,.42,.075,rubber,side*1.32,1.57,-8.48,g);lamp('head',.58,.18,side*1.35,1.64,-8.53,0xffefd0);lamp('indicator',.23,.14,side*1.68,1.44,-8.53,0xffa52a,side);
   box(.52,.91,.10,rubber,side*1.57,1.79,8.48,g);lamp('tail',.35,.26,side*1.57,2.03,8.55,0xd52b39);lamp('indicator',.35,.17,side*1.57,1.72,8.55,0xffa52a,side);lamp('reverse',.35,.13,side*1.57,1.49,8.55,0xe6eff4);
 }
 for(let i=0;i<6;i++)box(2.08,.066,.07,rubber,0,1.58+i*.095,8.49,g);
 box(.95,.23,.065,0xe7e8e2,0,1.14,8.54,g);box(.88,.21,.065,0xe7e8e2,0,1.37,-8.54,g);vehicleExteriorDetails(g,2.10,8.43,4.7,'bus',7);for(let side of [-1,1]){box(.12,.055,1.05,0xa6b0b5,side*1.52,4.75,-5.1,g);box(.12,.055,1.05,0xa6b0b5,side*1.52,4.75,5.1,g);}
 box(.45,.17,.065,bright,0,2.05,-8.47,g);for(let side of [-1,1]){for(let zz of [-7.45,-2.05,4.55,7.15]){box(.052,.62,.035,0x30444d,side*2.131,1.65,zz,g);box(.072,.08,.30,0xc1c9c9,side*2.14,1.92,zz+.3,g);}for(let [aa,bb] of (side<0?[[-7.15,7.15]]:[[-8.08,-7.00],[-5.40,1.52],[3.88,8.08]]))box(.065,.09,bb-aa,0xe3e7e5,side*2.136,2.32,(aa+bb)/2,g);}for(let j=0;j<8;j++)box(1.43,.032,.11,0x819196,0,4.93,-.45+j*.35,g);for(let side of [-1,1]){box(.075,.105,15.6,0xa7bec2,side*2.13,4.48,0,g);for(let zz of [-4.2,-1.5,4.35,7.2]){if(side===1&&zz>1.37&&zz<3.73)continue;box(.075,.08,.25,0xe6a34b,side*2.14,1.14,zz,g);}for(let j=0;j<5;j++)box(.065,.055,.62,0x26343a,side*2.14,1.50+j*.105,7.1,g);}
 // Rebuilt low-floor city bus cockpit. Keep the windshield sightline and existing display texture.
 const dashCharcoal=[0x252c32,0x243936,0x283541,0x39342d,0x30333e][variant]||0x252c32,dashGrey=[0x4b555e,0x50665d,0x566478,0x72644d,0x797680][variant]||0x4b555e,dashEdge=[0x839299,0x8ea9a4,0xa2b3c8,0xc0a47a,0xc0bec7][variant]||0x839299,seatBlue=[0x294b63,0x285d54,0x364e76,0x6a5031,0x65536a][variant]||0x294b63;
 roundedCabin(g,2.76,[.33,.29,.42,.36,.31][variant]||.33,[1.32,1.12,1.44,1.24,1.40][variant]||1.32,.15,dashGrey,-.68,2.08,-7.55,'leather');
 roundedCabin(g,1.89,.37,1.10,.15,dashCharcoal,-.91,2.24,-7.29);
 roundedCabin(g,1.52,.44,.36,.13,0x171d22,-1.02,2.47,-7.12,'leather');
 mountInstruments(g,-1.02,2.50,-6.91,1.24,.43);
 roundedCabin(g,.38,.46,1.48,.13,dashCharcoal,-1.88,2.02,-6.53);
 roundedCabin(g,.43,.44,1.38,.14,dashCharcoal,.09,2.02,-6.53);
 roundedCabin(g,1.35,.30,.85,.11,dashGrey,1.25,2.08,-7.76);if(variant===1){roundedCabin(g,.71,.22,.56,.06,dashCharcoal,.55,2.15,-6.69);for(let j=0;j<4;j++)box(.095,.045,.11,0x91a6a0,.33+j*.14,2.29,-6.69,g);}else if(variant===2||variant===4){roundedCabin(g,.88,.32,.57,.10,dashGrey,.66,2.13,-6.73);for(let j=0;j<5;j++)box(.10,.045,.12,0x7b8b95,.38+j*.14,2.31,-6.73,g);}else if(variant===3){for(let j=0;j<3;j++)roundedCabin(g,.13,.075,.12,.024,j===0?0xb3453c:0x67737c,.40+j*.19,2.22,-6.64);}
 roundedCabin(g,3.36,.06,.09,.025,dashEdge,-.10,2.19,-7.02,'metal');
 for(let side of [-1,1]){cabinVent(g,-1.02+side*.78,2.32,-7.01,.28,.14);let ctrl=roundedCabin(g,.29,.08,.79,.035,0x141c21,side<0?-1.88:.10,2.31,-6.52);ctrl.rotation.x=.06;for(let i=0;i<6;i++){let color=i===0?0x5c9b78:i===1?0xd4ac58:0x929da3;roundedCabin(g,.105,.041,.105,.013,color,(side<0?-1.88:.10)+(i%2-.5)*.13,2.365,-6.79+Math.floor(i/2)*.20);}}
 // Steering column, driver hands and instruments remain independent of the GPS screen.
 let wm=new T.Group();wm.position.set(-1.02,2.43,-6.14);wm.rotation.x=-Math.PI/2;g.add(wm);let column=roundedCabin(g,.27,.56,.29,.085,0x232b30,-1.02,2.14,-6.14);column.rotation.x=0;
 busSteering=new T.Group();wm.add(busSteering);busSteering.add(new T.Mesh(new T.TorusGeometry(.49,.062,12,44),cabinMaterial(0x20262b,'leather')));
 for(let angle of [-1.10,1.10,Math.PI]){let spoke=roundedCabin(busSteering,.105,.35,.065,.028,0x505b62,Math.sin(angle)*.19,Math.cos(angle)*.19,0);spoke.rotation.z=-angle;}
 roundedCabin(busSteering,.32,.29,.15,.075,0x272f35,0,0,.06);roundedCabin(busSteering,.15,.08,.022,.018,0x9aa5ab,0,.02,.145,'metal');
 busDriverHands=createDriverHands(wm,.49,true);busDriverHands.horizontalWheel=true;g.userData.driverHands=busDriverHands.root;
 let mount=new T.Group();mount.position.set([.94,1.02,.91,1.05,.98][variant]||.94,2.49,-7.10);mount.rotation.set(-.06,-.13,0);mount.scale.setScalar([.65,.70,.63,.72,.68][variant]||.65);g.add(mount);roundedCabin(mount,1.79,1.11,.43,.12,dashCharcoal,0,0,-.23,'leather');
 roundedCabin(mount,1.67,1.00,.19,.065,0x252b31,0,0,-.025);roundedCabin(mount,1.55,.90,.05,.02,0x111719,0,0,.065);
 let display=new T.Mesh(new T.PlaneGeometry(1.48,.83),new T.MeshBasicMaterial({map:dashTexture,toneMapped:false}));display.position.z=.14;display.name='Bus navigation screen';mount.add(display);
 roundedCabin(g,1.58,.48,.75,.14,dashCharcoal,.58,2.05,-7.27,'leather');
 for(let i=0;i<5;i++)roundedCabin(g,.13,.06,.10,.018,i===2?0xb34842:0x778890,.12+i*.17,2.04,-6.79);

 for(let side of [-1]){
  let panel=roundedCabin(cabin,.32,.09,.52,.038,0x20282d,side<0?-1.88:.10,2.30,-6.02);panel.rotation.x=.08;
  for(let j=0;j<4;j++)roundedCabin(cabin,.102,.036,.10,.014,j===0?0x9c4b43:0x65747a,(side<0?-1.88:.10)+(j%2-.5)*.13,2.36,-6.14+Math.floor(j/2)*.17);
 }
 roundedCabin(cabin,.24,.13,.28,.05,0x2d353a,-1.80,2.30,-5.89);
 for(let j=0;j<3;j++)box(.034,.028,.062,j===1?0x8bb8a3:0xabb6b9,-1.87+j*.07,2.38,-5.89,cabin);
 for(let j=0;j<6;j++)box(.31,.022,.055,0x6b767a,-1.02,1.46,-6.70+j*.14,cabin);
 // Narrow sculpted passenger seats, fabric upholstery, protective shells and grab handles.
 function seat(px,pz,driver=false){let lift=!driver&&(Math.abs(pz-5.4)<1.25||Math.abs(pz+3.95)<1.25)?.50:0,base=1.66+lift,cloth=driver?0x333b40:seatBlue,w=driver?.78:.65;
  roundedCabin(g,w*.75,.30,.56,.075,0x434b50,px,base-.29,pz);
  roundedCabin(g,w,.24,.77,.10,cloth,px,base,pz,driver?'perforated':'fabric');
  roundedCabin(g,w*.77,.055,.59,.025,driver?0x566068:([0x4d6d82,0x599082,0x7489ae,0xa48b60,0xa092ae][variant]||0x4d6d82),px,base+.133,pz-.025,'fabric');
  let back=roundedCabin(g,w,.87,.24,.10,0x343e45,px,base+.45,pz+.31);back.rotation.x=-.10;
  let pad=roundedCabin(g,w*.84,.73,.13,.065,cloth,px,base+.45,pz+.20,'fabric');pad.rotation.x=-.10;
  roundedCabin(g,w*.76,.21,.23,.075,driver?0x343b40:([0x45667e,0x468276,0x647da5,0x8f764b,0x8d7d9e][variant]||0x45667e),px,base+.92,pz+.34,'fabric');
  if(driver){for(let k of [-1,1])roundedCabin(g,.115,.14,.59,.05,0x343b40,px+k*.39,base+.31,pz);roundedCabin(g,.75,.16,.70,.07,0x424d53,px,1.27,pz);}
  else{roundedCabin(cabin,w*.75,.09,.07,.025,0xd9b24b,px,base+.72,pz+.47);for(let k of [-1,1])box(.07,.15,.07,0xd9b24b,px+k*w*.32,base+.65,pz+.47,cabin);}
 }
 seat(-1.02,-5.20,true);
 roundedCabin(g,.11,1.06,.89,.045,0x4a565e,-.47,2.06,-4.86);
 let partition=new T.Mesh(new T.BoxGeometry(.045,1.02,.89),glass);partition.position.set(-.47,3.09,-4.86);g.add(partition);
 // Ticket validator near the entrance, clear of the door opening and driver sightline.
 let validator=new T.Group();validator.position.set(1.45,1.46,-5.27);g.add(validator);cyl(.045,1.45,0xc9a542,0,.73,0,validator);roundedCabin(validator,.30,.38,.18,.055,0x30444b,0,1.45,0);let reader=box(.21,.16,.02,0x60a18e,0,1.49,.10,validator);reader.material=new T.MeshBasicMaterial({color:0x60a18e,toneMapped:false});roundedCabin(validator,.13,.065,.025,.012,0x101b21,0,1.32,.10);
 let candidates=[];if(busVehicle.cap===11){for(let z of [-3.9,-2.0,-.1,3.8,5.7,7.1])for(let side of [-1,1]){if(side===1&&z===-.1)continue;candidates.push([side*1.43,side===1&&z===3.8?4.42:z]);}}else{for(let z of [-3.85,-2.25,-.65,.95,2.55,4.15,5.75,7.15])for(let px of [-1.48,-.79,.79,1.48]){if(px>0&&z>1.4&&z<3.9)continue;candidates.push([px,z]);}for(let px of [-1.48,-.79,.79,1.48])candidates.push([px,-4.85]);}for(let [px,pz] of candidates.slice(0,busVehicle.cap)){seat(px,pz);busSeats.push({x:px,y:1.79+((Math.abs(pz-5.4)<1.25||Math.abs(pz+3.95)<1.25)?.50:0),z:pz});}
 // Passenger compartment: low-floor aisle, continuous light strips, air ducts and handrails.
 const floor=box(1.44,.025,15.4,0x555e64,0,1.448,.05,cabin);floor.material=cabinMaterial(0x555e64,'fabric');
 for(let side of [-1,1]){
  box(.055,.027,14.7,0xc9ad65,side*.72,1.465,.0,cabin);
  for(let zz of [-3.95,5.4]){let mat=box(.88,.022,2.36,0x5b666c,side*1.61,2.19,zz,cabin);mat.material=cabinMaterial(0x5b666c,'fabric');}
  for(let zz of [-3.8,-1.9,.15,4.45,6.85]){let pole=cyl(.045,2.86,0xd7ad45,side*.68,2.90,zz,g);cyl(.067,.13,0x5d686c,side*.68,1.52,zz,cabin);cyl(.065,.13,0x5d686c,side*.68,4.25,zz,cabin);if(zz!==.15){roundedCabin(cabin,.16,.25,.19,.045,0xb94747,side*.68,2.78,zz);box(.10,.09,.02,0xf3e9cf,side*.68,2.78,zz+.105,cabin);}}
  box(.085,.085,12.8,0xd7ad45,side*.68,4.18,.60,g);
  for(let zz of [-3.15,-.85,1.45,3.75,6.05]){let loop=new T.Mesh(new T.TorusGeometry(.145,.025,8,16),cabinMaterial(0x737e83,'plastic'));loop.position.set(side*.68,3.94,zz);g.add(loop);box(.045,.19,.045,0x5c676c,side*.68,4.13,zz,g);}
  for(let [lo,hi] of (side<0?[[-7.8,7.8]]:[[-7.8,-7.05],[-5.35,1.46],[3.95,7.8]])){let mid=(lo+hi)/2,len=hi-lo;roundedCabin(cabin,.24,.12,len,.045,0x46565e,side*1.94,2.37,mid);roundedCabin(cabin,.36,.16,len,.055,0xc7d0d0,side*1.82,4.15,mid);box(.11,.06,len*.98,0x74818a,side*1.69,4.04,mid,cabin);}
  for(let zz of [-3.0,-.4,2.2,4.8,7.1]){roundedCabin(cabin,.60,.15,1.92,.055,0xc4cdcf,side*1.31,4.23,zz);for(let j=0;j<5;j++)box(.40,.026,.033,0x78858b,side*1.31,4.141,zz-.43+j*.20,cabin);}
 }
 const ceilingLight=new T.MeshBasicMaterial({color:0xe9f3f4,toneMapped:false});
 for(let side of [-1,1])for(let zz of [-4.75,-1.90,.95,3.80,6.65]){roundedCabin(cabin,.30,.07,2.70,.025,0xc3cdd0,side*.46,4.32,zz);let light=box(.22,.024,2.59,0xf1f6f4,side*.46,4.274,zz,cabin);light.material=ceilingLight;}
 for(let [zz,len] of [[-6.20,1.60],[2.70,2.36]]){box(.45,.035,len,0x424c51,1.70,1.47,zz,cabin);box(.065,.045,len,0xe9ba52,1.93,1.49,zz,cabin);for(let i=0;i<Math.floor(len/.23);i++)box(.27,.018,.09,0x7d8587,1.71,1.50,zz-len/2+.10+i*.23,cabin);roundedCabin(cabin,.10,.22,len,.035,0xd7b34b,2.03,4.03,zz);}
 // Driver equipment, below the screen and outside the glass sightline.
 roundedCabin(cabin,.30,.18,.39,.055,0x20292f,-1.66,1.96,-6.12);for(let i=0;i<3;i++)box(.075,.035,.07,0x97a9ac,-1.66,2.065,-6.25+i*.12,cabin);
 for(let side of [-1,1]){let pedal=roundedCabin(cabin,.22,.35,.09,.035,0x7c8b90,-1.02+side*.24,1.58,-7.03,'metal');pedal.rotation.x=-.30;}
 let mirror=roundedCabin(cabin,.58,.20,.09,.045,0x243037,-.06,3.94,-7.66);let reflective=box(.49,.14,.018,0x9eb5bd,-.06,3.94,-7.60,cabin);reflective.material=cabinMaterial(0x9eb5bd,'metal');
 const info=document.createElement('canvas');info.width=512;info.height=96;let ictx=info.getContext('2d');ictx.fillStyle='#15282f';ictx.fillRect(0,0,512,96);ictx.fillStyle='#ebc66c';ictx.font='bold 36px Arial';ictx.textAlign='center';ictx.fillText('NEXT STOP',256,61);let itex=new T.CanvasTexture(info);itex.colorSpace=T.SRGBColorSpace;let imesh=new T.Mesh(new T.PlaneGeometry(1.50,.28),new T.MeshBasicMaterial({map:itex,toneMapped:false}));imesh.position.set(0,4.12,-4.70);imesh.rotation.y=0;cabin.add(imesh);g.userData.passengerInfo={ctx:ictx,texture:itex,last:''};
 // Model-specific body accents and coach luggage panels; add only a small merged mesh group.
 let styling=new T.Group(),busStyle=busFleet.indexOf(busVehicle);g.add(styling);for(let side of [-1,1]){if(busStyle===1){box(.06,.17,5.4,0xa4d0c2,side*2.16,1.15,-2.9,styling);}if(busStyle===2||busStyle===4){for(let z of [-3.2,-1.2,.8,5.1]){if(side>0&&z>.9&&z<4)continue;box(.065,.075,1.45,0xa7b5bd,side*2.16,1.20,z,styling);box(.065,.06,.25,0x3a4b55,side*2.18,1.52,z,styling);}}if(busStyle===3){box(.06,.22,4.5,0xf4dca2,side*2.17,1.18,-3.4,styling);box(.06,.22,3.6,0xf4dca2,side*2.17,1.18,5.9,styling);}if(busStyle===4){box(.06,.16,5.5,0xb3bcca,side*2.16,4.31,4.0,styling);box(.28,.18,.1,0xd0dbe1,side*1.25,1.38,-8.48,styling);}}if(busStyle)mergeVehicleParts(styling);addBusPremiumDetails(g,cabin,variant,dashEdge);
 busSignCanvas=document.createElement('canvas');busSignCanvas.width=512;busSignCanvas.height=96;busSignTexture=new T.CanvasTexture(busSignCanvas);let signMat=new T.MeshBasicMaterial({map:busSignTexture,toneMapped:false,side:T.DoubleSide});let sign=new T.Mesh(new T.PlaneGeometry(3.35,.42),signMat);sign.position.set(0,4.25,-8.51);sign.rotation.y=Math.PI;g.add(sign);let rearSign=new T.Mesh(new T.PlaneGeometry(2.35,.38),signMat);rearSign.position.set(0,4.11,8.51);g.add(rearSign);g.scale.z=busVehicle.length;for(let w of wheelPivots(g))w.userData.baseZ*=busVehicle.length;busRiderGroup.scale.z=1/busVehicle.length;for(let seat of busSeats)seat.z*=busVehicle.length;busModel=g;return g;
}
function addBusPremiumDetails(g,cabin,style,trim){
 const ext=new T.Group(),inside=new T.Group();g.add(ext);cabin.add(inside);
 for(let side of [-1,1]){
  for(let z of [-4.9,-2.5,-.4,4.65,6.75]){let w=z===-4.9?1.0:1.38;if(side>0&&(z>-7.15&&z<-5.2||z>1.2&&z<4.2))continue;box(.035,.035,w,0x34444d,side*2.157,.99,z,ext);box(.035,.035,w,0x34444d,side*2.157,1.70,z,ext);for(let s of [-1,1])box(.035,.70,.035,0x34444d,side*2.157,1.35,z+s*w/2,ext);box(.06,.10,.30,0x8a989d,side*2.18,1.59,z,ext);}
  for(let z of [-7.2,-3.1,.45,4.5,7.6])box(.065,.085,.25,0xe2a346,side*2.16,.95,z,ext);
  for(let j=0;j<7;j++)box(.045,.055,.52,0x3e4b50,side*2.172,1.17+j*.075,7.53,ext);
  roundedCabin(inside,.23,.32,.82,.075,0x39464e,side<0?-1.78:1.77,1.83,-6.02);
  roundedCabin(inside,.21,.055,.62,.025,trim,side<0?-1.76:1.75,2.01,-6.02,'metal');
  if(style>=2){for(let z of [-3.5,-.8,2.0,4.65,7.0]){if(side>0&&z>1.3&&z<4.0)continue;roundedCabin(inside,.55,.11,1.8,.055,0x9ea9ad,side*1.53,3.94,z);box(.04,.12,1.76,0x515e64,side*1.27,3.98,z,inside);}}
  let arm=box(.052,1.18,.035,0x273239,side*.59,2.87,-8.52,ext);arm.rotation.z=side*.43;let blade=box(.04,.86,.04,0x202a31,side*.88,3.18,-8.54,ext);blade.rotation.z=side*.43;
  box(.31,.055,.06,0xc2d2d7,side*1.43,1.32,-8.56,ext);
 }
 for(let j=0;j<10;j++)box(.15,.038,.55,0x72848a,(j-4.5)*.17,4.96,1.26,ext);
 if(style===1){for(let z of [-3.5,.3,4.1])box(1.48,.18,1.2,0xc2d2cb,0,4.86,z,ext);}
 if(style===2||style===4){for(let side of [-1,1]){box(.055,.14,4.5,trim,side*2.18,1.89,-3.0,ext);box(.055,.14,2.9,trim,side*2.18,1.89,5.9,ext);}roundedCabin(ext,1.75,.13,2.7,.06,0x9aa9b0,0,4.92,-4.6,'metal');}
 if(style===3){for(let side of [-1,1])for(let j=0;j<4;j++)box(.07,.055,.18,0xc1ad85,side*2.18,.90,4.3+j*.64,ext);}
 for(let [z,len] of [[-6.20,1.60],[2.70,2.36]])for(let j=0;j<Math.floor(len/.13);j++)box(.19,.025,.035,0x393f42,1.79,1.53,z-len/2+.09+j*.13,inside);
 for(let z of [-3.75,-1.85,4.5,6.85])for(let side of [-1,1]){roundedCabin(inside,.095,.16,.12,.025,0xc04640,side*.72,2.71,z);box(.067,.055,.014,0xf5e8cf,side*.72,2.72,z+.067,inside);}
 for(let z of [-4.1,-1.1,1.9,4.9,7.1])for(let side of [-1,1])for(let i=0;i<4;i++)box(.26,.016,.036,0x69767b,side*.96,4.12,z-.20+i*.13,inside);
 mergeVehicleParts(ext);mergeVehicleParts(inside);
}
function updateBusSign(){if(!busSignCanvas)return;let ctx=busSignCanvas.getContext('2d');ctx.fillStyle='#141c20';ctx.fillRect(0,0,512,96);ctx.fillStyle='#ffc64b';ctx.font='bold 48px Arial';ctx.textAlign='center';ctx.fillText(busLine?(busLine.number>=101?'N'+(busLine.number-100):busLine.number)+'  '+tr(busLine.name):tr('Not in service'),256,64,486);busSignTexture.needsUpdate=true;let info=busModel?.userData.passengerInfo;if(info){let stop=busLine?.stops[busStopIndex],name=stop?tr(stop.regionName||('Stop '+stop.id)):tr('Not in service'),label=(busLine?busLine.number+' · ':'')+name;if(info.last!==label){info.last=label;let c=info.ctx;c.fillStyle='#15282f';c.fillRect(0,0,512,96);c.fillStyle='#ebc66c';c.font='bold 30px Arial';c.textAlign='center';c.fillText(label,256,60,485);info.texture.needsUpdate=true;}}}
function setBusDoors(f){for(let d of busDoors){d.door.position.x=2.14+.14*Math.min(1,f*3);d.door.position.z=d.z+d.side*d.slide*f;}}
function clearBusPassengers(){busWaiting.clear();busRiderGroup?.clear();busOccupants=[];busAnimation=null;setBusDoors(0);}
function cancelBusLine(){if(busLine)busDeclined.add(busLine.number);busAppIndex=-1;busLineCache=null;busLine=null;busStopIndex=0;target=-1;clearBusPassengers();bay.visible=false;progress.style.display='none';route();renderBusBoard();updateBusSign();$('task').textContent='Choose a bus line';}
function moveToBusStop(b){let a=busAnchor(b);x=a.p.x;z=a.p.z;y=surfaceHeight(x,z,a.p.y);h=Math.atan2(-a.d.x,-a.d.z);s=0;clearDriveInput();taxi.position.set(x,y+.15,z);taxi.rotation.set(0,h,0,'YXZ');}
