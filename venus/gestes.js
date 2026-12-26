'use strict';
// VENUS, les gestes. Appelé par athletes.js pour elle seule, à la fin du calcul de la pose : k=o.predict pendant l'armé, puis la pose de contact.
// Un geste a toujours trois temps : un contre-mouvement large, une ligne tenue au contact, un retour arrondi. Côté 0 : bras et jambe de devant.
//  pose(p,t,o,outils)  écrit bassin, mains et pieds.   tenue(p,t)  dit quel accessoire est dans quelle main.
window.venusGestes=(()=>{
 const {sin,cos,PI,min,max,abs}=Math,TAU=PI*2,sat=x=>min(1,max(0,x)),lisse=x=>{x=sat(x);return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k;
 // Quand personne ne la dérange, elle retouche son maquillage. Un appel de commande change l'animation : la garde revient aussitôt.
 const REPOS=5.2,DUREE=3.4,PAUSES=['miroir','ongles','meche','poudre','baiser','brosse'];
 const pause=calme=>{const c=calme-REPOS;if(c<0)return null;const n=Math.floor(c/(DUREE+4)),k=(c-n*(DUREE+4))/DUREE;return k>1?null:{nom:PAUSES[n%PAUSES.length],k,w:lisse(k*7)*lisse((1-k)*7)}};
 let calmeVu=0; // la tenue des mains est demandée juste après la pose, pour le même corps
 const pauses=[null,null]; // ce que chaque joueur fait de sa pause : effets.js y pose le souffle de paillettes et de poudre
 // ── Fin de match. p.depuis : secondes depuis l'écran de résultat, p.fin : 0 Retouche, 1 Selfie, 2 Lotus.
 const de=(d,a,b)=>lisse((d-a)/(b-a));
 function victoire(p,{stance,target,aim,regle},t){
  const d=p.depuis,s=sin(t*2.3);aim(0,.24,.119,-.17,1);aim(1,-.26,.119,.18,1);
  if(p.fin===0){
   // Le miroir monte, le rouge passe sur les lèvres, le couvercle claque : elle est prête, elle l'a toujours été.
   const m=de(d,.1,.6),f=de(d,2.7,3.2),r=sin(min(1,max(0,(d-.9)/1.5))*PI*3)*.05*(d<2.4?1:0);
   stance(-.04,1.12,-.05,mix(.75,.35,f),1);target(0,mix(.52,.46,f),mix(mix(1.35,1.95,m),1.9+.02*s,f),mix(.2,-.05,f),1);target(1,mix(.24+r,-.08,f),mix(mix(1.3,1.7,m),1.2,f),mix(.36,.44,f),1);
   regle({head:mix(mix(.8,.42,m),.55,f),tilt:mix(.1,.16,f)});p.mine=d<.8?'':d<2.4?'oh':d<3.3?'clin':'rire';
  }else if(p.fin===1){
   // Le bras se tend, le meilleur profil, deux poses : la seconde seulement sera gardée.
   const m=de(d,.1,.7),b=de(d,2,2.4);
   stance(-.06,1.12,-.1,mix(.55,.3,b),1);target(0,mix(.5,.86,m),mix(1.4,2.2+.02*s,m),mix(.1,.42,m),1);target(1,mix(-.1,mix(.26,.16,b),m),mix(1.2,mix(1.98,1.66,b),m),mix(.44,mix(.3,.5,b),m),1);
   regle({head:mix(.7,.6,m),tilt:mix(.05,mix(.2,-.16,b),m)});p.mine=d<.7?'':d<2?'rire':d<3.4?'baiser':'clin';
  }else{
   // Les pinceaux tournent avec elle, puis rentrent un à un dans la ceinture.
   const v=de(d,.1,1.5),f=de(d,2.1,2.8);
   stance(-.03,1.13,-.04,.4,1);regle({yaw:TAU*v,head:.55,tilt:.12*f});target(0,mix(.3,.46,f),mix(2.45,1.98+.02*s,f),mix(-.2,.12,f),1);target(1,mix(-.22,-.08,f),mix(2.4,1.2,f),mix(.25,.44,f),1);p.mine=d<1.4?'ferme':d<2.9?'':'rire';
  }
 }
 // Le poudrier est fêlé. L'horreur, puis un long soupir.
 function defaite(p,{stance,target,aim,regle},t){
  const d=p.depuis,s=de(d,1.7,2.6),tr=d<1.7?sin(t*46)*.012:0;aim(0,.26,.119,-.17,1);aim(1,-.28,.119,.2,1);
  stance(mix(-.08,.04,s),mix(1.08,.98,s),mix(-.08,.2,s)+.02*sin(t*1.6)*s,mix(.7,.85,s),1);target(0,mix(.5,.4,s)+tr,mix(1.82,1.24,s),mix(.24,.3,s),1);target(1,mix(.1,.18,s)-tr,mix(1.86,1.16,s),mix(.44,.42,s),1);
  regle({head:mix(.55,.8,s),tilt:mix(-.02,.34,s)});p.mine=d<1.7?'oh':d<3?'ferme':'';
 }

 function pose(p,t,o,{stance,plant,arm,target,aim,kick,regle}){
  const {a,f,m,hit,predict:c,impact,striking:on,stroke,run,air,idle,beat}=o,A=p.act;calmeVu=a==='idle'?o.calme:0;pauses[p.i]=a==='idle'?pause(o.calme):null;
  if(a==='win'&&p.depuis!=null)return victoire(p,{stance,target,aim,regle},t);
  if(a==='defaite')return defaite(p,{stance,target,aim,regle},t);
  const pieds=(x0,y0,z0,x1,y1,z1,k=1)=>{aim(0,x0,y0,z0,k);aim(1,x1,y1,z1,k)};
  if(a==='idle'||a==='poster'||a==='win'){
   // Une hanche sortie, une main dessus ; l'autre flotte devant, prête à prendre un pinceau.
   const s=sin(t*2.3);
   stance(-.05+.012*s,1.105+idle*.7,-.03+.012*s,.62,1);pieds(.27,.119,-.17,-.3,.119,.2);regle({roll:0,head:.92,tilt:.05+.015*s});
   target(0,.5+.02*s,1.4+.03*s,-.12,1);target(1,-.06,1.2+.008*s,.44,1);
   if(a==='poster'){
    stance(-.03,1.1,-.06,.42,1);regle({head:.6,tilt:.09});target(0,.5,1.86,.2,1);target(1,.2,1.56,.42,1);
   }else if(a==='win'){
    stance(-.04,1.12,-.08,.45,1);regle({head:.55,tilt:.12});target(0,.42,2.02+.02*s,.12,1);
   }
   const q=pauses[p.i];
   if(q){
    const w=q.w,k=q.k;
    if(q.nom==='miroir'){const r=sin(min(1,k*1.5)*22)*.015;target(0,.52,1.76,.16,w);target(1,.2+r,1.72,.3,w);regle({head:mix(.92,.75,w),tilt:.05+.05*w})}
    else if(q.nom==='ongles'){target(0,.5,1.62+.04*sin(k*9),.22,w);regle({head:mix(.92,.8,w),tilt:.05+.12*w+.05*w*sin(k*8)})}
    else if(q.nom==='meche'){const e=lisse(k*2.2);target(1,mix(.1,-.24,e),mix(1.86,2.02,e),.24,w);regle({head:.92+.35*sin(PI*e)*w,tilt:.05+.16*sin(PI*e)*w})}
    // Provocations : un baiser soufflé dans la paume, une brosse chargée de poudre qu'elle souffle vers l'autre.
    else if(q.nom==='baiser'){const e=de(k,.32,.55);target(1,mix(.24,.86,e),mix(1.74,1.6,e),mix(.42,.1,e),w);target(0,.3,1.12,-.36,w);regle({head:mix(.92,1,w),tilt:(.12-.2*e)*w});p.mine=k<.75?'baiser':'rire'}
    else if(q.nom==='brosse'){const e=de(k,.3,.42);target(1,mix(.5,.42,e),mix(1.5,1.72,e)+(k<.3?.03*sin(k*70):0),.3,w);regle({head:mix(.92,.96,w),tilt:-.06*w});p.mine=k>.4&&k<.75?'oh':k>.75?'rire':''}
    else{const r=sin(k*26)*.03;target(1,.26+r,1.72+r,.32,w);target(0,.52,1.6,.14,w);regle({head:mix(.92,.8,w),tilt:.05+.08*w})}
   }
   return;
  }
  if(a==='jump'){const v=sat((p.vy||0)*3.2);stance(-.03,1.12,-.05+.1*v,.85,1);target(0,.6,mix(1.5,2.1,v),-.3,1);target(1,-.62,mix(1.8,1.35,v),.4,1);kick(0,.24,mix(.4,.72,v),-.7,1);kick(1,-.3,mix(.34,.12,v),-1,1);return}
  if(a==='fall'){const s=sin(t*5)*.03;stance(-.02,1.12,-.08,.8,1);target(0,.72,1.86+s,-.32,1);target(1,-.7,1.92-s,.4,1);kick(0,.2,.34,-.8,1);kick(1,-.26,.5,-.9,1);return}
  if(a==='crouch'){stance(.0,.66,.2,.75,1);pieds(.42,.119,-.2,-.38,.2,.24);target(0,.52,1.02,-.14,1);target(1,.12,.94,.4,1);regle({head:1,tilt:.12});return}
  if(a==='guard'){stance(-.1,1,-.1,1.25,1);pieds(.34,.119,-.2,-.42,.119,.22);target(0,.5,1.78,-.08,1);target(1,.44,1.42,.2,1);regle({head:1.05,tilt:-.03});return}
  if(a==='dodge'){
   // Pirouette : un tour complet sur la pointe, l'étoffe autour d'elle.
   const k=sin(PI*sat(f*1.05)),e=lisse(f);stance(-.08*k,1.12-.06*k,-.12*k,.62+TAU*e,1);regle({roll:0,head:.92+TAU*e});
   target(0,.3,1.6,-.16,k);target(1,.26,1.36,.24,k);if(p.ground)pieds(.12,.119,-.12,-.1,.119+.22*k,.12,k);else pieds(.18,.5,-.12,-.12,.36,.14,k);return;
  }
  if(a==='grab'){
   stance(-.12,1.02,-.12,.6,c);arm(0,-.42,1.24,c);arm(1,-.56,1.02,c);
   stance(.2,.98,.24,1.3);plant(.6,-.5);arm(0,1.16,1.62);arm(1,1.05,1.28);return;
  }
  if(a==='throw'){
   const h=p.hold,key=h?.key||A?.releaseKey,d=h?h.jet?h.d:0:A?.releaseDirection??p.face,k=h?1:1-lisse((f-.35)/.65),e=h?.k??1;
   if(key==='ult'){
    // Dans l'arène seulement : la cinématique a ses propres plans. Elle maquille, puis la houppette part.
    if(h){const s=sin(t*26)*.12;stance(.08,1.1,.05,1.1,1);plant(.42,-.4,1);arm(0,.95+s*.5,1.7+s,1);arm(1,.85-s*.4,1.6-s,1)}
    else{stance(.3,.8,.35,1.7,k);plant(.85,-.75,k);arm(1,1.3,1.85,k);arm(0,-.45,1.35,k)}
   }else if(d===2){stance(.02,mix(.72,1.12,e),mix(.45,-.1,e),1,k);target(0,mix(.75,.5,e),mix(.4,2.3,e),-.1,k);target(1,mix(.5,-.4,e),mix(.5,2.1,e),.3,k);plant(.5,-.45,k)}
   else if(d===-2){const v=sin(PI*min(1,e*1.1));stance(.1,mix(.75,1.14,v),mix(.6,-.1,v),1.2,k);arm(0,mix(.95,.7,v),mix(.6,2.45,v),k);arm(1,mix(.85,.45,v),mix(.5,2.4,v),k);plant(.62,-.5,k)}
   else if(d&&d!==p.face){const v=h?e:1;stance(-.05,1,-.1,1.2-PI*v,k);arm(0,.95*cos(PI*v),1.5,k);arm(1,.9*cos(PI*v),1.3,k);pieds(.4*cos(PI*v),.119,-.2,-.42*cos(PI*v),.119,.2,k)}
   else if(d){const v=sin(PI*e);stance(-.1*v+.12,1.02,-.12*v+.15,1.1,k);arm(0,mix(1.1,.6,v),1.55,k);arm(1,mix(1.15,-.1,v),1.5,k);plant(.55,-.45,k)}
   else{stance(.05,1.06,.05,1,k);arm(0,.95,1.55,k);arm(1,h?.touches&&h.n-h.der<8?1.05:.62,h?.touches&&h.n-h.der<8?1.86:1.4,k);plant(.45,-.4,k)}
   return;
  }
  if(!m||!A&&a!==p.key)if(!m)return;
  switch(a){
   // 01 Beauty Routine : le pinceau, l'autre main, puis la paume chargée de poudre. Les pieds ne bougent qu'au troisième.
   case 'jab':stance(-.05,1.09,-.04,.5,c);target(0,.18,1.78,.0,c);stance(.08,1.07,.08,1.2);plant(.36,-.36);arm(0,1.16,1.62);target(1,-.12,1.24,.4);break;
   case 'jab2':target(1,.1,1.72,.42,c);stance(.12,1.05,.12,1.95);plant(.4,-.38);arm(1,1.18,1.45);target(0,.2,1.3,-.3);break;
   case 'jab3':stance(-.12,1.02,-.1,.4,c);target(0,-.22,2.02,-.05,c);stance(.24,.88,.06,.82);plant(.86,-.72);arm(0,1.46,1.62);target(1,-.72,1.72,.36);regle({head:1.2});break;
   case 'side':{ // 02 Lipstick Slash : le bras part de l'épaule opposée et ouvre une ligne à l'horizontale.
    stance(-.1,1,-.02,-.05,c);target(0,-.34,1.62,.34,c);stance(.2,.95,.06,1.25);plant(.72,-.6);
    const q=sat((on+2)/(m.active+3)),v=mix(1.25,-.35,lisse(q));target(0,.1+1.36*cos(v),1.56,1.05*sin(v)-.1);target(1,-.7,1.42,.3);break;}
   case 'up': // 03 Powder Bloom : elle présente la colonne comme on ouvre un rideau.
    stance(.02,.98,.25,.9,c);target(0,.55,.95,-.1,c);stance(-.12,1.12,-.16,.72);pieds(.3,.119,-.18,-.34,.119,.2,hit);target(0,.92,1.78+.12*stroke,-.05);target(1,-.12,1.2,.44);regle({tilt:.14*hit+.05});break;
   case 'down':{ // 04 Silk Sweep : une main au sol, la jambe dessine le cercle et arrive tendue au contact, l'étoffe suit.
    const v=mix(2.5,-.5,lisse(sat((on+8)/(m.active+6))));stance(-.16,.56,-.42,1.1);target(1,-.62,.17,.32);aim(1,-.06,.119,.2);aim(0,1.42*cos(v)*(v>1.4?.7:1),.2,.95*sin(v)-.05);regle({head:1.15});target(0,-.3,1.72,-.3);break;}
   case 'dash': // 05 Runway Rush : une fente filante, bras derrière, menton haut.
    stance(.04,.82,.42,.8,c);target(0,.5,1.02,-.2,c);target(1,-.72,1.5,.36,c);stance(.32,.8,.42,1.35);kick(0,1.02,.119,0);kick(1,-1.05,.3,-.75);target(0,-.32,1.36,-.42);target(1,-.62,1.5,.42);regle({tilt:.16*hit});break;
   case 'heavy':{ // 06 Kiss of Destruction : le baiser quitte la paume ; tout le buste le pousse.
    const q=lisse((on+1)/6);stance(.1,1.09,.1+.12*q,1.2);pieds(.34,.119,-.17,-.4,.18,.2,hit);target(0,mix(.42,1.02,q),mix(1.74,1.72,q),-.02);target(1,-.36,1.28,.4);regle({tilt:.1*hit});break;}
   case 'heavyU': // 07 Diamond Crown : grande fente, le poudrier au bout du bras.
    stance(-.02,.84,-.06,.7);pieds(.74,.119,-.22,-.72,.119,.24,hit);target(0,.14,2.6,-.04);target(1,-.86,1.2,.36);regle({head:.8,tilt:.38*hit});break;
   case 'heavyD':{ // 08 Blush Explosion : jambes écartées, la houppette géante écrasée sous les deux paumes.
    const r=on<0?0:sin(PI*sat(on/9))*.16;stance(.02,.7+r,.62,1.35);pieds(.68,.119,-.26,-.62,.119,.3,hit);target(0,.22,.8+r,-.12);target(1,.1,.8+r,.2);regle({head:1.2,tilt:-.1});break;}
   case 'air': // 09 Glamour Spin : bras croisés contre elle, puis une pirouette, une jambe tendue, l'autre pliée.
    stance(.02,1.1,.04,.1,c);target(0,-.16,1.66,.3,c);target(1,.2,1.5,.42,c);stance(0,1.14,-.04,.6+TAU*2*stroke);regle({head:.9+TAU*2*stroke});target(0,.98,1.78,-.2);target(1,-.95,1.6,.25);kick(0,.06,.12,-1.1);kick(1,-.26,.72,-.8);break;
   case 'airF':{ // 10 Crimson Arc : le rouge à deux mains, du ciel au sol.
    const v=mix(2.35,-.75,lisse(sat((on+3)/(m.active+4))));target(0,-.24,2.36,-.1,c);target(1,-.3,2.28,.14,c);stance(-.06,1.1,-.25,.8,c);
    stance(.06,1.1,mix(-.2,.55,lisse(sat((on+2)/7))),1.35);target(0,.12+1.0*cos(v),1.62+.95*sin(v),-.1);target(1,.05+.86*cos(v),1.6+.84*sin(v),.14);kick(0,.24,.62,-.8);kick(1,-.62,.62,-1);break;}
   case 'airB': // 11 Backstage Kick : le talon part derrière, le regard aussi.
    stance(.06,1.08,.5,1.1,c);target(0,.78,1.66,-.2,c);target(1,.66,1.4,.3,c);kick(1,.34,.86,-.9,c);stance(.12,1.1,.72,1.1);kick(1,-1.42,1.3,1.3);kick(0,.3,.6,-.9);target(0,.86,1.3,-.25);target(1,.3,1.62,.36);regle({head:.92-1.9*min(1,hit)});break;
   case 'airU': // 12 Highlighter : le miroir cherche la lumière.
    stance(0,1.02,.12,.8,c);target(0,.4,1.35,-.1,c);stance(.03,1.16,-.16,.75);target(0,.3,2.6,-.04);target(1,-.5,1.5,.36);kick(0,.28,.66,-.9);kick(1,-.28,.34,-1);regle({tilt:.42*hit});break;
   case 'airD':{ // 13 Beauty Drop : elle monte sur sa houppette comme sur un piédestal, puis tout tombe.
    const s=sin(t*31)*.02*hit;stance(0,1.12,-.05,.8,c);target(0,.35,2.2,-.2,c);target(1,-.3,2.2,.25,c);stance(0,.92,.2,.85);pieds(.17,.36,-.14,-.17,.36,.16,hit);target(0,.86,1.62+s,-.34);target(1,-.82,1.7-s,.4);regle({tilt:-.12*hit});break;}
   case 'special':{ // 14 Prisme Royal : appuis larges, le miroir tenu à bout de bras, l'autre main haute derrière.
    const e=lisse(((A?.t??f*(m.prep+m.active+m.recovery))+1)/4),tir=A?.t>m.prep+m.active?1-lisse((A.t-m.prep-m.active)/8):0,k=max(hit,e*(on<m.active+8?1:hit));
    stance(-.04-.12*tir,.86,.02-.1*tir,1.02,k);plant(.76,-.66,k);target(0,1.06-.1*tir,1.42,-.06,k);target(1,-.6,1.98,.3,k);regle({head:1.15,tilt:-.02});break;}
   case 'specialF':{ // 15 Toupie de Rose : sur une jambe, elle montre le chemin à la bouteille.
    const u=p.u||{x:0,y:0},g=A?.toupie?1:0;target(0,.12,1.3,.2,c);stance(-.08,1,.08,.6,c);
    const k=max(hit,g);stance(.0,1.13,-.1,1.05,k);kick(0,.4,.84,-.7,k);kick(1,-.1,.119,0,k);target(0,1.16-.12*g*abs(u.y||0),1.68+.3*g*(u.y||0),-.12,k);target(1,-.56,1.3-.1*g*(u.y||0),.36,k);regle({head:1.1,tilt:.05+.12*g*(u.y||0)});break;}
   case 'specialU':{ // 16 Saut de Brume : elle plonge vers le portail, le corps en diagonale.
    if(on<0){stance(0,.86,.2,1,c);target(0,.42,1.5,-.12,c);target(1,.34,1.4,.2,c);break}
    const D=A?.cap||[0,1],[dx,dy]=D,fin=lisse((on-m.active)/9),k=1-fin;stance(.02,1.15,-.04,1.1,k);
    regle({roll:-Math.atan2(abs(dx),max(.25,dy+.25))*.82*k,head:1.1});target(0,.18,2.7,-.06,k);target(1,-.36,1.7,.34,k);kick(0,.1,.26,-1.2,k);kick(1,-.26,.36,-1.2,k);break;}
   case 'specialD':{ // 17 Lotus Sentinelle, ou la palette ouverte à deux mains.
    if(A?.palette&&!(A.t>m.prep+2)){const e=lisse(A.palette/7),x=[-.05,-.02,0,.02,.05][A.choix??0];stance(-.04,1.1,.0,.42,e);pieds(.26,.119,-.17,-.3,.119,.2,e);target(0,.56+x,1.44,.14,e);target(1,-.0+x,1.44,.5,e);regle({head:mix(.92,.5,e),tilt:-.12*e});break}
    if(A?.palette)break;
    const k=max(hit,lisse((o.f*(m.prep+m.active+m.recovery)-1)/(m.prep-1))*(on<m.active+4?1:hit));
    if(p.ground){stance(.12,.6,.72,1.05,k);pieds(.5,.119,-.24,-.5,.16,.26,k);target(0,.62,.2,-.02,k);target(1,-.42,1.3,.42,k)}else{stance(.04,1.06,.5,1,k);target(0,.5,.62,-.05,k);target(1,-.4,1.8,.36,k);kick(0,.24,.6,-.8,k);kick(1,-.4,.6,-.9,k)}
    regle({tilt:-.1*k});break;}
   case 'ult': // 18 Relooking divin : l'étoffe part des deux mains.
    stance(-.18,.96,-.16,.3,c);target(0,-.5,1.7,.25,c);target(1,-.62,1.45,.4,c);stance(.24,.94,.2,1.4);plant(.74,-.66);arm(0,1.34,1.66);arm(1,1.2,1.36);break;
   case 'follow':stance(.2,.98,.24,1.3);plant(.6,-.5);arm(0,1.16,1.62);arm(1,1.05,1.28);break;
  }
 }

 // Chaque objet : [nom, taille, x, y, z dans la main, rotation x, y, z, ouverture].
 const VERS=[0,0,0]; // un objet long suit les doigts
 function tenue(p,t){
  if(p.tient)return p.tient; // une cinématique choisit ses accessoires
  const a=p.anim,A=p.act,m=A?.m,n=A?.t??0,on=m?n-m.prep:0,miroir=(k=1.35,o=1.95)=>['poudrier',k,.16,.02,0,0,-PI/2,-PI/2,o];
  if(a==='defaite')return [['poudrier-casse',1.35,.13,.04,.02,.2,.5,-.4,1.8],null];
  if(a==='win'&&p.depuis!=null){const d=p.depuis;
   if(p.fin===0)return [['poudrier',1.3,.13,.04,.02,.2,.5,-.4,1.8*(1-de(d,2.55,2.7))],d<2.6?['rouge',1.7,.13,.05,0,0,0,1.7]:null];
   if(p.fin===1)return [['telephone',1.25,.14,.04,0,0,PI/2,0],null];
   const r=mix(1.25,.22,de(d,2.1,2.8));return d>2.85?null:[null,null,...[0,1,2].map(i=>{const b=t*(6-2*de(d,1.2,2.6))+i*TAU/3;return {lieu:'corps',nom:'pinceau',k:1.7*(1-de(d,2.6,2.85)),x:cos(b)*r,z:-sin(b)*r,y:mix(.3+.22*sin(b*2),-.35,de(d,2.1,2.7)),ry:b+PI/2,rz:.35}})];
  }
  if(a==='poster'||a==='win')return [['poudrier',1.15,.13,.04,.02,.2,.5,-.4,1.7],a==='poster'?['rouge',1.05,.15,.02,0,0,0,.5]:null];
  if(a==='idle'){const q=pause(calmeVu);if(!q||q.w<.35)return null;const l=q.w;
   return q.nom==='miroir'?[['poudrier',1.1,.13,.04,.02,.2,.4,-.3,1.8*lisse((l-.35)*2)],['rouge',1,.15,.02,0,0,0,.2]]:q.nom==='poudre'?[['poudrier',1.1,.13,.04,.02,.2,.4,-.3,1.7],['pinceau',1,.2,.02,0,0,0,.2]]:q.nom==='brosse'?[null,['pinceau',1.5,.2,.02,0,0,0,.6]]:null}
  if(!A&&!p.hold)return null;
  switch(a){
   case 'jab':return [['pinceau',1.5,.22,0,0,0,0,0],null];
   case 'jab2':case 'jab3':return [null,['pinceau',1.3,.2,0,0,0,0,.5]];
   case 'side':return on<m.active+9?[['rouge',2.1,.2,0,0,0,0,0],null]:null;
   case 'airF':return on<m.active+9?[['rouge',2.4,.22,0,0,0,0,0],null]:null;
   case 'heavy':return A.charging||on<-1?[['rouge',1.15,.15,.02,0,0,0,.9],['poudrier',1,.13,.02,0,0,0,0,0]]:null;
   case 'heavyU':return [['poudrier',1.5,.18,0,0,0,0,-PI/2,on<0?0:2.2],null];
   case 'air':{const s=on<0?sat(n/m.prep):1-lisse((on-m.active)/9),r=1.22*s;return s<.05?null:[null,null,...[0,1,2].map(i=>{const b=t*21+i*TAU/3;return {lieu:'corps',nom:'pinceau',k:1.7,x:cos(b)*r,z:-sin(b)*r,y:.32+.14*sin(b*2),ry:b+PI/2,rz:.35}})]}
   case 'up':return on<m.active+8?[null,null,{lieu:'corps',nom:'poudrier',k:1.7,x:1.02,sol:1,y:.09,rx:0,ouvert:1.95*sat((n-2)/(m.prep-3))}]:null;
   case 'heavyD':{const e=on<0?0:on<4?.5*(1-on/8):-.12*Math.sin(on*.7)*sat(1-(on-4)/12);return A.charging||n>m.prep*.45&&on<m.active+13?[null,null,{lieu:'mains',nom:'houppe',k:.78,x:.1,ecrase:e}]:null}
   case 'airD':return n>3&&on<m.active+4?[null,null,{lieu:'pieds',nom:'houppe',k:1.05*sat((n-3)/5),y:-.1,ecrase:on>=0?.12:.05*sin(n*.9)}]:null;
   case 'airU':return [['poudrier',1.5,.18,0,0,0,0,-PI/2,1.95],null];
   case 'special':return n>=2&&n<m.prep+m.active+m.recovery-6?[miroir(1.9,min(2.6,(n-1)*.7)),null]:null;
   case 'specialF':return on<0?[['flacon',.85,.2,.02,0,0,0,-PI/2],null]:null;
   case 'specialD':return A.palette?n<=m.prep+2?[['palette',1.25,.05,.1,.28,0,0,0,min(1.75,A.palette*.25)],null]:null:on<0?[['poudrier',1.1,.14,0,0,0,0,0,0],null]:null;
   case 'throw':{const h=p.hold;if(h?.key==='ult')return [['pinceau',1.5,.2,0,0,0,0,0],['rouge',1.6,.17,0,0,0,0,0]];if(h&&h.touches&&h.n-h.der<8)return [null,['pinceau',1.4,.2,0,0,0,0,0]];if(!h&&A?.releaseKey!=='ult'&&A?.releaseDirection===p.face)return [null,['flacon',.8,.18,0,0,0,0,-PI/2]];return null}
  }
  return null;
 }
 return {pose,tenue,pause,pauses,PAUSES,REPOS,DUREE};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=window.venusGestes;
