'use strict';
// HISTOIRE, LES GESTES. Chaque attitude est une pose dirigée (p.play, athletes.js) calculée pour un instant : le moteur la transporte sur
// n'importe quel corps. Repère du gabarit : +x devant, y depuis le sol, z vers sa droite ; main et pied 0 à gauche, 1 à droite.
const gestes=(()=>{
 const {sin,cos,PI,max,min,abs}=Math,TAU=PI*2,mix=(a,b,k)=>a+(b-a)*k,wave=(t,n=1,o=0)=>sin(TAU*(t/n+o)),up=x=>max(0,x),ease=k=>k*k*(3-2*k);
 // h bassin [x,y] ; b buste [penché, torsion] ; r regard [tourné, incliné] ; m0 m1 mains ; p0 p1 pieds ; o orteils ; c direction du club ou du pinceau ; k buste penché sur le côté (vers z) ; j les deux mains sur le manche ; e coude poussé sur le côté : 1 le droit, -1 le gauche.
 const pose=({h=[0,1.2],b=[.02,0],r=[0,0],m0=[.06,.95,-.41],m1=[.06,.95,.41],p0=[.02,.119,-.15],p1=[.02,.119,.15],o=[0,0],c=[.1,-1,.06],k=0,j=0,e=0})=>[...h,b[0],1.5708+b[1],1.5708+b[1]*.4+r[0],r[1],...m0,...m1,...p0,...p1,...o,...c,k,j,e];
 const br=t=>.012*wave(t,2.6); // respiration
 // Un pas : appui qui recule au rythme du sol, puis retour levé. u 0 à 1 ; A demi-foulée ; H hauteur du pied.
 const step=(u,A,H,on=.6)=>{u=((u%1)+1)%1;if(u<on)return [A*(1-2*u/on),.119,0];const k=(u-on)/(1-on);return [-A+2*A*ease(k),.119+H*sin(PI*k),mix(-.7,.35,k)*sin(PI*k)]};
 const gait=(u,{A,H,on,drop,lean,arm,fold,bob,sway=.03})=>{
  const a=step(u,A,H,on),b=step(u+.5,A,H,on),s=sin(TAU*u+.6),hand=k=>[.04+arm*k,.97+fold+abs(k)*arm*.35+(k>0?fold*.5:0)];
  return pose({h:[0,1.2-drop+bob*cos(2*TAU*u)],b:[lean,-.16*s*arm*2],r:[0,0],m0:[...hand(-s),-.4+sway],m1:[...hand(s),.4-sway],p0:[a[0],a[1],-.11],p1:[b[0],b[1],.11],o:[a[2],b[2]]});
 };
 const G={
  // La foulée commune (locomotion.js), sans personne pour la conduire : planches, passants relevés.
  marche:(u,P,v=2.2)=>locomotion.vecteur(locomotion.poser(u,v,P,{pose:true})),
  course:(u,P,v=9)=>locomotion.vecteur(locomotion.poser(u,v,P)),
  furtif:u=>gait(u,{A:.3,H:.16,on:.62,drop:.2,lean:.3,arm:.1,fold:.3,bob:.01}),
  attente:t=>pose({h:[.012*wave(t,5.2),1.2],b:[.02,.05*wave(t,7)],r:[.12*wave(t,9.3)*wave(t,3.7),.02],m0:[.07,.95+br(t),-.41],m1:[.07,.95+br(t),.41]}),
  parle:t=>pose({h:[.015*wave(t,3),1.2],b:[.05,.08*wave(t,4.3)],r:[.05*wave(t,2.9),.05*wave(t,1.7)],m0:[.38+.06*wave(t,1.6),1.32+.09*wave(t,1.25),-.3],m1:[.16,1.02+.03*wave(t,2.1),.4]}),
  explique:t=>pose({h:[.02*wave(t,2.4),1.2],b:[.06,.12*wave(t,2.6)],r:[.08*wave(t,3.1),.04*wave(t,1.3)],m0:[.42+.07*wave(t,1.4),1.42+.12*wave(t,1.1),-.34-.08*wave(t,1.7)],m1:[.42+.07*wave(t,1.5,.4),1.4+.12*wave(t,1.2,.35),.34+.08*wave(t,1.6)]}),
  enthousiaste:t=>pose({h:[0,1.18+.05*abs(wave(t,.9))],b:[-.02,.1*wave(t,1.8)],r:[0,-.06],m0:[.34,1.68+.12*wave(t,.9),-.6],m1:[.34,1.68+.12*wave(t,.9,.25),.6]}),
  salut:t=>pose({h:[0,1.2],b:[0,.1],r:[-.06,.05*wave(t,.9)],m1:[.2,2.2,.8+.14*wave(t,.52)]}),
  etire:t=>pose({h:[0,1.21+.02*wave(t,2)],b:[-.18,.08*wave(t,2.4)],r:[0,-.22],m0:[-.04,2.46,-.64+.03*wave(t,1.7)],m1:[-.02,2.5,.6+.03*wave(t,1.7)]}),
  hanches:t=>pose({h:[.02,1.2],b:[-.02,.04*wave(t,5)],r:[.05*wave(t,4),0],m0:[.13,1.27,-.33],m1:[.13,1.27,.33],p0:[.04,.119,-.22],p1:[-.02,.119,.22]}),
  // Une main au menton, l'autre sur la hanche : jamais les deux avant-bras l'un sur l'autre.
  pense:t=>pose({h:[0,1.2],b:[.05,.1],r:[.12*wave(t,6),.1],m0:[.13,1.27,-.33],m1:[.36,1.62+br(t),.14]}),
  timide:t=>pose({h:[0,1.19],b:[.12,.1*wave(t,2.2)],r:[.22,.2],m0:[.3,1.1,-.13+.02*wave(t,.7)],m1:[.3,1.08,.13],p0:[.04,.119,-.1],p1:[.0,.119,.1],o:[0,0]}),
  // Deux plateaux que l'on soupèse, l'un après l'autre.
  balance:t=>{const s=wave(t,.9);return pose({h:[0,1.18+.015*abs(s)],b:[.02,.12*s],r:[.05*s,-.04],m0:[.5,1.36+.2*s,-.4],m1:[.5,1.36-.2*s,.4]})},
  // Contre un mur : l'épaule d'abord, trois pas dans le vide, un temps d'arrêt pour réfléchir.
  mur:t=>{const u=t%4.4,k=ease(min(1,u/.3))*(1-ease(max(0,min(1,(u-3)/.5)))),p=t*5.2,a=sin(p);return pose({h:[.14*k,1.2-.1*k+.015*a*k],b:[.42*k,.12*a*k],r:[.1*k,.12*k],m0:[.24+.24*k,1.05+.42*k,-.3],m1:[.2+.28*k,1.05+.44*k,.3],p0:[.02-.3*a*k,.119+.16*up(sin(p+1.57))*k,-.13],p1:[.02+.3*a*k,.119+.16*up(-sin(p+1.57))*k,.13]})},
  hausse:t=>pose({h:[0,1.18],b:[-.04,0],r:[.1,.06],m0:[.3,1.36,-.58],m1:[.3,1.36,.58]}),
  rit:t=>pose({h:[-.02,1.18+.02*abs(wave(t,.32))],b:[-.12+.05*wave(t,.32),0],r:[0,-.12],m0:[.24,1.32,-.08],m1:[.12,1,.42]}),
  nuque:t=>pose({h:[0,1.2],b:[-.05,-.1],r:[.12,.06],m1:[-.12,2.2+.03*wave(t,.6),.5],m0:[.08,.95,-.41],e:1}),
  joie:t=>{const j=up(wave(t,.7));return pose({h:[0,1.16+.2*j],b:[-.06,0],r:[0,-.14],m0:[.05,2.4,-.78],m1:[.05,2.4,.78],p0:[.05,.119+.2*j,-.18],p1:[-.05,.119+.24*j,.18],o:[-.5*j,-.5*j]})},
  montre:t=>pose({h:[.03,1.2],b:[.04,-.25],r:[0,0],m1:[.8,1.72+.02*wave(t,1.2),.32],p0:[.12,.119,-.16],p1:[-.12,.119,.16]}),
  montre_haut:t=>pose({h:[0,1.2],b:[-.1,-.2],r:[0,-.24],m1:[.5,2.26+.03*wave(t,1.1),.46]}),
  recule:t=>pose({h:[-.12,1.13],b:[-.12,.2],r:[0,.04],m0:[.42,1.6+.03*wave(t,.3),-.44],m1:[.38,1.58+.03*wave(t,.3,.3),.48],p0:[.12,.119,-.16],p1:[-.36,.119,.18]}),
  ecoute:t=>pose({h:[.02,1.19],b:[.1,-.12],r:[-.38,.06],m0:[.06,1.98,-.52],m1:[.08,.96,.4],e:-1}),
  incline:t=>pose({h:[-.1,1.18],b:[.62,0],r:[0,.3],m0:[.24,.98,-.3],m1:[.24,.98,.3]}),
  tend:t=>pose({h:[.04,1.19],b:[.12,-.15],r:[0,.05],m1:[.72,1.36+.01*wave(t,1.3),.12],p0:[.18,.119,-.14],p1:[-.12,.119,.15]}),
  donne:t=>pose({h:[.04,1.19],b:[.12,0],r:[0,.12],m0:[.62,1.34,-.13],m1:[.62,1.34,.13],p0:[.12,.119,-.14],p1:[-.06,.119,.15]}),
  // La main gauche porte la tablette (monde.js la fait suivre), l'index droit touche vraiment l'écran.
  tablette:t=>{const n=Math.floor(t/.85),u=t/.85-n,q=k=>.5+.5*sin(k*12.9),a=ease(min(1,u*2.4)),x=mix(q(n-1),q(n),a),z=mix(q(n*1.7-1.7),q(n*1.7),a),d=u>.42&&u<.62?0:1;return pose({h:[.01*wave(t,4.7),1.2],b:[.07,.03*wave(t,6)],r:[.05*wave(t,5.3),.25+.03*wave(t,3.1)],m0:[.4,1.34+br(t),-.17],m1:[.4+.1*x,1.44+.05*d+.05*x,-.02+.14*z]})},
  // Un objet entre les deux mains : le prendre, le porter, le recevoir, l'enfiler.
  prend:t=>pose({h:[-.06,.98],b:[.5,0],r:[0,.2],m0:[.5,.86,-.16],m1:[.5,.86,.16],p0:[.1,.119,-.17],p1:[-.12,.119,.17]}),
  porte_sac:t=>pose({h:[0,1.2],b:[.02,.03*wave(t,4)],r:[0,.06],m0:[.42,1.2+br(t),-.18],m1:[.42,1.2+br(t),.18]}),
  recoit:t=>pose({h:[.05,1.19],b:[.1,0],r:[0,.02],m0:[.56,1.24+br(t),-.17],m1:[.56,1.24+br(t),.17],p0:[.14,.119,-.15],p1:[-.08,.119,.15]}),
  endosse:t=>pose({h:[0,1.18+.03*wave(t,.6)],b:[.1,.25*wave(t,.9)],r:[.1,.1],m0:[.16,1.42+.04*wave(t,.6),-.3],m1:[.16,1.42+.04*wave(t,.6,.5),.3]}),
  telephone:t=>pose({h:[.02*wave(t,3),1.2],b:[.05,.1*wave(t,4)],r:[.12*wave(t,5),.08],m1:[.1,1.97,.42],m0:[.3+.08*wave(t,1.3),1.25+.08*wave(t,.9),-.32]}),
  assis:t=>pose({h:[-.18,.62],b:[.04,.03*wave(t,5)],r:[.1*wave(t,7),.03],m0:[.24,.86,-.2],m1:[.24,.86,.2],p0:[.36,.119,-.15],p1:[.36,.119,.15]}),
  assis_mange:t=>{const k=ease(up(wave(t,1.1)));return pose({h:[-.18,.62],b:[.14+.05*k,0],r:[0,.16-.08*k],m0:[.46,.92,-.15],m1:[.46-.2*k,.98+.36*k,.12-.05*k],p0:[.3,.119,-.15],p1:[.3,.119,.15]})},
  assis_paume:t=>pose({h:[-.18,.62],b:[.14,0],r:[0,.24+.02*wave(t,4)],m0:[.24,.86,-.2],m1:[.46,1.14+.01*wave(t,3),.1],p0:[.36,.119,-.15],p1:[.36,.119,.15]}),
  assis_parle:t=>pose({h:[-.18,.62],b:[.08+.03*wave(t,1.7),.1*wave(t,2.3)],r:[.14*wave(t,2.1),.03],m0:[.46+.08*wave(t,1.3),1.08+.12*wave(t,1.3),-.46],m1:[.44+.08*wave(t,1.6,.4),1.02+.12*wave(t,1.6,.4),.46],p0:[.36,.119,-.15],p1:[.36,.119,.15]}),
  // Le repas dans les mains (sac.tenir) : la boîte à gauche, les baguettes à droite. bol : on parle, elle attend ; offre : on tend la boîte à son voisin de droite.
  assis_bol:t=>pose({h:[-.18,.62],b:[.06,.05*wave(t,4)],r:[.1*wave(t,5.1),.04],m0:[.3,.86+br(t),-.2],m1:[.3,.96+.03*wave(t,1.7),.3],p0:[.36,.119,-.15],p1:[.36,.119,.15]}),
  assis_baguettes:t=>{const k=ease(up(wave(t,.95)));return pose({h:[-.18,.62],b:[.07+.03*k,.02],r:[-.04,.16-.1*k],m0:[.3,.88+br(t),-.2],m1:[.24+.08*k,1.12+.16*k,.26+.24*k],p0:[.36,.119,-.15],p1:[.36,.119,.15]})},
  assis_leve:t=>pose({h:[-.18,.64],b:[-.02,.06*wave(t,.7)],r:[.03*wave(t,.7),-.1],m0:[.24,.86,-.2],m1:[.26,1.72+.05*wave(t,.5),.42],p0:[.36,.119,-.15],p1:[.36,.119,.15]}),
  // À genoux, une main au sol, l'autre qui frotte en rond.
  frotte:t=>pose({h:[-.12,.62],b:[.72,.06*wave(t,.8)],r:[0,.1],m0:[.5,.16,-.26],m1:[.66+.09*cos(t*7.8),.17,.16+.11*sin(t*7.8)],p0:[-.42,.16,-.14],p1:[-.42,.16,.14],o:[-.9,-.9]}),
  assis_offre:t=>pose({h:[-.18,.62],b:[.1,-.4],r:[-.25,.02],m0:[.5,.95+.015*wave(t,1.5),.2],m1:[.2,.9,.34],p0:[.36,.119,-.15],p1:[.36,.119,.15]}),
  assis_sol:t=>pose({h:[-.05,.3],b:[.06,.04*wave(t,4)],r:[.1*wave(t,6),0],m0:[.32,.55,-.3],m1:[.32,.55,.3],p0:[.42,.14,.12],p1:[.42,.14,-.12]}),
  sol_tient:t=>pose({h:[-.05,.3],b:[.06,.04*wave(t,4)],r:[.1*wave(t,6),0],m0:[.32,.55,-.3],m1:[.36,.74+.02*wave(t,2),.26],p0:[.42,.14,.12],p1:[.42,.14,-.12]}),
  sol_lit:t=>pose({h:[-.05,.3],b:[.1,.03*wave(t,4)],r:[0,.3],m0:[.36,.8+br(t),-.14],m1:[.36,.8+br(t),.14],p0:[.42,.14,.12],p1:[.42,.14,-.12]}),
  sol_baguettes:t=>{const k=ease(up(wave(t,.95)));return pose({h:[-.05,.3],b:[.07+.03*k,.02],r:[-.02,.14-.08*k],m0:[.34,.66+br(t),-.2],m1:[.3+.06*k,.86+.14*k,.26+.2*k],p0:[.42,.14,.12],p1:[.42,.14,-.12]})},
  sol_croque:t=>{const k=ease(up(wave(t,.95)));return pose({h:[-.05,.3],b:[.06+.04*k,.02],r:[.02,.1-.05*k],m0:[.32,.55,-.3],m1:[.36,.72+.31*k,.24-.06*k],p0:[.42,.14,.12],p1:[.42,.14,-.12]})},
  lit:t=>pose({h:[-.18,.62],b:[.16,.02],r:[.02*wave(t,5),.38],m0:[.34,1.12,-.13],m1:[.34,1.12,.13],p0:[.36,.119,-.15],p1:[.36,.119,.15]}),
  genou:t=>pose({h:[-.02,.68],b:[.22,.05],r:[0,.3],m0:[.42,.52+.03*wave(t,.8),-.12],m1:[.4,.5+.03*wave(t,.8,.5),.14],p0:[.34,.119,-.14],p1:[-.56,.16,.14],o:[0,-.9]}),
  poings:t=>pose({h:[.02,1.13],b:[.16,.06],r:[0,.05],m0:[.14,.99+br(t),-.4],m1:[.14,.99+br(t),.4],p0:[.14,.119,-.2],p1:[-.14,.119,.2]}),
  garde:t=>pose({h:[0,1.06+.02*wave(t,1.1)],b:[.14,-.5],r:[.2,.02],m0:[.52,1.62+.02*wave(t,1.1),-.12],m1:[.3,1.46+.02*wave(t,1.1),.22],p0:[.34,.119,-.18],p1:[-.34,.119,.2]}),
  victoire:t=>pose({h:[0,1.2],b:[-.06,.1],r:[-.05,-.1],m1:[.08,2.48+.03*wave(t,.6),.56],m0:[.13,1.27,-.33],p0:[.06,.119,-.2],p1:[-.04,.119,.2]}),
  applaudit:t=>{const d=.05+.2*abs(wave(t,.56));return pose({h:[0,1.2],b:[.03,.04*wave(t,3)],r:[0,-.04],m0:[.5,1.5,-d],m1:[.5,1.5,d]})},
  triste:t=>pose({h:[-.02,1.18],b:[.16,0],r:[.05*wave(t,6),.3],m0:[.12,.93,-.36],m1:[.12,.93,.36]}),
  essouffle:t=>pose({h:[-.12,1.03],b:[.6+.05*wave(t,.8),0],r:[0,.05],m0:[.28,.78,-.27],m1:[.28,.78,.27],p0:[.1,.119,-.18],p1:[-.06,.119,.18]}),
  dort:t=>pose({h:[0,1.2],b:[.0,0],r:[.18,.08+.01*wave(t,3)],m0:[.12,1.18,-.16],m1:[.12,1.06,.2]}),
  // Manger, boire, montrer ce qu'on a en main : la droite monte à la bouche, la mâchoire suit, le buste accompagne.
  mange:t=>{const k=ease(up(wave(t,.95)));return pose({h:[0,1.2],b:[.03+.03*k,.04],r:[.02,.1-.05*k],m0:[.2,1.12+br(t),-.24],m1:[.3-.05*k,1.5+.33*k,.12-.06*k]})},
  boit:t=>{const k=ease(min(1,max(0,t%2.2*2.4)));return pose({h:[0,1.2],b:[.02-.12*k,.03],r:[.02,.05-.34*k],m0:[.16,1.02,-.32],m1:[.27-.02*k,1.52+.4*k,.13-.05*k]})},
  // Le bol dans la main gauche, les baguettes vont du plat à la bouche.
  baguettes:t=>{const k=ease(up(wave(t,.95)));return pose({h:[0,1.2],b:[.05+.03*k,.02],r:[-.04,.14-.08*k],m0:[.36,1.3+br(t),-.2],m1:[.42+.08*k,1.7+.14*k,.26+.24*k]})},
  croque:t=>{const k=ease(up(wave(t,.95)));return pose({h:[0,1.2],b:[.03+.03*k,.04],r:[.02,.1-.05*k],m0:[.06,.95+br(t),-.4],m1:[.42+.07*k,1.5+.43*k,.18]})},
  gorgee:t=>{const k=ease(min(1,max(0,t%2.2*2.4)));return pose({h:[0,1.2],b:[.02-.1*k,.03],r:[.02,.05-.26*k],m0:[.1,.97,-.38],m1:[.44+.08*k,1.45+.56*k,.2-.1*k]})},
  // Ce qu'il vient de gagner : dans la main droite levée ; à deux mains pour ce qui est large.
  brandit:t=>pose({h:[.02,1.2],b:[-.02,-.12],r:[-.16,.04],m0:[.06,.95,-.41],m1:[.46,1.62+.02*wave(t,1.9),.42],p0:[.06,.119,-.18],p1:[-.04,.119,.18]}),
  presente:t=>pose({h:[.02,1.2],b:[.02,.03*wave(t,3)],r:[0,.16],m0:[.42,1.34+.02*wave(t,1.9),-.2],m1:[.42,1.34+.02*wave(t,1.9),.2],p0:[.06,.119,-.17],p1:[-.04,.119,.17]}),
  montre_objet:t=>pose({h:[0,1.2],b:[.02,.03*wave(t,3)],r:[0,.2],m0:[.4,1.36+.03*wave(t,1.9),-.13],m1:[.4,1.38+.03*wave(t,1.9),.13]}),
  // À bout de forces : le souffle court, un genou qui cède, puis les deux.
  epuise:t=>pose({h:[-.02+.02*wave(t,1.3),1.1+.02*wave(t,.9)],b:[.34+.04*wave(t,.9),.06*wave(t,1.6)],r:[.05*wave(t,2.1),.34],m0:[.2,.94+.02*wave(t,.9),-.2],m1:[.14,.86,.34],p0:[.1,.119,-.17],p1:[-.1,.119,.18]}),
  genoux:t=>pose({h:[-.05,.66],b:[.46+.03*wave(t,.9),0],r:[0,.42],m0:[.34,.5+.02*wave(t,.9),-.2],m1:[.34,.5+.02*wave(t,.9,.1),.2],p0:[-.5,.16,-.13],p1:[-.5,.16,.13],o:[-.9,-.9]}),
  porte:t=>pose({h:[0,1.18],b:[-.12,.04*wave(t,2)],r:[0,-.02],m0:[.42,1.24,-.3],m1:[.42,1.24,.3],p0:[.1,.119,-.2],p1:[-.06,.119,.2]}),
  // Vie de la ville : boucles régulières, faites pour être observées.
  jongle:t=>pose({h:[0,1.2],b:[.02,.05*wave(t,.8)],r:[0,-.12],m0:[.38,1.32+.18*wave(t,.8),-.24],m1:[.38,1.32+.18*wave(t,.8,.5),.24]}),
  levite:t=>pose({h:[0,1.19],b:[-.02,0],r:[0,-.16],m0:[.1,.97,-.41],m1:[.46,1.34+.05*wave(t,1.8),.66]}),
  peint:t=>pose({h:[0,1.2],b:[.05,.12*wave(t,2.2)],r:[.05*wave(t,2.2),0],m0:[.3,1.24,-.26],m1:[.66,1.6+.17*wave(t,1.1),.05+.17*wave(t,2.2)]}),
  jardine:t=>pose({h:[-.06,.72],b:[.4,.06*wave(t,1.6)],r:[0,.2],m0:[.54,.46+.05*wave(t,.9),-.2],m1:[.56,.46+.05*wave(t,.9,.5),.2],p0:[.32,.119,-.18],p1:[-.34,.16,.18],o:[0,-.9]}),
  arrose:t=>pose({h:[0,1.16],b:[.2,.2*wave(t,3)],r:[0,.2],m0:[.5,1.1,-.1],m1:[.56,1.14,.14]}),
  danse:t=>{const a=TAU*t/3.2,s=sin(a),c=cos(a),k=up(sin(a*2));return pose({h:[.1*c,1.17+.04*c],b:[.12*s,.7*s],r:[.3*c,-.1],m0:[.36*c,1.9+.4*s,-.82],m1:[-.36*c,1.9-.4*s,.82],p0:[.12*s,.119,-.14],p1:[-.1+.6*k,.119+.62*k,.2+.26*k],o:[0,-.4*k]})},
  katas:t=>{const u=t%3.2/3.2,a=ease(up(sin(TAU*u))),b=ease(up(-sin(TAU*u)));return pose({h:[.12*(a-b),1.02],b:[.1,-.6*a+.6*b],r:[.2*a-.2*b,0],m0:[mix(.24,.95,a),mix(1.25,1.6,a),-.16],m1:[mix(.24,.95,b),mix(1.25,1.6,b),.16],p0:[.32,.119,-.24],p1:[-.34,.119,.24]})},
  tir:t=>{const u=t%2.6/2.6,k=u<.35?-ease(u/.35):u<.5?mix(-1,1,(u-.35)/.15):mix(1,0,ease((u-.5)/.5));return pose({h:[.04,1.16],b:[-.05+.12*k,.3*k],r:[0,.1],m0:[-.1*k,1.4,-.62],m1:[.1*k,1.15,.6],p0:[.02,.119,-.16],p1:[.75*k,.16+.35*abs(k),.12],o:[0,-.3*k]})},
  dribble:t=>pose({h:[0,1.02+.03*wave(t,.55)],b:[.2,-.2],r:[.1,.02],m0:[.36,1.3,-.38],m1:[.42,1.02+.14*wave(t,.55),.32],p0:[.26,.119,-.22],p1:[-.24,.119,.22]}),
  nage:t=>pose({h:[0,1.1],b:[.9,.4*wave(t,1.1)],r:[0,-.3],m0:[.6*wave(t,1.1),1.4+.7*wave(t,1.1,.25),-.3],m1:[-.6*wave(t,1.1),1.4-.7*wave(t,1.1,.25),.3],p0:[-.5,.35+.1*wave(t,.4),-.1],p1:[-.5,.35-.1*wave(t,.4),.1]}),
  swing:t=>{const u=t%3/3,k=u<.45?-ease(u/.45):u<.6?mix(-1,1,(u-.45)/.15):mix(1,0,ease((u-.6)/.4));return pose({h:[0,1.12],b:[.18,1.1*k],r:[.2,.16],m0:[.45*cos(k*1.3),1.05+.7*abs(k),.9*k*.8-.05],m1:[.42*cos(k*1.3),1.08+.7*abs(k),.9*k*.8+.05],p0:[.0,.119,-.24],p1:[0,.119,.24]})},
  pompe:t=>pose({h:[0,.9+.16*wave(t,1.1)],b:[.1,0],r:[0,0],m0:[.5,1.4,-.2],m1:[.5,1.4,.2],p0:[.05,.119,-.22],p1:[-.05,.119,.22]}),
  ouvre:t=>pose({h:[0,1.2],b:[-.02,0],r:[0,-.05],m0:[.44,1.9+.25*wave(t,2.4),-.5],m1:[.44,1.9+.25*wave(t,2.4),.5]}),
  balaie:t=>pose({h:[.02,1.17],b:[.14,.3*wave(t,1.3)],r:[0,.15],m0:[.36,1.32,-.05+.12*wave(t,1.3)],m1:[.44,1.02,.12+.2*wave(t,1.3)]}),
  velo:t=>{const a=TAU*t/.9;return pose({h:[-.1,1.02],b:[.42,0],r:[0,-.12],m0:[.62,1.2,-.24],m1:[.62,1.2,.24],p0:[.12+.17*cos(a),.36+.17*sin(a),-.12],p1:[.12-.17*cos(a),.36-.17*sin(a),.12]})},
  scanne:t=>pose({h:[0,1.18],b:[.06,.1],r:[0,.12],m0:[.1,.96,-.41],m1:[.56,1.45+.02*wave(t,.4),.08+.06*wave(t,1.7)]}),
  tire:t=>pose({h:[-.1,1.02],b:[-.25,.2],r:[0,0],m0:[.5,1.28+.03*wave(t,.3),-.12],m1:[.5,1.24+.03*wave(t,.3),.14],p0:[.32,.119,-.2],p1:[-.34,.119,.2]}),
  resiste:t=>pose({h:[.12,1.02],b:[.1+.12*wave(t,.5),.4*wave(t,.42)],r:[.4*wave(t,.6),0],m0:[-.3,1.3+.08*wave(t,.3),-.42],m1:[-.3,1.3+.08*wave(t,.35),.42],p0:[.3,.119,-.16],p1:[-.05,.119+.1*up(wave(t,.4)),.2]}),
  dos:t=>pose({h:[0,1.2],b:[0,0],r:[.1*wave(t,6),0],m0:[-.24,1.12,-.08],m1:[-.24,1.12,.08],p0:[.04,.119,-.2],p1:[-.02,.119,.2]}),
  couche:t=>pose({h:[0,1.21],b:[0,0],r:[0,.05],m0:[.12,1.1,-.28],m1:[.05,.95,.42]}),
  tele:t=>pose({h:[-.18,.62],b:[.2,.0],r:[0,-.05],m0:[.34,1.06,-.12],m1:[.34,1.06,.12],p0:[.36,.119,-.15],p1:[.36,.119,.15]}),
  // Ses propres mains, vues de ses propres yeux.
  paumes:t=>pose({h:[0,1.2],b:[.04,0],r:[.1*wave(t,5),.2],m0:[.6,1.6+.02*wave(t,1.4),-.2],m1:[.6,1.57+.02*wave(t,1.5),.21]}),
  ajuste:t=>pose({h:[0,1.2],b:[.12,0],r:[0,.05],m0:[.7,1.62+.02*wave(t,.9),-.24],m1:[.7,1.64+.02*wave(t,.8),.24]}),
  tape:t=>pose({h:[0,1.18],b:[.14,.1],r:[0,.2],m1:[.52,1.3+.14*Math.abs(wave(t,.42)),.06],m0:[.4,1.12,-.12]}),
  main_visage:t=>pose({h:[0,1.18],b:[.16,0],r:[0,.3],m1:[.44,2.14,.34],e:1})
 };
 // Une même intention, le corps de chacun : ce que l'on fait de ses mains quand on n'y pense pas. Clé : geste@personne.
 Object.assign(G,{
  // Kanda : penché vers les gens, les doigts qui comptent les idées, les lunettes qui glissent.
  'attente@kanda':t=>{const u=t%7.5,k=u<1.6?ease(min(1,u*3,(1.6-u)*3)):0;return pose({h:[.015*wave(t,4.6),1.19],b:[.09,.05*wave(t,6)],r:[.1*wave(t,8),.04-.05*k],m0:[.1,.96+br(t),-.38],m1:[mix(.1,.3,k),mix(.97,1.93,k),mix(.38,.36,k)]})},
  'parle@kanda':t=>pose({h:[.02*wave(t,2.7),1.19],b:[.12,.1*wave(t,3.7)],r:[.06*wave(t,2.3),.03*wave(t,1.4)],m0:[.12,.98,-.37],m1:[.4+.06*wave(t,1.1),1.46+.07*wave(t,.75),.36+.08*wave(t,1.9)]}),
  'explique@kanda':t=>pose({h:[.02*wave(t,2.4),1.18],b:[.13,.09*wave(t,2.9)],r:[.08*wave(t,3.3),.05*wave(t,1.5)],m0:[.38,1.28+.04*wave(t,1.5),-.2],m1:[.46+.12*wave(t,1.7),1.5+.12*wave(t,1.7,.25),.4]}),
  // Sa main levée reste loin de la tête : ses bras sont courts et sa coiffure large.
  'enthousiaste@kanda':t=>pose({h:[.05,1.2+.04*abs(wave(t,.8))],b:[.14,.12*wave(t,1.6)],r:[0,-.08],m0:[.4,1.45+.12*wave(t,.8),-.36],m1:[.36,1.55+.07*wave(t,.8,.2),.62],p0:[.1,.119,-.15],p1:[-.1,.17,.15],o:[0,-.3]}),
  'salut@kanda':t=>pose({h:[0,1.2],b:[0,.1],r:[-.06,.05*wave(t,.9)],m1:[.24,2.02,.68+.1*wave(t,.52)]}),
  'joie@kanda':t=>{const j=up(wave(t,.7));return pose({h:[0,1.16+.2*j],b:[-.06,0],r:[0,-.14],m0:[.2,2.1,-.7],m1:[.2,2.1,.7],p0:[.05,.119+.2*j,-.18],p1:[-.05,.119+.24*j,.18],o:[-.5*j,-.5*j]})},
  'pense@kanda':t=>pose({h:[-.02,1.2],b:[-.03,.12],r:[.2*wave(t,7),-.1],m0:[.24,1.32,.12],m1:[.36,1.7+.02*wave(t,.6),.1]}),
  'main_visage@kanda':t=>pose({h:[0,1.18],b:[.16,0],r:[.1,.3],m1:[.42,1.78,.2]}),
  // À genoux, il lève sa tablette devant lui et cherche au sol de l'autre main.
  'genou@kanda':t=>pose({h:[-.02,.68],b:[.22,.05],r:[0,.3],m0:[.42,1.16,-.26],m1:[.56,.46+.05*wave(t,.8,.5),.34],p0:[.34,.119,-.14],p1:[-.56,.16,.14],o:[0,-.9]}),
  'telephone@kanda':t=>pose({h:[.02*wave(t,3),1.2],b:[.05,.1*wave(t,4)],r:[.12*wave(t,5),.08],m1:[.14,1.95,.4],m0:[.3+.08*wave(t,1.3),1.25+.08*wave(t,.9),-.32]}),
  'nuque@kanda':t=>pose({h:[0,1.2],b:[-.05,-.1],r:[.12,.06],m1:[-.2,1.94+.03*wave(t,.6),.3],m0:[.08,.95,-.41],e:1}),
  'ouvre@kanda':t=>pose({h:[0,1.2],b:[-.02,0],r:[0,-.05],m0:[.42,1.72+.14*wave(t,2.4),-.5],m1:[.42,1.72+.14*wave(t,2.4),.5]}),
  'tape@kanda':t=>pose({h:[0,1.18],b:[.14,.1],r:[0,.2],m1:[.52,1.5+.12*abs(wave(t,.42)),.3],m0:[.4,1.12,-.12]}),
  'ajuste@kanda':t=>pose({h:[0,1.2],b:[.12,0],r:[0,.12],m0:[.62,1.32+.02*wave(t,.9),-.22],m1:[.6,1.36+.03*wave(t,.8),.3]}),
  'donne@kanda':t=>pose({h:[.04,1.19],b:[.12,0],r:[0,.12],m0:[.62,1.34,-.13],m1:[.6,1.38,.34],p0:[.12,.119,-.14],p1:[-.06,.119,.15]}),
  // La gauche tient la tablette : il tend l'oreille droite.
  'ecoute@kanda':t=>pose({h:[.02,1.19],b:[.1,-.35],r:[-.5,.06],m0:[.08,.96,-.4],m1:[-.05,1.93,.5]}),
  // Maman : les mains se rejoignent sur le tablier, elle se penche pour être à ta hauteur.
  'attente@maman':t=>pose({h:[.012*wave(t,5),1.2],b:[.04,.05*wave(t,6.4)],r:[.06*wave(t,7.7),.03],m0:[.27,1.1+br(t),-.13],m1:[.27,1.12+br(t),.13]}),
  'parle@maman':t=>pose({h:[.01*wave(t,3.4),1.19],b:[.1,.05*wave(t,4.1)],r:[.05*wave(t,3.2),.03*wave(t,1.8)],m0:[.25,1.14,-.14],m1:[.42+.05*wave(t,1.7),1.24+.08*wave(t,1.4),.2]}),
  'explique@maman':t=>pose({h:[-.04,1.15],b:[.24,.05*wave(t,3)],r:[.04*wave(t,2.6),-.02],m0:[.13,1.2,-.33],m1:[.42+.03*wave(t,.9),1.52+.07*wave(t,.9),.14]}),
  'enthousiaste@maman':t=>pose({h:[0,1.19+.035*abs(wave(t,.8))],b:[.04,.07*wave(t,1.6)],r:[.08*wave(t,1.6),-.03],m0:[.3,1.55+.03*wave(t,.8),-.13],m1:[.3,1.57+.03*wave(t,.8),.13]}),
  'rit@maman':t=>pose({h:[-.02,1.18+.02*abs(wave(t,.34))],b:[-.06+.04*wave(t,.34),.1],r:[.1,.06],m0:[.25,1.2,-.14],m1:[.36,1.84,.1]}),
  // Ren ne tient pas en place ; Fiona tient la bretelle de son sac ; Kai garde les siennes dans ses poches.
  'attente@ren':t=>pose({h:[.05*wave(t,1.5),1.17+.02*abs(wave(t,.75))],b:[.05,.12*wave(t,1.5)],r:[.12*wave(t,4),-.02],m0:[.16,1.06+.05*wave(t,.75),-.37],m1:[.16,1.06+.05*wave(t,.75,.5),.37],p0:[.06,.119+.03*up(wave(t,1.5)),-.19],p1:[-.04,.119+.03*up(-wave(t,1.5)),.19]}),
  'parle@ren':t=>pose({h:[.03*wave(t,1.4),1.17],b:[.06,.16*wave(t,1.7)],r:[.06*wave(t,2),-.03],m0:[.13,1.27,-.33],m1:[.3+.1*wave(t,1.2),1.55+.1*wave(t,.8),.1+.18*wave(t,1.2)],p0:[.06,.119,-.2],p1:[-.05,.119,.2]}),
  'enthousiaste@ren':t=>{const j=up(wave(t,.6));return pose({h:[.03,1.12+.12*j],b:[.05,.2],r:[-.1,-.08],m0:[.16,1.3,-.36],m1:[.34-.04*j,1.5+.68*j,.4+.32*j],p0:[.14,.119+.1*j,-.18],p1:[-.12,.119+.1*j,.18],o:[-.3*j,-.3*j]})},
  'attente@mei':t=>pose({h:[0,1.2],b:[.01,.06*wave(t,6)],r:[.14*wave(t,8),.03],m0:[.15,1.49+br(t),-.38],m1:[.07,.98+br(t),.36],p0:[.04,.119,-.17],p1:[-.02,.119,.17]}),
  'parle@mei':t=>pose({h:[0,1.2],b:[.05,.05*wave(t,4)],r:[.07*wave(t,3.4),.04*wave(t,2.1)],m0:[.15,1.49,-.38],m1:[.3,1.36+.05*wave(t,1.3),.56+.06*wave(t,2.2)],p0:[.04,.119,-.17],p1:[-.02,.119,.17]}),
  'enthousiaste@mei':t=>pose({h:[0,1.19+.03*abs(wave(t,.7))],b:[.03,0],r:[0,-.06],m0:[.34,1.52,-.06-.09*up(wave(t,.35))],m1:[.34,1.52,.06+.09*up(wave(t,.35))],p0:[.04,.119,-.17],p1:[-.02,.119,.17]}),
  'attente@kai':t=>pose({h:[-.03,1.19],b:[-.05,.08+.03*wave(t,8)],r:[.12*wave(t,10),.05],m0:[.06,1.05+br(t),-.3],m1:[.06,1.05+br(t),.3],p0:[.1,.119,-.17],p1:[-.05,.119,.16]}),
  'parle@kai':t=>pose({h:[-.02,1.19],b:[-.02,.1*wave(t,5)],r:[.06*wave(t,4),.02],m0:[.06,1.05,-.3],m1:[.34+.03*wave(t,2),1.2+.06*wave(t,1.9),.3],p0:[.1,.119,-.17],p1:[-.05,.119,.16]})
 });
 // ── LES GESTES À REFAIRE. (jeux.mimer) Quatre par coach, d'après la planche d'Alexandre : haut, bas, gauche, droite, faits pour être lus de face. Gauche (z positif) et droite sont celles de l'image.
 // Le joueur prend la pose du coach : le geste s'appelle « haut@nael » pour les deux.
 {
  const pieds=(z,x=0)=>({p0:[x,.119,-z],p1:[x,.119,z]}),mains=(x,y,z)=>({m0:[x,y,-z],m1:[x,y,z]});
  const POSES={
   nael:[{h:[0,1.28],...mains(.06,2.62,.13),p0:[0,.2,-.1],p1:[0,.2,.1],o:[-.6,-.6]},{h:[-.1,.5],b:[.5,.1],k:.16,m0:[.1,.58,-.82],m1:[.4,.17,.36],...pieds(.6)},
    {h:[0,.72],b:[.06,-.6],k:.1,m0:[.32,1.02,.9],m1:[.1,1.27,1.1],...pieds(.66)},{h:[0,.68],b:[.06,.6],k:-.1,m0:[.1,1.23,-1.1],m1:[.32,.98,-.9],...pieds(.68)}],
   aya:[{h:[0,1.2],...mains(0,2.35,.74),...pieds(.1)},{h:[-.05,.42],b:[.35,0],k:.1,m0:[.4,.56,-.34],m1:[.42,.17,.3],p0:[.3,.119,-.32],p1:[-.4,.16,.24],o:[0,-.9]},
    {h:[0,.7],b:[.06,-.5],m0:[.42,.95,-.08],m1:[.1,1.27,1.1],p0:[0,.119,-.66],p1:[0,.119,.76]},{h:[0,.72],b:[.05,.1],k:.32,m0:[.2,1.02,-.6],m1:[.4,.95,.14],p0:[.06,.119,-1.1],p1:[0,.119,.24]}],
   teo:[{h:[0,1.2],...mains(0,2.36,.62),p0:[0,.119,-.05],p1:[.36,.74,.2],o:[0,-.3]},{h:[-.1,.42],b:[.55,0],k:.06,m0:[.1,.92,-.95],m1:[.42,.17,.05],...pieds(.42)},
    {h:[0,1.12],b:[-.02,-.2],k:-.26,m0:[.2,1.6,-.66],m1:[.36,1.35,.2],p0:[0,.119,-.1],p1:[.15,1.32,1.05]},{h:[0,.66],b:[.12,.5],k:-.22,m0:[.12,1.02,-1.1],m1:[.42,.88,.02],p0:[0,.119,-.7],p1:[0,.119,.72]}],
   malo:[{h:[0,1.18],...mains(.1,2.5,.2),...pieds(.32)},{h:[-.12,.46],b:[.65,0],r:[0,-.15],...mains(.45,.2,.42),...pieds(.56)},
    {h:[0,.78],b:[.05,-.2],k:.06,m0:[.45,.86,-.36],m1:[.24,1.5,.82],...pieds(.6)},{h:[0,.74],b:[.1,.6],k:-.16,m0:[.2,1.08,-1.05],m1:[.42,.86,-.72],...pieds(.64)}],
   yara:[{h:[0,1.2],...mains(0,2.35,.72),p0:[0,.119,-.04],p1:[.32,.7,.22],o:[0,-.3]},{h:[-.06,.36],b:[.45,0],m0:[.36,.42,-.42],m1:[.42,.17,.02],p0:[.05,.119,-.32],p1:[.05,.119,.32]},
    {h:[0,1.15],b:[-.02,-.1],k:-.34,m0:[.1,1,-.66],m1:[.26,1.72,.68],p0:[0,.119,-.06],p1:[.1,1.5,1.05]},{h:[0,.5],b:[.2,.3],k:-.24,m0:[.1,.98,-1.08],m1:[.12,.34,.8],p0:[.05,.119,-.95],p1:[0,.119,.5]}],
   lin:[{h:[0,1.19],m0:[.14,1.2,-.42],m1:[.02,2.75,.4],...pieds(.26)},{h:[-.04,.52],b:[.14,0],...mains(.34,.6,.56),...pieds(.66)},
    {h:[0,.66],b:[.05,-.35],k:.38,m0:[.3,.8,-.6],m1:[.36,1.2,.42],...pieds(.7),e:1},{h:[0,.68],b:[.05,.35],m0:[.12,1.24,-1.12],m1:[.42,.92,.2],...pieds(.68)}],
   arun:[{h:[0,1.2],...mains(.05,2.5,.36),p0:[0,.119,-.04],p1:[.36,.86,.2],o:[0,-.3]},{h:[-.2,.36],b:[.6,0],r:[0,-.1],...mains(.45,.17,.09),p0:[-.4,.16,-.24],p1:[.16,.119,.36],o:[-.9,0]},
    {h:[0,1.15],b:[-.02,-.2],k:-.3,m0:[.1,1.05,-.6],m1:[.3,1.75,.55],p0:[0,.119,-.06],p1:[.14,1.5,1]},{h:[0,.7],b:[.05,.4],m0:[.12,1.24,-1.12],m1:[.3,.86,.46],...pieds(.68)}],
   mako:[{h:[0,1.28],...mains(.02,2.9,.06),p0:[0,.2,-.06],p1:[0,.2,.06],o:[-.6,-.6]},{h:[-.2,.5],b:[.8,0],r:[0,-.35],...mains(.42,.17,.09),...pieds(.22,.08)},
    {h:[0,.5],b:[.45,-.2],k:.14,m0:[.42,.17,-.2],m1:[.1,.92,1.1],...pieds(.64)},{h:[0,.82],b:[.1,.5],k:-.14,m0:[.3,.76,-.98],m1:[.36,.78,-.86],p0:[0,.119,-.62],p1:[0,.119,.62]}],
   ewan:[{h:[0,1.2],...mains(.1,2.75,.08),...pieds(.16),c:[0,1,0],j:1},{h:[-.1,.36],b:[.5,0],m0:[.46,.2,.14],m1:[.46,.2,.3],...pieds(.36),c:[0,0,-1],j:1},
    {h:[0,.76],b:[.08,-.2],m0:[.42,.9,.02],m1:[.42,.9,.2],...pieds(.58),c:[0,.1,1],j:1},{h:[0,.68],b:[.05,.4],k:-.08,m0:[.16,1.15,-.9],m1:[.42,.92,.06],p0:[0,.119,-.66],p1:[0,.119,.8],c:[0,.02,-1]}],
   venus:[{h:[0,1.2],m0:[.12,1.22,-.42],m1:[.02,2.7,.38],...pieds(.18)},{h:[-.06,.36],b:[.2,0],...mains(.3,.4,.9),...pieds(.2)},
    {h:[0,.66],b:[.04,-.2],k:.05,m0:[.14,.84,-.8],m1:[.14,1.22,1.05],...pieds(.64)},{h:[0,1.12],b:[0,.15],k:.1,m0:[.08,1.62,-1.06],m1:[.12,1.18,.42],p0:[0,.119,-.44],p1:[0,.119,.24]}],
   alessia:[{h:[0,1.12],...mains(.1,2.75,.08),...pieds(.44),c:[0,1,0],j:1},{h:[-.1,.4],b:[.3,0],m0:[.62,.86,0],m1:[.6,1.03,.02],...pieds(.48),c:[0,-1,0],j:1},
    {h:[0,.66],b:[.06,-.3],m0:[.42,.98,.34],m1:[.42,.98,.06],p0:[0,.119,-.8],p1:[0,.119,.6],c:[0,0,1],j:1},{h:[0,.66],b:[.06,.3],m0:[.42,.98,-.34],m1:[.42,.98,-.06],p0:[0,.119,-.6],p1:[0,.119,.8],c:[0,0,-1],j:1}]
  };
  for(const id in POSES)['haut','bas','gauche','droite'].forEach((d,k)=>{const v=pose(POSES[id][k]);G[d+'@'+id]=()=>v.slice()});
 }

 // L'autre bras, pour ne pas refaire deux fois la même phrase.
 const miroir=v=>{const w=v.slice();w[3]=PI-v[3];w[4]=PI-v[4];for(let i=0;i<2;i++){const a=6+6*i,b=9+6*i;for(let j=0;j<3;j++){const s=j===2?-1:1;w[a+j]=s*v[b+j];w[b+j]=s*v[a+j]}}w[18]=v[19];w[19]=v[18];w[23]=-v[23];w[25]=-v[25];return w};
 const SYMETRIQUES=new Set(['parle','explique','nuque','pense','timide','hausse','ecoute','main_visage','rit','montre']);

 // ── LE RÉVEIL. Il se tourne sous la couette ; le montage le retrouve assis au bord du lit : les poses clés posent le poids quelque part (dos, mains, hanches, talons).
 // Couché, le bassin est l'origine et le matelas le sol : le moteur pose le corps dessus, quelle que soit sa carrure.
 const suite=(...K)=>u=>{let i=0;while(i<K.length-2&&u>K[i+1][0])i++;const [a,A]=K[i],[b,B]=K[i+1],k=ease(max(0,min(1,(u-a)/(b-a))));return A.map((v,n)=>mix(v,B[n],k))};
 const L0={h:[0,.1],b:[-1.5,0],r:[.3,.12],m0:[-.02,.12,-.34],m1:[-.06,.12,.34],p0:[1.14,.1,-.1],p1:[1.12,.1,.12],o:[1.1,1.1]};
 const reveil=suite([0,pose(L0)],[1,pose({...L0,r:[.62,.02],m1:[-.1,.14,.3]})]);
 // Assis au bord, puis debout : ici le sol est le sol, le bassin part de la hauteur du matelas (H, en unités du corps).
 const lever=H=>suite([0,pose({h:[-.2,H],b:[.02,0],r:[0,.2],m0:[-.24,H-.06,-.42],m1:[-.24,H-.06,.42],p0:[.34,.42,-.14],p1:[.36,.46,.14],o:[.3,.3]})],[1,pose({h:[-.2,H],b:[.08,0],r:[0,.32],m0:[-.22,H-.06,-.42],m1:[-.22,H-.06,.42],p0:[.3,.119,-.15],p1:[.34,.2,.15],o:[0,.3]})],[1.6,pose({h:[-.2,H],b:[.14,0],r:[0,.3],m0:[-.2,H-.06,-.42],m1:[-.2,H-.06,.42],p0:[.3,.119,-.15],p1:[.32,.119,.15]})],
  [2.6,pose({h:[.02,H+.03],b:[.62,0],r:[0,-.1],m0:[-.12,H,-.42],m1:[-.12,H,.42],p0:[.3,.119,-.15],p1:[.32,.119,.15]})],[3.6,pose({h:[.3,1.17],b:[.06,0],r:[0,.05],m0:[.36,1,-.4],m1:[.36,1,.4],p0:[.3,.119,-.15],p1:[.32,.119,.15]})]);
 // Où le regard d'une personne se porte : rotation de tête ajoutée, bornée comme un vrai cou.
 const turnTo=(v,a,b=0)=>{v[4]+=max(-1.05,min(1.05,a));v[5]+=max(-.35,min(.45,b))};
 return {G,gait,turnTo,pose,reveil,lever,miroir,SYMETRIQUES,names:Object.keys(G)};
})();
