 for(let p of course.peds)if(p.actor.visible){let q=P([p.actor.position.x,p.actor.position.z],1.5),[xx,yy,k]=proj(q);if(q.v>0&&q.v<detect&&xx>0&&xx<616){dashObjects.push({depth:q.v,draw:()=>{c.fillStyle='#85898d';c.beginPath();c.arc(xx,yy-k*.5,Math.max(2,k*.25),0,7);c.fill();c.strokeStyle='#85898d';c.lineWidth=Math.max(2,k*.28);c.beginPath();c.moveTo(xx,yy);c.lineTo(xx,yy+k*.9);c.moveTo(xx,yy+k*.6);c.lineTo(xx-k*.4,yy+k*1.3);c.moveTo(xx,yy+k*.6);c.lineTo(xx+k*.4,yy+k*1.3);c.stroke();}});}}
 dashObjects.sort((a,b)=>Number(!!a.ego)-Number(!!b.ego)||b.depth-a.depth);for(let o of dashObjects){c.save();try{o.draw();}finally{c.restore();}}
 c.restore();
}
function metroTestDashboard391(now,c=dc){
 let a=metroTestActive383,course=metroCourse383,L=metroTestText383,dark=nightLevel>.55;if(!a||!course)return;
 if(c===dc){c.setTransform(dashWork.width/800,0,0,dashWork.height/480,0,0);c.save();try{metroExamPerspective397(c,now);}catch(err){console.warn('Exam perspective fallback',err);metroTestDrawMap385(c,0,0,616,438,true);}finally{c.restore();}return;}
 c.setTransform(c.canvas.width/800,0,0,c.canvas.height/480,0,0);c.drawImage(dashWork,0,0,dashWork.width*616/800,dashWork.height*438/480,0,0,560,480);
 const ink=dark?'#f0f4f7':'#17262b',muted=dark?'#a8b7be':'#617077',paper=dark?'#1f2b31':'#fff',bg=dark?'#121e24':'#eef1f2',accent=dark?'#8ce3b3':'#087952',he=signIsHebrew();
 const label=(v,yy,size=12,col=ink,bold=false)=>dispatchText(c,v,he?786:574,yy,212,(bold?'bold ':'')+size+'px Arial',col,he?'right':'left');
 c.fillStyle=bg;c.fillRect(560,0,240,480);c.fillStyle='#142d32';c.fillRect(560,0,240,57);label(L('Driving test','מבחן נהיגה'),19,14,'#fff',true);label(a.stage+'/3',39,11,'#8ee2b3',true);
 nav332Card(c,568,67,224,401,paper,12);let name=metroTestNames385(a.kind)[a.stage],step=a.steps[a.part],point=step?.points[a.point],dist=point?Math.round(Math.hypot(x-course.x-point[0],z-course.z-point[1])):0;
 label(L(name[0],name[1]),89,15,accent,true);label(L('Section','קטע')+' '+Math.min(a.part+1,a.steps.length)+'/'+a.steps.length,117,12,muted);label(step?L(step.en,step.he):'',150,13,ink,true);label(step?.mode==='park'?L('Align and stop','התיישר ועצור'):dist+' m',180,23,ink,true);
 label(L('Time remaining','זמן שנותר'),218,12,muted);label(metroTestClock383(a.deadline-Date.now())+'s',250,29,ink,true);
 nav332Card(c,580,273,200,6,dark?'#3d4c55':'#e0e5e8',3);nav332Card(c,580,273,200*Math.max(0,Math.min(1,(a.deadline-Date.now())/20000)),6,'#36a4d5',3);
 if(course.signalState391&&course.junction){let q=course.signalState391;label(L('Traffic light','רמזור'),312,12,muted);label((q.green?'● ': '● ')+q.left+'s',339,23,q.green?'#2bb978':'#ed5656',true);}
 label(L('Speed','מהירות'),390,12,muted);label(Math.round(Math.abs(s)*100/60)+' km/h',419,22,ink,true);
 c.fillStyle=dark?'#282b2e':'#fff';nav332Card(c,12,12,94,48,c.fillStyle,8);dispatchText(c,Math.round(Math.abs(s)*100/60)+' km/h',22,36,76,'bold 21px Arial',ink);
}


const metroStudio395Cache=new Map(),metroStudio395Pending=new Map();
let metroStudio395Timer=null,metroStudio395Renderer=null,metroStudio395Idle=null;
function metroStudio395Photo(tab,i,v){
 const key=tab+':'+i,old=metroStudio395Cache.get(key);
 if(old)return '<img class="md395-photo" alt="" src="'+old+'">';
 if(!metroStudio395Pending.has(key))metroStudio395Pending.set(key,{key,tab,i,v});
 if(!metroStudio395Timer)metroStudio395Timer=setTimeout(metroStudio395Run,30);
 return '<div class="md395-photo md395-placeholder" data-studio395="'+key+'"><span>•••</span></div>';
}
function metroStudio395Run(){
 metroStudio395Timer=null;let q=metroStudio395Pending.values().next().value;if(!q)return;
 metroStudio395Pending.delete(q.key);
 let g=null,stage=null,ownMaterials=[],ownGeometry=[];
 try{
  clearTimeout(metroStudio395Idle);
  if(!metroStudio395Renderer){metroStudio395Renderer=new T.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true,powerPreference:'low-power'});metroStudio395Renderer.setSize(560,320,false);metroStudio395Renderer.setPixelRatio(1);metroStudio395Renderer.outputColorSpace=T.SRGBColorSpace;metroStudio395Renderer.toneMapping=T.ACESFilmicToneMapping;metroStudio395Renderer.toneMappingExposure=1.25;}
  const rr=metroStudio395Renderer,studio=new T.Scene();stage=studio;studio.background=new T.Color(0xe5ebf0);
  if(q.tab==='bus'){
   g=trafficCar([0,2,6,10,14][q.i],'bus');
   const oldColor=g.userData.bodyColor;
   g.traverse(m=>{if(m.isMesh&&m.material?.color&&m.material.color.getHex()===oldColor){m.material=m.material.clone();ownMaterials.push(m.material);m.material.color.setHex(q.v.color);}});
  }else if(q.v.service){g=makePlayerWorkTruck(q.v.service);}
  else{
   g=trafficCar([30,2,8,25,29][q.i],'car',q.v.color);
   if(q.i===3)g.scale.z=1.50;
   if(q.i===0){box(1.35,.32,.54,0xf4cd47,0,g.userData.bodyHeight+.15,0,g);box(.85,.13,.035,0x252d35,0,g.userData.bodyHeight+.16,-.28,g);}
  }
  g.removeFromParent();studio.add(g);g.position.set(0,0,0);g.rotation.set(0,0,0);g.visible=true;g.updateMatrixWorld(true);
  let bounds=new T.Box3().setFromObject(g),center=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3()),extent=Math.max(size.x,size.y,size.z);
  studio.add(new T.HemisphereLight(0xffffff,0x8494a7,2.4));
  for(let [x,y,z,power,col] of [[-7,10,-7,3.4,0xfff2e3],[8,6,-3,2.2,0xe2efff],[0,9,10,2.7,0xffffff]]){let a=new T.DirectionalLight(col,power);a.position.set(x,y,z);studio.add(a);}
  let floorGeo=new T.PlaneGeometry(extent*9,extent*9),floorMat=new T.MeshStandardMaterial({color:0xe5ebf0,roughness:.9});ownGeometry.push(floorGeo);ownMaterials.push(floorMat);let floor=new T.Mesh(floorGeo,floorMat);floor.rotation.x=-Math.PI/2;floor.position.y=bounds.min.y-.07;studio.add(floor);
  let cv=document.createElement('canvas');cv.width=cv.height=128;let cx=cv.getContext('2d'),grad=cx.createRadialGradient(64,64,4,64,64,62);grad.addColorStop(0,'rgba(30,45,60,.35)');grad.addColorStop(1,'rgba(30,45,60,0)');cx.fillStyle=grad;cx.fillRect(0,0,128,128);
  let tex=new T.CanvasTexture(cv),sg=new T.PlaneGeometry(size.x*1.8,size.z*1.24),sm=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false});ownGeometry.push(sg);ownMaterials.push(sm);let shadow=new T.Mesh(sg,sm);shadow.rotation.x=-Math.PI/2;shadow.position.set(center.x,bounds.min.y-.04,center.z);studio.add(shadow);
  let camera=new T.PerspectiveCamera(35,560/320,.1,extent*20);camera.position.copy(center).add(new T.Vector3(-.93,.46,-1.12).normalize().multiplyScalar(extent*2.05));camera.lookAt(center.x,center.y*.84,center.z);rr.render(studio,camera);
  let url=rr.domElement.toDataURL('image/webp',.88);tex.dispose();metroStudio395Cache.set(q.key,url);
  document.querySelectorAll('[data-studio395="'+q.key+'"]').forEach(e=>{let im=document.createElement('img');im.className='md395-photo';im.alt='';im.src=url;e.replaceWith(im);});
 }catch(err){
  console.warn('Metro showroom preview',err);let fallback=shopVehicleIllustration331(q.v,q.tab,q.i);document.querySelectorAll('[data-studio395="'+q.key+'"]').forEach(e=>{e.innerHTML=fallback;e.classList.remove('md395-placeholder');});
 }finally{if(g)g.removeFromParent();ownMaterials.forEach(m=>m.dispose());ownGeometry.forEach(m=>m.dispose());}
 if(metroStudio395Pending.size)metroStudio395Timer=setTimeout(metroStudio395Run,90);
 else metroStudio395Idle=setTimeout(()=>{if(metroStudio395Renderer){metroStudio395Renderer.dispose();metroStudio395Renderer.forceContextLoss();metroStudio395Renderer=null;}},1400);
}

function openVehicleShop(){
 if(metroTestActive383)return;
 let phone=$('metroPhone372');if(phone&&phone.dataset.view!=='shop'&&$('openVehicleShop')){$('openVehicleShop').click();return;}
 let el=$('vehicleShop');if(!el){el=document.createElement('div');el.id='vehicleShop';el.style.cssText='position:fixed;inset:0;background:#0c1728df;z-index:80;display:flex;align-items:center;justify-content:center';document.body.append(el);}
 if(!metroPhoneView410('shop'))clearDriveInput();el.style.display='flex';let category='all',query='',onlyOwned=false,expanded=null;
 const L=(en,he,es,fr)=>({he,es,fr})[document.documentElement.lang]||tr(en),E=metroEscape388;
 const cashLabel=v=>'$'+Math.floor(v).toLocaleString('en-US');
 const entries=[...fleet.map((v,i)=>({v,i,b:false})),...busFleet.map((v,i)=>({v,i,b:true}))].filter(q=>metroAllowed396(q.b,q.i));
 const key=q=>(q.b?'bus':'car')+':'+q.i,lookup=k=>entries.find(q=>key(q)===k);
 function render(keep=false){
  let sc=el.closest('.mpappbody'),top=sc?.scrollTop||0;
  let found=entries.filter(q=>(category==='all'||category==='bus'&&q.b||category==='car'&&!q.b)&&(!onlyOwned||metroPurchased392(q.b,q.i))&&tr(q.v.name).toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
  const card=q=>{
   let {b,i,v}=q,r=metroTestRecord383(b,i),n=metroPassed396(r),purchased=metroPurchased392(b,i),eligible=metroCityEligible392(b,i),selected=v===(b?busVehicle:vehicle),k=key(q),names=metroTestNames385(metroKind388(b,i)).slice(1,4),open=expanded===k;
   let label=selected?L('Current vehicle','הרכב הנוכחי','Vehículo actual','Véhicule actuel'):purchased?L('Purchased','נרכש','Comprado','Acheté'):v.price?cashLabel(v.price):L('Free','חינם','Gratis','Gratuit');
   const stepMarkup=names.map((m,j)=>'<div class="md396-step"><span class="'+(j<n?'done':j===n?'active':'')+'">'+(j<n?'✓':j+1)+'</span><span>'+E(metroTestText383(m[0],m[1]))+'</span><small>'+(j<n?L('Passed','עבר','Aprobado','Réussi'):j===n?L('Next','הבא','Siguiente','Suivant'):L('Locked','נעול','Bloqueado','Verrouillé'))+'</small></div>').join('');
   return '<article class="md396-card"><div class="md376-vehiclephoto md395-studio" style="--car-color:#'+v.color.toString(16).padStart(6,'0')+'">'+metroStudio395Photo(b?'bus':'taxi',i,v)+'</div><div class="md396-body"><div class="md396-title"><div><h3>'+E(tr(v.name))+'</h3><small>'+L(b?'Bus':'Car',b?'אוטובוס':'מכונית',b?'Autobús':'Coche',b?'Bus':'Auto')+' · '+v.cap+' '+L('seats','מקומות','plazas','places')+' · '+Math.round(v.max*100/60)+' km/h</small></div><strong>'+label+'</strong></div><div class="md396-progress"><span>'+L('Driving tests','מבחני נהיגה','Exámenes','Examens')+'</span><span>'+n+'/3</span></div><div class="md396-segments">'+[0,1,2].map(j=>'<i class="'+(j<n?'done':'')+'"></i>').join('')+'</div><div class="md396-access">'+(eligible?'✓ ':'')+(eligible?L('City driving available','נהיגה בעיר פתוחה','Conducción disponible','Conduite disponible'):L('Purchase and pass all 3 tests to drive','רכישה ומעבר 3 מבחנים לפתיחת הנהיגה','Compra y supera 3 pruebas','Achetez et réussissez 3 examens'))+'</div><div class="md396-actions">'+(!purchased?'<button data-buy396="'+k+'" '+(cash<v.price?'disabled':'')+'>'+L('Buy','רכישה','Comprar','Acheter')+'</button>':eligible&&!selected?'<button data-buy396="'+k+'">'+L('Select','בחירה','Elegir','Choisir')+'</button>':'')+(n<3?'<button data-test396="'+k+'">'+(r?.checkpoint391?.part>0?L('Resume test','המשך מבחן','Reanudar','Reprendre'):L('Test','מבחן','Examen','Examen')+' '+(n+1))+'</button>':'')+'</div><button class="md396-details" data-expand396="'+k+'" aria-expanded="'+open+'">'+L('Test details','פרטי המבחנים','Detalles de pruebas','Détails des examens')+' <span>'+(open?'−':'+')+'</span></button>'+(open?'<div class="md396-steps">'+stepMarkup+'<button class="md396-details" data-archive388>'+L('Certificates and records','תעודות ושיאים','Certificados','Certificats')+'</button></div>':'')+'<p class="md396-message" role="status"></p></div></article>';
  };
  el.dir=document.documentElement.lang==='he'?'rtl':'ltr';
  el.innerHTML='<div class="md376-shop md396-shop"><div class="md398-budget"><span class="md398-walleticon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 7V5a2 2 0 0 1 2-2h13v4M3 7h17a1 1 0 0 1 1 1v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/><path d="M21 11h-5a2 2 0 0 0 0 4h5"/></svg></span><div><small>'+L('Available to spend','תקציב זמין לרכישה','Presupuesto disponible','Budget disponible')+'</small><strong dir="ltr">'+cashLabel(cash)+'</strong></div></div><div class="md396-filter"><input id="md396Search" type="search" value="'+E(query)+'" placeholder="'+L('Search vehicles','חיפוש רכבים','Buscar vehículos','Rechercher')+'"><div class="md396-cats">'+[['all',L('All','הכול','Todos','Tous')],['car',L('Cars','מכוניות','Coches','Autos')],['bus',L('Buses','אוטובוסים','Autobuses','Bus')]].map(([k,v])=>'<button data-cat396="'+k+'" aria-pressed="'+(category===k)+'">'+v+'</button>').join('')+'</div><label class="md396-owned"><input type="checkbox" id="md396Owned" '+(onlyOwned?'checked':'')+'> '+L('Purchased vehicles only','רק רכבים שנרכשו','Solo comprados','Achats uniquement')+'</label></div><div class="md396-count">'+found.length+' '+L('vehicles','רכבים','vehículos','véhicules')+'</div><div class="md396-list">'+found.map(card).join('')+'</div></div>';
  if($('closeVehicleShop'))$('closeVehicleShop').onclick=()=>{el.style.display='none';renderer.domElement.focus();};
  el.querySelectorAll('[data-cat396]').forEach(btn=>btn.onclick=()=>{category=btn.dataset.cat396;render();});
  $('md396Owned').onchange=e=>{onlyOwned=e.target.checked;render();};
  $('md396Search').oninput=e=>{query=e.target.value;render(true);$('md396Search').focus();};
  el.querySelectorAll('[data-expand396]').forEach(btn=>btn.onclick=()=>{expanded=expanded===btn.dataset.expand396?null:btn.dataset.expand396;render(true);});
  el.querySelectorAll('[data-archive388]').forEach(btn=>btn.onclick=metroAcademyArchive388);
  const message=(btn,m)=>{let e=btn.closest('.md396-body')?.querySelector('.md396-message');if(e)e.textContent=m;};
  el.querySelectorAll('[data-test396]').forEach(btn=>btn.onclick=()=>{let q=lookup(btn.dataset.test396);if(!q||!metroTestStart383(q.b,q.i))message(btn,L('Stop and finish the active ride first.','עצור וסיים את הנסיעה הפעילה תחילה.','Termina el viaje primero.','Terminez la course en cours.'));});
  el.querySelectorAll('[data-buy396]').forEach(btn=>btn.onclick=()=>{
   let q=lookup(btn.dataset.buy396);if(!q||!metroAllowed396(q.b,q.i))return;let {b,i,v}=q;
   if(job||busLine||busAnimation||Math.abs(s)>.45){message(btn,L('Stop and finish the active ride first.','עצור וסיים את הנסיעה הפעילה תחילה.','Termina el viaje primero.','Terminez la course en cours.'));return;}
   if(!metroPurchased392(b,i)){if(cash<v.price)return;let rec=metroEnsureTest392(b,i);metroBank378();cash-=v.price;metroBankRecord378(-v.price,'purchase',v.name);rec.purchased=true;rec.paidPrice=v.price;metroUnlock392(b,i);saveProgress();cloudSave();render(true);return;}
   if(!metroCityEligible392(b,i))return;
   if(b){busVehicle=v;if(busMode)rebuildBus();else if(busModel){taxi.remove(busModel);busModel=null;busSeats=[];busDoors=[];busLights=[];}busLineCache=null;if(busMode)renderBusBoard();}
   else{vehicle=v;if(!busMode){applyTaxiModel();newOffers();}else if(busTaxiData){busTaxiData.hitL=4.73*v.length;busTaxiData.bodyColor=v.color;}}
   saveProgress();cloudSave();render(true);
  });
  if(keep&&sc)sc.scrollTop=top;
 }
 render();
}

const panel=document.createElement('div');panel.id='driverProfile';panel.style.cssText='position:fixed;top:75px;right:12px;background:#142337ee;color:white;padding:12px;border-radius:10px;z-index:18;width:210px';panel.innerHTML='<b>DRIVER PROFILE</b><div id="megaStats"></div><div id="weatherText"></div><div id="eventText"></div><div id="discoverText"></div>';document.body.append(panel);let shopButton=document.createElement('button');shopButton.id='openVehicleShop';shopButton.textContent='Vehicle shop';shopButton.style.cssText='width:100%;margin-top:8px;padding:8px;background:#e3b54d;border:0;border-radius:7px;color:#182332;font-weight:bold';controlPanel.append(shopButton);shopButton.onclick=openVehicleShop;
const sites=[];function site(name,icon,xx,zz,w,d){let best=null,score=Infinity;for(let e of edges){if(e.high||e.bridge||e.dirt||e.parking||e.len<25)continue;let v=e.q.clone().sub(e.p).normalize();for(let side of [-1,1]){let p=e.p.clone().lerp(e.q,.5);p.x+=v.z*side*(e.w/2+Math.max(w,d)/2+8);p.z-=v.x*side*(e.w/2+Math.max(w,d)/2+8);let k=Math.hypot(p.x-xx,p.z-zz);if(k<score&&clearLand(p.x,p.z,Math.max(w,d)/2)&&!sites.some(a=>Math.hypot(a.x-p.x,a.z-p.z)<80)){best={x:p.x,z:p.z,node:e.a};score=k}}}if(!best){let n=missionNodes[0];best={x:nodes[n].x+40,z:nodes[n].z+40,node:n}}let a={...best,name,icon,w,d,y:ground(best.x,best.z)};sites.push(a);box(w,.3,d,0x777777,a.x,a.y+.1,a.z);return a}
for(let n of ['Airport Transfer','Station Transfer','Airport Shuttle','Rail Transfer','Festival Shuttle']){let i=types.findIndex(t=>t[1]===n);if(i>=0)types.splice(i,1)}
const weatherUniforms={windDirection:{value:new T.Vector2(1,0)},elapsed:{value:0},center:{value:new T.Vector3()},kind:{value:0},pixelScale:{value:1},tint:{value:new T.Color(0xffffff)},strength:{value:0}};
const weatherVertex=`
uniform float elapsed;
uniform vec2 windDirection;
uniform vec3 center;
uniform float kind;
uniform float pixelScale;
 uniform float strength;
attribute float seed;
attribute float tail;
varying float opacityFactor;
void main(){
 float speed=mix(1.0+seed*1.7,3.2+seed*5.8,step(0.5,kind));
 if(kind>1.5) speed=0.15+seed*0.85;
 vec3 wind=vec3(windDirection.x,0.0,windDirection.y)*(kind>1.5?(4.0+strength*20.0):(0.7+strength*strength*13.0));
 vec3 drift=vec3(sin(elapsed*1.15+seed*29.0)*0.55,0.0,cos(elapsed*0.8+seed*37.0)*0.42);
 vec3 extent=vec3(104.0,53.0,104.0);
 vec3 origin=center-vec3(52.0,10.0,52.0);
 vec3 raw=position+wind*elapsed+drift-vec3(0.0,speed*elapsed,0.0);
 vec3 p=origin+mod(raw-origin,extent);if(kind>1.5){p.y=origin.y+3.0+pow(clamp((p.y-origin.y)/53.0,0.0,1.0),2.8)*(20.0+28.0*strength);p.y+=sin(elapsed*(1.3+seed*2.0)+seed*83.0+p.x*.06)*(0.5+strength*2.8);p.z+=sin(elapsed*1.7+seed*45.0)*strength*2.4;}
 if(kind>0.5&&kind<1.5)p+=tail*vec3(-wind.x,speed,-wind.z)*(0.018+0.045*seed+strength*.020);
 float d=distance(p,center);
 float edge=min(min(p.y-origin.y,origin.y+extent.y-p.y),min(52.0-abs(p.x-center.x),52.0-abs(p.z-center.z)));
 opacityFactor=smoothstep(2.0,6.0,d)*(1.0-smoothstep(38.0,52.0,d))*smoothstep(0.0,5.0,edge);
 vec4 mv=viewMatrix*vec4(p,1.0);
 gl_Position=projectionMatrix*mv;
 gl_PointSize=clamp((kind>1.5?(16.0+pow(seed,5.0)*100.0):40.0)*(0.65+seed*0.7)*pixelScale/max(1.0,-mv.z),1.0,kind>1.5?14.0:7.0);
}`;
const weatherFragment=`
uniform vec3 tint;
 uniform float strength;
uniform float kind;
varying float opacityFactor;
void main(){
 float alpha=opacityFactor*(0.12+0.88*strength);
 #ifdef FLAKE
 float r=length(gl_PointCoord-vec2(0.5))*2.0;
 alpha*=1.0-smoothstep(0.12,1.0,r);if(kind>1.5)alpha*=.55;
 #endif
 gl_FragColor=vec4(tint,alpha*(kind>0.5&&kind<1.5?0.5:0.75));
}
`;
function createPrecipitation(count,rain){let coords=[],seeds=[],tails=[],seed=927;function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}for(let i=0;i<count;i++){let px=rnd()*104,py=rnd()*53,pz=rnd()*104,a=rnd();for(let j=0;j<(rain?2:1);j++){coords.push(px,py,pz);seeds.push(a);tails.push(j);}}let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(coords,3));g.setAttribute('seed',new T.Float32BufferAttribute(seeds,1));g.setAttribute('tail',new T.Float32BufferAttribute(tails,1));let m=new T.ShaderMaterial({uniforms:weatherUniforms,vertexShader:weatherVertex,fragmentShader:weatherFragment,defines:rain?{}:{FLAKE:1},transparent:true,depthWrite:false});let obj=rain?new T.LineSegments(g,m):new T.Points(g,m);obj.frustumCulled=false;obj.visible=false;scene.add(obj);return obj;}
const rainWeather=createPrecipitation(7000,true),flakeWeather=createPrecipitation(9000,false);
let weather='Clear',weatherVisual='Clear',localWeather={kind:'Clear',power:0},weatherCells=[],lastWeatherRefresh=-Infinity;
const weatherColors={Rain:'#327ac9',Thunderstorm:'#744dc5',Fog:'#a8bbc5',Snow:'#d4ebff',Sandstorm:'#cba04e','Ash storm':'#77747e'};
function weatherHash(n){let v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v);}
// Shared moving local radar cells; the same intensity field drives visuals and traction.
function makeWeatherCells(seconds){
 const interval=180,slot=Math.floor(seconds/interval),out=[];
 for(let cycle=slot-17;cycle<=slot;cycle++){
 let seed=cycle*137,season=metroCalendar403(cycle*interval*1000).season,roll=weatherHash(seed+31),count=roll<[.42,.65,.88,.60][season]?0:roll<.94?1:2;
 for(let i=0;i<count;i++){let id=seed+i*37+7,age=seconds-cycle*interval-weatherHash(id+1)*105;if(age<0||age>2880)continue;
  let xx=(weatherHash(id+4)-.5)*METRO_EXT_W420*.84,zz=(weatherHash(id+7)-.5)*METRO_EXT_H420*.84,type=weatherHash(id+6),mountain=!miamiTerrainData536&&ground(xx,zz)>80,desert=!miamiTerrainData536&&desertBlend(xx,zz)>.43,cyclone=weatherHash(id+29)<.018&&Math.abs(waterGap(xx,zz))<550;
 let kind=cyclone?'Thunderstorm':!coastalWorldActive&&volcanoMask(xx,zz)>.18&&type<.55?'Ash storm':mountain&&type<[.68,.15,.01,.10][season]?'Snow':desert&&type>[.91,.77,.49,.81][season]?'Sandstorm':type<[.57,.55,.32,.50][season]?'Rain':type<[.84,.73,.67,.78][season]?'Thunderstorm':'Fog';
 let strength=weatherHash(id+9),long=weatherHash(id+42),mins=cyclone?360+1080*long:kind==='Thunderstorm'?15+165*long:kind==='Rain'?8+Math.pow(long,2)*((season===0?1100:520)):kind==='Snow'?30+1000*long:kind==='Fog'?20+420*long:15+350*long;
 let duration=mins*2;if(age>=duration)continue;
 let fade=Math.min(1,age/Math.min(25,duration*.20),(duration-age)/Math.min(35,duration*.22)),heading=weatherHash(id+11)*6.283,v=(.22+weatherHash(id+12)*1.4)*Math.min(1,350/duration),travel=(age-duration/2)*v,r=(kind==='Rain'||kind==='Snow'?230:150)+weatherHash(id+5)*320+Math.min(350,duration*.15);
 let peak=cyclone?2.1+.85*strength:(.15+1.55*Math.pow(strength,1.5))*[1.10,.83,.65,.95][season],power=peak*fade*(.89+.11*Math.sin(age*.024+id));if(power<.035)continue;
 out.push({id,x:xx+Math.cos(heading)*travel,z:zz+Math.sin(heading)*travel,vx:Math.cos(heading)*v,vz:Math.sin(heading)*v,r,kind,power,angle:heading+age*(cyclone?.012:.001),shape:weatherHash(id+18),cyclone,end:seconds+duration-age,start:seconds-age});
 }}return out;
}
function stormField(w,dx,dz){
 let r=Math.hypot(dx,dz)/w.r;if(r>=1)return 0;
 let a=Math.atan2(dz,dx)-w.angle;
 if(w.cyclone&&w.power>1.05){
 let arm=Math.pow(Math.max(0,.5+.5*Math.cos(3*(a-r*7.8))),2.0),eye=Math.min(1,Math.max(0,(r-.055)/.075)),core=Math.exp(-Math.pow((r-.19)/.13,2));
 return Math.max(0,Math.min(3.4,w.power*eye*Math.max(core,arm*Math.pow(1-r,.65)*1.10,.40*(1-r))*(1-r*r)));
 }
 let irregular=.79+.10*Math.sin(a*3+w.shape*15)+.07*Math.cos(a*5-w.shape*12)+.045*Math.sin(a*9+w.shape*22);
 if(w.shape>.60)irregular-=.15*Math.cos(a*2);
 let v=r/Math.min(.99,irregular);if(v>=1)return 0;
 let texture=.94+.06*Math.sin(dx*.08+dz*.046+w.shape*12)*Math.cos(dz*.06-dx*.034);
 return Math.max(0,w.power*Math.pow(1-v*v,.95)*texture);
}
function weatherAt(xx,zz){let best={kind:'Clear',power:0};for(let w of weatherCells){let power=stormField(w,xx-w.x,zz-w.z);if(power>(best.rawPower||0))best={kind:w.kind,power:Math.min(1,power),rawPower:power,cell:w,cyclone:w.cyclone&&w.power>1.05&&power>.15};}return best;}
const adminStorms=new Map();let adminStormClearId=-Infinity;
function applyAdminStorm(row){if(typeof row?.message!=='string'||!row.message.startsWith('[WEATHER_V1]'))return false;try{let p=JSON.parse(row.message.slice(12)),id=Number(row.id),start=Date.parse(row.created_at)/1000;if(!Number.isFinite(id)||!Number.isFinite(start))return true;if(p.action==='clear'){adminStormClearId=Math.max(adminStormClearId,id);for(let k of adminStorms.keys())if(k<=adminStormClearId)adminStorms.delete(k);return true;}if(p.action!=='spawn'||id<=adminStormClearId||!['random','Rain','Thunderstorm','Sandstorm','Cyclone'].includes(p.kind)||!['random','1','2','3','4','5'].includes(p.band)||![120,240,360].includes(p.duration)||Date.now()/1000-start>p.duration+10)return true;adminStorms.set(id,{...p,start,id});while(adminStorms.size>12)adminStorms.delete(adminStorms.keys().next().value);}catch{}return true;}
function manualWeatherCells(seconds,preview=false){let out=[];for(let [id,p] of adminStorms){let age=seconds-p.start;if(age>=p.duration){if(!preview)adminStorms.delete(id);continue;}if(age<0)continue;let seed=id*179+41,kinds=['Rain','Thunderstorm','Sandstorm'],kind=p.kind==='random'?kinds[Math.floor(weatherHash(seed+9)*kinds.length)]:p.kind,cyclone=kind==='Cyclone',band=p.band==='random'?1+Math.floor(weatherHash(seed+3)*4):Number(p.band),peak=cyclone?3.30:[0,.30,.60,.93,1.36,2.1][band],fade=Math.min(1,age/8,(p.duration-age)/15),angle=weatherHash(seed+7)*Math.PI*2,v=1.5+weatherHash(seed+8)*3,r=cyclone?440+280*weatherHash(seed+5):130+220*weatherHash(seed+5),xx=-1900+3800*weatherHash(seed+11),zz=-1450+2900*weatherHash(seed+12),vx=Math.cos(angle)*v,vz=Math.sin(angle)*v;out.push({id:-id-100000000,x:xx+vx*age,z:zz+vz*age,vx,vz,r,kind:cyclone?'Thunderstorm':kind,power:peak*fade,angle:angle+age*(cyclone?.046:.004),shape:weatherHash(seed+18),cyclone,end:p.start+p.duration,start:p.start});}return out;}
function weatherSpeedFactor(w){let loss=({Rain:.18,Thunderstorm:.33,Fog:.55,Snow:.40,Sandstorm:.60,'Ash storm':.45})[w.kind]||0;return Math.max(.30,1-(w.cyclone?.66:loss)*w.power);}
// Arcade storm motion: finite lift, then gentle upright landing at the same navigable ground anchor.
let playerStormFlight=null,playerStormCooldown=0,playerStormLastCell=null,stormNpcScan=-Infinity;const npcStormFlights=new Map(),npcStormCooldown=new WeakMap();
function updatePlayerStorm(now){if(playerStormFlight)playerStormFlight=null;return false;}
function stormFlightPose(f,now){let t=Math.max(0,Math.min(1,(now-f.start)/(f.end-f.start))),arc=Math.sin(Math.PI*t)**1.4,tilt=Math.sin(Math.PI*t)*Math.sin(t*2*Math.PI);return {height:f.height*arc,tilt:tilt*.38};}
function applyPlayerStormPose(now){if(!playerStormFlight)return;let p=stormFlightPose(playerStormFlight,now);taxi.position.y=y+.15+p.height;taxi.rotation.x=p.tilt;taxi.rotation.z=-p.tilt*.7;}
function updateNpcStormFlights(now){npcStormFlights.clear();}
function applyNpcStormVisuals(now,restore){for(let [g,f] of npcStormFlights){if(!g.visible||now>=f.end)continue;restore.push([g,poseOf(g)]);let p=stormFlightPose(f,now);g.position.y+=p.height;g.rotation.x=p.tilt;g.rotation.z=-p.tilt*.7;}}
function updateWeatherState(now){if(now-lastWeatherRefresh>400){lastWeatherRefresh=now;let seconds=Date.now()/1000;weatherCells=[...makeWeatherCells(seconds),...manualWeatherCells(seconds)];}localWeather=weatherAt(x,z);weather=weatherVisual=localWeather.kind;}
function radarBand(p){return p<.035?0:p<.28?1:p<.50?2:p<.72?3:p<1.08?4:5;}
const radarColors=['transparent','#49a94e','#d4ce48','#e59a35','#d74b37','#a52e79'];
function weatherLabel(){let w=localWeather;if(w.power<.035)return tr('Clear');return tr(w.cyclone?'Cyclone':w.kind)+((w.rawPower||0)>1.08?' · '+weatherMapText('Extreme','קיצוני'):w.power>.72?' · '+tr('Severe'):w.power>.50?' · '+tr('Strong'):'');}
const radarTileCache=new Map();
function radarTile(w){
 let key=w.id,stamp=Math.floor(lastWeatherRefresh/1200),prior=radarTileCache.get(key);if(prior?.stamp===stamp)return prior.canvas;
 let canvas=prior?.canvas||document.createElement('canvas'),N=72;canvas.width=canvas.height=N;let ctx=canvas.getContext('2d'),img=ctx.createImageData(N,N);
 const rgb=w.kind==='Snow'?[[0,0,0],[156,214,255],[97,175,237],[57,128,210],[115,86,203],[166,55,182]]:w.kind==='Sandstorm'?[[0,0,0],[217,177,91],[220,145,54],[197,102,35],[170,60,30],[130,41,65]]:w.kind==='Fog'?[[0,0,0],[173,192,208],[129,157,180],[86,120,156],[100,88,164],[125,59,155]]:[[0,0,0],[69,174,108],[215,214,71],[241,155,45],[218,66,53],[169,48,138]];
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){let p=stormField(w,((x+.5)/N*2-1)*w.r,((y+.5)/N*2-1)*w.r),b=radarBand(p),i=(y*N+x)*4;if(!b)continue;img.data[i]=rgb[b][0];img.data[i+1]=rgb[b][1];img.data[i+2]=rgb[b][2];img.data[i+3]=Math.round((b===1?190:235)*Math.min(1,(p-.035)/.035));}
 ctx.putImageData(img,0,0);radarTileCache.set(key,{stamp,canvas});return canvas;
}
function weatherMapText(en,he){try{return localStorage.getItem('taxi-language')==='he'?he:tr(en);}catch{return en;}}
function drawWeatherMap(c,X,Z,k,options={}){
 let active=new Set(weatherCells.map(w=>w.id));for(let key of radarTileCache.keys())if(!active.has(key))radarTileCache.delete(key);
 c.save();let bounds=options.bounds||[0,0,c.canvas.width,c.canvas.height],shown=[];c.beginPath();c.rect(bounds[0],bounds[1],bounds[2]-bounds[0],bounds[3]-bounds[1]);c.clip();
 for(let w of weatherCells){
  let px=X(w.x),py=Z(w.z),r=Math.abs(w.r*k);if(!Number.isFinite(r)||px+r<bounds[0]||py+r<bounds[1]||px-r>bounds[2]||py-r>bounds[3])continue;
  shown.push({w,px,py,r});c.drawImage(radarTile(w),px-r,py-r,r*2,r*2);
 }
 for(let {w,px,py,r} of shown){
  let cyclone=w.cyclone&&w.power>1.05,kind=cyclone?'Cyclone':w.kind,band=radarBand(w.power),color=({Rain:'#2584d8',Thunderstorm:'#7045c9',Snow:'#57a9dc',Sandstorm:'#bd8138',Fog:'#7c94a5','Ash storm':'#77747e',Cyclone:'#a53274'})[kind]||'#327ac9';
  // A high-contrast pin remains visible when the weather cell is small on a zoomed-out map.
  let mx=Math.max(bounds[0]+13,Math.min(bounds[2]-13,px)),my=Math.max(bounds[1]+13,Math.min(bounds[3]-13,py));
  if(r>18){c.strokeStyle=color;c.globalAlpha=.85;c.lineWidth=2;c.setLineDash([4,4]);c.beginPath();c.arc(px,py,r*.87,0,Math.PI*2);c.stroke();c.setLineDash([]);c.globalAlpha=1;}
  c.fillStyle=color;c.strokeStyle='#fff';c.lineWidth=1.8;c.beginPath();c.arc(mx,my,11,0,Math.PI*2);c.fill();c.stroke();
  c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font='bold 14px Arial';c.fillText(({Rain:'☂',Thunderstorm:'ϟ',Snow:'❄',Sandstorm:'≈',Fog:'≋','Ash storm':'▲',Cyclone:'↻'})[kind]||'☁',mx,my+.5);
  let dx=X(w.x+w.vx*60)-px,dy=Z(w.z+w.vz*60)-py,dist=Math.hypot(dx,dy);
  if(dist>.01&&r>18){let n=Math.max(20,Math.min(48,dist)),ux=dx/dist,uy=dy/dist,ex=mx+ux*n,ey=my+uy*n;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(mx+ux*13,my+uy*13);c.lineTo(ex,ey);c.lineTo(ex-ux*7-uy*4,ey-uy*7+ux*4);c.moveTo(ex,ey);c.lineTo(ex-ux*7+uy*4,ey-uy*7-ux*4);c.strokeStyle='#273541';c.lineWidth=3.6;c.stroke();c.strokeStyle='#fff';c.lineWidth=1.7;c.stroke();}
  let compact=!!options.compact,label=tr(kind)+(compact?'':' · '+weatherMapText('Level','דרגה')+' '+Math.max(1,band));if(!compact&&r>30){let ex=X(w.x+w.vx*30),ey=Z(w.z+w.vz*30);c.save();c.strokeStyle=color;c.lineWidth=2;c.globalAlpha=.8;c.setLineDash([5,5]);c.beginPath();c.moveTo(px,py);c.lineTo(ex,ey);c.stroke();c.beginPath();c.arc(ex,ey,Math.max(12,r*.68),0,Math.PI*2);c.stroke();c.restore();}
  c.font='bold '+(compact?10:12)+'px Arial';let tw=c.measureText(label).width+12,tx=Math.max(bounds[0]+tw/2,Math.min(bounds[2]-tw/2,mx)),ty=my-21;if(ty<bounds[1]+10)ty=my+22;
  c.fillStyle='#15283be8';c.beginPath();c.roundRect(tx-tw/2,ty-9,tw,18,5);c.fill();c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.fillText(label,tx,ty);
 }
 c.restore();
}
function dashboardRadar(c){let px=684,py=250,r=80,k=r/330;c.save();c.beginPath();c.arc(px,py,r,0,Math.PI*2);c.clip();c.fillStyle='#233b4b';c.fillRect(px-r,py-r,r*2,r*2);c.strokeStyle='#617681';c.lineWidth=1;for(let d of [r/3,r*2/3,r]){c.beginPath();c.arc(px,py,d,0,Math.PI*2);c.stroke();}drawWeatherMap(c,v=>px+(v-x)*k,v=>py+(v-z)*k,k,{bounds:[px-r,py-r,px+r,py+r],compact:true});c.fillStyle='white';c.beginPath();c.arc(px,py,4,0,Math.PI*2);c.fill();c.restore();}
// Animate actual instanced trees with a local, bounded cyclone simulation.
let lastStormTreeScan=-Infinity,lastStormTreeFrame=0;
const stormTransform=new T.Object3D(),stormMatrix=new T.Matrix4(),stormOrigin=new T.Matrix4(),stormBase=new T.Matrix4();
const stormDebris=new T.InstancedMesh(new T.BoxGeometry(1,1,1),M(0x66543b),96);stormDebris.instanceMatrix.setUsage(T.DynamicDrawUsage);stormDebris.frustumCulled=false;stormDebris.count=0;scene.add(stormDebris);
function cycloneAtTree(tree){let best=null,power=0;for(let w of weatherCells){if(w.power<=.12)continue;let p=stormField(w,tree.x-w.x,tree.z-w.z);if(p>power){power=p;best=w;}}return {w:best,power};}
function updateCycloneScenery(now){
 let dt=Math.min(.08,Math.max(0,(now-lastStormTreeFrame)/1000));lastStormTreeFrame=now;
 if(now-lastStormTreeScan>360){lastStormTreeScan=now;let candidates=[];if(weatherCells.some(w=>w.power>.12)){
 for(let tree of dashSpatial(trees,400,dashPointBounds)){if(Math.hypot(tree.x-x,tree.z-z)>370)continue;let {w,power}=cycloneAtTree(tree);if(w&&power>.12)candidates.push({tree,w,power});}
 candidates.sort((a,b)=>b.power-a.power);let max=perfMode==='low'||perfFrameAverage>35?26:78;
 for(let {tree,w,power} of candidates.slice(0,max)){let st=stormTreeStates.get(tree.index);if(!st){if(stormTreeStates.size>=max*2)continue;st={tree,w,power,age:0,tilt:0,phase:weatherHash(tree.index*7+13)*6.283,uprooted:false};stormTreeStates.set(tree.index,st);}st.w=w;st.power=power;st.last=now;}
 }}
 let dirty=new Set(),debrisCount=0;
 for(let [id,st] of stormTreeStates){let t=st.tree,w=st.w,active=now-st.last<650,hash=weatherHash(id*31+w.id),dx=t.x-w.x,dz=t.z-w.z,r=Math.max(1,Math.hypot(dx,dz)),ux=dx/r,uz=dz/r;
 if(active){st.age+=dt;st.tilt+=(Math.min(st.w.cyclone?1.05:.28,st.power*(st.w.cyclone?.76:.20))-st.tilt)*Math.min(1,dt*5);
 if(!st.uprooted&&st.w.cyclone&&st.power>1.6&&hash<.22&&st.age>1.0+hash*4){st.uprooted=true;st.flight=0;st.airX=t.x;st.airZ=t.z;st.airY=t.base;st.vx=0;st.vz=0;st.vy=0;t.stormRemoved=true;}
 }else st.tilt*=Math.exp(-dt*3);
 if(st.uprooted){st.flight+=dt;let ax=st.airX-w.x,az=st.airZ-w.z,ar=Math.max(10,Math.hypot(ax,az)),sign=w.shape>.5?1:-1,force=active?Math.min(2.35,st.power):0;
 let goalX=(-az/ar*sign*34-ax/ar*8)*force+w.vx,goalZ=(ax/ar*sign*34-az/ar*8)*force+w.vz;
 st.vx+=(goalX-st.vx)*Math.min(1,dt*1.8);st.vz+=(goalZ-st.vz)*Math.min(1,dt*1.8);let targetHeight=ground(st.airX,st.airZ)+Math.min(115,18+st.flight*12)*force;st.vy+=((targetHeight-st.airY)*.8-st.vy*1.2-4)*dt;st.airX+=st.vx*dt;st.airZ+=st.vz*dt;st.airY+=st.vy*dt;
 let floor=ground(st.airX,st.airZ)+1;if(st.airY<floor){st.airY=floor;st.vy=Math.abs(st.vy)*.22;}stormTransform.position.set(st.airX,st.airY,st.airZ);stormTransform.rotation.set(st.flight*1.35+st.phase,st.flight*1.8,st.flight*.96);stormTransform.scale.set(1,1,1);
 }else{let bend=st.tilt*(.72+.28*Math.sin(now*.0025+st.phase)),wx=w.cyclone?ux:Math.cos(Math.atan2(w.vz,w.vx)),wz=w.cyclone?uz:Math.sin(Math.atan2(w.vz,w.vx));stormTransform.position.set(t.x,t.base,t.z);stormTransform.rotation.set(wz*bend,.025*Math.sin(st.phase+now*.002),-wx*bend);stormTransform.scale.set(1,1,1);}
 stormTransform.updateMatrix();stormOrigin.makeTranslation(-t.x,-t.base,-t.z);stormBase.multiplyMatrices(stormTransform.matrix,stormOrigin);
 for(let part of t.parts){stormMatrix.multiplyMatrices(stormBase,part.matrix);part.mesh.setMatrixAt(part.index,stormMatrix);dirty.add(part.mesh);}
 if(!active&&(!st.uprooted&&st.tilt<.008||st.uprooted&&now-st.last>8500)){for(let part of t.parts){part.mesh.setMatrixAt(part.index,part.matrix);dirty.add(part.mesh);}t.stormRemoved=false;stormTreeStates.delete(id);}
 }
 for(let m of dirty)m.instanceMatrix.needsUpdate=true;
 for(let w of weatherCells){if(!w.cyclone||w.power<=1.05||Math.hypot(w.x-x,w.z-z)>w.r+220)continue;let n=perfMode==='low'||perfFrameAverage>35?22:64;for(let i=0;i<n&&debrisCount<96;i++){let a=now*.001*(.6+weatherHash(i+8)*1.5)+i*2.39996,r=w.r*(.06+.67*weatherHash(i+4)),xx=w.x+Math.cos(a)*r,zz=w.z+Math.sin(a)*r;if(Math.hypot(xx-x,zz-z)>230)continue;let yy=ground(xx,zz)+4+45*weatherHash(i+9)+7*Math.sin(a*1.7);stormTransform.position.set(xx,yy,zz);stormTransform.rotation.set(a*2,a*.8,a*1.4);let size=.15+weatherHash(i+3)*.8;stormTransform.scale.set(size,size*.28,size*2.2);stormTransform.updateMatrix();stormDebris.setMatrixAt(debrisCount++,stormTransform.matrix);}}
 stormDebris.count=debrisCount;stormDebris.instanceMatrix.needsUpdate=true;
}
// Distant storm clouds and rain curtains track the same cells as the radar.
const stormCloudCanvas=document.createElement('canvas');stormCloudCanvas.width=stormCloudCanvas.height=128;{let c=stormCloudCanvas.getContext('2d'),g=c.createRadialGradient(64,64,5,64,64,63);g.addColorStop(0,'rgba(255,255,255,.96)');g.addColorStop(.4,'rgba(255,255,255,.83)');g.addColorStop(.76,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,128,128);}
const stormCloudTex=new T.CanvasTexture(stormCloudCanvas),stormSkyGroups=new Map();
const rainCurtainCanvas=document.createElement('canvas');rainCurtainCanvas.width=128;rainCurtainCanvas.height=256;{let c=rainCurtainCanvas.getContext('2d');for(let i=0;i<170;i++){let xx=weatherHash(i*13+2)*128,yy=weatherHash(i*17+4)*256;c.strokeStyle='rgba(190,205,220,'+(.04+weatherHash(i+9)*.17)+')';c.lineWidth=.6+weatherHash(i+3);c.beginPath();c.moveTo(xx,yy);c.lineTo(xx-5,yy+35+weatherHash(i)*55);c.stroke();}c.globalCompositeOperation='destination-in';let g=c.createRadialGradient(64,100,10,64,128,100);g.addColorStop(0,'white');g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(0,0,128,256);}
const rainCurtainTex=new T.CanvasTexture(rainCurtainCanvas);
function updateStormSky(now){
 let seen=new Set();for(let w of weatherCells){seen.add(w.id);let o=stormSkyGroups.get(w.id);if(!o){let g=new T.Group(),clouds=[],curtains=[];for(let i=0;i<30;i++){let mat=new T.SpriteMaterial({map:stormCloudTex,color:0x677681,transparent:true,depthWrite:false,fog:true});let p=new T.Sprite(mat);g.add(p);clouds.push(p);}for(let i=0;i<10;i++){let mat=new T.SpriteMaterial({map:rainCurtainTex,color:0xb2c2ce,transparent:true,depthWrite:false,fog:true});let p=new T.Sprite(mat);g.add(p);curtains.push(p);}scene.add(g);o={g,clouds,curtains};stormSkyGroups.set(w.id,o);}
 let p=Math.min(1,w.power),rain=['Rain','Thunderstorm','Snow','Ash storm'].includes(w.kind),height=Math.max(180,ground(w.x,w.z)+160),col=new T.Color(w.kind==='Sandstorm'?0xb29a73:w.kind==='Ash storm'?0x625e60:0xaebbc5).lerp(new T.Color(0x26323d),Math.pow(p,1.1));o.g.position.set(w.x,0,w.z);o.g.visible=Math.hypot(w.x-x,w.z-z)<w.r+Math.min(750,perfViewRange);if(!o.g.visible)continue;
 for(let [i,cloud] of o.clouds.entries()){let angle=i*2.39996+w.angle*.22,r=w.r*(.1+.77*weatherHash(i*7+w.id)),xx=Math.cos(angle)*r,zz=Math.sin(angle)*r,top=height+weatherHash(i*13+w.id)*(35+110*p);cloud.position.set(xx,top,zz);cloud.scale.set(w.r*(.48+.55*weatherHash(i+4)),(55+125*p)*(.65+weatherHash(i+5)*.6),1);cloud.material.color.copy(col);cloud.material.opacity=Math.min(.56,p*(.24+.29*weatherHash(i+6)));}
 for(let [i,c] of o.curtains.entries()){let a=i*2.39996+w.angle*.2,r=w.r*(.16+.055*i),xx=Math.cos(a)*r,zz=Math.sin(a)*r,base=ground(w.x+xx,w.z+zz);c.position.set(xx,(base+height)/2,zz);c.scale.set(w.r*.85,Math.max(20,height-base),1);let sand=w.kind==='Sandstorm';c.material.color.setHex(sand?0xc1a16d:0xb2c2ce);if(sand){c.position.y=base+16+22*p;c.scale.set(w.r*1.15,32+48*p,1);}c.material.opacity=sand?Math.pow(p,1.3)*.28:rain?Math.pow(p,1.25)*(w.cyclone?.34:.25):0;c.visible=(sand||rain)&&p>.12&&Math.hypot(w.x+xx-x,w.z+zz-z)<500+w.r*.42&&Math.hypot(w.x+xx-x,w.z+zz-z)>Math.max(95,w.r*.33);}
 }
 for(let [id,o] of stormSkyGroups)if(!seen.has(id)){scene.remove(o.g);for(let p of [...o.clouds,...o.curtains])p.material.dispose();stormSkyGroups.delete(id);}
}
// A shared windshield surface and two physical, moving wipers. Visible from both sides.
let taxiRainGlass=null,lastGlassFrame=0,wiperPhase=0;
function installRainWindshield(parent,width,height,cx,by,zz,slope){
 let group=new T.Group();group.position.set(cx,by,zz);group.rotation.x=slope;parent.add(group);
 let canvas=document.createElement('canvas');canvas.width=512;canvas.height=256;let ctx=canvas.getContext('2d'),texture=new T.CanvasTexture(canvas);
 let pane=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false}));pane.position.set(0,height/2,-.022);pane.renderOrder=4;group.add(pane);
 let arms=[];for(let side of [-1,1]){let pivot=new T.Group();pivot.position.set(side*width*.24,.035,-.038);group.add(pivot);let length=height*.86;box(.045,length,.043,0x151a1e,0,length/2,0,pivot);box(.085,length*.74,.052,0x171b20,0,length*.64,-.012,pivot);arms.push({pivot,side,length});}
 let state={group,canvas,ctx,texture,arms,width,height,drops:[],last:0};group.userData.rainGlass=state;return state;
}
function updateWindshieldRain(now){
 if(!taxiRainGlass)taxiRainGlass=installRainWindshield(taxi,3.35,1.62,0,2.075,-2.57,.72);
 let dt=Math.min(.1,Math.max(0,(now-lastGlassFrame)/1000));lastGlassFrame=now;
 let wet=(localWeather.kind==='Rain'||localWeather.kind==='Thunderstorm')&&!metroRainSheltered474(now),p=wet?localWeather.power:0,cyclone=localWeather.cyclone;
 if(p>.04)wiperPhase=(wiperPhase+dt*(cyclone?8.8:1.25+5*p))%(Math.PI*2);else wiperPhase=0;
 let sweep=(1-Math.cos(wiperPhase))/2;if(p>.04&&soundCtx?.state==='running'&&audioEffects&&Math.abs(sweep-.5)<.13&&now-(taxiRainGlass.lastWiperSound474||0)>380){taxiRainGlass.lastWiperSound474=now;noiseHit(soundCtx.currentTime,.16,.028,780,'bandpass');}
 taxiRainGlass.group.visible=!busMode;let states=[taxiRainGlass];if(busModel){let g=busModel.children.find(o=>o.userData.rainGlass);if(g)states.push(g.userData.rainGlass);}
 for(let st of states){if(!st.group.visible&&st===taxiRainGlass||st!==taxiRainGlass&&!busMode)continue;let {ctx,canvas,width,height,arms,drops}=st;for(let {pivot,side} of arms)pivot.rotation.z=side*(1.49-2.25*sweep);
 if(now-st.last<55)continue;st.last=now;let add=p>.035?Math.ceil((cyclone?20:8)*p):0;for(let k=0;k<add;k++){let u=Math.random(),v=Math.random();drops.push({x:u*512,y:v*256,r:1+Math.random()*2.8,life:1});}if(drops.length>380)drops.splice(0,drops.length-380);
 ctx.clearRect(0,0,512,256);for(let k=drops.length-1;k>=0;k--){let d=drops[k];d.y+=(.22+p*.95)*(1+d.r*.15)+Math.abs(s)*.015;d.x+=Math.sin(d.y*.08+d.r)*.15;d.life-=p>.035?.006:.035;let lx=(d.x/512-.5)*width,ly=(1-d.y/256)*height,clean=false;
 for(let {pivot,length} of arms){let angle=pivot.rotation.z,vx=-Math.sin(angle),vy=Math.cos(angle),dx=lx-pivot.position.x,dy=ly-pivot.position.y,along=dx*vx+dy*vy,side=Math.abs(dx*vy-dy*vx);if(along>0&&along<length*1.04&&side<.14)clean=true;}
 if(clean||d.y>256||d.life<=0){drops.splice(k,1);continue;}ctx.globalAlpha=Math.min(.8,d.life*.72);let gl=ctx.createRadialGradient(d.x-d.r*.2,d.y-d.r*.4,.1,d.x,d.y,d.r*1.5);gl.addColorStop(0,'rgba(222,243,255,.16)');gl.addColorStop(.55,'rgba(87,112,132,.22)');gl.addColorStop(.85,'rgba(210,235,247,.75)');gl.addColorStop(1,'rgba(209,233,245,0)');ctx.fillStyle=gl;ctx.beginPath();ctx.ellipse(d.x,d.y,d.r*.85,d.r*1.55,0,0,Math.PI*2);ctx.fill();}
 ctx.globalAlpha=1;st.texture.needsUpdate=true;
 }
}
var metroRain471=null,metroRainCover474=false,metroRainCoverAt474=-Infinity;function metroRainSheltered474(now){if(now-metroRainCoverAt474>350){metroRainCoverAt474=now;let e=nearestHudRoad();metroRainCover474=!!(e?.skiTunnel&&roadFootprint(x,z,y,1));}return metroRainCover474;}
function metroRainGround471(a,xx,zz,ref){let key=Math.floor(xx)+':'+Math.floor(zz)+':'+Math.round(ref/2),h=a.floor.get(key);if(h===undefined){h=surfaceHeight(xx,zz,ref)+.18;let q=hydroAt408(xx,zz);if(q&&Math.abs(q.y-h)<1.2)h=Math.max(h,q.y+.15+q.d);a.floor.set(key,h);if(a.floor.size>8000)a.floor.clear();}return h;}
function metroRain471Tick(now){let w=localWeather,wet=(w.kind==='Rain'||w.kind==='Thunderstorm')&&w.power>.025&&!metroRainSheltered474(now);if(!wet){if(metroRain471){metroRain471.lines.visible=false;metroRain471.splash.visible=false;metroRain471.last=now;}return;}
 if(!metroRain471){let N=2800,arr=new Float32Array(N*6),sp=new Float32Array(N*3),g=new T.BufferGeometry(),sg=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(arr,3).setUsage(T.DynamicDrawUsage));sg.setAttribute('position',new T.BufferAttribute(sp,3).setUsage(T.DynamicDrawUsage));let lines=new T.LineSegments(g,new T.LineBasicMaterial({color:0xb7cbd8,transparent:true,opacity:.45,depthWrite:false})),splash=new T.Points(sg,new T.PointsMaterial({color:0xd0e6ec,size:.095,transparent:true,opacity:.58,depthWrite:false,sizeAttenuation:true}));lines.frustumCulled=splash.frustumCulled=false;scene.add(lines,splash);metroRain471={N,arr,sp,g,sg,lines,splash,drops:Array.from({length:N},()=>({life:0})),floor:new Map(),splashes:[],last:now,cacheAt:now};}
 let a=metroRain471,dt=T.MathUtils.clamp((now-a.last)/1000,.001,.075);a.last=now;if(now-a.cacheAt>2200){a.floor.clear();a.cacheAt=now;}let power=Math.min(1.7,w.rawPower||w.power),count=Math.min(a.N,Math.floor((perfMode==='low'||perfFrameAverage>32?850:perfFrameAverage>24?1600:2800)*Math.min(1,power*.85))),wind=(w.cyclone?12:5.0)*power*(.8+.2*Math.sin(now*.002)),dir=Math.atan2(w.cell?.vz||.3,w.cell?.vx||.7),vx=Math.cos(dir)*wind,vz=Math.sin(dir)*wind,ns=0;for(let i=a.splashes.length-1;i>=0;i--){let q=a.splashes[i];q.life-=dt;if(q.life<=0||Math.hypot(q.x-x,q.z-z)>54){a.splashes.splice(i,1);continue;}if(ns<a.N)a.sp.set([q.x,q.y+Math.sin(q.life/.24*Math.PI)*.09,q.z],ns++*3);}
 for(let i=0;i<count;i++){let d=a.drops[i];if(!d.life||Math.hypot(d.x-x,d.z-z)>52){d.x=x+(Math.random()-.5)*86;d.z=z+(Math.random()-.5)*86;d.floor=metroRainGround471(a,d.x,d.z,y);d.floorX=Math.floor(d.x);d.floorZ=Math.floor(d.z);d.y=d.floor+3+Math.random()*31;d.speed=4.5+Math.random()*5.5;d.life=1;d.length=.055+Math.random()*.30;}
 d.x+=vx*dt;d.z+=vz*dt;d.y-=d.speed*dt;let cellX=Math.floor(d.x),cellZ=Math.floor(d.z);if(d.floorX!==cellX||d.floorZ!==cellZ||d.y<d.floor+1.5){d.floor=metroRainGround471(a,d.x,d.z,y);d.floorX=cellX;d.floorZ=cellZ;}if(d.y<=d.floor){if(ns<a.N){a.sp.set([d.x,d.floor+.045,d.z],ns++*3);if(a.splashes.length<Math.min(800,a.N))a.splashes.push({x:d.x,y:d.floor+.045,z:d.z,life:.10+Math.random()*.14});}d.life=0;d.y=d.floor;}
 let len=d.length+d.speed*.014,j=i*6;a.arr.set([d.x,d.y,d.z,d.x-vx*len/d.speed,d.y+len,d.z-vz*len/d.speed],j);}
 a.lines.visible=a.splash.visible=true;a.g.setDrawRange(0,count*2);a.sg.setDrawRange(0,ns);a.g.attributes.position.needsUpdate=true;a.sg.attributes.position.needsUpdate=true;a.lines.material.opacity=.13+.23*Math.min(1,power);a.splash.material.opacity=.24+.29*Math.min(1,power);
}
function updateWeatherVisual(now){if(now-lastStormVisual>=240){lastStormVisual=now;updateCycloneScenery(now);updateStormSky(now);}updateWindshieldRain(now);let w=localWeather.kind,p=localWeather.power,loss=({Fog:.89,Sandstorm:.91,'Ash storm':.86,Thunderstorm:.92,Snow:.81,Rain:.68})[w]||0;scene.fog.near=Math.min(950,perfViewRange*.72)*(1-p*loss);scene.fog.far=localWeather.cyclone?Math.max(125,perfViewRange*(1-.83*p)):Math.max(w==='Fog'?35:w==='Sandstorm'?45:w==='Snow'?70:95,perfViewRange*(1-Math.pow(p,1.05)*loss)*(1-.38*Math.max(0,(p-.72)/.28)));rainWeather.visible=false;flakeWeather.visible=p>.02&&(w==='Snow'||w==='Sandstorm'||w==='Ash storm');
 if(metroJungle420(x,z)&&p<.55){let mist=.20+.18*Math.sin(x*.003+z*.004+now*.00007)**2;scene.fog.far=Math.min(scene.fog.far,perfViewRange*(1-mist));scene.fog.near=Math.min(scene.fog.near,scene.fog.far*.17);}scene.fog.near=Math.min(scene.fog.near,scene.fog.far*.22);weatherUniforms.strength.value=Math.min(1,p);let cell=localWeather.cell;if(cell){let theta=Math.atan2(cell.vz,cell.vx)+(localWeather.cyclone?Math.PI/2:0);weatherUniforms.windDirection.value.set(Math.cos(theta),Math.sin(theta));}weatherUniforms.elapsed.value=now*.001;camera.getWorldPosition(weatherUniforms.center.value);weatherUniforms.kind.value=w==='Sandstorm'||w==='Ash storm'?2:0;weatherUniforms.pixelScale.value=renderer.getPixelRatio();weatherUniforms.tint.value.setHex(w==='Sandstorm'?0xd9b17a:w==='Ash storm'?0x9b9690:rainWeather.visible?0xc1d9ec:0xffffff);
 let low=perfMode==='low'||perfMode==='auto'&&perfFrameAverage>26,medium=perfMode==='auto'&&perfFrameAverage>20;if(rainWeather.geometry.drawRange.count!==0)rainWeather.geometry.setDrawRange(0,0);metroRain471Tick(now);flakeWeather.geometry.setDrawRange(0,Math.floor(w==='Sandstorm'?(low?1600:medium?4400:9000)*Math.pow(p,1.65):(low?250:medium?600:1000)*p));if(w==='Sandstorm'){scene.fog.near=Math.min(scene.fog.near,Math.max(0,170*(1-p*1.2)));scene.fog.far=Math.min(scene.fog.far,Math.max(45,perfViewRange*Math.pow(1-.93*p,1.35)));}
 // Asphalt roughness and reflection strength are controlled together by daylight().
}
function megaIcons(c,X,Z){} // landmarks are baked into the geographic map
function paintLandmarks(){}
for(const [key,name,xx,zz] of regionalDistricts)sites.push({name,x:xx,z:zz});
function megaTick(now,dt){metroLifeTick449(now,dt);if(job&&job.stage===1&&Math.abs(s)*100/60>speedLimit(nearestHudRoad())+8)comfort=Math.max(.2,comfort-dt*.006);for(let a of sites)if(!discovered.has(a.name)&&Math.hypot(x-a.x,z-a.z)<65){discovered.add(a.name);metroBank378();cash+=200;metroBankRecord378(200,'discovery',a.name);$('discoverText').textContent='Discovered '+a.name+' +$200'}$('megaStats').textContent='$'+Math.floor(cash)+' · ★ '+rating.toFixed(1)+' · '+(busMode?tr('Bus'):tr(vehicle.name));$('weatherText').textContent=weatherLabel();let ev=cityEventNow(),act=cityActivity();$('eventText').textContent=ev?(signIsHebrew()?ev.he:ev.name)+' · '+(signIsHebrew()?'ביקוש גבוה למוניות':'Taxi demand high'):act.morning||act.evening?(signIsHebrew()?'שעת עומס':'Rush hour'):'';}

const landmarkArt={"circus": "<path d=\"M4 25 16 5 28 25Z\" fill=\"#f4e6c9\"/><path d=\"M4 25 16 5 12 25M20 25 16 5 28 25\" fill=\"#e74b4b\"/><path d=\"M13 25v-8h6v8\" fill=\"#542e37\"/><path d=\"M16 5V1l8 2-8 2\" fill=\"#ffd35a\"/>", "airport": "<path d=\"M14 3h4l1 10 11 6v4l-11-3-1 7 4 3H10l4-3-1-7-11 3v-4l11-6Z\" fill=\"#e8f3ff\"/>", "rail": "<rect x=\"6\" y=\"3\" width=\"20\" height=\"23\" rx=\"5\" fill=\"#e9b34b\"/><rect x=\"9\" y=\"6\" width=\"14\" height=\"10\" rx=\"2\" fill=\"#34566b\"/><path d=\"m10 25-5 6m17-6 5 6\" stroke=\"white\" stroke-width=\"3\"/><circle cx=\"11\" cy=\"21\" r=\"2\" fill=\"white\"/><circle cx=\"21\" cy=\"21\" r=\"2\" fill=\"white\"/>", "fuel": "<rect x=\"5\" y=\"4\" width=\"15\" height=\"25\" rx=\"2\" fill=\"#e95a4c\"/><rect x=\"8\" y=\"7\" width=\"9\" height=\"8\" fill=\"white\"/><path d=\"M20 13h4v12q5 4 5-3V10l-4-4\" stroke=\"#e8e8e8\" stroke-width=\"3\" fill=\"none\"/>", "mountain": "<path d=\"M1 28 13 5 21 18 25 12 32 28Z\" fill=\"#a0b7c5\"/><path d=\"m8 15 5-10 6 10-6-3Z\" fill=\"white\"/>", "forest": "<path d=\"M16 2 5 16h6L3 25h26l-8-9h6Z\" fill=\"#75cb79\"/><path d=\"M14 25h4v6h-4Z\" fill=\"#bd8657\"/>", "village": "<path d=\"M2 15 16 4 30 15Z\" fill=\"#c98543\"/><rect x=\"5\" y=\"15\" width=\"22\" height=\"15\" fill=\"#e5c291\"/><rect x=\"13\" y=\"20\" width=\"6\" height=\"10\" fill=\"#745039\"/>", "desert": "<path d=\"M0 26Q9 9 20 24Q26 15 32 23V32H0\" fill=\"#e9bd70\"/><circle cx=\"24\" cy=\"8\" r=\"5\" fill=\"#ffdf79\"/>", "parcel": "<path d=\"M4 9 16 3 28 9v17l-12 5-12-5Z\" fill=\"#cfa16a\"/><path d=\"M4 9l12 6 12-6M16 15v16\" stroke=\"#795238\" fill=\"none\" stroke-width=\"2\"/>", "wedding": "<circle cx=\"12\" cy=\"18\" r=\"8\" fill=\"none\" stroke=\"#ffd56a\" stroke-width=\"4\"/><circle cx=\"21\" cy=\"18\" r=\"8\" fill=\"none\" stroke=\"#f3e6a7\" stroke-width=\"4\"/>", "repair": "<path d=\"m5 27 15-15-2-6 5-3 1 6 6 1-3 5-6 1L9 31Z\" fill=\"#c5d3df\"/>", "shop": "<path d=\"M5 10h22l3 20H2Z\" fill=\"#e7a15d\"/><path d=\"M10 12V8a6 6 0 0 1 12 0v4\" fill=\"none\" stroke=\"white\" stroke-width=\"2\"/>", "food": "<circle cx=\"16\" cy=\"16\" r=\"12\" fill=\"#f4eee0\"/><circle cx=\"16\" cy=\"16\" r=\"7\" fill=\"#dc8a55\"/>", "concert": "<path d=\"M12 7v17a5 5 0 1 1-4-5V5l19-4v19a5 5 0 1 1-4-5V8Z\" fill=\"#d6a5fa\"/>", "night": "<path d=\"M23 3A14 14 0 1 0 29 25 13 13 0 0 1 23 3\" fill=\"#ffe294\"/>", "hotel": "<rect x=\"5\" y=\"3\" width=\"22\" height=\"28\" rx=\"2\" fill=\"#c9a4dc\"/><rect x=\"9\" y=\"7\" width=\"4\" height=\"5\" fill=\"#304c65\"/><rect x=\"9\" y=\"15\" width=\"4\" height=\"5\" fill=\"#304c65\"/><rect x=\"9\" y=\"23\" width=\"4\" height=\"5\" fill=\"#304c65\"/><rect x=\"19\" y=\"7\" width=\"4\" height=\"5\" fill=\"#304c65\"/><rect x=\"19\" y=\"15\" width=\"4\" height=\"5\" fill=\"#304c65\"/><rect x=\"19\" y=\"23\" width=\"4\" height=\"5\" fill=\"#304c65\"/>", "office": "<rect x=\"5\" y=\"3\" width=\"22\" height=\"28\" rx=\"2\" fill=\"#87b9d7\"/><rect x=\"9\" y=\"7\" width=\"4\" height=\"5\" fill=\"#304c65\"/><rect x=\"9\" y=\"15\" width=\"4\" height=\"5\" fill=\"#304c65\"/><rect x=\"9\" y=\"23\" width=\"4\" height=\"5\" fill=\"#304c65\"/><rect x=\"19\" y=\"7\" width=\"4\" height=\"5\" fill=\"#304c65\"/><rect x=\"19\" y=\"15\" width=\"4\" height=\"5\" fill=\"#304c65\"/><rect x=\"19\" y=\"23\" width=\"4\" height=\"5\" fill=\"#304c65\"/>", "school": "<rect x=\"5\" y=\"3\" width=\"22\" height=\"28\" rx=\"2\" fill=\"#e3b479\"/><rect x=\"9\" y=\"7\" width=\"4\" height=\"5\" fill=\"#304c65\"/><rect x=\"9\" y=\"15\" width=\"4\" height=\"5\" fill=\"#304c65\"/><rect x=\"9\" y=\"23\" width=\"4\" height=\"5\" fill=\"#304c65\"/><rect x=\"19\" y=\"7\" width=\"4\" height=\"5\" fill=\"#304c65\"/><rect x=\"19\" y=\"15\" width=\"4\" height=\"5\" fill=\"#304c65\"/><rect x=\"19\" y=\"23\" width=\"4\" height=\"5\" fill=\"#304c65\"/>"}, jobArt={"Wedding Ride": "wedding", "Roadside Assistance": "repair", "Express Delivery": "parcel", "Hotel Transfer": "hotel", "Airport Transfer": "airport", "Shopping Trip": "shop", "Mountain Tour": "mountain", "Forest Lodge": "forest", "School Ride": "school", "Concert Ride": "concert", "Dinner Reservation": "food", "Station Transfer": "rail", "Village Visit": "village", "Business Meeting": "office", "Night Shift": "night", "Desert Village": "village", "Desert Market": "village", "Desert Tour": "desert", "Airport Shuttle": "airport", "Rail Transfer": "rail", "Festival Shuttle": "circus"}; const iconCache={}; function iconURL(k){return 'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 48"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#78c9ef"/><stop offset="1" stop-color="#e8f4ff"/></linearGradient></defs><rect width="64" height="48" fill="url(#sky)"/><path d="M0 30L15 19 30 31 49 16 64 30V48H0" fill="#91b579"/><path d="M0 48L25 34H43L64 48" fill="#56616b"/><g transform="translate(16 5)">'+(landmarkArt[k]||landmarkArt.village)+'</g></svg>')} function jobIcon(n){const icons={'Wedding Ride':'💍','Roadside Assistance':'🔧','Express Delivery':'📦','Hotel Transfer':'🏨','Shopping Trip':'🛍️','Mountain Tour':'🏔️','Forest Lodge':'🌲','School Ride':'🏫','Concert Ride':'🎵','Dinner Reservation':'🍽️','Village Visit':'🏡','Business Meeting':'💼','Night Shift':'🌙','Desert Village':'🏜️','Desert Market':'🧺','Desert Tour':'🌵','Ski Resort':'⛷️','Ski Return':'🎿'};return '<span style="display:inline-block;min-width:36px;text-align:center;font-size:30px;vertical-align:middle">'+(icons[n]||'🚕')+'</span>'} function mapIcon(c,k,x,z){let im=iconCache[k];if(!im){im=new Image();im.src=iconURL(k);iconCache[k]=im}c.fillStyle='#26394c';c.beginPath();c.arc(x,z,12,0,Math.PI*2);c.fill();if(im.complete&&im.naturalWidth)c.drawImage(im,x-10,z-10,20,20)}


let condition=100,lastHit=-Infinity;const scratches=new T.Group();taxi.add(scratches);for(let i=0;i<12;i++){let side=i%2?1:-1;let m=box(.035,.045,.55+(i%3)*.25,0x555b60,side*2.18,1.15+(i%3)*.16,-3.4+i*.57,scratches);m.rotation.x=.12*(i%3);m.visible=false;}
function damageHit(speed,now){return;if(speed<3||now-lastHit<650)return;lastHit=now;condition=Math.max(0,condition-Math.min(25,speed*.65));}
controlPanel.insertAdjacentHTML('beforeend','<button id="switchBus" style="margin-top:7px;width:100%;padding:8px;background:#237ba4;color:white;border:0;border-radius:7px;font-weight:bold">Switch to bus</button>');
$('switchBus').onclick=toggleBusMode;
const retiredSkiScene=new Set(scene.children),retiredSkiObs=obs.length;
const skiCabins=[];
function chalet(xx,zz,w,d,plaza=false){if(!plaza&&!clearLand(xx,zz,Math.hypot(w,d)/2+3))return;if(plaza&&obs.some(o=>Math.abs(xx-o.x)<(o.w+w)/2+2&&Math.abs(zz-o.z)<(o.d+d)/2+2))return;let corners=[[-1,-1],[-1,1],[1,-1],[1,1],[0,0]].map(([a,b])=>skiMeshHeight(xx+a*w/2,zz+b*d/2)),low=Math.min(...corners),high=Math.max(...corners);if(!plaza&&high-low>10)return;let yy=plaza?nodes[skiLot].y+.15:high+.12,g=new T.Group();g.position.set(xx,yy,zz);scene.add(g);let foundation=plaza?.40:Math.max(.55,yy-low+.35);box(w+.28,foundation,d+.28,0x777d80,0,-foundation/2+.08,0,g);box(w,1,d,0x777d80,0,.5,0,g);let timberWall=box(w,7,d,0x9b704b,0,4,0,g);timberWall.material=architectureMaterial(0x9b704b,'timber');for(let j=0;j<7;j++)box(w+.1,.12,d+.1,0x674b37,0,1+j,0,g);for(let k of [-1,1]){let r=box(w*.61,.65,d+3,0xf5f8fc,k*w*.27,9,0,g);r.rotation.z=-k*.48;box(3,2.6,.22,0x80b6d1,k*w*.29,4,d/2+.15,g);box(.15,2.8,.25,0x503a2b,k*w*.29,4,d/2+.3,g);}box(2.5,3.6,.3,0x49352b,0,2.3,d/2+.2,g);box(3,.25,1.6,0x71543d,0,4.25,d/2+.65,g);box(4,.28,1.6,0x9b8170,0,.16,d/2+.5,g);for(let side of [-1,1]){for(let q of [-1,1]){box(.18,2.7,2.6,0x514438,side*(w/2+.08),4,q*d*.26,g);box(.20,2.3,2.2,0x80b6d1,side*(w/2+.20),4,q*d*.26,g);}box(.22,3.9,.22,0x674b37,side*1.55,2,d/2+1.22,g);}box(2,5,2,0x777777,w*.25,10,-d*.25,g);box(2.35,.27,2.35,0x4b5357,w*.25,12.65,-d*.25,g);obs.push({x:xx,z:zz,w,d,height:10,baseY:yy,color:'#9b704b',architecture:{roof:0xf5f8fc,wall:0x9b704b,trim:0x674b37,glass:0x80b6d1,shape:'gable'}});skiCabins.push({x:xx,z:zz,w,d});}
for(let i=0;i<3;i++)chalet(skiResort.x-55+i*49,skiResort.z-35,35,19,true);
for(let zz of [245,315,570,680,755])for(let xx of [-1810,-1650,-1430]){if(skiPisteDistance(xx,zz)<24||skiCabins.length>=11)continue;chalet(xx,zz,19+(Math.abs(xx)%3)*2,17);}
const liftPath=[];for(let i=0;i<=18;i++){let t=i/18,xx=-1738-t*125,zz=440-t*180,yy=skiMeshHeight(xx,zz);liftPath.push(new T.Vector3(xx,yy+24,zz));if(i%3===0){cyl(1.15,24,0x657581,xx,yy+12,zz);skiFoundation(xx,zz,5,5,yy+.65);box(2,1.2,13,0x52636e,xx,yy+24,zz);for(let k of [-1,1])for(let j=0;j<3;j++){let r=cyl(.7,.5,0x252d35,xx+(j-1)*1.3,yy+24.6,zz+k*4);r.rotation.x=Math.PI/2;}}}
const liftCurve=new T.CatmullRomCurve3(liftPath);const liftCurves=[-4,4].map(k=>new T.CatmullRomCurve3(liftPath.map(p=>p.clone().add(new T.Vector3(0,0,k)))));for(const c of liftCurves)scene.add(new T.Mesh(new T.TubeGeometry(c,144,.15,5,false),M(0x303940)));
for(const p of [liftPath[0],liftPath.at(-1)]){let yy=p.y-24;for(let k of [-1,1]){let floor=skiMeshHeight(p.x,p.z+k*8)-.25,top=p.y;box(1.5,Math.max(.3,top-floor),1.5,0x647581,p.x,(floor+top)/2,p.z+k*8);}box(17,2,20,0x374b59,p.x,yy+26,p.z);box(15,.6,18,0xf5f8fc,p.x,yy+27.3,p.z);skiFoundation(p.x,p.z,14,18,yy+1);}
const northLiftPath=[[-1640,391],[-1610,338],[-1570,277],[-1505,210],[-1440,155]].map(([xx,zz])=>new T.Vector3(xx,skiMeshHeight(xx,zz)+15,zz));
const northLiftCurve=new T.CatmullRomCurve3(northLiftPath),northChairs=[];
scene.add(new T.Mesh(new T.TubeGeometry(northLiftCurve,100,.12,5,false),M(0x36434e)));
for(let p of northLiftPath){let yy=p.y-15;skiFoundation(p.x,p.z,3.6,3.6,yy+.3);cyl(.75,15,0x697b87,p.x,yy+7.5,p.z);box(5,.65,1,0x586775,p.x,yy+15,p.z);}
for(let i=0;i<12;i++){let g=new T.Group();box(.18,3.5,.18,0x566471,0,-1.75,0,g);box(2.7,.28,1.45,0x345f7d,0,-4.1,0,g);box(2.7,1.1,.18,0x345f7d,0,-3.5,.66,g);for(let side of [-1,1])box(.12,.8,1.45,0x5e6c78,side*1.28,-3.65,0,g);scene.add(g);northChairs.push(g);}
const gondolas=[];for(let i=0;i<20;i++){let g=new T.Group(),c=i%2?0x246f9d:0xb93239;box(.35,3,.35,0x525d65,0,-1.5,0,g);box(2,.45,.8,0x454e55,0,-.2,0,g);box(5.4,.65,4.1,c,0,-7,0,g);box(5.5,.55,4.2,c,0,-3.4,0,g);box(5.1,2.9,3.8,0x344b60,0,-5.2,0,g);for(let k of [-1,1]){box(5.15,2.1,.09,0x9bc8dd,0,-5,k*1.94,g);box(.09,2.1,3.8,0x9bc8dd,k*2.59,-5,0,g);for(let j of [-1,0,1])box(.13,2.8,.14,c,j*1.7,-5.2,k*2,g);box(.16,2.8,4,c,k*2.62,-5.2,0,g);}scene.add(g);gondolas.push(g);}
// Expanded arrival plaza: full-size drive aisle, separate parking rows, lodge frontage.
const skiY=nodes[skiLot].y;
let skiDeck=parkingPavedBox(skiResort.w,.5,skiResort.d,0x42474d,skiResort.x,skiY-.10,skiResort.z);
// Flush retaining foundation around the parking plateau, with no curb across the entrance.
