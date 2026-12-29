'use strict';
// Venus en combat. Le duel appelle ces fonctions pour elle seule ; tout ce qu'elle pose ou envoie vit dans g.things, comme pour CHIMÈRE-09.
//  p.pigment  fard choisi : 0 cramoisi, 1 violet, 2 or, 3 turquoise, 4 rose. Il survit aux coups reçus, pas à une vie perdue.
//  p.fard     pas restants du maquillage laissé par le Relooking divin, sur la CIBLE. Dessiné seulement, jamais lu par le combat.
//  g.things   rayon, toupie, poudrier (le lotus), baiser, souffle, poudre, renvoi. Chacun appartient à o.i, qui change quand un miroir le renvoie.
const venus=(()=>{
 const {abs,sign,max,min,round,hypot,cos,sin,atan2,PI}=Math,ID=9;
 const CRAMOISI=0,VIOLET=1,OR=2,TURQUOISE=3,ROSE=4;
 // Où pointer le stick sur la palette ouverte, en éventail : du côté de son dos (cramoisi) vers celui de l'adversaire (rose), comme elle la tient.
 const eventail=[PI,PI*.75,PI/2,PI/4,0];
 // Dégâts, angle, puissance, croissance. kind ball : ces coups viennent de loin, ils ne figent pas Venus.
 const tir=(name,key,damage,angle,base,growth,o)=>({name,key,damage,angle,base,growth,kind:'ball',...o});
 const shots={
  rayon:tir('move.royal_prism','special',7,26,.17,.0018),
  toupie:tir('move.rose_spinner','specialF',10,62,.22,.0025),
  epine:tir('move.sentinel_lotus','specialD',2,80,.05,0,{stun:1.1}),
  eclosion:tir('move.sentinel_lotus','specialD',5,82,.24,.0024),
  baiser:tir('move.kiss_of_destruction','heavy',15,32,.25,.003),
  souffle:tir('move.blush_explosion','heavyD',9,30,.21,.0023),
  poudre:tir('move.beauty_drop','airD',6,62,.2,.0018)
 };
 const lie=(p,k,oui,non)=>p.pigment===k?oui:non;
 const rival=(g,p)=>g.ps[1-p.i];
 const put=(g,p,kind,o)=>{const t={kind,de:ID,i:p.i,age:0,hit:false,pigment:p.pigment,...o};g.things.push(t);return t};
 const mine=(g,p,kind)=>g.things.find(o=>o.i===p.i&&o.kind===kind&&!o.dead);
 const sol=(g,x,y)=>floorsOf(g.map).filter(([l,r,h])=>x>=l&&x<=r&&h<=y+.05).pop()?.[2]??null;
 // Un mur debout entre deux points à cette hauteur : le rayon et la toupie s'y arrêtent.
 const mur=(g,x0,x1,y)=>g.env.walls.find(w=>!w.broken&&!w.net&&y>w.bottom&&y<w.top&&(x0-w.x)*(x1-w.x)<0&&(x1-x0)*w.n<0);
 // ── Prisme Royal. Le miroir ne renvoie que pendant qu'il s'ouvre ; le tenir ensuite garde le tir en réserve, rien de plus.
 const garde=p=>12+lie(p,OR,4,0);
 const ouvert=p=>p.id===ID&&p.act?.key==='special'&&!p.act.m.court&&p.act.t>=3&&p.act.t<3+garde(p);
 // Le miroir est devant elle : un tir dans le dos passe.
 const mirror=(q,o)=>ouvert(q)&&(o.x-q.x)*q.face>-.35&&(o.n||0)<3;
 function reussi(g,q,o){const a=q.act;a.eclat=1;q.inv=max(q.inv,6);g.emit('reflect',q,1,o.x,o.y,{source:ID});g.stop=max(g.stop,3)}
 // Un tir adverse change de camp. n compte les renvois : au troisième, deux miroirs face à face le laissent passer.
 function renvoi(g,q,p,o,m,forme){
  reussi(g,q,o);const v=max(.3,hypot(o.vx||0,o.vy||0)*1.15);
  put(g,q,'renvoi',{x:o.x,y:o.y,vx:q.face*v,vy:0,w:o.w||.9,h:o.h||.9,life:64,n:(o.n||0)+1,forme,pal:o.pal??p.id,m:{...m,kind:'ball',damage:max(3,round(m.damage*1.1))}});
 }
 // ── Ses gestes, une fois l'action commune faite. on : pas depuis le début de la phase active.
 function act(g,p,a){
  const {key:k,m,t}=a,on=t-m.prep,F=p.face,u=p.u,end=m.prep+m.active-1;
  if(k==='special'){
   if(t===3)g.emit('prisme',p,1,p.x+F*.8,p.y+1.35);
   // Suspendue une seule fois par saut : la reprise en l'air ne la retient plus.
   if(!p.ground&&!p.stalled){p.stalled=true;a.plane=1}
   if(!p.ground&&a.plane&&t<=end){p.vy=max(p.vy,-.05);p.vx*=.94}
   if(t===end&&u.special&&(a.tenu=(a.tenu||0)+1)<46)a.t--;
   else if(t===end+1)rayon(g,p,a);
  }else if(k==='specialF'){
   if(on===0){a.toupie=1;put(g,p,'toupie',{x:p.x+F*.9,y:p.y+1.25,vx:F*.2,vy:.02,cap:F>0?0:PI,life:lie(p,VIOLET,150,128),guide:u.special});g.emit('toupie',p,1,p.x+F*.9,p.y+1.25)}
   // Tant que le spécial est tenu, elle guide la bouteille et ne fait rien d'autre. Elle pivote pour la suivre des yeux.
   if(on>=1&&a.toupie){
    const o=mine(g,p,'toupie');
    if(o?.guide&&u.special){a.t=m.prep+1;p.vx*=.8;if(!p.ground)p.vy=max(p.vy,-.07);if(abs(o.x-p.x)>.6)p.face=sign(o.x-p.x)}
    else{a.toupie=0;if(o?.guide)o.boum=1}
   }
  }else if(k==='specialU')brume(g,p,a,on);
  else if(k==='specialD')lotus(g,p,a,on);
  else if(k==='heavy'&&on===0)put(g,p,'baiser',{x:p.x+F*1.35,y:p.y+1.55,vx:F*.3,vy:0,w:1.3,h:1.2,life:24,charge:a.charge,act:a});
  else if(k==='heavyD'&&on===1){for(const s of [-1,1])put(g,p,'souffle',{x:p.x+s*1.3,y:p.y,dir:s,v:.2,life:13,w:1.1,h:1.1,charge:a.charge,act:a});g.emit('houppe',p,1+a.charge/60,p.x,p.y+.2)}
  else if(k==='heavyU'&&on===0)g.emit('couronne',p,1+a.charge/60,p.x,p.y+2.6);
  else if(k==='dash'&&on>=0&&on<m.active&&p.ground)p.vx=F*(.23-.008*on);
  // La houppette sous les pieds : une fois lancée, la chute ne se retient plus.
  else if(k==='airD'){if(on<0){p.vx*=.86;p.vy=max(p.vy,on>-9?.03:-.05)}else if(on<m.active&&!p.ground){a.fly=true;p.vx*=.9;p.vy=-.56;p.fast=true}}
 }
 function rayon(g,p,a){
  const F=p.face,x=p.x+F*1.05,y=p.y+1.36,fort=a.eclat?lie(p,OR,1.75,1.45):1;
  put(g,p,'rayon',{x,y,x0:x,dir:F,sol:p.y,fort,life:10});p.vx-=F*.05*fort;g.emit('rayon',p,fort,x,y);
 }
 // Saut de Brume : un portail, une direction, puis le parfum la pousse tant que la touche reste tenue.
 function brume(g,p,a,on){
  const u=p.u,T=p.pigment===TURQUOISE;
  if(on<0){p.vx*=.7;p.vy=max(p.vy,0)*.6;a.fly=true;if(a.t===1)g.emit('brume',p,1,p.x,p.y+1.1);return}
  if(on===0){
   const n=hypot(u.x,u.y),dx=n>.3?u.x/n:0,dy=n>.3?u.y/n:1,d=T?3.8:3.2;a.x=p.x;a.y=p.y;p.inv=max(p.inv,9);
   const [x,y]=trajet(g,p,dx,dy,d);g.warp(p,x,y);if(dx)p.face=sign(dx);
   p.vx=dx*.12;p.vy=max(.06,dy*.14);p.rx=p.ry=0;a.cap=[dx,dy];a.fly=true;return;
  }
  const last=a.m.active-1;
  if(on===last&&u.special&&(a.vol=(a.vol||0)+1)<=(T?46:34)){
   const n=max(1,hypot(u.x,u.y)),k=1-.45*a.vol/46,vx=u.x/n*.2*k,vy=(u.x||u.y?u.y/n:1)*.2*k;
   p.vx=toward(p.vx,vx,.03);p.vy=toward(p.vy,max(-.1,vy),.03);if(abs(u.x)>.3)p.face=sign(u.x);a.fly=true;a.t--;return;
  }
  if(on<=last)a.fly=true;else if(on===last+1){a.fly=false;p.vy=min(p.vy,.12)}
 }
 // Le point d'arrivée avance pas à pas depuis elle : il s'arrête devant un mur, un bloc plein ou la limite d'élimination.
 function trajet(g,p,dx,dy,d){
  let {x,y}=p;const b=g.map.blast,s=.15;
  for(let i=s;i<=d;i+=s){
   const nx=p.x+dx*i,ny=p.y+dy*i;
   if(nx<b.left+1.6||nx>b.right-1.6||ny<b.bottom+1.6||ny>b.top-3)break;
   if(mur(g,x,nx+sign(dx)*.46,ny+1)||g.env.blocks.some(k=>nx>k.l-.45&&nx<k.r+.45&&ny<k.top-.02&&ny+2.1>k.bottom-(k.tip||0)))break;
   if(g.env.ceilings.some(c=>nx>c.l-.45&&nx<c.r+.45&&y+2.1<=c.y&&ny+2.1>c.y))break;
   x=nx;y=ny;
  }
  return [x,y];
 }
 // Lotus Sentinelle, ou la palette si la touche reste tenue au sol.
 function lotus(g,p,a,on){
  const u=p.u,{m,t}=a;
  if(t===m.prep-1&&p.ground&&u.special&&!a.rendu){
   if(!a.palette){a.palette=1;a.choix=p.pigment;g.emit('palette',p,1,p.x+p.face*.5,p.y+1.3)}
   if(hypot(u.x,u.y)>.45&&u.y>-.5){const v=atan2(max(0,u.y),u.x*p.face);let best=0;eventail.forEach((e,i)=>{if(abs(e-v)<abs(eventail[best]-v))best=i});if(best!==a.choix){a.choix=best;g.emit('touche',p,1,p.x+p.face*.5,p.y+1.3,{pigment:best})}}
   p.vx*=.7;if(++a.palette<100){a.t--;return}
  }
  if(a.palette&&!a.rendu){
   a.rendu=1;
   if(a.choix!==p.pigment){p.pigment=a.choix;g.emit('pigment',p,1,p.x+p.face*.5,p.y+1.3,{pigment:a.choix})}
   else if(a.palette<13)a.palette=0; // relâchée vite sans choisir : elle voulait le lotus
  }
  if(on===0&&!a.palette){
   const old=mine(g,p,'poudrier');if(old)fane(g,p,old);
   const y=p.y+.25;put(g,p,'poudrier',{x:p.x+p.face*(p.ground?.55:.2),y,etat:'chute',vy:p.ground?0:.05,arme:0,vie:lie(p,ROSE,660,540),w:1,h:.8});g.emit('poudrier',p,1,p.x+p.face*.5,y);
  }
 }
 const fane=(g,p,o)=>{o.dead=1;g.emit('fane',p,1,o.x,o.y+.3)};
 // Le spécial de côté, bouteille en vol : elle éclate là où elle est. Vrai si la commande est consommée.
 function detonate(g,p){const o=mine(g,p,'toupie');if(!o||o.age<6)return false;o.boum=1;return true}
 // ── Coups portés par ses propres mains.
 function sweet(p,q,a,m){
  if(a.key==='side'||a.key==='airF'){
   // Le bout de la lame de rouge porte le plus de matière.
   const pointe=a.key==='side'?abs(q.x-p.x)>1.75:a.t>=a.m.prep+2&&a.t<=a.m.prep+5&&abs(q.x-p.x)>1.1;
   if(pointe)m={...m,damage:m.damage+(a.key==='side'?1:2),base:m.base*1.12,precise:true};
  }
  if(a.key==='airD')m=abs(q.x-p.x)<.5&&!q.ground?{...m,precise:true}:{...m,damage:m.damage-3,angle:q.ground?72:48,base:m.base*.85};
  return m;
 }
 // Le pigment teinte la force du coup. Appelé par hit() pour tout ce qui porte sa signature.
 const rouges=['side','airF','heavy','special'];
 function teinte(p,m,key){
  if(p.pigment===CRAMOISI&&/^(side|air|heavy|dash|special)/.test(key)){const k=rouges.includes(key)?1.1:1.08;return {...m,damage:m.damage*k,base:m.base*1.04,growth:m.growth*1.03}}
  if(p.pigment===VIOLET&&/^(specialF|specialD|grab|throw)/.test(key))return {...m,stun:(m.stun??1)*1.12};
  return m;
 }
 // Réception de Beauty Drop : la poudre éclate autour de la houppette.
 function crash(g,p,a){if(a.t<a.m.prep)return;put(g,p,'poudre',{x:p.x,y:p.y+.5,w:3.4,h:1.5,act:a});g.emit('houppe',p,1.4,p.x,p.y+.1,{key:'airD'})}
 // ── L'étoffe. La cible est enroulée, tirée tout près, puis chaque projection a son propre trajet.
 function carry(g,p,q,h){
  const n=++h.n,F=p.face,ult=h.key==='ult',at=(x,y)=>{q.x=p.x+x;q.y=max(p.y+y,p.y)};q.ground=false;
  if(ult){
   const end=30,s=clamp(n/end,0,1);q.heldPhase=s;q.heldBy=ID;q.heldKey='ult';q.heldDirection=F;at(F*(1.9-.35*s),.12+.1*sin(n*.4));p.vx*=.8;
   if(n%8===4)g.emit('retouche',p,1,q.x,q.y+1.75);
   if(n<end)return;
   p.hold=null;q.held=false;g.start(p,'throw');Object.assign(p.act,{releaseKey:'ult',releaseDirection:F});
   g.hit(p,q,h.m,F,0,true);q.fard=600;g.emit('houppe',p,3,q.x-F*.5,q.y+1.1,{key:'ult'});return;
  }
  if(n>2&&(p.u.x||p.u.y)&&!h.dir)h.dir=abs(p.u.y)>abs(p.u.x)?2*sign(p.u.y):sign(p.u.x);
  // Tenue : une petite touche de pinceau à chaque pression de l'attaque légère, trois au plus.
  if(!h.jet&&p.buf.light&&(h.touches||0)<3&&n>5&&n-(h.der||0)>9){delete p.buf.light;h.touches=(h.touches||0)+1;h.der=n;g.chip(p,q,1,'move.powder_touch');g.emit('retouche',p,1,q.x,q.y+1.6)}
  const attente=!h.dir&&n<44||h.der&&n-h.der<7;
  if(!h.jet&&!attente){h.jet=n;h.d=h.dir||F}
  const d=h.d??F,k=h.jet?clamp((n-h.jet)/[14,18,16,16][d===2?2:d===-2?3:d===F?0:1],0,1):0;
  q.heldPhase=k;q.heldBy=ID;q.heldKey='grab';q.heldDirection=d;h.k=k;
  const pres=1.05;
  if(!h.jet)at(F*(pres+.5*(1-min(1,n/8))),.1);
  else if(d===2)at(F*pres*(1-k*.8),.1+.9*k*k);                                     // le poudrier s'ouvre dessous
  else if(d===-2)at(F*(pres+.15*k),1.7*sin(PI*min(1,k*1.15))*(k<.87?1:0)+.15);     // arrachée, puis plaquée sur la houppette
  else if(d===F)at(F*(pres+.35*sin(PI*k)-.2*k),.1);                                // tirée, puis vaporisée
  else{const v=PI*k;at(F*pres*cos(v),.1+.55*sin(v))}                               // pivot : le ruban sert de levier
  if(k<1)return;
  p.hold=null;q.held=false;const T=books[ID].throws[d===2?'up':d===-2?'down':d===F?'fwd':'back'],side=abs(d)===2?F:d;
  g.start(p,'throw');Object.assign(p.act,{releaseKey:'grab',releaseDirection:d,back:abs(d)===1&&side!==F});
  g.emit(d===-2?'houppe':'parfum',p,1,q.x,q.y+(d===2?.2:1),{key:'throw'});
  g.hit(p,q,{...books[ID].throw,...T},side,0,false);p.face=side;if(T.bounce)q.techLock=30;
 }
 // ── Ce qui a quitté ses mains. Un pas à la fois, pour les deux joueurs depuis le même instant (g.both).
 function step(g){
  if(!g.things.some(o=>o.de===ID))return; // de : sa discipline, que le joueur de l'Histoire quitte dès le geste emprunté fini
  const list=g.things.slice();g.remote=true;g.both(p=>{const sien=p.id;p.id=ID;for(const o of list)if(o.de===ID&&o.i===p.i&&!o.dead&&o.pas!==g.clock){o.pas=g.clock;pas(g,p,rival(g,p),o)}p.id=sien});g.remote=false;
  for(let i=g.things.length;i--;)if(g.things[i].dead)g.things.splice(i,1);
 }
 function pas(g,p,q,o){
  const free=!q.held&&!q.inv&&!q.reborn,box=(w,h,y=o.y)=>({x:o.x,y,w,h});o.age++;
  const blow=(m,dir,charge=0)=>{o.hit=true;g.hit(p,q,{...m},dir||sign(q.x-o.x)||p.face,charge,false)};
  const brisable=(w,h,y)=>active(q.act)&&q.act.m.zone.w&&q.act.key!=='ult'&&strikes(q,box(w,h,y));
  if(o.kind==='rayon'){
   // La pointe court devant ; le trait reste quelques pas derrière elle.
   if(o.age<=o.life){
    const nx=o.x+o.dir*1.15,w=mur(g,o.x,nx,o.y),l=mine(g,p,'poudrier');
    // Le rayon ouvre à distance son propre lotus, à la hauteur près d'une même plateforme.
    if(l&&!l.n&&l.etat!=='eclos'&&l.etat!=='chute'&&abs(l.y-o.sol)<1&&(l.x-o.x)*o.dir>-.6&&(l.x-nx)*o.dir<=0){eclore(g,p,l,1);o.fleur=[l.x,l.y]}
    if(!o.hit&&free&&reaches({x:(o.x+nx)/2,y:o.y,w:1.15,h:.34*o.fort},q)){
     if(mirror(q,o)){reussi(g,q,o);put(g,q,'rayon',{x:o.x,y:o.y,x0:o.x,dir:q.face,sol:q.y,fort:o.fort*1.1,life:10,n:(o.n||0)+1});o.age=o.life+1;return}
     blow({...shots.rayon,damage:shots.rayon.damage*o.fort,base:shots.rayon.base*(.7+.3*o.fort)},o.dir);
    }
    o.x=w?w.x:nx;if(w)o.age=max(o.age,o.life);
   }else if(o.age>o.life+8)o.dead=1;
  }else if(o.kind==='toupie'){
   if(o.guide&&!(p.act?.key==='specialF'&&p.act.toupie))o.guide=false;
   // Rayon de braquage : le cap tourne vers le stick, la vitesse suit le cap. En violet, il tourne plus court.
   const V=p.pigment===VIOLET,u=p.u;
   if(o.guide&&hypot(u.x,u.y)>.3){const v=atan2(u.y,u.x),d=atan2(sin(v-o.cap),cos(v-o.cap)),r=V?.115:.078;o.cap+=clamp(d,-r,r)}
   const s=o.guide?.19:.215,cx=cos(o.cap)*s,cy=sin(o.cap)*s;o.vx+=(cx-o.vx)*.16;o.vy+=(cy-o.vy)*.16;
   const nx=o.x+o.vx,ny=o.y+o.vy,b=g.map.blast;
   const heurt=mur(g,o.x,nx,o.y)||floorsOf(g.map).some(([l,r,h])=>nx>=l&&nx<=r&&o.y-.3>=h-.01&&ny-.3<h);
   o.x=nx;o.y=ny;
   // Attraction légère, en violet seulement : elle ne ramène jamais une cible déjà passée derrière.
   if(V&&free&&!q.ledge){const dx=o.x-q.x,dy=o.y-q.y-1.1,d=hypot(dx,dy);if(d<2.1&&d>.3)q.x+=dx/d*.022}
   if(o.age>5&&brisable(.8,.8)){o.dead=1;g.emit('bris',p,1,o.x,o.y);return}
   const touche=free&&reaches(box(.62,.72),q,o.vx,o.vy);
   if(touche&&mirror(q,o)){reussi(g,q,o);Object.assign(o,{i:q.i,cap:q.face>0?0:PI,vx:q.face*.24,vy:0,age:20,guide:false,n:(o.n||0)+1});return}
   if(touche||heurt||o.boum||o.age>o.life||nx<b.left+1||nx>b.right-1||ny>b.top-.5||ny<b.bottom+1){
    o.dead=1;g.emit('parfum',p,2,o.x,o.y,{key:'specialF'});
    if(free&&(touche||reaches(box(2.5,2.5),q)))blow(shots.toupie,sign(q.x-o.x)||sign(o.vx));
   }
  }else if(o.kind==='poudrier')fleur(g,p,q,o,free,box,blow,brisable);
  else if(o.kind==='baiser'||o.kind==='renvoi'){
   if(o.kind==='baiser'){o.vx*=.975;if(o.act.hit)o.hit=true}
   const nx=o.x+o.vx;if(mur(g,o.x,nx,o.y)){o.dead=1;return}o.x=nx;o.y+=o.vy||0;
   if(o.age>o.life)o.dead=1;
   else if(!o.hit&&free&&reaches(box(o.w,o.h),q,o.vx)){
    const m=o.m||shots.baiser;
    if(mirror(q,o)){renvoi(g,q,p,o,m,o.forme||'baiser');o.dead=1;return}
    if(o.act)o.act.hit=true;blow(m,sign(o.vx),o.charge||0);o.dead=o.kind==='renvoi'||0;if(o.kind==='baiser')o.age=max(o.age,o.life-7);
   }
  }else if(o.kind==='souffle'){
   o.x+=o.dir*o.v;o.v*=.95;if(o.act.hit)o.hit=true;
   if(o.age>o.life+6||sol(g,o.x,o.y)==null)o.dead=1;
   else if(!o.hit&&o.age<=o.life&&free&&reaches(box(o.w,o.h,o.y+o.h/2),q,o.dir*o.v)){o.act.hit=true;blow(shots.souffle,o.dir,o.charge)}
  }else if(o.kind==='poudre'){if(o.age===1&&!o.act.hit&&free&&reaches(box(o.w,o.h),q))blow(shots.poudre);if(o.age>4)o.dead=1}
 }
 function eclore(g,p,o,rayon){o.etat='eclos';o.t=0;o.rayon=rayon||0;g.emit('eclos',p,1+(rayon||0),o.x,o.y+.6)}
 function fleur(g,p,q,o,free,box,blow,brisable){
  const f=sol(g,o.x,o.y);
  if(o.etat==='chute'){
   // Posé dans les airs, il tombe jusqu'à une vraie surface ; au-dessus du vide, il est perdu.
   o.vy=max(-.42,o.vy-.022);const bas=o.y+o.vy;
   if(f!=null&&bas<=f){o.y=f;o.etat='pose';o.arme=28;g.emit('bounce',p,1,o.x,o.y)}else{o.y=bas;if(o.y<g.map.blast.bottom)o.dead=1}
   return;
  }
  if(f==null||f<o.y-.05){o.etat='chute';o.vy=0;return} // sa plateforme a cédé
  o.y=f;
  if(o.etat==='eclos'){
   // Les pinceaux tournent : quatre touches qui retiennent, une dernière qui lance. En rose, ils tournent plus vite.
   const pasTour=lie(p,ROSE,5,7),n=++o.t,fin=6+pasTour*4,w=o.rayon?3.2:2.8;
   if(n>=6&&n<=fin&&(n-6)%pasTour===0&&free&&reaches(box(w,2.5,o.y+1.2),q)){
    const last=n===fin;blow(last?{...shots.eclosion,damage:shots.eclosion.damage+(o.rayon?2:0)}:shots.epine);
    if(!last&&q.stun){q.flung=q.rx=q.ry=0;q.vx=clamp((o.x-q.x)/pasTour,-.22,.22);q.vy=.03+.018*pasTour*.5;q.stun=max(q.stun,pasTour+5)}
   }
   if(n>fin+16)o.dead=1;return;
  }
  if(o.age>8&&q.act&&q.act.m.damage>=6&&brisable(1,.8,o.y+.4)){o.dead=1;g.emit('bris',p,1,o.x,o.y+.4);return}
  if(--o.vie<=0){fane(g,p,o);return}
  if(o.arme){if(!--o.arme){o.etat='arme';g.emit('lotus',p,1,o.x,o.y+.3)}return}
  if(free&&reaches(box(2.1,1.7,o.y+.8),q))eclore(g,p,o);
 }
 return {ID,shots,act,sweet,teinte,crash,carry,step,mirror,renvoi,detonate,mine,ouvert,trajet,eventail,garde,air:p=>p.id===ID&&p.pigment===TURQUOISE?1.1:1,solide:p=>p.id===ID&&p.pigment===OR?.84:1};
})();
shareData(venus.shots);
