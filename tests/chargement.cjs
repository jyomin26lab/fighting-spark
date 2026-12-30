'use strict';
// node tests/chargement.cjs — jongle de l'écran de chargement : force selon le moment, fenêtre parfaite, repos, chute, plafond, tirage, rythme d'affichage.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/../chargement.js','utf8'),pure=src.slice(0,src.indexOf('const loading='));
const J=new Function('clamp',pure+';return {juggleKinds,juggleRules,juggleTiers,rareOdds,pickJuggle,newJuggle,juggle,stepJuggle,juggleFall}')((v,a,b)=>Math.min(b,Math.max(a,v)));
const start=kind=>{const s=J.newJuggle(kind,()=>.5);J.juggle(s);s.events.length=0;return s};
const until=(s,test,max=600)=>{for(let i=0;i<max;i++){if(test(s))return i;J.stepJuggle(s)}throw Error('jamais atteint '+s.kind)};
const falling=(s,left)=>until(s,s=>s.vy<=0&&(left?J.juggleFall(s)<=left:s.down));
const peak=s=>{let top=0;for(let i=0;i<200&&s.vy>0;i++){J.stepJuggle(s);top=Math.max(top,s.y)}return top};
for(const kind of Object.keys(J.juggleKinds)){
 // Plus près du sol, plus fort ; jamais hors de l'image.
 const force=[],heights=[20,14,8,4].map(left=>{const s=start(kind);falling(s,4);J.juggle(s);falling(s,left);assert(J.juggle(s),kind);force.push(s.vy);return peak(s)});
 assert(force.every((v,i)=>!i||v>force[i-1])&&force[3]>1.8*force[0]&&heights[3]>heights[1],kind+' '+force+' / '+heights);
 assert(heights.every(h=>h+2*J.juggleKinds[kind].r<=J.juggleRules.top+.01),kind+' sort de l’image');
 // Parfait : juste avant le sol ou pendant l'écrasement, jamais plus tôt.
 for(const [left,want] of [[14,false],[4,true],[0,true]]){const s=start(kind);falling(s,left);J.juggle(s);assert.equal(s.events.find(e=>e.type==='touch')?.perfect,want,kind+' '+left)}
 // Sans pression : chute, compteur à zéro, petit rebond, puis on repart aussitôt.
 const s=start(kind);until(s,s=>s.events.some(e=>e.type==='fall'));assert.equal(s.count,0);assert(s.vy>0&&s.vy<.2);until(s,s=>!s.lock);assert(J.juggle(s));assert.equal(s.count,1);
 // Marteler le bouton (toutes les 6 images) ne tient pas l'objet en l'air.
 const m=start(kind);let best=0;for(let i=0;i<900;i++){if(i%6===0)J.juggle(m);J.stepJuggle(m);best=Math.max(best,m.count)}assert(best<=2,kind+' martelé : '+best);
 // Une montée ou un objet trop haut ne se frappe pas ; la première pression, si.
 const h=start(kind);falling(h,4);J.juggle(h);for(let i=0;i<15;i++)J.stepJuggle(h);assert(h.vy>0&&!h.lock&&!J.juggle(h)&&h.count===2,kind);
 // Un joueur régulier atteint le centième, chaque palier une seule fois.
 const p=J.newJuggle(kind),tiers=[];J.juggle(p);for(let i=0;i<9000&&p.count<100;i++){if(p.vy<0&&J.juggleFall(p)<=4&&!p.down)J.juggle(p);J.stepJuggle(p);for(const e of p.events)if(e.type==='tier')tiers.push(e.tier);p.events.length=0;assert(Math.abs(p.x)<2.6&&p.y>=0&&Math.abs(p.squash)<.6,kind)}
 assert.deepEqual(tiers,J.juggleTiers,kind);
}
// Un objet posé au sol part sans être compté comme parfait.
{const s=J.newJuggle('medecine');until(s,s=>!s.y&&!s.vy);J.juggle(s);assert.equal(s.events.at(-1).perfect,false)}
// Tirage : les sept objets normaux sortent tous, les absurdes restent rares.
{let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,n={};for(let i=0;i<20000;i++){const k=J.pickJuggle(rnd);n[k]=(n[k]||0)+1}
 const rare=Object.keys(n).filter(k=>J.juggleKinds[k].rare),share=rare.reduce((a,k)=>a+n[k],0)/20000;assert.equal(Object.keys(n).length,12);assert.equal(rare.length,5);assert(Math.abs(share-J.rareOdds)<.02,'rares : '+share)}
// Même partie à 30, 60, 120 et 144 images par seconde : le jeu avance par pas fixes (main.js, loop).
const play=fps=>{const s=J.newJuggle('foot',()=>.3);let acc=0,n=0;const press=new Set([20,75,140,200,262]);for(let f=0;f<fps*6;f++){acc+=1000/fps;while(acc>=1000/60-1e-6&&n<340){if(press.has(n))J.juggle(s);J.stepJuggle(s);acc-=1000/60;n++}}return JSON.stringify([n,s.y,s.angle,s.count])};
for(const fps of [30,120,144])assert.equal(play(fps),play(60),fps+' i/s');
// Préparation : une étape en panne ou qui n'aboutit jamais n'arrête pas le chargement ; rien ne se lance avant la fin.
{
 const cut=src.slice(src.indexOf('const loading='));
 const noop=()=>{},node=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:k===Symbol.iterator?undefined:k==='children'?[]:k==='geometry'||k==='boundingSphere'?node:node,apply:()=>node,construct:()=>node,set:()=>true});
 const cfg={juggle:2,flash:true,shake:true},box={frames:0};let ended=0;
 const loading=new Function('box','THREE','world','sculpt','makeBall','matchView','models','ids','cfg','clamp','sound','vibrate','audioOn','localStorage','pads','console',
  "let lastDevice=-1;const casting=null,player=()=>0,modelKey=()=>0,getPortrait=()=>{},paper='',ink='',fire='',red='';"+pure+cut.replaceAll('frames','box.frames')+';return loading')
  (box,node,{add:noop,remove:noop},()=>node,()=>node,{skins:{}},{get:()=>node,values:()=>[]},[0,1],cfg,(v,a,b)=>Math.min(b,Math.max(a,v)),noop,noop,noop,{getItem:()=>'12',setItem(k,v){this[k]=v}},()=>[],{warn:noop});
 const run=(jobs,n,each=noop)=>{ended=0;loading.init(jobs,()=>ended++);let at=0;for(let i=0;i<n&&!ended;i++){box.frames++;loading.step();each(i);at=i+1}return at};
 const quick=run([['a',noop],['b',()=>{throw Error('panne')}],['c',noop]],400);assert.equal(ended,1);assert(quick<130,'chargement rapide : '+quick);
 assert.equal(loading.state,null,'ressources rendues');
 const stuck=run([['jamais',()=>new Promise(noop),true]],4000);assert.equal(ended,1);assert(stuck>1800&&stuck<2000,'attente bornée : '+stuck);
 // START : ignoré tant que tout n'est pas prêt, immédiat ensuite.
 let held=0;const direct=run([['long',()=>new Promise(noop),true]],1700,()=>{loading.join();held=loading.state?.burst});assert.equal(direct,1700);assert.equal(held,-1);
 assert.equal(run([],400,i=>{if(i===3)loading.join()}),29,'entrée directe');
 // Une série en cours tient jusqu'à la limite choisie, ou jusqu'à START.
 const keep=()=>{const s=loading.state?.juggle;if(s&&(!s.count||s.vy<0&&J.juggleFall(s)<=4&&!s.down))loading.press()};
 for(const [k,lo,hi] of [[0,45,90],[1,600,680],[2,1200,1290]]){cfg.juggle=k;const n=run([],3000,keep);assert.equal(ended,1);assert(n>=lo&&n<=hi,k+' : '+n)}
 cfg.juggle=3;run([],3000,keep);assert.equal(ended,0,'jusqu’à START');loading.join();for(let i=0;i<40&&!ended;i++){box.frames++;loading.step()}assert.equal(ended,1);
 // Rideau : une vingtaine de pas pendant lesquels rien ne passe l'entrée.
 let n=0;while(loading.curtain())n++;assert(n>10&&n<25);
}
// Tous les fichiers partagent le même espace de noms : deux fonctions homonymes s'écrasent en silence (volley et tennis ne se lançaient plus).
{const seen=new Map();for(const [,f] of fs.readFileSync(__dirname+'/../index.html','utf8').matchAll(/src="([^"/]+\.js)"/g))for(const [,name] of fs.readFileSync(__dirname+'/../'+f,'utf8').matchAll(/^(?:async )?function (\w+)/gm)){assert(!seen.has(name),name+' : '+seen.get(name)+' et '+f);seen.set(name,f)}assert(seen.size>100)}
// Barre du premier lancement : chaque fichier lourd passe par lourd() avec son vrai poids, et la somme fait une barre pleine.
{const page=fs.readFileSync(__dirname+'/../index.html','utf8'),mo=f=>fs.statSync(__dirname+'/../'+f).size/1e6,heavy=[...page.matchAll(/lourd\((\d+),'([^']+)'(?:,'([^']+)')?\)/g)];
 for(const [,n,f] of heavy)assert(Math.abs(n-mo(f))<=Math.max(.6,mo(f)*.15),f+' pèse '+mo(f).toFixed(1)+' Mo, pas '+n);
 for(const [,f] of page.matchAll(/src="([^"']+\.js)"/g))assert(mo(f)<1||f.startsWith('vendor/'),f+' est lourd : à passer par lourd() dans index.html');
 assert(page.includes('<link rel="preload" href="'+heavy[0][2]+'"'));heavy.forEach((h,i)=>assert.equal(h[3],heavy[i+1]?.[2],h[2]+' annonce le fichier lourd suivant'));
 assert.equal(heavy.reduce((s,[,n])=>s+ +n,0),+page.match(/POIDS=(\d+)/)[1]);
}
console.log('Jongle et chargement OK • 12 objets, 4 fréquences, étapes en panne et bloquées');
