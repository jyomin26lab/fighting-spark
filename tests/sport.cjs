// Terrains de sport : sols et plateformes à toute vitesse, cages, paniers, matchs de volley et de tennis.
const fs=require('fs'),assert=require('assert/strict'),{test}=require('node:test');
const L=new Function(['moves','silhouettes-data','collisions','chutes','renaissance','courts','sport','duel',...require('./ia-fichiers.cjs')].map(f=>fs.readFileSync(__dirname+'/../'+f+'.js','utf8')).join('\n')
 +';return {Duel,maps,makeMap,floorsOf,player,sports,sportBase,newPoint,placeBall,playBall,ballPath,flight,courtSide,bodyHalf,sportRules,openCpu,arenaCustom,stageDefs,books,roster}')();
const {Duel,floorsOf,sports,ballPath,playBall,courtSide,bodyHalf}=L,none=()=>[{x:0,y:0},{x:0,y:0}],ground={ground:false,act:null,stun:0,coyote:0};
const duel=(stage,ids=[0,1],rules={},mode=0)=>new Duel(ids,stage,mode,1,{seed:7,...rules});
const run=(g,n,each,u)=>{for(let i=0;i<n;i++){g.tick(u?u(i,g):none());if(each?.(g,i))return i}return -1};
const seen=g=>{const list=[],tick=g.tick;g.tick=function(u){tick.call(this,u);for(const e of this.events)list.push(e)};return list};

const put=(g,o)=>{Object.assign(g.match,{state:'play',touches:0,bounces:0,serving:false,wait:0});Object.assign(g.match.ball,{vx:0,vy:0,w:0,pace:1,team:-1},o);g.match.seq++};

// 1. PLATEFORMES. Un corps lancé vers un sol s'y arrête, quelles que soient sa vitesse, sa taille et l'endroit visé.
test('aucun sol ne se traverse : chute, météore, lancer rapide, près du bord, neuf morphologies',()=>{
 let n=0;
 for(let stage=0;stage<L.maps.length;stage++)for(const id of [0,3,1,8]){
  const g=duel(stage,[id,2]);if(g.map.water!=null)continue;
  for(const [l,r,y,solid] of floorsOf(g.map))for(const x of [l+.25,(l+r)/2,r-.25])for(const vy of [-.2,-.57,-1.6]){
   const h=duel(stage,[id,2]),p=h.ps[0];Object.assign(h.ps[1],{x:0,y:60,inv:9999});
   Object.assign(p,ground,{x,y:y+2.2,vy,flung:0,ry:vy<-.6?vy:0});
   let hit=false,low=9;run(h,40,()=>{const q=h.ps[0];h.ps[1].y=60;low=Math.min(low,q.y);hit||=q.ground||q.vy>0;return hit});
   assert(low>y-.3,`arène ${stage} sol ${[l,r,y]} x ${x} vy ${vy} : descend à ${low}`);n++;
  }
 }
 assert(n>400,n);
});
test('une plateforme traversable laisse passer vers le haut, retient à la descente, et cède à bas',()=>{
 const g=duel(0),[l,r,y]=g.map.shelves[0],p=g.ps[0];Object.assign(g.ps[1],{x:0});
 Object.assign(p,ground,{x:(l+r)/2,y:y-1.2,vy:.45});let top=0;run(g,90,()=>{top=Math.max(top,g.ps[0].y);return g.ps[0].ground});
 assert(top>y+.3&&Math.abs(p.y-y)<.01,'montée puis réception');
 run(g,8);run(g,40,null,()=>[{x:0,y:-1},{x:0,y:0}]);assert(p.y<y-.5,'descente voulue');
});
test('un lancer horizontal très rapide au ras du sol ne passe pas dessous',()=>{
 for(const stage of [2,3,4,5,6,12])for(const vx of [.8,1.6,2.4]){
  const g=duel(stage),p=g.ps[0];Object.assign(p,ground,{x:-3,y:.3,vx,vy:-.5,rx:vx,ry:-.5});
  run(g,12,()=>{assert(Math.abs(p.x)>g.map.edge||p.y>-.05,`arène ${stage} vx ${vx} : ${p.x},${p.y}`)});
 }
});

// 2. FOOTBALL ET BASKET.
const launch=(stage,x,y,vx,vy,id=1,n=70)=>{const g=duel(stage,[0,id],{win:1,minutes:0}),e=seen(g);Object.assign(g.ps[0],{x:-2});Object.assign(g.ps[1],ground,{x,y,vx,vy,rx:vx*.6,ry:vy*.6,stun:60,flung:2,launchedBy:0,launchedAt:g.clock,launchX:x});run(g,n);return [g,e]};
test('cage : tir horizontal, en diagonale et très rapide marquent un seul but ; la barre renvoie',()=>{
 const G=L.stageDefs[3].goals;
 for(const [y,vx,vy] of [[1.5,.6,0],[4.5,.6,-.12],[.4,.55,.18],[2,1.8,0]]){const [g,e]=launch(3,9,y,vx,vy);assert.equal(g.points[0],1,[y,vx,vy]+'');assert.equal(e.filter(v=>v.type==='goal').length,1)}
 const [g,e]=launch(3,G.mouth-3,G.height-.9,.7,0);assert.equal(g.points[0],0,'barre');assert(e.some(v=>v.type==='post'),'choc sur la barre');
});
test('panier : par le haut seulement, météore compris ; le dessous et le cercle ne marquent pas',()=>{
 const h=L.stageDefs[4].hoops;
 for(const [vy,id] of [[-.3,1],[-1.4,1],[-.4,3]]){const [g,e]=launch(4,h.x,h.y+2,0,vy,id);assert(g.points[0]>=2,'haut '+vy);assert.equal(e.filter(v=>v.type==='dunk').length,1)}
 assert.equal(launch(4,h.x,h.y-3,0,.6,1,12)[0].points[0],0,'par-dessous');
 const [rim,e]=launch(4,h.x-h.r,h.y+2.4,0,-.4);assert.equal(rim.points[0],0,'sur le cercle');assert(e.some(v=>['rim','post','board'].includes(v.type)));
});
test('le ballon marque aussi : cage et cercle, de haut en bas seulement',()=>{
 for(const [stage,x,y,vx,vy,n] of [[3,11,2,.5,0,1],[3,11,7.4,.5,0,0],[4,L.stageDefs[4].hoops.x,9,0,-.1,2],[4,L.stageDefs[4].hoops.x,3.2,0,.42,2]]){
  const g=duel(stage,[0,1],{sport:1,target:9,minutes:0}),b=g.match.ball;Object.assign(b,{x,y,vx,vy,team:0});g.ps[0].x=-6;g.ps[1].x=-8;
  let up=false;run(g,vy>.3?14:120,()=>{up=g.points[0]>0;return up});assert.equal(g.points[0],vy>.3?0:n,[stage,x,y,vx,vy]+'');
 }
});

test('un corps arrête le ballon, et l’ordinateur marque sans jamais se bloquer dessus',()=>{
 const g=duel(3,[0,1],{sport:1,minutes:0});g.ps[1].x=2;put(g,{x:0,y:1.2,vx:.4,team:0});run(g,20);assert(g.match.ball.x<2,'arrêté');
 for(const stage of [3,4]){const h=new Duel([0,6],stage,1,1,{sport:1,win:1,minutes:5,target:5,seed:7919});let still=0,max=0;
  for(let i=0;i<7200&&h.winner<0;i++){h.tick([L.openCpu(h,h.ps[0],h.ps[1]),null]);const b=h.match.ball;still=Math.hypot(b.vx,b.vy)<.01?still+1:0;max=Math.max(max,still)}
  assert(h.points[0]+h.points[1]>0,'aucun point '+stage);assert(max<1500,`ballon immobile ${max} pas, arène ${stage}`)}
});

// 3. MATCHS. Une balle posée devant un joueur, puis un vrai coup lancé par le moteur.
const serve=(stage,ids=[2,4],o={})=>{const g=duel(stage,ids,{sport:1,target:5,...o});seen(g);return g};
const hit=(g,i,key,ball,at={})=>{const p=g.ps[i];Object.assign(p,{act:null,face:-courtSide(p)},at);put(g,ball);assert(g.start(p,key)!==false);const e=seen(g);run(g,40,()=>e.some(v=>v.type==='touch'&&v.i===i));return e.find(v=>v.type==='touch'&&v.i===i)};
test('service : la balle attend, part à la frappe et passe le filet chez l’adversaire',()=>{
 for(const stage of [7,8])for(let id=0;id<9;id++){
  const g=serve(stage,[id,4]),m=g.match;assert.equal(m.state,'serve');assert.equal(m.ball.state,'Waiting For Serve');
  run(g,30);assert.equal(m.state,'serve');const e=seen(g);
  run(g,60,()=>m.state==='play',i=>[{x:0,y:0,light:i===0},{x:0,y:0}]);
  assert.equal(m.state,'play',`arène ${stage}, ${L.roster[id].name}`);const f=ballPath(g);assert(f.x>0&&f.x<=m.half+.3&&!f.net,`${L.roster[id].name} ${f.x}`);
 }
 const g=serve(7);run(g,380);assert.equal(g.match.state,'play','service automatique');
});
test('volley : réception, passe, smash, contre, troisième touche ; la quatrième est une faute',()=>{
 const g=serve(7),m=g.match;
 const r=hit(g,0,'jab',{x:-4.6,y:1.4,vx:-.05,vy:-.05,team:1},{x:-5.4,y:0});assert(r.set&&r.vy>0,'réception');assert.equal(m.touches,1);
 assert(hit(g,0,'up',{x:-5.2,y:2.4,team:0},{x:-5.4,y:0}).set,'passe');
 // Smash : frappe aérienne à la dernière touche, vers le bas, dans le camp adverse.
 const s=serve(7);const p=s.ps[0];Object.assign(p,{act:null,x:-3,y:4,vy:.05,ground:false,face:1});put(s,{x:-2.2,y:5.1,team:0});s.match.touches=2;s.start(p,'airF');
 const e=seen(s);run(s,30,()=>e.some(v=>v.type==='touch'));const t=e.find(v=>v.type==='touch');assert(t.smash&&t.vx>0,'smash');assert(e.some(v=>v.type==='call'&&v.call==='smash'));assert(ballPath(s).x>0&&ballPath(s).x<s.match.half+1.6);
 // Contre : balle rapide reçue en l'air au filet, renvoyée vers le bas chez l'attaquant.
 const b=serve(7),q=b.ps[0];Object.assign(q,{act:null,x:-.7,y:2.2,vy:.02,ground:false,face:1});put(b,{x:1.6,y:3.6,vx:-.34,vy:-.02,team:1});b.start(q,'air');
 const f=seen(b);run(b,16,()=>f.some(v=>v.type==='touch'));assert(f.find(v=>v.type==='touch')?.block,'contre');
 const x=serve(7),o=x.ps[0];Object.assign(o,{act:null,x:-5.4,y:0,face:1});put(x,{x:-4.7,y:1.3,team:0});x.match.touches=3;x.start(o,'jab');run(x,20,()=>x.points[1]);assert.deepEqual(x.points,[0,1],'quatrième touche');
});
test('la balle se frappe plus loin que son dessin, et son rythme ne change pas sa course',()=>{
 for(const stage of [7,8]){
  const S=L.sportBase[stage===7?'volley':'tennis'],{reach,time}=S;assert(reach>=.4&&time<.7);
  // Portée : la hauteur la plus haute où « côté » touche une balle immobile.
  const top=()=>{let y=1;for(;y<6;y+=.05){const g=serve(stage),p=g.ps[0];Object.assign(p,{x:-6,act:null,face:1});g.start(p,'side');const e=seen(g);run(g,24,()=>{if(g.match.ball.team!==0)put(g,{x:-5,y,team:1});return e.some(v=>v.type==='touch')});if(!e.some(v=>v.type==='touch'))break}return y};
  const path=()=>{const g=serve(stage),p=g.ps[0];Object.assign(p,{x:-6,act:null,face:1});put(g,{x:-5.2,y:1.4,team:1});g.match.touches=2;playBall(g,p,'side');return ballPath(g)};
  try{const far=top(),slow=path();S.reach=0;const near=top();S.reach=reach;S.time=1;const fast=path();
   assert(far>near+reach*.7,`portée ${near} → ${far}`);assert(Math.abs(slow.x-fast.x)<.5,`chute ${fast.x} → ${slow.x}`);assert(slow.t>fast.t*1.4,`durée ${fast.t} → ${slow.t}`);
  }finally{Object.assign(S,{reach,time})}
 }
});
test('volley : le sol, la sortie et le filet',()=>{
 for(const [ball,score] of [[{x:5,y:3,team:0},[1,0]],[{x:-5,y:3,team:1},[0,1]],[{x:12.6,y:3,vx:.02,team:0},[0,1]]]){const g=serve(7);g.ps.forEach(p=>p.x*=.2);put(g,ball);run(g,120,()=>g.points.some(Boolean));assert.deepEqual(g.points,score,JSON.stringify(ball))}
 // Filet touché à pleine vitesse : la balle ne passe jamais au travers.
 for(const stage of [7,8])for(const v of [.3,.7,1.4])for(const y of [.6,1]){const g=serve(stage);g.ps.forEach(p=>p.x=courtSide(p)*9);put(g,{x:-1.5,y,vx:v,team:0});run(g,6);assert(g.match.ball.x<0,`filet ${stage} ${v} ${y} : ${g.match.ball.x}`)}
});
test('nul ne passe dans le camp adverse, au sol, en l’air, par-dessus le filet ni en se téléportant',()=>{
 for(const stage of [7,8])for(let id=0;id<9;id++){
  const g=serve(stage,[id,(id+3)%9]),keys=['light','special','heavy','ult','jump','guard','grab'];g.ps.forEach(p=>p.x=courtSide(p));
  run(g,900,()=>{for(const p of g.ps){assert(p.x*courtSide(p)>=bodyHalf(p)-1e-6,`${stage} ${L.roster[p.id].name} ${p.x}`);assert(p.hp===0,'aucun dégât');p.meter=100}},
   i=>g.ps.map(p=>({x:-courtSide(p),y:i%50<12?1:0,jump:i%34<8,[keys[Math.floor(i/14)%7]]:i%14<7})));
 }
});
test('tirs et pouvoirs frappent le ballon, jamais l’adversaire',()=>{
 const g=serve(7,[2,4]),p=g.ps[0];Object.assign(p,{x:-6,act:null,face:1});put(g,{x:-3.2,y:1.2,team:1});g.start(p,'special');const e=seen(g);
 run(g,70,()=>{Object.assign(g.match.ball,g.match.ball.team===1?{x:-3.2,y:1.2,vx:0,vy:0}:{});return e.some(v=>v.type==='touch')});assert(e.some(v=>v.type==='touch'),'tir sur le ballon');assert.equal(g.match.ball.tag,'MATCH_BALL');assert.equal(g.ps[1].hp,0);
});
test('tennis : un rebond permis, le deuxième donne le point ; volée, effets, retour parfait, dehors',()=>{
 const g=serve(8);g.ps[1].x=13;put(g,{x:4,y:3,vx:.05,team:0});const e=seen(g);run(g,200,()=>g.points[0]);
 assert.equal(e.filter(v=>v.type==='ballbounce').length>=2,true);assert.deepEqual(g.points,[1,0],'deuxième rebond');assert.equal(e.find(v=>v.type==='point').why,'bounce');
 const v=serve(8);assert(hit(v,0,'side',{x:-7.1,y:1.2,vx:-.2,team:1},{x:-8.2,y:0}).vx>0,'volée');assert.equal(v.match.ball.team,0);
 // Un seul renvoi : la même équipe ne retouche pas la balle.
 const before=v.match.seq;assert.equal(playBall(v,v.ps[0],'side'),false);assert.equal(v.match.seq,before);
 // Lifté et coupé n'ont pas la même course ; le lifté plonge plus tôt.
 const spin=w=>{const h=serve(8);put(h,{x:-9,y:1.5,vx:.42,vy:.14,w,team:0});return ballPath(h).x};assert(spin(-.4)<spin(0)-.4&&spin(0)<spin(.4)-.2,`${spin(-.4)} ${spin(0)} ${spin(.4)}`);
 const o=serve(8);put(o,{x:14.4,y:2,vx:.05,team:0});run(o,200,()=>o.points[1]);assert.deepEqual(o.points,[0,1],'dehors : faute du frappeur');
 const f=serve(8),q=f.ps[0];Object.assign(q,{x:-8,act:null,face:1});put(f,{x:-7.3,y:1.2,vx:-.1,team:1});assert(playBall(f,q,'side',{quality:1,timed:true}));assert.equal(f.match.perfects[0],1);assert.equal(f.match.call.kind,'perfect');
});
test('score : formats, écart de deux points, balle de match, entraînement sans fin, service',()=>{
 const win=(g,by)=>{put(g,{x:by?-5:5,y:1.4,team:by});g.ps.forEach(p=>p.x=courtSide(p));const n=g.points[by];run(g,60,()=>g.points[by]>n);run(g,420,()=>g.match.state==='serve'||g.winner>=0)};
 const g=serve(7,[0,1],{target:3});win(g,0);assert.equal(g.match.server,0);win(g,1);assert.equal(g.match.server,1,'le gagnant sert');win(g,0);assert.equal(g.match.call.kind,'match');win(g,0);assert.equal(g.winner,0);assert.deepEqual(g.points,[3,1]);
 const t=serve(7,[0,1],{target:2,two:1});for(const by of [0,1,0,1,0])win(t,by);assert.equal(t.winner,-1,'3–2 ne suffit pas');win(t,0);assert.equal(t.winner,0);
 const free=duel(7,[0,1],{sport:1,target:1},2);win(free,0);win(free,0);assert.equal(free.winner,-1);
 const r=L.sportRules({sport:1,ballon:0,format:3,points:9,two:1,target:5},7);assert.deepEqual([r.sport,r.target,r.two],[true,9,1]);
 assert.equal(L.sportRules({sport:1,ballon:0,format:3,points:9,two:1,target:5},3).sport,false);assert.equal(L.sportRules({sport:1,ballon:1,format:3,points:9,two:1,target:5},3).two,0);
});
test('le même match se rejoue à l’identique, que l’écran lise la trajectoire ou non',()=>{
 const play=(stage,look)=>{const g=duel(stage,[2,4],{sport:1,target:5},1);let h=0;run(g,2400,()=>{if(look)ballPath(g);const b=g.match.ball;h=(h*31+Math.round(b.x*1e4)+Math.round(b.y*1e4))|0;return g.winner>=0},()=>[{x:0,y:0},null]);return h};
 for(const stage of [3,4,7,8])assert.equal(play(stage,true),play(stage,false),'arène '+stage);
});
test('sans la règle sport, le terrain et le combat d’origine sont intacts ; l’éditeur ne déborde pas sur les autres tailles',()=>{
 for(const stage of [7,8]){const g=duel(stage);assert.equal(g.match,null);assert(g.map.net&&!g.map.match);const s=serve(stage);assert.equal(s.map.net,null);assert.equal(s.map.edge,L.stageDefs[stage].match.edge)}
 L.arenaCustom[7]={ball:{radius:.9},match:{...L.stageDefs[7].match,net:4}};
 assert.equal(serve(7,[0,1],{size:4}).match.net,4);assert.equal(sports.volley.radius,.9);
 assert.equal(serve(7).match.net,2.9);assert.equal(sports.volley.radius,L.sportBase.volley.radius);delete L.arenaCustom[7];
});
