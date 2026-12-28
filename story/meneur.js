'use strict';
// HISTOIRE, CELUI QUI OUVRE LA MARCHE. Un compagnon prend un peu d'avance sur le chemin de la destination du moment, règle son allure sur le joueur, l'attend, se retourne, montre du doigt.
// Le joueur garde le droit d'aller ailleurs : l'autre revient alors marcher à côté de lui. Il se tait et suit dès que le Spark Guide ou la course automatique montrent déjà la route.
const meneur=(()=>{
 const {cos,sin,atan2,hypot,min,max,abs}=Math,P=()=>recit.P;
 // Ce qu'il dit en prenant les devants : une seule fois par phrase, jamais deux d'affilée. [nom, condition, lieu, réplique].
 const APPELS=[
  ['men_ren','etape:mei',null,'ren>men_ren_1 enthousiaste joie'],
  ['men_mei','etape:pont','scolaire','mei>men_mei_1 montre content'],
  ['men_kai','duel_kai',null,'kai>men_kai_1 bras_croises plisse'],
  ['men_libre','etape:libre',null,'ren>men_ren_2 enthousiaste content']];
 let M=null,repos=0;
 const arret=()=>{if(M){const h=M.h;h.ouvre=null;h.at=null;h.geste='attente';M=null}};
 const lache=()=>{arret();repos=90};
 function avance(h,L,x,z,v){
  const px=h.x,pz=h.z,dx=x-px,dz=z-pz,d=hypot(dx,dz)||1,k=min(v,d);h.dir=atan2(-dz,dx);h.x+=dx/d*k;h.z+=dz/d*k;L.slide(h,.3,px,pz);const g=L.ground(h.x,h.z,h.y+.4);if(g>h.y+.8||g<h.y-1.1){h.x=px;h.z=pz}
  vie.ecart(h,L);return d}
 // Appelé par le corps lui-même (monde.js), à la place de sa marche derrière le joueur.
 function pas(L){
  const {h,C}=M,H=recit.hero,T=H.trace;
  if(M.etat==='rentre'){
   // Il rejoint à pied les pas du joueur, puis les suit.
   const n=T.length,i=max(0,n-1-Math.round((.7+.35*(h.rang||1))/.25)),q=T[i],d=avance(h,L,q[0],q[1],min(.23,.07+(H.moved||0)*1.2+(hypot(q[0]-h.x,q[1]-h.z)>9?.06:0)));
   if(d<1.1||++M.r>400){h.ouvre=null;h.geste='attente';h.at=i;h.bx=h.x;h.bz=h.z;h.cote=0;M=null;repos=240}return}
  const ici=C.metres(h.x,h.z),lui=C.metres(H.x,H.z);if(ici==null||lui==null||!isFinite(ici)||!isFinite(lui)){M.etat='rentre';M.r=0;return}
  const G=lui-ici,loin=hypot(H.x-h.x,H.z-h.z),bouge=H.moved>.01,veut=4+18*(M.v=M.v+((bouge?H.moved:0)-M.v)*.08);
  M.mieux=min(M.mieux,lui);if(lui>M.mieux+13||loin>19){M.etat='rentre';M.r=0;return}
  M.fixe=bouge?0:M.fixe+1;const trop=G>veut+1.5||loin>veut+5;
  let but=bouge&&!trop?M.v*(G<0?1.42:G<veut?1.2:.92):G<2.6&&M.fixe<90?.07:0;if(ici<3)but=0;M.pas+=(min(.235,but)-M.pas)*.14;
  if(M.pas>.012){let [x,z]=C.viser(h.x,h.z,3.4)||[h.x,h.z];
   // Pour passer devant, il double par le côté où il se trouve déjà.
   if(G<1.8&&loin<3){const a=x-h.x,b=z-h.z,n=hypot(a,b)||1,w=((h.x-H.x)*-b+(h.z-H.z)*a)/n,s=w<0?-1:1,m=max(0,1.35-abs(w))*1.6;x+=-b/n*s*m;z+=a/n*s*m}
   avance(h,L,x,z,M.pas);if(h.geste!=='attente'&&!compagnons.enCours)h.geste='attente'}
  else{
   // Arrêté, il regarde le joueur ; s'il attend longtemps, il montre la suite du chemin.
   M.pas=0;const c=M.fixe%520;if(c>170&&c<250&&ici>6){const [x,z]=C.viser(h.x,h.z,9)||[h.x,h.z];h.face(x,z);if(!compagnons.enCours)h.geste='montre'}else{h.face(H.x,H.z);if(!compagnons.enCours)h.geste='attente'}}
 }
 // À chaque pas du joueur : faut-il que quelqu'un ouvre la marche ?
 function veille(H){
  const h=recit.suite[0],L=recit.L;if(M&&(M.h!==h||M.L!==L)){arret()}
  if(!h||!L.def.vaste||navigation.guide||navigation.auto||bagarreurs.chasse){if(M&&M.etat!=='rentre'){M.etat='rentre';M.r=0}return}
  if(repos>0){repos--;return}
  const b=navigation.but(),C=b&&navigation.chemin();if(!C?.pret){return}
  if(M){if(C!==M.C){M.C=C;M.mieux=C.metres(H.x,H.z)}return}
  const m=C.metres(H.x,H.z);if(m==null||!isFinite(m)||m<16)return;
  // Il part quand le joueur avance dans la bonne direction, pas avant.
  if(!(H.moved>.03)){V.m=m;return}if(V.C!==C||m>V.m){V.C=C;V.m=m;return}if(V.m-m<3)return;
  V.C=null;M={h,L,C,etat:'mene',mieux:m,v:H.moved,pas:H.moved,fixe:0,r:0};h.ouvre=pas;for(const a of APPELS)if(compagnons.dis(a))break;
 }
 const V={C:null,m:0};
 return {veille,lache,arret,APPELS,get etat(){return M&&{id:M.h.id,etat:M.etat,x:M.h.x,z:M.h.z}}};
})();
