
import {metroNow478,syncClock478,clockStatus478,loadThree478,metroEtaFilter472} from '/metro-core-478.js';
const T=await loadThree478();
void syncClock478();setInterval(syncClock478,120000);window.addEventListener('focus',syncClock478);window.metroClock478=clockStatus478;
const asset361Cache=new Map(),asset361Batches=new Map();
let asset361Loader;
function asset361(path){if(!asset361Cache.has(path))asset361Cache.set(path,(async()=>{try{asset361Loader??=import('https://esm.sh/three@0.160.1/examples/jsm/loaders/GLTFLoader.js').then(m=>new m.GLTFLoader());let loader=await asset361Loader;let model=await loader.loadAsync('https://cdn.jsdelivr.net/gh/Hidencod/tge-assets@main/packs/'+path+'.glb');let g=model.scene;g.updateMatrixWorld(true);let b=new T.Box3().setFromObject(g),size=b.getSize(new T.Vector3()),center=b.getCenter(new T.Vector3());if(Math.min(size.x,size.y,size.z)<.001)return null;return {g,size,center,minY:b.min.y};}catch(e){console.warn('Optional city asset unavailable',path,e);return null;}})());return asset361Cache.get(path);}
const building361Paths=[]; // Native architecture only; never replace distinct silhouettes with repeated imported meshes.
const building361Models=new Map();
function queueAsset361(path,x,y,z,w,h,d,angle){let a=building361Models.get(path);if(!a)return false;let key=path+':'+Math.floor(x/240)+':'+Math.floor(z/240);if(!asset361Batches.has(key))asset361Batches.set(key,{a,items:[]});asset361Batches.get(key).items.push({x,y,z,w,h,d,angle});return true;}
function finishAssets361(){for(let {a,items} of asset361Batches.values()){a.g.traverse(m=>{if(!m.isMesh)return;let mesh=new T.InstancedMesh(m.geometry,m.material,items.length),o=new T.Object3D(),n=new T.Matrix4();items.forEach((p,i)=>{o.position.set(p.x,p.y,p.z);o.rotation.set(0,p.angle,0);o.scale.set(p.w/a.size.x,p.h/a.size.y,p.d/a.size.z);o.updateMatrix();n.makeTranslation(-a.center.x,-a.minY,-a.center.z);mesh.setMatrixAt(i,o.matrix.clone().multiply(n).multiply(m.matrixWorld));});mesh.computeBoundingSphere();buildingCullMeshes.push(mesh);scene.add(mesh);});}asset361Batches.clear();}
function attachTraffic361(g,key){let type=g.userData.kind||g.userData.bodyType||'sedan';if(type==='bus')return;let name=type==='truck'?'truck':type==='van'?'van':type==='suv'?'suv':type==='coupe'?'sedan-sports':type==='hatch'?'hatchback-sports':'sedan';asset361('car-kit/'+name).then(a=>{if(!a||!g.parent)return;let model=a.g.clone(true),root=new T.Group();model.position.set(-a.center.x,-a.minY,-a.center.z);root.add(model);root.scale.set((g.userData.hitW||2)*2/a.size.x,(g.userData.bodyHeight||3)/a.size.y,(g.userData.hitL||4)*2/a.size.z);for(let m of g.children){if(m.isMesh&&m.material!==trafficRear&&!g.userData.rearLights?.includes(m))m.visible=false;}g.add(root);});}

const perfDebug=new URLSearchParams(location.search).get('perf');
let spectorStartup=null;
if(perfDebug==='spector'){try{await new Promise((resolve,reject)=>{let script=document.createElement('script'),timer=setTimeout(()=>{script.remove();reject(Error('Spector load timeout'));},6000);script.src='https://cdn.jsdelivr.net/npm/spectorjs@0.9.33/dist/spector.bundle.js';script.onload=()=>{clearTimeout(timer);resolve();};script.onerror=()=>{clearTimeout(timer);reject(Error('Spector unavailable'));};document.head.append(script);});spectorStartup=new window.SPECTOR.Spector();spectorStartup.spyCanvases();}catch(e){console.warn('Optional Spector diagnostics unavailable',e);}}
const $=id=>document.getElementById(id), scene=new T.Scene();scene.matrixAutoUpdate=false;scene.updateMatrix();scene.background=new T.Color(0x91c7eb);scene.fog=new T.Fog(0x91c7eb,350,1700);const camera=new T.PerspectiveCamera(65,innerWidth/innerHeight,.1,2200),renderer=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance'});const metroMobile348=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)||matchMedia('(pointer:coarse) and (hover:none)').matches;renderer.setPixelRatio(metroMobile348?.72:1);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;renderer.setSize(innerWidth,innerHeight);document.body.prepend(renderer.domElement);const bootStart=performance.now();let bootYield342=bootStart;const boot=async(message)=>{window.metroBoot322?.(message);const now=performance.now();if(now-bootYield342>=18){await new Promise(resolve=>setTimeout(resolve,0));bootYield342=performance.now();}};await boot('Preparing roads…');renderer.domElement.tabIndex=0;const hemi=new T.HemisphereLight(0xffffff,0x75866a,2.4);scene.add(hemi);const sun=new T.DirectionalLight(0xfff2dd,2);sun.position.set(-100,200,80);scene.add(sun);window.onresize=()=>{renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()};
const mats=new Map(), M=c=>{if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.83,envMapIntensity:.28}));return mats.get(c)}, asphalt=0x454747, walk=0xc4bdb1, white=0xf3f0e6;function box(w,h,d,c,x,y,z,g=scene){let o=new T.Mesh(new T.BoxGeometry(w,h,d),M(c));o.position.set(x,y,z);g.add(o);return o}function cyl(r,h,c,x,y,z,g=scene){let o=new T.Mesh(new T.CylinderGeometry(r,r,h,16),M(c));o.position.set(x,y,z);g.add(o);return o}
// Small reusable procedural textures: no additional external requests.
function surfaceGrain(seed,amount,repeat){const cv=document.createElement('canvas');cv.width=cv.height=128;const ctx=cv.getContext('2d'),im=ctx.createImageData(128,128);let v=seed;for(let j=0;j<im.data.length;j+=4){v=(Math.imul(v,1664525)+1013904223)>>>0;const q=Math.round(245-(v/4294967296)*amount);im.data[j]=im.data[j+1]=im.data[j+2]=q;im.data[j+3]=255;}ctx.putImageData(im,0,0);const t=new T.CanvasTexture(cv);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());t.repeat.setScalar(repeat);return t;}
// World-space aggregate and concrete paving joints; only two shared textures.
function pavingTexture(kind){let cv=document.createElement('canvas');cv.width=cv.height=256;let ctx=cv.getContext('2d'),im=ctx.createImageData(256,256),seed=1729;for(let y=0;y<256;y++)for(let x=0;x<256;x++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;let noise=seed/4294967296,grain=Math.sin(x*.44+y*.21)*Math.sin(y*.37-x*.13),broad=Math.sin(x*Math.PI/64)*Math.cos(y*Math.PI/64),v=kind==='asphalt'?184+noise*49+grain*10+broad*11:229-noise*24;if(kind==='asphalt'&&noise<.08)v-=26;if(kind==='walk'){let row=Math.floor(y/32),u=(x+(row%2)*16)%32;if(y%32<2||u<2)v=184+noise*12;else if(y%32===2||u===2)v=210+noise*9;else v+=5*Math.sin(row*2.1+Math.floor((x+(row%2)*16)/32));}let i=(y*256+x)*4;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255;}ctx.putImageData(im,0,0);let tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return tex;}
const terrainGrain=surfaceGrain(618,48,1),asphaltGrain=pavingTexture('asphalt'),walkGrain=pavingTexture('walk');
// Original, lightweight procedural graphics; no external model or texture downloads.
function finishUrbanPaving(tex,kind){
 const cv=tex.image,ctx=cv.getContext('2d');let seed=941;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 if(kind==='asphalt'){
  for(let i=0;i<2600;i++){let x=rand()*256,y=rand()*256,r=rand()*.9+.15;ctx.fillStyle=rand()>.48?'rgba(245,238,221,.18)':'rgba(27,24,22,.24)';ctx.fillRect(x,y,r,r);}
  for(let i=0;i<8;i++){let x=rand()*230+13,y=rand()*230+13;ctx.beginPath();ctx.moveTo(x,y);for(let j=0;j<5;j++){x+=(rand()-.5)*13;y+=(rand()-.5)*13;ctx.lineTo(x,y);}ctx.strokeStyle='rgba(42,38,35,.18)';ctx.lineWidth=.6+rand()*.5;ctx.stroke();}
  for(let i=0;i<4;i++){let x=rand()*256,y=rand()*256,r=5+rand()*12,g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(35,33,32,.16)');g.addColorStop(1,'rgba(35,33,32,0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);}
 }else{for(let y=0;y<256;y+=32)for(let x=0;x<256;x+=32){ctx.fillStyle='rgba(92,84,72,'+(rand()*.055)+')';ctx.fillRect(x+2,y+2,30,30);}}
 tex.needsUpdate=true;
}
finishUrbanPaving(asphaltGrain,'asphalt');finishUrbanPaving(walkGrain,'walk');
// Seamless multi-scale ground detail, shared across every terrain chunk.
(function(){let cv=terrainGrain.image,c=cv.getContext('2d'),im=c.getImageData(0,0,128,128);for(let y=0;y<128;y++)for(let x=0;x<128;x++){let i=(y*128+x)*4,a=x*Math.PI/64,b=y*Math.PI/64,n=15*Math.sin(a*3+b*2)*Math.cos(b*5-a*2)+8*Math.sin(a*13)*Math.cos(b*11)+10*Math.sin(a+b)*Math.cos(a*2-b);for(let k=0;k<3;k++)im.data[i+k]=Math.max(125,Math.min(255,im.data[i+k]+n));}c.putImageData(im,0,0);terrainGrain.needsUpdate=true;})();
function createUrbanReflection(){
 try{const cv=document.createElement('canvas');cv.width=512;cv.height=256;const c=cv.getContext('2d'),g=c.createLinearGradient(0,0,0,256);
 for(let [p,col] of [[0,'#385f91'],[.27,'#7599ba'],[.46,'#b7cbd3'],[.5,'#d6d6c9'],[.58,'#888d87'],[.8,'#4c5050'],[1,'#353b3c']])g.addColorStop(p,col);
 c.fillStyle=g;c.fillRect(0,0,512,256);for(let i=0;i<32;i++){let x=(i*79)%512,y=66+(i*17)%48,rr=8+i%5*3;let a=c.createRadialGradient(x,y,0,x,y,rr);a.addColorStop(0,'rgba(255,249,229,.38)');a.addColorStop(1,'rgba(255,249,229,0)');c.fillStyle=a;c.fillRect(x-rr,y-rr,rr*2,rr*2);}
 let t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.mapping=T.EquirectangularReflectionMapping;let pm=new T.PMREMGenerator(renderer),rt=pm.fromEquirectangular(t);scene.environment=rt.texture;t.dispose();pm.dispose();return rt;
 }catch(err){console.warn('Optional reflection map unavailable',err);return null;}
}
const urbanReflection=createUrbanReflection();
const urbanSkyUniforms={horizon:{value:new T.Color(0xc3d5e1)},zenith:{value:new T.Color(0x427cb2)},sunDir:{value:new T.Vector3(0,1,0)},light:{value:1},storm:{value:0},time:{value:0}};
const urbanSky=new T.Mesh(new T.SphereGeometry(1800,24,12),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:true,fog:false,uniforms:urbanSkyUniforms,vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 dir;uniform vec3 horizon,zenith,sunDir;uniform float light,storm,time;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
 void main(){vec3 d=normalize(dir);float up=max(0.,d.y),grad=pow(up,.48);vec3 col=mix(horizon,zenith,grad);float sun=max(0.,dot(d,normalize(sunDir)));col+=vec3(1.,.75,.43)*pow(sun,48.)*.22*light*(1.-storm);col+=vec3(1.,.91,.72)*smoothstep(.99955,.9999,sun)*1.1*light*(1.-storm);
 vec2 uv=d.xz/max(.15,up+.13)*3.6+vec2(time*.009,time*.004);vec2 warp=vec2(n(uv*.71+3.),n(uv*.64-4.))-.5;uv+=warp*.72;float cloud=n(uv)*.48+n(uv*2.13+7.)*.28+n(uv*4.1)*.16+n(uv*8.2)*.08;
 float broad=n(uv*.38+vec2(8.,-2.))*.65+n(uv*.86-11.)*.35;cloud=mix(cloud,cloud*.55+broad*.45,storm);float cover=smoothstep(.46-storm*.30,.68-storm*.19,cloud);float mask=cover*smoothstep(.015,.13,up)*max(light,.22);float rim=smoothstep(.48-storm*.18,.60,cloud)*smoothstep(.025,.18,up)*max(light,.12);
 vec3 cloudColor=mix(vec3(.66,.72,.79),vec3(.98,.97,.94),smoothstep(.48,.76,cloud));cloudColor=mix(cloudColor,vec3(.23,.28,.35),storm*.85);cloudColor=mix(cloudColor,vec3(.95,.63,.39),pow(sun,8.)*(1.-light*.55)*(1.-storm)*.55);col=mix(col,cloudColor,max(mask*(.86+storm*.12),rim*.24));col=mix(col,vec3(.80,.84,.86),exp(-up*12.)*.11*light*(1.-storm));
 if(light<.45&&up>.06){vec2 sp=vec2(atan(d.z,d.x)*180.,asin(clamp(d.y,-1.,1.))*180.);vec2 cell=floor(sp),off=fract(sp)-vec2(.18+.64*hash(cell+4.),.18+.64*hash(cell+9.));float star=(1.-smoothstep(.035,.115,length(off)))*step(.974,hash(cell))*smoothstep(.06,.22,up);col+=star*vec3(.70,.82,1.)*(1.-smoothstep(.02,.45,light))*(1.-storm)*.75;}
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`}));
urbanSky.frustumCulled=false;urbanSky.renderOrder=-1000;scene.add(urbanSky);

const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
let coastalWorldActive=false;
const desertBlend=(x,z)=>coastalWorldActive?0:smooth((-z-680+85*Math.sin(x/170)+35*Math.sin(x/57))/420)*smooth((650-x+100*Math.sin(z/160))/480);
const mountain=(x,z)=>{let main=65*Math.exp(-((x+500)**2/22000+(z+550)**2/26000)),west=smooth((-x-850)/450)*smooth((z-80)/300);let ridges=west*(8+9*Math.sin(x*.012+z*.007)**2+7*Math.cos(z*.017-x*.008)**2);return main+ridges;};
const baseGround=(x,z)=>desertBlend(x,z)*(5+4*Math.sin(x/95)*Math.sin(z/80))+155*Math.exp(-((x+1650)**2/180000+(z-450)**2/220000))+105*Math.exp(-((x+1150)**2/90000+(z-1050)**2/110000))+24*smooth((-x-280)/160)*smooth((-z-180)/160)+38*smooth((-x-850)/350)*smooth((z-450)/350)+22*smooth((x-1150)/350)*smooth((-z-400)/350);
const volcano={x:1840,z:-1300,radius:265,crater:47},secondaryVolcano={x:1940,z:-995,radius:121,crater:24};
const lavaPools=[{x:1755,z:-1110,rx:31,rz:24},{x:1995,z:-1095,rx:22,rz:17}];
const volcanicTowns=[
{name:'Obsidian City',x:1205,z:-1435,kind:0,xs:[1058,1100,1142,1184,1226,1268,1310,1352],zs:[-1605,-1563,-1521,-1479,-1437,-1395,-1353,-1311]},
{name:'Ember Village',x:1535,z:-1395,kind:1,xs:[1405,1445,1485,1525,1565,1605,1645,1685],zs:[-1595,-1555,-1515,-1475,-1435,-1395,-1355,-1315,-1275]},
{name:'Basalt Heights',x:1870,z:-665,kind:2,xs:[1740,1778,1816,1854,1892,1930,1968,2006],zs:[-815,-777,-739,-701,-663,-625,-587,-549]}];
const lavaStreams=[
{width:22,points:[[1865,-1327],[1882,-1352],[1908,-1381],[1934,-1421],[1967,-1454],[1994,-1496],[2010,-1560]]},
{width:18,points:[[1860,-1270],[1892,-1243],[1921,-1204],[1957,-1169],[1995,-1152]]},
{width:16,points:[[1840,-1340],[1849,-1382],[1827,-1416],[1839,-1462],[1866,-1516],[1870,-1590]]},
{width:20,points:[[1814,-1270],[1795,-1236],[1775,-1205],[1780,-1170],[1755,-1110]]},
{width:12,points:[[1955,-1010],[1970,-1040],[1987,-1064],[1995,-1095]]},
{width:13,points:[[1962,-992],[1985,-968],[2008,-946],[2030,-921]]}];
// Irregular overlapping geological deposits shared by the 3D terrain and both maps.
const ashDeposits=[[1470,-1335,565,365,.18],[1810,-1125,390,490,-.23],[1870,-665,275,270,.30],[1205,-1435,290,245,-.35],[1535,-1395,310,285,.15],[1975,-1530,235,205,.42],[1900,-460,200,145,-.25]].map(([x,z,rx,rz,a])=>({x,z,rx,rz,cs:Math.cos(a),sn:Math.sin(a)}));
function volcanoMask(x,z){if(coastalWorldActive)return 0;
 if(x<500||z>80)return 0;
 let warp=.065*Math.sin(x*.012+z*.007)+.04*Math.cos(z*.016-x*.009)+.015*Math.sin(x*.030+z*.019);
 let natural=1;for(let d of ashDeposits){let dx=x-d.x,dz=z-d.z,u=(dx*d.cs+dz*d.sn)/d.rx,v=(-dx*d.sn+dz*d.cs)/d.rz,r=Math.hypot(u,v),w=1-smooth((r-.48+warp)/.72);natural*=1-w;}
 return 1-natural;
}
function volcanicSceneryHash(x,z){let n=Math.sin(x*12.9898+z*78.233)*43758.5453;return n-Math.floor(n);}

function coneHeight(x,z,v,height,depth){let r=Math.hypot(x-v.x,z-v.z);if(r>v.radius)return 0;let a=Math.atan2(z-v.z,x-v.x),cone=height*Math.pow(Math.max(0,1-r/v.radius),1.24),crater=depth*Math.exp(-r*r/(v.crater*v.crater*.97)),ridges=(Math.sin(a*9+r*.035)*5+Math.cos(a*14-r*.023)*3)*smooth(r/45)*(1-smooth((r-v.radius*.68)/(v.radius*.32)));return Math.max(0,cone-crater+ridges);}
function volcanicHeight(x,z){let mask=volcanoMask(x,z);if(mask<=0)return 0;let hills=(9+7*Math.sin(x*.019+z*.008)+5*Math.cos(z*.022-x*.013))*mask,settled=1;for(let town of volcanicTowns)settled=Math.min(settled,smooth((Math.hypot(x-town.x,z-town.z)-105)/110));let h=coneHeight(x,z,volcano,160,72)+coneHeight(x,z,secondaryVolcano,75,32)+hills*settled;for(let p of lavaPools){let r=Math.hypot((x-p.x)/p.rx,(z-p.z)/p.rz);if(r<1.6)h-=Math.min(3,h)*(1-smooth((r-.65)/.95));}return Math.max(0,h);}
function lavaDistance(x,z){if(coastalWorldActive)return Infinity;if(x<1650||z>-840||z<-1680)return Infinity;let best=Math.min(Math.hypot(x-volcano.x,z-volcano.z)-volcano.crater,Math.hypot(x-secondaryVolcano.x,z-secondaryVolcano.z)-secondaryVolcano.crater);for(let p of lavaPools)best=Math.min(best,(Math.hypot((x-p.x)/p.rx,(z-p.z)/p.rz)-1)*Math.min(p.rx,p.rz));for(let f of lavaStreams)for(let i=1;i<f.points.length;i++){let [ax,az]=f.points[i-1],[bx,bz]=f.points[i],dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)));best=Math.min(best,Math.hypot(x-ax-dx*t,z-az-dz*t)-f.width/2);}return best;}
const WORLD_WIDTH=5200,WORLD_HEIGHT=4200,WORLD_CENTER_X=0,WORLD_COLS=521,WORLD_ROWS=421;
const METRO_EXT_W420=WORLD_WIDTH+4000,METRO_EXT_H420=WORLD_HEIGHT+4000;
function metroOuter420(x,z){return Math.abs(x)>2600||Math.abs(z)>2100;}
const metroJunglePath441=[[-2400,-900],[-2700,-1190],[-3020,-1530],[-3250,-1940],[-3370,-2370],[-3260,-2730],[-2960,-2910],[-2620,-2790],[-2290,-2500],[-1980,-2150],[-1710,-1780],[-1560,-1400]];
function metroJungleGap422(x,z){let a=1460*(1-Math.hypot((x+3200)/1550,(z+2860)/1450)),b=1080*(1-Math.hypot((x+1960)/1840,(z+3140)/1190)),corr=-Infinity,pts=metroJunglePath441;for(let i=1;i<pts.length;i++){let [ax,az]=pts[i-1],[bx,bz]=pts[i],dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)));corr=Math.max(corr,360-Math.hypot(x-ax-t*dx,z-az-t*dz));}return Math.max(a,b,corr,metroEastRidge426(x,z)*390-38)+11*Math.sin(x*.004+z*.003)+7*Math.cos(z*.006-x*.004);}
function metroJungle420(x,z){return z<-1450&&metroJungleGap422(x,z)>0;}
function metroEastRidge426(x,z){let r=Math.hypot((x+120)/580,(z+2330)/790);return Math.max(0,1-r);}
function metroBoundary427(x,z){let a=Math.atan2(z/4100,x/4600),r=(Math.abs(x/4600)**6+Math.abs(z/4100)**6)**(1/6),limit=.972+.006*Math.sin(a*5+.6)+.004*Math.sin(a*11-1.2);return Math.min((limit-r)*2200,4600-Math.abs(x)-20,4100-Math.abs(z)-20);}
const metroRiverPath441=[[-332,-1242],[-110,-1130],[105,-1080],[310,-910],[520,-930],[755,-730],[965,-675],[1200,-505],[1450,-410],[1690,-465],[1920,-300],[2250,-205],[2520,-80],[2850,5],[3160,-60],[3450,45],[3770,110],[4100,75],[4590,210]];
function metroRiverGap427(x,z){if(x<-850||x>4800||z<-1700||z>480)return 10000;let points=metroRiverPath441,best=Infinity;for(let i=1;i<points.length;i++){let [ax,az]=points[i-1],[bx,bz]=points[i],dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz))),d=Math.hypot(x-ax-dx*t,z-az-dz*t),w=38+27*(i/points.length)+8*Math.sin(i*.9+t)+22*smooth((x-3000)/1300);best=Math.min(best,d-w);}return best+3*Math.sin(x*.06+z*.04)+2*Math.cos(z*.09);}
function metroOuterGap420(x,z){let a=Math.atan2((z-300)/3800,x/4420),r=Math.hypot(x/4420,(z-300)/3800),ext=1350*(1-r+.035*Math.sin(a*7)+.02*Math.cos(a*13));let s=Math.atan2((z-2830)/1190,x/3400),south=920*(1-Math.hypot(x/3400,(z-2830)/1190)+.035*Math.sin(s*7)+.018*Math.cos(s*13));let west=680*(1-Math.hypot((x+3500)/1010,(z-650)/1500)),east=680*(1-Math.hypot((x-3500)/1000,(z-650)/1500));let preserve=Math.max(Math.abs(x)-2050,Math.abs(z)-1630)*.7;let land=Math.max(Math.min(ext,preserve,z+2250),south,west,east,metroJungleGap422(x,z),metroEastRidge426(x,z)*1050-12);let inlet=280*(Math.hypot((x+3290)/250,(z+1050)/270)-1),rough=15*Math.sin(x*.008+z*.011)+9*Math.sin(x*.021-z*.017);return Math.min(land+rough,inlet,metroBoundary427(x,z));}
function metroJungleHeight423(x,z){let g=metroJungleGap422(x,z),ridge=0;for(let [a,b,h,rx,rz] of [[-3900,-3100,305,510,560],[-3030,-3500,390,650,500],[-2180,-3420,325,500,540],[-1370,-2920,245,430,470]])ridge+=h*Math.exp(-(((x-a)/rx)**2+((z-b)/rz)**2)*.82);let valley=20*Math.exp(-(((x+3190)/530)**2+((z+2060)/300)**2))+25*Math.exp(-(((x+2600)/540)**2+((z+2590)/360)**2))+17*Math.exp(-(((x+1740)/510)**2+((z+1870)/310)**2));let folds=3.2*Math.sin(x*.0048+z*.0032)*Math.cos(z*.0052-x*.0027)+1.35*Math.sin(x*.012+z*.009);return Math.max(7,(15+ridge-valley+folds)*smooth(g/165));}
function metroTerrainTint432(x,z,h){let c=metroOuterColor423(x,z,h),mottle=.5+.5*Math.sin(x*.049+z*.031+1.1*Math.cos(z*.019));if(metroNature435&&!metroJungle420(x,z)){let hill=metroNatureHill435(x,z),rock=smooth((hill-62)/110);if(rock>.01)c.lerp(new T.Color(0x777a68),rock*.45);let shore=metroNatureWater435(x,z);if(shore>0&&shore<42)c.lerp(new T.Color(0x76915e),.35*(1-shore/42));}return c.multiplyScalar(.90+.13*mottle+.07*Math.sin(x*.103-z*.091));}
function metroOuterColor423(x,z,h){let gap=waterGap(x,z);if(gap<=0)return biomeColor(x,z,h);let c=new T.Color();let grain=.5+.25*Math.sin(x*.029+z*.018)+.25*Math.cos(z*.023-x*.016);if(!metroJungle420(x,z)){c.set(0x819660).lerp(new T.Color(0x95ac70),.18+.20*grain);c.lerp(new T.Color(0xe8d5b3),1-smooth((gap-7)/36));}else{let t=.5+.25*Math.sin(x*.027+z*.013)+.22*Math.cos(x*.043-x*.027);let depth=smooth(metroJungleGap422(x,z)/100);c.set(0x5d4b36).lerp(new T.Color(0x315b36),.48+.4*t);c.lerp(new T.Color(0x819660),1-depth);c.lerp(new T.Color(0x604a33),.48*(1-smooth((gap-6)/34)));c.lerp(new T.Color(0x263f2b),.18+.14*Math.sin(x*.058+z*.041));}return c;}
function inGoldenRiver(x,z){return false;}
const CLOUD_Y=125,CLOUD_MIN_X=3420,CLOUD_MAX_X=4350,CLOUD_MIN_Z=450,CLOUD_MAX_Z=1450,MAP_WORLD_WIDTH=METRO_EXT_W420,MAP_CENTER_X=0;
function onCloudIsland(x,z){return x>=CLOUD_MIN_X&&x<=CLOUD_MAX_X&&z>=CLOUD_MIN_Z&&z<=CLOUD_MAX_Z;}
function outsideMainWorld(x,z){return x<-METRO_EXT_W420/2+3||x>METRO_EXT_W420/2-3||Math.abs(z)>METRO_EXT_H420/2-3;}
// New coastal geography: two tidal channels divide the mainland and the barrier islands.
function channelCenter(z,i){return i===0?550+18*Math.sin(z*.003):1440+12*Math.sin(z*.004+1);}
// Original peninsula silhouette inspired by Florida's natural geography, not a traced game map.
const mainland=[[-1530,-1390],[-1250,-1520],[-900,-1610],[-530,-1620],[-200,-1570],[170,-1600],[490,-1500],[800,-1350],[1020,-1150],[1110,-850],[1090,-580],[1150,-370],[1080,-160],[1170,40],[1130,180],[1070,260],[1150,360],[1200,500],[1130,640],[1040,715],[1110,850],[1030,1050],[875,1160],[725,1270],[480,1300],[210,1260],[-45,1280],[-240,1205],[-490,1270],[-725,1200],[-950,1120],[-1160,1050],[-1350,940],[-1510,790],[-1670,620],[-1640,445],[-1750,320],[-1870,120],[-1810,-100],[-1710,-205],[-1840,-380],[-1760,-620],[-1700,-850],[-1630,-1120]],beach=[[1380,-340],[1580,-410],[1730,-300],[1790,-110],[1740,110],[1810,340],[1775,610],[1730,850],[1680,1050],[1470,1120],[1330,1030],[1300,850],[1345,645],[1260,485],[1290,285],[1250,100],[1310,-140],[1300,-245]],keysIslands=[[655,1430,148,104],[310,1510,158,100],[-60,1515,135,92],[-445,1510,168,111],[-825,1420,158,128],[-1120,1220,107,95],[1205,680,53,36],[1200,245,37,62],[1270,-95,42,56]],inlandLakes=[[-270,-1010,198,163],[-1130,550,125,88],[-905,710,105,57],[-680,845,91,55],[-1465,325,63,35],[-490,930,55,46],[-765,540,34,64]];
function polyGap(x,z,poly){let inside=false,d2=Infinity;for(let i=0,j=poly.length-1;i<poly.length;j=i++){let a=poly[j][0],b=poly[j][1],c=poly[i][0],k=poly[i][1],dx=c-a,dz=k-b,ux=x-a,uz=z-b,t=Math.max(0,Math.min(1,(ux*dx+uz*dz)/(dx*dx+dz*dz||1))),ex=ux-t*dx,ez=uz-t*dz,q=ex*ex+ez*ez;if(q<d2)d2=q;if((b>z)!==(k>z)&&x<(c-a)*(z-b)/(k-b)+a)inside=!inside;}let d=Math.sqrt(d2);return inside?d:-d;}
var metroNature435=null;
function metroNatureWater435(x,z){
 if(!metroNature435)return Infinity;let best=Infinity;
 for(let q of metroNature435.lakes){if(Math.abs(x-q.x)>q.bound+90||Math.abs(z-q.z)>q.bound+90)continue;let dx=x-q.x,dz=z-q.z,u=dx*q.cs+dz*q.sn,v=-dx*q.sn+dz*q.cs,a=Math.atan2(v/q.rz,u/q.rx),r=Math.hypot(u/q.rx,v/q.rz),shore=1+(.12+.045*Math.sin(q.seed+1))*Math.sin(a*3+q.seed)+.095*Math.cos(a*5-q.seed)+.045*Math.sin(a*9+q.seed);best=Math.min(best,(r-shore)*Math.min(q.rx,q.rz));}
 let group=metroNature435.waterCells.get(Math.floor(x/240)*10000+Math.floor(z/240));if(group)for(let q of group){let t=Math.max(0,Math.min(1,((x-q.x)*q.dx+(z-q.z)*q.dz)/q.l2)),d=Math.hypot(x-q.x-t*q.dx,z-q.z-t*q.dz),w=q.a+(q.b-q.a)*t;best=Math.min(best,d-w+1.8*Math.sin(x*.055+z*.034));}return best;
}
function metroNatureHill435(x,z){if(!metroNature435)return 0;let h=0;for(let q of metroNature435.peaks){if(Math.abs(x-q.x)>q.bound||Math.abs(z-q.z)>q.bound)continue;let dx=x-q.x,dz=z-q.z,u=(dx*q.cs+dz*q.sn)/q.rx,v=(-dx*q.sn+dz*q.cs)/q.rz,r=Math.hypot(u,v),a=Math.atan2(v,u),shape=1+.13*Math.cos(a*3+q.seed)+.07*Math.sin(a*5);if(r>2.2)continue;let fall=Math.exp(-Math.pow(r/shape,1.72))*smooth((2.2-r)/.65),ridge=1+.08*Math.sin(x*.024+z*.019)+.045*Math.sin(x*.048-z*.031);h=Math.max(h,q.h*fall*ridge);}return h;}
var metroShoreGrid433=null,metroIslandMask465=null;
function waterGap(x,z){if(metroShoreGrid433){let i=(x+4600)/10,j=(z+4100)/10;if(Number.isInteger(i)&&Number.isInteger(j)&&i>=0&&i<=920&&j>=0&&j<=820){let k=j*921+i,v=metroShoreGrid433[k];if(!Number.isNaN(v))return v;v=metroCleanWaterGap465(x,z);metroShoreGrid433[k]=v;return v;}}return metroCleanWaterGap465(x,z);}
const fictionalMainland543=[[-4580,-2670],[-4300,-3440],[-3380,-3950],[-2130,-4080],[-1120,-3820],[-180,-4020],[980,-4100],[2170,-3650],[3210,-3040],[3890,-2170],[4160,-1110],[4080,-260],[4270,720],[4090,1660],[3720,2640],[2870,3310],[1820,3790],[760,4040],[-430,3890],[-1540,4030],[-2700,3660],[-3690,3070],[-4300,2140],[-4510,1050],[-4390,-180]];
const fictionalLagoon543=[[3790,-520],[3970,-430],[4100,-170],[4110,160],[3970,430],[3780,520],[3660,270],[3690,10]];
function fictionalEllipse543(cx,cz,rx,rz,seed){return Array.from({length:44},(_,i)=>{let a=i*Math.PI*2/44,w=1+.052*Math.sin(a*3+seed)+.027*Math.cos(a*5-seed);return[cx+Math.cos(a)*rx*w,cz+Math.sin(a)*rz*w];});}
const fictionalLakes543=[fictionalEllipse543(-3650,1010,190,122,.8),fictionalEllipse543(3370,-2720,225,145,1.7),fictionalEllipse543(520,3500,245,158,2.4)];
const fictionalRivers543=[
 {name:'Westmere Run',width:42,points:[[-4230,-2200],[-4020,-1660],[-4140,-1110],[-3960,-540],[-4070,10],[-3900,640],[-4040,1220],[-3790,1830],[-3500,2380]]},
 {name:'Northglass River',width:48,points:[[3400,-2860],[3300,-2290],[3450,-1680],[3270,-1050],[3400,-420],[3240,250],[3370,890],[3180,1520],[3200,2130],[2950,2780]]},
 {name:'Alder River',width:64,points:[[1120,-500],[1160,-200],[1170,100],[1190,450],[1210,700],[1245,950],[1260,1200],[1460,1500],[1730,1770],[2050,2050],[2400,2300],[2700,2600],[2950,2780]]}
];
const fictionalRidge543=[[-3650,-3190],[-3200,-2760],[-2780,-2250],[-2370,-1880],[-1930,-1510],[-1480,-1260],[-990,-1080]];
function fictionalSegmentDistance543(x,z,a,b){let dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);}
function fictionalRiverGap543(x,z){let best=Infinity;for(const river of fictionalRivers543)for(let i=1;i<river.points.length;i++){let d=fictionalSegmentDistance543(x,z,river.points[i-1],river.points[i]),w=river.width*(.88+.12*Math.sin(i*1.7+x*.001));best=Math.min(best,d-w*.5);}return best;}
function fictionalRangeStrength543(x,z){let d=Infinity;for(let i=1;i<fictionalRidge543.length;i++)d=Math.min(d,fictionalSegmentDistance543(x,z,fictionalRidge543[i-1],fictionalRidge543[i]));return Math.exp(-Math.pow(d/760,2));}
function fictionalForestStrength543(x,z){let a=Math.exp(-(((x+3330)/970)**2+((z-1280)/1060)**2)),b=Math.exp(-(((x+2910)/1030)**2+((z+2850)/760)**2)),c=.74*Math.exp(-(((x-3360)/830)**2+((z-2680)/680)**2));return Math.max(a,b,c);}
function fictionalForest543(x,z){return fictionalForestStrength543(x,z)>.43;}
function fictionalTerrainHeight543(x,z){let ridge=fictionalRangeStrength543(x,z),fold=.5+.5*Math.sin(x*.006+z*.004+Math.sin(z*.002)),h=4.5+3.2*Math.sin(x*.0031+z*.0018)+2.3*Math.cos(z*.0042-x*.0021);h+=ridge*(118+82*fold);h+=64*Math.exp(-(((x+3050)/520)**2+((z+2540)/460)**2));h+=53*Math.exp(-(((x+2020)/560)**2+((z+1550)/510)**2));h+=34*Math.exp(-(((x+1150)/630)**2+((z+1120)/720)**2));h+=24*Math.exp(-(((x-2110)/850)**2+((z-2380)/700)**2));h-=fictionalForestStrength543(x,z)*1.7;if(typeof metroNatureHill435==='function')h+=metroNatureHill435(x,z);return Math.max(2.4,h);}
function fictionalWaterGap543(x,z){let land=Math.min(polyGap(x,z,fictionalMainland543),-polyGap(x,z,fictionalLagoon543));for(const lake of fictionalLakes543)land=Math.min(land,-polyGap(x,z,lake));land=Math.min(land,fictionalRiverGap543(x,z));if(typeof metroNatureWater435==='function')land=Math.min(land,metroNatureWater435(x,z));return land;}
function fictionalTerrain543(x,z){let gap=waterGap(x,z);if(gap<=0)return -15+Math.max(0,1+gap/42)*3;let h=fictionalTerrainHeight543(x,z);return T.MathUtils.lerp(-1.8,h,smooth(gap/30));}
function fictionalTerrainTint543(x,z,h){let gap=waterGap(x,z);if(gap<=0)return new T.Color(0x566c6d);let color=new T.Color(0x87956d),forest=fictionalForestStrength543(x,z),ridge=fictionalRangeStrength543(x,z);color.lerp(new T.Color(0x526f4f),Math.min(.67,forest*.60));color.lerp(new T.Color(0x8b8d83),smooth((h-62)/95)*(.34+ridge*.28));color.lerp(new T.Color(0xb8bdb0),smooth((h-175)/70)*.50);color.lerp(new T.Color(0xc7b996),(1-smooth(gap/42))*.24);let grain=.97+.025*Math.sin(x*.012+z*.008)+.018*Math.cos(z*.019-x*.013);return color.multiplyScalar(grain);}
metroBoundary427=(x,z)=>fictionalWaterGap543(x,z);
metroRiverGap427=(x,z)=>Math.min(fictionalRiverGap543(x,z),typeof metroNatureWater435==='function'?metroNatureWater435(x,z):Infinity);
metroRawWaterGap433=(x,z)=>fictionalWaterGap543(x,z);
metroTerrainTint432=(x,z,h)=>fictionalTerrainTint543(x,z,h);
function metroRawWaterGap433(x,z){return fictionalWaterGap543(x,z);}
function metroCleanWaterGap465(x,z){
  let raw=metroRawWaterGap433(x,z),mask=metroIslandMask465;if(raw<=0||!mask)return raw;
  let gx=(x+4600)/20,gz=(z+4100)/20,ix=Math.round(gx),iz=Math.round(gz),best=Infinity,kind=0;
  if(ix<0||ix>460||iz<0||iz>410)return raw;
  let k=iz*461+ix;if(mask[k]===1||mask[k]===3)return raw;if(mask[k]===2)return -Math.max(12,Math.min(100,raw));
  // Recover the true coast between grid samples without recreating isolated specks.
  for(let j=Math.max(0,iz-1);j<=Math.min(410,iz+1);j++)for(let i=Math.max(0,ix-1);i<=Math.min(460,ix+1);i++){let v=mask[j*461+i];if(!v)continue;let d=(gx-i)**2+(gz-j)**2;if(d<best||d===best&&v!==2){best=d;kind=v;}}
  return kind===1||kind===3?raw:-Math.max(12,Math.min(100,raw));
 }
 async function metroCleanIslands465(){
  if(!coastalWorldActive||metroIslandMask465)return;
  const W=461,H=411,N=W*H,labels=new Int32Array(N),protect=new Uint8Array(N),mask=new Uint8Array(N),queue=new Int32Array(N),sizes=[0],keep=new Set();
  for(let j=0;j<H;j++){for(let i=0;i<W;i++){let k=j*W+i,v=metroRawWaterGap433(i*20-4600,j*20-4100);labels[k]=v>0?-1:0;}
   if(j&&j%40===0)await boot('Creating terrain · coastline…');
  }
  // Roads, parking and bridge approaches retain their existing land; no road IDs are changed.
  for(let e of edges){if(e.cloudRoad)continue;let dx=e.q.x-e.p.x,dz=e.q.z-e.p.z,n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/10)),r=Math.max(1,Math.ceil((e.w/2+22)/20));
   for(let j=0;j<=n;j++){let p={x:e.p.x+dx*j/n,z:e.p.z+dz*j/n},ix=Math.round((p.x+4600)/20),iz=Math.round((p.z+4100)/20);for(let v=Math.max(0,iz-r);v<=Math.min(H-1,iz+r);v++)for(let u=Math.max(0,ix-r);u<=Math.min(W-1,ix+r);u++){if((u-ix)**2+(v-iz)**2<=r*r)protect[v*W+u]=1;}}
  }
  let largest=0;
  for(let k=0;k<N;k++){if(labels[k]!==-1)continue;let id=sizes.length,head=0,tail=1,used=false;queue[0]=k;labels[k]=id;
   while(head<tail){let q=queue[head++],xx=q%W,zz=(q/W)|0;if(protect[q])used=true;
    for(let n of [xx>0?q-1:-1,xx<W-1?q+1:-1,zz>0?q-W:-1,zz<H-1?q+W:-1])if(n>=0&&labels[n]===-1){labels[n]=id;queue[tail++]=n;}
   }
   sizes.push(tail);if(used)keep.add(id);if(tail>(sizes[largest]||0))largest=id;
  }
  if(largest)keep.add(largest);let removed=0,removedCells=0;
  for(let id=1;id<sizes.length;id++)if(!keep.has(id)){removed++;removedCells+=sizes[id];}
  for(let k=0;k<N;k++)mask[k]=labels[k]>0?(keep.has(labels[k])?1:2):protect[k]?3:0;
  metroIslandMask465=mask;
  // Invalidate any previously evaluated raw coastline points before height generation.
  metroShoreGrid433?.fill(NaN);
  window.metroIslandAudit465={components:sizes.length-1,retained:keep.size,removed,removedAreaM2:removedCells*400,gridMeters:20};
  console.info('Unused island cleanup',window.metroIslandAudit465);
 }
const northwestVillageAreas=[[-1630,-810,60,155],[-1390,-1300,108,155],[-1060,-1350,88,145],[-705,-1380,67,105],[-228,-1562,62,85],[318,-1472,72,100],[873,-1433,63,105],[848,-1269,57,85]];
// Northern ridge: several distinct peaks, with a lower valley separating them.
const northernRangePeaks=[[-1740,-1500,95,155,190],[-1440,-1750,100,170,130],[-1020,-1710,125,155,125],[-680,-1765,142,128,116],[-490,-1520,124,130,110],[-105,-1838,155,151,88],[90,-1680,175,160,105],[365,-1615,188,145,110],[535,-1510,147,135,105],[750,-1705,156,125,112],[1020,-1510,139,110,140],[1070,-1260,107,100,120]];
function northRangeRise(x,z){if(z>-1050||x<-2200||x>1350)return 0;let v=0;for(let [px,pz,h,rx,rz] of northernRangePeaks){let dx=(x-px)/rx,dz=(z-pz)/rz,az=Math.atan2(dz,dx),radius=Math.hypot(dx,dz),ridge=1+.15*Math.cos(az*3+px*.01)+.09*Math.cos(az*5+pz*.01);v+=h*1.19*Math.exp(-Math.pow(radius/ridge,1.67));}let gate=Math.min(1,Math.hypot(x+344,z+1775)/115,Math.hypot(x-148,z+1750)/115);return v*smooth(gate)*smooth((-z-1050)/130)*(1+.075*Math.sin(x*.041+z*.026)+.045*Math.cos(z*.069-x*.033));}
function coastalTerrain(x,z){return fictionalTerrain543(x,z);}
const naturalGround=(x,z)=>coastalWorldActive?coastalTerrain(x,z):baseGround(x,z)+mountain(x,z)+volcanicHeight(x,z);
const skiResort={x:-1650,z:450,w:164,d:98};
const skiTrails=[
{name:'Blue East',color:0x337fc9,points:[[-1557,423],[-1510,392],[-1430,370],[-1375,420],[-1300,515]],width:24},
{name:'Red South',color:0xc85450,points:[[-1680,510],[-1690,574],[-1640,660],[-1580,735],[-1530,805]],width:22},
{name:'North Ridge',color:0x337fc9,points:[[-1640,391],[-1610,338],[-1570,277],[-1505,210],[-1440,155]],width:24},
{name:'West Bowl',color:0x343e48,points:[[-1740,439],[-1800,400],[-1840,330],[-1865,260]],width:20},
{name:'Practice slope',color:0x4c9b68,points:[[-1736,481],[-1770,494],[-1800,520]],width:18}
];function skiPisteDistance(x,z){if(coastalWorldActive)return Infinity;let best=Infinity;for(let t of skiTrails)for(let i=1;i<t.points.length;i++){let [ax,az]=t.points[i-1],[bx,bz]=t.points[i],dx=bx-ax,dz=bz-az,u=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)));best=Math.min(best,Math.hypot(x-ax-dx*u,z-az-dz*u)-t.width/2);}return best;}
// Desert landforms are blended outside the graded road corridor. The oasis is
// offset west of the access road, so water and the driveable surface never overlap.
const desertOasis={x:-925,z:-1360,rx:32,rz:21},desertVillageCenters=[[-1350,-1250],[-1750,-1300],[-1450,-1550],[360,-1370],[-820,-1480],[-925,-1360]];
function desertRelief(x,z){let mask=desertBlend(x,z),village=1;for(let [a,b] of desertVillageCenters)village=Math.min(village,smooth((Math.hypot(x-a,z-b)-65)/120));let phase=x*.026+z*.014+1.4*Math.sin(z*.009),dune=Math.pow(.5+.5*Math.sin(phase),2.6)*(5+6*(.5+.5*Math.sin(z*.021-x*.008))),mesa=14*Math.exp(-((x+1960)**2/18000+(z+1080)**2/30000));return mask*village*(dune+mesa);}
function oasisRadius(x,z){if(coastalWorldActive)return Infinity;return Math.hypot((x-desertOasis.x)/desertOasis.rx,(z-desertOasis.z)/desertOasis.rz);}
function oasisWaterY(){return naturalGround(desertOasis.x,desertOasis.z)-.65;}
let roadGrades=[],gradeGrid=null,roadClearanceGrid=null,junctionGradeGrid=null;const GRID_SIZE=96;function spatialAdd(grid,item,minX,maxX,minZ,maxZ){for(let ix=Math.floor(minX/GRID_SIZE);ix<=Math.floor(maxX/GRID_SIZE);ix++)for(let iz=Math.floor(minZ/GRID_SIZE);iz<=Math.floor(maxZ/GRID_SIZE);iz++){let key=ix*10000+iz;if(!grid.has(key))grid.set(key,[]);grid.get(key).push(item);}}const EMPTY_CELL=[];function spatialAt(grid,x,z){return grid.get(Math.floor(x/GRID_SIZE)*10000+Math.floor(z/GRID_SIZE))||EMPTY_CELL;}const ground=(x,z)=>{if(x>METRO_EXT_W420/2)return -160;if(coastalWorldActive&&waterGap(x,z)<0)return coastalTerrain(x,z);let h=naturalGround(x,z),best=0,level=h,nearest=Infinity;for(const e of gradeGrid?spatialAt(gradeGrid,x,z):roadGrades){if(x<e.minX||x>e.maxX||z<e.minZ||z>e.maxZ)continue;let t=Math.max(0,Math.min(1,((x-e.p.x)*e.dx+(z-e.p.z)*e.dz)/e.l2)),d=Math.hypot(x-e.p.x-t*e.dx,z-e.p.z-t*e.dz),w=1-smooth((d-widthAt(e,t)/2-auxiliaryExtent(e,t,Math.sign(e.dx*(z-e.p.z)-e.dz*(x-e.p.x)))-(e.metroJungle439?5:e.busBay?21:12))/(e.metroJungle439?12:24));if(w>best+1e-6||w>0&&Math.abs(w-best)<1e-6&&d<nearest){best=w;nearest=d;level=roadDeckY(e,t);}}let result=T.MathUtils.lerp(h,level,best);if(gradeGrid){result+=desertRelief(x,z)*(1-best);let r=oasisRadius(x,z);if(r<1.6&&best<.05){let bed=oasisWaterY()-2.0+3.0*smooth((r-.66)/.40);result=T.MathUtils.lerp(bed,result,smooth((r-1.08)/.52));}let d=Math.hypot(Math.max(0,Math.abs(x-skiResort.x)-skiResort.w/2),Math.max(0,Math.abs(z-skiResort.z)-skiResort.d/2));if(!coastalWorldActive&&d<35)result=T.MathUtils.lerp(result,nodes[skiLot].y,1-smooth(d/35));}return result;};
// Terrain vertices must stay below the lowest nearby paved deck or sidewalk.
var metroMountainCuts425=null;
function metroMountainCut425(x,z,h){if(!metroMountainCuts425)return h;for(let q of spatialAt(metroMountainCuts425,x,z)){let t=Math.max(0,Math.min(1,((x-q.e.p.x)*q.dx+(z-q.e.p.z)*q.dz)/q.l2)),d=Math.hypot(x-q.e.p.x-q.dx*t,z-q.e.p.z-q.dz*t),deck=roadDeckY(q.e,t)-.85,core=widthAt(q.e,t)/2+auxiliaryExtent(q.e,t,Math.sign(q.dx*(z-q.e.p.z)-q.dz*(x-q.e.p.x)))+(q.e.metroExpansion420?9:15);if(q.e.bridge){let r=widthAt(q.e,t)/2+auxiliaryExtent(q.e,t,Math.sign(q.dx*(z-q.e.p.z)-q.dz*(x-q.e.p.x)))+15,delta=Math.min(.25,15/Math.sqrt(q.l2)),safe=Math.min(deck,roadDeckY(q.e,Math.max(0,t-delta))-.85,roadDeckY(q.e,Math.min(1,t+delta))-.85);if(d<=r)h=Math.min(h,safe);else if(d<r+15)h=Math.min(h,T.MathUtils.lerp(safe,h,smooth((d-r)/15)));continue;}if(q.e.metroToll420&&waterGap(x,z)>8){if(d<=core)h=deck;else if(d<core+22)h=T.MathUtils.lerp(deck,h,smooth((d-core)/22));}else{let rise=Math.max(0,h-deck),cutWidth=rise>14?Math.min(210,Math.max(42,rise*2.2)):24;if(d<=core)h=Math.min(h,deck);else if(d<core+cutWidth)h=Math.min(h,deck+Math.max(0,h-deck)*smooth((d-core)/cutWidth));}}return h;}
function terrainMeshHeight(x,z){if(coastalWorldActive&&waterGap(x,z)<0)return coastalTerrain(x,z)-.45;let h=ground(x,z)-.23;if(Math.abs(x-parking.x)<parking.w/2+10&&Math.abs(z-parking.z)<parking.d/2+10)h=Math.min(h,nodes[parkingEnd].y-.85);for(let e of gradeGrid?spatialAt(gradeGrid,x,z):roadGrades){if(x<e.minX||x>e.maxX||z<e.minZ||z>e.maxZ)continue;let t=Math.max(0,Math.min(1,((x-e.p.x)*e.dx+(z-e.p.z)*e.dz)/e.l2)),d=Math.hypot(x-e.p.x-t*e.dx,z-e.p.z-t*e.dz),r=widthAt(e,t)/2+auxiliaryExtent(e,t,Math.sign(e.dx*(z-e.p.z)-e.dz*(x-e.p.x)))+(e.metroJungle439?8:e.busBay?23:e.taxiBay?23:e.parkingBay?25:e.skiRoad?17:22);if(d<=r){let level=roadDeckY(e,t);h=Math.min(h,level-(.30+Math.min(.75,Math.abs(e.q.y-e.p.y)/Math.max(1,Math.sqrt(e.l2))*4)));}else if(d<r+12){let level=roadDeckY(e,t);h=Math.min(h,T.MathUtils.lerp(level-.40,h,smooth((d-r)/12)));}}if(roadClearanceGrid)for(let e of spatialAt(roadClearanceGrid,x,z)){let t=Math.max(0,Math.min(1,((x-e.p.x)*e.dx+(z-e.p.z)*e.dz)/e.l2)),d=Math.hypot(x-e.p.x-t*e.dx,z-e.p.z-t*e.dz),side=Math.sign(e.dx*(z-e.p.z)-e.dz*(x-e.p.x)),r=widthAt(e,t)/2+bayExtent(e,t,side)+22,level=roadDeckY(e,t)-(.38+Math.min(.65,Math.abs(e.q.y-e.p.y)/Math.max(1,Math.sqrt(e.l2))*4));if(d<=r)h=Math.min(h,level);else if(d<r+13)h=Math.min(h,T.MathUtils.lerp(level,h,smooth((d-r)/13)));}if(junctionGradeGrid)for(let j of spatialAt(junctionGradeGrid,x,z)){let d=Math.hypot(x-j.p.x,z-j.p.z);if(d<j.r+12)h=Math.min(h,T.MathUtils.lerp(j.low-.50,h,smooth((d-j.r)/12)));}if(!coastalWorldActive&&gradeGrid&&Math.abs(x-skiResort.x)<=skiResort.w/2&&Math.abs(z-skiResort.z)<=skiResort.d/2)return nodes[skiLot].y-.32;if(terminalRoundabouts)for(let q of terminalRuntimeGrid?spatialAt(terminalRuntimeGrid,x,z):terminalRoundabouts.values()){let dx=x-q.p.x,dz=z-q.p.z,r=Math.hypot(dx,dz);if(r<q.outer+12)h=Math.min(h,T.MathUtils.lerp(q.p.y-.6,h,smooth((r-q.outer)/12)));}return metroMountainCut425(x,z,tunnelTerrainHeight(x,z,h));}
function tunnelTerrainHeight(x,z,h){if(!roadClearanceGrid)return h;
 for(let e of snowTunnelEdges){let dx=e.q.x-e.p.x,dz=e.q.z-e.p.z,l=Math.hypot(dx,dz),t=((x-e.p.x)*dx+(z-e.p.z)*dz)/(l*l),d=Math.abs(dx*(z-e.p.z)-dz*(x-e.p.x))/l,r=e.w/2+3.3,end=Math.min(t,1-t)*l;
  if(end< -40||d>r+26)continue;
  let y=roadDeckY(e,Math.max(0,Math.min(1,t))),floor=y-.75,roof=y+15.8;
  if(end<12){let blend=1-smooth((d-r-2)/22);h=Math.min(h,T.MathUtils.lerp(h,floor,blend));}
  else if(end<32){let core=T.MathUtils.lerp(floor,Math.max(h,roof),smooth((end-12)/20));h=T.MathUtils.lerp(h,core,1-smooth((d-r-2)/22));}
  else if(d<r+4)h=Math.max(h,roof);
 }return h;
}
const lowGrass=new T.Color(0x79954b),hillGrass=new T.Color(0x687f48),mountainRock=new T.Color(0x92948e),mountainSnow=new T.Color(0xf2f5f7),desertSand=new T.Color(0xd9b477),desertOchre=new T.Color(0xc39a60),desertPale=new T.Color(0xe8cb94),oasisGreen=new T.Color(0x8c9a54);function biomeColor(x,z,h){if(coastalWorldActive){let gap=waterGap(x,z),wet=smooth((z-350)/170)*smooth((-x-350)/300),forest=smooth((-z-540)/330)*smooth((-x-380)/440),grain=.5+.25*Math.sin(x*.029+z*.018)+.25*Math.cos(z*.023-x*.016),c=new T.Color(0x819660).lerp(new T.Color(0x406b43),Math.max(forest,wet)*(.62+.28*grain));
 let rock=smooth((h-65)/65),strata=.5+.5*Math.sin(h*.29+x*.015+z*.013);c.lerp(new T.Color(0x77786f).lerp(new T.Color(0xa29d8d),strata),rock*.86);c.lerp(new T.Color(0xd9deda),smooth((h-170)/45)*(.6+.25*grain));c.lerp(new T.Color(0x887e6a),rock*.12*(.5+.5*Math.sin(x*.067+z*.039)));
 let zone=metroZone(x,z),developed=zone==='downtown'?.72:zone==='industrial'?.62:zone==='coastal'?.40:zone==='suburban'?.22:0;
 c.lerp(new T.Color(0xa5a49b),developed*(.78+.22*grain));
 if(wet>.4)c.lerp(new T.Color(0x73845a),(.25+.30*grain)*wet);
 c.lerp(new T.Color(0xe8d5b3),1-smooth((gap-7)/36));if(gap<0)c.set(0x769b96);return c;}let snow=smooth((x+2070)/100)*smooth((-x-1200)/160)*smooth((z-55)/125)*smooth((900-z)/170),piste=1-smooth(skiPisteDistance(x,z)/22);let sand=desertSand.clone().lerp(desertOchre,.30+.30*Math.sin(x*.022+z*.017)).lerp(desertPale,.30+.24*Math.cos(x*.052-z*.025));let r=oasisRadius(x,z);if(r<1.65)sand.lerp(oasisGreen,(1-smooth(Math.abs(r-1.10)/.55))*.68);let land=lowGrass.clone().lerp(hillGrass,smooth((h-24)/30)).lerp(mountainRock,smooth((h-65)/30)).lerp(mountainSnow,Math.max(smooth((h-110)/25),snow*.89,piste*.96)).lerp(sand,desertBlend(x,z)),volcanic=volcanoMask(x,z);if(volcanic>0){let ash=new T.Color(0x353437).lerp(new T.Color(0x826053),.28+.23*Math.sin(x*.06+z*.047)+.12*Math.cos(x*.025-z*.032)),transition=new T.Color(0x8b8062);let fringe=4*volcanic*(1-volcanic);ash.lerp(transition,fringe*.45);land.lerp(ash,volcanic);}return land;}
const nodes=[],edges=[],N=(x,z,y=ground(x,z))=>{let i=nodes.length;nodes.push(new T.Vector3(x,y,z));return i};function edge(a,b,w=18,high=false,bridge=false){edges.push({a,b,w,high,bridge,p:nodes[a],q:nodes[b],len:nodes[a].distanceTo(nodes[b])})}function chain(ids,w=18,high=false,bridge=false){for(let i=1;i<ids.length;i++)edge(ids[i-1],ids[i],w,high,bridge)}
// Irregular blocks and a four-entry roundabout
const ring=Array.from({length:16},(_,i)=>N(40+35*Math.cos(i*Math.PI/8),40+35*Math.sin(i*Math.PI/8)));chain([ring[0],...ring.slice(1).reverse(),ring[0]],10);
const west=N(-155,40), north=N(40,-150), east=N(230,40), south=N(40,240);
chain([west,ring[8]]);chain([north,ring[12]]);chain([east,ring[0]]);chain([south,ring[4]]);
const nw=N(-230,-120), ne=N(210,-190), se=N(250,300), sw=N(-220,280);
chain([west,N(-205,-35),nw,N(-90,-190),north,ne,N(275,-75),east,N(290,155),se,south,sw,N(-260,150),west]);
const nwWest=N(-365,-120);chain([nw,nwWest,N(-395,40),N(-340,205),sw]);
chain([north,N(30,-280),N(180,-320),ne]);
const southOuter=N(5,365);chain([south,southOuter,N(-160,385),sw]);
const hill=N(-680,-430);chain([nwWest,N(-470,-125),N(-600,-135),N(-700,-230),hill]);
// Mountain road crosses the tunnel at the natural summit, not its deck.
const summit=N(-500,-550), ridgeEast=N(-350,-550), ridgeFoot=N(-260,-420);chain([hill,N(-600,-500),summit,ridgeEast,ridgeFoot,N(-170,-290),nodes.findIndex(p=>p.x===-90&&p.z===-190)]);
const h0=N(365,275,0),h1=N(465,195,0),h2=N(520,80,0),h3=N(520,-180,0),h4=N(520,-430,0),h5=N(520,-650,0);const eastExit=N(520,-40,0),eastEntry=N(520,-340,0),freewayRampNodes=new Set([eastExit,eastEntry]);chain([se,h0,h1,h2,eastExit,h3,eastEntry,h4,h5],30,true);
const e0=N(800,330),e1=N(960,250),e2=N(1060,80),e3=N(1010,-150),e4=N(850,-300),e5=N(720,-140),e6=N(740,90);chain([e0,e1,e2,e3,e4,e5,e6,e0]);chain([e6,N(890,45),e2]);// Separate directional east-side freeway ramps; the mainline remains continuous.
 function freewayRamp(ids,kind){let start=edges.length;chain(ids,9);for(let e of edges.slice(start)){e.ramp=kind;e.rampFlow=1;}}
 freewayRamp([e5,N(605,-195,0),N(550,-235,0),eastEntry],'entry');freewayRamp([eastExit,N(550,-125,0),N(610,-142,0),e5],'exit');chain([h1,e0],22);
// Ground-level connector replaces overlapping elevated ramp.
chain([h2,N(410,10),nodes.findIndex(p=>p.x===275&&p.z===-75)],18);
// Removed the looping motorway spur: East City remains accessible from the existing local connections.
// Extended countryside and coastal districts
const trailEdges=new Set();
function trail(ids){let start=edges.length;let curve=new T.CatmullRomCurve3(ids.map(i=>nodes[i]),false,'centripetal');let samples=curve.getSpacedPoints(Math.ceil(curve.getLength()/18));let path=[ids[0],...samples.slice(1,-1).map(p=>N(p.x,p.z)),ids.at(-1)];chain(path,8);for(let i=start;i<edges.length;i++){edges[i].dirt=true;trailEdges.add(edges[i]);}}
const farm=N(-800,350), forest=N(-1250,700), lake=N(-1050,1200), village=N(-400,1150), port=N(950,1050), coast=N(1550,750);
chain([sw,N(-470,370),farm,N(-1100,430),forest,N(-1450,950),lake,N(-760,1330),village,N(-120,850),N(-100,550),southOuter]);
chain([village,N(100,1200),N(480,1300),port,N(1350,1150),coast,N(1450,350),e2]);
chain([e1,N(1050,550),N(1000,800),port]);
chain([e3,N(1350,-280),N(1650,-500),N(1700,-850),N(1350,-1100),N(900,-1050),h5]);



const desertA=N(-500,-1010),desertB=N(-500,-1250),desertC=N(-180,-1390),desertD=N(100,-1100);const desertExit=N(30,-400), desertMid=N(42,-720), desertJoin=N(72,-920);chain([nodes.findIndex(p=>p.x===30&&p.z===-280),desertExit],18);chain([desertExit,desertMid,desertJoin],42,true);chain([desertJoin,desertD],42,true);chain([desertA,desertB,desertC,desertD],18);for(const e of edges)if(e.w===42)e.six=true;
const oasisNode=N(-850,-1250), marketNode=N(-820,-1480), serviceNode=N(-220,-1010);chain([desertB,oasisNode,marketNode],16);chain([desertA,serviceNode,desertJoin],22);
const westVillage=N(-1350,-1250), farWest=N(-1750,-1300), northWest=N(-1450,-950), southWest=N(-1450,-1550), eastVillage=N(360,-1370), eastJunction=N(420,-1000);
chain([oasisNode,N(-1100,-1200),westVillage,farWest,N(-1800,-1530),southWest,marketNode],18);chain([westVillage,northWest,N(-1100,-950),N(-780,-970),desertA],18);chain([desertC,N(90,-1500),eastVillage,eastJunction,desertD],18);chain([eastJunction,N(480,-800),h5],22);
for(const e of edges){e.rural=desertBlend((e.p.x+e.q.x)/2,(e.p.z+e.q.z)/2)>.5 && ![westVillage,southWest,farWest,eastVillage,marketNode,oasisNode].some(i=>nodes[i].distanceTo(e.p)<130&&nodes[i].distanceTo(e.q)<130);}
// Snowpeak access: a gradual, constant-width mountain corridor and level arrival.
const lavaVillage=N(1510,-1340,25),lavaJunction=N(1600,-1460,28),lavaLookout=N(1710,-1530,35);
const volcanicRoadStart=edges.length,volcanicEntry=nodes.findIndex(p=>p.x===1350&&p.z===-1100),basaltEntry=nodes.findIndex(p=>p.x===1700&&p.z===-850);
const obsidianNorth=N(1180,-1300,14),obsidianWest=N(1120,-1415,16),obsidianSouth=N(1120,-1545,17),obsidianEast=N(1300,-1545,19),obsidianCenter=N(1300,-1415,18);
chain([volcanicEntry,N(1260,-1195,13),obsidianNorth,obsidianWest,obsidianSouth,obsidianEast,obsidianCenter,obsidianNorth],18);
chain([obsidianWest,obsidianCenter,N(1380,-1340,21),lavaVillage],18);
chain([volcanicEntry,N(1430,-1215,18),lavaVillage,lavaJunction,lavaLookout],18);chain([lavaVillage,N(1460,-1470,23),N(1510,-1575,24),lavaJunction],18);
const basaltWest=N(1800,-760,19),basaltEast=N(1940,-730,19),basaltSouth=N(1940,-570,16),basaltCenter=N(1800,-570,15),basaltMiddle=N(1800,-655,17),basaltMidEast=N(1940,-655,18);
chain([basaltEntry,basaltWest,basaltEast,basaltMidEast,basaltSouth,basaltCenter,basaltMiddle,basaltWest],18);chain([basaltMiddle,basaltMidEast],18);
// A driveable circular turnaround at the crater lookout. Ordinary graph links
// keep the NPC lane planner and player navigation valid without the downtown ring special case.
const lavaTurnCenter={x:1755,z:-1530,r:45};
const lavaTurnNodes=[lavaLookout,...Array.from({length:11},(_,i)=>{let a=Math.PI+(i+1)*Math.PI/6;return N(lavaTurnCenter.x+45*Math.cos(a),lavaTurnCenter.z+45*Math.sin(a),35);})];
chain([...lavaTurnNodes,lavaLookout],18);
const geothermalJunction=N(1940,-410,14),greenTerrace=N(1810,-350,12),greenLink=nodes.findIndex(p=>p.x===1650&&p.z===-500),greenEast=N(1980,-260,10),greenWest=N(1755,-245,9);
chain([basaltSouth,geothermalJunction,greenTerrace,greenLink],18);
chain([geothermalJunction,greenEast,greenWest,greenTerrace],18);
for(let i=volcanicRoadStart;i<edges.length;i++)edges[i].volcanic=true;
const skiGate=N(-1690,450,146),skiLot=N(-1610,450,146);
nodes[forest].y=Math.min(nodes[forest].y,nodes[edges.find(e=>e.b===forest).a].y+Math.hypot(nodes[forest].x-nodes[edges.find(e=>e.b===forest).a].x,nodes[forest].z-nodes[edges.find(e=>e.b===forest).a].z)*.075);
const skiRoute=[forest,N(-1190,460,32),N(-1210,190,51),N(-1420,65,68),N(-1660,55,86),N(-1870,150,103),N(-1950,355,118),N(-1870,600,132),N(-1670,630,144),N(-1540,550,146),N(-1535,450,146),skiLot,skiGate];let skiStart=edges.length;chain(skiRoute,18);for(let i=skiStart;i<edges.length;i++){edges[i].skiRoad=true;if(edges[i].a===skiLot&&edges[i].b===skiGate)edges[i].parking=true;}
const parking={x:-90,z:122,w:78,d:64};
const access=N(-90,40), entrance=N(-90,90), parkingEnd=N(-90,122);
const old=edges.find(e=>e.a===west&&e.b===ring[8]);if(old){edges.splice(edges.indexOf(old),1);chain([west,access,ring[8]]);}chain([access,entrance,parkingEnd],18);for(const e of edges)if(e.a===access&&e.b===entrance||e.a===entrance&&e.b===parkingEnd)e.parking=true;
const inParking=(x,z,r=0)=>(!coastalWorldActive&&Math.abs(x-skiResort.x)<skiResort.w/2+r&&Math.abs(z-skiResort.z)<skiResort.d/2+r)||Math.abs(x-parking.x)<parking.w/2+r&&Math.abs(z-parking.z)<parking.d/2+r;
// Audit every road segment: remove duplicate links and connect same-level crossings.
const seenRoads=new Set();for(let i=edges.length-1;i>=0;i--){let e=edges[i],k=[Math.min(e.a,e.b),Math.max(e.a,e.b)].join(':');if(e.a===e.b||e.p.distanceTo(e.q)<.1||seenRoads.has(k)){trailEdges.delete(e);edges.splice(i,1);}else seenRoads.add(k);}
const originalRoads=edges.slice(),cuts=new Map(),cross2=(ax,az,bx,bz)=>ax*bz-az*bx;
for(let i=0;i<originalRoads.length;i++){let a=originalRoads[i];if(a.bridge||a.dirt||a.parking)continue;for(let j=i+1;j<originalRoads.length;j++){let b=originalRoads[j];if(b.bridge||b.dirt||b.parking||a.a===b.a||a.a===b.b||a.b===b.a||a.b===b.b)continue;let ax=a.q.x-a.p.x,az=a.q.z-a.p.z,bx=b.q.x-b.p.x,bz=b.q.z-b.p.z,dx=b.p.x-a.p.x,dz=b.p.z-a.p.z,den=cross2(ax,az,bx,bz);if(Math.abs(den)<.001)continue;let t=cross2(dx,dz,bx,bz)/den,u=cross2(dx,dz,ax,az)/den;if(t<=.001||t>=.999||u<=.001||u>=.999)continue;let p=a.p.clone().lerp(a.q,t),q=b.p.clone().lerp(b.q,u);let id=nodes.findIndex(n=>Math.hypot(n.x-p.x,n.z-p.z)<.2);if(id<0)id=N(p.x,p.z,(p.y+q.y)/2);for(const [e,k] of [[a,t],[b,u]]){if(!cuts.has(e))cuts.set(e,[]);cuts.get(e).push({t:k,id});}}}
for(const [e,list] of cuts){let ids=[e.a,...list.sort((a,b)=>a.t-b.t).map(k=>k.id),e.b].filter((id,i,a)=>i===0||id!==a[i-1]);let idx=edges.indexOf(e);edges.splice(idx,1,...ids.slice(1).map((b,i)=>({...e,a:ids[i],b,p:nodes[ids[i]],q:nodes[b],len:nodes[ids[i]].distanceTo(nodes[b])}))); }
for(const e of edges){e.len=e.p.distanceTo(e.q);}
// Merge nearly parallel approaches into a shared stem before the junction.
for(let pass=0;pass<3;pass++){let changed=false;for(let id=0;id<nodes.length;id++){if(ring.includes(id))continue;let es=edges.filter(e=>e.a===id||e.b===id);if(es.length<3)continue;let p=nodes[id];if(Math.hypot(p.x-40,p.z-40)<500)continue;outer:for(let i=0;i<es.length;i++)for(let j=i+1;j<es.length;j++){let a=es[i],b=es[j];if([a,b].some(e=>e.bridge||e.parking||e.dirt||e.high||e.ramp))continue;let ai=a.a===id?a.b:a.a,bi=b.a===id?b.b:b.a,da=nodes[ai].clone().sub(p),db=nodes[bi].clone().sub(p),la=Math.hypot(da.x,da.z),lb=Math.hypot(db.x,db.z);if(Math.min(la,lb)<85)continue;da.setY(0).normalize();db.setY(0).normalize();if(da.dot(db)<.94)continue;let d=da.clone().add(db).normalize(),reach=Math.min(65,Math.min(la,lb)*.42),n=N(p.x+d.x*reach,p.z+d.z*reach,p.y+(nodes[ai].y+nodes[bi].y-2*p.y)*reach/(la+lb));edges.splice(edges.indexOf(a),1);edges.splice(edges.indexOf(b),1);edge(id,n,Math.max(a.w,b.w));edge(n,ai,a.w);edge(n,bi,b.w);changed=true;break outer;}}if(!changed)break;}
// Collector roads: two converging local streets feed a wider four-lane continuation.
const collectorPairs=[];
for(let id=0;id<nodes.length;id++){
 const es=edges.filter(e=>e.a===id||e.b===id);if(es.length!==3||es.some(e=>e.dirt||e.parking||e.bridge||e.high||e.ramp||e.w>22)||ring.includes(id))continue;
 const dirs=es.map(e=>(e.a===id?e.q:e.p).clone().sub(nodes[id]).setY(0).normalize());
 for(let k=0;k<3;k++){const a=(k+1)%3,b=(k+2)%3;if(dirs[a].dot(dirs[b])>.25&&dirs[k].dot(dirs[a])<-.45&&dirs[k].dot(dirs[b])<-.45){collectorPairs.push(es[k]);break;}}
}
// All paved travel lanes use the original 18-unit two-way street as their reference.
let LANE_WIDTH=9;
for(const e of collectorPairs){e.w=30;e.collector=true;}
for(const e of edges){e.oneWay=ring.includes(e.a)&&ring.includes(e.b);e.lanes=e.oneWay?1:e.w>=40?3:e.w>=28?2:1;e.flowDir=e.rampFlow||0;if(e.ramp){e.lanes=1;e.w=LANE_WIDTH;}else if(!e.oneWay&&!e.dirt&&!e.parking)e.w=2*e.lanes*LANE_WIDTH;}
// At a real Y collector, the two branches carry opposite one-way flows.
// Keep the whole directed network reachable; never convert a branch into a trap.
function networkConnected(){let links=nodes.map(()=>[]),rev=nodes.map(()=>[]);for(let e of edges){if(e.flowDir!==-1){links[e.a].push(e.b);rev[e.b].push(e.a);}if(!e.oneWay&&e.flowDir!==1){links[e.b].push(e.a);rev[e.a].push(e.b);}}let start=edges[0].a,need=new Set(edges.flatMap(e=>[e.a,e.b]));function visit(graph){let seen=new Set([start]),q=[start];for(let i=0;i<q.length;i++)for(let v of graph[q[i]])if(!seen.has(v)){seen.add(v);q.push(v);}return [...need].every(v=>seen.has(v));}return visit(links)&&visit(rev);}
let splitCount=0;
for(let id=0;id<nodes.length;id++){if(ring.includes(id))continue;let es=edges.filter(e=>e.a===id||e.b===id);if(es.length!==3||es.some(e=>e.dirt||e.parking||e.oneWay||e.flowDir))continue;let stem=es.find(e=>e.collector);if(!stem)continue;let branches=es.filter(e=>e!==stem);if(branches.some(e=>e.lanes!==1))continue;let dirs=branches.map(e=>(e.a===id?e.q:e.p).clone().sub(nodes[id]).setY(0).normalize()),back=(stem.a===id?stem.q:stem.p).clone().sub(nodes[id]).setY(0).normalize();if(dirs[0].dot(dirs[1])<.25||dirs.some(d=>d.dot(back)>-.45))continue;
let forward=back.clone().negate(),right=new T.Vector3(-forward.z,0,forward.x);branches.sort((a,b)=>{let d=e=>(e.a===id?e.q:e.p).clone().sub(nodes[id]).setY(0).normalize().dot(right);return d(b)-d(a);});for(let i=0;i<2;i++){let e=branches[i];e.flowDir=(e.a===id?1:-1)*(i===0?1:-1);e.lanes=2;}
if(!networkConnected()){for(let e of branches){e.flowDir=0;e.lanes=1;}}else splitCount++;
}
console.info('Directional collector pairs:',splitCount);
// Align intersection approaches to a common orthogonal local axis, leaving genuine merges intact.
const originalJunctionNodes=nodes.length,approachPlans=new Map();
for(let id=0;id<originalJunctionNodes;id++){if(ring.includes(id))continue;let arms=edges.filter(e=>e.a===id||e.b===id);if(arms.length<3||arms.length>4||arms.some(e=>e.dirt||e.parking||e.oneWay||e.flowDir||e.bridge||e.high||e.ramp))continue;let p=nodes[id],angles=arms.map(e=>{let q=e.a===id?e.q:e.p;return Math.atan2(q.z-p.z,q.x-p.x);});let best=null;for(let angle of angles){let slots=angles.map(a=>Math.round((a-angle)/(Math.PI/2))),unique=new Set(slots.map(k=>(k%4+4)%4));if(unique.size!==arms.length)continue;let score=angles.reduce((v,a,i)=>v+Math.pow(Math.sin(a-angle-slots[i]*Math.PI/2),2),0);if(!best||score<best.score)best={angle,slots,score};}if(!best)continue;for(let i=0;i<arms.length;i++){let e=arms[i],q=e.a===id?e.q:e.p,l=Math.hypot(q.x-p.x,q.z-p.z),angle=best.angle+best.slots[i]*Math.PI/2,delta=Math.abs(Math.sin(angles[i]-angle));if(delta<.025)continue;let reach=Math.max(...arms.map(e=>e.w))/2+11;if(l<reach*3.1||delta>.72)continue;let pt=new T.Vector3(p.x+Math.cos(angle)*reach,p.y+(q.y-p.y)*reach/l,p.z+Math.sin(angle)*reach);if(!approachPlans.has(e))approachPlans.set(e,[]);approachPlans.get(e).push({id,pt,reach});}}
let alignedApproaches=0;for(let [e,plans] of approachPlans){let ids=[e.a];for(let plan of plans.filter(p=>p.id===e.a))ids.push(N(plan.pt.x,plan.pt.z,plan.pt.y));for(let plan of plans.filter(p=>p.id===e.b))ids.push(N(plan.pt.x,plan.pt.z,plan.pt.y));ids.push(e.b);let i=edges.indexOf(e);if(i<0)continue;edges.splice(i,1,...ids.slice(1).map((b,j)=>({...e,a:ids[j],b,p:nodes[ids[j]],q:nodes[b],len:nodes[ids[j]].distanceTo(nodes[b])})));alignedApproaches+=plans.length;}
console.info('Aligned approaches:',alignedApproaches);
// Preserve lane count throughout mountain corridors. Width transitions are
// permitted only outside the mountain footprint plus a 250-unit buffer.
const mountainZones=[{x:-500,z:-550,rx:Math.sqrt(22000),rz:Math.sqrt(26000)},{x:-1650,z:450,rx:Math.sqrt(180000),rz:Math.sqrt(220000)},{x:-1150,z:1050,rx:Math.sqrt(90000),rz:Math.sqrt(110000)}];
function mountainBuffer(p){return mountainZones.some(m=>Math.hypot(Math.max(0,Math.abs(p.x-m.x)-m.rx),Math.max(0,Math.abs(p.z-m.z)-m.rz))<=250);}
// A corridor keeps its lane count at ordinary bends. A lone wide arm at a
// junction is reduced before the junction, not inside its intersection.
const widthEligible=e=>!e.dirt&&!e.parking&&!e.oneWay&&!e.flowDir;
const widthAdj=nodes.map(()=>[]);for(let e of edges){widthAdj[e.a].push(e);widthAdj[e.b].push(e);}
const widthPlans=new Map();
for(let id=0;id<nodes.length;id++){let es=widthAdj[id].filter(widthEligible);if(es.length<3||ring.includes(id))continue;let sorted=es.map(e=>e.lanes).sort((a,b)=>b-a);if(sorted[0]===sorted[1])continue;let e=es.find(e=>e.lanes===sorted[0]),n=sorted[1];if(!widthPlans.has(e))widthPlans.set(e,[]);widthPlans.get(e).push({id,n});}
// Propagate constant widths through degree-two bends inside the mountain buffer.
for(let pass=0;pass<edges.length;pass++){let changed=false;for(let id=0;id<nodes.length;id++){let es=widthAdj[id].filter(widthEligible);if(es.length!==2||widthAdj[id].length!==2||!mountainBuffer(nodes[id])||es[0].lanes===es[1].lanes)continue;let n=Math.max(...es.map(e=>e.lanes));for(let e of es)if(e.lanes!==n){e.lanes=n;e.w=2*n*LANE_WIDTH;changed=true;}}if(!changed)break;}
for(let [e,plans] of widthPlans){let l=Math.hypot(e.q.x-e.p.x,e.q.z-e.p.z),low=Math.min(...plans.map(p=>p.n));if(low>=e.lanes)continue;let profiles=[];
for(let plan of plans){let fromA=e.a===plan.id,at=d=>e.p.clone().lerp(e.q,fromA?d/l:1-d/l),start=42,end=start+Math.max(65,(e.lanes-plan.n)*40);while(end<l*.48&&(mountainBuffer(at(start))||mountainBuffer(at((start+end)/2))||mountainBuffer(at(end)))){start+=10;end+=10;}if(end>l*.48||mountainBuffer(at(start))||mountainBuffer(at((start+end)/2))||mountainBuffer(at(end))){e.lanes=low;e.w=2*low*LANE_WIDTH;profiles=[];break;}profiles.push({fromA,n:plan.n,start:start/l,end:end/l});}
if(profiles.length)e.widthProfiles=profiles;
}
// Keep physical pavement, curbs and markings on the same width profile.
function widthAt(e,t){let w=e.w;for(let p of e.widthProfiles||[]){let d=p.fromA?t:1-t;let f=T.MathUtils.clamp((d-p.start)/(p.end-p.start),0,1);w=Math.min(w,2*LANE_WIDTH*p.n+(e.w-2*LANE_WIDTH*p.n)*smooth(f));}return w;}
function endLanes(e,id){return e.oneWay?1:Math.min(e.lanes||1,Math.max(1,Math.round(widthAt(e,e.a===id?0:1)/(e.flowDir?LANE_WIDTH:2*LANE_WIDTH))));}
// Lower steep connected mountain approaches without creating new height jumps.
const snowEdges=edges.filter(e=>!e.bridge&&!e.dirt&&Math.min(Math.hypot(e.p.x-skiResort.x,e.p.z-skiResort.z),Math.hypot(e.q.x-skiResort.x,e.q.z-skiResort.z))<850);
for(let pass=0;pass<nodes.length;pass++){let changed=false;for(let e of snowEdges){let l=Math.hypot(e.q.x-e.p.x,e.q.z-e.p.z),rise=l*.085;if(e.p.y>e.q.y+rise+1e-5){e.p.y=e.q.y+rise;changed=true;}if(e.q.y>e.p.y+rise+1e-5){e.q.y=e.p.y+rise;changed=true;}}if(!changed)break;}
let skiLevel=Math.min(nodes[skiLot].y,nodes[skiGate].y);nodes[skiLot].y=nodes[skiGate].y=skiLevel;
// Constrain every connected road, including short approaches created by junction splitting.
function limitRoadGrades(list,iterations){for(let pass=0;pass<iterations;pass++){let changed=false;for(let e of list){let l=Math.hypot(e.q.x-e.p.x,e.q.z-e.p.z),rise=l*(e.parking?.035:e.dirt?.14:e.high?.065:.085);if(e.p.y>e.q.y+rise+1e-6){e.p.y=e.q.y+rise;changed=true;}if(e.q.y>e.p.y+rise+1e-6){e.q.y=e.p.y+rise;changed=true;}}if(!changed)break;}}
limitRoadGrades(edges,nodes.length+2);nodes[skiLot].y=nodes[skiGate].y=Math.min(nodes[skiLot].y,nodes[skiGate].y);limitRoadGrades(edges,nodes.length+2);
for(let e of edges)e.len=e.p.distanceTo(e.q);
console.info('Snowpeak maximum road grade',Math.max(...snowEdges.map(e=>Math.abs(e.q.y-e.p.y)/Math.max(.001,Math.hypot(e.q.x-e.p.x,e.q.z-e.p.z))))*100);
// Bus bays are physical extensions of the same road surface, not separate disconnected roads.
