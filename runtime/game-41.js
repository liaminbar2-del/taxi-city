
// v610: replacement vehicle geometry. Coordinates match the existing driving and collision systems.
const freshGlass610=new T.MeshPhysicalMaterial({color:0x7895a5,metalness:0,roughness:.10,transmission:.36,transparent:true,opacity:.66,depthWrite:false,side:T.DoubleSide});
const freshDark610=vehiclePaint(0x18222a),freshRubber610=vehiclePaint(0x15191d),freshChrome610=vehiclePaint(0xa9b6bc);
function freshBox610(g,w,h,d,c,x,y,z){
 const m=box(w,h,d,c,x,y,z,g);return m;
}
function freshWheel610(g,x,z,r,wide){
 const p=vehicleWheel(g,x,z,r,wide),face=Math.sign(x),hub=freshBox610(p,.035,r*.68,r*.68,0xc4cdd0,face*wide*.57,0,0);
 hub.rotation.z=Math.PI/4;
 for(let n=0;n<6;n++){let a=n*Math.PI/3,spoke=freshBox610(p,.038,r*.58,.075,0x88969d,face*(wide*.59+.025),Math.sin(a)*r*.24,Math.cos(a)*r*.24);spoke.rotation.x=a;}
 return p;
}
function freshCar610(g,idx,color,player=false){
 const spec=roadCarCatalog[idx%12],[name,shape,L0,W0,H0]=spec;
 const L=player?9.4*(idx===8?1.10:idx===9?.90:1):L0,W=player?4.04:W0,H=player?(shape==='suv'?4.06:shape==='coupe'?3.32:3.58):H0,l=L/2,w=W/2;
 const tall=shape==='suv',coupe=shape==='coupe',hatch=shape==='hatch',long=shape==='wagon',fast=shape==='fastback',mini=idx===9;
 const wheel=tall?.89:coupe?.77:.80,belt=tall?2.15:coupe?1.72:1.94,bonnet=coupe?1.53:tall?1.88:1.74;
 const front=-l*.63,rear=l*.64,roofFront=-l*(tall?.20:coupe?.03:mini?.22:.13),roofBack=l*(hatch?.65:long?.73:tall?.64:fast?.38:coupe?.18:.41);
 const brow=w*(idx===3||idx===10?.73:.82),roofW=w*(tall?.82:.76);
 const glass=formed(g,0x7895a5,[[-l*.52,w*.84,belt-.04,belt+.05],[roofFront,roofW,belt-.01,H-.08],[roofBack,roofW,belt-.01,H-.08],[l*(hatch?.87:long?.90:tall?.82:.70),w*.83,belt-.04,belt+.04]]);
 glass.material=freshGlass610;
 formed(g,color,[[-l,w*.78,.79,bonnet-.18],[-l+.24,w*.91,.69,bonnet-.04],[-l+.77,w,.56,bonnet],[-l*.35,w,.55,belt-.07],[l*.38,w,.55,belt-.07],[l-.74,w,.58,belt-.11],[l-.15,w*.90,.70,belt-.25],[l,w*.78,.82,belt-.33]],[[front,wheel],[rear,wheel]]);
 formed(g,color,[[roofFront-.13,roofW*.92,H-.18,H-.04],[roofFront+.09,roofW,H-.14,H],[roofBack-.09,roofW,H-.14,H],[roofBack+.10,roofW*.92,H-.18,H-.04]]);
 freshBox610(g,W*.82,.20,L*.87,0x202830,0,.62,0);
 for(let side of [-1,1]){
  for(let z of [front,rear]){freshWheel610(g,side*(w-.10),z,wheel,.62);carArchTrim(g,side*w,z,wheel,0x242b30);}
  for(let z of [roofFront,roofBack,(roofFront+roofBack)*.49]){let pillar=freshBox610(g,.10,H-belt+.05,.15,color,side*roofW,(H+belt)/2,z);pillar.rotation.x=z<0?-.12:.14;}
  freshBox610(g,.06,.13,roofBack-roofFront-.18,0xb6c6cc,side*roofW,belt+.08,(roofFront+roofBack)/2);
  freshBox610(g,.06,.10,L*.56,0x353d43,side*w,belt-.16,.07);
  freshBox610(g,.10,.13,L*.66,0x31383e,side*w,.79,0);
  for(let z of [0,l*.40]){freshBox610(g,.075,.12,.32,0xb3bcc1,side*(w+.025),belt-.27,z);freshBox610(g,.04,.44,.04,0x59636a,side*(w+.025),1.28,z-.14);}
  freshBox610(g,.46,.17,.25,0x25313a,side*(w+.18),belt+.23,-l*.38);
  freshBox610(g,.38,.21,.45,color,side*(w+.23),belt+.26,-l*.38);
  freshBox610(g,.07,.15,.30,0x9dafb8,side*(w+.44),belt+.25,-l*.38);
  freshBox610(g,w*.52,.20,.12,0xc8e4e7,side*w*.57,bonnet-.31,-l-.05).material=trafficFront;
  freshBox610(g,w*.50,.16,.12,0x222a32,side*w*.57,bonnet-.46,-l-.09);
  freshBox610(g,w*.49,.20,.12,0xb92834,side*w*.59,belt-.41,l+.045).material=trafficRear;
  freshBox610(g,w*.50,.065,.12,0xffa85b,side*w*.59,belt-.27,l+.05);
  freshBox610(g,.10,.11,L*.34,0x8e9ea7,side*w*.98,.91,.10);
 }
 if(idx===7||idx===11){freshBox610(g,W*.68,.055,.10,0xe5f0ec,0,bonnet-.26,-l-.10).material=trafficFront;freshBox610(g,W*.74,.06,.10,0xb42f37,0,belt-.36,l+.10).material=trafficRear;}
 const grille=idx===7?.13:idx===3||idx===10?.32:.46;
 freshBox610(g,W*.54,grille,.12,0x1b252c,0,bonnet-.63,-l-.07);
 for(let j=0;j<5;j++)freshBox610(g,W*.48,.022,.13,0x70818b,0,bonnet-.81+j*grille/4,-l-.14);
 freshBox610(g,W*.70,.17,.14,0x30363c,0,.85,-l-.10);
 freshBox610(g,W*.72,.18,.14,0x30363c,0,.84,l+.10);
 freshBox610(g,.70,.20,.08,0xe5e8e2,0,1.09,-l-.15);
 freshBox610(g,.70,.20,.08,0xe5e8e2,0,1.09,l+.15);
 if(tall||long){for(let side of [-1,1])freshBox610(g,.11,.10,(roofBack-roofFront)*.68,0x343f46,side*roofW*.74,H+.11,(roofFront+roofBack)/2);}
 if(coupe||fast)freshBox610(g,W*.63,.08,.28,color,0,belt+.08,l*.87);
 if(!player)metroTrafficCabin573(g,w,l,H,'car',shape);
 g.userData={hitW:w,hitL:l,bodyColor:color,bodyHeight:H,bodyType:shape,modelName:name,kind:'car'};
 return g;
}
function freshHeavy610(g,kind,idx,color,player=false){
 const bus=kind==='bus',truck=kind==='truck',van=kind==='van';
 const L=player?17:bus?[14.2,16.0,18.1,20.1,22.1][idx%5]:truck?[12.8,15.8,17.8][idx%3]:9.4;
 const W=player?4.28:bus?4.06:truck?4.17:3.72,H=player?4.62:bus?[4.34,4.48,4.62,4.67,4.75][idx%5]:truck?4.30:3.76,l=L/2,w=W/2,r=bus?.89:.85;
 const trim=idx%3;
 freshBox610(g,W*.84,.34,L*.90,0x202830,0,.69,0);
 if(bus){
  formed(g,color,[[-l,w*.83,.78,1.82],[-l+.42,w,.61,2.01],[l-.42,w,.61,2.01],[l,w*.83,.78,1.82]],[[-l*.69,r],[l*.48,r],[l*.70,r]]);
  formed(g,color,[[-l,w*.81,1.78,H-.40],[-l+.31,w*.98,1.78,H-.14],[-l+.80,w,1.78,H],[l-.70,w,1.78,H],[l,w*.80,1.78,H-.39]]);
  freshBox610(g,W*.81,1.70,.08,0x304d5e,0,3.24,-l-.055);
  freshBox610(g,W*.78,.16,.10,0x1f2c34,0,2.35,-l-.09);
  for(let side of [-1,1]){
   for(let z=-l+1.35;z<l-1;z+=2.02){freshBox610(g,.065,1.38,1.78,0x355569,side*(w+.018),3.25,z);freshBox610(g,.08,.065,1.82,0xa6bbc4,side*(w+.045),3.91,z);}
   freshBox610(g,.10,.13,L*.88,0xd7dde0,side*(w+.035),2.12,0);
   freshBox610(g,.11,.16,L*.87,0x2b353d,side*(w+.04),.93,0);
   let doors=idx===3?[-l+2.7,0,l-3.0]:idx===0?[-l+2.9]:[-l+2.9,l-3];
   for(let z of doors){if(player&&side>0)continue;freshBox610(g,.10,2.47,1.38,0x2b4858,side*(w+.068),2.48,z);for(let q of [-1,1])freshBox610(g,.13,2.46,.055,0xc4d2d6,side*(w+.13),2.48,z+q*.66);freshBox610(g,.14,.11,1.40,0xd7ad45,side*(w+.14),1.02,z);}
   freshBox610(g,.38,.62,.25,0x27363f,side*(w+.35),3.48,-l+.20);
   for(let z of [-l*.45,0,l*.46])freshBox610(g,.12,.10,.36,0xe6a74e,side*(w+.06),1.13,z);
  }
  freshBox610(g,W*.68,.33,.08,0x161e24,0,H-.40,-l-.10);
  freshBox610(g,W*.63,.14,.09,0xf0b449,0,H-.40,-l-.16);
  freshBox610(g,W*.72,.19,L*.52,0xc6d1d4,0,H+.07,.1);
  for(let z=-l*.42;z<l*.50;z+=1.1)freshBox610(g,W*.36,.035,.11,0x74858c,0,H+.19,z);
  g.userData.line=[12,24,36,48,71][idx%5];
 }else if(truck){
  const cabEnd=-l+5.3,cargoStart=cabEnd+.26;
  formed(g,color,[[-l,w*.78,.84,H-.42],[-l+.35,w*.93,.77,H-.17],[-l+.85,w,.71,H],[cabEnd-.38,w,.71,H],[cabEnd,w*.92,.78,H-.18]],[[-l+2.0,r]]);
  freshBox610(g,W*.80,1.13,.08,0x345161,0,H-1.07,-l-.08);
  for(let side of [-1,1]){
   freshBox610(g,.07,1.02,1.75,0x355366,side*(w+.03),H-1.08,-l+2.0);
   freshBox610(g,.08,.10,1.55,0x9caeb5,side*(w+.055),H-1.70,-l+2.0);
   freshBox610(g,.30,.55,.25,0x29353b,side*(w+.35),H-1.0,-l+.25);
  }
  if(idx%3===0){freshBox610(g,W*.91,H-1.48,l-cargoStart,0xe1e4e2,0,(H+1.48)/2,(cargoStart+l)/2);for(let side of [-1,1])for(let z=cargoStart+.55;z<l;z+=1.5)freshBox610(g,.055,H-1.55,.07,0x9aa9af,side*w,(H+1.48)/2,z);}
  else if(idx%3===1){freshBox610(g,W*.93,.18,l-cargoStart,0x424b51,0,1.32,(cargoStart+l)/2);for(let side of [-1,1]){freshBox610(g,.16,1.07,l-cargoStart,color,side*w,1.82,(cargoStart+l)/2);for(let z=cargoStart+.8;z<l-.4;z+=1.35)freshBox610(g,.09,.86,.09,0x9fa9ad,side*w,2.26,z);}}
  else{freshBox610(g,W*.92,H-1.60,l-cargoStart,0x889ba3,0,(H+1.60)/2,(cargoStart+l)/2);freshBox610(g,W*.96,.14,l-cargoStart,0x6b7e88,0,H+.04,(cargoStart+l)/2);for(let side of [-1,1])freshBox610(g,.12,.15,l-cargoStart,0xd6dde0,side*w,1.70,(cargoStart+l)/2);}
  freshBox610(g,W*.72,.83,.13,0x232e35,0,1.57,-l-.09);
  for(let j=0;j<5;j++)freshBox610(g,W*.68,.045,.13,0x83959d,0,1.29+j*.13,-l-.16);
 }else{
  formed(g,color,[[-l,w*.79,.76,1.60],[-l+.73,w,.66,2.05],[-l+1.62,w,.65,H-.18],[-l+2.6,w*.97,.65,H],[l-.28,w*.98,.66,H],[l,w*.84,.77,H-.24]],[[-l*.63,r],[l*.63,r]]);
  freshBox610(g,W*.79,1.20,.08,0x355062,0,H-1.03,-l+.12);
  for(let side of [-1,1]){freshBox610(g,.07,1.10,1.45,0x365465,side*(w+.02),H-.98,-l+1.92);freshBox610(g,.07,.10,L*.62,0x9daab0,side*(w+.03),1.93,.7);}
 }
 const axles=bus?[-l*.72,l*.42,l*.71]:truck?[-l+2.0,l*.45,l*.73]:[-l*.63,l*.64];
 for(let side of [-1,1]){for(let z of axles)freshWheel610(g,side*(w-.11),z,r,.68);freshBox610(g,.10,.13,L*.65,0x505b62,side*(w+.035),.87,.14);}
 vehicleLight(g,W,1.45,-l-.10,true);vehicleLight(g,W,1.49,l+.09,false);
 freshBox610(g,W*.74,.21,.15,0x2c363d,0,.87,-l-.10);
 freshBox610(g,W*.74,.21,.15,0x2c363d,0,.87,l+.10);
 if(!player)metroTrafficCabin573(g,w,l,H,kind);
 g.userData={kind,hitW:w,hitL:l,bodyColor:color,bodyHeight:H,bodyType:kind,modelName:bus?['Metro Low Floor','Coastal Hybrid','Intercity Express','Articulated Metro','Premium Coach'][idx%5]:truck?['Box Delivery','Flatbed Hauler','Municipal Carrier'][idx%3]:'Delivery Van',line:bus?[12,24,36,48,71][idx%5]:null};
 return g;
}
trafficCar=function(i,force,paintOverride=null){
 if(i>=17000&&i<17015)return cityServiceVehicle(i);
 const type=force||(i%7===0?'bus':i%11===0?'truck':i%13===0?'van':null);
 if(type&&type!=='car')return heavyVehicle(i,type);
 const id=Math.abs(i),idx=id%12,color=paintOverride??roadCarColors[(Math.floor(id/12)*5+idx*7)%roadCarColors.length];
 return cloneTrafficModel('fresh610-car-'+idx+'-'+color,()=>freshCar610(new T.Group(),idx,color));
};
heavyVehicle=function(i,kind){
 const id=Math.abs(i),idx=kind==='bus'?id%5:kind==='truck'?id%3:id%4;
 const color=kind==='bus'?[0x2787a2,0x347969,0x446e9f,0xa58448,0x4d587c][idx]:kind==='truck'?[0x53738b,0xb8bdba,0xa67b52][idx]:[0xe8e9e4,0x637988,0xc6c0ae,0x3a6a72][idx];
 return cloneTrafficModel('fresh610-'+kind+'-'+idx,()=>freshHeavy610(new T.Group(),kind,idx,color));
};
