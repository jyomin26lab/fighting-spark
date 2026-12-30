'use strict';
// HISTOIRE, LA VIE DE LA RUE. Un passant a une route, et le droit de s'en écarter : il contourne ce qu'il a devant lui, s'arrête pour bavarder,
// regarde un entraînement, s'assoit sur un banc, entre dans une boutique et en ressort. Les habitants, eux, suivent le joueur des yeux.
// Rien n'est écrit à l'écran et rien n'est rangé dans la sauvegarde.
const vie=(()=>{
 const {sin,cos,atan2,hypot,min,max,abs,floor,PI}=Math,cap=(x,z)=>atan2(-z,x),noise=monde.noise;
 const EXOS=new Set(['katas','tir','dribble','pompe','poings','garde','danse','jongle']);
 // Change la pose d'un figurant arrêté : même dessin, autre boucle de gestes, relevée une seule fois. Douze images, comme la marche.
 const pose=(q,geste)=>{q.pas??=q.f;const f=geste?monde.figure('vie'+geste+JSON.stringify(q.look),q.look,geste,{n:12,id:q.id,taille:q.taille}):q.pas;if(q.f!==f){q.f=f;q.o.geometry=f.geo;q.o.material=f.mat}};
 const gens=q=>[recit.hero,...recit.gens,...recit.foule].filter(o=>o&&o!==q&&o.visible!==false&&!o.dedans&&o.x!=null);
 // Rien entre deux points ? Un corps y glisse sans être arrêté et sans changer d'étage.
 function libre(L,x,z,X,Z){const n=Math.ceil(hypot(X-x,Z-z)/.5),y=L.ground(x,z,3),o={};for(let i=1;i<=n;i++){o.x=x+(X-x)*i/n;o.z=z+(Z-z)*i/n;o.y=y;if(L.slide(o,.28)||abs(L.ground(o.x,o.z,y+.5)-y)>.45)return false}return true}
 // On ne s'arrête pas au milieu de la chaussée.
 const chaussee=(L,x,z)=>{const Z=hikari.all[L.id];return !!Z&&surfaces.dessus(Z,x,z)===surfaces.EPAISSEUR.chaussee};
 // Ce qui se présente près de lui, dans l'ordre de ce qui l'intéresse.
 function envie(q,t){
  const L=q.lieu;const rue=chaussee(L,q.x,q.z),de=k=>noise(floor(t)*1.7+q.x*.37+q.z*.61+k);
  for(const p of recit.foule){
   if(p===q||p.dedans||p.corps||rue)continue;
   // Chacun a son heure : une conversation avec le joueur l'a mise en retard (recit.js).
   const tp=t+(q.retard||0)-(p.retard||0),d=hypot(p.x-q.x,p.z-q.z);
   const passe=p.move&&p.s!=null&&!p.court&&!p.acte&&p.humeurLe<=tp+1&&p.geste!=='nage',cause=!p.move&&(p.geste==='parle'||p.geste==='rit');
   if((passe||cause)&&d>.9&&d<(cause?11:7)&&de(1)>.35){
    // L'un attend, l'autre traverse pour le rejoindre ; ils repartent ensemble.
    const k=max(0,1-1.15/d),x=q.x+(p.x-q.x)*k,z=q.z+(p.z-q.z)*k;if(chaussee(L,x,z)||chaussee(L,p.x,p.z)||!libre(L,q.x,q.z,x,z))continue;const dure=5+5*de(2),fin=t+dure+d*k/q.pace;
    if(passe)commence(p,{quoi:'pause',geste:'salut',ensuite:de(3)>.5?'ecoute':'rit',fin:fin+tp-t,avec:q},tp);commence(q,{quoi:'va',x,z,puis:'pause',geste:passe?'parle':'ecoute',dure,avec:p},t);return}
   if(!p.move&&EXOS.has(p.geste)&&d>2&&d<14&&de(4)>.4){commence(q,{quoi:'pause',geste:'dos',fin:t+6+5*de(5),dir:cap(p.x-q.x,p.z-q.z)},t);return}
  }
  const va=(x,z,o)=>libre(L,q.x,q.z,x,z)&&(commence(q,{quoi:'va',x,z,...o},t),true);
  for(const s of L.spots)if(s.porte&&s.vers&&hikari.all[L.id]){const d=hypot(s.x-q.x,s.z-q.z);if(d<15&&de(6)>.5){const k=max(0,1-.9/d);if(va(q.x+(s.x-q.x)*k,q.z+(s.z-q.z)*k,{puis:'dedans',dure:8+9*de(7)}))return}}
  for(const [x,z,a] of L.bancs||[]){if(hypot(x-q.x,z-q.z)>11||de(8)<.4||gens(q).some(o=>hypot(o.x-x,o.z-z)<1.1))continue;const X=x+sin(a)*.75,Z=z+cos(a)*.75;if(va(X,Z,{puis:'assis',dure:10+9*de(9),dir:a-PI/2,sx:x+sin(a)*.12,sz:z+cos(a)*.12}))return}
 }
 function commence(q,a,t){q.acte=a;a.depuis=t}
 const reprend=(q,t)=>{q.acte=null;q.dedans=false;q.o.visible=true;q.humeurLe=t+16+26*noise(t+q.x);pose(q)};
 // Un pas de passant. axe(s) : [x, z, dx, dz] sur sa route, dans le sens où il marche.
 function marche(q,t){
  const dt=t-(q.vu??t);q.vu=t;q.humeurLe??=t+4+22*noise(q.x+q.z);q.e??=0;q.allant??=1;
  // Hors de vue, sa journée continue sans détail.
  if(dt>1){if(q.acte)reprend(q,t);q.s+=q.pace*dt;q.e=0;q.px=null}
  const pas=min(.1,max(0,dt)),A=q.acte,L=q.lieu;
  if(A){
   const vers=(x,z,geste)=>{const dx=x-q.x,dz=z-q.z,d=hypot(dx,dz),v=q.pace*pas;if(d<=v+.02){q.x=x;q.z=z;return true}
    // Quelqu'un juste devant : il attend son tour.
    if(gens(q).some(o=>{const u=(o.x-q.x)*dx/d+(o.z-q.z)*dz/d;return u>.1&&u<.9&&hypot(o.x-q.x-dx/d*u,o.z-q.z-dz/d*u)<.5})&&(A.attend=(A.attend||0)+pas)<4){pose(q,'attente');return false}
    pose(q);q.x+=dx/d*v;q.z+=dz/d*v;q.dir=tourner(q.dir,cap(dx,dz),pas);q.marche+=v;q.u=q.marche/q.pas.pas;return false};
   if(A.quoi==='pause'){if(A.avec)A.dir=cap(A.avec.x-q.x,A.avec.z-q.z);pose(q,A.ensuite&&t-A.depuis>2?A.ensuite:A.geste);q.dir=tourner(q.dir,A.dir,pas);if(t>A.fin){if(A.ox!=null)A.quoi='revient';else reprend(q,t)}}
   else if(A.quoi==='va'){A.ox??=q.x;A.oz??=q.z;if(vers(A.x,A.z)){A.quoi=A.puis;A.fin=t+A.dure}else if(t-A.depuis>14)A.quoi='revient'}
   else if(A.quoi==='dedans'){q.dedans=true;q.o.visible=false;if(t>A.fin){q.dedans=false;q.o.visible=true;A.quoi='revient'}}
   else if(A.quoi==='assis'){pose(q,'assis');q.dir=tourner(q.dir,A.dir,pas);q.x+=(A.sx-q.x)*min(1,pas*6);q.z+=(A.sz-q.z)*min(1,pas*6);if(t>A.fin)A.quoi='revient'}
   else if(vers(A.ox,A.oz))reprend(q,t);
   return;
  }
  const [x,z,dx,dz]=q.axe(q.s),X=x-dz*q.e,Z=z+dx*q.e;let cote=0,frein=1;
  for(const o of gens(q)){const rx=o.x-X,rz=o.z-Z,u=rx*dx+rz*dz,w=-rx*dz+rz*dx;if(u<-.3||u>(q.court?4.5:2.8)||abs(w)>.85)continue;cote=w>0||w===0&&q.id.length%2?-1:1;if(u>0&&u<.95&&abs(w)<.5){frein=0;if(o===recit.hero)q.fixe=o}}
  // De côté, tant que la place existe ; puis il revient sur sa ligne.
  const e=q.e+max(-1.5*pas,min(1.5*pas,(cote?q.e+cote:0)-q.e)),o={x:x-dz*e,z:z+dx*e,y:L.ground(X,Z,3)};
  if(abs(e)<1.7&&(abs(e)<=abs(q.e)||!L.slide(o,.28,X,Z)))q.e=e;
  // Bloqué de près : il s'arrête, regarde qui lui barre la route, et finit par le contourner.
  if(!frein&&(q.bloque=(q.bloque||0)+pas)<2.5){q.x=x-dz*q.e;q.z=z+dx*q.e;pose(q,'attente');if(q.fixe)q.dir=tourner(q.dir,cap(q.fixe.x-q.x,q.fixe.z-q.z),pas);return}
  if(frein){q.bloque=max(0,(q.bloque||0)-pas*.5);q.fixe=null}
  pose(q);const v=q.pace*pas;q.s+=v;q.marche=(q.marche||0)+v;q.u=q.marche/q.pas.pas;
  const [a,b,c,d]=q.axe(q.s);
  // Un coude ou un demi-tour en bout de route : sa nouvelle ligne se rejoint en marchant.
  if(c*dx+d*dz<.995)q.e=(q.z-b)*c-(q.x-a)*d;const nx=a-d*q.e,nz=b+c*q.e;q.dir=tourner(q.dir,q.px==null?cap(c,d):cap(nx-q.x||c,nz-q.z||d),pas);q.px=q.x;q.x=nx;q.z=nz;
  if(!q.court&&t>q.humeurLe){q.humeurLe=t+1;if(hypot(q.x-recit.hero.x,q.z-recit.hero.z)<60)envie(q,t)}
 }
 const tourner=(a,b,pas)=>a+atan2(sin(b-a),cos(b-a))*min(1,pas*9);
 // Les habitants remarquent le joueur qui passe devant eux : la tête et les yeux le suivent, puis ils reprennent ce qu'ils faisaient.
 function regards(h){for(const g of recit.gens){if(g.suit||g.path||g.couche||g.humeur==='dort')continue;const x=h.x-g.x,z=h.z-g.z,d=hypot(x,z),voit=d<3.6&&d>.3&&(x*cos(g.turn)-z*sin(g.turn))/d>-.1;if(voit&&(g.lx==null||g.guette)){g.guette=true;g.lx=h.x;g.lz=h.z;g.ly=h.y+1.75*(h.K||1)}else if(g.guette&&!voit)oublie(g)}}
 const oublie=g=>{g.guette=false;g.lx=g.lz=null},lache=()=>{for(const g of recit.gens)if(g.guette)oublie(g)};
 // Un compagnon garde ses distances avec tout le monde, le joueur compris.
 function ecart(h,L){for(const q of [recit.hero,...recit.gens])if(q&&q!==h&&q.visible&&!q.passe&&abs(q.y-h.y)<1){const dx=h.x-q.x,dz=h.z-q.z,d=hypot(dx,dz),D=q===recit.hero||q.suit?.78:1.15;if(d>=D)continue;const k=(D-d)*.35,ux=d>.02?dx/d:cos(h.rang*2),uz=d>.02?dz/d:sin(h.rang*2),o={x:h.x+ux*k,z:h.z+uz*k,y:h.y};L.slide(o,.3,h.x,h.z);if(abs(L.ground(o.x,o.z,h.y+.4)-h.y)<.5){h.x=o.x;h.z=o.z}}}
 return {marche,regards,lache,ecart,libre};
})();
