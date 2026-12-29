// Volley et tennis en salle fermée : rebonds, plongeons, sauvetages, Super Shots, prises parfaites, déroulé d'un point.
const fs=require('fs'),assert=require('assert/strict'),{test}=require('node:test');
const L=new Function(['moves','chimere/fiche','silhouettes-data','chimere/silhouette','collisions','chutes','renaissance','courts','sport','duel',...require('./ia-fichiers.cjs'),'chimere/combat'].map(f=>fs.readFileSync(__dirname+'/../'+f+'.js','utf8')).join('\n')
 +';return {Duel,sports,books,courtSide,bodyHalf,ballPath,playBall,moveBall,supers,saves,strokes,serveSpot,tryShots,bookIn,sportCpu,flight}')();
const {courtSide,sports}=L,run=(g,n,each,u)=>{for(let i=0;i<n;i++){g.tick(u?u(i,g):[{x:0,y:0},{x:0,y:0}]);if(each?.(g,i))return i}return -1};
const game=(stage,ids=[2,4],o={},mode=0)=>new L.Duel(ids,stage,mode,1,{sport:1,target:5,seed:7,...o});
const put=(g,o)=>{Object.assign(g.match,{state:'play',touches:0,bounces:0,banks:0,serving:false,wait:0});Object.assign(g.match.ball,{vx:0,vy:0,w:0,pace:1,team:-1,sup:-1,aura:-1,grip:-1},o);g.match.seq++};
const heard=g=>{const l=[],tick=g.tick;g.tick=function(u){tick.call(this,u);l.push(...this.events)};return l};
const court=(stage,b)=>{const g=game(stage),m=g.match,S=sports[m.kind];return [{x:0,y:5,vx:0,vy:0,w:0,pace:1,angle:0,sup:-1,supT:0,supD:1,supX:0,supA:0,supB:0,...b},m,S]};
const within=(b,m,S)=>Math.abs(b.x)<=m.edge-S.radius+1e-6&&b.y>=S.radius-1e-6&&b.y<=m.roof-S.radius+1e-6;

test('mur et plafond : angle de sortie égal à l’angle d’entrée, énergie rendue, une seule fois par contact',()=>{
 for(const stage of [7,8]){
  let [b,m,S]=court(stage,{x:10,y:6,vx:.5,vy:.02}),v=0,hits=[];
  for(let i=0;i<20&&!hits.length;i++){v=b.vx;hits=L.moveBall(b,m,null).filter(h=>h[0]==='wall')}
  assert.equal(hits.length,1);assert(b.vx<0&&Math.abs(-b.vx/v-S.wall)<.03,`mur ${-b.vx/v}`);
  [b,m,S]=court(stage,{x:3,y:8,vy:.5});hits=[];
  for(let i=0;i<20&&!hits.length;i++){v=b.vy;hits=L.moveBall(b,m,null).filter(h=>h[0]==='roof')}
  assert.equal(hits.length,1);assert(b.vy<0&&Math.abs(-b.vy/v-S.roof)<.06,`plafond ${-b.vy/v}`);assert(Math.abs(b.x-3)<1e-6,'vertical');
  // Balle qui glisse contre le mur : elle s'en écarte, sans rafale de contacts.
  [b,m,S]=court(stage,{x:m.edge-S.radius-.001,y:6,vx:.031});let n=0;for(let i=0;i<60;i++)n+=L.moveBall(b,m,null).filter(h=>h[0]==='wall').length;assert(n<=1,'contacts '+n);
 }
});
test('rien ne traverse une surface : coin, vitesse maximale, Super Shots, cent rebonds',()=>{
 for(const stage of [7,8]){
  const list=[{x:12,y:8,vx:.6,vy:.5},{x:-12,y:8,vx:-3,vy:2.6},{x:9,y:4,vx:6,vy:-4}];
  for(let a=0;a<24;a++)list.push({x:5,y:5,vx:1.2*Math.cos(a*.26),vy:1.2*Math.sin(a*.26),w:a%2?.5:-.5});
  for(let sup=0;sup<11;sup++)for(const vx of [.8,-.8])for(const vy of [.5,-.2])list.push({x:5,y:5,vx,vy,sup,supD:Math.sign(vx),supX:20*vx,supA:3,supB:7,pace:1.6});
  for(const o of list){const [b,m,S]=court(stage,o);for(let i=0;i<300;i++){L.moveBall(b,m,null);assert(within(b,m,S),`${m.kind} ${JSON.stringify(o)} pas ${i} : ${b.x},${b.y}`);assert(Math.hypot(b.vx,b.vy)<=S.maxSpeed*1.2+1e-6||i<1)}}
 }
});
test('après murs et plafond, les règles du sol restent celles du sport',()=>{
 // Mur du fond puis terrain : point pour le frappeur au volley ; au tennis, il faut le deuxième rebond.
 const v=game(7);v.ps[1].x=1;put(v,{x:9,y:4,vx:.4,team:0});const e=heard(v);run(v,200,()=>v.points.some(Boolean));
 assert.deepEqual(v.points,[1,0]);assert(e.some(x=>x.type==='bank'),'le mur ne donne aucun point');
 const t=game(8);t.ps[1].x=13;put(t,{x:9,y:3,vx:.6,vy:.05,team:0});run(t,500,()=>t.points.some(Boolean));assert.deepEqual(t.points,[1,0]);assert.equal(t.match.why,'bounce');
 // Une balle rebondie chez l'adversaire et revenue par le mur chez le frappeur reste la sienne.
 const r=game(8);r.ps[0].x=-14;r.ps[1].x=16;put(r,{x:12,y:1,vx:.75,vy:.2,team:0});r.match.bounces=1;run(r,500,()=>r.points.some(Boolean));assert.deepEqual(r.points,[1,0]);
 // Le plafond aussi laisse vivre l'échange.
 const h=game(7);put(h,{x:-4,y:8,vx:.12,vy:.5,team:0});const c=heard(h);run(h,14);assert(c.some(x=>x.type==='bank'&&x.roof));assert.deepEqual(h.points,[0,0]);
});
const dive=(stage,ball,at,x)=>{const g=game(stage),p=g.ps[0];Object.assign(p,{x:at,face:1});g.ps[1].x=9;put(g,{team:1,...ball});const e=heard(g);run(g,1,null,()=>[{x,y:0,guard:true},{x:0,y:0}]);return [g,p,e]};
test('plongeon : il part du côté voulu, sauve la balle, glisse, se relève, sans invincibilité',()=>{
 for(const stage of [7,8]){
  const [g,p,e]=dive(stage,{x:-2.6,y:2.2,vx:-.02,vy:-.02},-7,1);assert(p.act?.m.save,'geste');let inv=0,far=0;
  run(g,90,()=>{inv=Math.max(inv,p.inv);far=Math.max(far,p.x);return !p.act});
  assert(e.some(v=>v.type==='touch'&&v.save&&v.i===0),`${stage} balle sauvée`);assert(e.some(v=>v.type==='slide'));assert.equal(inv,0);assert(far>-6&&p.ground&&!p.act);
 }
 const total=o=>o.wind+o.fly+o.slide+o.rise;assert(total(L.saves.dive)>=36&&total(L.saves.dive)<=57,'durée');
});
test('plongeon en arrière : le joueur se retourne ; sans direction, il ne part que vers une balle hors de portée',()=>{
 const [,p]=dive(7,{x:-9.6,y:1.8,vy:-.02},-5.5,-1);assert.equal(p.act.key,'dive');assert.equal(p.face,-1);assert(p.act.back);
 const [,q]=dive(7,{x:-3.1,y:1.9,vy:-.02},-6.6,0);assert.equal(q.act?.key,'dive');assert.equal(q.act.dir,1);
 const [,r]=dive(7,{x:-5.8,y:2.2,vy:-.02},-6.4,0);assert(!r.act&&r.guard,'balle à portée : réception');
});
test('plongeon près du filet et du mur : ni le corps ni les mains ne passent',()=>{
 for(const stage of [7,8])for(const [at,dir] of [[-2.6,1],[-.6,1],[-12.8,-1],[-14,-1]]){
  const [g,p]=dive(stage,{x:at+dir*2,y:1,vy:-.005},at,dir);const m=g.match;
  run(g,60,()=>{assert(p.x<=-L.bodyHalf(p)+1e-6&&p.x>=-m.edge+L.bodyHalf(p)-1e-6,`${stage} ${at} : ${p.x}`)});
 }
});
test('point marqué pendant un plongeon : la balle au sol compte aussitôt, le geste finit',()=>{
 const [g,p]=dive(7,{x:-1.6,y:.8,vy:-.1},-9,1);run(g,30,()=>g.points[1]);assert.deepEqual(g.points,[0,1]);assert(g.match.wait>0&&p.act?.m.save);run(g,500,()=>g.match.state==='serve');assert.equal(g.match.state,'serve');
});
const swing=(id,stage=7,o={})=>{const g=game(stage,[id,4]),p=g.ps[0];Object.assign(p,{x:-6,face:1,meter:100});put(g,{x:-5.2,y:1.7,vx:-.02,team:1,...o});return [g,p]};
test('Super Shot : s’arme, s’annule, ne coûte rien sans frappe, et part dans le camp adverse pour les onze combattants',()=>{
 for(const stage of [7,8])for(let id=0;id<11;id++){
  const [g,p]=swing(id,stage),e=heard(g),press=k=>run(g,1,null,()=>[{x:0,y:0,[k]:true},{x:0,y:0}]);
  g.match.ball.vy=.04;press('ult');assert(p.armed>0,'armé');press('x');press('ult');assert.equal(p.armed,0);assert.equal(p.meter,100,'annulé sans frais');
  press('x');press('ult');put(g,{x:-5.2,y:1.8,vx:-.02,team:1});press('light');
  run(g,90,()=>e.some(v=>v.type==='super'&&v.step==='go'));const go=e.find(v=>v.type==='super'&&v.step==='go');assert(go,`${stage} ${id} : parti`);
  assert(p.meter<20&&!e.some(v=>v.type==='ult')&&!g.cine);const b=g.match.ball,path=L.flight({...b},g.match,null,300,true);
  assert(b.sup===id&&!path.net&&path.x>0&&path.x<=g.match.half,`${stage} ${id} : ${path.x} filet ${path.net}`);
  assert(path.t>=28,`${stage} ${id} : ${path.t} pas pour réagir`);assert.equal(g.ps[1].hp,0);assert.equal(g.ps[1].stun,0);
 }
});
test('les onze Super Shots ont onze courses différentes, et la prédiction est exactement la course jouée',()=>{
 const shapes=[];
 for(let id=0;id<11;id++){
  const [g,p]=swing(id);p.armed=99;g.start(p,'jab');run(g,90,()=>g.match.ball.sup>=0);g.ps[1].x=g.match.edge-.5;const f=L.ballPath(g),at=g.match.n;let gap=0;
  run(g,Math.min(f.t,60),()=>{const i=g.match.n-f.at;if(i<f.pts.length/2&&!g.match.wait&&i>0)gap=Math.max(gap,Math.hypot(g.match.ball.x-f.pts[2*i-2],g.match.ball.y-f.pts[2*i-1]))});
  assert(gap<1e-6,`${id} écart ${gap}`);shapes.push([0,.25,.5,.75].map(k=>f.pts[2*Math.floor(f.t*k)+1]).concat(f.t/20));
 }
 for(let i=0;i<11;i++)for(let j=0;j<i;j++)assert(Math.hypot(...shapes[i].map((v,k)=>v-shapes[j][k]))>.35,`${i} et ${j} se ressemblent`);
});
test('prise parfaite : le bon tempo renvoie plus fort, gagne de la jauge, et contre un Super Shot ; sinon la balle revient mollement',()=>{
 const back=(sharp,aura)=>{const g=game(8),p=g.ps[0];Object.assign(p,{x:-8,face:1,meter:0});put(g,{x:-7.05,y:1.5,vx:-.3,team:1,aura});L.playBall;g.start(p,'side');const e=heard(g),m=p.act.m;
  // La balle est rejouée à l'instant voulu : au centre dès l'image active, ou loin encore.
  run(g,m.prep);put(g,{x:p.x+m.zone.x+(sharp?.1:1.5),y:1.4,vx:-.28,team:1,aura});run(g,8,()=>e.some(v=>v.type==='touch'));const t=e.find(v=>v.type==='touch');return {t,p,v:Math.hypot(t.vx,t.vy)}};
 const good=back(true,-1),late=back(false,-1);assert(good.t.perfect&&!late.t.perfect);assert(good.v>late.v*1.05);assert(good.p.meter>late.p.meter+8);
 const counter=back(true,3),weak=back(false,3);assert(counter.t.perfect&&counter.t.heavy);assert(counter.v>weak.v*1.35,`${counter.v} ${weak.v}`);assert(weak.p.vx<0,'repoussé');assert(weak.t.vx>0,'rendu quand même');
});
test('la course montrée avant la frappe est celle qui part, murs, stick et charge compris',()=>{
 for(const stage of [7,8])for(const [key,u] of [['side',{x:1,y:0}],['up',{x:0,y:1}],['heavyU',{x:0,y:1}],['airF',{x:1,y:-.4}]]){
  const g=game(stage),p=g.ps[0];Object.assign(p,{x:-6,face:1},key==='airF'?{y:3,vy:.05,ground:false}:{});put(g,{x:-5.2,y:key==='airF'?5:1.7,vx:-.01,vy:.01,team:1});g.match.touches=0;g.start(p,key);
  const seen=L.tryShots(g,p,u,[u],u)[0];assert(seen,key);run(g,40,()=>g.match.ball.team===0,()=>[u,{x:0,y:0}]);const real=L.ballPath(g);
  assert(Math.abs(real.x-seen.x)<1e-6&&real.pts.length===seen.pts.length,`${stage} ${key} ${seen.x} ${real.x}`);
 }
});
test('après un point, chacun regagne sa place à pied : aucun saut à l’image',()=>{
 for(const stage of [7,8]){const g=game(stage);g.ps[0].x=-1;g.ps[1].x=12;put(g,{x:5,y:1,team:0,vy:-.1});let last=g.ps.map(p=>p.x),jump=0;
  const at=run(g,600,()=>{g.ps.forEach((p,i)=>{jump=Math.max(jump,Math.abs(p.x-last[i]));last[i]=p.x});return g.match.state==='serve'});
  assert(at>60&&at<300,'durée '+at);assert(jump<.35,'saut '+jump);g.ps.forEach(p=>assert(Math.abs(p.x-L.serveSpot(g.match,p))<.5));
  const e=heard(g),s=g.match.server;run(g,60,()=>g.match.state==='play',i=>[0,1].map(k=>({x:0,y:0,light:k===s&&i===2})));assert.equal(g.match.state,'play');
 }
});
test('un match entier contre l’ordinateur se termine à chaque niveau ; deux joueurs aussi ; balle de match',()=>{
 for(const stage of [7,8])for(const level of [0,1,2]){
  const g=game(stage,[level*3,8-level],{target:3},1);g.level=level;const e=heard(g);let grade=0;
  run(g,30000,()=>{if(g.winner>=0)grade=g.match.grade;return g.winner>=0},()=>[g.match.wait?{x:0,y:0}:L.sportCpu(g,g.ps[0]),null]);
  assert(g.winner>=0,`${stage} niveau ${level} : ${g.points}`);assert.equal(grade,4);assert(e.filter(v=>v.type==='point').length>=3);assert(g.ps.every(p=>p.hp===0&&!p.kod));
 }
});
test('les fiches de combat ne bougent pas : aucun geste de terrain hors des matchs à filet',()=>{
 const g=new L.Duel([0,1],7,0,1,{seed:1});g.start(g.ps[0],'jab');assert.equal(g.ps[0].act.m,L.books[0].jab);assert.equal(L.bookIn(null,0),L.books[0]);
 const f=new L.Duel([0,1],3,0,1,{sport:1,seed:1});f.start(f.ps[0],'side');assert.equal(f.ps[0].act.m,L.books[0].side);
});
