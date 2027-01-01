 if(heavy){for(let side of [-1,1]){box(.055,.12,.55,0x575e63,side*(w+.025),1.36,l*.68,g);box(.065,.035,.36,0x9ba9b0,side*(w+.035),1.42,l*.68,g);}box(w*.88,.07,.055,0xe7c76b,0,.96,rear+.13,g);for(let side of [-1,1])box(.10,.10,.055,0xe4c17d,side*w*.79,h-.24,rear+.095,g);}
}
function vehicleLight(g,w,y,z,front){for(let side of [-1,1]){let p=box(w*.26,.19,.13,front?white:0xd53842,side*w*.32,y,z,g);p.material=front?trafficFront:trafficRear;let trim=box(w*.29,.08,.10,front?0xb4c4cf:0x8c212a,side*w*.32,y-.16,z,g);}}
function mergeVehicleParts(g){let by=new Map(),keep=[];for(let o of [...g.children]){if(!o.isMesh||o.material.map){keep.push(o);continue;}o.updateMatrix();let group=by.get(o.material);if(!group)by.set(o.material,group=[]);group.push(o);}for(let [mat,parts] of by){let v=[],n=[],ix=[],p=new T.Vector3(),normal=new T.Vector3(),nm=new T.Matrix3();for(let o of parts){let geo=o.geometry,pa=geo.attributes.position,na=geo.attributes.normal,base=v.length/3;nm.getNormalMatrix(o.matrix);for(let i=0;i<pa.count;i++){p.fromBufferAttribute(pa,i).applyMatrix4(o.matrix);normal.fromBufferAttribute(na,i).applyMatrix3(nm).normalize();v.push(p.x,p.y,p.z);n.push(normal.x,normal.y,normal.z);}if(geo.index)for(let i=0;i<geo.index.count;i++)ix.push(base+geo.index.getX(i));else for(let i=0;i<pa.count;i++)ix.push(base+i);g.remove(o);geo.dispose();}let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('normal',new T.Float32BufferAttribute(n,3));geo.setIndex(ix);geo.computeBoundingSphere();g.add(new T.Mesh(geo,mat));}return g;}
// Independent front/rear amber indicators, with shared geometry and materials.
const npcIndicatorGeometry=new T.BoxGeometry(1,1,1),npcAmberOff=new T.MeshStandardMaterial({color:0x8b5523,roughness:.42}),npcAmberOn=new T.MeshStandardMaterial({color:0xffac20,emissive:0xff9b00,emissiveIntensity:3.8,roughness:.35});
function installNpcIndicators(g){
 let u=g.userData,w=(u.hitW||2.2)-.08,l=(u.hitL||4.7)-.08,heavy=['bus','truck','van'].includes(u.kind),group=new T.Group(),left=[],right=[];
 for(let side of [-1,1])for(let front of [true,false]){
  let lens=new T.Mesh(npcIndicatorGeometry,npcAmberOff);lens.scale.set(heavy?.50:.34,heavy?.19:.13,.13);lens.position.set(side*w*.80,heavy?1.16:front?1.08:1.02,(front?-1:1)*(l+.14));group.add(lens);(side<0?left:right).push(lens);
 }
 g.add(group);g._npcIndicatorGroup=group;g._npcIndicators={left,right};
}
// Preserve exact NPC geometry and colours in shared vertex-colour meshes. Lamps, windows with textures, and animated wheels remain independent.
const npcSolidMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:.55,metalness:.10,side:T.DoubleSide}),npcPaintMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:.34,metalness:.30,side:T.DoubleSide});
function batchNpcModel(g){let buckets=new Map();for(let o of [...g.children]){let m=o.material;if(!o.isMesh||!m||Array.isArray(m)||!m.color||m.map||m.transparent||m.vertexColors||m===trafficFront||m===trafficRear||m===trafficBrake||m.emissiveIntensity>0&&m.emissive?.getHex()!==0||!o.geometry.attributes.normal)continue;let key=m.isMeshPhysicalMaterial?npcPaintMaterial:npcSolidMaterial;let bucket=buckets.get(key);if(!bucket)buckets.set(key,bucket=[]);bucket.push(o);}for(let [mat,parts] of buckets){let v=[],norm=[],col=[],ix=[],p=new T.Vector3(),normal=new T.Vector3(),nm=new T.Matrix3();for(let o of parts){o.updateMatrix();let geo=o.geometry,pa=geo.attributes.position,na=geo.attributes.normal,base=v.length/3,color=o.material.color;nm.getNormalMatrix(o.matrix);for(let i=0;i<pa.count;i++){p.fromBufferAttribute(pa,i).applyMatrix4(o.matrix);normal.fromBufferAttribute(na,i).applyMatrix3(nm).normalize();v.push(p.x,p.y,p.z);norm.push(normal.x,normal.y,normal.z);col.push(color.r,color.g,color.b);}if(geo.index)for(let i=0;i<geo.index.count;i++)ix.push(base+geo.index.getX(i));else for(let i=0;i<pa.count;i++)ix.push(base+i);g.remove(o);geo.dispose();}let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('normal',new T.Float32BufferAttribute(norm,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.setIndex(ix);geo.computeBoundingSphere();g.add(new T.Mesh(geo,mat));}return g;}
function cloneTrafficModel(key,make){let model=trafficModels.get(key);if(!model){model=batchNpcModel(mergeVehicleParts(make()));trafficModels.set(key,model);}let g=new T.Group();g.userData={...model.userData};for(let o of model.children){let m=o.clone(true);g.add(m);}g.userData.rearLights=g.children.filter(o=>o.material===trafficRear);installNpcIndicators(g);scene.add(g);return g;}
// Distinct body proportions, rooflines, front fascias and lamp signatures.
const trafficCabinMaterial573=new T.MeshStandardMaterial({color:0x222930,roughness:.78});
const trafficSeatMaterial573=new T.MeshStandardMaterial({color:0x30363a,roughness:.82});
const trafficTrimMaterial573=new T.MeshStandardMaterial({color:0x70797c,metalness:.38,roughness:.48});
function metroTrafficCabin573(g,w,l,H,kind='car',shape='sedan'){
 const floor=.73,seat=(x,z,scale=1)=>{box(.62*scale,.18*scale,.68*scale,trafficSeatMaterial573,x,floor+.18,z,g);box(.60*scale,.78*scale,.20*scale,trafficSeatMaterial573,x,floor+.60*scale,z+.22*scale,g);box(.34*scale,.28*scale,.13*scale,trafficTrimMaterial573,x,floor+1.02*scale,z+.30*scale,g);};
 if(kind==='bus'){
  box(w*1.55,.14,l*1.72,trafficCabinMaterial573,0,floor,0,g);
  for(let z=-l+2.5;z<l-1;z+=2.25)for(let side of [-1,1])seat(side*w*.43,z,.86);
  box(w*1.38,.32,.54,trafficCabinMaterial573,0,1.58,-l+.85,g);
 }else{
  box(w*1.45,.12,l*1.34,trafficCabinMaterial573,0,floor,0,g);
  const frontZ=-l*.27,rearZ=l*.37,seatScale=kind==='truck'||kind==='van'?1.12:.94;
  seat(-w*.28,frontZ,seatScale);seat(w*.28,frontZ,seatScale);
  if(kind==='car'&&!['pickup'].includes(shape)){seat(-w*.28,rearZ,.86);seat(w*.28,rearZ,.86);}
  box(w*1.24,.22,.48,trafficCabinMaterial573,0,1.28,-l*.38,g);
  box(w*.78,.075,.38,trafficTrimMaterial573,0,1.42,-l*.39,g);
  const steering=new T.Mesh(new T.TorusGeometry(.23,.027,8,22),trafficTrimMaterial573);
  steering.position.set(-w*.22,1.38,-l*.30);g.add(steering);
  box(.07,.32,.25,trafficCabinMaterial573,-w*.22,1.18,-l*.30,g);
  box(.20,.14,.26,0x152a35,w*.27,1.49,-l*.35,g);
 }
 g.userData.cabinDetail573=kind;
}
const roadCarCatalog=[
 ['City Hatch','hatch',7.0,3.35,2.78,0,0,0],['Compact Sedan','sedan',8.15,3.55,2.90,1,1,1],
 ['Executive Sedan','sedan',9.65,3.80,3.05,2,2,2],['Sport Coupe','coupe',8.65,3.78,2.43,3,3,3],
 ['Urban Crossover','suv',8.15,3.65,3.35,4,4,0],['Family SUV','suv',9.25,3.90,3.63,0,1,2],
 ['Touring Wagon','wagon',9.25,3.72,3.12,1,2,1],['Electric Fastback','fastback',9.1,3.78,2.88,5,5,4],
 ['Luxury SUV','suv',10.2,4.04,3.82,2,3,5],['Mini City Car','hatch',6.35,3.15,2.75,4,0,3],
 ['Roadster','coupe',7.9,3.65,2.32,3,4,2],['Sport Sedan','fastback',9.3,3.82,2.75,0,5,4]
];
const roadCarColors=[0xe5e7e5,0x30363d,0x8d969e,0x234971,0x973943,0x506458,0xb4a390,0x52677a,0xc8cbd0,0x24252a,0x356f72,0xb57336];

function cityServiceVehicle(id){
 let profile=(id-17000)%15,k=[0,1,2,3,0,2,3,1,3,2,0,3,1,2,3][profile],kind=[0,3,4,8,10,11].includes(profile)?'van':'truck',g=heavyVehicle(id,kind),u=g.userData,w=u.hitW,l=u.hitL,h=u.bodyHeight;u.serviceProfile=profile;
 let color=[0xc44b4b,0x48906e,0xd39a3e,0xe1b450][k],name=['Ambulance','Street cleaning','Recovery truck','Maintenance'][k];u.service=name;u.bodyColor=color;u.modelName=['Medical van','Municipal sweeper','Flatbed recovery','Utility van','Patient transport','Wheel lift recovery','Road maintenance','Refuse collector','Electrical service','Heavy recovery','Emergency medical','Inspection van','Water service','Equipment carrier','Municipal workshop'][profile];
 for(let side of [-1,1]){
  box(.055,.38,l*1.40,color,side*(w+.025),1.72,0,g);
  if(k===0){box(.055,.25,.92,0xf6f4ec,side*(w+.04),2.17,0,g);box(.055,.91,.25,0xf6f4ec,side*(w+.04),2.17,0,g);}
 }
 if(k!==1){box(w*.9,.24,.42,k===0?0x729fb8:0xe6ab3d,0,h+.22,-l*.25,g);}
 if(k===1){for(let side of [-1,1])box(.8,.25,1.4,0x64746b,side*w*.86,.44,l*.55,g);}
 if(k===2){box(w*.8,.28,l*.65,0x444c54,0,1.18,l*.25,g);box(.35,1.4,.35,0x8d9599,0,1.88,l*.13,g);}
 // Distinct functional equipment, attached to the existing collision-safe chassis.
 if(k===0){for(let side of [-1,1]){box(.06,.25,l*.65,0xf5eee3,side*(w+.03),2.7,l*.15,g);box(.08,.65,.85,0x587382,side*(w+.045),3.05,l*.42,g);box(.055,.30,l*.85,0xe6b942,side*(w+.06),1.21,l*.10,g);}g._emsLights485=[];for(let side of [-1,1])for(let z of [-l*.42,l*.65]){let m=box(.65,.22,.36,0x235bb8,side*w*.72,h+.16,z,g);m.material=new T.MeshStandardMaterial({color:side<0?0x327dff:0xe54848,emissive:side<0?0x327dff:0xe54848,emissiveIntensity:0,roughness:.28});g._emsLights485.push(m);}g._emsDoors485=[];for(let side of [-1,1]){let pivot=new T.Group();pivot.position.set(side*w*.92,0,l+.09);g.add(pivot);box(w*.90,2.25,.12,0xf2f2ed,-side*w*.45,2.05,0,pivot);box(w*.68,.77,.07,0x3d525e,-side*w*.45,2.73,.085,pivot);box(w*.90,.32,.065,0xd24b45,-side*w*.45,1.48,.085,pivot);box(.11,.25,.08,0x55595d,-side*w*.79,1.99,.10,pivot);g._emsDoors485.push({pivot,side});}}
 if(k===1){for(let side of [-1,1]){let brush=cyl(.45+profile%3*.08,.14,0x4b4c41,side*w*.72,.32,l*.58,g);box(.25,.23,.95,0x606c64,side*w*.6,.67,l*.30,g);}if(profile===7)box(w*1.45,.45,.35,0x69756b,0,1.85,l+.02,g);if(profile===12){let tank=cyl(w*.65,1.8,0x9caeb3,0,h-.35,l*.32,g);tank.rotation.x=Math.PI/2;}}
 if(k===2){for(let side of [-1,1])box(.16,.24,l*.75,0xb6a574,side*w*.60,1.33,l*.27,g);if(profile===5||profile===9){let arm=box(.22,.25,l*.40,0x888f92,0,h*.64,l*.46,g);arm.rotation.x=-.18;}}
 if(k===3){for(let side of [-1,1])for(let j=0;j<2+profile%3;j++)box(.06,.08,.46,0x252d32,side*(w+.02),1.8,-.4+j*.65,g);if(profile===8||profile===14){for(let side of [-1,1])box(.10,.12,l*.75,0x899294,side*w*.5,h+.08,0,g);for(let j=0;j<5;j++)box(w*.95,.08,.10,0x889295,0,h+.12,(j-2)*.55,g);}}
 return g;
}
function cityServiceCount(){return ai.filter(a=>a.index>=17000&&a.index<17015).length+recycledTraffic.filter(r=>r.a.index>=17000&&r.a.index<17015).length;}

function trafficCar(i,force,paintOverride=null){if(i>=17000&&i<17015)return cityServiceVehicle(i);let type=force||(i%7===0?'bus':i%11===0?'truck':i%13===0?'van':null);if(type&&type!=='car')return heavyVehicle(i,type);
 let id=Math.abs(i),exotic=id>=9000&&id<10000,kind=exotic?[3,10,6,11,1,8,2,5,9,4,0,7][id%12]:id%roadCarCatalog.length,wedge=exotic&&id%6<2,[name,shape,L,W,H,grille,lamps,trimStyle]=wedge?[id%6===0?'Aureus V12':'Aureus Spyder','coupe',9.1,4.02,2.22,3,5,3]:roadCarCatalog[kind],c=paintOverride??(exotic?[0xd4af37,0xf5c842,0x171d24,0xa7bdc7,0xe63f29,0x68ad36,0xf4f0e5,0x1e2331,0x9d8051,0x681c32,0x294853,0xc5c8c9][id%12]:roadCarColors[(Math.floor(id/roadCarCatalog.length)*5+kind*7)%roadCarColors.length]);
 return cloneTrafficModel('car-v366:'+kind+':'+c+':'+wedge,()=>{
  let g=new T.Group(),w=W/2,l=L/2,utility=['suv','pickup','mpv'].includes(shape),sport=shape==='coupe',hatch=shape==='hatch',pickup=shape==='pickup',wagon=shape==='wagon',fastback=shape==='fastback',r=utility?.88:sport?.78:.76,frontAx=-l*.62,rearAx=l*.63,hood=wedge?1.32:utility?1.94:sport?1.58:1.78,belt=wedge?1.56:utility?2.14:sport?1.74:1.95,lo=wedge?.43:.57;
  g.userData={hitW:w,hitL:l,bodyColor:c,bodyHeight:H,bodyType:shape==='mpv'||pickup?'suv':shape==='fastback'?'sedan':shape,modelName:name,bodyShape:shape};
  const panel=(pts,col,mat=null)=>{let geo=new T.BufferGeometry(),p=pts.flat();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex([0,1,2,0,2,3]);geo.computeVertexNormals();let m=new T.Mesh(geo,mat||vehiclePaint(col));g.add(m);return m;};
  let nose=wedge?.67:grille===5?.86:grille===3?.72:.80,tail=wedge?.97:pickup?.93:hatch?.89:.82;let flare=.015+(kind%5)*.014,hoodArc=hood+((kind%7)-3)*.035;
  formed(g,c,[[-l,w*nose,.82,hood-.23],[-l+.17,w*.86,.72,hood-.16],[-l+.38,w*.94,.65,hood-.06],[-l+.72,w*(.98+flare),lo,hoodArc],[-l*.42,w,lo,belt-.09],[-l*.12,w*.97,lo,belt],[l*.38,w*.99,lo,belt],[l*.63,w*(.97+flare),lo,belt-.035],[l-.66,w*.96,lo,belt-.12],[l-.22,w*.90,.69,belt-.24],[l,w*tail,.82,belt-.38]],[[frontAx,r],[rearAx,r]]);
  let baseFront=-l*(shape==='mpv'?.77:utility?.53:.48),roofFront=-l*(shape==='mpv'?.45:utility?.23:.18),roofBack=l*(pickup?.04:sport?.17:fastback?.23:hatch?.56:utility||wagon?.65:.34),baseBack=l*(pickup?.22:sport?.65:fastback?.86:hatch?.86:utility||wagon?.91:.71);
  let cw=w*(utility?.83:.76),glassBase=belt-.05,glass=0x2c414f,glassMat=vehiclePaint(glass);
  formed(g,glass,[[baseFront,w*.85,glassBase-.10,glassBase+.08],[baseFront+(roofFront-baseFront)*.45,cw*.98,glassBase,glassBase+(H-glassBase)*.58],[roofFront,cw,glassBase,H-.09],[roofBack,cw*.98,glassBase,H-.09],[roofBack+(baseBack-roofBack)*.55,cw*1.03,glassBase,glassBase+(H-glassBase)*.47],[baseBack,w*.83,glassBase-.08,glassBase+.06]]);
  formed(g,c,[[roofFront-.10,cw*.84,H-.17,H-.045],[roofFront+.08,cw*.97,H-.12,H],[roofBack-.08,cw*.94,H-.12,H],[roofBack+.10,cw*.81,H-.17,H-.045]]);
  for(let side of [-1,1]){
   for(let z of [frontAx,rearAx]){vehicleWheel(g,side*w*.91,z,r,utility?.64:.57);if(utility||trimStyle===4)carArchTrim(g,side*w,z,r,0x343b40);}
   let pillars=shape==='coupe'?[]:pickup?[0]:[roofFront+(roofBack-roofFront)*.49];for(let z of pillars)box(.085,Math.max(.23,H-glassBase-.12),.13,0x25343e,side*cw*.97,(glassBase+H-.12)/2,z,g);
   for(let z of shape==='coupe'?[-l*.12]:[-l*.12,l*.29]){box(.055,.09,.36,trimStyle===1||trimStyle===5?0xbfc8cf:0x35414a,side*(w+.012),belt-.25,z,g);}
   for(let z of [roofFront-.12,roofBack+.08]){let pillar=box(.075,Math.max(.18,H-glassBase-.12),.13,c,side*cw*.97,(glassBase+H-.12)/2,z,g);pillar.rotation.x=z<0?-.20:.16;}
   box(.38,.13,.16,0x2b333b,side*(w+.10),belt+.19,baseFront+.38,g);let mirror=box(.40,.22,.45,c,side*(w+.21),belt+.25,baseFront+.40,g);mirror.rotation.y=side*.12;box(.08,.15,.31,0x8199a8,side*(w+.39),belt+.25,baseFront+.40,g);
   box(.055,.08,L*.57,trimStyle===5?0xb5c0c6:0x323c44,side*w,belt-.13,.08,g);box(.09,.14,L*.65,0x343c43,side*w,.76,0,g);
   for(let z of shape==='coupe'?[l*.17]:[-l*.04,l*.44])box(.036,Math.max(.25,belt-.93),.045,0x40484d,side*w,(belt+.85)/2,z,g);
   if(utility&&!pickup){box(.12,.12,L*.37,0x3c474f,side*cw*.67,H+.08,.42,g);}
   let x0=side*w*.83,x1=side*w*.44,front=-l-.018,rear=l+.018;
   let lightY=hood-.25,tailY=belt-.37;
   panel([[x0,lightY+.10,front],[x1,lightY+.20,front],[x1,lightY-.04,front],[x0,lightY-.12,front]],0xcedae1,trafficFront);
   if(lamps===0||lamps===2||lamps===4||lamps===5)panel([[side*w*.86,lightY+.22,front-.012],[side*w*.43,lightY+.27,front-.012],[side*w*.43,lightY+.20,front-.012],[side*w*.86,lightY+.15,front-.012]],0xffffff,trafficFront);
   panel([[x0,tailY+.13,rear],[x1,tailY+.10,rear],[x1,tailY-.10,rear],[x0,tailY-.13,rear]],0xce3944,trafficRear);
   if(lamps===2||lamps===3||lamps===5)panel([[side*w*.82,tailY+.24,rear+.012],[side*w*.66,tailY+.24,rear+.012],[side*w*.66,tailY-.13,rear+.012],[side*w*.82,tailY-.13,rear+.012]],0xd53842,trafficRear);
   box(.30,.10,.10,0x922e36,side*w*.77,.87,rear,g);
  }
  if(lamps===5){box(W*.75,.085,.07,0xf3f6f2,0,hood-.12,-l-.026,g).material=trafficFront;box(W*.76,.075,.07,0xd53842,0,belt-.29,l+.028,g).material=trafficRear;}
  let gy=hood-.65,gw=W*(grille===2?.65:grille===3?.72:.55);
  if(grille!==5){box(gw,.39,.10,0x20272d,0,gy,-l-.026,g);if(grille===2){for(let k=-4;k<=4;k++)box(.06,.34,.10,0x88949c,k*gw/10,gy,-l-.084,g);}else if(grille===4){for(let k of [-1,1])box(gw*.43,.33,.10,0x677581,k*gw*.27,gy,-l-.08,g);}else{for(let k=0;k<3;k++)box(gw*.94,.035,.10,0x677581,0,gy-.12+k*.12,-l-.084,g);}}
  box(W*.71,.16,.11,0x252d34,0,.86,-l-.045,g);box(W*.75,.17,.12,0x2d353c,0,.82,l+.05,g);for(let side of [-1,1]){box(W*.14,.23,.10,0x263039,side*w*.77,.99,-l-.055,g);if(sport||trimStyle===3)box(.30,.10,.14,0x9aa3aa,side*w*.66,.75,l+.09,g);}
  box(.74,.20,.07,0xf2f1e6,0,1.09,-l-.097,g);box(.74,.20,.07,0xf2f1e6,0,1.09,l+.09,g);box(.56,.035,.015,0x555c62,0,1.09,l+.13,g);
  if(pickup){let z0=l*.27,z1=l*.91,bedL=z1-z0;box(w*1.51,.12,bedL,0x30383e,0,belt+.05,(z0+z1)/2,g);for(let side of [-1,1])box(.19,.38,bedL,c,side*w*.82,belt+.19,(z0+z1)/2,g);box(w*1.65,.34,.16,c,0,belt+.18,z1,g);for(let k=0;k<5;k++)box(.035,.025,bedL*.85,0x58636a,(k-2)*w*.25,belt+.12,(z0+z1)/2,g);}
  else if(sport||trimStyle===3)box(w*1.35,.095,.43,c,0,belt+.05,l*.82,g);
  if(trimStyle===4||fastback){box(cw*1.15,.035,Math.max(.4,(roofBack-roofFront)*.65),0x263943,0,H+.019,(roofBack+roofFront)/2,g);}if(wedge){for(let side of [-1,1]){panel([[side*w*.98,belt-.10,l*.12],[side*w*.99,belt-.12,l*.43],[side*w*.99,belt-.51,l*.52],[side*w*.98,belt-.39,l*.12]],0x20252a);box(.10,.11,L*.29,0x222930,side*w,.61,-l*.25,g);box(.12,.28,.25,0x20252a,side*w*.62,belt+.08,l*.76,g);}box(w*1.72,.105,.47,0x252a2f,0,belt+.37,l*.76,g);for(let j=0;j<5;j++)box(w*.75,.045,.10,0x252a2f,0,belt+.065,l*.33+j*.23,g);}
  metroTrafficCabin573(g,w,l,H,'car',shape);vehicleExteriorDetails(g,w,l,H,'car',kind);return g;
 });
}
function busSignMaterial(line){if(!busSigns.has(line)){let cv=document.createElement('canvas');cv.width=384;cv.height=80;let c=cv.getContext('2d');c.fillStyle='#141b20';c.fillRect(0,0,384,80);c.fillStyle='#ffc34c';c.font='bold 43px Arial';c.fillText(line+(line===71?' GOLDEN CITY':' CITY LINK'),12,55,360);busSigns.set(line,new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),toneMapped:false}));}return busSigns.get(line);}
function heavyVehicle(i,kind){let bus=kind==='bus',van=kind==='van',luxBus=bus&&i>=9300&&i<9400,bodyProfile=bus?Math.abs(i)%5:kind==='truck'?Math.abs(i)%3:Math.abs(i)%15,variant=bodyProfile%3,L=bus?[12.8,14.2,15.1,15.8,16.5,17.2,18.1,19,20.5,21.8,22.5,23.1,24.4,25,26][bodyProfile]:van?(8.8+bodyProfile*.19):(13+bodyProfile*.27),W=bus?(3.65+bodyProfile%5*.11):van?[3.6,3.8,3.85][variant]:[4,4.2,4.3][variant],H=bus?(4.05+bodyProfile%5*.17):van?[3.35,3.65,3.9][variant]:[4.05,4.35,4.6][variant],color=bus?(luxBus?[0xd4af37,0xc5a360,0xf4cd65][variant]:[0x236f9e,0x218b80,0x315a88][variant]):van?[0xeee9de,0xc4cbd4,0x8c9eac][variant]:[0x536d89,0xe1e4e6,0x9b3a32][variant];
 return cloneTrafficModel('v366:'+kind+':'+bodyProfile+':'+luxBus,()=>{let g=new T.Group(),l=L/2,w=W/2;g.userData={kind,hitW:w,hitL:l,bodyColor:color,bodyHeight:H,bodyType:kind,line:bus?(luxBus?71:[12,24,36][variant]):null};
 box(W*.86,.55,L*.94,0x222931,0,.72,0,g);
 if(bus){formed(g,color,[[-l,w*.82,.83,1.7],[-l+.48,w,.66,1.88],[l-.45,w,.66,1.88],[l,w*.82,.83,1.7]],[[-l*.70,.86],[l*.45,.86],[l*.70,.86]]);formed(g,luxBus?color:0xe5ecef,[[-l,w*.80,1.76,H-.48],[-l+.22,w*.93,1.76,H-.22],[-l+.60,w,1.76,H],[l-.60,w,1.76,H],[l-.22,w*.93,1.76,H-.20],[l,w*.80,1.76,H-.39]]);
 let windshield=box(W*.82,1.72,.10,0x2b4559,0,3.19,-l-.055,g);windshield.rotation.x=-.025;box(W*.81,.11,.12,0x18232e,0,2.31,-l-.08,g);for(let side of [-1,1]){for(let zz=-l+1.3;zz<l-1;zz+=2.05){box(.065,1.42,1.84,0x345466,side*(w+.025),3.2,zz,g);box(.071,.065,1.84,0x8da8b9,side*(w+.05),3.85,zz,g);}box(.10,.16,L*.92,color,side*(w+.035),2.19,0,g);box(.10,.10,L*.93,0x3a434b,side*(w+.04),4.02,0,g);let mirror=box(.54,.10,.18,0x27323b,side*(w+.23),3.55,-l+.2,g);box(.22,.53,.34,0x29343c,side*(w+.48),3.43,-l+.15,g);}
 for(let zz of (bodyProfile<3?[-l+2.7]:bodyProfile>=9?[-l+2.7,0,l-3]:[-l+2.7,l-3])){box(.09,2.63,1.68,0x203d4c,w+.066,2.25,zz,g);for(let side of [-1,1])box(.10,2.44,.052,0x90acb9,w+.12,2.27,zz+side*.79,g);box(.10,2.44,.07,0x9cbcc9,w+.125,2.27,zz,g);box(.12,.10,1.64,0xe8be48,w+.13,1.0,zz,g);}
 if(bodyProfile<5){box(W*.72,.26,L*.42,0xc7d3d9,0,H+.12,.6,g);}else if(bodyProfile<10){box(W*.76,.23,L*.31,0xc7d3d9,0,H+.12,-L*.17,g);box(W*.73,.22,L*.23,0xb3c2c7,0,H+.12,L*.24,g);}else{box(W*.75,.22,L*.52,0xc7d3d9,0,H+.12,.6,g);for(let j=0;j<4;j++)box(W*.48,.055,.18,0x77878d,0,H+.25,-L*.15+j*.65,g);}for(let side of [-1,1]){for(let zz=-l+3;zz<l-2;zz+=2.7){box(.065,.64,2.35,color,side*(w+.04),1.47,zz,g);box(.077,.055,2.30,0xb5c4ce,side*(w+.08),1.80,zz,g);}for(let j=0;j<4;j++)box(.09,.09,1.22,0x7d929e,side*(w+.08),H-.48-j*.13,l-1.10,g);}box(W*.64,.25,.09,color,0,1.12,-l-.12,g);for(let j=0;j<6;j++)box(W*.45,.035,.14,0x8398a5,0,H+.27,.6+j*.37,g);
 let sign=new T.Mesh(new T.PlaneGeometry(W*.76,.51),busSignMaterial(g.userData.line));sign.rotation.y=Math.PI;sign.position.set(0,H-.36,-l-.08);g.add(sign);
 for(let side of [-1,1]){let wiper=box(.055,.92,.07,0x1b252e,side*.65,2.83,-l-.115,g);wiper.rotation.z=side*.35;}box(W*.64,.96,.10,0x324b5d,0,3.37,l+.03,g);box(W*.72,.12,.11,color,0,2.79,l+.07,g);
 }else if(van){formed(g,color,[[-l,w*.79,.72,1.62],[-l+.7,w,.64,2.03],[-l+1.45,w,.64,H-.24],[-l+2.65,w*.97,.64,H],[l-.32,w*.98,.65,H],[l,w*.83,.72,H-.23]],[[-l*.64,.83],[l*.64,.83]]);formed(g,0x304656,[[-l+.52,w*.78,1.97,2.05],[-l+1.73,w*.80,2.02,H-.20],[-l+2.30,w*.79,2.02,H-.19]]);for(let side of [-1,1]){box(.07,1.06,1.40,0x344f60,side*(w+.01),2.61,-l+2.05,g);box(.06,.10,L*.57,0x65737f,side*(w+.015),2.0,.6,g);for(let zz of [-1.1,1.65])box(.075,.10,.32,0x303b43,side*(w+.035),1.75,zz,g);}box(.05,H-1.0,.10,0x6d7a82,0,(H+1)/2,l+.05,g);box(W*.73,.48,.14,0x202930,0,1.08,-l-.045,g);
 }else{let cab=4.6,z=-l+cab;formed(g,color,[[-l,w*.80,.90,H-.48],[-l+.22,w*.92,.84,H-.27],[-l+.48,w,.78,H-.13],[-l+1.25,w,.78,H],[z-.35,w,.78,H],[z,w*.92,.83,H-.12]],[[-l*.67,.83]]);let cargoStart=z+.32,cargoColor=[0xd6dde2,0xb5b9b1,0x71899c][variant];g.userData.cargoColor=cargoColor;box(W*.98,H-1.67,l-cargoStart,cargoColor,0,(H+1.67)/2,(cargoStart+l)/2,g);box(W,.13,l-cargoStart+.05,0x9faab1,0,H+.03,(cargoStart+l)/2,g);for(let side of [-1,1]){box(.13,.20,l-cargoStart,0x697883,side*w,1.66,(cargoStart+l)/2,g);for(let zz of [l*.39,l*.66])carArchTrim(g,side*(w+.03),zz,.83,0x384550);box(.14,.50,l-cargoStart,0x323d47,side*w*.83,1.15,(cargoStart+l)/2,g);}for(let side of [-1,1]){box(.065,1.20,1.85,0x354c5d,side*(w+.025),H-1.00,-l+1.64,g);box(.27,.18,.70,0x242f38,side*(w+.20),3.25,-l+.25,g);box(.22,.56,.35,0x29343c,side*(w+.45),3.24,-l+.20,g);box(.32,.18,1.20,0x727e87,side*(w-.13),.88,z-1.2,g);box(.35,.20,1.20,0x919ea7,side*(w-.13),1.12,z-1.2,g);box(.22,.55,2.0,0x9aa8b1,side*(w-.2),1.0,z+1.8,g);for(let zz=cargoStart+.8;zz<l-.4;zz+=1.35)box(.04,H-1.3,.065,0xb4bec6,side*w,2.60,zz,g);box(.07,.13,l-cargoStart,0x727f89,side*w,1.04,(cargoStart+l)/2,g);}
 box(W*.82,1.23,.08,0x30495b,0,H-1.1,-l-.06,g);box(W*.75,.95,.13,0x252e36,0,1.64,-l-.09,g);for(let k=0;k<5;k++)box(W*.68,.075,.14,0x8a9aa8,0,1.24+k*.19,-l-.14,g);box(W*.89,.19,.15,0x343e45,0,.92,-l-.12,g);box(.055,H-1.0,.08,0x8c99a3,0,(H+1)/2,l+.06,g);for(let side of [-1,1]){box(.095,H-1.35,.08,0x657580,side*w*.64,(H+1.35)/2,l+.08,g);for(let yy of [1.4,2.7,3.8])box(.38,.10,.12,0x8695a1,side*w*.65,yy,l+.09,g);}}
 for(let side of [-1,1]){for(let zz of (van?[-l*.64,l*.64]:bus?[-l*.70,l*.45,l*.70]:[-l*.67,l*.39,l*.66]))vehicleWheel(g,side*(w-.12),zz,bus?.86:.83,.66);}
 for(let side of [-1,1]){box(.085,.18,L*.68,0x566570,side*(w+.035),.86,.15,g);for(let zz of [-l*.55,0,l*.55])box(.09,.14,.38,0xe2ad54,side*(w+.045),1.05,zz,g);}vehicleLight(g,W,1.40,-l-.10,true);vehicleLight(g,W,1.47,l+.08,false);box(W*.75,.20,.16,0x303a43,0,.82,l+.08,g);box(.90,.25,.12,0xf4f4ef,0,1.13,l+.10,g);metroTrafficCabin573(g,w,l,H,kind);vehicleExteriorDetails(g,w,l,H,kind,variant);return g;});}
// Replace the old parked-car placeholders without changing parking positions.
 for(let i=0;i<parkedCars.length;i++){let old=parkedCars[i],g=trafficCar(200+i*3,'car');g.position.copy(old.position);g.rotation.copy(old.rotation);scene.remove(old);parkedCars[i]=g;}
function regularLane(e){return 0;}
function trafficLanePoint(a,t){let q=lane(a.e,a.dir,T.MathUtils.clamp(t,0,1),a.li);if(a.laneShift){let k=a.laneShift,u=smooth(T.MathUtils.clamp((t-k.start)/Math.max(.00001,k.end-k.start),0,1)),other=lane(a.e,a.dir,T.MathUtils.clamp(t,0,1),k.to);q.p.lerp(other.p,u);}let b=a.e.busBay,f=a.dir===1?t:1-t;let aux=a.li===0?Math.max(a.planned?.e.ramp==='exit'||a.next?.e.ramp==='exit'?auxiliaryExtent(a.e,f,a.dir,'exit'):0,a.mergeOut===a.e?auxiliaryExtent(a.e,f,a.dir,'entry'):0):0;if(aux>0)q.p.addScaledVector(new T.Vector3(-q.d.z,0,q.d.x),aux*.88);if(a.g.userData.kind!=='bus'||!b||b.dir!==a.dir)return q.p;let delta=(f-b.t)*b.length,shift=(widthAt(a.e,f)/2+4.2-laneOffset(a.e,a.li,f))*bayEase367((44-Math.abs(delta))/31),n=new T.Vector3(-q.d.z,0,q.d.x);return q.p.addScaledVector(n,shift);}
function trafficLane(a,t){if(!a.laneShift&&!a.e.widthProfiles&&!a.e.auxiliary&&!(a.g.userData.kind==='bus'&&a.e.busBay?.dir===a.dir))return lane(a.e,a.dir,T.MathUtils.clamp(t,0,1),a.li);let p=trafficLanePoint(a,t),lo=Math.max(0,t-.002),hi=Math.min(1,t+.002),d=trafficLanePoint(a,hi).sub(trafficLanePoint(a,lo)).normalize();if(d.lengthSq()<.001)d=lane(a.e,a.dir,t,a.li).d;return {p,d};}
// Use exactly the same path and tangent at both junction boundaries, including widened lanes and bus bays.
function trafficJunctionCurve(a,next,id){let ar=Math.min(.4,mouth(a.e,id)/a.e.len),br=next.t,A=trafficLane(a,1-ar),B=trafficLane({e:next.e,dir:next.dir,li:next.li,g:a.g,mergeOut:a.e.ramp==='entry'&&next.e.high?next.e:null},br),span=A.p.distanceTo(B.p),angle=A.d.angleTo(B.d),bus=a.g.userData.kind==='bus',reach=Math.min(bus?35:30,Math.max(.15,span*(angle>.45?.48:.34)));let c,circle=terminalRoundabouts?.get(id);if(circle&&a.e===next.e)c=terminalRoundCurve(A,B,circle);else if(a.e.oneWay&&next.e.oneWay&&ringSet.has(id)){let aa=Math.atan2(A.p.z-40,A.p.x-40),bb=Math.atan2(B.p.z-40,B.p.x-40),delta=Math.atan2(Math.sin(bb-aa),Math.cos(bb-aa));let k=4/3*35*Math.tan(Math.abs(delta)/4);c=new T.CubicBezierCurve3(A.p,A.p.clone().addScaledVector(A.d,k),B.p.clone().addScaledVector(B.d,-k),B.p);}else if(bus||transitBend(id)){c=bendLaneCurve(A,B,id);}else c=new T.CubicBezierCurve3(A.p,A.p.clone().addScaledVector(A.d,reach),B.p.clone().addScaledVector(B.d,-reach),B.p);if(!circle&&!ringSet.has(id)&&!freewayRampNodes.has(id)&&!a.e.high&&!next.e.high)c=metroPavedCurve451(A,B,id,c,a);c.arcLengthDivisions=Math.max(60,Math.ceil(span*3));c.updateArcLengths();return c;}

function trafficRegion(e){if(e.cloudRoad)return 'cloud';let x=(e.p.x+e.q.x)/2,z=(e.p.z+e.q.z)/2;if(miamiTerrainData536)return e.high||e.ramp?'highway':metroZone(x,z)==='wetland'?'country':'city';return e.high||e.ramp?'highway':x>1050&&z< -250?'volcano':z< -720?'desert':x< -1050&&z> -100?'snow':z>380?'country':'city';}
const trafficRegionTargets={highway:76,desert:48,volcano:32,snow:24,country:40,city:56,cloud:25};
function trafficRegionCounts(){let c={};for(let a of ai){if(!a.e)continue;let k=trafficRegion(a.e);c[k]=(c[k]||0)+1;}return c;}
const CITY_FLEET_CAP=434, CITY_INITIAL_CAP=372, CITY_BUS_CAP=50, CITY_SERVICE_CAP=12;
const SPECIAL_TRAFFIC_BASE=880000,SPECIAL_TRAFFIC_COUNT=4;function specialTraffic(a){return a.index>=SPECIAL_TRAFFIC_BASE&&a.index<SPECIAL_TRAFFIC_BASE+SPECIAL_TRAFFIC_COUNT;}
let specialTrafficAt=-Infinity;
function maintainSpecialTraffic(now){if(!spawnStarted||!ownsCitySimulation()||now-specialTrafficAt<1800)return;specialTrafficAt=now;const present=new Set([...ai.map(a=>a.index),...recycledTraffic.map(q=>q.a.index)]);let id=SPECIAL_TRAFFIC_BASE;while(id<SPECIAL_TRAFFIC_BASE+SPECIAL_TRAFFIC_COUNT&&present.has(id))id++;if(id>=SPECIAL_TRAFFIC_BASE+SPECIAL_TRAFFIC_COUNT||ai.length+recycledTraffic.length>=CITY_FLEET_CAP)return;const candidates=edges.filter(e=>!e.dirt&&!e.parking&&!e.oneWay&&!e.high&&!e.ramp&&!e.busOnly&&!e.golden&&e.len>110).map(e=>({e,d:Math.hypot((e.p.x+e.q.x)/2-x,(e.p.z+e.q.z)/2-z)})).filter(q=>q.d>180&&q.d<1500).sort((a,b)=>Math.abs(a.d-600)-Math.abs(b.d-600));for(const {e} of candidates){const dir=e.flowDir||((id%2)?-1:1),li=regularLane(e),t=.42,p=lane(e,dir,t,li).p;if(t>signalSpawnLimit(e,dir,{userData:{hitL:5}})||laneWorkGap({e,dir,t,g:{userData:{hitL:5}}},li)<35||!roadFootprint(p.x,p.z,p.y,0)||ai.some(a=>a.g.position.distanceTo(p)<30||specialTraffic(a)&&a.g.position.distanceTo(p)<170)||parkedCars.some(g=>g.position.distanceTo(p)<24)||[...peers.values()].some(a=>a.pos.distanceTo(p)<160))continue;const g=trafficCar(id,'car');g.position.copy(p);g.position.y+=.15;const q=lane(e,dir,t,li);g.rotation.y=Math.atan2(-q.d.x,-q.d.z);g.visible=false;ai.push({g,e,dir,li,t,v:0,index:id,step:0,specialParkAfter:now+22000+(id-SPECIAL_TRAFFIC_BASE)*9000});break;}}

let spawnStarted=false;function spawn(z){if(!ownsCitySimulation()||spawnStarted)return;spawnStarted=true;let es=edges.filter(e=>!e.dirt&&!e.parking&&e.len>42&&!e.oneWay&&!e.busOnly);es=es.filter(e=>!e.golden);let i=0,total=Math.min(800,es.length*5),regionPools=new Map();for(let e of es){let k=trafficRegion(e);if(!regionPools.has(k))regionPools.set(k,[]);regionPools.get(k).push(e);}let schedule=['highway','desert','city','country','highway','volcano','desert','snow','city','highway','country','desert','cloud'];function batch(){if(!ownsCitySimulation()||!spawnStarted)return;let end=Math.min(total,i+2);if(ai.length+recycledTraffic.length>=CITY_INITIAL_CAP)i=total;for(;i<end;i++){if(ai.length+recycledTraffic.length>=CITY_INITIAL_CAP){i=total;break;}let pool=regionPools.get(schedule[i%schedule.length])||es,e=pool[Math.floor(i*0.61803398875*pool.length)%pool.length],dir=e.flowDir||((Math.floor(i/schedule.length)+i)%2===0?1:-1),g=trafficCar(i,ai.length+recycledTraffic.length>=268||e.len<85||i%7===0&&ai.filter(a=>a.g.userData.kind==='bus').length>=CITY_BUS_CAP?'car':null),li=g.userData.kind==='bus'?0:regularLane(e)+Math.floor(i/2)%Math.max(1,(e.lanes||1)-regularLane(e)),start=Math.min(.4,mouth(e,dir===1?e.a:e.b)/e.len),end=1-Math.min(.4,mouth(e,dir===1?e.b:e.a)/e.len),t=Math.min(T.MathUtils.clamp(.24+(Math.floor(i/2)%3)*.22,start,end),signalSpawnLimit(e,dir,g)),p=trafficLane({e,dir,li,g},t);if(t<start||laneWorkGap({e,dir,t,g},li)<30){scene.remove(g);continue;}g.position.copy(p.p);g.rotation.y=Math.atan2(-p.d.x,-p.d.z);if(vehicleHitsPlayer(g,p.p,g.rotation.y)||ai.some(a=>Math.abs(a.g.position.y-p.p.y)<3&&Math.hypot(a.g.position.x-p.p.x,a.g.position.z-p.p.z)<(a.g.userData.hitL||4.5)+(g.userData.hitL||4.5)+2)){scene.remove(g);continue;}ai.push({g,e,dir,t,v:0,index:i,li,step:0});}if(i<total)requestAnimationFrame(batch);else {for(let b of transitStops.filter((b,i)=>i%2===0)){if(ai.filter(a=>a.g.userData.kind==='bus').length>=CITY_BUS_CAP||ai.length+recycledTraffic.length>=CITY_FLEET_CAP)break;let t=.5-42/b.length,bid=500+b.id,g=heavyVehicle(bid,'bus');if(t>signalSpawnLimit(b.e,b.dir,g)){scene.remove(g);continue;}let p=trafficLane({e:b.e,dir:b.dir,li:0,g},t);if(vehicleHitsPlayer(g,p.p,Math.atan2(-p.d.x,-p.d.z))||ai.some(a=>a.g.position.distanceTo(p.p)<22)){scene.remove(g);continue;}g.position.copy(p.p);g.rotation.y=Math.atan2(-p.d.x,-p.d.z);ai.push({g,e:b.e,dir:b.dir,t,v:0,index:bid,li:0,step:0});}}}requestAnimationFrame(batch);}
function trafficNext(a,id){if(a.g.userData.kind==='bus'&&!a.e.oneWay){let route=busNext(a,id);if(route&&freewayMovement(a.e,a.dir,id,route))return route;}let allow=a.g.userData.kind==='bus',opts=outgoing(id,allow).filter(k=>!k.e.parking&&!k.e.dirt&&k.e!==a.e&&freewayMovement(a.e,a.dir,id,k));if(a.index>=9100&&a.index<9200){let city=opts.filter(k=>k.e.golden&&!k.e.high&&k.e.p.x>=4450&&k.e.q.x>=4450);if(city.length)opts=city;}if(opts.length){let forward=opts.filter(k=>approachHeading(a.e,a.dir).dot(approachHeading(k.e,k.dir))>-.62);if(forward.length)opts=forward;}if(!opts.length&&!freewayRampNodes.has(id)&&!a.e.high&&!a.e.ramp)opts=outgoing(id,allow).filter(k=>!k.e.parking&&!k.e.dirt&&!k.e.high&&!k.e.ramp);if(a.e.oneWay&&!a.e.ramp&&ringSet.has(id)){let exits=opts.filter(k=>!k.e.oneWay);if(exits.length&&(a.ringSteps>=8||(a.index+a.step)%3===0))return exits[0];let ringRoad=opts.find(k=>k.e.oneWay);if(ringRoad)return ringRoad;}if(!opts.length)return null;let weighted=opts.map(k=>({k,w:(k.e.high?3.4:k.e.ramp?(a.e.high?.65:2.2):1)*cityTrafficWeight(k.e,k.dir)/Math.pow(metroNpcForecast449(k,id),2.8)}));let sum=weighted.reduce((v,k)=>v+k.w,0),pick=((a.index*0.61803398875+a.step*0.41421356237)%1)*sum;for(let k of weighted){pick-=k.w;if(pick<=0)return k.k;}return weighted.at(-1).k;}
const busNextCache=new Map();let busNextRefresh=-Infinity;function busNext(a,id){let now=performance.now();if(now-busNextRefresh>20000){busNextCache.clear();busNextRefresh=now;}let key=id+':'+a.e.a+':'+a.e.b+':'+a.dir;if(busNextCache.has(key))return busNextCache.get(key);let queue=[{id,e:a.e,dir:a.dir,first:null,cost:0}],seen=new Map(),best=null,bestCost=Infinity;while(queue.length){queue.sort((a,b)=>b.cost-a.cost);let u=queue.pop();if(u.cost>=bestCost)break;let state=u.id+':'+u.e.a+':'+u.e.b+':'+u.dir;if(u.cost>=(seen.get(state)??Infinity))continue;seen.set(state,u.cost);for(let k of outgoing(u.id,true)){if(k.e.dirt||k.e.parking||k.e===u.e&&adj[u.id].length>1||!freewayMovement(u.e,u.dir,u.id,k))continue;let first=u.first||k,b=k.e.busBay,turn=busTurnCost(u.e,u.dir,k.e,k.dir,u.id),cost=u.cost+turn+regionalRoadCost(k.e,k.dir);if(b&&b.dir===k.dir&&k.e!==a.e&&u.cost+turn+regionalRoadCost(k.e,k.dir)*.5<bestCost){bestCost=u.cost+turn+regionalRoadCost(k.e,k.dir)*.5;best=first;}let next=k.dir===1?k.e.b:k.e.a;if(cost<bestCost)queue.push({id:next,e:k.e,dir:k.dir,first,cost});}}busNextCache.set(key,best);return best;}let recycledTraffic=[],lastTrafficRecycle=0;function recycleTrafficAt(i,now){let a=ai[i];if(!a)return;if(a.bypass){npcBypassReservations.delete(a.bypass.e);a.bypass=null;}for(let station of transitStops)for(let p of station.people){if(p.boardBus===a.g){p.boardBus=null;p.start=0;p.actor.position.copy(p.home);p.actor.visible=true;}}a.stationStuckSince=null;scene.remove(a.g);ai.splice(i,1);recycledTraffic.push({a,after:now+6000});}let lastBusDispatch=0,busSerial=800;function maintainBusFleet(now){let act=cityActivity(),peak=act.morning||act.evening;if(now-lastBusDispatch<(perfFrameAverage>35?4500:peak?1450:act.night?6500:2800)||!spawnStarted)return;lastBusDispatch=now;let count=ai.filter(a=>a.g.userData.kind==='bus').length+recycledTraffic.filter(a=>a.a.g.userData.kind==='bus').length;if(count>=Math.round(CITY_BUS_CAP*(peak?1:act.night?.48:.78))||ai.length+recycledTraffic.length>=CITY_FLEET_CAP)return;let activeBuses=ai.filter(a=>a.g.userData.kind==='bus'),stops=transitStops.map(q=>({q,score:activeBuses.filter(a=>Math.hypot(a.g.position.x-q.p.x,a.g.position.z-q.p.z)<280).length*320+Math.abs(Math.hypot(q.p.x-x,q.p.z-z)-700)*.35-busDemand(q)*12-(isTransferStop(q)?120:0)})).sort((a,b)=>a.score-b.score).map(a=>a.q);for(let b of stops){let e=b.e,t=(b.dir===1?b.t:1-b.t)-43/b.length,start=Math.min(.4,mouth(e,b.dir===1?e.a:e.b)/e.len)+10/e.len;if(t<start)continue;let p=trafficLane({e,dir:b.dir,li:0,g:{userData:{kind:'bus'}}},t);if(Math.hypot(p.p.x-x,p.p.z-z)<160||[...peers.values()].some(a=>a.pos.distanceTo(p.p)<150)||ai.some(a=>a.g.position.distanceTo(p.p)<26)||!roadFootprint(p.p.x,p.p.z,p.p.y,0)||laneWorkGap({e,dir:b.dir,t,g:{userData:{hitL:9}}},0)<32)continue;if(t>signalSpawnLimit(e,b.dir,{userData:{hitL:9}}))continue;let usedIds=new Set(ai.map(a=>a.index));for(let r of recycledTraffic)usedIds.add(r.a.index);while(usedIds.has(busSerial))busSerial++;let id=busSerial++;if(b.region?.startsWith('gold')){let used=new Set(ai.map(a=>a.index));for(let r of recycledTraffic)used.add(r.a.index);for(let k=9350;k<9370;k++)if(!used.has(k)){id=k;break;}}let g=heavyVehicle(id,'bus');g.position.copy(p.p);g.rotation.y=Math.atan2(-p.d.x,-p.d.z);ai.push({g,e,dir:b.dir,t,v:0,index:id,li:0,step:0});break;}}function clearStuckStationBuses(now){const remove=new Set();for(let a of ai){if(a.g.userData.kind!=='bus'||a.curve){a.stationStuckSince=null;continue;}let bay=a.e.busBay,near=bay&&bay.dir===a.dir&&Math.abs(a.t-(a.dir===1?bay.t:1-bay.t))*a.e.len<=25;if(!near||a.v>.45){a.stationStuckSince=null;continue;}if(a.stationStuckSince==null)a.stationStuckSince=a.dwellUntil>now?Math.min(now,a.dwellUntil-BUS_STOP_MS):now;if(a.dwellUntil>now||now-a.stationStuckSince<=18000)continue;remove.add(a);let p=a.g.position,h=a.g.rotation.y,dx=-Math.sin(h),dz=-Math.cos(h),closest=null,best=Infinity;for(let b of ai){if(a===b||b.v>.8||Math.abs(b.g.position.y-p.y)>3||Math.cos(b.g.rotation.y-h)<.8)continue;let q=b.g.position,along=(q.x-p.x)*dx+(q.z-p.z)*dz,side=Math.abs((q.x-p.x)*dz-(q.z-p.z)*dx),maxAhead=(a.g.userData.hitL||8.5)+(b.g.userData.hitL||4.73)+14;if(along>0&&along<maxAhead&&side<(a.g.userData.hitW||2.2)+(b.g.userData.hitW||2.2)-.15&&along<best){best=along;closest=b;}}if(closest)remove.add(closest);}for(let i=ai.length-1;i>=0;i--)if(remove.has(ai[i]))recycleTrafficAt(i,now);}
// Gradual nearby traffic refill; the host owns all cars and distributes their
// existing network IDs. A hard fleet cap prevents a growing CPU/network load.
let lastLocalCarDispatch=0;
function maintainLocalCars(now){
 if(!spawnStarted||now-lastLocalCarDispatch<(perfFrameAverage>40?2400:1100))return;
 lastLocalCarDispatch=now;
 let activity=cityActivity(),slow=perfFrameAverage>40||perfMode==='low',radius=slow?750:950,target=Math.round((slow?125:175)*(activity.night?.58:activity.morning||activity.evening?1.32:1)),cap=CITY_FLEET_CAP-Math.max(0,CITY_BUS_CAP-ai.filter(a=>a.g.userData.kind==='bus').length-recycledTraffic.filter(a=>a.a.g.userData.kind==='bus').length)-Math.max(0,CITY_SERVICE_CAP-cityServiceCount());
 let near=ai.filter(a=>!a.g.userData.overlapHidden&&Math.hypot(a.g.position.x-x,a.g.position.z-z)<radius);
 if(near.length>=target)return;
 // Preserve the synchronized fleet limit. At capacity, reuse distant ordinary cars instead of spawning unlimited vehicles.
 let atCap=ai.length+recycledTraffic.length>=cap,trafficCost=frameMetrics['traffic and signals']?.avg||0,relocate=atCap||trafficCost>8;
 let peerPositions=[...peers.values()],donor=null;
 if(relocate){let best=0;for(let a of ai){let p=a.g.position,d=Math.hypot(p.x-x,p.z-z);if(d<Math.max(1350,perfViewRange+300)||d<=best||specialTraffic(a)||a.g.userData.service||a.g.userData.kind&&a.g.userData.kind!=='car'||a.curve||a.recovery||a.dwellUntil>now||incidentActive(a,now)||a.impactRemaining>0||a.laneShift||peerPositions.some(q=>Math.hypot(q.pos.x-p.x,q.pos.z-p.z)<1450))continue;best=d;donor=a;}if(!donor)return;}
 let busy=new Set(ai.map(a=>a.index));for(let r of recycledTraffic)busy.add(r.a.index);
 let exotic=x>4400,first=exotic?9140:12000,last=exotic?9199:12500,id=first;
 while(id<=last&&busy.has(id))id++;if(!donor&&id>last)return;if(donor)id=donor.index;
 let roads=edges.filter(e=>!e.dirt&&!e.parking&&!e.oneWay&&!e.busOnly&&e.len>70&&Math.min(Math.hypot(e.p.x-x,e.p.z-z),Math.hypot(e.q.x-x,e.q.z-z),Math.hypot((e.p.x+e.q.x)/2-x,(e.p.z+e.q.z)/2-z))<radius+100);
 let candidates=[],counts=trafficRegionCounts(),spawnGrid=new Map();for(let a of ai){let p=a.g.position;spatialAdd(spawnGrid,{p,r:24},p.x-24,p.x+24,p.z-24,p.z+24);}for(let g of parkedCars){let p=g.position;spatialAdd(spawnGrid,{p,r:20},p.x-20,p.x+20,p.z-20,p.z+20);}
 for(let e of roads){
  for(let dir of e.flowDir?[e.flowDir]:[1,-1]){
   let start=Math.min(.4,mouth(e,dir===1?e.a:e.b)/e.len)+12/e.len,end=1-Math.min(.4,mouth(e,dir===1?e.b:e.a)/e.len)-12/e.len;if(end<=start)continue;
   let min=regularLane(e),n=Math.max(min+1,Math.min(e.lanes||1,endLanes(e,e.a),endLanes(e,e.b)));
   for(let li=min;li<n;li++)for(let t of [start+(end-start)*.25,(start+end)/2,start+(end-start)*.75]){
    if(t>signalSpawnLimit(e,dir,{userData:{hitL:8}}))continue;let q=lane(e,dir,t,li),p=q.p,d=Math.hypot(p.x-x,p.z-z);
    if(d<135||d>radius||!roadFootprint(p.x,p.z,p.y,0)||laneWorkGap({e,dir,t,g:{userData:{hitL:5}}},li)<30)continue;
    if(spatialAt(spawnGrid,p.x,p.z).some(o=>Math.abs(o.p.y-p.y)<4&&(o.p.x-p.x)**2+(o.p.z-p.z)**2<o.r*o.r))continue;
    if(peerPositions.some(a=>Math.hypot(a.pos.x-p.x,a.pos.z-p.z)<140))continue;
    let ahead=((p.x-x)*-Math.sin(h)+(p.z-z)*-Math.cos(h))/d;
    candidates.push({e,dir,li,t,score:Math.abs(d-radius*.75)+Math.max(0,ahead)*75-100*Math.max(0,1-(counts[trafficRegion(e)]||0)/trafficRegionTargets[trafficRegion(e)])-(e.high?45:0)-70*(cityTrafficWeight(e,dir,activity)-1)});
   }
  }
 }
 if(!candidates.length)return;
 candidates.sort((a,b)=>a.score-b.score);let k=candidates[Math.floor((now/1700)%Math.min(6,candidates.length))];
 let kind=k.e.high||trafficRegion(k.e)==='desert'?(id%7===0?'truck':id%5===0?'van':'car'):'car',g=donor?donor.g:trafficCar(id,kind),q=trafficLane({...k,g},k.t);if(donor){ai.splice(ai.indexOf(donor),1);delete g.userData.stuckHidden;g.userData.overlapHidden=false;}
 g.position.copy(q.p);g.position.y+=.15;g.rotation.y=Math.atan2(-q.d.x,-q.d.z);
 g.visible=false;ai.push({g,e:k.e,dir:k.dir,li:k.li,t:k.t,v:Math.min(10,speedLimit(k.e)*.24),index:id,step:0});
}

// Fill the remaining fleet gradually, using existing geometry templates and a spatial occupancy grid.
// No extra render cameras or individual point lights are created for the added cars.
let globalCarSerial=16000,lastGlobalCarDispatch=0,globalRoadCursor=0,globalRoadPool=null;
function maintainGlobalCars(now){
 if(!spawnStarted||!ownsCitySimulation()||now-lastGlobalCarDispatch<(perfFrameAverage>35?1600:750))return;
 lastGlobalCarDispatch=now;let total=ai.length+recycledTraffic.length;
 if(total>=CITY_FLEET_CAP)return;
 let buses=ai.filter(a=>a.g.userData.kind==='bus').length+recycledTraffic.filter(r=>r.a.g.userData.kind==='bus').length;
 if(total>=Math.min(CITY_FLEET_CAP-Math.max(0,CITY_BUS_CAP-buses),Math.round(CITY_FLEET_CAP*(cityActivity().night?.72:1))))return;
 globalRoadPool??=edges.filter(e=>!e.parking&&!e.dirt&&!e.oneWay&&!e.busOnly&&!e.golden&&e.len>95);
 if(!globalRoadPool.length)return;
 const occupied=new Map(),players=[{x,z},...Array.from(peers.values(),a=>a.pos)];
 for(let a of ai){let p=a.g.position;spatialAdd(occupied,{p,r:(a.g.userData.hitL||4.7)+11},p.x-25,p.x+25,p.z-25,p.z+25);}
 for(let g of parkedCars){let p=g.position;spatialAdd(occupied,{p,r:18},p.x-20,p.x+20,p.z-20,p.z+20);}
 const used=new Set(ai.map(a=>a.index));for(let r of recycledTraffic)used.add(r.a.index);
 let added=0,budget=perfFrameAverage>35?1:3;
 for(let attempt=0;attempt<30&&added<budget&&total+added<CITY_FLEET_CAP-Math.max(0,CITY_BUS_CAP-buses);attempt++){
  let n=globalRoadCursor++,e=globalRoadPool[n%globalRoadPool.length],dir=e.flowDir||((Math.floor(n/globalRoadPool.length)+n)%2?1:-1);
  let start=Math.min(.4,mouth(e,dir===1?e.a:e.b)/e.len)+13/e.len,end=1-Math.min(.4,mouth(e,dir===1?e.b:e.a)/e.len)-13/e.len;
  if(end<=start)continue;
  let li=n%Math.max(1,Math.min(e.lanes||1,endLanes(e,e.a),endLanes(e,e.b))),t=start+(end-start)*[.26,.50,.74][Math.floor(n/7)%3];
  if(t>signalSpawnLimit(e,dir,{userData:{hitL:5}})||laneWorkGap({e,dir,t,g:{userData:{hitL:5}}},li)<35)continue;
  let q=lane(e,dir,t,li),p=q.p;
  if(players.some(a=>Math.hypot(a.x-p.x,a.z-p.z)<180)||!roadFootprint(p.x,p.z,p.y,0)||spatialAt(occupied,p.x,p.z).some(o=>Math.abs(o.p.y-p.y)<4&&Math.hypot(o.p.x-p.x,o.p.z-p.z)<o.r))continue;
  let id=-1;for(let k=17000;k<17015;k++)if(!used.has(k)){id=k;break;}if(id<0){while(used.has(globalCarSerial)||globalCarSerial>=17000&&globalCarSerial<17015)globalCarSerial++;id=globalCarSerial++;}else if(e.len<150||players.some(a=>Math.hypot(a.x-p.x,a.z-p.z)<260))continue;let g=trafficCar(id,'car');used.add(id);
  g.position.copy(p);g.position.y+=.15;g.rotation.y=Math.atan2(-q.d.x,-q.d.z);g.visible=false;
  ai.push({g,e,dir,t,li,v:Math.min(g.userData.service?5:8,npcRoadSpeed(e)*.35),index:id,step:0});
  spatialAdd(occupied,{p:g.position,r:20},p.x-25,p.x+25,p.z-25,p.z+25);added++;
 }
}

function cleanupStoppedTraffic(now){maintainSpecialTraffic(now);maintainBusFleet(now);maintainGlobalCars(now);maintainLocalCars(now);for(let i=ai.length-1;i>=0;i--){let a=ai[i],p=a.g.position;if(a.ems485||a.specialPark||incidentActive(a,now)||a.recovery||a.dwellUntil>now||!a.curve&&trafficSignalIndex?.get(a.dir===1?a.e.b:a.e.a)?.get(a.e)?.state!==undefined&&signalMustStop(a,trafficSignalIndex.get(a.dir===1?a.e.b:a.e.a).get(a.e))&&a.t>=signalStopT(a,trafficSignalIndex.get(a.dir===1?a.e.b:a.e.a).get(a.e))-.02){a.stopSince=now;continue;}if(!a.stopAnchor||p.distanceTo(a.stopAnchor)>.12){a.stopAnchor=p.clone();a.stopSince=now;continue;}if(a.directorContactAt&&now-a.directorContactAt>12000&&now-a.stopSince>12000&&!a.recovery&&Math.hypot(p.x-x,p.z-z)>55){a.directorContactAt=null;recycleTrafficAt(i,now);continue;}if(a.e.high&&!a.e.ramp&&now-a.stopSince>=18000){let near=ai.filter(b=>b!==a&&Math.abs(b.g.position.x-p.x)<150&&Math.abs(b.g.position.z-p.z)<150),gap=npcLaneOccupancy(a,a.li,near),id=a.dir===1?a.e.b:a.e.a;if(gap.front>25&&!a.laneShift&&!a.recovery&&!a.mergeOut&&(!a.curve||a.curveWait>12)){a.planned=null;let k=plannedTrafficMove(a,id);if(!k||a.curveWait>12||now-a.stopSince>30000){if(Math.hypot(p.x-x,p.z-z)>35){recycleTrafficAt(i,now);continue;}}}}if(now-a.stopSince>=35000&&Math.hypot(p.x-x,p.z-z)>140){recycleTrafficAt(i,now);}}if(now-lastTrafficRecycle<600||!recycledTraffic.length)return;lastTrafficRecycle=now;let entry=recycledTraffic[0];if(entry.after>now)return;let a=entry.a;a.specialPark=null;let counts=trafficRegionCounts(),pool=edges.slice().sort((e,k)=>((counts[trafficRegion(e)]||0)/trafficRegionTargets[trafficRegion(e)])-((counts[trafficRegion(k)]||0)/trafficRegionTargets[trafficRegion(k)])||Math.sin((e.a+e.b)*13+a.index)-Math.sin((k.a+k.b)*13+a.index));for(let e of pool){if(e.dirt||e.parking||e.oneWay||e.len<65||e.busOnly&&a.g.userData.kind!=='bus')continue;let dir=e.flowDir||((a.index%2)?1:-1),t=Math.min(.42,signalSpawnLimit(e,dir,a.g)),li=a.g.userData.kind==='bus'?0:regularLane(e),p=trafficLane({e,dir,li,g:a.g},t);if(t<Math.min(.4,mouth(e,dir===1?e.a:e.b)/e.len)||laneWorkGap({e,dir,t,g:a.g},li)<30)continue;if(Math.hypot(p.p.x-x,p.p.z-z)<250||ai.some(b=>b.g.position.distanceTo(p.p)<22)||parkedCars.some(g=>g.position.distanceTo(p.p)<22)||[...peers.values()].some(b=>b.pos.distanceTo(p.p)<90))continue;a.g.position.copy(p.p);a.g.rotation.y=Math.atan2(-p.d.x,-p.d.z);Object.assign(a,{e,dir,t,li,v:0,curve:null,next:null,junction:null,signalCommit:null,planned:null,laneShift:null,npcSignal:0,laneChangeCooldown:0,ringSteps:0,u:0,dwellUntil:0,servedBay:null,braking:false,stopSince:now,stopAnchor:p.p.clone(),incidentUntil:0,impactRemaining:0,impactCooldown:0,impactOffsetX:0,impactOffsetZ:0,impactVX:0,impactVZ:0});delete a.g.userData.stuckHidden;a.g.userData.overlapHidden=false;a.g.visible=true;scene.add(a.g);ai.push(a);recycledTraffic.shift();break;}}
const BUS_STOP_MS=6000;var incidentNextCheck=0,incidentNextAmbient=0,incidentWarningAt=0,incidentAmber=null;const roadWorkSites=[],roadWorkByEdge=new Map(),incidentConeGroups=new Map();let incidentConeGeo=null,incidentConeStripe=null,incidentConeBase=null;const motionProfiles={car:{acc:8.6,brake:11.5,turn:13.2,headway:1.15,gap:3.8,roll:.010,pitch:.010},van:{acc:6.2,brake:9.5,turn:11.4,headway:1.35,gap:4.6,roll:.013,pitch:.012},bus:{acc:4.0,brake:7.5,turn:9.6,headway:1.65,gap:5.8,roll:.015,pitch:.016},truck:{acc:3.6,brake:7,turn:9.0,headway:1.75,gap:6.2,roll:.013,pitch:.018}};
function vehicleMotionProfile(kind){return motionProfiles[kind]||motionProfiles.car;}
const npcPersonalities=[{name:'patient',speed:.78,acc:.70,headway:1.38,brake:.95,turn:.84},{name:'normal',speed:.94,acc:.88,headway:1.06,brake:1,turn:1},{name:'confident',speed:1,acc:1,headway:1,brake:1,turn:1},{name:'careful',speed:.84,acc:.76,headway:1.52,brake:1.05,turn:.8},{name:'efficient',speed:.96,acc:.94,headway:1.1,brake:1,turn:.95},{name:'smooth',speed:.90,acc:.65,headway:1.28,brake:.89,turn:.88},{name:'commuter',speed:.98,acc:.97,headway:1.05,brake:1,turn:.97}];
const specialPersonalities=[{name:'impatient',speed:1.18,acc:1,headway:1,brake:1,turn:1},{name:'restless',speed:1.28,acc:1,headway:1,brake:1,turn:1},{name:'erratic',speed:1.12,acc:1,headway:1,brake:1,turn:1},{name:'variable',speed:1.23,acc:1,headway:1,brake:1,turn:1}];
function npcPersonality(a){return specialTraffic(a)?specialPersonalities[a.index-SPECIAL_TRAFFIC_BASE]:npcPersonalities[Math.floor(metroHash(a.index,449)*npcPersonalities.length)%npcPersonalities.length];}
function npcPersonalSpeed(a,person){const base=npcRoadSpeed(a.e),responding=a.g?.userData?.service==='Ambulance'&&a.ems485?.phase==='dispatch';if(responding)return Math.max(base,Math.min(speedLimit(a.e)*.88,base*1.32));return specialTraffic(a)&&!a.e.oneWay&&!a.e.ramp&&!a.e.busBay?Math.min(90,base*person.speed):base*Math.min(1,person.speed);}
function metroEmsRedClear489(a,head){
 let j=head?.junction,job=metroEmsJobs489().find(q=>q.unit===a&&q.phase==='dispatch');
 if(!job||head.state!==0||a.v>8.5||!j||['yellow','clear','walk','pedClear','prepare'].includes(j.mode)||crossingWindows(j).length||a.e.high||a.e.ramp)return false;
 let id=a.dir===1?a.e.b:a.e.a,remaining=(1-a.t)*a.e.len-mouth(a.e,id);if(remaining>Math.max(28,a.v*2.5))return false;
 let move=signalPlanMove(j,head),plan=a.planned||a.next||plannedTrafficMove(a,j.id);if(!move||!plan||!move.exits.includes(plan.e))return false;
 let center=nodes[j.id];
 for(let b of ai){if(b===a||!b.g?.parent)continue;let d=Math.hypot(b.g.position.x-center.x,b.g.position.z-center.z);if(d<27&&(b.curve&&b.junction===j||j.heads.some(h=>h.e===b.e&&b.dir===h.dir)))return false;}
 if(Math.hypot(x-center.x,z-center.z)<18)return false;
 if([...peers.values()].some(b=>Math.hypot(b.pos.x-center.x,b.pos.z-center.z)<18))return false;
 if(parkedCars.some(b=>Math.hypot(b.position.x-center.x,b.position.z-center.z)<18))return false;
 return true;
}
function specialSignalException(a,head){
 if(a.g?.userData?.service==='Ambulance'&&metroEmsRedClear489(a,head))return true;
 if(!specialTraffic(a)||head.state!==0||head.junction?.mode!=='green'||crossingWindows(head.junction).length||a.e.high||a.e.ramp)return false;return (a.step+a.index)%7===0;
}
function specialParkingTarget(a,now){if(!specialTraffic(a)||a.curve||a.laneShift||a.li!==0||now<(a.specialParkAfter??0)||!a.e.parkingBay||a.e.parkingBay.side!==a.dir)return null;let q=cityPublicParking.find(v=>v.street&&v.e===a.e);if(!q)return null;return q.slots.filter(v=>!v.reserved&&!parkedCars.some(g=>Math.hypot(g.position.x-v.x,g.position.z-v.z)<12)&&!ai.some(b=>b!==a&&Math.hypot(b.g.position.x-v.x,b.g.position.z-v.z)<13)&&Math.hypot(x-v.x,z-v.z)>18).map(v=>({...v,progress:a.dir===1?v.t:1-v.t})).filter(v=>v.progress>=a.t&&v.progress-a.t<.20).sort((u,v)=>u.progress-v.progress)[0]||null;}
function specialParkingTick(a,now,dt){let p=a.specialPark;if(!p)return false;let g=a.g;if(p.phase==='park'&&now<p.until){a.v=0;a.braking=true;return true;}if(p.phase==='park'){p.phase='exit';p.u=0;}let u=Math.min(1,p.u+dt*.44),q=p.phase==='exit'?p.to.clone().lerp(p.from,smooth(u)):p.from.clone().lerp(p.to,smooth(u));if(vehicleHitsPlayer(g,q,g.rotation.y)||ai.some(b=>b!==a&&Math.abs(b.g.position.y-q.y)<3&&Math.hypot(b.g.position.x-q.x,b.g.position.z-q.z)<12)||parkedCars.some(b=>b!==g&&Math.hypot(b.position.x-q.x,b.position.z-q.z)<10)||[...peers.values()].some(b=>b.pos.distanceTo(q)<12))return true;g.position.copy(q);p.u=u;a.v=0;a.braking=true;if(u>=1){if(p.phase==='entry'){p.phase='park';p.until=now+5000;a.dwellUntil=p.until;}else{a.specialPark=null;a.dwellUntil=0;a.specialParkAfter=now+45000;}}return true;}
function incidentActive(a,now=performance.now()){return !!a&&Number.isFinite(a.incidentUntil)&&a.incidentUntil>now;}
function markTrafficIncident(a,now,force=4){if(!a||a.parked||a.recovery||!a.g?.parent)return;let seconds=Math.min(26,Math.max(8,6+force*.9));a.incidentUntil=Math.max(a.incidentUntil||0,now+seconds*1000);a.braking=true;roadFlowStamp=-Infinity;}
function incidentSpeedFactor(grip,kind){return Math.max(.48,Math.min(1,Math.sqrt(Math.max(.25,grip))*(kind==='bus'||kind==='truck'?.97:1)));}
function incidentVisual(a,now){let g=a.g,active=incidentActive(a,now);if(!active&&!g._hazardLamps)return;if(!g._hazardLamps){let group=new T.Group(),w=g.userData.hitW||2,l=g.userData.hitL||4;incidentAmber??=new T.MeshStandardMaterial({color:0xffb528,emissive:0xff9a19,emissiveIntensity:2.4});for(let side of [-1,1])for(let end of [-1,1]){let lamp=new T.Mesh(new T.BoxGeometry(.42,.20,.10),incidentAmber);lamp.position.set(side*w*.75,1.08,end*(l-.02));group.add(lamp);}g.add(group);g._hazardLamps=group;}g._hazardLamps.visible=active&&Math.floor(now/400)%2===0;}
function makeIncidentCone(group){incidentConeGeo??=new T.CylinderGeometry(.045,.35,.94,12);incidentConeStripe??=new T.CylinderGeometry(.122,.174,.15,12);incidentConeBase??=new T.BoxGeometry(.78,.09,.78);let g=new T.Group();let base=new T.Mesh(incidentConeBase,M(0x292e32)),cone=new T.Mesh(incidentConeGeo,M(0xf47721)),stripe=new T.Mesh(incidentConeStripe,M(0xf6f3e6)),stripe2=new T.Mesh(incidentConeStripe,M(0xf6f3e6));base.position.y=.045;cone.position.y=.55;stripe.position.y=.68;stripe2.position.y=.43;stripe2.scale.set(1.55,1,1.55);g.add(base,cone,stripe,stripe2);group.add(g);return g;}
function placeCone(g,e,dir,t,li,offset=0){let q=lane(e,dir,T.MathUtils.clamp(t,0,1),li),p=q.p.clone().addScaledVector(new T.Vector3(-q.d.z,0,q.d.x),offset);g.position.set(p.x,p.y+.18,p.z);return {x:p.x,y:p.y+.18,z:p.z};}
function syncIncidentCones(now){for(let w of roadWorkSites){w.group.visible=Math.hypot(w.p.x-x,w.p.z-z)<perfTrafficRange+100;let flash=Math.floor(now/400)%2===0;for(let l of w.lights||[])l.visible=flash;}let active=new Set();for(let a of ai){if(!incidentActive(a,now)||a.curve||a.e.parking||a.e.dirt||a.g.userData.overlapHidden)continue;active.add(a.index);let item=incidentConeGroups.get(a.index);if(!item){let group=new T.Group();scene.add(group);item={group,cones:Array.from({length:4},()=>makeIncidentCone(group)),points:[]};incidentConeGroups.set(a.index,item);}item.points=[];let l=a.g.userData.hitL||4.7,lo=Math.min(.4,mouth(a.e,a.dir===1?a.e.a:a.e.b)/a.e.len);for(let i=0;i<item.cones.length;i++){let t=a.t-(l+2+i*2.8)/a.e.len,cone=item.cones[i];cone.visible=t>lo+.01;if(cone.visible)item.points.push(placeCone(cone,a.e,a.dir,t,a.li,(i-1.5)*.9));}item.group.visible=Math.hypot(a.g.position.x-x,a.g.position.z-z)<perfTrafficRange+80;}
for(let [id,o] of incidentConeGroups)if(!active.has(id)){scene.remove(o.group);incidentConeGroups.delete(id);}}
// Work zones are visual game objects only; all placement uses the same road lane geometry as traffic.
function workZoneLayout(e,dir,li,start,end){let L=(end-start)*e.len,laneWidth=e.w/(2*e.lanes),taper=Math.min(L*.42,e.high?42:24);return {L,laneWidth,taper,half:laneWidth*.5,openSide:li===0?-1:1};}
function roadWorkDressing(site){
 const {e,dir,li,start,end,group:g,points}=site,{L,laneWidth,taper,half,openSide}=workZoneLayout(e,dir,li,start,end);
 site.openSide=openSide;site.lights=site.lights||[];site.obstacles=[];site.navEquipment=[];site.taper=taper;
 const add=(m,offset=0)=>{let q=lane(e,dir,T.MathUtils.clamp(start+m/e.len,0,1),li),o=new T.Group();o.position.copy(q.p).addScaledVector(new T.Vector3(-q.d.z,0,q.d.x),offset);o.position.y+=.15;o.rotation.y=Math.atan2(-q.d.x,-q.d.z);g.add(o);return o;};
 const block=(o,w,l)=>site.obstacles.push({p:o.position.clone(),h:o.rotation.y,w:w/2,l:l/2});
 const lamp=(o,x,y,z)=>{let m=box(.16,.16,.11,0xffae34,x,y,z,o);m.material=new T.MeshBasicMaterial({color:0xffbe38,toneMapped:false});site.lights.push(m);return m;};
 const cone=(m,off)=>points.push(placeCone(makeIncidentCone(g),e,dir,start+m/e.len,li,off));
 const boundary=openSide*(half-.65),outer=-openSide*(half-.70),bodyWidth=Math.min(laneWidth-1.8,5.8);
 site.width=bodyWidth;
 // Continuous tapered closure followed by a clear buffer, then the equipment.
 const count=Math.max(5,Math.ceil(taper/4));
 for(let i=0;i<=count;i++)cone(taper*i/count,outer+(boundary-outer)*i/count);
 for(let m=taper+4;m<L-2;m+=5.5)cone(m,boundary);
 for(let m=taper+5;m<L-4;m+=11){let o=add(m,boundary-openSide*.35);
  box(.65,.12,1.0,0x303437,0,.06,0,o);box(.32,.82,.18,0xf6f0e5,0,.55,0,o);
  for(let j=0;j<3;j++){let stripe=box(.34,.18,.20,0xe75c25,0,.30+j*.25,0,o);stripe.rotation.z=.25;}lamp(o,0,1.05,.10);
 }
 // Temporary resurfacing meshes follow the road height at every sample.
 for(let m=taper+3;m<L-2;m+=2.4){let o=add(m),c=Math.floor(m/2.4)%3;box(bodyWidth,.025,Math.min(2.4,L-m),[0x34373b,0x484a4b,0x414345][c],0,.025,0,o);
  for(let j=-2;j<=2;j++)box(.035,.008,2.15,0x555658,j*bodyWidth*.18,.042,0,o);
 }
 // Arrow board trailer is positioned in the closed lane, facing approaching traffic.
 let sign=add(Math.max(taper+2,Math.min(taper+6,L-14)));site.board=sign.position.clone();
 box(2.5,.25,2.6,0x4a5053,0,.36,0,sign);for(let s of [-1,1]){let wheel=cyl(.34,.22,0x25282a,s*1.12,.34,0,sign);wheel.rotation.z=Math.PI/2;box(.14,1.85,.14,0x777e82,s*.85,1.19,0,sign);}
 box(2.7,1.3,.18,0x282d30,0,1.83,.06,sign);box(2.8,.13,.26,0xf3d641,0,1.12,.06,sign);
 // Local +X points toward the open lane for the displayed arrow.
 let arrow=-openSide;
 for(let i=0;i<5;i++)lamp(sign,-.82+i*.38,1.83,.20);
 for(let i=1;i<=2;i++)for(let s of [-1,1])lamp(sign,arrow*(.82-i*.31),1.83+s*i*.23,.20);
 block(sign,2.7,2.6);
 // Different roadworks: a compact roller, a road paver, or a service pickup.
 let m=taper+(L-taper)*.63;
 if(L-taper>22){
  let o=add(m,0),kind=site.kind||'resurfacing';site.navEquipment.push({p:o.position.clone(),kind});
  if(kind==='roller'){
   for(let z of [-1.55,1.55]){let drum=cyl(.79,2.5,0x777c7d,0,.80,z,o);drum.rotation.z=Math.PI/2;for(let s of [-1,1])box(.15,.35,.34,0x4b5155,s*1.29,.81,z,o);}
   box(2.35,.66,3.3,0xe3a928,0,1.22,0,o);box(1.2,.72,1.3,0xc99523,0,1.85,.15,o);
   for(let x of [-.92,.92])for(let z of [-.65,.65])box(.085,1.48,.085,0x464b4d,x,2.28,z,o);
   box(2.15,.13,1.8,0xe7b52d,0,3.02,0,o);box(.95,.70,.1,0x4a626a,0,2.45,-.63,o);lamp(o,.72,3.18,.25);block(o,2.7,4.8);
  }else if(kind==='utility'){
   box(2.7,.28,4.8,0x464b50,0,.63,0,o);
   for(let x of [-1.15,1.15])for(let z of [-1.6,1.6]){let wh=cyl(.53,.35,0x24282b,x,.55,z,o);wh.rotation.z=Math.PI/2;}
   box(2.6,1.25,2.1,0xe6b336,0,1.32,-1.25,o);box(2.15,.61,.12,0x435e6b,0,1.76,-2.32,o);box(2.6,.72,2.4,0xe3ab25,0,1.0,1.1,o);box(2.2,.12,1.95,0x737a7c,0,1.44,1.1,o);
   for(let j=0;j<6;j++)box(.30,.21,.10,j%2?0xf5ead5:0xe7632a,-.8+j*.32,.91,2.34,o);lamp(o,-.8,2.13,-1.25);lamp(o,.8,2.13,-1.25);block(o,2.8,5);
  }else{
   for(let side of [-1,1]){box(.54,.63,3.8,0x353a3d,side*1.02,.38,0,o);for(let j=0;j<6;j++)box(.57,.07,.38,0x626769,side*1.02,.07,-1.5+j*.59,o);}
   box(2.6,.85,3.1,0xe9ad24,0,.98,.18,o);box(2.55,.55,1.8,0x565c5d,0,1.60,-.65,o);
   for(let side of [-1,1])box(.12,.85,.12,0x4d5355,side*.95,2.05,.4,o);box(2.2,.13,1.5,0xe5b634,0,2.57,.25,o);
   box(2.9,.32,.9,0x54585b,0,.38,2.12,o);box(2.85,.44,1.05,0xc58d22,0,.74,-2.03,o);lamp(o,.8,2.72,.3);block(o,3.0,5.2);
  }
 }
 // Red-white end barrier and small stacks of construction supplies, inside the closed lane.
 if(L-taper>32){let o=add(L-5);site.navEquipment.push({p:o.position.clone(),kind:'barrier'});box(2.5,.48,.68,0xaaa9a1,0,.24,0,o);box(2.22,.22,.36,0xc3c2b8,0,.56,0,o);box(2.7,.14,.75,0x353b3f,0,.07,0,o);box(2.7,.53,.20,0xe7e4d9,0,.72,0,o);for(let j=0;j<5;j++){let q=box(.25,.52,.03,0xe7642d,-1.04+j*.52,.72,.12,o);q.rotation.z=-.30;}for(let s of [-1,1]){box(.12,1.05,.12,0x646b6d,s*1.12,.53,0,o);lamp(o,s*1.12,1.12,.08);}block(o,2.7,.8);}
 // Advance warning signs use the shoulder when sufficient space is available.
 const lo=Math.min(.4,mouth(e,dir===1?e.a:e.b)/e.len);
 for(let back of (e.high?[90,43]:[38,19])){let m=-Math.min(back,(start-lo)*e.len-9);if(m>=-7)continue;
  let o=add(m,-openSide*(half+1.1));box(.8,.1,.8,0x33393d,0,.05,0,o);box(.09,1.7,.09,0x777d80,0,.85,0,o);let plate=box(1.15,1.15,.08,0xef9632,0,1.75,.06,o);plate.rotation.z=Math.PI/4;
  let cv=document.createElement('canvas');cv.width=cv.height=96;let c=cv.getContext('2d');c.fillStyle='#252a2d';c.textAlign='center';c.textBaseline='middle';c.font='bold 72px Arial';c.fillText(back>40?'!':'↖',48,50);
  let tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;let icon=new T.Mesh(new T.PlaneGeometry(.82,.82),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}));icon.position.set(0,1.75,.12);o.add(icon);
 }
 // Merge static meshes within each zone into batches; keep flashing lights separately.
 let staticGroup=new T.Group();g.add(staticGroup);let flash=new Set(site.lights);
 for(let child of [...g.children]){if(child===staticGroup||child.children.some(q=>flash.has(q)))continue;g.updateMatrixWorld(true);staticGroup.attach(child);}
}
function installRoadWorkSites(){
 let selected=[],pool=edges.filter(e=>e.newCoastalRoad&&!e.skiTunnel&&!e.ramp&&!e.bridge&&!e.oneWay&&!e.dirt&&!e.parking&&!e.busOnly&&!e.busBay&&!e.taxiBay&&!e.parkingBay&&!e.auxiliary&&!e.widthProfiles&&(e.lanes||1)>=2&&e.len>=(e.high?330:205));
 pool.sort((a,b)=>Number(b.high)-Number(a.high)||b.len-a.len);
 for(let e of pool){if(selected.length>=5)break;if(e.high&&selected.filter(q=>q.e.high).length>=2)continue;
