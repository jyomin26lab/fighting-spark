// node cartes.mjs [quartier…] — photographie chaque quartier vu du ciel, dans le vrai jeu, pour la carte d'aventure (story/cartes-data.js).
// Le fond peint de la région vient de assets/originaux/carte-region.webp (node cartes.mjs region pour lui seul).
// À relancer quand un quartier change d'allure. Les repères de la carte se posent au bon endroit grâce à l'inclinaison et à l'échelle rangées avec l'image.
import {spawn} from 'node:child_process'
import fs from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
const proc=spawn(process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--remote-debugging-port=0','--user-data-dir='+fs.mkdtempSync(join(tmpdir(),'fs-')),'--no-first-run','--enable-unsafe-swiftshader','--disable-extensions','about:blank'],{windowsHide:true})
try{
const end=await new Promise((ok,no)=>{proc.on('error',no);proc.on('exit',c=>no(Error('Chrome '+c)));proc.stderr.on('data',d=>{const m=String(d).match(/ws:\/\/[^\s]+/);if(m)ok(m[0])})})
const ws=new WebSocket(end),pending=new Map();let seq=0,sessionId;await new Promise((ok,no)=>{ws.onopen=ok;ws.onerror=no})
ws.onmessage=({data})=>{const r=JSON.parse(data);pending.get(r.id)?.(r);pending.delete(r.id)}
const send=(method,params={})=>new Promise((ok,no)=>{const id=++seq;pending.set(id,r=>r.error?no(Error(r.error.message)):ok(r.result));ws.send(JSON.stringify({id,method,params,sessionId}))})
sessionId=(await send('Target.attachToTarget',{targetId:(await send('Target.getTargets')).targetInfos.find(t=>t.type==='page').targetId,flatten:true})).sessionId
await send('Runtime.enable');await send('Page.enable');await send('Page.navigate',{url:new URL('index.html',import.meta.url).href+'#menu'})
const run=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description);return r.result.value}
for(let i=0;i<150&&!await run('typeof story!=="undefined"&&typeof frames!=="undefined"&&frames>3').catch(()=>0);i++)await new Promise(r=>setTimeout(r,200))
await run(`loop=()=>{};recit.P=Partie.neuve();window.vue=id=>{
  const T=THREE,INC=1.02,GRAND=1040,Z=hikari.all[id],[x0,z0,x1,z1]=Z.def.bornes;while(!hikari.avancer(id,1e9));const L=monde.open(id);for(const m of L.def.morceaux)L.build(m);hikari.fondre(L,true);hikari.fondre(L,true);
  const S=GRAND/Math.max(x1-x0,(z1-z0)*Math.sin(INC)),HAUT=34,w=Math.round((x1-x0)*S),h=Math.round(((z1-z0)*Math.sin(INC)+HAUT*Math.cos(INC))*S);
  clearWorld();L.root.visible=true;const D=L.def.heures.matin;for(const a of L.anims){a.o.visible=!a.o.userData.range;try{a.fn(a.o,1)}catch{}}lighting.place(D.light);sun.castShadow=false;monde.coupe.value.w=0;
  // Le haut de l'image dépasse le bord nord de HAUT mètres de relief : une colline ou un toit n'y est pas coupé.
  const cam=new T.OrthographicCamera(-w/S/2,w/S/2,h/S/2,-h/S/2,1,1400),cx=(x0+x1)/2,cz=(z0+z1)/2,dy=HAUT*Math.cos(INC)/2;cam.position.set(cx,700*Math.sin(INC)+dy*Math.cos(INC),cz+700*Math.cos(INC)-dy*Math.sin(INC));cam.rotation.x=-INC;cam.updateMatrixWorld();
  const K=2,fog=world.fog;world.fog=null;renderer.setPixelRatio(1);renderer.setRenderTarget(null);renderer.setSize(w*K,h*K,false);renderer.setClearColor(id==='plage'?0x3aa0d0:0x6d9a4c,1);renderer.clear();renderer.render(world,cam);
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(renderer.domElement,0,0,w,h);world.fog=fog;Z.vider();
  return JSON.stringify({s:+S.toFixed(4),inc:INC,haut:+(HAUT*Math.cos(INC)*S).toFixed(1),w,h,src:cv.toDataURL('image/webp',.82)})};1`)
const F=new URL('story/cartes-data.js',import.meta.url),choix=process.argv.slice(2),out=choix.length?JSON.parse(fs.readFileSync(F,'utf8').match(/=(\{[^]*\});/)[1]):{}
const peinture=async()=>{const src='data:image/webp;base64,'+fs.readFileSync(new URL('assets/originaux/carte-region.webp',import.meta.url)).toString('base64');out.region=JSON.parse(await run(`(async()=>{const i=new Image();i.src=${JSON.stringify(src)};await i.decode();const c=document.createElement('canvas');c.width=1100;c.height=Math.round(1100*i.height/i.width);const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(i,0,0,c.width,c.height);return JSON.stringify({w:c.width,h:c.height,src:c.toDataURL('image/webp',.84)})})()`));console.log('region',Math.round(out.region.src.length/1024)+' ko')}
if(!choix.length||choix.includes('region'))await peinture()
for(const id of choix.length?choix.filter(z=>z!=='region'):await run('Object.keys(hikari.all)')){out[id]=JSON.parse(await run(`vue(${JSON.stringify(id)})`));console.log(id,out[id].w+'×'+out[id].h,Math.round(out[id].src.length/1024)+' ko');if(process.env.VOIR)fs.writeFileSync(join(process.env.VOIR,'carte_'+id+'.webp'),Buffer.from(out[id].src.split(',')[1],'base64'))}
fs.writeFileSync(F,"'use strict';\n// Écrit par node cartes.mjs : ne pas modifier à la main.\nconst cartesVues="+JSON.stringify(out).replace(/\},"/g,'},\n"')+';\n')
}finally{proc.kill()}
process.exit(0)
