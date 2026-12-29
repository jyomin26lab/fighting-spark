'use strict';
// Alessia en combat. Le duel appelle ces fonctions pour elle seule ; ce qu'elle pose ou envoie vit dans g.things, comme pour Venus.
//  g.things   bille (poussée par le lion), fresque (le pan de mur), crochet et eclat (dessinés seulement, jamais lus par le combat).
const alessia=(()=>{
 const {abs,sign,max,min,hypot,sin,PI}=Math,ID=10;
 const tir=(name,key,damage,angle,base,growth)=>({name,key,damage,angle,base,growth,kind:'ball'});
 // La bille frappe plus fort après son rebond : c'est là qu'il faut viser.
 const shots={
  bille:tir('move.color_ball','special',6,42,.18,.0018),
  rebond:tir('move.color_ball','special',10,58,.23,.0025),
  bras:tir('move.living_fresco','specialD',10,38,.25,.0027),
  flaque:tir('move.hammer_drop','airD',5,64,.19,.0018)
 };
 // Fresque : elle se dresse au premier pas actif, encaisse HP points de dégâts, puis le bras de pierre frappe et tout s'effrite.
 const MUR={devant:1.2,hp:15,bras:20,fin:36,portee:2.3};
 const rival=(g,p)=>g.ps[1-p.i];
 const put=(g,p,kind,o)=>{const t={kind,de:ID,i:p.i,age:0,hit:false,...o};g.things.push(t);return t};
 const mine=(g,p,kind)=>g.things.find(o=>o.i===p.i&&o.kind===kind&&!o.dead);
 const mur=(g,x0,x1,y)=>g.env.walls.find(w=>!w.broken&&!w.net&&y>w.bottom&&y<w.top&&(x0-w.x)*(x1-w.x)<0&&(x1-x0)*w.n<0);
 // ── Ses gestes, une fois l'action commune faite. on : pas depuis le début de la phase active.
 function act(g,p,a){
  const {key:k,m,t}=a,on=t-m.prep,F=p.face;
  if(k==='special'){
   // Une seule bille à la fois : la précédente se défait.
   if(on===0){const old=mine(g,p,'bille');if(old)eclate(g,p,old,0);put(g,p,'bille',{x:p.x+F*1.25,y:p.y+.5,vx:F*.24,vy:.13,r:0,n:0});g.emit('bille',p,1,p.x+F*1.1,p.y+.5)}
  }else if(k==='specialU')envol(g,p,a,on);
  else if(k==='specialD'){
   if(on===0){put(g,p,'fresque',{x:p.x+F*MUR.devant,y:p.y,dir:F,hp:MUR.hp,act:a});g.emit('fresque',p,1,p.x+F*MUR.devant,p.y)}
   if(on>=0)p.vx*=.6;
  }else if(k==='heavyD'&&on===0)g.emit('vague',p,1+a.charge/60,p.x+F*1.6,p.y);
  else if(k==='heavyU'&&on===0)g.emit('coupole',p,1+a.charge/60,p.x,p.y);
  else if(k==='jab3'&&on===0)g.emit('griffes',p,1,p.x+F*1.6,p.y+1);
  else if(k==='dash'&&on>=0&&on<m.active&&p.ground)p.vx=F*(.22-.009*on);
  // Le bloc l'entraîne : une fois lancé, il ne se retient plus.
  else if(k==='airD'){if(on<0){p.vx*=.88;p.vy=max(p.vy,on>-10?.02:-.05)}else if(on<m.active&&!p.ground){a.fly=true;p.vx*=.92;p.vy=-.5;p.fast=true}}
 }
 // Le ruban d'envol : lancé vers le haut et l'avant, il s'accroche à une pierre dans le vide, elle le suit, puis lâche.
 function envol(g,p,a,on){
  // accroche : la pierre dessinée, à bout de pinceau au-dessus du point où elle se hisse.
  const u=p.u;
  if(on<0){p.vx*=.8;p.vy=max(p.vy,0)*.7;a.fly=true;return}
  if(on===0){
   const s=u.x*p.face,dx=p.face*(s>.3?2.9:s<-.3?.5:1.7);
   a.pierre=[p.x+dx,min(p.y+5.1,g.map.blast.top-3.4)];a.accroche=[a.pierre[0]+p.face*.5,a.pierre[1]+2.65];put(g,p,'crochet',{x:a.accroche[0],y:a.accroche[1],act:a});g.emit('ruban',p,1,p.x,p.y+1.6);
  }
  if(on<a.m.active-2){
   const dx=a.pierre[0]-p.face*.35-p.x,dy=a.pierre[1]-1.1-p.y,d=hypot(dx,dy)||1,v=min(.31,.11+.045*on,d*.4);
   p.vx=dx/d*v;p.vy=dy/d*v;p.rx=p.ry=0;p.ground=false;a.fly=true;
  }else if(on===a.m.active-2){a.fly=false;p.vx=p.face*.07+u.x*.05;p.vy=.15}
 }
 // ── La pointe d'abord : au bout de la lance, la peinture est la plus dense.
 const POINTE={side:2.2,airF:2.05,airB:1.95};
 const sweet=(p,q,a,m)=>abs(q.x-p.x)>POINTE[a.key]?{...m,damage:m.damage+2,base:m.base*1.12,precise:true}:m;
 // ── Le mur prend les coups venus de devant. Vrai s'il a tout encaissé ; les prises et les ultimes passent.
 function pare(g,p,q,m,dir){
  if(q.id!==ID||m.kind!=='strike'&&m.kind!=='ball')return false;
  const o=mine(g,q,'fresque');if(!o||q.act!==o.act)return false;
  const devant=(p.x-o.x)*o.dir>-.35;
  if(m.kind==='ball'?dir!==-o.dir:!devant)return false;
  o.hp-=m.damage;o.choc=o.age;p.usedAct=p.act;g.stop=max(g.stop,4);g.emit('pierre',q,1,o.x,o.y+1.3);
  if(m.kind==='strike')p.vx=o.dir*.09; // la pierre repousse
  if(o.hp<=0)effrite(g,q,o);
  return true;
 }
 const effrite=(g,p,o)=>{o.dead=1;put(g,p,'eclat',{x:o.x,y:o.y,dir:o.dir,fin:26});g.emit('effrite',p,1,o.x,o.y+1.2)};
 // ── Réception de la Chute du marteau : la peinture gicle au sol des deux côtés.
 function crash(g,p,a){if(a.t<a.m.prep)return;put(g,p,'flaque',{x:p.x,y:p.y,act:a});g.emit('vague',p,.8,p.x,p.y,{key:'airD'})}
 // ── La cible tenue : clouée par le pied, saisie d'une main, ou emportée par la grande fresque.
 function carry(g,p,q,h){
  const n=++h.n,F=p.face,at=(x,y)=>{q.x=p.x+x;q.y=max(p.y+y,p.y)};q.ground=false;q.heldBy=ID;q.heldKey=h.key;q.heldDirection=F;
  if(h.key==='ult'){
   const s=min(1,n/30);q.heldPhase=s;at(F*(1.9+.5*s),.15+.5*s);p.vx*=.8;if(n<30)return;
   finir(g,p,q,h,h.m,F,F,true);return;
  }
  if(h.key==='specialF'){
   // Le pied reste où la pointe l'a cloué : c'est elle qui vient, en grimpant sur son manche.
   if(n===1){h.pied=q.x;h.sol=q.y;g.emit('ancre',p,1,q.x,q.y)}
   const k=min(1,n/24),but=h.pied-F*1.3;q.heldPhase=k;q.x=h.pied;q.y=h.sol;p.x+=(but-p.x)*.16;p.y=h.sol;p.vx=p.vy=0;
   if(n<25)return;
   finir(g,p,q,h,h.m,F,F,false);return;
  }
  if(n>2&&(p.u.x||p.u.y)&&!h.dir)h.dir=abs(p.u.y)>abs(p.u.x)?2*sign(p.u.y):sign(p.u.x);
  if(!h.jet&&(h.dir||n>=42)){h.jet=n;h.d=h.dir||F}
  const d=h.d??F,k=h.jet?min(1,(n-h.jet)/(d===F?9:13)):0;q.heldPhase=k;q.heldDirection=d;
  if(!h.jet)at(F*(1.1+.4*(1-min(1,n/7))),.08);
  else if(d===2)at(F*1.1*(1-.4*k),.08+.9*k*k);          // soulevée par le ruban
  else if(d===-2)at(F*1.15,.08*(1-k));                 // rabattue, le lion saute dessus
  else if(d===F)at(F*(1.1+.15*k),.08);
  else at(F*1.1*Math.cos(PI*k),.1+1.5*sin(PI*k));      // par-dessus l'épaule
  if(k<1)return;
  const T=books[ID].throws[d===2?'up':d===-2?'down':d===F?'fwd':'back'],side=abs(d)===2?F:d;
  finir(g,p,q,h,{...books[ID].throw,...T},side,d,false);p.face=side;if(T.bounce)q.techLock=30;
 }
 function finir(g,p,q,h,m,side,d,ult){
  const F=p.face;p.hold=null;q.held=false;g.start(p,'throw');Object.assign(p.act,{releaseKey:h.key,releaseDirection:d,back:abs(d)===1&&side!==F});
  g.hit(p,q,m,side,0,ult);
 }
 // ── Ce qui a quitté ses mains. Un pas à la fois, pour les deux joueurs depuis le même instant (g.both).
 function step(g){
  if(!g.things.some(o=>o.de===ID))return; // de : sa discipline, que le joueur de l'Histoire quitte dès le geste emprunté fini
  const list=g.things.slice();g.remote=true;g.both(p=>{const sien=p.id;p.id=ID;for(const o of list)if(o.de===ID&&o.i===p.i&&!o.dead&&o.pas!==g.clock){o.pas=g.clock;pas(g,p,rival(g,p),o)}p.id=sien});g.remote=false;
  for(let i=g.things.length;i--;)if(g.things[i].dead)g.things.splice(i,1);
 }
 const eclate=(g,p,o,fort=1)=>{o.dead=1;g.emit('tache',p,fort+.5*(o.n>0),o.x,o.y,{key:'special'})};
 function pas(g,p,q,o){
  const free=!q.held&&!q.inv&&!q.reborn,blow=(m,dir)=>{o.hit=true;g.hit(p,q,{...m},dir,0,false)};o.age++;
  if(o.kind==='bille'){
   o.vy-=.0135;const nx=o.x+o.vx,ny=o.y+o.vy,b=g.map.blast,R=.36;o.r-=o.vx/R;
   if(mur(g,o.x,nx,o.y)){eclate(g,p,o);return}
   const sol=o.vy<0&&floorsOf(g.map).filter(([l,r,h])=>nx>=l&&nx<=r&&o.y-R>=h-.05&&ny-R<h).pop();
   o.x=nx;o.y=ny;
   if(sol){o.y=sol[2]+R;if(o.n++){eclate(g,p,o);return}o.vy=.2;o.vx*=.95;g.emit('bond',p,1,o.x,sol[2])}
   if(nx<b.left+1||nx>b.right-1||ny<b.bottom+1){o.dead=1;return}
   // Un coup de l'adversaire la crève.
   if(o.age>4&&active(q.act)&&q.act.m.zone.w&&q.act.key!=='ult'&&strikes(q,{x:o.x,y:o.y,w:.7,h:.7})){eclate(g,p,o);return}
   if(free&&reaches({x:o.x,y:o.y,w:.74,h:.74},q,o.vx,o.vy)){
    const m=o.n?shots.rebond:shots.bille,dir=sign(o.vx)||p.face;
    if(venus.mirror(q,o)){venus.renvoi(g,q,p,o,m,'bille');o.dead=1;return}
    eclate(g,p,o);blow(m,dir);
   }
  }else if(o.kind==='fresque'){
   if(p.act!==o.act||o.age>MUR.fin){effrite(g,p,o);return}
   if(o.age===MUR.bras-6)g.emit('bras',p,1,o.x+o.dir*.5,o.y+1.3);
   if(o.age>=MUR.bras&&o.age<MUR.bras+4&&!o.hit&&free&&reaches({x:o.x+o.dir*MUR.portee/2,y:o.y+1.25,w:MUR.portee,h:.8},q))blow(shots.bras,o.dir);
  }else if(o.kind==='flaque'){
   if(o.age===1&&!o.act.hit&&free&&reaches({x:o.x,y:o.y+.4,w:3.6,h:.9},q))blow(shots.flaque,sign(q.x-o.x)||p.face);
   if(o.age>4)o.dead=1;
  }else if(o.kind==='crochet'){if(o.age>30||p.act!==o.act&&o.age<16)o.dead=1}
  else if(o.kind==='eclat'&&o.age>o.fin)o.dead=1;
 }
 return {ID,MUR,shots,act,sweet,pare,crash,carry,step,mine};
})();
shareData(alessia.shots);
