const key=(x,z)=>`${x}:${z}`;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

function insideBuilding(buildings,tx,tz,x,z){
  for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++)for(const b of buildings.tiles.get(key(tx+dx,tz+dz))||[]){
    if(Math.abs(x-b[0])>75||Math.abs(z-b[1])>75)continue;
    const p=b[4];let inside=false;
    for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
      const ax=p[j],az=p[j+1],bx=p[i],bz=p[i+1];
      if((az>z)!==(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)inside=!inside;
    }
    if(inside)return true;
  }
  return false;
}

export function makeFixtures(T,terrain,roads,buildings,tx,tz){
  const candidates=[],palms=[],seenPalms=new Set(),intersections=new Map();
  for(const index of roads.tiles.get(key(tx,tz))||[]){
    const s=roads.segments[index],name=roads.names[s.nameId]||'';
    if(s.length>45&&/AVE|BLVD|CAUSEWAY|HWY|ST/.test(name)&&s.roadId%6===0){
      const count=Math.max(1,Math.floor(s.length/80));
      const nx=-(s.bz-s.az)/s.length,nz=(s.bx-s.ax)/s.length;
      for(let i=0;i<count;i++){
        const t=(i+.5)/count,side=s.roadId%2?1:-1;
        const x=s.ax+(s.bx-s.ax)*t+nx*side*(s.width/2+3.1);
        const z=s.az+(s.bz-s.az)*t+nz*side*(s.width/2+3.1);
        if(terrain.gap(x,z)<7||insideBuilding(buildings,tx,tz,x,z))continue;
        candidates.push({x,z,y:terrain.height(x,z),nx:-nx*side,nz:-nz*side});
      }
    }
    if(s.length>105&&/AVE|BLVD|CAUSEWAY|ST/.test(name)&&s.roadId%11===0){
      const nx=-(s.bz-s.az)/s.length,nz=(s.bx-s.ax)/s.length;
      const count=Math.max(1,Math.floor(s.length/105));
      for(let i=0;i<count;i++){
        const t=(i+.5)/count,side=s.roadId%2?1:-1;
        const x=s.ax+(s.bx-s.ax)*t+nx*side*(s.width/2+9),z=s.az+(s.bz-s.az)*t+nz*side*(s.width/2+9);
        const palmKey=`${Math.round(x/10)}:${Math.round(z/10)}`;
        if(seenPalms.has(palmKey)||terrain.gap(x,z)<30||roads.nearest(x,z,7)||insideBuilding(buildings,tx,tz,x,z))continue;
        seenPalms.add(palmKey);palms.push({x,z,y:terrain.height(x,z),angle:(s.roadId%17)*.37,scale:.78+(s.roadId%7)*.09});
      }
    }
    for(const [x,z] of [[s.ax,s.az],[s.bx,s.bz]]){
      const k=`${Math.round(x/3)}:${Math.round(z/3)}`,entry=intersections.get(k)||{x,z,count:0,segment:s};
      entry.count++;intersections.set(k,entry);
    }
  }
  const lamps=candidates.slice(0,22),cameras=[];
  for(const item of intersections.values()){
    if(item.count<3||Math.abs(Math.sin(item.x*.13+item.z*.17))>.055)continue;
    const s=item.segment,length=s.length,nx=-(s.bz-s.az)/length,nz=(s.bx-s.ax)/length;
    const x=item.x+nx*(s.width/2+3.5),z=item.z+nz*(s.width/2+3.5);
    if(terrain.gap(x,z)<4||insideBuilding(buildings,tx,tz,x,z))continue;
    cameras.push({x,z,y:terrain.height(x,z),nx:-nx,nz:-nz});
    if(cameras.length>=4)break;
  }
  const group=new T.Group(),poleMaterial=new T.MeshStandardMaterial({color:0x697c83,metalness:.55,roughness:.42});
  const headMaterial=new T.MeshStandardMaterial({color:0xe6e9db,emissive:0xffe9b4,emissiveIntensity:.28,roughness:.4});
  const cameraMaterial=new T.MeshStandardMaterial({color:0xc4d1d1,metalness:.25,roughness:.4});
  function instance(geometry,material,items,place){
    if(!items.length)return;
    const mesh=new T.InstancedMesh(geometry,material,items.length),object=new T.Object3D();
    items.forEach((item,i)=>{object.position.set(0,0,0);object.rotation.set(0,0,0);object.scale.set(1,1,1);place(object,item);object.updateMatrix();mesh.setMatrixAt(i,object.matrix);});
    mesh.computeBoundingSphere();group.add(mesh);
  }
  const vertical=new T.CylinderGeometry(.07,.12,6.8,8);
  instance(vertical,poleMaterial,lamps,(o,p)=>o.position.set(p.x,p.y+3.4,p.z));
  const arm=new T.CylinderGeometry(.055,.055,1.8,8),up=new T.Vector3(0,1,0);
  instance(arm,poleMaterial,lamps,(o,p)=>{o.position.set(p.x+p.nx*.9,p.y+6.7,p.z+p.nz*.9);o.quaternion.setFromUnitVectors(up,new T.Vector3(p.nx,0,p.nz));});
  instance(new T.BoxGeometry(.75,.12,.42),headMaterial,lamps,(o,p)=>{o.position.set(p.x+p.nx*1.85,p.y+6.67,p.z+p.nz*1.85);o.rotation.y=Math.atan2(p.nx,p.nz);});
  instance(new T.CylinderGeometry(.055,.09,5.2,8),poleMaterial,cameras,(o,p)=>o.position.set(p.x,p.y+2.6,p.z));
  instance(new T.BoxGeometry(.44,.23,.52),cameraMaterial,cameras,(o,p)=>{o.position.set(p.x+p.nx*.26,p.y+5.25,p.z+p.nz*.26);o.rotation.y=Math.atan2(p.nx,p.nz);});
  if(palms.length){
    const trunkMaterial=new T.MeshStandardMaterial({color:0x826b4d,roughness:.96});
    const leafMaterial=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.9,side:T.DoubleSide});
    const trunk=new T.CylinderGeometry(.12,.2,5.2,7,5),foliage=new T.BufferGeometry(),vertices=[],colors=[];
    const triangle=(a,b,c,color)=>{for(const p of [a,b,c]){vertices.push(...p);colors.push(...color);}};
    for(let frond=0;frond<8;frond++){
      const angle=frond*Math.PI/4,dx=Math.cos(angle),dz=Math.sin(angle),sx=-dz,sz=dx;
      const point=(r,y,w=0)=>[dx*r+sx*w,y,dz*r+sz*w];
      const base=point(0,0),middle=point(1.45,-.35),tip=point(3.25,-1.65);
      triangle(base,middle,point(1.45,-.28,.055),[.3,.39,.2]);triangle(middle,tip,point(3.25,-1.58,.045),[.32,.42,.21]);
      for(let j=1;j<=9;j++){
        const t=j/10,r=.25+2.8*t,y=-1.65*t*t,length=.38+.42*Math.sin(t*Math.PI);
        const a=point(r,y),forward=point(Math.min(3.2,r+length*.52),y-.35*t),left=point(Math.max(0,r-length*.42),y-.18*t,-length),right=point(Math.max(0,r-length*.42),y-.18*t,length);
        triangle(a,forward,left,[.28+.03*(j%2),.4+.04*(frond%3),.18]);triangle(a,right,forward,[.29,.42+.025*(j%2),.18]);
      }
    }
    foliage.setAttribute('position',new T.Float32BufferAttribute(vertices,3));foliage.setAttribute('color',new T.Float32BufferAttribute(colors,3));foliage.computeVertexNormals();
    instance(trunk,trunkMaterial,palms,(o,p)=>{o.position.set(p.x,p.y+2.6,p.z);o.scale.setScalar(p.scale);});
    instance(foliage,leafMaterial,palms,(o,p)=>{o.position.set(p.x,p.y+5.15*p.scale,p.z);o.rotation.y=p.angle;o.scale.setScalar(p.scale);});
  }
  return group;
}
