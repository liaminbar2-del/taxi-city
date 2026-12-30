const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

export function createTaxi(T, terrain, roads) {
  const geo={
    box:(w,h,d)=>new T.BoxGeometry(w,h,d),
    wheel:new T.CylinderGeometry(.39,.39,.23,16),
  };
  const material=(color,metalness=.05,roughness=.55)=>new T.MeshStandardMaterial({color,metalness,roughness});
  const yellow=material(0xf2b526,.22,.36),darkYellow=material(0xb88018,.2,.5),glass=material(0x214152,.12,.15);
  const black=material(0x171a1d),chrome=material(0xbac2c3,.7,.2),red=material(0xad1e1b),white=material(0xfff7dc);
  const group=new T.Group();
  const box=(w,h,d,mat,x,y,z)=>{const mesh=new T.Mesh(geo.box(w,h,d),mat);mesh.position.set(x,y,z);group.add(mesh);return mesh;};
  box(1.86,.54,4.55,yellow,0,.78,0);
  box(1.74,.13,1.2,yellow,0,1.1,1.58);
  box(1.74,.13,.94,yellow,0,1.1,-1.7);
  box(1.66,.68,2.42,yellow,0,1.34,-.05);
  box(1.48,.07,1.38,glass,0,1.46,.76).rotation.x=-.44;
  box(1.48,.07,1.13,glass,0,1.45,-.87).rotation.x=.48;
  for(const side of [-1,1]){
    box(.045,.43,.89,glass,side*.84,1.42,.36);
    box(.045,.43,.72,glass,side*.84,1.42,-.58);
    box(.20,.22,.30,black,side*1.01,1.23,.7);
    box(.10,.08,2.8,darkYellow,side*.93,.71,0);
    for(const z of [-1.46,1.43]){
      const wheel=new T.Mesh(geo.wheel,black);wheel.rotation.z=Math.PI/2;wheel.position.set(side*.94,.47,z);group.add(wheel);
      const hub=new T.Mesh(new T.CylinderGeometry(.22,.22,.025,16),chrome);hub.rotation.z=Math.PI/2;hub.position.set(side*1.07,.47,z);group.add(hub);
    }
  }
  box(1.52,.11,.10,chrome,0,.55,2.28);
  box(1.52,.11,.10,chrome,0,.55,-2.28);
  for(const side of [-1,1]){
    box(.43,.16,.07,white,side*.62,.9,2.29);
    box(.42,.17,.07,red,side*.62,.88,-2.29);
  }
  box(.66,.21,.35,white,0,1.86,-.12);
  box(.51,.012,.36,black,0,1.98,-.12);
  const label=document.createElement('canvas');label.width=256;label.height=96;
  const c=label.getContext('2d');c.fillStyle='#f6e0a0';c.fillRect(0,0,256,96);c.fillStyle='#202727';c.font='bold 48px Arial';c.textAlign='center';c.fillText('TAXI',128,64);
  const sign=new T.Mesh(new T.PlaneGeometry(.59,.22),new T.MeshBasicMaterial({map:new T.CanvasTexture(label),side:T.DoubleSide}));sign.position.set(0,1.865,.07);group.add(sign);
  const startLon=-80.1925,startLat=25.774;
  const startX=-4600+(startLon+80.2866666667)/.16*9200;
  const startZ=-4100+(25.835-startLat)/.13*8200;
  const nearest=roads.nearest(startX,startZ,600);
  let saved=null;
  try{saved=JSON.parse(localStorage.getItem('biscayne-rebuild-position-v1')||'null');}catch{}
  const valid=saved&&Number.isFinite(saved.x)&&Number.isFinite(saved.z)&&Number.isFinite(saved.heading)&&Math.abs(saved.x)<4590&&Math.abs(saved.z)<4090;
  const car={x:valid?saved.x:nearest?.x??startX,z:valid?saved.z:nearest?.z??startZ,heading:valid?saved.heading:nearest?.heading??0,speed:0,mesh:group};
  group.rotation.y=car.heading;
  group.position.set(car.x,terrain.roadHeight(car.x,car.z),car.z);
  return car;
}

export function driveTaxi(car,terrain,keys,dt){
  const accelerate=keys.has('KeyW')||keys.has('ArrowUp');
  const brake=keys.has('KeyS')||keys.has('ArrowDown');
  if(accelerate)car.speed+=12*dt;
  if(brake)car.speed-=19*dt;
  if(!accelerate&&!brake)car.speed*=Math.exp(-1.5*dt);
  car.speed=clamp(car.speed,-6,24);
  if(Math.abs(car.speed)<.015)car.speed=0;
  const steer=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0);
  car.heading+=steer*clamp(Math.abs(car.speed)/8,.05,1)*1.35*dt*Math.sign(car.speed||1);
  const nextX=clamp(car.x+Math.sin(car.heading)*car.speed*dt,-4590,4590);
  const nextZ=clamp(car.z+Math.cos(car.heading)*car.speed*dt,-4090,4090);
  car.x=nextX;car.z=nextZ;
  car.mesh.position.set(car.x,terrain.roadHeight(car.x,car.z),car.z);
  car.mesh.rotation.y=car.heading;
}
