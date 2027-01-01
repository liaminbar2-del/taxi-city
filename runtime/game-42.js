
// v610: replace the visible player vehicles while retaining controls, seats, doors and saved ownership.
const freshOldExterior610=[...exterior];
let freshPlayerExterior610=null;
const freshBaseApplyTaxi610=applyTaxiModel;
applyTaxiModel=function(){
 freshBaseApplyTaxi610();
 if(freshPlayerExterior610){taxi.remove(freshPlayerExterior610);}
 const idx=vehicle===fleet[0]?1:vehicle===fleet[1]?2:vehicle===fleet[2]?8:vehicle===fleet[3]?5:vehicle===fleet[4]?7:vehicle===fleet[7]?10:1;
 const model=vehicle.service?freshHeavy610(new T.Group(),'truck',vehicle.service==='recovery'?1:0,0xffca32,true):freshCar610(new T.Group(),idx,0xffcc25,true);
 model.name='Miami player vehicle 610';
 model.scale.z=vehicle.length;
 if(!vehicle.service&&vehicle===fleet[0]){
  freshBox610(model,1.35,.20,.55,0xf8e4a7,0,model.userData.bodyHeight+.12,0);
  freshBox610(model,1.12,.12,.04,0x20272b,0,model.userData.bodyHeight+.13,-.30);
 }
 taxi.add(model);freshPlayerExterior610=model;
 for(let o of freshOldExterior610)o.visible=false;
 exterior.length=0;exterior.push(model);
 taxi._rollingWheels=null;
};
const freshBaseMakeBus610=makePlayerBus;
makePlayerBus=function(){
 const g=freshBaseMakeBus610();
 const keep=new Set([g.userData.cabinDetail,busRiderGroup]);
 for(let child of [...g.children]){
  if(keep.has(child))continue;
  const door=busDoors.find(d=>d.door===child);
  if(door){
   for(let old of child.children)old.visible=false;
   const ww=door.slide+.055;
   freshBox610(child,.14,2.66,ww-.035,0x263946,0,.02,0);
   freshBox610(child,.16,1.93,ww-.16,0x527183,0,.40,0);
   for(let edge of [-1,1])freshBox610(child,.18,2.70,.08,0xc9d5d8,0,.02,edge*(ww/2-.03));
   freshBox610(child,.17,.12,ww-.04,0xe2b24f,0,-.83,0);
   continue;
  }
  if(child.isMesh&&child.material?.map===busSignTexture)continue;
  if(child.isMesh&&busLights.some(v=>v.mat===child.material))continue;
  child.visible=false;
 }
 const idx=Math.max(0,busFleet.indexOf(busVehicle));
 const body=freshHeavy610(new T.Group(),'bus',idx,busVehicle.color,true);
 body.name='Miami player bus 610';
 g.add(body);
 g._rollingWheels=null;
 return g;
};
