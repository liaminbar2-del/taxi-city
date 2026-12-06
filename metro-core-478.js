// MetroDrive 478: isolated clock, engine fallback and ETA helpers.
let anchor=Date.now(),tick=performance.now(),synced=false,busy=false;
export function metroNow478(){return Math.round(anchor+performance.now()-tick);}
export async function syncClock478(){
 if(busy)return;busy=true;
 const start=performance.now(), controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),2500);
 try{const res=await fetch('/version.txt?clock='+Math.round(performance.now()),{cache:'no-store',signal:controller.signal});
 const end=performance.now(),server=Date.parse(res.headers.get('date')||'');
 if(res.ok&&Number.isFinite(server)&&end-start<2500){anchor=server+(end-start)/2;tick=end;synced=true;}
 }catch{}finally{clearTimeout(timeout);busy=false;}
}
export function clockStatus478(){return {synced,now:metroNow478()};}
export async function loadThree478(){
 let last;for(const url of ['https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js','https://unpkg.com/three@0.160.1/build/three.module.js','https://esm.sh/three@0.160.1']){
 try{return await import(url);}catch(e){last=e;}
 }throw last||new Error('Three.js unavailable');
}
export function metroEtaFilter472(previous,raw,now,reset=false,moving=true){
 raw=Number.isFinite(raw)?Math.max(0,raw):0;
 if(!previous||reset||!Number.isFinite(previous.seconds))return {at:now,seconds:raw,raw,moving};
 const dt=Math.max(.05,Math.min(5,(now-previous.at)/1000));
 const pred=Math.max(0,previous.seconds-(moving?dt:0)),diff=raw-pred;
 const weight=1-Math.exp(-dt/(diff>0?1.8:5)),limit=Math.max(.5,dt*(diff>0?6:2));
 const step=Math.max(-limit,Math.min(limit,diff*weight));
 return {at:now,seconds:Math.max(0,moving?raw*.97:raw,pred+step),raw,moving};
}
