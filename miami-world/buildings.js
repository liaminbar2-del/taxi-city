const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const key=(x,z)=>`${x}:${z}`;

export async function loadBuildings(onProgress=()=>{}){
  const response=await fetch('/miami-world/buildings-meta.json?v=552');
  if(!response.ok)throw new Error('Miami building index unavailable');
  const meta=await response.json();
  const parts=await Promise.all(Array.from({length:meta.parts},async(_,i)=>{
    const file=await fetch(`/miami-world/buildings-${String(i).padStart(2,'0')}.bin?v=552`);
    if(!file.ok)throw new Error(`Building data ${i+1}/${meta.parts} unavailable`);
    const part=await file.arrayBuffer();onProgress((i+1)/meta.parts);return part;
  }));
  const contents=await new Response(new Blob(parts).stream().pipeThrough(new DecompressionStream('gzip'))).text();
  return new MiamiBuildings(JSON.parse(contents),meta);
}

function facadeTexture(T,style){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
  const c=canvas.getContext('2d');
  const palette=[
    {wall:'#c9c6b8',frame:'#e1ded1',glass:['#526f7c','#92afb7','#587482']},
    {wall:'#e8dfca',frame:'#fff1d8',glass:['#76929a','#b5c5be','#718a91']},
    {wall:'#bcb8ab',frame:'#d2cec1',glass:['#536c75','#8ca4a6','#536d77']},
    {wall:'#e3d6c1',frame:'#f1e6d3',glass:['#74898a','#aab9af','#6b8185']},
  ][style];
  c.fillStyle=palette.wall;c.fillRect(0,0,128,128);
  c.fillStyle='rgba(76,70,61,.18)';c.fillRect(0,0,128,4);c.fillRect(0,124,128,4);
  for(let row=0;row<2;row++)for(let col=0;col<2;col++){
    const x=10+col*64,y=9+row*64;
    if(style===1){
      c.fillStyle=palette.frame;c.fillRect(x,y,39,46);
      c.fillStyle=palette.glass[(row+col)%3];c.fillRect(x+5,y+5,29,34);
      c.fillStyle='#eee2cb';c.fillRect(x+3,y+39,34,3);
      c.fillStyle='#c9b89a';c.fillRect(x+7,y+46,27,3);
    }else if(style===0){
      c.fillStyle=palette.frame;c.fillRect(x,y,45,50);
      const g=c.createLinearGradient(x,y,x+45,y+50);g.addColorStop(0,palette.glass[0]);g.addColorStop(.44,palette.glass[1]);g.addColorStop(.51,palette.glass[2]);g.addColorStop(1,palette.glass[0]);
      c.fillStyle=g;c.fillRect(x+3,y+3,39,44);c.fillStyle=palette.frame;c.fillRect(x+21,y+2,2,46);
    }else{
      c.fillStyle=palette.frame;c.fillRect(x,y,42,43);
      c.fillStyle=palette.glass[(row+col)%3];c.fillRect(x+4,y+4,34,34);
      c.fillStyle='#ece5d8';c.fillRect(x+20,y+4,2,34);c.fillRect(x+4,y+20,34,2);
      if(style===2){c.fillStyle='#9d9a8c';c.fillRect(x-2,y+43,46,4);}
    }
  }
  c.fillStyle=style===1?'#d6c5a7':'#9b9c92';c.fillRect(0,61,128,5);
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.anisotropy=8;
  return texture;
}

export class MiamiBuildings{
  constructor(buildings,meta){
    this.buildings=buildings;this.meta=meta;this.tiles=new Map();
    for(const building of buildings){
      const tx=clamp(Math.floor((building[0]+4600)/400),0,22),tz=clamp(Math.floor((building[1]+4100)/400),0,20),k=key(tx,tz);
      if(!this.tiles.has(k))this.tiles.set(k,[]);this.tiles.get(k).push(building);
    }
  }
  materials(T){if(this._materials)return this._materials;this._materials={
    walls:[0,1,2,3].map(style=>new T.MeshStandardMaterial({map:facadeTexture(T,style),vertexColors:true,roughness:style===0 ? .62 : .82,metalness:style===0 ? .16 : .025,side:T.DoubleSide})),
    roof:new T.MeshStandardMaterial({vertexColors:true,roughness:.92,side:T.DoubleSide}),
  };return this._materials;}
  height(building){
    const [x,z,measured,large]=building;
    if(measured>2)return clamp(measured,3,170);
    const random=(Math.sin(x*21.13+z*43.77)*43758.54)%1;
    const r=Math.abs(random);
    const downtown=Math.exp(-(((x-950)/780)**2+((z-150)/1450)**2));
    const beach=Math.exp(-(((x-3450)/900)**2+((z+100)/1800)**2));
    if(large&&r<downtown*.16)return 28+100*r/.16;
    if(large&&r<beach*.10)return 18+55*r/.10;
    return large?7+13*r:3.6+4.8*r;
  }
  style(building){
    const [x,z,,large]=building,h=this.height(building);
    if(h>42)return 0;
    if(x>2300&&z>-1800&&large)return 1;
    if(large&&h>13)return 2;
    return 3;
  }
  tile(T,terrain,tx,tz){
    const walls=Array.from({length:4},()=>({positions:[],colors:[],uvs:[]})),roofs={positions:[],colors:[]};
    const pushWall=(bucket,p,color,uv)=>{walls[bucket].positions.push(...p);walls[bucket].colors.push(...color);walls[bucket].uvs.push(...uv);};
    const pushRoof=(p,color)=>{roofs.positions.push(...p);roofs.colors.push(...color);};
    for(const b of this.tiles.get(key(tx,tz))||[]){
      const [cx,cz,,large,flat]=b,points=[],style=this.style(b);
      for(let i=0;i<flat.length;i+=2)points.push(new T.Vector2(flat[i],flat[i+1]));
      if(points.length<3||terrain.gap(cx,cz)<0)continue;
      const y=terrain.height(cx,cz)-.2,h=this.height(b);
      const shade=Math.abs(Math.sin(cx*.13+cz*.24));
      const wallColor=large?[.77+shade*.10,.79+shade*.08,.78+shade*.06]:[.83+shade*.08,.77+shade*.12,.71+shade*.13];
      const roofColor=large?[.42+shade*.13,.45+shade*.14,.46+shade*.12]:[.48+shade*.15,.46+shade*.13,.43+shade*.11];
      for(let i=0;i<points.length;i++){
        const a=points[i],c=points[(i+1)%points.length],length=a.distanceTo(c),v=h/3.2,u=length/3.2;
        if(length<.8)continue;
        const p0=[a.x,y,a.y],p1=[c.x,y,c.y],p2=[a.x,y+h,a.y],p3=[c.x,y+h,c.y];
        for(const [p,t] of [[p0,[0,0]],[p1,[u,0]],[p2,[0,v]],[p1,[u,0]],[p3,[u,v]],[p2,[0,v]]])pushWall(style,p,wallColor,t);
      }
      try{
        for(const triangle of T.ShapeUtils.triangulateShape(points,[]))for(const index of triangle)pushRoof([points[index].x,y+h,points[index].y],roofColor);
      }catch{}
    }
    const group=new T.Group(),materials=this.materials(T);
    for(let style=0;style<walls.length;style++)if(walls[style].positions.length){const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(walls[style].positions,3));geometry.setAttribute('color',new T.Float32BufferAttribute(walls[style].colors,3));geometry.setAttribute('uv',new T.Float32BufferAttribute(walls[style].uvs,2));geometry.computeVertexNormals();group.add(new T.Mesh(geometry,materials.walls[style]));}
    if(roofs.positions.length){const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(roofs.positions,3));geometry.setAttribute('color',new T.Float32BufferAttribute(roofs.colors,3));geometry.computeVertexNormals();group.add(new T.Mesh(geometry,materials.roof));}
    return group;
  }
}
