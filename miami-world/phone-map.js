const clamp = (v,a,b) => Math.max(a,Math.min(b,v));

export class MiamiPhoneMap {
  constructor(terrain, roads, car) {
    this.terrain=terrain; this.roads=roads; this.car=car;
    this.canvas=document.getElementById('phoneMap'); this.context=this.canvas.getContext('2d');
    this.panel=document.getElementById('phone'); this.search=document.getElementById('mapSearch');
    this.results=document.getElementById('mapResults');
    this.zoom=.16; this.follow=true; this.x=car.x; this.z=car.z; this.pin=null; this.last=0;
    document.getElementById('mapToggle').onclick=()=>this.panel.classList.toggle('hidden');
    document.getElementById('mapClose').onclick=()=>this.panel.classList.add('hidden');
    document.getElementById('mapLocate').onclick=()=>{this.follow=true;this.x=car.x;this.z=car.z;this.draw(true);};
    document.getElementById('mapPlus').onclick=()=>{this.zoom=clamp(this.zoom*1.4,.055,.7);this.draw(true);};
    document.getElementById('mapMinus').onclick=()=>{this.zoom=clamp(this.zoom/1.4,.055,.7);this.draw(true);};
    this.search.oninput=()=>this.showResults();
    this.canvas.addEventListener('wheel',e=>{e.preventDefault();this.zoom=clamp(this.zoom*(e.deltaY<0?1.2:1/1.2),.055,.7);this.draw(true);},{passive:false});
    let drag=null;
    this.canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,z:e.clientY,startX:e.clientX,startZ:e.clientY};this.canvas.setPointerCapture(e.pointerId);});
    this.canvas.addEventListener('pointermove',e=>{if(!drag)return;this.follow=false;this.x-=(e.clientX-drag.x)/this.zoom;this.z-=(e.clientY-drag.z)/this.zoom;drag.x=e.clientX;drag.z=e.clientY;this.draw(true);});
    this.canvas.addEventListener('pointerup',e=>{if(drag&&Math.hypot(e.clientX-drag.startX,e.clientY-drag.startZ)<3){this.pin=this.canvasToWorld(e);this.draw(true);}drag=null;});
    this.canvas.addEventListener('pointercancel',()=>drag=null);
  }
  canvasToWorld(e){const r=this.canvas.getBoundingClientRect();return{x:this.x+(e.clientX-r.left-r.width/2)/this.zoom,z:this.z+(e.clientY-r.top-r.height/2)/this.zoom};}
  showResults(){
    const term=this.search.value.trim().toUpperCase();this.results.replaceChildren();
    if(term.length<2)return;
    const found=new Set();
    for(const segment of this.roads.segments){
      const name=this.roads.names[segment.nameId];
      if(!name||found.has(name)||!name.includes(term))continue;
      found.add(name);
      const button=document.createElement('button');button.type='button';button.textContent=name;
      button.onclick=()=>{this.follow=false;this.x=(segment.ax+segment.bx)/2;this.z=(segment.az+segment.bz)/2;this.pin={x:this.x,z:this.z};this.search.value=name;this.results.replaceChildren();this.draw(true);};
      this.results.append(button);if(found.size>=7)break;
    }
  }
  update(now){if(this.panel.classList.contains('hidden'))return;if(now-this.last<350)return;this.last=now;if(this.follow){this.x=this.car.x;this.z=this.car.z;}this.draw();}
  draw(force=false){
    if(this.panel.classList.contains('hidden')&&!force)return;
    const c=this.context,w=this.canvas.width,h=this.canvas.height,scale=this.zoom*2;
    const X=x=>w/2+(x-this.x)*scale,Z=z=>h/2+(z-this.z)*scale;
    c.fillStyle='#e5e5d9';c.fillRect(0,0,w,h);
    const step=8;
    for(let y=0;y<h;y+=step)for(let x=0;x<w;x+=step){
      const wx=this.x+(x+step/2-w/2)/scale,wz=this.z+(y+step/2-h/2)/scale;
      const gap=this.terrain.gap(wx,wz);
      if(gap<0){c.fillStyle='#8ecbd1';c.fillRect(x,y,step+1,step+1);}
      else if(wx>2500&&gap<85){c.fillStyle='#ead4a8';c.fillRect(x,y,step+1,step+1);}
      else if(gap<30){c.fillStyle='#c3d5bb';c.fillRect(x,y,step+1,step+1);}
    }
    const radius=Math.max(w,h)/scale*.65;
    const nearby=this.roads.nearby(this.x,this.z,radius);
    c.lineCap='round';c.lineJoin='round';
    for(const segment of nearby){
      const ax=X(segment.ax),az=Z(segment.az),bx=X(segment.bx),bz=Z(segment.bz);
      if(Math.max(ax,bx)<-15||Math.min(ax,bx)>w+15||Math.max(az,bz)<-15||Math.min(az,bz)>h+15)continue;
      c.strokeStyle='#b0afa8';c.lineWidth=Math.max(2,segment.width*scale+2);c.beginPath();c.moveTo(ax,az);c.lineTo(bx,bz);c.stroke();
      c.strokeStyle='#fffdf4';c.lineWidth=Math.max(1,segment.width*scale);c.beginPath();c.moveTo(ax,az);c.lineTo(bx,bz);c.stroke();
    }
    const shown=new Set(),labelPositions=[];let labels=0;
    for(const segment of nearby){
      if(segment.length<80||segment.nameId===0)continue;
      const name=this.roads.names[segment.nameId];if(!name||shown.has(name))continue;
      const mx=X((segment.ax+segment.bx)/2),my=Z((segment.az+segment.bz)/2);
      if(mx<22||mx>w-22||my<30||my>h-20)continue;
      if(labelPositions.some(p=>Math.hypot(p[0]-mx,p[1]-my)<90))continue;
      shown.add(name);labelPositions.push([mx,my]);c.font='500 21px Arial';c.fillStyle='#4e5a5a';c.textAlign='center';
      c.fillText(name,mx,my);if(++labels>=8)break;
    }
    if(this.pin){const x=X(this.pin.x),y=Z(this.pin.z);c.fillStyle='#e54d4d';c.beginPath();c.arc(x,y,10,0,Math.PI*2);c.fill();c.strokeStyle='white';c.lineWidth=3;c.stroke();}
    const cx=X(this.car.x),cy=Z(this.car.z);c.save();c.translate(cx,cy);c.rotate(Math.PI-this.car.heading);
    c.fillStyle='#2468c1';c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.moveTo(0,-16);c.lineTo(-11,11);c.lineTo(0,6);c.lineTo(11,11);c.closePath();c.fill();c.stroke();c.restore();
    const near=this.roads.nearest(this.car.x,this.car.z,35);
    document.getElementById('streetName').textContent=near?.name||'Miami-Dade';
  }
}
