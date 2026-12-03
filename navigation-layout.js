/* Taxi City navigation display layout — release 321 */
(()=>{
  'use strict';
  const originalUpdate=window.updateDashboard;
  if(typeof originalUpdate!=='function') return;
  let lastPaint=0, laneBuffer=null, laneCtx=null;
  const txt=(en,he)=>typeof nav306Text==='function'?nav306Text(en,he):((typeof signIsHebrew==='function'&&signIsHebrew())?he:en);
  const rounded=(c,x,y,w,h,r,fill,stroke)=>{
    c.beginPath();c.roundRect(x,y,w,h,r);
    if(fill){c.fillStyle=fill;c.fill();}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.stroke();}
  };
  const text=(c,value,x,y,size,color,weight='600',align='left')=>{
    c.save();c.font=weight+' '+size+'px Arial';c.fillStyle=color;c.textAlign=align;
    c.textBaseline='middle';c.direction=(typeof signIsHebrew==='function'&&signIsHebrew())?'rtl':'ltr';
    c.fillText(String(value??''),x,y);c.restore();
  };
  function ensureLaneBuffer(){
    if(!laneBuffer){laneBuffer=document.createElement('canvas');laneCtx=laneBuffer.getContext('2d',{alpha:false});}
    const h=dashWork.height,w=Math.max(1,Math.min(dashWork.width,Math.round(h*200/438)));if(laneBuffer.width!==w||laneBuffer.height!==h){laneBuffer.width=w;laneBuffer.height=h;}
  }
  function drawLaneVisualization(c,now,dark){
    const panelX=600,panelW=200,panelH=438;
    rounded(c,panelX,0,panelW,panelH,0,dark?'#1c252e':'#dfe5e9');
    try{
      ensureLaneBuffer();
      const srcW=laneBuffer.width,centerX=Math.floor(dashWork.width*.2513),srcX=Math.max(0,Math.min(dashWork.width-srcW,Math.floor(centerX-srcW/2)));
      laneCtx.fillStyle=dark?'#252a30':'#e2e5e7';laneCtx.fillRect(0,0,srcW,dashWork.height);
      laneCtx.drawImage(dashWork,srcX,0,srcW,dashWork.height,0,0,srcW,dashWork.height);
      c.drawImage(laneBuffer,0,0,srcW,dashWork.height,panelX,0,panelW,panelH);
    }catch(err){
      rounded(c,panelX,0,panelW,panelH,0,dark?'#28323c':'#e8ecef');
      text(c,txt('Lane view','תצוגת נתיבים'),panelX+100,220,14,dark?'#f3f6f8':'#263441','700','center');
    }
    c.fillStyle=dark?'rgba(19,27,35,.94)':'rgba(248,250,251,.94)';c.fillRect(panelX,0,panelW,82);
    const q=typeof nav306Ahead==='function'?nav306Ahead():{turn:null,meters:Infinity,eta:null};
    const turn=q.turn,arrow=turn?.kind==='left'?'↰':turn?.kind==='right'?'↱':turn?.kind==='uturn'?'↶':'↑';
    text(c,arrow,panelX+25,34,30,dark?'#ffffff':'#263746','700','center');
    text(c,nav306Distance?.(q.meters)??'—',panelX+52,25,17,dark?'#ffffff':'#202d38','700');
    const maneuver=turn?.kind==='left'?txt('Turn left','פנה שמאלה'):turn?.kind==='right'?txt('Turn right','פנה ימינה'):turn?.kind==='uturn'?txt('U-turn','פניית פרסה'):txt('Continue straight','המשך ישר');
    text(c,maneuver,panelX+52,53,10,dark?'#c5d0d9':'#566571','500');
    c.fillStyle=dark?'rgba(19,27,35,.92)':'rgba(248,250,251,.94)';c.fillRect(panelX,panelH-43,panelW,43);
    const limit=typeof dashHudLane!=='undefined'&&dashHudLane?speedLimit(dashHudLane.e):'—';
    text(c,Math.round(Math.abs(s)*100/60)+' km/h',panelX+10,panelH-23,13,dark?'#ffffff':'#263441','700');
    text(c,txt('LIMIT','מותר')+' '+limit,panelX+190,panelH-23,10,dark?'#c5d0d9':'#64727d','600','right');
    c.strokeStyle=dark?'#52616d':'#c4cdd3';c.beginPath();c.moveTo(panelX,0);c.lineTo(panelX,panelH);c.stroke();
  }
  function drawActiveSummary(c,now,dark){
    const ink=dark?'#f2f5f7':'#253441',muted=dark?'#c0cbd3':'#667782';
    const q=typeof nav306Ahead==='function'?nav306Ahead():{meters:Infinity,eta:null};
    const title=busMode&&busLine?(txt('BUS LINE','קו אוטובוס')+' '+(busLine.number||'')):job?txt(job.stage===1?'TO DESTINATION':'TO PICKUP',job.stage===1?'אל היעד':'לאיסוף'):txt('ACTIVE ROUTE','מסלול פעיל');
    rounded(c,14,12,265,66,9,dark?'rgba(24,34,44,.93)':'rgba(255,255,255,.94)',dark?'#52616d':'#d4dde3');
    text(c,title,27,31,12,ink,'700');
    const next=q.turn?.kind==='left'?txt('Next: turn left','הבא: פנייה שמאלה'):q.turn?.kind==='right'?txt('Next: turn right','הבא: פנייה ימינה'):txt('Next: continue','הבא: המשך ישר');
    text(c,next,27,54,10,muted,'500');
    rounded(c,14,388,265,38,8,dark?'rgba(24,34,44,.93)':'rgba(255,255,255,.94)',dark?'#52616d':'#d4dde3');
    let sub=busMode&&busLine?(txt('Next stop','התחנה הבאה')+' · '+(busStopName?.(busLine.stops?.[busStopIndex])||'')):job?(txt(job.stage===1?'Drop-off':'Pickup',job.stage===1?'הורדה':'איסוף')+' · '+(job.stage===1?dispatchAddress(job.b):dispatchAddress(job.a))):txt('Route guidance active','הניווט פעיל');
    text(c,sub,25,407,10,ink,'600');
  }
  function paintLayout(now){
    if(typeof dashContextReady==='function'&&!dashContextReady())return;
    if(!dashOutput||!dashCanvas||!dashWork||typeof nav306DrawMap!=='function')return;
    if(now-lastPaint<70)return;lastPaint=now;
    const c=dashOutput,dark=typeof nightLevel!=='undefined'&&nightLevel>.55;
    c.save();
    try{
      c.setTransform(dashCanvas.width/800,0,0,dashCanvas.height/480,0,0);
      c.globalAlpha=1;c.globalCompositeOperation='source-over';
      c.fillStyle=dark?'#202a33':'#eef2f4';c.fillRect(0,0,800,480);
      const active=target>=0&&!!(job||busLine||policeCase||georgeActive||richEnd||(typeof activeManualRoadGoal==='function'&&activeManualRoadGoal()));
      if(!active){
        // Pre-trip: compact route/line list on the left, large live map on the right.
        nav306DrawSidebar(c,0,200,now,dark);
        nav306DrawMap(c,200,0,600,438,now);
        c.fillStyle=dark?'#202a33':'#f1f4f6';c.fillRect(0,438,800,42);
        text(c,txt('Choose a ride or bus line, then start navigation','בחר נסיעה או קו אוטובוס ואז התחל ניווט'),16,459,11,dark?'#d6dfe6':'#4d5d68','600');
        c.strokeStyle=dark?'#52616d':'#c5cfd5';c.beginPath();c.moveTo(200,0);c.lineTo(200,438);c.stroke();
      }else{
        // Active trip: 75% map and route progress, 25% Tesla-like lane-level driving visualization.
        nav306DrawMap(c,0,0,600,438,now);
        drawActiveSummary(c,now,dark);
        drawLaneVisualization(c,now,dark);
        c.fillStyle=dark?'#202a33':'#f1f4f6';c.fillRect(0,438,800,42);
        const eta=typeof routeEtaSeconds==='function'?routeEtaSeconds():NaN;
        const etaLabel=Number.isFinite(eta)?routeEtaLabel(eta,signIsHebrew()):'—';
        text(c,txt('Remaining','נותר')+' '+nav306Distance(remainingRoadDistance()),16,459,11,dark?'#e0e7ed':'#455662','600');
        text(c,txt('ETA','הגעה')+' '+etaLabel,580,459,11,dark?'#e0e7ed':'#455662','600','right');
        c.strokeStyle=dark?'#52616d':'#c5cfd5';c.beginPath();c.moveTo(600,0);c.lineTo(600,480);c.stroke();
      }
    }catch(err){console.warn('Navigation layout recovery',err);}
    finally{c.restore();}
    if(dashTexture)dashTexture.needsUpdate=true;
  }
  window.updateDashboard=function(now,urgent){
    const result=originalUpdate.call(this,now,urgent);
    try{paintLayout(Number.isFinite(now)?now:performance.now());}catch(err){console.warn('Navigation layout frame',err);}
    return result;
  };
  window.metroNavLayoutDiagnostics=()=>({
    layout:'route-list-map / 75-25-map-lane',
    active:target>=0&&!!(job||busLine||policeCase||georgeActive||richEnd),
    leftWidth:600,rightWidth:200,
    routePanelWidth:200,
    language:typeof uiLang!=='undefined'?uiLang:'unknown'
  });
})();