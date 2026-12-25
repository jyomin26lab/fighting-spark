'use strict';
// L'ORDINATEUR D'AVANT LA REFONTE (ai/), figé tel quel. Il ne joue plus dans le jeu : il sert de point de comparaison (tests/ia.cjs)
// et de pilote à l'empreinte du moteur (tests/ressenti.cjs), qui doit rester celle d'avant.
// Ordinateur de l'Arcade (rules.clever) : ce qu'il ajoute à cpu(). Il lit l'adversaire comme un joueur, avec un délai de réaction,
// et retient ses habitudes ; il n'a ni commande en avance, ni dégâts, ni ressource en plus.
function oldCleverCpu(g,p,q){
 const L=g.level,skill=clamp((L-.8)/2.2,0,1),M=(g.memo??={})[p.i]??={act:null,strike:1,guard:1},a=q.act,dx=q.x-p.x,dist=Math.abs(dx)/modOf(p,'size'),dir=Math.sign(dx)||p.face,edge=g.map.edge;
 if(a!==M.act){M.act=a;M.sure=g.rand()<skill;if(a){M.strike=M.strike*.9+(a.m.kind==='strike'&&dist<3.2);M.guard*=.9}}
 if(q.guard&&g.clock%20===0)M.guard=M.guard*.9+1;
 const late=Math.round(byLevel([26,19,14,11],L)),free=!p.act&&!p.stun&&!p.held&&!p.hold&&!p.down&&!p.reborn&&!p.tumble&&!q.inv&&!q.protect&&!q.reborn;
 if(!free||!skill)return null;
 // Un coup dans le vide se punit : la suite du geste laisse le temps de voir, d'avancer et de frapper.
 const end=a&&!a.charging?a.m.prep+a.m.active:0,rest=a?end+a.m.recovery-a.t:0;
 if(a&&M.sure&&!a.hit&&a.t>=end+Math.max(2,late-8)&&rest>5&&p.ground&&Math.abs(q.y-p.y)<1.2&&Math.abs(p.x)<edge-.8){
  if(dist>1.7)return {x:dir,y:0};
  p.face=dir;M.sure=false;p.brain=8;p.ai=neutral();return rest>22?{x:dir,y:0,heavy:!p.prev.heavy}:{x:0,y:0,light:!p.prev.light};
 }
 // Garde brisée ou long étourdissement au sol : un smash, chargé selon le temps qui reste.
 if(q.stun>34&&q.ground&&dist<1.8&&p.ground&&M.stunned!==g.clock-g.clock%90&&g.rand()<skill*.12){M.stunned=g.clock-g.clock%90;p.face=dir;p.brain=12;p.ai={...neutral(),charge:true};return {x:dir,y:0,heavy:true}}
 // Il garde le bord : un aérien contre celui qui remonte, tant qu'il lui reste son double saut pour revenir.
 const out=Math.abs(q.x)>edge+.4&&q.x*p.x>0&&!q.stun&&!q.ledge&&q.y<2&&q.y>-2;
 if(out&&!g.map.water&&Math.abs(q.x)<edge+2.6){
  if(M.trip===undefined||g.clock-M.trip>150){M.trip=g.clock;M.go=g.rand()<skill*.7}
  if(M.go){
   if(p.ground)return Math.abs(p.x)<edge-1.2?{x:Math.sign(q.x),y:0}:{x:Math.sign(q.x),y:0,jump:!p.prev.jump};
   if(p.jumps&&p.y>-.9&&Math.abs(p.x)<edge+1.5&&dist<1.8){M.go=false;return q.x*p.face>0?{x:dir,y:0,light:!p.prev.light}:{x:0,y:0,light:!p.prev.light}}
  }
 }
 return null;
}
function oldCpu(g,p,q){
 if(p.reborn)return rebirthCpu(g,p,q);
 if(p.id===BOSS)return chimera.think(g,p,q);
 // La cible tient debout sur un sol hors du terrain (plongeoir, plateforme flottante, toit voisin) : le terrain s'étend jusqu'à elle.
 // shortcut: pas de plan de parcours, l'ordinateur marche ou saute droit vers ce sol ; à revoir s'il se perd sur ces terrains.
 const chase=(q.ground||g.map.water!=null&&q.y<=g.map.water+.3)&&!q.stun&&Math.abs(q.x)>g.map.edge+.3&&p.x*q.x>=0&&q.y>-.5-(g.map.water?2:0);
 const edge=chase?Math.abs(q.x)+1.5:g.map.edge, dx=q.x-p.x, dist=Math.abs(dx)/modOf(p,'size'), dir=Math.sign(dx)||p.face;
 // Sous le niveau Sportif, il ne sait se servir de ses atouts que par moments, d'autant plus souvent que le niveau monte.
 const level=g.level, knows=level>=1||level>0&&(g.clock>>6)*.618%1<level, off=Math.abs(p.x)>edge-.2;
 if(p.ledge)return {x:-Math.sign(p.x),y:0,jump:p.ledge<24};
 // Tombé sur le sol extérieur d'un ring : sauter pour remonter.
 if(p.ground&&p.y<-.5&&Math.abs(p.x)<edge+2&&!chase)return {x:-Math.sign(p.x),y:0,jump:!p.prev.jump};
 // Un filet sépare les deux camps : le franchir d'un saut.
 if(p.ground&&g.map.net&&p.x*q.x<0&&Math.abs(p.x)<1.2)return {x:dir,y:0,jump:!p.prev.jump};
 // Frappé, il dévie son vol vers le centre et loin du bord menacé. Au niveau Découverte, il subit.
 if(p.flung===2&&knows)return {x:-Math.sign(p.vx),y:p.vy>Math.abs(p.vx)?-1:1};
 // En culbute, il tente le rattrapage juste avant le sol ; au sol, il varie sa relevée et son moment.
 if(p.tumble&&knows&&p.vy<0&&!p.techLock&&p.y+p.vy*9<g.floorAt(p.x,p.y)&&g.rand()<byLevel([0,.035,.075,.11],level))return {x:g.rand()<.5?0:g.rand()<.5?1:-1,y:0,guard:true};
 if(p.down){
  if(p.down.t<feel.downMin||g.rand()>byLevel([.03,.07,.12,.15],level))return neutral();
  const r=g.rand(),away=Math.abs(p.x)>edge-3?-Math.sign(p.x):-dir;
  return dist<1.9&&r<.3+.08*level?{x:0,y:0,light:!p.prev.light}:r<.7?{x:r<.55?away:dir,y:0}:{x:0,y:1};
 }
 if(p.bubbled)return {x:0,y:0,light:!p.prev.light&&g.rand()<.05+.05*level};
 // Mako nage jusque sous la cible. Plus le niveau monte, plus elle retient son souffle.
 if(p.deep)return {x:dist>.25?dir:0,y:0,special:q.bubbled?q.bubbled>6:p.deep.n<(dist<.8?byLevel([8,18,27,30],level):100)};
 const plan=g.clever&&oldCleverCpu(g,p,q);if(plan)return plan;
 if((off||p.y<-.1&&!chase)&&!p.ground){
  const u={x:-Math.sign(p.x)*.91,y:0};
  p.brain=0;
  if(p.jumping&&p.vy>0)u.jump=true;
  if(p.vy<0&&p.y<.3&&!p.act&&!p.stun){
   if(p.jumps&&p.y>-2.25)u.jump=!p.prev.jump;
   else if(!p.upUsed){u.y=1;u.special=!p.prev.special}
  }
  if(p.act?.key==='specialU'){u.y=1;if(p.id===0&&p.y<-.3)u.x=0}
  if(p.id===7&&p.act?.key==='specialU'&&p.vy<.06&&p.y<1)u.special=!p.prev.special;
  if(p.glide&&p.vy<=0)u.special=true;
  return u;
 }
 if(p.hold)return {x:Math.sign(p.x)||p.face,y:0};
 const wait=(q.reborn||q.protect)&&rebirthRespect(g,p,q);if(wait)return wait;
 // Ewan dose son lob pour tomber sur la cible, ou sur le trou si elle est auprès.
 const well=p.hole&&Math.abs(q.x-p.hole.x)<2.2+.4*p.hole.n&&Math.abs(q.y-p.hole.y)<2?p.hole:null;
 // Il charge ses smashs selon son niveau, puis relâche.
 if(p.act?.loadAt&&p.act.t<=p.act.loadAt&&p.ai?.charge)return {x:0,y:0,heavy:p.act.charge<byLevel([8,18,30,38],level)};
 if(p.act?.charging&&p.act.key==='special'&&p.act.charge<(p.id===8?(Math.abs((well||q).x-p.x)/60-.06)/.0032:p.id===3?q.act&&dist<3?20:1:(level+1)*6))return {x:0,y:0,special:true};
 // La poursuite de Lin file 5,7 unités devant elle : jamais vers le vide.
 if(p.act?.key==='specialD'&&(p.id===4||p.id===5)&&p.act.t===10&&(!books[p.id].follow?.dash||Math.abs(p.x+p.face*20*books[p.id].follow.dash)<edge))return {x:p.id===4&&Math.abs(p.x)<edge-5?dir:0,y:0,special:true};
 if(knows&&!p.stun){
  // Chacun exploite sa mécanique, sauf au niveau Découverte.
  const b=p.ball;
  if(p.id===0&&b&&!b.returning&&!p.act&&b.age>8&&dist>2&&Math.abs(q.x-b.x)<1.2&&Math.abs(q.y-b.y)<1.8)return {x:0,y:-1,special:!p.prev.special};
  if(p.id===8&&b&&!b.plunge&&b.age>5&&!well&&Math.abs(q.x-b.x)<.6&&b.y>q.y+2)return {x:0,y:0,special:!p.prev.special};
  if(p.id===3&&p.act?.key==='specialU'&&p.act.t===15&&Math.abs(p.x)<edge-1&&q.y<p.y-1&&dist<2)return {x:0,y:0,special:true};
  if(p.id===4&&p.rhythm===13&&Math.abs(p.x)<edge-2&&g.rand()<level*.3){
   const used=[...(p.beatLinks||[]),p.beatKey],safe=Math.abs(p.x)<edge-5;
   if(safe&&!used.includes('specialF'))return {x:dir,y:0,special:true};
   if(!p.upUsed&&!used.includes('specialU'))return {x:0,y:1,special:true};
   if(!used.includes('special'))return {x:0,y:0,special:true};
  }
 }
 if(p.id===0&&p.ball?.bounces===1&&!p.ball.returning&&dist>2.3)return {x:Math.sign(p.ball.x-p.x),y:0};
 // La cible est piégée : Mako réagit tout de suite.
 if(p.id===7&&q.bubbled&&knows)p.brain=Math.min(p.brain,Math.max(2,4-level));
 if(--p.brain>0)return {x:p.ai.x*p.x>0&&Math.abs(p.x)>edge-.96?0:p.ai.x,y:p.ai.y,guard:p.ai.guard,heavy:p.ai.charge,jump:p.jumping&&p.vy>0};
 p.brain=Math.round(byLevel([24,13,7,5],level))+Math.floor(g.rand()*6);
 const r=g.rand(), u=p.ai=neutral(),M=g.memo?.[p.i];
 // Arcade, petites intensités : il hésite et laisse des ouvertures.
 if(g.clever&&level<1.5&&g.rand()<.4*(1-level/1.5))return u;
 if(Math.abs(q.x)>edge+1&&Math.abs(p.x)>edge-1.6&&dist>2.3)return u;
 // Emporté vers le vide : revenir avant d'attaquer.
 if(!p.ground&&Math.abs(p.x+p.vx*13)>edge){u.x=-Math.sign(p.x);return u}
 const threat=q.act&&q.act.t<q.act.m.prep+q.act.m.active&&dist<2.65&&(!M||q.act.t>=byLevel([22,16,12,10],level));
 const ball=q.ball&&!q.ball.hit&&!q.ball.returning&&Math.abs(q.ball.x-p.x)<3.15&&(p.x-q.ball.x)*q.ball.vx>0;
 if(q.hole&&p.ground&&!p.act&&Math.abs(q.hole.x-p.x)<2&&Math.abs(q.hole.y-p.y)<1&&r<level*.13){
  // Frapper le drapeau pour affaiblir le trou noir.
  u.x=Math.sign(q.hole.x-p.x)||p.face;u.light=true;return u;
 }
 // Il a retenu les habitudes : garder contre qui frappe toujours de près, saisir qui garde toujours.
 if(M&&p.ground&&!p.act&&!q.act&&dist<2.3&&level>1.5&&g.rand()<.16*(level-1.5)){
  if(M.guard>4){p.face=dir;u.grab=dist<1.5;u.x=dist<1.5?0:dir;return u}
  if(M.strike>5&&p.shield>45){u.guard=true;return u}
 }
 if(q.down&&knows&&dist<1.9&&!p.act&&p.ground&&r<.6){
  // Une cible allongée : un coup bas pour la suivre, ou la garde pour attendre sa relevée.
  p.face=dir;if(r<.4){u.y=-1;u[r<.12?'heavy':'light']=true}else u.guard=true;
 }else if(q.deep&&dist<2.4&&r<level*.36&&p.ground&&!p.act){
  // Contre un aileron : un coup bas, ou la garde avant le geyser.
  if(r<level*.2){p.face=dir;u.y=-1;u.light=true}else u.guard=true;
 }else if((threat||ball)&&!p.protect&&r<level*.24&&!p.act&&p.shield>24){
  if(threat&&(p.id===1||p.id===2||p.id===6)&&q.act.m.kind==='strike'&&r<.28){u.y=-1;u.special=true}
  else if(p.id===3&&p.ground&&r<.16){u.y=-1;u.special=true}
  else {u.guard=true;if(threat&&q.act.m.kind!=='strike')u.y=-1;else if(r<.11)u.x=-dir}
 }else if(p.id===2&&p.ball&&!p.ball.returning&&p.ball.age>6&&Math.abs(p.ball.x-p.x)<2.6&&p.ball.y>p.y+1&&(p.ball.level||1)<3&&dist>(p.ball.hit?1:3)&&knows){
  u.x=dir;if(p.ground)u.jump=true;else u.light=true;
 }else if(Math.abs(p.x)>edge-1.6&&p.vx*p.x>0&&p.ground&&p.id===0&&Math.abs(p.vx)>.12){
  u.y=-1;u.special=true;
 }else if(p.id===5&&q.mark&&dist<3.5&&Math.abs(q.y-p.y)<1.3&&r<.5){
  u.x=dir;u.special=true;
 }else if(p.meter>=100&&p.ground&&knows&&dist<books[p.id].ult.range&&Math.abs(q.y-p.y)<1.6&&!q.inv&&r<.4){
  // Portée utile propre à chaque ultime.
  p.face=dir;u.ult=true;
 }else if(p.id===7&&p.ground&&Math.abs(q.y-p.y)<1.6&&(q.bubbled?dist<5:p.air>1&&dist>1.3&&dist<6)&&r<(q.bubbled?.9:.2)){
  // Sous la bulle s'il reste du temps, sinon une puissante vers le haut.
  if(q.bubbled&&q.bubbled<26&&dist<1.6){p.face=dir;u.y=1;u.heavy=true}else u.special=true;
 }else if(p.id===7&&knows&&!p.bubble&&!q.bubbled&&!q.dry&&dist>1.8&&dist<3.6&&r<.36){
  p.face=dir;u.y=-1;u.special=true;
 }else if(p.id===8&&p.ground&&!p.hole&&dist>1.6&&dist<7&&r<.34){
  p.face=dir;u.y=-1;u.special=true;
 }else if(p.id===8&&p.ground&&!p.ball&&(well?Math.abs(well.x-p.x)>1.5:dist>3)&&r<(well?.8:.5)){
  // Drive à hauteur de cible, lob au-dessus des obstacles.
  p.face=well?Math.sign(well.x-p.x):dir;u.special=true;if(Math.abs((well||q).y-p.y)<.8&&r<(well?.45:.3))u.x=p.face;
 }else if(dist>2.03||q.y-p.y>2.4){
  u.x=dir;
  if(q.y-p.y>2.4&&p.vy<=0)u.jump=true;
  else if(q.y<p.y-2&&p.ground&&p.y>0)u.y=-1;
  else if((p.id===0||p.id===2)&&p.face===dir&&!p.ball&&r<.4){u.special=true;u.x=0}
  else if(dist<5.2&&r<.35)u.special=true;
 }else if(r>.09*(2-level)){
  if(p.ground&&p.face!==dir){u.x=dir;u.light=true}
  else if(p.meter>=100&&dist<1.6&&Math.abs(p.x)<edge-1)u.ult=true;
  else if(q.guard||r<.22)u.grab=true;
  else if(r<.45){u.special=true;u.x=p.id===1||p.id===6&&p.arms<2?0:r<.32||p.id===7?dir:0;if(p.id>=4&&p.id!==7&&p.id!==6&&r>.37)u.y=-1}
  else if(r<.67){u.heavy=true;u.charge=r<.53;if(q.y>p.y+.6||r>.62)u.y=1;else if(r<.5)u.y=-1;else u.x=dir}
  else {u.light=true;u.x=r>.8?dir:0;u.y=q.y-p.y>1?1:q.y<p.y-.4||r>.93?-1:0}
 }
 if(p.x*u.x>0&&Math.abs(p.x)>edge-1.05)u.x=0;
 // Les ultimes qui foncent (Naël, Malo) ne partent pas vers le vide : un coup normal à la place, sinon il restait figé au bord, jauge pleine.
 // shortcut: l'élan est compté sur la phase active seulement, à revoir si un ultime glisse au-delà.
 if(u.ult&&Math.abs(p.x+p.face*(books[p.id].ult.dash||0)*books[p.id].ult.active)>edge){u.ult=false;u.light=true}
 if(p.id===3&&!p.ground&&Math.abs(p.x)>edge-3.2&&!u.y)u.special=false;
 // Pas de spécial bas en l'air au ras du vide : il tomberait avec.
 if(feel.steady&&!p.ground&&u.y<0&&Math.abs(p.x)>edge-1.6)u.special=false;
 if(p.x*dir>0&&Math.abs(p.x)>edge-5.7&&u.special&&u.x){u.special=false;u.light=true;u.x=0}
 return u;
}
