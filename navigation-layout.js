/* Taxi City — Tesla-inspired three-column navigation layout */
(()=>{
  'use strict';
  const originalUpdate=window.updateDashboard;
  if(typeof originalUpdate!=='function') return;
  let lastPaint=0;
  const txt=(en,he)=>typeof nav306Text==='function'?nav306Text(en,he):((typeof signIsHebrew==='function'&&signIsHebrew())?he:en);
  const label=(c,value,x,y,size,color,weight='600',align='left')=>{
    c.save();c.font=weight+' '+size+'px Arial';c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';
    c.direction=(typeof signIsHebrew==='function'&&signIsHebrew())?'rtl':'ltr';
    c.fillText(String(value??''),x,y);c.restore();
  };
  function paintThreeColumnLayout(now){
    if(typeof dashContextReady==='function'&&!dashContextReady())return;
    if(!dashOutput||!dashCanvas||!dashWork||typeof nav306DrawMap!=='function'||typeof nav306DrawSidebar!=='function')return;
    if(now-lastPaint<65)return;
    lastPaint=now;
    const c=dashOutput,dark=typeof nightLevel!=='undefined'&&nightLevel>.55;
    const leftW=260,routeW=180,mapX=leftW+routeW,mapW=800-mapX,contentH=438;
    c.save();
    try{
      c.setTransform(dashCanvas.width/800,0,0,dashCanvas.height/480,0,0);
      c.globalAlpha=1;c.globalCompositeOperation='source-over';c.imageSmoothingEnabled=true;
      c.fillStyle=dark?'#20272e':'#edf0f2';c.fillRect(0,0,800,480);

      // LEFT: keep the existing live vehicle/road visualization and its dashboard HUD.
      // The source is the game's own rendered scene, not a fabricated lane-view crop.
      const vehicleViewW=Math.min(640,dashWork.width);
      c.drawImage(dashWork,0,0,vehicleViewW,dashWork.height,
        0,0,leftW,contentH);

      // CENTER: the real route/stop/turn list, driven by the existing route state.
      nav306DrawSidebar(c,leftW,routeW,now,dark);

      // RIGHT: large, light Tesla-style route map with the actual game route and markers.
      c.fillStyle=dark?'#202a32':'#e8edf0';c.fillRect(mapX,0,mapW,contentH);
      nav306DrawMap(c,mapX,0,mapW,contentH,now);

      // Distinct, restrained dividers between the three independent panels.
      c.strokeStyle=dark?'#596570':'#c6cfd5';c.lineWidth=1;
      c.beginPath();c.moveTo(leftW,0);c.lineTo(leftW,contentH);
      c.moveTo(mapX,0);c.lineTo(mapX,contentH);c.stroke();

      // Bottom information strip shared by all three panels.
      c.fillStyle=dark?'#171f26':'#f7f8f9';c.fillRect(0,contentH,800,42);
      const active=target>=0&&!!(job||busLine||policeCase||georgeActive||richEnd||
        (typeof activeManualRoadGoal==='function'&&activeManualRoadGoal()));
      if(active){
        const q=typeof nav306Ahead==='function'?nav306Ahead():{meters:Infinity,turn:null};
        const arrow=q.turn?.kind==='left'?'↰':q.turn?.kind==='right'?'↱':q.turn?.kind==='uturn'?'↶':'↑';
        label(c,arrow+'  '+nav306Distance(q.meters),12,458,13,dark?'#f0f4f7':'#263541','700');
        const eta=typeof routeEtaSeconds==='function'?routeEtaSeconds():NaN;
        const etaText=Number.isFinite(eta)?routeEtaLabel(eta,signIsHebrew()):'—';
        label(c,txt('ARRIVAL','הגעה')+' '+routeArrivalLabel()+'  ·  '+etaText,795,458,12,dark?'#e0e7ed':'#455560','600','right');
      }else{
        label(c,txt('Select a ride or bus line to preview the route','בחר נסיעה או קו אוטובוס כדי לראות את המסלול'),
          14,458,12,dark?'#d6dfe6':'#4d5d68','600');
      }
    }catch(err){console.warn('Three-column navigation layout recovery',err);}
    finally{c.restore();}
    if(dashTexture)dashTexture.needsUpdate=true;
  }
  window.updateDashboard=function(now,urgent){
    const result=originalUpdate.call(this,now,urgent);
    try{paintThreeColumnLayout(Number.isFinite(now)?now:performance.now());}
    catch(err){console.warn('Three-column navigation frame',err);}
    return result;
  };
  window.metroNavLayoutDiagnostics=()=>({
    build:'324',layout:'tesla-three-panel',
    panels:{vehicle:260,routeInstructions:180,map:360},
    mapStyle:'existing game atlas with active route and markers',
    routeState:target>=0?'active':'preview'
  });
})();