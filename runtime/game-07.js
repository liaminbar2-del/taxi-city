 let walls=forcedRural?[0xd8c1a0,0xf0e5cf,0xadb9a3,0xc8a491,0xc6c0b3,0xdecbb2,0x9eb5bb,0xc6a987]:zone==='desert'?[0xdac4a0,0xc8aa83,0xd4b896]:zone==='volcanic'?[0x575358,0x777076,0x90827b]:tower?[0x9bb6c5,0xb3c4ce,0xd9e0e1]:zone==='coastal'?[0xf7ecdf,0xe3eee9,0xf2dad5,0xf8efd9,0xd9e9ef,0xf1dfd8,0xe0e9df]:miamiTerrainData536?[0xf1eadc,0xe9dfd3,0xe5e9e4,0xd7e3e7,0xf0e4d6,0xd8ded8]:[0xe7dfd1,0xc8cecb,0xd1b8a3,0xd9d6c9,0xb5c7cf],wall=walls[variant%walls.length],glass=[0x507c93,0x58778d,0x7596a5,0x426979,0x8b9a9c,0x5e747f,0x3f6478,0x7893a3][variant],trim=zone==='volcanic'?0x938c87:0xf0eee6,roof=[0x666d72,0x986c51,0x8b9292,0x536d79,0x854e44,0x74746a,0x425560,0xb3835b][variant],facade=[],parts=[],volumes=[],roofs=[];let owner=-1;
 function B(bw,bh,bd,c,xx,yy,zz,kind='',record=false){if(bw<=0||bh<=0||bd<=0)return;parts.push({bw,bh,bd,c,xx,yy,zz,kind,record,owner,solid:false});}
 // Build independent volumes with real negative spaces and different silhouettes.
 const baseH=h,mat=miamiTerrainData536&&design.category==='rural'?'plaster':design.category==='rural'?(family===2?'timber':'stone'):tower||warehouse?'concrete':family===4||design.profile%5===3?'brick':design.profile%5===1?'stone':'plaster';
 let highest=0,shapeCode=style;
 function mass(ww,dd,hh,cx,cz,base=0,material=mat,col=wall,cap='flat',facades=true){
   if(ww<1||dd<1||hh<1)return;
   // Trim intersecting wings to a shared seam before generating windows and roofs.
   let v={x0:cx-ww/2,x1:cx+ww/2,z0:cz-dd/2,z1:cz+dd/2,y0:base,y1:base+hh};
   for(let prev of volumes){let ix=Math.min(v.x1,prev.x1)-Math.max(v.x0,prev.x0),iz=Math.min(v.z1,prev.z1)-Math.max(v.z0,prev.z0),iy=Math.min(v.y1,prev.y1)-Math.max(v.y0,prev.y0);if(ix<=.001||iz<=.001||iy<=.001)continue;
     let options=[{...v,x1:prev.x0},{...v,x0:prev.x1},{...v,z1:prev.z0},{...v,z0:prev.z1},{...v,y0:prev.y1},{...v,y1:prev.y0}].filter(q=>q.x1-q.x0>=1&&q.z1-q.z0>=1&&q.y1-q.y0>=1);if(!options.length)return;
     let score=q=>(q.x1-q.x0)*(q.z1-q.z0)*(q.y1-q.y0);options.sort((a,b)=>score(b)-score(a));v=options[0];
   }
   ww=v.x1-v.x0;dd=v.z1-v.z0;hh=v.y1-v.y0;cx=(v.x0+v.x1)/2;cz=(v.z0+v.z1)/2;base=v.y0;owner=volumes.length;volumes.push(v);
   B(ww,hh,dd,col,cx,base+hh/2,cz,material,true);parts.at(-1).solid=true;highest=Math.max(highest,base+hh);
   if(cap==='gable'||cap==='hip'){
     let [ox,oz]=orient(cx,cz),rise=Math.min(ww,dd)*(.16+(design.profile%7)*.027);
     roofs.push({ww,dd,cx,cz,base:base+hh,rise,cap,owner});
   }else if(cap==='shed'){
     let [ox,oz]=orient(cx,cz),rise=Math.min(ww,dd)*.20;
     roofs.push({ww,dd,cx,cz,base:base+hh,rise,cap:'shed',owner});
   }else if(cap==='flat')roofs.push({ww,dd,cx,cz,base:base+hh,rise:.24,cap:'flat',owner});
   if(!facades){owner=-1;return;}
   let floor=hh>22?4.8:3.0,rows=Math.max(1,Math.floor((hh-.55)/floor)),panels=material==='glass'?Math.max(2,Math.min(4,Math.floor(ww/4))):Math.max(1,Math.min(5,Math.floor(ww/3.8))),sidePanels=Math.max(1,Math.min(4,Math.floor(dd/4.5)));
   for(let j=0;j<rows;j++){
     let yy=base+(j+.62)*hh/rows,wh=Math.min(hh/rows*.66,hh>22?3.25:1.85),pc=material==='glass'?0x8094a0:glass;
     for(let k=0;k<panels;k++){let dx=(k+.5-panels/2)*ww*.84/panels;B(ww*.65/panels,wh,.10,pc,cx+dx,yy,cz+dd/2+.07,'glass');B(ww*.65/panels,wh,.10,pc,cx+dx,yy,cz-dd/2-.07,'glass');if(material!=='glass'&&(hh<22||j%3===0)){let pw=ww*.65/panels;B(pw+.24,.15,.29,trim,cx+dx,yy-wh/2-.06,cz+dd/2+.12,'concrete');if(j%2===0)B(pw+.22,.12,.22,trim,cx+dx,yy-wh/2-.06,cz-dd/2-.10,'concrete');}}
     for(let k=0;k<sidePanels;k++){let dz=(k+.5-sidePanels/2)*dd*.84/sidePanels;B(.10,wh,dd*.64/sidePanels,pc,cx+ww/2+.07,yy,cz+dz,'glass');B(.10,wh,dd*.64/sidePanels,pc,cx-ww/2-.07,yy,cz+dz,'glass');}
     if((family===13||family===14)&&j>0&&j%2===variant%2){let bw=ww*.60,zf=cz+dd/2;B(bw,.22,1.18,trim,cx,yy-wh*.6,zf+.52,'concrete');B(bw,.09,.12,0x46525a,cx,yy-wh*.6+.91,zf+1.02);B(bw,.67,.08,0x738e99,cx,yy-wh*.6+.48,zf+1.02,'glass');for(let k of [-1,1])B(.10,.82,1.0,0x5e6970,cx+k*bw*.48,yy-wh*.6+.50,zf+.54);}
   }
   // Architectural model revision: recessed-looking window surrounds, mullions and facade bands.
   for(let j=0;j<rows;j++){let yy=base+(j+.62)*hh/rows,wh=Math.min(hh/rows*.66,hh>22?3.25:1.85);for(let k=0;k<panels;k++){let dx=(k+.5-panels/2)*ww*.84/panels,pw=ww*.65/panels;for(let side of [-1,1]){let zz=cz+side*(dd/2+.14);B(.075,wh,.09,0x41494d,cx+dx,yy,zz);B(pw,.075,.09,0x41494d,cx+dx,yy,zz);if(hh<22)for(let edge of [-1,1])B(.13,wh+.18,.15,trim,cx+dx+edge*(pw/2+.06),yy,zz);}}if(hh>9&&j>0&&j%2===0){B(ww,.13,.15,trim,cx,base+j*hh/rows,cz+dd/2+.08,'concrete');B(ww,.13,.15,trim,cx,base+j*hh/rows,cz-dd/2-.08,'concrete');}}
   owner=-1;
 }
 function door(ww,cx,cz){let dh=Math.min(2.7,baseH*.55);B(ww,dh,.14,0x43494b,cx,dh/2,cz+.10,'door');B(ww+.30,.15,.22,trim,cx,dh+.06,cz+.13);for(let k of [-1,1])B(.14,dh,.20,trim,cx+k*(ww/2+.07),dh/2,cz+.13);B(.10,.20,.10,0xb4aa8b,cx+ww*.32,dh*.46,cz+.22);B(ww+1,.12,1.15,trim,cx,.10,cz+.46);}
 function shopFront(ww,cx,cz){let aw=[0x235d7f,0x96633f,0x547a56,0x9e4d4d,0xb59b63,0x476270,0x6b526f,0x7a764c][variant],count=2+style%4;for(let k=0;k<count;k++){let xx=cx+(k+.5-count/2)*ww*.86/count;B(ww*.76/count,2.4,.15,glass,xx,1.75,cz+.10,'glass');}B(ww*.92,.48,.20,aw,cx,3.3,cz+.13);B(ww*.90,.18,.8+style*.12,aw,cx,3.08,cz+.45,'awning',true);B(ww*.90,.27,.12,aw,cx,2.97,cz+.87+style*.06,'awning');door(1.5,cx,cz);}
 const H=baseH,Wd=w,Dd=d,fl=style%2?-1:1,shift=(variant-3.5)*.025;
 // Foundation is emitted only beneath actual solid building volumes, never a full parcel slab.
 if(family<8){
   let type=(style+family*3)%8,roofShape=(family===2||style%3===0)?'gable':style%3===1?'hip':'shed';
   if(type===0){mass(w*.62,d*.94,H,fl*w*.15,0,0,mat,wall,roofShape);mass(w*.34,d*.46,H*.54,-fl*w*.32,d*.20,0,mat,trim,'shed');door(1.5,fl*w*.15,d*.47);}
   if(type===1){mass(w*.96,d*.58,H,0,-d*.18,0,mat,wall,roofShape);mass(w*.48,d*.37,H*.65,fl*w*.24,d*.30,0,mat,wall,'gable');door(1.6,fl*w*.24,d*.48);}
   if(type===2){mass(w*.91,d*.42,H,0,-d*.26,0,mat,wall,'flat');mass(w*.27,d*.52,H*.82,-w*.32,d*.21,0,mat,wall,roofShape);mass(w*.27,d*.52,H*.65,w*.32,d*.21,0,mat,trim,'shed');door(1.5,0,-d*.05);}
   if(type===3){mass(w*.95,d*.92,H*.53,0,0,0,mat,wall,'flat');mass(w*.54,d*.52,H*.55,fl*w*.17,-d*.12,H*.53,mat,trim,roofShape);door(1.7,-fl*w*.25,d*.46);}
   if(type===4){mass(w*.43,d*.86,H,-w*.25,0,0,mat,wall,'gable');mass(w*.43,d*.74,H*.79,w*.25,d*.07,0,mat,trim,'hip');mass(w*.15,d*.35,H*.45,0,-d*.13,0,mat,wall,'flat');door(1.4,-w*.25,d*.43);door(1.4,w*.25,d*.44);}
   if(type===5){mass(w*.77,d*.77,H,0,0,0,mat,wall,roofShape);mass(w*.19,d*.42,H*.74,fl*w*.40,d*.15,0,'stone',trim,'flat');B(w*.58,.19,d*.16,roof,0,H*.56,d*.45,'roof',true);door(1.6,0,d*.385);}
   if(type===6){mass(w*.95,d*.50,H*.71,0,d*.18,0,mat,wall,'shed');mass(w*.45,d*.45,H,fl*w*.23,-d*.25,0,mat,trim,'gable');door(1.7,0,d*.43);}
   if(type===7){mass(w*.54,d*.88,H,0,-d*.03,0,mat,wall,'hip');for(let k of [-1,1])mass(w*.21,d*(.43+variant*.025),H*(k===fl?.65:.45),k*w*.36,d*.12,0,'stone',trim,'flat');door(1.5,0,d*.41);}
 }else if(shop||warehouse){
   if(family===8){mass(w*.94,d*.52,H,0,-d*.20,0,'brick',wall,'flat',false);mass(w*.53,d*.38,H*.82,-fl*w*.20,d*.26,0,'plaster',trim,'shed',false);shopFront(w*.53,-fl*w*.20,d*.45);}
   else if(family===9){let stalls=2+style%3;for(let k=0;k<stalls;k++){let ww=w*.93/stalls,cx=(k+.5-stalls/2)*w*.96/stalls,hh=H*(.78+.12*((k+variant)%3));mass(ww,d*.78,hh,cx,-d*.03,0,'plaster',k%2?trim:wall,k%2?'gable':'flat',false);shopFront(ww,cx,d*.36);}}
   else if(family===10){mass(w*.68,d*.67,H,fl*w*.12,-d*.08,0,'brick',wall,'gable',false);B(w*.75,.22,d*.22,roof,0,2.8,d*.36,'roof',true);shopFront(w*.65,fl*w*.12,d*.255);for(let k of [-1,1])B(.2,2.8,.2,trim,k*w*.32,1.4,d*.42);}
   else if(family===11){mass(w*.95,d*.40,H,0,-d*.25,0,'concrete',wall,'flat',false);mass(w*.70,d*.48,H*.84,fl*w*.13,d*.19,0,'glass',glass,'shed',false);shopFront(w*.70,fl*w*.13,d*.43);}
   else {let bays=2+style%3;for(let j=0;j<bays;j++){let ww=w*.94/bays,cx=(j+.5-bays/2)*w*.94/bays;mass(ww,d*.86,H*(.86+.07*(j%2)),cx,0,0,'concrete',wall,style%2?'gable':'shed',false);B(ww*.64,3.5,.15,0x57616a,cx,1.76,d*.43+.09);}}
 }else{
   const podium=Math.min(H*.28,8),type=(style+family)%8;
   if(type===0){mass(w*.96,d*.89,podium,0,0,0,'concrete',trim);mass(w*.57,d*.67,H-podium,fl*w*.12,-d*.06,podium,mat,wall);}
   if(type===1){mass(w*.96,d*.90,podium,0,0,0,'concrete',trim);mass(w*.40,d*.71,H-podium,-w*.25,0,podium,mat,wall);mass(w*.40,d*.66,(H-podium)*(.63+variant*.04),w*.25,0,podium,'glass',glass);}
   if(type===2){mass(w*.95,d*.45,H,0,-d*.22,0,mat,wall);mass(w*.31,d*.43,H*.69,-w*.31,d*.22,0,mat,trim);mass(w*.31,d*.43,H*.52,w*.31,d*.22,0,mat,wall);}
   if(type===3){let levels=3+variant%2;for(let j=0;j<levels;j++){let scale=1-j*.16,hh=H/levels;mass(w*.94*scale,d*.92*scale,hh,fl*w*j*.045,-d*j*.03,j*hh,j%2?'glass':mat,j%2?glass:wall);}}
   if(type===4){mass(w*.38,d*.87,H,-w*.28,0,0,mat,wall);mass(w*.38,d*.87,H*.90,w*.28,0,0,mat,trim);mass(w*.30,d*.55,H*.18,0,0,H*.54,'glass',glass);}
   if(type===5){mass(w*.90,d*.36,H*.87,0,-d*.29,0,mat,wall);mass(w*.45,d*.55,H,fl*w*.22,d*.18,0,'glass',glass);mass(w*.36,d*.35,podium,-fl*w*.27,d*.26,0,'concrete',trim);}
   if(type===6){mass(w*.95,d*.91,podium,0,0,0,'concrete',trim);mass(w*.78,d*.78,(H-podium)*.57,0,0,podium,mat,wall);mass(w*.43,d*.43,(H-podium)*.43,fl*w*.12,-d*.10,podium+(H-podium)*.57,'glass',glass,'shed');}
   if(type===7){mass(w*.56,d*.88,H,fl*w*.12,0,0,'glass',glass);mass(w*.38,d*.55,H*.52,-fl*w*.29,-d*.11,0,mat,wall);mass(w*.30,d*.32,H*.29,-fl*w*.28,d*.27,0,mat,trim);}
 }
 // Final geometry validation: remove buried facade pieces and avoid roof/wing intersections.
 if(!volumes.length)return false;
 // Individual roof fixtures: chimneys and parapets are tied to a model's shape profile.
 if(family<8&&design.profile%3!==0&&roofs.length){let q=roofs[0],cx=q.cx+q.ww*.19,cz=q.cz-q.dd*.16,hh=.65+design.profile%5*.18;owner=q.owner;B(.55,hh,.65,mat==='timber'?0x7e7770:0x877668,cx,q.base+q.rise*.7+hh/2,cz,'brick',true);B(.75,.12,.85,0x54595a,cx,q.base+q.rise*.7+hh,cz,'roof',true);owner=-1;}
 const intersects=(a,b,eps=.025)=>Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0)>eps&&Math.min(a.y1,b.y1)-Math.max(a.y0,b.y0)>eps&&Math.min(a.z1,b.z1)-Math.max(a.z0,b.z0)>eps;
 const bounds=p=>({x0:p.xx-p.bw/2,x1:p.xx+p.bw/2,y0:p.yy-p.bh/2,y1:p.yy+p.bh/2,z0:p.zz-p.bd/2,z1:p.zz+p.bd/2});
 const roofBounds=q=>({x0:q.cx-q.ww*.54,x1:q.cx+q.ww*.54,z0:q.cz-q.dd*.54,z1:q.cz+q.dd*.54,y0:q.base,y1:q.base+q.rise});
 const roofShapes=[];
 for(let q of roofs){let bounds=roofBounds(q);if(volumes.some((v,i)=>i!==q.owner&&intersects(bounds,v))||roofShapes.some(a=>intersects(bounds,a.bounds))){q={...q,cap:'flat',rise:.16};bounds={x0:q.cx-q.ww/2,x1:q.cx+q.ww/2,z0:q.cz-q.dd/2,z1:q.cz+q.dd/2,y0:q.base,y1:q.base+.16};}
   if(volumes.some((v,i)=>i!==q.owner&&intersects(bounds,v))||roofShapes.some(a=>intersects(bounds,a.bounds)))continue;roofShapes.push({q,bounds});highest=Math.max(highest,q.base+q.rise);
 }
 for(let {q} of roofShapes){if(q.cap!=='flat'||q.ww<7||q.dd<7||q.base<4)continue;let ww=Math.min(2.6,q.ww*.20),dd=Math.min(2.1,q.dd*.22),hh=tower?1.15:.65,cx=q.cx+q.ww*.21,cz=q.cz-q.dd*.19,yy=q.base+q.rise+hh/2;let fixture={bw:ww,bh:hh,bd:dd,c:0x8e9595,xx:cx,yy,zz:cz,kind:'concrete',record:true,owner:q.owner,solid:false};if(!volumes.some((v,i)=>i!==q.owner&&intersects(bounds(fixture),v))&&!roofShapes.some(a=>a.q!==q&&intersects(bounds(fixture),a.bounds))){parts.push(fixture);highest=Math.max(highest,yy+hh/2);}}
 const kept=parts.filter(p=>p.solid||!volumes.some((v,i)=>i!==p.owner&&intersects(bounds(p),v)));
 let allBounds=[...kept.map(bounds),...roofShapes.map(a=>a.bounds)];let maxX=Math.max(...allBounds.map(a=>Math.max(Math.abs(a.x0),Math.abs(a.x1)))),maxZ=Math.max(...allBounds.map(a=>Math.max(Math.abs(a.z0),Math.abs(a.z1)))),actualW=(swapped?maxZ:maxX)*2,actualD=(swapped?maxX:maxZ)*2;
 if(actualW>W+3||actualD>D+3)return false;
 let angle=0;if(frontRoad&&!shop&&!warehouse){let a=Math.atan2(frontRoad.q.z-frontRoad.p.z,frontRoad.q.x-frontRoad.p.x),delta=a-Math.round(a/(Math.PI/2))*Math.PI/2;angle=-T.MathUtils.clamp(delta,-.30,.30);}let ca=Math.cos(angle),sa=Math.sin(angle),rotate=(a,b)=>[a*ca+b*sa,-a*sa+b*ca],boundW=Math.abs(ca)*actualW+Math.abs(sa)*actualD,boundD=Math.abs(sa)*actualW+Math.abs(ca)*actualD;
 if(spatialAt(metroParcelGrid,x,z).some(o=>Math.abs(x-o.x)<(boundW+o.w)/2+4&&Math.abs(z-o.z)<(boundD+o.d)/2+4))return false;
 const imported361=queueAsset361(building361Paths[tower?5+variant%2:family<8?variant%3:3+variant%2],x,y,z,actualW,Math.max(highest,baseH),actualD,angle);
 for(let v of volumes){if(v.y0>.02)continue;let [ox,oz]=orient((v.x0+v.x1)/2,(v.z0+v.z1)/2),[rx,rz]=rotate(ox,oz),ww=(swapped?v.z1-v.z0:v.x1-v.x0)*.96,dd=(swapped?v.x1-v.x0:v.z1-v.z0)*.96,foot=Math.max(.20,y-low+.30);queueBuildingBox(ww,foot,dd,wall,x+rx,y-foot/2,z+rz,mat,angle);}
 for(let p of kept){let [ox,oz]=orient(p.xx,p.zz),ww=swapped?p.bd:p.bw,dd=swapped?p.bw:p.bd;let [rx,rz]=rotate(ox,oz);if(!imported361)queueBuildingBox(ww,p.bh,dd,p.c,x+rx,y+p.yy,z+rz,p.kind,angle);if(p.record)facade.push([ww,p.bh,dd,p.c,ox,p.yy,oz]);}
 const mapRoofs=[];
 for(let {q} of roofShapes){let [ox,oz]=orient(q.cx,q.cz),ww=swapped?q.dd:q.ww,dd=swapped?q.ww:q.dd;let [rx,rz]=rotate(ox,oz);if(imported361)continue;if(q.cap==='flat'){queueBuildingBox(ww,q.rise,dd,roof,x+rx,y+q.base+q.rise/2,z+rz,'roof',angle);facade.push([ww,q.rise,dd,roof,ox,q.base+q.rise/2,oz]);}else{architecturalRoof(ww,dd,q.rise,roof,x+rx,y+q.base,z+rz,q.cap,angle);mapRoofs.push({x:ox,z:oz,w:ww,d:dd,base:q.base,rise:q.rise,shape:q.cap,color:roof});}}
 h=Math.max(highest,baseH*.4);
 usedMetroDesigns.add(design.id);let o={x,z,w:boundW,d:boundD,angle,facing,frontRoad,designId:design.id,mapRoofs,solidVolumes:volumes.map(v=>{let [ox,oz]=orient((v.x0+v.x1)/2,(v.z0+v.z1)/2);return {x:x+ox,z:z+oz,w:swapped?v.z1-v.z0:v.x1-v.x0,d:swapped?v.x1-v.x0:v.z1-v.z0,baseY:y+v.y0,height:v.y1-v.y0};}),architectureFamily:metroFamilies[family],buildingUse:tower?'office':hotel?'hotel':warehouse?'warehouse':apartment?'apartments':shop?'retail':villa?'villa':'house',baseY:y,height:h,color:'#'+wall.toString(16).padStart(6,'0'),architecture:{roof,glass,trim,shape:'terrace'},facade,metroZone:zone};obs.push(o);metropolisParcels.push(o);spatialAdd(metroParcelGrid,o,x-o.w/2-35,x+o.w/2+35,z-o.d/2-35,z+o.d/2+35);return true;
}
async function buildMetropolis(){
 await Promise.race([Promise.all(building361Paths.map(async p=>{let a=await asset361(p);if(a)building361Models.set(p,a);})),new Promise(resolve=>setTimeout(resolve,650))]);
 if(!footprintGrid)initFootprintGrid();let target=1300,serial=0;
 let villageRoad=e=>metroZone((e.p.x+e.q.x)/2,(e.p.z+e.q.z)/2)==='village';let local=edges.filter(e=>!e.metroRegion434&&!e.high&&!e.ramp&&!e.bridge&&!e.dirt&&!e.parking&&!e.oneWay&&!e.cloudRoad&&e.roadClass!=='scenic'&&e.len>48).sort((a,b)=>Number(villageRoad(b))-Number(villageRoad(a))||metroHash(a.a,a.b)-metroHash(b.a,b.b));
 // Reserve 100 rural homes before general city development.
 const ruralStart=metropolisParcels.length,ruralGoal=ruralStart;
 const ruralRoads=edges.filter(e=>!e.high&&!e.bridge&&!e.parking&&!e.ramp&&e.len>55&&northwestVillageAreas.some(([vx,vz])=>Math.hypot((e.p.x+e.q.x)/2-vx,(e.p.z+e.q.z)/2-vz)<340));
 for(let pass=0;pass<8&&metropolisParcels.length<ruralGoal;pass++){
   for(let e of ruralRoads){let dx=e.q.x-e.p.x,dz=e.q.z-e.p.z,l=Math.hypot(dx,dz),nx=-dz/l,nz=dx/l;
     for(let m=18+(pass%3)*5;m<l-17&&metropolisParcels.length<ruralGoal;m+=19)for(let side of [-1,1]){
       let offset=e.w/2+(e.busBay||e.taxiBay?31:21)+pass*14,px=e.p.x+dx*m/l+nx*offset*side,pz=e.p.z+dz*m/l+nz*offset*side;
       if(northwestVillageAreas.some(([vx,vz])=>Math.hypot(px-vx,pz-vz)<310))metroParcel(px,pz,serial++,true,true);
       if(metropolisParcels.length>=ruralGoal)break;
     }
   }await boot('Building rural homes '+(metropolisParcels.length-ruralStart)+' / 100…');
 }
 for(let i=0;i<18000&&metropolisParcels.length<ruralGoal;i++){
   let [vx,vz]=northwestVillageAreas[i%northwestVillageAreas.length],r=300*Math.sqrt(metroHash(i+8000,52)),a=metroHash(i+8000,79)*Math.PI*2,px=vx+Math.cos(a)*r,pz=vz+Math.sin(a)*r;
   if(ruralRoads.some(e=>dist(px,pz,e).d<130))metroParcel(px,pz,serial++,true,true);
   if(i%1200===0)await boot('Building rural homes '+(metropolisParcels.length-ruralStart)+' / 100…');
 }
 console.info('New rural houses',metropolisParcels.length-ruralStart,'of 100');
 for(let pass=0;pass<3&&metropolisParcels.length<target;pass++){
  for(let e of local){if(metropolisParcels.length>=target)break;let dx=e.q.x-e.p.x,dz=e.q.z-e.p.z,l=Math.hypot(dx,dz),nx=-dz/l,nz=dx/l;
   for(let m=35;m<l-30&&metropolisParcels.length<target;m+=pass===0?21:30)for(let side of [-1,1]){let zone=metroZone(e.p.x+dx*m/l,e.p.z+dz*m/l),setback=e.w/2+(e.busBay||e.taxiBay?30:zone==='downtown'?17:zone==='coastal'?19:20)+pass*27;metroParcel(e.p.x+dx*m/l+nx*setback*side,e.p.z+dz*m/l+nz*setback*side,serial++);}
   if(serial%17===0)await boot('Rebuilding neighborhoods '+metropolisParcels.length+' / '+target+'…');
  }
 }
 // Fill additional residential plots near existing streets, not random remote skyscrapers.
 for(let i=0;i<72000&&metropolisParcels.length<target;i++){let x=-4450+metroHash(i,83)*8900,z=-3950+metroHash(i,131)*7900;let nearest=Infinity;for(let e of spatialAt(footprintGrid,x,z)){if(e.high||e.bridge||e.parking)continue;let d=dist(x,z,e).d;if(d<nearest)nearest=d;}if(nearest<(x< -3100?85:110))metroParcel(x,z,serial++);if(i%800===0)await boot('Finishing neighborhoods '+metropolisParcels.length+' / '+target+'…');}
 // Additional development: count actual successful parcels, not attempted models.
 const originalTotal=metropolisParcels.length,extraTarget=Math.max(1500,originalTotal);
 const extraRoadSet=new Set(local);
 for(let pass=0;pass<5&&metropolisParcels.length<extraTarget;pass++){
   for(let e of local){if(metropolisParcels.length>=extraTarget)break;
     let dx=e.q.x-e.p.x,dz=e.q.z-e.p.z,l=Math.hypot(dx,dz),nx=-dz/l,nz=dx/l;
     for(let m=24+(pass%3)*7;m<l-24&&metropolisParcels.length<extraTarget;m+=22)for(let side of [-1,1]){
       let setback=e.w/2+(e.busBay||e.taxiBay?34:26)+pass*19;
       metroParcel(e.p.x+dx*m/l+nx*setback*side,e.p.z+dz*m/l+nz*setback*side,serial++);
       if(metropolisParcels.length>=extraTarget)break;
     }
   }await boot('Adding buildings '+metropolisParcels.length+' / '+extraTarget+'…');
 }
 for(let i=0;i<18000&&metropolisParcels.length<extraTarget;i++){
   let px=-2400+metroHash(i+49001,183)*4800,pz=-1960+metroHash(i+49001,231)*3920;
   let nearby=new Set([-96,0,96].flatMap(dx=>[-96,0,96].flatMap(dz=>spatialAt(footprintGrid,px+dx,pz+dz))));
   if([...nearby].some(e=>extraRoadSet.has(e)&&dist(px,pz,e).d<150))metroParcel(px,pz,serial++);
   if(i%1400===0)await boot('Adding buildings '+metropolisParcels.length+' / '+extraTarget+'…');
 }
 console.info('Additional building parcels',metropolisParcels.length-originalTotal,'target total',extraTarget);
 console.info('New mainland buildings',metropolisParcels.length,'distinct designs used',usedMetroDesigns.size,'catalog',architectureCatalog.length);window.taxiArchitectureStats={buildings:metropolisParcels.length,distinctDesigns:usedMetroDesigns.size,catalog:architectureCatalog.length};
}
await buildMetropolis();
async function metroBuildRegions434(){let before=metropolisParcels.length,serial=100000,counts={};for(let R of window.metroUrbanGrids424||[]){let start=metropolisParcels.length,goal=R.kind==='large-city'?156:R.kind==='city'?58:R.kind==='village'?22:36;let roads=edges.filter(e=>e.metroRegion434===R.key&&!e.bridge&&!e.high&&!e.ramp);for(let pass=0;pass<4&&metropolisParcels.length-start<goal;pass++){for(let e of roads){let dx=e.q.x-e.p.x,dz=e.q.z-e.p.z,L=Math.hypot(dx,dz)||1;for(let m=18;m<L-16&&metropolisParcels.length-start<goal;m+=R.kind==='city'?21:19)for(let side of [-1,1]){let t=m/L,off=e.w/2+18+pass*15+metroHash(serial,434)*9,x=e.p.x+dx*t-dz/L*off*side,z=e.p.z+dz*t+dx/L*off*side;if(Math.hypot(x-R.cx,z-R.cz)>R.r+100||metroJungle420(x,z))continue;let zone=R.kind==='large-city'?(Math.hypot(x-R.cx,z-R.cz)<R.r*.68?'downtown':'suburban'):R.kind==='city'?(Math.hypot(x-R.cx,z-R.cz)<R.r*.58?'downtown':'suburban'):R.kind==='coast'?'coastal':R.kind==='village'?'village':'suburban';metroParcel(x,z,serial++,true,R.kind==='village',zone);}}}counts[R.key]=metropolisParcels.length-start;await boot('Building regional towns '+Object.keys(counts).length+' / '+window.metroUrbanGrids424.length+'…');}
window.metroRegionalBuildings434={total:metropolisParcels.length-before,counts};}
await metroBuildRegions434();
// Expand the existing Miami neighborhoods along the existing local street network.
// Parcel spacing and setbacks vary by block so infill does not form a repeated grid.
function metroAddMiamiArchitectureVariants553(){
 let id=architectureCatalog.reduce((n,a)=>Math.max(n,a.id+1),0);
 for(let family=0;family<18;family++)for(let i=0;i<54;i++){
  let seed=i*37+family*101;
  architectureCatalog.push({id:id++,category:'house',family,form:(seed+i)%8,palette:(seed*3+family)%8,profile:200+i,span:.82+((seed*7)%25)*.014,depth:.84+((seed*11)%23)*.015,rise:.84+((seed*13)%21)*.016});
 }
 metroDesignPools.clear();window.metroArchitectureCatalog362=architectureCatalog.map(a=>({...a}));
}
metroAddMiamiArchitectureVariants553();
async function metroMiamiOrganicInfill553(){
 const before=metropolisParcels.length,target=Math.min(3100,Math.max(before+300,2800)),roads=edges.filter(e=>e.metroRegion434&&!e.high&&!e.ramp&&!e.bridge&&!e.dirt&&!e.parking&&!e.oneWay&&!e.cloudRoad&&e.roadClass!=='scenic'&&e.len>54&&!e.metroToll420).sort((a,b)=>metroHash(a.a+435,a.b)-metroHash(b.a+435,b.b));
 let serial=553000,placed=0;
 for(let pass=0;pass<12&&metropolisParcels.length<target;pass++){
  for(let e of roads){if(metropolisParcels.length>=target)break;let dx=e.q.x-e.p.x,dz=e.q.z-e.p.z,L=Math.hypot(dx,dz)||1,nx=-dz/L,nz=dx/L,seed=metroHash(e.a+pass*991,e.b+553),m=12+seed*24;
   while(m<L-12&&metropolisParcels.length<target){let local=metroHash(Math.floor(m*7)+e.a,Math.floor(pass*131+e.b)),step=25+local*39;
    if(local>.13){let side=metroHash(Math.floor(m*3)+e.b,pass+553)>.5?1:-1;for(let sign of [side,-side]){let setback=e.w/2+16+pass*10+metroHash(Math.floor(m)+e.a,pass*37+e.b)*22,x=e.p.x+dx*m/L+nx*setback*sign,z=e.p.z+dz*m/L+nz*setback*sign;if(waterGap(x,z)<38)continue;let zone=metroZone(x,z);if(zone==='wetland')zone='suburban';if(metroParcel(x,z,serial++,true,false,zone))placed++;if(metropolisParcels.length>=target)break;}}
    m+=step;
   }
  }
  await boot('Growing Miami neighborhoods '+metropolisParcels.length+' / '+target+'…');await new Promise(resolve=>setTimeout(resolve,0));
 }
 window.metroMiamiDevelopment553={before,after:metropolisParcels.length,target,added:metropolisParcels.length-before,designs:usedMetroDesigns.size,streetSegments:roads.length};
 window.taxiArchitectureStats={buildings:metropolisParcels.length,distinctDesigns:usedMetroDesigns.size,catalog:architectureCatalog.length};
 console.info('Miami neighborhood infill',JSON.stringify(window.metroMiamiDevelopment553));
}
await metroMiamiOrganicInfill553();
// Low-cost urban landscaping around the new parcels, using the same geographic records.
function landscapeMetropolis(){
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=64;let c=shadowCanvas.getContext('2d'),grad=c.createRadialGradient(32,32,11,32,32,31);grad.addColorStop(0,'rgba(25,36,35,.43)');grad.addColorStop(1,'rgba(25,36,35,0)');c.fillStyle=grad;c.fillRect(0,0,64,64);
 let tex=new T.CanvasTexture(shadowCanvas),g=new T.PlaneGeometry(1,1);g.rotateX(-Math.PI/2);let shadow=new T.InstancedMesh(g,new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}),metropolisParcels.length),dummy=new T.Object3D();
 for(let i=0;i<metropolisParcels.length;i++){let o=metropolisParcels[i],x=o.x,z=o.z;
  dummy.position.set(x+o.w*.12,ground(x,z)+.06,z+o.d*.15);dummy.scale.set(o.w*1.65,1,o.d*1.65);dummy.updateMatrix();shadow.setMatrixAt(i,dummy.matrix);
  let style=metroHash(x,z),zone=o.metroZone;if(zone==='desert'||zone==='volcanic'||zone==='mountain'||o.buildingUse==='house'||o.buildingUse==='villa')continue;
  let side=style>.5?1:-1,px=x+side*(o.w/2+3.5),pz=z,near=spatialAt(footprintGrid,px,pz);
  if(near.some(e=>dist(px,pz,e).d<e.w/2+8)||obs.some(q=>q!==o&&Math.abs(px-q.x)<q.w/2+3.5&&Math.abs(pz-q.z)<q.d/2+5))continue;
  let yy=ground(px,pz);if(Math.abs(yy-o.baseY)>1.5)continue;
  if(zone==='downtown'||zone==='coastal'||zone==='industrial'){queueBuildingBox(4,.18,o.d*.68,0xbfc5c5,px,yy+.1,pz,'concrete');for(let k=-1;k<=1;k++){queueBuildingBox(1.6,.55,1.6,0x9ca79f,px,yy+.28,pz+k*4.2);queueBuildingBox(1.35,.48,1.35,0x547f49,px,yy+.65,pz+k*4.2);}}
  else{queueBuildingBox(3.8,.14,o.d*.72,0x709358,px,yy+.09,pz);for(let k=-1;k<=1;k++)queueBuildingBox(1.2,.85,1.2,0x507a43,px,yy+.42,pz+k*3.8);}
 }
 shadow.computeBoundingSphere();scene.add(shadow);buildingCullMeshes.push(shadow);
}
// Removed parcel shadows and decorative hardscape; natural ground remains visible.
function addUrbanPatch(x,z,w,d,color,kind){
 let verts=[],indices=[],nx=Math.max(1,Math.ceil(w/8)),nz=Math.max(1,Math.ceil(d/8));
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){let px=x+w*(i/nx-.5),pz=z+d*(j/nz-.5);verts.push(px,(kind==='parking'||kind==='asphalt'?skiMeshHeight(px,pz):terrainMeshHeight(px,pz))+.12,pz);if(j&&i){let k=j*(nx+1)+i;indices.push(k-nx-2,k-1,k-nx-1,k-nx-1,k-1,k);}}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setIndex(indices);g.computeVertexNormals();let m=new T.Mesh(g,new T.MeshStandardMaterial({color,roughness:.96,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1}));scene.add(m);
 urbanGroundPatches.push({x,z,w,d,color,kind,points:[{x:x-w/2,z:z-d/2},{x:x+w/2,z:z-d/2},{x:x+w/2,z:z+d/2},{x:x-w/2,z:z+d/2}]});
}
function cityProp(w,h,d,color,x,y,z,kind=''){queueBuildingBox(w,h,d,color,x,y,z,kind);}
function streetBench(x,z,y){for(let j=0;j<4;j++)cityProp(2.8,.075,.15,0x987552,x,y+.56,z-.27+j*.18,'timber');for(let j=0;j<3;j++)cityProp(2.8,.13,.075,0x987552,x,y+.76+j*.16,z-.31,'timber');for(let dx of [-1,1]){cityProp(.13,.52,.65,0x4c575d,x+dx,y+.26,z);cityProp(.13,.50,.12,0x4c575d,x+dx,y+.76,z-.34);cityProp(.12,.08,.54,0x4c575d,x+dx,y+.77,z-.02);}}
function populatePublicLots(){for(let o of worldLots){let {x,z,w,d,kind}=o,at=(dx,dz)=>(kind==='parking'?skiMeshHeight(x+dx,z+dz):terrainMeshHeight(x+dx,z+dz))+.18;
 let paved=['parking','depot','plaza','market','construction','mall','garage'].includes(kind);addUrbanPatch(x,z,w,d,paved?0xa6aaa7:kind==='sport'?0x8a9f87:kind==='beach'?0xdac5a0:0x799960,kind);
 if(kind==='plaza'||kind==='market'){for(let side of [-1,1])for(let j=-1;j<=1;j++){let dx=side*(w/2-5),dz=j*d*.29;streetBench(x+dx,z+dz,at(dx,dz));cityProp(1.45,.46,1.45,0xb7b5aa,x+dx,at(dx,dz)+.23,z+dz+3);cityProp(1.14,.42,1.14,0x63824a,x+dx,at(dx,dz)+.62,z+dz+3);}
 if(kind==='plaza'){cityProp(14,.34,14,0xc7cac3,x,at(0,0)+.17,z,'concrete');cityProp(10,.22,10,0x6bafbe,x,at(0,0)+.4,z,'glass');cityProp(2.6,2.8,2.6,0xb7c2bf,x,at(0,0)+1.8,z,'stone');}
 else for(let j=-1;j<=1;j++){let dx=j*12;cityProp(8,.22,6,0xc4b28e,x+dx,at(dx,0)+.11,z);for(let a of [-1,1])for(let b of [-1,1])cityProp(.2,3,.2,0x7d7669,x+dx+a*3.5,at(dx,0)+1.5,z+b*2.5);cityProp(8.4,.25,6.4,[0xe2c0a0,0x7aadb0,0xd1ac6a][j+1],x+dx,at(dx,0)+3.15,z);}}
 if(kind==='park'||kind==='beach'){addUrbanPatch(x,z,5,d*.84,0xc7bda8,'walk');addUrbanPatch(x,z,w*.80,4.5,0xc7bda8,'walk');for(let side of [-1,1])for(let j of [-1,1]){let dx=side*7,dz=j*d*.28;streetBench(x+dx,z+dz,at(dx,dz));}}
 if(kind==='parking'||kind==='depot'){addUrbanPatch(x,z,w-2,d-2,0x575e62,'asphalt');
 if(kind==='depot')for(let k=0;k<5;k++){let dx=-w*.30+(k%3)*12,dz=-d*.19+Math.floor(k/3)*6;for(let level=0;level<1+(k%2);level++)cityProp(10,2.7,4.8,[0x9f5448,0x697c92,0xa8a27f][k%3],x+dx,at(dx,dz)+1.35+level*2.75,z+dz,'concrete');obs.push({x:x+dx,z:z+dz,w:10,d:4.8,baseY:at(dx,dz),height:2.7*(1+k%2),color:'#777f86',architecture:{roof:0x81878a}});}}
 if(kind==='mall'||kind==='garage'){
  let mw=w*.84,md=d*.44,zz=z-d*.21,h=kind==='mall'?8.2:5.7,base=at(0,-d*.21);
  cityProp(mw,h,md,kind==='mall'?0xd9d7cb:0xb6bdbd,x,base+h/2,zz,'concrete');cityProp(mw+.36,.26,md+.35,0x626e76,x,base+h+.15,zz,'roof');
  let count=kind==='mall'?6:3;for(let i=0;i<count;i++){let xx=x+(i+.5-count/2)*mw/count;cityProp(mw/count*.84,3.1,.16,0x4c7185,xx,base+1.75,zz+md/2+.10,'glass');cityProp(mw/count*.89,.40,.30,[0x3b6476,0x927446,0x58775e][i%3],xx,base+3.65,zz+md/2+.20);if(kind==='mall')cityProp(mw/count*.86,.20,1.4,0x768793,xx,base+3.38,zz+md/2+.75);}
  // No separate customer parking lot; curbside spaces serve these buildings.
  obs.push({x,z:zz,w:mw+.6,d:md+.6,baseY:base,height:h+.3,color:'#b9c0c2',buildingUse:kind,architecture:{roof:0x626e76}});
 }
 if(kind==='construction'){
 let stage=Math.abs(Math.floor(x+z))%3,hh=stage===0?1:stage===1?6:11,base=at(0,0);
 cityProp(w*.56,.36,d*.58,0x8c8d87,x,base+.18,z,'concrete');
 for(let side of [-1,1]){cityProp(w-2,1.8,.14,0x8d806b,x,at(0,side*(d/2-1))+.90,z+side*(d/2-1));cityProp(.14,1.8,d-2,0x8d806b,x+side*(w/2-1),at(side*(w/2-1),0)+.90,z);}
 if(stage>0){for(let xx of [-w*.24,0,w*.24])for(let zz of [-d*.24,d*.24])cityProp(.55,hh,.55,0x8b8e8d,x+xx,base+hh/2,z+zz,'concrete');for(let h=3;h<=hh;h+=3)cityProp(w*.54,.28,d*.54,0xaaa9a2,x,base+h,z,'concrete');}
 for(let j=0;j<3;j++)cityProp(3,.65,2.1,0xa58c62,x-w*.30+j*3.5,at(-w*.30+j*3.5,-d*.32)+.33,z-d*.32,'timber');
 if(stage===2){cityProp(.65,14,.65,0xd0a545,x+w*.32,base+7,z-d*.27);cityProp(w*.64,.46,.55,0xd0a545,x+w*.05,base+14,z-d*.27);}
 obs.push({x,z,w:w-1,d:d-1,baseY:base,height:Math.max(2,hh),color:'#9c9688',buildingUse:'construction'});
 }
 if(kind==='sport'){addUrbanPatch(x,z,w-9,d-9,0x577f67,'court');for(let side of [-1,1]){cityProp(w-10,.045,.16,0xecefe3,x,at(0,side*(d/2-6))+.02,z+side*(d/2-6));cityProp(.16,.045,d-12,0xecefe3,x+side*(w/2-5),at(side*(w/2-5),0)+.02,z);}cityProp(.16,.045,d-12,0xecefe3,x,at(0,0)+.02,z);}
}}
function connectBuildingFrontages(){for(let o of metropolisParcels){let {x,z,w,d,facing,frontRoad:e,metroZone:zone}=o;if(!e||zone==='mountain')continue;
 let nx=[0,1,0,-1][facing],nz=[1,0,-1,0][facing],half=nx?w/2:d/2,dx=e.q.x-e.p.x,dz=e.q.z-e.p.z,t=Math.max(0,Math.min(1,((x-e.p.x)*dx+(z-e.p.z)*dz)/(dx*dx+dz*dz||1))),ax=e.p.x+t*dx,az=e.p.z+t*dz,reach=Math.min(20,Math.hypot(ax-x,az-z)-e.w/2-half-9);
 if(reach<3)continue;let px=x+nx*(half+reach/2),pz=z+nz*(half+reach/2),pw=nx?reach:Math.min(w,zone==='downtown'||zone==='coastal'?w:5),pd=nz?reach:Math.min(d,zone==='downtown'||zone==='coastal'?d:5),rad=Math.hypot(pw,pd)/2;
 if(waterGap(px,pz)<rad+4||lotOccupied(px,pz,pw,pd)||obs.some(q=>q!==o&&Math.abs(px-q.x)<(pw+q.w)/2+1&&Math.abs(pz-q.z)<(pd+q.d)/2+1)||edges.some(q=>dist(px,pz,q).d<q.w/2+rad+3))continue;
 addUrbanPatch(px,pz,pw,pd,zone==='downtown'||zone==='coastal'?0xb6b7b2:0x929692,'frontage');
}}
populatePublicLots(); // No detached parking driveways or gray frontage strips.
 // Waterfront marinas: discover the real shoreline, place only over clear water and keep the navigation graph unchanged.
 const marinaRecords=[];
 function addMarina(x,z,dir){
  let end=x+dir*48,waterX=x+dir*25;if(waterGap(waterX,z)>-5||waterGap(end,z)>-12||edges.some(e=>dist(waterX,z,e).d<e.w/2+39))return false;
  let y=-.86;cityProp(58,.42,5,0x9b8c74,x+dir*24,y,z,'timber');
  for(let dz of [-15,15]){cityProp(4,.35,28,0x9b8c74,end,y,z+dz/2,'timber');cityProp(23,.35,3.4,0xa18e76,end-dir*10,y,z+dz,'timber');}
  for(let t=0;t<=48;t+=12){let px=x+dir*t;for(let dz of [-2,2])cityProp(.5,2.4,.5,0x686c66,px,y-.65,z+dz);}
  for(let j=0;j<4;j++){let px=x+dir*(12+j*10),pz=z+(j%2?9:-9);if(waterGap(px,pz)>-5)continue;
   // Original small cabin-boat hull model, in the harbor only.
   let g=new T.BufferGeometry(),v=[-2.1,0,-4.5,2.1,0,-4.5,2.2,0,2.2,0,.15,5.5,-2.2,0,2.2,-1.2,-.8,-3.4,1.2,-.8,-3.4,1.3,-.7,1.5,0,-.6,4,-1.3,-.7,1.5],idx=[0,1,2,0,2,4,4,2,3,0,5,6,0,6,1,1,6,7,1,7,2,2,7,8,2,8,3,3,8,9,3,9,4,4,9,5,4,5,0,5,9,7,5,7,6,9,8,7];g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();let boat=new T.Mesh(g,new T.MeshStandardMaterial({color:[0xf3f1e8,0xe2e5e7,0xd8dfdc,0xd4e1e8][j],roughness:.47,side:T.DoubleSide}));boat.position.set(px,-1.17,pz);scene.add(boat);cityProp(2.5,.95,3,0xdce3df,px,-.38,pz-.6,'plaster');cityProp(2.28,.48,.13,0x43677b,px,-.16,pz+.97,'glass');}
  marinaRecords.push({x,z,dir});urbanGroundPatches.push({x:x+dir*24,z,w:58,d:5,color:0x9b8c74,kind:'pier',points:[{x:x-dir*5,z:z-2.5},{x:x+dir*53,z:z-2.5},{x:x+dir*53,z:z+2.5},{x:x-dir*5,z:z+2.5}]});return true;
 }
 for(let [start,z,dir] of [[900,380,1],[850,680,1],[780,880,1],[1320,400,-1],[1410,760,-1],[-1510,-100,-1],[-1450,180,-1]]){
  let shore=null;for(let i=0;i<260;i+=4){let xx=start+dir*i;if(waterGap(xx,z)<=1&&waterGap(xx-dir*8,z)>0){shore=xx;break;}}
  if(shore!==null&&edges.every(e=>dist(shore,z,e).d>e.w/2+20)&&obs.every(o=>Math.abs(shore-o.x)>o.w/2+12||Math.abs(z-o.z)>o.d/2+12))addMarina(shore,z,dir);
 }
console.info('Urban public spaces',worldLots.length,'ground surfaces',urbanGroundPatches.length,'buildings',metropolisParcels.length);
function buildCloudKingdom(){
 const group=new T.Group();scene.add(group);
 const cx=3885,cz=950,w=930,d=1000;
 const top=new T.Mesh(new T.BoxGeometry(w,1.8,d),new T.MeshStandardMaterial({color:0xf1f5f9,roughness:.94}));top.position.set(cx,CLOUD_Y-1.08,cz);group.add(top);
 let puffs=[],rand=(i)=>{let n=Math.sin(i*78.233+12.9898)*43758.5453;return n-Math.floor(n);};
 for(let i=0;i<260;i++){let u=rand(i*3),v=rand(i*3+1),px=cx+(u-.5)*w,pz=cz+(v-.5)*d,sz=30+rand(i*3+2)*52;puffs.push([px,CLOUD_Y-22-rand(i+500)*39,pz,sz*1.7,sz*.48,sz*1.45]);}
 for(let i=0;i<124;i++){let t=i/124*4,side=Math.floor(t),u=t-side,px=side===0?CLOUD_MIN_X:side===2?CLOUD_MAX_X:CLOUD_MIN_X+u*w,pz=side===1?CLOUD_MIN_Z:side===3?CLOUD_MAX_Z:CLOUD_MIN_Z+u*d,sz=22+rand(i+900)*24;puffs.push([px,CLOUD_Y-11-sz*.35,pz,sz*1.25,sz*.55,sz*1.3]);}
 const puffGeo=new T.SphereGeometry(1,16,12),puffMat=new T.MeshStandardMaterial({color:0xffffff,roughness:1,envMapIntensity:.06}),clouds=new T.InstancedMesh(puffGeo,puffMat,puffs.length),o=new T.Object3D();
 puffs.forEach(([x,y,z,sx,sy,sz],i)=>{o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.set(0,i*2.39996,0);o.updateMatrix();clouds.setMatrixAt(i,o.matrix);clouds.setColorAt(i,new T.Color().setRGB(.84+rand(i)*.14,.88+rand(i+1)*.11,.94+rand(i+2)*.06));});clouds.computeBoundingSphere();group.add(clouds);
 const xs=[3520,3780,4040,4260],zs=[600,840,1080,1320];let n=0;
 for(let j=0;j<3;j++)for(let i=0;i<3;i++){let bx=(xs[i]+xs[i+1])/2,bz=(zs[j]+zs[j+1])/2;if(i===1&&j===1)continue;
  for(let dx of [-63,63])for(let dz of [-56,56]){
   let x=bx+dx,z=bz+dz,W=30+(n%3)*8,D=30+(n%4)*5,H=24+(n*17%49),wall=n%3===0?0xf3f2e8:0xe5edf4,glass=0x729fb9,facade=[];
   function B(w,h,d,c,ox,oy,oz,mat=''){queueBuildingBox(w,h,d,c,x+ox,CLOUD_Y+oy,z+oz,mat);facade.push([w,h,d,c,ox,oy,oz]);}
   B(W+8,1.3,D+8,0xe0e8ef,0,.65,0);B(W,H,D,wall,0,H/2+1,0,'concrete');B(W+1,1,D+1,0xf9fbff,0,H+1.2,0);
   for(let y=5;y<H-2;y+=4.2){B(W*.83,2.4,.22,glass,0,y,D/2+.15,'glass');B(W*.83,2.4,.22,glass,0,y,-D/2-.15,'glass');B(.22,2.4,D*.80,glass,W/2+.15,y,0,'glass');B(.22,2.4,D*.80,glass,-W/2-.15,y,0,'glass');}
   B(W*.53,3,D*.52,0xc8d7e3,0,H+2.9,0);obs.push({x,z,w:W+8,d:D+8,baseY:CLOUD_Y,height:H+5,color:'#e9f0f6',architecture:{roof:0xf8fbff,glass,trim:0xffffff,shape:'terrace'},facade});n++;
  }
 }
 const x=3910,z=960;box(146,.4,140,0xdde7ef,x,CLOUD_Y+.03,z,group);box(78,24,52,0xf7f1e3,x,CLOUD_Y+12,z,group);box(85,2.5,60,0xe6ca90,x,CLOUD_Y+25,z,group);
 let dome=new T.Mesh(new T.SphereGeometry(21,32,20,0,Math.PI*2,0,Math.PI/2),M(0xd6b36c));dome.position.set(x,CLOUD_Y+27,z);group.add(dome);
 for(let side of [-1,1]){let tower=x+side*47;cyl(10,38,0xf2f1e8,tower,CLOUD_Y+19,z,group);let cap=new T.Mesh(new T.ConeGeometry(12,13,24),M(0xd6b36c));cap.position.set(tower,CLOUD_Y+44,z);group.add(cap);}
 for(let i=0;i<7;i++)cyl(1.6,15,0xffffff,x-30+i*10,CLOUD_Y+7.5,z-28,group);
 obs.push({x,z,w:120,d:64,baseY:CLOUD_Y,height:52,color:'#f7f1e3',architecture:{roof:0xd6b36c,glass:0x729fb9,trim:0xffffff,shape:'terrace'}});
 for(let x of [CLOUD_MIN_X+10,CLOUD_MAX_X-10])for(let z=CLOUD_MIN_Z+10;z<CLOUD_MAX_Z;z+=40){if(x<CLOUD_MIN_X+20&&Math.abs(z-840)<55)continue;box(.65,1.6,39,0xd0dce8,x,CLOUD_Y+.8,z,group);}
 for(let z of [CLOUD_MIN_Z+10,CLOUD_MAX_Z-10])for(let x=CLOUD_MIN_X+10;x<CLOUD_MAX_X;x+=40)box(39,1.6,.65,0xd0dce8,x,CLOUD_Y+.8,z,group);
}
// No former cloud assets in the new realistic world.
let rng=812;function random(){rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng/4294967296;}
const trees=[], fields=[],stormTreeStates=new Map();
function roadClearance(e){return Math.max(e.w,...adj[e.a].map(k=>k.w),...adj[e.b].map(k=>k.w))/2+(e.auxiliary?LANE_WIDTH+6:e.ramp?LANE_WIDTH+5:e.busBay?17:e.taxiBay?13:e.parkingBay?12:5);}function clearLand(x,z,r){return ![...terminalRoundabouts.values()].some(q=>Math.hypot(x-q.p.x,z-q.p.z)<q.outer+r+5)&&!lotOccupied(x,z,r*2,r*2,1)&&!urbanGroundPatches.some(o=>Math.abs(x-o.x)<o.w/2+r&&Math.abs(z-o.z)<o.d/2+r)&&(!coastalWorldActive||waterGap(x,z)>r+17)&&lavaDistance(x,z)>r+4&&!inParking(x,z,r)&&!edges.some(e=>dist(x,z,e).d<roadClearance(e)+r+5)&&!obs.some(o=>Math.abs(x-o.x)<o.w/2+r&&Math.abs(z-o.z)<o.d/2+r);}
const trunkGeo=new T.CylinderGeometry(.45,.65,1,12),leafGeo=new T.IcosahedronGeometry(1,1),pineGeo=new T.ConeGeometry(1,1,13,3);
var metroCourse383=null;
const metroAcademies386=new Map();
function metroCourseInside383(px,pz,margin=0){let c=metroCourse383;return !!c&&Math.abs(px-c.x)<=c.w/2-margin&&Math.abs(pz-c.z)<=c.d/2-margin;}
function buildMetroCourse383(stage,kind='car'){
 const key=stage+':'+kind;if(metroAcademies386.has(key)){metroCourse383=metroAcademies386.get(key);metroCourse383.group.visible=true;return metroCourse383;}
 const sites=[[-3400,-1500],[-4550,-1500],[-3400,-350],[-4550,-350],[-3950,1000]],loc=sites[stage];
 const c=metroCourse383={stage,kind,x:loc[0],z:loc[1],y:4,w:900,d:660,roads:[],cones:[],bays:[],signals:[],actors:[],peds:[],hasRound:stage===1||stage===4};
 const group=c.group=new T.Group();group.position.set(c.x,c.y,c.z);scene.add(group);group.updateMatrixWorld(true);
 const B=(w,h,d,col,x,y,z)=>box(w,h,d,col,x,y,z,group);
 B(c.w,12,c.d,0x777d69,0,-6.24,0);B(c.w,.28,c.d,0x778965,0,-.14,0);
 const asphaltMat=roadTextureMaterial(0x42474d,asphaltGrain).clone(),walkMat=roadTextureMaterial(walk,walkGrain).clone();asphaltMat.side=walkMat.side=T.DoubleSide;
 function mesh(v,ix,mat){let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(v.flatMap((p,i)=>i%3===0?[p/8,v[i+2]/8]:[]),2));g.setIndex(ix);g.computeVertexNormals();let m=new T.Mesh(g,mat);group.add(m);return m;}
 function strip(points,width,y,mat){let v=[],ix=[];for(let i=0;i<points.length;i++){let p=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;for(let side of [-1,1])v.push(p[0]-dz/l*width/2*side,y,p[1]+dx/l*width/2*side);if(i){let k=i*2;ix.push(k-2,k,k-1,k-1,k,k+1);}}return mesh(v,ix,mat);}
 function curbPath(points,outer){for(let j=1;j<points.length;j++){let a=points[j-1],b=points[j],A=outer[j-1],B=outer[j];let poly=[a,b,B,A];(c.walkPolys??=[]).push(poly);mesh(poly.flatMap(p=>[p[0],.21,p[1]]),[0,2,1,0,3,2],walkMat);mesh([a,b,b,a].flatMap((p,k)=>[p[0],k<2?.018:.21,p[1]]),[0,1,2,0,2,3],new T.MeshBasicMaterial({color:0xb7b5ac,side:T.DoubleSide}));}}
 const lineMat=new T.MeshBasicMaterial({color:white,side:T.DoubleSide});
 function stripe(a,b,w=.20,col=white,level=.045){(c.markings??=[]).push({a,b,w,col});strip([a,b],w,level,col===white?lineMat:new T.MeshBasicMaterial({color:col,side:T.DoubleSide}));}
 function disk(x,z,r,y,mat){let m=new T.Mesh(new T.CircleGeometry(r,64),mat);m.rotation.x=-Math.PI/2;m.position.set(x,y,z);group.add(m);return m;}
 function road(points,w=(stage===1||stage===2||stage===4?28:20),mark=true){strip(points,w,.018,asphaltMat);for(let i=1;i<points.length;i++)c.roads.push({a:points[i-1],b:points[i],w,lanes:mark?(w>=27?2:1):0});if(!mark)return;for(let i=1;i<points.length;i++){let a=points[i-1],b=points[i],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),nx=-dz/l,nz=dx/l;if(l<.1)continue;
 for(let side of [-1,1]){let o=side*(w/2-.45),cuts=[0,l];for(let t=4;t<l;t+=4)cuts.push(t);if(stage===3&&Math.abs(dx)>.1)for(let xx of [140-c.parkHalf-26,140+c.parkHalf+26]){let t=(xx-a[0])*l/dx;if(t>0&&t<l)cuts.push(t);}if(c.hasRound){for(let q of [-124,-16])if(Math.abs(dx)>.1){let t=(q-a[0])*l/dx;if(t>0&&t<l)cuts.push(t);}for(let q of [-54,54])if(Math.abs(dz)>.1){let t=(q-a[1])*l/dz;if(t>0&&t<l)cuts.push(t);}}cuts.sort((a,b)=>a-b);for(let j=1;j<cuts.length;j++){let t=cuts[j-1],u=cuts[j];if(u-t<.0001)continue;let m=(t+u)/2,px=a[0]+dx*m/l+nx*side*(w/2+1.5),pz=a[1]+dz*m/l+nz*side*(w/2+1.5);if(c.junction&&Math.abs(a[0]+dx*m/l-155)<25&&Math.abs(a[1]+dz*m/l)<25||c.hasRound&&Math.max(Math.abs(a[0]+dx*m/l+70),Math.abs(a[1]+dz*m/l))<54||stage===3&&Math.abs(px-140)<c.parkHalf+26&&pz>-170&&pz<-160||stage===4&&[245,390,...(kind==='bus'?[315]:[])].some(q=>Math.abs(px-q)<(kind==='car'?27:32)&&pz>10&&pz<22))continue;stripe([a[0]+dx*t/l+nx*o,a[1]+dz*t/l+nz*o],[a[0]+dx*u/l+nx*o,a[1]+dz*u/l+nz*o],.23);let E=t=>[a[0]+dx*t/l+nx*side*w/2,a[1]+dz*t/l+nz*side*w/2],O=t=>[a[0]+dx*t/l+nx*side*(w/2+3),a[1]+dz*t/l+nz*side*(w/2+3)];curbPath([E(t),E(u)],[O(t),O(u)]);}}
 for(let t=4.5;t<l-4;t+=9){let px=a[0]+dx*t/l,pz=a[1]+dz*t/l;if(c.junction&&Math.abs(px-c.junction[0])<26&&Math.abs(pz-c.junction[1])<26||c.hasRound&&Math.hypot(px-c.round.x,pz-c.round.z)<43)continue;let ex=a[0]+dx*Math.min(l,t+4.5)/l,ez=a[1]+dz*Math.min(l,t+4)/l;stripe([px,pz],[ex,ez],.25);if(w>=27){for(let side of [-1,1]){let off=side*w/4;stripe([px+nx*off,pz+nz*off],[ex+nx*off,ez+nz*off],.27);}}}
 }}
 function sign(text,px,pz,angle=0,width=12){let cv=document.createElement('canvas');cv.width=512;cv.height=128;let q=cv.getContext('2d');q.fillStyle='#17384c';q.fillRect(0,0,512,128);q.strokeStyle='#d6e1e5';q.lineWidth=5;q.strokeRect(6,6,500,116);q.fillStyle='#fff';q.textAlign='center';q.font='bold 37px Arial';q.fillText(text,256,78,480);let tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;let g=new T.Group();g.position.set(px,0,pz);g.rotation.y=angle;group.add(g);cyl(.12,4,0x69747b,0,2,0,g);let m=new T.Mesh(new T.BoxGeometry(width,width/4,.15),new T.MeshBasicMaterial({map:tex}));m.position.y=4.7;g.add(m);}
 function light(px,pz,angle=0){let g=new T.Group();group.add(g);g.position.set(px,0,pz);g.rotation.y=angle;cyl(.15,7.5,0x65717a,0,3.75,0,g);box(2.5,.18,.24,0x65717a,1.1,7.4,0,g);box(.95,.16,.46,0xe9e4c4,2.1,7.32,0,g);}
 c.round={x:-70,z:0,r:30,w:20};c.junction=(stage===2||stage===4)?[155,0]:null;
 if(stage===0){c.slalom=metroSlalom388(kind);
 let curve=new T.CatmullRomCurve3(c.slalom.map(p=>new T.Vector3(p[0],0,p[1])),false,'centripetal');let pts=curve.getPoints(96).map(p=>[p.x,p.z]);road(pts,kind==='car'?19:kind==='truck'?24:28,false);for(let i=0;i<pts.length;i+=3){let p=pts[i],q=pts[Math.min(i+1,pts.length-1)],a=pts[Math.max(0,i-1)],dx=q[0]-a[0],dz=q[1]-a[1],l=Math.hypot(dx,dz)||1;for(let side of [-1,1]){let gap=kind==='car'?8.5:kind==='truck'?11:13;let cx=p[0]-dz/l*side*gap,cz=p[1]+dx/l*side*gap;c.cones.push([cx,cz]);let g=makeIncidentCone(group);g.position.set(cx,.04,cz);}}
 for(let i=0;i<8;i++)stripe([-335+i*2.5,244],[-335+i*2.5,247],2.4,i%2?0x292e32:white);sign('01  •  SLALOM',-340,265);for(let z=60;z<270;z+=45)light(-347,z);
 }
 if(c.hasRound){let rad=30,ring=new T.Mesh(new T.RingGeometry(20,40,96),asphaltMat);ring.rotation.x=-Math.PI/2;ring.position.set(-70,.024,0);group.add(ring);disk(-70,0,19.9,.18,walkMat);disk(-70,0,18.6,.22,M(0x69874f));for(let j=0;j<96;j++){let a=j*Math.PI*2/96,b=(j+1)*Math.PI*2/96,pt=(r,t)=>[-70+r*Math.cos(t),r*Math.sin(t)];stripe(pt(20.3,a),pt(20.3,b),.25);let mouth=Math.min(Math.abs(Math.sin((a+b)/2)),Math.abs(Math.cos((a+b)/2)))<.39;if(j%4<2)stripe(pt(30,a),pt(30,b),.20);}
 road([[-70,36],[-70,270]]);road([[-70,-36],[-70,-135]]);road([[-210,0],[-106,0]]);road([[-34,0],[stage===4?425:85,0]]);for(let sx of [-1,1])for(let sz of [-1,1]){
  // Tangent fillets: the same boundary defines both the asphalt apron and curb.
  const R=40,f=10,C=24,D=Math.sqrt((R+f)**2-C*C),ang=Math.atan2(D,C),p=[],o=[];
  const push=(a,b,nx,nz)=>{p.push([-70+sx*a,sz*b]);o.push([-70+sx*(a+nx*3),sz*(b+nz*3)]);};
  push(14,54,1,0);push(14,D,1,0);
  for(let j=1;j<=16;j++){let a=Math.PI+(ang)*j/16;push(C+f*Math.cos(a),D+f*Math.sin(a),-Math.cos(a),-Math.sin(a));}
  for(let j=1;j<=24;j++){let a=ang+(Math.PI/2-2*ang)*j/24;push(R*Math.cos(a),R*Math.sin(a),Math.cos(a),Math.sin(a));}
  for(let j=15;j>=0;j--){let a=Math.PI+ang*j/16;push(D+f*Math.sin(a),C+f*Math.cos(a),-Math.sin(a),-Math.cos(a));}
  push(54,14,0,1);
  let poly=[...p,[-70+sx*52,sz*9],[-70+sx*29,sz*21],[-70+sx*21,sz*29],[-70+sx*9,sz*52]];
  let ix=T.ShapeUtils.triangulateShape(poly.map(q=>new T.Vector2(...q)),[]).flat();mesh(poly.flatMap(q=>[q[0],.028,q[1]]),ix,asphaltMat);(c.corners??=[]).push(poly);curbPath(p,o);
  for(let j=1;j<p.length;j++)stripe(p[j-1].map((x,k)=>x+(o[j-1][k]-x)*-.13),p[j].map((x,k)=>x+(o[j][k]-x)*-.13),.22);
 }sign('01  •  ROUNDABOUT',-86,248);for(let [px,pz] of [[-83,70],[-57,-70],[-140,-13],[-5,13]])light(px,pz);
 }
 if(c.junction){if(stage===2)road([[-65,0],[425,0]]);road([[155,-135],[155,270]]);disk(155,0,14,.028,asphaltMat);for(let sx of [-1,1])for(let sz of [-1,1]){let edge=[];for(let j=0;j<=24;j++){let ang=j*Math.PI/48;edge.push([155+sx*(25-11*Math.cos(ang)),sz*(25-11*Math.sin(ang))]);}let poly=[[155+sx*14,sz*14],...edge];mesh(poly.flatMap(p=>[p[0],.028,p[1]]),T.ShapeUtils.triangulateShape(poly.map(p=>new T.Vector2(...p)),[]).flat(),asphaltMat);let sv=[],si=[];for(let j=0;j<edge.length;j++){let p=edge[j],ang=j*Math.PI/48;sv.push(p[0],.19,p[1],p[0]+sx*3*Math.cos(ang),.19,p[1]+sz*3*Math.sin(ang));if(j){let k=j*2;si.push(k-2,k,k-1,k-1,k,k+1);}}mesh(sv,si,walkMat);strip(edge,.24,.23,M(0xb7b5ac));(c.corners??=[]).push(poly);}
 for(let i=-6;i<=6;i++){stripe([155+i*2,22],[155+i*2,26],1.15);stripe([155+i*2,-26],[155+i*2,-22],1.15);stripe([129,i*2],[133,i*2],1.15);stripe([177,i*2],[181,i*2],1.15);}for(let side of [-1,1]){stripe([155,side*30],[155+side*13.5,side*30],.38);stripe([155+side*30,0],[155+side*30,-side*13.5],.38);}for(let [xx,zz,ang] of [[158.5,42,Math.PI],[165.5,42,Math.PI],[151.5,-42,0],[144.5,-42,0],[110,3.5,Math.PI/2],[110,10.5,Math.PI/2],[200,-3.5,-Math.PI/2],[200,-10.5,-Math.PI/2]]){parkingArrow(c.x+xx,c.y+.07,c.z+zz,ang);group.attach(scene.children.at(-1));}
 for(let [px,pz,angle] of [[171,30,0],[139,-30,Math.PI],[125,16,-Math.PI/2],[185,-16,Math.PI/2]]){let pole=new T.Group();pole.position.set(c.x+px,c.y,c.z+pz);pole.rotation.y=angle;scene.add(pole);pole.updateMatrixWorld(true);signalPole(pole,0,2.96,0,.15,5.92,0x7d8990);signalBox(pole,0,.19,0,.68,.30,.68,0x959b9b);let bulbs=signalColors.map(col=>({c:col,m:new T.MeshBasicMaterial({color:0x363c40,map:signalLedTexture,toneMapped:false,side:T.FrontSide})}));makeSignalHousing(pole,0,5.05,0,bulbs);group.attach(pole);c.signals.push({x:px,z:pz,lights:bulbs.map(b=>({material:b.m})),axis:Math.abs(angle)<.1||angle===Math.PI?'z':'x'});}
 let hardwareFrom=signalHardwareMeshes.length;finishSignalHardware();for(let m of signalHardwareMeshes.slice(hardwareFrom))group.attach(m);sign('02  •  TRAFFIC SIGNALS',170,245);for(let [px,pz] of [[170,55],[140,-55],[100,-15],[210,15]])light(px,pz);
 }
 function bay(px,pz){
 let w=kind==='car'?24:32,d=9,half=w/2,edge=pz-d/2,extra=stage===3?14:0,plateau=half+extra,exit=plateau+12;
 c.bays.push({x:px,z:pz,w,d});let path=[],outer=[];
 for(let j=0;j<=48;j++){let xx=px-exit+2*exit*j/48,dist=Math.max(0,Math.abs(xx-px)-plateau),t=Math.max(0,1-dist/12),z=edge+d*t*t*(3-2*t);path.push([xx,z]);outer.push([xx,z+3]);}
 let poly=[[px-exit,edge-.2],...path,[px+exit,edge-.2]];let ix=T.ShapeUtils.triangulateShape(poly.map(q=>new T.Vector2(...q)),[]).flat();mesh(poly.flatMap(p=>[p[0],.028,p[1]]),ix,asphaltMat);(c.bayPolys??=[]).push(poly);curbPath(path,outer);
 for(let j=1;j<path.length;j++)stripe([path[j-1][0],path[j-1][1]-.28],[path[j][0],path[j][1]-.28],.22);
 for(let dx of [...new Set([-plateau,-half,half,plateau])])stripe([px+dx,edge+.25],[px+dx,edge+d-.35],.20);
 for(let j=0;j<Math.ceil(plateau*2/4);j++){let p=px-plateau+j*4;stripe([p,edge+.22],[Math.min(px+plateau,p+2),edge+.22],.20);}
 }
 if(stage===3){
  c.parkHalf=kind==='car'?12:16;
  // Define the road edge and the tapered parking bay before constructing the road.
  road([[-155,-180],[205,-180]],20);bay(140,-165.5);
  sign('03  •  STREET PARKING',-125,-197,-Math.PI/2);for(let px=-140;px<210;px+=50)light(px,-195);for(let px of [140-c.parkHalf-7,140+c.parkHalf+7]){let g=trafficCar(441+Math.round(px),'car');g.position.set(px,.15,-165.5);g.rotation.y=-Math.PI/2;group.add(g);c.parked??=[];c.parked.push(g);}
  
 }
 if(stage===4){bay(245,19);bay(390,19);if(kind==='bus'){bay(315,19);sign('BUS STOP 02',315,29);}sign(kind==='truck'?'CARGO LOADING':kind==='bus'?'BUS STOP 01':'PICK UP',245,29);sign(kind==='truck'?'DELIVERY DEPOT':kind==='bus'?'BUS TERMINAL':'DROP OFF',390,29);if(kind==='truck')for(let px of [245,390])for(let j=0;j<4;j++)B(2.5,2,2.5,0xa08b65,px-6+j*4,1,27);for(let px of [245,390,...(kind==='bus'?[315]:[])]){let sh=transitStops.find(b=>b.shelter)?.shelter;if(sh&&kind!=='truck'){let g=sh.clone(true);g.position.set(px,.22,28);g.rotation.set(0,0,0);g.visible=true;group.add(g);}else{for(let dx of [-5,5])B(.2,3,.2,0x617780,px+dx,1.5,28);B(12,.2,3,0x617780,px,3.15,28);}light(px+20,28);}}
 // Use the existing natural-tree meshes and street furniture, placed outside every road.
 for(let i=0;i<38;i++){let px=-410+(i*137%820),pz=-285+(i*199%570);if(metroCourseRoad385(px,pz,16)||c.hasRound&&Math.hypot(px+70,pz)<58||c.bays.some(b=>Math.hypot(px-b.x,pz-b.z)<35))continue;let t=treeData[(i*13)%treeData.length],part=t?.parts?.[0];if(part){(c.mapTrees??=[]).push([px,pz]);let g=new T.Mesh(part.mesh.geometry,part.mesh.material);g.position.set(px,.03,pz);g.rotation.y=i*2.4;g.scale.setScalar(t.h*.8);group.add(g);}if(i%5===0){let g=new T.Group();g.position.set(px,0,pz);group.add(g);metroStreetProp364(g,20+i%5);}}
 for(let side of [-1,1]){for(let px=-430;px<=430;px+=20){B(.18,2,.18,0x606b70,px,1,side*315);if(px<430)B(20,.10,.10,0x606b70,px+10,1.65,side*315);}}
 let labels=['CONE CONTROL','ROUNDABOUT','SIGNAL & CROSSING','STREET PARKING',kind==='truck'?'CARGO DELIVERY':kind==='bus'?'BUS LINE':'PASSENGER SERVICE'];if(stage===1){let z0=kind==='car'?238:258;stripe([-84,z0],[-56,z0],.9,0xf2c964,.06);stripe([-84,z0+1.25],[-56,z0+1.25],.9,0xf2c964,.06);}else if(stage===2){let z0=kind==='car'?238:258;stripe([141,z0],[169,z0],.9,0xf2c964,.06);stripe([141,z0+1.25],[169,z0+1.25],.9,0xf2c964,.06);}else if(stage===3){stripe([-145,-190],[-145,-170],.9,0xf2c964,.06);stripe([-143.75,-190],[-143.75,-170],.9,0xf2c964,.06);}sign('METRO ACADEMY  /  '+stage,0,300,0,32);sign(labels[stage],0,286,0,24);
 c.guides=new T.Group();group.add(c.guides);metroAcademies386.set(key,c);return c;
}
await boot('Creating scenery…');
const treeData=[],treeQuota381=Array(8).fill(0),metroSeasonTrees403=[],metroSeasonFlowers403=[];
for(let i=0;i<15500&&treeData.length<800;i++){
 let tx=miamiTerrainData536?-4350+metroHash(i,381)*8700:-2420+metroHash(i,381)*4840,tz=miamiTerrainData536?-3800+metroHash(i,1381)*7600:-1920+metroHash(i,1381)*3840,zone=metroZone(tx,tz),height=skiMeshHeight(tx,tz)-.18;
 if(height>175||height<-.4||!miamiTerrainData536&&(desertBlend(tx,tz)>.55||skiPisteDistance(tx,tz)<8)||ringSet.size&&Math.hypot(tx-40,tz-40)<65)continue;
 let preferred=miamiTerrainData536?(zone==='coastal'?[5,5,6,0]:zone==='wetland'?[7,0,1]:[5,0,1,6,7]):zone==='mountain'?[3,4,2]:zone==='coastal'||zone==='island'?[5,6,0]:zone==='wetland'?[7,0,1]:[0,1,2,3,4,5,6,7];
 let allowed=miamiTerrainData536?[0,1,5,6,7]:Array.from({length:8},(_,k)=>k);let order=[...new Set([...preferred,...allowed])].filter(k=>allowed.includes(k)).sort((a,b)=>treeQuota381[a]-treeQuota381[b]-(preferred.includes(a)?9:0)+(preferred.includes(b)?9:0));
 let variant=order.find(k=>treeQuota381[k]<(miamiTerrainData536?(k===5?320:175):100));if(variant===undefined)break;
 if((zone==='downtown'||zone==='industrial')&&metroHash(i,88)<.78)continue;
 if(metroCourseInside383(tx,tz,-9)||!clearLand(tx,tz,6)||treeData.some(t=>Math.hypot(t.x-tx,t.z-tz)<12))continue;
 let h=[13,11,15,17,16,13,9,12][variant]*(.78+.45*metroHash(i,91)),tree={x:tx,z:tz,h,variant,pine:variant===2||variant===3||variant===4,palm:variant===5,index:trees.length,base:height,parts:[]};
 treeQuota381[variant]++;treeData.push(tree);trees.push(tree);
 if(i%600===0)await boot('Planting trees…');
}
if(miamiTerrainData536){let planted=0;for(let j=0;j<edges.length&&planted<650;j+=2){let e=edges[j];if(e.high||e.ramp||e.bridge||e.dirt||e.parking||e.cloudRoad||e.len<65)continue;let dx=e.q.x-e.p.x,dz=e.q.z-e.p.z,len=Math.hypot(dx,dz)||1;if(len<65)continue;for(let k=1;k<Math.floor(len/48)&&planted<650;k++){let t=k*48/len;for(let side of [-1,1]){let offset=side*(e.w/2+6.5),tx=e.p.x+dx*t-dz/len*offset,tz=e.p.z+dz*t+dx/len*offset,zone=metroZone(tx,tz);if(!['coastal','downtown','luxury'].includes(zone)||Math.abs(tx)>4450||Math.abs(tz)>3950||waterGap(tx,tz)<14||!clearLand(tx,tz,3.5)||treeData.some(q=>Math.hypot(q.x-tx,q.z-tz)<12))continue;let base=skiMeshHeight(tx,tz)-.18;if(base<-.4||base>28)continue;let h=9+metroHash(j,k*7+side)*5,tree={x:tx,z:tz,h,variant:5,pine:false,palm:true,index:trees.length,base,parts:[]};treeData.push(tree);trees.push(tree);planted++;}}if(j%120===0)await boot('Planting Miami streets…');}window.metroMiamiStreetPalms544=planted;}
if(metroNature435){let sites=[...metroNature435.lakes.map(q=>({x:q.x,z:q.z,r:q.bound+120,kind:'lake'})),...metroNature435.ranges.map(q=>({x:q.x,z:q.z,r:330,kind:'hill'}))];let planted=0;for(let k=0;k<sites.length;k++){let q=sites[k],count=0;for(let i=0;i<170&&count<32&&planted<330;i++){let a=metroHash(i,k+435)*Math.PI*2,r=q.r*Math.sqrt(metroHash(i,k+1435)),tx=q.x+Math.cos(a)*r,tz=q.z+Math.sin(a)*r,base=skiMeshHeight(tx,tz)-.2;if(base<.1||base>200||metroJungle420(tx,tz)||waterGap(tx,tz)<18||!clearLand(tx,tz,5)||treeData.some(t=>Math.hypot(tx-t.x,tz-t.z)<13))continue;let variant=q.kind==='hill'?[2,3,4,0][i%4]:[0,1,5,7][i%4],h=9+metroHash(i,k+93)*9,tree={x:tx,z:tz,h,variant,pine:[2,3,4].includes(variant),palm:variant===5,index:trees.length,base,parts:[]};treeData.push(tree);trees.push(tree);planted++;count++;}await boot('Planting regional landscapes…');}window.metroNature435.trees=planted;}
function buildTreeModels(){
 const palette=[0x416c36,0x638e42,0x41694a,0x325d37,0x4b7240,0x458849,0x84936a,0x638b43];
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.94,side:T.DoubleSide});
 const models=[],o=new T.Object3D();
 for(let id=0;id<8;id++){
 let pos=[],norm=[],col=[],leafFlags=[],leafNumber=0,activeLeaf=0,seed=383+id*773;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const bark=new T.Color(id===6?0x817668:id===5?0x9b8769:0x65513c),leafColor=new T.Color(palette[id]);
 function tri(a,b,c,color){let n=b.clone().sub(a).cross(c.clone().sub(a)).normalize();for(let v of [a,b,c]){pos.push(v.x,v.y,v.z);norm.push(n.x,n.y,n.z);col.push(color.r,color.g,color.b);leafFlags.push(activeLeaf);}}
 function twig(a,b,r0,r1){let d=b.clone().sub(a).normalize(),u=new T.Vector3(1,0,0);if(Math.abs(d.dot(u))>.9)u.set(0,0,1);u.cross(d).normalize();let v=d.clone().cross(u).normalize();for(let j=0;j<8;j++){let th=j*Math.PI/4,th2=(j+1)*Math.PI/4,U=u.clone().multiplyScalar(Math.cos(th)).addScaledVector(v,Math.sin(th)),V=u.clone().multiplyScalar(Math.cos(th2)).addScaledVector(v,Math.sin(th2)),A=a.clone().addScaledVector(U,r0),B=a.clone().addScaledVector(V,r0),C=b.clone().addScaledVector(U,r1),D=b.clone().addScaledVector(V,r1),color=bark.clone().multiplyScalar(.76+.38*rnd());tri(A,B,C,color);tri(B,D,C,color);}}
 function leaf(p,size,angle,stretch=1){activeLeaf=++leafNumber;let a=new T.Vector3(Math.cos(angle),.18*(rnd()-.5),Math.sin(angle)).normalize(),b=new T.Vector3(-Math.sin(angle)*.4,.8+rnd()*.25,Math.cos(angle)*.4).normalize(),tip=p.clone().addScaledVector(a,size*stretch),base=p.clone().addScaledVector(a,-size*.55),l=p.clone().addScaledVector(b,size*.44),r=p.clone().addScaledVector(b,-size*.44),mid=p.clone().addScaledVector(new T.Vector3(0,1,0),size*.10),color=leafColor.clone().multiplyScalar(.68+rnd()*.67);tri(base,l,mid,color);tri(l,tip,mid,color);tri(tip,r,mid,color);tri(r,base,mid,color);activeLeaf=0;}
 function cluster(p,rx,ry,rz,count,size){for(let j=0;j<count;j++){let th=rnd()*6.283,u=rnd()*2-1,r=Math.cbrt(rnd()),v=Math.sqrt(1-u*u),q=p.clone().add(new T.Vector3(Math.cos(th)*v*r*rx,u*r*ry,Math.sin(th)*v*r*rz));leaf(q,size*(.65+rnd()*.7),rnd()*6.283,id===3||id===4?2.1:id===6?1.8:1.0);}}
 let top=id===5?.86:id===6?.65:.98,root=new T.Vector3(0,-.025,0),prev=root;
 for(let j=1;j<=7;j++){let f=j/7,q=new T.Vector3(Math.sin(f*4+id)*.035*f,top*f,Math.cos(f*3+id)*.025*f);twig(prev,q,.036*(1-(j-1)/8),.036*(1-j/8));prev=q;}
 if(id===5){for(let k=0;k<11;k++){let a=k*6.283/11+rnd()*.2,prev=new T.Vector3(0,.85,0);for(let j=1;j<=12;j++){let f=j/12,p=new T.Vector3(Math.cos(a)*f*.43,.85+.18*Math.sin(f*Math.PI)-.23*f*f,Math.sin(a)*f*.43);twig(prev,p,.007*(1-f)+.0015,.003);for(let side of [-1,1]){let u=new T.Vector3(-Math.sin(a)*side,0,Math.cos(a)*side),v=p.clone().addScaledVector(u,.10*Math.sin(f*Math.PI)+.015).add(new T.Vector3(Math.cos(a)*.035,-.035,Math.sin(a)*.035));let c=leafColor.clone().multiplyScalar(.75+rnd()*.45);tri(prev,p,v,c);tri(p,v.clone().addScaledVector(u,.025),v,c);}prev=p;}}}
 else if(id===2||id===3||id===4){let narrow=id===2?.12:id===3?.27:.34;for(let k=0;k<9;k++){let f=k/9,y=.25+f*.68,rad=narrow*(1-f*.84);for(let j=0;j<5;j++){let a=j*6.283/5+k*2.399+rnd()*.25,p=new T.Vector3(Math.cos(a)*rad,y+.045,Math.sin(a)*rad),base=new T.Vector3(0,y,0);twig(base,p,.012*(1-f)+.002,.002);for(let q=1;q<=3;q++){let at=base.clone().lerp(p,q/3);cluster(at,rad*.32+.018,.052,rad*.30+.018,17,.025);}}}cluster(new T.Vector3(0,.95,0),.065,.09,.065,70,.024);}
 else {let n=id===7?14:id===6?10:12,rad=id===1?.32:id===6?.36:id===7?.30:.38;for(let j=0;j<n;j++){let a=j*2.39996+rnd()*.25,by=.26+(j%4)*.095,yy=id===6?.55+rnd()*.19:.55+rnd()*.34,rr=rad*(.42+rnd()*.60),b=new T.Vector3(Math.cos(a)*rr*.52,by+.16,Math.sin(a)*rr*.52),c=new T.Vector3(Math.cos(a)*rr,yy,Math.sin(a)*rr);twig(new T.Vector3(0,by,0),b,.018,.010);twig(b,c,.010,.004);for(let k=0;k<4;k++){let th=a+(k-1.5)*.62,p=c.clone().add(new T.Vector3(Math.cos(th)*(.07+rnd()*.06),id===7?-.12-rnd()*.10:.035+rnd()*.08,Math.sin(th)*(.07+rnd()*.06)));twig(c,p,.004,.0017);cluster(p,id===7?.075:.11,id===7?.14:id===6?.065:.105,.095,48,id===6?.023:.037);}}cluster(new T.Vector3(0,.80,0),rad*.48,.16,rad*.48,180,.037);}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(norm,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeBoundingSphere();models.push(g);metroSeasonTrees403.push({id,g,positions:new Float32Array(pos),colors:new Float32Array(col),flags:new Uint32Array(leafFlags)});
 }
 const groups=new Map();for(let t of treeData){let key=t.variant+':'+Math.floor(t.x/340)+':'+Math.floor(t.z/340);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(t);}
 for(let items of groups.values()){let mesh=new T.InstancedMesh(models[items[0].variant],mat,items.length);mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);for(let [index,t] of items.entries()){o.position.set(t.x,t.base,t.z);o.rotation.set(0,metroHash(t.x,t.z)*6.283,0);let wide=.87+metroHash(t.z,t.x)*.25;o.scale.set(t.h*wide,t.h,t.h*wide);o.updateMatrix();let matrix=o.matrix.clone();mesh.setMatrixAt(index,matrix);t.parts.push({mesh,index,matrix});}mesh.computeBoundingSphere();mesh.matrixAutoUpdate=false;treeCullMeshes.push(mesh);scene.add(mesh);}
 console.info('Biscayne Shift natural tree counts',treeQuota381);
}
buildTreeModels();
// Native flower beds in clear terrain; batches stay out of roads and collisions.
{let groups=new Map();for(let t of treeData){if(t.pine||t.palm||desertBlend(t.x,t.z)>.32)continue;for(let j=0;j<3;j++){let a=metroHash(t.index,j+403)*Math.PI*2,r=3+metroHash(t.index,j+404)*5,xx=t.x+Math.cos(a)*r,zz=t.z+Math.sin(a)*r;if(!clearLand(xx,zz,.9))continue;let key=Math.floor(xx/350)+':'+Math.floor(zz/350);if(!groups.has(key))groups.set(key,[]);groups.get(key).push({xx,zz,j});}}let geo=new T.IcosahedronGeometry(.32,0),mat=new T.MeshStandardMaterial({color:0xffffff,roughness:.88}),o=new T.Object3D();for(let rows of groups.values()){let m=new T.InstancedMesh(geo,mat,rows.length);for(let i=0;i<rows.length;i++){let q=rows[i];o.position.set(q.xx,terrainMeshHeight(q.xx,q.zz)+.23,q.zz);o.rotation.set(.2,metroHash(i,403)*6.28,0);o.scale.set(1,.45,1);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,new T.Color([0xffe3b0,0xf195b7,0xf7f1e2,0xc4a1e5][i%4]));}m.computeBoundingSphere();scene.add(m);metroSeasonFlowers403.push({mesh:m,total:rows.length});}}
 // Fine wetland reed clusters, native shrubs and exposed rock. Small instances only; no extra road obstructions.
 {let reeds=[],rocks=[],o=new T.Object3D();for(let i=0;i<4200;i++){let xx=miamiTerrainData536?-4500+metroHash(i,404)*2800:-1700+metroHash(i,404)*2500,zz=miamiTerrainData536?-3900+metroHash(i,504)*7800:-1450+metroHash(i,504)*2650,zone=metroZone(xx,zz),gap=waterGap(xx,zz);if(!clearLand(xx,zz,1.5))continue;
 if(zone==='wetland'&&gap<110)reeds.push([xx,zz,.5+metroHash(i,93)*1.3]);else if(!miamiTerrainData536&&zone==='mountain'&&metroHash(i,94)<.27)rocks.push([xx,zz,.7+metroHash(i,95)*2.8]);}
 function scatter(rows,g,c,rock){if(!rows.length)return;let m=new T.InstancedMesh(g,M(c),rows.length);for(let i=0;i<rows.length;i++){let [x,z,r]=rows[i];o.position.set(x,terrainMeshHeight(x,z)+r*(rock?.28:.46),z);o.rotation.set(rock?.19*Math.sin(i):.07,2.399*i,rock?.24:0);o.scale.set(r*(rock?1:.42),r*(rock?.65:1.8),r*(rock?.82:.42));o.updateMatrix();m.setMatrixAt(i,o.matrix);}m.computeBoundingSphere();scene.add(m);}
 scatter(reeds,new T.ConeGeometry(1,1,5),0x899557,false);scatter(rocks,new T.IcosahedronGeometry(1,0),0x8c8f83,true);}
 // Decorative, non-solid ground cover is batched and kept away from road surfaces.
