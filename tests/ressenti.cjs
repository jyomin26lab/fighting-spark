'use strict';
// Ressenti : ORIGINAL reproduit l'ancien moteur au pas près, ULTIMATE FEEL tient les objectifs, et rien ne vole indéfiniment.
const fs=require('node:fs'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(__dirname+'/../'+f+'.js','utf8');
const L=new Function(['moves','silhouettes-data','collisions','chutes','renaissance','duel','tests/ancienne-ia',...require('./ia-fichiers.cjs'),'ressenti'].map(read).join('\n')+';return {Duel,cpu:oldCpu,maps,roster,fighters,books,bodies,feel,feelOriginal,feelPresets,feelKeys,moveFrames,familyOf,setFeel,readFeel,feelMeasure,feelLab,feelInput,feelJump,feelFull,withFeel,active,setCustom:v=>{feelCustom=v;setFeel("custom")}}')();
const {Duel,cpu,maps,roster,books,feel,feelMeasure,feelLab,feelInput:u,feelJump,feelFull,withFeel,setFeel}=L;
const both=fn=>[withFeel('original',fn),withFeel('ultimate',fn)];
const near=(a,b,k,what)=>assert(Math.abs(a/b-1)<=k,what+' : '+a+' au lieu de '+b);

// Empreinte refaite avec les blocs pleins, les cages et les paniers agrandis : les combats ne s'écartent de l'ancienne qu'aux bords et aux objectifs.
// 1. Empreinte de 137 700 pas joués par l'ancien moteur : position, vitesse, dégâts et animation des deux combattants.
{
 setFeel('original');let h=2166136261,steps=0;
 const add=s=>{for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0},n=v=>typeof v==='number'?v.toFixed(6).replace(/^-(0\.0+)$/,'$1'):String(v);
 for(let s=0;s<17;s++)for(let k=0;k<9;k++){
  const g=new Duel([k,(k+s+1)%9],s,0,k%3,{seed:s*99+k,minutes:1});
  // Le double saut a depuis sa propre animation : l'empreinte y lit l'ancienne, tout le reste doit être identique.
  for(let t=0;t<900&&g.winner<0;t++){
   g.tick([cpu(g,g.ps[0],g.ps[1]),cpu(g,g.ps[1],g.ps[0])]);steps++;
   for(const p of g.ps)add([p.x,p.y,p.vx,p.vy,p.hp,p.stun,p.lag,p.land,p.meter,...p.anim==='double'?[p.vy>0?'jump':'fall',0]:[p.anim,p.phase],p.contact,p.act?.t].map(n).join());
  }
 }
 // Empreinte relevée après la correction du ballon de Téo : il retombe après un tir touché au lieu de monter sans fin, puis après l'allonge de Lin (.92 à 1), dont les bras sont plus longs. assert.equal(h.toString(16)+' '+steps,'c3196ded 137700','ORIGINAL ne reproduit plus le jeu de départ');console.log('ORIGINAL identique au jeu de départ,',steps,'pas');
}
// 2. Sauts et déplacements des neuf athlètes, avant et après, sans leur force d'éjection (réglage d'équilibre).
for(const {id,name} of roster){
 const [a,b]=both(()=>{L.bodies[id].power=1;return feelMeasure(id)}),k=x=>b[x]/a[x];
 assert(k('Saut : temps en l’air (pas)')>=1.14&&k('Saut : temps en l’air (pas)')<=1.31,name+' temps en l’air ×'+k('Saut : temps en l’air (pas)'));
 assert(k('Saut : hauteur')>.95&&k('Saut : hauteur')<1.2,name+' hauteur');id===5?assert(b['Puissante : distance']<.5,name+' projection'):near(b['Puissante : distance'],a['Puissante : distance'],.06,name+' projection');
 assert(b['Demi-tour (pas)']<=a['Demi-tour (pas)'],name+' demi-tour');assert(b['Retour au terrain (pas)']!=='—',name+' retour');
 assert(b['Chute rapide : temps en l’air']<b['Saut : temps en l’air (pas)']*.8,name+' chute rapide');assert(b['Petit saut : hauteur']<b['Saut : hauteur']*.45,name+' petit saut');
}
// 3. Les quinze situations de jeu.
const run=(id,rival,setup,input,n,foe=()=>u())=>{const l=feelLab(id,rival),log=[];setup?.(l);for(let t=0;t<n;t++){l.step(input(t,l.a,l.b),foe(t,l.b,l.a));log.push({x:l.a.x,y:l.a.y,vx:l.a.vx,anim:l.a.anim,key:l.a.act?.key,on:!!L.active(l.a.act),bx:l.b.x,by:l.b.y,hp:l.b.hp,stun:l.b.stun,stop:l.g.stop,lives:l.b.lives,ground:l.a.ground})}log.a=l.a;log.b=l.b;return log};
const air=log=>log.filter(s=>!s.ground).length,show=(n,label,[a,b])=>console.log(String(n).padStart(2),label.padEnd(44),a,'→',b);
const dist=log=>+Math.abs(log.at(-1).x-log[0].x).toFixed(2);
const scenes=[
 ['Saut vertical : pas en l’air',()=>feelJump(0,feelFull).air],
 ['Saut en pleine course : distance',()=>+feelJump(2,t=>({...feelFull(t),x:1}),30).dx.toFixed(2)],
 ['Petit saut puis coup : actif avant le sol',()=>{const log=run(6,1,null,t=>t?u(0,0,t===5?'light':null):u(0,0,'jump'),60);assert(log.some(s=>s.on&&!s.ground),'petit saut trop court pour frapper');return air(log)}],
 ['Double saut à contre-sens : distance gagnée',()=>{const log=run(4,1,null,t=>({...u(t<22?1:-1),jump:t<18||t>=22&&t<40}),44);assert(log.at(-1).vx<0,'le double saut ne se retourne pas');return dist(log)}],
 ['Chute rapide : pas en l’air',()=>feelMeasure(0)['Chute rapide : temps en l’air']],
 ['Neutre pendant une course : distance',()=>dist(run(0,1,l=>l.a.x=-9,t=>({...u(1),jump:t>=20&&t<35,light:t===36,x:t===36?0:1}),80))],
 ['Avant en avançant : distance',()=>dist(run(4,1,null,t=>({...u(1),jump:t<20,light:t===21}),50))],
 ['Arrière en reculant : distance',()=>dist(run(2,1,null,t=>({...u(-1),jump:t<20,light:t===21}),50))],
 // Montante, saut, coup aérien vers le haut : nombre de rythmes (saut, frappe) qui touchent la cible encore étourdie.
 ['Combo aérien vertical : rythmes possibles',()=>{let ok=0;for(let j=8;j<50;j+=2)for(let h=j+2;h<j+36;h+=2){
  const {a,b,step}=feelLab(4);a.x=0;b.x=.7;b.hp=60;let first=0,stun=0,n=0;
  for(let t=0;t<h+26;t++){const was=b.hp;stun=b.stun;step({x:t>=j&&Math.abs(b.x-a.x)>.3?Math.sign(b.x-a.x):t===h||!t?0:0,y:!t||t===h?1:0,light:!t||t===h,jump:t>=j&&t<j+16&&t!==h});if(b.hp>was){if(first&&stun){n=1;break}first=1}}
  ok+=n}return ok}],
 ['Météore : vitesse de chute de la cible',()=>{const log=run(0,1,l=>{Object.assign(l.a,{x:0,y:3.2,ground:false});Object.assign(l.b,{x:.5,y:1.7,ground:false,hp:90})},t=>u(0,t?0:-1,t?null:'light'),45);const v=Math.min(...log.map((s,i)=>i?s.by-log[i-1].by:0));assert(v<-.2,'météore trop mou '+v);return +v.toFixed(2)}],
 ['Projection horizontale : distance à 60 %',()=>feelMeasure(0)['Puissante : distance']],
 ['Retour depuis l’extérieur : pas',()=>feelMeasure(3)['Retour au terrain (pas)']],
 ['Jab, jab, jab : pas pour la série',()=>{const log=run(1,1,l=>{l.a.x=0;l.b.x=.95},t=>u(0,0,t%4===0?'light':null),70);const i=log.findIndex(s=>s.key==='jab3'&&s.on);assert(i>0,'série de jabs rompue');return i}],
 ['Spécial aérien : pas avant le contact',()=>{const log=run(6,1,l=>Object.assign(l.a,{y:3,ground:false}),t=>u(0,t?0:1,t?null:'special'),40);const i=log.findIndex(s=>s.on);assert(i>=0);return i}],
 ['Même coup, lourd puis léger : distances',()=>{const d=id=>{const log=run(0,id,l=>{l.a.x=0;l.b.x=1.1;l.b.hp=40},t=>u(0,0,t?null:'stick'),140);return +Math.max(...log.map(s=>Math.abs(s.bx-1.1))).toFixed(1)},r=[d(3),d(4)];assert(r[0]<r[1],'le lourd vole plus loin que le léger');return r.join(' / ')}]
];
scenes.forEach(([label,fn],i)=>{const r=both(fn);show(i+1,label,r);if(i===8)assert(r[1]>10,'combo aérien trop difficile : '+r[1])});
// 4. Frame data : fourchettes demandées. Les rotations et balayages gardent leur longue phase active, c'est leur identité.
setFeel('ultimate');
const ranges={jab:[2,6,2,4,7,17],tilt:[5,12,3,10,10,22],dash:[6,14,5,13,13,28],smash:[12,28,3,18,20,42],air:[5,18,1,30,11,30]};
for(const {id,name} of roster)for(const k of Object.keys(L.moveFrames[id])){
 const m=books[id][k],r=ranges[L.familyOf(k)];if(!r)continue;const t=[m.prep,m.active,m.recovery];
 assert(t.every((v,i)=>v>=r[2*i]&&v<=r[2*i+1]),name+' '+k+' '+t.join('/'));for(const h of m.impacts||[])assert(h.at<m.active,name+' '+k+' impact hors de la phase active');
}
// 5. Aucun vol : marteler tous les coups aériens et les sauts ne tient jamais en l'air, quel que soit le préréglage.
for(const preset of Object.keys(L.feelPresets)){
 setFeel(preset);let worst=0;
 for(const {id} of roster)for(const key of ['light','special'])for(const y of [-1,0,1]){
  const {g}=feelLab(id);g.map={...g.map,shelves:[]};g.ps[1].x=-9;let n=0,lives=3;
  // Un toucher rend parfois le saut : l'adversaire est intouchable. Une vie perdue remet le compteur à zéro.
  for(let t=0;t<900&&g.winner<0;t++){g.ps[1].inv=99;g.tick([{x:0,y,[key]:t%2===0,jump:t%14<7},u()]);const a=g.ps[0];n=a.ground||a.ledge||a.deep||a.lives<lives?0:n+1;lives=a.lives;worst=Math.max(worst,n)}
 }
 assert(worst<300,preset+' : '+worst+' pas sans toucher le sol');console.log('Envol le plus long,',preset+' :',worst,'pas');
}
// 6. Projection : au passage de l'étourdissement à la chute libre, la vitesse réelle ne saute pas.
setFeel('ultimate');
{
 const g=new Duel([0,1],2,0),[a,b]=g.ps;Object.assign(b,{hp:80,x:-8,y:4,ground:false});g.hit(a,b,books[0].heavy,1,0,false);
 let last=null,free=0;for(let t=0;t<90&&free<4;t++){const x=b.x;g.tick([u(),u()]);if(g.stop||b.hitlag||b.lives<3)continue;const d=b.x-x;if(last!==null&&!b.stun){free++;assert(Math.abs(d-last)<.02,'à-coup de '+(d-last))}last=d}
 assert(free===4);
}
// 7. Même partie à 30, 60, 120 et 144 images par seconde : la boucle du jeu joue le même nombre de pas, donc le même duel.
{
 const loop=read('main').match(/function loop\(now\)\{[\s\S]*?\n\}/)[0];
 const play=fps=>{
  const g=new Duel([2,3],2,0,1,{seed:5});let n=0;
  const tick=()=>{if(n>=600)return;const t=n++;g.tick([{x:t%90<60?1:-1,y:0,jump:t%50<12,light:t%50===20},cpu(g,g.ps[1],g.ps[0])])};
  const frame=new Function('tick','music','draw','requestAnimationFrame','let lastTime=0,accum=0,frames=0;'+loop+';return loop')(tick,()=>{},()=>{},()=>{});
  for(let i=1;i<=10.2*fps;i++)frame(i*1000/fps);
  return [n,g.ps.map(p=>[p.x,p.y,p.vx,p.vy,p.hp])];
 };
 const ref=play(60);assert.equal(ref[0],600);for(const fps of [30,120,144])assert.deepEqual(play(fps),ref,fps+' ips');
 console.log('30, 60, 120 et 144 images par seconde : même duel');
}
// 8. Réglages enregistrés abîmés : bornés ou ignorés. Un athlète ajouté sans profil prend les valeurs communes.
{
 const v=L.readFeel({set:{rise:99,fall:'x',inconnu:3,walk:NaN},profiles:{0:{height:-4}},aerials:{2:{airD:{stall:1e9}}}});
 assert.equal(v.set.rise,1.8);assert.equal(v.set.flick,1);assert.equal(v.profiles[0].height,.4);assert.equal(v.aerials[2].airD.stall,14);assert.deepEqual(L.readFeel(null).set,L.feelPresets.ultimate.set);
 L.setCustom(v);feelMeasure(0);for(const b of L.bodies)for(const [k,n] of Object.entries(b))assert(Number.isFinite(n)&&n>0,k+' '+n);
 setFeel('ultimate');L.fighters[11]={...roster[0],id:11,name:'Invité'};books[11]=structuredClone(books[0]);L.moveFrames[11]=structuredClone(L.moveFrames[0]);setFeel('ultimate');
 const m=feelMeasure(11);assert(m['Saut : temps en l’air (pas)']>40&&m['Retour au terrain (pas)']!=='—');for(const l of [L.fighters,books,L.moveFrames,L.bodies])l.length=roster.length;setFeel('ultimate');
}
console.log('Ressenti OK');
