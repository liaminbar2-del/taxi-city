import * as T from 'https://esm.sh/three@0.160.1';
import {loadTerrain} from './terrain.js?v=552';
import {loadRoads} from './roads.js?v=552';
import {MiamiPhoneMap} from './phone-map.js?v=552';
import {createTaxi,driveTaxi} from './vehicle.js?v=552';
import {loadBuildings} from './buildings.js?v=552';
import {makeFixtures} from './fixtures.js?v=552';

const status=document.getElementById('status');
const progress=document.getElementById('progress');
function stage(message,value){status.textContent=message;progress.style.width=`${Math.round(value*100)}%`;}

try {
  const loaded={terrain:0,roads:0,buildings:0};
  const report=(key,message,value)=>{loaded[key]=value;stage(message,.02+.92*(loaded.terrain*.32+loaded.roads*.24+loaded.buildings*.44));};
  stage('טוען את מפת מיאמי',.02);
  const [terrain,roads,buildings]=await Promise.all([
    loadTerrain(p=>report('terrain','טוען את הקרקע המדודה של מיאמי',p)),
    loadRoads(p=>report('roads','טוען את הרחובות של מיאמי־דייד',p)),
    loadBuildings(p=>report('buildings','טוען את מיקומי הבניינים של מיאמי־דייד',p)),
  ]);
  stage('בונה את העולם',.97);

  const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
  renderer.setSize(innerWidth,innerHeight);
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.25;
  document.getElementById('viewport').append(renderer.domElement);
  const scene=new T.Scene();scene.background=new T.Color(0xa7cce0);
  scene.fog=new T.FogExp2(0xa7cce0,.00036);
  const camera=new T.PerspectiveCamera(63,innerWidth/innerHeight,.1,3000);
  const sky=new T.HemisphereLight(0xf0f7ff,0x8f9b84,2.6);scene.add(sky);
  const sun=new T.DirectionalLight(0xffefcf,2.8);sun.position.set(-350,600,-300);scene.add(sun);
  const water=new T.Mesh(new T.PlaneGeometry(9200,8200),new T.MeshStandardMaterial({color:0x378ba4,roughness:.37,metalness:.05}));
  water.rotation.x=-Math.PI/2;water.position.y=-.48;scene.add(water);
  const car=createTaxi(T,terrain,roads);scene.add(car.mesh);
  setInterval(()=>{try{localStorage.setItem('biscayne-rebuild-position-v1',JSON.stringify({x:car.x,z:car.z,heading:car.heading}));}catch{}},5000);
  const phone=new MiamiPhoneMap(terrain,roads,car);
  const keys=new Set();
  addEventListener('keydown',event=>{
    if(document.activeElement?.tagName==='INPUT')return;
    if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(event.code))event.preventDefault();
    if(event.code==='KeyM'){document.getElementById('phone').classList.toggle('hidden');phone.draw(true);return;}
    if(event.code==='Space'){car.speed=0;return;}
    keys.add(event.code);
  });
  addEventListener('keyup',event=>keys.delete(event.code));
  addEventListener('blur',()=>keys.clear());
  for(const button of document.querySelectorAll('[data-key]')){
    const code=button.dataset.key;
    button.addEventListener('pointerdown',event=>{event.preventDefault();button.setPointerCapture(event.pointerId);keys.add(code);});
    for(const type of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(type,()=>keys.delete(code));
  }
  const tileGroups=new Map(),tileQueue=[];
  let lastTile='';
  function tileAt(x,z){return[Math.max(0,Math.min(22,Math.floor((x+4600)/400))),Math.max(0,Math.min(20,Math.floor((z+4100)/400)))];}
  function scheduleTiles(){
    const [cx,cz]=tileAt(car.x,car.z),center=`${cx}:${cz}`;
    if(center===lastTile)return;lastTile=center;
    const desired=[];
    for(let dz=-3;dz<=3;dz++)for(let dx=-3;dx<=3;dx++){
      const tx=cx+dx,tz=cz+dz;
      if(tx<0||tx>22||tz<0||tz>20)continue;
      desired.push({tx,tz,key:`${tx}:${tz}`,distance:dx*dx+dz*dz});
    }
    desired.sort((a,b)=>a.distance-b.distance);
    tileQueue.length=0;
    for(const tile of desired)if(!tileGroups.has(tile.key))tileQueue.push(tile);
    const keep=new Set(desired.map(tile=>tile.key));
    for(const [key,group] of tileGroups)if(!keep.has(key)){
      scene.remove(group);
      group.traverse(object=>object.geometry?.dispose());
      tileGroups.delete(key);
    }
  }
  function buildTiles(){
    for(let budget=0;budget<2&&tileQueue.length;budget++){
      const tile=tileQueue.shift();
      if(tileGroups.has(tile.key))continue;
      const group=new T.Group();
      group.add(terrain.tile(T,tile.tx,tile.tz));
      group.add(roads.tile(T,terrain,tile.tx,tile.tz));
      group.add(buildings.tile(T,terrain,tile.tx,tile.tz));
      group.add(makeFixtures(T,terrain,roads,buildings,tile.tx,tile.tz));
      scene.add(group);tileGroups.set(tile.key,group);
    }
  }
  function resize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();}
  addEventListener('resize',resize);
  let previous=performance.now(),firstFrame=true;
  function frame(now){
    requestAnimationFrame(frame);
    const dt=Math.min(.05,Math.max(.001,(now-previous)/1000));previous=now;
    driveTaxi(car,terrain,keys,dt);
    scheduleTiles();buildTiles();
    const back=new T.Vector3(-Math.sin(car.heading)*16,8,-Math.cos(car.heading)*16);
    const target=new T.Vector3(car.x,car.mesh.position.y+1.4,car.z);
    camera.position.lerp(target.clone().add(back),Math.min(1,dt*4));
    camera.lookAt(target);
    renderer.render(scene,camera);
    phone.update(now);
    document.getElementById('speed').textContent=Math.round(Math.abs(car.speed)*3.6);
    if(firstFrame&&tileGroups.size>10){firstFrame=false;document.getElementById('loading').remove();phone.draw(true);}
  }
  requestAnimationFrame(frame);
  window.miamiRebuild={roadSource:roads.meta.source,roadFeatures:roads.meta.roads,buildingSource:buildings.meta.source,buildingFootprints:buildings.meta.features,terrain:'Miami-Dade 2021 DEM',phase:'rebuilding the city from mapped geography'};
} catch(error) {
  stage('לא ניתן לטעון את מפת מיאמי',0);
  document.getElementById('error').textContent=String(error);
  console.error('Miami rebuild failed',error);
}
