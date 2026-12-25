// Arènes : limites par taille, murs, cordes, poteaux, buts, paniers et règles de score.
const fs=require('node:fs'),assert=require('node:assert/strict');
const {Duel,books,maps,makeMap,arenaSizes,stageDefs,floorsOf}=new Function(['moves','silhouettes-data','collisions','chutes','renaissance','duel',...require('./ia-fichiers.cjs')].map(x=>fs.readFileSync(__dirname+'/../'+x+'.js','utf8')).join('\n')+';return {Duel,books,maps,makeMap,arenaSizes,stageDefs,floorsOf}')();
const locales={};new Function('locales',fs.readFileSync(__dirname+'/../locales/fr.js','utf8'))(locales);const {fr}=locales;
const idle=()=>({x:0,y:0}),stage=name=>stageDefs.findIndex(s=>fr[s.name]===name);
// Un combattant projeté à vitesse donnée, sans attaquant ni gravité de coup : on observe seulement l'arène.
function fling(g,p,vx,vy,by=1-p.i){
 Object.assign(p,{vx,vy,rx:vx*.6,ry:vy*.6,stun:60,flung:2,ground:false,launchedBy:by,launchedAt:g.clock,launchX:p.x});
}
const run=(g,n,stop=()=>false)=>{for(let i=0;i<n&&g.winner<0;i++){g.tick([idle(),idle()]);if(stop())break}};

// Limites : SMALL redonne les anciennes, LARGE par défaut agrandit l'extérieur sans toucher au sol.
assert.deepEqual(makeMap(0,0).blast,{left:-15,right:15,top:11.5,bottom:-6});
for(const [i] of stageDefs.entries())for(const [s] of arenaSizes.entries()){
 const m=makeMap(i,s),reach=Math.max(...floorsOf(m).map(f=>Math.abs(f[0])).concat(floorsOf(m).map(f=>Math.abs(f[1]))));
 assert(m.blast.left<-reach-4&&m.blast.right>reach+4&&m.blast.top>9&&m.blast.bottom<-4,m.name+' '+s);
 assert(m.view.left<m.blast.left&&m.view.right>m.blast.right&&m.view.max>=m.view.min);
 assert.equal(m.edge,stageDefs[i].edge,'le sol ne change pas avec la taille');
}
assert.equal(maps[0].size,2);
const L=makeMap(0,2).blast;assert(L.top/11.5>=2&&(L.right-9)/6>=1.75&&L.bottom/-6>=1.5,'LARGE : air ×2, côtés ×2, dessous ×1,7');

// Mur cassable : rebond qui s'épuise, dégâts, rupture, puis passage libre.
{
 const g=new Duel([3,1],stage('Breakable Arena'),2),[a,b]=g.ps,w=g.env.walls.find(w=>w.x>0);
 b.x=10;b.y=2;fling(g,b,.5,0);run(g,6,()=>b.vx<0);
 assert(b.vx<0&&b.x<=w.x-.44,'rebond contre le mur');assert(w.hp<w.max&&w.level>=1,'mur abîmé');
 // Rebonds successifs : chacun rend moitié moins, jamais de rebonds sans fin.
 const speeds=[];for(let k=0;k<4;k++){w.hp=w.max;b.x=10.5;b.y=2;fling(g,b,.35,0);b.bounces=k;run(g,4,()=>b.vx<0);speeds.push(-b.vx)}
 assert(speeds[1]<speeds[0]&&speeds[3]<speeds[2],'restitution décroissante '+speeds.map(v=>v.toFixed(3)));
 b.x=10;b.y=2;fling(g,b,1.6,0);run(g,4);assert(w.broken&&w.level===4,'brisé net par un choc énorme');
 run(g,30);assert(b.x>w.x||g.ps[1]!==b,'le corps garde son élan');
 // Rattrapage mural et collage.
 const h=new Duel([3,1],stage('Breakable Arena'),2),q=h.ps[1];q.x=10;q.y=2;fling(h,q,.4,0);q.techWin=8;run(h,8,()=>!q.stun);
 assert(!q.stun&&q.inv,'rattrapage mural');
 const s=new Duel([3,1],stage('Breakable Arena'),2),r=s.ps[1];r.x=10.5;r.y=2;fling(s,r,.9,0);run(s,2);
 assert(r.stun>20&&!r.vx,'collé au mur');
 // Saut mural : en l'air contre le mur, sauter repart vers le centre.
 const j=new Duel([3,1],stage('Breakable Arena'),2),c=j.ps[1];Object.assign(c,{x:11.5,y:3,ground:false,vx:.2,vy:0});
 j.tick([idle(),{x:1,y:0}]);j.tick([idle(),{x:1,y:0,jump:true}]);for(let i=0;i<3;i++)j.tick([idle(),idle()]);assert(c.vx<0&&c.vy>0,'saut mural');
 // Reconstruction après une sortie.
 const k=new Duel([3,1],stage('Breakable Arena'),2,1,{walls:2}),wk=k.env.walls[1];wk.broken=true;wk.hp=0;k.ps[1].x=40;k.tick([idle(),idle()]);
 run(k,3);assert(!wk.broken&&wk.hp===wk.max,'mur rebâti après la sortie');
 console.log('Murs OK, rebonds',speeds.map(v=>v.toFixed(2)).join('→'));
}

// Cordes : retenue élastique puis renvoi, passage par-dessus à vitesse extrême, rupture en Extreme.
{
 const g=new Duel([3,1],stage('Grand Fighting Ring'),2),b=g.ps[1];b.x=9;fling(g,b,.45,0);b.ground=true;b.y=0;
 let far=0;run(g,40,()=>{far=Math.max(far,b.x);return b.vx<-.05&&b.x<10});
 assert(far>10.2&&far<=10+2.4+.01&&b.vx<0&&b.ground,'retenu puis renvoyé, étirement '+(far-10).toFixed(2));
 const o=new Duel([3,1],stage('Grand Fighting Ring'),2),q=o.ps[1];q.x=9.4;q.y=.5;fling(o,q,1.1,0);run(o,30);
 assert(q.x>12.4||o.ps[1]!==q,'passe par-dessus');
 const e=new Duel([3,1],stage('Grand Fighting Ring'),2,1,{ropes:2}),r=e.ps[1];r.x=9.4;r.y=.5;fling(e,r,1.1,0);run(e,3);
 assert.equal(makeMap(stage('Grand Fighting Ring')).ropes.stretch<makeMap(stage('Grand Fighting Ring')).edge-10,true,'le tapis dépasse l\'étirement');
 assert(e.env.ropes[1].broken,'corde cassée');
 // Sortie du ring éliminatoire : toucher le sol extérieur fait perdre une vie.
 const out=new Duel([3,1],stage('Grand Fighting Ring'),0,1,{ropes:1}),s=out.ps[1];s.x=15;s.y=-1;s.ground=false;s.vy=-.2;run(out,20);
 assert.equal(out.ps[1].lives,2,'ring out');
 // Sans la règle, on se bat dehors et on remonte.
 const free=new Duel([3,1],stage('Grand Fighting Ring'),2),f=free.ps[1];f.x=15;f.y=-1;f.ground=false;run(free,20);
 assert(f.ground&&f.y<-2&&free.ps[1]===f,'combat à l\'extérieur');
 console.log('Cordes OK');
}

// Poteau : réflexion v' = v − (1+e)(v·n)n, seulement en approche.
{
 const g=new Duel([3,1],stage('Football Stadium'),2),b=g.ps[1],post=g.env.posts[1];
 b.x=post.x-2;b.y=post.y-1.1;fling(g,b,.5,0);run(g,8,()=>b.vx<0);assert(b.vx<0,'renvoyé par le poteau');
 g.bounce(b,1,0,.5);const v=b.vx;g.bounce(b,-1,0,.5);assert(b.vx!==v||v>=0,'réflexion seulement en approche');
 b.vx=-.4;b.vy=.1;g.bounce(b,1,0,.5,1);assert(Math.abs(b.vx-.2)<1e-9&&Math.abs(b.vy-.1)<1e-9,'formule');
 console.log('Poteaux OK');
}

// But : projection sous la barre = point ; entrée en marchant, ballon ou deuxième passage = rien.
{
 const S=stage('Football Stadium');
 const g=new Duel([3,1],S,0,1,{win:1,target:2}),b=g.ps[1];b.x=9;b.y=.5;fling(g,b,.6,.05,0);run(g,20,()=>g.points[0]);
 assert.deepEqual(g.points,[1,0],'but');assert(g.events.some(e=>e.type==='goal')||b.kod==='goal');
 run(g,80);assert.deepEqual(g.points,[1,0],'compté une seule fois');assert(g.ps[1]!==b,'réapparition');
 const inside=new Duel([3,1],S,0,1,{win:1}),n=inside.ps[1];n.x=14.5;n.lastX=14.5;fling(inside,n,.3,.05,0);run(inside,20);assert.deepEqual(inside.points,[0,0],'déjà dans la cage');
 const w=new Duel([3,1],S,0,1,{win:1}),c=w.ps[1];c.x=12;for(let i=0;i<60;i++)w.tick([idle(),{x:1,y:0}]);assert.deepEqual(w.points,[0,0],'entrée volontaire');
 const ball=new Duel([1,3],S,0,1,{win:1}),t=ball.ps[0];t.x=8;t.face=1;
 for(let i=0;i<80;i++)ball.tick([i?idle():{x:0,y:0,special:true},idle()]);assert.deepEqual(ball.points,[0,0],'le ballon ne marque pas');
 // Au-dessus de la barre : rebond sur le toit du but, pas de but.
 const hi=new Duel([3,1],S,0,1,{win:1}),h=hi.ps[1];h.x=11;h.y=7.2;fling(hi,h,.5,0,0);run(hi,20);assert.deepEqual(hi.points,[0,0],'au-dessus de la barre');
 // Partie gagnée au score, mode vies : un but coûte une vie.
 b.x=0;const f=new Duel([3,1],S,0,1,{win:1,target:1}),q=f.ps[1];q.x=9;q.y=.5;fling(f,q,.6,.05,0);run(f,80);assert.equal(f.winner,0,'but en or');
 const k=new Duel([3,1],S,2-1),r=k.ps[1];r.x=9;r.y=.5;fling(k,r,.6,.05,0);run(k,80);assert.equal(k.ps[1].lives,2,'but = vie perdue');
 console.log('Buts OK');
}

// Panier : traversée de haut en bas pendant une projection ; par-dessous, rien ; 3 points de loin, bonus plongeant.
{
 const S=stage('Basketball Court'),hoop=makeMap(S).hoops;
 const dunk=(vy,x0,meteor=false)=>{const g=new Duel([3,1],S,1,1,{win:1,target:20}),b=g.ps[1];
  b.x=hoop.x;b.y=hoop.y+(vy<0?.4:-2);fling(g,b,0,vy,0);b.launchX=x0;b.meteor=meteor;run(g,12,()=>g.points[0]);return g.points[0]};
 assert.equal(dunk(-.3,hoop.x-2),2,'panier');assert.equal(dunk(.4,hoop.x-2),0,'par-dessous');
 assert.equal(dunk(-.3,-2),3,'de loin');assert.equal(dunk(-.3,hoop.x-2,true),3,'plongeant');
 // Toutes les morphologies passent dans le cercle.
 for(const id of [0,1,2,3,4,5,6,7,8]){const g=new Duel([0,id],S,1,1,{win:1}),b=g.ps[1];b.x=hoop.x+.3;b.y=hoop.y+.4;fling(g,b,0,-.3,0);run(g,12,()=>g.points[0]);assert(g.points[0]>0,'morphologie '+id)}
 console.log('Paniers OK');
}

// Nouvelles surfaces : trampoline, rampe, eau, glace, filet, échange, roda, houle, façades, épaule de Lin.
{
 const at=(name,ids=[3,1],rules)=>{const g=new Duel(ids,stage(name),2,1,rules);return [g,g.ps[0],g.ps[1]]};
 // Trampoline : chaque chute repart vers le haut, en s'épuisant ; garder la flèche bas amortit.
 {const [g,,b]=at('Trampoline Arena');b.x=0;b.y=6;b.ground=false;let up=0,n=0;
  for(;n<600&&!b.ground;n++){const vy=b.vy;g.tick([idle(),idle()]);if(vy<-.12&&b.vy>0)up++}
  assert(up>=2&&b.ground,'rebonds qui s\'épuisent : '+up+' rebonds en '+n+' pas');
  const [h,,c]=at('Trampoline Arena');c.x=0;c.y=6;c.ground=false;for(let i=0;i<120&&!c.ground;i++)h.tick([idle(),{x:0,y:-1}]);assert(c.ground,'amorti')}
 // Rampe : la vitesse horizontale devient verticale au sommet, et le corps retombe dans la rampe.
 {const [g,,b]=at('Skatepark'),e=g.map.edge;b.x=9;b.y=.4;fling(g,b,.9,0);let top=0,far=0;
  run(g,160,()=>{top=Math.max(top,b.y);far=Math.max(far,b.x);return false});
  assert(top>g.map.ramps.height+2&&far<=e+.01,'propulsé vers le haut sans sortir : '+top.toFixed(1));
  const [h,,c]=at('Skatepark');c.x=8;let climb=0;for(let i=0;i<90;i++){h.tick([idle(),{x:1,y:0}]);climb=Math.max(climb,c.y)}
  assert(climb>.8&&Math.abs(c.x)<=e,'on remonte la rampe en marchant : '+climb.toFixed(2))}
 // Eau : on flotte, mais étourdi on coule.
 {const [g,,b]=at('Swimming Pool');b.x=11.5;b.y=0;b.ground=false;run(g,240);assert(b.y>-3&&b.y<0,'flotte : '+b.y.toFixed(2));
  const [h,,c]=at('Swimming Pool');c.x=11.5;c.y=-1.5;fling(h,c,0,-.3);c.stun=400;run(h,90);assert(c.y<-6||h.ps[1]!==c,'coule étourdi')}
 // Glace : on glisse bien plus loin.
 {const slide=name=>{const [g,,b]=at(name);b.x=0;b.vx=.3;run(g,40);return b.x};
  assert(slide('Ice Hockey Stadium')>2*slide('Final Arena'),'glisse sur la glace')}
 // Filet : on ne traverse pas à pied ; un smash de l'autre côté marque, une simple projection non.
 {const [g,,b]=at('Volleyball Beach');b.x=-2;for(let i=0;i<60;i++)g.tick([idle(),{x:1,y:0}]);assert(b.x<0,'filet infranchissable à pied');
  const spike=meteor=>{const [h,,c]=at('Volleyball Beach',[3,1],{win:1});c.x=1.5;c.y=3;fling(h,c,.05,-.3,0);c.launchX=-2;c.meteor=meteor;run(h,40);return h.points[0]};
  assert.equal(spike(true),1,'smash');assert.equal(spike(false),0,'pas de point sans smash')}
 // Échange : alterner les frappes allonge l'échange, frapper deux fois de suite non ; la projection s'accélère.
 {const [g,a,b]=at('Tennis Court');g.hit(a,b,books[3].jab,1,0,false);g.hit(b,a,books[1].jab,-1,0,false);g.hit(a,b,books[3].light||books[3].jab,1,0,false);
  assert.equal(g.rally,2);g.hit(a,b,books[3].heavy,1,0,false);assert.equal(g.rally,2,'même joueur : l\'échange ne grandit pas');
  const speed=r=>{const [h,p,q]=at('Tennis Court');q.hp=60;h.rally=r;h.rallyBy=1;h.rallyAt=h.clock;h.hit(p,q,books[3].heavy,1,0,false);return Math.hypot(q.vx,q.vy)};
  assert(speed(5)>speed(0)*1.3,'projection accélérée par l\'échange')}
 // Roda : un enchaînement remplit la jauge plus vite.
 {const meter=name=>{const [g,a,b]=at(name);for(let i=0;i<4;i++)g.hit(a,b,books[3].jab,1,0,false);return a.meter};
  assert(meter('Capoeira Roda')>=meter('Final Arena')+8,'la roda pousse l\'ultime')}
 // Houle : la plateforme flottante porte celui qui s'y tient.
 {const [g,,b]=at('Swimming Pool'),f=g.env.floats[1];b.x=13.5;b.y=f.s[2];let lo=9,hi=-9;run(g,200,()=>{if(b.ground){lo=Math.min(lo,b.y);hi=Math.max(hi,b.y)}return false});
  assert(hi-lo>.3&&b.ground,'porté par la houle')}
 // Façades : saut mural pour franchir le vide entre deux toits.
 {const [g,,c]=at('Parkour Rooftops');Object.assign(c,{x:9.4,y:-1,ground:false,vx:.2,vy:0});
  g.tick([idle(),{x:1,y:0}]);g.tick([idle(),{x:1,y:0,jump:true}]);for(let i=0;i<3;i++)g.tick([idle(),idle()]);assert(c.vx<0&&c.vy>0,'saut mural sur la façade')}
 // Épaule de Lin (bajiquan) : un corps qu'il a projeté abîme deux fois plus le mur.
 {const wear=ids=>{const [g,,b]=at('Breakable Arena',ids),w=g.env.walls.find(w=>w.x>0);b.x=10;b.y=2;fling(g,b,.5,0,0);run(g,6,()=>b.vx<0);return w.max-w.hp};
  const lin=wear([5,1]),other=wear([3,1]);assert(Math.abs(lin/other-2)<.01,'Lin : '+lin.toFixed(1)+' contre '+other.toFixed(1))}
 console.log('Surfaces OK');
}

// Duels CPU complets sur chaque arène : pas de blocage, une issue.
for(const [i,d] of stageDefs.entries()){
 const g=new Duel([i%9,(i+4)%9],i,1,2,{seed:7});let n=0;
 while(g.winner<0&&n<60*60*6){g.tick([idle()]);n++}
 assert(g.winner>=0,d.name+' sans issue');console.log('CPU',d.name,(n/60).toFixed(0)+' s',g.tech);
}
console.log('Arènes OK');
