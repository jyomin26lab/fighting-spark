const fs=require('node:fs'),assert=require('node:assert/strict');
const {Duel,books,active,player,roster,cpu,superFreeze,feel}=new Function(['moves','silhouettes-data','collisions','chutes','renaissance','duel',...require('./ia-fichiers.cjs')].map(x=>fs.readFileSync(__dirname+'/../'+x+'.js','utf8')).join('\n')+';return {Duel,books,active,player,roster,cpu,superFreeze,feel}')()
const u=(x=0,y=0,key)=>({x,y,[key]:true});
function opening(hp,miss=false,debug=false,dodge=true){
 // Scénario mesuré sur l'ancienne arène : taille SMALL (limites ±15). L'esquive part avant que le ballon n'atteigne la main avant d'Aya.
 const g=new Duel([0,1],0,0,1,{size:0}),[a,b]=g.ps;
 Object.assign(a,{face:-1,x:1.75,hp,lives:1});Object.assign(b,{face:1,x:-2.04});
 let bounce=false,grip=false,min=0;
 for(let i=0;i<130&&g.winner<0;i++){
  g.tick([!i?u(0,0,'special'):i>books[0].special.prep+5&&a.x>(miss?1.5:-1.1)?u(-1):u(),i===books[0].special.prep+8&&dodge?u(0,-1,'guard'):i===54?u(0,0,'special'):u()]);
  if(debug&&!(i%4))console.log(i,a.x.toFixed(2),a.y.toFixed(2),a.anim,b.anim,a.ball?.x,a.hp,b.hp);
  min=Math.min(min,a.x);bounce ||= g.events.some(e=>e.type==='bounce');grip ||= !!b.hold;
  if(g.winner!==-1)assert(a.x<g.map.blast.left);
 }
 assert(bounce);if(!dodge){assert.equal(b.hp,8);return}assert.equal(b.hp,0);assert.equal(grip,!miss);return {min,win:g.winner,hp:a.hp};
}
opening(10,false,false,false);
const low=opening(10),high=opening(126),miss=opening(126,true);
console.log({low,high,miss});assert.equal(high.win,1);assert.equal(low.win,-1);assert.equal(miss.win,-1);
for(const {id} of roster)for(const side of [-1,1]){
 const g=new Duel([id,1],0,0),p=g.ps[0];
 Object.assign(p,{x:10*side,y:-2,ground:false,jumps:0,face:-side});
 g.tick([u(-side*.65,1,'special')]);assert(p.upUsed);
 for(let i=0;i<84;i++)g.tick([u(i<39?-side:0)]);
 assert(!p.upUsed&&p.ground&&p.lives===3)
}
console.log('Retours OK')
// Défi du pivot : du début à la fin du repère jaune (12 à 26, screens.js), l'esquive passe et le pivot sort Naël. À revoir si Aya, Naël ou le ballon changent.
{const depart=+/ps\[0\],\{x:(-[\d.]+),face:1/.exec(fs.readFileSync(__dirname+'/../main.js','utf8'))[1];
 for(let esquive=12;esquive<=26;esquive++){
  const g=new Duel([1,0],0,2),[aya,nael]=g.ps;Object.assign(aya,{x:depart,face:1});Object.assign(nael,{x:1.75,hp:126,face:-1});let gagne=false;
  for(let i=0;i<152&&!gagne;i++){g.tick([i===esquive?u(0,-1,'guard'):i===esquive+28?u(0,0,'special'):u(),{...u(i>books[0].special.prep+5&&nael.x>-1.1?-1:0),special:i===0}]);gagne=g.events.some(e=>e.type==='ko'&&e.i===1)}
  assert(gagne&&aya.hp===0,'défi du pivot, esquive au pas '+esquive)}
 console.log('Défi du pivot OK')}
function pair(id,distance=1.15){
 const g=new Duel([id,id],0,0),[a,b]=g.ps;
 a.x=-.5;b.x=a.x+distance;return [g,a,b]
}
function advance(g,n,ia=()=>u(),ib=()=>u()){
 for(let j=0;j<n;j++)g.tick([ia(j),ib(j)])
}
for(const {id} of roster){
 for(const [x,y,k] of [[0,0,'special'],[1,0,'specialF'],[0,1,'specialU'],[0,-1,'specialD']]){
  const [g,a,b]=pair(id);
  g.tick([u(x,y,'special')]);assert.equal(a.act.key,k);advance(g,65);
  if(id===9&&k==='specialU')assert.equal(b.hp,0,'le Saut de Brume ne frappe pas');
  else if(k!=='specialD')assert(b.hp>0,'contact '+id+' '+k);
  else if(id===1){
   const [f,c,d]=pair(id);f.tick([u(0,-1,'special'),u(0,0,'light')]);advance(f,8);assert(d.hp>0&&c.hp===0);
  }else if(id===4||id===5){
   const [f,c]=pair(id);f.tick([u(0,-1,'special')]);advance(f,9);f.tick([u(0,0,'special')]);assert.equal(c.act.key,'follow');
  }
 }
 for(const y of [0,1,-1]){
  const dmg=[];
  for(const n of [0,32,60]){
   const [g,p,q]=pair(id,.85),m=books[id][y?y>0?'heavyU':'heavyD':'heavy'];
   // La charge commence à la pose de charge, pas au premier pas.
   advance(g,Math.round(m.prep*feel.chargeAt)+n,()=>u(0,y,'heavy'));assert.equal(p.act.charge,n);
   advance(g,45);dmg.push(q.hp)
  }
  assert(dmg[0]>0&&dmg[0]<dmg[1]&&dmg[1]<dmg[2],id+' '+y+' '+dmg);
 }
 for(const dodge of [false,true]){
  const [g,p,q]=pair(id,1.15);p.meter=100;
  const start=books[id].ult.prep+superFreeze;
  advance(g,70+superFreeze,i=>!i?u(0,0,'ult'):u(),i=>dodge&&i===start-3?u(1,0,'guard'):u());
  assert.equal(q.hp>0,!dodge,'ult '+id+' dodge '+dodge+' '+q.hp);
  assert.equal(p.meter,0);
 }
 {
  const [g,p]=pair(id,7);g.map={...g.map,shelves:[]};g.tick([u(0,1,'special')]);advance(g,40);while(p.act)g.tick([u()]);
  assert(p.upUsed&&!p.ground);g.tick([u(0,1,'special')]);assert(!p.act);
 }
 console.log(roster[id].name,'spéciaux, charges, ultime, retour limité OK')
}
for(const id of [0,2]){
 const [g,p,q]=pair(id,8);
 g.tick([u(0,0,'special'),u(0,0,'special')]);advance(g,16);assert(p.ball&&q.ball&&p.ball!==q.ball);
 g.tick([u(0,0,'special'),u(0,0,'special')]);assert(p.ball.returning&&q.ball.returning);
 advance(g,20);assert(!p.ball&&!q.ball&&!p.hp&&!q.hp);
}
for(const [x,y] of [[0,1],[0,-1],[1,0],[-1,0]]){
 const [g,p,q]=pair(1);g.tick([u(0,0,'grab'),u(0,0,'guard')]);advance(g,17,()=>u(x,y),()=>u(0,0,'guard'));
 assert(q.hp>0&&q.last.startsWith('move.throw_'));if(x)assert.equal(Math.sign(q.vx),x);
}
{
 const [g,p,q]=pair(1);g.time=1;g.tick();assert(g.sudden&&g.ps.every(p=>p.lives===1&&p.hp===120));
 const r=g.ps[0];r.hp=150;r.x=g.map.blast.left;g.tick();assert.equal(g.winner,-1);r.x=g.map.blast.left-.01;g.tick();assert.equal(g.winner,1);
}
{
 const [g,p]=pair(0);p.meter=90;p.y=g.map.blast.bottom-.1;g.tick();const q=g.ps[0];
 assert(q.hp===0&&q.lives===2&&q.inv&&q.meter===45);
 g.tick([u(0,0,'light')]);assert(q.reborn&&q.inv&&!q.act) // la suite : renaissance.cjs
}
for(const {id} of roster){
 const g=new Duel([id,(id+1)%roster.length],id%2,0,id%3);
 while(g.winner<0&&g.frame<21000){
  const before=[...g.ps];g.tick(g.ps.map((p,i)=>cpu(g,p,g.ps[1-i])));
  for(const e of g.events)if(e.type==='ko')assert(before[e.i].hp>0, "Sortie du CPU sans dégâts");
  assert(g.ps.every(p=>Number.isFinite(p.x+p.y+p.hp)&&p.meter<=100));
 }
 assert(g.winner>=0);console.log('CPU',g.ids,g.frame,g.winner,g.tech)
}
// Contrôles de mouvement et d'états transitoires.
for(const stage of [0,1])for(const side of [-1,1]){
 const g=new Duel([0,1],stage,0),p=g.ps[0];
 Object.assign(p,{x:side*(g.map.edge+.25),y:-1,ground:false});
 g.tick();assert(p.ledge&&p.inv);g.tick([u(-side)]);assert(p.ground&&!p.ledge);
 p.ledgeLock=0;Object.assign(p,{x:side*(g.map.edge+.25),y:-1,ground:false});
 g.tick();assert(p.ledge&&!p.inv);
 for(const [l,r,y] of g.map.shelves){
  const sim=new Duel([0,1],stage,0),a=sim.ps[0];a.x=(l+r)/2;
  advance(sim,55,()=>u(0,0,'jump'));assert.equal(a.y,y);
  sim.tick([u(0,-1)]);assert(a.y<y&&!a.ground);
 }
}
{
 const [g,a]=pair(0,7);advance(g,14,i=>i===0?u(0,0,'special'):u());assert(a.ball);
 advance(g,30,()=>u(a.ball?1:0));assert(a.bonus&&!a.ball);
 a.x=-2;a.y=3;a.ground=false;a.vy=.35;g.tick([u(1,0,'special')]);assert.equal(a.cross,1);
 advance(g,32);g.tick([u(-1,0,'special')]);assert(!a.bonus&&a.cross===2);
}
{
 const [g,p,q]=pair(2,7);
 advance(g,30,()=>u(0,0,'special'));advance(g,16);
 assert(p.ball&&p.ball.level===1);
 Object.assign(p,{x:p.ball.x,y:p.ball.y-.4,ground:false,vy:.1});
 g.tick([u(1,0,'light')]);advance(g,10,()=>u(1));assert.equal(p.ball.level,2);
}
{
 const [g,p,q]=pair(3);g.tick([u(0,0,'special'),u(0,0,'light')]);advance(g,5);
 assert(p.act.armored&&p.hp>0&&!p.stun);
}
{
 const [g,p,q]=pair(4);advance(g,145,()=>u(0,0,'guard'));assert(p.stun&&!p.guard);
}
{
 const [g,p,q]=pair(1);g.tick([u(0,0,'light')]);advance(g,4);
 assert.equal(p.meter,3);assert.equal(q.meter,1.5);assert(g.stop>0);
}
console.log('Rebords, plateformes, seconde impulsion, reprise, armure, garde, jauges OK')

// Régressions du deuxième passage
for(const f of roster)for(const stage of [0,1]){
 const g=new Duel([f.id,1],stage,0);
 const [l,r,y]=g.map.shelves.at(-1),p=g.ps[0];
 Object.assign(p,{x:(l+r)/2,y});
 advance(g,170,i=>i===22?u():u(0,0,'jump'));
 assert.equal(p.lives,3,f.name+' double saut volontaire');
 assert(p.ground);
 const h=new Duel([f.id,1],stage,0);h.ps[0].lives=1;
 Object.assign(h.ps[0],{y:h.map.blast.top-.1,vy:.15,stun:15});h.tick();
 assert.equal(h.exit.side,'top');
}
for(const offset of [0,1]){
 for(const key of ['light','grab']){
  const [g,a,b]=pair(1,1);advance(g,offset);
  g.tick([u(0,0,key),u(0,0,key)]);advance(g,6);
  // Deux jabs simultanés se choquent : aucun dégât, aucun étourdissement, les deux reculent. Deux saisies se rompent.
  assert(!a.hold&&!b.hold&&a.vx<0&&b.vx>0&&(key==='light'?!a.stun&&!b.stun&&a.lag&&b.lag:a.stun&&b.stun));
  assert.equal(a.hp,0);
  assert.equal(a.hp,b.hp);
 }
}
{
 const [g,p]=pair(1,9);
 g.tick([u(0,0,'light')]);advance(g,80);
 g.tick([u(0,0,'light')]);advance(g,13);g.tick([u(0,0,'light')]);
 assert.equal(p.act.key,'jab2');
 Object.assign(p,{act:null,x:9.19,ground:false,y:-1});g.tick();
 g.tick([u(-.71)]);assert(p.ground);advance(g,40);
 Object.assign(p,{x:9.19,ground:false,y:-1});g.tick();assert(p.ledge&&p.inv);
}
{
 const g=new Duel([0,2],0,0,1,{stocks:5,minutes:0});advance(g,18050);
 assert(g.winner<0&&!g.sudden&&g.ps[0].lives===5);
 const h=new Duel([2,4],0,0,1,{stocks:1,minutes:2});h.ps[1].hp=30;
 advance(h,7200);assert(h.winner===0&&h.time===0);
}
console.log('Plafond, contacts simultanés, enchaînement, stick, réarmement et règles OK')

// Une mécanique par athlète, contrôlée par ses effets sur le duel.
{
 // Naël : la foudre tombe au point d'arrivée, le crossover fige sans éjecter.
 const [g,p,q]=pair(0,5);advance(g,15,i=>i?u():u(0,0,'special'));
 q.x=p.ball.x+.3;q.y=0;p.ball.hit=true;g.tick([u(0,-1,'special')]);advance(g,6);
 assert(q.hp>=8&&Math.abs(p.x-q.x)<3&&!p.ball,'relais foudroyant');
 const [h,a,b]=pair(0);h.tick([u(1,0,'special')]);advance(h,12);
 assert(b.stun>20&&Math.abs(b.vx)<.05&&b.ground&&b.face===1,'casse-chevilles');
}
{
 // Aya : garde, esquive et contre chargent le courant. La projection le dépense.
 const throwDamage=flow=>{const [g,p,q]=pair(1);p.flow=flow;g.tick([u(0,0,'special')]);advance(g,30);assert.equal(p.flow,0);return q.hp};
 assert.equal(throwDamage(3)-throwDamage(0),9);
 const [g,p,q]=pair(1);advance(g,12,()=>u(0,0,'guard'),i=>i===2?u(0,0,'light'):u());assert.equal(p.flow,1);
 const [h,a,b]=pair(1);h.tick([u(0,-1,'guard'),u(0,0,'light')]);advance(h,8);assert(a.flow===1&&!a.hp,'esquive');
 const [k,c,d]=pair(1,4);k.tick([u(1,0,'special')]);advance(k,36);
 assert(d.hp>0&&d.x-c.x<2.2&&d.x>c.x,'contre-courant '+(d.x-c.x));
}
{
 // Téo, d'après sa fiche : chaque reprise monte le ballon d'un cran, trois au plus.
 const [g,p,q]=pair(2,9);g.tick([u(0,0,'special')]);advance(g,12);const b=p.ball;assert(b,'tir');
 for(const level of [2,3,3]){b.struck=null;g.volley(p,.1,.1);assert.equal(b.level,level)}
 const damage=l=>{const [g,p,q]=pair(2,3);p.ball={x:q.x-.6,y:1.1,vx:.3,vy:0,age:0,bounces:0,spin:0,level:l};advance(g,4);return q.hp};
 assert(damage(1)<damage(2)&&damage(2)<damage(3));
 // 14 Maître de l'effet : le stick choisit la trajectoire. Puis le ballon libre roule et revient.
 const shot=(x,y)=>{const [g,p,q]=pair(2,14);q.inv=999;g.tick([u(0,0,'special')]);const ys=[];let effect,roll=false,back=false;
  for(let i=0;i<150;i++){g.tick([u(x,y)]);const b=p.ball;if(!b)continue;effect??=b.effect;if(i<45&&!b.bounces)ys.push(b.y);roll||=!!b.rolling;back||=roll&&b.returning}
  const rise=Math.max(...ys)-ys[0],dip=ys[0]-Math.min(...ys),turns=ys.slice(2).filter((y,i)=>(y-ys[i+1])*(ys[i+1]-ys[i])<0).length;return {effect,rise,dip,turns,roll,back}};
 const normal=shot(0,0),curve=shot(0,1),trivela=shot(0,-1),knuckle=shot(-1,0);
 assert(normal.effect==='normal'&&curve.effect==='curve'&&trivela.effect==='trivela'&&knuckle.effect==='knuckle');
 assert(normal.rise<.3&&curve.rise>1.2&&trivela.dip>.03&&trivela.rise>.5&&knuckle.turns>=2,'effets '+JSON.stringify([normal,curve,trivela,knuckle]));
 assert(normal.roll&&normal.back,'ballon libre puis rappel');
 // 17 Contrôle parfait : le coup reçu est renvoyé, renforcé de la moitié de sa force.
 const [c,a1,b1]=pair(2);c.tick([u(0,-1,'special'),u()]);advance(c,24,()=>u(),i=>i===1?u(0,0,'light'):u());
 assert.equal(a1.hp,0);assert.equal(b1.hp,books[2].specialD.damage+2);
 // 15 Ruée elastico : quatre touches en avançant.
 const [e,a2]=pair(2,1.6);e.tick([u(1,0,'special'),u()]);let got=0;for(let i=0;i<40;i++){e.tick([u(),u()]);got=Math.max(got,a2.act?.got?.length||0)}
 assert.equal(got,4,'elastico');
 // 16 Arc-en-ciel : deux impulsions (la seconde sur le ballon), assez pour revenir de loin.
 const [r,a3]=pair(2,9);r.tick([u(0,1,'special')]);let top=0,steps=0;for(let i=0;i<40;i++){r.tick([u()]);top=Math.max(top,a3.y);steps+=r.events.filter(f=>f.type==='bounce'&&f.i===a3.i&&f.key==='specialU').length}
 assert(top>5&&steps===1,'arc-en-ciel '+top+' '+steps);
 // 13 Retourné météore : le pied envoie vers le bas, le reste du corps vers le haut.
 // Cible à 30 % : à 0 %, un coup mou contre un adversaire au sol le fait chanceler sans le soulever.
 const meteor=y=>{const [m,a,b]=pair(2,.3);b.hp=30;Object.assign(a,{y,ground:false,jumps:0});m.tick([u(0,-1,'light'),u()]);for(let i=0;i<14&&!b.stun;i++)m.tick([u(),u()]);return b.vy};
 assert(meteor(2.9)<0&&meteor(1.2)>0,'météore '+meteor(2.9)+' '+meteor(1.2));
 // 21 Rebond au sol : la cible rebondit et ne peut pas se rattraper.
 const [d,a4,b4]=pair(2,1);d.tick([u(0,0,'grab'),u()]);let down=false,up=false;
 for(let i=0;i<60;i++){d.tick([u(0,i>4?-1:0),u(0,0,i%2?'guard':undefined)]);down||=b4.vy<-.1;up||=down&&b4.vy>.05&&b4.stun>0}
 assert(down&&up,'rebond au sol');
}
{
 // Malo : la course amasse les rochers, un rocher annule un recul, la faille les dépense.
 const [g,p]=pair(3,9);p.x=-8;advance(g,92,()=>u(1));assert.equal(p.rocks,2);
 const [h,a,b]=pair(3);a.rocks=1;h.tick([u(),u(0,0,'light')]);advance(h,5);
 assert(a.hp>0&&!a.stun&&a.rocks===0,'rocher');
 const [k,c,d]=pair(3);k.tick([u(0,0,'special')]);advance(k,3,()=>u(0,0,'special'));
 k.tick([u(0,0,'special'),u(0,0,'light')]);advance(k,8,()=>u(0,0,'special'));assert(c.rocks===1&&c.act.charging);
 const [m,e,f]=pair(3,4.4);e.rocks=3;m.tick([u(0,-1,'special')]);advance(m,48);assert(f.hp>=19&&!e.rocks,'grande faille');
 const [n,w]=pair(3,8);n.tick([u(0,1,'special')]);advance(n,14);assert(w.y>2);
 n.tick([u(0,0,'special')]);assert.equal(w.act.key,'follow');let quake=false;
 advance(n,20);quake=!!w.quake||w.ground;assert(quake&&w.y===0,'météore');
}
{
 // Yara : quatre maillons différents, jamais deux fois le même.
 const [g,p,q]=pair(4);const hits=[];p.act=null;
 const order=['specialF','special','specialU'],keys={specialF:[1,0],special:[0,0],specialU:[0,1]};
 g.tick([u(1,0,'special')]);
 for(const key of order.slice(1)){
  for(let i=0;i<20&&!p.rhythm;i++)g.tick();assert(p.rhythm,'fenêtre '+key);
  q.x=p.x+p.face*.9;q.y=p.y;
  g.tick([u(...keys[p.beatKey],'special')]);assert.notEqual(p.act?.links?.length,p.beatLinks.length+1,'répétition');
  p.prev={};while(g.stop)g.tick();p.rhythm=15;
  g.tick([u(...keys[key],'special')]);while(g.stop)g.tick();assert.equal(p.act.key,key);
 }
 assert.equal(p.act.links.length,2);
 const [h,a,b]=pair(4);h.tick([u(0,1,'special')]);advance(h,40);assert.equal(h.stats[0].hits,3,'vrille');
}
{
 // Lin : sceaux cumulés, rupture croissante, substitution derrière l'attaquant.
 const burst=n=>{const [g,p,q]=pair(5);q.mark=n?200:0;q.seals=n;g.tick([u(1,0,'special')]);advance(g,24);assert.equal(q.seals,0);return q.hp};
 assert.deepEqual([1,2,3].map(n=>burst(n)-burst(0)),[8,14,20]);
 const [g,p,q]=pair(5);g.tick([u(0,-1,'special'),u(0,0,'light')]);advance(g,4);
 assert(!p.hp&&p.x>q.x&&q.stun&&q.seals===1,'substitution');
 const [h,a,b]=pair(5,3.2);h.tick([u(1,0,'special')]);advance(h,14);assert(b.hp>0,'percée');
}
{
 // Arun : le souffle du tigre touche à distance, frappe plus fort chargé, et éveille une paire de bras (deux à pleine charge).
 const breath=hold=>{const [g,p,q]=pair(6,3.5);advance(g,110,i=>i<=hold?u(0,0,'special'):u());return [q.hp,p.arms]};
 const [tap,one]=breath(0),[full,two]=breath(80);
 assert(tap>0&&one===1&&full>tap&&two===2,'souffle '+[tap,one,full,two]);
 // Garde de fer : le coup reçu est bloqué, le teep riposte et dépense les bras. Sans attaque, rien ne part.
 const counter=(arms,attack=true)=>{const [g,p,q]=pair(6,1.3);p.arms=arms;advance(g,40,i=>i?u():u(0,-1,'special'),i=>attack&&i===2?u(0,0,'light'):u());return [q.hp,p.hp,p.arms]};
 assert.equal(counter(3)[0]-counter(0)[0],12);assert.equal(counter(0)[1],0,'coup bloqué');assert.equal(counter(2)[2],0);
 assert.deepEqual(counter(2,false),[0,0,2],'sans attaque, les bras restent');
 // Le teep de riposte repousse presque autant à 0 % qu'à 150 %.
 const push=hp=>{const [g,p,q]=pair(6,1.3);q.hp=hp;let v=0;advance(g,30,i=>{v=Math.max(v,q.vx);return i?u():u(0,-1,'special')},i=>i===2?u(0,0,'light'):u());return v};
 assert(push(0)>0&&push(150)/push(0)<1.25,'teep '+push(0)+' '+push(150));
 // Le genou du tigre décolle du sol.
 {const [f,arun]=pair(6,3);let top=0;advance(f,30,i=>{top=Math.max(top,arun.y);return i?u():u(0,1,'heavy')});assert(top>.5,'genou du tigre '+top)}
 // L'envol qui touche rend le double saut. Le genou volant passe au-dessus d'un balayage.
 const [h,a]=pair(6,.9);a.jumps=0;h.tick([u(0,1,'special')]);advance(h,12);assert.equal(a.jumps,1);
 const sweep=jump=>{const [f,arun,lin]=pair(6,1.5);
  advance(f,30,i=>i===0&&jump?u(1,0,'special'):u(),i=>i===6?u(0,-1,'light'):u());return [arun.hp,lin.hp>0]};
 assert(sweep(false)[0]>0);assert.deepEqual(sweep(true),[0,true],'genou par-dessus un balayage');
}
{
 // Mako : l'apnée. Chaque bulle d'air dépensée sous le sol ajoute 4 dégâts au geyser.
 const dive=(hold,foe=()=>u(),x=.3)=>{const [g,p,q]=pair(7,x);let deep=0,hurt=0;
  advance(g,150,i=>{deep+=!!p.deep;return i<hold?u(0,0,'special'):u()},i=>{hurt=Math.max(hurt,p.hp);return foe(i,p)});return {hp:q.hp,air:p.air,deep,hurt}};
 const base=books[7].follow.damage;
 assert.deepEqual([1,40,65,140].map(n=>dive(n).hp),[0,4,8,12].map(n=>base+n));
 assert(dive(1).deep>=8&&dive(140).deep<=80,'durée de plongée');
 // Sous le sol, un direct passe au-dessus d'elle et un fauchage l'atteint.
 const blow=y=>dive(60,(i,p)=>i===18?u(0,y,'light'):u(),.8).hurt;
 assert.equal(blow(0),0,'direct');assert(blow(-1)>0,'fauchage');
 // Elle ne sort jamais d'une plateforme en nageant. Au-dessus du vide, elle ne plonge pas.
 const [e,m]=pair(7,-6);m.x=8;advance(e,60,i=>u(i>8?1:0,0,'special'));assert(m.x<=9&&m.y>=0);
 const [v,o]=pair(7,-6);Object.assign(o,{x:9.8,y:3,ground:false});advance(v,8,()=>u(0,0,'special'));assert(!o.deep&&o.vy>-.4,'vide');
 // Le virage repart en arrière avec une bulle d'air, même sur une garde.
 for(const guard of [false,true]){
  const [g,p,q]=pair(7,1.6);p.air=1;p.breath=-999;advance(g,24,i=>i?u():u(1,0,'special'),()=>guard?u(0,0,'guard'):u());
  assert(p.vx<0&&p.x<1&&p.air===2,'virage '+guard);assert.equal(q.hp>0,!guard);
 }
 // Papillon : une brassée par bulle, pas une de plus.
 const climb=air=>{const [g,p]=pair(7,5);p.air=air;p.breath=-999;let top=0;advance(g,90,i=>{top=Math.max(top,p.y);return i?u(0,0,i%2?'special':0):u(0,1,'special')});return top};
 assert(climb(1)>climb(0)+1&&climb(3)>climb(1)+1,'brassées '+[0,1,3].map(climb));
 // La bulle enferme, la garde la perce, une frappe la crève, marteler libère plus vite.
 const bubble=foe=>{const [g,p,q]=pair(7,1.8);let n=0,float=0;advance(g,110,i=>i?u():u(0,-1,'special'),i=>{n+=!!q.bubbled;float=Math.max(float,q.y);return foe(i,q)});return [n,q.hp,float]};
 const still=bubble(()=>u());assert(still[0]>40&&still[1]===4&&still[2]>.5);
 assert(bubble((i,q)=>u(0,0,q.bubbled&&i%4<2?'light':0))[0]<still[0]*.7,'marteler');
 assert.deepEqual(bubble(()=>u(0,0,'guard')).slice(0,2),[0,0]);
 assert.deepEqual(bubble(i=>u(0,0,i===6?'light':0)).slice(0,2),[0,0],'bulle crevée');
 // Le requin frappe où l'ombre s'est figée : un pas de côté suffit.
 const shark=move=>{const [g,p,q]=pair(7,4);p.meter=100;advance(g,130,i=>i?u():u(0,0,'ult'),i=>move?u(1):u());return q.hp};
 assert.equal(shark(false),books[7].ult.damage);assert.equal(shark(true),0,'ombre figée');
}
{
 // Ewan : la portée du lob suit la charge, le drive gagne en force avec la distance.
 const drive=x=>{const [g,p,q]=pair(8,x);advance(g,60,i=>i?u():u(1,0,'special'));return q.hp};
 const ball=books[8].ball.damage;
 assert.equal(drive(3.5),ball);assert.equal(drive(6),ball+4);assert.equal(drive(1.6),books[8].specialF.damage);
 const fly=hold=>{const [g,p,q]=pair(8,-8);let far=0;advance(g,130,i=>{far=Math.max(far,p.ball?.x-p.x||0);return i<hold?u(0,0,'special'):u()});return far};
 assert(fly(30)>fly(10)+1,'charge du lob');
 // Le trou attire la cible, chaque balle l'agrandit, la troisième l'effondre.
 const [g,p,q]=pair(8,2.6);advance(g,40,i=>i?u():u(0,-1,'special'));assert(p.hole&&p.hole.n===1&&q.x-p.x<2.5,'attraction');
 const [h,a,b]=pair(8,8);const pots=[];
 for(let i=0;i<200;i++){h.tick([i===0?u(0,-1,'special'):[30,90,150].includes(i)?u(1,0,'special'):u(),u()]);for(const e of h.events)if(e.type==='pot')pots.push(e.power)}
 assert.deepEqual(pots,[1,2,3]);assert.equal(a.hole,null);
 // Planer ralentit la chute, une seule fois par envol.
 const air=hold=>{const [g,p]=pair(8,5);let n=0;advance(g,200,i=>{n+=!p.ground;return i?u(0,0,hold?'special':0):u(0,1,'special')});return n};
 assert(air(true)>air(false)+20,'planer');
}
console.log('Mécaniques propres aux neuf athlètes OK')
{
 // Parer un Direct laisse un léger avantage, parer un coup puissant permet de punir.
 const edge=key=>{
  const [g,p,q]=pair(0);let hit=0,free=0,done=0;
  advance(g,90,i=>i?u():u(0,0,key),()=>{if(!hit&&g.events.some(e=>e.type==='block'))hit=g.frame;if(hit&&!free&&!q.block)free=g.frame;if(hit&&!done&&!p.act)done=g.frame;return u(0,0,'guard')});
  assert(hit&&q.hp===0,'paré '+key);return done-free
 };
 const jab=edge('light'),heavy=edge('stick');
 assert(jab>0&&jab<=5,'Direct paré '+jab);assert(heavy>=12&&heavy<=22,'coup puissant paré '+heavy);
 // Un coup plongeant accélère toujours avec les dégâts.
 const dunk=hp=>{const [g,p,q]=pair(0);Object.assign(q,{y:5,ground:false,hp});g.hit(p,q,books[0].ult,1,0,false);g.stop=0;advance(g,1);return q.vy};
 assert(dunk(200)<dunk(150)&&dunk(150)<dunk(100)&&dunk(100)<-.6,'plongeon');
 // Aya projette derrière elle dans les deux sens, même avec une direction verticale.
 for(const side of [1,-1]){const [g,p,q]=pair(1,2.5*side);p.meter=100;p.face=side;advance(g,150,i=>i?u(0,1):u(0,0,'ult'));assert(q.hp>0&&(q.x-p.x)*side<0,'ultime d’Aya')}
}
console.log('Choc de garde, coups plongeants et sens des projections OK')
{
 // Atterrir coupe une attaque aérienne : frapper juste avant le sol rend la main plus tôt, jamais plus tard.
 const total=at=>{const [g,p,q]=pair(0,9);let from,n=0;advance(g,100,i=>{if(p.act)from??=i;if(from!==undefined&&(p.act||p.lag))n++;return {x:0,y:0,jump:i<15,light:i===at}});return n};
 const high=total(2),low=Math.min(...[30,34,38,42,46,50].map(total));assert(low<high-3,'réception '+[high,low]);
 for(let i=1;i<44;i++)assert(total(i)<=high,'réception plus longue que le coup '+i);
 // Étourdissement fini, la vitesse ne casse pas si la cible ne lutte pas.
 const fly=(x,y,hp=80)=>{const [g,p,q]=pair(0);q.hp=hp;q.y=4;q.ground=false;g.hit(p,q,books[0].heavy,1,0,false);const v=[];advance(g,60,()=>u(),()=>{v.push([q.vx,q.vy,q.stun,q.ground,q.flung]);return u(x,y)});return v};
 const air=fly(0,0).filter(([,,,ground,flung],i)=>i>9&&!ground&&flung);assert(air.some(([,,stun])=>!stun));
 // Sans lutte, le recul perd la même vitesse à chaque pas, jamais plus.
 // Le pas où l'étourdissement finit est à part : le moteur y change d'unité, sans changer d'allure (tests/ressenti.cjs).
 air.slice(1).forEach(([vx,,stun],i)=>assert(!stun&&air[i][2]||air[i][0]-vx<=.0021&&vx<=air[i][0],'pente du recul '+i));
 // Le stick tourne la trajectoire de 12° au plus, seulement à la fin de l'arrêt.
 const angle=v=>{const s=v.find(([x],i)=>i&&x!==v[0][0]&&x!==v[1][0])||v[9];return Math.atan2(s[1]+.018,s[0])*180/Math.PI};
 const still=angle(fly(0,0)),up=angle(fly(0,1)),down=angle(fly(0,-1));
 assert(up>still+6&&up<still+13&&down<still-6&&down>still-13,'influence '+[down,still,up]);
}
console.log('Réceptions, pente du recul et influence OK')
{
 // Les neuf remontées : position au bout de 18 à 20 pas, sans direction puis stick vers l'avant, l'arrière et le haut.
 const climb=(id,x=0,y=0,at=18,set)=>{const [g,p]=pair(id,20);p.x=0;set?.(g,p);g.tick([u(0,1,'special')]);advance(g,at,()=>u(x,y));return [p.x,p.y,p]};
 const spots=roster.map(({id})=>climb(id,0,0,20));
 spots.forEach(([x,y],i)=>spots.slice(0,i).forEach(([a,b],j)=>assert(Math.hypot(x-a,y-b)>.25,'remontées jumelles '+[j,i,x-a,y-b])));
 assert(spots[2][0]>1&&Math.abs(spots[3][0])<.01&&spots[6][1]>5,"Téo part vers l'avant, Arun monte presque à la verticale "+spots[2]);
 for(const {id} of roster)if(id!==3)assert(climb(id,-1)[0]<climb(id,1)[0]-1,'stick sans effet '+id);
 // Naël : le stick brise l'éclair. Lin : il choisit le point d'arrivée. Mako : il dirige chaque brassée.
 assert(climb(0,1)[0]>climb(0)[0]+2&&climb(0)[1]>climb(0,1)[1]+2);
 assert(climb(5,1,0,9)[0]>2.5&&climb(5,0,1,9)[1]>climb(5,1,0,9)[1]+1);
 const swim=x=>{const [g,p]=pair(7,20);p.x=0;g.tick([u(0,1,'special')]);advance(g,40,i=>({...u(i>16?x:0),special:i===17||i===30}));assert.equal(p.air,1);return p.x};
 assert(swim(1)>3&&swim(-1)<-3);
 // Au-dessus du vide, sans direction, chacun part vers le terrain, même dos tourné.
 for(const {id} of roster)for(const side of [-1,1]){
  const [x]=climb(id,0,0,12,(g,p)=>Object.assign(p,{x:11*side,y:-1,ground:false,face:side}));assert(x*side<=11.001,'fuite vers le vide '+id);
 }
 // Arun rebondit en arrière sur sa cible et garde un saut.
 const [g,p,q]=pair(6,1.6);let hit=0;advance(g,30,i=>u(0,i?0:1,i?'':'special'),()=>{if(q.hp&&!hit++)assert(p.jumps===1&&p.vx<0&&p.vy>.2);return u()});assert(hit);
 // Malo incline son météore.
 const dive=x=>{const [g,p]=pair(3,20);p.x=0;advance(g,60,i=>u(i>18?x:0,i?0:1,!i||i===18?'special':''));return p.x};
 assert(dive(1)>1.5&&dive(-1)<-1.5);
}
console.log('Neuf remontées distinctes OK')
// Ressenti : chaque coup porte sa famille et une intensité qui croît avec la menace de sortie.
{
 const feel=(key,hp,x=-.5)=>{const [g,a,b]=pair(0);a.x=x;b.x=x+1.15;b.hp=hp;for(let i=0;i<40;i++){g.tick([i?u():u(0,0,key),u()]);const e=g.events.find(e=>e.type==='hit');if(e)return e}};
 const jab=feel('light',0),soft=feel('heavy',0),edge=feel('heavy',150,new Duel([0,0],0,0).map.edge-2);
 assert.equal(jab.famille,'leger');assert.equal(soft.famille,'lourd');assert.equal(soft.danger,0);assert.equal(edge.danger,1);assert.equal(edge.famille,'critique');
 assert(jab.intensite<soft.intensite&&soft.intensite<edge.intensite&&edge.intensite<=1);
 console.log('Ressenti OK',[jab,soft,edge].map(e=>e.famille+' '+e.intensite.toFixed(2)).join(' · '))
}
// Gel : il suit l'intensité ; un coup qui va sortir retient la cible seule ; un projectile ne fige pas le lanceur.
{
 const edge=new Duel([0,0],0,0).map.edge-2;
 const touch=(id,key,hp,x,gap=1.15,y=0)=>{const [g,a,b]=pair(id);a.x=x;b.x=x+gap;b.hp=hp;for(let i=0;i<90;i++){g.tick([i?u():u(0,y,key),u()]);const e=g.events.find(e=>e.type==='hit');if(e)return {e,g,b,stop:g.stop,still:b.hitlag}}};
 const jab=touch(0,'light',0,-.5),soft=touch(0,'heavy',0,-.5),out=touch(0,'heavy',150,edge);
 assert(jab.e.gel<soft.e.gel&&soft.e.gel<out.e.gel&&out.e.gel<=18,[jab,soft,out].map(t=>t.e.gel)+'');
 assert.equal(jab.still,0);assert.equal(soft.still,0);assert.equal(out.still,3);
 // Pendant son gel propre, la cible ne bouge pas et son étourdissement ne coule pas.
 for(let i=0;i<out.stop;i++)out.g.tick([u(),u()]);
 const x=out.b.x,stun=out.b.stun;out.g.tick([u(),u()]);assert(out.b.x===x&&out.b.stun===stun);
 for(let i=0;i<4;i++)out.g.tick([u(),u()]);assert(out.b.x!==x&&out.b.stun<stun);
 let far=0;
 for(const {id} of roster)for(const [y,k] of [[0,'special'],[0,'specialF'],[-1,'specialD']]){
  const t=touch(id,k,0,-4,5,y);if(!t||t.stop)continue;far++;assert(t.still>=t.e.gel,id+k);
 }
 assert(far);console.log('Gel OK',[jab,soft,out].map(t=>t.e.gel+'+'+t.still).join(' · '),far,'coups à distance')
}
// Charge : +40 % de dégâts et +25 % de puissance au plus, pour qu'un coup chargé ne sorte pas à 0 %.
{
 const blow=charge=>{const [g,a,b]=pair(1);b.hp=50;g.hit(a,b,books[1].heavy,1,charge,false);return {d:b.hp-50,v:Math.hypot(b.vx,b.vy)}};
 const raw=blow(0),full=blow(60);
 assert.equal(full.d,Math.round(books[1].heavy.damage*1.4));assert(full.v/raw.v>1.25&&full.v/raw.v<1.35,full.v/raw.v+'');
 console.log('Charge OK',raw.d+'→'+full.d,'dégâts,',(full.v/raw.v).toFixed(2),'× vitesse')
}
// Plongée : même comportement à toute hauteur, rebond au sol, rattrapage dans sa fenêtre, annulation après le sursis seulement.
{
 const edge=new Duel([0,0],0,0).map.edge;
 const dive=(y,x=0,hp=30)=>{const [g,a,b]=pair(4);b.x=x;b.y=y;b.ground=!y;b.hp=hp;a.x=x-1;a.y=y+.5;g.hit(a,b,books[4].airD,1,0,false);return [g,b]};
 const run=(g,b,n,input=()=>u())=>{const log=[];for(let t=0;t<n;t++){g.tick([u(),input(t,b)]);log.push({vy:b.vy,stun:b.stun,ground:b.ground,y:b.y,down:b.down})}return log};
 for(const y of [0,.1,.24,.3,1]){
  const [g,b]=dive(y);assert(b.vy<0,'vers le bas à '+y);
  assert(run(g,b,60).some(s=>s.stun&&!s.ground&&s.vy>0),'rebond à '+y);
 }
 const land=run(...dive(3),80).findIndex(s=>s.stun&&s.vy>0);assert(land>0);
 const tech=at=>{const [g,b]=dive(3);return run(g,b,land+2,t=>t===at?u(0,0,'guard'):u())};
 assert(!tech(land-3).at(-1).stun,'rattrapé');assert(tech(land-17).at(-1).stun||tech(land-17).at(-1).down,'fenêtre passée');
 const cancel=early=>{const [g,b]=dive(8,edge+2.5,60);let seen=false,jumped=-1;
  // État juste après le dernier saut : il ne dépend plus de la limite basse de l'arène.
  const log=run(g,b,40,(t,b)=>{seen||=b.sursis>0;if(early&&b.sursis===5||seen&&!early&&!b.sursis&&jumped<0||early&&seen&&b.sursis===24){jumped=t;return u(0,0,'jump')}return u()});return log[jumped]};
 assert(!cancel(false).stun,'annulé');assert(cancel(true).stun,'verrou après un saut trop tôt');
 console.log('Plongée OK, rebond à toute hauteur, rattrapage et annulation')
}
// Série légère : en tapant, les trois jabs touchent même si la victime garde dès qu'elle est libre.
for(const {id} of roster)for(const hp of [0,120]){
 const [g,a,b]=pair(id);b.hp=hp;let n=0;
 advance(g,70,t=>u(0,0,t%2||g.stats[0].hits>2?undefined:'light'),()=>({x:0,y:0,guard:n>0,_:n=g.stats[0].hits}));
 assert.equal(g.stats[0].hits,3,id+' à '+hp+' %');assert.equal(g.stats[1].blocks,0,id+' à '+hp+' %');
}
console.log('Série légère garantie OK')
// Pointe, choc et balayage.
{
 const strike=(g,p,key)=>{g.start(p,key);p.act.t=p.act.m.prep};
 // Pointe : le lourd d'Aya touché du bout frappe plus fort et compte comme critique.
 const tip=gap=>{const [g,a,b]=pair(1,gap);strike(g,a,'heavy');g.resolveContacts();return {hp:b.hp,e:g.events.find(e=>e.type==='hit')}};
 const near=tip(1.15),far=tip(3.1);
 assert.equal(near.hp,books[1].heavy.damage);assert.equal(far.hp,Math.round(books[1].heavy.damage*feel.tipDamage));
 assert(near.e.famille!=='critique'&&far.e.famille==='critique');
 // Choc : à dégâts proches les deux coups s'annulent ; sinon seul le plus faible.
 {const [g,a,b]=pair(1,2.2);strike(g,a,'heavy');strike(g,b,'heavyD');g.resolveContacts();
  assert(!a.act&&!b.act&&!a.hp&&!b.hp&&g.events.some(e=>e.type==='clash'),'choc égal')}
 {const [g,a,b]=pair(1,1.6);strike(g,a,'heavy');strike(g,b,'jab');g.resolveContacts();
  assert(!b.act&&!a.hp&&b.hp===books[1].heavy.damage,'le plus fort passe')}
 // Balayage : une cible qui traverse la zone en un pas est touchée.
 {const [g,a,b]=pair(1,4);strike(g,a,'jab');b.lastX=a.x-2;assert(!g.contactOf(a,{...b,lastX:b.x}));assert(g.contactOf(a,b))}
 console.log('Pointe, choc et balayage OK',near.hp+'→'+far.hp)
}
// Usure et série : répéter un coup l'use, varier le répare ; après 3 coups d'une série, l'étourdissement fond.
{
 const [g,a,b]=pair(1);const blow=key=>{const hp=b.hp;g.start(a,key);g.hit(a,b,books[1][key],1,0,false);a.act=null;b.stun=0;return b.hp-hp};
 const heavy=[1,2,3,4,5].map(()=>blow('heavy'));
 assert.deepEqual(heavy,[15,14,13,12,11].map((d,i)=>Math.round(15*Math.max(.75,1-[0,.1,.17,.22,.25][i]))),heavy+'');
 for(const k of ['jab','side','up','down'])blow(k);
 assert.equal(blow('heavy'),15,'varier répare');
 const [h,p,q]=pair(1);const stun=[];
 for(let i=0;i<6;i++){h.start(p,'heavyU');p.usage=[];h.hit(p,q,books[1].up,1,0,false);stun.push(q.stun);q.hp=0}
 assert(stun[1]===stun[0]&&stun[2]===stun[0]&&stun[3]<stun[2]&&stun[5]<stun[4],stun+'');
 console.log('Usure et série OK',heavy.join('→'),'·',stun.join('→'))
}
// Un nouvel athlète fait de données seulement (ici les spéciaux de Yara) joue contre chacun des autres sans valeur invalide.
{
 const src=fs.readFileSync(__dirname+'/../moves.js','utf8').replace('const books=roster.map(movesFor);',
  "specials[12]=specials[4];fighters[12]=roster[12]={...roster[4],id:12,name:'Essai'};const books=roster.map(movesFor);");
 const lib=new Function(src+'\n'+['silhouettes-data','collisions','chutes','renaissance','duel',...require('./ia-fichiers.cjs')].map(n=>fs.readFileSync(__dirname+'/../'+n+'.js','utf8')).join('\n')+';return {Duel,cpu}')();
 let hits=0;
 for(let b=0;b<11;b++){const g=new lib.Duel([12,b],b%2,0,2,{seed:b+7,minutes:1});
  for(let t=0;t<1800&&g.winner<0;t++){g.tick([lib.cpu(g,g.ps[0],g.ps[1]),lib.cpu(g,g.ps[1],g.ps[0])]);
   for(const p of g.ps)assert(Number.isFinite(p.x+p.y+p.vx+p.vy+p.hp),'nouvel athlète contre '+b);hits+=g.events.filter(e=>e.type==='hit'&&e.source===12).length}}
 assert(hits>50);console.log('Athlète de données OK',hits,'coups')
}
{
 // Attaques à plusieurs impacts : chaque impact touche une fois, la somme vaut le coup d'origine, la garde ne prend rien,
 // une cible qui entre tard ne reçoit que la suite, une interruption coupe le reste, tout est reproductible.
 const run=(id,key,{pct=0,late=false,guard=false,stop=false}={})=>{
  const g=new Duel([id,4],0,0),[p,q]=g.ps,m=books[id][key],air=key.startsWith('air'),z=m.impacts[0].zone||m.zone;
  p.x=0;p.face=1;q.face=-1;p.y=air?(guard?Math.max(.3,1.1-z.y):5):0;p.ground=!air;if(air&&!guard)p.vy=.12;
  q.x=z.x-(late?7:0);q.y=guard?0:Math.max(0,p.y+z.y-1.1);if(q.y<.6)q.y=0;q.ground=!q.y;q.hp=pct;p.usage=[];
  g.start(p,key);const a=p.act,log=[],hp=q.hp;
  for(let t=0;t<120&&p.act===a;t++){
   if(late&&a.t===m.prep+m.impacts[1].at){q.x=p.x+z.x;q.vx=0}
   g.tick([u(),guard?u(0,0,'guard'):u()]);
   for(const e of g.events)if(e.type==='hit'&&e.source===id)log.push([e.impact,e.famille,+p.x.toFixed(4),+q.x.toFixed(4),+q.y.toFixed(4)]);
   if(stop&&log.length===1&&p.act===a)g.hit(q,p,books[4].jab,-1,0,false);
  }
  return {log,dmg:q.hp-hp,n:m.impacts.length,m};
 };
 let count=0;
 books.forEach((b,id)=>{for(const key in b){if(!b[key]?.impacts||key.startsWith('special'))continue;count++;
  for(const pct of [0,150]){const r=run(id,key,{pct});
   assert.deepEqual(r.log.map(l=>l[0]),r.m.impacts.map((h,i)=>i+1),key+' de '+id+' à '+pct+' %');
   // Un smash varie avec la zone touchée (corps à corps, pointe) ; un impact arrondi pèse au plus 1.
   if(key.startsWith('heavy'))assert(r.dmg>=r.m.damage*feel.closeDamage-1&&r.dmg<=r.m.damage*feel.tipDamage+1,'budget de '+key+' de '+id+' : '+r.dmg);
   else assert.equal(r.dmg,r.m.damage,'budget de '+key+' de '+id);
   assert(r.log.slice(0,-1).every(l=>l[1]==='leger')&&r.log.at(-1)[1]!=='leger','ressenti de '+key+' de '+id)}
  const late=run(id,key,{pct:40,late:true});assert(late.log.length<late.n&&late.log.every(l=>l[0]>=2),'entrée tardive '+key+' de '+id);
  const cut=run(id,key,{pct:40,stop:true});assert.equal(cut.log.length,1,'interruption '+key+' de '+id);
  assert.equal(run(id,key,{guard:true}).dmg,0,'garde '+key+' de '+id);
  assert.deepEqual(run(id,key,{pct:80}).log,run(id,key,{pct:80}).log,'déterminisme '+key+' de '+id)}});
 assert(count>=14);console.log('Attaques à plusieurs impacts OK',count,'coups')
}
