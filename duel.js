'use strict';
// Écarts d'un combattant par rapport à sa fiche (mode Arcade, arcade/regles.js). Absents, ils valent 1, ou 0 pour un compte.
const modOf=(p,k,none=1)=>p.mods?.[k]??none;
// Écarts qui dépendent de la situation (pin's du mode Histoire). Lus seulement si la fiche en porte un.
const SITUATIONS={
 jambes:(g,p,q,m)=>p.id===2&&m.kind==='ball'||/j/i.test(shapeOf(p.body??p.id).poses[p.act?.key]?.limbs||''),
 varie:(g,p,q,m)=>q.stun>0&&g.clock-g.stats[p.i].lastHit<=36&&!(p.usage||[]).slice(0,2).includes(m.name),
 pres:(g,p,q)=>Math.abs(p.x-q.x)<1.2&&Math.abs(p.y-q.y)<1.2,
 contre:(g,p,q,m)=>m.kind==='counter'||!!q.act&&!q.act.hit&&q.act.m.kind==='strike'&&q.act.t<q.act.m.prep+q.act.m.active,
 plein:(g,p,q,m,charge)=>charge>=50
};
const situation=(g,p,q,m,charge)=>{let k=1;for(const s in SITUATIONS)if(p.mods?.[s]&&SITUATIONS[s](g,p,q,m,charge))k*=p.mods[s];return k};
const bodyOf=p=>p.mods?.body||bodies[p.id];
const airJumps=p=>1+modOf(p,'jumps',0);
const modded=(m,B)=>{const at=k=>m[k]??1;return {...m,body:{...B,walk:B.walk*at('speed'),run:B.run*at('speed'),dash:B.dash*at('speed'),air:B.air*at('air'),airAccel:B.airAccel*at('accel'),airTurn:B.airTurn*at('accel'),jump:B.jump*at('jump'),hop:B.hop*at('jump'),double:B.double*at('jump')*at('double')}}};
const area=(p,z)=>({...z,x:p.x+p.face*z.x,y:p.y+z.y});
// Sous le sol, seul l'aileron dépasse : les coups bas, les ondes et les plongeons l'atteignent.
const hurtbox=p=>p.deep?{x:p.x,y:p.y-.1,w:1,h:.5}:{x:p.x,y:p.y+1.1,w:p.id===3?1.18:.86,h:2.2};
const overlap=(a,b)=>Math.abs(a.x-b.x)*2<a.w+b.w&&Math.abs(a.y-b.y)*2<a.h+b.h;
const active=a=>a&&!a.charging&&a.t>=a.m.prep&&a.t<a.m.prep+a.m.active;
// Impact en cours d'une attaque à plusieurs impacts : le dernier dont la fenêtre est ouverte, -1 avant le premier.
const impactAt=a=>{const l=a.m.impacts,t=a.t-a.m.prep;let i=-1;while(i+1<l.length&&l[i+1].at<=t)i++;return i};
const strikeBox=p=>{
 const a=p.act;
 if(p.id===2&&a.key==='ult'){
  const n=a.t-a.m.prep;
  return area(p,{x:.69+n*.68,y:.77+n*.215,w:1.04,h:1.14});
 }
 // Le mégalodon jaillit là où l'ombre s'est figée, pas devant Mako.
 if(p.id===7&&a.key==='ult')return {...a.m.zone,w:a.m.zone.w*(feel.volumes?.72:1),x:a.x,y:a.y+a.m.zone.y};
 return area(p,a.m.impacts&&a.m.impacts[Math.max(0,impactAt(a))].zone||a.m.zone);
};
// Le temps s'arrête pour les deux athlètes pendant l'annonce d'un ultime.
const superFreeze=38;
// Vitesse du lob d'Ewan selon la charge. L'ordinateur et le tracé d'aide s'en servent aussi.
const lobSpeed=charge=>.06+.0032*charge;
// Le recul perd la même quantité à chaque pas : il s'arrête net au lieu de traîner sans fin.
const recoil=.002;
const smooth=x=>{const t=clamp(x,0,1);return t*t*(3-2*t)};
// Courbe de vitesse d'une animation : u et le résultat vont de 0 à 1, chaque tronçon a son allure. Les deux bouts ne bougent
// jamais, donc l'image de contact tombe toujours sur le premier pas actif.
const paced=(u,speeds)=>{let sum=0,at=0;speeds.forEach((v,i)=>{sum+=v;at+=v*clamp(u*speeds.length-i,0,1)});return u+(at/sum-u)*Math.min(feel.remap,1.5)};
// smash : impulsion du stick + attaque ; tilt : stick droit réglé sur les directionnels.
const actions=['smash','tilt','jump','light','special','heavy','guard','grab','ult','stick'];
const bufferOf={jump:'bufJump',light:'bufAttack',tilt:'bufAttack',smash:'bufSmash',heavy:'bufSmash',stick:'bufSmash',special:'bufSpecial',ult:'bufSpecial',guard:'bufGuard',grab:'bufGrab'};
const attacks=['light','tilt','smash','heavy','stick'];
// Direction dominante d'une commande : une diagonale à peine relevée reste horizontale. Deux touches ensemble (diagonale exacte)
// comptent pour haut ou bas : l'autre servait à courir.
const upright=({x,y})=>y!==0&&(Math.abs(y)===Math.abs(x)||Math.abs(y)>=Math.abs(x)*(feel.flick?Math.tan(feel.sector*Math.PI/180):1));
// Premier pas où un coup rend la main : la fin du geste continue à l'écran, mais n'importe quelle commande peut l'interrompre.
// Match à deux camps : qui a touché la balle retrouve ses appuis plus tôt, l'échange continue.
const freeAt=a=>a.m.prep+a.m.active+(a.sport==='camp'?Math.round(a.m.recovery*.35):familyOf(a.key)&&familyOf(a.key)!=='special'?Math.round(a.m.recovery*(1-feel.faf)):a.m.recovery);
// Pourquoi une commande n'est pas partie (vue des commandes, à l'entraînement).
const blocker=p=>p.held?'refuse.held':p.down?'refuse.down':p.stun?'refuse.stun':p.hold?'refuse.throwing':p.act?'refuse.busy'+'|'+p.act.m.name:p.block?'refuse.blockstun':p.lag?'refuse.landing':p.guard?'refuse.shielding':p.ledge?'refuse.ledge':'refuse.unavailable';
// Étapes d'un smash, déduites de son avancée : le son, les effets et la vue des commandes lisent la même.
function smashState(a){
 if(!a?.key.startsWith('heavy'))return '';
 const {prep,active:on,recovery}=a.m,after=a.t-prep-on;
 return a.charging?a.charge>=60?'FULL_CHARGE':a.held<8?'CHARGE_START':'CHARGING':a.t<prep?a.held?'RELEASE':'STARTUP':after<0?'ACTIVE':after<recovery*.4?'FOLLOW_THROUGH':'RECOVERY';
}
// Valeur d'une table de l'ordinateur à un niveau quelconque : 0, 1 et 2 sont les trois niveaux du jeu, l'Arcade passe entre eux et monte à 3.
const byLevel=(t,L)=>{if(L in t)return t[L];const i=Math.min(t.length-2,Math.floor(L));return t[i]+(t[i+1]-t[i])*(L-i)};
// Ordinateur de l'Arcade (rules.clever) : ce qu'il ajoute à cpu(). Il lit l'adversaire comme un joueur, avec un délai de réaction,
// et retient ses habitudes ; il n'a ni commande en avance, ni dégâts, ni ressource en plus.
function cleverCpu(g,p,q){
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
function cpu(g,p,q){
 if(p.reborn)return rebirthCpu(g,p,q);
 if(p.id===9)return chimera.think(g,p,q);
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
 const plan=g.clever&&cleverCpu(g,p,q);if(plan)return plan;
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
// Surfaces de l'arène, construites d'après sa description. Propriétés : e restitution, keep part de la vitesse tangentielle
// gardée, hp résistance (cassable), splat vitesse qui colle au mur, instant vitesse qui le brise d'un coup,
// tech rattrapage permis, jump saut mural permis, net filet mou, body rayon du corps pour un objet fin (cerceau).
// Types de surface. Pleine : bloc avec dessus, flancs et dessous (blocks, d'après floorsOf). Traversable : simple dessus (shelves).
// Cassable : traversable tant qu'elle tient (planks). Décor : jamais ici, donc aucune collision (stades.js l'estompe au loin).
function arenaParts(m){
 const env={walls:[],ropes:[],posts:[],ceilings:[],goals:[],hoops:[],ramps:[],floats:[],planks:[],blocks:[],water:m.water??null},sides=[-1,1];
 if(m.planks){m.shelves=[...m.shelves];for(const [l,r,y,hp] of m.planks){const s=[l,r,y,0,0,0];m.shelves.push(s);env.planks.push({s,hp,max:hp,level:0,timer:0})}}
 // Sans points de vie, un mur ne casse pas (cage, roda).
 if(m.walls)for(const s of sides)env.walls.push({x:s*m.edge,n:-s,bottom:-1,top:m.walls.height,e:m.walls.e??.6,keep:.85,hp:m.walls.hp,max:m.walls.hp,
  splat:m.walls.splat??.75,instant:m.walls.instant??1.35,tech:true,jump:true,broken:false,timer:0,level:0,kind:'wallhit'});
 // Filet central : une face par côté, la bande du haut renvoie comme un poteau.
 if(m.net){for(const n of sides)env.walls.push({x:n*.06,n,bottom:-1,top:m.net.height,e:.35,keep:.6,net:true});env.posts.push({x:0,y:m.net.height,r:.06,e:.5,keep:.9,kind:'net'})}
 // Bandes de la patinoire : basses, très élastiques, on les franchit en sautant.
 // Match : les joueurs s'arrêtent au bord du sol, la balle sort dans le public.
 if(m.match?.half)for(const s of sides)env.walls.push({x:s*m.edge,n:-s,bottom:-1,top:60,e:.1,keep:.9,kind:'fence'});
 if(m.boards)for(const s of sides)env.walls.push({x:s*m.edge,n:-s,bottom:-1,top:m.boards,e:.75,keep:.95,kind:'board'});
 // Façades des immeubles : on s'y rattrape et on y rebondit (saut mural) pour franchir les vides.
 for(const [x,n,top] of m.facades||[])env.walls.push({x,n,bottom:-40,top:top-.05,e:.4,keep:.85,tech:true,jump:true});
 // Rampes en quart de lune aux deux bouts, fermées côté vide.
 if(m.ramps)for(const s of sides){env.ramps.push({s,a:m.edge-m.ramps.width,b:m.edge,h:m.ramps.height});env.walls.push({x:s*m.edge,n:s,bottom:-1,top:m.ramps.height-.05,e:.3,keep:.8})}
 // Plateformes flottantes : leur hauteur suit la houle (arenaTick).
 if(m.floats){m.shelves=[...m.shelves];m.floats.forEach((f,i)=>{const s=f.slice();m.shelves.push(s);env.floats.push({s,y:f[2],i})})}
 if(m.goals){
  const g=m.goals;m.shelves=[...m.shelves];
  for(const s of sides){
   env.goals.push({s,mouth:g.mouth,depth:g.depth,height:g.height,bulge:0,at:1});
   env.walls.push({x:s*(g.mouth+g.depth),n:-s,bottom:-1,top:g.height,e:.15,keep:.5,net:true});
   env.ceilings.push({l:s>0?g.mouth:-g.mouth-g.depth,r:s>0?g.mouth+g.depth:-g.mouth,y:g.height,e:.5});
   env.posts.push({x:s*g.mouth,y:g.height,r:g.wide?.2:.14,e:g.e??.75,keep:.9,kind:'post'});
   // Le toit du but se traverse par en dessous et porte un combattant par au-dessus.
   m.shelves.push(s>0?[g.mouth,g.mouth+g.depth,g.height+.12]:[-g.mouth-g.depth,-g.mouth,g.height+.12]);
  }
 }
 if(m.hoops){
  const h=m.hoops;
  for(const s of sides){
   const board=s*(h.x+h.r+.2);
   env.hoops.push({s,x:s*h.x,y:h.y,r:h.r,shake:0});
   for(const k of [-1,1])env.posts.push({x:s*h.x+k*h.r,y:h.y,r:.11,e:h.e??.5,keep:.9,body:.15,kind:'rim'});
   // Panneau plein des deux côtés : deux faces opposées.
   for(const [x,n] of [[board,-s],[board+s*.12,s]])env.walls.push({x,n,bottom:h.y-h.low,top:h.y+h.up,e:.7,keep:.9,kind:'board'});
  }
 }
 if(m.ropes)for(const s of sides)env.ropes.push({...m.ropes,x:s*m.ropes.x,n:-s,pull:0,at:1,broken:false});
 const solids=floorsOf(m).filter(f=>f[3]);
 for(const [l,r,y] of solids){
  env.blocks.push({l,r,top:y,bottom:m.tip?-.9:-60,tip:m.tip});
  for(const n of sides){
   // Flanc : jusqu'au sol plein voisin s'il est plus bas, sinon jusqu'au vide. Les façades ont déjà le leur.
   const x=n<0?l:r,near=solids.find(f=>f[2]!==y&&Math.abs((n<0?f[1]:f[0])-x)<.01);
   if(near&&near[2]>=y||(m.facades||[]).some(f=>f[0]===x))continue;
   env.walls.push({x,n,bottom:near?near[2]-1:m.tip?-.9:-60,top:y-.05,e:.3,keep:.8});
  }
 }
 return env;
}
class Duel{
 constructor(ids=[0,1],stage=0,mode=1,level=1,rules={}){
  this.ids=ids.slice();this.stage=stage;this.map=makeMap(stage,rules.size??2,rules.sport);this.mode=mode;this.level=level;
  // Règles de l'arène : win 0 vies, 1 points (seuls les buts et paniers comptent) ; walls 0 définitifs, 1 rebâtis après 10 s,
  // 2 rebâtis à chaque sortie ; ropes 0 rebond, 1 sortie du ring éliminatoire, 2 cordes cassables.
  // Sans but, panier ni ring, une partie aux points ne pourrait jamais finir : elle se joue aux vies.
  this.rules={win:this.map.goals||this.map.hoops||this.map.ropes||this.map.net?.spike?rules.win??0:0,target:rules.target??5,walls:rules.walls??0,ropes:rules.ropes??0};this.points=[0,0];this.env=arenaParts(this.map);this.rally=0;this.rallyBy=-1;this.rallyAt=-999;
  // Match de ballon : toujours aux points, et sans chronomètre quand un filet sépare les camps.
  if(this.map.match)Object.assign(this.rules,{win:1,sport:1,two:rules.two??0});
  this.limit=this.map.match?.half?0:rules.minutes??5;this.stocks=rules.stocks??3;
  this.bodies=rules.bodies;this.mods=rules.mods?.map((m,i)=>modded(m,bodies[ids[i]]));this.gravity=rules.gravity??1;this.clever=!!rules.clever;
  this.frame=0;this.clock=0;this.cine=null;this.seed=rules.seed??32181;this.time=this.limit*3600;this.stop=0;this.winner=-1;this.sudden=false;
  this.stats=[0,1].map(()=>({hits:0,damage:0,blocks:0,best:0,streak:0,lastHit:-999}));
  this.dummy=0;this.percent=0;this.boxes=false;this.events=[];this.things=[];this.match=null;this.reset();if(rules.boss)chimera.setup(this,rules.boss);
 }
 rand(){return (this.seed=Math.imul(this.seed,1664525)+1013904223>>>0)/4294967296}
 // Un combattant neuf, avec ses écarts s'il en a.
 born(id,i,lives){const p=player(id,i,lives),mods=this.mods?.[i];if(id===9)chimera.born(p);if(this.bodies)p.body=this.bodies[i];if(mods)Object.assign(p,{mods,rest:0,jumps:1+(mods.jumps||0)});return p}
 reset(){this.ps=this.ids.map((id,i)=>this.born(id,i,this.stocks+(this.mods?.[i].lives||0)));this.ps[1].hp=this.percent;this.feedback=null;this.lastMove=null;this.cine=null;this.stop=0;this.events.length=0;this.things.length=0;if(this.map.match){newMatch(this);newPoint(this)}}
 emit(type,p,power=1,x=p.x,y=p.y+1,details){
  this.events.push({type,x,y,power,i:p.i,id:p.id,dir:p.face,key:p.act?.key||p.hold?.key,...details});
 }
 input(p,u){
  const flick=feel.flick&&u.flick?.id!==p.cmd.flick?u.flick:null,store=(key,x,y)=>p.buf[key]={ttl:feel[bufferOf[key]],x,y,air:feel.flick&&!p.ground};
  for(const key of actions){
   if(u[key]&&(!p.prev[key]||u.pressed?.[key])){
    // Une impulsion ne sert qu'une fois : elle change cette attaque en smash, pas la suivante.
    if(key==='light'&&flick){store('smash',flick.x,flick.y);p.cmd.flick=flick.id}
    else{const right=key==='stick'||key==='tilt';store(key,right?u.rx:u.x,right?u.ry:u.y)}
   }else if(p.buf[key]&&!this.stop&&!p.hitlag&&--p.buf[key].ttl<=0){delete p.buf[key];Object.assign(p.cmd,{lost:key,why:blocker(p),at:this.clock})}
  }
  // Attaque pressée juste avant l'impulsion : la commande en mémoire, ou le coup qui commence à peine, devient un smash.
  if(flick&&p.cmd.flick!==flick.id){
   const b=p.buf.light,a=p.act;
   if(b&&feel.bufAttack-b.ttl<=feel.preSmash){delete p.buf.light;store('smash',flick.x,flick.y);p.cmd.flick=flick.id}
   else if(!this.stop&&a?.src==='light'&&a.t<=feel.preSmash&&a.t<a.m.prep&&(p.ground?!/jab[23]/.test(a.key):a.key==='air')){p.act=null;store('smash',flick.x,flick.y);p.cmd.flick=flick.id}
  }
  // Rattrapage : une pression nette de garde ouvre 8 pas ; une autre n'en rouvre pas avant 24.
  if(u.guard&&!p.prev.guard&&(p.stun||p.tumble)&&!p.techLock){p.techWin=feel.techWindow+modOf(p,'tech',0);p.techLock=feel.techLockout}
  p.prev={...u};p.u=u;
 }
 start(p,key,charge=false){
  if(p.id===9)key=chimera.route(this,p,key);
  const m=p.id===9?chimera.tune(this,p,key,books[9][key]):books[p.id][key],loadAt=charge&&key.startsWith('heavy')?Math.round(m.prep*feel.chargeAt):0;
  p.act={key,m,t:0,charging:charge&&!loadAt,charge:0,hit:false,armored:false,loadAt,held:0};p.cmd.sink=p.squat=0;p.guard=false;p.jumping=false;p.run=0;
  if(m.air&&!p.ground){p.vx*=m.air.x;p.vy*=m.air.y}
  if(key!=='dodge'){
   if(feel.protectDrop)p.protect=0;p.inv=p.protect;
   if(p.i===0)this.lastMove={name:m.name,prep:m.prep,active:m.active,recovery:m.recovery,at:this.clock};
  }
  if(key.startsWith('special')||key==='follow'){p.callout={name:m.name,at:this.clock};this.emit('cast',p)}
  if(key==='ult'){
   if(p.id===2)p.ball=null;
   p.meter=0;this.stop=superFreeze;this.cine={i:p.i,t:0};this.emit('ult',p);
  }
  if(key==='specialU'){p.upUsed=true;p.vy=.15;p.ground=false;if(p.id===8)p.glide=60}
  if(key==='dodge'){p.roll=!p.ground&&(p.roll?p.roll+1:true);this.emit('dodge',p)}
  if(key.startsWith('jab')){p.combo=key==='jab'?1:key==='jab2'?2:0;p.chain=23}
  else p.combo=0;
  p.buf={};
  if(p.id===9)chimera.begin(this,p,key);
 }
 control(p){
  const u=p.u,live=feel.flick&&u.flick!==undefined;let b=p.buf;const f=fighters[p.id], B=bodyOf(p), edge=this.map.edge;
  if(p.bubbled&&Object.keys(b).length){
   // Marteler les boutons perce la bulle plus vite.
   p.bubbled=Math.max(0,p.bubbled-3);p.stun=Math.max(0,p.stun-3);p.buf={};
   if(!p.bubbled)this.emit('pop',p,1,p.x,p.y+1.1,{source:7});
  }
  // Annulation d'un plongeon : un saut ou un spécial haut après le sursis ; pressé trop tôt, il verrouille 30 pas.
  if(p.meteor&&p.stun&&!p.held&&(b.jump||b.special?.y>.5)){if(p.sursis){p.sursis=30;p.buf={}}else{p.stun=0;p.meteor=false;p.flung=0}}
  p.crouch=false;
  if(p.held||p.stun||p.hold)return;
  if(p.down){downedControl(this,p);return}
  // La culbute se quitte par n'importe quelle commande, une fois l'étourdissement fini.
  if(p.tumble&&(Object.keys(b).length||Math.abs(u.x)>.6))p.tumble=false;
  // Choc de garde : la garde reste levée, plus longtemps contre un coup lourd.
  if((p.block||p.lag)&&p.ground){p.vx=toward(p.vx,0,(p.block?.06:feel.landSlide)*(this.map.grip||1));return}
  if(p.ledge){
   if(b.jump||u.x*p.face>.4||u.y>.5){
    p.x=p.face*(-edge+.48);p.y=0;p.ledge=0;p.ground=true;p.ledgeLock=35;
   }else if(u.y<-.5||u.x*p.face<-.4||!--p.ledge){
    p.ledge=0;p.ledgeLock=36;p.inv=p.protect;
   }else return;
  }
  // Yara enchaîne chaque spécial une fois par série. Sa flamme monte à chaque maillon.
  if(p.rhythm&&b.special){
   const used=[...(p.beatLinks||[]),p.beatKey];
   const {x,y}=b.special;
   const next=y&&Math.abs(y)>=Math.abs(x)?(y>0?'specialU':'specialD'):x?'specialF':'special';
   if(!used.includes(next)&&!(next==='specialU'&&p.upUsed)){
    if(next==='specialF')p.face=Math.sign(x);
    this.start(p,next);p.links=p.act.links=used;p.rhythm=0;
    this.emit('rhythm',p,used.length+1);return;
   }
  }
  if(p.act?.key==='specialD'&&b.special&&p.act.t>=6&&p.act.t<21&&(p.id===4||p.id===5)){
   const links=p.act.links;
   this.start(p,p.id===4&&b.special.x&&!links?.includes('specialF')?'specialF':'follow');p.act.links=links;return;
  }
  if(p.deep){this.swim(p);return}
  // Papillon : chaque brassée de plus coûte une bulle d'air et frappe de nouveau.
  if(p.id===7&&p.act?.key==='specialU'&&b.special&&p.act.t>=11&&p.air){
   const a=p.act;a.m={...books[7].specialU,damage:4,base:.17};a.t=a.m.prep;a.hit=false;a.strokes=(a.strokes||0)+1;
   p.air--;p.breath=0;p.buf={};p.vx=u.x*.3;p.vy=Math.max(.15,.31*u.y+.31*(1-Math.abs(u.x)));p.ground=false;this.emit('stroke',p,1+a.strokes);return;
  }
  // Ewan alourdit sa balle en plein vol : elle tombe à pic.
  if(p.id===8&&p.ball&&b.special&&!b.special.x&&!b.special.y){
   const o=p.ball;p.buf={};
   if(!o.plunge&&!o.reflected&&o.age>4){Object.assign(o,{plunge:true,vx:0,vy:-.5});this.emit('plunge',p,1,o.x,o.y)}
   return;
  }
  // Malo choisit le moment où il retombe.
  if(p.id===3&&p.act?.key==='specialU'&&b.special&&p.act.t>=9){this.start(p,'follow');return}
  // Un jab qui a touché enchaîne le suivant dès la fin de sa phase active : la série légère est garantie.
  const j=p.act;if(j?.hit&&(j.key==='jab'||j.key==='jab2')&&j.t>=j.m.prep+j.m.active&&b.light&&Math.abs(b.light.x)<.5&&Math.abs(b.light.y)<.5){this.start(p,j.key==='jab'?'jab2':'jab3');return}
  // Fenêtres d'annulation posées dans SPARK STUDIO.
  if(p.act?.m.cancel&&Object.keys(b).length&&p.act.m.cancel.some(c=>p.act.t>=c.from&&p.act.t<=c.to&&(!c.hit||p.act.hit)))p.act=null;
  if(p.act){
   if(!feel.faf||p.act.t<freeAt(p.act)||!(Object.keys(b).length||u.guard||p.ground&&Math.abs(u.x)>.48))return;
   p.act=null;
  }
  // Au stick, descendre d'une plateforme attend quelques pas : « bas + attaque » y donne un coup bas, pas une chute.
  let sink=p.downTap;
  if(live){if(p.downTap)p.cmd.sink=feel.smashWindow;sink=u.y<-.5&&p.cmd.sink&&!--p.cmd.sink}
  if(p.ground&&p.y>0&&u.y<-.5&&!b.special&&!b.heavy&&!b.light&&!b.guard&&!b.stick&&!b.smash&&!b.tilt&&sink){
   p.drop=10;p.ground=false;p.vy=-.12;
  }
  // Saut mural : en l'air contre un mur, sauter repart dans l'autre sens sans user le double saut.
  if(b.jump&&!p.ground&&p.wall&&this.clock-p.wall.at<5){p.vx=p.wall.n*.22;p.vy=.4/Math.sqrt(f.weight);p.fast=false;p.hang=0;p.face=p.wall.n;p.wall=null;delete b.jump;this.emit('walljump',p,1,p.x,p.y+1);return}
  if(b.jump&&(p.ground||p.jumps||p.coyote)&&!p.squat){
   if(p.ground&&feel.squat)p.squat=feel.squat+1;else this.jump(p);
   delete b.jump;
  }
  if(p.squat&&!--p.squat&&p.ground)this.jump(p);
  // Relâcher le saut le raccourcit en douceur, jusqu'à la vitesse du petit saut.
  if(p.jumping&&!u.jump&&p.vy>B.hop){p.vy=Math.max(B.hop,p.vy-feel.hopCut);if(p.vy===B.hop)p.jumping=false}
  // Bas + attaque en l'air : le coup d'abord, la chute rapide se demande à part.
  if(!p.ground&&u.y<-.5&&p.vy<0&&!(live&&attacks.some(k=>b[k])))this.plunge(p);
  const shift=p.guard&&u.guard&&((Math.abs(u.x)>.48&&Math.abs(p.wasX)<=.48)||p.downTap);
  // Une course établie passe en garde : la roulade demande une nouvelle impulsion.
  const brake=live&&p.ground&&p.run>8&&!shift;if(brake&&u.guard)delete b.guard;
  if((b.guard||shift)&&!brake&&(u.x||u.y||!p.ground)&&(p.ground||p.roll<=modOf(p,'dodges',0))){
   p.vx=u.x*.256;p.vy=p.ground?0:u.y*.237;this.start(p,'dodge');return;
  }
  if(p.mods&&!p.guard)p.leve=this.clock;
  p.guard=!!(p.ground&&u.guard&&p.shield>0);
  if(p.guard&&feel.flick){
   // Sortir de la garde sans la baisser : saisie (ou attaque), smash haut, spécial haut. La garde levée a consommé sa pression.
   delete b.guard;
   if(b.light&&!b.grab)b.grab=b.light;
   const out=['grab','special','smash','stick','heavy'].find(k=>b[k]&&(k==='grab'||b[k].y>0&&upright(b[k])));
   if(out){p.guard=false;b=p.buf={[out]:b[out]}}
  }
  if(p.guard){
   p.vx=toward(p.vx,0,.06*(this.map.grip||1));
   if((p.shield-=.7*modOf(p,'guard'))<=0){p.stun=65;p.guard=false;p.shield=0;this.emit('break',p)}
   return;
  }
  // Un coup demandé en l'air ne ressort pas au sol bien après la réception.
  if(p.ground)for(const k of attacks)if(b[k]?.air&&feel[bufferOf[k]]-b[k].ttl>3)delete b[k];
  if(p.order&&chimera.obey(this,p))return;
  const key=['ult','grab','special','smash','stick','heavy','tilt','light'].find(k=>b[k]&&(k!=='ult'||p.meter>=100));
  if(key){
   if(feel.flick&&Math.hypot(b[key].x,b[key].y)<feel.tiltAt)b[key].x=b[key].y=0;
   const {x,y}=b[key],vert=key==='special'?y!==0&&Math.abs(y)>=Math.abs(x):upright(b[key]), hor=!vert&&x;
   if(hor&&(p.ground||key==='special'))p.face=Math.sign(x);
   if(key==='ult'||key==='grab')this.start(p,key);
   else if(key==='special'){
    const s=vert?(y>0?'specialU':'specialD'):hor?'specialF':'special';
    if(s==='specialU'&&p.upUsed)return;
    if(s==='specialF'&&p.id===0&&!p.ground){
     if(p.cross>=(p.bonus?2:1))return;
     if(p.cross++)p.bonus=false;
    }
    if(s==='special'&&p.ball){if(!p.ball.reflected)p.ball.returning=true;p.buf={};return}
    if(p.ball?.reflected&&s==='specialD')return;
    this.start(p,s,s==='special'&&[2,3,6,8].includes(p.id));
   }else if(!p.ground)this.start(p,vert?(y>0?'airU':'airD'):hor?(x*p.face<0?'airB':'airF'):'air');
   // Bouton Puissante, stick droit, ou impulsion + attaque : le même smash, chargé tant que sa commande reste tenue.
   else if(['smash','heavy','stick'].includes(key)){this.start(p,vert?(y>0?'heavyU':'heavyD'):'heavy',key!=='stick'||!!feel.chargeAt);p.act.src=key==='smash'?'light':key}
   else this.start(p,vert?(y>0?'up':'down'):hor?(p.run>8&&key==='light'?'dash':'side'):['jab','jab2','jab3'][p.chain?p.combo:0]);
   if(key==='light'&&p.act)p.act.src='light';
   return;
  }
  p.crouch=!!feel.knockdown&&p.ground&&!u.x&&u.y<-.5;
  if(p.ground&&u.x){
   if(p.face*u.x<0&&Math.abs(p.vx)>.12)this.emit('turn',p,1,p.x,p.y);
   p.face=Math.sign(u.x);
  }
  // En vol, la course est gardée en mémoire : on retombe en courant.
  p.run=Math.abs(u.x)<=.7?0:p.ground?p.run+1:feel.runRamp&&p.vx*u.x>0?p.run:0;
  if(p.id===3&&p.ground&&p.run&&p.run%36===0)this.gain(p,'rocks');
  // Le joueur ne dirige que sa propre vitesse : le recul (rx) continue de s'éteindre à côté.
  p.flung=p.flung&&!p.ground&&Math.abs(p.vx)>B.air;
  if(!p.ground){p.vx=p.rx+this.drift(p,p.vx-p.rx,B.air,1);return}
  const v=p.vx-p.rx,fast=feel.runRamp?smooth(p.run/feel.runRamp):+(p.run>6),target=u.x*(!p.run?B.walk:fast===1?B.run:B.dash+(B.run-B.dash)*fast);
  p.vx=p.rx+toward(v,target,(!u.x?B.decel:v*u.x<0?B.turn:B.accel)*(this.map.grip||1));
 }
 jump(p){
  const air=!p.ground&&!p.coyote,B=bodyOf(p);
  if(air)p.jumps--;
  if(!p.ground){if(p.vx*p.u.x<0)p.vx*=feel.doubleTurn}else p.vx*=p.run>6?feel.runJump:feel.dashJump;
  p.vy=air?B.double:B.jump;p.coyote=p.hang=0;p.ground=p.fast=false;p.jumping=true;this.emit('jump',p);
 }
 // Chute rapide : voulue par le joueur, plus rapide que la chute libre, atteinte en quelques pas.
 plunge(p){p.fast=true;if(p.vy>-feel.fastFall)p.vy=Math.max(-feel.fastFall,p.vy-feel.fastPull)}
 // Dérive aérienne : accélérer, se retourner, lâcher le stick et dépasser sa vitesse ont chacun leur taux.
 drift(p,v,max,control){
  const B=bodyOf(p),x=p.u.x,to=x*max,near=feel.apexControl>1&&!p.stun?1+(feel.apexControl-1)*(1-smooth(Math.abs(p.vy)/feel.apexZone)):1;
  return toward(v,to,(!x?B.airFriction:v*x<0?B.airTurn*near:Math.abs(v)>Math.abs(to)?B.airKeep:B.airAccel*near)*control);
 }
 // Allure d'un corps. Une projection garde sa trajectoire exacte (position, recul, gravité et étourdissement avancent ensemble) :
 // seule la vitesse de défilement change, vive à l'impact puis de plus en plus posée. Distance et pourcentage de KO sont inchangés.
 launchPace(p){
  if(!p.stun||!p.flung||p.bubbled)return 1;
  const a=feel.launchStart,b=feel.launchEnd;return a===b?a:b+(a-b)*(1-smooth(((p.fly||0)-5)/16));
 }
 // Allure verticale hors projection : montée et chute ont chacune leur durée, le passage de l'une à l'autre est continu.
 // Remontées, plongeons, ultimes et esquives gardent leur vitesse et leur portée.
 climbPace(p){
  const a=p.act,k=a?.key;
  if(p.stun||p.hold?.key==='ult'||a&&(a.fly||k==='dodge'||k==='ult'||k==='follow'||k==='specialU'&&a.t<a.m.prep+a.m.active))return 1;
  const B=bodies[p.id];return B.fall+(B.rise-B.fall)*smooth((p.vy/feel.apexZone+1)/2);
 }
 // Avec un filet, il n'y a pas d'adversaire à atteindre : les pouvoirs qui cherchent une cible visent la balle, dans leur camp.
 target(p,far=false){
  const q=this.ps[1-p.i],m=this.match;if(!m?.camps)return q;
  const s=courtSide(p);return {...q,x:far?999:s*clamp(m.ball.x*s,.9,m.half),y:far?0:Math.max(0,m.ball.y-1.1),inv:0,held:false,ledge:0,hole:null,act:null};
 }
 action(p){
  const a=p.act;if(!a||p.still)return;
  const {key:k,m,t}=a, u=p.u,q=this.target(p);
  // Smash : la préparation mène à la pose de charge, qui se tient tant que la commande est tenue ; le relâcher joue la suite du geste.
  if(a.loadAt&&t===a.loadAt&&!a.held&&u[a.src]){a.charging=true;this.emit('charge',p)}
  if(a.charging){
   if(u[k==='special'?'special':a.src||'heavy']&&(a.loadAt?a.held<(m.chargeMax||60)+feel.chargeHold:a.charge<60)){
    const was=a.charge;a.held++;a.charge=Math.min(60,was+modOf(p,'charge')*60/(m.chargeMax||60));p.vx*=.78;
    if(a.loadAt&&was<60&&a.charge===60)this.emit('full',p);
    return;
   }
   a.charging=false;if(a.loadAt)this.emit('release',p,a.charge/60);
  }
  if(m.cues)for(const e of m.cues)if(e.when!=='hit'&&e.f===t)this.emit('cue',p,1,p.x,p.y+1,{cue:e});
  if(k==='dodge'){
   if(active(a))p.inv=Math.max(p.inv,2);
   if(t>14){p.vx*=feel.dodgeKeep;p.vy*=.8}
   return;
  }
  if(wakeKeys.includes(k)&&k!=='getup'){wakeAction(this,p,a);return}
  if(k==='getup')wakeAction(this,p,a);
  if(k==='specialF'&&t===m.prep+m.active)p.vx*=feel.specialKeep;
  if(k==='dash'&&p.id===2&&t<5){p.vx=-p.face*.06;if(t)p.inv=Math.max(p.inv,1)}
  const move=feel.steady?movementModes[movementOf(k)]:{};
  if(p.ground)p.vx*=1-(move.slide??feel.attackSlide)*(this.map.grip||1);
  else{
   p.vx=this.drift(p,p.vx,feel.aerialSpeed||bodyOf(p).air,m.air?feel.aerialControl*m.air.ctl:.5);
   if(m.air){
    if(t===m.prep){p.vx+=p.face*m.air.push*(k==='airB'?-1:1);if(m.air.stall&&!p.stalled){p.stalled=true;p.fast=false;a.stall=m.air.stall}}
    // Chute rapide pendant un coup aérien : une nouvelle pression vers le bas, une fois le sommet passé.
    if(!a.stall&&(p.downTap&&t&&p.vy<0||p.fast))this.plunge(p);
   }
  }
  if(t===m.prep&&m.lift){p.vy=m.lift;p.ground=false}
  if(t===m.prep){
   if(m.kind==='shot')this.shoot(p,a);
   else if(m.kind!=='pose')this.emit('swish',p);
   if(m.kind==='wave'){
    // La lame de Téo fend l'air et soulève. Le courant d'Aya rase le sol et ramène.
    // Le souffle du tigre d'Arun part du poing, à hauteur de poitrine, et garde la charge.
    p.wave=p.id===1?{x:p.x+p.face*.5,y:p.y+.75,vx:p.face*.33,vy:0,age:0,w:1.5,h:1.4,life:17}:
     p.id===6?{x:p.x+p.face*.95,y:p.y+1.25,vx:p.face*.27,vy:0,age:0,w:1.3,h:1.15,life:21,charge:a.charge}:
     {x:p.x+p.face*.62,y:p.y+1.01,vx:p.face*.29,vy:0,age:0,w:1.04,h:1.87,life:22};
    p.vx=-p.face*.052;
   }
   if(m.kind==='bubble'){
    if(p.bubble)this.emit('pop',p,1,p.bubble.x,p.bubble.y);
    p.bubble={x:p.x+p.face*1.05,y:p.y+1.2,vx:p.face*.062,age:0};this.emit('bubble',p,1,p.bubble.x,p.bubble.y);
   }
   if(k==='specialF'&&p.id===5){
    // Pas d'ombre : il réapparaît au contact si la cible est sur sa ligne.
    const dx=(q.x-p.x)*p.face,near=Math.abs(q.y-p.y)<1.4&&dx>0&&dx<3.7;
    let x=p.x+p.face*(near?Math.max(0,dx-.86):2.4);
    if(p.ground)x=clamp(x,-this.map.edge+.2,this.map.edge-.2);
    this.warp(p,x,p.y);
   }
   // Le genou volant décolle du sol et passe au-dessus des balayages.
   if(k==='specialF'&&p.id===6&&p.ground){p.vy=.23;p.ground=false}
   // Le genou du tigre quitte le sol : Arun bondit derrière son genou.
   if(k==='heavyU'&&p.id===6&&p.ground){p.vy=.19;p.ground=false}
   if(k==='ult'&&p.id===2)this.emit('pass',p);
   if(k==='ult'&&p.id===0){
    if(!q.inv&&!q.held&&Math.abs(q.x-p.x)<5.5&&Math.abs(q.y-p.y)<4.5){
     p.face=Math.sign(q.x-p.x)||p.face;
     this.warp(p,q.x-p.face*.95,Math.max(q.y,p.y));
    }
    p.vy=.24;p.ground=false;
   }
   if(k==='specialD'&&p.id===0){
    p.vx=p.vy=0;p.inv=4;
    const b=p.ball;
    if(b&&!b.returning&&b.y>-.4&&Math.abs(b.x)<this.map.edge+.9){
     this.warp(p,b.x,clamp(b.y-.65,0,9.1));
     if(b.bounces===1)p.bonus=true;
     p.ball=null;this.emit('catch',p);
     p.bolt={x:p.x,y:p.y,age:0,hit:false};this.emit('bolt',p,1,p.x,p.y);
    }
   }
   // Un pas d'appui, jamais jusqu'à traverser la cible.
   if(move.step!=null){if(p.ground&&((q.x-p.x)*p.face<0||Math.abs(q.x-p.x)>pushWidth(p)+pushWidth(q)+.1))p.vx+=p.face*move.step}
   else if(k==='jab'||k==='jab2')p.vx=p.face*.075;
   if(k==='specialD'&&p.id===8&&p.y>-.1&&Math.abs(p.x)<this.map.edge){
    // Le drapeau se plante devant lui. Un seul trou à la fois.
    const x=clamp(p.x+p.face*.95,-this.map.edge+.6,this.map.edge-.6);
    p.hole={x,y:this.floorAt(x,p.y),n:1,age:0,life:3};this.emit('flag',p,1,x,p.hole.y);
   }
  }
  // Drive : le club frappe de près. S'il ne touche rien, la balle part.
  if(k==='specialF'&&p.id===8&&t===m.prep+1&&!a.hit&&!p.ball)this.shoot(p,a);
  if(k==='ult'&&p.id===7){
   // L'ombre suit la cible, se fige, puis le requin jaillit à cet endroit. Une course plus lente laisse plus de temps pour en sortir.
   if(t<m.prep-Math.ceil(8/feel.run)){
    a.x=clamp(p.x+clamp(q.x-p.x,-6.5,6.5),-this.map.edge+.7,this.map.edge-.7);
    a.y=this.floorAt(a.x,q.y);
    if(q.x!==p.x)p.face=Math.sign(q.x-p.x);
   }
   if(t===9)this.emit('splash',p,3,p.x,p.y);
   if(t>=9&&t<m.prep){p.inv=2;p.vx=0}
   if(t===m.prep){p.x=a.x-p.face*1.1;p.y=a.y;p.vx=0;p.vy=.37;p.ground=false;this.emit('geyser',p,5,a.x,a.y)}
  }
  // Le tourbillon attire avant de saisir.
  if(k==='ult'&&p.id===1&&t<m.prep+m.active&&!a.hit&&!q.inv&&!q.held&&Math.abs(q.y-p.y)<3){
   const dx=p.x-q.x;if(Math.abs(dx)<6.5&&Math.abs(dx)>.9)q.x+=Math.sign(dx)*.092;
  }
  if(k==='specialU')this.rise(p,a,t-m.prep);
  if(active(a)){
   if(k==='dash')p.vx=p.face*.18;
   if(m.carry){if(m.carry[0]!=null)p.vx=p.face*m.carry[0];if(m.carry[1]!=null)p.vy=m.carry[1]}
   if(k==='specialF')p.vx=p.face*m.dash;
   if(k==='ult'&&m.dash)p.vx=p.face*m.dash;
   if(k==='special'&&p.id===3)p.vx=p.face*.137;
   if(k==='specialF'&&p.id===4)p.vx=p.face*(u.x?.275:.127);
   
   if(k==='specialD'){
    if(p.id===4){p.inv=2;p.vx=p.face*.06}
    if(p.id===5)p.vx=-p.face*.13;
    if(p.id===3){
     p.vx=0;
     if(u.x)a.t=m.prep+m.active;
     else if(t===24&&p.ground)this.fracture(p);
    }
    if(p.id===0)p.vx=0;
   }
   if(k==='follow'&&m.dash)p.vx=p.face*m.dash;
   if(k==='special'&&p.id===7){
    // Elle entre dans le sol. Depuis les airs, elle pique d'abord jusqu'à lui ; au-dessus du vide, elle renonce.
    if(p.ground){p.act=null;p.deep={n:0,spent:0};p.vx=0;this.emit('splash',p,2,p.x,p.y)}
    else if(Math.abs(p.x)<this.map.edge){p.vy=-.5;p.vx*=.9;a.t--}
   }
   if(k==='follow'&&p.id===3){
    p.vx=u.x*.3;p.vy=-.53;
    if(p.ground&&t>m.prep){this.fracture(p,2.4);a.t=m.prep+m.active}
   }
  }
  if(p.id===9)chimera.act(this,p,a);
  // Déplacement dessiné dans SPARK STUDIO : la vitesse de chaque pas est l'écart entre deux images.
  if(m.path?.[t]){const [dx,dy]=m.path[t];p.vx=p.face*dx;a.fly=!!dy;if(dy){p.vy=dy;if(dy>0)p.ground=false}}
 }
 // Chaque athlète remonte à sa façon. n compte les pas depuis le départ, les angles partent de l'horizontale.
 rise(p,a,n){
  const {id,u}=p;a.fly=false;
  if(n<0||n>=a.m.active)return;
  // En ligne droite, sans pesanteur.
  const fly=(speed,angle)=>{const r=angle*Math.PI/180;p.vx=a.dir*speed*Math.cos(r);p.vy=speed*Math.sin(r);a.fly=true};
  if(!n){
   // Sans direction, il part devant lui, ou vers le terrain s'il est au-dessus du vide. Téo part en arrière.
   a.dir=Math.sign(u.x)||(Math.abs(p.x)>this.map.edge?-Math.sign(p.x):p.face);
   p.face=a.dir;p.ground=false;a.x=p.x;a.y=p.y;
   if(id===1){p.vx=a.dir*.29;p.vy=.4}
   if(id===2){p.vx=a.dir*.14;p.vy=.34}
   if(id===3)p.vy=.56;
   if(id===7){p.vx=u.x*.2;p.vy=.4}
   if(id===8){p.vx=u.x*.1;p.vy=.43}
   if(id===9){p.vx=a.dir*.1;p.vy=.55}
  }
  if(id===0){
   // L'éclair se brise à mi-course : le stick choisit le second trait.
   if(n===6){const s=u.x*a.dir;a.turn=s>.3?20:s<-.3?150:90;a.bend=[p.x,p.y]}
   fly(n<12?.46:.2,a.turn??50);
  }
  if(id===3)p.vx=u.x*.05;
  if(id===9)p.vx=toward(p.vx,u.x*.2,.02);
  // Téo prend appui sur son ballon levé : seconde impulsion, puis le salto.
  if(id===2&&n===8){p.vy=.4;p.vx=a.dir*.16;this.emit('bounce',p,1,p.x,p.y)}
  if(id===5&&n===3){
   // Lin frappe sur place, puis choisit son point d'arrivée, presque à plat ou à la verticale.
   const y=Math.max(.6,u.y),d=3.6/Math.hypot(u.x,y);
   this.warp(p,p.x+u.x*d,Math.min(9.1,p.y+y*d));p.vx=0;p.vy=.25;
  }
  if(id===4)fly(.32,5+6*n);
  if(id===6&&!a.hit)fly(n<12?.42:.26,65);
 }
 // La balle rentrée fait imploser le trou. Il grossit à chaque fois et s'effondre à la troisième.
 pot(p){
  const h=p.hole,n=h.n,m=books[8].well;
  p.ball=null;
  p.bolt={x:h.x,y:h.y,age:-6,hit:false,w:2.2+.7*n,h:2.1+.5*n,m:{...m,name:'move.implosion_n'+'|'+n,damage:m.damage+4*n,base:m.base+.04*n}};
  this.emit('pot',p,n,h.x,h.y);
  if(++h.n>3)p.hole=null;
 }
 warp(p,x,y){
  this.emit('warp',p,1,x,y,{fromX:p.x,fromY:p.y});
  p.x=x;p.y=y;p.ground=false;p.coyote=0;
 }
 // Hauteur du sol ou de la plateforme sous un point.
 floorAt(x,y){return floorsOf(this.map).filter(([l,r,h])=>x>=l&&x<=r&&h<=y+.3).pop()?.[2]??0}
 // Sous le sol : une bulle d'air toutes les 26 images. Relâcher le spécial ou manquer d'air fait surgir.
 swim(p){
  const d=p.deep,u=p.u,[l,r]=floorsOf(this.map).find(([l,r,h])=>p.x>=l&&p.x<=r&&Math.abs(h-p.y)<.01)||[p.x,p.x];
  if(u.x)p.face=Math.sign(u.x);
  p.vx=clamp(toward(p.vx,u.x*.27,.035),l+.3-p.x,r-.3-p.x);p.buf={};
  if(++d.n%26===0&&p.air){p.air--;d.spent++;p.breath=0;this.emit('stroke',p,d.spent,p.x,p.y)}
  if(d.n<8||u.special&&p.air)return;
  const n=d.spent;p.deep=null;this.start(p,'follow');
  const a=p.act;Object.assign(a,{x:p.x,y:p.y,spent:n,m:{...a.m,damage:a.m.damage+4*n,base:a.m.base+.035*n}});
  p.vx*=.3;p.vy=.3+.035*n;p.ground=false;this.emit('geyser',p,1+n,p.x,p.y);
 }
 // Petits dégâts sans recul : la bulle qui se referme.
 chip(p,q,n,name,count=1){
  const stats=this.stats[p.i];
  if(this.boss?.i===q.i)n=chimera.wound(this,p,q,n);else q.hp+=n;stats.hits++;stats.damage+=n;
  p.meter=clamp(p.meter+n*modOf(p,'meter'),0,100);q.meter=clamp(q.meter+n*.5*modOf(q,'meter'),0,100);
  this.feedback={i:p.i,name,at:this.clock,damage:n,count};
 }
 // La cible flotte sans défense. Elle s'échappe plus vite en martelant ses boutons.
 trap(p,q){
  const m=books[7].specialD,b=p.bubble;p.bubble=null;
  if(q.guard){this.hit(p,q,{...m,kind:'ball'},Math.sign(q.x-b.x)||p.face,0,false);this.emit('pop',p,1,b.x,b.y);return}
  if(q.hold){q.hold=null;p.held=false}
  this.chip(p,q,m.damage,m.name);
  Object.assign(q,{act:null,guard:false,ledge:0,deep:null,down:null,tumble:false,reaction:null,ground:false,jumping:false,rhythm:0,vx:0,vy:0,last:m.name,buf:{}});
  q.lastFrame=this.clock;q.bubbled=q.stun=Math.min(80,46+(q.hp>>2));q.dry=q.bubbled+150;
  this.emit('trap',p,1,q.x,q.y+1.1);this.stop=4;
 }
 // Ressources propres à un athlète, trois au plus.
 gain(p,k){
  if(p[k]>=3)return;
  p[k]++;this.emit('gain',p,1,p.x,p.y+1,{count:p[k]});
 }
 // Les rochers accumulés agrandissent la faille et partent avec elle.
 fracture(p,reach=4.2){
  p.quake={x:p.x,y:p.y,r:.45,age:0,hit:false,reach:reach+p.rocks*.85,rocks:p.rocks};
  this.emit('quake',p,1+p.rocks,p.x,p.y,{key:'specialD'});p.rocks=0;
 }
 // Lin laisse une ombre à la place du corps visé et réapparaît derrière l'attaquant.
 substitute(p,q){
  this.emit('swap',p);
  p.face=q.face;q.act=null;q.stun=20;q.vx=0;q.buf={};
  const edge=this.map.edge;let x=q.x-q.face*1.2;
  if(Math.abs(q.x)<edge)x=clamp(x,-edge+.2,edge-.2);
  this.warp(p,x,q.y);p.act=null;p.inv=12;p.vx=p.vy=0;
  this.seal(p,q);this.stop=9;
 }
 seal(p,q){
  q.seals=Math.min(3,(q.mark?q.seals:0)+1);q.mark=240;
  this.emit('seal',p,q.seals,q.x,q.y+1.1);
 }
 volley(p,vx,vy){
  const b=p.ball;
  b.level=Math.min(3,(b.level||1)+1);b.struck=p.act;
  const force=1+.15*(b.level-1);
  Object.assign(b,{vx:vx*force,vy,age:0,bounces:0,spin:0,effect:null,rolling:false,hit:false,returning:false});
  this.emit('volley',p,b.level,b.x,b.y);
 }
 fields(p,q){
  const w=p.wave,f=p.quake,z=p.bolt,b=p.bubble,o=p.hole,free=!q.held&&!q.inv;
  if(o){
   // Le trou noir attire la cible. Trois frappes sur le drapeau le referment.
   const dx=o.x-q.x,s=.016+.011*o.n;
   if(active(q.act)&&q.act!==o.struck&&q.act.m.zone.w&&strikes(q,{x:o.x,y:o.y+.9,w:.5,h:1.8})){o.struck=q.act;o.life--;this.emit('flag',p,0,o.x,o.y)}
   if(!o.life||++o.age>720)p.hole=null;
   else if(free&&!q.ledge&&Math.abs(dx)<2.3+.5*o.n&&Math.abs(q.y-o.y-1.2)<1.6)q.x+=clamp(dx,-s,s);
  }
  if(b){
   b.x+=b.vx;b.vx*=.97;b.y+=.004+.011*Math.sin(++b.age*.09);
   // Une frappe adverse la crève. Sinon elle dérive et se referme sur qui la touche.
   if(b.age>170||active(q.act)&&q.act.m.zone.w&&strikes(q,{...b,w:1.5,h:1.5})){p.bubble=null;this.emit('pop',p,1,b.x,b.y)}
   else if(free&&!q.dry&&b.age>4&&reaches({...b,w:1.35,h:1.35},q))this.trap(p,q);
  }
  if(w){
   w.x+=w.vx;
   if(++w.age>w.life||Math.abs(w.x)>15)p.wave=null;
   else if(free&&reaches(w,q,w.vx)){
    const dir=Math.sign(w.vx),before=q.hp;
    p.wave=null;
    this.hit(p,q,{...books[p.id][p.id===6?'special':'specialF'],kind:'ball'},dir,w.charge||0,false);
    // Le souffle éveille une paire de bras, deux s'il part chargé à fond.
    if(p.id===6&&q.hp>before)for(let i=w.charge>=60?2:1;i--;)this.gain(p,'arms');
    if(p.id===1&&q.hp>before&&q.stun){
     // Ramener la cible juste devant Aya, le temps d'une prise.
     q.flung=q.rx=q.ry=0;q.vx=clamp((p.x+dir*1.15-q.x)/15,-.36,.36);q.vy=.135;q.stun=24;q.face=-dir;
    }
   }
  }
  if(z){
   if(++z.age>6)p.bolt=null;
   else if(z.age<0){if(free&&Math.hypot(z.x-q.x,z.y-q.y)<3)q.x+=clamp(z.x-q.x,-.08,.08)}
   else if(!z.hit&&free&&reaches(z.m?{...z,y:z.y+z.h/2}:{x:z.x,y:z.y+1.5,w:2.3,h:3.4},q)){
    z.hit=true;this.hit(p,q,z.m||books[0].bolt,Math.sign(q.x-z.x)||p.face,0,false);
   }
  }
  if(f){
   f.r=Math.min(f.reach,.45+.4*f.age);
   if(++f.age>15)p.quake=null;
   else if(!f.hit&&free&&q.y>=f.y-.08&&q.y<f.y+.95&&Math.abs(q.x-f.x)<f.r+.43){
    f.hit=true;
    const m=books[3].specialD;
    this.hit(p,q,{...m,kind:'strike',damage:m.damage+3*f.rocks,base:m.base+.03*f.rocks},Math.sign(q.x-f.x)||p.face,0,false);
   }
  }
 }
 // À la fin de l'arrêt, le stick de la cible tourne sa trajectoire de 12° au plus et l'allonge ou la raccourcit de 8 %.
 influence(p){
  const {x,y}=p.u,n=Math.max(1,Math.hypot(x,y))*Math.hypot(p.vx,p.vy)||1;
  const turn=(p.vx*y-p.vy*x)/n*Math.PI/15,k=1+.08*(p.vx*x+p.vy*y)/n,c=k*Math.cos(turn),s=k*Math.sin(turn);
  [p.vx,p.vy]=[p.vx*c-p.vy*s,p.vx*s+p.vy*c];[p.rx,p.ry]=[p.vx,p.vy];p.flung=1;
 }
 physics(p){
  if(p.held||p.ledge||p.still||p.reborn)return;
  if(p.flung===2)this.influence(p);
  p.lastX=p.x;p.lastY=p.y;
  const e=this.map.edge, last=p.y,pace=this.launchPace(p),lift=pace*this.climbPace(p);p.fly=p.stun&&p.flung?(p.fly||0)+1:0;p.lift=lift;p.pull=0;
  p.x+=p.vx*pace;
  if(!p.flung&&!p.stun)p.rx=p.ry=0;
  else if(p.rx||p.ry){const n=Math.hypot(p.rx,p.ry),r=recoil*feel.decay*pace,k=n>r?1-r/n:0;p.vx-=p.rx*(1-k);p.vy-=p.ry*(1-k);p.rx*=k;p.ry*=k}
  if(p.bubbled){p.vx*=.86;p.vy=.02;p.rx=p.ry=0}
  // Apesanteur : Ewan plane tant que le spécial reste enfoncé.
  else if(p.gliding=!!p.glide&&p.u.special&&p.vy<=0&&!p.stun){p.glide--;p.vy=-.05}
  // Le plafond de chute ne freine pas un coup plongeant.
  else if(!p.act?.fly&&(p.act?.key!=='dodge'||p.act.t>14))this.fall(p,lift);
  // Un saut volontaire s'amortit avant la limite. Seul un coup peut éjecter par le haut.
  const top=this.map.blast.top;if(!p.stun&&p.vy>0&&p.y>top-3.4)p.vy=Math.min(p.vy,Math.max(0,(top-2.15-p.y)*.18));
  p.y+=p.vy*lift;
  const was=p.ground;p.ground=false;
  const landed=this.touchdown(p,last,was),{x,y}=p;
  this.environment(p);if(this.match)keepSide(this,p);
  // Un mur ou un poteau vient de replacer le corps : le sol est revérifié, sinon il se retrouvait dessous et tombait à travers.
  if(landed)p.y=Math.max(p.y,y);else if(p.x!==x||p.y!==y)this.touchdown(p,last,was);
  if(p.tumble){if(p.ground)p.tumble=false;else p.spin=(p.spin||0)+Math.sign(p.spin||1)*clamp(.06+.34*Math.hypot(p.vx,p.vy),.08,.26)*pace}
  if(p.ground){
   p.coyote=0;
   if(++p.groundTime>=24)p.protectedEdge=false;
  }else{
   if(was&&!p.stun&&!p.act&&!p.drop)p.coyote=4;
   p.groundTime=0;
  }
  if(!p.ground&&!p.stun&&!p.down&&!p.hold&&!p.ledgeLock&&p.vy<=0&&p.y<-.12&&p.y>-2.25&&Math.abs(Math.abs(p.x)-e)<.53&&p.u.y>-.45&&p.u.x*Math.sign(p.x)<.45){
   p.coyote=0;p.ledge=74;p.x=Math.sign(p.x)*(e+.38);p.face=-Math.sign(p.x);p.y=-1.85;p.vx=p.vy=0;
   p.act=null;p.tumble=false;p.inv=p.protectedEdge?0:26;p.protectedEdge=true;p.upUsed=p.roll=p.fast=p.stalled=false;p.hang=0;p.jumps=airJumps(p);p.cross=0;
   this.emit('grip',p);
  }
 }
 // Contact avec un sol pendant ce pas. Vrai si le corps s'est posé ou a rebondi.
 touchdown(p,last,was){
  for(const f of floorsOf(this.map)){
   const [l,r,y,solid,spring]=f;
   if(p.vy>0||last<y-.001||p.y>y||(!solid&&p.drop))continue;
   if(p.x<l||p.x>r){
    // Un corps rapide peut finir au-delà du bord alors qu'il a croisé la surface : c'est l'endroit du croisement qui compte.
    const cross=last>y+.001?p.lastX+(p.x-p.lastX)*(last-y)/(last-p.y):NaN;
    if(!(cross>=l&&cross<=r))continue;
    p.x=clamp(p.x,l,r);
   }
   if(this.env.planks.length&&!was&&this.crack(p,f)){p.vy*=.6;p.ry*=.6;continue}
   // Trampoline, plongeoir : une chute rapide repart vers le haut. Garder la flèche bas amortit, sauf étourdi.
   if(spring&&p.vy<-.12&&(p.stun||p.u.y>-.5)){p.y=y;p.vy*=-spring;p.ry*=-spring;p.jumps=airJumps(p);p.upUsed=false;this.emit('spring',p,p.vy,p.x,y);return true}
   if(feel.knockdown&&!was&&(p.stun||p.tumble)){
    p.touch=1+!!p.meteor;p.meteor=false;
    if(groundImpact(this,p,y))return true;
   }else if(p.stun&&!was){
    p.touch=1+!!p.meteor;p.meteor=false;
    // Seule une chute rapide se rattrape ou rebondit : un jab qui soulève à peine garde la cible étourdie.
    // Rattrapé : l'étourdissement s'arrête et la cible se relève, brièvement intouchable.
    if(p.vy<-.1&&p.techWin){p.stun=p.techWin=p.flung=p.rx=p.ry=p.vx=0;p.inv=Math.max(p.inv,20);this.emit('dodge',p,1,p.x,y)}
    // Sinon, elle rebondit en gardant 80 % de l'élan.
    else if(p.vy<-.1){p.y=y;p.vy*=-.8;p.ry*=-.8;p.vx*=.8;p.rx*=.8;this.emit('land',p,2,p.x,y);return true}
   }
   if(!was){
    // Atterrir coupe une attaque aérienne. Plus elle est lourde, plus la réception est longue.
    if(p.id===9&&p.act?.key==='airD')chimera.crash(this,p,p.act);
    if(p.act?.key.startsWith('air')){const a=p.act,{m,t}=a,l=m.impacts;p.lag=Math.min(m.land??Math.round((m.damage+2)*feel.landLag*(m.air?m.air.lag:1)),m.prep+m.active+m.recovery-1-t);
     // Un aérien à plusieurs impacts qui a déjà touché frappe son finisher en se posant, si la cible est encore dans la zone.
     // Le contact est résolu avec celui de l'adversaire, dans resolveContacts, pour ne pas dépendre de l'ordre des joueurs.
     if(l&&a.got?.length&&!a.got.includes(l.length-1)&&active(a)){a.t=m.prep+l.at(-1).at;a.landed=true}else p.act=null}
    // Réception : plus la chute est rapide, plus le corps plie longtemps. Seul un coup aérien (lag) retient les commandes.
    p.fell=-p.vy*p.lift;p.land=Math.max(feel.landing?Math.round(6+12*p.fell*feel.landing):7,p.lag);p.landMax=p.land;p.vx*=feel.landKeep;this.emit('land',p,1,p.x,y,{fell:p.fell})}
   p.ground=true;p.y=y;p.vy=p.rx=p.ry=p.hang=0;p.jumps=airJumps(p);p.upUsed=p.roll=p.jumping=p.gliding=p.fast=p.stalled=false;p.cross=p.glide=0;p.bounces=0;
   if(p.stun)p.vx*=1-.12*(this.map.grip||1);
   return true;
  }
  return false;
 }
 // Plateforme cassable : un corps projeté l'abîme selon sa vitesse et son poids. Vrai si elle cède : il passe à travers.
 crack(p,f){
  const k=this.env.planks.find(k=>k.s===f),v=-p.vy;
  if(!k||!p.stun||v<.2)return false;
  k.hp-=v*fighters[p.id].weight*60;k.level=k.hp<=0?4:Math.min(3,1+Math.floor((1-k.hp/k.max)*3));
  if(k.hp>0){this.emit('crack',p,k.level,p.x,f[2]);return false}
  f[5]=1;k.timer=0;this.stop=Math.max(this.stop,6);this.emit('wallbreak',p,v,p.x,f[2]);return true;
 }
 // Bloc plein : ses flancs repoussent comme des murs (env.walls). Ici, le corps qui a glissé du bord ou qui s'est téléporté dedans en ressort.
 block(p,b,r){
  if(this.out(p)||p.y+.1>=b.top-.05||p.y+2.1<=b.bottom||p.x<=b.l-r||p.x>=b.r+r)return;
  if(b.tip){
   // Dessous en pointe de l'île flottante : on glisse le long de la pente.
   const under=b.bottom-b.tip*(1-Math.min(1,Math.abs(p.x)/b.r));
   if(p.lastY+1.1<under+.5){if(p.y+2.1>under){p.y=under-2.1;this.bounce(p,0,-1,p.stun?.3:0,1)}return}
  }
  const left=p.x-b.l+r,right=b.r+r-p.x,out=Math.min(left,right);
  if(out>1.6){p.y=b.top;p.vy=Math.min(p.vy,0);return}
  p.x+=(left<right?-1:1)*Math.min(out,.12);
 }
 // Gravité. Un corps étourdi suit la gravité de son poids, sans aucune aide ; sinon elle s'allège en douceur au sommet du saut
 // (budget de pas limité, rendu au sol ou par un saut) et chaque coup aérien peut la régler.
 fall(p,lift){
  let g=.018*fighters[p.id].weight*this.gravity;const a=p.act,air=a?.m.air,B=bodyOf(p);
  if(p.stun){p.pull=g*lift*lift;p.vy=Math.max(Math.min(-.57,p.vy),p.vy-g*lift);return}
  if(a?.stall>0){a.stall--;p.vy=toward(p.vy,0,.06);return}
  if(feel.apexGravity<1&&(!a||air)&&!p.fast){
   const near=(1-smooth(Math.abs(p.vy)/feel.apexZone))*clamp((B.hang-(p.hang||0))/4,0,1);
   p.hang=(p.hang||0)+near;g*=1-(1-feel.apexGravity)*near;
  }
  if(air&&!(p.vy>0&&air.g>1))g*=air.g;
  if(p.vy<0&&Math.abs(p.x)>this.map.edge)g*=modOf(p,'recover');
  const cap=Math.max(B.fallMax*this.gravity*(air?air.fall:1),p.fast?feel.fastFall:0);
  p.pull=g*lift*lift;p.vy=Math.max(Math.min(-cap,p.vy+feel.release),p.vy-g*lift);
 }
 shoot(p,a){
  p.ball={x:p.x+p.face*.58,y:p.y+1.3,vx:p.face*.198,vy:-.197,age:0,bounces:0,hit:false,returning:false};
  if(p.id===2){
   // Maître de l'effet : neutre = tir tendu, haut = enroulé en cloche, bas = trivela qui plonge puis remonte, arrière = flottant.
   const s=p.u||{},effect=s.y>.5?'curve':s.y<-.5?'trivela':s.x*p.face<-.5?'knuckle':'normal';
   Object.assign(p.ball,{y:p.y+.41,vx:p.face*(.19+.0016*a.charge),vy:{normal:.02,curve:.2,trivela:-.03,knuckle:0}[effect],spin:0,effect,level:1});
  }
  // Lob en cloche, dosé par la charge, ou drive tendu.
  if(p.id===8)Object.assign(p.ball,a.key==='special'?{lob:true,y:p.y+.5,vx:p.face*lobSpeed(a.charge),vy:.33}:{x:p.x+p.face*1.1,y:p.y+.75,vx:p.face*.5,vy:.03},{from:p.x,level:1});
  this.emit('pass',p);
 }
 projectile(p,q){
  const b=p.ball,golf=p.id===8,h=p.hole;if(!b)return;
  if(++b.age>115||b.x<this.map.blast.left+.1||b.x>this.map.blast.right-.1||b.y<-4)b.returning=true;
  if(golf&&b.returning){p.ball=null;return}
  if(b.returning){
   const dx=p.x-b.x,dy=p.y+1-b.y,d=Math.hypot(dx,dy);
   if(d<.58){p.ball=null;return}
   b.x+=dx*.56/d;b.y+=dy*.56/d;return;
  }
  if(!b.reflected&&p.id===2&&active(p.act)&&(p.act.key.startsWith('air')||p.act.key==='specialU')&&b.struck!==p.act&&overlap(area(p,p.act.m.zone),{...b,w:1.04,h:1.04})){
   this.volley(p,p.face*.36,p.act.key==='airD'?-.17:.11);
  }
  if(golf&&!b.reflected){
   // Plus la balle vient de loin, plus elle frappe fort. Le trou noir courbe sa course.
   b.level=1+(Math.abs(b.x-b.from)>4.5)+(Math.abs(b.x-b.from)>8);
   if(h){
    const dx=h.x-b.x,dy=h.y+.2-b.y,d=Math.hypot(dx,dy);
    if(d<.55){this.pot(p);return}
    if(d<1.8+.35*h.n){b.vx+=(dx/d*.42-b.vx)*.3;b.vy+=(dy/d*.42-b.vy)*.3}
   }
  }
  // Déviation : une frappe adverse détourne le ballon de Téo, qui devient inoffensif jusqu'à la prochaine reprise.
  if(p.id===2&&!b.reflected&&active(q.act)&&q.act.m.zone.w&&q.act!==b.deflected&&strikes(q,{...b,w:.6,h:.6})){
   Object.assign(b,{deflected:q.act,vx:q.face*.22,vy:.16,effect:null,rolling:false,hit:true,age:0});this.emit('bounce',p,1,b.x,b.y);
  }
  if(b.rolling){
   // Ballon libre : il roule et ralentit, puis revient à Téo. Au bout du sol, il retombe.
   b.vx*=.975;b.x+=b.vx;b.vy=0;
   if(Math.abs(b.vx)<.02)b.returning=true;
   else if(!floorsOf(this.map).some(([l,r,y])=>b.x>=l&&b.x<=r&&Math.abs(b.y-y-.21)<.05))b.rolling=false;
  }else{
   if(b.effect==='knuckle'&&b.age<40)b.vy=.05*Math.cos(b.age*.33);
   b.x+=b.vx;b.vy-=p.id===2?{normal:.0015,curve:.013,trivela:b.age<24?-.004:.007,knuckle:b.age<40?0:.007}[b.effect]??.007:b.plunge?0:golf&&!b.lob&&!b.reflected?.003:.011;b.y+=b.vy;
  }
  // Cages : le filet arrête les projectiles, les poteaux les renvoient. Ils ne marquent jamais.
  for(const z of this.env.goals){
   const d=z.s*b.x;if(b.y>z.height+.1||z.s*b.vx<=0)continue;
   if(d>z.mouth+z.depth-.25){b.x=z.s*(z.mouth+z.depth-.25);z.bulge=Math.max(z.bulge,.7);z.at=b.y;b.vx*=-.2;this.emit('net',p,.4,b.x,b.y)}
   else if(b.y>z.height-.3&&d>z.mouth-.3&&d-z.s*b.vx<=z.mouth-.3){b.vx*=-.7;this.emit('post',p,.3,b.x,b.y)}
  }
  for(const [l,r,y] of floorsOf(this.map)){
   if(b.x<l||b.x>r||b.y>y+.21||b.y-b.vy<y+.21||b.vy>=0)continue;
   b.y=y+.21;b.bounces++;b.vy=b.bounces===1?.217:.09;b.vx*=.48;
   this.emit('bounce',p,1,b.x,b.y);
   if(p.id===2){b.vy=b.bounces>1?0:.105;b.vx*=.8;b.effect=null;b.rolling=b.bounces>1}
   else if(b.bounces>1||b.plunge)b.returning=true;
  }
  // Ressac renvoie le ballon à son propriétaire. Les commandes de rappel et de reprise sont suspendues.
  if(b.reflected){
   if(!p.inv&&!p.held&&reaches({...b,w:.44,h:.44},p,b.vx,b.vy)){
    const r=books[q.id].specialD;p.ball=null;this.hit(q,p,{...r,kind:'ball',damage:r.damage+(b.power||0)},Math.sign(b.vx),0,false);
   }
   return;
  }
  if(p.id===0&&b.bounces===1&&Math.hypot(b.x-p.x,b.y-p.y-1.26)<1.17&&!p.held&&!p.stun){
   p.bonus=true;p.ball=null;this.emit('catch',p);return;
  }
  if(!b.hit&&!b.returning&&!q.held&&!q.inv&&reaches({...b,w:.28+.16*(b.level||1),h:.28+.16*(b.level||1)},q,b.vx,b.vy)){
   if((q.id===1||q.id===2)&&q.act?.key==='specialD'&&active(q.act)&&!q.act.hit){
    // Contrôle parfait : Téo amortit le ballon et le renvoie avec la moitié de sa force en plus.
    q.act.hit=true;q.act.recv=1;q.act.recvT=q.act.t;b.reflected=true;b.age=b.bounces=0;b.spin=0;b.effect=null;b.rolling=false;b.power=q.id===2?Math.round((books[p.id].ball?.damage||8)/2):0;
    b.vx=(Math.sign(p.x-b.x)||q.face)*.32;
    const dt=Math.max(1,Math.abs((p.x-b.x)/b.vx));
    b.vy=clamp((p.y+1-b.y)/dt+(p.id===2?.007:.011)*(dt+1)/2,-.18,.34);
    this.emit('reflect',q,1,b.x,b.y);if(q.id===1)this.gain(q,'flow');this.stop=3;return;
   }
   b.hit=true;
   const m=books[p.id].ball,more=(b.level||1)-1,dir=Math.sign(b.vx);
   this.hit(p,q,more||b.plunge?{...m,damage:m.damage+4*more,base:m.base+.03*more,angle:b.plunge?-68:m.angle,name:golf?b.plunge?'move.free_fall':'move.long_shot':'move.volley_n'+'|'+b.level}:m,dir||p.face,0,false);
   // Le ballon de Téo remonte après le choc : il reste jouable pour la reprise suivante.
   if(p.id===2&&p.ball)Object.assign(b,{vx:-dir*.05,vy:.23,age:0,effect:null});
  }
 }

 // Les deux joueurs agissent depuis le même instant, puis leurs effets se cumulent. Aucun avantage à l'index du joueur.
 both(run){
  const stop=this.stop;let longest=stop;
  const before=this.ps.map(p=>({...p})),after=this.ps.map(p=>{
   this.stop=stop;run(p);longest=Math.max(longest,this.stop);const now=this.ps.map(p=>({...p}));
   this.ps.forEach((p,i)=>Object.assign(p,before[i]));return now;
  });
  this.stop=longest;
  this.ps.forEach((p,i)=>{
   const was=before[i],own=after[i][i],taken=after[1-i][i];
   Object.assign(p,own);
   // Ce que l'adversaire inflige l'emporte. Déplacements et jauge s'ajoutent.
   for(const k in taken)if(taken[k]!==was[k])p[k]=k==='x'?own.x+taken.x-was.x:k==='meter'?Math.min(100,own.meter+taken.meter-was.meter):taken[k];
  });
 }
 // Photographier les contacts avant de changer une pose.
 contactOf(p,q){
  if(this.match?.camps)return;
  const a=p.act;
  if(!active(a)||q.inv||q.held||p.held||q.hold)return;
  const {m,key}=a;
  // Chaque impact touche une fois au plus, dans sa propre fenêtre : une cible qui entre tard ne reçoit que les impacts restants.
  if(m.impacts?impactAt(a)<0||a.got?.includes(impactAt(a)):a.hit)return;
  // Balayage : la cible est testée sur tout le chemin parcouru depuis le pas précédent, par rapport à l'attaquant.
  if(feel.volumes){
   const T=traitsOf(p.id,key,m);
   if(!['strike','grab','capture'].includes(m.kind)||q.down&&!T.downed||q.ground&&T.grounded===false||!q.ground&&T.airborne===false)return;
   const c=strikeContact(p,q);return c&&{p,q,a,m,key,face:p.face,on:c.on,tag:c.tag,box:c.box};
  }
  const h=hurtbox(q),rel=(q.x-(q.lastX??q.x))-(p.x-(p.lastX??p.x));
  if(!['strike','grab','capture'].includes(m.kind)||!overlap(strikeBox(p),{...h,x:h.x-rel/2,w:h.w+Math.abs(rel)}))return;
  return {p,q,a,m,key,face:p.face};
 }
 resolveContacts(){
  const [a,b]=this.ps;
  // Choc : deux frappes dont les zones se croisent. À dégâts proches (écart < 4), les deux s'annulent ; sinon la plus faible seule.
  const [x,y]=[a.act,b.act];
  if(active(x)&&active(y)&&!x.hit&&!y.hit&&x.key!=='ult'&&y.key!=='ult'&&x.m.kind==='strike'&&y.m.kind==='strike'&&x.m.zone.w&&y.m.zone.w&&(feel.volumes?touching(hitVolumes(a),hitVolumes(b),0):overlap(strikeBox(a),strikeBox(b)))){
   const d=((x.m.prio||0)-(y.m.prio||0))*100||x.m.damage-y.m.damage;
   if(Math.abs(d)<4){
    for(const p of this.ps){p.act=null;p.lag=Math.max(p.lag,10);p.vx=(p===a?-1:1)*(Math.sign(b.x-a.x)||1)*.12}
    this.stop=Math.max(this.stop,6);this.emit('clash',a,8,(a.x+b.x)/2,(a.y+b.y)/2+1.25);return;
   }
   (d>0?b:a).act=null;
  }
  const first=this.contactOf(a,b),second=this.contactOf(b,a);
  // Aya s'empare de la force d'un coup qu'elle esquive de justesse.
  for(const p of this.ps){
   const q=this.ps[1-p.i],t=p.act;
   if(q.id===1&&q.inv&&q.act?.key==='dodge'&&active(t)&&!t.hit&&!t.slipped&&t.m.zone.w&&(feel.volumes?strikeContact(p,q):overlap(strikeBox(p),hurtbox(q)))){
    t.slipped=true;this.gain(q,'flow');
   }
  }
  if(first&&second){
   const left=first.m.kind==='strike',right=second.m.kind==='strike';
   if(!left&&!right){
    // Saisies opposées : rupture simultanée et séparation.
    for(const p of this.ps){
     p.act=null;p.stun=12;p.vx=(p===a?-1:1)*(Math.sign(b.x-a.x)||1)*.18;p.vy=.105;p.guard=false;
    }
    this.stop=4;this.emit('clash',a,8,(a.x+b.x)/2,(a.y+b.y)/2+1.25);return;
   }
   if(left&&right)this.both(p=>this.connect(p===a?first:second));
   else this.connect(left?first:second);
  }else if(first||second)this.connect(first||second);
 }
 // Liaison (autolink) : après un impact intermédiaire, la cible reçoit la vitesse qui l'amène au centre de la zone du prochain impact
 // au moment où il s'ouvre, en suivant l'élan de l'attaquant et en compensant la gravité de son poids. Aucun déplacement instantané :
 // seule la vitesse change, bornée, et le stick de la cible la décale (sortie possible).
 link(p,q,a,i){
  const l=a.m.impacts,h=l[i],next=l[i+1],dt=Math.max(2,next.at-h.at),g=.018*fighters[q.id].weight*this.gravity,k=h.link;
  const z=area(p,next.zone||a.m.zone),tx=z.x+p.vx*dt,ty=z.y-1.1+p.vy*dt;
  const vx=(tx-q.x)/dt+.03*(q.u.x||0),vy=(ty-q.y)/dt+g*(dt-1)/2+.03*(q.u.y||0);
  q.vx=clamp(q.vx+(vx-q.vx)*k,-.35,.35);q.vy=clamp(q.vy+(vy-q.vy)*k,-.35,.35);
  // L'étourdissement couvre l'attente du prochain impact ; un coup retardé le libère avant, pour laisser parer.
  q.flung=q.rx=q.ry=0;q.stun=dt+(h.free?-h.free:4);p.linkTo={x:tx,y:ty+1.1,until:this.clock+dt};
 }
 connect({p,q,a,m,key,face,on,tag,box}){
  a.hit=true;q.struck=on;a.hitAt??=a.t;
  if(m.cues)for(const e of m.cues)if(e.when==='hit')this.emit('cue',p,1,q.x,q.y+1,{cue:e});
  if(q.id===5&&q.act?.key==='specialD'&&active(q.act)){this.substitute(q,p);return}
  if(q.id===9&&!q.act?.hit&&active(q.act)&&q.act.m.kind==='counter'&&key!=='ult'){chimera.counter(this,q,p);return}
  if(m.kind!=='strike'){
   p.hold={key,m,n:0,dir:0,x:a.x,y:a.y};p.act=null;q.held=true;q.deep=q.down=q.reaction=null;q.tumble=false;q.bubbled=0;q.heldPhase=0;q.heldBy=p.id;q.heldKey=key;q.heldDirection=p.face;q.act=null;q.guard=false;q.stun=q.ledge=0;
   p.vx=q.vx=q.vy=0;this.emit('grip',p,1,p.x,p.y+1,{key});return;
  }
  if(!q.act?.hit&&active(q.act)&&q.act.m.kind==='counter'){
   q.act.hit=true;if(q.id===1)this.gain(q,'flow');
   // Contrôle parfait : pied, cuisse, poitrine ou tête selon la hauteur du coup, puis renvoi avec la moitié de sa force en plus.
   if(q.id===2){const dy=strikeBox(p).y-q.y;q.act.recv=dy<.75?0:dy<1.25?1:dy<1.75?2:3;q.act.recvT=q.act.t}
   this.hit(q,p,q.id===2?{...q.act.m,damage:q.act.m.damage+Math.round(m.damage/2),base:q.act.m.base+m.base*.3}:q.act.m,-p.face,0,false);return;
  }
  // Zone de SPARK STUDIO : sa propre force remplace celle de l'attaque.
  if(box){const k=box.power??1;m={...m,damage:box.damage??m.damage,angle:box.angle??m.angle,base:m.base*k,growth:m.growth*k,precise:k>1};if(m.impacts&&box.damage!=null)m.impacts=m.impacts.map(h=>({...h,damage:Math.max(1,Math.round(h.damage*box.damage/(a.m.damage||1)))}))}
  if(m.impacts){
   const i=impactAt(a),h=m.impacts[i],before=q.hp;(a.got??=[]).push(i);
   // Les impacts intermédiaires ont un recul fixe et faible ; le finisher garde l'angle et la puissance du coup, sauf réglage.
   m={...m,damage:h.damage,impact:i+1,of:m.impacts.length,fin:h.fin,...(h.fin?{angle:h.angle??m.angle,base:h.base??m.base,growth:h.growth??m.growth}:{base:.06,growth:0})};
   if(!h.fin){this.hit(p,q,m,face*(key==='airB'?-1:1),a.charge,false);if(q.hp>before&&q.stun)this.link(p,q,a,i);return}
  }
  const weak=p.id===5&&key==='specialF'&&a.t>m.prep+2;
  // Pointe : un lourd avant ou bas qui ne touche que du dernier tiers de sa portée frappe plus fort et compte comme critique.
  const s=strikeBox(p),h=hurtbox(q),reach=Math.abs(s.x-p.x)+s.w/2;
  const zone=box||!key.startsWith('heavy')?'':feel.volumes?smashZone(p,q):key!=='heavyU'&&Math.abs(h.x-p.x)-h.w/2>=reach*2/3?'pointe':'';
  if(zone==='pointe')m={...m,damage:Math.round(m.damage*feel.tipDamage),base:m.base*1.1,growth:m.growth*1.1,precise:true};
  else if(zone)m={...m,damage:Math.round(m.damage*feel.closeDamage)};
  if(!box&&p.id===2&&(key==='airB'||key==='airD')){
   // Le bout de la jambe éjecte fort (et le retourné devient un météore) ; le reste du corps touche mollement, vers le haut.
   const sweet=key==='airB'?Math.abs(h.x-p.x)-h.w/2>=reach/2:h.y+h.h/2<=s.y;
   m=sweet?{...m,damage:Math.round(m.damage*1.25),base:m.base*1.15,precise:true}:{...m,damage:m.damage-3,base:m.base*.8,growth:m.growth*.85,angle:key==='airD'?45:m.angle};
  }
  if(p.id===9)m=chimera.sweet(p,q,a,m);
  // Le second balayage du double tacle frappe derrière : la cible part du côté où elle est.
  const dir=p.id===2&&key==='heavyD'?Math.sign(q.x-p.x)||face:face*(key==='airB'?-1:1);
  this.hit(p,q,weak?{...m,damage:7,base:.149,growth:.00185}:m,dir,a.charge,key==='ult');
  if(p.id===7&&key==='specialF'&&p.act===a){
   // Virage culbute : la cible sert de mur. Mako repart en arrière et reprend son souffle.
   a.turned=true;a.t=m.prep+m.active+5;p.vx=-face*.25;p.vy=.2;p.ground=false;this.gain(p,'air');
  }
 }
 carry(p,q){
  const h=p.hold;if(!h)return;
  if(p.id===9){chimera.carry(this,p,q,h);return}
  const n=++h.n,ult=h.key==='ult', manual=h.key==='grab';
  if(n>2&&(p.u.x||p.u.y))h.dir=Math.abs(p.u.y)>Math.abs(p.u.x)?2*Math.sign(p.u.y):Math.sign(p.u.x);
  let d=h.dir||p.face;
  if(!manual)d=ult?(p.id===1&&Math.abs(h.dir)===1?h.dir:p.id===1?-p.face:p.face):h.key==='special'?-p.face:p.face;
  if(p.id===3&&!manual)p.x+=p.face*(ult?.142:.104);
  if(p.id===0&&ult){p.vy=n<10?.17:-.38;p.vx=p.face*.05}
  if(p.id===4&&ult&&n%7===0)this.emit('combo',q,5);
  const end=ult?p.id===8?36:30:manual?(h.dir?8:40):15;
  const s=clamp(n/end,0,1), side=Math.abs(d)===2?p.face:d;
  q.heldPhase=s;q.heldBy=p.id;q.heldKey=h.key;q.heldDirection=d;
  q.x=p.x+.96*modOf(p,'size')*(p.face*(1-s)+side*s);q.y=p.y+Math.sin(Math.PI*s)*1.45;
  if(ult&&p.id===4){q.x=p.x+Math.cos(s*Math.PI*4)*side*(1.3-s);q.y=p.y+.4}
  if(ult&&p.id===0)q.y=p.y+1-s;
  if(!manual&&p.id===3){q.x=p.x+p.face*(.92+.19*s);q.y=p.y+.33*Math.sin(Math.PI*s)}
  if(p.id===6&&ult){
   // L'ultime garde la cible en face, la crible, puis la lâche.
   q.x=p.x+p.face*1.12;q.y=p.y+.2;
   if(n>5&&n%3===0)this.emit('combo',q,5,q.x+.28*Math.sin(n*2.1),q.y+1.15+.55*Math.cos(n*1.7),{source:6,key:'ult'});
  }
  if(p.id===8&&ult){
   // La cible se soulève et se pose sur un tee de lumière, le temps du swing.
   const k=Math.min(1,n/12);q.x=p.x+p.face*(1+.75*k);q.y=p.y+.62*k+.05*Math.sin(n*.35);
  }
  if(p.id===7&&ult){
   // Le requin monte, la cible dans la gueule et Mako accrochée à l'aileron.
   p.x=h.x-p.face*1.1;p.y=h.y+3.7*Math.sin(Math.min(1,(n+5)/27)*Math.PI/2);p.vx=p.vy=0;p.ground=false;
   q.x=h.x+p.face*.12*Math.sin(n*1.3);q.y=p.y+.95;
   if(n%9===4)this.emit('combo',q,9,q.x,q.y+.9,{source:7,key:'ult'});
  }
  q.ground=false;
  if(n<end)return;
  p.hold=null;q.held=false;
  const t=manual&&books[p.id].throws?.[d===2?'up':d===-2?'down':side===p.face?'fwd':'back'];
  const m=manual?{...books[p.id].throw,name:d===2?'move.throw_up':d===-2?'move.throw_down':side===p.face?'move.throw_forward':'move.throw_back',angle:d===2?83:d===-2?-60:30,...t}:h.m;
  this.start(p,'throw');p.act.releaseKey=h.key;p.act.releaseDirection=d;p.act.back=Math.abs(d)===1&&side!==p.face;p.act.x=h.x;p.act.y=h.y;
  const low=p.id===1&&h.key==='specialF'&&h.dir===-2;
  this.hit(p,q,low?{...m,angle:-62,name:'move.diving_hip'}:m,side,0,ult);p.face=side;
  if(t?.bounce)q.techLock=30;
 }
 hit(p,q,m,dir,charge,ult){
  // Une charge pleine (60 pas) donne +40 % de dégâts mais seulement +25 % de puissance : chargée, une frappe reste une frappe.
  // Usure : un coup parmi les 4 derniers touchés perd 10, 7, 5 ou 3 % selon sa fraîcheur (75 % au moins). Varier répare.
  // Les touches suivantes d'une même action gardent l'usure de la première.
  const usage=p.usage||[],fresh=!(p.act&&p.usedAct===p.act&&usage[0]===m.name);
  const usure=ult?1:fresh?Math.max(.75,1-usage.reduce((s,k,i)=>s+(k===m.name?[.1,.07,.05,.03][i]:0),0)):p.usure;
  const load=(m.chargeK??1)*charge/60,factor=(1+.25*load)*usure;let damage=Math.round(m.damage*(1+.4*load)*usure);
  if(q.guard&&(m.kind==='strike'||m.kind==='ball')){
   this.stats[q.i].blocks++;q.shield-=damage*2.7*(m.shield??1)*modOf(q,'guard')*(this.clock-(q.leve??-99)<=8?modOf(q,'juste'):1);q.vx=dir*.11;q.block=Math.round(2+.9*damage);this.stop=3;this.emit('block',q);
   if(q.id===1)this.gain(q,'flow');
   if(q.shield<=0){q.guard=false;q.stun=65;q.shield=0;this.emit('break',q)}
   return;
  }
  let burst=0;
  if(p.id===5&&q.mark&&(m.key==='specialF'||m.key==='specialU'||m===books[5].follow)){
   burst=q.seals;q.mark=q.seals=0;damage+=2+6*burst;m={...m,base:m.base+.03+.045*burst,name:'move.seal_break'+'|'+burst};
   this.emit('detonate',p,burst,q.x,q.y+1.1);
  }
  if(p.id===5&&m.key==='special')this.seal(p,q);
  if(p.id===1&&p.flow&&['grab','capture','pose'].includes(m.kind)){
   damage+=3*p.flow;m={...m,base:m.base+.025*p.flow};
   this.emit('surge',p,p.flow,q.x,q.y+1);p.flow=0;
  }
  if(p.id===3&&p.rocks&&m.key==='special'){
   damage+=3*p.rocks;m={...m,base:m.base+.03*p.rocks};p.rocks=0;
   this.emit('shatter',p);
  }
  if(p.id===4&&!p.stun&&(m.key?.startsWith('special')||m===books[4].follow)){
   const links=p.act?.links||[];
   damage+=links.length;
   if(links.length<3){p.rhythm=20;p.beatLinks=links;p.beatKey=m===books[4].follow?'specialD':m.key}
  }
  if(p.id===6&&m===books[6].jab3)this.gain(p,'arms');
  let arms=0;
  if(p.id===6&&p.arms&&(ult||['specialF','specialU','specialD'].includes(m.key))){
   // Les bras d'esprit frappent pendant l'arrêt du temps, puis s'éteignent.
   arms=p.arms;p.arms=0;damage+=4*arms;m={...m,base:m.base+.035*arms};
   this.emit('barrage',p,arms,q.x,q.y+1.1);
  }
  // Il prend appui sur la cible touchée et retrouve son double saut.
  if(p.id===6&&m.key==='specialU'&&!p.stun){p.jumps=airJumps(p);p.vx=-p.face*.13;p.vy=.3}
  // Tête puissante : Téo rebondit sur la cible et retrouve son double saut.
  if(p.id===2&&p.act?.key==='airU'&&!p.stun){p.jumps=airJumps(p);p.vy=Math.max(p.vy,.16)}
  const key=m.key||(this.remote?'ball':p.act?.key)||'',thrown=p.act?.key==='throw';
  if(p.mods||q.mods){
   // Les écarts agissent en dernier. Le reste de l'arrondi est gardé : +5 % compte aussi sur un petit coup.
   const exact=damage*modOf(p,'damage')*(key.startsWith('air')?modOf(p,'aerial'):1)*(thrown?modOf(p,'throws'):1)*(/^(special|follow|ball|bolt|well)/.test(key)?modOf(p,'special'):1)*(ult?modOf(p,'ult'):1)
    *(this.stats[p.i].hits?1:modOf(p,'first'))*(p.hp>=100?modOf(p,'rage'):1)*situation(this,p,q,m,charge)*modOf(q,'taken')+(p.rest||0);
   damage=Math.floor(exact+1e-9);p.rest=exact-damage;
  }
  if(this.boss?.i===q.i)damage=chimera.wound(this,p,q,damage,m);
  q.rhythm=q.bubbled=q.block=q.lag=0;q.deep=null;
  const duringUltimate=q.act?.key==='ult'||q.hold?.key==='ult';q.thrown=!!q.held;
  if(q.hold){q.hold=null;p.held=false}
  if(q.held){p.hold=null;q.held=false}
  const stats=this.stats[p.i];
  stats.streak=this.clock-stats.lastHit<=36&&q.stun>0?stats.streak+1:1;
  stats.hits++;stats.best=Math.max(stats.best,stats.streak);
  // Roda : le public pousse les enchaînements, la jauge d'ultime monte plus vite.
  if(this.map.roda&&stats.streak>=3){p.meter=clamp(p.meter+4,0,100);this.emit('roda',p,stats.streak,q.x,q.y+1)}
  stats.lastHit=this.clock;stats.damage+=damage;
  this.feedback={i:p.i,name:m.name,at:this.clock,damage,count:stats.streak};
  p.landedHit=8;q.impact=12;q.lastFrame=this.clock;
  if(this.boss?.i!==q.i)q.hp+=damage;
  if(!ult&&p.act?.key!=='ult'&&p.hold?.key!=='ult')p.meter=clamp(p.meter+damage*modOf(p,'meter'),0,100);
  if(!duringUltimate)q.meter=clamp(q.meter+damage*.5*modOf(q,'meter'),0,100);
  const solid=m.kind==='strike'||m.kind==='ball';
  if(q.id===9&&solid&&!ult&&chimera.armored(q,damage)){this.emit('block',q);this.stop=Math.max(this.stop,3);return}
  if(q.id===3&&q.act?.key==='special'&&damage<=9&&solid&&(q.act.charging||!q.act.armored)){
   // Campé sur ses appuis, il transforme les petits coups en rochers.
   if(q.act.charging)this.gain(q,'rocks');
   q.act.armored=true;this.emit('block',q);this.stop=2;return;
  }
  if(q.id===3&&q.rocks&&solid&&!ult&&!q.stun&&q.act?.key!=='specialD'){
   q.rocks--;this.emit('shatter',q);this.stop=4;return;
  }
  if(fresh&&!ult){p.usage=[m.name,...usage].slice(0,4);p.usedAct=p.act;p.usure=usure}
  const anchored=q.id===3&&q.act?.key==='specialD'&&active(q.act)&&q.ground&&!q.u.x;
  if(anchored&&!q.quake&&!ult&&m.kind!=='grab'&&m.kind!=='capture')this.fracture(q);
  // Tennis : chaque renvoi de l'autre joueur en moins de 3 s allonge l'échange et accélère les projections suivantes.
  if(this.map.rally){const live=this.clock-this.rallyAt<180;this.rally=!live?0:this.rallyBy!==p.i?this.rally+1:this.rally;if(live&&this.rallyBy!==p.i&&this.rally>1)this.emit('rally',p,this.rally,q.x,q.y+1);this.rallyBy=p.i;this.rallyAt=this.clock}
  // Les cordes amplifient la capoeira de Yara plus que les autres.
  const power=feel.knockback*bodies[p.id].power*(anchored&&!ult&&m.kind!=='grab'&&m.kind!=='capture'?.33:1)*(m.base+m.growth*q.hp*this.map.launch)*factor*(p.ropeBoost?p.id===4?1.3:1.15:1)*(1+.08*Math.min(this.rally,6))/fighters[q.id].weight
   *modOf(p,'launch')*(key.startsWith('heavy')?1+(modOf(p,'smash')-1)*charge/60:1)*(thrown?modOf(p,'throws')*modOf(q,'anchor'):1)*(ult?modOf(p,'ult'):1)/modOf(q,'heavy');
  // Attribution des buts et paniers : dernier attaquant, instant et point de départ de la projection.
  q.launchedBy=p.i;q.launchedAt=this.clock;q.launchX=q.x;q.bounces=0;q.rope=null;q.lip=null;
  q.knock=power;
  if(feel.knockdown&&hitDowned(this,p,q,power,dir,{name:m.name,key:m.key||p.act?.key},damage))return;
  const grounded=q.ground;
  if(p.id===0&&m.key==='specialF'&&q.ground){
   // Casse-chevilles : aucun recul, mais la cible perd ses appuis et tourne le dos.
   Object.assign(q,{vx:dir*.02,vy:0,act:null,stun:34,guard:false,last:m.name,face:dir,buf:{},reaction:feel.knockdown?'stagger':null,reactMax:34,reactOn:2});
   this.stop=4;this.emit('hit',q,damage,q.x,q.y+.5,{source:0,key:m.key,dir,...this.feel(damage,0,0,m.key,false),gel:4});return;
  }
  // Un coup descendant envoie toujours vers le bas : près du sol, la cible rebondit (physics). Hors ultime, il s'annule après 10 pas.
  // Une montante envoie au-dessus de soi : avec des zones fidèles au geste, une cible partie de côté sortirait du combo aérien.
  const angle=(feel.volumes&&(m.key||p.act?.key)==='up'&&m.angle>0?(m.angle+180)/3:m.angle)*Math.PI/180;q.meteor=m.angle<0&&!ult;q.sursis=q.meteor?10:0;
  q.fly=q.squat=0;q.fast=false;q.flung=2;q.rx=q.vx=dir*power*Math.cos(angle);q.ry=q.vy=power*Math.sin(angle);
  q.ground=false;q.coyote=0;q.jumping=false;q.act=null;
  // Série : les 3 premiers coups sont libres, ensuite chaque coup donne 12 % d'étourdissement de moins. Aucun enchaînement infini.
  if(fresh)q.serie=q.stun?(q.serie||1)+1:1;
  q.stun=Math.round((9+power*44)*feel.hitstun*(m.stun??1)*.88**Math.max(0,(q.serie||1)-3)*(this.boss?.i===q.i?chimera.grit(this.boss):1));q.guard=false;q.upUsed=false;q.ledge=0;
  if(p.id===9&&p.act)chimera.afterHit(this,p,q,p.act.key);
  q.last=m.name;q.face=-dir;q.buf={};
  if(feel.knockdown){react(this,q,m,m.key||p.act?.key,power,q.thrown?{bounce:m.angle<0,tumble:traits[p.id]?.throw?.tumble}:traitsOf(p.id,p.act?.key||m.key,m),grounded,q.struck);q.struck=null;if(q.bubbled)q.reaction=null}
  // Le gel suit l'intensité. Le choc d'un ultime suspend l'action ; celui de Lin résonne dans le silence avant d'éclater.
  // Un coup venu de loin ne fige pas le lanceur ; un coup qui va sortir la cible la retient seule 3 pas de plus.
  const f=this.feel(damage,power,this.danger(q),m.key||p.act?.key,ult||m.precise);
  // Impacts intermédiaires : légers et brefs. Finisher : au moins lourd, gel allongé de 2 pas.
  if(m.impact)f.famille=!m.fin?'leger':f.famille==='leger'?'lourd':f.famille;
  const gel=Math.min(m.impact&&!m.fin?feel.multiStop:18,Math.round((2+14*f.intensite**1.2)*feel.hitstop)+(m.fin?2:0)+(feel.chargeHold?Math.round(3*charge/60):0))+(m.gel||0);
  this.stop=Math.max(this.stop,ult?(p.id===5?30:16):burst>1?12:arms?6+4*arms:this.remote?0:gel);
  q.hitlag=Math.max(0,gel+(f.famille==='critique'&&!ult?3:0)-this.stop);
  this.emit(ult?'finish':'hit',q,damage,q.x,q.y+1.15,{source:p.id,key:m.key||p.act?.key,dir,...f,gel,impact:m.impact,of:m.of,pointe:!!m.precise,charge:charge/60});
 }
 // Une seule mesure de 0 à 1 pour tout le ressenti : dégâts, vitesse d'éjection, menace de sortie.
 feel(damage,power,danger,key,ult){
  const intensite=1-(1-.5*clamp(damage/26,0,1))*(1-.45*clamp(power/.9,0,1))*(1-.5*danger);
  const famille=ult||danger===1||intensite>.8?'critique':key?.startsWith('special')?'special':key?.startsWith('heavy')||damage>=12?'lourd':'leger';
  return {intensite,famille,danger};
 }
 // La cible sortira-t-elle si elle ne fait rien ? 1 encore étourdie, .5 après, 0 non.
 // shortcut: ignore l'influence et la récupération, à refaire si le danger doit décider du jeu et non du ressenti.
 danger(q){
  if(this.boss?.i===q.i)return 0;
  let {x,y,vx,vy,stun,rx,ry}=q;const g=.018*fighters[q.id].weight*this.gravity,floors=floorsOf(this.map);
  for(let t=0;t<150;t++){
   const last=y;x+=vx;if(rx||ry){const n=Math.hypot(rx,ry),r=recoil*feel.decay,k=n>r?1-r/n:0;vx-=rx*(1-k);vy-=ry*(1-k);rx*=k;ry*=k}vy=Math.max(stun?Math.min(-.57,vy):-.57,vy-g);y+=vy;
   if(this.out({x,y}))return stun?1:.5;
   if(floors.some(([l,r,f])=>x>=l&&x<=r&&last>=f-.001&&y<=f))return 0;
   if(stun)stun--;
  }
  return 0;
 }
 // Image affichée d'un coup : le temps du moteur, étiré ou resserré à l'intérieur de chaque phase. Les bornes (contact, fin de la
 // phase active, fin du coup) et les coups à plusieurs impacts restent sur le pas du moteur : jamais d'image en avance sur la zone.
 shown({t,m,key}){
  if(m.exact)return t; // animation de SPARK STUDIO : l'image dessinée est l'image jouée
  const c=/^heavy|^ult/.test(key)?'smash':key.startsWith('air')?'air':'base',v=i=>feel[c+'V'+i],{prep,active,recovery}=m;
  if(t<prep)return prep*paced(t/prep,[v(0),v(1),v(2)]);
  if(t<prep+active)return m.impacts?t:prep+active*paced((t-prep)/active,[v(3),v(4)]);
  return prep+active+recovery*paced((t-prep-active)/recovery,[v(5),v(6)]);
 }
 // Progression ramenée au geste d'origine : les roues et les swings ont des repères fixes qui doivent tomber sur le contact.
 gesture(p,t){
  const {prep,active,recovery}=p.act.m,o=moveFrames[p.id]?.[p.act.key]||p.act.m;
  return (t<prep?t*o.prep/prep:t<prep+active?o.prep+(t-prep)*o.active/active:o.prep+o.active+(t-prep-active)*o.recovery/recovery)/(o.prep+o.active+o.recovery);
 }
 pose(p){
  const a=p.act;
  const ran=p.anim==='run';
  p.anim=animOf(p);p.now=this.clock;
  p.travelled=p.anim==='run'?(ran?p.travelled||0:0)+Math.abs(p.x-(p.lastX??p.x)):0;
  const n=a&&!p.hold&&!a.charging?this.shown(a):null;
  p.phase=p.hold?Math.min(1,p.hold.n/(p.hold.key==='ult'?p.id===8?36:30:15)):a?n===null?.16:n/(a.m.prep+a.m.active+a.m.recovery):0;
  p.gesture=n===null?p.phase:this.gesture(p,n);
  if(p.id===9&&this.things)chimera.look(this,p); // une cinématique donne elle-même son apparence
  p.contact=p.hold?Math.sin(p.phase*Math.PI):a&&!a.charging?clamp(Math.min((a.t-a.m.prep+5)/5,(a.m.prep+a.m.active+8-a.t)/8),0,1):0;
 }
 // Surfaces de l'arène. Le corps est une capsule verticale de rayon r, des pieds (y + 0,1) à la tête (y + 2,1).
 environment(p){
  if(p.held||p.ledge||p.deep)return;
  const E=this.env,r=(p.id===3?.59:.45)*modOf(p,'size');
  if(!p.ground)for(const b of E.blocks)this.block(p,b,r);
  for(const w of E.walls)if(!w.broken)this.wall(p,w,r);
  for(const c of E.ropes)this.rope(p,c);
  for(const o of E.posts)this.post(p,o,o.body??r);
  for(const c of E.ceilings)this.ceiling(p,c,r);
  for(const z of E.goals)this.goal(p,z,r);
  for(const h of E.hoops)this.hoop(p,h);
  for(const q of E.ramps)this.ramp(p,q);
  if(E.water!=null)this.water(p,E.water);
  // Volley : un smash (coup plongeant) qui fait toucher le sol de l'autre côté du filet marque.
  const touch=p.touch;p.touch=0;
  if(this.map.net?.spike&&touch===2&&p.launchedBy!=null&&p.x*p.launchX<0&&!p.kod)this.score(p,'spike',1);
  if(this.rules.ropes===1&&E.ropes.length&&p.ground&&p.y<-.5&&!p.kod)this.score(p,'ringout',1);
 }
 // Réflexion sur une surface de normale (nx, ny) : v' = v − (1 + e)(v·n)n, seulement si le corps va vers elle.
 // La part tangentielle est gardée à keep ; le recul restant suit la nouvelle direction.
 bounce(p,nx,ny,e,keep=1){
  const vn=p.vx*nx+p.vy*ny;if(vn>=0)return;
  const before=Math.hypot(p.vx,p.vy),k=before?Math.hypot(p.rx,p.ry)/before:0;
  p.vx=(p.vx-vn*nx)*keep-e*vn*nx;p.vy=(p.vy-vn*ny)*keep-e*vn*ny;p.rx=p.vx*k;p.ry=p.vy*k;
 }
 wall(p,w,r){
  // Collision continue : le corps était du bon côté au pas précédent, il est passé au-delà maintenant.
  if((p.lastX-w.x)*w.n<r-.05||(p.x-w.x)*w.n>=r||p.y+2.1<w.bottom||p.y+.1>w.top)return;
  p.x=w.x+w.n*r;
  const speed=-p.vx*w.n;if(speed<=0)return;
  if(!p.stun){
   p.vx=p.rx=0;
   // Contact noté pour le saut mural, résolu avec les autres sauts dans input.
   if(w.jump&&!p.ground)p.wall={n:w.n,x:w.x,at:this.clock};
   return;
  }
  if(w.net){this.bounce(p,w.n,0,w.e,w.keep);this.emit('net',p,speed,w.x,p.y+1);return}
  // Rattrapage mural : une pression de garde dans la fenêtre colle au mur, brièvement intouchable.
  if(w.tech&&p.techWin){p.vx=p.vy=p.rx=p.ry=0;p.stun=p.techWin=p.flung=0;p.tumble=false;p.inv=Math.max(p.inv,20);p.jumps=airJumps(p);
   // Vers le haut : il repart du mur d'un saut.
   if(feel.knockdown&&(p.u.y>.5||p.u.jump)){p.vx=w.n*.2;p.vy=.38/Math.sqrt(fighters[p.id].weight);p.face=w.n}
   this.emit('dodge',p,1,w.x,p.y+1);return}
  if(w.hp!=null){
   // Dégâts : vitesse perpendiculaire au-delà d'un seuil, multipliée par le poids du corps projeté.
   const hurt=Math.max(0,speed-.15)*fighters[p.id].weight*60*(this.ps[p.launchedBy]?.id===5?2:1);
   if(hurt>0){w.hp-=hurt;w.hit=this.clock;w.level=w.hp<=0?4:Math.min(3,1+Math.floor((1-w.hp/w.max)*3));this.emit('crack',p,w.level,w.x,p.y+1)}
   if(w.hp<=0||speed>w.instant){
    // Le mur cède : le corps garde l'essentiel de son élan et file vers la limite d'élimination.
    Object.assign(w,{hp:0,broken:true,timer:0,level:4});p.vx*=.8;p.rx*=.8;this.stop=Math.max(this.stop,10);this.emit('wallbreak',p,speed,w.x,p.y+1);return;
   }
  }
  p.bounces=(p.bounces||0)+1;
  // Collé au mur par un choc violent, puis il glisse : l'adversaire peut enchaîner.
  if(w.splat&&speed>w.splat&&p.bounces===1){p.vx=p.rx=p.ry=0;p.vy=Math.min(p.vy,0);p.stun=Math.max(p.stun,28);this.emit('splat',p,speed,w.x,p.y+1);return}
  // Chaque rebond successif rend deux fois moins : jamais de rebonds sans fin.
  this.bounce(p,w.n,0,w.e*.5**(p.bounces-1),w.keep);
  this.emit(w.kind||'wallhit',p,speed,w.x,p.y+1);
 }
 // Corde élastique : un ressort amorti qui retient le corps au-delà de la corde puis le renvoie vers le centre.
 rope(p,c){
  if(c.broken){if(p.rope===c)p.rope=null;return}
  const d=-(p.x-c.x)*c.n,low=p.y<c.height&&p.y+2.1>0,w=fighters[p.id].weight;
  if(p.rope!==c){
   // Accroche : le corps arrive de l'intérieur du ring, sous la corde du haut.
   if(d<=0||-(p.lastX-c.x)*c.n>.05||!low)return;
   const speed=-p.vx*c.n;
   if(speed>c.over){
    // Trop vite : il passe par-dessus, ou les casse si les règles le permettent.
    if(this.rules.ropes===2&&p.stun){c.broken=true;this.emit('ropebreak',p,speed,c.x,p.y+1)}
    else{p.vy=Math.max(p.vy,.16);this.emit('rope',p,speed,c.x,p.y+1)}
    return;
   }
   p.rope=c;p.rx=p.ry=0;if(speed>.12)this.emit('rope',p,speed,c.x,p.y+1);
  }
  if(d<=0||!low){
   // Relâché vers l'intérieur : la corde rend son énergie et la course suivante frappe plus fort.
   p.rope=null;if(p.vx*c.n>.12){p.vx*=c.rebound;p.ropeBoost=45}
   return;
  }
  p.vx+=c.n*c.k*d/w;p.vx*=1-c.damping;
  if(d>c.stretch){p.x=c.x-c.n*c.stretch;if(p.vx*c.n<0)p.vx=0}
  c.pull=Math.max(c.pull,d);c.at=p.y+1;
  // Saut depuis les cordes.
  if(p.buf.jump&&!p.stun){delete p.buf.jump;p.rope=null;p.vx=c.n*.3;p.vy=.42/Math.sqrt(w);p.ground=false;p.ropeBoost=45;this.emit('jump',p)}
 }
 post(p,o,r){
  // Plusieurs points le long du trajet : un corps rapide ne traverse pas un poteau fin.
  const dx=p.x-p.lastX,dy=p.y-p.lastY,n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/.2));
  for(let i=1;i<=n;i++){
   const x=p.lastX+dx*i/n,y=p.lastY+dy*i/n,ex=x-o.x,ey=clamp(o.y,y+.3,y+1.9)-o.y,d=Math.hypot(ex,ey),min=r+o.r;
   if(d>=min)continue;
   const nx=d?ex/d:Math.sign(p.vx)||1,ny=d?ey/d:0;
   p.x=x+nx*(min-d);p.y=y+ny*(min-d);
   const speed=-(p.vx*nx+p.vy*ny);
   this.bounce(p,nx,ny,p.stun?o.e:0,o.keep);
   if(p.stun&&speed>.12)this.emit(o.kind,p,speed,o.x,o.y);
   return;
  }
 }
 // Rampe : le corps colle à la courbe. Au sommet, toute sa vitesse devient verticale et il retombe dans la rampe.
 ramp(p,q){
  // Envolé du sommet : il retombe dans la rampe, même en poussant vers le vide. Un coup le libère (hit).
  if(p.lip===q){if(p.ground)p.lip=null;else if(q.s*p.x>q.b-.05){p.x=q.s*(q.b-.05);if(q.s*p.vx>0)p.vx=p.rx=0}}
  const d=q.s*p.x,at=x=>{const u=clamp((q.s*x-q.a)/(q.b-q.a),0,1);return q.h*u*u};
  if(d<q.a||d>q.b){
   if(p.rampOn===q){p.rampOn=null;if(d>q.b&&p.vy>0){const v=Math.hypot(p.vx,p.vy);p.x=q.s*(q.b-.05);p.vx=-q.s*.015;p.vy=v;p.rx=0;p.ry=p.stun?v*.5:0;p.lip=q;this.emit('ramp',p,v,p.x,p.y)}}
   return;
  }
  const y=at(p.x);
  if(p.lastY<at(p.lastX)-.4||p.y>y+(p.rampOn===q&&p.vy<.1?.3:.02)){if(p.rampOn===q)p.rampOn=null;return}
  const u=(d-q.a)/(q.b-q.a),k=2*q.h*u/(q.b-q.a),n=Math.hypot(1,k),nx=-q.s*k/n,ny=1/n,vn=p.vx*nx+p.vy*ny;
  p.y=y;p.rampOn=q;p.lip=null;
  if(vn<0||p.vy<.1){const v=Math.hypot(p.vx,p.vy),c=v?Math.hypot(p.rx,p.ry)/v:0;p.vx-=vn*nx;p.vy-=vn*ny;p.rx=p.vx*c;p.ry=p.vy*c}
  if(!p.stun){p.jumps=airJumps(p);p.upUsed=false;if(k<1.4)p.ground=true}
 }
 // Eau : freinage, et flottaison seulement hors étourdissement : projeté trop fort, on coule. Mako y nage sans être freinée.
 water(p,w){
  if(p.y>w||Math.abs(p.x)<this.map.edge-.3)return;
  if(p.lastY>w&&p.vy<-.15)this.emit('splash',p,-p.vy,p.x,w);
  const drag=p.id===7?.97:.9;p.vx*=drag;p.rx*=drag;p.vy=p.vy*drag+(p.stun?0:.03);p.ry*=drag;p.jumps=Math.max(p.jumps,1);p.upUsed=false;
 }
 ceiling(p,c,r){
  if(p.vy<=0||p.lastY+2.1>c.y+.01||p.y+2.1<c.y||p.x<c.l-r||p.x>c.r+r)return;
  p.y=c.y-2.1;
  // Rattrapage au plafond : l'élan s'arrête net.
  if(feel.knockdown&&p.stun&&p.techWin){p.vx=p.vy=p.rx=p.ry=p.stun=p.techWin=p.flung=0;p.tumble=false;p.inv=Math.max(p.inv,feel.techInv);this.emit('dodge',p,1,p.x,c.y);return}
  this.bounce(p,0,-1,p.stun?c.e:0,1);
 }
 goal(p,z,r){
  // But : le corps entier a passé la ligne, sous la barre, pendant une projection. Entrer en marchant ne compte pas.
  // Passage de la ligne pendant ce pas : être frappé alors qu'on est déjà dans la cage ne marque pas.
  if(z.s*p.x-r>z.mouth&&z.s*p.lastX-r<=z.mouth&&p.y+2.1<z.height+.25&&p.stun&&!p.kod&&p.launchedBy!=null){z.bulge=Math.min(2.2,1+1.5*Math.hypot(p.vx,p.vy));z.at=p.y+1;this.score(p,'goal',1)}
 }
 hoop(p,h){
  const c=p.y+1.1,l=p.lastY+1.1;
  if(!(l>=h.y&&c<h.y))return;
  // Position au moment exact où le corps croise le cercle : un corps très rapide ne manque pas le panier.
  if(Math.abs(p.lastX+(p.x-p.lastX)*(l-h.y)/(l-c)-h.x)>=h.r-.12)return;
  h.shake=1;
  // Panier : traversée de haut en bas pendant une projection. 3 points de loin, 1 de plus sur un coup plongeant.
  if(p.stun&&!p.kod&&p.launchedBy!=null)this.score(p,'dunk',2+(Math.abs(p.launchX-h.x)>8)+(p.meteor?1:0)+(p.thrown?1:0));
 }
 // Objectif marqué. Le point va au dernier attaquant si la projection date de moins de 4 s ; une seule fois par sortie.
 // shortcut: attribution pensée pour un duel (un seul adversaire, pas d'équipe ni d'alley-oop), à étendre si le moteur passe à 2 contre 2 ou 4 joueurs.
 score(p,kind,points){
  const by=this.clock-(p.launchedAt??-1e9)<240&&p.launchedBy!==p.i?p.launchedBy:-1;
  this.lastScore={goal:'tech.goal',dunk:'tech.dunk',ringout:'tech.ring_out',spike:'tech.spike'}[kind];
  if(this.rules.win===1&&by>=0)this.points[by]+=points;
  // But, panier : le corps finit sa course dans le filet avant la remise en jeu.
  const deep=kind==='goal'||kind==='dunk';p.kod=kind;p.netted=deep?34:0;if(deep)p.stun=Math.max(p.stun,40);
  p.vx*=kind==='goal'?.5:.2;p.vy*=.2;p.rx=p.ry=0;this.stop=Math.max(this.stop,kind==='ringout'?6:16);
  this.goalBanner={text:{goal:'call.goal',dunk:'call.slam_dunk',ringout:'call.ring_out',spike:'call.smash'}[kind],by,points:this.rules.win===1&&by>=0?points:0,at:this.clock};
  this.emit(kind,p,points,p.x,p.y+1.1,{by,points:this.points.slice()});
 }
 arenaTick(){
  const E=this.env;
  for(const w of E.walls)if(w.broken&&this.rules.walls===1&&++w.timer>600)this.rebuild(w);
  for(const k of E.planks)if(k.s[5]&&this.rules.walls===1&&++k.timer>600)this.replank(k);
  for(const c of E.ropes)c.pull*=.8;
  for(const z of E.goals)z.bulge*=.92;
  for(const h of E.hoops)h.shake*=.9;
  // Les plateformes flottantes montent et descendent, avec ceux qui s'y tiennent.
  for(const f of E.floats){const y=f.y+Math.sin(this.clock*.035+f.i*2)*.22;for(const p of this.ps)if(p.ground&&Math.abs(p.y-f.s[2])<.01&&p.x>=f.s[0]&&p.x<=f.s[1])p.y=y;f.s[2]=y}
 }
 // Un mur ne se rebâtit pas sur quelqu'un : il attend que la place soit libre.
 rebuild(w){
  if(this.ps.some(p=>Math.abs(p.x-w.x)<.8))return;
  Object.assign(w,{broken:false,hp:w.max,level:0,timer:0});this.emit('rebuild',this.ps[0],1,w.x,2);
 }
 replank(k){
  const [l,r,y]=k.s;if(this.ps.some(p=>p.x>l-.6&&p.x<r+.6&&p.y<y+.1&&p.y>y-2.3))return;
  k.s[5]=0;Object.assign(k,{hp:k.max,level:0,timer:0});this.emit('rebuild',this.ps[0],1,(l+r)/2,y);
 }
 out(p){const b=this.map.blast;return this.match?.camps?'':p.x<b.left?'left':p.x>b.right?'right':p.y<b.bottom?'bottom':p.y>b.top?'top':''}
 suddenDeath(){
  this.sudden=true;this.reset();
  for(const p of this.ps){p.hp=120;p.lives=1}
  this.emit('sudden',this.ps[0]);
 }
 check(){
  if(this.boss)chimera.edge(this);
  // Un but ou un panier laisse voir le corps dans le filet pendant le ralenti, puis la réapparition suit.
  const dead=this.ps.filter(p=>!p.reborn&&(this.out(p)||p.kod&&!this.stop&&!p.netted)),points=this.rules.win===1;
  for(const p of dead){
   if(!p.kod)this.emit('ko',p,1,p.x,p.y);
   // En partie aux points, sortir du cadre ne coûte rien : seuls les buts et paniers marquent.
   if(this.mode!==2&&!points)p.lives--;
   const q=this.ps[1-p.i];q.hold=null;q.held=false;q.mark=q.seals=0;
  }
  if(dead.length&&this.rules.walls===2){for(const w of this.env.walls)if(w.hp!=null&&w.broken)this.rebuild(w);for(const k of this.env.planks)if(k.s[5])this.replank(k)}
  if(this.ps.every(p=>!p.lives)){this.suddenDeath();return}
  const lead=this.points[0]-this.points[1];
  if(points&&this.mode!==2&&!this.match?.wait&&((this.match?matchWon(this):Math.max(...this.points)>=this.rules.target)||this.sudden&&lead)){
   const w=lead>0?0:1;this.winner=w;this.tech=this.lastScore||'tech.points';const p=this.ps[1-w];this.exit={x:p.x,y:p.y,side:p.kod||this.out(p)};return;
  }
  for(const p of dead){
   if(!p.lives){this.winner=1-p.i;this.tech=p.kod?this.lastScore:this.clock-p.lastFrame<150&&p.last||'tech.out';this.exit={x:p.x,y:p.y,side:p.kod||this.out(p)};return}
   const r=this.born(p.id,p.i,p.lives);
   // Aux points, aucune vie ne se perd : le terrain garde son retour rapide.
   if(feel.rebirth&&!points){startRebirth(this,p,r,dead.length>1);this.ps[p.i]=r;continue}
   // Après un but ou un panier, les deux reprennent au centre.
   const q=this.ps[1-p.i];
   if((p.kod==='goal'||p.kod==='dunk')&&!dead.includes(q))Object.assign(q,{x:q.i?2:-2,y:5.7,vx:0,vy:0,rx:0,ry:0,ground:false,act:null,stun:0,flung:0,tumble:false,down:null,reaction:null,ledge:0,deep:null,guard:false,inv:105,buf:{}});
   Object.assign(r,{x:p.i?2:-2,y:5.7,ground:false,inv:105,meter:p.meter*.5*modOf(p,'keep'),hp:this.mode===2&&p.i?this.percent:0});this.ps[p.i]=r;
  }
  if(this.limit&&this.time<=0&&!this.sudden&&this.mode!==2){
   const [a,b]=this.ps,spare=p=>p.lives-modOf(p,'lives',0),score=points?lead:spare(a)-spare(b)||b.hp-a.hp;
   if(!score)this.suddenDeath();
   else {this.winner=score>0?0:1;this.tech='tech.time'}
  }
 }
 tick(inputs=[]){
  if(this.winner>=0)return;
  this.events.length=0;this.frame++;
  if(this.limit&&this.mode!==2&&!this.sudden)this.time--;
  for(const p of this.ps){
   const q=this.ps[1-p.i];
   const u=inputs[p.i]||(p.i&&(this.mode===1||this.dummy===3)?(this.match?this.match.camps?sportCpu:openCpu:cpu)(this,p,q):p.i&&this.dummy===1?{x:0,y:0,guard:true}:p.i&&this.dummy===2?{x:0,y:0,jump:this.frame%60===1}:neutral());
   p.wasX=p.prev.x||0;p.downTap=u.y<-.5&&!(p.prev.y<-.5);this.input(p,u);
  }
  if(this.cine&&++this.cine.t>superFreeze+8)this.cine=null;
  if(this.stop){this.stop--;this.check();return}
  this.clock++;this.arenaTick();
  if(this.boss){chimera.clock(this);if(this.winner>=0)return}
  for(const p of this.ps){
   // La cible d'un coup reste figée seule pendant son gel propre : ni compteurs, ni action, ni mouvement.
   p.still=!!p.hitlag;if(p.still){p.hitlag--;continue}
   // L'étourdissement s'écoule à l'allure de la projection. À sa fin, la vitesse réelle est conservée : aucun à-coup.
   if(p.stun){
    const pace=this.launchPace(p);p.beat=(p.beat||0)+pace;
    if(p.beat>=1){p.beat--;if(!--p.stun){p.beat=0;if(pace!==1){const up=pace/this.climbPace(p);p.vx*=pace;p.rx*=pace;p.vy*=up;p.ry*=up}}}
   }
   for(const k of ['block','lag','inv','sursis','techWin','techLock','chain','land','ledgeLock','drop','coyote','impact','landedHit','rhythm','mark','dry','ropeBoost','netted','protect'])if(p[k])p[k]--;
   if(p.protect>p.inv)p.inv=p.protect;
   if(p.protectMax&&!p.protect){p.protectMax=0;this.emit('rebirth',p,1,p.x,p.y+1.1,{key:'end'})}
   if(p.reborn&&!rebirthTick(this,p))continue;
   if(p.bubbled&&!--p.bubbled)this.emit('pop',p,1,p.x,p.y+1.1,{source:7});
   if(p.id===7&&!p.deep&&p.air<3&&++p.breath>=110){p.breath=0;p.air++}
   if(!p.guard)p.shield=Math.min(100,p.shield+.42*modOf(p,'regen'));
   if(p.mods?.flow&&p.meter<50)p.meter=Math.min(50,p.meter+p.mods.flow/60);
   this.control(p);
  }
  if(this.ps.every(p=>p.act))this.both(p=>this.action(p));
  else for(const p of this.ps)this.action(p);
  for(const p of this.ps)this.physics(p);
  pushApart(this);
  for(const p of this.ps)this.carry(p,this.ps[1-p.i]);
  if(!this.match?.camps)this.resolveContacts();
  for(const p of this.ps)if(p.act?.landed)p.act=null;
  const launch=p=>{const q=this.target(p,true);this.projectile(p,q);this.fields(p,q)};
  if(this.ps.some(p=>p.ball||p.wave||p.quake||p.bolt||p.bubble||p.hole)){this.remote=true;this.both(launch);this.remote=false}
  if(this.things.length)chimera.step(this);
  if(this.match){for(const p of this.ps)keepSide(this,p);matchTick(this)}
  for(const p of this.ps){
   // Charge interrompue (coup, saisie, sortie) : un seul endroit pour toutes les causes. Un smash relâché garde la même action.
   const held=p.loading;
   if(held||feel.chargeHold&&p.act?.charging){p.loading=p.act?.charging&&p.act.loadAt?p.act:null;if(held&&p.act!==held)this.emit('fizzle',p,held.charge/60,p.x,p.y+1,{key:held.key})}
   this.pose(p);
   // Les collisions et le tracé de la zone active doivent désigner le même pas.
   p.showZone=active(p.act)&&p.act.m.zone.w>0?strikeBox(p):null;
   // Volumes balayés pendant ce pas, gardés pour la vue des collisions seulement.
   if(this.boxes)p.showHits=p.showZone&&feel.volumes?sweptVolumes(p,this.ps[1-p.i]):null;
   const a=p.act;if(a&&!a.charging&&++a.t>=a.m.prep+a.m.active+a.m.recovery){p.act=null;if(p.id===9)chimera.follow(this,p,a)}
   if(p.id===0&&!p.ball&&['idle','run'].includes(p.anim)&&this.clock%(p.anim==='run'?20:32)===0)this.emit('dribble',p);
  }
  this.check();
 }
}
// KOPredictionSystem : après un coup, le vrai duel est copié et rejoué par le même moteur, pas à pas,
// une fois par direction d'influence que la cible peut encore tenir. Rien n'est écrit dans le duel réel.
// Les fiches de coups et d'athlètes sont partagées (jamais modifiées, comparées par identité dans hit()).
const sharedData=new WeakSet();
{const walk=o=>{if(o&&typeof o==='object'&&!sharedData.has(o)){sharedData.add(o);Object.values(o).forEach(walk)}};walk(books);walk(fighters)}
function deepCopy(o,seen=new Map()){
 if(o===null||typeof o!=='object'||sharedData.has(o))return o;
 if(seen.has(o))return seen.get(o);
 const c=Array.isArray(o)?[]:Object.create(Object.getPrototypeOf(o));seen.set(o,c);
 for(const k of Object.keys(o))c[k]=deepCopy(o[k],seen);
 return c;
}
// Neuf scénarios : sans influence, puis les huit directions du stick tenues pendant l'éjection.
// Un scénario s'arrête dès que la cible reprend le contrôle : seul compte un coup qui sort à lui seul, pas une récupération ratée.
const influences=[[0,0],[1,0],[-1,0],[0,1],[0,-1],[.71,.71],[-.71,.71],[.71,-.71],[-.71,-.71]];
const scoreKinds=new Set(['goal','dunk','ringout','spike']);
// full : tous les scénarios (calque de debug). Sinon, après 4 survies, ni « probable » ni « inévitable » ne sont possibles.
// shortcut: environ 1 ms par coup, mais jusqu'à 20 ms sur de rares coups (survies à long étourdissement), répartir les scénarios sur les pas d'arrêt du coup si une saccade se voit.
function predictKO(g,i,full=false,horizon=180){
 const by=1-i,runs=[];let alive=0;
 for(const [x,y] of influences){
  if(!full&&alive>=4)break;
  const s=deepCopy(g);s.cine=null;
  const run={ko:false,final:false,frames:horizon,path:[],di:[x,y]};runs.push(run);
  for(let f=0;f<horizon;f++){
   s.tick(i?[neutral(),{x,y}]:[{x,y},neutral()]);
   const q=s.ps[i];if(f%2===0)run.path.push(q.x,q.y);
   const out=s.events.find(e=>e.i===i&&(e.type==='ko'||scoreKinds.has(e.type)));
   if(out){Object.assign(run,{ko:true,kind:out.type,final:s.winner===by,frames:f+1,exit:[out.x,out.y]});break}
   if(s.winner>=0||!q.stun&&!q.hitlag&&!s.stop||q.ground&&!q.meteor)break;
  }
  if(!run.ko)alive++;
 }
 const share=runs.filter(r=>r.ko).length/influences.length;
 return {share,runs,
  level:share===1?'inevitable':share>=.6?'probable':share>0?'potentiel':'improbable',
  final:runs.length===influences.length&&runs.every(r=>r.final),frames:Math.min(...runs.map(r=>r.ko?r.frames:horizon))};
}
