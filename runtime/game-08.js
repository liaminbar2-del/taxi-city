{const samples=[],o=new T.Object3D();for(let i=0;i<420;i++){let xx=-1750+(i*137.83)%2500,zz=250+(i*97.13)%1200,yy=ground(xx,zz);if(yy>110||desertBlend(xx,zz)>.35||!clearLand(xx,zz,1.1))continue;samples.push([xx,yy,zz,i]);}if(samples.length){let m=new T.InstancedMesh(new T.ConeGeometry(1,1,5),M(0x688d42),samples.length);samples.forEach(([xx,yy,zz,i],j)=>{o.position.set(xx,yy+.23,zz);o.scale.set(.35+(i%4)*.15,.45+(i%3)*.15,.35+(i%4)*.15);o.rotation.y=i*2.4;o.updateMatrix();m.setMatrixAt(j,o.matrix);});m.computeBoundingSphere();scene.add(m);}}


const dark=0x20252e, trim=0x9ba5b0;
function vehicleShellData(sections,arches=[]){
 let samples=[];for(let i=0;i<sections.length-1;i++){let a=sections[i],b=sections[i+1],p=sections[Math.max(0,i-1)],q=sections[Math.min(sections.length-1,i+2)],n=Math.max(1,Math.ceil((b[0]-a[0])/.26));for(let j=0;j<n;j++){let t=j/n,t2=t*t,t3=t2*t;samples.push(a.map((v,k)=>k===0?v+(b[k]-v)*t:T.MathUtils.clamp((2*t3-3*t2+1)*v+(t3-2*t2+t)*(b[k]-p[k])*.5+(-2*t3+3*t2)*b[k]+(t3-t2)*(q[k]-v)*.5,Math.min(v,b[k]),Math.max(v,b[k]))));}}samples.push(sections.at(-1));let v=[],ix=[],count=14;
 for(const [z,w,lo,hi] of samples){let depth=Math.max(.025,hi-lo),cut=lo;for(let [center,r] of arches){let delta=z-center,rr=r+.13;if(Math.abs(delta)<rr)cut=Math.max(cut,r+Math.sqrt(rr*rr-delta*delta));}cut=Math.min(hi-.045,cut);let rise=Math.max(.025,hi-cut),bevel=Math.min(.17,rise*.23),top=Math.min(.18,rise*.28),rings=[[-w*.78,cut],[w*.78,cut],[w*.94,cut+bevel*.65],[w*.985,cut+rise*.28],[w,cut+rise*.58],[w*.96,hi-top*.85],[w*.82,hi-top*.15],[w*.45,hi],[0,hi+Math.min(.045,top*.16)],[-w*.45,hi],[-w*.82,hi-top*.15],[-w*.96,hi-top*.85],[-w,cut+rise*.58],[-w*.985,cut+rise*.28]];for(let [xx,yy] of rings)v.push(xx,yy,z);}
 // outward-facing winding; flat caps and smooth longitudinal surface.
 for(let i=0;i<samples.length-1;i++)for(let j=0;j<count;j++){let a=i*count+j,b=i*count+(j+1)%count;ix.push(a,b,a+count,b,b+count,a+count);}
 for(let j=1;j<count-1;j++){ix.push(0,j+1,j);let k=(samples.length-1)*count;ix.push(k,k+j,k+j+1);}return {v,ix};
}
function shell(g,c,sections,arches=[]){let {v,ix}=vehicleShellData(sections,arches),geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(ix);geo.computeVertexNormals();geo.computeBoundingSphere();let mat=new T.MeshStandardMaterial({color:c,metalness:.28,roughness:.25,side:T.DoubleSide});let o=new T.Mesh(geo,mat);g.add(o);return o;}
const archMaterials=new Map();function carArchTrim(g,w,center,r,color){let pts=[],idx=[],outer=r+.17,inner=r+.07;for(let i=0;i<=14;i++){let a=i*Math.PI/14;for(let radius of [inner,outer])pts.push(w,r+Math.sin(a)*radius,center+Math.cos(a)*radius);if(i){let k=i*2;idx.push(k-2,k-1,k,k-1,k+1,k);}}let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setIndex(idx);geo.computeVertexNormals();if(!archMaterials.has(color))archMaterials.set(color,new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.7}));g.add(new T.Mesh(geo,archMaterials.get(color)));}
let carIndex=0;
// New executive hybrid taxi: independently lofted body, glass cabin and sculpted wheel openings.
function car(c){
 const g=new T.Group(),ext=new T.Group();g.add(ext);carIndex++;
 const roof=3.55,r=.87,lights=[],paint=new T.MeshPhysicalMaterial({color:c,metalness:.33,roughness:.22,clearcoat:.88,clearcoatRoughness:.16,envMapIntensity:.84,side:T.DoubleSide}),glass=new T.MeshStandardMaterial({color:0x263f50,metalness:.24,roughness:.16,envMapIntensity:.85,side:T.DoubleSide});
 const black=new T.MeshStandardMaterial({color:0x20252b,roughness:.48,side:T.DoubleSide});
 function mesh(verts,indices,mat){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(indices);geo.computeVertexNormals();geo.computeBoundingSphere();let m=new T.Mesh(geo,mat);ext.add(m);return m;}
 function quad(points,mat){return mesh(points.flat(),[0,1,2,0,2,3],mat);}
 // Smooth cross-section interpolation. Wheel openings affect the side sill only, not the bonnet.
 const front=-2.78,rear=2.86;
 const profiles=[[-4.72,1.65,.84,1.51],[-4.60,1.89,.72,1.64],[-4.35,2.05,.62,1.76],[-3.90,2.13,.54,1.80],[-3.40,2.18,.53,1.86],[-2.78,2.18,.52,1.92],[-1.7,2.14,.52,2.05],[-.4,2.09,.53,2.10],[1.0,2.10,.53,2.11],[2.2,2.14,.53,2.12],[2.86,2.18,.53,2.13],[3.42,2.15,.56,2.10],[3.95,2.09,.60,2.07],[4.35,2.01,.65,2.02],[4.58,1.91,.73,1.91],[4.70,1.72,.82,1.78]];
 function sample(rows,z){let k=0;while(k<rows.length-2&&rows[k+1][0]<z)k++;let A=rows[k],B=rows[k+1],t=T.MathUtils.clamp((z-A[0])/(B[0]-A[0]),0,1);return A.map((n,i)=>{if(i===0)return z;let P=rows[Math.max(0,k-1)][i],Q=rows[Math.min(rows.length-1,k+2)][i],a=A[i],b=B[i],m0=(b-P)*.5,m1=(Q-a)*.5;return T.MathUtils.clamp((2*t*t*t-3*t*t+1)*a+(t*t*t-2*t*t+t)*m0+(-2*t*t*t+3*t*t)*b+(t*t*t-t*t)*m1,Math.min(a,b),Math.max(a,b));});}
 function bodyRing(z){let [,w,lo,hi]=sample(profiles,z),arch=lo;for(let ax of [front,rear]){let u=(z-ax)/1.03;if(Math.abs(u)<1)arch=Math.max(arch,r+Math.sqrt(1-u*u)*1.03);}arch=Math.min(hi-.10,arch);
  return [[-w*.67,lo],[-w*.84,lo],[-w*.97,arch],[-w,Math.min(hi-.09,arch+.10)],[-w*.995,Math.max(arch+.02,hi-.32)],[-w*.94,hi-.14],[-w*.83,hi-.035],[-w*.48,hi+.015],[0,hi+.055],[w*.48,hi+.015],[w*.83,hi-.035],[w*.94,hi-.14],[w*.995,Math.max(arch+.02,hi-.32)],[w,Math.min(hi-.09,arch+.10)],[w*.97,arch],[w*.84,lo],[w*.67,lo]];
 }
 function loft(z0,z1,n,ring,mat){let v=[],ix=[],count=0;for(let i=0;i<=n;i++){let z=z0+(z1-z0)*i/n,R=ring(z);count=R.length;for(let [x,y] of R)v.push(x,y,z);}for(let i=0;i<n;i++)for(let j=0;j<count;j++){let a=i*count+j,b=i*count+(j+1)%count;ix.push(a,b,a+count,b,b+count,a+count);}for(let j=1;j<count-1;j++){ix.push(0,j+1,j);let k=n*count;ix.push(k,k+j,k+j+1);}return mesh(v,ix,mat);}
 const bodySkin366=loft(-4.72,4.70,104,bodyRing,paint);bodySkin366.userData.bodySkin366=true;
 const cabin=[[-2.62,1.80,2.04,2.10],[-2.15,1.77,2.06,2.55],[-1.52,1.68,2.08,3.14],[-.91,1.59,2.09,3.48],[-.35,1.58,2.10,3.53],[.75,1.58,2.10,3.55],[1.55,1.57,2.11,3.53],[2.04,1.56,2.12,3.44],[2.47,1.66,2.13,3.12],[2.92,1.74,2.12,2.67],[3.43,1.82,2.10,2.14]];
 function greenhouse(z){let [,w,lo,hi]=sample(cabin,z);return [[-w,lo],[-w*.96,lo+(hi-lo)*.42],[-w*.87,hi-.07],[-w*.72,hi],[0,hi+.035],[w*.72,hi],[w*.87,hi-.07],[w*.96,lo+(hi-lo)*.42],[w,lo]];}
 const glassSkin366=loft(-2.62,3.43,66,greenhouse,glass);glassSkin366.userData.glassSkin366=true;
 function roofRing(z){let [,w,lo,hi]=sample(cabin,z);return [[-w*.87,hi-.09],[-w*.81,hi-.01],[-w*.48,hi+.05],[0,hi+.072],[w*.48,hi+.05],[w*.81,hi-.01],[w*.87,hi-.09]];}
 const roofSkin=loft(-1.03,2.04,38,roofRing,paint);roofSkin.userData.evRoof=true;
 function part(w,h,d,col,x,y,z){return box(w,h,d,col,x,y,z,ext);}
 function stripOnSide(side,z0,z1,y0,y1,width,mat){let a=sample(cabin,z0),b=sample(cabin,z1);let ax=side*a[1]*.93,bx=side*b[1]*.93;quad([[ax,y0,z0],[ax,y0+width,z0],[bx,y1+width,z1],[bx,y1,z1]],mat);}
 for(let side of [-1,1]){
  for(let z of [front,rear]){vehicleWheel(ext,side*2.02,z,r,.63);carArchTrim(ext,side*2.18,z,r,c);}
  // Body-colored pillars follow the glass contour, with a dark central pillar.
  for(let [z0,z1] of [[-2.45,-.92],[3.36,2.04]]){let a=sample(cabin,z0),b=sample(cabin,z1);quad([[side*a[1],a[2],z0],[side*a[1]*.95,a[2]+.14,z0],[side*b[1]*.87,b[3],z1],[side*b[1]*.81,b[3]-.14,z1]],paint);}
  let p=part(.11,1.27,.18,0x242d34,side*1.49,2.76,.18);p.rotation.z=-side*.15;
  for(let z of [-.75,1.48]){part(.075,.075,.39,c,side*2.105,1.82,z);part(.032,.026,.29,0x41474a,side*2.15,1.786,z);}
  for(let z of [-1.49,.30,2.12]){let d=part(.018,.88,.027,0x36383a,side*2.112,1.38,z);d.rotation.z=-side*.015;}for(let j=0;j<18;j++){let z=-1.65+j*.235,a=sample(profiles,z),b=sample(profiles,z+.235);quad([[side*a[1]*.984,a[3]-.26,z],[side*a[1]*.984,a[3]-.30,z],[side*b[1]*.984,b[3]-.30,z+.235],[side*b[1]*.984,b[3]-.26,z+.235]],paint);}
  part(.055,.08,5.2,0x30383e,side*2.12,2.01,.15);part(.065,.12,5.7,0x333b42,side*2.05,.72,0);
  let mount=part(.33,.12,.24,0x222a30,side*2.08,2.09,-1.91);
  const mirror=new T.Mesh(new T.SphereGeometry(1,20,12),paint);mirror.scale.set(.38,.20,.34);mirror.position.set(side*2.36,2.22,-1.86);ext.add(mirror);let mirrorGlass=part(.075,.21,.38,0x9cafba,side*2.60,2.22,-1.84);mirrorGlass.rotation.y=side*.15;
  for(let [z,yy,col] of [[-4.55,1.68,0xf3f8ff],[4.61,1.83,0xc52032]]){
   let mat=new T.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:0,roughness:.14,side:T.DoubleSide}),out=side*1.94,inside=side*.67,frontFace=z<0;let darkZ=frontFace?-4.735:4.724;part(1.12,.22,.055,frontFace?0x242a31:0x74232c,side*1.24,yy-.01,darkZ);
   // Wrapped lamps integrated into the tapered nose and tail.
   quad([[inside,yy+.11,z+(frontFace?-.19:.12)],[side*1.61,yy+.10,z],[out,yy+.04,z+(frontFace?.31:-.23)],[inside,yy-.09,z+(frontFace?-.19:.12)]],mat);
   quad([[inside,yy+.13,z+(frontFace?-.21:.14)],[side*1.61,yy+.12,z],[side*1.61,yy+.07,z],[inside,yy+.08,z+(frontFace?-.21:.14)]],mat);
   for(let j=0;j<3;j++){let px=side*(.83+j*.34);let led=part(.23,.045,.055,frontFace?0xf8f5e8:0xe83949,px,yy+.035,frontFace?-4.77:4.76);led.material=mat;}lights.push({m:mat,side,z});
   let ind=new T.MeshStandardMaterial({color:0xfab342,emissive:0xffa020,emissiveIntensity:0,side:T.DoubleSide});quad([[side*1.52,yy-.08,z],[out,yy-.06,z+(frontFace?.31:-.23)],[out,yy-.15,z+(frontFace?.31:-.23)],[side*1.52,yy-.17,z]],ind);lights.push({m:ind,side,z,indicator:true});
  }
  part(.42,.16,.10,0x2c343b,side*1.27,1.00,-4.56);part(.29,.08,.10,0x932a37,side*1.29,.93,4.54);
  let wiper=part(.038,.045,.96,0x20262a,side*.54,2.25,-2.38);wiper.rotation.set(-.48,side*.46,0);
 }
 // Wide black lower intake, narrow chrome upper grille, integrated license plate.
 const grilleStart=ext.children.length;part(2.55,.39,.12,0x20262b,0,1.20,-4.71);for(let i=0;i<5;i++)part(2.36,.022,.13,0x737f85,0,1.045+i*.073,-4.77);for(let j=0;j<13;j++)part(.025,.31,.065,0x3a4247,(j-6)*.17,1.20,-4.79);
 part(1.28,.055,.085,0xa4b2b8,0,1.47,-4.72);part(.21,.10,.09,0x99a8b0,0,1.59,-4.68);for(let o of ext.children.slice(grilleStart))o.userData.evGrille=true;part(2.52,.06,.07,0x9fa7ab,0,1.83,4.721);part(.21,.11,.055,0x9ba4aa,0,1.98,4.70);
 part(2.68,.12,.12,0x252c30,0,.85,-4.58);part(2.62,.13,.12,0x252c30,0,.86,4.60);for(let side of [-1,1]){part(.31,.14,.32,0x89949b,side*1.16,.65,4.55);part(.23,.09,.025,0x23282b,side*1.16,.65,4.725);part(.30,.055,.07,0xaab5bb,side*1.36,1.13,-4.64);part(.035,.06,.85,0x9b9f9f,side*2.115,1.98,-.6);}
 part(.84,.21,.07,0xe9e9df,0,1.04,4.72);part(.84,.21,.07,0xe9e9df,0,.95,-4.79);
 const plateCanvas=document.createElement('canvas');plateCanvas.width=256;plateCanvas.height=64;let pc=plateCanvas.getContext('2d');pc.fillStyle='#edece3';pc.fillRect(0,0,256,64);pc.fillStyle='#263649';pc.fillRect(0,0,21,64);pc.fillStyle='#23272c';pc.font='bold 38px Arial';pc.textAlign='center';pc.fillText('TX 528 16',138,46);let plateMat=new T.MeshBasicMaterial({map:new T.CanvasTexture(plateCanvas)});for(let side of [-1,1]){let p=new T.Mesh(new T.PlaneGeometry(.81,.19),plateMat);p.rotation.y=side<0?Math.PI:0;p.position.set(0,side<0?.95:1.04,side<0?-4.836:4.766);ext.add(p);}
 g.userData={bodyColor:c,bodyHeight:roof,bodyType:'sedan',lights,hitW:2.22,hitL:4.73};scene.add(g);return g;
}
let busLights=[],busEarned=0,busMode=false,busLine=null,busStopIndex=0,busModel=null,busSteering=null,busSeats=[],busDoors=[],busOccupants=[],busAnimation=null,busLastUI=0,busLineCache=null,busWaiting=new T.Group(),busRiderGroup=null,busSignCanvas=null,busSignTexture=null,busTaxiData=null;scene.add(busWaiting);
let taxi=car(0xffc728);let taxiExt=taxi.children[0];const reverseLamps=[];for(let side of [-1,1]){let material=new T.MeshStandardMaterial({color:0xe8e9df,emissive:0xfff7e7,emissiveIntensity:0});let lamp=new T.Mesh(new T.BoxGeometry(.47,.16,.09),material);lamp.position.set(side*.85,1.29,4.67);taxiExt.add(lamp);reverseLamps.push(material);}
let taxiSign=box(1.48,.27,.68,0xffe69b,0,3.63,0,taxi);let taxiSignCanvas=document.createElement('canvas');taxiSignCanvas.width=256;taxiSignCanvas.height=64;let tsc=taxiSignCanvas.getContext('2d');tsc.fillStyle='#ffe69b';tsc.fillRect(0,0,256,64);tsc.fillStyle='#26323c';tsc.font='bold 42px Arial';tsc.textAlign='center';tsc.fillText('TAXI',128,47);let signMaterial=new T.MeshBasicMaterial({map:new T.CanvasTexture(taxiSignCanvas),toneMapped:false});for(let side of [-1,1]){let p=new T.Mesh(new T.PlaneGeometry(1.40,.24),signMaterial);p.position.set(0,3.63,side*.35);p.rotation.y=side===1?0:Math.PI;taxi.add(p);}let interior=new T.Group();taxi.add(interior);
// Rounded cabin panels, shared material maps, and a live physical instrument cluster.
const cabinMaterials=new Map();
function cabinMaterial(color,kind='plastic'){
 let key=color+':'+kind;if(cabinMaterials.has(key))return cabinMaterials.get(key);
 let cv=document.createElement('canvas');cv.width=cv.height=128;let ctx=cv.getContext('2d'),im=ctx.createImageData(128,128),seed=2749;
 for(let y=0;y<128;y++)for(let x=0;x<128;x++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;let grain=kind==='fabric'?15*Math.sin(x*1.9)*Math.sin(y*1.9):kind==='metal'?10*Math.sin(y*1.7)+5*Math.sin(y*4.2):kind==='leather'?8*Math.sin(x*.9+y*.7)+4*Math.cos(x*2.1-y*1.4):kind==='perforated'?((x%8-4)**2+(y%8-4)**2<2.8?-52:5):kind==='wood'?14*Math.sin(y*.16+3*Math.sin(x*.045))+8*Math.sin(y*.77+x*.055):kind==='rubber'?12*Math.sin(x*1.7)*Math.sin(y*1.7):3*Math.sin(x*2.3+y*.5),n=231+grain-(seed/4294967296)*(kind==='leather'||kind==='perforated'?22:12),i=(y*128+x)*4;im.data[i]=im.data[i+1]=im.data[i+2]=n;im.data[i+3]=255;}
 ctx.putImageData(im,0,0);let tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());let m=new T.MeshStandardMaterial({color,map:tex,bumpMap:kind==='metal'?null:tex,bumpScale:kind==='leather'||kind==='perforated'?.017:kind==='fabric'?.013:.006,roughness:kind==='metal'?.29:kind==='wood'?.42:kind==='leather'||kind==='perforated'?.68:.86,metalness:kind==='metal'?.67:0,envMapIntensity:kind==='metal'?.65:kind==='wood'?.36:.17});cabinMaterials.set(key,m);return m;
}
function roundedCabin(g,w,h,d,r,color,x,y,z,kind='plastic'){
 let geo=new T.BoxGeometry(w,h,d,4,4,4),pos=geo.attributes.position;r=Math.min(r,w*.48,h*.48,d*.48);
 for(let i=0;i<pos.count;i++){let a=pos.getX(i),b=pos.getY(i),c=pos.getZ(i),u=Math.max(-w/2+r,Math.min(w/2-r,a)),v=Math.max(-h/2+r,Math.min(h/2-r,b)),s=Math.max(-d/2+r,Math.min(d/2-r,c)),dx=a-u,dy=b-v,dz=c-s,l=Math.hypot(dx,dy,dz)||1;pos.setXYZ(i,u+r*dx/l,v+r*dy/l,s+r*dz/l);}
 geo.computeVertexNormals();geo.computeBoundingSphere();let m=new T.Mesh(geo,cabinMaterial(color,kind));m.position.set(x,y,z);g.add(m);return m;
}
function cabinTrim(g,w,h,d,c,x,y,z){return box(w,h,d,c,x,y,z,g);}
function cabinVent(g,x,y,z,w=.60,h=.24){
 roundedCabin(g,w,h,.14,.06,0x11181d,x,y,z);
 for(let i=0;i<4;i++)cabinTrim(g,w*.85,.021,.025,0x7c8990,x,y-h*.30+i*h*.20,z+.081);
 cabinTrim(g,.10,.075,.045,0xb1b8ba,x,y,z+.10);
}
function cabinSeat(g,x,z,y=1.45,w=1.34,driver=false){
 let color=driver?0x34302d:0x51463c;
 roundedCabin(g,w,.34,1.19,.13,color,x,y,z,'leather');
 roundedCabin(g,w*.78,.10,.95,.045,0x62564a,x,y+.18,z-.02,'perforated');
 for(let sign of [-1,1]){let b=roundedCabin(g,.23,.28,1.08,.10,color,x+sign*w*.39,y+.16,z,'leather');b.rotation.z=sign*.12;}
 let back=roundedCabin(g,w,1.20,.36,.16,color,x,y+.69,z+.54,'leather');back.rotation.x=-.12;
 let insert=roundedCabin(g,w*.68,.91,.10,.045,0x65594d,x,y+.71,z+.32,'perforated');insert.rotation.x=-.12;
 for(let sign of [-1,1]){let b=roundedCabin(g,.22,1.02,.23,.10,color,x+sign*w*.38,y+.73,z+.36,'leather');b.rotation.x=-.12;cabinTrim(g,.018,.79,.018,0xa4a09a,x+sign*w*.25,y+.71,z+.258);cabinTrim(g,.018,.018,.84,0xa4a09a,x+sign*w*.31,y+.245,z);}
 for(let sign of [-1,1])cyl(.035,.25,0xa4aab0,x+sign*.18,y+1.33,z+.62,g);
 roundedCabin(g,w*.55,.42,.32,.13,color,x,y+1.58,z+.62,'leather');for(let j=0;j<3;j++){let seam=roundedCabin(g,w*.58,.012,.012,.005,0x958270,x,y+.48+j*.25,z+.255,'fabric');seam.rotation.x=-.12;}roundedCabin(g,w*.70,.12,.035,.025,0x302c29,x,y+.37,z+.735,'leather');
}
const instrumentCanvas=document.createElement('canvas');instrumentCanvas.width=768;instrumentCanvas.height=320;const instrumentCtx=instrumentCanvas.getContext('2d'),instrumentTexture=new T.CanvasTexture(instrumentCanvas);instrumentTexture.colorSpace=T.SRGBColorSpace;instrumentTexture.generateMipmaps=false;instrumentTexture.minFilter=T.LinearFilter;instrumentTexture.magFilter=T.LinearFilter;
const instrumentMat=new T.MeshBasicMaterial({map:instrumentTexture,toneMapped:false});
function mountInstruments(g,x,y,z,w,h){
 roundedCabin(g,w+.14,h+.14,.28,.11,0x171c21,x,y,z-.10);
 let m=new T.Mesh(new T.PlaneGeometry(w,h),instrumentMat);m.position.set(x,y,z+.10);m.name='Instrument display';g.add(m);
 // A short eyebrow above the gauges, not over the display or the windshield.
 roundedCabin(g,w+.18,.065,.20,.028,0x24292d,x,y+h/2+.055,z-.08);
}
let lastInstrumentFrame=-Infinity;
function updateInstruments(now){
 if(now-lastInstrumentFrame<(perfFrameAverage>30?200:125))return;lastInstrumentFrame=now;let ctx=instrumentCtx,speed=Math.round(Math.abs(s)*100/60),rpm=Math.max(.75,Math.min(busMode?3.8:7.6,.78+Math.abs(s)*(busMode?.075:.13)+drive.gas*(busMode?.65:1.2))),gear=Math.abs(s)<.1&&!drive.gas?'P':drive.reverse||s<-.1?'R':'D';
 let gaugeBg=ctx.createLinearGradient(0,0,0,320);gaugeBg.addColorStop(0,'#171b20');gaugeBg.addColorStop(.55,'#0a0e13');gaugeBg.addColorStop(1,'#16191c');ctx.fillStyle=gaugeBg;ctx.fillRect(0,0,768,320);ctx.strokeStyle='#41464d';ctx.lineWidth=2;ctx.strokeRect(5,5,758,310);
 function dial(x,y,max,val,step,label){let r=111,a0=.75*Math.PI,span=1.5*Math.PI;let ring=ctx.createRadialGradient(x,y,r-12,x,y,r+5);ring.addColorStop(0,'#343a40');ring.addColorStop(.7,'#11171d');ring.addColorStop(1,'#9ba2a7');ctx.fillStyle=ring;ctx.beginPath();ctx.arc(x,y,r+5,0,Math.PI*2);ctx.fill();ctx.fillStyle='#10151b';ctx.beginPath();ctx.arc(x,y,r-12,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#a0aab0';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,r,a0,a0+span);ctx.stroke();for(let n=0;n<=max;n+=step){let a=a0+span*n/max,cs=Math.cos(a),sn=Math.sin(a);ctx.strokeStyle='#b5c9d5';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x+cs*(r-10),y+sn*(r-10));ctx.lineTo(x+cs*r,y+sn*r);ctx.stroke();ctx.fillStyle='#d4e2e9';ctx.font='17px Arial';ctx.textAlign='center';ctx.fillText(n,x+cs*(r-30),y+sn*(r-30)+5);}let a=a0+span*Math.max(0,Math.min(1,val/max));ctx.strokeStyle='#ff7859';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(a)*(r-14),y+Math.sin(a)*(r-14));ctx.stroke();ctx.fillStyle='#b7c7ce';ctx.beginPath();ctx.arc(x,y,7,0,7);ctx.fill();ctx.font='16px Arial';ctx.fillText(label,x,y+59);}
 if(busMode||!vehicle.electric){dial(153,156,busMode?120:160,speed,20,'km/h');dial(615,156,busMode?4:8,rpm,1,'×1000 rpm');}else{ctx.fillStyle='#6da6bd';ctx.fillRect(76,205,175*Math.min(1,Math.abs(s)/120),12);ctx.font='22px Arial';ctx.textAlign='center';ctx.fillText('POWER',163,188);ctx.fillStyle='#79c9a5';ctx.fillText('EV',615,160);}
 ctx.textAlign='center';ctx.fillStyle='#edf4f9';ctx.font='bold 76px Arial';ctx.fillText(speed,384,140);ctx.font='21px Arial';ctx.fillText('km/h',384,169);ctx.fillStyle='#a1b8c8';ctx.font='bold 31px Arial';ctx.fillText('P  R  N  D',384,225);ctx.fillStyle='#e4b65c';ctx.fillText(gear,384,270);
 let blink=Math.floor(now/400)%2===0;ctx.fillStyle=indicator===-1&&blink?'#55ed96':'#20352e';ctx.fillText('←',310,43);ctx.fillStyle=indicator===1&&blink?'#55ed96':'#20352e';ctx.fillText('→',458,43);ctx.fillStyle=headlights?'#69baff':'#253747';ctx.font='bold 19px Arial';ctx.fillText('LIGHT',384,43);metroFuelMeter504(ctx,304,285,160,true);instrumentTexture.needsUpdate=true;
}
const taxiCabinShell=new T.Group();interior.add(taxiCabinShell);
roundedCabin(taxiCabinShell,3.94,.16,6.9,.06,0x30363a,0,1.13,.03,'fabric');
roundedCabin(taxiCabinShell,2.92,.13,3.04,.06,0xc6c3bb,0,3.48,.50,'fabric');
roundedCabin(taxiCabinShell,3.86,.55,1.25,.20,0x272a2c,0,2.00,-1.98,'leather').userData.oldDash366=true;
roundedCabin(taxiCabinShell,3.80,.27,.68,.12,0x353638,0,2.22,-1.56,'leather').userData.oldDash366=true;
roundedCabin(taxiCabinShell,3.79,.12,.31,.05,0x857362,0,1.99,-1.15,'wood').userData.oldDash366=true;roundedCabin(taxiCabinShell,3.70,.035,.09,.016,0xb9afa0,0,2.065,-1.035,'metal').userData.oldDash366=true;
roundedCabin(taxiCabinShell,3.35,.15,1.95,.06,0x9c812b,0,1.87,-3.32);
for(let side of [-1,1]){
 roundedCabin(taxiCabinShell,.23,1.04,5.25,.10,0x34302e,side*1.90,1.72,.30,'leather');roundedCabin(taxiCabinShell,.075,.30,3.8,.033,0x75604e,side*1.765,1.99,.35,'wood');roundedCabin(taxiCabinShell,.04,.026,3.8,.012,0xc6b6a0,side*1.715,2.155,.35,'metal');
 roundedCabin(taxiCabinShell,.30,.14,4.86,.06,0x49423d,side*1.83,2.23,.22,'leather');
 roundedCabin(taxiCabinShell,.36,.18,1.55,.075,0x292e34,side*1.76,1.90,.20,'leather');
 roundedCabin(taxiCabinShell,.09,.22,.68,.035,0x26272a,side*1.74,2.04,-.58);roundedCabin(taxiCabinShell,.11,.10,.43,.045,0xb0b4b6,side*1.675,2.07,-.58,'metal');for(let i=0;i<4;i++)roundedCabin(taxiCabinShell,.12,.035,.12,.015,0x262a2d,side*1.70,2.012,.02+i*.14);
 roundedCabin(taxiCabinShell,.10,.34,1.23,.04,0x222b32,side*1.77,1.45,.80);
 for(let j=0;j<4;j++)cabinTrim(taxiCabinShell,.028,.021,.80,0x6b7479,side*1.708,1.34+j*.068,.80);
 for(let zz of [.55,1.93]){cabinSeat(taxiCabinShell,side*.94,zz,zz<1?1.47:1.30,1.36,zz<1&&side<0);cabinTrim(taxiCabinShell,.12,.19,.17,0x303337,side*.27,1.54,zz+.19);cabinTrim(taxiCabinShell,.12,.05,.15,0xb83032,side*.27,1.66,zz+.19);}
 let pillar=roundedCabin(taxiCabinShell,.14,1.62,.17,.06,0x303438,side*1.60,2.73,-1.64);pillar.rotation.x=.65;
 let b=roundedCabin(taxiCabinShell,.17,1.32,.20,.06,0x343a40,side*1.59,2.78,1.17);b.rotation.z=-side*.12;
 let belt=box(.075,1.2,.035,0x25292b,side*1.52,2.66,1.14,taxiCabinShell);belt.rotation.z=side*.15;
 cabinVent(taxiCabinShell,side*1.43,2.19,-1.10,.49,.24);
}
roundedCabin(taxiCabinShell,.63,.55,1.95,.12,0x302b29,0,1.64,.12,'leather');roundedCabin(taxiCabinShell,.60,.16,.62,.075,0x4f4237,0,2.035,.97,'leather');
roundedCabin(taxiCabinShell,.58,.10,1.35,.045,0x3b3937,0,1.95,.25,'wood');
for(let zz of [.13,.67]){let cup=cyl(.185,.025,0x11181e,0,2.01,zz,taxiCabinShell);let rim=new T.Mesh(new T.TorusGeometry(.185,.022,8,24),M(0xa5acaf));rim.rotation.x=-Math.PI/2;rim.position.set(0,2.036,zz);taxiCabinShell.add(rim);}
roundedCabin(taxiCabinShell,.21,.27,.20,.07,0x181d23,0,2.08,-.56,'leather');roundedCabin(taxiCabinShell,.25,.15,.23,.07,0x555e65,0,2.25,-.56,'metal');
for(let i=0;i<5;i++)roundedCabin(taxiCabinShell,.075,.035,.11,.014,0x23282f,-.20+i*.10,2.017,-.20);
cabinVent(taxiCabinShell,.40,1.94,-1.02,.62,.13);roundedCabin(taxiCabinShell,.84,.19,.12,.045,0x242629,.42,1.79,-1.00);for(let j=0;j<5;j++){let knob=roundedCabin(taxiCabinShell,.10,.085,.05,.025,j===2?0xa74438:0x717477,.42+(j-2)*.145,1.79,-.92,'metal');}roundedCabin(taxiCabinShell,1.30,.22,.095,.04,0x3c3732,1.05,1.84,-1.045,'leather');
roundedCabin(taxiCabinShell,1.13,.25,.11,.05,0x292e32,-.89,1.84,-1.10);
 roundedCabin(taxiCabinShell,1.05,.24,.08,.035,0x252a2e,1.05,1.77,-1.00,'leather');
 box(.35,.037,.025,0x8b989f,1.05,1.82,-.94,taxiCabinShell);
 for(let side of [-1,1]){
  for(let row=0;row<4;row++)for(let k=0;k<6;k++)box(.015,.024,.025,0x1a2025,side*1.711,1.41+row*.035,.89+k*.047,taxiCabinShell);
  box(.025,.025,3.1,0x84a5b7,side*1.71,2.132,.24,taxiCabinShell);
  roundedCabin(taxiCabinShell,.12,.11,.36,.04,0x30373d,side*1.69,1.99,-.48);
 }
 for(let i=0;i<3;i++){let knob=new T.Mesh(new T.CylinderGeometry(.059,.059,.045,20),cabinMaterial(0x636d74,'metal'));knob.rotation.x=Math.PI/2;knob.position.set(.20+i*.20,1.70,-.86);taxiCabinShell.add(knob);}
 for(let i=0;i<6;i++)box(.06,.016,.31,0x333b40,-.96,1.23,-1.33+i*.10,taxiCabinShell);
for(let side of [-1,1]){let pedal=roundedCabin(taxiCabinShell,.27,.36,.08,.025,0x75818a,-.96+side*.24,1.40,-1.47,'metal');pedal.rotation.x=-.22;}
roundedCabin(taxiCabinShell,.72,.10,.34,.045,0xc4c1b9,0,3.40,-.39);
let mirror=roundedCabin(taxiCabinShell,.57,.18,.085,.07,0x252b31,0,3.36,-1.19);roundedCabin(taxiCabinShell,.49,.125,.025,.012,0x8397a0,0,3.36,-1.13,'metal');
cabinTrim(taxiCabinShell,.05,.10,.05,0x252b31,0,3.48,-1.19);
roundedCabin(taxiCabinShell,1.40,.38,.54,.16,0x222426,-.96,2.41,-1.46,'leather');mountInstruments(taxiCabinShell,-.96,2.46,-1.18,1.18,.43);
// Driver dispatch is now HUD-only; no physical phone, suction cup or mount in the taxi cabin.
// Transparent individual panes, thin seals around their borders, no opaque cabin overlay.
const clearCabinGlass=new T.MeshBasicMaterial({color:0xd9edf3,transparent:true,opacity:.026,depthWrite:false,side:T.DoubleSide,toneMapped:false});
const windowSealMaterial=M(0x30383c),windowEdgeMaterial=new T.MeshBasicMaterial({color:0xaac3ce,transparent:true,opacity:.22,depthWrite:false});
function cabinWindow(points,parent=taxiCabinShell){
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));geo.setIndex([0,1,2,0,2,3]);geo.computeVertexNormals();let m=new T.Mesh(geo,clearCabinGlass);m.renderOrder=2;parent.add(m);
 for(let i=0;i<4;i++){let a=new T.Vector3(...points[i]),b=new T.Vector3(...points[(i+1)%4]),d=b.clone().sub(a);let seal=new T.Mesh(new T.CylinderGeometry(.026,.026,d.length(),6),windowSealMaterial);seal.position.copy(a).lerp(b,.5);seal.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());parent.add(seal);}
 let edge=new T.BufferGeometry().setFromPoints(points.map(p=>new T.Vector3(...p)));let outline=new T.LineLoop(edge,windowEdgeMaterial);outline.renderOrder=3;parent.add(outline);
}
cabinWindow([[-1.75,2.06,-2.53],[1.75,2.06,-2.53],[1.36,3.43,-.96],[-1.36,3.43,-.96]]);
for(let side of [-1,1]){
 cabinWindow([[side*1.76,2.10,-2.48],[side*1.79,2.10,.97],[side*1.40,3.42,.97],[side*1.39,3.42,-.94]]);
 cabinWindow([[side*1.79,2.10,1.11],[side*1.77,2.12,2.20],[side*1.40,3.42,1.96],[side*1.40,3.42,1.11]]);
}
// Full rear enclosure in first-person: the exterior is intentionally hidden, so the inner shell must close all opaque gaps.
const taxiRearEnclosure=new T.Group();taxiCabinShell.add(taxiRearEnclosure);
function rearPanel(points,color,kind='leather'){let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));geo.setIndex([0,1,2,0,2,3]);geo.computeVertexNormals();let mat=cabinMaterial(color,kind).clone();mat.side=T.DoubleSide;let m=new T.Mesh(geo,mat);taxiRearEnclosure.add(m);}
roundedCabin(taxiRearEnclosure,3.58,.98,.24,.085,0x373331,0,1.62,3.29,'leather');
roundedCabin(taxiRearEnclosure,3.50,.14,1.04,.06,0x343331,0,2.095,2.89,'fabric');
roundedCabin(taxiRearEnclosure,3.53,.14,.37,.05,0x3a3835,0,2.17,3.27,'leather');
for(let side of [-1,1]){
 rearPanel([[side*1.80,1.14,2.08],[side*1.80,1.14,3.40],[side*1.78,2.14,3.39],[side*1.83,2.14,2.08]],0x36312e);
 rearPanel([[side*1.78,2.10,2.15],[side*1.78,2.13,3.43],[side*1.40,3.42,2.04],[side*1.40,3.42,1.85]],0x56514a,'fabric');
 roundedCabin(taxiRearEnclosure,.22,.20,.80,.07,0x413a35,side*1.67,2.15,2.87,'leather');
}
rearPanel([[-1.45,3.40,1.85],[1.45,3.40,1.85],[1.38,3.44,2.09],[-1.38,3.44,2.09]],0xb8b5ac,'fabric');
cabinWindow([[-1.76,2.15,3.40],[1.76,2.15,3.40],[1.39,3.41,2.05],[-1.39,3.41,2.05]],taxiRearEnclosure);
for(let j=1;j<=7;j++){let t=j/8,w=T.MathUtils.lerp(1.76,1.39,t),yy=T.MathUtils.lerp(2.15,3.41,t),zz=T.MathUtils.lerp(3.40,2.05,t)-.011;let geo=new T.BufferGeometry().setFromPoints([new T.Vector3(-w,yy,zz),new T.Vector3(w,yy,zz)]);taxiRearEnclosure.add(new T.Line(geo,new T.LineBasicMaterial({color:0x89796b,transparent:true,opacity:.28})));}

const dashCanvas=document.createElement('canvas');dashCanvas.width=1280;dashCanvas.height=768;const dashWork=document.createElement('canvas');dashWork.width=dashCanvas.width;dashWork.height=dashCanvas.height;const dc=dashWork.getContext('2d',{alpha:false}),dashOutput=dashCanvas.getContext('2d',{alpha:false}),dashTexture=new T.CanvasTexture(dashCanvas);dashTexture.colorSpace=T.SRGBColorSpace;dashTexture.generateMipmaps=false;dashTexture.minFilter=T.LinearFilter;dashTexture.magFilter=T.LinearFilter;const dashboardMount=new T.Group();dashboardMount.position.set(.69,2.39,-.98);dashboardMount.scale.setScalar(.79);dashboardMount.rotation.set(-.055,-.15,0);interior.add(dashboardMount);roundedCabin(dashboardMount,1.88,1.17,.19,.075,0x26282a,0,0,-.025);roundedCabin(dashboardMount,1.80,1.105,.06,.025,0x151719,0,0,.067);let dashDisplay=new T.Mesh(new T.PlaneGeometry(1.73,1.04),new T.MeshBasicMaterial({map:dashTexture,toneMapped:false}));dashDisplay.position.set(0,0,.145);dashDisplay.name='Navigation screen';dashboardMount.add(dashDisplay);roundedCabin(dashboardMount,1.96,1.26,.42,.12,0x30363a,0,0,-.23,'leather');roundedCabin(dashboardMount,1.92,.18,.43,.075,0x292b2c,0,-.64,-.12,'leather');box(.65,.12,.09,dark,0,3.47,-2.02,interior);const wheelMount=new T.Group();wheelMount.position.set(-.96,2.05,-.79);wheelMount.rotation.x=-.12;interior.add(wheelMount);let wheel=new T.Group();wheelMount.add(wheel);let rimWheel=new T.Mesh(new T.TorusGeometry(.365,.071,16,48),cabinMaterial(0x242321,'leather'));wheel.add(rimWheel);for(let i=0;i<24;i++){let a=i*Math.PI/12,stitch=box(.024,.013,.018,0x68717b,Math.cos(a)*.365,Math.sin(a)*.365,.057,wheel);stitch.rotation.z=a+Math.PI/2;}for(let side of [-1,1]){let spoke=box(.26,.075,.055,0x333b45,side*.20,0,0,wheel);spoke.rotation.z=side*.12;box(.13,.06,.025,0x687484,side*.20,.035,.04,wheel);}box(.07,.26,.055,0x333b45,0,-.18,0,wheel);let hub=roundedCabin(wheel,.34,.28,.15,.065,0x292826,0,0,.015,'leather');for(let side of [-1,1])for(let j=0;j<3;j++)roundedCabin(wheel,.038,.035,.018,.008,0x969fa5,side*.20,.03+j*.042,.056);let logo=box(.075,.035,.014,0xb7c5d3,0,0,.053,wheel);let column=box(.17,.17,.39,0x272e37,-.96,2.17,-1.25,interior);let exterior=taxi.children.filter(o=>o!==interior);let indicator=0,headlights=false,headlightMode='AUTO',nightLevel=0;function toggleHeadlights(){headlightMode=headlightMode==='AUTO'?'ON':headlightMode==='ON'?'OFF':'AUTO';}
function createDriverHands(column,radius,bus=false){
 let root=new T.Group();root.name='Articulated driver hands';column.add(root);
 let skin=new T.MeshStandardMaterial({color:0xca9879,roughness:.77}),knuckle=new T.MeshStandardMaterial({color:0xbe8a70,roughness:.8}),nail=new T.MeshStandardMaterial({color:0xd8ad97,roughness:.47}),sleeve=new T.MeshStandardMaterial({color:0x778b9c,roughness:.96}),cuffMat=new T.MeshStandardMaterial({color:0x596d80,roughness:.94}),scale=bus?1.18:1;
 const sphere=new T.SphereGeometry(1,24,18);
 function oval(parent,mat,x,y,z,rx,ry,rz,angle=0){let m=new T.Mesh(sphere,mat);m.position.set(x*scale,y*scale,z*scale);m.scale.set(rx*scale,ry*scale,rz*scale);m.rotation.z=angle;parent.add(m);return m;}
 function link(parent,mat,r1,r2){let m=new T.Mesh(new T.CylinderGeometry(r1*scale,r2*scale,1,16),mat);parent.add(m);return m;}
 function bone(parent,mat,a,b,r1,r2){let A=new T.Vector3(...a).multiplyScalar(scale),B=new T.Vector3(...b).multiplyScalar(scale),d=B.clone().sub(A),m=link(parent,mat,r1,r2);m.position.copy(A).lerp(B,.5);m.scale.y=d.length();m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());}
 let arms=[];
 for(let side of [-1,1]){
  let hand=new T.Group();root.add(hand);
  oval(hand,skin,side*.020,-.014,.048,.060,.086,.034);oval(hand,skin,-side*.015,-.060,.041,.044,.052,.033);oval(hand,knuckle,side*.035,.038,.046,.041,.037,.023);
  // Fingers curl around the rim in three tapered segments, with varied lengths and small knuckles.
  for(let i=0;i<4;i++){let yy=.057-i*.034,reach=[.069,.081,.074,.055][i],rr=[.0145,.0155,.0145,.0125][i];
   let p0=[side*.018,yy,.055],p1=[side*reach,yy+.003,.025],p2=[side*(reach+.012),yy,-.023],p3=[side*(reach-.019),yy-.004,-.055];
   bone(hand,skin,p0,p1,rr*.92,rr);bone(hand,skin,p1,p2,rr*.81,rr*.92);bone(hand,skin,p2,p3,rr*.69,rr*.81);
   oval(hand,knuckle,p1[0],p1[1],p1[2],rr,rr,rr);oval(hand,skin,p3[0],p3[1],p3[2],rr*.83,rr*.79,rr);
   oval(hand,nail,p3[0]-side*.006,p3[1],p3[2]-.009,rr*.52,rr*.66,.003);
  }
  bone(hand,skin,[-side*.022,-.052,.065],[-side*.063,-.025,.079],.021,.025);
  bone(hand,skin,[-side*.063,-.025,.079],[-side*.078,.013,.053],.015,.021);
  oval(hand,skin,-side*.078,.013,.053,.018,.021,.017);
  let upper=link(root,sleeve,.096,.119),fore=link(root,sleeve,.066,.094),wrist=link(root,skin,.053,.061),cuff=link(root,cuffMat,.072,.075),elbow=oval(root,sleeve,0,0,0,.089,.091,.089);
  arms.push({side,hand,upper,fore,wrist,cuff,elbow});
 }return {root,arms,radius,scale,bus};
}
function poseDriverHands(rig,angle){
 if(!rig)return;let {radius:r,scale:k,bus}=rig,turn=Math.sin(angle*.63)*1.14;
 function segment(mesh,a,b){let d=b.clone().sub(a);mesh.position.copy(a).lerp(b,.5);mesh.scale.y=Math.max(.001,d.length());mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());}
 for(let a of rig.arms){let side=a.side,theta=(side<0?2.66:.48)+turn,g=new T.Vector3(Math.cos(theta)*r,Math.sin(theta)*r,.028*k),rot=theta-(side<0?Math.PI:0);
  a.hand.position.copy(g);a.hand.rotation.set(-.06,0,rot);
  let wrist=new T.Vector3(-side*.026*k,-.09*k,.07*k).applyEuler(a.hand.rotation).add(g),shoulder=rig.horizontalWheel?new T.Vector3(side*.37*k,-1.03*k,.13*k):new T.Vector3(side*.37*k,-.50*k,bus?1.16:.99),elbow=rig.horizontalWheel?new T.Vector3(side*.48*k+.10*Math.sin(turn),-.65*k,-.06*k):new T.Vector3(side*.48*k+.10*Math.sin(turn),-.40*k-.08*Math.abs(turn),bus?.65:.53);
  let cuff=wrist.clone().lerp(elbow,.23),cuffEnd=cuff.clone().lerp(elbow,.12);
  a.elbow.position.copy(elbow);segment(a.upper,elbow,shoulder);segment(a.fore,cuffEnd,elbow);segment(a.cuff,cuff,cuffEnd);segment(a.wrist,wrist,cuff);
 }
}
const taxiDriverHands=createDriverHands(wheelMount,.365);
let busDriverHands=null;
const taxiBeams=[];for(let side of [-1,1]){let light=new T.SpotLight(0xfff4dc,0,78,.40,.7,1.6);light.position.set(side*1.18,1.56,-4.65);light.target.position.set(side*1.4,-.6,-39);taxi.add(light,light.target);taxiBeams.push(light);}
const trafficFront=new T.MeshStandardMaterial({color:0xfff5d8,emissive:0xfff1cd,emissiveIntensity:0}),trafficRear=new T.MeshStandardMaterial({color:0xc62a32,emissive:0xff1825,emissiveIntensity:0}),trafficBrake=new T.MeshStandardMaterial({color:0xe92a38,emissive:0xff1825,emissiveIntensity:3});
const trafficBeamPool=Array.from({length:1},()=>{let light=new T.SpotLight(0xfff3db,0,48,.46,.8,1.7);scene.add(light,light.target);return light;});
const streetLightPool=Array.from({length:1},()=>{let light=new T.PointLight(0xffd49a,0,38,2);scene.add(light);return light;}),fuelCanopyLightPool=Array.from({length:2},()=>{let light=new T.PointLight(0xffe2bb,0,19,2);scene.add(light);return light;});
const parkedCars=[];
// Parking surfaces share the same world-space paving and weather material as streets.
function parkingPavedBox(w,h,d,color,x,y,z,paving=asphaltGrain){let o=box(w,h,d,color,x,y,z),p=o.geometry.attributes.position,uv=[];for(let i=0;i<p.count;i++)uv.push((p.getX(i)+x)/8,(p.getZ(i)+z)/8);o.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));o.material=roadTextureMaterial(color,paving);return o;}
function parkingArrow(x,y,z,angle){let p=[[-.25,-2.2],[.25,-2.2],[.25,.35],[1.0,.35],[0,2.1],[-1.0,.35],[-.25,.35]],v=p.flatMap(([a,b])=>[x+a*Math.cos(angle)+b*Math.sin(angle),y,z-a*Math.sin(angle)+b*Math.cos(angle)]),idx=T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(...q)),[]).flat(),g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();let m=new T.Mesh(g,M(white));m.material.side=T.DoubleSide;scene.add(m);}
const lotY=nodes[parkingEnd].y,lotX=parking.x,lotZ=parking.z;
parkingPavedBox(parking.w,.16,parking.d,0x42474d,lotX,lotY+.06,lotZ);let entranceWidth=edges.find(e=>e.a===access&&e.b===entrance||e.b===access&&e.a===entrance)?.w||21;// The approach road itself reaches the parking surface at the curb opening; no overlapping apron mesh.
for(let side of [-1,1]){parkingPavedBox(2.8,.24,parking.d+5.6,0xbfc3c4,lotX+side*(parking.w/2+1.4),lotY+.17,lotZ,walkGrain);let width=(parking.w-entranceWidth)/2;parkingPavedBox(width,.24,2.8,0xbfc3c4,lotX+side*(entranceWidth/2+width/2),lotY+.17,lotZ-parking.d/2-1.4,walkGrain);}parkingPavedBox(parking.w,.24,2.8,0xbfc3c4,lotX,lotY+.17,lotZ+parking.d/2+1.4,walkGrain);
for(let side of [-1,1]){
 // Two rows of perpendicular parking stalls; keep the entrance and the 18-unit aisle clear.
 for(let j=0;j<12;j++){let px=lotX-35.75+j*6.5,pz=lotZ+side*23;if(Math.abs(px-lotX)<13)continue;
  box(.16,.035,12,white,px-3.25,lotY+.178,pz);box(.16,.035,12,white,px+3.25,lotY+.178,pz);
  box(6.5,.035,.18,white,px,lotY+.178,pz+side*6);
  box(4.0,.16,.55,0xa5a9a7,px,lotY+.22,pz+side*5.1);
  if((j+Number(side>0))%3===0){let parked=car([0x888888,0x224477,0xbb3333,0xe3e5de][j%4]);parked.position.set(px,lotY+.15,pz);parked.rotation.y=side===1?0:Math.PI;parkedCars.push(parked);}
 }
 box(parking.w/2-12,.035,.28,0xe6ebef,lotX+side*(parking.w/4+6),lotY+.18,lotZ-9);
 box(parking.w/2-12,.035,.28,0xe6ebef,lotX+side*(parking.w/4+6),lotY+.18,lotZ+9);
 // Long edge lines and low perimeter curbs, with the entrance kept open.
 box(.35,.20,parking.d,0xb8bfc4,lotX+side*(parking.w/2+.18),lotY+.2,lotZ);
 box(parking.w/2,.20,.35,0xb8bfc4,lotX+side*parking.w/4,lotY+.2,lotZ+parking.d/2+.18);
}
for(let dx of [-30,-20,20,30])box(4.4,.035,.24,white,lotX+dx,lotY+.18,lotZ);
for(let dz=-25;dz<=-13;dz+=6)box(.23,.035,3.4,white,lotX,lotY+.18,lotZ+dz);for(let dx of [-25,25]){parkingArrow(lotX+dx,lotY+.202,lotZ-4,-Math.PI/2);parkingArrow(lotX+dx,lotY+.202,lotZ+4,Math.PI/2);}parkingArrow(lotX-entranceWidth/4,lotY+.202,lotZ-24,0);parkingArrow(lotX+entranceWidth/4,lotY+.202,lotZ-24,Math.PI);
for(let i=0;i<(coastalWorldActive?0:100);i++){let xx=-780+(i*137%1000),zz=-900-(i*83%650);if(!clearLand(xx,zz,4))continue;let yy=ground(xx,zz);cyl(.65,5,0x43834d,xx,yy+2.5,zz);box(2.5,.65,.65,0x43834d,xx+1,yy+2.5,zz);box(.65,2,.65,0x43834d,xx+2,yy+3.2,zz);}district(-440,-100,-1330,-1010,45,[3,5]);
const roadLamps=[],roadLampModels518=[],roadLampChunks=[],streetLampMaterial=new T.MeshStandardMaterial({color:0xe3ebee,emissive:0xffefce,emissiveIntensity:0,roughness:.28});
const goldStreetLampMaterial=new T.MeshStandardMaterial({color:0xffe2a5,emissive:0xffca72,emissiveIntensity:0,roughness:.31}),lampChunkData=new Map(),lampDummy=new T.Object3D(),lampBoxGeo=new T.BoxGeometry(1,1,1),lampPoleGeo=new T.CylinderGeometry(.078,.145,1,16),lampArmGeo=new T.CylinderGeometry(.063,.090,1,12),lampHeadGeo=new T.SphereGeometry(1,16,8);
const lampGlowMaterial=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
function lampChunk(p){let key=Math.floor(p.x/320)+':'+Math.floor(p.z/320);if(!lampChunkData.has(key))lampChunkData.set(key,{parts:new Map(),v:[],colors:[],ix:[]});return lampChunkData.get(key);}
function lampPart(chunk,geo,mat,pos,scale,quaternion=null){let key=geo.uuid+':'+mat.uuid;if(!chunk.parts.has(key))chunk.parts.set(key,{geo,mat,items:[]});lampDummy.position.copy(pos);lampDummy.scale.set(...scale);if(quaternion)lampDummy.quaternion.copy(quaternion);else lampDummy.rotation.set(0,0,0);lampDummy.updateMatrix();chunk.parts.get(key).items.push(lampDummy.matrix.clone());}
function lampBeam(chunk,a,b,mat){let d=b.clone().sub(a),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize());lampPart(chunk,lampArmGeo,mat,a.clone().lerp(b,.5),[1,d.length(),1],q);}
function lampPatch(e,t,side,chunk){
 let d=e.q.clone().sub(e.p).setY(0).normalize(),n=new T.Vector3(-d.z,0,d.x),center=e.p.clone().lerp(e.q,t),radius=Math.min(e.high?32:23,e.len*.43),width=widthAt(e,t)*.40,base=chunk.v.length/3,offset=side*widthAt(e,t)*.12,rich=e.golden&&!e.high;
 function vertex(u,v,alpha){let p=center.clone().addScaledVector(d,u).addScaledVector(n,v+offset);p.y=surfaceY(p.x,p.z,e)+.275;chunk.v.push(p.x,p.y,p.z);chunk.colors.push(1,rich?.78:.91,rich?.45:.75,alpha);}
 vertex(0,0,.32);for(let ring=1;ring<=3;ring++){let f=ring/3;for(let k=0;k<16;k++){let angle=k*Math.PI/8;vertex(Math.cos(angle)*radius*f,Math.sin(angle)*width*f,.32*(1-f)**1.6);}}
 for(let k=0;k<16;k++){let j=(k+1)%16;chunk.ix.push(base,base+1+k,base+1+j);for(let ring=0;ring<2;ring++){let q=base+1+ring*16;chunk.ix.push(q+k,q+16+k,q+j,q+j,q+16+k,q+16+j);}}
}
for(const e of edges){
 if(e.dirt||e.parking||e.skiTunnel||e.metroFuel504)continue;let l=flat(e.p,e.q),start=(e.high&&internalMotorway(e.a)?0:mouth(e,e.a))+10,end=l-(e.high&&internalMotorway(e.b)?0:mouth(e,e.b))-10;if(end-start<8)continue;
 let spacing=e.high?42:34,count=Math.max(1,Math.ceil((end-start)/spacing)),d=e.q.clone().sub(e.p).setY(0).normalize(),n=new T.Vector3(-d.z,0,d.x);
 for(let k=0;k<count;k++){
  let t=(start+(end-start)*(k+.5)/count)/l,side=k%2?-1:1,p=e.p.clone().lerp(e.q,t),rich=e.golden&&!e.high,height=e.high?10.5:rich?7.8:8.6,pole=e.high||e.ramp?amenityPoint(e,t,side,2.95):walkEdge(e,t,side,Math.min(walkWidth(e)*.7,1.5));if(e.parkingBay&&Math.abs(t-e.parkingBay.t)*l<e.parkingBay.half+7)continue;if(metroFuelSites504.some(q=>{let dx=pole.x-q.x,dz=pole.z-q.z;return Math.abs(pole.y-q.y)<3&&Math.abs(dx*q.ux+dz*q.uz)<=Math.min(64,q.e.len*.88)/2+4&&Math.abs(dx*q.nx+dz*q.nz)<=10.5;})||roadFootprint(pole.x,pole.z,pole.y,.65)||inParking(pole.x,pole.z,1)||obs.some(o=>Math.abs(o.x-pole.x)<o.w/2+.5&&Math.abs(o.z-pole.z)<o.d/2+.5))continue;
  let center=mapRoadPoint(e,t,0),toward=new T.Vector3(center.x-pole.x,0,center.z-pole.z);if(toward.length()<1||!Number.isFinite(pole.y)||(!e.high&&!e.ramp&&!e.bridge&&Math.abs(ground(pole.x,pole.z)-pole.y)>2.2))continue;let yy=pole.y+.29,chunk=lampChunk(pole),metal=M(rich?0x625547:0x64717b),dark=M(rich?0x846a42:0x3f4a51),headMat=rich?goldStreetLampMaterial:streetLampMaterial,reach=e.high?5.5:3.0,inward=toward.normalize();
  const at=(u,y)=>new T.Vector3(pole.x+inward.x*u,yy+y,pole.z+inward.z*u);
  lampPart(chunk,lampBoxGeo,M(0x9da5a5),at(0,.14),[.63,.25,.63]);lampPart(chunk,lampPoleGeo,dark,at(0,.55),[1.7,.9,1.7]);lampPart(chunk,lampPoleGeo,metal,at(0,height/2+.2),[1,height-.4,1]);
  let points=[at(0,height-.15),at(reach*.12,height+.22),at(reach*.30,height+.44),at(reach*.55,height+.51),at(reach*.78,height+.45),at(reach,height+.28)];if(!e.high&&!rich&&e.roadClass==='residential')points=[at(0,height-.15),at(reach*.18,height+.13),at(reach*.50,height+.20),at(reach,height+.18)];
  for(let i=1;i<points.length;i++)lampBeam(chunk,points[i-1],points[i],metal);
  let rotation=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.atan2(-inward.z,inward.x));
  let head=at(reach+.34,points.at(-1).y-yy-.10);lampPart(chunk,lampHeadGeo,dark,head,[1.05,.15,.36],rotation);let lens=head.clone();lens.y-=.105;lampPart(chunk,lampHeadGeo,headMat,lens,[.84,.06,.30],rotation);lampPart(chunk,lampBoxGeo,metal,at(0,1.14),[.27,.39,.20]);lampPart(chunk,lampBoxGeo,dark,at(.08,1.14),[.07,.31,.15]);
  lampPart(chunk,lampBoxGeo,metal,at(0,.25),[.32,.055,.32]);roadLamps.push(lens.clone());roadLampModels518.push({x:pole.x,y:pole.y,z:pole.z,base:at(0,0),points,head:head.clone(),inward:inward.clone()});lampPatch(e,t,side,chunk);
 }
}
for(let chunk of lampChunkData.values()){
 let group=new T.Group();for(let {geo,mat,items} of chunk.parts.values()){let mesh=new T.InstancedMesh(geo,mat,items.length);for(let i=0;i<items.length;i++)mesh.setMatrixAt(i,items[i]);mesh.computeBoundingSphere();mesh.matrixAutoUpdate=false;group.add(mesh);}
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(chunk.v,3));geo.setAttribute('color',new T.Float32BufferAttribute(chunk.colors,4));geo.setIndex(chunk.ix);geo.computeBoundingSphere();let glow=new T.Mesh(geo,lampGlowMaterial);glow.matrixAutoUpdate=false;glow.visible=false;group.add(glow);group.matrixAutoUpdate=false;scene.add(group);roadLampChunks.push({group,glow,center:geo.boundingSphere.center,r:geo.boundingSphere.radius});}
lampChunkData.clear();
function nearestLighting(items,getPos,limit,range){let r2=range*range,near=[];for(let item of items){let p=getPos(item),dist=(p.x-x)**2+(p.z-z)**2;if(dist<=r2)near.push({item,dist});}near.sort((a,b)=>a.dist-b.dist);return near.slice(0,limit).map(a=>a.item);}
let nearbyLitCars=[],lastNightRefresh=-Infinity;
function refreshNightLights(now){if(now-lastNightRefresh<350)return;lastNightRefresh=now;nearbyLitCars=nightLevel>.03?nearestLighting(ai,a=>a.g.position,trafficBeamPool.length,190):[];let nearby=nightLevel>.03?nearestLighting(roadLamps,p=>p,streetLightPool.length,115):[];for(let i=0;i<streetLightPool.length;i++){let light=streetLightPool[i],p=nearby[i];if(p)light.position.copy(p);light.intensity=p?360*nightLevel:0;light.visible=!!p&&nightLevel>.03;}let canopy=nightLevel>.03?metroFuelSites504.filter(q=>q.lamps504?.length===2).sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))[0]:null;if(canopy&&Math.hypot(canopy.x-x,canopy.z-z)<90){for(let i=0;i<fuelCanopyLightPool.length;i++){let light=fuelCanopyLightPool[i];light.position.copy(canopy.lamps504[i]);light.intensity=105*nightLevel;light.visible=true;}}else for(let light of fuelCanopyLightPool){light.intensity=0;light.visible=false;}for(const q of metroFuelSites504)for(const material of q.fixtureMaterials504||[])material.emissiveIntensity=nightLevel>.03?1.05*nightLevel:0;for(const a of peers.values())for(const l of a.g.userData.lights||[])if(!l.indicator)l.m.emissiveIntensity=nightLevel*(l.z<0?2.6:1.2);}
function updateNightLights(now){refreshNightLights(now);headlights=headlightMode==='ON'||headlightMode==='AUTO'&&nightLevel>.15;for(let light of taxiBeams){light.intensity=headlights?360:0;light.visible=headlights;}for(let i=0;i<trafficBeamPool.length;i++){let light=trafficBeamPool[i],a=nearbyLitCars[i];if(!a||!a.g.parent||nightLevel<.03){light.intensity=0;light.visible=false;continue;}light.visible=true;let p=a.g.position,h=a.g.rotation.y,dx=-Math.sin(h),dz=-Math.cos(h),nose=a.g.userData.hitL||4;light.position.set(p.x+dx*nose,p.y+1.55,p.z+dz*nose);let tx=p.x+dx*28,tz=p.z+dz*28;light.target.position.set(tx,surfaceHeight(tx,tz,p.y),tz);light.intensity=240*nightLevel;}}
for(const e of trailEdges){for(let t=12;t<e.len-10;t+=18){let p=e.p.clone().lerp(e.q,t/e.len),d=e.q.clone().sub(e.p).normalize(),side=random()<.5?-1:1;p.x-=d.z*side*(7+random()*4);p.z+=d.x*side*(7+random()*4);if(!clearLand(p.x,p.z,1))continue;let r=1+random()*2;let rock=new T.Mesh(new T.DodecahedronGeometry(r,0),M(0x777064));rock.position.set(p.x,ground(p.x,p.z)+r*.35,p.z);rock.rotation.set(random(),random()*6,random());scene.add(rock);}}const clock=document.createElement('div');clock.id='gameClock';clock.style.cssText='position:fixed;top:12px;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:10px;background:#142337ed;color:#f6f9fd;padding:9px 15px;border:1px solid #8499ac;border-radius:10px;box-shadow:0 3px 10px #0003;font:13px Arial;pointer-events:none;z-index:21;min-width:154px';clock.innerHTML='<span id="clockGlyph" style="font-size:22px;color:#f3c879;width:26px;text-align:center">☀</span><span><b id="clockTime" style="font-size:18px;font-variant-numeric:tabular-nums">00:00</b><span id="clockPhase" style="display:block;font-size:10px;color:#b4c5d7;letter-spacing:.7px;margin-top:3px"></span></span>';document.body.append(clock);const cycleStart=performance.now(),skyDay=new T.Color(0xb2c7d5),skyNight=new T.Color(0x101b32),skyDusk=new T.Color(0xd9a184);function metroGameDate402(ms=metroNow478()){return new Date(ms);}function metroGameMillis402(ms){return ms;}function metroCalendar403(ms=metroNow478()){const d=new Date(ms),year=d.getFullYear(),month=d.getMonth(),monthDay=d.getDate(),weekday=d.getDay(),dayMs=86400000,mid=Date.UTC(year,month,monthDay),whole=Math.floor(mid/dayMs),day=Math.round((mid-Date.UTC(year,0,1))/dayMs)+1,yearDays=Math.round((Date.UTC(year+1,0,1)-Date.UTC(year,0,1))/dayMs),season=Math.floor(((month+1)%12)/3),startMonth=[11,2,5,8][season],startYear=month<2?year-1:year,start=Date.UTC(startYear,startMonth,1),end=Date.UTC(startYear,startMonth+3,1),seasonDay=Math.round((mid-start)/dayMs)+1,seasonDays=Math.round((end-start)/dayMs),fraction=(d.getHours()*3600+d.getMinutes()*60+d.getSeconds()+d.getMilliseconds()/1000)/86400;let iso=new Date(mid);iso.setUTCDate(iso.getUTCDate()+4-(iso.getUTCDay()||7));let week=Math.ceil(((iso-Date.UTC(iso.getUTCFullYear(),0,1))/dayMs+1)/7);return {year,day,yearDays,weekday,week,weekend:weekday===5||weekday===6,season,seasonDay,seasonDays,month:month+1,monthDay,monthStart:Math.floor(Date.UTC(year,month,1)/dayMs),whole,fraction};}
function metroWeekday404(index,locale='en'){return ({he:['יום ראשון','יום שני','יום שלישי','יום רביעי','יום חמישי','יום שישי','שבת'],en:['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],es:['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'],fr:['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi']}[locale]||['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'])[index];}
function metroSeasonName403(index,locale='en'){return ({he:['חורף','אביב','קיץ','סתיו'],es:['Invierno','Primavera','Verano','Otoño'],fr:['Hiver','Printemps','Été','Automne'],en:['Winter','Spring','Summer','Autumn']}[locale]||['Winter','Spring','Summer','Autumn'])[index];}
function metroSeasonBlend403(ms=metroNow478()){const c=metroCalendar403(ms),t=Math.max(0,Math.min(1,(c.seasonDay+c.fraction-(c.seasonDays-15))/15)),u=t*t*(3-2*t);return {...c,blend:u,next:(c.season+1)%4};}
function metroSeasonValue403(values,ms=metroNow478()){let q=metroSeasonBlend403(ms);return values[q.season]*(1-q.blend)+values[q.next]*q.blend;}
function metroGameDateLabel402(ms,locale,opts={}){let c=metroCalendar403(ms);return [c.monthDay,c.month,c.year].map((v,i)=>i<2?String(v).padStart(2,'0'):String(v)).join('/');}function gameClockAt(ms=metroNow478()){let date=metroGameDate402(ms),minute=date.getHours()*60+date.getMinutes(),hour=(minute+date.getSeconds()/60+date.getMilliseconds()/60000)/60,phase=hour<4?'NIGHT':hour<6?'PRE-DAWN':hour<7?'SUNRISE':hour<11?'MORNING':hour<14?'MIDDAY':hour<17?'AFTERNOON':hour<18?'SUNSET':hour<20?'EVENING':'NIGHT';return {hour,hh:Math.floor(minute/60),mm:minute%60,phase};}function daylight(now){let {hour,hh,mm,phase}=gameClockAt(metroNow478()),rise=metroSeasonValue403([7.1,5.9,5.0,6.3]),set=24-rise,alt=hour>=rise&&hour<=set?Math.sin((hour-rise)*Math.PI/(set-rise)):-Math.sin(((hour<rise?hour+24:hour)-set)*Math.PI/(24-set+rise)),day=T.MathUtils.smoothstep(alt,-.12,.20),twilight=Math.max(0,1-Math.abs(alt)/.22)*.55;scene.background.copy(skyNight).lerp(skyDay,day).lerp(skyDusk,twilight);let stormDim=Math.min(.94,Math.pow(localWeather.power,.72)*(localWeather.cyclone?.94:localWeather.kind==='Thunderstorm'?.86:localWeather.kind==='Sandstorm'?.69:.49));renderer.toneMappingExposure=(1.04+day*.16-twilight*.07)*(1-stormDim*.23);let wet=Math.max(nav308Wet||0,(localWeather.kind==='Rain'||localWeather.kind==='Thunderstorm')?Math.min(1,localWeather.power):0);for(let [key,m] of roadTextureMaterials)if(m.map===asphaltGrain){m.roughness=.86;m.envMapIntensity=.45+day*.35;}metroRoadWetTick473(now);scene.background.lerp(new T.Color(localWeather.kind==='Sandstorm'?0xb9a17c:localWeather.kind==='Ash storm'?0x747078:0x74899a),stormDim);scene.fog.color.copy(scene.background);hemi.intensity=(.32+day*1.10)*(1-stormDim*.85);hemi.color.setHex(0xd8e6f5);hemi.groundColor.setHex(0x777b68);sun.intensity=Math.max(0,alt)*3.15*(1-stormDim);sun.color.setHex(0xfff4e5).lerp(new T.Color(0xffb87d),twilight);sun.position.set(Math.cos((hour-rise)*Math.PI/(set-rise))*200,Math.max(5,alt*200),80);urbanSkyUniforms.horizon.value.copy(scene.background);urbanSkyUniforms.zenith.value.setHex(0x0b1428).lerp(new T.Color(0x4074a7),day).lerp(new T.Color(0x8a8390),stormDim);urbanSkyUniforms.sunDir.value.copy(sun.position).normalize();urbanSkyUniforms.light.value=day;urbanSkyUniforms.storm.value=Math.min(1,localWeather.power);urbanSkyUniforms.time.value=hour*3600;nightLevel=1-day;for(const mat of litWindowMaterials){mat.emissiveIntensity=metroWindowLight449(mat.userData.windowGroup,hour,nightLevel);mat.envMapIntensity=.22+day*.63;}for(const mat of trafficPaints.values())mat.envMapIntensity=.22+day*.64;let stormLights=Math.max(nightLevel,T.MathUtils.smoothstep(stormDim,.20,.65));streetLampMaterial.emissiveIntensity=stormLights*2.8;goldStreetLampMaterial.emissiveIntensity=stormLights*2.8;lampGlowMaterial.opacity=stormLights;for(let l of roadLampChunks)l.glow.visible=stormLights>.035;trafficFront.emissiveIntensity=stormLights*2.8;trafficRear.emissiveIntensity=stormLights*1.25;$('clockTime').textContent=String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0');$('clockPhase').textContent='';$('clockGlyph').textContent=['NIGHT','PRE-DAWN','EVENING'].includes(phase)?'☾':phase==='SUNSET'||phase==='SUNRISE'?'◒':'☀';$('clockGlyph').style.color=['NIGHT','PRE-DAWN','EVENING'].includes(phase)?'#abc5e9':'#f3c879';}let ai=[];const zone=x=>x>680?2:x<-380?1:0;let active=-1,trafficX=Infinity,trafficZ=Infinity;// Shared, material-batched traffic models: each vehicle uses a handful of meshes instead of dozens.
const trafficModels=new Map(),trafficPaints=new Map(),busSigns=new Map();
function vehiclePaint(c){if(!trafficPaints.has(c)){let gold=c===0xd4af37||c===0xf5c842,glass=c===0x2c414f||c===0x405360,shade=new T.Color(c),dark=Math.max(shade.r,shade.g,shade.b)<.055;trafficPaints.set(c,new T.MeshPhysicalMaterial({color:c,metalness:gold?.78:glass?.15:dark?.18:.38,roughness:glass?.14:dark?.38:.24,clearcoat:dark?.20:.88,clearcoatRoughness:.16,envMapIntensity:.86,side:T.DoubleSide}));}return trafficPaints.get(c);}
function formed(g,c,sections,arches=[]){let o=shell(g,c,sections,arches);o.material.dispose();o.material=vehiclePaint(c);return o;}
// One cached colored mesh per tire size, independent steer and spin pivots.
function wheelMesh(r,wide,side){const cache=wheelMesh.cache||(wheelMesh.cache=new Map()),key=[r,wide,side].join(':');if(cache.has(key))return cache.get(key);let v=[],n=[],col=[],ix=[],P=new T.Vector3(),N=new T.Vector3();function add(geo,hex,tx=0,ty=0,tz=0,rx=0,rz=0){let mat=new T.Matrix4().compose(new T.Vector3(tx,ty,tz),new T.Quaternion().setFromEuler(new T.Euler(rx,0,rz)),new T.Vector3(1,1,1)),nm=new T.Matrix3().getNormalMatrix(mat),p=geo.attributes.position,normal=geo.attributes.normal,base=v.length/3,color=new T.Color(hex);for(let i=0;i<p.count;i++){P.fromBufferAttribute(p,i).applyMatrix4(mat);N.fromBufferAttribute(normal,i).applyMatrix3(nm).normalize();v.push(P.x,P.y,P.z);n.push(N.x,N.y,N.z);col.push(color.r,color.g,color.b);}if(geo.index)for(let i=0;i<geo.index.count;i++)ix.push(base+geo.index.getX(i));else for(let i=0;i<p.count;i++)ix.push(base+i);geo.dispose();}
// Rounded radial tire profile, recessed brake disc and sculpted alloy spokes, merged in one mesh.
const profile=[new T.Vector2(r*.61,-wide*.48),new T.Vector2(r*.80,-wide*.52),new T.Vector2(r*.94,-wide*.41),new T.Vector2(r,-wide*.24),new T.Vector2(r,wide*.24),new T.Vector2(r*.94,wide*.41),new T.Vector2(r*.80,wide*.52),new T.Vector2(r*.61,wide*.48),new T.Vector2(r*.61,-wide*.48)];
add(new T.LatheGeometry(profile,28),0x202226,0,0,0,0,Math.PI/2);
add(new T.CylinderGeometry(r*.70,r*.70,wide*.94,24),0x353b40,0,0,0,0,Math.PI/2);
add(new T.CylinderGeometry(r*.53,r*.53,wide+.008,24),0x62676b,0,0,0,0,Math.PI/2);
let lip=new T.TorusGeometry(r*.67,r*.034,6,28);lip.rotateY(Math.PI/2);add(lip,0xaeb7bf,side*(wide*.50+.018));
const spokes=r>.85?6:5;for(let side2 of [-1,1]){let bead=new T.TorusGeometry(r*.80,r*.012,5,28);bead.rotateY(Math.PI/2);add(bead,0x343638,side2*wide*.49);}for(let i=0;i<spokes;i++){let a=i*Math.PI*2/spokes;for(let offset of [-.09,.09]){let theta=a+offset;add(new T.BoxGeometry(.08,r*.46,r*.085),0xa8b0b6,side*(wide*.50+.028),Math.cos(theta)*r*.38,Math.sin(theta)*r*.38,theta);}}
add(new T.CylinderGeometry(r*.19,r*.19,wide+.09,18),0x9ba3a9,0,0,0,0,Math.PI/2);
for(let i=0;i<5;i++){let a=i*Math.PI*2/5;add(new T.CylinderGeometry(r*.035,r*.035,.045,6),0x353b41,side*(wide*.50+.057),Math.cos(a)*r*.12,Math.sin(a)*r*.12,0,Math.PI/2);}
for(let j of [-1,0,1]){let groove=new T.TorusGeometry(r*.995,r*.009,4,36);groove.rotateY(Math.PI/2);add(groove,0x141619,j*wide*.19);}
let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('normal',new T.Float32BufferAttribute(n,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.setIndex(ix);geo.computeBoundingSphere();let item={geo,mat:new T.MeshStandardMaterial({vertexColors:true,roughness:.54,metalness:.18,envMapIntensity:.4})};cache.set(key,item);return item;}
function vehicleWheel(g,x,z,r=.82,wide=.62){let pivot=new T.Group(),rotor=new T.Group(),model=wheelMesh(r,wide,Math.sign(x));pivot.position.set(x,r,z);pivot.userData={rollingWheel:true,radius:r,front:z<0,baseX:x,baseZ:z};rotor.add(new T.Mesh(model.geo,model.mat));pivot.add(rotor);g.add(pivot);return pivot;}
function wheelPivots(g){if(!g._rollingWheels){let list=[];g.traverse(o=>{if(o.userData.rollingWheel)list.push(o);});g._rollingWheels=list;}return g._rollingWheels;}
function individualWheelAngle(center,baseX,wheelbase){if(Math.abs(center)<.0001)return 0;let r=wheelbase/Math.tan(Math.abs(center)),inner=baseX*Math.sign(center)<0;return Math.sign(center)*Math.atan(wheelbase/Math.max(.3,r+(inner?-Math.abs(baseX):Math.abs(baseX))));}
function rollVehicleWheels(g,distance,steer,dt){let wheels=wheelPivots(g),k=1-Math.exp(-dt*24),heading=g.rotation.y,prev=g.userData.lastWheelHeading,turn=Number.isFinite(prev)?Math.atan2(Math.sin(heading-prev),Math.cos(heading-prev)):0;g.userData.lastWheelHeading=heading;if(Math.abs(distance)<.001||Math.abs(turn)>.5)turn=0;let wheelbase=5.9;if(wheels.length>=4){let minZ=Infinity,maxZ=-Infinity;for(let w of wheels){let z=w.userData.baseZ;minZ=Math.min(minZ,z);maxZ=Math.max(maxZ,z);}wheelbase=Math.max(1,maxZ-minZ);}for(let w of wheels){let u=w.userData,rotor=w.children[0],travel=distance+turn*u.baseX;if(rotor)rotor.rotation.x=(rotor.rotation.x-travel/u.radius)%(Math.PI*2);w.rotation.y=T.MathUtils.lerp(w.rotation.y,u.front?individualWheelAngle(steer,u.baseX,wheelbase):0,k);}}
// Small exterior trim parts are merged with each traffic model's existing material batches.
function vehicleExteriorDetails(g,w,l,h,kind='car',seed=0){
 let heavyBody=kind!=='car';
 for(let side of [-1,1]){
  for(let j=0;j<3;j++)box(.075,.075,.022,0x242e35,side*w*(.23+j*.21),heavyBody?1.02:.88,l+.13,g);
  if(heavyBody){box(.035,.045,l*.55,0xa0afb4,side*(w+.018),1.82,0,g);box(.045,.12,.26,0xd2d8d8,side*(w+.044),1.07,l*.86,g);}
  else box(.028,.04,l*.43,0x3d4549,side*(w+.013),1.02,0,g);
 }
 if(kind==='truck'||kind==='van')for(let k=0;k<4;k++)box(w*.72,.035,.07,0x515e66,0,1.14+k*.10,-l-.135,g);

 const heavy=kind==='bus'||kind==='truck'||kind==='van',front=-l,rear=l,yy=heavy?1.13:.91;
 for(let side of [-1,1]){
  box(w*.30,.09,.07,0xb4bbc0,side*w*.72,yy+.15,front-.10,g);
  box(w*.26,.085,.07,0x9d2630,side*w*.73,yy+.14,rear+.10,g);
  if(kind==='car'){box(.045,.07,l*.34,0x737b80,side*(w+.008),yy+.10,-l*.05,g);let exhaust=box(.28,.13,.30,0x999fa4,side*w*.65,.66,rear-.015,g);box(.20,.08,.025,0x22272a,side*w*.65,.66,rear+.14,g);}
  else{for(let p of [-.62,.62])box(.06,.075,.27,0xd99e39,side*(w+.055),1.10,l*p,g);box(.065,.30,.39,0x25292c,side*(w-.04),.50,l*.76,g);}
 }
 for(let side of [-1,1]){box(w*.23,.13,.045,0xb22837,side*w*.73,yy-.09,rear+.075,g);if(heavy){box(.045,.13,.45,0xcfae55,side*(w+.025),.93,l*.36,g);}else{box(w*.22,.075,.055,0x252a2e,side*w*.62,yy-.16,front-.065,g);}}box(w*.42,.26,.065,0x252b30,0,yy+.18,rear+.12,g);box(w*.38,.205,.035,0xecebe3,0,yy+.18,rear+.162,g);
 for(let j=0;j<6;j++){let v=(seed+j*13)%4;box(.027,.083+v*.012,.012,0x30363a,(j-2.5)*w*.045,yy+.18,rear+.186,g);}
