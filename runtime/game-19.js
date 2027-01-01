function toggleBusMode(restore=false,confirmed466=false){if((metroFirstCoursePending490()&&restore!==true)||metroTestActive383)return;restore=restore===true;if(planetMode||richMode||georgeActive||richEnd){$('task').textContent='Switch vehicles in the main city';return;}if(!busMode){if(!transitStops.length){$('task').textContent='No bus stops available';return;}if(job&&!restore&&!confirmed466){let msg=tr('Cancel current taxi job and switch to bus?');if(window.metroPhonePage466){window.metroPhonePage466.confirm(msg,()=>toggleBusMode(false,true),5);return;}if(!confirm(msg))return;}job=null;target=-1;clearRiders();bay.visible=false;progress.style.display='none';busTaxiData={hitW:taxi.userData.hitW,hitL:taxi.userData.hitL,bodyHeight:taxi.userData.bodyHeight,bodyType:taxi.userData.bodyType,kind:taxi.userData.kind,bodyColor:taxi.userData.bodyColor,wheels:wheelPivots(taxi).slice()};if(!busModel||busModel.userData.busVariant!==busFleet.indexOf(busVehicle))rebuildBus();busMode=true;Object.assign(taxi.userData,{hitW:2.18,hitL:8.52*busVehicle.length,bodyHeight:4.7,bodyType:'bus',kind:'bus',bodyColor:busVehicle.color});taxi._rollingWheels=wheelPivots(busModel);for(let light of taxiBeams){light.position.z=-8.4;light.target.position.z=-42;}if(!restore){moveToBusStop(transitStops.slice().sort((a,b)=>Math.hypot(a.p.x-x,a.p.z-z)-Math.hypot(b.p.x-x,b.p.z-z))[0]);zoom=0;yaw=0;pitch=.35;}resetBusOffers();busLineCache=null;$('switchBus').textContent='Switch to taxi';renderBusBoard();updateBusSign();$('task').textContent='Choose a bus line';}
 else {cancelBusLine();busMode=false;Object.assign(taxi.userData,{hitW:busTaxiData.hitW,hitL:busTaxiData.hitL,bodyHeight:busTaxiData.bodyHeight,bodyType:busTaxiData.bodyType,kind:busTaxiData.kind,bodyColor:busTaxiData.bodyColor});taxi._rollingWheels=busTaxiData.wheels;busModel.visible=false;applyTaxiModel();for(let light of taxiBeams){light.position.z=-4.65;light.target.position.z=-39;}s=0;clearDriveInput();$('switchBus').textContent='Switch to bus';$('task').textContent='Choose a job';newOffers();}
 renderer.domElement.focus();}
function startBusLine(line){if(metroFirstCoursePending490()||metroTestActive383||busLine||!line||!line.stops.every(metroBusStopValid454)||line.number>=101&&!metroNight449())return;let a=fromCurrentRoad()(busAnchor(line.stops[0]));if(!Number.isFinite(a)||line.number<40&&a+line.legs.reduce((x,y)=>x+y,0)>3000){busDeclined.add(line.number);busAppIndex=-1;busLineCache=null;renderBusBoard();return;}clearBusPassengers();busEarned=0;busLine={...line,payout:estimateBusReward(line),scheduleStart:Date.now()+Math.ceil(a/Math.max(5,etaVehicleSpeed349(line.stops[0].e,true)))*1000};busStopIndex=0;setBusTarget();{let eta=routeEtaSeconds();if(Number.isFinite(eta)){busLine.scheduleStart=Date.now()+eta*1000;delete busLine.etaSchedule349;}}updateBusSign();renderBusBoard();metroRideEvent328('start','Line accepted',tr('Line')+' '+line.number+' · '+tr(line.name));}
function isTransferStop(b){if(!b)return false;return b.transferHub??=(['downtown','east','port','desertGate','forest','market','basalt'].includes(b.region)||worldLots.some(o=>o.kind==='parking'&&Math.hypot(o.x-b.p.x,o.z-b.p.z)<115));}
var transferQueues;function transferQueue(b){transferQueues??=new Map();let q=transferQueues.get(b.id)||[];q=q.filter(v=>v.until>Date.now());transferQueues.set(b.id,q);return q;}
function transferWaiting(b,line){return transferQueue(b).filter(v=>v.from!==line).length;}
function addTransfers(b,line,count){if(!isTransferStop(b))return;let q=transferQueue(b);for(let i=0;i<Math.min(count,24-q.length);i++)q.push({from:line,until:Date.now()+180000});}
function boardTransfers(b,line,count){let q=transferQueue(b),n=0;for(let i=q.length-1;i>=0&&n<count;i--)if(q[i].from!==line){q.splice(i,1);n++;}return n;}
function busDemand(b,line=null){let a=cityActivity(),central=Math.hypot(b.p.x-650,b.p.z-300)<850,ev=cityEventNow();return Math.max(1,Math.min(busVehicle.cap,Math.round(busVehicle.cap*(a.night?.08:a.morning||a.evening?.78:a.shopping?.49:.28)*(a.weekend?.84:1)*(central?1.1:.7)*(isTransferStop(b)?1.45:1)*(nav308Demand(b.p,a).score>170?1.2:1)*(.82+.34*Math.abs(Math.sin(b.p.x*.02+b.p.z*.017+Math.floor(a.hour))))*(ev&&Math.hypot(b.p.x-ev.lot.x,b.p.z-ev.lot.z)<350?1.6:1))+Math.min(8,transferWaiting(b,line))));}
function etaPlan349(path,from,to,isBus){if(!path?.length||!from||!to)return null;taxiTrafficData();let total=0;for(let i=0;i<path.length;i++){let q=path[i],lo=i===0?from.t:0,hi=i===path.length-1?to.t:1;if(hi<lo)return null;total+=etaSpan349(q.e,q.dir,lo,hi,(hi-lo)*q.e.len,isBus);if(i+1<path.length){let n=path[i+1],id=q.dir===1?q.e.b:q.e.a,j=trafficJunctionSignals?.get(id),head=j?.heads.find(h=>h.e===q.e);if(head)total+=etaSignalWait(j,head,total);else if(adj[id]?.length>=3&&!internalMotorway(id))total+=ringSet.has(id)?2:1;let a=lane(q.e,q.dir,1).d,b=lane(n.e,n.dir,0).d;total+=Math.max(0,a.angleTo(b)-.2)*(isBus?2:1.2);}}return total;}
const busEtaCache349=new WeakMap();
function busLegEta349(line,i){if(!line||i<1)return 0;let cache=busEtaCache349.get(line);if(!cache){cache=new Map();busEtaCache349.set(line,cache);}let entry=cache.get(i);if(!entry){let from=busAnchor(line.stops[i-1]),to=busAnchor(line.stops[i]),plan=regionalLeg(from,to,true,true);entry={from,to,path:plan?.path,at:-Infinity,seconds:null};cache.set(i,entry);}let now=performance.now();if(now-entry.at>4000){entry.at=now;let sec=etaPlan349(entry.path,entry.from,entry.to,true);entry.seconds=Number.isFinite(sec)?sec:Math.max(0,line.legs[i]||0)/Math.max(4,etaVehicleSpeed349(entry.to.e,true));}return entry.seconds;}
function busScheduleAt(i){if(!busLine)return null;let at=busLine.scheduleStart||Date.now();if(!busLine.etaSchedule349){busLine.etaSchedule349=[at];for(let j=1;j<busLine.stops.length;j++){at+=(busLegEta349(busLine,j)+BUS_STOP_MS/1000)*1000;busLine.etaSchedule349.push(at);}}return busLine.etaSchedule349[i]??null;}
function busPreviewEta349(line){if(!line)return NaN;let total=0;for(let i=1;i<line.stops.length;i++)total+=busLegEta349(line,i)+BUS_STOP_MS/1000;return total;}
function setBusTarget(){let b=busLine.stops[busStopIndex],a=busAnchor(b);target=b.dir===1?b.e.a:b.e.b;bay.visible=true;bay.position.set(a.p.x,a.p.y+.04,a.p.z);bay.rotation.y=Math.atan2(a.d.x,a.d.z);bay.scale.set(1,0.24,1.65);route();$('task').textContent='Next stop: '+busStopName(b);busWaiting.clear();for(let i=0;i<busDemand(b,busLine.number);i++){let q=b.waitPoint.clone().addScaledVector(b.direction,(i%6-2.5)*1.6).addScaledVector(b.normal,Math.floor(i/6)*1.1);let actor=person(busWaiting,q.x,q.y+.65,q.z,false,b.id*3+i);actor.rotation.y=Math.atan2(b.normal.x,b.normal.z);}}
function busPreviewPaths(line){
 if(!line)return [];if(busAppPreview?.line===line)return busAppPreview.paths;let paths=[];
 for(let i=1;i<line.stops.length;i++){let a=busAnchor(line.stops[i-1]),b=busAnchor(line.stops[i]),p=regionalLeg(a,b,true,true)?.path;if(!p)continue;paths.push(nav334PreviewGeometry(p,a,b,true));}
 busAppPreview={line,paths};return paths;
}
function paintBusAppMap(ctx,w,hg,line,active){
 if(!window.metroCityReady336)return;
 let now=performance.now(),dark=nightLevel>.55,data=nav332Preview(),paths=active?[remainingMapRoute()]:busPreviewPaths(line),stops=nav334Stops(active,data),q=nav334Live(now);
 ctx.save();ctx.clearRect(0,0,w,hg);nav334Map(ctx,now,0,0,w,hg,paths,stops,active,dark);
 if(active){/* Route metrics appear in the dedicated fleet panel, not over the map. */}
 else phoneRouteTime(ctx,w,hg,paths,busPreviewEta349(line));
 ctx.restore();
}

function busAppMetrics(){let b=busLine?.stops[busStopIndex];let d=remainingRoadDistance();if(b&&!Number.isFinite(d))d=Math.hypot(x-b.p.x,z-b.p.z);let eta=routeEtaSeconds();if(!Number.isFinite(eta)&&Number.isFinite(d)&&b)eta=d/Math.max(4,etaVehicleSpeed349(b.e,true));return {d,eta};}
// Fleet map is drawn directly in the HUD.
function nextBusOffer(lines,declined){return lines.findIndex(l=>!declined.has(l.number));}
function declineBusOffer(){if(busLine)return;let line=busAppSelected();if(!line)return;busDeclined.add(line.number);busAppIndex=-1;busAppPreview=null;renderBusBoard();}
function resetBusOffers(){busDeclined.clear();busOfferRetry=0;busAppIndex=-1;busAppLines=[];busAppPreview=null;}
function renderBusBoard(){if(!busMode)return;board.classList.remove('dispatch-app','dispatch-open','dispatch-navigating');board.classList.add('fleet-app');board.style.maxHeight='';board.style.overflowY='';board.dir=uiLang==='he'?'rtl':'ltr';let Tt=busAppT,active=!!busLine;
 if(!active){let old=busAppSelected()?.number;busAppLines=busLines();let found=busAppLines.findIndex(l=>l.number===old&&!busDeclined.has(l.number));busAppIndex=found>=0?found:nextBusOffer(busAppLines,busDeclined);if(busAppIndex<0){if(!busOfferRetry)busOfferRetry=performance.now()+15000;}else busOfferRetry=0;}
 let line=busAppSelected();board.innerHTML='<div class="fleet-head"><img src="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22512%22%20height%3D%22512%22%20viewBox%3D%220%200%20512%20512%22%3E%3Ctitle%3EMetro%20Transit%3C%2Ftitle%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22bg%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%22.8%22%20y2%3D%221%22%3E%3Cstop%20stop-color%3D%22%2351bde0%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%231775ad%22%2F%3E%3C%2FlinearGradient%3E%3ClinearGradient%20id%3D%22body%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%220%22%20y2%3D%221%22%3E%3Cstop%20stop-color%3D%22%23ffffff%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23dce5ef%22%2F%3E%3C%2FlinearGradient%3E%3ClinearGradient%20id%3D%22glass%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%22.8%22%20y2%3D%221%22%3E%3Cstop%20stop-color%3D%22%2337536d%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23152b43%22%2F%3E%3C%2FlinearGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%220%22%20y2%3D%221%22%3E%3Cstop%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%22.2%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3CclipPath%20id%3D%22clip%22%3E%3Crect%20width%3D%22512%22%20height%3D%22512%22%20rx%3D%22113%22%2F%3E%3C%2FclipPath%3E%3C%2Fdefs%3E%3Cg%20clip-path%3D%22url(%23clip)%22%3E%3Crect%20width%3D%22512%22%20height%3D%22512%22%20fill%3D%22url(%23bg)%22%2F%3E%3Crect%20width%3D%22512%22%20height%3D%22250%22%20fill%3D%22url(%23shine)%22%2F%3E%3Crect%20x%3D%222%22%20y%3D%222%22%20width%3D%22508%22%20height%3D%22508%22%20rx%3D%22111%22%20stroke%3D%22%23ffffff%22%20stroke-opacity%3D%22.14%22%20stroke-width%3D%224%22%20fill%3D%22none%22%2F%3E%3Cellipse%20cx%3D%22256%22%20cy%3D%22397%22%20rx%3D%22136%22%20ry%3D%2219%22%20fill%3D%22%230d3c62%22%20opacity%3D%22.2%22%2F%3E%3Crect%20x%3D%22137%22%20y%3D%22327%22%20width%3D%2244%22%20height%3D%2276%22%20rx%3D%2215%22%20fill%3D%22%2321394a%22%2F%3E%3Crect%20x%3D%22331%22%20y%3D%22327%22%20width%3D%2244%22%20height%3D%2276%22%20rx%3D%2215%22%20fill%3D%22%2321394a%22%2F%3E%3Crect%20x%3D%22113%22%20y%3D%22101%22%20width%3D%22286%22%20height%3D%22277%22%20rx%3D%2259%22%20fill%3D%22%2316456a%22%20opacity%3D%22.25%22%20transform%3D%22translate(0%205)%22%2F%3E%3Crect%20x%3D%22113%22%20y%3D%22101%22%20width%3D%22286%22%20height%3D%22277%22%20rx%3D%2259%22%20fill%3D%22url(%23body)%22%2F%3E%3Crect%20x%3D%22164%22%20y%3D%22126%22%20width%3D%22184%22%20height%3D%2231%22%20rx%3D%2210%22%20fill%3D%22%2324425b%22%2F%3E%3Cpath%20d%3D%22M201%20141h110%22%20stroke%3D%22%239fdff5%22%20stroke-width%3D%227%22%20stroke-linecap%3D%22round%22%2F%3E%3Crect%20x%3D%22136%22%20y%3D%22172%22%20width%3D%22240%22%20height%3D%22105%22%20rx%3D%2220%22%20fill%3D%22url(%23glass)%22%2F%3E%3Cpath%20d%3D%22M149%20185h99l-81%2079h-18Z%22%20fill%3D%22%23ffffff%22%20opacity%3D%22.12%22%2F%3E%3Cpath%20d%3D%22M256%20174v101%22%20stroke%3D%22%23d9e4eb%22%20stroke-width%3D%226%22%2F%3E%3Cpath%20d%3D%22M113%20290h286v28H113Z%22%20fill%3D%22%23248bc1%22%2F%3E%3Crect%20x%3D%22142%22%20y%3D%22328%22%20width%3D%2248%22%20height%3D%2222%22%20rx%3D%2210%22%20fill%3D%22%23ffffff%22%2F%3E%3Crect%20x%3D%22322%22%20y%3D%22328%22%20width%3D%2248%22%20height%3D%2222%22%20rx%3D%2210%22%20fill%3D%22%23ffffff%22%2F%3E%3Crect%20x%3D%22220%22%20y%3D%22329%22%20width%3D%2272%22%20height%3D%2212%22%20rx%3D%226%22%20fill%3D%22%2361788b%22%2F%3E%3Cpath%20d%3D%22M113%20198H99a10%2010%200%200%200-10%2010v42a10%2010%200%200%200%2010%2010h14m286-62h14a10%2010%200%200%201%2010%2010v42a10%2010%200%200%201-10%2010h-14%22%20fill%3D%22%23e6edf4%22%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E" alt="" width="31" height="31"><div><b>Metro Transit</b><small>'+Tt('Bus driver')+'</small></div><span>'+Tt(active?'In service':line?'New line offer':'Waiting for a line')+'</span></div><div class="fleet-map-wrap"><canvas class="fleet-map" width="480" height="240"></canvas></div><div class="fleet-body">'+(line?'<div class="fleet-line"><b>'+line.number+'</b><div><strong>'+tr(line.name)+'</strong><small>'+metroTripLabel452(line.band||metroTripBand452(line.legs.reduce((a,b)=>a+b,0)),line.jungle)+'</small></div></div>':'<strong>'+Tt('No lines available')+'</strong>')+(active?'<div class="fleet-next"><small>'+Tt('Next stop')+'</small><b>'+busStopName(line.stops[busStopIndex])+'</b><strong data-fleet-eta></strong></div><div class="fleet-stats"><span id="busCount"></span><span>'+Tt('Completed')+' '+busStopIndex+'/'+line.stops.length+'</span></div><div class="fleet-stops">'+line.stops.map((b,i)=>'<div class="'+(i===busStopIndex?'current':i<busStopIndex?'done':'')+'"><i>'+(i<busStopIndex?'✓':i+1)+'</i><span>'+busStopName(b)+'<small data-busdist="'+i+'"></small></span></div>').join('')+'</div>'+routeAppMarkup()+'<div class="fleet-pay">'+Tt('Earned')+' $'+dispatchNum(busEarned)+'</div><button id="cancelBusLine" class="fleet-secondary">'+Tt('Cancel line')+'</button>':line?'<div class="fleet-stats"><span>'+Tt('Stops')+' '+line.stops.length+'</span><span>'+dispatchDistance(line.approach+line.legs.reduce((a,b)=>a+b,0))+'</span></div><small>'+Tt('First stop')+' · '+busStopName(line.stops[0])+'</small><div class="fleet-stops md381-previewstops">'+line.stops.map((b,i)=>'<div><i>'+(i+1)+'</i><span>'+busStopName(b)+'<small>'+dispatchDistance(line.legs.slice(0,i+1).reduce((a,b)=>a+b,0))+'</small></span></div>').join('')+'</div><div class="fleet-pay">'+Tt('Line payout')+' $'+dispatchNum(estimateBusReward(line))+'</div><button id="fleetStart" class="fleet-primary">'+Tt('Accept line')+'</button><button id="fleetDecline" class="fleet-secondary" style="margin-top:5px">'+Tt('Decline')+'</button>':'<small>'+Tt('Waiting for a line')+'</small>')+'</div>';
 if(!active&&busAppLines.length){let sel=document.createElement('select');sel.style.cssText='width:100%;padding:8px;border-radius:8px;margin:5px 0;color:#152838;background:#fff';sel.setAttribute('aria-label',dispatchT('Select bus line'));for(let [i,l] of busAppLines.entries()){let opt=document.createElement('option');opt.value=String(i);opt.textContent=l.number+' · '+tr(l.name)+' · '+dispatchDistance(l.legs.reduce((a,b)=>a+b,0))+(l.jungle?' · +35%':'');opt.selected=i===busAppIndex;sel.append(opt);}sel.onchange=()=>{busAppIndex=Number(sel.value);busDeclined.delete(busAppLines[busAppIndex]?.number);busAppPreview=null;renderBusBoard();};board.querySelector('.fleet-body')?.prepend(sel);}
 if($('fleetDecline'))$('fleetDecline').onclick=()=>{declineBusOffer();renderer.domElement.focus();};
 if($('fleetStart'))$('fleetStart').onclick=()=>{startBusLine(line);renderer.domElement.focus();};
 
 if(line){let rows=board.querySelectorAll('.fleet-stops>div');rows.forEach((row,i)=>{let b=line.stops[i];if(!b)return;let m=document.createElement('small');m.className='md457-stop-demand';m.textContent=metro405L('Expected demand','ביקוש צפוי','Demanda prevista','Demande prévue')+' · '+busDemand(b);row.querySelector('span')?.append(m);});}wireRouteApp();if($('cancelBusLine'))$('cancelBusLine').onclick=()=>{cancelBusLine();renderer.domElement.focus();};updateFleetApp(performance.now(),true);
}
function updateBusBoard(){if(!busLine)return;let {d,eta}=busAppMetrics(),distance=d,time=eta;for(let i=busStopIndex;i<busLine.stops.length;i++){if(i>busStopIndex){distance+=busLine.legs[i];time=Number.isFinite(time)?time+busLegEta349(busLine,i)+(i===busStopIndex+1&&busAnimation?Math.max(0,BUS_STOP_MS-(performance.now()-busAnimation.start))/1000:BUS_STOP_MS/1000):null;}let el=board.querySelector('[data-busdist="'+i+'"]');if(el)el.textContent=i===busStopIndex&&busAnimation?busAppT('Boarding passengers'):dispatchDistance(distance)+' · '+routeEtaLabel(time)+' · '+(Number.isFinite(time)?dashGameTime(Date.now()+time*1000)+'/'+dashGameTime(Date.now()+time*1000+BUS_STOP_MS):'—');}let e=board.querySelector('[data-fleet-eta]');if(e)e.textContent=busAnimation?busAppT('Boarding passengers'):dispatchDistance(d)+' · '+routeEtaLabel(eta)+' · '+routeArrivalLabel();if($('busCount'))$('busCount').textContent=busAppT('Passengers')+' '+busOccupants.length+'/'+busSeats.length;}
function updateFleetApp(now,force=false){if(!busMode||!board.classList.contains('fleet-app')||!force&&now-busAppLast<650)return;busAppLast=now;if(!busLine&&busOfferRetry&&now>=busOfferRetry){resetBusOffers();busLineCache=null;renderBusBoard();return;}let cv=board.querySelector('.fleet-map');if(cv)paintBusAppMap(cv.getContext('2d'),cv.width,cv.height,busAppSelected(),!!busLine);updateBusBoard();}


function busAtStop(px,pz,heading,speed,b){let dx=px-b.p.x,dz=pz-b.p.z,along=dx*b.d.x+dz*b.d.z,side=dx*-b.d.z+dz*b.d.x;return Math.abs(along)<7&&Math.abs(side)<2.9&&Math.abs(speed)<.42&&(-Math.sin(heading)*b.d.x-Math.cos(heading)*b.d.z)>.7;}
function busServiceTick(now,dt){if(!busLine)return;let b=busLine.stops[busStopIndex],a=busAnchor(b);if(!busAnimation&&busAtStop(x,z,h,s,a)){let leaving=busStopIndex===busLine.stops.length-1?busOccupants.slice():busOccupants.filter((p,i)=>(i+busStopIndex)%3===0);let free=busSeats.map((p,i)=>i).filter(i=>!busOccupants.some(p=>p.seat===i&&!leaving.includes(p)));let count=busStopIndex===busLine.stops.length-1?0:Math.min(free.length,busWaiting.children.length);busAnimation={start:now,leaving,entering:busWaiting.children.slice(0,count).map((g,i)=>({g,from:g.position.clone(),seat:free[i]})),done:false};s=0;clearDriveInput();metroRideEvent328('stop','Stop reached',busStopName(busLine.stops[busStopIndex]));}
 if(busAnimation){let q=busAnimation,t=Math.max(0,now-q.start),f=Math.max(0,Math.min(1,t/900,(BUS_STOP_MS-t)/900));setBusDoors(f);taxi.updateMatrixWorld(true);let doorstep=taxi.localToWorld(new T.Vector3(3.05,1.1,-6.20*busVehicle.length)),door=taxi.localToWorld(new T.Vector3(1.73,1.36,-6.20*busVehicle.length));for(let [i,p] of q.leaving.entries()){let u=T.MathUtils.clamp((t-500-i*45)/1900,0,1),seat=busSeats[p.seat];let path=u<.3?new T.Vector3(T.MathUtils.lerp(seat.x,.55,u/.3),seat.y,seat.z):u<.75?new T.Vector3(.55,T.MathUtils.lerp(seat.y,1.36,(u-.3)/.45),T.MathUtils.lerp(seat.z,2.70*busVehicle.length,(u-.3)/.45)):new T.Vector3(T.MathUtils.lerp(.55,2.65,(u-.75)/.25),1.36,2.70*busVehicle.length);p.g.position.copy(path);p.g.visible=u<1;let rig=p.g.userData.human;if(rig){rig.seated=u<=.03;rig.moving=u>.03&&u<1;p.g.rotation.y=u<.3?-Math.PI/2:u<.75?Math.PI:-Math.PI/2;}}for(let [i,p] of q.entering.entries()){let u=T.MathUtils.clamp((t-1100-i*65)/1700,0,1);if(u<.66)p.g.position.copy(p.from).lerp(doorstep,u/.66);else p.g.position.copy(doorstep).lerp(door,(u-.66)/.34);p.g.visible=u<1;animateHuman(p.g,now,u>0&&u<1,i*.7);let aim=u<.66?doorstep:door,dx=aim.x-p.g.position.x,dz=aim.z-p.g.position.z;if(Math.hypot(dx,dz)>.03)p.g.rotation.y=Math.atan2(-dx,-dz);}
 if(t>=3800&&!q.done){q.done=true;driverStats.passengers+=q.entering.length;boardTransfers(b,busLine.number,q.entering.length);if(q.leaving.length&&isTransferStop(b))addTransfers(b,busLine.number,Math.ceil(q.leaving.length*.5));for(let p of q.leaving){busRiderGroup.remove(p.g);let j=busOccupants.indexOf(p);if(j>=0)busOccupants.splice(j,1);}for(let p of q.entering){let seat=busSeats[p.seat],g=person(busRiderGroup,seat.x,seat.y,seat.z,true,p.g.userData.human?.index??p.seat);g.scale.setScalar(.78);busOccupants.push({g,seat:p.seat});}busWaiting.clear();}
 progress.style.display='block';let pct=Math.min(100,Math.round(t/BUS_STOP_MS*100));progress.firstElementChild.style.width=pct+'%';progress.lastElementChild.textContent='Boarding passengers · '+pct+'%';if(t>=BUS_STOP_MS){(busLine.stopLog460??=[])[busStopIndex]={boarded:q.entering.length,alighted:q.leaving.length,at:Date.now()};let reward=busInstallment(busLine,busStopIndex,busEarned);metroBank378();cash+=reward;metroBankRecord378(reward,'bus',String(busLine.id??busLine.number??''));driverStats.earnings+=reward;busEarned+=reward;setBusDoors(0);busAnimation=null;progress.style.display='none';busStopIndex++;if(busStopIndex>=busLine.stops.length){let total=busEarned;metroRideHistory453({kind:'bus',from:busStopName(busLine.stops[0]),to:busStopName(busLine.stops.at(-1)),meters:busLine.legs.reduce((a,b)=>a+b,0),amount:total});driverStats.busLines++;cancelBusLine();$('task').textContent=tr('Line completed!')+' · $'+total.toLocaleString('en-US');metroRideEvent328('complete','Line complete',tr('Total earned')+' $'+dispatchNum(total));}else{metroRideEvent328('pickup','Stop complete','+$'+dispatchNum(reward)+' · '+tr('Next stop')+': '+busStopName(busLine.stops[busStopIndex]));setBusTarget();renderBusBoard();updateBusSign();}}}
 if(now-busLastUI>=550){busLastUI=now;updateBusBoard();}
}

function clearRiders(){riders.clear();waiting.clear();}
function boardRiders(){clearRiders();if(!job||job.service)return;let seats=vehicle.executive?[[.96,.55],[-.96,2.04],[.96,2.04],[0,2.04]]:[[.96,.55],[-.96,1.93],[.96,1.93],[-.96,4.3],[.96,4.3],[-.96,6.05],[.96,6.05],[.96,7.65]];for(let i=0;i<Math.min(job.count,vehicle.cap);i++){let [a,b]=seats[i];const r=person(riders,a,i===1||i===2||vehicle.executive&&i===3?1.38:1.55,b,true,i);r.scale.setScalar(.86);}}
const bay=new T.Group();scene.add(bay);bay.visible=false;
const bayMat=new T.MeshBasicMaterial({color:0x75ff75,transparent:true,opacity:.25,depthWrite:false,side:T.DoubleSide});
let floor=new T.Mesh(new T.PlaneGeometry(6,13),bayMat);floor.rotation.x=-Math.PI/2;floor.position.y=.23;bay.add(floor);
for(const a of [-1,1]){box(.13,.05,13,0x9dff85,a*3,.26,0,bay);box(6,.05,.13,0x9dff85,0,.26,a*6.5,bay);}
let glow=new T.Mesh(new T.BoxGeometry(6,10,13),new T.MeshBasicMaterial({color:0x8bff9a,transparent:true,opacity:.09,depthWrite:false}));glow.position.y=5;glow.visible=false;bay.add(glow);
const progress=document.createElement('div');progress.style.cssText='display:none;position:fixed;top:70px;left:50%;transform:translateX(-50%);width:min(390px,55vw);height:34px;background:#182c25dd;border:3px solid #101713;border-radius:9px;overflow:hidden;z-index:15;color:white;text-align:center;font:bold 18px Arial';progress.innerHTML='<div style="position:absolute;inset:0 auto 0 0;background:linear-gradient(#d6ff27,#39d900);width:0%"></div><span style="position:relative;line-height:34px;text-shadow:1px 2px #000"></span>';document.body.append(progress);
let bayKey='',hold=0;
function pickupTick(dt){if(!job||target<0){if(bay.visible)bay.visible=false;if(waiting.children.length)waiting.clear();bayKey='';hold=0;if(progress.style.display!=='none')progress.style.display='none';if(!job&&target>=0&&Math.hypot(x-nodes[target].x,z-nodes[target].z)<8&&Math.abs(s)<2)finishJob();return;}
 bay.scale.set(1,1,1);const key=target+':'+job.stage;if(key!==bayKey){bayKey=key;hold=0;waiting.clear();const stop=stopPosition(target);if(!stop){bay.visible=false;job=null;target=-1;clearRiders();route();newOffers();return;}const {e,p,d,t,dir}=stop;let bx=p.x,bz=p.z;bay.position.set(bx,p.y+.03,bz);bay.rotation.y=Math.atan2(d.x,d.z);bay.visible=true;route();if(!job.service&&(job.stage===0||job.via===target&&!job.viaDone&&job.viaKind==='pickup')){for(let i=0;i<(job.stage===0?job.count:1);i++){let q=stop.curb.clone().addScaledVector(d,(i-(job.count-1)/2)*1.25);person(waiting,q.x,q.y+.72,q.z,false,i);}}}
 // Constant-time local test; no matrix inversion or 288 allocations per frame.
 let dx=x-bay.position.x,dz=z-bay.position.z,ang=bay.rotation.y,along=dx*Math.sin(ang)+dz*Math.cos(ang),side=dx*Math.cos(ang)-dz*Math.sin(ang),heading=Math.abs(Math.cos(h-ang));
 let valid=Math.abs(s)<.45&&Math.abs(y-bay.position.y)<2.2&&Math.abs(along)<(job.service?6.8:4.8)&&Math.abs(side)<(job.service?2.1:1.0)&&heading>.90;hold=valid?hold+dt:0;let display=valid?'block':'none';if(progress.style.display!==display)progress.style.display=display;if(valid){let pct=Math.min(100,Math.floor(hold/(job.via===target&&!job.viaDone&&job.viaKind==='shop'?7:3)*100)),width=pct+'%';if(progress.firstElementChild.style.width!==width){progress.firstElementChild.style.width=width;progress.lastElementChild.textContent=(job.service?(job.stage===0?'Loading vehicle / cargo':'Unloading'):job.stage===0?'Picking up passengers':job.via===target&&!job.viaDone?(job.viaKind==='pickup'?'Picking up additional passenger':'Waiting at intermediate stop'):'Dropping off passengers')+' · '+pct+'%';}}if(hold>=(job.via===target&&!job.viaDone&&job.viaKind==='shop'?7:3)){hold=0;bayKey='';bay.visible=false;progress.style.display='none';finishJob();}}


let stopRequest=null,stopHold=0;const stops=[];
const desertPalms=[];
function desertSite(){if(coastalWorldActive)return;
 const {x:ox,z:oz,rx,rz}=desertOasis,oy=oasisWaterY();
 let wg=new T.CircleGeometry(1,64);wg.rotateX(-Math.PI/2);wg.scale(rx,1,rz);let water=new T.Mesh(wg,new T.MeshStandardMaterial({color:0x358fa0,roughness:.24,metalness:.17,transparent:true,opacity:.94}));water.position.set(ox,oy,oz);scene.add(water);
 // One shared low-poly palm mesh per material, with curved fronds instead of boxes.
 function palm(xx,zz,h){if(!clearLand(xx,zz,3)||oasisRadius(xx,zz)<1.12)return;desertPalms.push({x:xx,z:zz,h});let g=new T.Group();g.position.set(xx,ground(xx,zz),zz);scene.add(g);let trunk=new T.Mesh(new T.CylinderGeometry(.25,.46,h,10),architectureMaterial(0x96714a,'timber'));trunk.position.y=h/2;g.add(trunk);let leafV=[],leafI=[];for(let k=0;k<9;k++){let a=k*Math.PI*2/9,len=h*(.36+.08*(k%3)),start=leafV.length/3;for(let j=0;j<=8;j++){let t=j/8,dist=len*t,y=h+.85*Math.sin(t*Math.PI)-1.5*t*t,w=.64*Math.sin(Math.PI*t);for(let side of [-1,1])leafV.push(Math.cos(a)*dist-Math.sin(a)*w*side,y,Math.sin(a)*dist+Math.cos(a)*w*side);if(j){let n=start+j*2;leafI.push(n-2,n-1,n,n-1,n+1,n);}}}let lg=new T.BufferGeometry();lg.setAttribute('position',new T.Float32BufferAttribute(leafV,3));lg.setIndex(leafI);lg.computeVertexNormals();g.add(new T.Mesh(lg,new T.MeshStandardMaterial({color:0x507d3c,roughness:.95,side:T.DoubleSide})));mergeVehicleParts(g);}
 for(let i=0;i<18;i++){let a=i*Math.PI/9; palm(ox+Math.cos(a)*(rx+10+i%3),oz+Math.sin(a)*(rz+10+i%4),8+i%4);}
 for(let [cx,cz] of desertVillageCenters.slice(0,5))for(let i=0;i<8;i++){let a=i*2.39996,rad=34+i*7;palm(cx+Math.cos(a)*rad,cz+Math.sin(a)*rad,7+i%4);}
 // Market stalls with shaded fabric roofs, shelving, baskets and timber supports.
 for(let i=0;i<10;i++){let xx=-875+(i%5)*13,zz=-1540+Math.floor(i/5)*19,yy=ground(xx,zz);if(!clearLand(xx,zz,6))continue;let g=new T.Group();g.position.set(xx,yy,zz);scene.add(g);box(9,.25,6,0x9c724b,0,.1,0,g);for(let a of [-1,1])for(let b of [-1,1])box(.22,3.1,.22,0x79502e,a*4,1.55,b*2.5,g);let color=[0xb85b38,0xd6bc84,0x59848b][i%3];for(let j=0;j<6;j++){let panel=box(1.52,.13,7,j%2?0xe9d5aa:color,-3.8+j*1.52,3.18,0,g);panel.rotation.x=.08;}box(6.8,.85,1.6,0x9e754c,0,.62,.8,g);for(let j=0;j<5;j++)box(.8,.5,.9,[0x8b5134,0xc69a52,0x73824a][j%3],-2.6+j*1.3,1.30,.8,g);mergeVehicleParts(g);obs.push({x:xx,z:zz,w:9,d:7,height:3.2,baseY:yy,color:'#b58a56',architecture:{roof:color,shape:'terrace'}});}
 let px=-220,pz=-1050,py=ground(px,pz);box(26,.3,18,0x77736a,px,py+.1,pz);for(let a of [-1,1]){box(.6,5,.6,0x817e73,px+a*10,py+2.5,pz);box(1.4,2,1,0xd7b56a,px+a*5,py+1,pz);}box(24,.6,12,0xb68c56,px,py+5,pz);box(24.2,.32,.25,0xe3cc9b,px,py+4.6,pz+6);box(24.2,.32,.25,0xe3cc9b,px,py+4.6,pz-6);for(let side of [-1,1])box(.6,5,.6,0x817e73,px+side*10,py+2.5,pz+4);
 // Instanced rock outcrops and sparse desert scrub, positioned away from driving lanes.
 let rocks=[],scrub=[];for(let i=0;i<1050;i++){let px=-2010+(i*137.91%2480),pz=-1650+(i*91.73%890);if(desertBlend(px,pz)<.58||oasisRadius(px,pz)<1.4||!clearLand(px,pz,3.3))continue;let yy=ground(px,pz);if(i%3===0)rocks.push({x:px,y:yy,z:pz,s:.7+i%5*.42});else scrub.push({x:px,y:yy,z:pz,s:.40+i%4*.21});}
 function scatter(list,geometry,color,rock){if(!list.length)return;let mesh=new T.InstancedMesh(geometry,M(color),list.length),o=new T.Object3D();for(let i=0;i<list.length;i++){let p=list[i];o.position.set(p.x,p.y+p.s*(rock?.32:.43),p.z);o.scale.set(p.s*(rock?1.4:1.1),p.s*(rock?.63:.75),p.s);o.rotation.set(rock?.15:0,i*2.39996,rock?.22:0);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);}mesh.computeBoundingSphere();scene.add(mesh);}
 scatter(rocks,new T.DodecahedronGeometry(1,0),0xb18c64,true);scatter(scrub,new T.IcosahedronGeometry(1,0),0x8b9158,false);
}
desertSite();


const fleet=[{name:'City Taxi',price:0,max:66,acc:7,cap:2,color:0xffc728,length:1},{name:'Comfort Sedan',price:50000,max:78,acc:9,cap:3,color:0x38aaff,length:1},{name:'Premium SUV',price:125000,max:87,acc:11,cap:4,color:0x526858,length:1.15},{name:'Trail SUV',price:250000,max:88,acc:11,cap:5,color:0x65715c,length:1.08,offRoad:true},{name:'Tesla Model S',price:400000,max:105,acc:18,cap:4,color:0xeceff2,length:1.06,electric:true},{name:'Cargo Truck',price:85000,max:51,acc:3.9,cap:1,color:0x64788e,length:1.45,service:'cargo'},{name:'Recovery Truck',price:65000,max:54,acc:4.2,cap:1,color:0xd39a3e,length:1.35,service:'recovery'},{name:'Biscayne Sport',price:520000,max:118,acc:21,cap:2,color:0x235276,length:1.02,sport:true}];
const busFleet=[{name:'City Bus',price:0,max:42,acc:3.4,cap:11,color:0x258aa1,length:1},{name:'Modern City Bus',price:80000,max:48,acc:4.1,cap:16,color:0x287e59,length:1.10},{name:'Intercity Bus',price:140000,max:51,acc:4.8,cap:22,color:0x356da3,length:1.22},{name:'Extended City Bus',price:220000,max:54,acc:5.6,cap:28,color:0xb68136,length:1.36},{name:'Premium Coach',price:300000,max:60,acc:6.6,cap:32,color:0x414e70,length:1.52}];
let metroBank378State=null,metroBank378Owner='';
function metroBank378(){let owner=typeof onlineUser!=='undefined'&&onlineUser?.id||'local';if(metroBank378State&&owner===metroBank378Owner)return metroBank378State;metroBank378Owner=owner;let data=null;try{data=JSON.parse(localStorage.getItem('metro-bank-378:'+owner)||'null')}catch{}metroBank378State=data&&Array.isArray(data.rows)&&data.totals?data:{since:Date.now(),opening:Number(cash)||0,rows:[],totals:{income:0,expense:0,taxi:0,bus:0}};if(metroBank378State.rows.length>3000){metroBank378State.rows.length=3000;metroBankSave378();}return metroBank378State;}
const metroFineDay409=86400000;function metroFineNormalize477(f){if(f&&!f.paidAt&&Number.isFinite(f.at)&&f.due===f.at+28800000*10){f.due=f.at+5*metroFineDay409;return true;}return false;}
function metroFines409(){let b=metroBank378();if(!Array.isArray(b.fines))b.fines=[];const previous=b.fines.length;b.fines=b.fines.filter(f=>f?.kind==='speed');let changed=previous!==b.fines.length;for(let f of b.fines)if(metroFineNormalize477(f))changed=true;if(changed)metroBankSave378();return b.fines;}
function metroFineAmount409(f,now=metroNow478()){return f.paidAt?f.paidAmount:now>=f.due?Math.ceil(f.amount*1.25):f.amount;}
function metroFineReason409(f){let L=metro405L;return f.kind==='speed'?L('Speeding','חריגה מהמהירות המותרת','Exceso de velocidad','Excès de vitesse')+' · '+f.speed+' / '+f.limit+' km/h'+(f.camera?' · '+L('Camera','מצלמה','Cámara','Caméra')+' '+f.camera:''):f.kind==='buslane'?L('Unauthorized bus lane use','נסיעה בנתיב תחבורה ציבורית','Uso no autorizado del carril bus','Usage interdit de la voie bus'):f.kind==='toll'?L('Unpaid toll','אגרת כביש שלא שולמה','Peaje impagado','Péage impayé'):f.kind==='red'?L('Red light violation','מעבר באור אדום','Semáforo en rojo','Feu rouge'):L('Traffic violation','עבירת תנועה','Infracción de tráfico','Infraction routière');}
function metroIssueFine409(kind,amount,data={}){if(kind!=='speed')return null;let at=metroNow478(),f={id:crypto.randomUUID(),kind,amount,at,due:at+5*metroFineDay409,...data};metroFines409().unshift(f);metroBankSave378();metroNotify405('traffic','citation','',0,{fineId:f.id,...f});try{cloudSave();}catch{}return f;}
function metroMergeFines409(incoming){let b=metroBank378(),m=new Map(metroFines409().map(f=>[f.id,f]));for(let f of Array.isArray(incoming)?incoming:[]){if(!f||f.kind!=='speed'||typeof f.id!=='string'||!Number.isFinite(f.amount)||f.amount<=0||!Number.isFinite(f.due))continue;metroFineNormalize477(f);let old=m.get(f.id);if(!old||(!old.paidAt&&f.paidAt))m.set(f.id,f);}b.fines=[...m.values()].sort((a,b)=>b.at-a.at);metroBankSave378();}
function metroPayFine409(id){let f=metroFines409().find(q=>q.id===id);if(!readyOnline||!f||f.paidAt)return false;let amount=metroFineAmount409(f);if(cash<amount||cloudBusy)return false;cash-=amount;f.paidAt=metroNow478();f.paidAmount=amount;metroBankSave378();metroBankRecord378(-amount,'fine',metroFineReason409(f));try{cloudSave();}catch{}return true;}
function metroBankSnapshot483(){let b=metroBank378();return {rows:b.rows.slice(0,3000),totals:{...b.totals},since:b.since,opening:b.opening};}
function metroBankMerge483(remote){if(!remote||!Array.isArray(remote.rows))return;let b=metroBank378(),m=new Map();for(let v of [...b.rows,...remote.rows])if(v&&typeof v.id==='string'&&Number.isFinite(v.at)&&Number.isFinite(v.amount))m.set(v.id,v);let rows=[...m.values()].sort((a,b)=>b.at-a.at||String(b.id).localeCompare(String(a.id))).slice(0,3000),totals={income:0,expense:0,taxi:0,bus:0};for(let v of rows){if(v.amount>0){totals.income+=v.amount;if(['taxi','tip','vip'].includes(v.kind))totals.taxi+=v.amount;if(v.kind==='bus')totals.bus+=v.amount;}else totals.expense-=v.amount;}for(let k of Object.keys(totals))totals[k]=Math.max(totals[k],Number(b.totals[k])||0,Number(remote.totals?.[k])||0);b.rows=rows;b.totals=totals;if(Number.isFinite(remote.since))b.since=Math.min(Number(b.since)||remote.since,remote.since);if(Number.isFinite(remote.opening))b.opening=remote.opening;metroBankSave378();}
function metroBankSave378(){try{localStorage.setItem('metro-bank-378:'+metroBank378Owner,JSON.stringify(metroBank378State))}catch{}}
function metroBankRecord378(amount,kind,detail=''){amount=Number(amount);if(!Number.isFinite(amount)||!amount)return;const b=metroBank378();b.rows.unshift({id:crypto.randomUUID(),at:Date.now(),amount,kind,detail:String(detail).slice(0,100),balance:Number(cash)});if(b.rows.length>3000)b.rows.length=3000;if(amount>0){b.totals.income+=amount;if(kind==='taxi'||kind==='tip'||kind==='vip')b.totals.taxi+=amount;if(kind==='bus')b.totals.bus+=amount;}else b.totals.expense-=amount;metroBankSave378();metroNotify405('bank',kind,String(detail),amount);}
const driverStats={distance:0,seconds:0,earnings:0,passengers:0,tips:0,busLines:0,cargo:0,recovery:0,qualityEvents449:0,qualityLoss449:0,reviews449:0,reviewPoints449:0};function loadDriverStats(p){for(let k of Object.keys(driverStats))driverStats[k]=Number.isFinite(p?.[k])?Math.max(0,p[k]):0;}let statsLastPosition=null;function tickDriverStats(dt){if(metroTestActive383){statsLastPosition=null;return;}if(statsLastPosition){let d=Math.hypot(x-statsLastPosition.x,z-statsLastPosition.z);if(d<Math.max(4,Math.abs(s)*dt*2+1)&&Math.abs(s)>.12){driverStats.distance+=d;driverStats.seconds+=dt;}}statsLastPosition={x,z};}
let vehicle=fleet[0],busVehicle=busFleet[0],owned=new Set([0]),ownedBuses=new Set([0]),rating=5,rides=0,comfort=1,rideStart=0,rideBudget=0;const discovered=new Set();
function garageOwned(p){const v=p?.garageVersion,ids=Array.isArray(p?.owned)?p.owned:[];if(v===3)return new Set([0,...ids.filter(i=>Number.isInteger(i)&&fleet[i]&&!fleet[i].service)]);if(v===2){const out=new Set([0,...ids.filter(i=>Number.isInteger(i)&&i>=0&&i<=4).map(i=>i===4?3:i)]);if(ids.includes(4))out.add(4);return out;}return new Set([0]);}function garageSelected(p,own){let i=p?.selected;if(p?.garageVersion===2&&i===4)i=3;return own.has(i)?i:0;}function taxiFareMultiplier(){return 1+fleet.indexOf(vehicle)*.32;}
function busFareMultiplier(){return 1+busFleet.indexOf(busVehicle)*.40;}
// Shape each selectable vehicle from the original high-resolution shell, once per selection.
function replacePlayerShell366(v){let style=fleet.indexOf(v),p=[[-4.72,-2.46,-1.04,1.64,3.36,3.56,1.60,1.84,2.12],[-4.72,-2.58,-.92,1.72,3.42,3.67,1.70,1.91,2.16],[-4.72,-2.22,-1.03,2.52,3.60,3.68,1.89,1.96,2.20],[-4.72,-2.51,-1.12,2.28,3.59,3.68,1.66,1.93,2.15],[-4.72,-2.66,-.78,1.58,3.60,3.25,1.72,1.56,1.99]][style]||[-4.72,-2.46,-1.04,1.64,3.36,3.56,1.60,1.84,2.12];let [nose,wind,roofA,roofB,tail,roof,noseW,hood,belt]=p;
 function mesh(o,rows,arches=[]){let prev=o.geometry, data=vehicleShellData(rows,arches),geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(data.v,3));geo.setIndex(data.ix);geo.computeVertexNormals();geo.computeBoundingSphere();o.geometry=geo;if(prev&&!taxiExt.userData.originalMeshes?.some(q=>q.geo===prev))prev.dispose();}
 for(let o of taxiExt.children){if(o.userData.bodySkin366)mesh(o,[[nose,noseW,.83,hood-.20],[nose+.25,2.0,.66,hood-.08],[nose+.75,2.16,.56,hood],[-2.78,2.18,.53,hood+.04],[-1.65,2.14,.53,belt-.08],[0,2.10,.53,belt],[2.86,2.18,.53,belt],[4.18,2.05,.65,belt-.17],[4.70,1.76,.82,belt-.32]],[[-2.78,.87],[2.86,.87]]);if(o.userData.glassSkin366)mesh(o,[[wind,1.80,belt-.07,belt],[wind+.42,1.73,belt-.05,belt+.36],[roofA,1.52,belt-.04,roof-.08],[roofB,1.55,belt-.04,roof-.06],[tail,1.79,belt-.06,belt]]);if(o.userData.evRoof){mesh(o,[[roofA-.08,1.32,roof-.20,roof-.10],[roofA+.16,1.55,roof-.14,roof],[roofB-.12,1.53,roof-.14,roof],[roofB+.09,1.30,roof-.18,roof-.07]]);}}
}
function customizeTaxiExterior(v){let style=fleet.indexOf(v);if(taxiExt.userData.selectedStyle===style)return;taxiExt.userData.selectedStyle=style;let base=taxiExt.userData.originalMeshes;if(!base){base=taxiExt.children.filter(o=>o.isMesh).map(o=>({o,geo:o.geometry}));taxiExt.userData.originalMeshes=base;}let pt=new T.Vector3(),inv=new T.Matrix4();for(let {o,geo} of base){if(o.geometry!==geo)o.geometry.dispose();if(style===0){o.geometry=geo;continue;}o.updateMatrix();inv.copy(o.matrix).invert();let g=geo.clone(),a=g.attributes.position;for(let i=0;i<a.count;i++){pt.fromBufferAttribute(a,i).applyMatrix4(o.matrix);let high=T.MathUtils.clamp((pt.y-2.03)/1.5,0,1),front=T.MathUtils.clamp((-pt.z-2.3)/2.4,0,1),rear=T.MathUtils.clamp((pt.z-1.1)/3.6,0,1);if(style===1){pt.z+=high*.24;pt.x*=1+.045*high;pt.y+=high*.12;}else if(style===2){pt.x*=1+.065*high;pt.z+=high*.53*rear;pt.y+=high*(.19+.16*rear);}else if(style===3){pt.z+=high*.40*rear;pt.y+=high*.16;pt.x*=1+.025*high;}else if(style===4){pt.y-=high*(.24+.12*rear)+front*.09;pt.z-=high*.22;pt.x*=1-.035*high;}pt.applyMatrix4(inv);a.setXYZ(i,pt.x,pt.y,pt.z);}a.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere();o.geometry=g;}
 let detail=taxiExt.userData.styleDetails;if(detail){taxiExt.remove(detail);detail.traverse(o=>{if(o.isMesh)o.geometry.dispose();});}detail=new T.Group();taxiExt.add(detail);taxiExt.userData.styleDetails=detail;
 let chrome=0xb6c5ce,dark=0x27323a;for(let side of [-1,1]){if(style===1){box(.045,.075,3.6,chrome,side*2.16,1.92,.1,detail);box(.42,.08,.08,chrome,side*1.42,.97,-4.68,detail);}if(style===2){box(.10,.15,3.8,dark,side*1.32,3.86,.4,detail);box(.22,.16,5.3,dark,side*2.17,.68,0,detail);box(.42,.23,.10,chrome,side*1.35,1.12,-4.73,detail);}if(style===3){for(let z of [-.75,.4,1.55]){box(.035,.08,.28,chrome,side*2.15,1.84,z,detail);box(.022,.9,.025,dark,side*2.13,1.35,z+.28,detail);}box(.045,.075,5.5,chrome,side*2.15,1.98,.3,detail);}if(style===4){box(.045,.055,.48,0x33414b,side*2.13,1.82,.65,detail);box(.53,.085,.065,0xbacbd1,side*1.15,1.56,-4.68,detail);}}if(style!==0)mergeVehicleParts(detail);replacePlayerShell366(v);}
// Per-model cabin and exterior detail, with existing screen and controls untouched.
var taxiStyleMaterialCache;
function metroCabinProfile364(bus,id){let count=bus?15:35;id=Math.max(0,Math.min(count-1,Math.floor(Number(id)||0)));let group=Math.floor(id/5),v=id%5;return {id,group,v,metal:[0x929b9e,0x4b555a,0xb6bab7,0x8c7966,0x6f8c99][v],trim:[0x343a3e,0x5a5047,0x4c5960,0x71604d,0x252a2e][(group+v)%5],layout:group%7};}
function metroCabinChoice364(bus){try{let key='metro-cabin-'+(bus?'bus':'car'),saved=localStorage.getItem(key);if(saved!==null)return metroCabinProfile364(bus,Number(saved));}catch(e){}return metroCabinProfile364(bus,0);}
function metroCabinDecor364(parent,bus){if(!parent)return;let old=parent.userData.cabinDecor364;if(old){parent.remove(old);old.traverse(o=>{if(o.isMesh)o.geometry.dispose();});}let g=new T.Group(),p=metroCabinChoice364(bus);parent.add(g);parent.userData.cabinDecor364=g;const B=(w,h,d,c,x,y,z)=>box(w,h,d,c,x,y,z,g);let v=p.v,k=p.layout;
 if(bus){for(let side of [-1,1]){B(.045,.038,3.5,p.metal,side*1.60,2.32,-5.3);B(.10,.11,.48,p.trim,side*1.61,1.78,-5.8);}for(let i=0;i<3+k;i++)B(.075,.038,.10,i%2?p.metal:p.trim,.55+i*.11,2.05,-6.20-v*.035);B(.27+v*.035,.045,.28,p.trim,1.05,1.89,-5.85);}
 else{for(let side of [-1,1]){B(.025,.08+v*.015,.65+k*.09,p.trim,side*1.67,1.83,.62);B(.027,.018,.60+k*.08,p.metal,side*1.64,1.89+v*.015,.62);}for(let j=0;j<2+k;j++)B(.067,.025,.07,j%2?p.metal:p.trim,-.16+j*.095,1.45,.23+v*.08);B(.30+v*.035,.035,.38+k*.045,p.trim,.02,1.43,.70);if(k>=3){B(.23,.025,.24,p.metal,.11,1.46,.71);}if(k%2===0){for(let j=0;j<3;j++)B(.045,.021,.065,p.metal,-.15+j*.09,1.46,.84);}}
}
function playerDash366(style,cabin){const profiles=[[.50,.68,0x30383d,0x59616a],[.62,.84,0x32383c,0x8d969c],[.76,.90,0x443c33,0x7b6a52],[.56,.82,0x4b4135,0x997c56],[.24,.46,0x25292c,0x9a8973]],p=profiles[style]||profiles[0];let [height,depth,trim,insert]=p;
 for(let o of taxiCabinShell.children){if(o.userData.oldDash366)o.visible=false;}
 roundedCabin(cabin,3.78,height,depth,.13,trim,0,2.05,-1.72,'leather');roundedCabin(cabin,3.64,.10,.28,.03,insert,0,2.13,-1.21,style===4||style===3?'wood':'metal');
 if(style===4){roundedCabin(cabin,3.56,.07,.15,.022,0x202529,0,2.23,-1.22);for(let i=0;i<4;i++)roundedCabin(cabin,.56,.045,.09,.016,0x12191d,-1.16+i*.78,2.24,-1.10);dashboardMount.position.set(.60,2.31,-.94);dashboardMount.scale.set(.94,.76,.82);dashboardMount.rotation.set(-.025,-.035,0);}
 else if(style===2){for(let side of [-1,1])cabinVent(cabin,side*1.46,2.28,-1.10,.32,.31);roundedCabin(cabin,.65,.17,.40,.05,0x343a3c,.25,1.85,-.78);}
 else if(style===3){roundedCabin(cabin,1.23,.12,.20,.035,0xa58a65,1.04,2.24,-1.09,'wood');roundedCabin(cabin,.51,.17,.42,.075,trim,.10,1.85,.23,'leather');}
 else{for(let i=0;i<3+style;i++){let dial=cyl(.055,.055,0x9ea6a8,.18+i*.14,1.82,-.89,cabin);dial.rotation.x=Math.PI/2;}}
}
function premiumTaxiDetails(style){
 let p=[
 [0x41464a,0x535c63,0x646d72,0x92999c,0x8da3b1],
 [0x303c45,0x566a79,0x697d89,0xb7c4cb,0x76b5d0],
 [0x4b443a,0x776c59,0x796c53,0x9eaaad,0xd3b583],
 [0x655a48,0xa09680,0x6e4634,0xc4bbb0,0xd9b06d],
 [0x343940,0x5d676f,0x87949a,0xc1cace,0x9faed9]
 ][style]||[0x41464a,0x535c63,0x646d72,0x92999c,0x8da3b1];
 let [leather,insert,trim,metal,ambient]=p,ev=style===4,suv=style===2,limo=style===3;
 const layout=[[.69,2.39,-.98,.79],[.68,2.43,-.99,.81],[.71,2.46,-1.0,.85],[.72,2.41,-.96,.87],[.64,2.47,-.94,.92]][style]||[.69,2.39,-.98,.79];dashboardMount.position.set(...layout.slice(0,3));dashboardMount.scale.setScalar(layout[3]);dashboardMount.rotation.set(-.055,-.15,0);wheelMount.scale.setScalar(suv?1.1:limo?1.06:ev?.92:1);
 let colors=new Map([[0x51463c,leather],[0x34302d,leather],[0x62564a,insert],[0x65594d,insert],[0x34302e,leather],[0x75604e,trim],[0x857362,trim],[0x3b3937,trim],[0x4f4237,leather],[0xb9afa0,metal],[0xc6b6a0,metal],[0x84a5b7,ambient]]);
 taxiStyleMaterialCache??=new WeakMap();
 for(let root of [taxiCabinShell,taxiUpgradeCabin])root?.traverse(o=>{if(!o.isMesh||!o.material?.color||o.material.transparent)return;let original=o.userData.cabinOriginalMaterial??o.material,color=colors.get(original.color.getHex());if(color===undefined)return;o.userData.cabinOriginalMaterial=original;let variants=taxiStyleMaterialCache.get(original);if(!variants){variants=new Map();taxiStyleMaterialCache.set(original,variants);}if(!variants.has(color)){let m=original.clone();m.color.setHex(color);variants.set(color,m);}o.material=variants.get(color);});
 if(interior.userData.premiumCabin){let old=interior.userData.premiumCabin;interior.remove(old);old.traverse(o=>{if(o.isMesh)o.geometry.dispose();});}
 let cabin=new T.Group();interior.add(cabin);interior.userData.premiumCabin=cabin;playerDash366(style,cabin);
 for(let side of [-1,1]){
  roundedCabin(cabin,.065,.30,1.16,.025,0x292f34,side*1.704,1.46,-.02);
  for(let row=0;row<5;row++)for(let j=0;j<8;j++)box(.012,.014,.012,0x60676b,side*1.667,1.34+row*.041,-.43+j*.103,cabin);
  roundedCabin(cabin,.16,.07,.30,.025,metal,side*1.63,2.04,-.51,'metal');
  box(.018,.016,2.35,ambient,side*1.71,2.16,.42,cabin);
  for(let zz of [.55,1.93]){roundedCabin(cabin,.12,.07,.55,.023,leather,side*.94,1.37,zz,'leather');}
 }
 roundedCabin(cabin,1.10,.09,.075,.022,metal,1.05,1.98,-.94,'metal');
 // Distinct center-console materials and details, clear of wheel and dashboard display.
 for(let j=0;j<(ev?2:4);j++)roundedCabin(cabin,.11,.035,.10,.012,j%2?metal:0x343a3d,.10+j*.14,1.44,.18,'plastic');
 for(let side of [-1,1]){roundedCabin(cabin,.06,.21,.62,.025,insert,side*1.68,1.82,.68,'leather');box(.025,.018,.55,metal,side*1.64,1.93,.68,cabin);}
 if(!ev){roundedCabin(cabin,.34,.055,.44,.04,trim,.05,1.40,.60,'leather');}else{roundedCabin(cabin,.44,.035,.62,.04,0x2b3034,.04,1.39,.65,'plastic');}
 if(ev){roundedCabin(cabin,1.01,.075,.11,.030,0x191f24,1.04,2.12,-1.03);for(let i=0;i<3;i++)box(.92,.014,.025,0x727f87,1.04,2.105+i*.022,-.957,cabin);}
 else for(let i=0;i<3;i++){let dial=cyl(.065,.052,metal,.20+i*.2,1.63,-.79,cabin);dial.rotation.x=Math.PI/2;}
 if(suv||limo){roundedCabin(cabin,.74,.10,.26,.035,0xd0c7b9,0,3.37,.70,'fabric');for(let j of [-1,1])box(.20,.024,.16,0xf4eddb,j*.20,3.31,.70,cabin);}
 if(limo){let rear=3.4*(fleet[style].length-1);for(let z of [2.7,3.9,5.1])if(z<3.0+rear){box(.85,.06,.35,0x686052,0,3.37,z,cabin);for(let side of [-1,1])box(.50,.023,.13,ambient,side*.6,3.31,z,cabin);}}
 // Independent exterior geometry, not part of the deformable original mesh.
 if(taxiExt.userData.premiumExterior){let old=taxiExt.userData.premiumExterior;taxiExt.remove(old);old.traverse(o=>{if(o.isMesh)o.geometry.dispose();});}
 let ext=new T.Group();taxiExt.add(ext);taxiExt.userData.premiumExterior=ext;
 let chrome=style===0?0x81898c:0xb3bfc5,black=0x242b30;
 for(let side of [-1,1]){
  for(let zz of [-1.2,1.0]){box(.027,.045,.33,chrome,side*2.175,1.85,zz,ext);box(.032,.07,.045,black,side*2.179,1.84,zz+.22,ext);}
  box(.065,.07,4.9,trim,side*2.10,.77,0,ext);
  for(let j=0;j<4;j++)box(.08,.08,.055,0x535f67,side*(.35+j*.36),1.07,4.746,ext);
  box(.38,.055,.055,0xf1a637,side*1.63,1.02,-4.67,ext);
  if(suv){box(.18,.20,5.1,black,side*2.15,.66,0,ext);for(let zz of [-1.25,1.3])box(.10,.09,1.04,0x8d999c,side*1.25,3.86,zz,ext);}
  if(limo){box(.05,.07,4.9,chrome,side*2.15,1.93,.32,ext);box(.09,.85,.13,black,side*1.64,2.63,.85,ext);}
  if(ev){box(.38,.035,.035,chrome,side*1.32,1.63,-4.78,ext);box(.025,.045,.45,black,side*2.15,1.84,1.12,ext);}
 }
 if(!ev){box(2.08,.065,.07,chrome,0,1.42,-4.80,ext);for(let j=0;j<5;j++)box(.31,.055,.075,black,(j-2)*.39,.99,-4.78,ext);}
 else box(2.08,.065,.075,0x252e34,0,1.03,-4.79,ext);
 mergeVehicleParts(ext);metroCabinDecor364(cabin,false);
}
// Original premium four-door sedan. The wheel pivots, signals and instrument texture stay live.
function metroExecutive445(active){
 let ext=taxiExt.userData.trailSUV517,cab=interior.userData.trailSUV517;
 if(!active){
  if(ext)ext.visible=false;if(cab)cab.visible=false;
  taxiCabinShell.visible=true;if(interior.userData.premiumCabin)interior.userData.premiumCabin.visible=true;
  if(taxiUpgradeCabin)taxiUpgradeCabin.visible=true;
  for(let o of taxiExt.children)if(o.userData.executiveHidden445){o.visible=o.userData.executivePrevious445;delete o.userData.executiveHidden445;delete o.userData.executivePrevious445;}
  applyElectricTrim();return;
 }
 if(!ext){
  ext=new T.Group();ext.name='Trail SUV exterior';taxiExt.add(ext);taxiExt.userData.trailSUV517=ext;
  const color=fleet[3].color,black=0x20262a,trim=0x252b2f,chrome=0xb7c0c4;
  const body=shell(ext,color,[[-4.72,1.72,.84,1.95],[-4.55,1.98,.70,2.08],[-4.15,2.12,.58,2.15],[-3.50,2.18,.53,2.18],[-2.78,2.20,.52,2.20],[-1.50,2.19,.53,2.21],[0,2.20,.53,2.22],[1.50,2.19,.53,2.22],[2.86,2.20,.53,2.21],[3.65,2.16,.58,2.22],[4.25,2.08,.65,2.18],[4.58,1.94,.74,2.12],[4.72,1.78,.83,2.00]],[[-2.78,.87],[2.86,.87]]);
  body.material.roughness=.28;body.material.metalness=.22;
  roundedCabin(ext,3.48,.22,5.14,.10,black,0,3.80,.43,'metal');
  for(let side of [-1,1]){
   cabinWindow([[side*2.12,2.20,-1.86],[side*2.12,2.20,.30],[side*1.72,3.61,.30],[side*1.72,3.61,-1.46]],ext);
   cabinWindow([[side*2.12,2.20,.48],[side*2.12,2.20,2.30],[side*1.70,3.61,2.30],[side*1.70,3.61,.48]],ext);
   cabinWindow([[side*2.12,2.22,2.43],[side*2.08,2.25,3.11],[side*1.70,3.57,2.75],[side*1.70,3.57,2.43]],ext);
   for(let z of [-1.82,.39,2.36])box(.15,1.44,.13,black,side*1.92,2.91,z,ext);
   box(.05,.09,.32,chrome,side*2.17,1.72,-1.05,ext);
   box(.05,.09,.32,chrome,side*2.17,1.72,.95,ext);
   box(.12,.16,.84,trim,side*2.17,.76,.30,ext);
   carArchTrim(ext,side*2.19,-2.78,.87,trim);carArchTrim(ext,side*2.19,2.86,.87,trim);
   for(let z of [-1.9,1.55])box(.07,.20,.12,trim,side*2.24,2.24,z,ext);
   let mirror=roundedCabin(ext,.25,.18,.48,.07,black,side*2.31,2.30,-1.85,'plastic');mirror.rotation.y=side*.10;
   box(.10,.10,4.45,trim,side*1.43,4.01,.40,ext);
  }
  cabinWindow([[-1.70,2.22,-2.34],[1.70,2.22,-2.34],[1.53,3.61,-1.55],[-1.53,3.61,-1.55]],ext);
  cabinWindow([[-1.61,2.22,3.16],[1.61,2.22,3.16],[1.48,3.54,2.76],[-1.48,3.54,2.76]],ext);
  box(3.10,.10,.14,trim,0,4.01,-1.18,ext);box(3.10,.10,.14,trim,0,4.01,1.56,ext);
  roundedCabin(ext,4.35,.34,.36,.08,trim,0,.92,-4.57,'plastic');
  roundedCabin(ext,4.20,.32,.40,.08,trim,0,.91,4.62,'plastic');
  box(1.40,.61,.10,black,0,1.54,-4.72,ext);
  for(let i=0;i<7;i++)box(.085,.49,.12,chrome,(i-3)*.18,1.54,-4.79,ext);
  for(let side of [-1,1]){
   let bezel=cyl(.255,.14,trim,side*1.57,1.77,-4.72,ext);bezel.rotation.x=Math.PI/2;
   let light=cyl(.195,.085,0xe6eee9,side*1.57,1.77,-4.80,ext);light.rotation.x=Math.PI/2;
   let original=taxi.userData.lights?.find(q=>!q.indicator&&q.side===side&&q.z<0)?.m;if(original)light.material=original;
   let signal=box(.22,.10,.07,0xe8a32d,side*1.57,1.48,-4.79,ext);
   let originalSignal=taxi.userData.lights?.find(q=>q.indicator&&q.side===side&&q.z<0)?.m;if(originalSignal)signal.material=originalSignal;
   let rear=box(.30,.74,.08,0xb42331,side*1.78,1.69,4.66,ext);
   let originalRear=taxi.userData.lights?.find(q=>!q.indicator&&q.side===side&&q.z>0)?.m;if(originalRear)rear.material=originalRear;
   let rearSignal=box(.22,.17,.09,0xe8a32d,side*1.78,1.82,4.71,ext);
   let originalBackSignal=taxi.userData.lights?.find(q=>q.indicator&&q.side===side&&q.z>0)?.m;if(originalBackSignal)rearSignal.material=originalBackSignal;
  }
  for(let i=0;i<2;i++){let hook=box(.12,.21,.12,chrome,(i?1:-1)*1.32,.73,-4.77,ext);hook.rotation.z=.30;}
  let spare=cyl(.57,.28,0x1c2023,0,2.70,4.88,ext);spare.rotation.x=Math.PI/2;
  let rim=cyl(.34,.30,0x747b7e,0,2.70,5.03,ext);rim.rotation.x=Math.PI/2;
  let ring=new T.Mesh(new T.TorusGeometry(.39,.035,8,28),M(0x30373a));ring.position.set(0,2.70,5.19);ext.add(ring);
  let hub=cyl(.12,.32,0xadb5b7,0,2.70,5.20,ext);hub.rotation.x=Math.PI/2;
  for(let i=0;i<5;i++){let bolt=cyl(.025,.33,0x252b2f,Math.cos(i*Math.PI*2/5)*.22,2.70+Math.sin(i*Math.PI*2/5)*.22,5.20,ext);bolt.rotation.x=Math.PI/2;}
   }
 if(!cab){
  cab=new T.Group();cab.name='Trail SUV interior';interior.add(cab);interior.userData.trailSUV517=cab;
  const R=(w,h,d,r,c,x,y,z,k='leather')=>roundedCabin(cab,w,h,d,r,c,x,y,z,k);
  R(3.86,.16,6.92,.08,0x292d30,0,1.12,.05,'fabric');
  R(3.78,.48,.40,.12,0x30363b,0,2.15,-1.76,'leather');
  R(2.32,.28,.34,.09,0x242a2e,0,1.91,-.86,'leather');
  R(1.10,.61,.32,.08,0x171d22,0,2.40,-1.10,'plastic');
  R(.92,.50,.03,.02,0x2d5670,0,2.42,-.92,'plastic');
  mountInstruments(cab,-.97,2.48,-1.30,1.24,.44);
  for(let side of [-1,1]){cabinVent(cab,side*.36,2.16,-1.49,.48,.20);cabinSeat(cab,side*.94,-.46,1.43,1.34,side<0);}
  R(.34,.55,1.40,.12,0x343a3f,0,1.55,-.05,'fabric');
  R(.72,.12,.56,.05,0x655f53,0,1.88,.23,'leather');
  cabinSeat(cab,-1.03,2.13,1.42,1.15,false);cabinSeat(cab,0,2.16,1.42,1.00,false);cabinSeat(cab,1.03,2.13,1.42,1.15,false);
  R(3.28,.16,5.26,.08,0x292d30,0,3.67,.44,'fabric');
 }
 ext.visible=true;cab.visible=true;taxiCabinShell.visible=false;taxiUpgradeCabin.visible=false;if(interior.userData.premiumCabin)interior.userData.premiumCabin.visible=false;
 for(let o of taxiExt.children){if(o===ext||o.userData.rollingWheel)continue;if(!o.userData.executiveHidden445){o.userData.executivePrevious445=o.visible;o.userData.executiveHidden445=true;}o.visible=false;}
 dashboardMount.position.set(.70,2.38,-1.04);dashboardMount.scale.set(.88,.84,.88);dashboardMount.rotation.set(-.05,-.10,0);wheelMount.scale.setScalar(1.08);
}
function metroFleetFinish517(v){
 const style=fleet.indexOf(v),old=taxiExt.userData.finish517;
 if(old){taxiExt.remove(old);old.traverse(o=>{if(o.isMesh)o.geometry.dispose();});}
 if(style===3)return;
 const g=new T.Group();g.name='Vehicle finish details 517';taxiExt.add(g);taxiExt.userData.finish517=g;
 const dark=0x252b30,chrome=0xb7c2c8;
 for(let side of [-1,1]){
  if(style===0){
   box(.04,.28,2.06,0x171b1d,side*2.14,1.47,.25,g);
   for(let row=0;row<2;row++)for(let col=0;col<7;col++)box(.025,.105,.135,(row+col)%2?0xffd23f:0xf4f0d9,side*2.17,1.405+row*.13,-.68+col*.225,g);
   box(.038,.055,4.9,0xfff0ac,side*2.13,.91,.10,g);
  }else if(style===1){
   box(.035,.055,5.3,chrome,side*2.14,1.93,.15,g);
   for(let z of [-1.25,.78]){box(.05,.075,.31,chrome,side*2.16,1.66,z,g);box(.02,.62,.025,dark,side*2.14,1.36,z+.43,g);}
  }else if(style===2){
   for(let z of [-2.78,2.86])carArchTrim(g,side*2.18,z,.87,dark);
   box(.12,.14,5.5,dark,side*2.17,.73,.15,g);
   box(.12,.12,4.9,dark,side*1.42,3.81,.20,g);
  }else if(style===4){
   box(.04,.07,5.1,0x263039,side*2.13,.88,.15,g);
   for(let z of [-1.20,.85])box(.035,.045,.32,0xbacbd1,side*2.15,1.68,z,g);
   box(.035,.05,5.25,0x37444c,side*2.13,1.95,.18,g);
  }
 }
 if(style===2){box(3.05,.08,.13,dark,0,3.81,-1.15,g);box(3.05,.08,.13,dark,0,3.81,1.45,g);}
}
function applyTaxiModel(){
 applyTaxiPaint(vehicle.color);customizeTaxiExterior(vehicle);metroFleetFinish517(vehicle);let k=vehicle.length;taxiExt.scale.z=k;taxiExt.scale.y=vehicle.offRoad?1.08:vehicle===fleet[2]?1.12:1;taxi.userData.hitL=4.73*k;taxi.userData.bodyHeight=vehicle.offRoad?4.12:vehicle===fleet[2]?4.18:vehicle.electric?3.22:vehicle===fleet[0]?3.55:3.66;taxi.userData.bodyType=vehicle.offRoad||vehicle===fleet[2]?'suv':k>1.3?'limousine':vehicle.electric?'fastback':'sedan';applyElectricTrim();for(let o of taxi.children){if(o===taxiSign||o.material===signMaterial)o.position.y=taxi.userData.bodyHeight+.12;}dashForce=true;
 for(let w of wheelPivots(taxi)){let u=w.userData;if(u.originalZ===undefined)u.originalZ=u.baseZ;u.baseZ=u.originalZ*k;}
 if(taxiUpgradeCabin){taxiUpgradeCabin.traverse(o=>{if(o.isMesh)o.geometry.dispose();});taxiUpgradeCabin.clear();}else{taxiUpgradeCabin=new T.Group();interior.add(taxiUpgradeCabin);}let rearExtension=3.40*(k-1);taxiRearEnclosure.position.z=rearExtension;for(let i=3;i<vehicle.cap&&!vehicle.executive;i++){let row=Math.floor((i-3)/2),px=i%2?-.94:.94,pz=4.3+row*1.75;cabinSeat(taxiUpgradeCabin,px,pz,1.34,.86,false);}
 if(rearExtension>.01&&!vehicle.executive){let mid=2.10+rearExtension/2;roundedCabin(taxiUpgradeCabin,3.8,.16,rearExtension+.18,.05,0x343332,0,1.13,mid,'fabric');roundedCabin(taxiUpgradeCabin,2.88,.13,rearExtension+.18,.05,0xb8b5ac,0,3.48,mid,'fabric');for(let side of [-1,1]){roundedCabin(taxiUpgradeCabin,.20,1.02,rearExtension+.18,.075,0x34302e,side*1.84,1.68,mid,'leather');cabinWindow([[side*1.78,2.13,2.10],[side*1.78,2.13,2.10+rearExtension],[side*1.40,3.42,2.10+rearExtension],[side*1.40,3.42,2.10]],taxiUpgradeCabin);}}
 premiumTaxiDetails(fleet.indexOf(vehicle));metroExecutive445(!!vehicle.offRoad);
}
let taxiUpgradeCabin=null,evTrim=null,playerServiceModel=null,playerServiceType=null,playerServiceLoad=null,playerTaxiWheelList=null;const evRoofMaterial=new T.MeshPhysicalMaterial({color:0x18252f,metalness:.22,roughness:.17,clearcoat:1,side:T.DoubleSide});function applyElectricTrim(){const ev=!!vehicle.electric;for(let o of taxiExt.children){if(o.userData.evGrille)o.visible=!ev;if(o.userData.evRoof){if(!o.userData.normalRoofMaterial)o.userData.normalRoofMaterial=o.material;if(ev)o.material=evRoofMaterial;else{o.material=o.userData.normalRoofMaterial.clone();o.material.color.setHex(vehicle.color);o.userData.normalRoofMaterial=o.material;}}}if(!evTrim){evTrim=new T.Group();taxiExt.add(evTrim);const nose=box(2.48,.33,.10,0xeceff2,0,1.23,-4.72,evTrim);nose.userData.evPaint=true;box(2.15,.13,.075,0x24292e,0,.87,-4.69,evTrim);box(.24,.035,.045,0xb9c4ca,0,1.50,-4.79,evTrim);box(.035,.14,.045,0xb9c4ca,0,1.43,-4.79,evTrim);}evTrim.visible=ev;}

function makePlayerWorkTruck(service){
 let g=new T.Group(),l=7.4,w=2.03,c=service==='cargo'?0x64788e:0xd39a3e;
 g.userData={kind:'truck',hitW:w+.12,hitL:l,bodyHeight:4.6,bodyType:'truck',bodyColor:c};
 box(3.6,.65,14,0x35404a,0,.78,0,g);formed(g,c,[[-7.06,1.74,1.08,3.98],[-6.88,1.96,1.03,4.32],[-6.15,2.03,1.00,4.48],[-3.30,2.03,1.00,4.48],[-2.72,1.88,1.08,4.29]]);box(3.5,1.13,.08,0x35556d,0,3.04,-6.99,g);
 for(let side of [-1,1]){box(.08,1.10,2,0x35556d,side*2.01,3.02,-4.9,g);box(.27,.30,.42,0x313d48,side*2.25,2.95,-5.8,g);box(.16,.15,.35,0xa9b3b8,side*2.04,1.52,-4.9,g);for(let zz of [-5.1,2.8,5.1])vehicleWheel(g,side*1.79,zz,.83,.65);}
 box(3.75,.45,.20,0x3f4a51,0,1.03,-7.12,g);box(2.6,.48,.12,0x343b43,0,1.77,-7.02,g);vehicleLight(g,3.9,1.34,-7.20,true);vehicleLight(g,3.9,1.16,7.12,false);
 box(4.03,.32,9.6,0x58646b,0,1.12,2.0,g);for(let side of [-1,1])box(.12,.14,9.4,0xb7b9b0,side*1.91,1.34,2.0,g);
 if(service==='cargo'){for(let side of [-1,1])box(.13,.54,9.3,c,side*1.98,1.60,2.0,g);box(3.95,.52,.13,c,0,1.6,6.70,g);box(3.8,1.7,.16,c,0,2.14,-2.65,g);}
 else{box(3.4,.28,.40,0x84919a,0,4.0,-4.5,g);box(1.7,.23,.37,0xe2b548,0,4.13,-4.5,g);box(.30,1.1,.30,0x59636c,0,1.92,-2.4,g);}
 vehicleExteriorDetails(g,w,l,4.6,'truck',service==='cargo'?5:9);
 const cab=new T.Group();cab.name='Service truck cockpit';g.add(cab);cab.visible=false;
 roundedCabin(cab,3.78,.16,4.04,.07,0x4a5357,0,1.15,-4.86,'rubber');
 roundedCabin(cab,3.75,.23,3.75,.09,0xb5b9b8,0,4.13,-4.87,'fabric');
 roundedCabin(cab,3.65,.47,1.05,.18,0x282f35,0,2.23,-6.45,'leather');roundedCabin(cab,1.15,.32,.96,.12,0x3c464d,.56,2.09,-5.89);for(let j=0;j<2;j++)roundedCabin(cab,.48,.18,.44,.055,0x1d272d,1.16,1.97,-5.24+j*.48);for(let j=0;j<3;j++)roundedCabin(cab,.85,.34,.62,.08,0x747c7e,(j-1)*1.02,3.87,-6.00,'plastic');
 roundedCabin(cab,3.55,.12,.30,.05,0x5a666c,0,2.46,-6.02,'metal');
 cabinSeat(cab,-.98,-4.13,1.53,1.23,true);cabinSeat(cab,.98,-4.13,1.53,1.23,false);
 for(let side of [-1,1]){
  roundedCabin(cab,.20,1.12,3.65,.09,0x3c444a,side*1.84,1.91,-4.86,'leather');
  roundedCabin(cab,.27,.12,1.45,.05,0x69747a,side*1.75,2.27,-4.63);
  box(.11,1.47,.12,0x2b3338,side*1.79,3.33,-6.73,cab);
  box(.14,1.43,.15,0x2b3338,side*1.79,3.33,-3.06,cab);
  cabinVent(cab,side*1.40,2.42,-5.96,.41,.15);
 }
 cabinWindow([[-1.79,2.50,-6.75],[1.79,2.50,-6.75],[1.79,4.01,-6.75],[-1.79,4.01,-6.75]],cab);
 mountInstruments(cab,-.98,2.58,-5.96,1.17,.42);
 let wm=new T.Group();wm.position.set(-.98,2.42,-5.38);wm.rotation.x=-.85;cab.add(wm);
