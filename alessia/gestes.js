'use strict';
// ALESSIA, les gestes hors des coups dessinés (attaques.js). Appelé par athletes.js pour elle seule, à la fin du calcul de la pose.
// Le pinceau est plus grand qu'elle : tout part de là. Il se porte à deux mains, se traîne en course comme une lance, se plante comme un bâton.
//  garde(t)            la pose de sa planche, d'où partent tous les gestes.
//  pose(p,t,o,outils)  écrit bassin, mains et pieds ; o.club est la direction du pinceau, vers les poils. joint : 1 à deux mains, 0 main avant seule, -1 main arrière seule.
window.alessiaGestes=(()=>{
 const {sin,cos,PI,min,max,abs,hypot}=Math,TAU=PI*2,sat=x=>min(1,max(0,x)),lisse=x=>{x=sat(x);return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k,de=(d,a,b)=>lisse((d-a)/(b-a));
 const axe=(a,b)=>{const d=a.map((v,n)=>v-b[n]),l=hypot(...d);return d.map(v=>v/l)};
 // De dos, le soleil de son gilet face à la caméra : la main 0 haut derrière, au bout du manche ; la main 1 bas devant, près des poils (joint 2).
 function garde(t){
  const s=sin(t*2),c=sin(t*2-.8),h=[[-.62,1.8+.014*s,-.24],[.7,.76+.012*c,-.2]];
  return {x:-.02+.008*s,y:.71+.012*s,lean:.02+.008*s,yaw:2.66,turn:1.3,tilt:-.02,h,f:[[-.72,.119,-.06],[.74,.119,.06]],club:axe(h[1],h[0]),joint:2};
 }
 // De face, pour se relever.
 function face(){const h=[[.52,1.68,.04],[-.5,1.05,.42]];return {x:-.04,y:.93,lean:-.03,yaw:.74,turn:1.05,tilt:.02,h,f:[[.6,.119,-.2],[-.64,.119,.24]],club:axe(...h),joint:1}}
 // Au repos, elle juge son œuvre sans quitter ses appuis : le pinceau dressé derrière elle, le bras tendu pour prendre la mesure de l'adversaire.
 const REPOS=6,DUREE=3.2,mesure=calme=>{const c=calme-REPOS;if(c<0)return 0;const k=(c%(DUREE+5))/DUREE;return k>1?0:lisse(k*6)*lisse((1-k)*6)};
 // Fin de match, d'après p.fin : 0 elle signe dans l'air, 1 elle caresse le lion, 2 elle s'appuie sur son pinceau. p.depuis : secondes depuis l'écran de résultat.
 function victoire(p,t,{stance,target,aim,regle},vers){
  const d=p.depuis??2,s=sin(t*2.1),m=de(d,.05,.55);aim(0,.26,.119,-.17,1);aim(1,-.3,.119,.2,1);
  if(p.fin===1){
   const b=de(d,.2,.9);stance(mix(-.02,.06,b),mix(1.1,.66,b),mix(0,.26,b),.75,1);aim(0,.44,.119,-.2,b);aim(1,-.4,.15,.22,b);
   target(0,mix(.5,.74,b)+.04*b*sin(t*5),mix(1.3,.64,b)+.02*b*sin(t*10),.06,1);target(1,-.44,mix(1.3,1.12,b),.4,1);vers(.02,1,.04,1);regle({joint:-1,head:1,tilt:-.2*b});
  }else if(p.fin===2){
   stance(-.04,1.12+.008*s,-.06,mix(.8,.42,m),1);target(0,.36,1.5,.2,1);target(1,mix(-.3,.3,m),mix(1.3,1.66,m),.34,1);vers(.05,1,0,1);regle({joint:0,head:.6,tilt:.1*m});
  }else{
   // Trois boucles et un trait : la signature.
   const k=sat((d-.5)/1.7),A=k*TAU*2.5,w=de(d,.3,.55)*(1-de(d,2.3,2.8));
   stance(-.02,1.12,-.05,.55,1);target(0,mix(.5,.42+.34*k,w)+.16*cos(A)*w,mix(1.44,1.72,w)+.15*sin(A)*w,.12,1);target(1,-.24,1.16,.42,1);
   vers(mix(.35,.72,w)+.2*cos(A)*w,.62+.24*sin(A)*w,.12,1);regle({joint:1-w,head:.8,tilt:mix(.05,-.06,w)});
  }
 }
 function defaite(p,t,{stance,target,aim,regle},vers){
  // Un genou à terre, accrochée à son pinceau planté.
  const d=p.depuis??2,b=de(d,.1,.8),s=sin(t*1.6);
  stance(.04,mix(1,.58,b),mix(.1,.3,b)+.015*s,.8,1);aim(0,.4,.119,-.2,1);aim(1,-.46,.15,.22,1);target(0,.44,mix(1.3,1.12,b),.12,1);target(1,.34,mix(1,.78,b),.34,1);vers(.04,1,0,1);regle({joint:1,head:1,tilt:.34*b});
 }
 function pose(p,t,o,k){
  const {a,f,m,frame,stride,run,hands,feet,toeLift,club}=o,{stance,target,aim,regle}=k,A=p.act;
  const vers=(x,y,z,w=1)=>{const l=hypot(x,y,z);club.normalize().lerp(new THREE.Vector3(x/l,y/l,z/l),w).normalize()};
  // Les deux mains sur le manche, écartées : le pinceau suit la ligne qui les joint.
  const deux=(h0,h1,w=1,s=1)=>{target(0,...h0,w);target(1,...h1,w);const d=axe(h0,h1);vers(d[0]*s,d[1]*s,d[2]*s,w)};
  const pieds=(x0,y0,x1,y1,w=1)=>{aim(0,x0,y0,-.2,w);aim(1,x1,y1,.24,w)};
  if(a==='guard')return;
  if(a==='win')return victoire(p,t,k,vers);
  if(a==='defaite')return defaite(p,t,k,vers);
  if(a==='poster'){
   // L'affiche : redressée, le pinceau en travers, le menton haut.
   stance(-.03,1.03,-.07,.5,1);pieds(.42,.119,-.44,.119);deux([.5,1.74,.1],[-.42,1.12,.42]);regle({head:.72,tilt:.05});return;
  }
  if(a==='idle'){
   const w=mesure(o.calme);
   if(w){stance(-.12,.76,-.04,2.3,w);target(0,-.56,1.3,-.3,w);target(1,.9,1.62+.012*sin(t*3),.02,w);vers(-.05,1,-.05,w);regle({joint:2-2*w,tilt:-.02+.1*w})}
   return;
  }
  if(run){
   // La lance portée basse le long de la hanche, l'autre bras fend l'air.
   const s=sin(TAU*stride);target(0,.34+.05*s,1.12+.03*s,-.3,1);vers(.95,.2+.04*s,-.1);regle({joint:0});return;
  }
  if(p.gliding||a==='jump'||a==='fall'){
   // Sa garde en l'air : genoux ramassés, le pinceau à l'horizontale, qui se redresse à la descente.
   const up=sat(.5+(p.vy??.26)*1.5);
   stance(-.04,1.12,mix(-.04,.16,up),.85,1);aim(0,mix(.3,.42,up),mix(.42,.76,up),-.2,1);aim(1,mix(-.3,-.12,up),mix(.3,.58,up),.22,1);toeLift[0]=mix(-.5,-.3,up);toeLift[1]=mix(-.8,-.6,up);
   deux([.56,mix(1.74,1.36,up),.06],[-.34,mix(1.2,1.2,up),.42]);return;
  }
  if(a==='crouch'){stance(-.06,.6,.2,.85,1);pieds(.6,.119,-.6,.15);deux([.56,1.12,.06],[-.32,.82,.42]);regle({tilt:-.02});return}
  if(a==='dodge'){stance(-.12,.92,-.16,1.1,1);pieds(.46,.14,-.5,.119);deux([.32,1.62,.06],[-.32,1.06,.42]);return}
  if(a==='hurt'||a==='held'||a==='tumble'){target(1,hands[0].x-.5,hands[0].y-.5,.3,.7);vers(.7,.7,-.12);regle({joint:0});return}
  if(a==='flinch'||a==='stagger')return;
  if(a==='lying'){vers((p.down?.side==='prone'?1:-1)*.2,-1,-.1);regle({joint:0});return}
  if(a==='riseroll'||a==='techroll'){const u=de(f,.55,.9);hands[0].lerp(new THREE.Vector3(.25,1.55,-.6),1-u);vers(.1+.5*u,mix(-.1,.55,u),mix(-.99,-.05,u));regle({joint:u});return}
  if(a==='tech'){vers(.7,.5,-.1);regle({joint:de(f,.5,.9)});return}
  // Elle se relève en poussant sur son pinceau planté.
  if(a==='rise'){const u=de(f,.55,.95);target(0,.42,mix(.9,1.62,u),-.02,lisse(f*3));vers(mix(.05,.85,u),mix(1,.53,u),mix(-.05,-.32,u));regle({joint:u});return}
  if(a==='getup'){
   // Un trait de pinceau tout autour d'elle, à ras de terre.
   const P=m?.prep||17,q=sat((frame-P)/(m?.active||6)),w=lisse((frame-P*.35)/(P*.65))*(1-lisse((frame-P-8)/16)),T=TAU*lisse(q);
   vers((p.act?.side==='prone'?1:-1)*.2,-1,-.1,1-w);stance(0,.7,.42,1.2,w);regle({tour:-T*Number(w>.02),joint:w});pieds(.5,.119,-.56,.119,w);deux([.8,.86,.02],[.2,1.1,.34],w);return;
  }
  if(a==='ledge'){vers(-.5,-.85,-.2);regle({joint:0});return}
  if(a==='throw'){
   const h=p.hold,cle=h?.key||A?.releaseKey,d=h?h.dir||p.face:A?.releaseDirection??p.face,n=h?h.n:0,w=h?1:1-de(f,.4,1),u=h?0:de(f,0,.16);
   if(cle==='specialF'){
    // La pointe cloue le pied, elle grimpe sur le manche, les deux pieds partent.
    const e=h?de(n,9,21):1,g=h?de(n,21,25):1;
    stance(mix(.02,.16,e),mix(.84,1.28,e),mix(.4,-.5,e),1.2,w);
    pieds(mix(.62,mix(.52,1.18,g),e),mix(.119,mix(1.0,1.34,g),e),mix(-.52,mix(.4,1.14,g),e),mix(.119,mix(.86,1.18,g),e),w);toeLift[0]=toeLift[1]=mix(0,.9,e)*w;
    target(0,mix(.92,.44,e),mix(1.06,1.62,e),0,w);target(1,mix(.52,.4,e),mix(1.5,2.02,e),.2,w);vers(mix(.5,.3,e),mix(-.86,-.95,e),0,w);regle({joint:1,head:1.2,tilt:-.1});return;
   }
   if(cle==='ult'){stance(-.1,1.06,-.12,.85,w);deux([.6,1.96,0],[.06,1.5,.32],w);return}
   if(h){stance(.1,.94,.1,.8,1);pieds(.62,.119,-.6,.119);target(0,1.06,1.5,-.06,1);target(1,-.32,1.24,.42,1);vers(-.14,1,0);regle({joint:-1});return}
   if(abs(d)===2&&d>0){pieds(.36,.119,-.36,.119,w);stance(0,1.14,-.14,.8,w);deux([.42,mix(1.7,2.36,u),0],[.02,mix(1.3,1.8,u),.3],w)}
   else if(d<0&&abs(d)===2){stance(-.1,1,-.06,.7,w);target(0,.86,mix(1.6,1.2,u),-.02,w);target(1,-.4,1.3,.42,w);vers(-.06,1,0,w);regle({joint:-1})} // l'index au sol : le lion saute dessus
   else if(A?.back){stance(.16,.86,.56,1.5,w);pieds(.6,.119,-.6,.119,w);deux([mix(.1,.86,u),mix(2.3,1.06,u),-.04],[mix(-.2,.34,u),mix(1.9,1.3,u),.3],w)}
   else{stance(.2,.9,.2,1.6,w);pieds(.76,.119,-.64,.119,w);deux([mix(.4,.98,u),1.52,0],[mix(.0,.5,u),1.3,.3],w,-1);} // le manche tenu à plat, poussé des deux mains
   return;
  }
  if(a==='rebirth'){vers(.3,.95,0);regle({joint:0});return}
 }
 return {garde,face,pose};
})();
