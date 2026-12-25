'use strict';
// SPORTS À BALLON. Le terrain (moves.js : stageDefs, champ match) est séparé des règles, qui sont toutes ici : profils physiques,
// ballon, filet, camps, frappes, points, ordinateur. Rien ne s'exécute quand la règle « sport » est coupée : les combats sont intacts.
// Trois sortes de balles, jamais confondues : MATCH_BALL (g.match.ball, la seule qui marque), FIGHTER_PROJECTILE (p.ball, le tir d'un
// athlète) et CHARACTER_ACCESSORY (le ballon tenu en main, un simple dessin).
// Vitesses en unités par pas (60 pas par seconde). drag : freinage de l'air. e : rebond. magnus : courbure par tour de balle.
// touches : par équipe avant de renvoyer. bounces : rebonds permis dans son camp. pace : accélération du jeu à chaque échange.
// time : rythme de la balle, sans changer sa trajectoire. reach : marge autour de la balle pour la frapper ; filet et sol gardent radius.
const sports={
 volley:{name:'sport.volleyball',title:'rules.volleyball_match',radius:.6,mass:1,gravity:.0072,drag:.004,e:.7,maxSpeed:.72,power:1,magnus:.02,grip:.2,touches:3,bounces:0,time:.65,pace:.02,paceMax:1.4,reach:.4},
 tennis:{name:'sport.tennis',title:'rules.tennis_match',radius:.36,mass:.8,gravity:.0105,drag:.002,e:.74,maxSpeed:.82,power:1,magnus:.03,grip:.28,touches:1,bounces:1,time:.62,pace:.05,paceMax:1.9,reach:.5},
 foot:{name:'sport.football',radius:.5,mass:1,gravity:.0105,drag:.011,e:.58,maxSpeed:.56,power:.5,magnus:.03,grip:.2,roll:.94},
 basket:{name:'sport.basketball',radius:.52,mass:1.1,gravity:.0095,drag:.002,e:.84,maxSpeed:.7,power:1.05,magnus:.012,grip:.25,roll:.98}};
// Frappes : [angle au-dessus de l'horizon, vitesse, effet]. Effet positif : lifté (la balle plonge) ; négatif : coupé (elle flotte).
// Une frappe « passe » monte pour soi tant qu'il reste une touche, et part chez l'adversaire à la dernière.
// Réglages d'origine : l'éditeur (#arene) change le ballon d'un terrain en taille PERSO, les autres tailles gardent ceux-ci.
const sportBase=JSON.parse(JSON.stringify(sports));
const setShots=new Set(['jab','jab2','jab3','up','down','airU','heavyU','guard','grab','specialU']);
const smashShots=new Set(['airD','airF','ult']);
const shotTable={
 volley:{jab:[60,.2,0],jab2:[60,.21,0],jab3:[60,.23,0],side:[42,.33,.1],up:[62,.28,0],down:[58,.26,-.1],dash:[34,.38,.15],heavy:[20,.48,.25],heavyU:[66,.37,0],heavyD:[8,.42,.3],
  air:[52,.3,0],airF:[-16,.56,.35],airB:[30,.42,-.15],airU:[64,.27,0],airD:[-40,.66,.4],guard:[60,.2,0],grab:[60,.22,0],special:[34,.42,.2],specialF:[18,.47,.25],specialU:[66,.33,0],specialD:[10,.42,.3],follow:[30,.42,.2],ult:[-6,.62,.5]},
 tennis:{jab:[26,.36,0],jab2:[24,.38,0],jab3:[22,.4,.1],side:[15,.52,.25],up:[56,.4,.1],down:[20,.38,-.4],dash:[12,.56,.2],heavy:[8,.64,.3],heavyU:[62,.46,.35],heavyD:[28,.3,-.55],
  air:[18,.46,0],airF:[2,.6,.25],airB:[20,.48,-.25],airU:[52,.42,.2],airD:[-20,.7,.3],guard:[30,.34,0],grab:[32,.34,-.2],special:[16,.54,.35],specialF:[8,.62,.3],specialU:[58,.44,.3],specialD:[24,.4,-.5],follow:[14,.56,.3],ult:[0,.82,.5]}};
shotTable.foot={...shotTable.volley,side:[20,.42,.2],down:[8,.36,.1],heavy:[16,.6,.3],dash:[14,.46,.2]};
shotTable.basket={...shotTable.volley,side:[52,.36,-.1],heavy:[44,.46,-.1],airF:[30,.42,-.1]};
// Manière de jouer de chaque discipline. power : force. spin : effet. ctrl : poids du stick. keep : part de la vitesse reçue rendue.
// reach : portée en plus (reachAir en l'air). moves : ses propres frappes, en écart au tableau [angle, vitesse ×, effet].
// shots : ses spéciaux, qui remplacent ceux du tableau. Un athlète sans fiche joue avec le tableau seul.
const styles=[
 // Basket : intercepte haut, renvoie à la verticale, claque vers le bas, dompte les rebonds.
 {reachAir:.08,power:.97,timing:1,moves:{airU:[4,1.12,0],heavyU:[4,1.06,0],airD:[-6,1.06,0]},shots:{special:[48,.4,-.2],specialF:[14,.48,.1],specialD:[-24,.5,.2]}},
 // Judo : peu de force à elle, mais elle rend celle qu'elle reçoit, à l'angle qu'elle veut.
 {power:.92,reachAir:.1,ctrl:1.8,keep:.42,shots:{special:[40,.36,-.2],specialF:[26,.42,-.3],specialD:[14,.4,.2]}},
 // Football : l'effet, les reprises de volée.
 {spin:1.3,power:1.06,reach:.4,reachAir:-.44,ctrl:1.2,moves:{side:[2,1.14,.1],up:[-8,1.1,.2],air:[-8,1.1,.2],airF:[0,1.05,.2],airB:[-6,1.12,.3]},shots:{special:[16,.5,.6],specialF:[24,.48,-.6],specialD:[40,.4,0]}},
 // Rugby : lourd et droit.
 {power:1.06,ctrl:.8,reachAir:.16,shots:{special:[14,.54,0],specialF:[10,.56,.1],specialD:[62,.42,0]}},
 // Capoeira : courbes, reprises acrobatiques, sauvetages au ras du sol.
 {spin:1.5,power:.97,reach:.08,reachAir:-.08,reachLow:.3,moves:{down:[4,1.1,0],air:[-10,1.12,.3],heavyD:[6,1.05,.2]},shots:{special:[30,.44,.6],specialF:[16,.5,.7],specialD:[52,.38,-.5]}},
 // Baji quan : la plus forte frappe, à courte portée.
 {power:1.14,reach:-.05,reachAir:.13,ctrl:.8,moves:{heavy:[-2,1.08,0]},shots:{special:[12,.56,.1],specialF:[8,.6,0],specialD:[36,.46,0]}},
 // Muay thaï : directes, genoux qui montent, tibia explosif.
 {moves:{up:[2,1.08,0],heavyU:[2,1.08,0],side:[0,.96,0],heavy:[0,.97,0]},shots:{special:[18,.5,0],specialF:[34,.46,.1],specialD:[10,.48,.2]}},
 // Natation : longs bras, balles flottantes.
 {reach:.16,reachAir:-.08,spin:.8,moves:{side:[2,1.07,-.2]},shots:{special:[46,.36,-.4],specialF:[20,.46,-.3],specialD:[60,.32,-.3]}},
 // Golf : le club porte loin, coupé, lobs précis.
 {power:.98,ctrl:1.4,moves:{up:[0,1,-.3],down:[0,1.05,-.2]},shots:{special:[50,.42,-.5],specialF:[16,.54,-.2],specialD:[58,.36,-.6]}}];
// Réglages des menus vers les règles d'un duel. Les terrains à filet se jouent en match par défaut ; au football et au basket, le ballon s'ajoute au combat.
const matchFormats=[5,11,15];
const sportOn=(cfg,stage)=>{const M=stageDefs[stage].match;return !!(M&&(M.half?cfg.sport:cfg.ballon))};
function sportRules(cfg,stage){
 const camps=sportOn(cfg,stage)&&stageDefs[stage].match.half;
 return {...cfg,sport:sportOn(cfg,stage),two:camps?cfg.two:0,...(camps?{target:matchFormats[cfg.format]||cfg.points}:{})};
}
const courtSide=p=>p.i?1:-1;
const bodyHalf=p=>p.id===3?.59:.45;
function newMatch(g){
 const M=g.map.match;if(!M)return null;
 Object.assign(sports[M.kind],sportBase[M.kind],g.map.ball);
 const m={kind:M.kind,camps:!!M.half,half:M.half,net:M.net,edge:g.map.edge,n:0,shake:0,server:0,served:0,state:'serve',age:0,wait:0,touches:0,bounces:0,rally:0,faults:0,seq:0,call:null,speed:0,best:0,perfects:[0,0],marks:[],ball:null};
 g.match=m;placeBall(g);return m;
}
function placeBall(g){
 const m=g.match,s=m.server?1:-1;
 m.ball={tag:'MATCH_BALL',x:m.camps?s*m.half*.72:0,y:m.camps?1.75:5,lastX:0,lastY:0,vx:0,vy:0,angle:0,w:0,pace:1,team:-1,player:-1,charge:0,hitAt:-99,squash:0,state:'Waiting For Serve'};
 m.ball.lastX=m.ball.x;m.ball.lastY=m.ball.y;
 Object.assign(m,{state:m.camps?'serve':'play',age:0,touches:0,bounces:0,rally:0,wait:0,marks:[]});m.seq++;
}
const announce=(g,kind,by=-1,text='')=>{const c=g.match.call={kind,by,at:g.clock,text,x:g.match.ball.x,y:g.match.ball.y};g.emit('call',g.ps[by<0?0:by],1,g.match.ball.x,g.match.ball.y,{call:kind});return c};
const matchPoint=(g,i)=>{const t=g.points[i]+1;return t>=g.rules.target&&(!g.rules.two||t-g.points[1-i]>=2)};
const matchWon=g=>g.mode!==2&&Math.max(...g.points)>=g.rules.target&&(!g.rules.two||Math.abs(g.points[0]-g.points[1])>=2);
// Nouveau service : les joueurs reprennent leur place, chacun garde sa jauge.
function newPoint(g){
 const m=g.match;
 g.ps=g.ps.map(p=>Object.assign(g.born(p.id,p.i,p.lives),{hp:p.hp,meter:p.meter},m.camps?{x:courtSide(p)*m.half*(p.i===m.server?.72:.55)+(p.i===m.server?courtSide(p)*.95:0),y:0,face:-courtSide(p),ground:true}:null));
 placeBall(g);
 if(m.camps)announce(g,[0,1].some(i=>matchPoint(g,i))?'match':'service',m.server);
}
const pointNames={ground:'point.ground',out:'point.out',touches:'point.touches',net:'point.net',serve:'point.serve',bounce:'point.bounce'};
function givePoint(g,by,why){
 const m=g.match,b=m.ball;if(m.wait)return;
 // Au tennis, un premier service raté se rejoue.
 if(m.serving&&why!=='ground'&&why!=='bounce'){
  if(m.kind==='tennis'&&!m.faults){m.faults=1;m.wait=60;b.state='Out Of Bounds';m.replay=true;announce(g,'fault',1-by);b.pace*=.4;m.seq++;return}
  why='serve';
 }
 g.points[by]++;m.faults=0;m.wait=105;m.why=why;b.state='Scored';b.pace*=.35;m.seq++;m.serving=false;
 // Volley : qui gagne l'échange sert. Tennis : deux services chacun.
 m.served++;m.server=m.kind==='tennis'?(m.served>>1)%2:by;
 g.lastScore=pointNames[why];g.stop=Math.max(g.stop,8);
 announce(g,matchWon(g)?'game':why==='out'||why==='serve'?'out':'point',by,pointNames[why]);
 g.emit('point',g.ps[by],1,b.x,Math.max(b.y,.3),{by,why,points:g.points.slice()});
}
// SÉPARATION DES CAMPS. Un plan logique, sur toute la hauteur, sans rapport avec le filet : seule la vitesse vers l'autre camp s'annule.
function keepSide(g,p){
 const m=g.match;if(!m?.camps)return;
 const s=courtSide(p),r=bodyHalf(p),d=p.x*s;
 if(d<r){p.x=s*r;if(p.vx*s<0)p.vx=0;if(p.rx*s<0)p.rx=0}
 else if(d>m.edge-r){p.x=s*(m.edge-r);if(p.vx*s>0)p.vx=0;if(p.rx*s>0)p.rx=0}
}
// PHYSIQUE. Un pas de vol, découpé pour qu'aucune balle rapide ne saute un obstacle. b.pace accélère le temps de la balle : la
// trajectoire garde exactement sa forme, elle se parcourt plus vite. La prédiction appelle la même fonction que le jeu.
function moveBall(b,m,env){
 const S=sports[m.kind],r=S.radius,n=Math.max(1,Math.ceil(Math.hypot(b.vx,b.vy)*b.pace/(r*.45))),dt=b.pace/n,hits=[];
 for(let i=0;i<n;i++){
  const {x:px,y:py}=b;
  b.vy-=S.gravity*dt;
  const turn=b.w*S.magnus*dt,vx=b.vx;b.vx-=b.vy*turn;b.vy+=vx*turn;
  const k=1-S.drag*dt;b.vx*=k;b.vy*=k;b.w*=1-.004*dt;
  b.x+=b.vx*dt;b.y+=b.vy*dt;
  if(m.net){
   // Filet physique : une bande verticale. Le haut renvoie, la toile amortit.
   const top=b.y>m.net,dy=top?b.y-m.net:0,d=Math.hypot(b.x,dy)||1e-6;
   if(d<r+.05){
    const side=Math.abs(b.x)>1e-6&&!top?Math.sign(px||b.x):Math.sign(b.x)||1,nx=top?b.x/d:side,ny=top?dy/d:0,v=b.vx*nx+b.vy*ny;
    b.x+=nx*(r+.05-(top?d:Math.abs(b.x)*(Math.sign(b.x)===side?1:-1)));b.y+=ny*(r+.05-d);
    if(v<0){const e=top?.55:.28;b.vx-=(1+e)*v*nx;b.vy-=(1+e)*v*ny;b.w*=.5;hits.push(['net',-v,0,Math.min(b.y,m.net)])}
   }
  }
  if(!m.camps)ballWorld(b,r,env,px,py,hits);
  // Filet de fond, au bord du terrain : la balle s'y éteint et tombe dehors.
  else if(Math.abs(b.x)>m.edge-r){const s=Math.sign(b.x);b.x=s*(m.edge-r);if(b.vx*s>.03)hits.push(['fence',b.vx*s,s*m.edge,b.y]);b.vx*=-.08}
  const floors=m.camps?[[-99,99,0]]:env.floors;
  for(const [l,right,y] of floors){
   if(b.x<l||b.x>right||b.vy>=0||b.y-r>y||py-r<y-.02)continue;
   b.y=y+r;const v=-b.vy;b.vy=v>.03?v*S.e:0;
   // Frottement : la rotation pousse ou freine la balle (un lifté accélère, un coupé retient).
   const slip=b.vx+b.w*r;b.vx-=slip*S.grip;b.w-=slip*S.grip/r*1.5;
   if(!b.vy&&S.roll){b.vx*=S.roll;b.w=-b.vx/r}
   if(v>.03)hits.push(['ground',v,b.x,y]);
  }
 }
 b.angle+=b.w*b.pace;
 return hits;
}
// Poteaux, barres, panneaux, cercles et filets des terrains ouverts : ceux que les combattants heurtent aussi.
function ballWorld(b,r,env,px,py,hits){
 for(const w of env.walls){
  if(w.broken||b.y<w.bottom||b.y>w.top+r*.5)continue;
  const d=(b.x-w.x)*w.n;if(d>=r||(px-w.x)*w.n<0)continue;
  const v=b.vx*w.n;b.x=w.x+w.n*r;if(v<0){b.vx=-v*w.n*(w.net?.12:.7);if(-v>.03)hits.push([w.net?'net':'post',-v,w.x,b.y])}
 }
 for(const c of env.ceilings)if(b.x>c.l&&b.x<c.r&&b.vy>0&&py+r<=c.y+.05&&b.y+r>c.y){b.y=c.y-r;b.vy*=-.5}
 for(const o of env.posts){
  const dx=b.x-o.x,dy=b.y-o.y,d=Math.hypot(dx,dy)||1e-6,R=r+o.r;if(d>=R)continue;
  const v=(b.vx*dx+b.vy*dy)/d;b.x=o.x+dx/d*R;b.y=o.y+dy/d*R;
  if(v<0){b.vx-=1.65*v*dx/d;b.vy-=1.65*v*dy/d;hits.push([o.kind==='rim'?'rim':'post',-v,o.x,o.y])}
 }
}
const worldOf=g=>({walls:g.env.walls.filter(w=>w.kind||w.net||w.hp!=null),ceilings:g.env.ceilings,posts:g.env.posts,floors:floorsOf(g.map).map(f=>[f[0],f[1],f[2]])});
// Trajectoire à venir, jusqu'au point : l'ordinateur, la caméra, l'ombre d'arrivée et la vue des collisions lisent la même.
function flight(b,m,env,max=420){
 const o={...b},pts=[],marks=[];let crossed=false,net=false;
 for(let i=0;i<max;i++){
  const s=Math.sign(o.x),hits=moveBall(o,m,env);pts.push(o.x,o.y);
  if(Math.sign(o.x)!==s)crossed=true;
  for(const h of hits){if(h[0]==='net')net=true;if(h[0]==='ground')marks.push([h[2],i])}
  if(marks.length>(m.camps?sports[m.kind].bounces:1))break;
 }
 return {pts,marks,crossed,net,x:marks[0]?.[0]??o.x,t:marks[0]?.[1]??max};
}
const flights=new WeakMap();
function ballPath(g){
 const m=g.match,c=flights.get(m);if(c?.seq===m.seq)return c;
 const still=m.state==='serve',f=still?{pts:[m.ball.x,m.ball.y],marks:[],x:m.ball.x,t:0}:flight(m.ball,m,m.camps?null:worldOf(g));
 const o={...f,seq:m.seq,at:m.n};flights.set(m,o);return o;
}
// FRAPPE. Direction, force et effet viennent du coup, du stick, du point de contact, du membre, de l'élan et de la balle reçue.
function playBall(g,p,key,{charge=0,quality=.5,lift=0,limb=1,timed=false}={}){
 const m=g.match,b=m.ball,S=sports[m.kind],T=styles[p.id]||{},u=p.u||{x:0,y:0},side=courtSide(p),fwd=m.camps?-side:p.face,serving=m.state==='serve',from=b.team;
 if(m.camps&&!serving){
  if(from===p.i&&m.touches>=S.touches){
   // Au tennis, la balle déjà renvoyée ne se touche plus. Au volley, une touche de trop est une faute.
   if(S.touches>1)givePoint(g,1-p.i,'touches');return false;
  }
  if(from!==p.i)m.touches=0;
 }
 const speedIn=Math.hypot(b.vx,b.vy),incoming=from>=0&&from!==p.i,air=!p.ground,mod=T.moves?.[key]||[0,1,0],row=T.shots?.[key]||shotTable[m.kind][key]||shotTable[m.kind].special;
 const block=m.camps&&incoming&&air&&S.touches>1&&Math.abs(b.x)<2.4&&b.y>m.net-.3&&b.vx*side>0&&speedIn>.24;
 const last=serving||m.touches+1>=(S.touches||1),set=setShots.has(key)&&m.camps&&!last&&!block;
 const perfect=!serving&&timed&&quality>(T.timing?.8:.86)&&(incoming||air&&smashShots.has(key));
 const ratio=charge/60,ctrl=T.ctrl||1;
 let dir=key==='airB'?-p.face:p.face;if(m.camps&&(last||block))dir=fwd;
 let speed=row[1]*mod[1]*S.power*(T.power||1)*(1+.34*ratio)*(1+clamp(limb-.3,-.25,.3)*.25)*(.92+.12*quality)*(perfect?1.12:1)/Math.sqrt(S.mass)+speedIn*(T.keep??.12)*(incoming?1:.4);
 let angle=row[0]+mod[0]+lift*7+u.y*9*ctrl,spin=(row[2]+mod[2])*(T.spin||1)*(perfect?1.3:1);
 const old={...b};
 if(set){
  // Passe pour soi : elle monte et retombe un peu devant, du côté du filet. Le stick la place.
  const vy=clamp(speed*(key==='down'||key==='jab'?.98:1.04),.17,.34),to=side*clamp((b.x+fwd*.9+u.x*2.6*ctrl)*side,1.5,m.half-1.6),t=(vy+Math.sqrt(Math.max(0,vy*vy+2*S.gravity*(b.y-1.8))))/S.gravity;
  Object.assign(b,{vx:clamp((to-b.x)/t,-.14,.14),vy,w:-dir*spin*.5});
 }else{
  if(block){angle=-16+u.y*12;speed=Math.max(.3,speedIn*.85)}
  const rad=angle*Math.PI/180;
  speed=Math.min(speed*(1+clamp(u.x*dir,-1,1)*.07*ctrl),S.maxSpeed);
  let vx=dir*Math.cos(rad)*speed+p.vx*(key==='dash'?.35:.18),vy=Math.sin(rad)*speed+p.vy*.12;
  const n=Math.hypot(vx,vy);if(n>S.maxSpeed){vx*=S.maxSpeed/n;vy*=S.maxSpeed/n}
  Object.assign(b,{vx,vy,w:-Math.sign(vx||dir)*spin});
  // Le jeu aide à passer le filet et à rester dans le terrain. Forcer à pleine charge garde le risque.
  if(m.camps&&dir===fwd)steer(b,m,fwd,m.half-.25+(ratio>.9&&u.x*fwd>.5?1:0));
  if(m.kind==='basket')aimHoop(b,g.env.hoops);
 }
 b.pace=m.camps?S.time*Math.min(S.paceMax,1+S.pace*m.rally):1;
 if(m.camps){if(serving){m.serving=true;m.touches=S.touches}else{if(from!==p.i){m.rally++;m.serving=false}m.touches=block?0:m.touches+1}m.state='play';m.bounces=0}
 const out=Math.hypot(b.vx,b.vy)*b.pace,force=clamp(out/(S.maxSpeed*(m.camps?S.time*S.paceMax:1)),0,1),smash=!set&&!serving&&!block&&air&&smashShots.has(key)&&b.vy<.06;
 Object.assign(b,{team:p.i,player:p.i,charge:ratio,hitAt:g.clock,squash:.35+.65*force,state:serving?'Serving':block?'Blocked':'Hit'});
 m.seq++;m.speed=out;m.best=Math.max(m.best,out);m.key=key;m.perfect=perfect?g.clock:m.perfect;
 if(perfect){m.perfects[p.i]++;p.meter=Math.min(100,p.meter+9)}
 p.meter=Math.min(100,p.meter+(set?3:5));g.stats[p.i].hits++;
 if(block)announce(g,'block',p.i);else if(smash)announce(g,'smash',p.i);else if(perfect)announce(g,'perfect',p.i);
 g.stop=Math.max(g.stop,set?2:Math.round(2+5*force+(smash||perfect?3:0)+2*ratio));
 g.emit('touch',p,1+force*4+ratio*2,b.x,b.y,{key,force,ratio,set,smash,block,perfect,serve:serving,vx:b.vx,vy:b.vy,from:[old.vx,old.vy]});
 return true;
}
// Tir au panier : l'angle voulu est gardé à 12° près, et la force s'ajuste d'un tiers au plus pour que la cloche retombe dans le cercle.
function aimHoop(b,hoops){
 const G=sports.basket.gravity,v=Math.hypot(b.vx,b.vy),a=Math.atan2(b.vy,Math.abs(b.vx));let best=null;
 for(const h of hoops)for(let d=-.21;d<=.21;d+=.03){
  const dx=Math.abs(h.x-b.x),dy=h.y-b.y,q=a+d,up=dx*Math.tan(q)-dy;if((h.x-b.x)*b.vx<=0||dx<1||up<=dx*Math.tan(q)/2)continue;
  const w=Math.sqrt(G*dx*dx/(2*Math.cos(q)**2*up)),k=w/v,cost=Math.abs(k-1)+Math.abs(d);
  if(k>.7&&k<1.35&&(!best||cost<best.cost))best={cost,w:w*(1+sports.basket.drag*dx/(w*Math.cos(q))*.5),q};
 }
 if(best)Object.assign(b,{vx:Math.sign(b.vx)*Math.cos(best.q)*best.w,vy:Math.sin(best.q)*best.w,w:0});
}
// Plus petit écart à la frappe voulue qui passe le filet et retombe dans le camp adverse. Sans solution, la frappe reste telle quelle.
function steer(b,m,fwd,limit){
 const n=Math.hypot(b.vx,b.vy),a=Math.atan2(b.vy,b.vx*fwd),ok=(k,d)=>{
  const c={...b,pace:1,vx:fwd*Math.cos(a+d)*n*k,vy:Math.sin(a+d)*n*k},f=flight(c,{...m,kind:m.kind},null,300);
  return !f.net&&f.x*fwd>.5&&f.x*fwd<=limit&&(Object.assign(b,{vx:c.vx,vy:c.vy}),true);
 };
 for(const k of [1,.92,.84,.76,.68,1.1,1.25,1.45,1.7])for(let i=0;i<14;i++)for(const d of i?[i*.07,-i*.07]:[0])if(a+d<1.45&&a+d>-1.3&&ok(k,d))return;
}
// CONTACT entre un geste et la balle : les mêmes volumes de frappe que contre un adversaire, balayés sur tout le pas.
function ballContact(p,b,r){
 const T=styles[p.id]||{},a=p.act,extra=.1+(T.reach||0)+(p.ground?0:T.reachAir||0)+(b.y<1.1?T.reachLow||0:0);let best=null;
 const lists=a.m.kind==='counter'?[hurtVolumes(p)]:feel.volumes?sweptVolumes(p,b):[[boxed(strikeBox(p),'coeur')]];
 for(const l of lists)for(const v of l){const d=pointGap(b.x,b.y,v)-v.r;if(!best||d<best.d)best={d,y:(v.y1+v.y2)/2}}
 if(!best||best.d>r+extra)return null;
 const [f,z]=[lists[0],lists.at(-1)],limb=lists.length>1?Math.max(...z.map((v,i)=>f[i]?Math.hypot(v.x2-f[i].x2,v.y2-f[i].y2):0)):.3;
 return {quality:1-clamp(best.d/(r+extra),0,1),lift:clamp((b.y-best.y)/(r*2),-1,1),limb};
}
// Tirs et pouvoirs à distance contre la balle : une fois chacun. Ils ne touchent jamais l'adversaire dans ces modes.
const fieldShots={ball:'special',wave:'specialF',bolt:'heavyU',quake:'heavyU',bubble:'up',hole:'up'};
function ballTouches(g){
 const m=g.match,b=m.ball,S=sports[m.kind],r=S.radius+(S.reach||0);if(m.wait)return;
 for(const p of g.ps.slice().sort((p,q)=>Math.abs(p.x-b.x)-Math.abs(q.x-b.x))){
  if(m.camps&&(b.x*courtSide(p)<-S.radius*1.4||m.state==='serve'&&p.i!==m.server))continue;
  const a=p.act;
  if(active(a)&&!a.sport&&(a.m.zone.w||a.m.kind==='counter')){
   const c=ballContact(p,b,r);
   if(c){a.sport=m.camps?'camp':true;if(playBall(g,p,a.key,{...c,charge:a.charge,timed:a.t-a.m.prep<=1}))return}
  }
  // Garde levée : la balle est amortie.
  if(p.guard&&g.clock-b.hitAt>14&&Math.min(...hurtVolumes(p).map(v=>pointGap(b.x,b.y,v)-v.r))<r&&playBall(g,p,'guard',{quality:.3}))return;
  for(const k in fieldShots){
   const o=p[k];if(!o||o.sport||o.age<0||o.returning)continue;
   const reach=k==='quake'?o.r:(o.w||(k==='ball'?.5:k==='bubble'?1.3:1))/2,oy=k==='quake'||k==='hole'?o.y+.6:k==='bolt'&&!o.m?clamp(b.y,o.y,o.y+3.4):o.y;
   if(Math.hypot(o.x-b.x,(oy-b.y)*(k==='quake'?.6:1))>reach+r)continue;
   o.sport=true;if(k==='ball')o.returning=true;if(k==='bubble'){p.bubble=null;g.emit('pop',p,1,o.x,o.y)}
   if(playBall(g,p,fieldShots[k],{charge:o.charge||0,quality:.5}))return;
  }
 }
}
// Un pas du match, après les joueurs.
function matchTick(g){
 const m=g.match,b=m.ball,S=sports[m.kind];
 b.lastX=b.x;b.lastY=b.y;b.squash*=.86;m.shake*=.93;
 if(m.wait&&!--m.wait&&!matchWon(g)){m.replay=false;newPoint(g);return}
 if(m.state==='serve'){
  b.y=1.75+.1*Math.sin(++m.age*.08);b.angle+=.03;
  // Personne ne bloque la partie : la balle part seule après six secondes.
  if(m.age>360){const p=g.ps[m.server];playBall(g,p,'side')}
  else ballTouches(g);
  return;
 }
 const side=Math.sign(b.x),env=m.camps?null:worldOf(g),before={x:b.x,y:b.y},hits=moveBall(b,m,env);m.n++;
 if(m.camps&&Math.sign(b.x)!==side&&!m.wait){m.touches=0;m.bounces=0}
 if(g.clock-b.hitAt>6&&!m.wait)b.state=b.vy>0?'Rising':'Falling';
 for(const [kind,v,x,y] of hits){
  b.squash=Math.max(b.squash,clamp(v*1.6,0,.8));
  if(kind!=='ground'){m.seq++;g.emit(kind==='rim'?'post':kind==='fence'?'net':kind,g.ps[0],clamp(v*2,.2,1),x,y);if(kind==='net'&&m.camps)m.shake=1;continue}
  m.marks.push([x,g.clock]);if(m.marks.length>4)m.marks.shift();
  g.emit('ballbounce',g.ps[0],clamp(v*2.5,.2,1),x,y);
  if(!m.camps||m.wait)continue;
  const own=Math.sign(x)||1,camp=own>0?1:0,out=Math.abs(x)>m.half+S.radius*.4,by=b.team;b.state='Ground Contact';
  if(m.bounces){givePoint(g,1-camp,'bounce');break}
  if(out){b.state='Out Of Bounds';givePoint(g,1-by,'out');break}
  if(camp===by||!S.bounces){givePoint(g,1-camp,camp===by?m.serving?'serve':S.bounces?'net':'ground':'ground');break}
  m.bounces++;
 }
 if(!m.camps){bodyBlock(g);openGoal(g,before)}
 ballTouches(g);
}
// Terrain ouvert : un corps arrête le ballon. C'est ainsi que l'on défend sa cage ; celui qui vient de frapper ne se gêne pas lui-même.
function bodyBlock(g){
 const m=g.match,b=m.ball,r=sports[m.kind].radius;if(m.wait)return;
 for(const p of g.ps){
  if(p.held||active(p.act)||p.inv||p.i===b.player&&g.clock-b.hitAt<24)continue;
  const w=bodyHalf(p),x=clamp(b.x,p.x-w*.6,p.x+w*.6),y=clamp(b.y,p.y+.4,p.y+1.7),dx=b.x-x,dy=b.y-y,d=Math.hypot(dx,dy)||1e-6,R=r+w*.5;if(d>=R)continue;
  const nx=d>1e-5?dx/d:-p.face,ny=dy/d,v=(b.vx-p.vx)*nx+(b.vy-p.vy)*ny;b.x=x+nx*R;b.y=Math.max(r,y+ny*R);
  if(v<0){b.vx-=1.3*v*nx;b.vy-=1.3*v*ny;if(v<-.05)m.seq++;if(v<-.12)g.emit('ballbounce',p,clamp(-v*2,.2,1),b.x,b.y)}
 }
}
// Football et basket : le ballon entre dans la cage, ou traverse le cercle de haut en bas. Le combat continue autour.
function openGoal(g,was){
 const m=g.match,b=m.ball,r=sports[m.kind].radius;if(m.wait)return;
 if(b.y<-5||Math.abs(b.x)>g.map.edge+7){placeBall(g);return}
 const slam=b.hitAt>g.clock-50&&b.vy<-.3,goal=(by,n,kind,text)=>{
  if(g.rules.win===1)g.points[by]+=n;m.wait=95;b.state='Scored';b.pace=.5;m.seq++;g.lastScore=kind==='goal'?'tech.goal':'tech.basket';g.stop=Math.max(g.stop,14);
  g.goalBanner={text,by,points:n,at:g.clock};g.emit(kind,g.ps[1-by],n,b.x,b.y,{by,points:g.points.slice(),ball:true,key:text});
 };
 for(const z of g.env.goals)if(z.s*b.x-r>z.mouth&&z.s*was.x-r<=z.mouth&&b.y+r<z.height+.2){z.bulge=1.6;z.at=b.y;goal(z.s>0?0:1,1,'goal','call.goal');return}
 for(const h of g.env.hoops)if(was.y>=h.y&&b.y<h.y&&Math.abs(was.x+(b.x-was.x)*(was.y-h.y)/(was.y-b.y)-h.x)<h.r-.12){h.shake=1;goal(h.s>0?0:1,2,'dunk',slam?'call.slam_dunk':'call.basket');return}
}
// ORDINATEUR. Il lit la trajectoire prédite, se place, puis frappe quand la balle croisera sa zone à la première image active.
// Hauteur des pieds à chaque pas d'un saut tenu, relevée une fois sur le vrai moteur.
const leaps=new Map();
function leapOf(id){
 const key=id+feelName;if(leaps.has(key))return leaps.get(key);
 const g=new Duel([id,id],2,2),p=g.ps[0],h=[];Object.assign(p,{x:-3,y:0,ground:true});
 for(let i=0;i<80&&(i<8||!p.ground);i++){g.tick([{x:0,y:0,jump:true},{x:0,y:0}]);h.push(p.y)}
 leaps.set(key,h);return h;
}
// VISER. Le même coup part avec plusieurs directions de stick sur une copie du match ; le moteur dit où la balle retomberait.
// Le geste n'est simulé qu'une fois : seule l'image du contact se rejoue pour chaque direction.
function tryShots(g,p,u,sticks){
 const run=(s,n,stick)=>{const me=s.ps[p.i],seq=s.match.seq;for(let t=0;t<n;t++){const l=[{x:0,y:0},{x:0,y:0}];l[p.i]=stick||(s.clock===g.clock?u:{x:0,y:0});s.tick(l);if(s.match.seq!==seq)return t;if(!stick&&t>2&&!me.act)return -1}return -1};
 const s=deepCopy(g);s.cine=null;s.stop=0;const b=deepCopy(s),t=run(s,34);if(t<0||s.match.ball.player!==p.i||s.match.wait)return [];
 if(t)run(b,t);
 return sticks.map(stick=>{const c=deepCopy(b);run(c,1,t?stick:{...u,...stick});return c.match.ball.player===p.i&&!c.match.wait&&c.match.seq!==b.match.seq?ballPath(c):null});
}
// Une trajectoire qui marque sur un terrain ouvert : +1 dans la cage ou le panier adverse, −1 dans les siens.
function pathScores(g,path,i){
 const P=path.pts,r=sports[g.match.kind].radius;
 for(let n=2;n<P.length;n+=2){const x=P[n],y=P[n+1],px=P[n-2],py=P[n-1];
  for(const z of g.env.goals)if(z.s*x-r>z.mouth&&z.s*px-r<=z.mouth&&y+r<z.height+.2)return z.s>0===!i?1:-1;
  for(const h of g.env.hoops)if(py>=h.y&&y<h.y&&Math.abs(px-h.x)<h.r-.12)return h.s>0===!i?1:-1;
 }
 return 0;
}
// Parmi les coups possibles, celui qui fait le plus courir l'adversaire, ou qui marque. Il évite de viser deux fois au même endroit.
function bestShot(g,p,ai,L,plays){
 const m=g.match,S=sports[m.kind],q=g.ps[1-p.i],fwd=m.camps?-courtSide(p):p.i?-1:1,pace=bodyOf(q).run*(m.camps?.72:1);let best=null;
 const sticks=(m.camps?[[0,0],[fwd,1],[-fwd,-.6]]:[[fwd,0],[fwd,1]]).map(([x,y])=>({x,y}));
 for(const u of plays.slice(0,L>1.5?3:2))for(const [k,f] of tryShots(g,p,u,sticks).entries()){
  if(!f)continue;let v;
  if(!m.camps)v=40*pathScores(g,f,p.i)+(f.pts.at(-2)-m.ball.x)*fwd*.5;
  else if(f.net||f.x*fwd<=0||Math.abs(f.x)>m.half+S.radius*.3)v=-30;
  else{
   // Le contre et la volée adverses : une balle basse au-dessus d'un joueur au filet lui revient dans les mains.
   // late : ce qui manquera à l'adversaire, au meilleur moment, pour être sous la balle à hauteur de frappe.
   let high=9,late=9;for(let n=0;n<f.pts.length;n+=2){const X=f.pts[n],Y=f.pts[n+1],d=Math.abs(X-q.x);if(d<.8)high=Math.min(high,Y);if(X*fwd>.3&&Y<2.6)late=Math.min(late,d-1.2-pace*Math.max(0,n/2-10))}
   v=clamp(late,-9,5)+Math.abs(f.x-q.x)*.35-(high<3.4&&Math.abs(q.x)<m.half*.5?1.5:0)-(ai.spots||[]).reduce((a,s,i)=>a+(Math.abs(s-f.x)<1.6?1.4/(i+1):0),0);
  }
  v+=(g.rand()-.5)*byLevel([12,5,1.6,.8],L);if(!best||v>best.v)best={v,u,stick:sticks[k],x:f.x};
 }
 if(best){ai.stick=best.stick;ai.spots=[best.x,...(ai.spots||[])].slice(0,3)}
 return best?.u;
}
function sportCpu(g,p){
 const m=g.match,b=m.ball,S=sports[m.kind],q=g.ps[1-p.i],s=m.camps?courtSide(p):Math.sign(b.x-p.x)||1,fwd=m.camps?-s:p.i?-1:1,L=g.level,book=books[p.id],ai=p.sp||(p.sp={seq:-1,ready:0,err:0,mood:.5,slip:0,x:0});
 // Ses courses et ses réflexes suivent le rythme de la balle, sinon il rattrape tout. Sous .7 de stick, il marcherait.
 const slow=m.camps?S.time:1,go=(x,near=.22)=>{const d=x-p.x,a=Math.abs(d);return a<near?0:Math.sign(d)*(a<.9?.45:m.camps?.72:1)};
 if(m.seq!==ai.seq)Object.assign(ai,{seq:m.seq,ready:g.clock+Math.round((Math.round(byLevel([20,11,5,4],L))+Math.floor(g.rand()*6))/slow),err:(g.rand()-.5)*byLevel([2.6,1.1,.3,.2],L),mood:g.rand(),slip:Math.floor(g.rand()*byLevel([6,3,1.5,1.2],L))-Math.round(byLevel([2,1,0,0],L)),x:p.prev.x||0});
 const path=ballPath(g),now=m.n-path.at,n=path.pts.length/2,at=t=>{const i=Math.min(n-1,now+t);return i<0?[b.x,b.y]:[path.pts[2*i],path.pts[2*i+1]]};
 const H=leapOf(p.id),climb=p.ground?-1:H.reduce((k,h,i)=>(p.vy>0)===(i<H.indexOf(Math.max(...H)))&&Math.abs(h-p.y)<Math.abs(H[k]-p.y)?i:k,p.vy>0?1:H.length-1);
 const feet=t=>climb<0?p.y:H[Math.min(H.length-1,climb+t)];
 // La balle passera-t-elle dans la zone de ce coup, t pas après la pression ?
 const meets=(key,face,wait,later=0)=>{
  const z=book[key].zone,lead=wait??book[key].prep;
  for(let k=0;k<=Math.min(3,book[key].active-1);k+=1){const t=lead+k,[x,y]=at(t+later),zx=p.x+p.vx*Math.min(t,10)*.7+face*z.x;if(Math.abs(x-zx)<z.w/2+S.radius*.35&&Math.abs(y-feet(t)-z.y)<z.h/2+S.radius*.35)return true}
  return false;
 };
 if(p.act?.charging){const a=p.act;return {x:0,y:0,heavy:a.charge<byLevel([10,30,50,55],L)&&!meets(a.key,p.face,a.m.prep-a.t+1)&&now<n-6}}
 // Pendant le geste, le stick vise la zone libre.
 if(p.act&&ai.stick&&!p.act.sport)return {...ai.stick};
 if(p.act&&!(p.act.sport==='camp'&&p.act.t>=freeAt(p.act)))return {x:m.camps?(Math.abs(q.x)<m.half*.5?fwd:0)*(L?1:0):fwd,y:0};
 const mineEnd=path.x*s>0,home=s*m.half*(m.kind==='tennis'?.72:.55);
 if(m.state==='serve'){
  if(p.i!==m.server)return {x:go(home),y:0};
  if(m.age<45+ai.mood*50)return {x:go(b.x+s*.95,.12),y:0};
  if(p.face!==fwd&&Math.abs(p.x-b.x)<.6)return {x:s,y:0};
  return Math.abs(b.x-p.x)>1.25||(b.x-p.x)*fwd<.2?{x:go(b.x+s*.95,.12),y:0}:L>=2&&ai.mood>.5?{x:fwd,y:0,heavy:!p.prev.heavy}:{x:fwd,y:0,light:!p.prev.light};
 }
 const wall=S.touches>1&&L&&ai.mood<.25+.15*L&&!m.wait&&Math.abs(p.x)<2.2&&!p.ground;
 if(g.clock<ai.ready&&!wall)return {x:Math.abs(p.x)>m.edge-1?0:ai.x*.6,y:0};
 const lost=m.camps&&(m.wait||!mineEnd&&b.x*s<0||b.team===p.i&&m.touches>=S.touches);
 if(lost){
  // Au volley, il monte au contre quand l'attaquant saute près du filet.
  if(wall||S.touches>1&&L&&ai.mood<.25+.15*L&&!m.wait&&b.team===q.i&&m.touches&&Math.abs(path.x)<7){
   if(p.ground)return Math.abs(p.x)>1.6?{x:go(s*1.1),y:0}:p.face!==fwd?{x:fwd*.4,y:0}:{x:0,y:0,jump:!q.ground&&!!q.act&&b.y<8&&!p.prev.jump};
  }
  return {x:go(home,.5),y:0};
 }
 // Balle adverse qui sort : la laisser, avec d'autant plus de sûreté que le niveau est haut.
 if(m.camps&&L&&b.team!==p.i&&!m.bounces&&Math.abs(path.x+ai.err*.5)>m.half+S.radius)return {x:0,y:0};
 const volley=S.touches>1,done=b.team===p.i?m.touches:0,attack=volley?done>=1&&(L>0||ai.mood<.5):ai.mood<.55;
 const zone=book.airF.zone,top=Math.max(...H)*.9+zone.y;
 const press=key=>key==='jab'||key==='air'?{light:true}:key==='side'||key==='heavy'?{x:fwd,[key==='heavy'?'heavy':'light']:true}:key==='up'||key==='airU'?{y:1,light:true}:key==='down'||key==='airD'?{y:-1,light:true}:{x:fwd,light:true};
 // Un coup avec direction retourne l'athlète ; lancé en pleine course, « côté » devient le coup de course. Un bouton encore tenu est d'abord relâché.
 // À partir de Sportif, une frappe décisive se choisit entre plusieurs, et vise l'espace libre.
 // shortcut: au tennis et au football, viser ainsi ne rapporte rien contre l'ordinateur (mesuré) ; à reprendre si les échanges y semblent répétitifs.
 const decisive=()=>m.kind==='basket'||volley&&(done>=2||attack&&!p.ground);
 const swing=keys=>{const plays=[];ai.stick=null;for(const key of m.kind==='tennis'&&p.ground?[...new Set([...keys,'side','heavy','up','jab','down'])]:keys){
  const u=press(key),k=key==='airF'&&p.face!==fwd?'airB':key==='side'&&p.vx*fwd>.12?'dash':key;
  if(meets(k,k==='airB'?-p.face:p.ground&&u.x?fwd:p.face,book[k].prep+ai.slip)){
   if(u.light&&p.prev.light||u.heavy&&p.prev.heavy)return {x:0,y:0};plays.push({x:0,y:0,...u});if(L<.5||!decisive()||plays.length>2)break}
 }if(!plays.length)return null;return L<.5||!decisive()||g.rand()>byLevel([0,.65,.95,1],L)?plays[0]:bestShot(g,p,ai,L,plays)||plays[0]};
 if(!p.ground){
  const low=q.x*-s>m.half*.55,hit=swing(attack||done>=2||!volley?low&&b.x*s<5?['airD','airF','air']:['airF','airD','air']:['airU','air','airF']);
  if(hit)return hit;
  const [x]=at(12);return {x:go(x+s*zone.x*.8),y:0,jump:p.vy>0};
 }
 // Prise d'élan : la balle sera à portée de main en haut du saut.
 if(attack&&Math.abs(b.x-p.x)<6)for(let t=10;t<32;t++){const [x,y]=at(t);if(x*s>.4&&Math.abs(y-H[t]-zone.y)<.4&&Math.abs(x+s*zone.x*.8-p.x)<.5+t*.07&&(y>2.9||y>top*.6))return p.face!==fwd?{x:fwd*.4,y:0}:{x:go(x+s*zone.x*.8),y:0,jump:!p.prev.jump}}
 const near=m.camps&&Math.abs(q.x)<m.half*.38,deep=m.camps&&Math.abs(q.x)>m.half*.8;
 const keys=!m.camps?b.y<.95?['down','side','heavy','jab']:m.kind==='basket'?['side','up','heavy','jab']:['heavy','side','up','jab']:volley?done>=2?ai.mood<.5?['heavy','side','up']:['side','heavy','up']:done&&ai.mood>.85?['side','up','down']:b.y<1.5?['up','down','jab','side']:['up','down','jab']:near?['up','side','jab']:deep&&ai.mood<.4?['down','jab','side']:ai.mood>.65?['heavy','side','down','jab']:['side','down','jab','up'];
 const facing=p.face===fwd,hit=swing(keys);
 if(hit&&(facing||hit.x||hit.y>0))return hit;
 // Place : là où la balle descend à hauteur de frappe (au tennis, après le rebond si elle est trop haute ou trop loin).
 const hz=book[keys[0]].zone,hand=clamp(hz.y+hz.h*.4+S.radius*.3,.9,1.9);let spot=null;
 for(let t=2;t<n-now;t++){
  const [x,y]=at(t),want=attack&&volley?top-.5:hand;if(m.camps&&x*s<.3)continue;
  const falling=at(t+1)[1]<y;if(y<=want&&(falling||!volley)&&y>.45&&Math.abs(x+s*.8-p.x)<.6+t*.17){spot=x;break}
 }
 if(spot===null)spot=path.x;
 const to=spot+ai.err+(m.camps?s:-fwd)*.8;
 if(!facing&&Math.abs(to-p.x)<.35)return {x:fwd*.3,y:0};
 return {x:go(to),y:0};
}
// Terrain ouvert : attaquer le ballon, défendre sa cage ou son panier, ou combattre. Il s'y tient un moment avant de changer d'avis.
function openCpu(g,p,q){
 const path=ballPath(g); // relevée à chaque frappe, sinon la première lecture de l'écran déciderait de la suivante
 const m=g.match,b=m.ball,L=g.level,own=p.i?1:-1,edge=g.map.edge,d=Math.abs(b.x-p.x),dq=Math.abs(b.x-q.x),free=!p.stun&&!p.down&&!p.ledge&&!p.held&&!p.hold&&!p.reborn&&Math.abs(p.x)<edge-.6,sp=p.sp;
 if(m.wait||!free||Math.abs(b.x)>=edge-.5)return cpu(g,p,q);
 if(m.kind==='foot')return d<7&&(d<Math.abs(q.x-p.x)+1||g.frame%240<110)?sportCpu(g,p):cpu(g,p,q);
 if(!sp||g.clock>=(sp.hold||0)||sp.for!==m.seq&&g.clock>=(sp.ready||0)){
  const cage=g.env.hoops.find(h=>h.s===own)?.x*own,danger=pathScores(g,path,p.i)<0||(b.x*own>edge*.3||b.vx*own>.12)&&dq<d+1;
  const role=danger&&g.rand()<byLevel([.25,.6,.9,1],L)?'defend':d<7&&d<dq+1||g.rand()<.4&&d<7?'ball':'fight';
  const o=p.sp||(p.sp={seq:-1,ready:0,err:0,mood:.5,slip:0,x:0});Object.assign(o,{role,cage:cage||edge-4,hold:g.clock+40+Math.floor(g.rand()*50),for:m.seq});
 }
 const {role,cage}=p.sp;
 if(role==='fight')return cpu(g,p,q);
 if(role==='defend'){
  // Entre le ballon et sa cage, assez loin pour réagir ; il saute quand la balle plonge vers le panier.
  const x=Math.min(cage-.7,Math.max(b.x*own+1.5,cage-6))*own,near=Math.hypot(b.x-p.x,b.y-1.2-p.y)<3.2;
  if(near||!p.ground)return sportCpu(g,p);
  if(b.y>2.6&&b.vx*own>0&&d<4)return {x:Math.sign(b.x-p.x)*.6,y:0,jump:!p.prev.jump};
  return Math.abs(x-p.x)<.4?{x:p.face===-own?0:-own*.3,y:0}:{x:Math.sign(x-p.x),y:0};
 }
 return sportCpu(g,p);
}
