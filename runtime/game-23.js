 ctx.beginPath();ctx.arc(walking?68:64,24,11,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.moveTo(walking?67:64,42);ctx.lineTo(walking?58:64,76);ctx.stroke();ctx.beginPath();if(walking){ctx.moveTo(65,47);ctx.lineTo(46,61);ctx.lineTo(32,59);ctx.moveTo(65,47);ctx.lineTo(80,59);ctx.lineTo(92,44);ctx.moveTo(58,76);ctx.lineTo(39,94);ctx.lineTo(30,111);ctx.moveTo(58,76);ctx.lineTo(76,92);ctx.lineTo(95,108);}else{ctx.moveTo(64,44);ctx.lineTo(45,75);ctx.moveTo(64,44);ctx.lineTo(83,75);ctx.moveTo(64,76);ctx.lineTo(53,110);ctx.moveTo(64,76);ctx.lineTo(75,110);}ctx.stroke();let tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;return tex;
}
const pedIcons=[pedestrianIcon(false,false),pedestrianIcon(false,true),pedestrianIcon(true,false),pedestrianIcon(true,true)];
const pedestrians=[];for(const j of signals)for(const a of j.heads){
 const g=a.g;g.updateMatrixWorld(true);let crossing=a.crossCenter?g.worldToLocal(a.crossCenter.clone()):new T.Vector3(0,0,a.w/2+2),cz=crossing.z;
 let red=new T.MeshBasicMaterial({map:pedIcons[1],toneMapped:false}),green=new T.MeshBasicMaterial({map:pedIcons[2],toneMapped:false});
 for(let side of [-1,1]){let px=side*(a.w/2+1.35),pole=new T.Group();pole.position.set(px,crossing.y,cz);pole.rotation.y=-side*Math.PI/2;g.add(pole);
  cyl(.10,2.95,0x67757b,0,1.475,0,pole);box(.35,.16,.35,0x879193,0,.08,0,pole);box(.56,1.03,.24,0x202a30,0,3.02,0,pole);
  for(let [mat,yy] of [[red,3.27],[green,2.78]]){let face=new T.Mesh(new T.PlaneGeometry(.41,.41),mat);face.position.set(0,yy,.132);pole.add(face);box(.47,.045,.19,0x20262c,0,yy+.24,.17,pole);}
  box(.17,.23,.11,0x626d73,0,1.15,.105,pole);box(.085,.075,.025,0xd8bd64,0,1.15,.17,pole);
 }
 let model=crossingActor(g,pedestrians.length),person=model.actor;person.visible=false;person.position.set(-a.w/2-1.35,.29,cz);pedestrians.push({a,person,red,green,legs:model.legs,arms:model.arms,body:model.body,t:0,dir:1,cz});a.pedestrian=pedestrians.at(-1);
}
// Give the player's incoming lane priority, not an arbitrary nearby signal.
function playerSignalRequest(j){return signalRequestAt(j,x,y,z,h);}function signalRequestAt(j,x,y,z,h){if(Math.abs(j.p.y-y)>9||Math.hypot(j.p.x-x,j.p.z-z)>100)return -1;let best=-1,score=Infinity,fx=-Math.sin(h),fz=-Math.cos(h);for(let i=0;i<j.heads.length;i++){let a=j.heads[i],d=a.d,dx=x-j.p.x,dz=z-j.p.z,along=dx*d.x+dz*d.z,side=dx*d.z-dz*d.x;if(along<a.reach-7||along>95||along>a.e.len+2||side<-.7||side>a.w/2+1.2||fx*d.x+fz*d.z>-.35)continue;let cost=Math.abs(side)+along*.03;if(cost<score){score=cost;best=i;}}return best;}
function signalDemand(counts,waiting,priority){return counts.map((n,i)=>n*2.8+Math.min(80,waiting[i]||0)*.22+(i===priority?2.5:0));}
function signalLampOn(state,index){return state===3?index===0||index===1:index===state;}
// Protected movement phases. A vehicle phase never shares a crossing on an
// incoming OR outgoing road with pedestrians. Opposite straight movements may overlap.
function buildSignalPlans(j){
 if(j.plans)return j.plans;
 let plans=[],n=j.heads.length,arms=outgoing(j.id,true).filter(k=>!k.e.dirt&&!k.e.parking);
 // A circular green applies to every legal exit from that approach. Do not display
 // a green for one turn while refusing the first queued vehicle's other turn.
 for(let i=0;i<n;i++){let h=j.heads[i],exits=[...new Set(arms.filter(k=>k.e!==h.e).map(k=>k.e))];if(!exits.length&&arms.some(k=>k.e===h.e))exits=[h.e];if(!exits.length)continue;plans.push({moves:[{i,turn:null,exits}],ped:[],duration:0});}
 // Pedestrians get a separate non-conflicting phase rather than being omitted.
 let ped=j.heads.map((h,i)=>h.noCrossing?-1:i).filter(i=>i>=0);if(ped.length)plans.push({moves:[],ped,duration:Math.max(...ped.map(i=>(j.heads[i].w+2.7)/2)),pedOnly:true});
 j.plans=plans;return plans;
}
function activeSignalPlan(j){let p=buildSignalPlans(j);if(!Number.isInteger(j.planIndex)||!p[j.planIndex])j.planIndex=Math.max(0,p.findIndex(a=>a.moves.some(m=>m.i===j.active)));return p[j.planIndex];}
function signalPlanMove(j,head){return activeSignalPlan(j)?.moves.find(m=>j.heads[m.i]===head);}
function signalMoveAllowed(a,head,plan=a.planned||a.next){let m=signalPlanMove(head.junction,head);return !!(m&&plan&&m.exits.includes(plan.e));}
function signalPairCompatible(j,a,b){if(!j)return false;let p=activeSignalPlan(j);if(p?.moves.length!==2)return false;let x=p.moves.find(m=>j.heads[m.i].e===a.e),y=p.moves.find(m=>j.heads[m.i].e===b.e);return !!(x&&y&&x!==y&&x.exits.includes((a.planned||a.next)?.e)&&y.exits.includes((b.planned||b.next)?.e));}
function crossingWindows(j){let p=activeSignalPlan(j);if(!p||!['green','yellow','clear'].includes(j.mode))return [];let elapsed=j.pedElapsed||0;return p.ped.map(i=>{let a=j.heads[i],duration=(a.w+2.7)/2,progress=Math.max(0,Math.min(1,elapsed/Math.max(1,duration)));return {a,duration,progress,green:j.mode==='green',crossing:progress<1};}).filter(v=>v.green||v.crossing);}
function greenWaveBonus(j,plan){let sum=0;for(let m of plan.moves){let h=j.heads[m.i],e=h.e;if(!e||e.high||e.dirt||e.parking||e.len<55||e.len>650)continue;let upstream=trafficJunctionSignals.get(e.a===j.id?e.b:e.a);if(!upstream||upstream===j||upstream.mode!=='green')continue;let p=activeSignalPlan(upstream);if(p?.moves.some(q=>q.exits.includes(e))){let travel=e.len/Math.max(5,npcRoadSpeed(e)*.8);if(upstream.elapsed>=Math.max(0,travel-13)&&upstream.elapsed<=travel+12)sum+=Math.min(6,2+(j.queueCounts?.[m.i]||0)*.6);}}return sum;}
function advanceSignal(j,dt,counts,occupied,priority){
 const n=j.heads.length;if(!n)return;dt=Math.max(0,Math.min(.2,Number.isFinite(dt)?dt:0));let plans=buildSignalPlans(j),p=activeSignalPlan(j);if(!p)return;
 if(!['green','yellow','clear','prepare'].includes(j.mode)){j.mode='clear';j.elapsed=0;}
 j.elapsed=(Number.isFinite(j.elapsed)?j.elapsed:0)+dt;
 if(!Number.isFinite(j.pedElapsed))j.pedElapsed=0;if(j.mode!=='prepare')j.pedElapsed+=dt;
 if(j.phaseWait?.length!==plans.length||j.phaseWait.some(v=>!Number.isFinite(v)))j.phaseWait=plans.map(()=>0);
 if(j.waiting?.length!==n)j.waiting=Array(n).fill(0);
 let demand=(j.movementDemand||plans.map(q=>q.moves.reduce((s,m)=>s+(counts[m.i]||0),0))).map((d,i)=>plans[i].pedOnly?Math.max(.4,(j.phaseWait?.[i]||0)/32):d);
 for(let i=0;i<plans.length;i++)j.phaseWait[i]=i===j.planIndex&&j.mode==='green'?0:Math.min(300,j.phaseWait[i]+dt);
 for(let i=0;i<n;i++)j.waiting[i]=j.mode==='green'&&p.moves.some(m=>m.i===i)||!(counts[i]>0||i===priority)?0:Math.min(300,j.waiting[i]+dt);
 function pick(){let all=plans.map((_,i)=>i).filter(i=>i!==j.planIndex);if(!all.length)return j.planIndex;let oldest=all.reduce((a,i)=>j.phaseWait[i]>j.phaseWait[a]?i:a,all[0]);let overdue=all.filter(i=>demand[i]>.05&&j.phaseWait[i]>=38);if(overdue.length)return overdue.reduce((a,i)=>j.phaseWait[i]>j.phaseWait[a]?i:a,overdue[0]);if(j.phaseWait[oldest]>=60)return oldest;
 let requested=all.filter(i=>demand[i]>.05);if(!requested.length)return oldest;
 let score=i=>demand[i]*3.6+greenWaveBonus(j,plans[i])+j.phaseWait[i]*.30+(plans[i].moves.some(m=>m.i===priority)?1.5:0)+(plans[i].moves.length===2?1.5:0);
 return requested.reduce((a,i)=>score(i)>score(a)?i:a,requested[0]);}
 if(j.mode==='green'){
  let d=demand[j.planIndex]||0,others=plans.some((_,i)=>i!==j.planIndex&&(demand[i]>.05||j.phaseWait[i]>=65));j.emptyFor=d<.1?(j.emptyFor||0)+dt:0;
  let min=Math.max(7,p.duration+.5),queue=p.moves.reduce((n,m)=>n+(j.queueCounts?.[m.i]||0),0),max=Math.max(min,Math.min(48,8+d*1.65+Math.min(18,queue*1.8)+greenWaveBonus(j,p)));if(others&&plans.some((_,i)=>i!==j.planIndex&&demand[i]>.05&&j.phaseWait[i]>32))max=Math.min(max,Math.max(min,16));j.dashGreenRemaining=plans.length>1?Math.max(0,max-j.elapsed):-1;
  if(j.elapsed>=min&&(j.elapsed>=max||others&&j.emptyFor>=.8||j.stalledBlocker&&others)){if(plans.length>1){j.mode='yellow';j.elapsed=0;}else{j.elapsed=0;j.pedElapsed=0;j.emptyFor=0;}}
 }else if(j.mode==='yellow'&&j.elapsed>=3){j.mode='clear';j.elapsed=0;}
 else if(j.mode==='clear'&&j.elapsed>=1&&!occupied&&(j.pedElapsed||0)>=p.duration){j.planIndex=pick();j.active=plans[j.planIndex].moves[0]?.i??j.active??0;j.mode='prepare';j.elapsed=0;j.pedElapsed=0;}
 else if(j.mode==='prepare'&&j.elapsed>=1&&!occupied){j.mode='green';j.elapsed=0;j.pedElapsed=0;j.round=(j.round||0)+1;j.phaseWait[j.planIndex]=0;j.emptyFor=0;}
}
// Keep the front bumper just behind the painted stop line, closer to the crossing.
function signalStopT(a,head){
 let length=Math.hypot(a.e.q.x-a.e.p.x,a.e.q.z-a.e.p.z)||a.e.len;
 let id=a.dir===1?a.e.b:a.e.a,cut=1-Math.min(.4,mouth(a.e,id)/a.e.len),front=a.g.userData.hitL||4.5,p=head.crossCenter||nodes[id],origin=nodes[id],reach=Math.max(0,(p.x-origin.x)*head.d.x+(p.z-origin.z)*head.d.z);
 return Math.max(0,Math.min(cut-.003,1-(reach+(head.stopOffset??5.0)+.05+front)/length));
}
function redOverrunNeedsRecovery(a,head){return !a.curve&&!a.recovery&&a.g?.parent&&a.e===head.e&&signalMustStop(a,head)&&!signalCommitted(a,head)&&(a.t-signalStopT(a,head))*a.e.len>.20;}
function signalFrontPastLine(a,head){let l=Math.hypot(a.e.q.x-a.e.p.x,a.e.q.z-a.e.p.z)||a.e.len;return (1-a.t)*l-(a.g.userData.hitL||4.5)<head.reach+(head.stopOffset??5.0)-.4;}
function signalCommitted(a,head){return a.signalCommit===head&&signalFrontPastLine(a,head);}
function signalSpawnLimit(e,dir,g){let id=dir===1?e.b:e.a,head=signals.find(j=>j.id===id)?.heads.find(h=>h.e===e);return head?signalStopT({e,dir,g},head):1;}
function signalMustStop(a,head){
 if(specialSignalException(a,head))return false;
 if(head.state===2)return !signalMoveAllowed(a,head,a.planned||a.next||plannedTrafficMove(a,head.junction.id));
 // Only a vehicle which crossed its stop line on green may finish clearing
 // that same junction during its own yellow/all-red clearance.
 let j=head.junction;
 return !(signalCommitted(a,head)&&j&&!!signalPlanMove(j,head)&&(j.mode==='yellow'||j.mode==='clear'));
}
// Green never imposes a mandatory stop at the zebra crossing. A separate
// clearance check preserves yielding to an occupied intersection or exit.
function signalApproachHold(a,head,blocked){
 if(!head||signalCommitted(a,head))return false;
 if(signalMustStop(a,head))return true;
 // Green is not a stop sign. Yield only near the intersection for a real obstruction.
 let cut=1-Math.min(.4,mouth(a.e,a.dir===1?a.e.b:a.e.a)/a.e.len);return !!(blocked&&(cut-a.t)*a.e.len<Math.max(22,a.v*1.15));
}
// An actual blockage under green is a yield condition, not a red-light stop.
function signalHoldPoint(a,head){
 if(signalMustStop(a,head))return signalStopT(a,head);
 let length=Math.hypot(a.e.q.x-a.e.p.x,a.e.q.z-a.e.p.z)||a.e.len,id=a.dir===1?a.e.b:a.e.a,cut=1-Math.min(.4,mouth(a.e,id)/a.e.len),front=a.g.userData.hitL||4.5;
 return Math.min(signalStopT(a,head),Math.max(0,cut-(front+2.5)/length));
}
function signalConstrainedT(a,head,next){
 if(!head||!signalMustStop(a,head))return next;
 return Math.min(next,Math.max(a.t,signalStopT(a,head)));
}
function noteSignalPass(a,head){if(head&&head.state===2&&signalMoveAllowed(a,head)&&signalFrontPastLine(a,head))a.signalCommit=head;}
function signalVehicleWeight(kind,waiting=false,front=true){
 let base=kind==='bus'?3.0:kind==='truck'?2.4:kind==='van'?1.35:1;
 return base*(waiting?1.45:1)*(front?1:.55);
}
let signalClock=null;function smartSignals(dt,now){
 dt=Math.max(.001,Math.min(.12,dt));signalClock=now;
 let approachTraffic=new Map(),curveTraffic=new Map(),exitQueues444=new Map();
 for(let a of ai){if(!a.curve&&a.t*a.e.len<Math.min(85,a.e.len*.65)&&a.v<3){let q=exitQueues444.get(a.e);if(!q)exitQueues444.set(a.e,q={1:0,'-1':0});q[a.dir]++;}if(a.curve){if(a.junction){if(!curveTraffic.has(a.junction))curveTraffic.set(a.junction,[]);curveTraffic.get(a.junction).push(a);}continue;}let id=a.dir===1?a.e.b:a.e.a;if(!approachTraffic.has(id))approachTraffic.set(id,[]);approachTraffic.get(id).push(a);}
 for(let j of signals){if(j.recovery)tickJunctionRecovery(j.recovery,dt,now);let approach=approachTraffic.get(j.id)||EMPTY_CELL,curves=curveTraffic.get(j.p)||EMPTY_CELL;
 let counts=j.heads.map(h=>approach.reduce((n,a)=>n+(a.e===h.e&&!(a.dwellUntil>now)&&(1-a.t)*a.e.len<180?signalVehicleWeight(a.g.userData.kind,a.v<2):0),0));j.queueCounts=j.heads.map(h=>approach.filter(a=>a.e===h.e&&!(a.dwellUntil>now)&&(1-a.t)*a.e.len<180&&a.v<3).length);
 let committed=approach.filter(a=>j.heads.some(h=>a.e===h.e&&signalCommitted(a,h))),overrun=approach.filter(a=>j.heads.some(h=>redOverrunNeedsRecovery(a,h)||a.recovery?.redOverrun&&a.recovery.lead===a)),blockers=[...new Set([...curves,...committed,...overrun])].filter(a=>a.g?.parent);j.approachOccupied=committed.length>0||!!j.recovery;
 // A stale commitment must not survive a completed junction traversal.
 for(let a of committed){if(a.signalCommit?.junction!==j||a.curve||!signalFrontPastLine(a,a.signalCommit))a.signalCommit=null;}
 j.stalledBlocker=false;
 // Correct red-line overruns right away. Move the rear-most queued NPC first,
 // then work forward, keeping each vehicle at least 2.4m clear of the next.
 if(!j.recovery){
  let offenders=overrun.filter(a=>!a.recovery&&!a.curve&&!(a.dwellUntil>now)).sort((a,b)=>b.t-a.t);
  for(let a of offenders){if(startJunctionRecovery(j,a,now,true))break;}
 }
 // Do not recycle a red-line offender or any NPC actively making space for it.
 // Only recycle unrelated stationary NPC blockers after normal recovery has had time to work.
 for(let a of blockers){if(overrun.includes(a)||a.recovery?.redOverrun)continue;let p=a.g.position,w=a.signalDeadlock;if(!w||w.j!==j.id||Math.hypot(p.x-w.x,p.z-w.z)>1.1){a.signalDeadlock={j:j.id,x:p.x,z:p.z,at:now};continue;}if(now-w.at>=14000&&Math.abs(a.v)<.4&&(j.mode==='yellow'||j.mode==='clear'||j.mode==='prepare'||j.mode==='pedClear')){if(j.recovery)finishJunctionRecovery(j.recovery);let index=ai.indexOf(a);if(index>=0){a.signalCommit=null;a.signalDeadlock=null;recycleTrafficAt(index,now);}}}
 for(let a of blockers){if(a.recovery||overrun.includes(a)||!a.g.parent)continue;let p=a.g.position;if(!a.signalClearWatch||a.signalClearWatch.j!==j.id||Math.hypot(p.x-a.signalClearWatch.x,p.z-a.signalClearWatch.z)>1.2){a.signalClearWatch={j:j.id,x:p.x,z:p.z,at:now};continue;}
 if(now-a.signalClearWatch.at>=3500&&a.v<.35){j.stalledBlocker=true;if(j.mode==='clear'||j.mode==='prepare'||j.mode==='yellow'&&j.elapsed>=3||overrun.includes(a)||a.signalCommit&&!signalPlanMove(j,a.signalCommit)){if(!j.recovery&&startJunctionRecovery(j,a,now)&&j.mode==='green'){j.mode='yellow';j.elapsed=0;}}}}
 // Hold all conflicting phases red until the intersection is really empty.
 // All-red watchdog: clear an irrecoverably stopped NPC, never skip clearance.
  let clearing=j.mode==='clear'||j.mode==='prepare';
  if(!clearing)j.allRedSince=null;else if(j.allRedSince==null)j.allRedSince=now;
  if(clearing&&now-j.allRedSince>9000){
   let stalled=[];
   for(let a of blockers){if(!a.g.parent||!ai.includes(a))continue;let p=a.g.position,w=a.allRedWatch;if(!w||w.j!==j.id||Math.hypot(p.x-w.x,p.z-w.z)>.65){a.allRedWatch={j:j.id,x:p.x,z:p.z,at:now};continue;}if(Math.abs(a.v)<.45&&now-w.at>5500)stalled.push(a);}
   if(j.recovery&&now-j.recovery.lastMove>5500){let lead=j.recovery.lead;finishJunctionRecovery(j.recovery);if(lead?.g?.parent&&Math.abs(lead.v)<.45&&blockers.includes(lead)&&!stalled.includes(lead))stalled.push(lead);}
   for(let a of stalled){if(a.recovery)finishJunctionRecovery(a.recovery);let index=ai.indexOf(a);if(index<0)continue;a.signalCommit=null;a.signalDeadlock=null;a.allRedWatch=null;recycleTrafficAt(index,now);}
  }else for(let a of blockers)a.allRedWatch=null;
  let occupied=!!j.recovery||blockers.some(a=>a.g.parent&&ai.includes(a)&&(a.curve||overrun.includes(a)||j.heads.some(h=>a.e===h.e&&signalCommitted(a,h))));
 j.approachOccupied=committed.some(a=>a.g?.parent)||!!j.recovery;j.walkDuration=Math.max(14,...j.heads.map(h=>4+(h.w+2.7)/2));
 let request=playerSignalRequest(j);if(request>=0)counts[request]+=1.5;let busRequests=j.heads.map(h=>approach.reduce((n,a)=>{let distance=(1-a.t)*a.e.len;if(a.e!==h.e||a.g.userData.kind!=='bus'||distance>115||a.dwellUntil>now)return n;return n+(distance<65?1.5:1);},0));if(busMode&&request>=0)busRequests[request]+=1.5;let priority=-1;for(let i=0;i<busRequests.length;i++){if(busRequests[i]>0&&(priority<0||busRequests[i]>busRequests[priority]))priority=i;counts[i]+=Math.min(5,busRequests[i]*2.5);}if(priority>=0)request=priority;j.busPriority=priority;for(const peer of peers.values()){if(now-peer.last>2500)continue;let k=signalRequestAt(j,peer.pos.x,peer.pos.y,peer.pos.z,peer.h);if(k>=0)counts[k]+=1.5;}
 // Use actual queued destinations, not just the number of vehicles on each road.
 let plans=buildSignalPlans(j),front=new Map(),queued=[];for(let a of approach){if(a.curve||a.dwellUntil>now||(1-a.t)*a.e.len>180)continue;let key=a.e.a+':'+a.e.b+':'+a.dir+':'+a.li,old=front.get(key);if(!old||a.t>old.t)front.set(key,a);let k=plannedTrafficMove(a,j.id);if(k)queued.push({a,k,key});}
 j.movementDemand=plans.map(p=>p.moves.reduce((sum,m)=>{let head=j.heads[m.i],weight=0;for(let {a,k,key} of queued){if(a.e!==head.e||!m.exits.includes(k.e))continue;let proximity=(1-a.t)*a.e.len<65?1.35:(1-a.t)*a.e.len<120?1:.60;let first=front.get(key)===a;let downstream=exitQueues444.get(k.e)?.[k.dir]||0,capacity=Math.max(2,Math.floor(Math.min(85,k.e.len*.65)/9)*(k.e.lanes||1)),space=Math.max(.12,1-downstream/capacity);weight+=signalVehicleWeight(a.g.userData.kind,a.v<3,first)*proximity*space;}if(m.i===request){weight+=busMode?2.8:1.2;}return sum+weight;},0));
 advanceSignal(j,dt,counts,occupied,request);syncCitySignal(j);
 }
}
const sidewalkWalkers=[],cityPedTargets=new Map(),walkableRoads=edges.filter(e=>!e.high&&!e.ramp&&!e.bridge&&!e.dirt&&!e.parking&&!e.oneWay&&e.len>65);
let lastWalkAssign=-Infinity,lastWalkTick=0;
function sidewalkPoint(e,t,side){return walkEdge(e,t,side,Math.min(1.4,walkWidth(e)*.55));}
function metroPedSlot489(id,generation=0){
 if(!walkableRoads.length)return {id,generation,e:null,lo:0,hi:1,t:.5,side:id%2?1:-1,goal:null,waitUntil:0,actor:null,injured489:false};
 let e=walkableRoads[Math.floor(metroHash(id+generation*379,489)*walkableRoads.length)],lo=(mouth(e,e.a)+4)/e.len,hi=1-(mouth(e,e.b)+4)/e.len;
 if(hi-lo<.12){lo=.1;hi=.9;}
 let u=.10+metroHash(id+13+generation*71,490)*.80;
 return {id,generation,e,lo,hi,t:lo+(hi-lo)*u,side:metroHash(id+91+generation*31,491)<.5?-1:1,goal:null,waitUntil:0,actor:null,injured489:false};
}
const cityPedPopulation489=Array.from({length:500},(_,i)=>metroPedSlot489(i));
function citySetPedGoal(w,i,now){let a=cityActivity(),options=(cityPedTargets.get(w.e)||[]).filter(q=>q.side===w.side&&q.t>=w.lo&&q.t<=w.hi&&(q.kind==='market'&&metroMarketOpen449()||q.kind==='bus'||q.kind==='office'&&(a.morning||a.evening)||q.kind==='retail'&&cityShopOpen(q.parcel,a.hour)||q.kind==='home'&&a.evening)&&Math.abs(q.t-w.t)>.06);let target=options.length?options[(i+Math.floor(now/10000))%options.length]:null;w.goal=target?target.t:(w.t>(w.lo+w.hi)/2?w.lo:w.hi);w.purpose=target?.kind||'walk';w.destination449=target?.parcel?.name||target?.kind||'walk';w.wait449=target?.kind==='market'?22000:target?.kind==='retail'?14000:target?.kind==='office'?17000:target?.kind==='home'?19000:3500;}
function tickSidewalks(now){
 let elapsed=lastWalkTick?Math.min(.35,(now-lastWalkTick)/1000):.18;lastWalkTick=now;
 let activity=cityActivity(),cap=perfFrameAverage>30?14:activity.night?12:32;
 if(now-lastWalkAssign>1600){
  lastWalkAssign=now;
  let candidates=cityPedPopulation489.filter(p=>p.e&&!p.injured489&&!p.actor?.userData?.metroPedInjured489).map(pop=>{let p=sidewalkPoint(pop.e,pop.t,pop.side);return {pop,distance:Math.hypot(p.x-x,p.z-z)};}).filter(q=>q.distance<perfPedRange+95).sort((a,b)=>a.distance-b.distance).slice(0,cap);
  let free=sidewalkWalkers.filter(w=>!w.injured489);
  for(let i=0;i<candidates.length;i++){
   let pop=candidates[i].pop,w=free[i];
   if(!w){w={actor:humanRig(scene,100+sidewalkWalkers.length).actor,e:null,t:.5,side:1,dir:1,population489:null};sidewalkWalkers.push(w);free.push(w);}
   if(w.population489!==pop){
    if(w.population489)w.population489.actor=null;
    let actor=w.actor;Object.assign(w,{e:pop.e,lo:pop.lo,hi:pop.hi,t:pop.t,goal:pop.goal,waitUntil:pop.waitUntil||0,side:pop.side,dir:1,injured489:false,actor,population489:pop});
    pop.actor=actor;
   }
  }
  for(let i=candidates.length;i<free.length;i++){let w=free[i];if(w.population489)w.population489.actor=null;w.population489=null;w.e=null;w.actor.visible=false;}
 }
 for(let [i,w] of sidewalkWalkers.entries()){
  if(w.injured489){animateHuman(w.actor,now,false,w.actor.id*.31);continue;}
  if(!w.e){w.actor.visible=false;continue;}
  let e=w.e,moving=now>=(w.waitUntil||0);
  if(moving){if(w.goal==null)citySetPedGoal(w,i,now);let step=elapsed*(1.4+(w.actor.id%4)*.19)/e.len,diff=w.goal-w.t;w.dir=Math.sign(diff)||w.dir;w.t+=Math.sign(diff)*Math.min(Math.abs(diff),step);if(Math.abs(w.goal-w.t)<.0001){w.waitUntil=now+(w.wait449||3500)+(i%5)*1200;w.goal=null;moving=false;}}
  let p=sidewalkPoint(e,w.t,w.side);w.actor.visible=Math.hypot(p.x-x,p.z-z)<perfPedRange;if(!w.actor.visible)continue;
  w.actor.position.set(p.x,p.y+.29,p.z);w.actor.rotation.y=Math.atan2((e.p.x-e.q.x)*w.dir,(e.p.z-e.q.z)*w.dir);animateHuman(w.actor,now,moving,w.actor.id*.31);
  if(w.population489){let pop=w.population489;pop.e=w.e;pop.t=w.t;pop.goal=w.goal;pop.waitUntil=w.waitUntil;}
 }
}
function pedTick(now,dt){
 for(let i=0;i<pedestrians.length;i++){let p=pedestrians[i];if(p.injured489){p.person.visible=true;continue;}if(p.evacuated489){p.person.visible=false;continue;}let h=p.a,walk=h.walk,near=Math.hypot(h.g.position.x-x,h.g.position.z-z)<perfPedRange;
 if(p.lastWalk!==walk){p.lastWalk=walk;p.red.map=pedIcons[walk?0:1];p.green.map=pedIcons[walk?3:2];}
 if(p.round!==h.round){p.round=h.round;p.evacuated489=false;let hash=Math.abs(Math.sin((h.round+1)*127.1+(i+1)*311.7)*43758.5453)%1;p.dir=hash<.5?1:-1;p.active=true;}
 let f=h.walkProgress||0;p.person.visible=near&&!!h.pedCrossing;if(!p.person.visible)continue;p.person.position.x=(p.dir===1?f-.5:.5-f)*(h.w+2.7);let wp=h.g.localToWorld(new T.Vector3(p.person.position.x,0,p.cz));p.person.position.y=surfaceY(wp.x,wp.z,h.e)-h.g.position.y+.19;p.person.position.z=p.cz;p.person.rotation.y=p.dir===1?-Math.PI/2:Math.PI/2;animateHuman(p.person,now,true,i*.41);
 }
 tickSidewalks(now);for(let g of waiting.children)if(Math.hypot(g.position.x-x,g.position.z-z)<perfPedRange)animateHuman(g,now,false,g.id);for(let g of busWaiting.children)if(Math.hypot(g.position.x-x,g.position.z-z)<perfPedRange)animateHuman(g,now,!!busAnimation,g.id);
}
await boot('Adding street details…');
const streetDetailChunks=[];
function addStreetDetails(){
 let data=new Map(),unit=new T.BoxGeometry(1,1,1),poleGeo=new T.CylinderGeometry(.5,.5,1,8),dummy=new T.Object3D();
 function part(pos,w,h,d,color,geo=unit,angle=0){let key=Math.floor(pos.x/256)+':'+Math.floor(pos.z/256)+':'+color+':'+geo.uuid;if(!data.has(key))data.set(key,{geo,color,items:[]});dummy.position.copy(pos);dummy.scale.set(w,h,d);dummy.rotation.set(0,angle,0);dummy.updateMatrix();data.get(key).items.push(dummy.matrix.clone());}
 for(let [i,e] of edges.entries()){if(!taxiStreet(e)||i%2)continue;let len=flat(e.p,e.q),lo=(mouth(e,e.a)+12)/len,hi=1-(mouth(e,e.b)+12)/len;if(hi<lo)continue;
  for(let side of [-1,1]){let t=(lo+hi)/2,pp=walkEdge(e,t,side,2.18);if(inGoldenRiver(pp.x,pp.z)||roadFootprint(pp.x,pp.z,pp.y,0)||obs.some(o=>Math.abs(o.x-pp.x)<o.w/2+1&&Math.abs(o.z-pp.z)<o.d/2+1)||transitStops.some(b=>Math.hypot(b.p.x-pp.x,b.p.z-pp.z)<20))continue;
   let d=e.q.clone().sub(e.p).setY(0).normalize(),angle=Math.atan2(d.x,d.z),at=(u,h)=>pp.clone().addScaledVector(d,u).add(new T.Vector3(0,h+.29,0));
   if(i%6===0){part(at(0,.45),.45,.9,.48,0x68797b);part(at(0,.94),.49,.12,.52,0x34454c);if(i%12===0){let p=at(2.5,0);p.y-=.15;part(p.clone().add(new T.Vector3(0,.35,0)),.37,.70,.37,0xbfa04f,poleGeo);part(p.clone().add(new T.Vector3(0,.73,0)),.46,.14,.46,0xd2b464,poleGeo);part(p.clone().add(new T.Vector3(0,.46,0)),.62,.17,.18,0xbfa04f,unit,angle);}}
   else if(i%6===2){part(at(0,.46),.52,.13,2.0,0x8b7561,unit,angle);let normal=new T.Vector3(-d.z,0,d.x).multiplyScalar(side);part(at(0,.85).addScaledVector(normal,.23),.10,.43,2.0,0x8b7561,unit,angle);for(let u of [-.7,.7]){part(at(u,.24),.12,.48,.15,0x535f61,unit,angle);part(at(u,.72).addScaledVector(normal,.23),.08,.63,.10,0x535f61,unit,angle);}}
   else {for(let u of [-.75,.75]){part(at(u,.42),.20,.84,.20,0x6f7a7b,poleGeo);part(at(u,.72),.21,.09,.21,0xe8e0c5,poleGeo);}}
  }
 }
 for(let {geo,color,items} of data.values()){let mesh=new T.InstancedMesh(geo,M(color),items.length);for(let i=0;i<items.length;i++)mesh.setMatrixAt(i,items[i]);mesh.computeBoundingSphere();mesh.matrixAutoUpdate=false;scene.add(mesh);streetDetailChunks.push(mesh);}
}
await boot('Starting game…');
window.metroBootCheckpoint511?.(97);
await new Promise(resolve=>setTimeout(resolve,0));
await metroFinishBuildings512();
// Mission generation is deferred until the authenticated account is restored and all map systems are initialized.
// The loading overlay is dismissed only after the complete module has initialized.
// Road-detail jobs are scheduled only after core initialization.
window.metroBootCheckpoint511?.(97);

const onlinePanel=document.createElement('div');onlinePanel.id='metroOnline';onlinePanel.style.cssText='position:fixed;right:14px;top:14px;z-index:60;background:#142337;color:white;padding:10px;border-radius:10px;font:14px sans-serif';onlinePanel.innerHTML='<span id="onlineState">Connecting</span> <button id="exitOnline" style="display:none">Log out</button>';document.body.append(onlinePanel);
const welcome=document.createElement('div');welcome.id='metroWelcome';welcome.style.cssText='position:fixed;inset:0;z-index:100;display:none';welcome.hidden=true;welcome.innerHTML='<div id="metroLogin326"><section id="metroLoginHero326"><div class="metro-login-brand"><img src="/biscayne-shift-192.png" alt="" width="45" height="45"><div><strong>Biscayne Shift</strong><small>ALDER REACH · CITY DRIVING</small></div></div><div><div class="metro-login-line345" aria-hidden="true"></div><h2 id="metroLoginHeroTitle326">Your city. Your road.</h2><p id="metroLoginHeroCopy326">Explore the open world, drive a taxi or bus and build your driving career.</p></div></section><section id="metroLoginForm326"><div class="metro-login-mark347"><img src="/biscayne-shift-192.png" alt="" width="48" height="48"><div><strong>Biscayne Shift</strong><small>ALDER REACH · CITY DRIVING</small></div></div><h1 class="metro-login-heading" id="metroLoginHeading324">Welcome back</h1><p class="metro-login-subtitle" id="metroLoginSub324">Sign in to continue your driving career.</p><form id="onlineForm"><label>Username<input id="nick" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="Choose a game nickname" required minlength="3" maxlength="20"></label><label for="pass">Password</label><div class="metro-password345"><input id="pass" type="password" autocomplete="current-password" minlength="8" maxlength="72" required placeholder="At least 8 characters"><button type="button" id="metroShowPass345" aria-controls="pass" aria-pressed="false">Show</button></div><label class="metro-remember"><input id="rememberOnline" type="checkbox" checked> Remember me on this device</label><button type="submit">LOG IN &amp; PLAY</button><button type="button" id="registerOnline">CREATE ACCOUNT</button><div id="welcomeStatus" role="status" aria-live="polite"></div></form><p class="metro-login-note">Use a nickname, not your real name. Keep your password safe.</p></section></div>';document.body.append(welcome);metroApplyPreview326();
const metroPass345=document.getElementById('pass'),metroShow345=document.getElementById('metroShowPass345');
function metroPassLabel345(){const labels={en:['Show','Hide','Show password','Hide password'],he:['הצגה','הסתרה','הצגת סיסמה','הסתרת סיסמה'],es:['Mostrar','Ocultar','Mostrar contraseña','Ocultar contraseña'],fr:['Afficher','Masquer','Afficher le mot de passe','Masquer le mot de passe']},l=labels[document.documentElement.lang]||labels.en,visible=metroPass345.type==='text';metroShow345.textContent=l[visible?1:0];metroShow345.setAttribute('aria-label',l[visible?3:2]);metroShow345.setAttribute('aria-pressed',String(visible));}
metroShow345.addEventListener('click',()=>{metroPass345.type=metroPass345.type==='password'?'text':'password';metroPassLabel345();});metroPass345.addEventListener('blur',(e)=>{if(e.relatedTarget!==metroShow345&&metroPass345.type==='text'){metroPass345.type='password';metroPassLabel345();}});document.getElementById('onlineForm').addEventListener('submit',()=>{metroPass345.type='password';metroPassLabel345();},true);new MutationObserver(metroPassLabel345).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});metroPassLabel345();
const field=id=>document.getElementById(id),formOnline=field('onlineForm'),statusOnline=t=>{field('onlineState').textContent=t;field('welcomeStatus').textContent=t;};
const metroMemory335=new Map();
function metroStore335(p,method,k,v){try{return (p?localStorage:sessionStorage)[method](k,v);}catch{return null;}}
let metroRemember335=metroStore335(true,'getItem','taxi-remember')!=='no';
field('rememberOnline').checked=metroRemember335;
field('nick').value=metroRemember335?(metroStore335(true,'getItem','metro-last-nickname')||''):'';
const sessionStorageAdapter={getItem(k){try{return localStorage.getItem(k)||sessionStorage.getItem(k)||null;}catch{return metroStore335(metroRemember335,'getItem',k)||metroStore335(!metroRemember335,'getItem',k)||metroMemory335.get(k)||null;}},setItem(k,v){metroMemory335.set(k,v);metroStore335(metroRemember335,'setItem',k,v);metroStore335(!metroRemember335,'removeItem',k);},removeItem(k){metroMemory335.delete(k);metroStore335(true,'removeItem',k);metroStore335(false,'removeItem',k);}};
let metroAuthBusy335=false,metroJoining335=false,metroSigningOut335=false;
function metroLock335(message){metroFirstCourseRemove490();readyOnline=false;s=0;clearDriveInput();welcome.hidden=false;welcome.style.display='flex';document.body.classList.add('metro-entrance-open');if(message)statusOnline(message);}
function metroAuthControls335(disabled){for(let el of formOnline.querySelectorAll('button,input'))el.disabled=disabled;}

let sb,onlineUser=null,room=null,roomConnected=false,readyOnline=false,cloudBusy=false,lastCloud='',peers=new Map(),clientId=crypto.randomUUID(),alias='Driver',onlineCount=0;
// One visible connected city client runs the existing AI; the authenticated
// Realtime room distributes its full state. A new host resumes the last snapshot.
let cityHost=null,cityJoinedAt=Date.now(),cityPresenceKey='',cityLastPacket=0,cityLastSend=0,citySeq=0,cityReceivedSeq=-1,cityReceivedHost=null,cityLastSnapshot=null,cityHostChanged=0,cityHadRemote=false,citySendBusy=false;
const cityEdgeIndex=new Map(edges.map((e,i)=>[e,i])),citySignalModes=['green','yellow','clear','walk','pedClear','prepare'];
function eligibleCity(){return (!document.hidden||renderer.xr.isPresenting)&&!gameContextLost&&!planetMode&&!georgeFlight&&!richMode&&!richFlight&&!window.taxiUpdating;}
function ownsCitySimulation(){return eligibleCity()&&(!readyOnline||!roomConnected||!cityHost||cityHost===clientId||performance.now()-Math.max(cityLastPacket,cityHostChanged)>5500);}
async function advertiseCityPresence(){if(!room||!roomConnected||!readyOnline)return;let active=eligibleCity(),key=String(active);if(key===cityPresenceKey)return;cityPresenceKey=key;try{let result=await room.track({id:clientId,cityVersion:333,cityActive:active,joined:cityJoinedAt});if(result!=='ok')cityPresenceKey='';}catch{cityPresenceKey='';}}
function chooseCityHost(entries){return entries.filter(e=>e&&e.cityVersion===333&&e.cityActive===true&&typeof e.id==='string'&&Number.isFinite(e.joined)).sort((a,b)=>a.joined-b.joined||a.id.localeCompare(b.id))[0]?.id||null;}
function electCityHost(){if(!roomConnected||!room)return;let entries=Object.values(room.presenceState()).flat(),next=chooseCityHost(entries);if(next===cityHost)return;let prev=cityHost;cityHost=next;cityHostChanged=performance.now();cityReceivedSeq=-1;cityReceivedHost=null;if(next===clientId&&eligibleCity()){if(cityLastSnapshot&&prev!==clientId){applyCitySnapshot(cityLastSnapshot,true);spawnStarted=true;}cityLastSend=0;citySeq=0;signalClock=performance.now();}else if(next){cityHadRemote=true;for(const a of ai){a.netTarget=null;} } }
function packCityState(now){const round=(v,p=100)=>Math.round((Number.isFinite(v)?v:0)*p)/p;
 return {host:clientId,seq:++citySeq,topology:edges.length,vehicles:ai.slice(0,CITY_FLEET_CAP).map(a=>{let g=a.g,p=g.position,n=a.next;return [a.index,g.userData.kind==='bus'?1:g.userData.kind==='truck'?2:g.userData.kind==='van'?3:0,cityEdgeIndex.get(a.e),a.dir,round(a.t,10000),a.li||0,round(Math.max(0,a.v)),round(p.x),round(p.y),round(p.z),round(g.rotation.y,10000),round(g.rotation.x,10000),round(g.rotation.z,10000),a.braking?1:0,a.step||0,a.ringSteps||0,Math.max(0,Math.round((a.dwellUntil||0)-now)),a.servedBay?.id||0,n?cityEdgeIndex.get(n.e):-1,n?.dir||0,n?.li||0,round(n?.t||0,10000),round(a.u||0,10000),round(a.impactOffsetX||0),round(a.impactOffsetZ||0),Math.max(0,Math.round((a.incidentUntil||0)-now)),a.npcSignal||0,a.laneShift?.to??-1,round(a.laneShift?.start||0,10000),round(a.laneShift?.end||0,10000)];}),signals:signals.map(j=>[j.id,j.active,citySignalModes.indexOf(j.mode),round(j.elapsed),j.round||0,round(j.walkProgress||0,1000),round(j.walkDuration||14),round(j.sinceWalk||0),...(j.waiting||j.heads.map(()=>0)).map(v=>round(v)),j.planIndex||0,round(j.pedElapsed||0),round(j.mode==='green'?(j.dashGreenRemaining??-1):-1)]),buses:transitStops.map(b=>[b.id,Number.isFinite(b.lastBus)?Math.min(60000,Math.max(0,now-b.lastBus)):60000,...b.people.flatMap(p=>[p.actor.visible?1:0,p.start?Math.round(p.start-now):-99999,p.boardBus?ai.find(a=>a.g===p.boardBus)?.index??-1:-1])])};}
function validCityVehicle(v){return Array.isArray(v)&&v.length===30&&v.every(Number.isFinite)&&[-1,0,1,2].includes(v[26])&&Number.isInteger(v[27])&&v[27]>=-1&&v[27]<4&&v[28]>=0&&v[29]>=v[28]&&v[29]<=1&&Number.isInteger(v[0])&&v[0]>=0&&v[0]<1000000&&Number.isInteger(v[1])&&v[1]>=0&&v[1]<=3&&Number.isInteger(v[2])&&!!edges[v[2]]&&(v[3]===1||v[3]===-1)&&v[4]>=0&&v[4]<=1&&Number.isInteger(v[5])&&v[5]>=0&&v[5]<4&&v[6]>=0&&v[6]<=100&&v[7]>=-8600&&v[7]<=8600&&Math.abs(v[8])<=1200&&Math.abs(v[9])<=8100&&Math.abs(v[10])<100&&v[16]>=0&&v[16]<=10000&&v[22]>=0&&v[22]<=1&&(v[18]===-1||Number.isInteger(v[18])&&!!edges[v[18]]&&(v[19]===1||v[19]===-1));}
function applyCitySnapshot(p,promote=false){let now=performance.now(),old=new Map(ai.map(a=>[a.index,a])),updated=[],ids=new Set();for(let v of p.vehicles){if(!validCityVehicle(v)||ids.has(v[0]))continue;ids.add(v[0]);let [id,type,ei,dir,t,li,speed,xx,yy,zz,heading,rx,rz,braking,step,ringSteps,dwell,served,ni,nd,nl,nt,u,ox,oz,incidentMs,npcSignal,shiftTo,shiftStart,shiftEnd]=v,a=old.get(id),kind=['car','bus','truck','van'][type];if(a&&(a.g.userData.kind||'car')!==kind){scene.remove(a.g);a=null;}if(!a){let g=trafficCar(id,kind);g.position.set(xx,yy,zz);g.rotation.set(rx,heading,rz,'YXZ');a={g,index:id};}
  let e=edges[ei],sample={x:xx,y:yy,z:zz,h:heading,rx,rz,at:now,bus:kind==='bus'};if(!a.netSamples||promote||Math.hypot(xx-a.netSamples.at(-1).x,zz-a.netSamples.at(-1).z)>35)a.netSamples=[sample];else{a.netSamples.push(sample);if(a.netSamples.length>5)a.netSamples.shift();}Object.assign(a,{e,dir,t,li,v:speed,braking:!!braking,npcSignal,laneShift:shiftTo>=0&&shiftTo<(e.lanes||1)&&shiftEnd>shiftStart?{to:shiftTo,start:shiftStart,end:shiftEnd}:null,step,ringSteps,dwellUntil:dwell?now+Math.min(BUS_STOP_MS,dwell):0,servedBay:transitStops.find(b=>b.id===served)||null,impactOffsetX:ox,impactOffsetZ:oz,incidentUntil:incidentMs>0?now+Math.min(30000,incidentMs):0,netTarget:{x:xx,y:yy,z:zz,h:heading,rx,rz},netAt:now});
  if(promote){a.g.position.set(xx,yy,zz);a.g.rotation.set(rx,heading,rz,'YXZ');a.curve=null;a.next=null;a.junction=null;a.planned=null;a.impactRemaining=0;a.impactCooldown=0;a.stopSince=now;a.stopAnchor=a.g.position.clone();if(ni>=0){let next=edges[ni],jid=dir===1?e.b:e.a;if(next.a===jid||next.b===jid){a.next={e:next,dir:nd,li:nl,t:nt};a.junction=nodes[jid];a.curve=trafficJunctionCurve(a,a.next,jid);a.clen=a.curve.getLength();a.u=u;}}}else{a.curve=null;a.next=null;a.junction=null;}
  updated.push(a);
 }let updatedSet=new Set(updated);for(let a of ai)if(!updatedSet.has(a))scene.remove(a.g);ai=updated;spawnStarted=true;if(promote){recycledTraffic=[];busSerial=Math.max(800,...ai.filter(a=>a.g.userData.kind==='bus'&&a.index<9000).map(a=>a.index+1));}
 let signalMap=new Map(signals.map(j=>[j.id,j]));for(let v of p.signals){if(!Array.isArray(v)||v.length<8||!v.every(Number.isFinite))continue;let j=signalMap.get(v[0]);if(!j||!citySignalModes[v[2]]||!Number.isInteger(v[1])||v[1]<0||v[1]>=j.heads.length)continue;Object.assign(j,{active:v[1],mode:citySignalModes[v[2]],elapsed:Math.max(0,Math.min(120,v[3])),round:v[4],walkProgress:Math.max(0,Math.min(1,v[5])),walkDuration:Math.max(12,Math.min(60,v[6])),sinceWalk:Math.max(0,Math.min(120,v[7])),waiting:j.heads.map((_,i)=>Math.max(0,Math.min(120,v[8+i]||0))),planIndex:Math.max(0,Math.floor(v[8+j.heads.length]||0)),pedElapsed:Math.max(0,v[9+j.heads.length]||0),dashGreenRemaining:Number.isFinite(v[10+j.heads.length])?v[10+j.heads.length]:-1});syncCitySignal(j);}
 if(Array.isArray(p.buses))for(let v of p.buses){if(!Array.isArray(v)||!v.every(Number.isFinite))continue;let b=transitStops.find(b=>b.id===v[0]);if(!b)continue;b.lastBus=now-Math.max(0,Math.min(60000,v[1]));for(let i=0;i<b.people.length;i++){let person=b.people[i],start=v[3+i*3],bus=ai.find(a=>a.index===v[4+i*3]);person.actor.visible=!!v[2+i*3];person.start=bus&&start>-99999?now+start:0;person.boardBus=bus?.g||null;if(!person.start)person.actor.position.copy(person.home);}}
}
function syncCitySignal(j){let p=activeSignalPlan(j),cross=crossingWindows(j);for(let i=0;i<j.heads.length;i++){let h=j.heads[i],m=p?.moves.find(m=>m.i===i),w=cross.find(v=>v.a===h);h.state=m?(j.mode==='green'?2:j.mode==='yellow'?1:j.mode==='prepare'?3:0):0;h.arrowTurn=m?.turn??null;h.walk=!!w?.green;h.pedCrossing=!!w?.crossing;h.walkTime=j.pedElapsed||0;h.walkProgress=w?.progress||0;h.walkDuration=w?.duration||j.walkDuration;h.round=j.round;paintSignalBulbs(h);}}
function receiveCityState(p){if(!p||p.host===clientId||p.host!==cityHost||p.topology!==edges.length||!Number.isInteger(p.seq)||!Array.isArray(p.vehicles)||p.vehicles.length>CITY_FLEET_CAP||!Array.isArray(p.signals)||p.signals.length!==signals.length)return;if(cityReceivedHost===p.host&&p.seq<=cityReceivedSeq)return;cityReceivedHost=p.host;cityReceivedSeq=p.seq;cityLastPacket=performance.now();cityLastSnapshot=p;cityHadRemote=true;applyCitySnapshot(p);}
let trafficAccum=0,lastTrafficCleanup=0,lastPedFrame=0,lastTransitFrame=0,lastLampFrame=0,trafficStepTime=.05;
function poseOf(g){return {x:g.position.x,y:g.position.y,z:g.position.z,h:g.rotation.y,rx:g.rotation.x,rz:g.rotation.z};}
function interpolateTrafficPose(a,b,t){let angle=(x,y)=>x+Math.atan2(Math.sin(y-x),Math.cos(y-x))*t;return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t,h:angle(a.h,b.h),rx:angle(a.rx,b.rx),rz:angle(a.rz,b.rz)};}
function setTrafficPose(g,p){g.position.set(p.x,p.y,p.z);g.rotation.set(p.rx,p.h,p.rz,'YXZ');}
// One draw call for soft tire/vehicle grounding, with bounded update cost.
const urbanShadowCanvas=document.createElement('canvas');urbanShadowCanvas.width=urbanShadowCanvas.height=64;
{let c=urbanShadowCanvas.getContext('2d'),g=c.createRadialGradient(32,32,9,32,32,31);g.addColorStop(0,'rgba(20,24,27,.66)');g.addColorStop(.55,'rgba(20,24,27,.43)');g.addColorStop(1,'rgba(20,24,27,0)');c.fillStyle=g;c.fillRect(0,0,64,64);}
const urbanShadowTex=new T.CanvasTexture(urbanShadowCanvas),urbanShadowGeo=new T.PlaneGeometry(1,1);urbanShadowGeo.rotateX(-Math.PI/2);
const urbanShadowMat=new T.MeshBasicMaterial({map:urbanShadowTex,transparent:true,depthWrite:false,opacity:.72,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
const urbanShadows=new T.InstancedMesh(urbanShadowGeo,urbanShadowMat,100);urbanShadows.instanceMatrix.setUsage(T.DynamicDrawUsage);urbanShadows.frustumCulled=false;urbanShadows.count=0;scene.add(urbanShadows);
const urbanShadowDummy=new T.Object3D();
function updateUrbanContactShadows(now){
 let i=0;urbanShadows.visible=true;urbanShadowMat.opacity=.45+.27*(1-nightLevel);
 function add(g){if(!g||i>=(metroMobile348&&perfMode!=='high'?45:100)||!g.visible||g.userData.overlapHidden)return;let p=g.position;if(Math.abs(p.x-x)>(metroMobile348&&perfMode!=='high'?85:130)||Math.abs(p.z-z)>(metroMobile348&&perfMode!=='high'?85:130))return;let w=(g.userData.hitW||2.2)*2,l=(g.userData.hitL||4.7)*2;urbanShadowDummy.position.set(p.x,p.y-.115,p.z);urbanShadowDummy.rotation.set(g.rotation.x,g.rotation.y,g.rotation.z,'YXZ');urbanShadowDummy.scale.set(w*1.28,1,l*1.12);urbanShadowDummy.updateMatrix();urbanShadows.setMatrixAt(i++,urbanShadowDummy.matrix);}
 add(taxi);for(let a of ai)add(a.g);for(let g of parkedCars)add(g);for(let a of peers.values())add(a.g);
 urbanShadows.count=i;urbanShadows.instanceMatrix.needsUpdate=true;
}
// Cull off-camera traffic roots for this render only; simulation, map, lights and collision data remain intact.
const trafficRenderFrustum=new T.Frustum(),trafficViewMatrix=new T.Matrix4(),trafficRenderSphere=new T.Sphere();
function hideOffscreenTraffic(hidden){if(renderer.xr.isPresenting)return;camera.updateMatrixWorld();trafficViewMatrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);trafficRenderFrustum.setFromProjectionMatrix(trafficViewMatrix);function visit(g){if(!g.visible)return;trafficRenderSphere.center.copy(g.position);trafficRenderSphere.center.y+=(g.userData.bodyHeight||3)*.5;trafficRenderSphere.radius=Math.hypot(g.userData.hitL||4.7,g.userData.hitW||2.2,g.userData.bodyHeight||3)+3;if(!trafficRenderFrustum.intersectsSphere(trafficRenderSphere)){hidden.push(g);g.visible=false;}}for(let a of ai)visit(a.g);for(let g of parkedCars)visit(g);}
const distantTrafficBatches=new Map(),distantTrafficMaterial=new T.MeshStandardMaterial({roughness:.34,metalness:.30,side:T.DoubleSide});
function batchDistantTraffic(hiddenParts){for(let b of distantTrafficBatches.values())b.visible=false;if(renderer.xr.isPresenting||perfMode==='high')return;let groups=new Map();function visit(g){if(!g.visible||!g._lowDetail||!g._proxy?.visible)return;g.updateMatrix();for(let m of g._proxy.children){if(!m.isMesh||!m.visible||!m.material?.color||m.material.map)continue;let list=groups.get(m.geometry);if(!list)groups.set(m.geometry,list=[]);list.push({g,m});}}for(let a of ai)visit(a.g);for(let g of parkedCars)visit(g);for(let [geo,items] of groups){if(items.length<2)continue;let b=distantTrafficBatches.get(geo);if(!b||b.instanceMatrix.count<items.length){if(b){scene.remove(b);b.dispose();}b=new T.InstancedMesh(geo,distantTrafficMaterial,Math.max(8,2**Math.ceil(Math.log2(items.length))));b.instanceMatrix.setUsage(T.DynamicDrawUsage);b.frustumCulled=false;b.matrixAutoUpdate=false;b.updateMatrix();scene.add(b);distantTrafficBatches.set(geo,b);}b.count=items.length;b.visible=true;for(let i=0;i<items.length;i++){let {g,m}=items[i];b.setMatrixAt(i,g.matrix);b.setColorAt(i,m.material.color);m.visible=false;hiddenParts.push(m);}b.instanceMatrix.needsUpdate=true;b.instanceColor.needsUpdate=true;}}
let metroCityPreviewSaved324=false,metroPreviewAttempts326=0,metroPreviewAt326=-Infinity;
function metroApplyPreview326(frame){
 try{frame=frame||localStorage.getItem('metro-city-preview-324');if(!frame||!/^data:image\/(webp|jpeg);base64,[A-Za-z0-9+/=]+$/.test(frame)||frame.length>350000)return;for(const id of ['gameIntro','metroLoginHero326','taxiLiveUpdateOverlay']){const el=document.getElementById(id);if(el){el.style.setProperty('--metro-real-frame','url("'+frame+'")');el.classList.add('metro-real-frame');}}}catch(e){}
}
function captureMetroCity324(now){
 if(metroMobile348||metroCityPreviewSaved324||metroPreviewAttempts326>=5||now-metroPreviewAt326<1500||zoom<5||renderer.xr.isPresenting||document.hidden)return;
 metroPreviewAt326=now;metroPreviewAttempts326++;
 try{let src=renderer.domElement;if(src.width<2||src.height<2)return;let cv=document.createElement('canvas');cv.width=Math.min(1100,src.width);cv.height=Math.max(1,Math.round(cv.width*src.height/src.width));if(cv.height>700){cv.width=Math.max(1,Math.round(cv.width*700/cv.height));cv.height=700;}let c=cv.getContext('2d');c.drawImage(src,0,0,cv.width,cv.height);let pixels=c.getImageData(Math.floor(cv.width/2),Math.floor(cv.height/2),1,1).data;if(pixels[0]+pixels[1]+pixels[2]<5)return;let data=cv.toDataURL('image/webp',.74);if(/^data:image\/(webp|jpeg);base64,/.test(data)&&data.length<350000){metroCityPreviewSaved324=true;metroApplyPreview326(data);try{localStorage.setItem('metro-city-preview-324',data);}catch(e){}}}catch(e){}
}
function renderSmoothCity(now,dt){if(MIAMI_TERRAIN_ONLY_V2){miamiTerrainOnlyRender535(now);return;}miamiPrepareWorld535();coastalSeaTime.value=now*.001;metroWaveTick476(now);metroWaterSky473.value.copy(scene.background);metroWaterLight473.value=.23+.77*(1-nightLevel);for(let t of coastalWaterTextures){t.offset.x=(now*.000012)%1;t.offset.y=(now*.000007)%1;}urbanSky.position.copy(camera.position);let restore=[];if(ownsCitySimulation()){let alpha=Math.min(1,trafficAccum/trafficStepTime);for(let a of ai){let g=a.g;if(!g.visible||!a.renderPrevious)continue;let p=poseOf(g);if(Math.hypot(p.x-a.renderPrevious.x,p.z-a.renderPrevious.z)>18)continue;let prev=a.renderPrevious;if(p.x===prev.x&&p.y===prev.y&&p.z===prev.z&&p.h===prev.h&&p.rx===prev.rx&&p.rz===prev.rz)continue;restore.push([g,p]);setTrafficPose(g,interpolateTrafficPose(a.renderPrevious,p,alpha));}}let hidden=[],hiddenParts=[],stormRestore=[];try{updateUrbanContactShadows(now);applyNpcStormVisuals(now,stormRestore);hideOffscreenTraffic(hidden);batchDistantTraffic(hiddenParts);cityRenderMatrixPass=true;renderer.render(scene,camera);captureMetroCity324(now);}finally{cityRenderMatrixPass=false;for(let b of distantTrafficBatches.values())b.visible=false;for(let m of hiddenParts)m.visible=true;for(let g of hidden)g.visible=true;for(let [g,p] of stormRestore)setTrafficPose(g,p);for(let [g,p] of restore)setTrafficPose(g,p);}}
function bufferedTrafficPose(samples,at){if(!samples?.length)return null;if(at<=samples[0].at)return samples[0];for(let i=1;i<samples.length;i++){let a=samples[i-1],b=samples[i];if(at<=b.at){let t=Math.max(0,Math.min(1,(at-a.at)/Math.max(1,b.at-a.at))),p=interpolateTrafficPose(a,b,t);if(a.bus&&b.bus){let d=Math.hypot(b.x-a.x,b.z-a.z),turn=Math.abs(Math.atan2(Math.sin(b.h-a.h),Math.cos(b.h-a.h)));if(d>.15&&d<22&&turn>.015&&turn<1.2){let dx=(b.x-a.x)/d,dz=(b.z-a.z)/d,fa=-Math.sin(a.h)*dx-Math.cos(a.h)*dz,fb=-Math.sin(b.h)*dx-Math.cos(b.h)*dz;if(fa>.15&&fb>.15){let u=t*t*(3-2*t),k0=t*(1-t)*(1-t),k1=t*t*(t-1);p.x=a.x+(b.x-a.x)*u+d*(-Math.sin(a.h)*k0-Math.sin(b.h)*k1);p.z=a.z+(b.z-a.z)*u+d*(-Math.cos(a.h)*k0-Math.cos(b.h)*k1);}}}return p;}}let b=samples.at(-1),a=samples.at(-2);if(!a)return b;let t=1+Math.min(180,Math.max(0,at-b.at))/Math.max(1,b.at-a.at);return interpolateTrafficPose(a,b,t);}
function stepSharedCity(dt,now){if(MIAMI_TERRAIN_ONLY_V2)return;if(ownsCitySimulation()){
 if(!spawnStarted)spawn(zone(x));trafficAccum=Math.min(.18,trafficAccum+dt);for(let steps=0;trafficAccum>=trafficStepTime&&steps<2;steps++){trafficAccum-=trafficStepTime;for(let a of ai)if(a.g.visible)a.renderPrevious=poseOf(a.g);smartSignals(trafficStepTime,now);sharedTraffic(trafficStepTime);}if(now-lastTrafficCleanup>850){lastTrafficCleanup=now;clearStuckStationBuses(now);cleanupStoppedTraffic(now);}
 updateNpcLights(now,true);if(roomConnected&&cityHost===clientId&&now-cityLastSend>=550&&!citySendBusy){cityLastSend=now;citySendBusy=true;let p=packCityState(now);cityLastSnapshot=p;room.send({type:'broadcast',event:'city-state-v288',payload:p}).catch(()=>{}).finally(()=>citySendBusy=false);}
 }else{for(let a of ai){let n=bufferedTrafficPose(a.netSamples,now-600)||a.netTarget;if(!n)continue;let g=a.g,p=g.position,oldX=p.x,oldZ=p.z,oldH=g.rotation.y;setTrafficPose(g,n);let angle=Math.atan2(Math.sin(g.rotation.y-oldH),Math.cos(g.rotation.y-oldH));if(Math.abs(p.x-x)<Math.min(145,perfTrafficRange)&&Math.abs(p.z-z)<Math.min(145,perfTrafficRange)&&!g._lowDetail){let signed=(p.x-oldX)*-Math.sin(g.rotation.y)+(p.z-oldZ)*-Math.cos(g.rotation.y);rollVehicleWheels(g,T.MathUtils.clamp(signed,-5,5),T.MathUtils.clamp(angle/Math.max(.02,dt)*.18,-.5,.5),dt);let grade=g.rotation.x,ref=metroContactHeight470(p.x,p.z,p.y-.15,p.y,1.7)-.15;alignChassis(g,ref,dt,0,0,grade);}for(let l of g.userData.rearLights||[])l.material=a.braking?trafficBrake:trafficRear;}updateNpcLights(now,false);}
}

let adminGiftTotal=0,lastGiftCheck=0,lastLiveHeartbeat=0,heartbeatBusy=false;
let garageRefundEpoch390=0;
function progressOnline(){return {fuelReceipts515:metroFuelHistory515(),fuel504:{...metroFuelOwner504().tanks},fuelRescue506:{...metroFuelOwner504().rescue},trafficFuel518:metroNpcFuelCloudSnapshot518(),bankHistory483:metroBankSnapshot483(),garageRefundEpoch:garageRefundEpoch390,season383:1,vehicleTests383:metroTests383,trafficFines409:metroFines409(),tollUntil420:metroTollPass420(),cash,rating,rides,driverStats:{...driverStats},adminGiftTotal,discovered:[...discovered],garageVersion:3,owned:[...owned],selected:fleet.indexOf(metroTestActive383?.old.car||vehicle),ownedBuses:[...ownedBuses],selectedBus:busFleet.indexOf(metroTestActive383?.old.busVehicle||busVehicle)}}
function applyTaxiPaint(color){let old=taxi.userData.bodyColor;for(let group of [taxiExt,interior])group.traverse(o=>{if(o.isMesh&&o.material?.color?.getHex()===old){o.material=o.material.clone();o.material.color.setHex(color);}});taxi.userData.bodyColor=color;}
function restoreOnline(p){metroFuelRestore504(p);const created=Date.parse(onlineUser?.created_at||'');metroFirstCourseRequired490=Number.isFinite(created)?created>=Date.parse('2026-12-06T15:13:00Z'):!p;metroFirstCourseRemove490();if(Number.isFinite(p?.tollUntil420)){metroBank378().tollUntil420=Math.max(metroTollPass420(),p.tollUntil420);metroBankSave378();}garageRefundEpoch390=Number(p?.garageRefundEpoch)||0;metroTests383=p?.season383===1&&p.vehicleTests383&&typeof p.vehicleTests383==='object'?p.vehicleTests383:{};if(p&&p.season383!==1)p={...p,cash:250,owned:[0],ownedBuses:[0],selected:0,selectedBus:0,garageVersion:3,season383:1};loadDriverStats(p?.driverStats);statsLastPosition=null;adminGiftTotal=Number.isSafeInteger(p?.adminGiftTotal)&&p.adminGiftTotal>=0?p.adminGiftTotal:0;cash=Number.isFinite(p?.cash)?Math.max(0,p.cash):250;rating=Number.isFinite(p?.rating)?p.rating:5;rides=Number.isFinite(p?.rides)?p.rides:0;discovered.clear();for(const n of p?.discovered||[])discovered.add(n);owned=garageOwned(p);ownedBuses=new Set([0,...(p?.ownedBuses||[]).filter(i=>busFleet[i])]);for(let b of [false,true]){let set=b?ownedBuses:owned,list=b?busFleet:fleet;for(let i of [...set]){if(i===0)continue;let rec=metroTestRecord383(b,i);if(!rec){rec=metroEnsureTest392(b,i);rec.stage=5;rec.purchased=true;}if(!metroAllowed396(b,i)||!metroPurchased392(b,i)||metroTestRecord383(b,i)?.stage!==5)set.delete(i);}for(let i=1;i<list.length;i++)if(metroAllowed396(b,i))metroUnlock392(b,i);}vehicle=fleet[garageSelected(p,owned)];busVehicle=busFleet[ownedBuses.has(p?.selectedBus)?p.selectedBus:0];metroBank378State=null;metroBank378();metroBankMerge483(p?.bankHistory483);metroMergeFines409(p?.trafficFines409);if(garageRefundEpoch390>0&&p?.garageRefundAudit?.refund>0){let key='metro-car-refund-390:'+onlineUser?.id+':'+garageRefundEpoch390;try{if(!localStorage.getItem(key)){metroBankRecord378(Number(p.garageRefundAudit.refund),'refund','Vehicle refund');localStorage.setItem(key,'1');}}catch{}}if(!busMode)applyTaxiModel();try{newOffers();}catch(err){console.warn('Mission interface initialization; retry available',err);$('task').textContent='Refresh jobs';}}
async function liveHeartbeat(){if(!readyOnline||!onlineUser||heartbeatBusy||document.hidden||Date.now()-lastLiveHeartbeat<8000)return;heartbeatBusy=true;try{let {error}=await sb.from('taxi_live_players').upsert({user_id:onlineUser.id,nickname:alias});if(!error)lastLiveHeartbeat=Date.now();}finally{heartbeatBusy=false;}}
function showAdminGift(amount){let el=document.createElement('div');el.textContent=(uiLang==='he'?'קיבלת מתנת מנהל: ':'Admin gift received: ')+'$'+Number(amount).toLocaleString();el.style.cssText='position:fixed;top:110px;left:50%;transform:translateX(-50%);z-index:160;padding:15px 24px;background:#145c43;color:#fff;border:1px solid #7bdcb0;border-radius:12px;font:bold 16px Arial;pointer-events:none';document.body.append(el);setTimeout(()=>el.remove(),6500);}
async function cloudSave(){if(!readyOnline||!onlineUser||cloudBusy||resumeFailed)return;let p=progressOnline(),serial=JSON.stringify(p);if(serial===lastCloud&&Date.now()-lastGiftCheck<10000)return;cloudBusy=true;try{let {data,error}=await sb.rpc('taxi_save_with_gifts',{p_progress:p});if(error||!data)throw error||Error('No save response');if(data.garageReset){readyOnline=false;clearDriveInput();let next=new URL(location.href);next.searchParams.set('v','400');location.replace(next.href);return;}lastGiftCheck=Date.now();metroBank378();metroBankMerge483(data.bankHistory483);if(data.bankHistory483)p.bankHistory483=data.bankHistory483;if(data.resync){cash=Math.max(0,Number(data.cash)+(cash-p.cash));adminGiftTotal=Number(data.total)||0;lastCloud='';}else{cash=Math.max(0,Math.min(1e9,cash+Number(data.cash)-p.cash));adminGiftTotal=Number(data.total)||0;lastCloud=JSON.stringify({...p,cash:Number(data.cash),adminGiftTotal});if(Number(data.credited)>0){metroBankRecord378(Number(data.credited),'gift');showAdminGift(data.credited);}}}catch(e){statusOnline('Save retry pending');}finally{cloudBusy=false;}}
function removePeer(id){let a=peers.get(id);if(!a)return;scene.remove(a.g);a.label.material.map.dispose();a.label.material.dispose();peers.delete(id);}
function labelOnline(name){let c=document.createElement('canvas');c.width=256;c.height=64;let ctx=c.getContext('2d');ctx.fillStyle='#142337';ctx.fillRect(0,0,256,64);ctx.font='bold 24px sans-serif';ctx.fillStyle='white';ctx.textAlign='center';ctx.fillText(name,128,40,248);let tex=new T.CanvasTexture(c),sp=new T.Sprite(new T.SpriteMaterial({map:tex,depthTest:false}));sp.scale.set(12,3,1);sp.position.y=6;return sp;}
function receiveOnline(p){if(!p||p.id===clientId||typeof p.id!=='string'||p.id.length>64||![p.x,p.y,p.z,p.h].every(Number.isFinite)||p.x<Math.min(-2700,-METRO_EXT_W420/2-100)||p.x>Math.max(5800,METRO_EXT_W420/2+100)||Math.abs(p.z)>METRO_EXT_H420/2+100||Math.abs(p.y)>500)return;let a=peers.get(p.id),kind=p.vehicleKind==='bus'?'bus':'taxi';if(a&&a.kind!==kind){removePeer(p.id);a=null;}if(!a){if(peers.size>=40)return;let g=kind==='bus'?heavyVehicle(1,'bus'):car(0xffcc22),label=labelOnline(String(p.name||'Driver').replace(/[^a-zA-Z0-9_-]/g,'').slice(0,20)||'Driver');g.add(label);if(kind==='bus')label.position.y=5.4;g.position.set(p.x,p.y,p.z);g.rotation.y=p.h;a={g,label,kind,name:String(p.name||'Driver').replace(/[^a-zA-Z0-9_-]/g,'').slice(0,20)||'Driver',pos:new T.Vector3(),h:0,last:0};peers.set(p.id,a);}let now=performance.now(),delta=(now-a.last)/1000;if(!a.velocity)a.velocity=new T.Vector3();if(a.last&&delta>.03&&delta<1.5){let velocity=new T.Vector3(p.x,p.y,p.z).sub(a.pos).multiplyScalar(1/delta);if(velocity.length()<85)a.velocity.lerp(velocity,.5);else a.velocity.set(0,0,0);}else a.velocity.set(0,0,0);a.pos.set(p.x,p.y,p.z);a.h=p.h;a.steer=Number.isFinite(p.steer)?T.MathUtils.clamp(p.steer,-.65,.65):null;a.last=now;let mic=['off','ready','muted','test'].includes(p.mic)?p.mic:'off';if(a.mic!==mic){a.mic=mic;metroMicBadge411(a);}}
let lastOnlineFrame=performance.now();function animateOnline(){requestAnimationFrame(animateOnline);let now=performance.now(),dt=Math.max(0,Math.min(.05,(now-lastOnlineFrame)/1000));lastOnlineFrame=now;if(document.hidden)return;for(const [id,a] of peers){if(now-a.last>5000){removePeer(id);continue;}let predicted=a.pos.clone();if(a.velocity)predicted.addScaledVector(a.velocity,Math.min(.20,Math.max(0,(now-a.last)/1000)));let g=a.g,k=1-Math.exp(-dt*10),oldX=g.position.x,oldZ=g.position.z,oldH=g.rotation.y,teleport=g.position.distanceTo(predicted)>100;if(teleport)g.position.copy(predicted);else g.position.lerp(predicted,k);let d=a.h-g.rotation.y;g.rotation.y+=Math.atan2(Math.sin(d),Math.cos(d))*k;if(Math.hypot(g.position.x-x,g.position.z-z)<perfTrafficRange){let signed=teleport?0:(g.position.x-oldX)*-Math.sin(g.rotation.y)+(g.position.z-oldZ)*-Math.cos(g.rotation.y),turn=Math.atan2(Math.sin(g.rotation.y-oldH),Math.cos(g.rotation.y-oldH)),steer=a.steer??T.MathUtils.clamp(turn*5.9/Math.max(.12,Math.abs(signed)),-.56,.56);rollVehicleWheels(g,signed,steer,dt);alignChassis(g,predicted.y-.15,dt);}}}
// Online animation begins only after full module initialization.

var metroGate407=null,metroGateBusy407=false,metroGateStopped407=false;
function metroGateMessage407(g){let date=g?.locked_until?new Date(g.locked_until).toLocaleString(uiLang==='he'?'he-IL':uiLang,{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Jerusalem'}):'';return uiLang==='he'?'המשחק נעול זמנית'+(date?' עד '+date+' (שעון ישראל)':''):uiLang==='es'?'Juego cerrado temporalmente hasta '+date:uiLang==='fr'?'Jeu temporairement fermé jusqu’au '+date:'Game temporarily locked until '+date+' (Israel time)';}
async function metroGateCheck407(){let {data,error}=await sb.rpc('taxi_game_access');if(error||!data||typeof data.allowed!=='boolean')throw Error('Could not verify game access. Please try again.');metroGate407=data;return data;}
async function metroGatePoll407(){if(!sb||!onlineUser||metroJoining335||metroSigningOut335||metroGateBusy407)return;metroGateBusy407=true;try{let g=await metroGateCheck407();if(!g.allowed){metroGateStopped407=true;if(readyOnline){metroLock335(metroGateMessage407(g));let old=room;room=null;roomConnected=false;cityHost=null;if(old)await sb.removeChannel(old).catch(()=>{});for(let id of peers.keys())removePeer(id);await sb.from('taxi_live_players').delete().eq('user_id',onlineUser.id);}else statusOnline(metroGateMessage407(g));}else if(metroGateStopped407&&!readyOnline){let {data}=await sb.auth.getSession();if(data.session){metroGateStopped407=false;await joinOnline(data.session);}}}catch(e){if(!readyOnline&&metroGateStopped407)statusOnline('Could not verify game access.');}finally{metroGateBusy407=false;}}

