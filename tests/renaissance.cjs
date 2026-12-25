'use strict';
// SPARK REBIRTH dans le vrai moteur : vies, étapes, position, commandes, intangibilité, protection dégressive, interruptions.
const fs=require('node:fs'),assert=require('node:assert/strict');
const src=['moves','silhouettes-data','collisions','chutes','renaissance','courts','sport','duel',...require('./ia-fichiers.cjs'),'replay'].map(f=>fs.readFileSync(__dirname+'/../'+f+'.js','utf8')).join('\n');
const L=new Function(src+`;setFeel('ultimate');return {Duel,feel,roster,books,maps,floorsOf,rebirthPhase,respawnState,protectionFor,setFeel,cpu,bodies,predictKO,fitBody:typeof fitBody==='function'?fitBody:null,InstantReplay}`)();
const {Duel,feel,roster,books,floorsOf}=L,u=(x=0,y=0,k)=>({x,y,...(k?{[k]:true}:{})}),none=u();
const steps=()=>feel.breakTime+feel.orbWait+feel.orbTime+feel.buildTime;
const ko=(g,i,how='bottom')=>{const p=g.ps[i],b=g.map.blast;Object.assign(p,how==='bottom'?{y:b.bottom-.1}:how==='top'?{y:b.top+.1}:how==='left'?{x:b.left-.1}:{x:b.right+.1});g.tick([none,none])};
const run=(g,n,a=none,b=none)=>{for(let k=0;k<n;k++)g.tick([typeof a==='function'?a(k):a,typeof b==='function'?b(k):b])};
const duel=(ids=[0,1],stage=2,rules={})=>new Duel(ids,stage,0,1,{minutes:0,...rules});
const hover=(ids,stage,rules)=>{const g=duel(ids,stage,rules);ko(g,0);run(g,steps());assert.equal(L.respawnState(g.ps[0]),'REBIRTH_HOVER');return g};
let done=0;const test=(name,fn)=>{try{fn();done++}catch(e){e.message=name+' : '+e.message;throw e}};

test('01-03 vies : une seule perdue, dernière vie, élimination définitive',()=>{
 for(const how of ['left','right','top','bottom']){
  const g=duel();for(const lives of [2,1]){ko(g,0,how);assert.equal(g.ps[0].lives,lives);assert(g.ps[0].reborn);run(g,steps()+feel.hoverMax+300);assert.equal(g.ps[0].lives,lives,'double perte');assert.equal(L.respawnState(g.ps[0]),'ALIVE')}
  ko(g,0,how);assert.equal(g.winner,1);assert.equal(L.respawnState(g.ps[0]),'ELIMINATED');assert(!g.ps[0].reborn);run(g,50);assert(!g.ps[0].reborn);
 }
});
test('étapes dans l’ordre, à durée fixe, avec un seul signal chacune',()=>{
 const g=duel();ko(g,0);const seen=[],cues=[g.events.find(e=>e.type==='rebirth').key];
 for(let k=0;k<steps()+feel.hoverMax+130;k++){const s=L.respawnState(g.ps[0]);if(seen.at(-1)?.[0]!==s)seen.push([s,0]);seen.at(-1)[1]++;g.tick([none,none]);cues.push(...g.events.filter(e=>e.type==='rebirth').map(e=>e.key))}
 assert.deepEqual(seen.map(s=>s[0]),['DISINTEGRATION','SPARK_FORMATION','BODY_RECONSTRUCTION','REBIRTH_HOVER','REBIRTH_RELEASE','RESPAWN_PROTECTION','ALIVE']);
 assert.deepEqual(seen.slice(0,3).map(s=>s[1]),[feel.breakTime,feel.orbTime,feel.buildTime]);assert.deepEqual(cues,['break','form','build','ready','release','end']);
});
test('04, 19 au-dessus du sol sur chaque arène et chaque taille, hors de tout obstacle',()=>{
 L.maps.forEach((m,stage)=>{for(const size of [0,1,2,3])for(const i of [0,1]){
  const g=duel([0,1],stage,{size});ko(g,i);const p=g.ps[i],s=p.reborn,where=m.name+' taille '+size+' J'+(i+1);
  assert(floorsOf(g.map)[0][0]<s.l&&s.r<floorsOf(g.map)[0][1],where+' hors du sol');assert(p.y>=2.5&&p.y+2.1<g.map.blast.top-1,where+' hauteur '+p.y);
  assert(s.r-s.l<=2*g.map.edge*feel.hoverRange+.01,where+' zone trop large');
  for(const [l,r,h] of floorsOf(g.map))assert(r<s.l-.5||l>s.r+.5||h<p.y-.9||h>p.y+2.1,where+' dans une plateforme');
  for(const o of [...g.env.posts,...g.env.hoops])assert(o.x<s.l-.5||o.x>s.r+.5||o.y<p.y-.3||o.y>p.y+2.3,where+' dans un poteau');
  for(const w of g.env.walls)assert(w.x<s.l-.5||w.x>s.r+.5||w.top<p.y||w.bottom>p.y+2.1,where+' dans un mur');
  if(g.map.net)assert(i?s.l>.6:s.r<-.6,where+' passe le filet');
  // Aucune téléportation : le point de renaissance ne bouge plus, et la chute le reprend tel quel.
  const {x,y}=p;run(g,steps()+20);assert.equal(p.x,x);assert.equal(p.y,y);const {winner}=g;run(g,1,i?none:u(0,-1),i?u(0,-1):none);run(g,170,none,none);assert(winner===-1&&!p.reborn&&Math.abs(p.x-x)<1.2,where+' chute déviée');
  assert((p.ground||g.map.spring)&&p.y>-.1&&p.lives===2,where+' retombe hors du sol');
 }});
});
test('05 déplacement limité, progressif, sans sortir de la zone',()=>{
 const g=hover(),p=g.ps[0],s=p.reborn,speeds=[];let x=p.x;
 run(g,170,()=>{speeds.push(p.x-x);x=p.x;return u(1)});assert(p.reborn&&p.x===s.r&&Math.abs(s.r-g.map.edge*.4)<1e-9);assert(speeds[3]<feel.hoverSpeed&&Math.max(...speeds)<=feel.hoverSpeed+1e-9);
 assert.equal(p.y,p.reborn.fall?p.y:0);const h=hover(),q=h.ps[0];feel.hoverMove=0;run(h,40,u(1));feel.hoverMove=1;assert.equal(q.x,0,'réglage hoverMove');
});
test('06-10 invincibilité dégressive, durée exacte, puis vulnérable',()=>{
 for(const [wait,frames] of [[0,120],[30,110],[60,100],[90,90],[120,80],[150,70],[180,60]]){
  assert.equal(L.protectionFor(wait),frames);
  const g=hover(),p=g.ps[0];run(g,wait);run(g,1,wait<180?u(0,-1):none);assert(!p.reborn,'départ après '+wait);assert.equal(p.protect,frames);
  let n=0;while(p.inv){g.tick([none,none]);n++;assert(n<200,'protection sans fin')}assert.equal(n,frames);assert.equal(p.protectMax,0);
 }
 const g=hover();feel.outAuto=0;run(g,400);assert(g.ps[0].reborn);feel.outAuto=1;run(g,1);assert(!g.ps[0].reborn,'09 départ automatique');
});
const near=(g,p,q)=>Object.assign(q,{x:p.x-.8*q.face,y:p.y,vx:0,vy:0,ground:false,act:null,stun:0,buf:{},hitlag:0});
test('11-14 un coup traverse la reconstruction, la suspension et la protection, puis touche',()=>{
 for(const at of [5,40,80]){const g=duel([6,1]);ko(g,1);run(g,at);const q=g.ps[1],p=g.ps[0];for(let k=0;k<18;k++){Object.assign(p,{x:q.x-.8,y:q.y,vy:0,ground:false,face:1});g.tick([k?none:u(0,0,'light'),none]);assert(!p.act?.hit,'fenêtre consommée')}
  assert(q.reborn&&!q.hp&&!q.stun&&!g.events.some(e=>e.type==='hit'))}
 const hits=protect=>{const g=duel([6,1]);const p=g.ps[0],q=g.ps[1];Object.assign(p,{x:-.4,face:1});q.x=.5;if(protect)q.protect=q.protectMax=q.inv=60;run(g,20,k=>k?none:u(0,0,'light'));return q.hp};
 assert.equal(hits(true),0);assert(hits(false)>0);
});
test('11 projectiles, saisie et poussée ignorent la renaissance ; 15 saisie pendant la protection',()=>{
 for(const id of [0,2,8]){const g=duel([id,1]);ko(g,1);run(g,60);const p=g.ps[0],q=g.ps[1];Object.assign(p,{x:q.x-3,y:q.y,face:1});p.ball={x:q.x-.6,y:q.y+1.1,vx:.2,vy:0,age:0,bounces:0,hit:false,returning:false,level:1};run(g,4);assert(!q.hp&&!q.stun&&!p.ball?.hit,roster[id].name)}
 for(const state of ['reborn','protect']){const g=duel([1,0]);const p=g.ps[0],q=g.ps[1];if(state==='protect')Object.assign(q,{x:.6,protect:90,protectMax:90,inv:90}),p.x=0;else{ko(g,1);run(g,70)}
  const v=g.ps[1];run(g,30,k=>{if(state==='reborn')Object.assign(p,{x:v.x-.6,y:v.y,ground:true,vy:0});p.face=1;return k?none:u(0,0,'grab')});assert(!v.held&&!p.hold,state)}
 const g=duel([3,1]);ko(g,1);run(g,70);const p=g.ps[0],q=g.ps[1],x=q.x;Object.assign(p,{x:x-.2,y:q.y,vy:0,ground:false});g.tick([none,none]);assert(q.x===x&&Math.abs(p.x-x+.2)<.05,'corps repoussé');
});
test('12 départs : bas, saut, attaque, spécial, esquive ; rien ne part tout seul',()=>{
 for(const {id,name} of roster){
  const go=input=>{const g=hover([id,1]),p=g.ps[0];run(g,20);g.tick([input,none]);return [p,g]};
  let [p]=go(u(1));assert(p.reborn,name+' : le stick de côté ne libère pas');
  [p]=go(u(0,-1));assert(!p.reborn&&!p.act&&p.vy<=0&&p.jumps===1&&!p.upUsed,name+' bas');
  [p]=go(u(0,0,'jump'));assert(!p.reborn&&p.vy>0&&p.vy<L.bodies[id].double&&p.jumps===1,name+' saut');
  [p]=go(u(0,0,'light'));assert.equal(p.act?.key,'air',name+' 16 attaque');assert(p.protect>90&&p.inv===p.protect,name+' protégé en attaquant');
  [p]=go(u(0,0,'special'));assert(p.act?.key==='special'&&!p.upUsed,name+' spécial');[p]=go(u(0,1,'special'));assert(p.act?.key==='specialU'&&p.upUsed,name+' spécial haut');
  [p]=go(u(0,0,'guard'));assert(p.act?.key==='dodge',name+' esquive');
 }
 // Tenu depuis avant la chute, ou pressé pendant la reconstruction : rien ne part.
 for(const k of ['light','jump','special','guard']){const g=duel(),p0=g.ps[0];run(g,3,u(0,0,k));p0.act=null;p0.y=g.map.blast.bottom-.1;g.tick([u(0,0,k),none]);run(g,steps()+30,u(0,0,k));assert(g.ps[0].reborn,k+' tenu')}
 {const g=duel();g.ps[0].y=-99;g.tick([u(0,-1),none]);run(g,steps()+30,u(0,-1));assert(g.ps[0].reborn,'bas tenu')}
 {const g=duel();ko(g,0);run(g,60,none);run(g,10,u(0,0,'light'));run(g,60);assert(g.ps[0].reborn,'mémoire non vidée')}
 for(const [key,k] of [['outJump','jump'],['outAttack','light'],['outSpecial','special']]){feel[key]=0;const g=hover();run(g,3,j=>j?none:u(0,0,k));feel[key]=1;assert(g.ps[0].reborn&&!g.ps[0].act,key)}
 feel.protectDrop=1;{const g=hover(),p=g.ps[0];run(g,1,u(0,0,'light'));run(g,2);assert(!p.inv&&!p.protect,'protectDrop')}feel.protectDrop=0;
});
test('08 état neuf : ni vitesse, ni étourdissement, ni attaque, ni effet subi',()=>{
 const g=duel(),p=g.ps[0];Object.assign(p,{hp:140,stun:50,flung:2,vx:-2,vy:.3,rx:-1,upUsed:true,jumps:0,mark:200,seals:2,meter:80,tumble:true});ko(g,0,'left');const r=g.ps[0];
 assert(!r.hp&&!r.stun&&!r.flung&&!r.vx&&!r.rx&&!r.upUsed&&r.jumps===1&&!r.mark&&!r.act&&!r.tumble&&r.meter===40);
});
test('18 deux renaissances à la fois : côte à côte, chacune son chrono',()=>{
 for(let stage=0;stage<L.maps.length;stage++){const g=duel([0,1],stage);for(const p of g.ps)p.y=g.map.blast.bottom-.1;g.tick([none,none]);const [a,b]=g.ps;assert(a.reborn&&b.reborn&&b.x-a.x>1.4,L.maps[stage].name+' superposés');run(g,steps());run(g,1,u(0,-1));assert(!a.reborn&&b.reborn);run(g,60);assert(a.protect<62&&b.reborn)}
 const g=duel();ko(g,0);run(g,30);ko(g,1);assert(Math.abs(g.ps[0].x-g.ps[1].x)>1.4,'décalées dans le temps');
});
test('21 objectifs : but et panier font renaître, sans déplacer le marqueur ; aux points, retour rapide',()=>{
 for(const [stage,x,y] of [[3,15,2]]){const g=duel([0,1],stage),q=g.ps[1];Object.assign(q,{x:12,y:1.5,ground:false,vx:.9,stun:60,flung:1,rx:.9,launchedBy:0});let n=0;while(!g.ps[1].reborn&&n++<200)g.tick([none,none]);assert(g.ps[1].reborn&&g.ps[1].lives===2,'but');assert.equal(g.ps[0].x,-4,'marqueur déplacé')}
 const g=duel([0,1],3,{win:1});ko(g,1);assert(!g.ps[1].reborn&&g.ps[1].inv===105&&g.ps[1].lives===3);
 for(const stage of [3,4,7,8]){const g=duel([0,1],stage,{sport:1,win:1});ko(g,0);run(g,60);assert(g.ps.every(p=>!p.reborn),'match')}
});
test('22 interruption : nouvelle manche, mort subite, fin au temps',()=>{
 for(const at of [5,40,80,150]){const g=duel();ko(g,0);run(g,at);g.reset();assert(g.ps.every(p=>L.respawnState(p)==='ALIVE'&&!p.inv));run(g,30,u(1));assert(g.ps[0].x>-4,'contrôles rendus')}
 const g=duel([0,1],2,{minutes:1});ko(g,0);g.time=2;run(g,3);assert.equal(g.winner,1);
});
test('entraînement : le mannequin repart seul, sans perdre de vie',()=>{const g=new Duel([0,1],2,2);g.percent=60;ko(g,1);run(g,steps()+2);assert(!g.ps[1].reborn&&g.ps[1].hp===60&&g.ps[1].lives===3)});
test('21 ordinateur : il sort de la suspension, respecte une cible intouchable et ne reste pas dessous',()=>{
 for(const level of [0,1,2]){
  let out=0,swings=0,under=0,n=0;
  for(const {id} of roster){const g=new Duel([id,(id+4)%9],2,1,level,{minutes:0,seed:id+3});ko(g,1);let k=0;while(g.ps[1].reborn&&k++<320)g.tick([none]);out+=k-steps();
   const h=new Duel([(id+4)%9,id],2,1,level,{minutes:0,seed:id+3});ko(h,0);const q=h.ps[1];run(h,steps()-40,none,null);for(let j=0;j<60;j++){const was=q.act;h.tick([none]);swings+=!was&&q.act&&q.act.key!=='dodge'?1:0;under+=Math.abs(q.x-h.ps[0].x)<1;n++}}
  assert(out/9<181&&(!level||out/9<=125),'niveau '+level+' attend '+out/9);assert.equal(swings,0,'niveau '+level+' frappe dans le vide');assert(under/n<.15,'niveau '+level+' reste dessous '+under/n);
 }
});
test('Zoom de KO, relecture, copie du duel et préréglage ORIGINAL',()=>{
 const g=hover();const tape=new L.InstantReplay();tape.record(g);const shot=tape.at(0).ps[0].reborn,wait=shot.wait;run(g,10);tape.record(g);assert.equal(shot.wait,wait,'relecture partagée');assert(L.predictKO(g,1).level==='improbable'&&g.ps[0].reborn);
 L.setFeel('original');const o=duel();ko(o,0);assert(!o.ps[0].reborn&&o.ps[0].inv===105);L.setFeel('ultimate');
});
console.log('Spark Rebirth OK • '+done+' groupes, '+L.maps.length+' arènes, '+roster.length+' athlètes');
