 for(let i=0;i<9;i++){let a=i*6.283/9,xx=-850+Math.cos(a)*33,zz=-1360+Math.sin(a)*23;if(Math.hypot(xx-x,zz-z)>135)continue;objectAt(xx,zz,()=>{let p=local(xx,zz),b=proj(p),top=local(xx,zz,9),t=proj(top);c.strokeStyle=darkMode?'#9f9f9f':'#ababab';c.lineWidth=Math.max(1.4,b[2]*.7);c.beginPath();c.moveTo(b[0],b[1]);c.lineTo(t[0],t[1]);c.stroke();for(let j=0;j<6;j++){let a=j*Math.PI/3,dx=Math.cos(a)*4.5,dz=Math.sin(a)*4.5;polygon([top,local(xx+dx*.52-dz*.15,zz+dz*.52+dx*.15,9.15),local(xx+dx,zz+dz,8.7),local(xx+dx*.52+dz*.15,zz+dz*.52-dx*.15,9.15)],darkMode?'#9f9f9f':j%2?'#bdbdbd':'#afafaf');}},135);}

 // Render small faceted 3D vehicle models from actual positions and headings.
 let objects=[];function addVehicle(g,color,ego=false,a=null){let p=g.position,q=local(p.x,p.z,0,p.y);if(!ego&&(q.v< -38||q.v>detect+50||Math.abs(q.u)>120||Math.abs(p.y-y)>24))return;let status=dashTrafficStatus(g,a,now);Object.assign(status,nav306VehicleState(g,a,ego,now));status.stopped=!!a&&Number.isFinite(a.v)&&Math.abs(a.v)<.5;status.slow=!!a&&!status.stopped&&(a.braking||a.e&&Number.isFinite(a.v)&&Math.abs(a.v)<npcRoadSpeed(a.e)*.55);if(a&&incidentActive(a,now)){status.signal=2;status.brake=true;}if(rear&&!ego&&Math.abs(p.y-y)<4){let w=g.userData.hitW||2.2,l=g.userData.hitL||4.7,angle=g.rotation.y-h,halfW=Math.abs(Math.cos(angle))*w+Math.abs(Math.sin(angle))*l,halfL=Math.abs(Math.cos(angle))*l+Math.abs(Math.sin(angle))*w,gap=q.v-(taxi.userData.hitL||4.7)-halfL;if(q.v>0&&Math.abs(q.u)<(taxi.userData.hitW||2.2)+halfW+.8)status.level=gap<2?2:gap<7?1:0;else status.level=0;}objects.push({g,color:ego?currentVehicleColor():status.level===2?'#f04f50':status.level===1?'#e3a456':darkMode?'#cecece':'#eeeeee',q,ego,status});}
 for(let a of ai)if(!a.g.userData.overlapHidden)addVehicle(a.g,'#eeeeee',false,a);for(let g of parkedCars)if(!g.userData.overlapHidden)addVehicle(g,'#dedede');for(let a of peers.values())if(!a.g.userData.overlapHidden)addVehicle(a.g,'#dedede');addVehicle(taxi,'#ffd12c',true);
 objects.sort((a,b)=>b.q.v-a.q.v);
 for(let {g,color,q,ego,status} of objects){dashObjects.push({depth:q.v,ego,draw:()=>{let p=g.position,w=g.userData.hitW||2.22,l=g.userData.hitL||4.73,ang=g.rotation.y,cf=-Math.sin(ang),cz=-Math.cos(ang),cr=Math.cos(ang),sr=-Math.sin(ang);const pt=(u,v,height)=>local(p.x+u*cr+v*cf,p.z+u*sr+v*cz,height,p.y);
 function lamps(){let flash=Math.floor(now/360)%2===0;for(let side of [-1,1]){let u=side*w*.68;polygon([pt(u-.28,-l-.06,1.02),pt(u+.28,-l-.06,1.02),pt(u+.28,-l-.06,1.30),pt(u-.28,-l-.06,1.30)],status.brake?'#e64145':'#90353b');if(status.reverse)polygon([pt(u-.22,-l-.08,.72),pt(u+.22,-l-.08,.72),pt(u+.22,-l-.08,.98),pt(u-.22,-l-.08,.98)],'#fffde9');if(flash&&(status.signal===side||status.signal===2))for(let z of [-l-.08,l+.08])polygon([pt(u-.20,z,.76),pt(u+.20,z,.76),pt(u+.20,z,.99),pt(u-.20,z,.99)],'#ffb51d');}}
 if((ego&&busMode)||g.userData.kind&&['bus','truck','van'].includes(g.userData.kind)){let kind=ego&&busMode?'bus':g.userData.kind,bus=kind==='bus',truck=kind==='truck',height=g.userData.bodyHeight||(bus?4.6:truck?4.35:3.65);
 function body(a,b,half,low,high,col){let lo=[pt(-half,a,low),pt(half,a,low),pt(half,b,low),pt(-half,b,low)],hi=[pt(-half,a,high),pt(half,a,high),pt(half,b,high),pt(-half,b,high)],faces=lo.map((p,i)=>({i,depth:(p.v+lo[(i+1)%4].v)/2})).sort((a,b)=>b.depth-a.depth);for(let {i} of faces){let j=(i+1)%4;polygon([lo[i],lo[j],hi[j],hi[i]],dashShade(col,i%2?.78:.92,ego||status.level>0));}polygon(hi,dashShade(col,1.04,ego||status.level>0),'#919191');}
 polygon([pt(-w*1.12,-l*1.02,0),pt(w*1.12,-l*1.02,0),pt(w*1.12,l*1.02,0),pt(-w*1.12,l*1.02,0)],'#00000025');
 if(truck){body(-l,l-4.6,w*.97,.75,height,'#e5e5e5');body(l-4.25,l,w*.94,.75,height-.12,color);for(let side of [-1,1])for(let z=-l+.6;z<l-5;z+=1.35)polygon([pt(side*w,z,1.1),pt(side*w,z+.10,1.1),pt(side*w,z+.10,height-.2),pt(side*w,z,height-.2)],'#b5b5b5');}
 else if(bus){body(-l,l,w,.66,height,ego?color:'#ebebeb');for(let side of [-1,1]){polygon([pt(side*(w+.02),-l,.7),pt(side*(w+.02),l,.7),pt(side*(w+.02),l,2.1),pt(side*(w+.02),-l,2.1)],color);for(let z=-l+1;z<l-1;z+=2.1)polygon([pt(side*(w+.03),z,2.4),pt(side*(w+.03),z+1.7,2.4),pt(side*(w+.03),z+1.7,3.8),pt(side*(w+.03),z,3.8)],'#515151');}body(-l*.25,l*.25,w*.65,height,height+.18,ego?color:'#dedede');if(status.doors){let side=-1;for(let [v0,v1] of [[l*.53,l*.82],[-l*.19,l*.10]]){polygon([pt(side*(w+.06),v0,.55),pt(side*(w+.06),v1,.55),pt(side*(w+.06),v1,3.5),pt(side*(w+.06),v0,3.5)],'#292f34');polygon([pt(side*w,v0,.55),pt(side*(w+.7),v0-.3,.55),pt(side*(w+.7),v0-.3,3.5),pt(side*w,v0,3.5)],'#7c858b');}}}
 else{body(-l,l,w,.65,height,color);for(let side of [-1,1])polygon([pt(side*w,l-2.6,2.05),pt(side*w,l-.6,2.05),pt(side*w,l-.6,height-.35),pt(side*w,l-2.6,height-.35)],'#595959');}
 polygon([pt(-w*.83,l+.02,2.35),pt(w*.83,l+.02,2.35),pt(w*.83,l+.02,height-.45),pt(-w*.83,l+.02,height-.45)],'#515151');
 if(!truck)polygon([pt(-w*.72,-l-.02,2.45),pt(w*.72,-l-.02,2.45),pt(w*.72,-l-.02,height-.5),pt(-w*.72,-l-.02,height-.5)],'#595959');
 for(let side of [-1,1]){for(let [z,col] of [[-l-.03,'#676767'],[l+.03,'#efefef']])polygon([pt(side*w*.85,z,1.05),pt(side*w*.40,z,1.05),pt(side*w*.40,z,1.5),pt(side*w*.85,z,1.5)],col);
 for(let z of (truck?[-l*.7,-l*.38,l*.67]:[-l*.65,l*.65])){let [xx,yy,k]=proj(pt(side*w,z,.75));c.fillStyle='#323232';c.beginPath();c.ellipse(xx,yy,Math.max(1,k*.30),Math.max(1,k*.53),0,0,7);c.fill();c.fillStyle='#9c9c9c';c.beginPath();c.arc(xx,yy,Math.max(.7,k*.18),0,7);c.fill();}}
 lamps();return;}
 // Rounded vehicle shells with bevelled corners and distinct glass surfaces.
 const rh=g.userData.bodyHeight||3.05, suv=['suv','hatch','wagon'].includes(g.userData.bodyType),limo=false,ev=ego&&vehicle.electric,comfortCar=ego&&vehicle===fleet[1];
 function contour(half,length,frontHeight,rearHeight){let k=.22;return [[-half*(1-k),-length,rearHeight],[half*(1-k),-length,rearHeight],[half,-length*.78,rearHeight],[half,length*.76,frontHeight],[half*(1-k),length,frontHeight],[-half*(1-k),length,frontHeight],[-half,length*.76,frontHeight],[-half,-length*.78,rearHeight]].map(([u,v,H])=>pt(u,v,H));}
 let lower=contour(w*.96,l,.43,.43),belt=contour(w,l*.97,1.53,1.56),upper=contour(w*.88,l*.85,1.83,1.84),shade=color;
 let sh=contour(w*1.10,l*1.06,.04,.04);polygon(sh,'#00000024');
 for(let i=0;i<8;i++){let j=(i+1)%8;polygon([lower[i],lower[j],belt[j],belt[i]],dashShade(shade,i%2?.79:.89,ego||status.level>0));polygon([belt[i],belt[j],upper[j],upper[i]],dashShade(shade,1.08,ego||status.level>0));}polygon(upper,color);
 let rear=suv?l*.72:limo?l*.65:ev?l*.47:comfortCar?l*.44:l*.38,front=l*(limo?.42:ev?.31:suv?.30:.24),roof=[pt(-w*.66,-rear,rh-.12),pt(w*.66,-rear,rh-.12),pt(w*.68,front,rh),pt(-w*.68,front,rh)];
 let backGlass=[pt(-w*.77,-l*.69,1.86),pt(w*.77,-l*.69,1.86),roof[1],roof[0]],frontGlass=[pt(-w*.81,l*.63,1.84),pt(w*.81,l*.63,1.84),roof[2],roof[3]];
 polygon(backGlass,ego?'#3a3a3a':'#7b7b7b');polygon(frontGlass,ego?'#333333':'#717171');
 polygon([pt(-w*.90,-rear,1.83),roof[0],roof[3],pt(-w*.90,l*.48,1.83)],ego?'#484848':'#838383');polygon([pt(w*.90,-rear,1.83),roof[1],roof[2],pt(w*.90,l*.48,1.83)],ego?'#484848':'#838383');
 polygon(roof,ego||status.level?color:darkMode?'#bfc3c8':'#f7f8fa');let glass=[pt(-w*.51,-rear*.82,rh+.025),pt(w*.51,-rear*.82,rh+.025),pt(w*.53,front*.84,rh+.025),pt(-w*.53,front*.84,rh+.025)];polygon(glass,ego?(ev?'#1b2a36':'#383d42'):'#909090');if(limo||suv){for(let side of [-1,1])for(let pos of (limo?[-l*.32,0,l*.32]:[-l*.18,l*.22]))polygon([pt(side*w*.91,pos-.035,1.86),pt(side*w*.91,pos+.035,1.86),pt(side*w*.69,pos+.035,rh-.1),pt(side*w*.69,pos-.035,rh-.1)],'#313b41');}
 for(let side of [-1,1]){let mir=pt(side*w*1.04,l*.23,2.0),[mx,my,mk]=proj(mir);c.fillStyle=color;c.beginPath();c.ellipse(mx,my,Math.max(.7,mk*.20),Math.max(.6,mk*.11),0,0,7);c.fill();
 for(let [z,co] of [[-l*.96,darkMode?'#6f6f6f':'#606060'],[l*.96,'#f1f1f1']])polygon([pt(side*w*.82,z,1.39),pt(side*w*.30,z,1.39),pt(side*w*.30,z*.98,1.56),pt(side*w*.82,z*.98,1.56)],co);
 for(let z of [-l*.63,l*.63]){let [xx,yy,k]=proj(pt(side*w*.98,z,.68));c.fillStyle='#2b2b2b';c.beginPath();c.ellipse(xx,yy,Math.max(1,k*.29),Math.max(1,k*.48),0,0,7);c.fill();c.fillStyle='#b6b6b6';c.beginPath();c.ellipse(xx,yy,Math.max(.65,k*.17),Math.max(.65,k*.23),0,0,7);c.fill();}}
 lamps();if(status.parked){let [px,py,k]=proj(pt(0,0,rh+.5));if(k>2.4){c.fillStyle='#416d8a';c.font='bold 11px Arial';c.textAlign='center';metroNavText410(c,'P',px,py);}}if(ego&&indicator&&Math.floor(now/400)%2===0){let [xx,yy]=proj(pt(indicator*w*1.6,0,2));c.save();c.translate(xx,yy);c.scale(indicator,1);c.fillStyle='#35e479';c.beginPath();c.moveTo(17,0);c.lineTo(0,-10);c.lineTo(0,-4);c.lineTo(-12,-4);c.lineTo(-12,4);c.lineTo(0,4);c.lineTo(0,10);c.closePath();c.fill();c.restore();}

 }});}
 for(let f of dashTrafficFixtures){if(f.kind!=='stop'||Math.abs(f.y-y)>14||Math.hypot(f.x-x,f.z-z)>180)continue;let q=local(f.x,f.z,3.8,f.y),[xx,yy,k]=proj(q);if(q.v<0||xx<12||xx>603||yy<30||yy>415)continue;dashObjects.push({depth:q.v,priority:2,draw:()=>{let base=proj(local(f.x,f.z,0,f.y)),r=Math.max(8,Math.min(19,k*1.5));c.strokeStyle='#888';c.lineWidth=2;c.beginPath();c.moveTo(base[0],base[1]);c.lineTo(xx,yy);c.stroke();c.fillStyle='#be3037';c.strokeStyle='#fff';c.lineWidth=1.2;c.beginPath();for(let i=0;i<8;i++){let a=Math.PI/8+i*Math.PI/4;i?c.lineTo(xx+Math.cos(a)*r,yy+Math.sin(a)*r):c.moveTo(xx+Math.cos(a)*r,yy+Math.sin(a)*r);}c.closePath();c.fill();c.stroke();c.fillStyle='#fff';c.font='bold '+Math.max(7,r*.55)+'px Arial';c.textAlign='center';metroNavText410(c,'STOP',xx,yy+r*.2,r*1.7);}});}
 // Detected traffic heads appear at their true world positions. Active approach is emphasized.
 for(let j of signals)if(recognizedSignal?.head?.junction===j||j.heads.includes(recognizedSignal?.head))for(let a of j.heads){let p=a.signalBox||a.pole||a.g.position,q=local(p.x,p.z,0,p.y);if(q.v< -5||q.v>300||Math.abs(q.u)>100||Math.abs(p.y-y)>25)continue;let [xx,yy,k]=proj(q);if(xx<12||xx>603||yy<35||yy>400)continue;let relevant=a===recognizedSignal?.head,scale=Math.max(relevant?.95:.48,Math.min(relevant?1.30:.76,k*.11));dashObjects.push({depth:q.v,priority:relevant?3:1,draw:()=>{dashboardSignal(c,xx,yy-scale*60,a.state,scale,relevant);if(relevant){c.fillStyle=darkMode?'#f0f0f0':'#383d42';c.font='bold 13px Arial';c.textAlign='center';metroNavText410(c,Math.round(recognizedSignal.meters)+' m',xx,yy+14);}}});}
 // Sign faces are rendered on the physical panels above; no floating duplicate.
 // Navigation speed cameras: monochrome, world-space geometry matching the building silhouettes.
 for(const cam of metro405Cameras){
  const p=cam.group.position;if(Math.abs(p.y-y)>14||Math.hypot(p.x-x,p.z-z)>240)continue;
  const q=local(p.x,p.z,5.2,p.y),[px,py]=proj(q);if(q.v<0||q.v>240||px<10||px>606||py<12||py>423)continue;
  dashObjects.push({depth:q.v,priority:2,draw:()=>{
   const a=cam.group.rotation.y,cs=Math.cos(a),sn=Math.sin(a),faces=[];
   const P=(u,v,h)=>local(p.x+u*cs+v*sn,p.z-u*sn+v*cs,h,p.y);
   function cuboid(w,d,lo,hi,v=0,u=0,shade=['#777777','#686868','#808080','#626262','#969696','#606060']){
    const corners=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]],B=corners.map(([i,j])=>P(i+u,j+v,lo)),A=corners.map(([i,j])=>P(i+u,j+v,hi));
    function face(points,color){faces.push({points,color,depth:points.reduce((sum,t)=>sum+depthOf(t),0)/points.length});}
    for(let i=0;i<4;i++){let j=(i+1)%4;face([B[i],B[j],A[j],A[i]],shade[i]);}face(A,shade[4]);face(B,shade[5]);
   }
   cuboid(.64,.64,0,.14);
   cuboid(.42,.42,.14,4.58);
   cuboid(.58,.58,4.46,4.79);
   cuboid(1.02,.75,4.63,5.93);
   cuboid(1.12,.93,5.93,6.02,.035);
   const dark=['#565656','#505050','#4a4a4a','#515151','#696969','#454545'];
   cuboid(.42,.055,5.52,5.77,.405,0,dark);
   cuboid(.48,.09,4.94,5.36,.43,0,dark);
   faces.sort((a,b)=>b.depth-a.depth);for(const f of faces)polygon(f.points,f.color);
  }});
 }
 // Use live pedestrian positions and walking animations, not static icons.
 for(let person of dashboardPeople(now,rear)){let q=local(person.p.x,person.p.z,0,person.p.y),[xx,yy,k]=proj(q);dashObjects.push({depth:q.v,priority:person.risk?3:2,draw:()=>dashboardPersonGlyph(c,xx,yy,k,person,darkMode)});}
 for(let b of transitStops){let g=b.shelter,p=g?.position;if(!p||Math.hypot(p.x-x,p.z-z)>150||Math.abs(p.y-y)>18)continue;objectAt(p.x,p.z,()=>{let a=g.rotation.y,cs=Math.cos(a),sn=Math.sin(a),P=(u,v,h)=>local(p.x+u*cs+v*sn,p.z-u*sn+v*cs,h,p.y);polygon([P(1.05,-3.4,.61),P(1.05,3.4,.61),P(1.05,3.4,2.85),P(1.05,-3.4,2.85)],'#b0b0b088');for(let v of [-3.4,3.4])polygon([P(-.35,v,.64),P(1.05,v,.64),P(1.05,v,2.83),P(-.35,v,2.83)],'#b0b0b077');for(let v of [-3.4,0,3.4])for(let u of (v===0?[1.05]:[-1.03,1.05]))polygon([P(u-.065,v,.28),P(u+.065,v,.28),P(u+.065,v,3.1),P(u-.065,v,3.1)],'#777777');polygon([P(.18,-1.52,.89),P(.82,-1.52,.89),P(.82,2.03,.89),P(.18,2.03,.89)],'#888888');let roof=(u,v)=>P(u,v,3.185-u*.055);polygon([roof(-1.31,-3.76),roof(1.31,-3.76),roof(1.31,3.76),roof(-1.31,3.76)],darkMode?'#808080':'#b3b3b3','#6f6f6f');},150);}
 for(let s of dashSpatial(roadSignLocations,210,dashPointBounds)){let q=local(s.x,s.z,15,s.y);if(q.v<0||q.v>180||Math.abs(q.u)>100||s.dx*fx+s.dz*fz<.25)continue;objectAt(s.x,s.z,()=>{let [px,py,k]=proj(q),ww=Math.max(20,Math.min(110,27*k)),hh=Math.max(12,Math.min(30,7*k));if(px<8||px>608||py<10||py>430)return;c.fillStyle='#6a6a6a';c.strokeStyle='#fff';c.lineWidth=.9;c.beginPath();c.roundRect(px-ww/2,py-hh/2,ww,hh,2);c.fill();c.stroke();c.fillStyle='#fff';c.textAlign='center';c.font='bold '+Math.max(8,Math.min(13,hh*.40))+'px Arial';metroNavText410(c,signName(s.destinations[0]),px,py+hh*.13,ww-4);},180);}
 for(let b of nav306Bikes||[]){if(!b.g.visible)continue;let p=b.g.position,q=local(p.x,p.z,0,p.y),[xx,yy,k]=proj(q);if(q.v< -15||q.v>detect||xx<10||xx>606||yy<40||yy>430)continue;dashObjects.push({depth:q.v,priority:2,draw:()=>{c.save();c.translate(xx,yy);let m=Math.max(.55,Math.min(2.3,k*.15));c.scale(m,m);c.strokeStyle='#58636e';c.lineWidth=2;for(let u of [-7,7]){c.beginPath();c.ellipse(u,-4,4,5,0,0,7);c.stroke();}c.beginPath();c.moveTo(-7,-4);c.lineTo(0,-12);c.lineTo(7,-4);c.lineTo(-7,-4);c.stroke();c.fillStyle='#a3adb6';c.beginPath();c.arc(1,-20,4,0,7);c.fill();c.strokeStyle='#7a8996';c.lineWidth=4;c.beginPath();c.moveTo(1,-16);c.lineTo(-2,-9);c.lineTo(4,-5);c.stroke();c.restore();}});}dashObjects.sort((a,b)=>Number(!!a.ego)-Number(!!b.ego)||b.depth-a.depth);let detailLimit=dashQualityStep>=28?65:dashQualityStep>=22?110:180;if(dashObjects.length>detailLimit){let important=dashObjects.filter(o=>o.priority||o.ego),ordinary=dashObjects.filter(o=>!o.priority&&!o.ego);dashObjects=ordinary.slice(-Math.max(1,detailLimit-important.length)).concat(important).sort((a,b)=>Number(!!a.ego)-Number(!!b.ego)||b.depth-a.depth);}for(let item of dashObjects){c.save();try{c.globalAlpha=1;item.draw();}catch(err){if(!window.taxiDashSymbolWarning){window.taxiDashSymbolWarning=true;console.warn('Skipped dashboard symbol',err);}}finally{c.restore();}}
 // No foreground haze or weather wash: keep all geometry and live signals visible. Weather remains in the sidebar radar.
 if(!rear&&target>=0){let pr=measureRouteProgress(now),turn=pr?.matched?dashNav.turns.find(t=>Number.isFinite(t.routeAt)&&t.routeAt>=pr.at-3):null;if(turn&&turn.routeAt-pr.at<detect){let q=local(turn.p.x,turn.p.z,1.8,turn.p.y),[px,py]=proj(q);if(q.v>0&&px>30&&px<585&&py>80&&py<415){c.save();c.fillStyle='#2369c8';c.beginPath();c.roundRect(px-25,py-29,50,29,6);c.fill();c.fillStyle='#fff';c.font='bold 20px Arial';c.textAlign='center';metroNavText410(c,({left:'↰',right:'↱',uturn:'↶'})[turn.kind]||'↑',px,py-8);c.restore();}}}if(goal){let q=local(goal.x,goal.z,0,goal.y),[gx,gz]=proj(q),within=q.v>=-12&&q.v<=120&&gx>22&&gx<554&&gz>86&&gz<420;let px=within?gx:Math.max(28,Math.min(548,gx)),py=within?gz-36:Math.max(86,Math.min(405,q.v< -12?405:gz));c.save();c.shadowColor='#0005';c.shadowBlur=8;c.fillStyle=arrivalColor;c.beginPath();c.arc(px,py,15,0,7);c.fill();c.shadowBlur=0;c.fillStyle='white';c.font='bold 18px Arial';c.textAlign='center';metroNavText410(c,job?.stage===1?'✓':job?'P':'★',px,py+6);c.beginPath();c.moveTo(px-5,py+12);c.lineTo(px,py+24);c.lineTo(px+5,py+12);c.fill();if(within){c.font='bold 14px Arial';let label=job?.stage===1?'DROP OFF HERE':job?'PICK UP HERE':'DESTINATION';let width=c.measureText(label).width+16;c.fillStyle=palette.panel;c.fillRect(px-width/2,py-37,width,19);c.fillStyle=palette.ink;metroNavText410(c,label,px,py-23);}c.restore();}
 c.restore();
}
function dashboardSignal(c,xx,yy,state,scale=1,relevant=true){
 c.save();c.translate(xx,yy);c.scale(scale,scale);c.globalAlpha=relevant?1:.32;
 c.fillStyle='#00000018';c.beginPath();c.ellipse(2,61,14,3.5,0,0,7);c.fill();
 let metal=c.createLinearGradient(-13,0,13,0);metal.addColorStop(0,'#858b90');metal.addColorStop(.5,'#c3c7cb');metal.addColorStop(1,'#70757b');c.fillStyle=metal;c.beginPath();c.roundRect(-13,-4,26,65,7);c.fill();
 c.fillStyle='#303439';c.beginPath();c.roundRect(-10,-1,20,59,5);c.fill();
 for(let i=0;i<3;i++){let yy=9+i*19,active=signalLampOn(state,i),colors=['#ff373f','#ffc02a','#29ed75'];c.fillStyle=active?colors[i]:'#4f5459';c.beginPath();c.arc(0,yy,7.4,0,7);if(active&&relevant){c.shadowColor=colors[i];c.shadowBlur=13;}c.fill();c.shadowBlur=0;if(active){c.fillStyle='#ffffff75';c.beginPath();c.arc(-1.7,yy-2.4,2.6,0,7);c.fill();}}
 c.restore();
}
function dashboardUpcomingSignal(a){let best=null;for(let q of metroRouteWalk419(a,300)){let id=q.dir===1?q.e.b:q.e.a,j=signals.find(v=>v.id===id),head=j?.heads.find(v=>v.e===q.e);if(!head)continue;let meters=q.meters+(1-q.t)*q.e.len-head.reach-(head.stopOffset??5.0);if(meters>=-8&&meters<=300&&(!best||meters<best.meters))best={head,meters:Math.max(0,meters)};if(meters>=-8)break;}return best;}

/* Biscayne Shift 332: dedicated preview / active guidance pane, independent of the mini map. */
let nav332OverviewCache=null;
function nav332Preview(){
 const selected=busMode?busAppSelected():dispatchCurrent();
 if(!selected)return {paths:[],stops:[],title:tr(busMode?'No lines available':'No rides nearby')};
 let cached=nav332OverviewCache;
 if(cached&&cached.selected===selected&&cached.bus===busMode&&Math.hypot(x-cached.x,z-cached.z)<45&&performance.now()-cached.at<5500)return cached.value;
 let paths=[],stops=[],title='';
 if(busMode){title=tr('Line')+' '+selected.number+' · '+tr(selected.name);try{paths=busPreviewPaths(selected);}catch(e){paths=[];}stops=selected.stops.map((b,i)=>({p:b.p,name:busStopName(b),label:String(i+1)}));}
 else{title=tr(selected.type?.[0]||'New ride request');try{paths=dispatchPreviewPaths(selected);}catch(e){paths=[];}stops=[{p:stopPosition(selected.a)?.p,name:dispatchAddress(selected.a),label:tr('Pickup')},{p:stopPosition(selected.b)?.p,name:dispatchAddress(selected.b),label:tr('Drop-off')}];if(selected.via!=null)stops.splice(1,0,{p:stopPosition(selected.via)?.p,name:dispatchAddress(selected.via),label:tr('Stop')});}
 const value={title,paths:paths.filter(p=>p?.length>1),stops:stops.filter(p=>p.p)};nav332OverviewCache={selected,bus:busMode,x,z,at:performance.now(),value};return value;
}
function nav332Stroke(c,pts,col,width){if(pts.length<2)return;c.strokeStyle=col;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.stroke();}
function nav332Poly(c,pts,fill){if(pts.length<3)return;c.fillStyle=fill;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fill();}
function nav332Card(c,x,y,w,h,col,r=9){c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();}
function nav332Pin(c,x,y,label,col){c.fillStyle=col;c.strokeStyle='#fff';c.lineWidth=1.8;c.beginPath();c.arc(x,y,8,0,Math.PI*2);c.fill();c.stroke();if(label){c.fillStyle='#fff';c.font='bold 9px Arial';c.textAlign='center';metroNavText410(c,label,x,y+3,14);c.textAlign='left';}}
function nav332DrawOverview(c,now,xx,yy,w,hh,dark){
 const data=nav332Preview(),panel=dark?'#262d36':'#ffffff',ink=dark?'#edf3fa':'#202b35',muted=dark?'#a4b1bd':'#67737f',listW=162,mapX=xx+listW,mapW=w-listW;
 c.fillStyle=dark?'#424850':'#e0e5e7';c.fillRect(xx,yy,w,hh);
 const all=[{x,z},...data.stops.map(a=>a.p),...data.paths.flat()];let loX=Math.min(...all.map(p=>p.x)),hiX=Math.max(...all.map(p=>p.x)),loZ=Math.min(...all.map(p=>p.z)),hiZ=Math.max(...all.map(p=>p.z)),cx=(loX+hiX)/2,cz=(loZ+hiZ)/2;
 let k=Math.min((mapW-40)/Math.max(140,hiX-loX),(hh-58)/Math.max(180,hiZ-loZ)),X=v=>mapX+mapW/2+(v-cx)*k,Z=v=>yy+hh/2+(v-cz)*k;
 c.save();c.beginPath();c.rect(mapX,yy,mapW,hh);c.clip();
 // Vector road hierarchy: no world atlas, terrain colors or tiny game icons.
 for(let e of edges){if(e.parking||e.dirt||Math.max(e.p.x,e.q.x)<cx-mapW/k/2||Math.min(e.p.x,e.q.x)>cx+mapW/k/2||Math.max(e.p.z,e.q.z)<cz-hh/k/2||Math.min(e.p.z,e.q.z)>cz+hh/k/2)continue;let pts=[[X(e.p.x),Z(e.p.z)],[X(e.q.x),Z(e.q.z)]];nav332Stroke(c,pts,dark?'#606873':'#c3cbd0',Math.max(1.6,e.w*k*.48+1.2));nav332Stroke(c,pts,dark?'#a1a6ae':'#f7f8f9',Math.max(1,e.w*k*.38));}
 for(let i=0;i<data.paths.length;i++){let pts=data.paths[i].map(p=>[X(p.x),Z(p.z)]);nav332Stroke(c,pts,dark?'#172638':'#fff',6);nav332Stroke(c,pts,i===0&&!busMode?'#30a284':'#1c70d7',3.8);}
 for(let [i,st] of data.stops.entries())nav332Pin(c,X(st.p.x),Z(st.p.z),String(i+1),i===0?'#229b82':i===data.stops.length-1?'#253c57':'#2b78d4');nav332Pin(c,X(x),Z(z),'','#1b73e1');c.restore();
 c.fillStyle=panel;c.fillRect(xx,yy,listW,hh);c.textAlign='left';c.fillStyle=ink;c.font='bold 14px Arial';c.fillText(tr(busMode?'Bus line':'Ride preview'),xx+11,yy+22,listW-20);c.font='bold 12px Arial';c.fillText(data.title,xx+11,yy+41,listW-20);
 let maxRows=8,rows=data.stops.slice(0,maxRows);if(data.stops.length>maxRows)rows=[...data.stops.slice(0,maxRows-1),data.stops.at(-1)];
 for(let i=0;i<rows.length;i++){let st=rows[i],rowY=yy+65+i*40;nav332Pin(c,xx+17,rowY+4,String(data.stops.indexOf(st)+1),i===0?'#229b82':'#2878d0');c.fillStyle=muted;c.font='10px Arial';c.fillText(st.label,xx+31,rowY-1,listW-38);c.fillStyle=ink;c.font='bold 11px Arial';c.fillText(st.name,xx+31,rowY+14,listW-39);if(i<rows.length-1){c.fillStyle=dark?'#434e59':'#e4e9ec';c.fillRect(xx+31,rowY+23,listW-41,1);}}
 c.fillStyle=muted;c.font='10px Arial';c.fillText(tr('Choose a job'),xx+11,yy+hh-14,listW-20);if(data.stops.length>maxRows)c.fillText('+'+(data.stops.length-maxRows)+' '+tr('Stops'),xx+11,yy+hh-33,listW-20);
}
function nav332DrawGuidance(c,now,xx,yy,w,hh,dark){
 const bg=dark?'#303946':'#e4e8ee',road=dark?'#59616c':'#65717e',curb=dark?'#87939f':'#f5f6f7',ink=dark?'#f1f4f9':'#202b35',muted=dark?'#bec9d4':'#5d6978',panel=dark?'#283442ed':'#fffffff2';
 c.fillStyle=bg;c.fillRect(xx,yy,w,hh);c.save();c.beginPath();c.rect(xx,yy,w,hh);c.clip();
 const forward=new T.Vector3(-Math.sin(h),0,-Math.cos(h)),right=new T.Vector3(Math.cos(h),0,-Math.sin(h)),center=xx+w*.54,horizon=yy+hh*.19,focal=480,back=28,height=21,far=360;
 function loc(p){let dx=p.x-x,dz=p.z-z;return {u:dx*right.x+dz*right.z,v:dx*forward.x+dz*forward.z,dy:T.MathUtils.clamp((p.y??y)-y,-36,55)};}
 function project(q){let d=Math.max(9,q.v+back);return [center+q.u*focal/d,horizon+(height-q.dy)*focal/d];}
 function strip(a,b,half,col){let A=loc(a),B=loc(b);if(A.v<-18&&B.v<-18||A.v>far&&B.v>far)return;let dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);if(len<.01)return;let nx=-dz/len*half,nz=dx/len*half;let corners=[{x:a.x+nx,z:a.z+nz,y:a.y},{x:b.x+nx,z:b.z+nz,y:b.y},{x:b.x-nx,z:b.z-nz,y:b.y},{x:a.x-nx,z:a.z-nz,y:a.y}].map(loc);let pts=[];for(let i=0;i<corners.length;i++){let p=corners[i],q=corners[(i+1)%corners.length];if(p.v>=-18)pts.push(project(p));if((p.v>=-18)!==(q.v>=-18)){let t=(-18-p.v)/(q.v-p.v);pts.push(project({v:-18,u:p.u+(q.u-p.u)*t,dy:p.dy+(q.dy-p.dy)*t}));}}nav332Poly(c,pts,col);}
 let localEdges=[...dashSpatial(edges,far,dashRoadBounds)].filter(e=>{let q=dist(x,z,e);return !e.dirt&&!e.parking&&q.d<far&&Math.abs(q.y-y)<22;}).slice(0,120),pieces=[];
 for(let e of localEdges){let count=Math.max(1,Math.ceil(e.len/18));for(let i=0;i<count;i++){let a=i/count,b=(i+1)/count,pa=e.high||e.ramp?motorwayPoint(e,a,0):e.p.clone().lerp(e.q,a),pb=e.high||e.ramp?motorwayPoint(e,b,0):e.p.clone().lerp(e.q,b);pa.y=roadDeckY(e,a);pb.y=roadDeckY(e,b);let v=(loc(pa).v+loc(pb).v)/2;if(v<-35||v>far+25||Math.hypot((pa.x+pb.x)/2-x,(pa.z+pb.z)/2-z)>far+30)continue;pieces.push({e,pa,pb,a,b,v});}}
 pieces.sort((a,b)=>b.v-a.v);for(let q of pieces)strip(q.pa,q.pb,widthAt(q.e,(q.a+q.b)/2)/2+1.8,curb);for(let q of pieces)strip(q.pa,q.pb,widthAt(q.e,(q.a+q.b)/2)/2,road);
 for(let q of pieces){let {e,pa,pb,a,b}=q,dx=pb.x-pa.x,dz=pb.z-pa.z,l=Math.hypot(dx,dz)||1,n=e.lanes||1,full=widthAt(e,(a+b)/2),num=e.oneWay||e.flowDir?n:n*2;for(let i=1;i<num;i++){let off=-full/2+full*i/num,p=pa.clone().add(new T.Vector3(-dz/l*off,0,dx/l*off)),r=pb.clone().add(new T.Vector3(-dz/l*off,0,dx/l*off));if(i===num/2&&!e.flowDir&&!e.oneWay){strip(p,r,.09,'#e7e8e9');}else{let end=p.clone().lerp(r,.48);strip(p,end,.085,'#d2d8df');}}}
 let path=remainingMapRoute();for(let i=1;i<path.length;i++){let a=path[i-1],b=path[i];if(Math.hypot(a.x-x,a.z-z)>far+25&&Math.hypot(b.x-x,b.z-z)>far+25)continue;strip(a,b,Math.min(2.6,LANE_WIDTH*.36),dark?'#164a92':'#245da9');strip(a,b,.33,'#4e9cff');}
 // Current lane direction and actual turn progress, independent of minimap.
 const own=project({u:0,v:1,dy:0});nav332Poly(c,[[own[0],Math.min(yy+hh-48,own[1])-13],[own[0]-12,Math.min(yy+hh-48,own[1])+9],[own[0],Math.min(yy+hh-48,own[1])+4],[own[0]+12,Math.min(yy+hh-48,own[1])+9]],'#f9fbff');nav332Poly(c,[[own[0],Math.min(yy+hh-48,own[1])-9],[own[0]-8,Math.min(yy+hh-48,own[1])+6],[own[0],Math.min(yy+hh-48,own[1])+2],[own[0]+8,Math.min(yy+hh-48,own[1])+6]],'#2879e5');
 let p=measureRouteProgress(now),turn=p?.matched?dashNav.turns.find(t=>Number.isFinite(t.routeAt)&&t.routeAt>=p.at-3):null,meters=turn?Math.max(0,turn.routeAt-p.at):remainingRoadDistance(),arrow=({left:'↰',right:'↱',uturn:'↶'})[turn?.kind]||'↑';
 nav332Card(c,xx+10,yy+10,185,78,panel);c.fillStyle='#2878db';c.font='bold 30px Arial';c.fillText(arrow,xx+20,yy+43);c.fillStyle=ink;c.font='bold 20px Arial';c.fillText(dispatchDistance(meters),xx+58,yy+35,125);c.font='12px Arial';c.fillText(turn?tr(turn.kind==='left'?'Turn left':turn.kind==='right'?'Turn right':'Make a U-turn'):tr('Continue straight'),xx+58,yy+52,125);c.fillStyle=muted;c.font='10px Arial';c.fillText(dashRoadLabel(dashHudLane?.e,signIsHebrew()),xx+20,yy+72,166);
 let a=dashHudLane;if(a){let count=a.e.lanes||1,recommended=dashRecommendedLane(a);nav332Card(c,xx+10,yy+94,185,54,panel);for(let i=0;i<count;i++){c.fillStyle=i===(recommended??a.li)?'#2878db':muted;c.font='bold 21px Arial';c.textAlign='center';let opts=dashboardLaneOptions({...a,li:i}),moves=[...new Set(opts.map(v=>v.turn))];c.fillText(moves.includes(0)?'↑':moves.includes(-1)?'↰':moves.includes(1)?'↱':'↑',xx+10+(i+.5)*185/count,yy+119,185/count-3);}c.textAlign='center';c.fillStyle=ink;c.font='10px Arial';metroNavText410(c,metroLaneAdviceLabel(metroDriverLaneAdvice(a)),xx+102,yy+140,176);c.textAlign='left';}
 let nextSignal=dashHudSignal;if(nextSignal&&nextSignal.meters<=300){let col=nextSignal.head.state===2?'#22985e':nextSignal.head.state===1?'#c99b24':'#cb4b46';nav332Card(c,xx+w-112,yy+12,102,31,panel);c.fillStyle=col;c.beginPath();c.arc(xx+w-96,yy+27,7,0,7);c.fill();c.fillStyle=ink;c.font='bold 12px Arial';c.fillText(Math.round(nextSignal.meters)+' m',xx+w-84,yy+31,65);}
 nav332Card(c,xx+10,yy+hh-66,w-20,56,panel);let dest=busMode&&busLine?busStopName(busLine.stops[busStopIndex]):job?dispatchAddress(target):tr('Destination');c.fillStyle=ink;c.font='bold 12px Arial';c.fillText(dest,xx+20,yy+hh-44,w-40);c.fillStyle=muted;c.font='11px Arial';let eta=routeEtaSeconds();c.fillText(dispatchDistance(remainingRoadDistance())+' · '+dispatchTime(eta)+' · '+routeArrivalLabel()+(busMode&&busLine?' · '+(busStopIndex+1)+'/'+busLine.stops.length:''),xx+20,yy+hh-26,w-40);c.restore();
}

/* Shared Waze-inspired navigation palette, actual road geometry and live incident badges. */
/* Biscayne Shift 334: shared geometry from the actual pavement and junction mesh. */
function nav333Base(c,X,Z,k,w,h,ox=0,oy=0,dark=false){
 if(!(k>0))return;
 c.save();c.beginPath();c.rect(ox,oy,w,h);c.clip();c.fillStyle=dark?'#333e4c':'#e9edef';c.fillRect(ox,oy,w,h);
 const cx=(ox+w/2-X(0))/k,cz=(oy+h/2-Z(0))/k,rx=w/(2*k)+95,rz=h/(2*k)+95;
 if(k>.12)for(let o of obs){if(o.turnaroundIsland||Math.abs(o.x-cx)>rx+o.w||Math.abs(o.z-cz)>rz+o.d)continue;for(let p of o.solidVolumes?.length?o.solidVolumes:[o]){c.fillStyle=dark?'#414b58':'#d6dddf';c.fillRect(X(p.x-p.w/2),Z(p.z-p.d/2),Math.max(.8,p.w*k),Math.max(.8,p.d*k));}}
 const local=visibleMapMarkingRoads(cx,cz,rx,rz).filter(e=>!e.dirt&&!e.parking);
 paintExactMapRoads(c,local,X,Z,k,{compact:true,dark,details:k>=.65});
 // Use the same true road polygons, not straight lines between trimmed road ends.
 // At wide zooms keep actual widths; at close zooms reveal actual lane markings.
 c.restore();
}
var nav334Snapshot=null,nav334FlowHistory=new Map(),nav334FlowStamp=-1;
function nav334Live(now){
 if(!window.metroCityReady336)return {at:now,forecast:[],vehicles:[],free:[],stop:null,anchor:null,waiting:null,delta:null,sig:null,seconds:null,weather:null,ambulance:null};
 if(nav334Snapshot&&now-nav334Snapshot.at<900&&Math.hypot(x-nav334Snapshot.x,z-nav334Snapshot.z)<20&&nav334Snapshot.target===target&&nav334Snapshot.path===navPath)return nav334Snapshot;
 refreshRoadFlow(now);
 if(nav334FlowStamp!==roadFlowStamp){nav334FlowStamp=roadFlowStamp;let next=new Map();for(let b of roadFlowSections){let key=(cityEdgeIndex.get(b.e)??b.e.a+':'+b.e.b)+':'+b.dir+':'+b.k,ratio=b.ratio/Math.max(1,b.count),old=nav334FlowHistory.get(key);next.set(key,{b,ratio,trend:old?old.trend*.55+(ratio-old.ratio)*.45:0,samples:(old?.samples||0)+1});}nav334FlowHistory=next;}
 let routeSet=new Map();for(let q of dashNav.lanes||[]){let dirs=routeSet.get(q.e)||new Set();dirs.add(q.dir);routeSet.set(q.e,dirs);}
 let forecast=[];for(let q of nav334FlowHistory.values()){let b=q.b;if(!routeSet.get(b.e)?.has(b.dir)||b.level===2||b.count<2||q.samples<2||q.trend>-.035||q.ratio+q.trend*4>.55)continue;let t=(b.k+.5)/b.parts;if(b.dir<0)t=1-t;let p=mapRoadPoint(b.e,t);if(Math.hypot(p.x-x,p.z-z)<650)forecast.push(p);}
 let vehicles=[],ambulance=null,near=[];for(let a of ai){let g=a.g,p=g?.position;if(!p||g.userData.overlapHidden)continue;let dx=p.x-x,dz=p.z-z,d=Math.hypot(dx,dz);if(d<280&&Math.abs(p.y-y)<6)near.push(p);if(g.userData.service!=='Ambulance'&&d<75&&Math.abs(p.y-y)<5)vehicles.push({p,angle:g.rotation.y,bus:g.userData.kind==='bus'});if(g.userData.service==='Ambulance'&&a.ems485?.phase==='dispatch'&&d<1000&&d>1&&Math.abs(p.y-y)<8){let closing=(Math.sin(g.rotation.y)*dx+Math.cos(g.rotation.y)*dz)*(a.v||0)/d;if(closing>1&&(!ambulance||d<ambulance.d))ambulance={p,d};}}
 for(let g of parkedCars)if(Math.hypot(g.position.x-x,g.position.z-z)<280)near.push(g.position);
 for(let q of peers.values())if(q.g?.position)near.push(q.g.position);
 let free=[],parkBodies488=streetParkingBodies488();for(let lot of cityPublicParking){if(!lot.street||Math.hypot(lot.lot.x-x,lot.lot.z-z)>240)continue;for(let p of streetParkingFree488(lot,parkBodies488)){if(Math.hypot(p.x-x,p.z-z)>10)free.push(p);}}
 let stop=busMode&&busLine?busLine.stops[busStopIndex]:null,anchor=stop?busAnchor(stop)?.p:null,eta=target>=0?routeEtaSeconds():null,schedule=stop?busScheduleAt(busStopIndex):null,delta=Number.isFinite(schedule)&&Number.isFinite(eta)?Math.round((Date.now()+eta*1000-schedule)/1000):null;
 let sig=dashHudSignal,seconds=sig?dashSignalEstimate(sig.head):null,weather=target>=0?forecastDashStorm(now):null;
 return nav334Snapshot={at:now,x,z,target,path:navPath,forecast,vehicles,ambulance,free,stop,anchor,waiting:stop?busWaiting.children.length:null,delta,sig,seconds,weather};
}
function nav334T(en,he){return uiLang==='he'?he:tr(en);}
function nav334Text(c,str,px,py,max,size=11,color='#26333f',weight=''){c.fillStyle=color;c.textAlign='left';c.textBaseline='alphabetic';c.font=(weight?weight+' ':'')+size+'px Arial';metroNavText410(c,String(str),px,py,Math.max(1,max));}
function nav334Chip(c,px,py,label,color){c.save();c.font='bold 11px Arial';let width=c.measureText(label).width+12;nav332Card(c,px-width/2,py-10,width,20,'#ffffff',8);c.strokeStyle=color;c.lineWidth=1.4;c.beginPath();c.roundRect(px-width/2,py-10,width,20,8);c.stroke();c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';metroNavText410(c,label,px,py,width-8);c.restore();}
function nav334Status(q){
 if(q.ambulance)return nav334T('Ambulance approaching','אמבולנס מתקרב')+' · '+dispatchDistance(q.ambulance.d);
 if(q.forecast.length)return nav334T('Possible congestion ahead','עומס צפוי בהמשך');
 if(q.weather)return tr(q.weather.kind)+' · '+dispatchDistance(q.weather.distance);
 let e=dashHudLane?.e;if(e?.skiTunnel)return nav334T('Tunnel','מנהרה');if(e?.bridge)return nav334T('Bridge','גשר');
 return '';
}
const metroMapMotion475=new WeakMap();function metroMapSmooth475(c,now,key,cx,cz,k,active){let all=metroMapMotion475.get(c.canvas);if(!all){all=new Map();metroMapMotion475.set(c.canvas,all);}let p=all.get(key);if(!p||!active||!p.active||now-p.at>2500||Math.hypot(cx-p.x,cz-p.z)>180){p={x:cx,z:cz,k,at:now,active};all.set(key,p);return p;}let dt=Math.max(0,Math.min(500,now-p.at)),a=1-Math.exp(-dt/150),b=1-Math.exp(-dt/750);p.x+=(cx-p.x)*a;p.z+=(cz-p.z)*a;p.k+=(k-p.k)*b;p.at=now;return p;}function nav334Map(c,now,ox,oy,w,hg,paths,stops,active,dark){if(metroTestActive383){metroTestDrawMap385(c,ox,oy,w,hg);return;}
 if(w<35||hg<35)return;let pts=[{x,z},...paths.flat(),...stops.map(p=>p.p)].filter(p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z)),loX=Math.min(...pts.map(p=>p.x)),hiX=Math.max(...pts.map(p=>p.x)),loZ=Math.min(...pts.map(p=>p.z)),hiZ=Math.max(...pts.map(p=>p.z));
 let cx=active?x:(loX+hiX)/2,cz=active?z:(loZ+hiZ)/2,k=active?Math.min(w/310,hg/(345+Math.min(260,Math.abs(s)*6))):Math.min((w-34)/Math.max(120,hiX-loX),(hg-34)/Math.max(120,hiZ-loZ)),smooth475=metroMapSmooth475(c,now,[ox,oy,w,hg].join(':'),cx,cz,k,active),X=v=>ox+w/2+(v-smooth475.x)*smooth475.k,Z=v=>oy+hg*(active?.66:.5)+(v-smooth475.z)*smooth475.k;k=smooth475.k;
 c.save();c.beginPath();c.rect(ox,oy,w,hg);c.clip();c.fillStyle='#b4dcec';c.fillRect(ox,oy,w,hg);drawMapAtlasCrop(c,X(-METRO_EXT_W420/2),Z(-METRO_EXT_H420/2),k,w,hg,ox,oy);paintExactMapRoads(c,exactMapRoadsForBounds(X,Z,k,ox+w,oy+hg),X,Z,k,{compact:true,dark,details:k>.85});
 
 let q=nav334Live(now);
 c.save();metroMapClip438(c,X,Z,k);if(active&&dashAlt?.target===target&&now-dashAlt.at<90000)for(let alt of dashAlt.alternatives||[])if(alt.points?.length>1)nav332Stroke(c,alt.points.map(p=>[X(p.x),Z(p.z)]),'#aab4c4',4);
 for(let [i,p] of paths.entries()){if(!p||p.length<2)continue;let points=p.map(v=>[X(v.x),Z(v.z)]),color=busMode?'#087e80':active?(job&&job.stage===0?'#2876df':'#168b60'):i===0?'#2876df':'#168b60';nav332Stroke(c,points,dark?'#252e3a':'#fff',w>330?12:9);nav332Stroke(c,points,color,w>330?8:5.5);}
 c.restore(); // Live vehicles at the same level, never vehicles from an overlapping bridge.
 if(active&&k>.45)for(let v of q.vehicles){if(!metroMapVisible438(v.p))continue;let px=X(v.p.x),py=Z(v.p.z);c.save();c.translate(px,py);c.rotate(-v.angle);nav332Card(c,-2.8,-(v.bus?6:4.5),5.6,v.bus?12:9,dark?'#bfc9d5':'#8799a8',2);c.restore();}
 for(let [i,st] of stops.entries())if(metroMapVisible438(st.p)){let px=X(st.p.x),py=Z(st.p.z);nav332Pin(c,px,py,String(st.index??i+1),busMode?'#7351dd':active?(job&&job.stage===0&&i===0?'#2876df':'#168b60'):i===0?'#2876df':'#168b60');}
 if(active&&q.anchor)nav334Chip(c,X(q.anchor.x),Z(q.anchor.z),String(busStopIndex+1),'#7351dd');
 for(let p of q.free.slice(0,8))if(k>.5&&metroMapVisible438(p))nav334Chip(c,X(p.x),Z(p.z),'P','#238765');
 for(let p of q.forecast.slice(0,3))if(metroMapVisible438(p))nav334Chip(c,X(p.x),Z(p.z),'!','#be7a24');
 metroEmsMap489(c,p=>({x:X(p.x),y:Z(p.z)}),w,hg,ox,oy);
 metroStructures454(c,X,Z,k,ox,oy,w,hg);metroServicePOI511(c,p=>({x:X(p.x),y:Z(p.z)}),w,hg,ox,oy);metroParking454(c,X,Z,k,ox,oy,w,hg);nav333Alerts(c,X,Z,w,hg,ox,oy);if(active)metroInterchange454(c,now,ox,oy,w,hg);metroCameraMap414(c,X,Z,ox,oy,w,hg,.85,false);if(k>.38)metroSignsMap416(c,X,Z,ox,oy,w,hg,false);
 if(k>.35){let e=dashHudLane?.e;if(e){let label=dashRoadLabel(e,signIsHebrew());c.font='11px Arial';c.textAlign='center';c.strokeStyle=dark?'#333e4c':'#fff';c.lineWidth=3;c.strokeText(label,X(x),Math.min(oy+hg-13,Z(z)+24),w-45);c.fillStyle=dark?'#e6edf3':'#52616d';metroNavText410(c,label,X(x),Math.min(oy+hg-13,Z(z)+24),w-45);}}
 c.save();c.translate(X(x),Z(z));c.rotate(-h);c.fillStyle='#25b2eb33';c.beginPath();c.arc(0,0,15,0,Math.PI*2);c.fill();nav332Poly(c,[[0,-12],[-9,9],[0,5],[9,9]],'#fff');nav332Poly(c,[[0,-9],[-6,6],[0,3],[6,6]],'#19a9e3');c.restore();
 let road=dashHudLane?.e;if(active&&road){let px=ox+22,py=oy+hg-23;nav332Card(c,px-17,py-17,34,34,'#253240',17);c.textAlign='center';c.fillStyle='#fff';c.font='bold 15px Arial';metroNavText410(c,String(Math.round(Math.abs(s)*100/60)),px,py+5);let xx=px+37;c.beginPath();c.arc(xx,py,13,0,Math.PI*2);c.fillStyle='#fff';c.fill();c.strokeStyle='#cf454e';c.lineWidth=2;c.stroke();c.fillStyle='#253240';c.font='bold 12px Arial';metroNavText410(c,String(speedLimit(road)),xx,py+4);}
 c.restore();
}
function nav334Stops(active,data){
 if(!active)return data?.stops||[];
 if(busMode&&busLine)return busLine.stops.slice(busStopIndex).map((b,i)=>({p:busAnchor(b)?.p||b.p,index:busStopIndex+i+1,name:busStopName(b)}));
 if(job){let ids=job.stage===0?[job.a]:[];if(job.via!=null&&!job.viaDone)ids.push(job.via);ids.push(job.b);return ids.map((id,i)=>({p:stopPosition(id)?.p,index:i+1,name:dispatchAddress(id)})).filter(p=>p.p);}
 return dashNav.goal?[{p:dashNav.goal,index:1,name:tr('Destination')}]:[];
}
function nav334Guidance(c,now,xx,yy,w,q,dark){
 let i=dispatchInstruction(),a=dashHudLane,rec=a?dashRecommendedLane(a):null,round=a?dashRoundExit(a):null;
 nav332Card(c,xx+5,yy+5,w-10,64,'#253240',9);nav334Text(c,round?'⟳':i.arrow,xx+13,yy+37,39,31,'#fff','bold');nav334Text(c,i.distance,xx+55,yy+29,w-68,19,'#fff','bold');nav334Text(c,round?nav334T('Exit','יציאה')+' '+round:i.name,xx+55,yy+46,w-68,12,'#fff');
 nav334Text(c,a?dashRoadLabel(a.e,signIsHebrew()):'',xx+12,yy+61,w-24,10,'#a9e0ff');
 let row=yy+72;if(a){let n=a.e.lanes||1,span=Math.min(29,(w-66)/n);for(let j=0;j<n;j++){let opts=dashboardLaneOptions({...a,li:j}),moves=opts.map(v=>v.turn),arrow=moves.includes(0)?'↑':moves.includes(-1)?'↰':moves.includes(1)?'↱':'↑';nav334Text(c,arrow,xx+10+j*span,row+18,span,19,j===(rec??a.li)?'#7351dd':dark?'#b7c2cf':'#85919d','bold');}nav334Text(c,metroLaneAdviceLabel(metroDriverLaneAdvice(a)),xx+10,row+35,w-20,10,dark?'#d4dde7':'#58697a','bold');}
 if(q.sig&&q.sig.meters<=300&&Number.isFinite(q.seconds)){let color=q.sig.head.state===2?'#21a66c':q.sig.head.state===1||q.sig.head.state===3?'#dfa52a':'#d94d54';c.fillStyle=color;c.beginPath();c.arc(xx+w-55,row+12,5,0,Math.PI*2);c.fill();nav334Text(c,Math.ceil(q.seconds)+' s',xx+w-44,row+16,40,12,dark?'#e7edf5':'#26333f','bold');}
}
function nav334Footer(c,xx,yy,w,hg,q,dark,stops){
 let ink=dark?'#f1f6fb':'#253240',muted=dark?'#bfcbd5':'#657280',panel=dark?'#27323f':'#fff';nav332Card(c,xx+4,yy+3,w-8,hg-6,panel,10);
 nav334Text(c,routeArrivalLabel(),xx+12,yy+24,w-24,21,ink,'bold');
 nav334Text(c,routeEtaLabel()+' · '+dispatchDistance(remainingRoadDistance()),xx+12,yy+40,w-24,12,muted);
 let title=stops[0]?.name||tr('Destination');if(busMode&&busLine)title=(busStopIndex+1)+'/'+busLine.stops.length+' · '+title;else if(job)title=(job.stage===0?tr('Pickup'):job.via!=null&&!job.viaDone?tr('Stop'):tr('Drop-off'))+' · '+title;
 nav334Text(c,title,xx+12,yy+56,w-24,11,ink,'bold');
 if(q.stop){let d=q.delta,txt=Number.isFinite(d)?Math.abs(d)<=2?nav334T('On time','בזמן'):routeEtaLabel(Math.abs(d))+' '+(d>0?nav334T('late','איחור'):nav334T('early','הקדמה')):'';nav334Text(c,nav334T('Waiting','ממתינים')+' '+q.waiting+' · '+txt,xx+12,yy+72,w-24,10,muted);}
 else if(job&&stops.length>1)nav334Text(c,nav334T('Stops remaining','עצירות שנותרו')+' '+stops.length,xx+12,yy+72,w-24,10,muted);
 let status=nav334Status(q);if(status)nav334Text(c,status,xx+12,yy+hg-9,w-24,10,q.ambulance?'#db575b':dark?'#f9ce80':'#9a651d','bold');
}

function nav333Alerts(c,X,Z,w,h,ox=0,oy=0){let used=[],now=performance.now();c.save();function badge(p,emoji,col){let px=X(p.x),py=Z(p.z);if(px<ox+12||py<oy+12||px>ox+w-12||py>oy+h-12||used.some(q=>Math.hypot(px-q[0],py-q[1])<25)||used.length>=15)return;used.push([px,py]);c.fillStyle='#fff';c.strokeStyle=col;c.lineWidth=2;c.beginPath();c.arc(px,py,12,0,7);c.fill();c.stroke();c.font='15px Arial';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#172738';c.fillText(emoji,px,py+1);}
 for(let a of ai)if(incidentActive(a,now)||metroAudit454?.stuck.includes(a))badge(a.g.position,a.mechanicalFault?'⚠️':'🚗','#d94d4d');
 for(let q of roadWorkSites)badge(q.p,'🚧','#e69532');
 for(let q of roadFlowSections)if(q.level===2){let t=(q.k+.5)/q.parts;if(q.dir<0)t=1-t;badge(mapRoadPoint(q.e,t),'🚘','#d94d4d');}
 c.restore();}
function taxiAppCopy351(key){const copy={he:['אפליקציית נהג','זמין לנסיעות','בקשת נסיעה חדשה','בדרך לאיסוף','בדרך ליעד','עצירת ביניים','ממתין להזמנות','איסוף','יעד','פעולות בטלפון','ניווט ליעד','קבל נסיעה','הזמנה הבאה','רענון הזמנות'],en:['Biscayne Shift Driver','Available for rides','New ride request','To pickup','To drop-off','Intermediate stop','Waiting for requests','Pickup','Drop-off','Controls on phone','Navigation','Accept ride','Next request','Refresh requests'],es:['Biscayne Shift Conductor','Disponible','Nueva solicitud','Hacia la recogida','Hacia el destino','Parada intermedia','Esperando viajes','Recogida','Destino','Controles en el teléfono','Navegación','Aceptar viaje','Siguiente solicitud','Actualizar viajes'],fr:['Biscayne Shift Chauffeur','Disponible','Nouvelle course','Vers la prise en charge','Vers la destination','Arrêt intermédiaire','En attente de courses','Prise en charge','Destination','Commandes sur le téléphone','Navigation','Accepter la course','Course suivante','Actualiser']};return (copy[uiLang]||copy.en)[key];}
function taxiAppState351(){let o=dispatchCurrent(),active=!!job,manual=!active&&target>=0,stage=active?(job.stage===0?3:job.via!=null&&!job.viaDone&&target===job.via?5:4):manual?10:o?2:6,data=active||manual?null:nav332Preview(),paths=active||manual?[remainingMapRoute()]:data?.paths||[],stops=nav334Stops(active||manual,data);return {o,active,manual,stage,paths,stops};}
function taxiAppRight351(c,now,xx,yy,w,hg,dark){let a=taxiAppState351(),o=a.o,live=a.active||a.manual,he=uiLang==='he',ink='#172532',muted='#58697a',blue='#2876df',green='#16835d',pad=9;
 const label=(v,y,size=12,color=ink,bold=false)=>dispatchText(c,v,he?xx+w-pad:xx+pad,y,w-pad*2,(bold?'bold ':'')+size+'px Arial',color,he?'right':'left');
 c.save();c.beginPath();c.rect(xx,yy,w,hg);c.clip();c.fillStyle='#fff';c.fillRect(xx,yy,w,hg);label(taxiAppCopy351(0),yy+17,14,ink,true);label(taxiAppCopy351(live?a.stage:1),yy+35,10,green,true);
 let mapY=yy+48,foot=live?142:o?175:54,mapH=Math.max(60,hg-48-foot);nav334Map(c,now,xx,mapY,w,mapH,a.paths,a.stops,live,false);
 let y=mapY+mapH;c.fillStyle='#fff';c.fillRect(xx,y,w,hg-(y-yy));c.fillStyle='#e1e7ec';c.fillRect(xx,y,w,1);
 if(live){let instr=dispatchInstruction();label(taxiAppCopy351(a.stage),y+15,12,muted,true);label(instr.arrow+'  '+instr.distance,y+38,20,blue,true);label(instr.name+(instr.laneAdvice?' · '+metroLaneAdviceLabel(instr.laneAdvice):''),y+56,10,ink);label(routeArrivalLabel()+' · '+routeEtaLabel(),y+77,18,ink,true);label(dispatchDistance(remainingRoadDistance()),y+95,12,muted);label(a.stops[0]?.name||taxiAppCopy351(10),y+112,11,ink,true);label(taxiAppCopy351(9),y+129,10,muted);}
 else if(o){label(taxiAppCopy351(2),y+14,11,muted,true);dispatchText(c,'$'+dispatchNum(o.pay),he?xx+w-pad:xx+pad,y+38,w-80,'bold 25px Arial',ink,he?'right':'left');dispatchText(c,'★ '+dispatchAvatar(o).toFixed(1),he?xx+pad:xx+w-pad,y+37,58,'bold 12px Arial','#856211',he?'left':'right');let p=dispatchPreviewPaths(o);label('● '+taxiAppCopy351(7)+' · '+dispatchAddress(o.a),y+61,11,blue,true);label(dispatchDistance(offerRoadCache.results.get(o.a))+' · '+dispatchTime(p[0]?.seconds),y+78,11,muted);label('● '+taxiAppCopy351(8)+' · '+dispatchAddress(o.b),y+100,11,green,true);label(dispatchDistance(o.trip)+' · '+dispatchTime(p[1]?.seconds),y+117,11,muted);if(o.via!=null&&!o.viaDone)label(taxiAppCopy351(5)+' · '+dispatchAddress(o.via),y+136,10,ink);label(taxiAppCopy351(9),y+154,11,muted);}else label(taxiAppCopy351(6),y+25,13,muted,true);c.restore();}
function nav333Right(c,now,xx,yy,w,hh,dark){
 if(!busMode){taxiAppRight351(c,now,xx,yy,w,hh,dark);return;}
 const line=busAppSelected(),active=!!busLine,he=uiLang==='he',ink='#142b36',muted='#536975';
 const label=(v,y,size=12,color=ink,bold=false)=>dispatchText(c,v,he?xx+w-12:xx+12,yy+y,w-24,(bold?'bold ':'')+size+'px Arial',color,he?'right':'left');
 c.save();c.beginPath();c.rect(xx,yy,w,hh);c.clip();c.fillStyle='#f5f8f9';c.fillRect(xx,yy,w,hh);c.fillStyle='#124b59';c.fillRect(xx,yy,w,54);
 label(busAppT('Bus driver'),16,13,'#fff',true);label(line?line.number+' · '+tr(line.name):busAppT('Waiting for a line'),37,14,'#fff',true);
 let data=active?null:nav332Preview(),paths=active?[remainingMapRoute()]:busPreviewPaths(line),stops=nav334Stops(active,data);
 nav334Map(c,now,xx,yy+54,w,Math.max(60,hh-254),paths,stops,active,false);
 let base=hh-194;c.fillStyle='#fff';c.fillRect(xx,yy+base,w,194);
 label(active?busAppT('Next stop'):busAppT('First stop'),base+12,10,muted,true);
 if(line){let i=active?busStopIndex:0;label(busStopName(line.stops[i]),base+30,15,ink,true);if(active){let m=busAppMetrics();label(dispatchDistance(m.d)+' · '+routeEtaLabel(m.eta),base+49,12,'#126b65',true);label(busAppT('Passengers')+' '+busOccupants.length+'/'+busSeats.length,base+66,11,muted);}for(let j=i+1;j<Math.min(i+5,line.stops.length);j++){let y=base+86+(j-i-1)*22;label((j+1)+'  '+busStopName(line.stops[j]),y,11,ink);}}
 c.restore();
}

function metroTaxiDashboard373(c,now){
 const rear=dashReverseActive(),w=rear?800:560,dark=nightLevel>.55;
 // Reuse the live Tesla-style perspective frame, not the flat overview map.
 c.save();c.beginPath();c.rect(0,0,w,480);c.clip();
 c.drawImage(dashWork,0,0,dashWork.width*616/800,dashWork.height*438/480,0,0,w,480);
 c.scale(w/616,480/438);
 drawDashboardLabels(c,now,true);metroFuelMeter504(c,12,402,168);
 if(rear){drawDashSideClearance(c,now);drawDashReverseHUD(c,now);}
 else{drawDashSensorOverlay(c,now);drawRoadExitOverlay(c,now);drawDashDriveStatus(c,now);drawDashWeatherStatus(c,now);}
 c.restore();if(rear)return;
 if(busMode)metroBusSummary445(c,now,560,0,240,480,dark);else metroTaxiSummary373(c,now,560,0,240,480,dark);
}
function metroBusSummary445(c,now,xx,yy,w,hg,dark){
 const line=busAppSelected(),active=!!busLine,he=uiLang==='he',ink=dark?'#f0f4f7':'#17262b',muted=dark?'#a8b7be':'#617077',paper=dark?'#1f2b31':'#fff',bg=dark?'#121e24':'#eef1f2',accent=dark?'#8ce3b3':'#087952';
 const L=metro405L,label=(v,y,size=12,color=ink,bold=false)=>dispatchText(c,String(v??''),he?xx+w-14:xx+14,yy+y,w-28,(bold?'bold ':'')+size+'px Arial',color,he?'right':'left');
 c.save();c.beginPath();c.rect(xx,yy,w,hg);c.clip();c.fillStyle=bg;c.fillRect(xx,yy,w,hg);c.fillStyle='#142d32';c.fillRect(xx,yy,w,57);
 label(L('Biscayne Shift Bus Driver','נהג אוטובוס Biscayne Shift','Conductor de autobús','Conducteur de bus'),19,14,'#fff',true);label(L('Online','מחובר','Conectado','Connecté'),39,11,'#8ee2b3',true);
 nav332Card(c,xx+8,yy+67,w-16,hg-79,paper,12);
 if(!line?.stops?.length){label(L('Choose a bus line','בחר קו אוטובוס','Elige una línea','Choisissez une ligne'),98,15,ink,true);label(L('Open Driver on phone','פתח את אפליקציית הנהג','Abre la app de conductor','Ouvrez l’application'),124,11,muted);c.restore();return;}
 let i=active?Math.min(busStopIndex,line.stops.length-1):0,stop=line.stops[i],metrics=active?busAppMetrics():null;
 label(L('Line','קו','Línea','Ligne')+' '+line.number,102,27,accent,true);label(tr(line.name),125,12,ink,true);label(L('Destination','יעד סופי','Destino','Destination'),151,10,muted,true);label(busStopName(line.stops.at(-1)),169,13,ink);
 label(active?L('Next stop','התחנה הבאה','Próxima parada','Prochain arrêt'):L('First stop','תחנה ראשונה','Primera parada','Premier arrêt'),197,11,accent,true);label(busStopName(stop),218,15,ink,true);
 if(active){label(routeEtaLabel(metrics.eta)+' · '+dispatchDistance(metrics.d),245,16,ink,true);label(L('Passengers','נוסעים','Pasajeros','Passagers')+' '+busOccupants.length+'/'+busSeats.length,267,11,muted);label(L('Stops remaining','תחנות שנותרו','Paradas restantes','Arrêts restants')+' '+(line.stops.length-i),287,11,muted);label(busAnimation?L('Boarding passengers','העלאת נוסעים','Embarque','Embarquement'):L('Stop at the marked bay','עצור בתחנה המסומנת','Para en la parada','Arrêtez au quai'),308,11,accent,true);}
 else label(L('Start line in Driver app','התחל קו באפליקציית הנהג','Inicia la línea en la app','Démarrez dans l’application'),245,11,accent,true);
 for(let k=i+1;k<Math.min(i+5,line.stops.length);k++)label((k+1)+' · '+busStopName(line.stops[k]),334+(k-i-1)*25,11,muted);
 c.restore();
}
function metroTaxiSummary373(c,now,xx,yy,w,hg,dark){
 const a=taxiAppState351(),o=a.o,he=uiLang==='he',ink=dark?'#f0f4f7':'#17262b',muted=dark?'#a8b7be':'#617077',paper=dark?'#1f2b31':'#fff',bg=dark?'#121e24':'#eef1f2',accent=dark?'#8ce3b3':'#087952';
 const t=(en,h)=>he?h:tr(en),label=(v,y,size=12,color=ink,bold=false)=>dispatchText(c,v,he?xx+w-14:xx+14,y,w-28,(bold?'bold ':'')+size+'px Arial',color,he?'right':'left');
 c.save();c.beginPath();c.rect(xx,yy,w,hg);c.clip();c.fillStyle=bg;c.fillRect(xx,yy,w,hg);c.fillStyle='#142d32';c.fillRect(xx,yy,w,57);
 label(t('Biscayne Shift Driver','נהג Biscayne Shift'),yy+19,14,'#fff',true);label(t('Online','מחובר'),yy+39,11,'#8ee2b3',true);
 let live=!!job,stage=live?(job.stage===0?t('To pickup','בדרך לאיסוף'):job.via!=null&&!job.viaDone&&target===job.via?t('Intermediate stop','עצירת ביניים'):t('To drop-off','בדרך ליעד')):o?t('New ride request','בקשת נסיעה חדשה'):t('Waiting for requests','ממתין להזמנות');
 nav332Card(c,xx+8,yy+67,w-16,hg-79,paper,12);label(stage,yy+86,13,accent,true);
 if(!o){label(t('No rides nearby','אין כרגע הזמנות'),yy+123,17,ink,true);label(t('Open Driver on phone','פתח את אפליקציית הנהג בטלפון'),yy+150,11,muted);c.restore();return;}
 label('$'+dispatchNum(o.pay),yy+123,29,ink,true);label('★ '+dispatchAvatar(o).toFixed(1)+' · '+t('Passengers','נוסעים')+' '+(o.count||1),yy+149,11,muted);
 label('● '+t('Pickup','איסוף'),yy+186,11,'#2876df',true);label(dispatchAddress(o.a),yy+205,13,ink,true);
 label('● '+t('Drop-off','יעד'),yy+243,11,accent,true);label(dispatchAddress(o.b),yy+262,13,ink,true);
 let bottom=280;if(o.via!=null&&!o.viaDone){label(t('Intermediate stop','עצירת ביניים'),yy+288,11,muted,true);label(dispatchAddress(o.via),yy+306,12,ink);bottom=324;}
 if(live){label(routeEtaLabel()+' · '+routeArrivalLabel(),yy+bottom+20,18,ink,true);label(dispatchDistance(remainingRoadDistance()),yy+bottom+45,12,muted);}
 else{label(dispatchDistance(o.trip)+' · '+dispatchTime(dispatchPreviewPaths(o)[1]?.seconds),yy+bottom+18,12,muted);label(t('Accept in the Driver app','לאישור פתח את אפליקציית הנהג'),yy+bottom+44,11,accent,true);}
 label(t('Ride controls on phone','פעולות נסיעה בטלפון'),yy+hg-30,10,muted);c.restore();
}

let nav332Copy=null;
function nav332Compose(c,now){if(dashReverseActive())return; c.save();c.setTransform(c.canvas.width/800,0,0,c.canvas.height/480,0,0);let active=target>=0,data=active?null:nav332Preview(),paths=active?[remainingMapRoute()]:busMode?busPreviewPaths(busAppSelected()):taxiAppState351().paths,stops=nav334Stops(active,data);nav334Map(c,now,0,0,560,480,paths,stops,active,false);nav333Right(c,now,560,0,240,480,false);c.restore();}
function drawDashboardLabels(c,now,unified=false){
 const W=800,darkMode=nightLevel>.55,palette=darkMode?{ink:'#f2f4f6',muted:'#a0a7b0',panel:'#202225'}:{ink:'#22262b',muted:'#747a81',panel:'#f5f6f7'};
 const stop=policeCase?.stop||(target>=0?(busMode&&busLine?busAnchor(busLine.stops[busStopIndex]):job?stopPosition(target):null):null),goal=target>=0?(stop?.p||(dashNav.target===target?dashNav.goal:null)||nodes[target]):null,arrivalColor=job?.stage===1?'#16b886':'#20a9f0';
 const nearby=Array.from(dashSpatial(edges,115,dashRoadBounds)).filter(e=>{let q=dist(x,z,e);return q.d<115&&Math.abs(q.y-y)<14;});
 c.textAlign='left';c.textBaseline='alphabetic';
 c.fillStyle=palette.panel;c.fillRect(616,0,184,438);c.fillRect(0,438,W,42);c.fillStyle=darkMode?'#18222dee':'#f4f5f6ee';c.fillRect(0,0,222,54);c.strokeStyle=darkMode?'#33485c':'#c6d0da';c.lineWidth=1;c.beginPath();c.moveTo(616,0);c.lineTo(616,438);c.stroke();
 const distanceLabel=n=>!Number.isFinite(n)?'…':n>=1000?(n/1000).toFixed(1)+' km':Math.round(n)+' m';
 let routeDistance=goal?remainingRoadDistance():null,turn=null,turnDistance=0;const progress=measureRouteProgress(now);
 if(goal&&progress?.matched){for(let instruction of dashNav.turns){if(!Number.isFinite(instruction.routeAt)||instruction.routeAt<progress.at-4)continue;let meters=Math.max(0,instruction.routeAt-progress.at);if(!turn||meters<turnDistance){turn=instruction;turnDistance=meters;}}}
 function card(xx,yy,ww,hh,fill){c.fillStyle=fill;c.beginPath();c.roundRect(xx,yy,ww,hh,10);c.fill();}
 c.save();c.fillStyle=palette.ink;c.font='bold 33px Arial';c.textAlign='right';metroNavText410(c,Math.round(Math.abs(s)*100/60),84,38,76);c.textAlign='left';c.font='14px Arial';metroNavText410(c,tr('KM/H'),94,37,73);c.restore();let nearest=null,nearestD=Infinity;for(let e of nearby){let d=dist(x,z,e).d;if(d<nearestD){nearest=e;nearestD=d;}}if(nearest){c.strokeStyle='#e4555b';c.lineWidth=3;c.beginPath();c.arc(190,27,19,0,7);c.stroke();c.fillStyle=palette.ink;c.font='bold 19px Arial';c.textAlign='center';metroNavText410(c,speedLimit(nearest),190,34);c.textAlign='left';}
 c.fillStyle=palette.muted;c.font='bold 17px Arial';metroNavText410(c,tr((busMode?busVehicle:vehicle).name),627,25,165);if(nearest){c.font='10px Arial';metroNavText410(c,dashRoadLabel(nearest,signIsHebrew()),627,43,166);}
 // Floating signal recognition on the left, independent of projected scenery and route selection.
 if(now-dashHudAt>=100||dashForce){dashHudLane=dashboardCurrentLane();dashHudSignal=dashboardUpcomingSignal(dashHudLane);dashHudAt=now;}let upcoming=dashReverseActive()?null:dashHudSignal;if(upcoming&&upcoming.meters<=300){let {head,meters}=upcoming;c.save();card(232,7,149,65,darkMode?'#303338ee':'#fafbfcf5');dashboardSignal(c,254,12,head.state,.84,true);c.fillStyle=palette.ink;c.font='bold 18px Arial';c.textAlign='left';metroNavText410(c,Math.round(meters)+' m',274,32,100);c.fillStyle=head.state===2?'#19a85b':head.state===1?'#c28a19':'#d7474b';c.font='bold 11px Arial';metroNavText410(c,signIsHebrew()?(head.state===2?'ירוק':head.state===1?'צהוב':'אדום'):(head.state===2?'GREEN':head.state===1?'YELLOW':'RED'),274,49,100);let estimate=dashSignalEstimate(head);if(estimate!==null){c.fillStyle=palette.ink;c.font='bold 11px Arial';metroNavText410(c,'~'+Math.ceil(estimate)+'s',274,67,100);}c.restore();}
 if(unified||!busMode||nav306Mode!==2&&!dashReverseActive())return;
 // Larger live navigation map with road hierarchy and heading.
 const mapX=622,mapY=49,mapW=172,mapH=182;
 c.save();c.beginPath();c.roundRect(mapX,mapY,mapW,mapH,9);c.clip();
 c.fillStyle=darkMode?'#253c52':'#add9ed';c.fillRect(mapX,mapY,mapW,mapH);
 let path=remainingMapRoute(),desiredRange=turn&&turnDistance<110?190:Math.max(260,Math.min(650,260+Math.abs(s)*5));if(!dashMapView||dashMapView.target!==target||Math.hypot(dashMapView.x-x,dashMapView.z-z)>130){dashMapView={range:desiredRange,target,x,z,at:now};}else{let blend=1-Math.exp(-Math.min(250,Math.max(0,now-dashMapView.at))/260);dashMapView.range+=(desiredRange-dashMapView.range)*blend;Object.assign(dashMapView,{x,z,at:now});}let viewRange=dashMapView.range,pts=path.filter(p=>Math.hypot(p.x-x,p.z-z)<viewRange),loX=x,hiX=x,loZ=z,hiZ=z;for(let p of pts){loX=Math.min(loX,p.x);hiX=Math.max(hiX,p.x);loZ=Math.min(loZ,p.z);hiZ=Math.max(hiZ,p.z);}
 let scale=Math.min((mapW-24)/Math.max(viewRange,hiX-loX+48),(mapH-24)/Math.max(viewRange,hiZ-loZ+48)),cx=(loX+hiX)/2,cz=(loZ+hiZ)/2,X=v=>mapX+mapW/2+(v-cx)*scale,Z=v=>mapY+mapH/2+(v-cz)*scale;
 drawMapAtlasCrop(c,X(-METRO_EXT_W420/2),Z(-METRO_EXT_H420/2),scale,mapW,mapH,mapX,mapY);if(darkMode){c.fillStyle='#18222e80';c.fillRect(mapX,mapY,mapW,mapH);}drawMapVectorMarkings(c,X,Z,scale,mapX,mapY,mapW,mapH);
 if(nav306Weather!==false){c.save();c.globalAlpha=.80;drawWeatherMap(c,X,Z,scale,{bounds:[mapX,mapY,mapX+mapW,mapY+mapH],compact:true});c.restore();}refreshRoadFlow(now);for(let b of roadFlowSections){if(!b.level)continue;let p=b.dashP||(b.dashP=lane(b.e,b.dir,b.k/b.parts,0).p);if((p.x-x)**2+(p.z-z)**2>(viewRange*1.8)**2)continue;let q=b.dashQ||(b.dashQ=lane(b.e,b.dir,(b.k+1)/b.parts,0).p);c.strokeStyle=b.level===2?'#da5656':'#d8a144';c.lineWidth=2.8;c.beginPath();c.moveTo(X(p.x),Z(p.z));c.lineTo(X(q.x),Z(q.z));c.stroke();if(b.incident){c.fillStyle='#b94b4c';c.beginPath();c.arc(X(p.x),Z(p.z),4,0,7);c.fill();}}if(dashAlt&&dashAlt.target===target&&now-dashAlt.at<90000){c.save();c.strokeStyle=darkMode?'#98a1ad':'#84919e';c.lineWidth=2.5;c.setLineDash([5,4]);for(let alt of dashAlt.alternatives||[dashAlt]){c.beginPath();alt.points.forEach((p,i)=>i?c.lineTo(X(p.x),Z(p.z)):c.moveTo(X(p.x),Z(p.z)));c.stroke();}c.restore();}if(busMode&&busLine){for(let i=busStopIndex;i<busLine.stops.length;i++){let p=busLine.stops[i].p,px=X(p.x),py=Z(p.z);if(px<mapX||px>mapX+mapW||py<mapY||py>mapY+mapH)continue;c.fillStyle=i===busStopIndex?'#2278d0':'#8598a8';c.beginPath();c.arc(px,py,i===busStopIndex?5:3,0,7);c.fill();}}if(path.length>1){c.beginPath();path.forEach((p,i)=>i?c.lineTo(X(p.x),Z(p.z)):c.moveTo(X(p.x),Z(p.z)));c.strokeStyle=darkMode?'#172a49':'#ffffff';c.lineWidth=7;c.stroke();c.strokeStyle='#2879ed';c.lineWidth=3.8;c.stroke();}
 drawMapWorkDetails(c,X,Z,scale);nav306MapMarkers(c,X,Z,scale);if(goal){c.fillStyle='#2676df';c.strokeStyle='#fff';c.lineWidth=1.5;c.beginPath();c.arc(X(goal.x),Z(goal.z),5,0,7);c.fill();c.stroke();}
 c.save();c.translate(X(x),Z(z));c.rotate(-h);c.fillStyle='#2076e9';c.strokeStyle='#fff';c.lineWidth=1.8;c.beginPath();c.moveTo(0,-8);c.lineTo(5.5,6);c.lineTo(0,3);c.lineTo(-5.5,6);c.closePath();c.fill();c.stroke();c.restore();
 c.fillStyle=darkMode?'#25292de8':'#ffffffed';c.beginPath();c.arc(mapX+mapW-13,mapY+13,9,0,7);c.fill();c.fillStyle=palette.ink;c.font='bold 9px Arial';c.textAlign='center';metroNavText410(c,'N',mapX+mapW-13,mapY+16);c.restore();
 c.textAlign='left';let kind=turn?.kind||'straight',he=signIsHebrew();
 card(622,238,172,48,darkMode?'#303438':'#ffffff');
 c.fillStyle='#2678e8';c.font='bold 29px Arial';metroNavText410(c,goal?(({left:'↰',right:'↱',uturn:'↶',straight:'↑'})[kind]||'↑'):'↑',630,271);
 c.fillStyle=palette.ink;c.font='bold 17px Arial';metroNavText410(c,goal?distanceLabel(turn?turnDistance:routeDistance):tr('Ready to drive'),666,257,121);
 c.fillStyle=palette.muted;c.font='11px Arial';metroNavText410(c,goal?(turn?.roundaboutExit?(he?'כיכר – יציאה ':'Roundabout – exit ')+(dashRoundExit(dashHudLane)||1):turn?(he?({left:'פנה שמאלה',right:'פנה ימינה',uturn:'בצע פרסה'}[kind]||'המשך ישר'):({left:'Turn left',right:'Turn right',uturn:'U-turn'}[kind]||'Continue straight')):tr('Continue')):tr('Live surroundings'),666,273,120);
 let a=dashHudLane;c.fillStyle=palette.muted;c.font='11px Arial';metroNavText410(c,tr('LANE GUIDANCE'),627,295);if(a){c.textAlign='right';metroNavText410(c,(a.li+1)+'/'+(a.e.lanes||1),789,295);c.textAlign='left';}
