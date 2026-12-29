'use strict';
// GESTES DE VOLLEY ET DE TENNIS À L'ÉCRAN. Chaque attitude est une pose dirigée (p.play, athletes.js) calculée d'après la partie : le geste en
// cours, le temps depuis le contact et l'endroit exact du ballon. Rien ici ne modifie la partie ; le ralenti repasse par les mêmes poses.
// Repère du gabarit (story/gestes.js) : +x devant, y depuis les pieds, z vers la caméra ; la main 1, côté caméra, tient la raquette.
const courtMoves=(()=>{
 const {sin,cos,PI,max,min,abs,hypot}=Math,{pose,G}=gestes,mix=(a,b,k)=>a+(b-a)*k,ease=k=>{k=clamp(k,0,1);return k*k*(3-2*k)},wave=(t,n=1,o=0)=>sin(2*PI*(t/n+o));
 const lerp=(A,B,k)=>A.map((v,i)=>mix(v,B[i],k)),TWIST=-.45; // le buste s'ouvre vers la caméra : la silhouette se lit
 const P=o=>pose({...o,b:[o.b?.[0]??.2,(o.b?.[1]??0)+TWIST]});
 // Une suite de poses clés [instant, pose].
 const film=(K,u)=>{let i=0;while(i<K.length-2&&u>K[i+1][0])i++;const [a,A]=K[i],[b,B]=K[i+1];return lerp(A,B,ease((u-a)/(b-a)))};
 const BASE={p0:[.36,.119,-.24],p1:[-.34,.119,.24]},AIR={p0:[-.12,.42,-.14],p1:[-.42,.56,.16],o:[-.5,-.9]};
 const LONG=.68; // de la main au centre du tamis
 // ── POSITIONS D'ATTENTE. Genoux fléchis, poids sur l'avant ; les appuis alternent sans glisser.
 const ready={
  volley:(t,low)=>P({h:[.02,1.05-.1*low+.018*wave(t,.62)],b:[.3+.1*low,.05*wave(t,2.3)],r:[.1,-.12],m0:[.52,1.12-.12*low+.02*wave(t,.62,.2),-.22],m1:[.5,1.1-.12*low+.02*wave(t,.62,.2),.24],...BASE}),
  tennis:(t,low)=>P({h:[.02,1.05-.08*low+.02*wave(t,.56)],b:[.26+.08*low,.09*wave(t,1.9)],r:[.1,-.05],m0:[.5,1.32+.02*wave(t,.56,.2),-.02],m1:[.42,1.14+.02*wave(t,.56,.2),.2],...BASE,c:[.42,.82,-.4]})};
 // Pas chassés : chaque pied reste posé où il est pendant l'appui, puis se replace d'un pas rapide.
 function shuffle(v,p,z){
  const dir=Math.sign(p.vx*p.face)||1,L=.62,u=((p.x*p.face*dir/L/z)%1+1)%1,put=(i,o)=>{const k=(u+o)%1,on=.62,a=k<on?.5-k/on:-.5+ease((k-on)/(1-on)),up=k<on?0:sin(PI*(k-on)/(1-on));v[12+3*i]+=dir*a*L*on;v[13+3*i]+=.13*up};
  put(0,0);put(1,.5);v[1]-=.03;return v;
 }
 // ── FRAPPES. W armé, C contact, F accompagnement. m0/m1 : la main vise le ballon ('ball') avec un décalage ; c : direction du manche au tamis.
 const D=(x,y,z)=>({ball:[x,y,z]});
 const volley={
  bump:{W:{h:[-.04,.94],b:[.42,0],r:[0,-.2],m0:[.5,.86,-.05],m1:[.5,.86,.07],p0:[.42,.119,-.24],p1:[-.34,.119,.24]},C:{h:[.06,1.02],b:[.3,0],r:[0,-.2],m0:D(-.12,-.5,-.12),m1:D(-.12,-.5,.0),p0:[.42,.119,-.24],p1:[-.36,.119,.24]},F:{h:[.08,1.14],b:[.12,0],r:[0,-.3],m0:[.74,1.55,-.05],m1:[.74,1.55,.07],p0:[.4,.119,-.24],p1:[-.34,.16,.24],o:[0,-.5]}},
  drive:{W:{h:[-.1,1.02],b:[-.12,-.55],r:[.35,-.1],m0:[.55,1.8,-.3],m1:[-.35,1.85,.52],p0:[.42,.119,-.22],p1:[-.4,.119,.24]},C:{h:[.1,1.12],b:[.2,.35],r:[-.1,-.1],m0:[-.05,1.2,-.42],m1:D(-.5,.05,.02),p0:[.45,.119,-.22],p1:[-.42,.17,.24],o:[0,-.6]},F:{h:[.18,1.06],b:[.48,.6],r:[-.25,-.2],m0:[-.25,1.15,-.45],m1:[.55,.95,-.2],p0:[.5,.119,-.22],p1:[-.36,.22,.24],o:[0,-.8]}},
  set:{W:{h:[0,.98],b:[.02,0],r:[0,-.35],m0:[.24,1.93,-.2],m1:[.24,1.93,.24],...BASE},C:{h:[.03,1.14],b:[-.02,0],r:[0,-.45],m0:D(-.12,-.46,-.24),m1:D(-.12,-.46,.12),...BASE},F:{h:[.05,1.24],b:[-.03,0],r:[0,-.45],m0:[.34,2.55,-.24],m1:[.34,2.55,.26],p0:[.22,.19,-.18],p1:[-.2,.19,.18],o:[-.6,-.6]}},
  sky:{W:{h:[-.06,.8],b:[.5,0],r:[0,-.25],m0:[.2,.55,-.22],m1:[.2,.55,.26],p0:[.4,.119,-.28],p1:[-.38,.119,.28]},C:{h:[.04,1.1],b:[.1,0],r:[0,-.45],m0:D(-.08,-.5,-.12),m1:D(-.08,-.5,.02),p0:[.4,.119,-.26],p1:[-.36,.119,.26]},F:{h:[.05,1.26],b:[-.16,0],r:[0,-.5],m0:[.3,2.45,-.12],m1:[.3,2.45,.14],p0:[.2,.2,-.2],p1:[-.2,.2,.2],o:[-.7,-.7]}},
  spike:{W:{h:[-.06,1.2],b:[-.38,-.6],r:[.4,-.15],m0:[.5,2.35,-.28],m1:[-.42,2.05,.5],p0:[-.35,.52,-.16],p1:[-.62,.8,.18],o:[-.8,-1.2]},C:{h:[.04,1.2],b:[.18,.4],r:[-.1,-.1],m0:[.1,1.35,-.4],m1:D(-.3,.42,.02),p0:[-.05,.3,-.14],p1:[-.3,.45,.18],o:[-.5,-.8]},F:{h:[0,1.18],b:[.62,.75],r:[-.3,-.2],m0:[-.2,1.3,-.42],m1:[.42,.92,-.22],p0:[.25,.34,-.14],p1:[.02,.3,.18],o:[-.3,-.5]}},
  tip:{W:{h:[0,1.2],b:[-.05,-.3],r:[.2,-.2],m0:[.42,1.9,-.28],m1:[.1,2.1,.42],...AIR},C:{h:[.04,1.2],b:[.06,.2],r:[0,-.2],m0:[.3,1.6,-.35],m1:D(-.42,-.12,.02),...AIR},F:{h:[.04,1.2],b:[.16,.35],r:[0,-.1],m0:[.1,1.4,-.4],m1:[.8,2.05,.1],...AIR}},
  back:{W:{h:[0,1.2],b:[.25,.2],r:[.3,-.1],m0:[.4,1.6,-.4],m1:[.35,1.7,.35],...AIR},C:{h:[0,1.2],b:[-.35,-.3],r:[1.2,-.3],m0:[.3,1.9,-.4],m1:D(.42,.05,.02),...AIR},F:{h:[0,1.2],b:[-.5,-.5],r:[1.2,-.2],m0:[.4,1.8,-.4],m1:[-.7,1.75,.3],...AIR}},
  block:{W:{h:[.04,1.2],b:[.05,0],r:[0,-.15],m0:[.3,2.3,-.28],m1:[.3,2.3,.3],p0:[-.05,.3,-.14],p1:[-.15,.36,.16],o:[-.5,-.6]}}};
 Object.assign(volley,{lift:{...volley.set,W:{...volley.set.W,...AIR},C:{...volley.set.C,...AIR},F:{...volley.set.F,...AIR}}});
 const tennis={
  forehand:{W:{h:[-.08,1.02],b:[.12,-.75],r:[.55,0],m0:[.45,1.45,.1],m1:[-.5,1.35,.62],c:[-.55,.8,.2],p0:[.4,.119,-.24],p1:[-.42,.119,.24]},C:{h:[.1,1.04],b:[.22,.25],r:[0,0],m0:[.05,1.35,-.42],m1:D(-.12,.02,.1),c:[.86,.16,-.34],p0:[.48,.119,-.24],p1:[-.42,.17,.24],o:[0,-.6]},F:{h:[.16,1.08],b:[.2,.85],r:[-.4,0],m0:[-.15,1.35,-.45],m1:[.34,1.85,-.32],c:[-.45,.7,-.6],p0:[.46,.119,-.24],p1:[-.3,.22,.24],o:[0,-.8]}},
  backhand:{W:{h:[-.06,1],b:[.2,.95],r:[-.6,0],m0:[-.1,1.3,-.42],m1:[-.02,1.22,-.36],c:[-.72,.6,-.3],p0:[.34,.119,-.24],p1:[-.4,.119,.24]},C:{h:[.1,1.02],b:[.24,.1],r:[-.1,0],m0:[-.3,1.25,-.45],m1:D(-.12,.02,.02),c:[.9,.05,-.2],p0:[.42,.119,-.24],p1:[-.4,.119,.24]},F:{h:[.12,1.06],b:[.1,-.45],r:[.2,0],m0:[-.45,1.3,-.4],m1:[.62,1.75,.5],c:[.25,.92,.3],p0:[.44,.119,-.24],p1:[-.36,.16,.24],o:[0,-.5]}},
  lob:{W:{h:[-.06,.86],b:[.42,-.5],r:[.3,-.1],m0:[.45,1.2,-.1],m1:[-.32,.72,.5],c:[-.55,-.4,.25],p0:[.44,.119,-.26],p1:[-.42,.119,.26]},C:{h:[.08,1],b:[.24,.1],r:[0,-.2],m0:[.2,1.4,-.4],m1:D(-.1,-.12,.08),c:[.88,.02,-.3],p0:[.46,.119,-.26],p1:[-.4,.119,.26]},F:{h:[.1,1.18],b:[-.12,.35],r:[-.1,-.45],m0:[.1,1.45,-.42],m1:[.42,2.3,-.02],c:[-.1,.98,-.15],p0:[.4,.119,-.24],p1:[-.32,.18,.24],o:[0,-.6]}},
  smash:{W:{h:[-.06,1.06],b:[-.3,-.6],r:[.4,-.35],m0:[.42,2.35,-.24],m1:[-.32,1.95,.5],c:[-.5,-.6,.25],p0:[.34,.119,-.22],p1:[-.4,.119,.22]},C:{h:[.06,1.2],b:[.06,.3],r:[0,-.25],m0:[.15,1.45,-.4],m1:D(-.2,.14,.06),c:[.42,.9,-.1],p0:[.36,.119,-.22],p1:[-.36,.2,.22],o:[0,-.7]},F:{h:[.14,1.1],b:[.52,.75],r:[-.3,-.15],m0:[-.1,1.25,-.42],m1:[.42,.95,-.3],c:[.2,-.9,-.35],p0:[.46,.119,-.22],p1:[-.28,.3,.22],o:[0,-.9]}},
  net:{W:{h:[0,1.06],b:[.14,-.3],r:[.2,0],m0:[.4,1.5,-.15],m1:[.08,1.6,.46],c:[.15,.95,.1],...BASE},C:{h:[.1,1.06],b:[.24,.1],r:[0,0],m0:[.05,1.4,-.4],m1:D(-.14,-.02,.06),c:[.62,.72,-.2],...BASE},F:{h:[.12,1.05],b:[.3,.25],r:[0,0],m0:[0,1.35,-.42],m1:[.74,1.35,.1],c:[.7,.55,-.3],...BASE}}};
 const inAir=K=>Object.fromEntries(Object.entries(K).map(([k,o])=>[k,{...o,h:[o.h[0]*.5,1.2],...AIR}]));
 const airborne={smash:{...inAir(tennis.smash),W:{...inAir(tennis.smash).W,p0:volley.spike.W.p0,p1:volley.spike.W.p1,o:volley.spike.W.o}},net:inAir(tennis.net),backhand:inAir(tennis.backhand),forehand:inAir(tennis.forehand)};
 const plan={
  volley:{jab:'bump',jab2:'bump',jab3:'bump',grab:'bump',down:'bump',dash:'bump',side:'drive',heavy:'drive',heavyD:'drive',up:'set',heavyU:'sky',air:'tip',airF:'spike',airD:'spike',airB:'back',airU:'lift'},
  tennis:{jab:'net',jab2:'net',jab3:'net',grab:'net',side:'forehand',dash:'forehand',heavy:'forehand',down:'backhand',heavyD:'backhand',up:'lob',heavyU:'lob',air:'net',airF:'forehand',airB:'backhand',airU:'smash',airD:'smash'}};
 // Le coup à jouer : au tennis, une balle haute se smashe ; sur place, le service part de la même pose.
 function strokeOf(m,p,by){
  const k=plan[m.kind][p.act.key];if(!k)return null;if(m.kind==='volley')return volley[k];
  return p.ground?tennis[(m.state==='serve'||by>2.25)&&k!=='lob'?'smash':k]:airborne[k]||tennis[k];
 }
 // ── PLONGEON (photo de référence) : corps à plat, bras tendus joints devant, tête relevée, une jambe droite, l'autre genou plié, pied en l'air.
 const dive={
  wind:P({h:[-.1,.8],b:[.72,.1],r:[0,-.35],m0:[-.25,.75,-.4],m1:[-.25,.75,.42],p0:[.3,.119,-.2],p1:[-.4,.15,.2],o:[0,-.8]}),
  fly:P({h:[0,.62],b:[1.38,.12],r:[.05,-.85],m0:[1.36,.72,-.08],m1:[1.36,.7,.12],p0:[-1.02,.62,-.13],p1:[-.86,.95,.16],o:[-1.3,-1.5]}),
  down:P({h:[0,.24],b:[1.5,.1],r:[.05,-.95],m0:[1.36,.2,-.1],m1:[1.36,.18,.14],p0:[-1.08,.2,-.13],p1:[-.62,.72,.16],o:[-1.4,-1.6]}),
  push:P({h:[-.1,.42],b:[1.12,.1],r:[0,-.6],m0:[.62,.15,-.26],m1:[.62,.15,.3],p0:[-.85,.16,-.14],p1:[-.5,.3,.16],o:[-1.1,-1]}),
  knee:P({h:[-.06,.72],b:[.66,0],r:[0,-.35],m0:[.46,.62,-.2],m1:[.4,.42,.34],p0:[.34,.119,-.2],p1:[-.46,.2,.2],o:[0,-1]})};
 // Sauvetage au tennis : grande fente, genou au ras du sol, raquette au bout du bras, l'autre bras en balancier.
 const lunge={
  wind:P({h:[-.06,.88],b:[.4,-.5],r:[.3,-.1],m0:[.4,1.2,-.3],m1:[-.35,1.05,.55],p0:[.4,.119,-.24],p1:[-.4,.119,.24],c:[-.6,.6,.2]}),
  fly:P({h:[.18,.66],b:[.72,.15],r:[0,-.35],m0:[-.55,1.35,-.5],m1:[1.05,.85,.2],p0:[.86,.119,-.2],p1:[-.92,.16,.2],o:[0,-1.1],c:[.95,.05,-.25]}),
  down:P({h:[.12,.6],b:[.62,.3],r:[-.1,-.35],m0:[-.6,1.25,-.5],m1:[.72,1.3,-.1],p0:[.84,.119,-.2],p1:[-.96,.14,.2],o:[.15,-1.1],c:[.2,.9,-.35]})};
 const oneHand=v=>{v=v.slice();v[6]=-.42;v[7]=v[1]+.12;v[8]=-.42;v.splice(20,3,.97,.12,-.18);return v};
 // ── SUPER SHOTS. u : 0 à 1, balle en main, puis F une fois partie. Chacun arme avec sa discipline ; la main droite suit la balle.
 const T0={p0:[.42,.119,-.26],p1:[-.42,.119,.26]};
 const supersPoses=[
  // Naël : il monte, la balle au bout du bras, puis le dunk.
  {K:[[0,P({h:[0,.86],b:[.4,-.2],r:[0,-.3],m0:[.3,.9,-.3],m1:[.3,.95,.3],...BASE})],[.45,P({h:[0,1.2],b:[-.22,-.4],r:[.2,-.45],m0:[.35,1.75,-.45],m1:[.1,2.6,.3],p0:[.32,.85,-.16],p1:[-.4,.5,.16],o:[-.5,-1.2]})],[1,P({h:[0,1.2],b:[-.42,-.6],r:[.3,-.45],m0:[.55,1.95,-.45],m1:[-.2,2.6,.32],p0:[.4,.95,-.18],p1:[-.55,.75,.16],o:[-.4,-1.4]})]],F:P({h:[0,1.2],b:[.72,.5],r:[-.2,-.3],m0:[-.3,1.6,-.5],m1:[.6,.75,-.05],p0:[-.1,.5,-.16],p1:[-.4,.6,.16],o:[-.6,-1]})},
  // Aya : la saisie, le demi-tour sous la balle, la projection par-dessus l'épaule.
  {K:[[0,P({h:[0,1.05],b:[.1,-.3],m0:[.6,1.8,-.2],m1:[.55,1.75,.25],...T0})],[.55,P({h:[-.05,.82],b:[.35,1.5],r:[-.6,-.1],m0:[.1,1.7,-.35],m1:[.15,1.8,.1],p0:[.3,.119,-.3],p1:[-.36,.119,.3]})],[1,P({h:[-.1,.78],b:[.5,2.3],r:[-1,0],m0:[-.25,1.75,-.2],m1:[-.2,1.85,.12],p0:[.3,.119,-.3],p1:[-.36,.119,.3]})]],F:P({h:[.12,1],b:[.75,.9],r:[-.4,-.1],m0:[.6,.95,-.35],m1:[.7,1.05,.05],p0:[.42,.119,-.3],p1:[-.36,.119,.3]})},
  // Téo : la reprise de volée retournée, pied au-dessus de la tête.
  {foot:true,K:[[0,P({h:[0,.92],b:[.3,-.3],m0:[.3,1.2,-.4],m1:[-.3,1.1,.45],...T0})],[.5,P({h:[-.1,1.2],b:[-.55,-.2],r:[0,.25],m0:[-.25,1.3,-.6],m1:[-.3,1.35,.6],p0:[.55,.85,-.14],p1:[-.25,.55,.16],o:[.1,-.6]})],[1,P({h:[-.12,1.25],b:[-1.15,-.1],r:[0,.6],m0:[-.6,.95,-.6],m1:[-.6,.95,.6],p0:[.45,1.05,-.14],p1:[.05,.75,.16],o:[.3,-.2]})]],F:P({h:[-.1,1.25],b:[-1.05,.3],r:[0,.6],m0:[-.6,1,-.6],m1:[-.5,1,.6],p0:[.1,.8,-.14],p1:[.72,1.85,.12],o:[.3,.9]})},
  // Malo : l'élan du golem, poing loin derrière, tout le poids d'un coup.
  {K:[[0,P({h:[0,.98],b:[.3,0],m0:[.5,1.3,-.35],m1:[.3,1.2,.4],...T0})],[.6,P({h:[-.24,.86],b:[-.1,-1.15],r:[.8,0],m0:[.7,1.55,-.25],m1:[-.75,1.5,.45],p0:[.55,.119,-.28],p1:[-.5,.119,.3]})],[1,P({h:[-.3,.84],b:[-.18,-1.4],r:[1,0],m0:[.75,1.6,-.2],m1:[-.85,1.7,.3],p0:[.6,.25,-.28],p1:[-.5,.119,.3],o:[.3,0]})]],F:P({h:[.3,.9],b:[.55,.75],r:[-.4,-.1],m0:[-.45,1.2,-.45],m1:[1.15,1.35,-.02],p0:[.7,.119,-.28],p1:[-.6,.119,.3],o:[0,-.5]})},
  // Yara : la roue de feu, frappe inversée.
  {spin:1,K:[[0,P({h:[0,.95],b:[.3,.3],m0:[.5,1.3,-.4],m1:[-.2,1.5,.5],...T0})],[.5,P({h:[0,1.15],b:[.5,0],m0:[.6,1.6,-.7],m1:[-.2,1.9,.7],p0:[.3,.3,-.2],p1:[-.7,.9,.2],o:[0,-.8]})],[1,P({h:[0,1.18],b:[.35,-.3],m0:[.4,1.7,-.7],m1:[.1,2.2,.6],p0:[.1,.4,-.2],p1:[-.6,1.1,.2],o:[0,-.6]})]],F:P({h:[0,1.15],b:[.2,.7],m0:[-.4,1.6,-.6],m1:[.85,1.75,.05],p0:[.1,.35,-.2],p1:[-.5,.7,.2],o:[0,-.6]})},
  // Lin : la posture du cavalier, l'énergie rentre aux hanches, un seul coup très court.
  {K:[[0,P({h:[0,1],b:[.05,-.3],m0:[.45,1.55,-.2],m1:[.4,1.4,.25],p0:[.45,.119,-.3],p1:[-.45,.119,.3]})],[.35,P({h:[-.02,.74],b:[0,-.7],r:[.6,0],m0:[.35,1.35,-.3],m1:[-.12,1,.38],p0:[.58,.119,-.32],p1:[-.56,.119,.32]})],[1,P({h:[-.06,.7],b:[-.03,-.9],r:[.8,0],m0:[.55,1.3,-.22],m1:[-.2,1,.36],p0:[.6,.119,-.32],p1:[-.56,.119,.32]})]],F:P({h:[.24,.72],b:[.06,.55],r:[-.4,0],m0:[-.35,1.05,-.4],m1:[1.02,1.4,.02],p0:[.8,.119,-.3],p1:[-.6,.119,.32]})},
  // Arun : coude, genou, garde haute ; puis la frappe qui compte.
  {arms:3,K:[[0,P({h:[0,1.08],b:[.1,-.3],m0:[.42,1.75,-.25],m1:[.3,1.7,.3],...BASE})],[.25,P({h:[.05,1.05],b:[.2,.7],r:[-.4,0],m0:[.1,1.6,-.4],m1:[.55,1.75,-.05],...T0})],[.5,P({h:[.05,1.15],b:[-.1,-.4],m0:[.5,1.9,-.3],m1:[.45,1.95,.3],p0:[.45,.95,-.12],p1:[-.12,.119,.18],o:[-.6,0]})],[1,P({h:[-.06,1.12],b:[-.3,-.8],r:[.5,-.2],m0:[.6,2.1,-.3],m1:[-.35,2.2,.42],...T0})]],F:P({h:[.14,1.02],b:[.6,.7],r:[-.3,-.1],m0:[-.2,1.3,-.45],m1:[.62,.95,-.15],p0:[.5,.119,-.24],p1:[-.4,.18,.24],o:[0,-.7]})},
  // Mako : le corps ondule comme une vague, les mains en étrave.
  {K:[[0,P({h:[0,.85],b:[.6,0],r:[0,-.4],m0:[.4,.8,-.12],m1:[.4,.8,.14],...T0})],[.5,P({h:[-.05,1.12],b:[-.25,0],r:[0,-.3],m0:[.4,1.9,-.14],m1:[.3,1.9,.2],...T0})],[1,P({h:[-.15,.95],b:[-.1,-.4],r:[.2,-.2],m0:[.35,1.35,-.15],m1:[.05,1.3,.35],...T0})]],F:P({h:[.25,.95],b:[.85,.2],r:[0,-.5],m0:[1.05,1.25,-.1],m1:[1.05,1.2,.12],p0:[.55,.119,-.24],p1:[-.6,.2,.24],o:[0,-.9]})},
  // Ewan : l'adresse, la montée complète, le swing.
  {K:[[0,P({h:[0,1.06],b:[.36,0],r:[0,.2],m0:[.5,.95,-.02],m1:[.5,.98,.12],p0:[.24,.119,-.24],p1:[-.24,.119,.24],c:[.5,-.86,0]})],[.7,P({h:[-.06,1.06],b:[.12,-1.2],r:[1,.15],m0:[-.35,1.85,.35],m1:[-.42,1.9,.45],p0:[.24,.119,-.24],p1:[-.24,.119,.24],c:[.3,.9,.2]})],[1,P({h:[-.08,1.06],b:[.1,-1.35],r:[1.1,.15],m0:[-.42,1.95,.35],m1:[-.5,2,.45],p0:[.24,.119,-.24],p1:[-.24,.119,.24],c:[.45,.85,.2]})]],F:P({h:[.1,1.14],b:[-.08,.95],r:[-.6,-.35],m0:[.25,2.05,-.42],m1:[.3,2.1,-.32],p0:[.24,.119,-.24],p1:[-.18,.22,.24],o:[0,-.9],c:[-.6,.6,-.4]})},
  // Venus : la balle présentée au miroir comme une cliente, un tour sur elle-même, puis la paume qui l'envoie.
  {spin:.5,K:[[0,P({h:[0,1.02],b:[.08,-.2],r:[0,-.1],m0:[.45,1.4,-.3],m1:[.4,1.7,.25],p0:[.26,.119,-.18],p1:[-.26,.119,.2]})],[.45,P({h:[-.04,1.12],b:[-.12,-.35],r:[.2,-.25],m0:[-.35,1.75,-.5],m1:[.35,2.2,.2],p0:[.2,.119,-.16],p1:[-.24,.14,.18],o:[0,-.4]})],[1,P({h:[-.08,1.14],b:[-.2,-.7],r:[.4,-.25],m0:[.62,1.5,-.4],m1:[-.3,2.05,.42],p0:[.36,.119,-.2],p1:[-.34,.2,.22],o:[0,-.8]})]],F:P({h:[.12,1.1],b:[.22,.5],r:[-.2,-.2],m0:[-.62,1.5,-.5],m1:[.98,1.72,.02],p0:[.46,.119,-.2],p1:[-.62,.36,.22],o:[0,-1.1]})},
  // Alessia : le pinceau trempé bas derrière elle, tout le corps ramassé, puis un grand trait vers le haut qui emporte la balle.
  {K:[[0,P({h:[0,1.04],b:[.16,-.2],r:[.1,0],m0:[.5,1.2,-.1],m1:[.4,1.05,.24],...T0,c:[.6,-.75,.1]})],[.55,P({h:[-.12,.86],b:[.3,-1],r:[.7,0],m0:[-.05,1,.3],m1:[-.5,.95,.5],p0:[.5,.119,-.28],p1:[-.46,.119,.28],c:[-.8,-.5,.2]})],[1,P({h:[-.18,.78],b:[.34,-1.25],r:[.9,0],m0:[-.2,.9,.36],m1:[-.66,.86,.5],p0:[.56,.119,-.28],p1:[-.48,.119,.28],c:[-.92,-.3,.2]})]],F:P({h:[.18,1.06],b:[.1,.6],r:[-.3,-.35],m0:[.5,1.75,-.4],m1:[.85,1.95,-.05],p0:[.5,.119,-.26],p1:[-.5,.2,.24],o:[0,-.8],c:[.6,.8,-.1]})}];
 // Ce qui reste d'une image à l'autre, pour l'inertie des membres : le dernier vecteur de chaque joueur et le point de contact.
 const seat=[{},{}];
 // Le corps va vers le ballon : bassin, fente et buste s'avancent jusqu'à ce que la main y arrive.
 function stretch(v,X,Y,H,free){
  const arm=.84*H;
  for(let i=0;i<4;i++){
   const sx=(v[0]+.56*sin(v[2]))*H,sy=(v[1]+.56*cos(v[2]))*H,dx=X-sx,dy=Y-sy,miss=hypot(dx,dy)-arm;if(miss<=.01)break;
   if(dx>.2)v[2]=min(free?1.5:1.05,v[2]+min(.2,miss*.45));else if(dx<-.2)v[2]=max(-.6,v[2]-min(.2,miss*.45));
   if(dy<-.2&&!free)v[1]=max(.68,v[1]-min(.16,miss*.5));else if(dy>.2)v[1]=min(1.3,v[1]+min(.1,miss*.4));
   if(!free){const push=clamp(dx*.12,-.1,.12);v[0]=clamp(v[0]+push,-.3,.42);v[12]=clamp(v[12]+push*1.2,-.2,.8)}
  }
 }
 function play(g,p,t,H){
  const m=g.match;if(!m?.camps)return null;
  const S=seat[p.i],racket=m.kind==='tennis',b=m.ball,a=p.act,z=modOf(p,'size'),L=LONG*H,base={racket,court:true};
  const bx=(b.x-p.x)*p.face/z,by=(b.y-p.y)/z,r=sports[m.kind].radius/z,side=courtSide(p);
  // Ce que le moteur ne dirige pas ici : coups reçus, chutes, techniques de discipline, vol libre et vraie course.
  let v=null,vise=[0,0],sharp=.34,extra=null;const contact=b.player===p.i&&b.hitAt<=g.clock?g.clock-b.hitAt:999;
  if(p.stun||p.down||p.held||p.hold||p.ledge||p.tumble||p.reborn){S.v=null;return base}
  const aim=(o,k,B)=>{ // une pose clé dont une main vise le ballon
   const q=P({...o,m0:o.m0.ball?[.4,1.4,-.2]:o.m0,m1:o.m1.ball?[.4,1.4,.2]:o.m1}),c=o.c||[.86,.1,-.3],n=hypot(...c);
   for(const i of [0,1]){const h=i?o.m1.ball:o.m0.ball;if(!h)continue;
    let X=B[0]+h[0]*(racket?1:r/.6),Y=B[1]+h[1]*(racket?1:r/.6),Z=.2+h[2];if(racket&&i){X-=c[0]/n*L;Y-=c[1]/n*L;Z-=c[2]/n*L}
    if(i||racket)stretch(q,X,Y,H,!p.ground);else if(o.m0.ball&&!o.m1.ball)stretch(q,X,Y,H,!p.ground);
    q[6+3*i]=X;q[7+3*i]=Y;q[8+3*i]=Z;vise[i]=k}
   return q};
  if(a?.key==='super'){
   const s=supersPoses[p.id]||supersPoses[g.match.ball.supA],u=a.t/a.m.prep,gone=a.t>=a.m.prep;S.super=true;
   v=gone?s.F.slice():film(s.K,u).slice();sharp=gone?.75:.4;
   if(!gone){
    // La balle est tenue ou portée par l'énergie : la main reste sous elle, sauf dans le grand élan final.
    const hold=1-ease((u-.55)/.3);if(!s.foot&&hold>0){const X=bx-.1,Y=by-r-.1;v[9]=mix(v[9],X,hold);v[10]=mix(v[10],Y,hold);v[11]=mix(v[11],.24,hold);vise[1]=hold}
    if(racket){v[20]=mix(v[20],-.3,.6);v[21]=mix(v[21],.8,.6);if(!s.foot)vise[1]*=.0;}
   }
   if(s.spin)v[3]+=2*PI*(gone?1:ease(u))*2;
   extra={arms:s.arms};
  }else if(a?.m.save){
   const o=a.m.save,n=a.t-o.wind,long=a.key==='dive',K=long?dive:lunge,end=o.fly+o.slide,rise=n-end;
   const hit=a.sport&&contact<14;
   if(n<0){v=K.wind;sharp=.5}
   else if(n<o.fly){v=(racket&&long?oneHand(K.fly):K.fly).slice();sharp=n<4?.55:.45;
    // Les mains vont à la balle dès qu'elle approche, et la relèvent d'un coup au contact.
    const d=hypot(bx-1.2*H,by-.7);if(!a.sport&&d<2.2&&b.grip<0){const c=[v[20],v[21],v[22]],k=ease((2.2-d)/1.1),X=bx-(racket?c[0]*L:.1),Y=clamp(by-(racket?c[1]*L:r*.8),.12,2.2);
     for(const i of racket?[1]:[0,1]){v[6+3*i]=mix(v[6+3*i],X,k);v[7+3*i]=mix(v[7+3*i],Y,k);vise[i]=k}stretch(v,X,Y,H,true)}
    if(hit){const k=ease(contact/5);v[10]+=.42*k;if(!racket||!long)v[7]+=racket?0:.42*k;v[2]-=.12*k}
   }else if(rise<0){v=(racket&&long?oneHand(K.down):K.down).slice();sharp=.4}
   else{const u=rise/o.rise,R=ready[m.kind](t,0);v=long?film([[0,racket?oneHand(K.down):K.down],[.32,K.push],[.68,K.knee],[1,R]],u):film([[0,K.down],[1,R]],u);sharp=.5}
   extra={roule:n>=0&&rise<o.rise*.5};
  }else if(a&&a.m.court){
   const k=strokeOf(m,p,a.sport&&S.B?S.B[1]:by),n=a.t-a.m.prep,done=a.sport&&contact<40;
   if(b.state==='Blocked'&&done&&m.kind==='volley'){v=P(volley.block.W);sharp=.8}
   else if(done){
    if(contact<=1||!S.B)S.B=[bx,by];
    if(contact<4){v=aim(k.C,1,S.B);sharp=1}
    else{const u=(contact-4)/14;v=lerp(P(k.F),p.ground?ready[m.kind](t,0):P({...k.F,...AIR}),ease((u-.45)/.6));sharp=.5}
   }else if(a.charging){v=P(k.W).slice();const q=.012*(a.charge/60)*sin(t*70);v[0]-=.06*a.charge/60+q;v[1]-=.05*a.charge/60;v[2]-=(k===volley.sky?-.1:.08)*a.charge/60;sharp=.3}
   else{
    // Armé, puis la main part à la rencontre du ballon : elle ne le touche qu'au moment où le moteur le frappe.
    const d=hypot(bx-.7,by-1.6),near=n>=-3&&bx>-.9&&d<2.6?ease((n+4)/4)*ease((2.6-d)/1.4):0,W=P(k.W);
    v=near>.02?lerp(W,aim(k.C,near,[bx,by]),near):n>a.m.active?lerp(P(k.F),ready[m.kind](t,0),ease((n-a.m.active)/a.m.recovery)):W;sharp=n<0?.42:.6;
   }
  }else if(a){S.v=null;return base}
  else if(m.wait&&!m.replay&&abs(p.vx)<.05&&p.ground){
   // Le point est fini : la joie de l'un, la déception de l'autre, selon l'ampleur du point.
   const won=b.state==='Scored'&&m.call?.by===p.i,big=m.grade||0,f=t+p.i*.4;
   v=(won?big>=2?G.joie(f):big?G.victoire(f):P({h:[0,1.14],b:[.08,0],r:[0,-.05],m0:[.3,1.2,-.3],m1:[.42,1.62+.04*wave(t,.4),.2],...BASE}):big>=2?G.essouffle(f):G.triste(f)).slice();
   if(racket){v[20]=won?.1:.35;v[21]=won?.95:-.9;v[22]=won?-.2:.1}sharp=.16;
  }else if(p.ground&&abs(p.vx)<.125){
   const mine=b.x*side>0||m.state==='play'&&b.vx*side>0,near=mine?clamp(1-(abs(b.x-p.x)-1.5)/6,0,1):0;
   v=ready[m.kind](t+p.i*.37,p.guard?1:near*.6).slice();
   if(m.state==='serve'&&m.server===p.i&&abs(bx-.9)<.9){
    // Le serveur porte la balle ; au tennis, dans la main libre.
    v=(racket?P({h:[0,1.18],b:[.06,-.35],r:[.1,.05],m0:[.4,1.4,-.2],m1:[.2,.98,.5],c:[.62,.7,.1],...BASE}):P({h:[0,1.16],b:[.05,0],r:[0,.05],m0:[.4,1.4,-.2],m1:[.4,1.4,.25],...BASE})).slice();
    v[6]=bx-.05;v[7]=by-r*.95;v[8]=racket?.12:-.02;vise[0]=1;if(!racket){v[9]=bx-r*.8;v[10]=by-.05;v[11]=.45;vise[1]=1}
   }else if(abs(p.vx)>.02)v=shuffle(v,p,z);
   sharp=.26;
  }else if(!p.ground&&m.kind==='volley'&&abs(p.x)<2.4&&b.team===1-p.i&&!m.wait&&b.y>2){v=P(volley.block.W);sharp=.4}
  if(!v){S.v=null;return base}
  // Inertie : chaque articulation rattrape sa cible, plus vite pendant une frappe. Rien n'avance pendant un arrêt sur image.
  const dt=g.clock-(S.clock??-9);
  if(S.v&&dt>=0&&dt<12&&S.id===p.id&&S.face===p.face){const k=dt?1-(1-sharp)**dt:0;v=v.map((n,i)=>(i>5&&i<9&&vise[0]>=1)||(i>8&&i<12&&vise[1]>=1)?n:mix(S.v[i],n,k))}
  Object.assign(S,{v,clock:g.clock,id:p.id,face:p.face});
  return {...base,...extra,v,vise};
 }
 // ── CHIMÈRE-09. Son squelette a ses propres poses (chimere/gestes.js) : main gauche pour placer, poing colossal pour frapper fort.
 const nine=(()=>{
  const F0=[.85,0,-.32,0],F1=[-.8,0,.12,0],up=[[-.5,2.3,.3,1],[.5,2.3,.3,1],[-1.1,1.8,0,1],[1.1,1.8,0,1],[-1.4,1,0],[1.4,1,0]],flat=[[-.25,.6,1.9,1],[.25,.6,1.9,1],[-.5,.9,1.6,1],[.5,.9,1.6,1],[-.6,.3,1.4],[.6,.3,1.4]];
  const rest={h:[-.05,1.5,0],yaw:.75,lean:.38,roll:.08,nod:-.05,R:[-1.05,.75,.95],plant:.5,L:[1.2,1.35,.6],palm:.7,F0,F1},hop={F0:[.5,.5,-.25,-.5],F1:[-.55,.45,.1,-.7]};
  const low={h:[0,1.05,0],yaw:1.1,lean:.75,R:[-.7,.47,.9],plant:1,L:[1.2,.7,.5],palm:0,F0,F1:[-1,0,.12,.3]},
   dive={h:[-.35,1.0,0],yaw:1.45,lean:1.2,nod:-.9,R:[1.45,.75,.85],plant:0,b:[.2,.3],L:[2.05,1.05,.1],palm:1,o:.1,F0:[-1.9,.55,-.3,-1.2],F1:[-1.7,1.15,.2,-1.7],S:flat,amp:.4},
   slide={...dive,h:[-.35,.62,0],R:[1.4,.4,.85],L:[2.0,.45,.1],F0:[-2,.1,-.3,-1.2],F1:[-1.6,.9,.2,-1.8]};
  const swing={W:{h:[-.25,1.5,0],yaw:-.35,lean:.2,R:[-2,1.4,-.7],plant:0,b:FIST,L:[.4,2.2,.9],palm:0,F0,F1,c:[-.5,.85,.1]},F:{h:[.35,1.5,0],yaw:2.1,lean:.4,R:[2.4,1.9,-.4],plant:0,b:FIST,L:[.2,1.9,-.9],palm:0,F0:[1.2,0,-.3,0],F1,c:[.2,.9,-.4]}},
   lift={W:{h:[0,1.2,0],yaw:.7,lean:.55,nod:-.5,R:[-1.1,.47,.9],L:[1,.8,.7],palm:1,F0,F1,c:[.4,-.6,.2]},F:{h:[0,1.9,0],yaw:.6,lean:-.15,nod:-.6,R:[-1.2,.7,.8],plant:.6,L:[1.05,3.2,.4],palm:1,o:.1,S:up,F0,F1,c:[.1,.98,0]}};
  return (g,p,t,S,racket)=>{
   const m=g.match,a=p.act,z=modOf(p,'size'),b=m.ball,r=sports[m.kind].radius/z,X=(b.x-p.x)*p.face/z,Y=(b.y-p.y)/z,film9=(K,u)=>{let i=0;while(i<K.length-2&&u>K[i+1][0])i++;return chimeraMix(K[i][1],K[i+1][1],ease((u-K[i][0])/(K[i+1][0]-K[i][0])))};
   const air=o=>p.ground?o:{...o,...hop},reach=(o,k,big)=>{const c=racket?[.75,.6,-.15]:[0,0,0],at=[X-c[0]*LONG*1.15-(racket?.1:r*.5),max(.35,Y-c[1]*LONG*1.15-(racket?0:big?0:r*.75)),.35];return {...o,...(big&&!racket?{R:at,plant:0,b:FIST}:{L:at,palm:big?0:1,o:.1}),h:[clamp(X-1.6,-.2,.5),clamp((o.h||rest.h)[1]+(Y-2.2)*.25,1,2),0],...(racket?{c}:{})}};
   if(p.stun||p.down||p.held||p.hold||p.ledge)return null;
   if(a?.key==='super'){
    const u=a.t/a.m.prep;if(u>=1)return [{h:[.6,1.45,0],yaw:2.2,lean:.4,R:[3.3,1.9,.3],plant:0,b:FIST,L:[-.4,1.8,-1],palm:0,S:flat,...hop,amp:1.6},.75];
    const o=film9([[0,rest],[.35,{...chimeraPoses.clutch,h:[0,1.4,0]}],[.62,{...chimeraPoses.burst,S:up}],[1,{h:[-.4,1.6,0],yaw:-.8,lean:.15,R:[-2.2,2,-1],plant:0,b:FIST,L:[1.2,2.3,.4],palm:1,S:up,F0,F1,amp:2}]],u);return [{...o,L:[X-.1,Y-r-.1,.35],palm:1},.4];
   }
   if(a?.m.save){const s=a.m.save,n=a.t-s.wind,e=n-s.fly-s.slide;if(n<0)return [low,.5];if(n<s.fly)return [a.key==='dive'?racket?{...dive,c:[.95,.1,0]}:dive:{...low,L:[2.1,1.1,.4],h:[.3,1,0],F0:[1.5,0,-.3,0],F1:[-1.5,0,.12,.4],c:[.95,.1,0]},.5];if(e<0)return [a.key==='dive'?{...slide,c:[.95,.2,0]}:low,.4];return [film9([[0,a.key==='dive'?slide:low],[.5,low],[1,rest]],e/s.rise),.5]}
   if(a?.m.court){
    const n=a.t-a.m.prep,near=m.ball.player===p.i?g.clock-b.hitAt:99,big=/heavy|airF|airD|side|dash/.test(a.key),k=/up|U|down|jab|^air$|grab/.test(a.key)&&!/heavyD/.test(a.key)?lift:swing;
    if(a.sport&&near<3)return [air(reach(k===lift?k.W:rest,1,big)),1];if(a.sport)return [air(chimeraMix(k.F,rest,ease((near-10)/14))),.45];
    if(a.charging)return [k.W,.3];return n>=-2&&hypot(X-1.2,Y-1.8)<2.6?[air(reach(rest,1,big)),.55]:[air(n>a.m.active?k.F:k.W),.42];
   }
   if(a)return null;
   if(m.wait&&!m.replay&&abs(p.vx)<.05&&p.ground)return [m.call?.by===p.i?m.grade>1?{...chimeraPoses.burst,S:up}:{...chimeraReference}:m.grade>1?{...chimeraPoses.slump,amp:.8}:{...rest,nod:.6,lean:.55,tilt:.25},.14];
   if(!p.ground||abs(p.vx)>=.125)return null;
   if(m.state==='serve'&&m.server===p.i&&abs(X-1)<1)return [{...rest,h:[0,1.68,0],lean:.2,...(racket?{R:[X-.3,Y-r-.2,.8],plant:0,b:[.1,.2]}:{L:[X-.15,Y-r-.1,.4],palm:1})},.3];
   return [{...rest,h:[0,1.5+.03*sin(t*9),0]},.25];
  };
 })();
 // La pose de sport le temps d'un dessin, puis le joueur est rendu tel quel.
 function wear(g,p,t,H,draw){
  if(p.id===BOSS&&g.match?.camps){
   const S=seat[p.i],T=g.match.kind==='tennis',o=nine(g,p,t,S,T),was=p.anim;p.racket=T;p.court=true;
   if(o){const dt=g.clock-(S.clock??-9),on=S.nine&&dt>=0&&dt<12&&S.face===p.face;S.nine=on?chimeraMix(S.nine,o[0],dt?1-(1-o[1])**dt:0):chimeraMix(o[0],o[0],1);S.clock=g.clock;S.face=p.face;p.court9={...S.nine,c:o[0].c};p.anim='court'}else S.nine=null;
   try{return draw()}finally{p.anim=was;delete p.court9;delete p.racket;delete p.court}
  }
  const o=play(g,p,t,H);if(!o)return draw();
  const was={play:p.play,anim:p.anim,arms:p.arms};Object.assign(p,{racket:o.racket,court:true});
  if(o.v){p.play={v:o.v,vise:o.vise,roule:o.roule};p.anim='court';if(o.arms)p.arms=o.arms}
  try{return draw()}finally{Object.assign(p,was);delete p.racket;delete p.court}
 }
 // ── LA RAQUETTE. Origine au centre du tamis, manche vers le haut ; le grip porte la couleur du joueur.
 const T=THREE,made=new Map();
 function racket(i){
  if(made.has(i))return new T.Mesh(made.get(i).geometry,made.get(i).material);
  const xyz=[],rgb=[],c=new T.Color(),put=(geo,col,m)=>{geo=geo.toNonIndexed();geo.applyMatrix4(m||new T.Matrix4());const q=geo.attributes.position;c.set(col);for(let k=0;k<q.count;k++){xyz.push(q.getX(k),q.getY(k),q.getZ(k));rgb.push(c.r,c.g,c.b)}};
  const at=(x,y,z,sx=1,sy=1,sz=1,rz=0)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(0,0,rz)),new T.Vector3(sx,sy,sz)),tint=i?0x51cbd7:0xfa5530;
  put(new T.TorusGeometry(.2,.026,6,14),0xf6f1e2,at(0,0,0,1,1.24,1.2));put(new T.TorusGeometry(.2,.028,6,14,PI*.55),tint,at(0,0,0,1.01,1.25,1.22,-PI*.775));
  for(let k=-3;k<=3;k++){const w=sqrt3(k*.052,.2),h=sqrt3(k*.062,.248);put(new T.BoxGeometry(.009,2*w*1.24,.008),0xfffbe8,at(k*.052,0,0));put(new T.BoxGeometry(2*h/1.24,.009,.008),0xfffbe8,at(0,k*.062,0))}
  for(const s of [-1,1])put(new T.BoxGeometry(.03,.2,.034),0xf6f1e2,at(s*.055,.32,0,1,1,1,s*.42));
  put(new T.CylinderGeometry(.026,.022,.14,6),tint,at(0,.45,0));put(new T.CylinderGeometry(.036,.032,.26,6),0x241a30,at(0,.62,0));put(new T.CylinderGeometry(.044,.044,.03,6),tint,at(0,.755,0));
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.5}));made.set(i,mesh);return new T.Mesh(mesh.geometry,mesh.material);
 }
 const sqrt3=(x,R)=>Math.sqrt(max(0,R*R-x*x));
 return {wear,racket,LONG,reset(){seat[0]={};seat[1]={}}};
})();
