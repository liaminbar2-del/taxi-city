  let dir=selected.length%2?-1:1,li=0,lo=Math.min(.4,mouth(e,dir===1?e.a:e.b)/e.len),hi=1-Math.min(.4,mouth(e,dir===1?e.b:e.a)/e.len),len=Math.min(e.high?115:84,(hi-lo)*e.len*.45),start=lo+((hi-lo)*e.len-len)*.55/e.len,end=start+len/e.len;
  if(len<55||(start-lo)*e.len<42||(hi-end)*e.len<28)continue;
  let p=lane(e,dir,(start+end)/2,li).p;if(selected.some(q=>Math.hypot(q.p.x-p.x,q.p.z-p.z)<420))continue;
  let group=new T.Group();scene.add(group);let site={e,dir,li,start,end,group,points:[],p,width:4.5,lights:[],kind:['resurfacing','roller','utility'][selected.length%3]};roadWorkDressing(site);roadWorkSites.push(site);roadWorkByEdge.set(e,site);selected.push(site);
 }
 console.info('v304 work zones',selected.map(s=>({highway:s.e.high,length:Math.round((s.end-s.start)*s.e.len),type:s.kind,cones:s.points.length})));
}
function workZoneTrafficLimit(a){let w=roadWorkByEdge.get(a.e);if(!w||w.dir!==a.dir||a.curve)return Infinity;let before=(w.start-a.t)*a.e.len,after=(a.t-w.end)*a.e.len;if(before>95||after>22)return Infinity;let crawl=(a.e.high?55:32)*.6,normal=npcRoadSpeed(a.e);return before>0?Math.min(normal,crawl+Math.max(0,before-15)*.20):crawl;}
function workZoneSolid(px,pz,ph){for(let w of roadWorkSites){if(Math.abs(w.p.y-y)>8||Math.hypot(px-w.p.x,pz-w.p.z)>150)continue;for(let o of w.obstacles||[]){if(Math.abs(o.p.y-y)<3&&Math.hypot(px-o.p.x,pz-o.p.z)<20&&overlapCar(px,pz,ph,o.p.x,o.p.z,o.h,o.w,o.l))return true;}}return false;}
function laneWorkGap(a,li){let w=roadWorkByEdge.get(a.e),ems=metroEmsZone489(a,li),gap=ems&&a.t<ems.start?Math.max(0,(ems.start-a.t)*a.e.len-(a.g.userData.hitL||4.7)-2):Infinity;if(!w||w.dir!==a.dir||w.li!==li||a.t>w.end+.025||w.event&&a.li===li&&a.t>=w.start&&a.t<=w.end+.025&&!a.laneShift)return gap;return Math.min(gap,Math.max(0,(w.start-a.t)*a.e.len-(a.g.userData.hitL||4.7)-2));}
function npcIncidentEnd(a,li,nearby){let ems=metroEmsZone489(a,li),end=ems&&a.t<=ems.end?ems.end:-Infinity,w=roadWorkByEdge.get(a.e);if(w&&w.dir===a.dir&&w.li===li&&a.t<=w.end+.04)end=Math.max(end,w.end);for(let b of nearby){if(b!==a&&b.e===a.e&&b.dir===a.dir&&b.li===li&&incidentActive(b)&&b.t>=a.t-.04)end=Math.max(end,b.t+((b.g.userData.hitL||4.7)+3)/a.e.len);}return end;}
function npcIncidentAhead(a,nearby){let best=laneWorkGap(a,a.li);for(let b of nearby){if(b===a||b.e!==a.e||b.dir!==a.dir||b.li!==a.li||b.t<=a.t||!incidentActive(b))continue;best=Math.min(best,Math.max(0,(b.t-a.t)*a.e.len-(a.g.userData.hitL||4.7)-(b.g.userData.hitL||4.7)-9));}return best;}
var metroEms485={active:null,jobs:[],next:0,events:[],beep:0,queue:[],serial:0};
function metroEmsJobs489(){let s=metroEms485;return s.jobs||(s.jobs=s.active?[s.active]:[]);}
function metroEmsCity489(call){return call?.cityKey||(call.cityKey=missionDistrict(call?.ev?.p||call?.p||new T.Vector3()));}
function metroEmsForRoad489(e,dir,li=null){return metroEmsJobs489().find(j=>['dispatch','service'].includes(j.phase)&&j.call?.e===e&&j.call?.dir===dir&&(li==null||j.call.li===li))||null;}
function metroEmsDiscover489(now){
 let st=metroEms485;
 st.queue=st.queue.filter(q=>{let keep=q.kind==='pedestrian'||now-q.created<300000;if(!keep){q.ev.stage='unavailable';metroEmsReleasePedestrian489(q);}return keep;});
 for(let a of ai){if(!a.g?.parent||!incidentActive(a,now)||a.curve||a.recovery||a.g.userData.service||a.e.high||a.e.ramp||a.e.dirt||a.e.parking||Math.hypot(a.g.position.x-x,a.g.position.z-z)>900||a.emsSeen489===a.incidentUntil)continue;
 if(st.queue.some(q=>q.incident===a)||metroEmsJobs489().some(j=>j.calls?.some(q=>q.incident===a)))continue;if(st.events.some(v=>v.stage!=='unavailable'&&v.stage!=='complete'&&v.e===a.e&&v.p.distanceTo(a.g.position)<8))continue;
 a.emsSeen489=a.incidentUntil;let ev={id:'ems:'+Math.round(now)+':'+(++st.serial),p:a.g.position.clone(),e:a.e,at:Date.now(),stage:'queued'};st.events.unshift(ev);st.events=st.events.slice(0,24);st.queue.push({incident:a,ev,e:a.e,dir:a.dir,t:a.t,li:a.li,created:now,cityKey:missionDistrict(ev.p)});
 }
}
function metroEmsRoute489(unit,call){let e=call.e,dir=call.dir,lo=Math.min(.4,mouth(e,dir===1?e.a:e.b)/e.len),hi=1-Math.min(.4,mouth(e,dir===1?e.b:e.a)/e.len),t=Math.max(lo+.015,Math.min(hi-.02,call.t-28/e.len));if(t>=call.t-.015)t=Math.max(lo+.015,Math.min(hi-.02,call.t+18/e.len));if(!Number.isFinite(t)||t<=lo||t>=hi)return null;let dest={e,dir,t},plan=regionalLeg(unit,dest,true,true,metroAvoidToll449);if(!plan?.path?.length||plan.meters>3500||plan.path.some(q=>q.e.busOnly))return null;return {dest,path:plan.path,meters:plan.meters,cost:plan.cost};}
function metroEmsSetCall489(job,call,route,now){job.call=call;job.dest=route.dest;job.path=route.path;job.phase='dispatch';job.phaseAt=now;call.ev.stage='dispatch';job.unit.ems485=job;job.unit.planned=null;job.unit.dwellUntil=0;}
function metroEmsCrew489(job){
 let call=job.call,e=call.e,side=call.dir,ft=call.dir===1?call.t:1-call.t,walk=walkWidth(e);
 // Non-graphic roadside response: two uniformed responders and a stretcher.
 let group=new T.Group(),rigs=[humanRig(group,2,false),humanRig(group,14,false)],trolley=new T.Group();group.add(trolley);scene.add(group);
 if(call.injuryVisual489){scene.remove(call.injuryVisual489.group);call.injuryVisual489=null;}
 let base=walkEdge(e,ft,side,Math.max(.4,walk*.6)),from=walkEdge(e,call.dir===1?job.dest.t:1-job.dest.t,side,Math.max(.4,walk*.6)),heading=approachHeading(e,side);
 for(let rig of rigs){let vest=box(.48,.42,.23,0xffb527,0,1.21,0,rig.body);vest.material=M(0xffb527);}
 box(1.95,.12,.57,0xe7e9e5,0,.86,0,trolley);for(let xx of [-.78,.78])for(let zz of [-.23,.23]){box(.08,.62,.08,0x747d85,xx,.47,zz,trolley);let wheel=cyl(.11,.06,0x24292c,xx,.15,zz,trolley);wheel.rotation.x=Math.PI/2;}
 let patient=call.kind==='pedestrian'&&call.injuredActor?.parent?call.injuredActor.userData.human:humanRig(group,7,false);
 if(call.kind==='pedestrian'&&patient?.actor?.parent!==group){patient.actor.updateWorldMatrix(true,false);group.attach(patient.actor);}
 patient.actor.position.copy(base);patient.actor.rotation.y=Math.atan2(-heading.x,-heading.z);patient.actor.userData.metroPedInjured489=true;if(patient.body){patient.body.position.set(0,.27,0);patient.body.rotation.set(0,0,Math.PI/2);}
 let sign=metroStarOfDavid489(group);sign.position.copy(base).add(new T.Vector3(0,3.2,0));let cones=Array.from({length:4},()=>makeIncidentCone(group));for(let i=0;i<cones.length;i++){let p=base.clone().addScaledVector(heading,(i-1.5)*2.1);cones[i].position.set(p.x,p.y+.18,p.z);}
 job.crew={group,rigs,trolley,base,from,heading,patient,sign};
}
function metroEmsCrewTick489(job,now,dt){let q=job.crew;if(!q)return;let progress=Math.max(0,Math.min(1,(now-job.phaseAt)/(job.until-job.phaseAt))),f=progress<.32?progress/.32:progress>.70?(1-progress)/.30:1,p=q.from.clone().lerp(q.base,Math.max(0,f)),angle=Math.atan2(-q.heading.x,-q.heading.z),moving=progress<.32||progress>.70;
 q.patient.actor.position.set(p.x,p.y+(progress>.70?.62:0),p.z);q.patient.actor.rotation.y=angle;q.patient.actor.visible=progress<.96;q.patient.moving=false;if(q.patient.body){q.patient.body.position.set(0,.27,0);q.patient.body.rotation.set(0,0,Math.PI/2);}q.sign.position.copy(q.patient.actor.position).add(new T.Vector3(0,3.2,0));q.sign.quaternion.copy(camera.quaternion);q.sign.visible=q.patient.actor.visible;q.trolley.position.set(p.x,p.y+.15,p.z);q.trolley.rotation.y=angle+Math.PI/2;for(let [i,rig] of q.rigs.entries()){let v=p.clone().addScaledVector(q.heading,i===0?-1.45:1.45);rig.actor.position.set(v.x,v.y+.15,v.z);rig.actor.rotation.y=angle+(progress>.70?Math.PI:0);rig.moving=moving;poseHuman(rig,now,dt);}q.group.visible=Math.hypot(p.x-x,p.z-z)<perfTrafficRange+100;}
function metroEmsClearCrew489(job){if(job.crew){scene.remove(job.crew.group);job.crew=null;}}
const metroAmbulanceSirenUrl529='https://commons.wikimedia.org/wiki/Special:FilePath/Het_vertrekken_van_een_ambulance_met_sirene_uit_een_garage_-_SoundCloud_-_Beeld_en_Geluid.ogg';
function metroAmbulanceSirenStop529(job){let audio=job?.sirenAudio529;if(!audio)return;audio.pause();try{audio.currentTime=0;}catch{}}
function metroAmbulanceSirenTick529(job,near,now){let active=job.phase==='dispatch'&&near<750&&audioEffects&&soundCtx?.state==='running'&&!document.hidden;if(!active){metroAmbulanceSirenStop529(job);return;}let audio=job.sirenAudio529;if(!audio){audio=new Audio(metroAmbulanceSirenUrl529);audio.loop=true;audio.preload='auto';audio.volume=0;job.sirenAudio529=audio;}let fade=Math.max(0,1-near/750);audio.volume=.18*Math.pow(fade,.85);if(audio.paused&&now>=(job.sirenRetry529||0)){job.sirenRetry529=now+1500;audio.play().catch(()=>{job.sirenRetry529=performance.now()+8000;});}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)for(let job of metroEmsJobs489())metroAmbulanceSirenStop529(job);});
function metroEmsFinish489(job,success){
 metroAmbulanceSirenStop529(job);
 let st=metroEms485;metroEmsClearCrew489(job);
 for(let call of job.calls||[]){
  if(call.ev.stage==='complete')continue;
  if(call.kind==='pedestrian'){
   if(success){call.ev.stage='complete';metroEmsReleasePedestrian489(call);}
   else{metroPedestrianReturnToScene489(call);call.ev.stage='queued';call.created=performance.now();if(!st.queue.includes(call))st.queue.push(call);}
  }else if(call.ev.stage!=='complete'){call.ev.stage=success?'complete':'unavailable';if(!success&&call!==job.call&&!st.queue.includes(call))st.queue.push(call);}
 }
 if(!success&&job.call?.kind!=='pedestrian'&&job.call){job.call.ev.stage='unavailable';}
 let a=job.unit;if(a){a.ems485=null;a.dwellUntil=0;a.planned=null;for(let m of a.g?._emsLights485||[])m.material.emissiveIntensity=0;for(let d of a.g?._emsDoors485||[])d.pivot.rotation.y=0;}
 st.jobs=metroEmsJobs489().filter(q=>q!==job);st.active=st.jobs.find(q=>q.phase!=='depart')||st.jobs[0]||null;st.next=performance.now()+1200;
}
function metroEmsTick485(now,dt){
 let st=metroEms485;if(!spawnStarted||!readyOnline)return;
 let jobs=metroEmsJobs489();
 for(let job of jobs.slice()){
  let a=job.unit;if(!a?.g?.parent){metroEmsFinish489(job,false);continue;}
  let g=a.g,p=g.position,traveled=p.distanceTo(job.last);if(traveled<30)job.distance+=traveled;job.last.copy(p);
  if(job.phase==='dispatch'&&!a.curve&&a.e===job.dest.e&&a.dir===job.dest.dir&&a.t>=job.dest.t-.012&&a.t<=job.dest.t+.045){
   job.phase='service';job.phaseAt=now;job.call.ev.stage='service';job.until=now+20000;a.dwellUntil=job.until;a.v=0;job.distance=0;metroEmsCrew489(job);
  }
  if(job.phase==='dispatch'&&now-job.phaseAt>240000){metroEmsFinish489(job,false);continue;}
  if(job.phase==='service'){
   metroEmsCrewTick489(job,now,dt);
   if(now>=job.until){
    metroEmsClearCrew489(job);job.call.ev.stage='complete';metroEmsReleasePedestrian489(job.call);
    let next=job.calls.find(q=>q.ev.stage==='assigned'),route=next&&metroEmsRoute489(a,next);
    while(next&&!route){next.ev.stage='queued';next.created=now;if(!st.queue.includes(next))st.queue.push(next);job.calls.splice(job.calls.indexOf(next),1);next=job.calls.find(q=>q.ev.stage==='assigned');route=next&&metroEmsRoute489(a,next);}
    if(next&&route)metroEmsSetCall489(job,next,route,now);
    else{job.phase='depart';job.phaseAt=now;job.distance=0;a.ems485=null;a.dwellUntil=0;a.planned=null;}
   }
  }
  if(job.phase==='depart'&&(job.distance>=1500||now-job.phaseAt>300000)){
   let retire=job.distance>=1500;metroEmsFinish489(job,true);if(retire&&ownsCitySimulation()){let i=ai.indexOf(a);if(i>=0)recycleTrafficAt(i,now);}continue;
  }
  let flash=Math.floor(now/170)%2;
  for(let [i,m] of (g._emsLights485||[]).entries())m.material.emissiveIntensity=job.phase==='depart'?0:(i%2===flash?3.2:.08);
  for(let d of g._emsDoors485||[]){let goal=job.phase==='service'?d.side*1.15:0;d.pivot.rotation.y+=(goal-d.pivot.rotation.y)*Math.min(1,dt*3);}
  let near=Math.hypot(p.x-x,p.z-z);
  metroAmbulanceSirenTick529(job,near,now);
 }
 if(ownsCitySimulation()&&now>=st.next){
  st.next=now+900;metroEmsDiscover489(now);jobs=metroEmsJobs489();
  // Bundle nearby injuries from the same district, at most five people per unit.
  for(let job of jobs){if(job.phase==='depart'||job.calls.length>=5)continue;for(let call of st.queue.slice()){
   if(job.calls.length>=5)break;if(metroEmsCity489(call)!==job.cityKey||Math.hypot(call.ev.p.x-job.call.ev.p.x,call.ev.p.z-job.call.ev.p.z)>650)continue;
   job.calls.push(call);call.ev.stage='assigned';st.queue.splice(st.queue.indexOf(call),1);
  }}
  // Dispatch a separate available ambulance for each other city.
  for(let call of st.queue.slice()){
   let cityKey=metroEmsCity489(call);if(jobs.some(j=>j.cityKey===cityKey))continue;
   let candidates=ai.filter(a=>a.g?.parent&&a.g.userData.service==='Ambulance'&&!a.ems485&&!jobs.some(j=>j.unit===a)&&!a.curve&&!a.recovery&&!incidentActive(a,now))
    .sort((a,b)=>Math.abs(a.g.position.distanceTo(call.ev.p)-1000)-Math.abs(b.g.position.distanceTo(call.ev.p)-1000));
   let ranked=[];for(let unit of candidates){let route=metroEmsRoute489(unit,call);if(route)ranked.push({unit,route});}
   ranked.sort((a,b)=>(a.route.cost+Math.abs(a.route.meters-1000)*.35)-(b.route.cost+Math.abs(b.route.meters-1000)*.35));let chosen=ranked[0];if(!chosen)continue;
   st.queue.splice(st.queue.indexOf(call),1);
   let job={unit:chosen.unit,calls:[call],call,cityKey,started:now,last:chosen.unit.g.position.clone(),distance:0,phase:'dispatch'};
   jobs.push(job);metroEmsSetCall489(job,call,chosen.route,now);
   for(let q of st.queue.slice()){
    if(job.calls.length>=5)break;if(metroEmsCity489(q)!==cityKey||Math.hypot(q.ev.p.x-call.ev.p.x,q.ev.p.z-call.ev.p.z)>650)continue;
    job.calls.push(q);q.ev.stage='assigned';st.queue.splice(st.queue.indexOf(q),1);
   }
  }
  st.active=jobs.find(q=>q.phase!=='depart')||jobs[0]||null;
 }
 if(now>=(st.yieldAt||0)){st.yieldAt=now+350;metroEmsYield489(now);}if(now>=(st.markerAt||0)){st.markerAt=now+120;metroEmsPedestrianMarkerTick489();}
}function metroEmsZone489(a,li){for(let job of metroEmsJobs489())if(['dispatch','service'].includes(job.phase)&&a!==job.unit&&a.e===job.call.e&&a.dir===job.call.dir&&li===job.call.li)return {start:Math.max(0,job.call.t-12/a.e.len),end:Math.min(1,job.call.t+12/a.e.len)};return null;}
function metroEmsSpeed489(a,nearby){
 if(a.curve)return Infinity;let jobs=metroEmsJobs489();
 for(let job of jobs){
  if(job.phase==='depart')continue;
  if(a===job.unit){if(job.phase==='dispatch'&&a.e===job.dest.e&&a.dir===job.dest.dir&&a.t<=job.dest.t){let gap=Math.max(0,(job.dest.t-a.t)*a.e.len);return Math.max(.8,Math.sqrt(2*3*gap));}continue;}
  if(job.phase==='service'&&a.e===job.call.e&&a.dir===job.call.dir){let distance=(job.call.t-a.t)*a.e.len;if(distance>=-15&&distance<100)return Math.max(2,Math.min(7,distance/12));}
  if(job.phase==='dispatch'&&a.e===job.unit.e&&a.dir===job.unit.dir){let gap=(a.t-job.unit.t)*a.e.len;if(gap>=-20&&gap<85)return Math.min(4,npcRoadSpeed(a.e));}
 }
 return Infinity;
}
function metroEmsYield489(now){
 for(let job of metroEmsJobs489()){if(job.phase!=='dispatch'||!job.unit?.g?.parent)continue;let u=job.unit;
  for(let a of ai){if(a===u||!a.g?.parent||a.curve||a.recovery||a.laneShift||a.e!==u.e||a.dir!==u.dir||a.g.userData.service||a.e.oneWay||a.e.widthProfiles||a.e.ramp||a.e.dirt||a.e.parking)continue;
   let gap=(a.t-u.t)*a.e.len;if(Math.abs(gap)>95)continue;let max=Math.min(a.e.lanes||1,endLanes(a.e,a.e.a),endLanes(a.e,a.e.b))-1;if(max<=0||a.li===max)continue;
   let length=Math.max(26,Math.min(52,Math.abs(gap)*.55+20)),cut=1-Math.min(.4,mouth(a.e,a.dir===1?a.e.b:a.e.a)/a.e.len);if((cut-a.t)*a.e.len<length+Math.max(12,a.v*.8))continue;
   if(!npcLaneGapClear(a,npcLaneOccupancy(a,max,ai.filter(b=>b!==a&&b!==u&&b.g?.parent))))continue;
   if(laneWorkGap(a,max)<length+20||npcIncidentEnd(a,max,nearbyTraffic(a.g.position.x,a.g.position.z))>a.t)continue;
   a.laneShift={to:max,start:a.t,end:a.t+length/a.e.len,emsYield489:true};a.laneSignalAt=now;a.planned=null;a.laneChangeCooldown=now+2600;
  }
 }
}
function metroEmsClosure492(){let j=metroEmsJobs489().find(q=>['dispatch','service'].includes(q.phase)&&q.call&&q.unit.g?.parent);if(!j)return null;let {e,dir,t,li}=j.call;if(!e||!Number.isFinite(t)||!Number.isFinite(li))return null;return {e,dir,li,start:Math.max(0,t-12/e.len),end:Math.min(1,t+12/e.len),width:4};}
function metroEmsMap489(c,project,w,h,ox=0,oy=0){let q=metroEmsClosure492();if(!q)return;let a=project(lane(q.e,q.dir,q.start,q.li).p),b=project(lane(q.e,q.dir,q.end,q.li).p);if(![a.x,a.y,b.x,b.y].every(Number.isFinite)||Math.max(a.x,b.x)<ox-8||Math.min(a.x,b.x)>ox+w+8||Math.max(a.y,b.y)<oy-8||Math.min(a.y,b.y)>oy+h+8)return;c.save();c.beginPath();c.rect(ox,oy,w,h);c.clip();c.strokeStyle='#d34a42';c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();c.restore();}
function tickTrafficIncidents(now){if(now<incidentNextCheck)return;incidentNextCheck=now+250;syncIncidentCones(now);for(let a of ai){if(a.incidentUntil&&!incidentActive(a,now)){a.incidentUntil=0;a.mechanicalFault=null;roadFlowStamp=-Infinity;}if(a.g.visible||a.g._hazardLamps)incidentVisual(a,now);}if(!ownsCitySimulation())return;if(!incidentNextAmbient){incidentNextAmbient=now+18000;return;}if(now<incidentNextAmbient)return;incidentNextAmbient=now+22000+Math.random()*25000;let active=ai.filter(a=>incidentActive(a,now));if(active.length>=4)return;/* Occasional pre-existing, non-graphic minor road incident, without forcing an impact. */let eligible=ai.filter(a=>!a.curve&&!a.recovery&&!a.e.high&&!a.e.ramp&&!a.e.parking&&!a.e.dirt&&a.e.len>95&&a.t>.23&&a.t<.66&&a.v<13&&!a.dwellUntil&&!a.laneShift&&(a.e.lanes||1)>=1&&!roadWorkByEdge.has(a.e)&&Math.hypot(a.g.position.x-x,a.g.position.z-z)>85&&Math.hypot(a.g.position.x-x,a.g.position.z-z)<750);if(eligible.length){let special=eligible.filter(specialTraffic),a=special.length&&Math.random()<.42?special[Math.floor(Math.random()*special.length)]:eligible[Math.floor(Math.random()*eligible.length)];markTrafficIncident(a,now,12);a.incidentUntil=now+42000;a.mechanicalFault=['Engine fault','Flat tyre','Cooling system'][Math.floor(Math.random()*3)];}}
function npcTurnSpeed(a,k){let pf=vehicleMotionProfile(a.g.userData.kind);if(!k)return pf.turn;if(terminalRoundabouts.has(a.dir===1?a.e.b:a.e.a)&&k.e===a.e)return Math.min(8,pf.turn);let d=approachHeading(a.e,a.dir),v=approachHeading(k.e,k.dir),angle=d.angleTo(v),cap=Math.min(npcRoadSpeed(a.e),npcRoadSpeed(k.e));if(angle<.14)return Math.min(cap,pf.turn);let kind=a.g.userData.kind,heavy=kind==='bus'||kind==='truck',turn=Math.max(4.2,Math.min(pf.turn,cap,14-angle*5.5));if(heavy)turn=Math.max(3.6,turn*.87);if(a.g.userData.service==='Ambulance'&&a.ems485?.phase==='dispatch')turn=Math.min(pf.turn,cap,turn*1.10);return turn;}
function trafficCurveSpeedLimit(a,brake=7){if(!a.curve)return Infinity;let len=Math.max(.1,a.clen||a.curve.getLength()),start=T.MathUtils.clamp(a.u||0,0,1)*len,speed=Math.max(0,a.v||0),end=Math.min(len,start+Math.max(8,speed*1.6+6)),steps=Math.min(14,Math.max(4,Math.ceil((end-start)/4))),kind=a.g.userData.kind,ems=a.g.userData.service==='Ambulance'&&a.ems485?.phase==='dispatch',lateral=kind==='bus'?1.15:kind==='truck'?1.25:kind==='van'?1.65:2.0;if(ems)lateral=Math.min(lateral,1.65);let limit=Infinity,prev=null,prevDist=start;for(let i=0;i<=steps;i++){let dist=start+(end-start)*i/steps,u=dist/len,d=a.curve.getTangentAt(u).setY(0).normalize();if(prev){let ds=Math.max(.1,dist-prevDist),curvature=prev.angleTo(d)/ds;if(curvature>.008){let curveSpeed=Math.sqrt(lateral/curvature),ahead=Math.max(0,prevDist-start);limit=Math.min(limit,Math.sqrt(curveSpeed*curveSpeed+2*Math.max(1,brake)*ahead));}}prev=d;prevDist=dist;}return limit;}
function approachMotion(value,target,dt,acc,brake){return value<target?Math.min(target,value+acc*dt):Math.max(target,value-brake*dt);}
function surfaceGrip(kind,offRoad=false,desert=false,xx=x,zz=z){let w=weatherAt(xx,zz),standing=metroSurfaceAt401(xx,zz),loss=({Rain:.32,Thunderstorm:.44,Fog:.025,Sandstorm:.22,Snow:.53,'Ash storm':.36})[w.kind]||0;return Math.max(.28,1-(w.cyclone?.76:loss)*w.power-(w.kind==='Fog'?0:.20)*Math.max(0,(w.power-.70)/.30)-.30*standing.water-.25*standing.snow)*(offRoad?(desert?.73:.66):1);}

function trafficPose(a,point,direction,heading,dt,oldV,oldH){
 let g=a.g,p=vehicleMotionProfile(g.userData.kind),k=1-Math.exp(-dt*12),turn=Math.atan2(Math.sin(heading-oldH),Math.cos(heading-oldH))/Math.max(dt,.001),acc=(a.v-oldV)/Math.max(dt,.001),travelled=Math.hypot(point.x-g.position.x,point.z-g.position.z);
 a.impactOffsetX=point._impactX||0;a.impactOffsetZ=point._impactZ||0;
 let grade=0;
 if(!a.curve){let f=a.dir===1?a.t:1-a.t,span=Math.min(.04,3/Math.max(1,a.e.len)),lo=Math.max(0,f-span),hi=Math.min(1,f+span);grade=Math.atan2((roadDeckY(a.e,hi)-roadDeckY(a.e,lo))*a.dir,Math.max(.1,(hi-lo)*a.e.len));}else grade=Math.atan2(direction.y,Math.max(.01,Math.hypot(direction.x,direction.z)));
 if(a.e.high||a.e.ramp||a.curve&&a.next?.e.high){let roadY=motorwayHeightAt(point.x,point.z,point.y);if(roadY!==null)point.y=roadY;}
 let close=Math.abs(point.x-x)<Math.min(145,perfTrafficRange)&&Math.abs(point.z-z)<Math.min(145,perfTrafficRange);
 let ref=close||a.curve?metroContactHeight470(point.x,point.z,point.y,point.y+.15,1.7)-.15:point.y;
 g.position.set(point.x,ref+.15,point.z);g.rotation.order='YXZ';g.rotation.y=oldH+Math.atan2(Math.sin(heading-oldH),Math.cos(heading-oldH));
 let dive=T.MathUtils.clamp(-acc*p.pitch*.09,-.025,.025),lean=T.MathUtils.clamp(-turn*a.v*p.roll*.085,-.035,.035);
 if(close&&!g._lowDetail){rollVehicleWheels(g,travelled*(a.v<0?-1:1),T.MathUtils.clamp(turn*(g.userData.hitL||4.5)/Math.max(2,Math.abs(a.v)),-.52,.52),dt);alignChassis(g,ref,dt,lean,dive,grade);}
 else {g.rotation.x=T.MathUtils.lerp(g.rotation.x,T.MathUtils.clamp(grade+dive,-.46,.46),k);g.rotation.z=T.MathUtils.lerp(g.rotation.z,lean,k);g._chassis470=null;}
}

// Bumper clearance rather than center-to-center distance.
// Virtual NPC obstacle bypass: only on dashed-center, single-lane game edges.
// An exclusive reservation prevents NPCs entering the opposing direction during the animation.
const npcBypassReservations=new Map();
function npcBypassOwner(e){let a=npcBypassReservations.get(e);if(a&&(!a.g?.parent||!a.bypass||a.e!==e||a.curve||!ai.includes(a))){npcBypassReservations.delete(e);return null;}return a;}
function npcBypassEligible(e){return (e.lanes||1)===1&&!e.oneWay&&!e.flowDir&&!e.high&&!e.ramp&&!e.bridge&&!e.busOnly&&!e.busBay&&!e.taxiBay&&!e.dirt&&!e.parking&&!e.widthProfiles&&!e.auxiliary&&!e.solidCenter&&!e.noPassing;}
function npcBypassStep(a,nearby,dt,now,oldV,oldH){let e=a.e,b=a.bypass;if(!b){if(a.curve||a.laneShift||a.recovery||a.v>4||['bus','truck','van'].includes(a.g.userData.kind)||!npcBypassEligible(e)||npcBypassOwner(e)||now<(a.bypassCheck||0))return false;a.bypassCheck=now+900;
 let id=a.dir===1?e.b:e.a,signal=trafficSignalIndex?.get(id)?.get(e);if(signal&&signalMustStop(a,signal))return false;let stoppedLongEnough=q=>{if(incidentActive(q,now))return true;if(!q.stopSince||now-q.stopSince<8000||q.dwellUntil>now||q.recovery||q.specialPark||q.ems485||q.fuelFill518)return false;let qid=q.dir===1?q.e.b:q.e.a,qhead=trafficSignalIndex?.get(qid)?.get(q.e);return !(qhead&&signalMustStop(q,qhead));};let stop=nearby.filter(q=>q!==a&&q.e===e&&q.dir===a.dir&&!q.curve&&q.t>a.t&&q.v<.45&&stoppedLongEnough(q)).sort((p,q)=>p.t-q.t)[0];if(!stop)return false;
 let gap=(stop.t-a.t)*e.len;if(gap<20||gap>48)return false;let start=a.t,mid=stop.t,finish=mid+38/e.len,cut=1-Math.min(.4,mouth(e,a.dir===1?e.b:e.a)/e.len);if(start<Math.min(.4,mouth(e,a.dir===1?e.a:e.b)/e.len)+15/e.len||finish>cut-20/e.len)return false;
 if(ai.some(q=>q!==a&&q.g?.parent&&(q.e===e&&q.dir!==a.dir||q.next?.e===e&&q.next.dir!==a.dir||q.e===e&&q.dir===a.dir&&q.t>stop.t&&q.t<finish+.03)))return false;
 let player=dist(x,z,e);if(player.d<e.w&&Math.abs(player.y-y)<4)return false;b=a.bypass={start,mid,finish,e};npcBypassReservations.set(e,a);a.laneSignalAt=now;}
 if(a.curve||a.e!==b.e){a.bypass=null;npcBypassReservations.delete(b.e);return false;}
 let blend=t=>smooth(T.MathUtils.clamp((t-b.start)/Math.max(.001,b.mid-b.start-12/e.len),0,1))*smooth(T.MathUtils.clamp((b.finish-t)/Math.max(.001,b.finish-b.mid-12/e.len),0,1));
 let pose=t=>{let q=lane(e,a.dir,t,0),o=lane(e,-a.dir,1-t,0);return q.p.lerp(o.p,blend(t));};
 let v=approachMotion(Math.max(0,a.v),Math.min(8,npcRoadSpeed(e)*.45),dt,2,5),nt=Math.min(b.finish,a.t+v*dt/e.len),p=pose(nt),d=pose(Math.min(b.finish,nt+.002)).sub(p);if(d.lengthSq()<.00001)d=lane(e,a.dir,nt,0).d;else d.normalize();let heading=Math.atan2(-d.x,-d.z);
 if(recoveryCollision(a,p,heading,now)){a.v=0;a.braking=true;return true;}a.t=nt;a.v=v;a.braking=false;trafficPose(a,p,d,heading,dt,oldV,oldH);if(nt>=b.finish-.000001){a.bypass=null;npcBypassReservations.delete(e);a.laneChangeCooldown=now+3000;}return true;}

function npcLaneOccupancy(a,li,nearby){
 let lanePose=lane(a.e,a.dir,a.t,li),p=lanePose.p,d=lanePose.d,ownL=a.g.userData.hitL||4.7,ownW=a.g.userData.hitW||2.2,front=Infinity,back=Infinity,frontSpeed=Infinity,backSpeed=0;
 function add(q,heading,v,w,l,force=false){if(Math.abs(q.y-p.y)>3)return;let dx=q.x-p.x,dz=q.z-p.z,long=dx*d.x+dz*d.z,side=Math.abs(dx*d.z-dz*d.x);if(!force&&(side>ownW+w+.35||Math.cos(heading-Math.atan2(-d.x,-d.z))<.7))return;let gap=Math.max(0,Math.abs(long)-ownL-l);if(long>=0&&gap<front){front=gap;frontSpeed=Math.max(0,v||0);}else if(long<0&&gap<back){back=gap;backSpeed=Math.max(0,v||0);}}
 for(let b of nearby){if(b===a||b.g.userData.overlapHidden)continue;let u=b.g.userData,planned=b.e===a.e&&b.dir===a.dir&&b.laneShift&&(b.li===li||b.laneShift.to===li);add(b.g.position,b.g.rotation.y,b.v,u.hitW||2.2,u.hitL||4.7,!!planned);}
 add({x,y,z},h,Math.max(0,s),taxi.userData.hitW||2.2,taxi.userData.hitL||4.7);
 for(let peer of peers.values())if(performance.now()-peer.last<2500)add(peer.pos,peer.h,0,peer.g?.userData.hitW||2.2,peer.g?.userData.hitL||4.7);
 let work=laneWorkGap(a,li);if(work<front){front=work;frontSpeed=0;}return {front,back,frontSpeed,backSpeed};
}
function npcLaneGapClear(a,gap){let wet=1+Math.max(0,1-(a.grip??1))*.7;return gap.front>Math.max(12,(a.v*.90+Math.max(0,a.v-gap.frontSpeed)*1.6)*wet)&&gap.back>Math.max(12,(gap.backSpeed*.90+Math.max(0,gap.backSpeed-a.v)*1.8)*wet);}
// Mandatory lane drops are planned before the taper, independently of overtaking.
function npcNarrowing446(a){
 if(!a.e||a.curve||a.e.oneWay||a.e.ramp||a.e.dirt||a.e.parking||a.e.busOnly)return null;
 let e=a.e,n=e.lanes||1,id=a.dir===1?e.b:e.a,cut=1-Math.min(.4,mouth(e,id)/e.len);
 if(n<2)return null;
 let p=(e.widthProfiles||[]).filter(q=>q.fromA===(a.dir===-1)&&q.n<n).sort((a,b)=>a.n-b.n)[0];
 if(p){let lost=n-p.n;if(a.li>=lost)return null;let begin=1-p.end,deadline=Math.min(cut-.006,begin+Math.max(0,(p.end-p.start)*.35));return {to:Math.min(n-1,a.li+1),begin,deadline,physical:true};}
 // A two-arm connection can also drop a lane without a separate taper profile.
 let other=adj[id]?.filter(k=>k!==e&&!k.dirt&&!k.parking&&!k.oneWay&&!k.flowDir&&!k.ramp);
 if(other?.length===1&&adj[id].length===2){let count=endLanes(other[0],id);if(count<n&&a.li>=count)return {to:a.li-1,begin:Math.max(0,cut-95/e.len),deadline:Math.max(0,cut-6/e.len),physical:false};}
 return null;
}
function npcMergeGap446(a,g){
 const v=Math.max(0,a.v),back=Math.max(0,g.backSpeed||0),wet=1+Math.max(0,1-(a.grip??1))*.6;
 return g.front>Math.max(4.5,(v*.55+Math.max(0,v-g.frontSpeed)*.95)*wet)&&g.back>Math.max(5.5,(back*.65+Math.max(0,back-v)*1.25)*wet);
}
function npcRequestMerge446(a,nearby,now){
 const n=npcNarrowing446(a);if(!n||a.laneShift)return false;
 let e=a.e,dist=(n.begin-a.t)*e.len;if(dist>Math.max(190,a.v*5.1+80))return false;
 a.mergeRequest446=n;
 let available=(n.deadline-a.t)*e.len;if(n.physical&&available<2&&lane(e,a.dir,a.t,a.li).p.distanceTo(lane(e,a.dir,a.t,n.to).p)<.12){a.li=n.to;a.mergeRequest446=null;a.planned=null;return true;}let desired=Math.max(15,Math.min(65,a.v*1.6+15)),length=Math.max(6,Math.min(desired,Math.max(6,available))),end=Math.min(1-Math.min(.4,mouth(e,a.dir===1?e.b:e.a)/e.len),a.t+length/e.len);
 if(end<=a.t+.00001||now<(a.mergeCheck446||0))return true;
 a.mergeCheck446=now+130+(a.index%5)*15;
 if(laneWorkGap(a,n.to)<length+5||!npcMergeGap446(a,npcLaneOccupancy(a,n.to,nearby))||directorMergeConflicts(a,n.to))return true;
 a.laneShift={to:n.to,start:a.t,end,mandatory446:true};a.laneSignalAt=now;a.planned=null;directorReserveMerge(a);return true;
}
function npcCooperativeMergeSpeed446(a,near){
 let q=a.mergeYield446;if(!q||q.e!==a.e||q.dir!==a.dir||q.laneShift?.to!==a.li&&q.mergeRequest446?.to!==a.li)return Infinity;
 let gap=(q.t-a.t)*a.e.len,room=gap-(q.g.userData.hitL||4.73)-(a.g.userData.hitL||4.73)-6;
 // Open one gap only; the car already in front continues normally.
 if(gap< -3||gap>95)return Infinity;if(!q.laneShift&&q.mergeRequest446&&(q.mergeRequest446.deadline-q.t)*q.e.len<12&&a.v<2&&q.v<2&&room<0)return Infinity;
 return Math.max(0,Math.min(npcRoadSpeed(a.e),Math.max(0,q.v)+room/1.8));
}
function updateNpcLaneChange(a,nearby,now){
 let e=a.e;if(a.curve||a.recovery||a.impactRemaining>0||incidentActive(a,now)||a.dwellUntil>now)return;
 if(a.laneShift){if(a.t>=a.laneShift.end-.00001){a.li=a.laneShift.to;a.laneShift=null;a.mergeRequest446=null;a.planned=null;a.laneChangeCooldown=now+1300;}else if(a.t<a.laneShift.start&&!npcLaneGapClear(a,npcLaneOccupancy(a,a.laneShift.to,nearby))){a.laneShift=null;a.laneChangeCooldown=now+450;}return;}
 a.mergeRequest446=null;if(npcRequestMerge446(a,nearby,now))return;
 let hazard=npcIncidentAhead(a,nearby),urgent=hazard<Math.max(110,a.v*4.2+36);if((!urgent&&now<(a.laneChangeCooldown||0))||now<(a.laneCheckAt||0))return;a.laneCheckAt=now+(urgent?220:650)+(a.index%7)*23;
 if(e.oneWay||e.ramp||e.dirt||e.parking||e.busOnly||e.widthProfiles||a.mergeOut===e)return;let f=a.dir===1?a.t:1-a.t;if(e.auxiliary&&auxiliaryExtent(e,f,a.dir)>0.1)return;
 let min=a.g.userData.kind==='bus'?0:regularLane(e),max=Math.min(e.lanes||1,endLanes(e,e.a),endLanes(e,e.b))-1;if(max<=min||a.li<min||a.li>max)return;
 let id=a.dir===1?e.b:e.a,cut=1-Math.min(.4,mouth(e,id)/e.len),startDelay=urgent?0:a.v<3?0:Math.max(7,Math.min(36,a.v*1.05)),shiftLength=urgent?Math.max(18,Math.min(55,a.v*1.8+18)):a.v<3?Math.max(12,(a.g.userData.hitL||4.7)*2):Math.max(25,Math.min(92,a.v*2.5+18)),remaining=(cut-a.t)*e.len;
 if(remaining<startDelay+shiftLength+Math.max(e.high?8:12,a.v*.8))return;
 let bay=e.busBay;if(a.g.userData.kind==='bus'&&bay?.dir===a.dir&&Math.abs((a.dir===1?bay.t:1-bay.t)-a.t)*e.len<startDelay+shiftLength+70)return;
 if(a.incidentPass&&(a.incidentPass.e!==e||a.incidentPass.dir!==a.dir))a.incidentPass=null;let returnLane=a.incidentPass&&a.t>=a.incidentPass.until?a.incidentPass.li:null;if(returnLane===a.li){a.incidentPass=null;returnLane=null;}let own=npcLaneOccupancy(a,a.li,nearby),to=-1;if(returnLane!==null&&returnLane>=min&&returnLane<=max&&Math.abs(returnLane-a.li)===1&&!directorMergeConflicts(a,returnLane)&&laneWorkGap(a,returnLane)>shiftLength+25&&npcIncidentEnd(a,returnLane,nearby)<=a.t&&npcLaneGapClear(a,npcLaneOccupancy(a,returnLane,nearby))){to=returnLane;a.incidentPass=null;}if(urgent&&to<0){for(let candidate of [a.li-1,a.li+1]){if(candidate<min||candidate>max||candidate===a.incidentPass?.li||directorMergeConflicts(a,candidate)||laneWorkGap(a,candidate)<shiftLength+15||npcIncidentEnd(a,candidate,nearby)>a.t)continue;let g=npcLaneOccupancy(a,candidate,nearby);if(npcLaneGapClear(a,g)){to=candidate;break;}}}const intent=trafficNext(a,id),legalHere=laneMoves(e,a.dir,id,a.li);if(to<0&&!urgent&&intent&&(!legalHere.length||!legalHere.some(k=>k.e===intent.e&&k.dir===intent.dir))&&remaining<650){for(let candidate of [a.li-1,a.li+1]){if(candidate<min||candidate>max||candidate===a.incidentPass?.li||directorMergeConflicts(a,candidate))continue;if(!laneMoves(e,a.dir,id,candidate).some(k=>k.e===intent.e&&k.dir===intent.dir))continue;if(npcLaneGapClear(a,npcLaneOccupancy(a,candidate,nearby))){to=candidate;break;}}}
 if(to<0&&own.front<Math.max(110,a.v*5.4+35)&&own.frontSpeed<Math.min(npcRoadSpeed(e)*.85,a.v+6)){
  for(let candidate of [a.li-1,a.li+1]){if(candidate<min||candidate>max||candidate===a.incidentPass?.li||directorMergeConflicts(a,candidate)||laneWorkGap(a,candidate)<shiftLength+25||npcIncidentEnd(a,candidate,nearby)>a.t)continue;if(intent&&remaining<650&&!laneMoves(e,a.dir,id,candidate).some(k=>k.e===intent.e&&k.dir===intent.dir))continue;let g=npcLaneOccupancy(a,candidate,nearby);if(npcLaneGapClear(a,g)&&g.front>own.front+12){to=candidate;break;}}
 }else if(to<0&&a.li>min&&a.li-1!==a.incidentPass?.li){let g=npcLaneOccupancy(a,a.li-1,nearby);if(!directorMergeConflicts(a,a.li-1)&&npcLaneGapClear(a,g)&&g.front>Math.max(45,a.v*2.1)&&own.front>Math.max(16,a.v*.8))to=a.li-1;}
 if(to<0&&!urgent&&max>min&&remaining>startDelay+shiftLength+70&&own.front<Math.max(50,a.v*2.8)){let best=own.front;for(let candidate=min;candidate<=max;candidate++){if(candidate===a.li||Math.abs(candidate-a.li)>1||directorMergeConflicts(a,candidate)||laneWorkGap(a,candidate)<shiftLength+30)continue;let g=npcLaneOccupancy(a,candidate,nearby);if(npcLaneGapClear(a,g)&&g.front>best+22){to=candidate;best=g.front;}}}
 if(!urgent){let here=metroLaneQueue529(a,a.li,now);if(to>=0){let dest=metroLaneQueue529(a,to,now);if(dest.nearest<Math.max(90,a.v*5+shiftLength)&&dest.cost>=here.cost*.75)to=-1;}if(to<0&&here.cost>.8&&remaining>startDelay+shiftLength+70){let best=here.cost;for(let candidate of [a.li-1,a.li+1]){if(candidate<min||candidate>max||directorMergeConflicts(a,candidate)||laneWorkGap(a,candidate)<shiftLength+30)continue;if(intent&&remaining<650&&!laneMoves(e,a.dir,id,candidate).some(k=>k.e===intent.e&&k.dir===intent.dir))continue;let q=metroLaneQueue529(a,candidate,now);if(q.cost+.55<best&&q.nearest>Math.max(100,a.v*5)&&npcLaneGapClear(a,npcLaneOccupancy(a,candidate,nearby))){best=q.cost;to=candidate;}}}}if(to<0)return;if(urgent){let end=npcIncidentEnd(a,a.li,nearby);if(Number.isFinite(end))a.incidentPass={e,dir:a.dir,li:a.li,until:Math.min(1,end+((a.g.userData.hitL||4.7)+12)/e.len)};}a.laneShift={to,start:a.t+startDelay/e.len,end:a.t+(startDelay+shiftLength)/e.len};a.laneSignalAt=now;a.planned=null;directorReserveMerge(a);
}
function npcStoppedMerge(a,nearby,dt,oldV,oldH,now){
 if(!a.laneShift||a.curve||a.v>3||(!a.laneShift.mandatory446&&!a.e.high&&!Number.isFinite(npcIncidentAhead(a,nearby))))return false;
 let k=a.laneShift,own=npcLaneOccupancy(a,a.li,nearby),dest=npcLaneOccupancy(a,k.to,nearby),hazard=npcIncidentAhead(a,nearby);own.front=Math.min(own.front,hazard);
 if(own.front>18&&a.t<k.start)return false;
 if(now-(a.laneSignalAt||0)<(k.mandatory446?220:650)){a.v=0;a.braking=true;return true;}
 if(!(k.mandatory446?npcMergeGap446(a,dest):npcLaneGapClear(a,dest))&&a.t<=k.start+.00001){a.laneShift=null;a.laneChangeCooldown=now+(k.mandatory446?150:900);return false;}
 let e=a.e,lo=Math.min(.4,mouth(e,a.dir===1?e.a:e.b)/e.len)+((a.g.userData.hitL||4.7)+2)/e.len;
 if(!k.mandatory446&&a.t<=k.start+.00001&&own.front<7&&own.back>12&&a.t>lo+.01&&!(a.mergeBackUntil&&now>a.mergeBackUntil)&&now>(a.mergeBackCooldown||0)){
  a.mergeBackUntil??=now+3200;let nt=Math.max(lo,a.t-1.7*dt/e.len),q=lane(e,a.dir,nt,a.li),heading=Math.atan2(-q.d.x,-q.d.z);
  if(!recoveryCollision(a,q.p,heading,now)){let delta=a.t-nt;a.t=nt;k.start-=delta;k.end-=delta;a.v=-1.7;a.braking=false;trafficPose(a,q.p,q.d,heading,dt,oldV,oldH);return true;}
 }
 if(a.mergeBackUntil)a.mergeBackCooldown=now+5500;a.mergeBackUntil=null;let nt=Math.min(k.end,a.t+Math.min(3.2,Math.max(1.1,own.front*.4))*dt/e.len);if(Number.isFinite(hazard)&&a.t<k.start+(k.end-k.start)*.8&&hazard<.25){a.v=0;a.braking=true;if(own.back<=12){a.laneShift=null;a.laneCheckAt=now+900;}return true;}let q=trafficLane(a,nt),heading=Math.atan2(-q.d.x,-q.d.z);
 if(recoveryCollision(a,q.p,heading,now)){a.v=0;a.braking=true;return true;}
 a.t=nt;a.v=2.5;a.braking=false;trafficPose(a,q.p,q.d,heading,dt,oldV,oldH);
 if(a.t>=k.end-.00001){a.li=k.to;a.laneShift=null;a.planned=null;a.laneChangeCooldown=now+3500;}
 return true;
}
function npcSignalDirection(a,now){
 if(a.incidentUntil>now||a.recovery)return 2;
 if(a.bypass)return a.t<a.bypass.mid+12/a.e.len?-1:1;
 if(a.laneShift)return a.laneShift.to>a.li?-1:1;if(a.mergeRequest446)return a.mergeRequest446.to>a.li?-1:1;
 if(a.mergeOut===a.e)return -1;
 if(a.dwellUntil>now)return 0;
 let e=a.e;if(!e)return 0;
 let b=e.busBay;if(a.g.userData.kind==='bus'&&b?.dir===a.dir){let delta=((a.dir===1?b.t:1-b.t)-a.t)*e.len;if(!a.servedBay&&delta>=0&&delta<55)return 1;if(a.servedBay===b&&delta<0&&delta> -45)return -1;}
 let k=a.curve?a.next:a.planned;if(!k)return 0;
 let id=a.dir===1?e.b:e.a;if(!a.curve&&(1-a.t)*e.len>Math.max(40,a.v*2.3+25))return 0;
 if(k.e.ramp==='exit')return 1;if(e.ramp==='entry'&&k.e.high)return -1;
 if(e.oneWay&&ringSet.has(id)){if(!k.e.oneWay)return 1;return 0;}
 if(adj[id].length<3&&!e.ramp&&!k.e.ramp)return 0;
 return turnKind(e,a.dir,k);
}
let lastNpcLightUpdate=-Infinity;
function updateNpcLights(now,host){if(now-lastNpcLightUpdate<(perfFrameAverage>30?100:70))return;lastNpcLightUpdate=now;
 let flash=Math.floor(Date.now()/360)%2===0;
 for(let a of ai){if(host&&(a.g.visible||now-(a._signalCalcAt||0)>280)){a.npcSignal=npcSignalDirection(a,now);a._signalCalcAt=now;}let g=a.g;if(!g.visible)continue;
  let brake=a.braking||Math.abs(a.v)<.25||a.dwellUntil>now||a.incidentUntil>now;nav308NpcReverse(a);for(let lamp of g.userData.rearLights||[])lamp.material=brake?trafficBrake:trafficRear;
  let signal=a.npcSignal||0,ls=g._npcIndicators;if(ls){let left=flash&&(signal===-1||signal===2),right=flash&&(signal===1||signal===2);for(let lamp of ls.left)lamp.material=left?npcAmberOn:npcAmberOff;for(let lamp of ls.right)lamp.material=right?npcAmberOn:npcAmberOff;}
 }
}
// Lane-aware traffic AI: respect the road graph and adapt to congestion.
function plannedTrafficMove(a,id){
 let incomingOffset=a.e.widthProfiles?Math.max(0,(a.e.lanes||1)-endLanes(a.e,id)):0,bus=a.g.userData.kind==='bus',legal=laneMoves(a.e,a.dir,id,Math.max(0,a.li-incomingOffset)).filter(v=>bus||!v.e.busOnly),near=trafficDirector.nearby.get(a)||[],now=performance.now();
 function finish(k){let n=endLanes(k.e,id),offset=k.e.widthProfiles?Math.max(0,(k.e.lanes||1)-n):0,li=Math.min(n-1,Math.max(bus?0:regularLane(k.e),k.li??(bus?0:Math.max(0,a.li-incomingOffset))))+offset;return {...k,li,t:Math.min(.4,mouth(k.e,id)/k.e.len)};}
 if(!legal.length){let exits=outgoing(id,bus).filter(k=>!k.e.parking&&!k.e.dirt&&k.e!==a.e&&freewayMovement(a.e,a.dir,id,k));if(exits.length){a.planned=null;return null;}let reverse=outgoing(id,bus).find(v=>v.e===a.e);if(!reverse||a.e.high||a.e.ramp||freewayRampNodes.has(id))return null;let k=finish(reverse);return metroTrafficPaved454(a,k,id)?a.planned=k:null;}
 legal=legal.filter(v=>metroTrafficPaved454(a,finish(v),id));if(!legal.length){a.planned=null;return null;}let previous=a.planned,old=previous&&legal.find(v=>v.e===previous.e&&v.dir===previous.dir&&finish(v).li===previous.li);
 if(old){let k=finish(old);if(a.signalCommit||directorExitClear(a,k,near)){a.routeBlockedSince=null;return a.planned=k;}
  a.routeBlockedSince??=now;if(now-a.routeBlockedSince<750)return a.planned=k;
 }
 let intent=trafficNext(a,id),choices=legal.map(finish),best=null,bestScore=-Infinity;let fuelEntry=choices.find(k=>metroFuelSites504.some(q=>q.segments[0]===k.e&&k.dir===1));if(fuelEntry){let site=metroFuelSites504.find(q=>q.segments[0]===fuelEntry.e),pump=metroNpcFuelLevel518(a)<=a.fuelThreshold518?(a.fuelSite518===site&&a.fuelPump518?a.fuelPump518:metroNpcFuelChoosePump518(site,a)):null;if(pump&&directorExitClear(a,fuelEntry,near)){a.fuelSite518=site;a.fuelPump518=pump;return a.planned=fuelEntry;}a.fuelSite518=null;a.fuelPump518=null;let other=choices.filter(k=>k!==fuelEntry);if(other.length)choices=other;}let em=a.ems485;if(em?.phase==='dispatch'){let i=em.path.findIndex(q=>q.e===a.e&&q.dir===a.dir),want=em.path[i+1];if(i>=0&&want){let k=choices.find(q=>q.e===want.e&&q.dir===want.dir);if(k)return a.planned=k;}}
 for(let k of choices){let clear=directorExitClear(a,k,near),same=intent&&k.e===intent.e&&k.dir===intent.dir,queue=near.filter(b=>b!==a&&b.e===k.e&&b.dir===k.dir&&b.li===k.li&&b.t<k.t+.55&&Math.abs(b.v)<3).length;
 let head=trafficSignalIndex?.get(id)?.get(a.e),greenChoice=!bus&&head?.state===2&&signalMoveAllowed(a,head,k);let score=(clear?35:0)+(same?(bus?20:9):0)+(greenChoice&&clear?12:0)+(k.turn===0?5:0)-queue*7-12*Math.max(0,metroNpcForecast449(k,id)-1)-Math.abs(k.angle||0)*2;
 if(score>bestScore){bestScore=score;best=k;}}
 a.routeBlockedSince=best&&directorExitClear(a,best,near)?null:(a.routeBlockedSince??now);return a.planned=best;
}

function roundaboutYield(a,id,k,nearby){if(a.e.oneWay||!k.e.oneWay)return false;let center=nodes[id];return nearby.some(b=>{if(b===a||!b.e.oneWay||Math.abs(b.g.position.y-center.y)>4)return false;if(b.curve&&b.junction===center)return b.next?.e.oneWay!==false;if(b.e===k.e)return b.t*b.e.len<Math.max(14,b.g.userData.hitL||4.5);if((b.dir===1?b.e.b:b.e.a)!==id)return false;if(b.planned&&!b.planned.e.oneWay)return false;return (1-b.t)*b.e.len<Math.max(15,b.v*2.4);});}
// All NPC vehicle classes use the same right-of-way rules.
function approachHeading(e,dir){return e.q.clone().sub(e.p).setY(0).normalize().multiplyScalar(dir);}
function turnKind(e,dir,k){let d=approachHeading(e,dir),v=approachHeading(k.e,k.dir),cross=d.z*v.x-d.x*v.z;return d.dot(v)>.86?0:cross>0?-1:1;}
function junctionPriorityYield(a,id,k,nearby){
 if(trafficJunctionSignals.has(id)||freewayRampNodes.has(id)||ringSet.has(id)||adj[id].filter(e=>!e.parking).length<3)return false;
 let d=approachHeading(a.e,a.dir),ownTurn=turnKind(a.e,a.dir,k),ownDistance=Math.max(0,(1-a.t)*a.e.len-mouth(a.e,id)),eta=ownDistance/Math.max(4,a.v);
 let contenders=nearby.filter(b=>b!==a&&!b.curve&&!b.recovery&&b.e!==a.e&&(b.dir===1?b.e.b:b.e.a)===id&&Math.abs(b.g.position.y-a.g.position.y)<4&&Math.max(0,(1-b.t)*b.e.len-mouth(b.e,id))<Math.max(18,b.v*3));
 if(!contenders.length)return false;
 // Resolve a completely stopped cyclic deadlock consistently, not by vehicle class.
 let all=[a,...contenders],now=performance.now();
 if(all.every(b=>b.v<.5&&b.priorityWait&&now-b.priorityWait>3000)){let winner=all.slice().sort((a,b)=>a.priorityWait-b.priorityWait||a.index-b.index)[0];return winner!==a;}
 return contenders.some(b=>{let bd=approachHeading(b.e,b.dir),distance=Math.max(0,(1-b.t)*b.e.len-mouth(b.e,id)),bt=distance/Math.max(4,b.v);if(bt>eta+2.8&&distance>12)return false;let dot=d.dot(bd),fromRight=(-bd.x)*(-d.z)+(-bd.z)*d.x;if(a.e.dirt&&!b.e.dirt||a.e.parking&&!b.e.parking)return true;if(b.e.dirt&&!a.e.dirt||b.e.parking&&!a.e.parking)return false;
 if(roadRank(a.e)<roadRank(b.e))return true;if(roadRank(a.e)>roadRank(b.e))return false;if(dot<-.8){let bp=b.planned||trafficNext(b,id);return ownTurn===-1&&(!bp||turnKind(b.e,b.dir,bp)!==-1);}
 return fromRight>.45;
 });
}
function junctionAvailable(a,id,k,nearby,arrival=0){
 if(!k||!directorCanEnter(a,id,k)||!metroTrafficPaved454(a,k,id))return false;let bypass=npcBypassOwner(k.e);if(bypass&&bypass.dir!==k.dir)return false;if(terminalRoundabouts.has(id)&&nearby.some(b=>b!==a&&b.curve&&b.junction===nodes[id]))return false;
 let gap=(a.g.userData.hitL||4.5)+vehicleMotionProfile(a.g.userData.kind).gap,exit=trafficLane({e:k.e,dir:k.dir,li:k.li,g:a.g,mergeOut:a.e.ramp==='entry'&&k.e.high?k.e:null},k.t).p;
 if(roundaboutYield(a,id,k,nearby)||!directorLocalNode(id)&&junctionPriorityYield(a,id,k,nearby))return false;
 let rampNode=freewayRampNodes.has(id),through=a.e.high&&k.e.high,d=approachHeading(a.e,a.dir);
 return !nearby.some(b=>{
 if(b===a)return false;
 // An entering vehicle yields to highway traffic; a waiting ramp never stops the through lanes.
 if(rampNode&&a.e.ramp&&k.e.high&&b.e.high&&!b.curve&&(b.dir===1?b.e.b:b.e.a)===id&&b.li===0&&approachHeading(b.e,b.dir).dot(approachHeading(k.e,k.dir))>.7&&(1-b.t)*b.e.len<Math.max(28,b.v*2.8))return true;
 if(b.junction===nodes[id]&&b.curve){
  if(metroSameMove446(a,k,b))return metroCurveRoom446(a,b)+Math.max(0,b.v)*Math.min(1.2,arrival)<1;
  if(a.e===b.e&&a.dir===b.dir&&a.li!==b.li&&b.next?.e===k.e&&b.next.dir===k.dir&&b.next.li!==k.li)return false;
  if(!ringSet.has(id)&&metroMoveCompatible451(a,k,b,b.next,id))return false;if(!ringSet.has(id)&&metroOppositeMove446(a,k,b))return false;
  if(adj[id].length===2&&!ringSet.has(id)&&b.next&&b.e===k.e&&b.next.e===a.e&&b.dir!==a.dir&&a.e!==k.e)return false;
  if(signalPairCompatible(trafficJunctionSignals.get(id),a,b))return false;
  // Green approaches may discharge multiple cars on compatible paths.
  if(trafficJunctionSignals.has(id)&&b.e===a.e&&b.dir===a.dir&&b.next){if(b.li===a.li){let clearance=b.u*b.clen+Math.max(0,b.v)*Math.min(2.5,arrival);return clearance<gap+(b.g.userData.hitL||4.5)+2;}if(b.next.e===k.e&&b.next.dir===k.dir&&b.next.li!==k.li&&turnKind(a.e,a.dir,k)===turnKind(b.e,b.dir,b.next))return false;}
  if(rampNode&&through){
   let bd=approachHeading(b.e,b.dir),same=d.dot(bd)>.7;
   if(b.e.high&&b.next?.e.high)return same&&a.li===b.li&&b.u*b.clen<gap+(b.g.userData.hitL||4.5);
   if(a.li!==0)return false;
   if(b.e.high&&b.next?.e.ramp)return same&&b.u*b.clen<gap;
   if(b.e.ramp&&b.next?.e.high)return approachHeading(k.e,k.dir).dot(approachHeading(b.next.e,b.next.dir))>.7&&b.u>.55;
   return false;
  }
  if(motorwayJoins.has(id)&&through&&b.e.high&&b.next?.e.high){let v=approachHeading(b.e,b.dir);if(d.dot(v)<-.7||a.li!==b.li)return false;}
  if(!ringSet.has(id)&&d.dot(approachHeading(b.e,b.dir))<-.8&&b.next&&turnKind(a.e,a.dir,k)!==-1&&turnKind(b.e,b.dir,b.next)!==-1)return false;
  return true;
 }
 if(b.signalCommit?.junction?.id===id&&!b.curve&&b.e!==a.e&&signalCommitted(b,b.signalCommit)&&!signalPairCompatible(trafficJunctionSignals.get(id),a,b)&&!metroMoveCompatible451(a,k,b,b.planned,id))return true;
 if(b.e!==k.e||b.dir!==k.dir||b.li!==k.li||b.curve)return false;
 if(through&&b.mergeOut===b.e&&rampNode)return false;
 let delta=(b.t-k.t)*k.e.len,body=(a.g.userData.hitL||4.5)+(b.g.userData.hitL||4.5);return delta>=-body-1&&delta+Math.max(0,b.v)*Math.min(2.5,arrival)<gap+(b.g.userData.hitL||4.5)+1.5;
 });
}
// Recover a blocked intersection without moving the player or overlapping NPCs.
function startJunctionRecovery(j,a,now,redOverrun=false){
 if(j.recovery||a.recovery||!a.g?.parent||now<(a.signalRecoveryRetry||0))return false;
 let head=j.heads.find(h=>h.e===a.e);if(!head)return false;
 let target=signalStopT(a,head);
 if(a.t<=target&&!a.curve)return false;
 const floor=b=>Math.min(.4,mouth(b.e,b.dir===1?b.e.a:b.e.b)/b.e.len)+(b.g.userData.hitL||4.5)/b.e.len;
 if(target<floor(a))return false;
 let queue=[{a,target}],front=a,frontT=target;
 let followers=ai.filter(b=>b!==a&&!b.curve&&!b.recovery&&b.e===a.e&&b.dir===a.dir&&b.li===a.li&&b.t<a.t).sort((a,b)=>b.t-a.t);
 for(let b of followers){let gap=(front.g.userData.hitL||4.5)+(b.g.userData.hitL||4.5)+2.4,goal=Math.min(b.t,frontT-gap/a.e.len);if(goal>=b.t-.0001)break;
 if(goal<floor(b)||b.dwellUntil>now)return false;queue.push({a:b,target:goal});front=b;frontT=goal;}
 let job={j,queue,started:now,head,lastMove:now,redOverrun,lead:a};j.recovery=job;for(let q of queue){q.a.recovery=job;q.a.v=0;q.a.braking=true;}return true;
}
function recoveryCollision(a,p,heading,now){
 let g=a.g,w=g.userData.hitW||2.22,l=g.userData.hitL||4.73;
 if(vehicleHitsPlayer(g,p,heading))return true;
 for(let b of ai){if(b===a||!b.g.parent||Math.abs(b.g.position.y-p.y)>3||Math.hypot(b.g.position.x-p.x,b.g.position.z-p.z)>30)continue;if(boxesOverlap(p.x,p.z,heading,w,l,b.g.position.x,b.g.position.z,b.g.rotation.y,b.g.userData.hitW||2.22,b.g.userData.hitL||4.73))return true;}
 for(let b of parkedCars){if(Math.abs(b.position.y-p.y)>3||Math.hypot(b.position.x-p.x,b.position.z-p.z)>30)continue;if(boxesOverlap(p.x,p.z,heading,w,l,b.position.x,b.position.z,b.rotation.y,b.userData.hitW||2.22,b.userData.hitL||4.73))return true;}
 for(let peer of peers.values()){let b=peer.pos;if(now-peer.last>2500||Math.abs(b.y-p.y)>3||Math.hypot(b.x-p.x,b.z-p.z)>30)continue;if(boxesOverlap(p.x,p.z,heading,w,l,b.x,b.z,peer.h,peer.g?.userData.hitW||2.22,peer.g?.userData.hitL||4.73))return true;}return false;
}
function finishJunctionRecovery(job){for(let q of job.queue){let a=q.a;a.recovery=null;a.v=0;a.braking=true;a.signalClearWatch=null;a.curveWait=0;}job.j.recovery=null;}
function tickJunctionRecovery(job,dt,now){
 // A compatible green releases the entire reversing queue immediately.
 if(job.head.state===2&&signalMoveAllowed(job.lead,job.head)){finishJunctionRecovery(job);return;}
 let active=job.queue.slice().reverse().find(q=>q.a.g?.parent&&(q.a.curve||q.a.t>q.target+.00001));
 if(!active){finishJunctionRecovery(job);return;}
 let a=active.a,g=a.g,oldH=g.rotation.y,q,d,nu,nt;let meters=2.2*dt;
 if(a.curve){nu=Math.max(0,a.u-meters/Math.max(.01,a.clen));q=a.curve.getPointAt(nu);d=a.curve.getTangentAt(nu);}else{nt=Math.max(active.target,a.t-meters/a.e.len);let k=trafficLane(a,nt);q=k.p;d=k.d;}
 let heading=Math.atan2(-d.x,-d.z);if(recoveryCollision(a,q,heading,now)){a.v=0;a.braking=true;if(now-job.lastMove>6500){job.lead.signalRecoveryRetry=now+3500;finishJunctionRecovery(job);}return;}
 job.lastMove=now;a.v=-2.2;a.braking=false;trafficPose(a,q,d,heading,dt,0,oldH);
 if(a.curve){a.u=nu;if(nu<=.000001){a.curve=null;a.planned=a.next;a.next=null;a.junction=null;}}else{a.t=nt;if(nt<=active.target+.00001){a.signalCommit=null;a.v=0;a.braking=true;}}
}
function trafficFollowingRoom(along,side,own,other,headingDelta,gap){let c=Math.abs(Math.cos(headingDelta)),sn=Math.abs(Math.sin(headingDelta)),width=other.w*c+other.l*sn,length=other.l*c+other.w*sn;if(along<=0||Math.abs(side)>=own.w+width-.18)return Infinity;return Math.max(0,along-own.l-length-gap);}
// The host is the single authority for traffic intentions, intersection slots,
// lane reservations and the movement order. Clients only interpolate snapshots.
const trafficDirector={junctions:new Map(),merges:new Map(),nearby:new Map(),virtual446:new Map(),player446:new Map(),peerMotion446:new Map(),epoch:0};
function directorMergeKey(e,dir){return cityEdgeIndex.get(e)+':'+dir;}
function directorMergeInterval(a,to){
 let k=a.laneShift||{start:a.t,end:a.t+(a.mergeRequest446?Math.max(6,Math.min(65,Math.max(15,a.v*1.6+15),Math.max(6,(a.mergeRequest446.deadline-a.t)*a.e.len))):Math.min(95,Math.max(24,a.v*2.5+18)))/a.e.len},l=a.g.userData.hitL||4.73;
 return {a,to,from:a.li,lo:Math.min(a.t,k.start)*a.e.len-l-5,hi:k.end*a.e.len+l+Math.max(7,a.v*.7)};
}
function directorMergeConflicts(a,to){
 let trial=directorMergeInterval(a,to),list=trafficDirector.merges.get(directorMergeKey(a.e,a.dir))||[];
 return list.some(k=>k.a!==a&&trial.lo<k.hi&&trial.hi>k.lo&&(k.to===to||k.from===to&&k.to===a.li||k.to===a.li));
}
function directorReserveMerge(a){if(!a.laneShift)return;let key=directorMergeKey(a.e,a.dir),list=trafficDirector.merges.get(key);if(!list)trafficDirector.merges.set(key,list=[]);list.push(directorMergeInterval(a,a.laneShift.to));}
function directorExitClear(a,k,near){
 let bypass=npcBypassOwner(k.e);if(bypass&&bypass.dir!==k.dir)return false;
 let gap=(a.g.userData.hitL||4.73)+vehicleMotionProfile(a.g.userData.kind).gap;
 return !near.some(b=>b!==a&&b.g?.parent&&!b.g.userData.overlapHidden&&(
  !b.curve&&b.e===k.e&&b.dir===k.dir&&(b.li===k.li||b.laneShift?.to===k.li)&&(b.t-k.t)*k.e.len>=-((a.g.userData.hitL||4.73)+(b.g.userData.hitL||4.73)+1)&&(b.t-k.t)*k.e.len<gap+(b.g.userData.hitL||4.73)+2||
  b.curve&&b.next?.e===k.e&&b.next.dir===k.dir&&b.next.li===k.li&&b.u>.98&&b.v<.3));
}
function directorLocalNode(id){return !ringSet.has(id)&&!freewayRampNodes.has(id)&&!motorwayJoins.has(id)&&adj[id].length>=3;}
// Compatible movements may share a junction; the actual bodies and exit gaps
// still have to be clear. No visible traffic light is added at these nodes.
function metroSameMove446(a,k,b,bk=b.next||b.planned){return !!(k&&bk&&a.e===b.e&&a.dir===b.dir&&a.li===b.li&&k.e===bk.e&&k.dir===bk.dir&&k.li===bk.li);}
function metroOppositeMove446(a,k,b,bk=b.next||b.planned){return !!(k&&bk&&a.e!==b.e&&approachHeading(a.e,a.dir).dot(approachHeading(b.e,b.dir))<-.78&&turnKind(a.e,a.dir,k)!==-1&&turnKind(b.e,b.dir,bk)!==-1&&k.e!==bk.e);}
function metroCurveRoom446(a,b,hard=false){
 let front=a.g.userData.hitL||4.73,back=b.g.userData.hitL||4.73,spacing=front+back+(hard?1.0:Math.max(2.5,vehicleMotionProfile(a.g.userData.kind).gap*.65));
 if(a.curve&&b.curve&&a.junction===b.junction){let delta=b.u*b.clen-a.u*a.clen;return delta>0?Math.max(0,delta-spacing):Infinity;}
 if(!a.curve&&b.curve){let id=a.dir===1?a.e.b:a.e.a,cut=1-Math.min(.4,mouth(a.e,id)/a.e.len);return Math.max(0,(cut-a.t)*a.e.len+b.u*b.clen-spacing);}
 return Infinity;
}
function metroPlayerApproach446(id,now){
 let center=nodes[id],people=[{key:'self',p:{x,y,z},heading:h,speed:Math.abs(s),intent:drive.gas>.10}];
 for(let [key,peer] of peers){if(now-peer.last>2500||Math.hypot(peer.pos.x-center.x,peer.pos.z-center.z)>110)continue;let old=trafficDirector.peerMotion446.get(key),v=old?.speed||0;if(!old||now-old.at>=200){v=old?Math.hypot(peer.pos.x-old.x,peer.pos.z-old.z)*1000/Math.max(200,now-old.at):0;trafficDirector.peerMotion446.set(key,{x:peer.pos.x,z:peer.pos.z,at:now,speed:v});}people.push({key,p:peer.pos,heading:peer.h,speed:v,intent:false});}
 let best=null;
 for(let p of people){if(Math.abs(p.p.y-center.y)>5||Math.hypot(p.p.x-center.x,p.p.z-center.z)>105)continue;let candidate=null;for(let e of adj[id]){if(e.dirt||e.parking||e.oneWay||e.high||e.ramp)continue;let dir=e.b===id?1:-1,d=approachHeading(e,dir),fx=-Math.sin(p.heading),fz=-Math.cos(p.heading),dx=center.x-p.p.x,dz=center.z-p.p.z,along=dx*d.x+dz*d.z,side=dx*d.z-dz*d.x;if(along<0||along>Math.min(e.len+4,Math.max(55,mouth(e,id)+p.speed*2.5+18))||side< -2||side>e.w/2+2||fx*d.x+fz*d.z<.72)continue;let score=Math.abs(side-e.w/4)+along*.06;if(!candidate||score<candidate.score)candidate={e,dir,along,score};}
 if(!candidate)continue;let key=id+':'+p.key,old=trafficDirector.player446.get(key),moving=p.speed>.55||p.intent&&p.speed>.15,stopAt=moving?null:(old?.e===candidate.e?old.stopAt??now:now);trafficDirector.player446.set(key,{e:candidate.e,stopAt,at:now});
 if(stopAt!==null&&now-stopAt>2600)continue;let score=candidate.along/Math.max(3,p.speed)+(p.key==='self'?-0.5:0);if(!best||score<best.score)best={...candidate,score,key:p.key};}
 return best;
}
function metroVirtualPhase446(id,list,now){
 let phases=trafficDirector.virtual446,old=phases.get(id),player=metroPlayerApproach446(id,now),choice=null;
 if(player){choice={e:player.e,dir:player.dir,player:true};}
 else if(list.length){
  let ranked=list.slice().sort((a,b)=>b.score-a.score||a.a.index-b.a.index),current=old&&ranked.filter(q=>q.a.e===old.e&&q.a.dir===old.dir),opposing=old&&ranked.filter(q=>q.a.e!==old.e||q.a.dir!==old.dir);
  if(current?.length&&now-old.since<5200&&(!opposing?.length||now-old.since<2300||opposing[0].score<current[0].score+2.5))choice={e:old.e,dir:old.dir,k:current[0].k,a:current[0].a};
  else{let winner=opposing?.length&&now-old.since>=5200?opposing[0]:ranked[0];choice={e:winner.a.e,dir:winner.a.dir,k:winner.k,a:winner.a};}
 }
 if(!choice){if(old&&now-old.at>1300)phases.delete(id);return null;}
 let same=old&&old.e===choice.e&&old.dir===choice.dir;
 let phase={...choice,since:same?old.since:now,at:now};phases.set(id,phase);return phase;
}

function metroPavedCurve451(A,B,id,base,a){
 const span=A.p.distanceTo(B.p),candidates=[base,bendLaneCurve(A,B,id)];
 for(let f of [.20,.32,.48,.62,.80]){let r=Math.min(42,span*f);candidates.push(new T.CubicBezierCurve3(A.p,A.p.clone().addScaledVector(A.d,r),B.p.clone().addScaledVector(B.d,-r),B.p));}
 let best=base,score=Infinity,kind=a?.g?.userData?.kind||'car',heavy=kind==='bus'||kind==='truck',w=Math.min(2.35,(a?.g?.userData?.hitW||2.22)*.84),curveWeight=heavy?34:kind==='van'?28:22;
 for(let c of candidates){let bad=0,curvature=0,prev=null;for(let i=1;i<24;i++){let t=i/24,p=c.getPoint(t),d=c.getTangent(t).setY(0).normalize(),normal=new T.Vector3(-d.z,0,d.x);for(let off of [0,-w,w]){let q=p.clone().addScaledVector(normal,off);if(!roadFootprint(q.x,q.z,q.y,.12))bad+=off===0?4:1;}if(prev)curvature+=prev.angleTo(d)**2;prev=d;}let v=bad*1000+curvature*curveWeight+c.getLength()*.02;if(v<score){score=v;best=c;}}
 return best;
}
var metroMoveCache451=new Map();
function metroMoveSamples451(a,k,id){let key=[id,a.e.a,a.e.b,a.dir,a.li,k.e.a,k.e.b,k.dir,k.li,a.g?.userData?.kind||'car'].join(':');let hit=metroMoveCache451.get(key);if(hit)return hit;
 let c=trafficJunctionCurve({...a,laneShift:null,impactOffsetX:0,impactOffsetZ:0},k,id),length=c.getLength(),n=Math.max(8,Math.ceil(length/3)),samples=[];for(let i=0;i<=n;i++){let p=c.getPointAt(i/n);samples.push({p,at:i/n});}hit={samples,length};if(metroMoveCache451.size>3500)metroMoveCache451.clear();metroMoveCache451.set(key,hit);return hit;}
var metroPavedCache454=new Map();function metroTrafficPaved454(a,k,id){if(a.e.dirt||k.e.dirt||a.e.parking||k.e.parking)return true;let key=[id,a.e.a,a.e.b,a.dir,a.li,k.e.a,k.e.b,k.dir,k.li,a.g.userData.kind].join(':');if(metroPavedCache454.has(key))return metroPavedCache454.get(key);let c=trafficJunctionCurve({...a,laneShift:null,impactOffsetX:0,impactOffsetZ:0},k,id),ok=true;for(let i=1;i<20;i++){let p=c.getPointAt(i/20);if(!roadFootprint(p.x,p.z,p.y,.3)){ok=false;break;}}if(metroPavedCache454.size>6000)metroPavedCache454.clear();metroPavedCache454.set(key,ok);return ok;}function metroMoveCompatible451(a,k,b,bk,id){if(!a||!b||!k||!bk||ringSet.has(id)||freewayRampNodes.has(id)||adj[id].length<3||a.e.high||b.e.high)return false;if(a.e===b.e&&a.dir===b.dir&&a.li===b.li||k.e===bk.e&&k.dir===bk.dir&&k.li===bk.li)return false;
 let A=metroMoveSamples451(a,k,id),B=metroMoveSamples451(b,bk,id),gap=(a.g.userData.hitW||2.22)+(b.g.userData.hitW||2.22)+1.1,from=b.curve?Math.max(0,b.u-(b.g.userData.hitL||4.73)/Math.max(1,B.length)):0;
 for(let p of A.samples)for(let q of B.samples){if(q.at<from)continue;if(Math.abs(p.p.y-q.p.y)<3&&Math.hypot(p.p.x-q.p.x,p.p.z-q.p.z)<gap)return false;}return true;
}

function directorCanEnter(a,id,k){
 if(!k)return false;let slot=trafficDirector.junctions.get(id),j=trafficJunctionSignals.get(id);
 if(directorLocalNode(id)&&!j){let phase=trafficDirector.virtual446.get(id);if(!phase)return true;if(a.e===phase.e&&a.dir===phase.dir)return true;if(phase.player)return false;return !!(phase.a&&(metroOppositeMove446(a,k,phase.a,phase.k)||metroMoveCompatible451(a,k,phase.a,phase.k,id)));}
 if(!slot)return true;
 // A provisional reservation is not a physical obstruction. Signal permission and the live geometry/exit checks in junctionAvailable still gate every entry.
 if(j&&directorLocalNode(id)&&slot.owner&&!slot.owner.curve&&!(slot.owner.signalCommit&&signalCommitted(slot.owner,slot.owner.signalCommit)))return true;
 if(directorLocalNode(id)){if(slot.owner===a||a.curve&&a.junction===nodes[id])return true;let other=slot.owner;if(j&&other&&metroMoveCompatible451(a,k,other,other.next||other.planned,id))return true;if(other&&(metroSameMove446(a,k,other)||a.e===other.e&&a.dir===other.dir&&a.li!==other.li&&k.e===(other.next||other.planned)?.e&&k.li!==(other.next||other.planned)?.li))return true;return !!(j&&other&&signalPairCompatible(j,a,other)&&!slot.exits.has(directorMergeKey(k.e,k.dir)+':'+k.li));}
 // Through lanes at motorway junctions remain independent, but two entries
 // may not claim the same outgoing lane in the same simulation tick.
 let key=directorMergeKey(k.e,k.dir)+':'+k.li,owner=slot.exits.get(key);
 return !owner||owner===a||!!(owner.curve&&metroSameMove446(a,k,owner)&&metroCurveRoom446(a,owner)>0);
}
function directorClaimExit(a,id,k){
 let slot=trafficDirector.junctions.get(id);if(!slot){slot={owner:null,exits:new Map()};trafficDirector.junctions.set(id,slot);}
 slot.exits.set(directorMergeKey(k.e,k.dir)+':'+k.li,a);
}
function planTrafficFrame(now,grid,cell){
