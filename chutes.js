'use strict';
// RÉACTIONS AUX COUPS, CHUTES ET RELEVÉES. Le duel appelle ces fonctions ; elles n'existent que si feel.knockdown vaut 1.
// Cinq niveaux : 1 tressaillement et 2 déséquilibre (les pieds restent au sol), 3 recul lourd (décolle, retombe debout),
// 4 culbute (p.tumble, rotation p.spin, rattrapable), 5 mise au sol (p.down) après l'impact ou un croche-pied.
// États portés par l'athlète : reaction, tumble, spin, bounced (rebonds déjà pris), down {side, t, locks, from}, puis les actes rise, riseroll, getup, tech, techroll.
const wakeKeys=['rise','riseroll','getup','tech','techroll'];
// Appelée à la fin d'un coup porté : vitesse et étourdissement sont déjà posés sur la cible.
function react(g,q,m,key,power,T,grounded,on){
 const flat=Math.abs(m.angle)<60&&!(m.impact&&!m.fin),trip=T.trip&&grounded&&!q.thrown;
 const level=trip||T.tumble&&(power>=feel.staggerAt)||T.bounce||power>=feel.tumbleAt?4:power>=feel.heavyAt||!flat||!grounded?3:power>=feel.staggerAt?2:1;
 q.hitLevel=level;q.reaction=null;q.tumble=level===4;q.bounced=0;q.trapdoor=T.bounce;q.noTech=!!T.noTech;q.tripped=!!trip;
 // Sens de la culbute : en arrière quand le corps recule, en avant s'il part dans le sens du regard ou tombe sur le ventre.
 q.spin=trip?.5*T.trip:q.vx*q.face>0?-.35:.35;
 if(trip){q.vx=q.rx=q.vx*.45;q.vy=.13;q.ry=0;q.flung=1;q.stun=Math.max(q.stun,20)}
 if(level<3){
  // Les appuis tiennent : le recul se fait au sol, court, et la proximité est gardée pour le coup suivant.
  q.ground=true;q.flung=q.rx=q.ry=q.vy=0;q.vx*=level===1?feel.pushback:Math.min(1,feel.pushback*1.5);
  // Les deux premiers jabs gardent la cible à portée du suivant, à 0 % comme à 150 %.
  if(key==='jab'||key==='jab2'){const most=(key==='jab'?.08:.11)*feel.pushback;q.vx=clamp(q.vx,-most,most)}
  q.reaction=level===1?'flinch':'stagger';q.reactMax=q.stun;
 }
 q.reactOn=on==='tête'||on==='bras'?0:['cuisse','jambe','pied'].includes(on)?2:1;
}
// Un corps étourdi ou en culbute touche un sol à la hauteur y. Renvoie vrai si le corps repart (rebond).
function groundImpact(g,p,y){
 const v=Math.max(0,-p.vy),slam=p.trapdoor&&v>.1;p.speedHit=v;
 if(p.techWin&&!p.noTech&&v<=feel.techMax&&(p.tumble||v>.1)){techUp(g,p);return false}
 if(!p.tumble){p.reaction='stagger';p.reactMax=Math.max(1,p.stun);p.reactOn=2;return false}
 if((slam||v>=feel.bounceAt)&&p.bounced<feel.bounces){
  p.bounced++;p.trapdoor=false;p.y=y;p.vy=v*(slam?Math.max(feel.groundBounce,.62):feel.groundBounce);p.ry=0;p.vx*=.8;p.rx*=.8;p.stun=Math.max(p.stun,18);
  g.emit('slam',p,v>=feel.slamAt?2:1,p.x,y,{fell:v});return true;
 }
 // Assez doux et pas de croche-pied : il se reçoit sur ses pieds, déséquilibré.
 if(v<feel.softLand&&!p.tripped&&!p.bounced){p.tumble=false;p.reaction='stagger';p.reactMax=Math.max(1,p.stun);p.reactOn=2;return false}
 p.down={side:Math.sin(p.spin||0)>=0?'supine':'prone',t:0,locks:0,from:p.spin||0,missed:p.techLock>0};
 p.tumble=p.tripped=false;p.stun=p.flung=p.beat=0;p.rx=0;p.vx*=.7;p.act=null;p.buf={};
 g.emit('slam',p,v>=feel.slamAt?1:0,p.x,y,{fell:v});
 return false;
}
function wakeUp(g,p,key,dir=0){
 const side=p.down?.side||'supine';g.start(p,key);
 Object.assign(p,{down:null,tumble:false,stun:0,flung:0,rx:0,ry:0,reaction:null});p.act.side=side;p.act.dir=dir||p.face;p.act.back=dir&&dir!==p.face?1:0;
}
function techUp(g,p){
 const x=p.u.x;p.techWin=0;p.vx=p.vy=0;wakeUp(g,p,Math.abs(x)>.5?'techroll':'tech',Math.sign(x));p.inv=Math.max(p.inv,2);g.emit('dodge',p,2);
}
// Au sol : glissade, puis choix de la relevée. Sans choix, elle vient seule.
function downedControl(g,p){
 const d=p.down,b=p.buf,u=p.u;
 if(!p.ground){p.down=null;p.tumble=true;p.spin=d.side==='supine'?1.4:-1.4;return}
 p.vx=toward(p.vx,0,.022*(g.map.grip||1));p.lag=p.land=0;
 if(++d.t<feel.downMin)return;
 if(b.light||b.heavy||b.special||b.stick||b.grab)wakeUp(g,p,'getup');
 else if(Math.abs(u.x)>.5)wakeUp(g,p,'riseroll',Math.sign(u.x));
 else if(b.jump||b.guard||u.guard||u.y>.5||d.t>=feel.downMax)wakeUp(g,p,'rise');
}
// Pendant une relevée : intouchable au début seulement, puis exposé jusqu'à la fin.
function wakeAction(g,p,a){
 const {key:k,m,t}=a,tech=k.startsWith('tech'),safe=k==='getup'?m.prep-2:tech?Math.min(feel.techInv,m.prep+m.active):Math.round((m.prep+m.active)*feel.wakeInv*(k==='riseroll'?.8:.75));
 if(t<safe)p.inv=Math.max(p.inv,2);
 if(!m.dash)return;
 if(!active(a)){p.vx*=.6;return}
 const s=a.dir*m.dash*feel.rollLength,f=p.ground&&floorsOf(g.map).find(([l,r,y])=>p.x>=l&&p.x<=r&&Math.abs(y-p.y)<.05);
 // Une roulade s'arrête au bord du sol.
 p.vx=f?clamp(s,Math.min(0,f[0]+.3-p.x),Math.max(0,f[1]-.3-p.x)):s;
}
// Un coup touche un corps allongé. Renvoie vrai s'il l'a seulement verrouillé : la cible reste au sol, au plus feel.locks fois,
// puis se relève d'office, intouchable. Un coup puissant la décolle et relance l'échange.
function hitDowned(g,p,q,power,dir,details,damage){
 const d=q.down;
 if(!d)return false;
 if(power>=feel.heavyAt){q.down=null;return false}
 q.last=details.name;q.vx=dir*.05;d.t=0;q.stun=0;
 if(++d.locks>feel.locks)wakeUp(g,q,'rise');else q.stun=12;
 g.stop=Math.max(g.stop,4);g.emit('hit',q,damage,q.x,q.y+.4,{source:p.id,key:details.key,dir,...g.feel(damage,power,0,details.key,false),gel:4,lock:d.locks});
 return true;
}
// Ce que le joueur peut faire maintenant, pour la vue des collisions.
const wakeOptions=p=>p.down?p.down.t<feel.downMin?'attendre '+(feel.downMin-p.down.t):'← → rouler · ↑ se relever · coup : attaque · rien : '+(feel.downMax-p.down.t):p.tumble?'garde : rattrapage':'';
