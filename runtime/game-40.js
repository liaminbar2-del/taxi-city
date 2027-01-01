// v609: refined cockpit fit for the player taxi and shared traffic vehicle models.
const cockpitNavCanvas609=document.createElement('canvas');
cockpitNavCanvas609.width=512;cockpitNavCanvas609.height=288;
const cockpitNavCtx609=cockpitNavCanvas609.getContext('2d');
cockpitNavCtx609.fillStyle='#111c24';cockpitNavCtx609.fillRect(0,0,512,288);
cockpitNavCtx609.strokeStyle='#354650';cockpitNavCtx609.lineWidth=10;
for(let y of [38,88,144,202,254]){cockpitNavCtx609.beginPath();cockpitNavCtx609.moveTo(0,y);cockpitNavCtx609.lineTo(512,y+(y%3-1)*13);cockpitNavCtx609.stroke();}
for(let x of [42,112,184,258,330,408,476]){cockpitNavCtx609.beginPath();cockpitNavCtx609.moveTo(x,0);cockpitNavCtx609.lineTo(x+(x%2?18:-12),288);cockpitNavCtx609.stroke();}
cockpitNavCtx609.strokeStyle='#49d3bd';cockpitNavCtx609.lineWidth=8;cockpitNavCtx609.lineCap='round';cockpitNavCtx609.beginPath();cockpitNavCtx609.moveTo(72,238);cockpitNavCtx609.bezierCurveTo(116,218,151,176,206,173);cockpitNavCtx609.bezierCurveTo(253,170,271,123,321,117);cockpitNavCtx609.bezierCurveTo(366,112,389,63,443,46);cockpitNavCtx609.stroke();
cockpitNavCtx609.fillStyle='#e9f6f5';cockpitNavCtx609.font='bold 24px Arial';cockpitNavCtx609.fillText('MAP',18,28);
cockpitNavCtx609.fillStyle='#91a9b4';cockpitNavCtx609.font='16px Arial';cockpitNavCtx609.fillText('MIAMI  ·  NAVIGATION',88,28);
cockpitNavCtx609.fillStyle='#ffc95b';cockpitNavCtx609.beginPath();cockpitNavCtx609.arc(443,46,11,0,Math.PI*2);cockpitNavCtx609.fill();
const cockpitNavTexture609=new T.CanvasTexture(cockpitNavCanvas609);cockpitNavTexture609.colorSpace=T.SRGBColorSpace;cockpitNavTexture609.generateMipmaps=false;cockpitNavTexture609.minFilter=T.LinearFilter;cockpitNavTexture609.magFilter=T.LinearFilter;
const cockpitNavMaterial609=new T.MeshBasicMaterial({map:cockpitNavTexture609,toneMapped:false});
const cockpitGaugeCanvas609=document.createElement('canvas');cockpitGaugeCanvas609.width=512;cockpitGaugeCanvas609.height=160;
const cockpitGaugeCtx609=cockpitGaugeCanvas609.getContext('2d');cockpitGaugeCtx609.fillStyle='#10161b';cockpitGaugeCtx609.fillRect(0,0,512,160);
function cockpitDial609(x,label){cockpitGaugeCtx609.strokeStyle='#8799a0';cockpitGaugeCtx609.lineWidth=5;cockpitGaugeCtx609.beginPath();cockpitGaugeCtx609.arc(x,82,54,Math.PI*.78,Math.PI*2.22);cockpitGaugeCtx609.stroke();cockpitGaugeCtx609.strokeStyle='#d8e2e3';cockpitGaugeCtx609.lineWidth=3;for(let i=0;i<=8;i++){let a=Math.PI*.78+i/8*Math.PI*1.44;cockpitGaugeCtx609.beginPath();cockpitGaugeCtx609.moveTo(x+Math.cos(a)*45,82+Math.sin(a)*45);cockpitGaugeCtx609.lineTo(x+Math.cos(a)*53,82+Math.sin(a)*53);cockpitGaugeCtx609.stroke();}cockpitGaugeCtx609.strokeStyle='#ff8668';cockpitGaugeCtx609.lineWidth=4;cockpitGaugeCtx609.beginPath();cockpitGaugeCtx609.moveTo(x,82);cockpitGaugeCtx609.lineTo(x+Math.cos(Math.PI*1.35)*35,82+Math.sin(Math.PI*1.35)*35);cockpitGaugeCtx609.stroke();cockpitGaugeCtx609.fillStyle='#cbd9de';cockpitGaugeCtx609.font='bold 16px Arial';cockpitGaugeCtx609.textAlign='center';cockpitGaugeCtx609.fillText(label,x,151);}
cockpitDial609(102,'SPEED');cockpitDial609(410,'POWER');cockpitGaugeCtx609.fillStyle='#152b32';cockpitGaugeCtx609.fillRect(208,42,96,78);cockpitGaugeCtx609.fillStyle='#77d9c5';cockpitGaugeCtx609.font='bold 24px Arial';cockpitGaugeCtx609.textAlign='center';cockpitGaugeCtx609.fillText('D',256,76);cockpitGaugeCtx609.font='16px Arial';cockpitGaugeCtx609.fillText('READY',256,104);
const cockpitGaugeTexture609=new T.CanvasTexture(cockpitGaugeCanvas609);cockpitGaugeTexture609.colorSpace=T.SRGBColorSpace;cockpitGaugeTexture609.generateMipmaps=false;cockpitGaugeTexture609.minFilter=T.LinearFilter;cockpitGaugeTexture609.magFilter=T.LinearFilter;
const cockpitGaugeMaterial609=new T.MeshBasicMaterial({map:cockpitGaugeTexture609,toneMapped:false});
const cockpitTrimMaterial609=new T.MeshStandardMaterial({color:0x353c41,metalness:.35,roughness:.45});
const cockpitSoftMaterial609=new T.MeshStandardMaterial({color:0x20262b,roughness:.78});
const cockpitRubberMaterial609=new T.MeshStandardMaterial({color:0x151a1e,roughness:.92});
const cockpitChromeMaterial609=new T.MeshStandardMaterial({color:0x9da8ac,metalness:.72,roughness:.30});
const cockpitSeatMaterial609=new T.MeshStandardMaterial({color:0x343b3e,roughness:.79});
function cockpitBox609(parent,w,h,d,material,x,y,z){let mesh=new T.Mesh(new T.BoxGeometry(w,h,d),material);mesh.position.set(x,y,z);parent.add(mesh);return mesh;}
function cockpitPlane609(parent,w,h,material,x,y,z){let mesh=new T.Mesh(new T.PlaneGeometry(w,h),material);mesh.position.set(x,y,z);parent.add(mesh);return mesh;}
function cockpitSeat609(parent,x,z,scale=1){cockpitBox609(parent,.72*scale,.17,.70*scale,cockpitSeatMaterial609,x,.86,z);cockpitBox609(parent,.68*scale,.82,.20,cockpitSeatMaterial609,x,1.36,z+.27);cockpitBox609(parent,.38*scale,.25,.14,cockpitTrimMaterial609,x,1.91,z+.31);cockpitBox609(parent,.76*scale,.055,.73*scale,cockpitTrimMaterial609,x,.97,z);}
const metroTrafficCabinBase609=metroTrafficCabin573;
metroTrafficCabin573=function(g,w,l,H,kind='car',shape='sedan'){
 metroTrafficCabinBase609(g,w,l,H,kind,shape);
 if(g.userData.cockpit609)return g;
 const bus=kind==='bus',heavy=kind==='truck'||kind==='van';
 const driverX=bus?-w*.52:-w*.25;
 const seatZ=bus?-l+1.55:kind==='truck'?-l+2.05:kind==='van'?-l+1.72:-l*.27;
 const wheelZ=seatZ-(bus?.48:heavy?.48:.47);
 const dashZ=wheelZ-.46;
 const wheelY=bus?1.91:heavy?1.52:1.34;
 const dashY=bus?1.80:heavy?1.43:1.27;
 for(const obj of g.children){
  const p=obj.position;
  if(!obj.geometry)continue;
  if(!bus&&obj.geometry.type==='TorusGeometry'&&Math.abs(p.x+w*.22)<.035&&Math.abs(p.y-1.38)<.035&&Math.abs(p.z+l*.30)<.035)obj.visible=false;
  if(!bus&&obj.geometry.type==='BoxGeometry'){
   if(Math.abs(p.x+w*.22)<.035&&Math.abs(p.y-1.18)<.035&&Math.abs(p.z+l*.30)<.035)obj.visible=false;
   if(Math.abs(p.x)<.04&&Math.abs(p.y-1.28)<.035&&Math.abs(p.z+l*.38)<.035)obj.visible=false;
   if(Math.abs(p.x)<.04&&Math.abs(p.y-1.42)<.035&&Math.abs(p.z+l*.39)<.035)obj.visible=false;
   if(Math.abs(p.x-w*.27)<.04&&Math.abs(p.y-1.49)<.035&&Math.abs(p.z+l*.35)<.035)obj.visible=false;
   if(heavy&&(Math.abs(p.x-w*.28)<.04||Math.abs(p.x+w*.28)<.04)&&Math.abs(p.z+l*.27)<.04&&p.y>.85&&p.y<1.8)obj.visible=false;
   if(heavy&&(Math.abs(p.x-w*.28)<.04||Math.abs(p.x+w*.28)<.04)&&Math.abs(p.z+l*.27-.22)<.04&&p.y>1.1&&p.y<1.5)obj.visible=false;
  }
  if(bus&&obj.geometry.type==='BoxGeometry'&&Math.abs(p.x)<.04&&Math.abs(p.y-1.58)<.04&&Math.abs(p.z+l-.85)<.04)obj.visible=false;
 }
 if(bus||heavy){cockpitSeat609(g,driverX,seatZ,bus?1.18:1.10);cockpitSeat609(g,w*.28,seatZ,bus?1.02:1.10);}
 const dashWidth=bus?w*1.48:w*1.50;
 cockpitBox609(g,dashWidth,.13,.62,cockpitSoftMaterial609,0,dashY,dashZ+.10);
 cockpitBox609(g,dashWidth*.96,.30,.19,cockpitTrimMaterial609,0,dashY-.15,dashZ+.31);
 cockpitBox609(g,dashWidth*.96,.035,.53,cockpitSoftMaterial609,0,dashY+.075,dashZ+.15);
 const wheel=new T.Group();wheel.name='Fitted steering wheel';wheel.position.set(driverX,wheelY,wheelZ);wheel.rotation.x=-.10;g.add(wheel);
 const radius=bus?.44:heavy?.34:.30;
 const rim=new T.Mesh(new T.TorusGeometry(radius,.038,12,36),cockpitSoftMaterial609);wheel.add(rim);
 cockpitBox609(wheel,.09,radius*1.48,.07,cockpitTrimMaterial609,0,-radius*.24,.015);
 for(const side of [-1,1]){let spoke=cockpitBox609(wheel,.085,radius*.75,.07,cockpitTrimMaterial609,side*radius*.38,radius*.12,.015);spoke.rotation.z=side*.82;}
 const hub=new T.Mesh(new T.CylinderGeometry(radius*.22,radius*.22,.11,20),cockpitTrimMaterial609);hub.rotation.x=Math.PI/2;hub.position.set(0,0,.06);wheel.add(hub);
 cockpitBox609(wheel,radius*.36,radius*.28,.035,cockpitChromeMaterial609,0,0,.12);
 cockpitBox609(g,.13,.13,.45,cockpitTrimMaterial609,driverX,wheelY-.02,wheelZ-.31);
 for(const side of [-1,1]){
  let stalk=cockpitBox609(g,.31,.035,.045,cockpitTrimMaterial609,driverX+side*.25,wheelY-.10,wheelZ-.26);stalk.rotation.z=side*.08;
  cockpitBox609(g,.055,.06,.05,side<0?cockpitChromeMaterial609:cockpitRubberMaterial609,driverX+side*.39,wheelY-.10,wheelZ-.26);
 }
 const clusterY=wheelY+.23,clusterX=driverX,clusterZ=dashZ+.32,clusterW=bus?.97:heavy?.78:.70,clusterH=bus?.32:.27;
 cockpitBox609(g,clusterW+.10,clusterH+.10,.12,cockpitRubberMaterial609,clusterX,clusterY,clusterZ-.02);
 cockpitPlane609(g,clusterW,clusterH,cockpitGaugeMaterial609,clusterX,clusterY,clusterZ+.05);
 cockpitBox609(g,clusterW+.17,.07,.18,cockpitSoftMaterial609,clusterX,clusterY+clusterH*.58,clusterZ-.04);
 const screenX=bus?w*.22:w*.19,screenY=dashY+.25,screenW=bus?.90:heavy?.72:.64,screenH=bus?.46:heavy?.38:.34,screenZ=dashZ+.48;
 cockpitBox609(g,screenW+.10,screenH+.10,.09,cockpitRubberMaterial609,screenX,screenY,screenZ-.035);
 cockpitPlane609(g,screenW,screenH,cockpitNavMaterial609,screenX,screenY,screenZ+.018);
 for(const side of [-1,1]){
  const ventX=side*(bus?w*.59:w*.55);
  cockpitBox609(g,.37,.18,.11,cockpitRubberMaterial609,ventX,dashY+.20,dashZ+.48);
  for(let j=0;j<4;j++)cockpitBox609(g,.29,.018,.025,cockpitChromeMaterial609,ventX,dashY+.14+j*.04,dashZ+.55);
 }
 for(let j=0;j<3;j++){let knob=new T.Mesh(new T.CylinderGeometry(.052,.052,.04,16),cockpitChromeMaterial609);knob.rotation.x=Math.PI/2;knob.position.set(screenX+(j-1)*.17,dashY-.12,dashZ+.53);g.add(knob);}
 const consoleZ=(dashZ+seatZ)/2;
 cockpitBox609(g,.49,.17,Math.max(.56,Math.abs(seatZ-dashZ)-.18),cockpitSoftMaterial609,.10,.99,consoleZ);
 cockpitBox609(g,.19,.14,.27,cockpitTrimMaterial609,.10,.12+1.0,consoleZ-.12);
 cockpitBox609(g,.055,.24,.065,cockpitChromeMaterial609,.10,1.20,consoleZ-.12);
 for(let side of [-1,1]){
  let cup=new T.Mesh(new T.CylinderGeometry(.105,.09,.025,20),cockpitRubberMaterial609);cup.position.set(.24+side*.17,1.095,consoleZ+.20);g.add(cup);
  let rimCup=new T.Mesh(new T.TorusGeometry(.095,.012,6,20),cockpitChromeMaterial609);rimCup.rotation.x=Math.PI/2;rimCup.position.set(.24+side*.17,1.11,consoleZ+.20);g.add(rimCup);
 }
 for(let side of [-1,1])cockpitBox609(g,.12,.27,.065,cockpitChromeMaterial609,driverX+side*.19,.95,dashZ+.69);
 g.userData.cockpit609={kind,shape,screen:{x:screenX,y:screenY,z:screenZ},wheel:{x:driverX,y:wheelY,z:wheelZ}};
 return g;
};
// Refine the player taxi's built-in screen so it is nested in the center stack at realistic scale.
dashboardMount.position.set(.69,2.02,-1.06);
dashboardMount.scale.setScalar(.52);
dashboardMount.rotation.set(-.08,-.13,0);
for(const obj of taxiCabinShell.children)if(obj.name==='Instrument display')obj.scale.set(.92,.92,1);
for(const side of [-1,1]){
 let stalk=cockpitBox609(wheelMount,.29,.035,.035,cockpitTrimMaterial609,-side*.21,-.09,-.29);
 stalk.rotation.z=side*.08;
 cockpitBox609(wheelMount,.06,.055,.05,side<0?cockpitChromeMaterial609:cockpitRubberMaterial609,-side*.35,-.09,-.29);
}
console.info('Biscayne Shift v609 fitted cockpit details ready');