'use strict';
// SPORTS À BALLON. Le terrain (moves.js : stageDefs, champ match) est séparé des règles, qui sont toutes ici : profils physiques,
// ballon, filet, camps, frappes, points, ordinateur. Rien ne s'exécute quand la règle « sport » est coupée : les combats sont intacts.
// Trois sortes de balles, jamais confondues : MATCH_BALL (g.match.ball, la seule qui marque), FIGHTER_PROJECTILE (p.ball, le tir d'un
// athlète) et CHARACTER_ACCESSORY (le ballon tenu en main, un simple dessin).
// Vitesses en unités par pas (60 pas par seconde). drag : freinage de l'air. e : rebond. magnus : courbure par tour de balle.
// touches : par équipe avant de renvoyer. bounces : rebonds permis dans son camp. pace : accélération du jeu à chaque échange.
// time : rythme de la balle, sans changer sa trajectoire. reach : marge autour de la balle pour la frapper ; filet et sol gardent radius.
// wall, roof : rebond des murs et du plafond. hang : suspension, part de gravité retirée au sommet de la course.
const sports={
 volley:{name:'sport.volleyball',title:'rules.volleyball_match',radius:.6,mass:1,gravity:.0072,drag:.003,e:.7,wall:.95,roof:.9,hang:.3,maxSpeed:.76,power:1,magnus:.02,grip:.2,touches:3,bounces:0,time:.68,pace:.022,paceMax:1.5,reach:.4},
 tennis:{name:'sport.tennis',title:'rules.tennis_match',radius:.36,mass:.8,gravity:.0098,drag:.0015,e:.8,wall:.97,roof:.92,hang:0,maxSpeed:.86,power:1,magnus:.03,grip:.28,touches:1,bounces:1,time:.64,pace:.035,paceMax:1.45,reach:.5},
 foot:{name:'sport.football',radius:.5,mass:1,gravity:.0105,drag:.011,e:.58,maxSpeed:.56,power:.5,magnus:.03,grip:.2,roll:.94},
 basket:{name:'sport.basketball',radius:.52,mass:1.1,gravity:.0095,drag:.002,e:.84,maxSpeed:.7,power:1.05,magnus:.012,grip:.25,roll:.98}};
// Frappes : [angle au-dessus de l'horizon, vitesse, effet]. Effet positif : lifté (la balle plonge) ; négatif : coupé (elle flotte).
// Une frappe « passe » monte pour soi tant qu'il reste une touche, et part chez l'adversaire à la dernière.
// Réglages d'origine : l'éditeur (#arene) change le ballon d'un terrain en taille PERSO, les autres tailles gardent ceux-ci.
const sportBase=JSON.parse(JSON.stringify(sports));
const setShots=new Set(['jab','jab2','jab3','up','down','air','airU','heavyU','guard','grab','specialU','dive']);
const smashShots=new Set(['airD','airF','ult']);
const shotTable={
 volley:{jab:[60,.2,0],jab2:[60,.21,0],jab3:[60,.23,0],side:[42,.33,.1],up:[62,.28,0],down:[58,.26,-.1],dash:[34,.38,.15],heavy:[20,.48,.25],heavyU:[66,.37,0],heavyD:[8,.42,.3],
  air:[52,.3,0],airF:[-16,.56,.35],airB:[30,.42,-.15],airU:[64,.27,0],airD:[-40,.66,.4],guard:[60,.2,0],grab:[60,.22,0],special:[34,.42,.2],specialF:[18,.47,.25],specialU:[66,.33,0],specialD:[10,.42,.3],follow:[30,.42,.2],ult:[-6,.62,.5],dive:[58,.33,0]},
 tennis:{jab:[26,.36,0],jab2:[24,.38,0],jab3:[22,.4,.1],side:[15,.52,.25],up:[56,.4,.1],down:[20,.38,-.4],dash:[12,.56,.2],heavy:[8,.64,.3],heavyU:[62,.46,.35],heavyD:[34,.27,-.6],
  air:[18,.46,0],airF:[2,.6,.25],airB:[20,.48,-.25],airU:[52,.42,.2],airD:[-20,.7,.3],guard:[30,.34,0],grab:[32,.34,-.2],special:[16,.54,.35],specialF:[8,.62,.3],specialU:[58,.44,.3],specialD:[24,.4,-.5],follow:[14,.56,.3],ult:[0,.82,.5],dive:[50,.4,-.2],lunge:[34,.42,-.15]}};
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
 {power:.98,ctrl:1.4,moves:{up:[0,1,-.3],down:[0,1.05,-.2]},shots:{special:[50,.42,-.5],specialF:[16,.54,-.2],specialD:[58,.36,-.6]}},
 // Venus : le toucher d'un pinceau. Peu de force, la balle va où elle veut, coupée quand elle le veut.
 {power:.95,ctrl:1.5,spin:1.2,reachAir:.04,shots:{special:[24,.48,0],specialF:[34,.44,.5],specialD:[56,.36,-.4]}},
 // Alessia : la longueur du pinceau. Elle touche de loin et place, sans frapper fort ; le balayage relève les balles basses.
 {power:.94,reach:.16,reachLow:.12,ctrl:1.3,spin:1.1,moves:{down:[6,1.02,0],heavyU:[2,1.06,0]},shots:{special:[36,.44,.1],specialF:[14,.5,-.2],specialD:[58,.38,-.2]}}];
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
 const m={kind:M.kind,camps:!!M.half,half:M.half,net:M.net,edge:g.map.edge,roof:M.half?M.roof??11:0,n:0,shake:0,server:0,served:0,state:'serve',age:0,wait:0,touches:0,bounces:0,rally:0,faults:0,seq:0,call:null,speed:0,best:0,perfects:[0,0],marks:[],banks:0,grade:0,late:0,ball:null};
 g.match=m;placeBall(g);return m;
}
function placeBall(g){
 const m=g.match,s=m.server?1:-1;
 m.ball={tag:'MATCH_BALL',x:m.camps?s*m.half*.72:0,y:m.camps?1.75:5,lastX:0,lastY:0,vx:0,vy:0,angle:0,w:0,pace:1,team:-1,player:-1,charge:0,hitAt:-99,squash:0,sup:-1,supT:0,supD:1,supX:0,supA:0,supB:0,aura:-1,grip:-1,state:'Waiting For Serve'};
 m.ball.lastX=m.ball.x;m.ball.lastY=m.ball.y;
 Object.assign(m,{state:m.camps?'serve':'play',age:0,touches:0,bounces:0,rally:0,banks:0,wait:0,late:0,marks:[]});m.seq++;
}
const announce=(g,kind,by=-1,text='')=>{const c=g.match.call={kind,by,at:g.clock,text,x:g.match.ball.x,y:g.match.ball.y};g.emit('call',g.ps[by<0?0:by],1,g.match.ball.x,g.match.ball.y,{call:kind});return c};
const matchPoint=(g,i)=>{const t=g.points[i]+1;return t>=g.rules.target&&(!g.rules.two||t-g.points[1-i]>=2)};
const matchWon=g=>g.mode!==2&&Math.max(...g.points)>=g.rules.target&&(!g.rules.two||Math.abs(g.points[0]-g.points[1])>=2);
// Où chacun attend le service : le serveur juste derrière sa balle.
const serveSpot=(m,p)=>courtSide(p)*(m.half*(p.i===m.server?.72:.55)+(p.i===m.server?.95:0));
// Nouveau service. À l'ouverture, chacun est posé à sa place ; ensuite ils y sont revenus en marchant (returnHome), rien ne saute à l'image.
function newPoint(g,first=false){
 const m=g.match;
 if(m.camps&&!first)for(const p of g.ps)Object.assign(p,{act:null,stun:0,lag:0,guard:false,armed:0,buf:{},combo:0,chain:0,vx:0,ball:null,wave:null,bolt:null,quake:null,bubble:null,hole:null,deep:null,face:-courtSide(p)});
 else g.ps=g.ps.map(p=>Object.assign(g.born(p.id,p.i,p.lives),{hp:p.hp,meter:p.meter},m.camps?{x:serveSpot(m,p),y:0,face:-courtSide(p),ground:true}:null));
 placeBall(g);if(m.camps&&!first){const p=g.ps[m.server];m.ball.x=m.ball.lastX=p.x-courtSide(p)*.95}
 if(m.camps)announce(g,[0,1].some(i=>matchPoint(g,i))?'match':'service',m.server);
}
// Après un point : le temps de réagir, puis chacun regagne sa place à pied.
const waits=[96,112,124,140,170],walkBack=66;
function returnHome(g,p){
 const m=g.match,d=serveSpot(m,p)-p.x;
 return matchWon(g)||!m.replay&&m.wait>walkBack||Math.abs(d)<.3?{x:0,y:0}:{x:Math.sign(d)*(Math.abs(d)<1?.5:Math.abs(d)<4&&m.wait>24?.7:1),y:0};
}
const settled=g=>g.ps.every(p=>p.ground&&!p.act&&Math.abs(serveSpot(g.match,p)-p.x)<.4);
const pointNames={ground:'point.ground',out:'point.out',touches:'point.touches',net:'point.net',serve:'point.serve',bounce:'point.bounce'};
function givePoint(g,by,why){
 const m=g.match,b=m.ball;if(m.wait)return;
 for(const p of g.ps)p.armed=0;
 // Au tennis, un premier service raté se rejoue.
 if(m.serving&&why!=='ground'&&why!=='bounce'){
  if(m.kind==='tennis'&&!m.faults){m.faults=1;m.wait=60;b.state='Out Of Bounds';m.replay=true;announce(g,'fault',1-by);b.pace*=.4;m.seq++;return}
  why='serve';
 }
 g.points[by]++;m.faults=0;m.why=why;b.state='Scored';m.serving=false;
 // Ampleur du point : 0 simple, 1 spectaculaire, 2 long échange, 3 Super Shot, 4 dernier point. L'attente, la caméra et le public la suivent.
 const q=g.ps[1-by],hard=m.speed>sports[m.kind].maxSpeed*.62||m.banks>1||q.act?.m.save||m.perfect!=null&&g.clock-m.perfect<70;
 m.grade=matchWon(g)?4:b.aura>=0&&b.team===by?3:m.rally>=10?2:hard&&why!=='out'&&why!=='serve'?1:0;m.wait=waits[m.grade];
 b.pace*=.35;m.seq++;gain(g.ps[by],10);
 // Volley : qui gagne l'échange sert. Tennis : deux services chacun.
 m.served++;m.server=m.kind==='tennis'?(m.served>>1)%2:by;
 g.lastScore=pointNames[why];g.stop=Math.max(g.stop,8);
 announce(g,matchWon(g)?'game':why==='out'||why==='serve'?'out':'point',by,pointNames[why]);
 g.emit('point',g.ps[by],1,b.x,Math.max(b.y,.3),{by,why,grade:m.grade,aura:b.team===by?b.aura:-1,rally:m.rally,points:g.points.slice()});
}
const gain=(p,n)=>{p.meter=Math.min(100,p.meter+n*modOf(p,'meter'))};
// SÉPARATION DES CAMPS. Un plan logique, sur toute la hauteur, sans rapport avec le filet : seule la vitesse vers l'autre camp s'annule.
function keepSide(g,p){
 const m=g.match;if(!m?.camps)return;
 // Bras tendus, un plongeon s'arrête avant : ni les mains ni la raquette ne passent chez l'adversaire ou dans le mur.
 // Trop près pour s'allonger, le corps recule à mesure que les bras s'étendent.
 const s=courtSide(p),r=bodyHalf(p),d=p.x*s,save=p.act?.m.save,long=save&&p.act.t>=save.wind?Math.max(r,((stretch[p.id]||2)+(m.kind==='tennis'?.65:0))*modOf(p,'size')*(p.act.key==='dive'?1:.85))-r:0,net=p.face===-s?long:0,back=p.face===s?long:0;
 if(long&&d<r+net)p.x+=s*Math.min(r+net-d,.2);else if(long&&d>m.edge-r-back)p.x-=s*Math.min(d-m.edge+r+back,.2);
 if(d<r+net){if(d<r)p.x=s*r;if(p.vx*s<0)p.vx=0;if(p.rx*s<0)p.rx=0}
 else if(d>m.edge-r-back){if(d>m.edge-r)p.x=s*(m.edge-r);if(p.vx*s>0)p.vx=0;if(p.rx*s>0)p.rx=0}
}
// PHYSIQUE. Un pas de vol, découpé pour qu'aucune balle rapide ne saute un obstacle. b.pace accélère le temps de la balle : la
// trajectoire garde exactement sa forme, elle se parcourt plus vite. La prédiction appelle la même fonction que le jeu.
// Réflexion sur une surface de normale (nx, ny) : v' = v − (1 + e)(v·n)n. La rotation pousse ou freine la balle le long de la surface :
// un lifté accélère, un coupé retient. Elle repart toujours : aucune balle ne reste collée ni ne rebondit deux fois au même endroit.
function bounceBall(b,r,nx,ny,e,grip){
 const v=b.vx*nx+b.vy*ny;if(v>=0)return 0;
 const k=Math.max((1+e)*-v,-v+.012);b.vx+=k*nx;b.vy+=k*ny;
 const slip=b.vx*ny-b.vy*nx+b.w*r;b.vx-=slip*grip*ny;b.vy+=slip*grip*nx;b.w-=slip*grip/r*1.5;
 return -v;
}
function moveBall(b,m,env){
 const S=sports[m.kind],r=S.radius,n=Math.max(1,Math.ceil(Math.hypot(b.vx,b.vy)*b.pace/(r*.45))),hits=[],rel=S.gravity*2;
 for(let i=0;i<n;i++){
  const {x:px,y:py}=b,sup=b.sup>=0?superOf(b):null;let dt=b.pace/n;
  if(sup){b.supT+=dt;if(sup.time)dt*=sup.time(b.supT)}
  b.vy-=S.gravity*(sup?sup.g??1:S.hang?1-S.hang*Math.max(0,1-Math.abs(b.vy)/.1):1)*dt;
  if(!sup){const turn=b.w*S.magnus*dt,vx=b.vx;b.vx-=b.vy*turn;b.vy+=vx*turn}else sup.fly?.(b,dt);
  const k=1-(sup?0:S.drag)*dt;b.vx*=k;b.vy*=k;b.w*=1-.004*dt;
  b.x+=b.vx*dt;b.y+=b.vy*dt;
  if(m.net){
   // Filet physique : une bande verticale. Le haut renvoie, la toile amortit.
   const top=b.y>m.net,dy=top?b.y-m.net:0,d=Math.hypot(b.x,dy)||1e-6;
   if(d<r+.05){
    const side=Math.abs(b.x)>1e-6&&!top?Math.sign(px||b.x):Math.sign(b.x)||1,nx=top?b.x/d:side,ny=top?dy/d:0,v=b.vx*nx+b.vy*ny;
    b.x+=nx*(r+.05-(top?d:Math.abs(b.x)*(Math.sign(b.x)===side?1:-1)));b.y+=ny*(r+.05-d);
    if(v<0){const e=top?.55:.28;b.vx-=(1+e)*v*nx;b.vy-=(1+e)*v*ny;b.w*=.5;b.sup=-1;hits.push(['net',-v,0,Math.min(b.y,m.net)])}
   }
  }
  if(!m.camps)ballWorld(b,r,env,px,py,hits);
  const floors=m.camps?[[-99,99,0]]:env.floors;
  for(const [l,right,y] of floors){
   if(b.x<l||b.x>right||b.vy>=0||b.y-r>y||py-r<y-.02)continue;
   b.y=y+r;const v=-b.vy;b.vy=v>.03?v*(sup?.bank?Math.min(1,S.e*sup.bank*1.1):S.e):0;
   // Frottement : la rotation pousse ou freine la balle (un lifté accélère, un coupé retient).
   const slip=b.vx+b.w*r;b.vx-=slip*S.grip;b.w-=slip*S.grip/r*1.5;
   if(!b.vy&&S.roll){b.vx*=S.roll;b.w=-b.vx/r}
   b.sup=-1;if(v>.03)hits.push(['ground',v,b.x,y]);
  }
  if(m.camps){
   // Salle fermée : deux murs et un plafond. La balle en ressort de ce qu'elle y avait enfoncé ; un coin est deux surfaces de suite.
   const bank=sup?.bank;
   for(const s of [-1,1]){const over=b.x*s-(m.edge-r);if(over>0){b.x-=s*over*1.95;const v=bounceBall(b,r,-s,0,bank||S.wall,.1);if(v>.03)hits.push(['wall',v,s*m.edge,b.y])}}
   const over=b.y-(m.roof-r);if(over>0){b.y-=over*1.9;const v=bounceBall(b,r,0,-1,bank||S.roof,.1);if(v>.03)hits.push(['roof',v,b.x,m.roof])}
  }
  // Aucune surface, aucun Super Shot ne dépasse cette vitesse.
  if(m.camps){const v=Math.hypot(b.vx,b.vy),top=S.maxSpeed*1.2;if(v>top){b.vx*=top/v;b.vy*=top/v}}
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
function flight(b,m,env,max=420,short=false){
 const o={...b},pts=[],marks=[],banks=[];let crossed=false,net=false;
 for(let i=0;i<max;i++){
  const s=Math.sign(o.x),hits=moveBall(o,m,env);pts.push(o.x,o.y);
  if(Math.sign(o.x)!==s)crossed=true;
  for(const h of hits){if(h[0]==='net')net=true;if(h[0]==='wall'||h[0]==='roof')banks.push([h[2],h[3],i]);if(h[0]==='ground')marks.push([h[2],i])}
  if(marks.length>(m.camps?sports[m.kind].bounces:1)||short&&marks.length)break;
 }
 return {pts,marks,banks,crossed,net,x:marks[0]?.[0]??o.x,t:marks[0]?.[1]??max};
}
const flights=new WeakMap();
function ballPath(g){
 const m=g.match,c=flights.get(m);if(c?.seq===m.seq)return c;
 const still=m.state==='serve'||m.ball.grip>=0,f=still?{pts:[m.ball.x,m.ball.y],marks:[],banks:[],x:m.ball.x,t:0}:flight(m.ball,m,m.camps?null:worldOf(g));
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
  if(p.armed&&p.act&&key!=='guard'){holdSuper(g,p);return true}
 }
 const speedIn=Math.hypot(b.vx,b.vy),incoming=from>=0&&from!==p.i,air=!p.ground,mod=T.moves?.[key]||[0,1,0],row=T.shots?.[key]||shotTable[m.kind][key]||shotTable[m.kind].special,save=!!p.act?.m.save;
 const block=m.camps&&incoming&&air&&!save&&S.touches>1&&Math.abs(b.x)<2.4&&b.y>m.net-.3&&b.vx*side>0&&speedIn>.24;
 const last=serving||m.touches+1>=(S.touches||1),set=setShots.has(key)&&m.camps&&!last&&!block&&!(save&&u.x*fwd>.4);
 const perfect=!serving&&!save&&timed&&quality>(p.act?.m.court?.42:T.timing?.8:.86)&&(incoming||air&&smashShots.has(key));
 // Un Super Shot reçu sans le bon tempo repousse le joueur et revient mollement ; bien pris, il repart plus fort.
 const heavy=m.camps&&incoming&&b.aura>=0,weak=heavy&&!perfect;
 const ratio=charge/60,ctrl=T.ctrl||1,power=Math.abs(ratio)>.3;
 let dir=key==='airB'?-p.face:p.face;if(m.camps&&(set||last&&!(power&&p.face===side)||block||save))dir=fwd;
 let speed=row[1]*mod[1]*S.power*(T.power||1)*(1+.34*ratio)*(1+clamp(limb-.3,-.25,.3)*.25)*(.92+.12*quality)*(perfect?heavy?1.24:1.12:weak?.74:1)/Math.sqrt(S.mass)+speedIn*(T.keep??.12)*(weak?.3:incoming?1:.4);
 let angle=row[0]+mod[0]+lift*7+u.y*9*ctrl+(weak?10:0),spin=weak?0:(row[2]+mod[2])*(T.spin||1)*(perfect?1.3:1);
 const old={...b};Object.assign(b,{sup:-1,aura:-1,grip:-1});
 if(set){
  // Passe pour soi : elle monte et retombe un peu devant, du côté du filet. Le stick la place. Seul un lob chargé vise le plafond.
  const top=Math.sqrt(2*S.gravity*Math.max(1,m.roof-S.radius-1-b.y)),vy=clamp(speed*(key==='down'||key==='jab'?.98:1.04),.17,power&&key==='heavyU'?.46:Math.min(.34,top)),
   to=side*clamp((b.x+fwd*.9+u.x*2.6*ctrl+(weak?side*1.2:0))*side,1.5,m.half-1.6);
  setBall(b,m,vy,to);b.w=-dir*spin*.5;
 }else{
  if(block){angle=-16+u.y*12;speed=Math.max(.3,speedIn*.85)}
  const rad=angle*Math.PI/180;
  // Le smash du volley laisse une demi-seconde au défenseur : le temps de lire le saut et de plonger.
  if(m.kind==='volley'&&air&&smashShots.has(key))speed*=.82;
  speed=Math.min(speed*(1+clamp(u.x*dir,-1,1)*.07*ctrl),S.maxSpeed);
  let vx=dir*Math.cos(rad)*speed+(save?0:p.vx*(key==='dash'?.35:.18)),vy=Math.sin(rad)*speed+(save?0:p.vy*.12);
  const n=Math.hypot(vx,vy);if(n>S.maxSpeed){vx*=S.maxSpeed/n;vy*=S.maxSpeed/n}
  Object.assign(b,{vx,vy,w:-Math.sign(vx||dir)*spin});
  // Le jeu aide à passer le filet et à rester dans le terrain. Forcer à pleine charge garde le risque. Les murs et le plafond ne
  // servent que si on les vise : frappe chargée, lob puissant, ou balle jouée dos au filet.
  if(m.camps&&(dir===fwd||last))steer(b,m,fwd,m.half-.25+(ratio>.9&&u.x*fwd>.5?1:0),power||key==='heavyU',dir);
  if(m.kind==='basket')aimHoop(b,g.env.hoops);
 }
 b.pace=m.camps?S.time*Math.min(S.paceMax,1+S.pace*m.rally):1;
 if(m.camps){if(serving){m.serving=true;m.touches=S.touches}else{if(from!==p.i){m.rally++;m.serving=false}m.touches=block?0:m.touches+1}m.state='play';m.bounces=m.banks=0}
 const out=Math.hypot(b.vx,b.vy)*b.pace,force=clamp(out/(S.maxSpeed*(m.camps?S.time*S.paceMax:1)),0,1),smash=!set&&!serving&&!block&&air&&smashShots.has(key)&&b.vy<.06;
 Object.assign(b,{team:p.i,player:p.i,charge:ratio,hitAt:g.clock,squash:.35+.65*force,state:serving?'Serving':block?'Blocked':'Hit'});
 m.seq++;m.speed=out;m.best=Math.max(m.best,out);m.key=key;m.perfect=perfect?g.clock:m.perfect;
 if(perfect){m.perfects[p.i]++;gain(p,m.camps?heavy?24:12:9)}
 if(weak){p.vx+=side*.2;if(p.ground)p.lag=Math.max(p.lag,9)}
 gain(p,m.camps?(set?4:7)+(save?12:0)+Math.min(m.rally,12)*.4:set?3:5);g.stats[p.i].hits++;
 if(block)announce(g,'block',p.i);else if(smash)announce(g,'smash',p.i);else if(perfect)announce(g,'perfect',p.i);
 g.stop=Math.max(g.stop,set?2:Math.round(2+5*force+(smash||perfect?3:0)+2*ratio),perfect&&incoming?heavy?13:8:0,weak?7:0);
 g.emit('touch',p,1+force*4+ratio*2,b.x,b.y,{key,force,ratio,set,smash,block,perfect,save,heavy,serve:serving,vx:b.vx,vy:b.vy,from:[old.vx,old.vy]});
 return true;
}
// Passe : la vitesse horizontale qui fait redescendre la balle au point voulu, à hauteur de main, plafond compris.
function setBall(b,m,vy,to){
 const run=vx=>{const c={...b,vx,vy,w:0,pace:1};for(let i=0;i<240;i++){moveBall(c,m,null);if(c.vy<0&&c.y<=1.9)break}return c.x},at=run(0),k=(run(.04)-at)/.04;
 Object.assign(b,{vx:k>1?clamp((to-at)/k,-.16,.16):0,vy});
}
// SUPER SHOTS. La commande d'ultime arme la prochaine frappe ; une nouvelle pression la désarme, et l'attente finit seule. La jauge ne part
// qu'au contact : la balle reste alors en main pendant le geste, puis suit sa course propre. Rien ne touche jamais l'adversaire.
const armFor=170;
function armSuper(g,p){
 delete p.buf.ult;if(g.match.wait||p.act?.key==='super'||!p.armed&&p.meter<100)return;
 p.armed=p.armed?0:armFor;g.emit('arm',p,p.armed?1:0);
}
function holdSuper(g,p){
 const m=g.match,b=m.ball,s=supers[p.id]||supers[0],q=g.ps[1-p.i],speedIn=Math.hypot(b.vx,b.vy),own=b.team!==p.i;let A=0,B=0;
 // La signature assimilée se choisit ici : la flèche montre déjà la bonne course.
 if(s.mix){A=q.id!==BOSS?q.id:Math.floor(g.rand()*9);B=(A+1+Math.floor(g.rand()*8))%9}else if(p.id===1)A=own?clamp(speedIn/sports[m.kind].maxSpeed,0,1):0;
 if(own){m.rally++;m.serving=false}
 Object.assign(b,{team:p.i,player:p.i,grip:p.i,aura:p.id,sup:-1,supA:A,supB:B,vx:0,vy:0,w:0,hitAt:g.clock,squash:.9,state:'Super'});
 p.meter=0;p.armed=0;p.guard=false;p.face=-courtSide(p);p.vx=p.vy=0;
 p.act={key:'super',m:{...superMove,name:s.name,prep:s.hold},t:0,charging:false,charge:0,hit:false,armored:false,loadAt:0,held:0,sport:true,y0:p.y,from:[b.x,b.y]};
 m.touches=0;m.bounces=0;m.seq++;g.stop=Math.max(g.stop,9);g.emit('super',p,1,b.x,b.y,{step:'hold'});
}
// Point de prise : main levée, à hauteur de visage. La balle y glisse pendant l'armé.
const gripAt=(p,t,T)=>{const k=smooth(t/T),low=p.id===3||p.id===5;return [p.x+p.face*(.75-(low?1.1:.9)*Math.sin(Math.PI*Math.min(1,k*1.1))*(p.id===8?.2:1)),p.y+(low?1.5:p.id===7?1.2:2.25)+.12*Math.sin(t*.4)]};
function gripTick(g){
 const m=g.match,b=m.ball,p=g.ps[b.grip],a=p.act;
 if(a?.key!=='super'){b.grip=-1;b.aura=-1;m.seq++;return}
 const [x,y]=gripAt(p,a.t,a.m.prep);b.x+=(x-b.x)*.3;b.y+=(clamp(y,.8,m.roof-1)-b.y)*.3;b.angle+=.12+.3*a.t/a.m.prep;
 if(a.t>=a.m.prep)launchSuper(g,p);
}
function launchSuper(g,p){
 const m=g.match,b=m.ball,S=sports[m.kind],s=supers[p.id]||supers[0],u=p.u||{x:0,y:0},fwd=-courtSide(p),goal=fwd*m.half*clamp(.6+.27*u.x*fwd,.3,.87);
 const base=Math.min(S.maxSpeed*1.1,s.speed*(1+.32*(p.id===1?b.supA:0))*(S.touches>1?1:1.06)),[lo,hi]=s.angle.map(a=>a-(S.touches>1||a>70?0:7)),mid=(lo+hi)/2;let best=null;
 Object.assign(b,{grip:-1,sup:supers.indexOf(s),supT:0,supD:fwd,supX:goal,pace:s.pace*S.time*1.5,w:-fwd*.5});
 for(const wide of [0,14]){
  for(let i=0;i<=8;i++)for(const k of [1,.92,1.1,.84,.76,.68,.6,.52]){
   const deg=lo-wide+(hi-lo+2*wide)*i/8+u.y*5,a=deg*Math.PI/180,c={...b,vx:fwd*Math.cos(a)*base*k,vy:Math.sin(a)*base*k},f=flight(c,m,null,260,true);
   if(f.net||!f.marks.length||f.x*fwd<.8||f.x*fwd>m.half-.3)continue;
   // Toujours assez de temps pour réagir, une fois la balle partie.
   const cost=Math.abs(f.x-goal)+3*Math.abs(k-1)+Math.max(0,36-f.t)*.5+Math.max(0,f.t-80)*.1+3*Math.abs(f.banks.length-(s.walls||0))+(p.id===0||p.id===BOSS?.01:.03)*Math.abs(deg-mid);
   if(!best||cost<best.cost)best={cost,vx:c.vx,vy:c.vy};
  }
  if(best)break;
 }
 if(best)Object.assign(b,{vx:best.vx,vy:best.vy});
 else{Object.assign(b,{sup:-1,vx:fwd*.4,vy:.34});steer(b,m,fwd,m.half-.3,false,fwd)}
 const out=Math.hypot(b.vx,b.vy)*b.pace;
 Object.assign(b,{hitAt:g.clock,charge:1,squash:1,state:'Hit'});Object.assign(m,{touches:S.touches,bounces:0,banks:0,state:'play',speed:Math.max(out,S.maxSpeed*.7),key:'super'});
 m.best=Math.max(m.best,out);m.seq++;g.stats[p.i].hits++;g.stop=Math.max(g.stop,8);
 g.emit('super',p,1,b.x,b.y,{step:'go',vx:b.vx,vy:b.vy});
}
// SAUVETAGES. Garde et une direction : le joueur se jette de ce côté. Sans direction, il ne se jette que vers une balle hors de portée.
// La course du ballon donne l'instant du contact ; l'élan est dosé pour y amener les mains, dans la limite de ce qu'un corps peut faire.
function saveFor(g,p,dir,sure=false){
 const m=g.match,b=m.ball,kind=m.kind==='tennis'?'lunge':'dive',s=courtSide(p),path=ballPath(g),now=m.n-path.at,n=path.pts.length/2;let best=null;
 if(m.state==='play'&&!m.wait&&!(b.team===p.i&&m.touches>=sports[m.kind].touches))for(let t=6;t<32&&now+t<n;t++){
  const x=path.pts[2*(now+t)],y=path.pts[2*(now+t)+1],d=x-p.x,side=Math.sign(d)||1;
  if(x*s<.4||y>2.5+p.y||dir&&side!==dir)continue;
  // Au tennis : fente si la balle est proche, plongeon raquette tendue si elle est loin.
  const far=Math.abs(d),key=kind==='lunge'&&(far>3.7||!p.ground)?'dive':kind,o=saves[key],need=far-o.reach*.72,v=need/Math.max(1,t-o.wind);
  if(t<=o.wind||t>o.wind+o.fly||v>o.speed||key==='lunge'&&y>2.4)continue;
  if(!best||Math.abs(v-o.speed*.7)<Math.abs(best.v-o.speed*.7)-.02)best={key,dir:side,v:Math.max(.05,v),y,t,far};
 }
 return best||(dir&&!sure?{key:p.ground?kind:'dive',dir,v:saves[kind].speed*.85,y:.9,t:12,far:3}:null);
}
function startSave(g,p,dir){
 const o=saveFor(g,p,dir);if(!o||!dir&&p.ground&&o.far<1.5&&o.y>.8)return false;
 p.face=o.dir;g.start(p,o.key);Object.assign(p.act,{v:o.v,dir:o.dir,back:o.dir===courtSide(p),flew:p.ground,hop:o.key==='dive'?clamp(o.y-1,.12,.95):0});p.roll=!p.ground;return true;
}
// Un pas de sauvetage. Le vol suit un arc fixe ; en l'air au départ, le corps retombe normalement.
function saveAct(g,p,a){
 const o=a.m.save,t=a.t-o.wind;
 if(t<0){p.vx*=.72;return}
 if(!t){p.ground=p.ground&&!a.flew||a.key==='lunge';g.emit('dive',p,a.key==='dive'?1:.6,p.x,p.y+.5)}
 a.fly=false;
 if(t<o.fly){
  p.vx=a.dir*a.v*(a.sport?.8:1);
  if(a.key==='dive'&&a.flew){const at=n=>4*a.hop*(n/o.fly)*(1-n/o.fly);a.fly=true;p.vy=at(t+1)-at(t);if(!t)p.vy=Math.max(p.vy,.02)}
  else if(a.key==='lunge')p.vx*=1-.5*t/o.fly;
  return;
 }
 // Glissade, puis il se relève : trop tard pour se jeter ailleurs.
 if(!p.ground){a.t=o.wind+o.fly-1;a.late=(a.late||0)+1;if(a.late<40)return}
 if(!a.slid){a.slid=true;g.emit('slide',p,Math.abs(a.v)*4,p.x+a.dir*.6,p.y)}
 p.vx*=t<o.fly+o.slide?.9:.5;
}
// Super Shot en main : le corps est suspendu, ou ancré, le temps du geste.
function superAct(g,p,a){
 const s=supers[p.id]||supers[0];p.vx*=.5;a.fly=a.t<a.m.prep+4;if(!a.fly)return;
 const to=a.y0+Math.max(s.rise,0),k=smooth(a.t/(a.m.prep*.7));p.vy=a.t<a.m.prep?(a.y0+(to-a.y0)*k-p.y)*.4:0;if(s.rise||a.y0>.05)p.ground=p.ground&&p.vy<=.001;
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
function steer(b,m,fwd,limit,bank=false,dir=fwd){
 const n=Math.hypot(b.vx,b.vy),a=Math.atan2(b.vy,b.vx*dir),ok=(k,d,walls)=>{
  const c={...b,pace:1,vx:dir*Math.cos(a+d)*n*k,vy:Math.sin(a+d)*n*k},f=flight(c,m,null,300,true);
  return !f.net&&f.marks.length&&f.x*fwd>.5&&f.x*fwd<=limit&&(walls||!f.banks.length)&&(Object.assign(b,{vx:c.vx,vy:c.vy}),true);
 };
 for(const walls of bank?[true]:[false,true])for(const k of [1,.92,.84,.76,.68,1.1,1.25,1.45,1.7])for(let i=0;i<14;i++)for(const d of i?[i*.07,-i*.07]:[0])if(a+d<1.45&&a+d>-1.3&&ok(k,d,walls))return;
}
// CONTACT entre un geste et la balle : les mêmes volumes de frappe que contre un adversaire, balayés sur tout le pas.
// Geste de terrain : une zone simple devant le joueur, prolongée jusqu'aux mains ou à la raquette pendant un sauvetage.
const saveZone=p=>{const o=p.act.m.save,l=p.act.key==='lunge'?1.05:.62;return {x:p.x+p.face*o.reach*.6,y:p.y+l,w:o.reach*1.05,h:p.act.key==='lunge'?1.5:.7}};
function ballContact(p,b,r){
 if(p.act.m.court){
  const T=styles[p.id]||{},z=p.act.m.save?saveZone(p):strikeBox(p),pad=r*.75+.5*((T.reach||0)+(p.ground?0:Math.max(0,T.reachAir||0))),X=b.x-z.x,Y=b.y-z.y;
  if(Math.hypot(Math.max(0,Math.abs(X)-z.w/2),Math.max(0,Math.abs(Y)-z.h/2))>pad)return null;
  return {quality:1-clamp(Math.hypot(X/(z.w/2+pad),Y/(z.h/2+pad)),0,1),lift:clamp(Y/(r*2),-1,1)*.6,limb:.3};
 }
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
   // Geste de terrain lancé trop tôt : la main attend que la balle soit au plus près. Juste à temps, c'est une prise parfaite.
   if(c&&a.m.court&&m.state==='play'&&a.t<a.m.prep+a.m.active-1){
    const n={x:b.x+b.vx*b.pace,y:b.y+b.vy*b.pace},s=courtSide(p),d=n.x*s>.5&&n.y>S.radius+.1&&ballContact(p,n,r);if(d&&d.quality>c.quality+.004)continue;
   }
   if(c){a.sport=m.camps?'camp':true;if(playBall(g,p,a.key,{...c,charge:a.charge,timed:a.t-a.m.prep<=(a.m.court?2:1)}))return}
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
 if(m.camps)for(const p of g.ps)if(p.armed&&!--p.armed)g.emit('arm',p,0);
 // Les joueurs ont le temps de revenir à leur place avant le service suivant.
 if(m.wait===1&&m.camps&&!matchWon(g)&&!settled(g)&&++m.late<80)m.wait++;
 if(m.wait&&!--m.wait&&!matchWon(g)){m.replay=false;newPoint(g);return}
 if(m.state==='serve'){
  b.y=1.75+.1*Math.sin(++m.age*.08);b.angle+=.03;
  // Personne ne bloque la partie : la balle part seule après six secondes.
  if(m.age>360){const p=g.ps[m.server];playBall(g,p,'side')}
  else ballTouches(g);
  return;
 }
 if(b.grip>=0){gripTick(g);return}
 const side=Math.sign(b.x),env=m.camps?null:worldOf(g),before={x:b.x,y:b.y},hits=moveBall(b,m,env);m.n++;
 // Passer le filet rend ses touches au volley ; au tennis, seul un renvoi efface le rebond.
 if(m.camps&&Math.sign(b.x)!==side&&!m.wait&&S.touches>1){m.touches=0;m.bounces=0}
 if(g.clock-b.hitAt>6&&!m.wait)b.state=b.vy>0?'Rising':'Falling';
 for(const [kind,v,x,y] of hits){
  b.squash=Math.max(b.squash,clamp(v*1.6,0,.8));
  if(kind==='wall'||kind==='roof'){m.banks++;b.bank=kind==='roof'?[0,-1]:[-Math.sign(x),0];if(!m.wait)b.state='Bank';g.emit('bank',g.ps[Math.max(0,b.team)],clamp(v/S.maxSpeed,.08,1),x,y,{roof:kind==='roof',nx:b.bank[0],ny:b.bank[1],aura:b.aura});if(!m.wait)g.stop=Math.max(g.stop,v>S.maxSpeed*.55?3:0);continue}
  if(kind!=='ground'){m.seq++;g.emit(kind==='rim'?'post':kind,g.ps[0],clamp(v*2,.2,1),x,y);if(kind==='net'&&m.camps)m.shake=1;continue}
  m.marks.push([x,g.clock]);if(m.marks.length>4)m.marks.shift();
  g.emit('ballbounce',g.ps[0],clamp(v*2.5,.2,1),x,y,{aura:b.aura});
  // Point fini : le Spark quitte la balle au rebond suivant.
  if(m.wait)b.aura=-1;
  if(!m.camps||m.wait)continue;
  const own=Math.sign(x)||1,camp=own>0?1:0,out=Math.abs(x)>m.half+S.radius*.4,by=b.team;b.state='Ground Contact';
  // Deuxième rebond : la balle est morte, le dernier à l'avoir frappée marque, où qu'elle soit allée après les murs.
  if(m.bounces){givePoint(g,by,'bounce');break}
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
// held : direction tenue après l'appui, celle du joueur pour la flèche de visée.
function tryShots(g,p,u,sticks,held={x:0,y:0}){
 const run=(s,n,stick)=>{const me=s.ps[p.i],seq=s.match.seq;for(let t=0;t<n;t++){const l=[{x:0,y:0},{x:0,y:0}];l[p.i]=stick||(s.clock===g.clock?u:held);s.tick(l);if(s.match.seq!==seq)return t;if(!stick&&t>2&&!me.act)return -1}return -1};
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
 for(const u of m.kind==='tennis'&&plays.length>2&&L<=1.5?[plays[0],plays[1+(ai.mood*2|0)]]:plays.slice(0,L>1.5?3:2))for(const [k,f] of tryShots(g,p,u,sticks).entries()){
  if(!f)continue;let v;
  if(!m.camps)v=40*pathScores(g,f,p.i)+(f.pts.at(-2)-m.ball.x)*fwd*.5;
  else if(f.net||f.x*fwd<=0||Math.abs(f.x)>m.half+S.radius*.3)v=-30;
  else{
   // Le contre et la volée adverses : une balle basse au-dessus d'un joueur au filet lui revient dans les mains.
   // late : ce qui manquera à l'adversaire, au meilleur moment, pour être sous la balle à hauteur de frappe. Les rebonds comptent.
   let high=9,late=9;for(let n=0;n<f.pts.length;n+=2){const X=f.pts[n],Y=f.pts[n+1],d=Math.abs(X-q.x);if(d<.8)high=Math.min(high,Y);if(X*fwd>.3&&Y<2.6)late=Math.min(late,d-1.2-pace*Math.max(0,n/2-10))}
   v=clamp(late,-9,5)+Math.abs(f.x-q.x)*.35-(high<3.4&&Math.abs(q.x)<m.half*.5?1.5:0)+Math.min(2,f.banks.length)*(ai.mood-.45)*1.6-(ai.spots||[]).reduce((a,s,i)=>a+(Math.abs(s-f.x)<1.6?1.4/(i+1):0),0);
  }
  const key=(u.heavy?'h':'l')+(u.y||0)+(p.ground?'':'a');if(m.camps&&key===ai.last)v-=1.9; // il varie ses coups
  v+=(g.rand()-.5)*byLevel([12,6,2.4,1],L);if(!best||v>best.v)best={v,u,stick:sticks[k],x:f.x,key};
 }
 if(best){ai.stick=best.stick;ai.last=best.key;ai.spots=[best.x,...(ai.spots||[])].slice(0,3)}
 return best?.u;
}
// Il arme son Super Shot quand il va attaquer, jamais sur une balle qu'il aura du mal à prendre. Il presse les mêmes boutons qu'un joueur.
function sportCpu(g,p){
 const u=sportPlan(g,p),m=g.match;if(!m.camps||m.wait||p.meter<100||p.armed||p.prev.ult||p.act)return u;
 const b=m.ball,s=courtSide(p),L=g.level,mine=ballPath(g).x*s>0&&b.x*s>.5,ready=sports[m.kind].touches>1?b.team===p.i&&m.touches>0:b.team>=0&&b.team!==p.i;
 return mine&&ready&&m.state==='play'&&g.rand()<byLevel([.01,.05,.12,.2],L)?{...u,ult:true}:u;
}
function sportPlan(g,p){
 const m=g.match,b=m.ball,S=sports[m.kind],q=g.ps[1-p.i],s=m.camps?courtSide(p):Math.sign(b.x-p.x)||1,fwd=m.camps?-s:p.i?-1:1,L=g.level,book=bookIn(m,p.id),ai=p.sp||(p.sp={seq:-1,ready:0,err:0,mood:.5,slip:0,x:0});
 // Ses courses et ses réflexes suivent le rythme de la balle, sinon il rattrape tout. Sous .7 de stick, il marcherait.
 const slow=m.camps?S.time:1,go=(x,near=.22)=>{const d=x-p.x,a=Math.abs(d);return a<near?0:Math.sign(d)*(a<.9?.45:m.camps?.72:1)};
 if(m.seq!==ai.seq){
  // Il retient où l'adversaire aime envoyer la balle, et s'y place un peu plus tôt. Une prise parfaite demande de presser au dernier moment.
  // Une balle rapide, lointaine ou en Super Shot le prend plus souvent en retard (slip négatif), à tout niveau.
  if(m.camps&&b.team===q.i&&m.state==='play'){const x=ballPath(g).x;if(x*s>0)ai.habit=(ai.habit??x)+(x-(ai.habit??x))*.3}
  ai.sharp=g.rand()<byLevel([.03,.12,.24,.36],L)*(b.aura>=0?.7:1);ai.nerve=g.rand();
  Object.assign(ai,{seq:m.seq,ready:g.clock+Math.round((Math.round(byLevel(m.kind==='tennis'?[16,7,5,4]:[20,11,5,4],L))+Math.floor(g.rand()*6))/slow),err:(g.rand()-.5)*byLevel(m.camps?m.kind==='tennis'?[4.4,2.9,1.9,1.1]:[2.8,1.5,.8,.4]:[2.6,1.1,.3,.2],L),mood:g.rand(),
   slip:m.camps?ai.sharp?0:g.rand()<byLevel(m.kind==='tennis'?[.42,.24,.16,.09]:[.2,.09,.045,.025],L)*(b.team===p.i?.4:.45+Math.hypot(b.vx,b.vy)*(m.kind==='tennis'?1.5:1.1)+Math.abs(b.x-p.x)*.02+(b.aura>=0?.8:0)+Math.min(1.4,m.rally*.07))?-7:3+Math.floor(g.rand()*3):Math.floor(g.rand()*byLevel([6,3,1.5,1.2],L))-Math.round(byLevel([2,1,0,0],L)),x:p.prev.x||0});
  // Pris à contre-pied : il lit mal l'endroit autant que l'instant.
  if(m.camps&&ai.slip<0)ai.err=(ai.err<0?-1:1)*(1.9+g.rand()*1.5);}
 const path=ballPath(g),now=m.n-path.at,n=path.pts.length/2,at=t=>{const i=Math.min(n-1,now+t);return i<0?[b.x,b.y]:[path.pts[2*i],path.pts[2*i+1]]};
 const H=leapOf(p.id),climb=p.ground?-1:H.reduce((k,h,i)=>(p.vy>0)===(i<H.indexOf(Math.max(...H)))&&Math.abs(h-p.y)<Math.abs(H[k]-p.y)?i:k,p.vy>0?1:H.length-1);
 const feet=t=>climb<0?p.y:H[Math.min(H.length-1,climb+t)];
 // La balle passera-t-elle dans la zone de ce coup, t pas après la pression ?
 const meets=(key,face,wait,later=0)=>{
  const z=book[key].zone,lead=wait??book[key].prep;
  for(let k=0;k<=(m.camps?ai.sharp?1:Math.max(0,Math.min(3,book[key].active-2-Math.max(0,lead-book[key].prep))):Math.min(3,book[key].active-1));k+=1){const t=lead+k,[x,y]=at(t+later),zx=p.x+p.vx*Math.min(t,10)*.7+face*z.x;if(Math.abs(x-zx)<z.w/2+S.radius*.35&&Math.abs(y-feet(t)-z.y)<z.h/2+S.radius*.35)return true}
  return false;
 };
 if(p.act?.charging){const a=p.act;return {x:0,y:0,heavy:a.charge<byLevel([10,30,50,55],L)&&!meets(a.key,p.face,a.m.prep-a.t+1)&&now<n-6}}
 // Pendant le geste, le stick vise la zone libre.
 if(p.act&&ai.stick&&!p.act.sport)return {...ai.stick};
 if(p.act&&!(p.act.sport==='camp'&&p.act.t>=freeAt(p.act)))return {x:m.camps?(Math.abs(q.x)<m.half*.5?fwd:0)*(L?1:0):fwd,y:0};
 const mineEnd=path.x*s>0,mid=s*m.half*(m.kind==='tennis'?.72:.55),home=L&&ai.habit?mid+clamp(ai.habit-mid,-2.4,2.4)*byLevel([0,.2,.45,.6],L):mid;
 if(m.state==='serve'){
  if(p.i!==m.server)return {x:go(home),y:0};
  if(m.age<45+ai.mood*50)return {x:go(b.x+s*.95,.12),y:0};
  if(p.face!==fwd&&Math.abs(p.x-b.x)<.6)return {x:s,y:0};
  return Math.abs(b.x-p.x)>1.25||(b.x-p.x)*fwd<.2?{x:go(b.x+s*.95,.12),y:0}:L>=2&&ai.mood>.5?{x:fwd,y:0,heavy:!p.prev.heavy}:{x:fwd,y:0,light:!p.prev.light};
 }
 const wall=S.touches>1&&L&&ai.mood<.25+.15*L&&!m.wait&&Math.abs(p.x)<2.2&&!p.ground;
 if(g.clock<ai.ready&&!wall)return {x:Math.abs(p.x)>m.edge-1?0:ai.x*.6,y:0};
 // Hors de portée à la course : il se jette, s'il en a le cran.
 if(m.camps&&mineEnd&&!m.wait&&p.ground&&!p.act&&b.grip<0&&!(b.team===p.i&&m.touches>=S.touches)&&ai.nerve<byLevel([.2,.75,.92,1],L)){
  const left=(m.bounces||!S.bounces?path.marks.at(-1)?.[1]??n:path.marks[1]?.[1]??n)-now,x=path.pts[2*Math.min(n-1,Math.max(0,now+left-3))]??path.x,far=Math.abs(x-p.x);
  if(left<26&&far>1.7+left*bodyOf(p).run*.62){const o=saveFor(g,p,Math.sign(x-p.x),true);if(!p.prev.guard&&(o||left<13&&far<5&&ai.mood>.4))return {x:Math.sign(x-p.x),y:0,guard:true}}
 }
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
 const press=key=>key==='jab'||key==='air'?{light:true}:key==='side'||key==='heavy'?{x:fwd,[key==='heavy'?'heavy':'light']:true}:key==='up'||key==='airU'?{y:1,light:true}:key==='down'||key==='airD'?{y:-1,light:true}:key==='heavyU'?{y:1,heavy:true}:key==='heavyD'?{y:-1,heavy:true}:{x:fwd,light:true};
 // Un coup avec direction retourne l'athlète ; lancé en pleine course, « côté » devient le coup de course. Un bouton encore tenu est d'abord relâché.
 // À partir de Sportif, une frappe décisive se choisit entre plusieurs, et vise l'espace libre.
 const decisive=()=>m.kind==='basket'||m.kind==='tennis'&&L>=.5||volley&&(done>=2||attack&&!p.ground);
 const swing=keys=>{const plays=[];ai.stick=null;for(const key of m.kind==='tennis'&&p.ground?[...new Set([...keys,'side','heavy','up','jab','down'])].filter(k=>k!=='heavy'||ai.nerve<.42):keys){
  if(plays.length>2)break;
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
 const keys=!m.camps?b.y<.95?['down','side','heavy','jab']:m.kind==='basket'?['side','up','heavy','jab']:['heavy','side','up','jab']:volley?done>=2?ai.mood<.3?['heavyU','heavy','side']:ai.mood<.6?['heavy','side','up']:['side','heavy','up']:done&&ai.mood>.85?['side','up','down']:b.y<1.5?['up','down','jab','side']:['up','down','jab']:near?ai.mood<.4?['heavyU','up','side']:['up','side','jab']:deep&&ai.mood<.4?['heavyD','down','jab']:ai.mood>.65?['heavy','side','down','jab']:['side','down','jab','up'];
 const facing=p.face===fwd,hit=swing(keys);
 if(hit&&(facing||hit.x||hit.y>0))return hit;
 // Place : là où la balle descend à hauteur de frappe (au tennis, après le rebond si elle est trop haute ou trop loin).
 const hz=book[keys[0]].zone,hand=clamp(hz.y+hz.h*.4+S.radius*.3,.9,1.9);let spot=null;
 for(let t=2;t<n-now;t++){
  const [x,y]=at(t),want=attack&&volley?top-.5:hand;if(m.camps&&x*s<.3)continue;
  const falling=at(t+1)[1]<y;if(y<=want&&(falling||!volley)&&y>.45&&Math.abs(x+s*.8-p.x)<.6+t*.17){spot=x;break}
 }
 if(spot===null)spot=path.x;
 // Une balle qui doit encore toucher un mur ou le plafond se lit moins bien.
 const to=spot+ai.err*(1+1.2*path.banks.filter(k=>k[2]>now).length)+(m.camps?s:-fwd)*.8;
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
