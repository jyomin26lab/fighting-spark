// node chemins.mjs [lieu…] — relève où l'on peut marcher dans chaque lieu de l'histoire et l'écrit dans story/chemins-data.js (lu par story/chemins.js).
// Sans argument : tous les lieux. À relancer après tout changement de décor, de rue ou de collision. Le relevé se fait dans le vrai jeu, avec le corps du joueur : ce qui l'arrête arrête le chemin.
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
await run(`loop=()=>{};recit.P=Partie.neuve();for(const g of ['raccourci_foret','grille_stade'])recit.P.drapeaux[g]=true;window.V8=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];
 // Une paire de 4 bits par octet : la valeur, puis le nombre de cases de suite qui la portent (1 à 16).
 window.serre=l=>{let s='';for(let i=0;i<l.length;){let n=1;while(n<16&&i+n<l.length&&l[i+n]===l[i])n++;s+=String.fromCharCode(l[i]<<4|n-1);i+=n}return btoa(s)};
 window.ARRIVEES=[];for(const id of Object.keys(guidage.DONNE)){const L=monde.open(id);L.load(0,0,0,true);for(const s of L.spots)if(s.vers)ARRIVEES.push(s.vers)}for(const id in hikari.all){hikari.plans(id);for(const s of hikari.all[id].spots||[])if(s.vers)ARRIVEES.push(s.vers)}
 window.releve=id=>{
  const Z=hikari.all[id];if(Z)while(!hikari.avancer(id,1e9));const L=monde.open(id);for(const m of L.def.morceaux)L.build(m);for(const a of L.anims)try{a.fn(a.o,0)}catch{}
  // Ce qui bouge avec l'histoire (balle, gens) n'est pas un mur.
  const q=Z?1:.5,[a,b,c,d]=Z?Z.def.bornes:[-60,-40,60,40],w=Math.round((c-a)/q)+1,h=Math.round((d-b)/q)+1,Y=new Float32Array(w*h).fill(NaN),M=new Uint8Array(w*h),F=[];
  const P=ARRIVEES.some(v=>v[0]===id)?L.spots.filter(s=>s.vers||s.porte):[],S=Z&&hikari.plans(id).sorties.length?hikari.plans(id).sorties.map(s=>[s.x-s.nx*3,s.z-s.nz*3]):(ARRIVEES.some(v=>v[0]===id)?ARRIVEES.filter(v=>v[0]===id).map(v=>[v[1],v[2]]):L.spots.filter(s=>s.vers).map(s=>[s.x,s.z]));
  for(const [x,z] of S){let best=-1,low=9;for(let j=0;j<h;j++)for(let i=0;i<w;i++){const X=a+i*q,V=b+j*q,e=Math.hypot(X-x,V-z);if(e<low&&e<2.6){const o={x:X,z:V,y:L.ground(X,V,Z?9:1)};if(!L.slide(o,.36)){low=e;best=j*w+i}}}if(best>=0&&isNaN(Y[best])){Y[best]=L.ground(a+best%w*q,b+(best/w|0)*q,Z?9:1);F.push(best)}}
  for(let f=0;f<F.length;f++){const i=F[f],X=i%w,V=(i-X)/w;
   // Dedans, une porte arrête la marche : on ne relève pas ce qu'il y a derrière.
   if(!Z&&P.some(s=>Math.hypot(s.x-a-X*q,s.z-b-V*q)<s.r))continue;for(let k=0;k<8;k++){const [u,v]=V8[k],xx=X+u,zz=V+v;if(xx<0||zz<0||xx>=w||zz>=h)continue;const j=zz*w+xx,o={x:a+X*q,z:b+V*q,y:Y[i]},N=Math.ceil(q*4);let ok=1;
   for(let g=1;g<=N;g++){const px=o.x,pz=o.z,tx=a+(X+u*g/N)*q,tz=b+(V+v*g/N)*q;o.x=tx;o.z=tz;L.slide(o,.36,px,pz);if(Math.hypot(o.x-tx,o.z-tz)>.02){ok=0;break}const G=L.ground(o.x,o.z,o.y+.3);if(G>o.y+.62||G<o.y-.62){ok=0;break}o.y=G}
   if(!ok||!isNaN(Y[j])&&Math.abs(Y[j]-o.y)>.5)continue;M[i]|=1<<k;if(!Z&&P.some(s=>Math.hypot(s.x-a-xx*q,s.z-b-zz*q)<s.r))M[j]|=1<<(k+4)%8;if(isNaN(Y[j])){Y[j]=o.y;F.push(j)}}}
  // Un pas doit être possible dans les deux sens.
  const E=new Uint8Array(w*h),T=new Uint8Array(w*h);let x0=w,x1=0,z0=h,z1=0;
  const terre=Z?hikari.plans(id).routes.filter(r=>r.type==='terre'):[];
  for(let i=0;i<w*h;i++){const X=i%w,V=(i-X)/w;for(let k=0;k<4;k++){if(!(M[i]>>k&1))continue;const j=(V+V8[k][1])*w+X+V8[k][0];if(M[j]>>k+4&1){E[i]|=1<<k;for(const [p,r] of [[X,V],[X+V8[k][0],V+V8[k][1]]]){x0=Math.min(x0,p);x1=Math.max(x1,p);z0=Math.min(z0,r);z1=Math.max(z1,r)}}}
   if(Z&&M[i]){const x=a+X,z=b+V,s=surfaces.dessus(Z,x,z);T[i]=Y[i]>Z.sol(x,z)+s+.05?0:s===surfaces.EPAISSEUR.chaussee?1:!s?3:terre.some(r=>r.ax.some(p=>Math.hypot(p[0]-x,p[1]-z)<r.larg/2+.4))?2:0}}
  if(x1<x0)return null;const W=x1-x0+1,H=z1-z0+1,e=[],t=[];for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){e.push(E[j*w+i]);t.push(T[j*w+i])}
  if(Z)Z.vider();return {b:[a+x0*q,b+z0*q,W,H,q],e:serre(e),...(Z?{t:serre(t)}:{}),n:F.length}};1`)
const F=new URL('story/chemins-data.js',import.meta.url),choix=process.argv.slice(2),ids=choix.length?choix:await run('[...Object.keys(hikari.all),...Object.keys(guidage.DONNE)]')
const out=choix.length?JSON.parse(fs.readFileSync(F,'utf8').match(/=(\{[^]*\});/)[1]):{}
for(const id of ids){const t=Date.now(),r=JSON.parse(await run(`JSON.stringify(releve(${JSON.stringify(id)}))`));if(!r){console.log(id,'— aucun sol relevé');continue}const {n,...g}=r;out[id]=g;console.log(id,g.b.join(' '),n+' cases,',Math.round((g.e.length+(g.t?.length||0))/1024)+' ko,',((Date.now()-t)/1000).toFixed(1)+' s')}
fs.writeFileSync(F,"'use strict';\n// Écrit par node chemins.mjs : ne pas modifier à la main.\nconst cheminsReleves="+JSON.stringify(out).replace(/\},"/g,'},\n"')+';\n')
}finally{proc.kill()}
process.exit(0)
