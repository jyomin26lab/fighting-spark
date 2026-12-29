'use strict';
// HISTOIRE, LA GARDE-ROBE PEINTE, celle du héros et de tous les habitants. Le héros vient des planches d'Alexandre (dossier du projet : heros/reference) : deux silhouettes, 1 et 2, au crâne, au regard et aux proportions fixes.
// Le corps et les traits d'un habitant se lisent dans sa fiche, et ce que lui seul peut porter est cousu à part : story/tenues.js. Le reste, peau, coiffure, vêtements, accessoire, couleurs, est dessiné ici pour tout le monde.
// Le montage et le visage mobile sont ceux des personnages peints (story/peint.js).
const heros=(()=>{
 const T=THREE,{sin,cos,PI,abs,max,min,hypot}=Math,TAU=PI*2;
 const {batir,patron,vers,tissu:clair,chair,poil,autour,morceau,sat,mix,V}=peint,{atelier,matiere,rect,trait,ETOILE,uni}=window.peinture,{TOPS,LOWS,SHOES,EXTRAS,point,colonnes,coque,nom}=corps;

 // ── Les deux silhouettes. Crâne : demi-profils [x, z] du devant vers l'arrière, du menton au sommet.
 const CRANE=[[-.235,[[0,.168],[.016,.165],[.028,.155],[.03,.14],[.022,.128],[.012,.122],[0,.122]]],[-.19,[[0,.2],[.046,.19],[.088,.148],[.092,.105],[.064,.082],[.03,.078],[0,.078]]],
  [-.13,[[0,.21],[.062,.198],[.134,.142],[.162,.055],[.136,-.025],[.06,-.075],[0,-.085]]],[-.055,[[0,.212],[.072,.203],[.164,.146],[.2,.035],[.186,-.1],[.09,-.18],[0,-.196]]],
  [.03,[[0,.209],[.076,.2],[.174,.142],[.213,.028],[.2,-.12],[.1,-.214],[0,-.235]]],[.11,[[0,.206],[.076,.197],[.174,.137],[.216,.018],[.2,-.125],[.1,-.222],[0,-.243]]],
  [.185,[[0,.178],[.07,.17],[.155,.112],[.2,.008],[.18,-.12],[.09,-.198],[0,-.214]]],[.272,[[0,.06],[.035,.058],[.07,.035],[.082,-.02],[.07,-.065],[.035,-.09],[0,-.095]]]];
 const SILHOUETTES={
  1:{profil:CRANE,iris:0x5a3420,oreille:1,nez:1,traits:{},proportions:{height:.99,head:1.077,neck:.97,neckW:.7,torso:.94,shoulders:.6,chest:.6,waist:.6,pelvis:.84,depth:.8,upper:.8,fore:.8,thigh:.95,calf:1.02}},
  // Joues plus rondes, yeux en amande posés plus bas, un coin de sourire ; les jambes sont un peu plus courtes.
  2:{profil:CRANE.map(([y,h],j)=>[j===3?-.082:y,h.map(([x,z])=>[x*[1.15,1.02,1.01,1.01,1,1,1,1][j],z])]),iris:0x3a2620,oreille:.8,nez:.72,traits:{haut:-.038,oeil:[1.08,.94],sourcil:.0165,cils:true,repos:[[-.032,.003],[-.004,-.004],[.036,.008]]},
   proportions:{height:.99,head:1.13,neck:.95,neckW:.68,torso:.94,shoulders:.57,chest:.6,waist:.6,pelvis:.84,depth:.8,upper:.8,fore:.8,thigh:.86,calf:.97}}};
 // Le même crâne dans la forme attendue par coiffures.js et les accessoires : [hauteur, demi-largeur, avant, arrière]. Un rien plus large : son tour est moins rond que celui des habitants, il percerait les coupes rases.
 const silhouette=d=>d.heros?SILHOUETTES[d.heros]:tenues.silhouette(d);
 const anneaux=S=>S.map(([y,h])=>[y,h[3][0]+.012,h[0][1],h[6][1]-.014]);

 // ── Couleurs : une teinte devient quatre tons (story/peint.js). Un tissu très foncé garde des ombres chaudes, sinon il vire au bleu.
 const tissu=c=>new T.Color(c).getHSL({},T.SRGBColorSpace).l<.42?[vers(c,0x3a1c4a,.3,.62),vers(c,0x4a2c50,.12,.84),c,vers(c,0xffe2c4,.1)]:clair(c);
 const JAUNE=[0xd99440,0xf2b54e,0xfdcf59,0xffe08c];
 function palette(d){
  const C=wardrobe.tones(d),PIERRE=[0x120f1e,0x1e1a2e,0x2d2842,0x453e60],voile=nom(EXTRAS,d.accessoire)==='masque',iris=SILHOUETTES[d.heros]?.iris??C.iris,fonce=c=>tissu(vers(c,0x201430,.3,.74));
  return {peau:voile?PIERRE:chair(C.skin),main:chair(C.skin),rose:chair(vers(C.skin,0xf4604a,.26)),oreille:chair(vers(C.skin,0xf06a4a,.42,.86)),cheveu:poil(C.hair),haut:tissu(C.top),hautClair:tissu(vers(C.top,0xffffff,.28)),hautSombre:fonce(C.top),creux:uni(vers(C.top,0x6a4a8a,.45,.5)),accent:tissu(C.edge),accentSombre:fonce(C.edge),
   bas:tissu(C.low),basSombre:fonce(C.low),soulier:tissu(C.shoe),soulierSombre:fonce(C.shoe),craie:tissu(0xfbe9d6),nuit:tissu(0x2b2833),gomme:d.heros?JAUNE:tissu(0xfbe9d6),cuir:tissu(0x7a4a2c),
   or:[0xe08a34,0xf5ab3c,0xffc24a,0xffd98a],jaune:JAUNE,bande:[0xd8c4dc,0xf6ece8,0xfffaf2,0xffffff],
   blanc:[0xd8c2d0,0xf6eae2,0xfdf5ec,0xfdf5ec],iris:uni(vers(iris,0x1a0e14,.35)),pierre:PIERRE,lueur:uni(vers(C.edge,0xffffff,.12)),noir:uni(0x20121c),trait:uni(0x2a1620),sourcil:uni(vers(C.hair,0x140a18,.35,.7)),bouche:uni(vers(C.skin,0x5a1a24,.6,.6)),gorge:uni(0x5a1a28),langue:uni(0xe8706a),reflet:uni(0xffffff)};
 }
 // Le maquillage de la fête (d.peint) : un éclair, des rayures de tigre ou une fleur, découpés dans le visage.
 const rond=(x,y,w,h=w,n=8,a0=0)=>Array.from({length:n},(_,i)=>[x+w*cos(a0+i*TAU/n),y+h*sin(a0+i*TAU/n)]);
 const FARDS={
  1:[[.0165,0x26346a],[.0095,0xffd23a]].map(([e,c])=>[trait([[.155,.012],[.112,-.062],[.15,-.066],[.1,-.13]],e),tissu(c)]),
  2:[[[rond(0,-.085,.026,.016,7)],tissu(0x3a2a2a)],[[-1,1].flatMap(s=>[[-.052,.07],[-.086,.078],[-.12,.06]].map(([y,w])=>[[s*.185,y+.024],[s*.185,y-.002],[s*(.182-w),y]])),tissu(0xf08a2a)]],
  3:[[Array.from({length:5},(_,i)=>rond(.134+.026*cos(i*TAU/5+.3),-.075+.026*sin(i*TAU/5+.3),.019,.013,7,i*TAU/5+.3)),tissu(0xf06aa8)],[[rond(.134,-.075,.013)],tissu(0xffe28a)]]};

 // ── Cheveux. Ceux de la planche 01 : une calotte, puis de grands morceaux à facettes qui rebiquent, une mèche au milieu du front et un épi.
 function coupe(A,S,P){
  const pal=P.cheveu,at=(a,y,g)=>autour(S,y,a,g);
  // Le bord de la calotte passe au-dessus de l'oreille, puis descend derrière elle jusqu'à la nuque.
  const N=16,bord=a=>{a=abs(a>PI?a-TAU:a);return a<.8?.13:a<1.3?mix(.13,.05,(a-.8)/.5):mix(.05,-.17,sat((a-1.95)/.6))},R=[[0,-.004],[.02,.03],[.35,.055],[.75,.062]].map(([k,g])=>Array.from({length:N},(_,i)=>{const a=(i-.5)*TAU/N;return at(a,mix(bord(a),.2,k),g)})),dome=(y,r)=>Array.from({length:N},(_,i)=>{const a=(i-.5)*TAU/N;return [r*sin(a),y,r*1.08*cos(a)-.016]});
  A.hull([...R,dome(.262,.205),dome(.312,.13),dome(.335,.05)],pal,{bas:false,ao:(i,j)=>j<3?.4:j>4?0:.1});
  // De grands morceaux couchés vers l'arrière, du front à la nuque, qui laissent l'oreille libre ; seule leur pointe quitte la tête. [trois points sur la tête (angle, hauteur), pointe (angle, hauteur, rayon), demi-largeur]
  for(const [l,[a,y,r],w] of [[[[2.0,.0],[2.32,-.07],[2.5,-.13]],[2.55,-.205,.27],.07],[[[2.5,.0],[2.8,-.08],[2.95,-.14]],[2.98,-.215,.27],.08],[[[1.75,.13],[2.2,.04],[2.55,-.03]],[2.72,-.1,.4],.1],[[[1.05,.17],[1.5,.12],[1.95,.075]],[2.2,-.01,.41],.075],
   [[[1.5,.26],[2.2,.17],[2.7,.09]],[2.92,.03,.43],.115],[[[.6,.27],[1.15,.215],[1.6,.165]],[1.88,.085,.41],.09],[[[1.2,.3],[1.85,.25],[2.35,.19]],[2.6,.16,.41],.1]])for(const s of [-1,1]){
   const p=l.map(([a,y],i)=>at(s*a,y,[.03,.066,.07][i])),q=[r*sin(s*a),y,r*cos(a)],u=p[2],m=[mix(u[0],q[0],.45),mix(u[1],q[1],.62),mix(u[2],q[2],.45)];
   morceau(A,[...p,m,q],w,.05,pal,{forme:[.35,1,1,.7,.03],libre:.28,ao:y<-.15?.3:0})}
  // La frange part d'une raie un peu à droite du milieu, tombe des deux côtés et laisse le front ouvert.
  const f=(l,w,o)=>morceau(A,l,w,.034,pal,{forme:[.8,1,.95,.62,.04],libre:.3,...o}),x0=-.03;
  f([[x0,.29,.1],[x0+.035,.235,.215],[.05,.13,.262],[.055,.02,.25]],.056,{ao:-.08});
  f([[x0+.03,.292,.08],[.09,.232,.2],[.15,.13,.215],[.19,.0,.165]],.07);f([[x0+.05,.285,.04],[.15,.225,.13],[.215,.12,.12],[.243,-.03,.07]],.07,{ao:.1});
  f([[x0-.01,.292,.09],[-.085,.235,.205],[-.14,.14,.215],[-.175,.03,.18]],.062,{ao:.04});f([[x0-.03,.285,.05],[-.145,.225,.14],[-.212,.12,.125],[-.243,-.03,.07]],.072);
  // L'épi rebelle.
  morceau(A,[[0,.27,.02],[-.024,.335,.04],[-.024,.4,.04],[.011,.455,.008],[.06,.475,-.035],[.12,.445,-.088]],.052,.045,pal,{forme:[.42,.75,1,.95,.6,.02],libre:1,ao:-.05,volute:[.66,0,.75]});
 }
 // Les autres coiffures sont celles de coiffures.js, peintes et posées sur ce crâne. Un chapeau aplatit la première.
 function coiffe(A,d,P,S){
  const style=nom(wardrobe.STYLES,d.coiffure),extra=nom(EXTRAS,d.accessoire),C=wardrobe.tones(d);
  if(style==='ebouriffe'&&!['casquette','bonnet','nageur','bandeau','visiere'].includes(extra))return coupe(A,S,P);
  coiffures.tailler(style,extra,{S:anneaux(S),around:wardrobe.around,F:(a,b,e,pal)=>A.tri(a,b,e,pal,{mou:p=>p.brin?1:p.libre??0}),col:P.cheveu,ombre:poil(vers(C.hair,0x000000,.12)),clair:poil(vers(C.hair,0xff9a5a,.07)),lien:P.accent});
 }
 // Ce qu'il porte sur la tête a la forme des accessoires des habitants (apparence.js) : ellipsoïdes, coques et barres, repeintes ici.
 function chapeau(A,d,P,S){
  // Dans la coupe de la planche 01, les barrettes se pincent sur la mèche du front.
  const extra=nom(EXTRAS,d.accessoire);if(extra==='barrettes'&&nom(wardrobe.STYLES,d.coiffure)==='ebouriffe'){for(const y of [.14,.085])A.tube([[.1+(.14-y)*.3,y+.012,.25],[.2+(.14-y)*.3,y-.012,.2]],[.016,.016],4,P.accent);return}
  if(extra==='masque')return tenues.masque(A,P,S);
  const pal=c=>tissu(c),R=(c,a,b,r,q,n)=>A.tube([a,b],[r,q],n,pal(c)),O=(c,x,y,z,a,b,e)=>A.hull([[-.97,.24],[-.7,.72],[0,1],[.7,.72],[.97,.24]].map(([h,k])=>A.ring(y+h*b,a*k,e*k,x,z,8)),pal(c)),L=(c,l,n)=>A.hull(l.map(([y,x,z,cx=0,cz=0])=>A.ring(y,x,z,cx,cz,n)),pal(c));
  wardrobe.headwear(d,anneaux(S),wardrobe.tones(d),{L,O,R,F:(a,b,e,c)=>A.tri(a,b,e,pal(c))});
 }

 // ── Outils de couture. Buste en vraie grandeur, hanches à y 0, face à +z ; membres de l'articulation (0) à la suivante (1), +x devant la jambe et derrière le bras.
 const xy=p=>[p[0],p[1]],FACES={uv:xy,tag:i=>i<3||i>9?'devant':'dos'},LONG={uv:xy,tag:'tissu'};
 const partout=(A,l,pal,o)=>{for(const t of ['devant','dos'])A.decouper(t,l,pal,o)},bandes=l=>l.map(([a,b])=>rect(-1,1,a,b)),deux=f=>[-1,1].flatMap(f);
 // Un tour du cou : r son rayon, il plonge de av devant.
 const cou=(y,r,av=.03)=>Array.from({length:12},(_,i)=>{const a=(i-.5)*TAU/12,c=cos(a);return [r*sin(a),y-av*max(0,c),r*c]});
 // Un buste droit, des hanches aux épaules. k : son ampleur.
 function buste(A,pal,{bas=-.045,k=1,large=.248,dessous=pal}={}){
  const R=[[bas+.03,large-.03,(large-.03)*.83],[bas,large,large*.84],[bas*.4+.07,large*.995,large*.845,.003],[.2,.215*k,.188*k,.006],[.32,.2*k,.176*k,.007],[.44,.186*k,.158*k,.002],[.535,.15,.122,-.008],[.592,.092,.094,-.004]];
  A.hull(R.map(([y,x,z,c=0],j)=>A.ring(y,x,z,0,c,12,j>1&&j<6?.012:0,j*.7)),(i,j)=>j===1?dessous:pal,{bas:false,haut:false,...FACES,ao:(i,j)=>j===3&&i%4===1?.2:j===4&&i%5===2?.14:0});A.lisser();
 }
 // Le même, resserré en bas : il blouse sur un bord-côte ou sur le tee-shirt du dessous.
 function blouson(A,P,pal=P.haut){
  const B=[[.05,.19,.15,0,0],[.018,.22,.18,0,0],[.045,.238,.2,0,.02],[.15,.246,.208,.004,.03],[.27,.222,.192,.008,.02],[.38,.194,.168,.006,.02],[.47,.182,.15,0,.01],[.535,.15,.122,-.008,0],[.59,.09,.09,-.012,0]];
  A.hull(B.map(([y,x,z,c,p],j)=>A.ring(y,x,z,0,c,12,p,j*.7)),(i,j)=>j===1?P.creux:pal,{bas:false,haut:false,...FACES,ao:(i,j)=>j===2?.22:j===3&&i%3===1?.26:0});A.lisser();
  partout(A,[[[.02,.1],[.13,.13],[.17,.2]],[[-.16,.06],[-.05,.1],[-.17,.17]]],pal,{ao:.42,seul:[pal]});
 }
 const ceinture=(A,pal)=>{A.hull([[-.03,.2,.16],[-.066,.222,.18],[-.074,.234,.192],[.05,.226,.184]].map(([y,x,z],j)=>A.ring(y,x,z,0,0,12,j>1?.012:0,3)),pal,{bas:false,haut:false,uv:xy,tag:'cote',ao:(i,j)=>j===1?.5:j===3?.12:0});A.lisser()};
 const encolure=(A,pal)=>A.hull([cou(.565,.1),cou(.602,.098,.036),cou(.605,.082,.036),cou(.57,.078)],pal,{bas:false,haut:false});
 const montant=(A,pal,dedans,h=.66)=>A.hull([cou(.555,.104),cou(h,.112,.05),cou(h+.002,.094,.05),cou(.575,.08)],(i,j)=>j===3?dedans:pal,{bas:false,haut:false,ao:(i,j)=>j===3?.2:0});
 // Un col de chemise : une bande rabattue autour du cou, qui finit en deux pointes devant. ouvre : écart des pointes.
 function col(A,pal,ouvre=.05){
  for(const s of [-1,1])A.gaine([[PI,.632,.082,.545,.128],[2.65,.632,.083,.545,.132],[2.2,.63,.083,.545,.138],[1.45,.618,.087,.54,.152],[.85,.596,.094,.52,.163],[.36+ouvre,.566,.104,.455,.172]].map(([a,y0,r0,y1,r1])=>{const p=(y,r,q=a)=>V(s*r*sin(q),y,r*cos(q)*.96);return [p(y0+.008,r0+.006),p(y1,r1,min(PI,a+.12)),p(y1-.004,r1-.014,min(PI,a+.12)),p(y0-.012,r0-.008)]}),pal,{ao:(k,j)=>k===2?.4:0});
 }
 const boutons=(A,pal,x,ys,r=.0105)=>A.decouper('devant',ys.map(y=>rond(x,y,r)),pal);
 // Une coque ouverte devant, avec sa doublure (story/corps.js), dont les faces se laissent découper.
 const ouverte=(A,rangs,ouvre,pal,dedans)=>{coque((a,b,c,p)=>A.tri(a,b,c,p,{uv:[a,b,c].map(xy),tag:p===dedans?'':a[2]+b[2]+c[2]>0?'devant':'dos'}),rangs,rangs.map(()=>ouvre),pal,dedans,{n:13,ep:.014});A.lisser()};
 // Sans manches : la peau revient aux épaules et au cou, large : écart des bretelles.
 const bretelles=(A,P,large)=>{for(const [e,pal] of [[0,P.accent],[.012,P.peau]])partout(A,[...deux(s=>[[[s*(large+e),.62],[s*(large+.014+e),.46+e*.5],[s*(large+.05+e),.36+e],[s*.3,.36+e],[s*.3,.62]]]),[[-.06+e,.62],[.06-e,.62],[.045-e,.48+e],[-.045+e,.48+e]]],pal)};

 // ── Les hauts. manche : voir BRAS. poignet, tissuManche : couleurs, celles du haut sinon. nappes : ce qui pend et bouge.
 const SURCHEMISE=[[.15,.246,.212,.212,0,.004],[.28,.226,.198,.196,0,.008],[.4,.204,.18,.176,0,.006],[.5,.18,.146,.15],[.565,.128,.112,.118,0,-.006]],OUVRE=.46;
 const HAUTS={
  tee:{manche:'courte',veste(A,P){buste(A,P.haut,{dessous:P.creux});encolure(A,P.accent)}},
  capuche:{manche:'longue',veste(A,P){
   ceinture(A,P.accent);blouson(A,P);A.decouper('devant',ETOILE(-.085,.4,.066,.05,.0145),P.or);
   // La capuche tombée : un bourrelet autour du cou, ouvert en pointe devant, un sac de tissu derrière.
   const tour=(fy,fx,fv,fr)=>Array.from({length:12},(_,i)=>{const a=(i-.5)*TAU/12,c=cos(a),k=sat(-c);return [fx*sin(a),fy(c,k),c>0?fv*c:fr*c]});
   A.hull([tour((c,k)=>c>0?.475-.02*c:.475-.13*k*k,.135,.13,.135),tour((c,k)=>c>0?.555-.055*c*c:.545-.07*k*k,.188,.158,.205),tour((c,k)=>c>0?.625-.085*c*c:.63,.158,.128,.175),tour((c,k)=>c>0?.585-.085*c*c:.57,.1,.098,.09)],(i,j)=>j===3?P.creux:P.haut,{bas:false,haut:false,ao:(i,j)=>j===1?.3:j===2&&i%3===1?.18:0});
  }},
  sport:{manche:'longue',poignet:'accent',veste(A,P){
   ceinture(A,P.accent);blouson(A,P);partout(A,deux(s=>[[[s*.05,.62],[s*.075,.5],[s*.3,.36],[s*.3,.62]]]),P.accent,{seul:[P.haut]});A.decouper('devant',[rect(-.006,.006,0,.62)],P.craie);A.decouper('devant',ETOILE(-.09,.3,.044,.034,.01),P.craie);montant(A,P.haut,P.accent)},bandeManche:'accent'},
  chemise:{manche:'droite',poignet:'hautClair',veste(A,P){
   buste(A,P.haut,{bas:-.08,large:.256,dessous:P.creux});A.decouper('devant',[[[-.042,.62],[.042,.62],[0,.5]]],P.peau);A.decouper('devant',[rect(-.017,.017,-.12,.5)],P.hautClair,{seul:[P.haut]});boutons(A,P.accent,0,[.42,.31,.2,.09,-.02]);
   A.decouper('devant',[rect(-.145,-.055,.29,.39)],P.haut,{ao:.22});A.decouper('devant',[rect(-.145,-.055,.372,.39)],P.hautClair);col(A,P.hautClair,.02)}},
  debardeur:{manche:'nue',veste(A,P){buste(A,P.haut,{dessous:P.creux});bretelles(A,P,.095)}},
  raye:{manche:'courte',rayures:'accent',veste(A,P){buste(A,P.haut,{dessous:P.creux});partout(A,bandes([[-.02,.05],[.12,.19],[.26,.33],[.4,.47]]),P.accent);encolure(A,P.accent)}},
  bombers:{manche:'longue',poignet:'accent',veste(A,P){
   ceinture(A,P.accent);blouson(A,P);A.decouper('devant',[[[-.045,.62],[.045,.62],[.026,0],[-.026,0]]],P.craie);A.decouper('devant',deux(s=>trait([[s*.05,.62],[s*.03,0]],.007)),P.accent);A.decouper('devant',deux(s=>trait([[s*.1,.09],[s*.16,.2]],.009)),P.hautSombre);montant(A,P.accent,P.accentSombre,.64)}},
  uniforme:{manche:'droite',poignet:'craie',veste(A,P){
   buste(A,P.haut,{bas:-.08,large:.256,dessous:P.creux});A.decouper('devant',[[[-.072,.63],[.072,.63],[0,.26]]],P.craie);A.decouper('devant',[[[-.018,.56],[.018,.56],[.012,.49],[-.012,.49]],[[-.012,.49],[.012,.49],[.026,.36],[0,.31],[-.026,.36]]],P.accent);
   A.decouper('devant',deux(s=>[[[s*.066,.63],[s*.135,.56],[s*.128,.45],[s*.004,.25]]]),P.hautClair,{seul:[P.haut]});A.decouper('devant',trait([[0,.25],[.014,-.1]],.004),P.hautSombre);A.decouper('devant',deux(s=>[rect(s>0?.07:-.16,s>0?.16:-.07,.035,.055)]),P.hautClair,{seul:[P.haut]});boutons(A,P.or,.03,[.18,.08],.0125);A.decouper('devant',ETOILE(-.115,.38,.04,.032,.01),P.or);col(A,P.craie,.02)}},
  kimono:{manche:'kimono',veste(A,P){
   buste(A,P.haut,{bas:.03,k:1.04,dessous:P.creux});A.decouper('devant',[[[-.055,.63],[.055,.63],[0,.46]]],P.peau);A.decouper('devant',trait([[-.075,.63],[0,.44],[.06,.32]],.019),P.accent);A.decouper('devant',trait([[.075,.63],[0,.43],[-.16,.1]],.022),P.accent);encolure(A,P.accent);
   A.hull([[.035,.2,.17],[.04,.236,.206],[.105,.232,.202],[.11,.2,.17]].map(([y,x,z])=>A.ring(y,x,z,0,.004,12)),P.nuit,{bas:false,haut:false});A.tube([[-.05,.076,.214],[0,.07,.226],[.05,.076,.214]],[.024,.034,.024],5,P.nuit);for(const s of [-1,1])A.ruban([[s*.02,.07,.228],[s*.045,0,.246],[s*.06,-.09,.25]],[.02,.024,.026],.008,[0,0,1],P.nuit)},
   nappes:P=>[pan(etoffes.jupe({y:.06,w:.222,av:.192,bas:-.23,ample:1.16,n:14,rangs:4,tenue:.05}),P.haut,P.creux)]},
  technique:{manche:'longue',poignet:'accent',bandeManche:'hautSombre',veste(A,P){
   buste(A,P.haut,{bas:-.08,large:.256,k:1.03,dessous:P.creux});partout(A,[[[-.3,.42],[.3,.42],[.3,.62],[-.3,.62]]],P.hautSombre);A.decouper('devant',trait([[-.03,.62],[-.045,.43],[.07,.25],[.07,-.11]],.0075),P.accent);A.decouper('devant',[rect(-.16,-.06,.02,.12)],P.hautSombre);partout(A,bandes([[-.08,-.055]]),P.accent,{seul:[P.haut]});montant(A,P.haut,P.accent,.69)}},
  teddy:{manche:'longue',tissuManche:'craie',poignet:'accent',veste(A,P){
   ceinture(A,P.accent);A.decouper('cote',bandes([[-.045,-.022],[.002,.022]]),P.craie);blouson(A,P);A.decouper('devant',trait([[0,.62],[0,0]],.004),P.hautSombre);boutons(A,P.craie,.02,[.44,.33,.22,.11],.012);A.decouper('devant',ETOILE(-.095,.37,.062,.05,.016),P.craie);montant(A,P.accent,P.accentSombre,.635)}},
  basket:{manche:'nue',veste(A,P){
   buste(A,P.haut,{bas:-.09,large:.258,k:1.03,dessous:P.creux});partout(A,deux(s=>[rect(s>0?.17:-.3,s>0?.3:-.17,-.2,.4)]),P.accent);bretelles(A,P,.115);for(const [t,m] of [['devant',1],['dos',-1]])A.decouper(t,[rect(-.012,.022,.14,.36),[[-.012,.36],[-.05,.32],[-.05,.29],[-.012,.31]],rect(-.045,.055,.12,.15)].map(f=>f.map(([x,y])=>[m*x,y])),P.accent)}},
  rugby:{manche:'courte',rayures:'accent',veste(A,P){
   buste(A,P.haut,{bas:-.065,large:.254,k:1.03,dessous:P.creux});partout(A,bandes([[-.04,.07],[.18,.29],[.4,.5]]),P.accent);A.decouper('devant',[rect(-.018,.018,.4,.62)],P.craie);boutons(A,P.nuit,0,[.51,.44],.008);col(A,P.craie,.02)}},
  // La tenue de la planche 02 : chemise courte et large, ouverte sur un tee-shirt clair à manches longues.
  surchemise:{manche:'large',veste(A,P){
   buste(A,P.craie,{bas:-.02,large:.205,k:.93});A.hull([cou(.55,.09,.036),cou(.578,.088,.05),cou(.58,.078,.05)],P.craie,{bas:false,haut:false});A.decouper('devant',Array.from({length:14},(_,i)=>[[0,1],[1,1],[1,-1],[0,-1]].map(([q,e])=>{const a=(i+q)*TAU/14,r=.06+.0045*e;return [r*cos(a),.385+r*sin(a)]})),P.trait,{seul:[P.craie]});A.decouper('devant',deux(s=>[-1,1].flatMap(q=>trait([[s*.026-.012,.385-q*.013],[s*.026+.012,.385+q*.013]],.0036))),P.trait,{seul:[P.craie]});
   A.ruban([[-.065,.0,.2],[-.068,-.06,.222],[-.07,-.135,.226]],[.02,.021,.021],.006,[0,0,1],P.accent);
   ouverte(A,SURCHEMISE,OUVRE,P.haut,P.creux);A.decouper('dos',trait([[-.3,.415],[.3,.415]],.0035),P.creux,{seul:[P.haut]});A.decouper('dos',deux(s=>trait([[s*.075,.41],[s*.09,.1]],.003)),P.creux,{seul:[P.haut]});A.decouper('devant',[[[-.19,.355],[-.13,.355],[-.13,.361],[-.19,.361]]],P.creux,{seul:[P.haut]});boutons(A,P.creux,-.112,[.43,.33,.23],.0075);col(A,P.haut,.3)},
   nappes:P=>[pan(etoffes.manteau({haut:SURCHEMISE[0],ouvre:OUVRE,ouvreBas:.5,bas:-.125,ample:1.32,n:13,rangs:4,fente:null,tenue:.09,air:1.6}),P.haut,P.creux)]}
 };
 // Une nappe de tissu et son patron peint : endroit à grands plis, doublure sombre.
 function pan(coupe,pal,doublure,ao=(i,j)=>(i*2+j)%5?0:.16){return {coupe,patron:()=>patron(coupe,pal,{doublure,ao})}}

 // ── Les manches : le bras, puis l'avant-bras.
 const tuyau=(A,R,pal,s,o={})=>A.hull(R.map(([y,r,p=0],j)=>A.ring(y,r,r*.95,0,0,8,p,j+(s>0?2:0))),pal,{...LONG,...o});
 const NU={bras:[[-.2,.04],[-.13,.078],[-.01,.094],[.25,.088],[.6,.076],[1,.07],[1.08,.05]],avant:[[-.1,.045],[0,.07],[.22,.074],[.55,.062],[.9,.047],[1.08,.046]]};
 const BRAS=(A,P,s,H)=>{
  const m=P[H.tissuManche||'haut'],plis=(i,j)=>j===5&&i%2?.34:j===4&&i%4===1?.24:0,bande=()=>{if(H.bandeManche){A.lisser();A.decouper('tissu',[rect(-.03,.03,-.3,1.3)],P[H.bandeManche])}};
  ({longue(){tuyau(A,[[-.24,.045],[-.17,.092],[-.02,.118],[.3,.12],[.7,.128,.05],[.95,.124],[1.1,.1],[1.2,.05]],m,s,{ao:plis});bande()},
   droite(){tuyau(A,[[-.24,.045],[-.17,.09],[-.02,.112],[.3,.108],[.7,.108,.02],[.95,.104],[1.1,.09],[1.2,.05]],m,s,{ao:plis})},
   nue(){tuyau(A,NU.bras,P.peau,s)},
   courte(){tuyau(A,NU.bras,P.peau,s);tuyau(A,[[-.24,.045],[-.17,.092],[-.02,.12],[.3,.13],[.58,.146,.02],[.64,.145],[.635,.11]],m,s,{haut:false,ao:(i,j)=>j===6?.5:j===4&&i%3===1?.2:0});A.lisser();A.decouper('tissu',H.rayures?bandes([[.1,.25],[.42,.65]]):bandes([[.57,.65]]),P.accent,{seul:[m]})},
   large(){tuyau(A,[[.2,.08],[.7,.1],[1,.108],[1.1,.09],[1.2,.05]],P.craie,s);tuyau(A,[[-.24,.045],[-.17,.094],[-.02,.126],[.3,.14],[.68,.166,.02],[.9,.186,.015],[.905,.15]],m,s,{haut:false,ao:(i,j)=>j===6?.6:j===4&&i%3===1?.2:0})},
   retroussee(){BRAS(A,P,s,{...H,manche:'droite'})},
   kimono(){tuyau(A,[[-.24,.045],[-.17,.092],[-.02,.12],[.4,.132],[.8,.146,.02],[1.05,.14],[1.2,.09]],m,s,{ao:plis})}})[H.manche]();
 };
 const AVANT=(A,P,s,H)=>{
  const manche=(m,p)=>{ // elle bouffe et retombe sur le poignet
   tuyau(A,[[-.2,.05],[-.1,.108],[.1,.126,.015],[.42,.14,.015],[.68,.164,.05],[.8,.142,.015],[.86,.082]],m,s,{haut:false,ao:(i,j)=>j===6?.42:j===5?.22:j===3&&i%4===2?.28:0});if(H.bandeManche){A.lisser();A.decouper('tissu',[rect(-.03,.03,-.3,.8)],P[H.bandeManche])}
   tuyau(A,[[.85,.074],[.87,.086],[1,.082],[1.01,.06]],p,s,{bas:false,ao:(i,j)=>j===3?.6:.05});tuyau(A,[[.9,.045],[1.08,.046]],P.peau,s,{ao:.35})};
  ({longue(){manche(P[H.tissuManche||'haut'],P[H.poignet||H.tissuManche||'haut'])},large(){manche(P.craie,P.craie)},nue(){tuyau(A,NU.avant,P.peau,s)},courte(){tuyau(A,NU.avant,P.peau,s)},
   droite(){tuyau(A,[[-.2,.05],[-.1,.096],[.1,.108],[.42,.108,.02],[.8,.1],[.86,.098],[.87,.07]],P.haut,s,{haut:false,ao:(i,j)=>j===3&&i%4===2?.24:0});tuyau(A,[[.84,.07],[.86,.082],[.97,.08],[.98,.058]],P[H.poignet],s,{bas:false,ao:(i,j)=>j===3?.6:0});tuyau(A,[[.9,.045],[1.08,.046]],P.peau,s,{ao:.35})},
   retroussee(){tuyau(A,NU.avant,P.peau,s);tuyau(A,[[-.2,.05],[-.1,.096],[.06,.106],[.08,.118],[.2,.116],[.205,.08]],(i,j)=>j>2?P.hautClair:P.haut,s,{haut:false,ao:(i,j)=>j===5?.6:j===3?.2:0})},
   kimono(){tuyau(A,NU.avant,P.peau,s);tuyau(A,[[-.2,.05],[-.1,.12],[.1,.142],[.4,.158],[.54,.164],[.545,.13]],P.haut,s,{haut:false,ao:(i,j)=>j===5?.6:0});A.lisser();A.decouper('tissu',bandes([[.45,.55]]),P.accent,{seul:[P.haut]})}})[H.manche]();
 };

 // ── Les bas : la cuisse, puis la jambe. Le côté extérieur est à -z pour la jambe s 1.
 const CUISSE=[[-.12,.06],[-.03,.104],[.1,.118],[.4,.112],[.75,.092],[1,.084],[1.1,.05]],MOLLET=[[-.14,.05],[-.05,.078],[.06,.084],[.26,.09],[.52,.08],[.8,.064],[1.04,.062]],dehors=s=>s>0?4:0;
 const jambes=(A,R,pal,s,o={})=>A.hull(R.map(([y,r,p=.012],j)=>A.ring(y,r*1.04,r*.94,0,0,8,p,j*1.3+(s>0?3:0))),pal,{...LONG,...o});
 // Une chaussette, de y au soulier, avec ses rayures.
 const chaussette=(A,P,s,y,pal,raies,teinte)=>{const R=MOLLET.filter(r=>r[0]>y+.03);jambes(A,[[y+.004,.06,0],[y,MOLLET.findLast(r=>r[0]<=y+.03)[1]+.005,0],...R.map(([h,r])=>[h,r+.007,0])],pal,s,{bas:false});A.lisser();A.decouper('tissu',bandes(raies),teinte,{seul:[pal]})};
 const BAS={
  short:{cuisse(A,P,s){jambes(A,CUISSE,P.peau,s);jambes(A,[[-.13,.05],[-.05,.1],[.08,.136],[.3,.158],[.52,.176,.02],[.525,.14]],(i,j)=>i===dehors(s)?P.accent:P.bas,s,{haut:false,ao:(i,j)=>j===5?.6:j===4&&i%3===1?.2:0});A.lisser();A.decouper('tissu',bandes([[.48,.53]]),P.accent,{seul:[P.bas]})},
   jambe(A,P,s,nu){jambes(A,MOLLET,P.peau,s);if(!nu)chaussette(A,P,s,.62,P.craie,[[.67,.71]],P.accent)}},
  pantalon:{cuisse(A,P,s){jambes(A,[[-.13,.05],[-.05,.085],[.08,.114],[.32,.14],[.66,.152],[.92,.158,.035],[1.04,.152],[1.12,.1]],P.bas,s,{ao:(i,j)=>j===5&&i%3===1?.32:j===6?.25:0})},
   // Il s'élargit, se casse au-dessus de la cheville, bouffe une dernière fois et se resserre sur la chaussure.
   jambe(A,P,s,nu){jambes(A,[[.72,.074],[1.04,.07]],nu?P.peau:P.craie,s,{ao:.4});jambes(A,[[-.18,.06],[-.08,.11],[.05,.144],[.3,.186,.055],[.45,.158],[.62,.206,.055],[.74,.196,.055],[.815,.13],[.85,.122],[.855,.08]],(i,j)=>j>8?P.basSombre:P.bas,s,{ao:(i,j)=>j===4?(i%3?.42:.2):j===7?.36:j===6&&i%3===1?.25:0})}},
  jogging:{cuisse(A,P,s){jambes(A,[[-.13,.05],[-.05,.085],[.08,.114],[.32,.146],[.66,.15],[.92,.146,.03],[1.04,.14],[1.12,.1]],(i)=>i===dehors(s)?P.accent:P.bas,s,{ao:(i,j)=>j===5&&i%3===1?.28:0})},
   jambe(A,P,s,nu){jambes(A,[[.8,.066],[1.04,.066]],nu?P.peau:P.craie,s,{ao:.3});jambes(A,[[-.18,.06],[-.08,.11],[.05,.14],[.35,.146,.03],[.62,.142,.04],[.76,.13,.02],[.8,.09]],(i)=>i===dehors(s)?P.accent:P.bas,s,{haut:false,ao:(i,j)=>j===6?.4:j===4&&i%3===1?.25:0});jambes(A,[[.78,.08],[.8,.092],[.9,.086],[.905,.066]],P.basSombre,s,{bas:false})}},
  jupe:{cuisse(A,P,s){jambes(A,CUISSE,P.peau,s);jambes(A,[[-.13,.05],[-.05,.1],[.08,.124],[.4,.12],[.41,.1]],P.basSombre,s,{haut:false})},jambe(A,P,s,nu){jambes(A,MOLLET,P.peau,s);if(!nu)chaussette(A,P,s,.24,P.nuit,[[.28,.32]],P.accent)},
   nappes:P=>[pan(etoffes.jupe({y:.0,w:.206,av:.178,bas:-.33,ample:1.62,n:18,rangs:5,tenue:.03}),P.bas,P.basSombre,i=>i%2?.3:-.05)]},
  bermuda:{cuisse(A,P,s){jambes(A,CUISSE,P.peau,s);jambes(A,[[-.13,.05],[-.05,.1],[.08,.132],[.35,.152],[.7,.166,.02],[.9,.172,.02],[.905,.14]],P.bas,s,{haut:false,ao:(i,j)=>j===6?.6:j===5&&i%3===1?.25:0});A.lisser();A.decouper('tissu',bandes([[.85,.92]]),P.basSombre,{seul:[P.bas]});poche(A,P,s,.38,.62,.158)},
   jambe(A,P,s,nu){jambes(A,MOLLET,P.peau,s);if(!nu)chaussette(A,P,s,.62,P.craie,[[.67,.71]],P.accent)}},
  // Le bermuda de la planche 02 : il gonfle et se serre au genou, un cordon noué de côté.
  cargo:{cuisse(A,P,s){
    jambes(A,CUISSE,P.peau,s);jambes(A,[[-.13,.05],[-.05,.09],[.08,.122],[.35,.166],[.66,.196,.03],[.8,.2,.045],[.95,.158,.03],[.975,.146],[.97,.12]],P.bas,s,{haut:false,ao:(i,j)=>j===8?.6:j===6?(i%2?.34:.14):j===5&&i%3===1?.28:j===3&&i%4===1?.18:0});A.lisser();A.decouper('tissu',[...trait([[-.16,.3],[.02,.46],[.2,.36]],.006),...trait([[-.2,.62],[-.02,.5]],.006)],P.basSombre,{seul:[P.bas]});
    const z=-s*.166;for(const [x,l] of [[.03,.13],[-.03,.11]])A.tube([[0,.955,z],[x*.6,.955+l*.6,z*1.13],[x*1.1,.955+l,z*1.13],[x*.2,.955+l*1.35,z*1.1]],[.007,.008,.008,.007],4,P.basSombre);A.tube([[0,.93,z],[0,.985,z*1.05]],[.017,.015],5,P.basSombre)},
   jambe(A,P,s,nu){jambes(A,MOLLET,P.peau,s);if(!nu)chaussette(A,P,s,.13,P.nuit,[[.17,.215],[.255,.3]],P.craie)}}
 };
 const poche=(A,P,s,y0,y1,r)=>{const z=-s*r;A.gaine([[y0,.052,.01],[y0+.02,.058,.024],[y1,.06,.026],[y1+.01,.054,.008]].map(([y,x,e])=>[[x,0],[x,1],[-x,1],[-x,0]].map(([a,b])=>V(a,y,z-s*(b*e-.012)))),P.basSombre)};

 // ── Les chaussures, pointe vers +x. S : le tour du pied [x, z].
 const SEMELLE=[[0,.112],[.1,.126],[.2,.124],[.268,.09],[.29,0],[.268,-.082],[.2,-.116],[.1,-.118],[0,-.106],[-.105,-.094],[-.152,0],[-.105,.098]],tour=(y,k)=>SEMELLE.map(([x,z])=>[(x-.07)*k+.07,typeof y==='function'?y(x):y,z*k]);
 const tige=(A,sol,pal)=>{A.hull([tour(sol,.965),tour(x=>.006-max(0,x-.1)*.1,.965),SEMELLE.map(([x,z])=>[min(x,.235)*.9,.066-max(0,x-.08)*.36,z*.84]),SEMELLE.map(([x,z])=>[min(x,.13)*.76-.004,.1-max(0,x-.05)*.2,z*.8]),SEMELLE.map(([x,z])=>[min(x,.08)*.8-.006,.128,z*.72])],pal,{bas:false,uv:xy,tag:(i,j)=>j<4?'cote':'',ao:(i,j)=>j===3?.1:0});A.lisser()};
 const cheville=(A,R,pal,dedans)=>A.hull(R.map(([y,x,z,c=-.012])=>A.ring(y,x,z,c,0,8)),(i,j)=>j===R.length-1?dedans:pal,{bas:false,ao:(i,j)=>j===R.length-1?.5:0});
 const lacets=(A,pal,n,x0,y0,dx,dy,l)=>{for(let i=0;i<n;i++){const x=x0-i*dx,y=y0+i*dy;A.tube([[x,y-.014,-l],[x+.012,y+.006,0],[x,y-.014,l]],[.0085,.0105,.0085],4,pal)}};
 const PIEDS={
  basses(A,P){
   const sol=x=>x>.18||x<-.09?-.038:-.058;A.hull([tour(-.119,.95),tour(-.11,1.02),tour(sol,1.05),tour(x=>sol(x)+.004,.97)],P.gomme,{haut:false,ao:(i,j)=>j===1?.3:0}); // semelle crantée
   tige(A,sol,P.soulier);A.decouper('cote',[[[-.092,.034],[-.012,.07],[.12,.012],[.098,-.04]],[[.14,.024],[.24,-.004],[.2,-.012],[.15,-.004]]],P.accent);
   cheville(A,[[.09,.086,.083],[.15,.082,.08],[.185,.088,.084],[.186,.066,.064]],P.soulier,P.soulier);A.tube([[.165,.01,0],[.1,.09,0],[.092,.2,0]],[.05,.054,.046],4,P.soulier);
  },
  // Les grandes baskets de la planche 02 : semelle à deux étages, talon noir, bout et talon de couleur, grosse languette.
  montantes(A,P){
   const sol=x=>-.052;A.hull([tour(-.119,.98),tour(-.112,1.05),tour(-.094,1.07)],P.nuit,{haut:false});A.hull([tour(-.094,1.055),tour(-.06,1.065),tour(sol,.98)],P.craie,{bas:false,haut:false,uv:xy,tag:'gomme'});A.lisser();A.decouper('gomme',[[[-.3,-.1],[-.005,-.1],[-.045,-.04],[-.3,-.04]]],P.nuit);
   tige(A,sol,P.soulier);A.decouper('cote',[[[.08,-.06],[.3,-.06],[.3,-.012],[.15,-.004]],[[-.2,-.06],[-.03,-.06],[-.055,.075],[-.2,.075]]],P.accent);A.decouper('cote',trait([[.05,-.05],[.02,.02],[.1,.03]],.004),P.soulierSombre,{seul:[P.soulier]});
   cheville(A,[[.08,.098,.095,-.018],[.13,.092,.09,-.02],[.2,.104,.098,-.026],[.232,.098,.092,-.03],[.232,.07,.066,-.03]],P.soulier,P.accentSombre);
   A.tube([[.15,.03,0],[.095,.12,0],[.088,.215,0],[.1,.268,0]],[.05,.056,.058,.044],4,P.accent,{plat:.9});A.tube([[.112,.2,0],[.13,.256,0]],[.028,.024],4,P.accentSombre);lacets(A,P.craie,4,.198,.03,.026,.042,.058);
  },
  bottines(A,P){
   const sol=x=>-.05;A.hull([tour(-.119,.97),tour(-.11,1.05),tour(-.066,1.055),tour(sol,.98)],P.nuit,{haut:false});tige(A,sol,P.soulier);A.decouper('cote',[[[.13,-.06],[.3,-.06],[.3,.05],[.16,.05]]],P.soulierSombre);
   cheville(A,[[.08,.098,.094],[.15,.09,.088],[.151,.07,.07]],P.soulier,P.soulierSombre);A.tube([[.165,.01,0],[.11,.09,0],[.085,.17,0]],[.05,.056,.05],4,P.soulier);lacets(A,P.jaune,3,.185,.04,.03,.042,.05);
  },
  course(A,P){
   const sol=x=>x<0?-.036:-.058+.05*max(0,x-.2);A.hull([tour(x=>x>.2?-.1:-.119,.9),tour(-.1,1.04),tour(sol,1.03),tour(x=>sol(x)+.004,.96)],P.craie,{haut:false,uv:xy,tag:'gomme'});A.lisser();A.decouper('gomme',[[[-.3,-.13],[.32,-.13],[.32,-.104],[-.3,-.09]]],P.accent);
   tige(A,sol,P.soulier);A.decouper('cote',[...trait([[-.1,.07],[0,-.03]],.014),...trait([[-.03,.08],[.07,-.03]],.014)],P.accent);A.decouper('cote',[[[.19,-.05],[.3,-.05],[.3,.03],[.21,.03]]],P.soulierSombre);
   cheville(A,[[.09,.084,.08],[.14,.08,.076],[.165,.086,.08],[.166,.064,.06]],P.soulier,P.accent);A.tube([[.16,.012,0],[.1,.09,0],[.092,.176,0]],[.046,.05,.04],4,P.accent);lacets(A,P.craie,3,.17,.03,.028,.03,.05);
  },
  sandales(A,P){
   A.hull([tour(-.119,.92),tour(-.112,.97),tour(-.088,.96)],P.cuir);A.hull([tour(-.09,.86),SEMELLE.map(([x,z])=>[x*.9,-.045-max(0,x-.12)*.12,z*.8]),SEMELLE.map(([x,z])=>[min(x,.2)*.8,.012-max(0,x-.05)*.3,z*.66]),SEMELLE.map(([x,z])=>[max(-.085,min(x,.1)*.7),.045,z*.58]),SEMELLE.map(([x,z])=>[max(-.055,min(x,.07)*.62),.1,z*.45])],P.peau);
   for(const [x,y,l] of [[.16,-.03,.092],[.05,.03,.084]])A.tube([[x-.01,-.085,-l-.01],[x,y-.02,-l*.9],[x+.005,y+.028,0],[x,y-.02,l*.9],[x-.01,-.085,l+.01]],[.018,.02,.021,.02,.018],4,P.soulier);
  }
 };

 // ── Les pièces du corps, pour une fiche. Un adulte porte la même garde-robe, avec un pantalon droit, une jupe longue et des souliers simples (story/tenues.js).
 const GRANDS={pantalon:'droit',jupe:'longue',basses:'ville'},coupeDe=(d,l,v)=>{const n=nom(l,v);return d.adulte&&GRANDS[n]||n},haut=d=>HAUTS[nom(TOPS,d.haut)],bas=d=>BAS[coupeDe(d,LOWS,d.bas)];
 const pieces=(d,F)=>{
  const H=haut(d),B=bas(d),soulier=coupeDe(d,SHOES,d.chaussures),extra=nom(EXTRAS,d.accessoire),nu=soulier==='sandales';
  return {
   visage(A,P){
    if(extra!=='masque')for(const c of [-1,1]){ // oreilles décollées, un creux plus rouge
     const or=(k,e)=>[[.05,.03],[.072,-.005],[.062,-.05],[.01,-.066],[-.055,-.045],[-.072,-.008],[-.04,.028]].map(([y,z])=>V(c*(.196+e*(1+z*-5)*.5),-.035+y*k*F.oreille*1.22,-.035+z*k*F.oreille*1.2));
     A.gaine([or(.7,-.02),or(1.06,.07),or(.92,.1)],P.oreille);A.gaine([or(.66,.098),or(.5,.104)],P.oreille,{ao:.55})}
    const q=(x,y,z)=>[x*F.nez,-.079+(y+.079)*F.nez,.205+(z-.205)*F.nez],n=(a,b,c,ao=0)=>A.tri(a,b,c,P.rose,{ao}),h=q(0,-.028,.207),b=q(0,-.079,.249),u=q(0,-.1,.208);for(const c of [-1,1]){const w=q(c*.025,-.09,.203),o=q(c*.014,-.045,.206);c>0?(n(h,o,b,.12),n(o,w,b,.12),n(b,w,u,.55)):(n(h,b,o),n(o,b,w),n(b,u,w,.55))}
    coiffe(A,d,P,F.profil);chapeau(A,d,P,F.profil);H.tete?.(A,P,F.profil);
   },
   veste(A,P){
    A.hull([[.47,.11,.09],[.56,.076,.076],[.64,.066,.068],[.74,.07,.072],[.82,.06,.062]].map(([y,x,z],j)=>A.ring(y,x,z,0,-.006+min(j,3)*.006,9)),P.peau,{ao:(i,j)=>j>=2?.4:.1});
    A.hull([[-.23,.09,.1],[-.15,.185,.148],[-.05,.212,.165],[.03,.2,.155]].map(([y,x,z],j)=>A.ring(y,x,z,0,0,10,.02,j)),P.bas,{ao:(i,j)=>j===3?.4:0});
    H.veste(A,P);if(extra==='echarpe')echarpe(A,P);
   },
   bras(A,P,s){H.bras?H.bras(A,P,s):BRAS(A,P,s,H)},'avant-bras'(A,P,s){H.avant?H.avant(A,P,s):AVANT(A,P,s,H)},
   main(A,P,s){
    // Grandes mains simples, doigts à peine pliés ; le héros a une bande blanche sur deux doigts de la main droite.
    const z=-s,peau=P[H.gant]||P.peau,o=(x,hy,hz,cy=0)=>[[1,.55],[.55,1],[-.55,1],[-1,.55],[-1,-.55],[-.55,-1],[.55,-1],[1,-.55]].map(([a,b])=>[x,cy+a*hy,b*hz]);
    A.hull([o(-.03,.046,.038),o(.03,.058,.044),o(.085,.076,.042),o(.128,.074,.034)],peau);
    for(let i=0;i<4;i++){const y=.056-i*.0375,l=[.118,.138,.13,.1][i],e=1+[.28,.1,.12,.34][i];A.tube([[.112,y,0],[.125+l*.35,mix(y,y*e,.4),z*.004],[.125+l*.66,y*e,z*.02],[.125+l,y*e,z*.042]],[.0215,.0225,.0205,.0145],5,(k,j)=>d.heros&&s>0&&(i===1||i===2)&&j===2?P.bande:peau,{ao:i%2?.12:0})}
    A.tube([[.0,.04,z*.01],[.05,.088,z*.026],[.1,.112,z*.04],[.142,.118,z*.052]],[.028,.0275,.0235,.0155],5,peau);
   },
   cuisse(A,P,s){B.cuisse(A,P,s)},jambe(A,P,s){B.jambe(A,P,s,nu);if(soulier==='bottines')jambes(A,[[.72,.075,0],[.715,.1,0],[.79,.104,0],[.8,.09,0],[1.02,.09,0]],(i,j)=>j<4?P.soulierSombre:P.soulier,s,{bas:false})},pied(A,P){PIEDS[soulier](A,P)}
  };
 };
 const echarpe=(A,P)=>{A.hull([[.52,.13,.13],[.545,.176,.168],[.61,.186,.18],[.655,.168,.164],[.66,.11,.11]].map(([y,x,z],j)=>A.ring(y,x,z,0,.006,10,.02,j)),P.accent,{bas:false,haut:false,ao:(i,j)=>j===1?.35:i%4===1?.2:0});A.ruban([[-.07,.58,.16],[-.085,.45,.2],[-.09,.3,.215]],[.04,.046,.05],.014,[0,0,1],P.accent);A.ruban([[-.02,.575,.165],[-.03,.47,.205],[-.028,.38,.215]],[.036,.042,.044],.014,[0,0,1],P.accentSombre)};

 // ── Les sacs. Chaque forme rend [ce qui reste sur le buste, le sac lui-même]. Les pin's sont placés pour un sac à dos (sac.js) : cadre dit où tombe son repère.
 // Une sangle plate le long d'un chemin posé sur le corps.
 const sangle=(A,pts,pal,l=.032)=>{const p=pts.map(q=>V(...q));A.gaine(p.map((q,i)=>{const t=p[min(p.length-1,i+1)].clone().sub(p[max(0,i-1)]).normalize(),n=V(q.x,i<2?.35:0,q.z);n.addScaledVector(t,-n.dot(t)).normalize();const w=t.clone().cross(n);return [[1,0],[.8,1],[-.8,1],[-1,0]].map(([a,b])=>q.clone().addScaledVector(w,a*l).addScaledVector(n,b*.014))}),pal,{ao:.1})};
 const FORMES={
  // Sangle de l'épaule gauche à la hanche droite, un cylindre à bouts corail dans le dos.
  besace:{cadre:{k:.62,x:-.1,y:.02-.27*.62,z:-.402+.4*.62},coudre(A,B,teinte){
   const toile=tissu(teinte),bout=[0xc8566a,0xee7466,0xfb8779,0xffa890];
   sangle(A,[[.125,.565,-.03],[.13,.55,.07],[.1,.48,.165],[.03,.36,.196],[-.06,.235,.212],[-.15,.13,.196],[-.222,.06,.1],[-.232,.03,0],[-.2,.03,-.13]],toile);sangle(A,[[.125,.565,-.03],[.12,.5,-.16],[.09,.42,-.21],[.02,.3,-.208],[-.05,.18,-.21],[-.09,.09,-.215]],toile);
   const c=[-.12,.02,-.29],ax=V(-1,-.16,.12).normalize(),h=V(0,1,0).addScaledVector(ax,-ax.y).normalize(),p=ax.clone().cross(h),an=(k,r)=>Array.from({length:8},(_,i)=>V(...c).addScaledVector(ax,k).addScaledVector(h,r*cos((i+.5)*TAU/8)).addScaledVector(p,r*.86*sin((i+.5)*TAU/8)));
   B.gaine([an(-.165,.07),an(-.15,.108),an(-.04,.122),an(.07,.126),an(.085,.126),an(.15,.108),an(.168,.066)],(k,j)=>j>4?bout:toile,{ao:(k,j)=>j===4?.2:0});B.tube([[-.02,-.06,-.36],[-.025,-.2,-.375],[-.01,-.34,-.37]],[.02,.024,.026],4,toile);
  }},
  dos:{cadre:{k:.88,x:0,y:.02,z:-.035},coudre(A,B,teinte){
   const toile=tissu(teinte),sombre=tissu(vers(teinte,0x201838,.4)),pale=tissu(vers(teinte,0xfff0dc,.2)),an=(y,w,av,ar,z=-.3)=>Array.from({length:12},(_,i)=>point([y,w,av,ar,0,z],(i-.5)*TAU/12));bretellesDos(A,sombre,.03);
   B.hull([an(-.05,.15,.08,.075),an(-.01,.2,.1,.1),an(.12,.212,.1,.115),an(.33,.202,.1,.105),an(.45,.165,.09,.08),an(.49,.09,.05,.04)].map(r=>r.map(([x,y,z])=>[x,y*.95+.01,z])),toile,{uv:xy,tag:(i,j)=>i>3&&i<9?'dos':'',ao:(i,j)=>j===1?.25:0});B.lisser();B.decouper('dos',trait([[-.2,.35],[0,.365],[.2,.35]],.007),sombre);
   B.hull([an(.03,.12,0,.05,-.385),an(.05,.142,0,.062,-.385),an(.2,.138,0,.06,-.385),an(.225,.12,0,.04,-.385)],pale,{uv:xy,tag:(i,j)=>j===2?'poche':'',ao:(i,j)=>j===1?.2:0});B.tube([[-.05,.43,-.3],[-.03,.485,-.31],[.03,.485,-.31],[.05,.43,-.3]],[.013,.014,.014,.013],4,sombre);
  }},
  cordon:{cadre:{k:.84,x:0,y:.03,z:-.045},coudre(A,B,teinte){
   const toile=tissu(teinte),corde=tissu(0xfbe9d6),an=(y,w,av,ar)=>Array.from({length:12},(_,i)=>{const r=point([y,w*(1+.05*(i%2)),av,ar,0,-.3],(i-.5)*TAU/12);return r});bretellesDos(A,corde,.012);
   B.hull([an(-.03,.12,.06,.06),an(.0,.17,.09,.1),an(.14,.186,.1,.118),an(.3,.165,.095,.1),an(.385,.075,.05,.045),an(.45,.11,.07,.07)],toile,{uv:xy,tag:(i)=>i>3&&i<9?'dos':'',ao:(i,j)=>j===4?(i%2?.4:.15):j===2&&i%3===1?.16:0});B.lisser();B.decouper('dos',[rect(-1,1,.045,.075)],corde);B.hull([an(.375,.08,.054,.05),an(.398,.08,.054,.05)],corde);
   for(const s of [-1,1])B.tube([[s*.02,.385,-.35],[s*.035,.3,-.412],[s*.04,.2,-.424]],[.007,.008,.009],4,corde);
  }}
 };
 const bretellesDos=(A,pal,l)=>{for(const s of [-1,1])sangle(A,[[s*.1,.44,-.2],[s*.105,.555,-.1],[s*.108,.572,.0],[s*.112,.52,.12],[s*.13,.4,.178],[s*.155,.24,.17],[s*.2,.12,.09],[s*.205,.07,-.06],[s*.1,.06,-.24]],pal,l)};
 const sacs=new Map(),couture=({forme,teinte})=>{const cle=forme+teinte;if(!sacs.has(cle)){const A=atelier(),B=atelier();FORMES[forme].coudre(A,B,teinte);sacs.set(cle,[A.geometrie(),B.geometrie()])}return sacs.get(cle)};

 // ── Montage. Un corps par fiche différente ; l'éditeur et la boutique en essaient beaucoup, les plus anciens s'effacent.
 const CLE=['heros','peau','cheveux','coiffure','accessoire','haut','bas','chaussures','palette','teintes','peint','monture','adulte','age','corps','tete','yeux','iris','sourcils','cils','barbe','rides','taille'],montes=new Map();
 function modele(d){
  const cle=JSON.stringify(CLE.map(k=>d[k]??0));let m=montes.get(cle);
  if(!m){
   const F=silhouette(d),P=palette(d),H=haut(d),B=bas(d);
   m=batir({proportions:F.proportions,profil:F.profil,palette:P,traits:{...F.traits,fard:[...(F.fard?.(P)||[]),...(H.fard?.(P)||[]),...(FARDS[d.peint]||[])].map(([l,p])=>[l.map(f=>f.map(([x,y])=>[x,y+(F.traits.haut||0)])),p])},pieces:pieces(d,F),tissus:[...(H.nappes?.(P)||[]),...(B.nappes?.(P)||[])].map(({coupe,patron})=>({patron,coupe:{...coupe,grille:coupe.grille.map(r=>r.map(p=>F.carrure?.veste(p)??p))}})),rayons:B.nappes?{cuisse:.09,jambe:.07}:{cuisse:.12*(F.membres||1),jambe:.1*(F.membres||1)},carrure:F.carrure,
    // Ce qu'il porte ne se lit pas dans la fiche mais dans la partie : voir dress.sac (monde.js).
    apres(rig,mat){rig.sac=sac=>{
     const [tenu,g]=couture(sac),{k,x,y,z}=FORMES[sac.forme].cadre,cadre=new T.Group(),pack=new T.Group(),o=new T.Mesh(g,mat),l=new T.Mesh(tenu,mat);cadre.scale.setScalar(k);cadre.position.set(x,y,z);
     if(sac.forme==='besace'){o.scale.setScalar(1/k);o.position.copy(cadre.position).multiplyScalar(-1/k)}o.castShadow=l.castShadow=true;pack.add(o);cadre.add(pack);rig.parts.veste.add(l,cadre);return pack}}});
   if(montes.size>=48)montes.delete(montes.keys().next().value);
  }else montes.delete(cle);
  montes.set(cle,m);return m;
 }
 return {SILHOUETTES,CRANE,HAUTS,BAS,PIEDS,outils:{tissu,anneaux,LONG,FACES,partout,bandes,deux,cou,buste,blouson,ceinture,encolure,montant,col,boutons,ouverte,pan,tuyau,NU,jambes,poche,rond,tige,cheville,lacets,tour,echarpe,CUISSE,MOLLET},forme:d=>modele(d).forme(d),piece:(quoi,M)=>modele(M.look).piece(quoi,M),habille:(rig,M)=>modele(M.look).habille(rig,M)};
})();
