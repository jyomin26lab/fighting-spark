'use strict';
// HISTOIRE, LE DR KANDA, d'après les planches d'Alexandre (dossier du projet : kanda/reference). Un inventeur en manteau crème doublé de turquoise, moustache en croc, lunettes de vue et lunettes d'atelier.
// 1 pixel de la planche vaut .00368. Le gant, le cadran et le grand revers sont à sa droite (côté 1) ; les fioles et la sacoche à sa gauche (x positif).
{
 const {tissu,chair,poil,vers,autour,morceau,patron,V,mix,sat}=peint,{uni,trait}=peinture,{colonnes,point}=corps,{sin,cos,PI,min,max,abs}=Math,TAU=PI*2;
 const PEAU=0xefa980,palette={
  peau:chair(PEAU),rose:chair(0xe89670),oreille:chair(0xdb7c5c),cheveu:[0x4c2230,0x6a3034,0x84403a,0xa3553f],
  creme:[0xc9a6c4,0xeccfcb,0xfdeed8,0xfff8ea],doublure:[0x17565f,0x1f747b,0x2b9296,0x45aca8],orange:[0xb4501f,0xe07424,0xf78f2e,0xffb050],marine:[0x262a5c,0x32376f,0x40478a,0x5058a0],violet:[0x4f4590,0x6457a4,0x7d6bbd,0x9684d2],
  chemise:[0x145760,0x1d7478,0x2a8f8e,0x43a8a2],cuir:[0x3c1f22,0x552c2b,0x6e3b34,0x8a4e40],sac:[0x5c2c26,0x7a3e30,0x98533e,0xb46a4c],gant:[0x2f171f,0x44232a,0x583036,0x6e4044],or:[0xc07a24,0xe0a035,0xf5bb4c,0xffd780],
  pied:[0x98401c,0xc05526,0xdf6c32,0xf28a48],semelle:[0xd0a0a8,0xeec6bc,0xfde0cc,0xffeedd],monture:[0x8a3a18,0xb04c1e,0xcd6228,0xe07c3c],cyan:uni(0x58f2dc),feu:uni(0xff8f2e),nacre:[0xc79ab8,0xe0bcc4,0xf0d2d0,0xf6e0da],
  blanc:[0xe0cfd4,0xf8eee6,0xfdf6ee,0xfdf6ee],iris:uni(0x4a3f4e),noir:uni(0x20151f),trait:uni(0x2c1822),sourcil:uni(0x4a2228),bouche:uni(0x8c3f38),gorge:uni(0x5a1a28),langue:uni(0xe8706a),reflet:uni(0xffffff)};

 // ── Tête. Le crâne nu de la planche grise : menton étroit, pommettes hautes, tempes larges.
 const PROFIL=[[-.235,[[0,.172],[.02,.17],[.036,.158],[.042,.14],[.032,.126],[.016,.12],[0,.12]]],[-.19,[[0,.198],[.045,.188],[.08,.148],[.088,.1],[.062,.076],[.03,.07],[0,.07]]],
  [-.13,[[0,.207],[.06,.196],[.12,.142],[.144,.052],[.122,-.03],[.056,-.08],[0,-.09]]],[-.055,[[0,.208],[.07,.199],[.152,.144],[.184,.034],[.172,-.1],[.085,-.178],[0,-.194]]],
  [.03,[[0,.207],[.074,.198],[.163,.141],[.199,.028],[.188,-.12],[.095,-.212],[0,-.232]]],[.11,[[0,.206],[.075,.197],[.17,.136],[.209,.018],[.194,-.125],[.098,-.22],[0,-.24]]],
  [.185,[[0,.178],[.066,.17],[.142,.112],[.178,.008],[.162,-.12],[.082,-.196],[0,-.212]]],[.272,[[0,.06],[.035,.058],[.066,.035],[.076,-.02],[.066,-.065],[.035,-.09],[0,-.095]]]];
 const at=(a,y,g)=>autour(PROFIL,y,a,g);

 // Une calotte, puis de gros éclats qui partent de la raie et rebiquent tout autour ; deux mèches devant les oreilles, une pointe au milieu du front, l'épi.
 function coupe(A,P){
  const pal=P.cheveu,N=16,bord=a=>{a=abs(a>PI?a-TAU:a);return a<.8?.12:a<1.3?mix(.12,.05,(a-.8)/.5):mix(.05,-.13,sat((a-1.95)/.6))},R=[[0,-.004],[.02,.03],[.35,.05],[.75,.056]].map(([k,g])=>Array.from({length:N},(_,i)=>{const a=(i-.5)*TAU/N;return at(a,mix(bord(a),.2,k),g)})),dome=(y,r)=>Array.from({length:N},(_,i)=>{const a=(i-.5)*TAU/N;return [r*sin(a),y,r*1.1*cos(a)-.018]});
  A.hull([...R,dome(.258,.19),dome(.298,.12),dome(.316,.045)],pal,{bas:false,ao:(i,j)=>j<3?.4:j>4?0:.1});
  // [trois points sur la tête (angle, hauteur), pointe (angle, hauteur, rayon), demi-largeur, ombre]
  for(const [l,[a,y,r],w,ao=0] of [[[[2.85,.02],[2.95,-.05],[3,-.1]],[3,-.195,.262],.085,.3],[[[2.3,.02],[2.48,-.05],[2.56,-.1]],[2.62,-.195,.285],.085,.25],[[[1.95,.08],[2.1,.0],[2.2,-.07]],[2.2,-.185,.31],.08,.18],
   [[[2.9,.2],[3,.1],[3.05,.03]],[3.02,-.07,.37],.1,.08],[[[2.15,.18],[2.4,.09],[2.55,.02]],[2.6,-.085,.4],.105,.05],[[[1.4,.17],[1.6,.1],[1.8,.05]],[1.78,-.05,.4],.09,.05],
   [[[1.95,.27],[2.2,.21],[2.42,.16]],[2.5,.085,.43],.115],[[[.95,.25],[1.3,.19],[1.55,.145]],[1.62,.055,.41],.095],[[[.5,.285],[1.05,.262],[1.42,.235]],[1.52,.185,.38],.085,-.06]])for(const s of [-1,1]){
   const p=l.map(([a,y],i)=>at(s*a,y,[.026,.058,.064][i])),q=[r*sin(s*a),y+s*.012,r*cos(a)],u=p[2],m=[mix(u[0],q[0],.45),mix(u[1],q[1],.55),mix(u[2],q[2],.45)];morceau(A,[...p,m,q],w,.05,pal,{forme:[.35,1,1,.7,.03],libre:.28,ao})}
  const f=(l,w,o)=>morceau(A,l,w,.032,pal,{forme:[.8,1,.95,.62,.04],libre:.3,...o});
  for(const s of [-1,1]){f([[s*.05,.28,.04],[s*.16,.2,.135],[s*.216,.06,.12],[s*.226,-.17-.02*s,.095]],.06,{ao:.1});f([[s*.03,.288,.08],[s*.095,.232,.2],[s*.158,.15,.205],[s*(.196-.012*s),.035,.165]],.066,{ao:.03})}
  f([[0,.292,.09],[.004,.24,.215],[.01,.15,.25],[.004,.062,.246]],.074,{ao:-.06});
  morceau(A,[[0,.25,.02],[-.034,.322,.03],[-.036,.385,.035],[.006,.432,.03],[.07,.428,.015],[.145,.372,0]],.05,.042,pal,{forme:[.42,.75,1,.95,.6,.02],libre:1,ao:-.05,volute:[.3,0,.95]});
 }
 // Un cercle de monture, ou un tube de lunettes : anneaux [rayon, avance] autour d'un axe.
 const cercle=(c,ax,rangs,n)=>{const h=V(0,1,0).addScaledVector(ax,-ax.y).normalize(),d=h.clone().cross(ax);return rangs.map(([r,e])=>Array.from({length:n},(_,i)=>{const a=(i+.5)*TAU/n;return c.clone().addScaledVector(ax,e).addScaledVector(h,r*cos(a)).addScaledVector(d,r*sin(a))}))};
 function lunettes(A,P){
  for(const s of [-1,1]){
   // De vue : deux ronds fins, un pont, deux branches jusqu'aux oreilles.
   const c=V(s*.084,-.026,.226),ax=V(s*.2,0,1).normalize(),pt=(k)=>{const a=k*TAU/12,h=V(0,1,0),d=h.clone().cross(ax);return c.clone().addScaledVector(h,.066*cos(a)).addScaledVector(d,.066*sin(a)).toArray()};
   A.tube(Array.from({length:14},(_,k)=>pt(k)),Array(14).fill(.0085),4,P.monture);A.tube([[s*.15,-.012,.206],[s*.196,-.004,.14],[s*.212,.006,-.02]],[.0075,.0075,.0075],4,P.monture);
   // D'atelier, relevées sur le front : un octogone orange, un verre turquoise.
   const g=V(s*.116,.168,.262),bx=V(s*.34,.3,1).normalize();A.gaine(cercle(g,bx,[[.07,-.05],[.088,-.01],[.088,.02],[.07,.036]],8),P.orange,{ao:(k,j)=>j===2?.12:0});A.gaine(cercle(g,bx,[[.056,.03],[.054,.042]],6),P.cyan);
   // La sangle passe sous les mèches et ressort derrière la tête.
   A.ruban([[s*.19,.17,.215],[s*.258,.152,.1],[s*.235,.12,-.04]],[.022,.022,.018],.008,[s,0,.5],P.orange);
   A.ruban([[s*.24,.06,-.16],[s*.17,.03,-.31],[0,.018,-.35]],[.026,.026,.026],.012,[s*.4,0,-1],P.orange);
  }
  A.tube([[-.024,-.018,.238],[0,-.012,.243],[.024,-.018,.238]],[.0085,.0085,.0085],4,P.monture);A.tube([[-.045,.168,.292],[.045,.168,.292]],[.02,.02],4,P.orange);
 }
 const anneau=(A,y,x,z,n=10,cz=0,pli=0,ph=0)=>A.ring(y,x,z,0,cz,n,pli,ph);

 // ── Buste. La coque du manteau, de la taille aux épaules, puis le tissu qui tombe : même coupe, mêmes colonnes. [hauteur, demi-largeur, avant, arrière, ouverture]
 const COLS=13,rang=([y,w,av,ar],ouvre)=>colonnes(COLS,ouvre).map(a=>point([y,w,av,ar],a));
 const COQUE=[[.13,.176,.152,.142,.86],[.22,.182,.158,.146,.72],[.34,.202,.17,.156,.56],[.46,.22,.17,.162,.5],[.545,.216,.146,.15,.52],[.6,.15,.11,.122,.66],[.625,.112,.09,.104,.8]];
 // Une feuille ouverte : endroit, doublure reculée de ep, tranche.
 function feuille(A,R,pal,dos,{ep=.014,ao=()=>0}={}){
  const n=R[0].length,m=R.length,C=R.map(r=>{const c=r.reduce((s,p)=>s.add(V(...p)),V()).multiplyScalar(1/n);return r.map(p=>{const v=V(...p),d=V(v.x-c.x*0,0,v.z).normalize();return v.addScaledVector(d,-ep).toArray()})});
  const F=(a,b,c,d,pl,o)=>{A.tri(a,b,c,pl,o);A.tri(a,c,d,pl,o)};
  for(let j=1;j<m;j++)for(let i=0;i<n-1;i++){F(R[j-1][i],R[j-1][i+1],R[j][i+1],R[j][i],pal,{ao:ao(i,j)});F(C[j-1][i+1],C[j-1][i],C[j][i],C[j][i+1],dos,{ao:.15})}
  for(let j=1;j<m;j++){F(C[j-1][0],R[j-1][0],R[j][0],C[j][0],pal);F(R[j-1][n-1],C[j-1][n-1],C[j][n-1],R[j][n-1],pal)}
  for(let i=0;i<n-1;i++)F(R[m-1][i],R[m-1][i+1],C[m-1][i+1],C[m-1][i],pal);
 }
 // Le tissu : les pans de devant tombent droit et finissent en pointe, le dos s'évase et s'ouvre au milieu.
 const RANGS=8,BAS=[.72,.86,.8,.74,.78,.86,.76],coupe2=(()=>{const [y,w,av,ar,o]=COQUE[0],grille=[];
  for(let j=0;j<=RANGS;j++){const k=j/RANGS,e=k**.85,a=colonnes(COLS,mix(o,1.02,k)).map((a,i)=>{const l=BAS[min(i,COLS-1-i)],p=point([y-l*k,mix(w,.4,e),mix(av,.21,e),mix(ar,.37,e)],a);return p});a.splice(COLS>>1,0,a[COLS>>1].slice());grille.push(a)}
  return {grille,fente:[COLS>>1,3],tenue:.018,ep:.016}})();

 const pieces={
  visage(A,P){
   for(const c of [-1,1]){const or=(k,e)=>[[.05,.03],[.072,-.005],[.062,-.05],[.01,-.066],[-.055,-.045],[-.072,-.008],[-.04,.028]].map(([y,z])=>V(c*(.18+e*(1+z*-5)*.5),-.045+y*k*1.15,-.03+z*k*1.1));
    A.gaine([or(.7,-.02),or(1.04,.066),or(.9,.094)],P.oreille);A.gaine([or(.66,.092),or(.5,.098)],P.oreille,{ao:.55})}
   const n=(a,b,c,ao=0)=>A.tri(a,b,c,P.rose,{ao}),h=[0,-.02,.204],b=[0,-.092,.25],u=[0,-.112,.206];for(const c of [-1,1]){const w=[c*.024,-.1,.2],o=[c*.013,-.045,.203];c>0?(n(h,o,b,.12),n(o,w,b,.12),n(b,w,u,.55)):(n(h,b,o),n(o,b,w),n(b,u,w,.55))}
   // La moustache : deux crocs, épais sous le nez, relevés au bout.
   for(const s of [-1,1])A.tube([[s*.002,-.122,.216],[s*.028,-.126,.222],[s*.054,-.137,.205],[s*.077,-.132,.182],[s*.09,-.114,.166]],[.012,.0165,.0145,.009,.002],5,P.cheveu,{plat:.75,ao:-.05});
   coupe(A,P);lunettes(A,P);
  },
  veste(A,P){
   A.hull([[.5,.1,.085],[.58,.064,.064],[.66,.056,.058],[.74,.058,.06],[.82,.052,.054]].map(([y,x,z])=>anneau(A,y,x,z,9,.004)),P.peau,{ao:(i,j)=>j>=2?.32:.1});
   // Pantalon, avec son pli clair au milieu.
   A.hull([[-.22,.08,.09],[-.13,.166,.135],[-.02,.17,.138],[.13,.146,.124]].map(([y,x,z],j)=>anneau(A,y,x,z,12,0,.02,j)),P.marine,{uv:p=>[p[0],p[1]],tag:i=>i<3||i>9?'pli':'',ao:(i,j)=>j===3?.2:0});A.lisser();
   A.decouper('pli',[[[-.008,.13],[.026,.13],[.024,-.02],[-.03,-.06]],[[.024,-.02],[-.03,-.06],[-.05,-.16]]],P.violet);
   // Le gilet, la chemise dans son échancrure, la cravate, trois boutons.
   const G=[[.1,.142,.12,0],[.2,.14,.122,0],[.34,.164,.138,.002],[.46,.186,.14,.002],[.54,.158,.112,0],[.6,.096,.082,0],[.63,.076,.07,0]];
   A.hull(G.map(([y,x,z,c])=>anneau(A,y,x,z,14,c)),P.marine,{bas:false,haut:false,uv:p=>[p[0],p[1]],tag:i=>i<4||i>10?'devant':''});A.lisser();
   const av=(l,p,o)=>A.decouper('devant',l,p,o);av([[[-.092,.66],[.092,.66],[.062,.52],[0,.392],[-.062,.52]]],P.chemise);
   av([[[-.02,.6],[.02,.6],[.043,.47],[0,.402],[-.043,.47]]],P.orange);av([[[-.02,.6],[.02,.6],[.014,.578],[-.014,.578]]],P.orange,{ao:.5});
   for(const y of [.345,.262,.23])av([Array.from({length:8},(_,i)=>[.0165*cos((i+.5)*TAU/8),y+.0165*sin((i+.5)*TAU/8)])],P.or);
   // Le nœud de la cravate et les deux pointes du col de chemise.
   A.gaine([[[-.027,.645,.082],[.027,.645,.082],[.02,.598,.108],[-.02,.598,.108]].map(p=>V(...p)),[[-.024,.64,.106],[.024,.64,.106],[.016,.6,.122],[-.016,.6,.122]].map(p=>V(...p))],P.orange);
   for(const s of [-1,1])A.gaine([0,-.013].map(e=>[[.012,.668,.07],[.074,.682,.026],[.092,.625,.066],[.058,.566,.128]].map(([x,y,z])=>V(s*(x+e*.5),y+e*.2,z+e))),P.chemise,{ao:-.05});
   // Ceinture.
   A.hull([[.092,.144,.124],[.096,.158,.138],[.156,.156,.136],[.16,.142,.122]].map(([y,x,z])=>anneau(A,y,x,z,14)),P.cuir,{bas:false,haut:false});
   A.gaine([[[-.042,.092,.136],[.042,.092,.136],[.042,.162,.134],[-.042,.162,.134]].map(p=>V(...p)),[[-.038,.096,.156],[.038,.096,.156],[.038,.158,.154],[-.038,.158,.154]].map(p=>V(...p))],P.or);
   // La coque du manteau et le grand col relevé, pointes en avant.
   feuille(A,COQUE.map(r=>rang(r,r[4])),P.creme,P.doublure,{ao:(i,j)=>j===1?.1:0});
   const cl=(y,w,av,ar,o,dy)=>colonnes(11,o).map((a,i)=>{const [x,h,z]=point([y,w,av,ar],a);return [x,h+dy*abs(i-5)/5,z]});feuille(A,[cl(.575,.128,.115,.12,.72,-.03),cl(.64,.142,.12,.128,.82,0),cl(.735,.222,.14,.165,1.02,.0)],P.creme,P.nacre,{ep:.012,ao:(i,j)=>i%3===1?.16:0});
   // Deux fioles dans la poche de poitrine.
   for(const [x,z,p] of [[.116,.17,P.cyan],[.166,.148,P.feu]]){A.tube([[x,.395,z],[x,.408,z],[x,.5,z-.004]],[.012,.019,.019],6,p);A.tube([[x,.496,z-.004],[x,.522,z-.006]],[.0235,.0235],6,P.cuir)}
  },
  bras(A,P,s){
   A.hull([[-.2,.04],[-.12,.078],[.02,.094],[.3,.098],[.62,.112],[.9,.126],[1.08,.108],[1.2,.05]].map(([y,r],j)=>A.ring(y,r,r*.95,j>3&&j<6?.012:0,0,8,j>3&&j<6?.05:.012,j+(s>0?2:0))),P.creme,{ao:(i,j)=>j===5&&i%2?.36:j===4&&i%4===1?.26:0});
   // La pèlerine d'épaule, bordée d'orange, qui se soulève avec le bras. Côté buste, elle a la couleur de la doublure : on l'aperçoit par l'ouverture du manteau.
   const C=[[-.33,.035],[-.29,.09],[-.12,.13],[.12,.147],[.2,.153],[.2,.128]];A.hull(C.map(([y,r],j)=>A.ring(y,r,r*.98,0,0,9)),(i,j)=>s*cos(i*TAU/9)<-.3?P.doublure:j===4?P.orange:j===5?P.nacre:P.creme,{haut:false,ao:(i,j)=>j===5?.5:0});
  },
  'avant-bras'(A,P,s){
   // La manche bouffe au coude ; un grand revers doublé tient le poignet. À sa droite, le cadran qui mesure le Spark.
   A.hull([[-.2,.05],[-.1,.108],[.08,.13],[.24,.12],[.36,.092],[.37,.06]].map(([y,r],j)=>A.ring(y,r,r*.95,j>1&&j<4?.008:0,0,8,j===2?.045:.015,j+(s>0?3:0))),P.creme,{ao:(i,j)=>j===4?.3:j===3&&i%2?.24:0});
   A.hull([[.34,.07],[.34,.106],[.4,.108],[.78,.114],[.86,.117],[.86,.09],[.7,.07]].map(([y,r])=>A.ring(y,r,r*.96,0,0,8)),(i,j)=>j===2||j===4?P.orange:P.doublure,{bas:false,haut:false,ao:(i,j)=>j>4?.55:0});
   A.hull([[.6,.044],[1.08,.045]].map(([y,r])=>A.ring(y,r,r,0,0,7)),s>0?P.gant:P.peau,{ao:.3});
   if(s<0)return;
   A.hull([[.11,.1],[.12,.152],[.36,.136],[.37,.1]].map(([y,r])=>A.ring(y,r,r*.98,0,0,8)),P.cuir,{bas:false,haut:false});
   const q=(z,k)=>[[-.052*k,.24-.115*k],[.052*k,.24-.115*k],[.052*k,.24+.115*k],[-.052*k,.24+.115*k]].map(([x,y])=>V(x,y,z));A.gaine([q(.12,1),q(.158,1),q(.164,.9)],P.gant);A.gaine([q(.16,.7),q(.169,.68)],P.cyan);
  },
  main(A,P,s){
   const z=-s,p=s>0?P.gant:P.peau,o=(x,hy,hz,cy=0)=>[[1,.55],[.55,1],[-.55,1],[-1,.55],[-1,-.55],[-.55,-1],[.55,-1],[1,-.55]].map(([a,b])=>[x,cy+a*hy,b*hz]);
   A.hull([o(-.03,.044,.037),o(.03,.055,.042),o(.085,.071,.04),o(.128,.069,.033)],p);
   for(let i=0;i<4;i++){const y=.053-i*.0355,l=[.122,.142,.134,.104][i],e=1+[.28,.1,.12,.34][i];A.tube([[.112,y,0],[.125+l*.35,mix(y,y*e,.4),z*.004],[.125+l*.66,y*e,z*.02],[.125+l,y*e,z*.042]],[.0205,.021,.019,.013],5,p,{ao:i%2?.12:0})}
   A.tube([[.0,.038,z*.01],[.05,.084,z*.026],[.1,.108,z*.04],[.142,.114,z*.052]],[.027,.0265,.0225,.0145],5,p);
  },
  // Un pantalon large, cassé de grands aplats violets, qui bouffe au-dessus des baskets.
  cuisse(A,P,s){
   const u=a=>s>0?a:PI-a;A.hull([[-.13,.05],[-.05,.088],[.08,.112],[.35,.114],[.7,.118],[.92,.128],[1.05,.126],[1.12,.1]].map(([y,r],j)=>A.ring(y,r*1.04,r*.96,j>3&&j<6?.008:0,0,8,j===5?.03:.012,j+(s>0?2:0))),P.marine,{uv:'tour',tag:'toile',ao:(i,j)=>j===6?.2:0});A.lisser();
   A.decouper('toile',s>0?[[[.75,1.1],[2.25,.72],[2.3,.86],[1.35,1.12]],[[.35,.98],[.75,.9],[.75,1.12],[.35,1.12]]]:[[[.62,.7],[.5,1.02],[1.75,1.0]]],P.violet);
  },
  jambe(A,P,s){
   A.hull([[.7,.05],[1.02,.05]].map(([y,r])=>A.ring(y,r,r,0,0,7)),P.semelle,{ao:.4});
   A.hull([[-.18,.06],[-.08,.104],[.05,.127],[.24,.12],[.4,.11],[.56,.158],[.65,.146],[.79,.088],[.8,.06]].map(([y,r],j)=>A.ring(y,r*1.04,r*.96,j===5||j===6?.008:0,0,8,j===5||j===6?.05:.015,j*1.3+(s>0?3:0))),P.marine,{uv:'tour',tag:'toile',ao:(i,j)=>j===8?.5:j===7?.24:j===4?(i%3?.2:0):0});A.lisser();
   A.decouper('toile',s>0?[[[.3,-.2],[1.5,-.2],[1.2,.12],[.55,.03]],[[-.4,.52],[1.2,.36],[3.4,.52],[1.7,.6]],[[3.4,.5],[4.6,.38],[5.88,.52],[4.6,.62]]]:[[[1.0,.02],[.95,.44],[2.1,.46]],[[-.4,.5],[1.9,.4],[3.4,.52],[1.4,.62]],[[3.4,.5],[4.8,.38],[5.88,.52],[4.8,.62]]],P.violet);
  },
  pied(A,P){
   const S=[[0,.104],[.1,.12],[.2,.12],[.262,.09],[.288,0],[.262,-.09],[.2,-.12],[.1,-.12],[0,-.104],[-.105,-.092],[-.15,0],[-.105,.092]],an=(y,k)=>S.map(([x,z])=>[(x-.07)*k+.07,typeof y==='function'?y(x):y,z*k]);
   A.hull([an(-.119,.97),an(-.112,1.04),an(-.062,1.06),an(-.058,.98)],P.semelle,{haut:false,ao:(i,j)=>j===1?.28:0});
   A.hull([an(-.062,.965),an(x=>.004-max(0,x-.1)*.12,.96),S.map(([x,z])=>[min(x,.235)*.9,.064-max(0,x-.08)*.36,z*.84]),S.map(([x,z])=>[min(x,.13)*.76-.004,.1-max(0,x-.05)*.2,z*.8]),S.map(([x,z])=>[min(x,.08)*.8-.006,.128,z*.74])],P.pied,{bas:false,uv:p=>[p[0],p[1]],tag:(i,j)=>j<4?'cote':'',ao:(i,j)=>j===3?.08:0});A.lisser();
   A.decouper('cote',[[[-.2,-.08],[-.02,-.08],[-.045,.02],[-.075,.045],[-.2,.045]]],P.doublure);A.decouper('cote',[[[-.012,-.08],[.09,-.08],[.062,-.012],[.012,.05],[-.036,.03]],[[.15,-.03],[.245,-.052],[.2,-.02],[.16,-.008]]],P.semelle);
   A.hull([[.09,.086,.082],[.14,.082,.08],[.178,.086,.084],[.18,.062,.06]].map(([y,x,z])=>A.ring(y,x,z,-.012,0,8)),P.pied,{bas:false,ao:(i,j)=>j===4?.6:j===3?.5:0});
   A.tube([[.165,.012,0],[.102,.085,0],[.088,.196,0]],[.046,.052,.046],4,P.semelle);
   for(let i=0;i<3;i++)A.tube([[.196-i*.036,.018+i*.034,-.07],[.206-i*.038,.046+i*.036,0],[.196-i*.036,.018+i*.034,.07]],[.013,.02,.013],4,P.semelle,{ao:-.1});
  }
 };
 // La sacoche : elle pend à la ceinture et se soulève avec la cuisse. Quand il a sa tablette, tenue devant elle, il la porte sur la hanche.
 function sacoche(P){
  const A=peinture.atelier(),q=(z,w,y0,y1,c=.02)=>[[-w+c,y0],[w-c,y0],[w,y0+c],[w,y1-c],[w-c,y1],[-w+c,y1],[-w,y1-c],[-w,y0+c]].map(([x,y])=>V(x,y,z));
  A.gaine([q(-.038,.086,-.2,-.03),q(-.03,.094,-.21,-.022),q(.034,.094,-.21,-.022),q(.044,.084,-.2,-.03)],P.sac);A.gaine([q(.03,.099,-.125,-.014,.03),q(.052,.095,-.12,-.018,.03)],P.sac,{ao:-.12});
  for(const s of [-1,1])A.gaine([q(-.02,.013,-.03,.055,.002),q(.006,.013,-.03,.055,.002)].map(r=>r.map(v=>v.setX(v.x+s*.055))),P.sac,{ao:.2});
  A.gaine([q(.05,.027,-.148,-.092,.003),q(.062,.025,-.146,-.094,.003)],P.or);A.gaine([q(.06,.016,-.136,-.104,.003),q(.067,.0155,-.135,-.105,.003)],P.cyan);
  return A.geometrie();
 }
 peint.modele('kanda',{proportions:{height:1.06,head:.84,neck:1,neckW:.7,torso:.99,shoulders:.68,chest:.62,waist:.6,pelvis:.8,depth:.78,upper:.82,fore:.8,thigh:.95,calf:1.03},profil:PROFIL,palette,
  traits:{oeil:[.92,.86],sourcil:.0165,ecart:.084,haut:-.022,levres:-.163,severe:-.22},pieces,rayons:{cuisse:.118,jambe:.13},
  tissus:[{coupe:coupe2,patron:()=>patron(coupe2,palette.creme,{doublure:palette.doublure,ourlet:palette.creme,ao:(i,j)=>i===0||i===COLS?-.08:i%3===1?.18:0})}],
  apres(rig,m,P){
   const o=new THREE.Mesh(sacoche(P),m),b=rig.parts.veste,c=rig.parts['cuisse-1'],bas=V(0,-1,0),haut=V(0,1,0),v=V(),inv=new THREE.Matrix4(),q=new THREE.Quaternion(),tour=new THREE.Quaternion(),suivre=rig.suivre;
   o.name='accessoire-sacoche';o.castShadow=true;b.add(o);
   rig.suivre=function(t){suivre.call(this,t);const hanche=rig.root.getObjectByName('tablette');o.quaternion.identity();
    if(hanche)o.position.set(.2,.075,-.03);
    else{b.updateWorldMatrix(true,false);c.updateWorldMatrix(true,false);inv.copy(b.matrixWorld).invert();v.setFromMatrixColumn(c.matrixWorld,1).transformDirection(inv);v.x=0;v.z=max(0,v.z);o.position.set(.158,.075,.158);o.quaternion.slerp(q.setFromUnitVectors(bas,v.normalize()),.8)}
    o.quaternion.multiply(tour.setFromAxisAngle(haut,hanche?1.6:.62))};
  }});
}
