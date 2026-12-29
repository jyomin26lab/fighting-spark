'use strict';
// HISTOIRE, LES TENUES UNIQUES. Celles qui n'appartiennent qu'à un personnage : on doit le reconnaître à sa seule silhouette, de loin et de dos.
// Chacune redessine les pièces qu'elle veut (haut, bras, avantBras, main, cuisse, jambe, pied, tete, cou, gant) et déclare ses étoffes ; le reste vient de story/corps.js.
(()=>{
 const {INK,WHITE,OR,ACIER,CUIR,COTES,neon,dark,light,tube,relief,painter,barre,eclat,coque,buste,dessous,MANTEAU,manche,avant,pantalon,main,pied,col,cols,revers,judogi,ourlet,rond,COSTUMES}=corps,{manteau,pan,noeud}=etoffes;
 const {sin,cos,PI,min,max,abs}=Math,TAU=PI*2,mix=(a,b,k)=>a+(b-a)*k;
 // Les quatre coins d'une pièce cousue du côté s, dans l'ordre attendu par pan().
 const carre=(s,x0,x1,y0,y1)=>{const [a,b]=s>0?[x0,x1]:[-x1,-x0];return [[a,y0],[b,y0],[b,y1],[a,y1]]};
 // La facette qui regarde dehors : z+ pour le bras gauche du personnage, l'inverse pour une jambe.
 const dehors=(i,s)=>i===(s>0?COTES-1:COTES/2-1)||i===(s>0?0:COTES/2);
 // Une bague autour d'un membre.
 const bague=(F,y0,y1,r0,r1,c)=>tube(F,[[y0,r0*.8],[y0,r0],[y1,r1],[y1,r1*.8]],c,{bas:false,haut:false});
 // Une plaque d'armure posée sur un membre : centre a (angle depuis +z), large de l, bombée.
 const plaque=(F,y0,y1,a,l,r,c,arete,bosse=.03)=>{const P=(u,y,e)=>[(r+e)*sin(a+u),y,(r+e)*cos(a+u)],m=(y0+y1)/2;const b=[P(-l,y0+.03,0),P(0,y0,.01),P(l,y0+.03,0),P(l*1.05,m,0),P(l*.8,y1-.02,0),P(0,y1,.01),P(-l*.8,y1-.02,0),P(-l*1.05,m,0)],k=P(0,m,bosse);b.forEach((p,i)=>{const q=b[(i+1)%8];F(k,q,p,i%2?c:light(c,.08));F(P(0,m,-.03),p,q,arete)})};

 // ── DR KANDA. Un manteau de laboratoire devenu manteau d'explorateur : ivoire, col droit, doublure turquoise, l'étoile du Spark dans le dos, des fioles qui luisent à la ceinture.
 const FEU=0xff8a2a,CIEL=0x39e6d0;
 COSTUMES.kanda={
  haut({F,t,e,V}){
   const G=0x2b3a5c,B=dessous(V);tube(F,B,(i,j)=>j===9?WHITE:j===8?G:i===2||i===8?dark(G,.85):G);const p=painter(relief(B),F),M=MANTEAU(1.04),q=painter(relief(M),F),dos=painter(relief(M),F,-1);
   // Chemise, cravate, gilet boutonné.
   p.plate([[-.09,.69],[0,.36],[.09,.69]],WHITE,.006);p.plate([[-.024,.62],[-.034,.44],[0,.36],[.034,.44],[.024,.62]],FEU,.014);p.plate([[-.032,.66],[.032,.66],[.022,.6],[-.022,.6]],dark(FEU,.82),.022);for(let i=0;i<4;i++)p.plate(rond(0,.3-i*.09,.013,.013),OR,.014);
   tube(F,[[-.085,.306,.228+V,.216],[-.075,.312,.234+V,.222],[-.02,.308,.23+V,.22],[-.01,.3,.222+V,.212]],CUIR,{bas:false,haut:false});barre(F,OR,[-.03,-.047,.235+V],[.03,-.047,.235+V],[.036,.016]);
   // La coque du manteau, puis le col droit qui encadre la mâchoire.
   const o=[.42,.42,.42,.44,.5,.62,.74];coque(F,M,o,(i,j)=>j===6?dark(t,.94):i===5||i===6?light(t,.0):t,e,{lisere:FEU});
   coque(F,[[.62,.262,.18,.21,0,-.012],[.71,.258,.2,.222,0,-.028],[.82,.32,.235,.3,0,-.058]],[.72,.62,.86],(i,j)=>j===1?dark(t,.92):t,e,{n:11,ep:.03,lisere:FEU});
   for(const s of [-1,1]){revers(F,M,s,e,.1,.13);
    // Pattes d'épaule, poches à rabat.
    barre(F,FEU,[s*.16,.665,-.01],[s*.3,.61,-.01],[.05,.014],[.05,.014],[0,0,1]);barre(F,OR,[s*.17,.68,-.01],[s*.19,.672,-.01],[.016,.014],[.016,.014],[0,0,1]);
    q.pan(carre(s,.2,.31,0,.15),dark(t,.93),.012,3,2);q.pan(carre(s,.19,.32,.12,.18),t,.026,3,1)}
   // Deux fioles de Spark dans la poche de poitrine : la seule lumière du costume, avec le cadran du bras.
   q.pan([[.2,.32],[.3,.32],[.3,.42],[.2,.42]],dark(t,.9),.018,3,2);for(const [x,c,h] of [[.225,CIEL,.51],[.27,FEU,.49]]){const z=relief(M)(x,.42)+.03;barre(F,neon(c,2.2),[x,.4,z],[x,h,z-.004],[.015,.015],[.015,.015],[1,0,0]);barre(F,ACIER,[x,h,z-.004],[x,h+.022,z-.004],[.017,.017],[.017,.017],[1,0,0])}
   // Dans le dos : l'étoile du Spark et la martingale.
   dos.star(0,.36,.21,FEU,OR,.014,.3);dos.pan([[.2,.05],[-.2,.05],[-.2,.11],[.2,.11]].map(([x,y])=>[-x,y]),e,.014,6,1);for(const s of [-1,1])dos.plate(rond(s*.16,.08,.018,.018),OR,.024);
  },
  bras({F,s,t}){tube(F,manche(1.1),(i,j)=>j===2||j===3?t:i===2?dark(t,.94):t);bague(F,-.02,.03,.178,.178,FEU)},
  avantBras({F,s,t,e,C}){
   tube(F,avant(1.1),t,{haut:false});
   // Grands revers de manche, retournés sur la doublure.
   tube(F,[[.94,.1],[.9,.168],[.88,.17],[.5,.152],[.48,.14]].reverse(),e,{bas:false,haut:false});bague(F,.86,.9,.172,.174,FEU);
   if(s<0)return;
   // Au bras gauche, le cadran qui mesure le Spark.
   tube(F,[[.18,.15],[.2,.172],[.44,.166],[.46,.14]],CUIR,{bas:false,haut:false});const z=.172;barre(F,ACIER,[0,.2,z],[0,.44,z-.006],[.075,.03],[.07,.03],[1,0,0]);barre(F,neon(CIEL,2),[0,.24,z+.026],[0,.4,z+.022],[.045,.01],[.045,.01],[1,0,0]);barre(F,OR,[.085,.26,z-.02],[.085,.32,z-.02],[.02,.02],[.02,.02],[1,0,0]);
  },
  gant:(s,C)=>s>0?0x4a3230:null,
  // Lunettes de protection relevées dans les cheveux, bouc taillé.
  tete({F,R,O,around,S,C}){
   const y=.17,g=.075,at=(a,dy=0,e=g)=>around(S,y+dy,a,e);for(let i=0;i<9;i++){const a=.5+i*(TAU-1)/9,b=.5+(i+1)*(TAU-1)/9;R(CUIR,at(a>PI?a-TAU:a),at(b>PI?b-TAU:b),.024,.024,4)}
   for(const s of [-1,1]){const c=at(s*.34,.03,.1),n=[sin(s*.3),.42,cos(s*.3)],d=(k)=>c.map((v,i)=>v+n[i]*k);R(OR,d(-.05),d(.03),.068,.068,8);R(0x20303c,d(.02),d(.036),.054,.054,8);R(neon(CIEL,1.5),d(.03),d(.042),.044,.038,8)}R(OR,at(-.09,.03,.13),at(.09,.03,.13),.016,.016,4);
   eclat(F,[-.036,-.196,.15],[.036,-.196,.15],[0,-.285,.165],C.hair,dark(C.hair,.7),.03);
  },
  etoffes:({t,e})=>[manteau({haut:MANTEAU(1.04)[0],ouvre:.42,ouvreBas:.6,bas:-1.0,ample:1.62,rangs:8,n:15,fente:2,tenue:.016,ep:.016,bord:FEU,col:(i,j)=>j===8?dark(t,.9):j===7?t:i%5===2?dark(t,.96):t,dedans:(i,j)=>j===8?dark(e,.7):e})]
 };

 // ── REN. Le terrain de quartier : maillot trop grand, veste nouée à la taille qui bat derrière lui, manchon de tireur, genouillère.
 COSTUMES.ren={
  haut({F,t,e,V}){
   const B=buste(1.1,-.17,V);tube(F,B,(i,j)=>i===2||i===8||i===1&&j<5||i===9&&j<5?e:j===8?WHITE:t);ourlet(F,B[0],WHITE);const p=painter(relief(B),F),q=painter(relief(B),F,-1);p.plate([[-.08,.7],[0,.57],[.08,.7]],dark(t,.8),.006);
   // L'éclair, devant en grand et derrière.
   for(const [P,s] of [[p,1],[q,-1]]){P.plate([[.075*s,.47],[-.085*s,.29],[-.005*s,.29]],WHITE,.014);P.plate([[-.075*s,.1],[.085*s,.3],[.0,.3]],WHITE,.014);P.plate([[-.005*s,.29],[.0,.3],[.085*s,.3],[.0,.29]],WHITE,.014)}
   // Les manches de la veste nouées devant.
   const K=0x2f49a8;tube(F,[[-.13,.375,.3+V,.285],[-.1,.395,.32+V,.305,0,0,.03],[-.045,.385,.31+V,.295,0,0,.03],[-.01,.35,.275+V,.265]],(i,j)=>i%3?K:dark(K,.88));barre(F,K,[-.075,-.075,.325+V],[.075,-.065,.325+V],[.06,.045],[.055,.045]);barre(F,dark(K,.85),[0,-.13,.35+V],[0,-.01,.35+V],[.034,.03],[.034,.03],[1,0,0]);
  },
  bras({F,s,t,e,C}){tube(F,corps.BRAS,(i,j)=>s>0&&j>5?e:C.skin);tube(F,[[-.215,.05],[-.16,.112],[-.09,.146],[-.05,.15]],(i,j)=>j===3?WHITE:t,{haut:false});if(s>0)bague(F,.44,.52,.132,.128,WHITE)},
  avantBras({F,s,e,C}){tube(F,[[-.2,.02],[-.13,.074],[0,.106],[.14,.112],[.32,.108],[.6,.088],[.86,.072],[1.03,.064]],(i,j)=>s>0&&j<7?dehors(i,s)?0xffb02a:e:C.skin);if(s>0)bague(F,.84,.88,.08,.078,WHITE);else{bague(F,.62,.84,.108,.104,WHITE);bague(F,.7,.76,.112,.11,e)}},
  cuisse({F,s,t,e,C}){const c=C.low;tube(F,[[0,.11],[.14,.148],[.34,.164,.16,.16,.008],[.6,.147,.143,.143,.008],[.84,.122],[1,.117],[1.12,.1],[1.2,.05]],C.skin);tube(F,[[-.1,.07],[-.05,.112],[.08,.156],[.3,.2,.196,.196,.004],[.6,.222,.216,.216,.004,0,.02],[.67,.228,.22,.22,.004,0,.03],[.665,.15]],(i,j)=>j===5?WHITE:dehors(i,-s)?t:c)},
  jambe({F,s,e,C}){
   tube(F,[[-.2,.03],[-.13,.082],[-.02,.108,.106,.106,.006],[.08,.11,.106,.106,.008],[.24,.116,.112,.112,-.014],[.4,.112,.108,.108,-.02],[.62,.088,.086,.086,-.012],[.84,.069],[1.03,.066]],C.skin);
   if(s>0){tube(F,[[-.17,.1],[-.16,.126],[-.02,.136,.13,.13,.008],[.14,.132,.126,.126,.004],[.15,.1]],(i,j)=>j===1||j===4?WHITE:e,{bas:false,haut:false});barre(F,0xffb02a,[.13,-.1,0],[.142,.08,0],[.05,.02],[.045,.02],[0,0,1])}
   tube(F,[[.56,.09],[.57,.102,.1,.1,-.008],[.8,.094],[.85,.09]],(i,j)=>j===2?WHITE:e,{bas:false,haut:false});tube(F,[[.8,.1],[.8,.124],[.88,.128],[1.05,.118]],(i,j)=>j===2?0xffb02a:WHITE,{bas:false,haut:false});
  },
  etoffes:({V,t})=>{const K=0x2f49a8;return [pan({s:-1,y:-.06,z:.29,bas:-.62,larg:k=>.36-.05*k,n:7,rangs:5,avance:.06,tenue:.008,ep:.018,col:(i,j)=>j===5?WHITE:i===2||i===3?light(K,.1):K,dedans:t}),
   ...[-1,1].map(s=>pan({x:s*.05,y:-.08,z:.35+V,bas:-.42-(s>0?.06:0),biais:s*.09,larg:k=>.045+.012*k,n:3,rangs:4,avance:.03,tenue:.004,ep:.022,col:(i,j)=>j===4?WHITE:K,dedans:dark(K,.7)}))]}
 };

 // ── FIONA. L'héritière du dojo : judogi blanc, haori lavande aux manches larges dont le bas suit chacun de ses gestes, longue ceinture noire à bouts d'or.
 const NUIT=0x33246e;
 COSTUMES.mei={
  haut(x){
   const {F,t,e,V}=x;judogi(x,INK,[[-.2,.29,.24+V,.21],...dessous(V)],.9);const M=MANTEAU(1.06),H=light(e,.42),dos=painter(relief(M),F,-1),o=[.78,.76,.72,.68,.66,.7,.8];coque(F,M,o,(i,j)=>j===6?dark(H,.9):H,NUIT,{lisere:e});
   // Le col châle descend droit de chaque côté, l'emblème du dojo dans le dos.
   coque(F,[[.6,.25,.18,.21,0,-.02],[.69,.235,.185,.21,0,-.03],[.76,.215,.17,.2,0,-.03]],[.66,.62,.7],e,NUIT,{n:11,ep:.028});
   dos.plate(rond(0,.36,.13,.13,10),WHITE,.012);for(let i=0;i<5;i++){const a=i*TAU/5,p=(r,b)=>[r*sin(a+b),.36+r*cos(a+b)];dos.plate([p(.02,0),p(.07,-.42),p(.108,-.12),p(.092,0),p(.108,.12),p(.07,.42)],e,.02)}dos.plate(rond(0,.36,.022,.022),OR,.026);
  },
  bras({F,e}){const H=light(e,.42);tube(F,[[-.22,.03],[-.17,.104],[-.05,.154],[.12,.168],[.4,.172],[.7,.18],[1,.186],[1.12,.17],[1.2,.1]],(i,j)=>j===3&&i%2?light(H,.2):H)},
  avantBras({F,s,e,t,C}){
   const H=light(e,.42);tube(F,[[-.2,.02],[-.13,.07],[0,.1],[.32,.106,.1],[.6,.086],[.86,.068],[1.03,.064]],C.skin,{n:10});tube(F,[[.3,.12],[.5,.124],[.66,.13],[.665,.09]],t,{bas:false});
   // La manche s'ouvre en cloche : large vers l'arrière, elle dégage la main.
   const R=[[-.2,.09],[-.1,.17],[.1,.196,.18,.18,.012],[.36,.236,.19,.19,.04],[.62,.276,.2,.2,.07],[.7,.284,.204,.204,.076]];tube(F,R,(i,j)=>j===5?e:(i+j)%4===0?light(H,.3):H,{haut:false,bas:false});tube(F,R.map(([y,a,b=a,c=b,x=0])=>[y,a-.014,b-.014,c-.014,x]).reverse(),NUIT,{haut:false,bas:false});tube(F,[[.7,.27,.19,.19,.076],[.7,.284,.204,.204,.076]],e,{bas:false,haut:false});
  },
  cuisse({F,s}){tube(F,pantalon(1.1),(i,j)=>dehors(i,-s)?0xd8d4f4:0xeef0ff)},
  etoffes:({t,e,V})=>{const H=light(e,.42);return [manteau({haut:MANTEAU(1.06)[0],ouvre:.78,ouvreBas:.95,bas:-.74,ample:1.45,rangs:6,n:13,fente:null,tenue:.014,ep:.014,bord:e,col:(i,j)=>j===6?e:j===5?(i%2?WHITE:H):j===4?(i%2?H:light(H,.3)):H,dedans:NUIT}),
   ...[-1,1].map(s=>pan({x:s*.035,y:.05,z:.29+V,bas:-.42-(s>0?.1:0),biais:s*.08,larg:()=>.036,n:2,rangs:5,avance:.05,tenue:.003,ep:.014,col:(i,j)=>j===5?OR:INK,dedans:0x2c2a3c}))]}
 };

 // ── KAÏ. Le rival : manteau nuit à col montant fendu en deux queues, doublure glace, une seule épaulière d'acier, les avant-bras bandés.
 const GLACE=0x9ad8ff;
 COSTUMES.kai={
  cou:0x0e1424,
  haut({F,t,e,V}){
   const N=0x0e1424,B=dessous(V);tube(F,B,(i,j)=>j===9?N:j===7&&(i<2||i>9)?dark(t,1.5):N);const p=painter(relief(B),F);p.plate([[-.1,.46],[0,.3],[.1,.46],[.1,.52],[0,.37],[-.1,.52]],GLACE,.012);p.ribbon([[-.06,.24],[0,.17],[.06,.24]],.014,dark(GLACE,.6),.012);
   tube(F,[[-.08,.31,.232+V,.22],[-.07,.316,.238+V,.226],[-.01,.31,.232+V,.22],[0,.3,.222+V,.21]],0x2a3350,{bas:false,haut:false});barre(F,ACIER,[-.045,-.04,.24+V],[.045,-.04,.24+V],[.04,.018]);
   const M=MANTEAU(1.05),q=painter(relief(M),F),dos=painter(relief(M),F,-1),o=[.62,.56,.5,.46,.5,.6,.7];coque(F,M,o,(i,j)=>j>=5?dark(t,.8):i===1||i===10?light(t,.06):t,GLACE,{lisere:ACIER});
   // Le col monte jusqu'à la joue, plus haut derrière.
   coque(F,[[.6,.27,.18,.215,0,-.015],[.72,.262,.2,.22,0,-.03],[.9,.305,.215,.29,0,-.055]],[.66,.58,.82],(i,j)=>j===1?dark(t,.8):t,GLACE,{n:11,ep:.03,lisere:ACIER});
   for(const s of [-1,1]){revers(F,M,s,dark(t,.7),.16,.08);q.ribbon([[s*.3,.58],[s*.27,.3],[s*.3,.0]],.01,GLACE,.012)}
   // Dans le dos, un seul trait de glace : une chute d'étoile.
   dos.plate([[0,.56],[.05,.4],[0,-.02],[-.05,.4]],GLACE,.014);dos.plate([[-.15,.42],[0,.45],[.15,.42],[0,.39]],GLACE,.018);
  },
  bras({F,s,t}){
   tube(F,manche(1.06),(i,j)=>dehors(i,s)&&j>2?dark(t,1.5):t);if(s<0)return bague(F,.3,.36,.166,.164,GLACE);
   // L'épaulière : trois lames qui se chevauchent.
   for(let k=0;k<3;k++){const y=-.21+k*.12,r=.176+k*.012-(k?0:.02);tube(F,[[y-.02,r*.62],[y+.05,r*1.04],[y+.15,r*1.12],[y+.155,r*.8]],(i,j)=>j===3?GLACE:(i+k)%3?ACIER:dark(ACIER,.84),{haut:false})}
  },
  avantBras({F,s,t}){tube(F,avant(.95),(i,j)=>j>=2?((i+j*2)%4?0xe8ecf6:0xc4cce0):t,{haut:false});for(const y of [.12,.3,.48,.66])bague(F,y,y+.05,.136-y*.02,.133-y*.02,0xf6f8ff);bague(F,.8,.88,.118,.112,GLACE)},
  gant:()=>0x1a2036,
  cuisse({F,s,C}){tube(F,pantalon(1),i=>dehors(i,-s)?light(C.low,.12):C.low);if(s<0){bague(F,.42,.5,.182,.18,0x2a3350);barre(F,0x2a3350,[.02,.4,.19],[.02,.6,.185],[.06,.035],[.055,.03],[1,0,0])}},
  jambe({F,C}){tube(F,[[-.2,.04],[-.13,.095],[0,.132],[.18,.138],[.3,.13]],C.low);tube(F,[[.16,.12],[.17,.156],[.24,.158],[.5,.146,.146,.146,-.01],[.8,.126],[1.05,.12]],(i,j)=>j<3?ACIER:i===2||i===3?0x2e3a5a:0x161c30,{bas:false,haut:false});plaque(F,.2,.62,PI/2,.62,.152,0xdfe6f4,dark(ACIER,.6))},
  etoffes:({t})=>[manteau({haut:MANTEAU(1.05)[0],ouvre:.62,ouvreBas:1.15,bas:-1.02,ample:1.55,rangs:8,n:13,fente:1,tenue:.012,ep:.016,bord:ACIER,col:(i,j)=>j===8?GLACE:i===0||i===12?dark(t,1.4):i%3===1?light(t,.05):t,dedans:(i,j)=>j===8?dark(GLACE,.7):GLACE})]
 };

 // ── NULL. Leur Spark a été arraché : noir de pierre, tissu déchiré, la lueur violette passe par les fentes.
 const V1=neon(0xa040ff,2.6),V2=neon(0x6a2ad0,1.7),PIERRE=[0x23232e,0x2d2d3a,0x1a1a24,0x343444];
 const masque=({F,around,S},fentes)=>{const at=(x,y,l=.045)=>{const a=Math.asin(max(-1,min(1,x/.2)));const p=around(S,y,a,l);return p};for(const [x0,y0,x1,y1,l] of fentes){const A=at(x0,y0),B=at(x1,y1);barre(F,V1,A,B,[l,.012],[l*.5,.01])}};
 // La sprinteuse : un seul grand pan déchiré sur l'épaule, un col d'éclats, des jambières effilées. Tout pointe vers l'arrière, comme si elle courait déjà.
 COSTUMES.null1={
  cou:INK,
  haut({F,t,e,V}){
   const B=buste(1.03,-.1,V);tube(F,B,(i,j)=>i===2||i===8?PIERRE[2]:j===4||j===5?dark(t,1.25):t);ourlet(F,B[0],INK);const p=painter(relief(B),F);
   // Le vide au cœur : un losange ouvert d'où partent les fêlures.
   p.plate([[0,.55],[.075,.43],[0,.29],[-.075,.43]],INK,.012);p.plate([[0,.52],[.05,.43],[0,.33],[-.05,.43]],V1,.02);p.ribbon([[.03,.38],[.1,.26],[.07,.16],[.15,.02]],[.011,.004],V2,.012);p.ribbon([[-.04,.4],[-.13,.33],[-.12,.22]],[.01,.004],V2,.012);p.ribbon([[.05,.47],[.16,.56]],[.01,.004],V2,.012);
   // La plaque de l'épaule droite retient le pan.
   tube(F,[[-.03,.33,.24+V,.23],[-.02,.345,.255+V,.245],[.05,.335,.245+V,.235],[.06,.3,.22+V,.21]],PIERRE[0],{bas:false,haut:false});barre(F,V1,[-.05,.015,.262+V],[.05,.015,.262+V],[.016,.012]);
   // Un col d'éclats, de plus en plus hauts vers l'arrière.
   for(let i=0;i<11;i++){const a=.55+i*(TAU-1.1)/10,k=(1-cos(a))/2,P=(b,r,y)=>[r*sin(b),y,r*cos(b)*.92-.02],h=.72+.1*k+.24*k*k+(i%2?.05:0),d=.34;eclat(F,P(a-.26,.2,.61),P(a+.26,.2,.61),P(a,.24+d*k*.55,h),PIERRE[i%4],i%2?V2:PIERRE[2],.022)}
  },
  bras({F,s,t}){tube(F,manche(.92),(i,j)=>dehors(i,s)&&j>3?V2:t);if(s<0){for(let k=0;k<3;k++){const y=-.2+k*.13;eclat(F,[.1,y+.03,.1*s],[-.1,y+.03,.1*s],[.04,y-.02+.2,s*(.25-.03*k)],PIERRE[k],V2,.03)}tube(F,[[-.23,.06],[-.15,.15],[0,.182],[.1,.178],[.105,.14]],(i,j)=>PIERRE[(i+j)%4])}},
  avantBras({F,s,t}){tube(F,avant(.88),t,{haut:false});plaque(F,.08,.92,s>0?0:PI,.75,.118,PIERRE[1],PIERRE[2],.04);bague(F,.84,.9,.11,.106,V2)},
  gant:()=>0x1a1a24,
  cuisse({F,s,C}){tube(F,pantalon(.9),(i,j)=>dehors(i,-s)?0x2a2150:j>5?dark(C.low,.86):C.low)},
  jambe({F,s,C}){tube(F,[[-.2,.03],[-.13,.09],[0,.118],[.2,.124,.12,.12,-.008],[.45,.116,.112,.112,-.012],[.7,.092],[1.04,.08]],C.low);
   // Jambière : une lame devant, une arête qui dépasse au mollet.
   tube(F,[[-.2,.05],[-.19,.13,.12,.12,.02],[-.04,.146,.134,.134,.016],[.2,.142,.134,.134,.004],[.6,.122,.114,.114],[.98,.102],[1,.07]],(i,j)=>i>4&&i<11&&(j<3||j>4)?null:PIERRE[(i+j)%4],{bas:false,haut:false});barre(F,V1,[.156,.06,0],[.118,.84,0],[.009,.012],[.006,.01],[0,0,1]);eclat(F,[-.1,.12,.05],[-.1,.12,-.05],[-.27,-.04,0],PIERRE[0],V2,.04)},
  tete(k){
   const {F,around,S}=k;masque(k,[[.03,-.02,.17,.045,.02],[-.03,-.02,-.17,.045,.02],[.03,-.06,-.035,-.17,.01]]);
   // Deux lames le long des tempes, couchées vers l'arrière.
   for(const s of [-1,1]){const p=y=>around(S,y,s*1.35,.035);eclat(F,p(.1),p(-.05),[s*.36,.2,-.3],PIERRE[1],V2,.03);eclat(F,p(-.03),p(-.13),[s*.33,-.04,-.24],PIERRE[3],PIERRE[2],.025)}
  },
  etoffes:({t})=>[(()=>{
   // Le pan déchiré : cousu de l'épaule droite au milieu du dos, il s'effiloche en pointes inégales.
   const n=9,rangs=6,g=Array.from({length:rangs+1},(_,j)=>Array.from({length:n},(_,i)=>{const k=j/rangs,u=i/(n-1),L=.95+(i%2?.22:-.1)+.16*sin(i*2.3),a=mix(PI*.62,PI*1.62,u),w=mix(.3,.42,k),q=mix(.235,.4,k);return [w*sin(a),.585-L*k-.03*abs(u-.45),q*cos(a)]}));
   return {grille:g,tenue:.006,air:1.25,ep:.014,bord:V1,col:(i,j)=>j===rangs?0x3a1c66:PIERRE[(i+j)%2?2:0],dedans:(i,j)=>j===rangs?V2:0x2a1650}})()]
 };
 // Le gardien : une forteresse. Épaulières, plastron, poings blindés, un seul œil.
 COSTUMES.null2={
  cou:INK,
  haut({F,t,V}){
   const B=buste(1.1,-.1,V);tube(F,B,t);ourlet(F,B[0],INK);const M=MANTEAU(1.08),p=painter(relief(M),F),dos=painter(relief(M),F,-1);
   for(const [P,s] of [[p,1],[dos,-1]]){for(const x of [-1,1]){const L=[[.02,.6],[.2,.62],[.29,.5],[.25,.34],[.02,.27]].map(([a,b])=>[a*x,b]);P.plate(L,PIERRE[x>0?1:3],.03);P.plate([[.03,.24],[.23,.3],[.21,.16],[.03,.12]].map(([a,b])=>[a*x,b]),PIERRE[0],.022)}P.ribbon([[0,.62],[0,.44],[0,.27],[0,.1]],[.014,.008],V1,.02)}
   p.plate([[0,.54],[.07,.44],[0,.34],[-.07,.44]],V1,.046);
   tube(F,[[-.1,.36,.275+V,.262],[-.09,.378,.292+V,.278],[.04,.366,.28+V,.268],[.05,.33,.25+V,.236]],(i)=>PIERRE[i%3?0:3],{bas:false,haut:false});barre(F,ACIER,[-.07,-.025,.3+V],[.07,-.025,.3+V],[.06,.024]);barre(F,V1,[-.03,-.025,.326+V],[.03,-.025,.326+V],[.022,.008]);
   coque(F,[[.6,.27,.19,.22,0,-.01],[.72,.29,.22,.25,0,-.02],[.84,.27,.21,.25,0,-.03]],[.5,.44,.6],(i,j)=>PIERRE[(i+j)%4],INK,{n:11,ep:.04});
  },
  bras({F,s,t}){tube(F,manche(1.02),t);
   // Épaulière carrée, débordante, fendue d'une lueur.
   tube(F,[[-.3,.1],[-.25,.21,.2,.2],[-.08,.27,.255,.255],[.14,.262,.25,.25],[.2,.23,.22,.22],[.205,.16]],(i,j)=>j===3&&dehors(i,s)?V1:PIERRE[(i*3+j)%4]);tube(F,[[.16,.17],[.2,.216],[.36,.212],[.4,.18],[.41,.14]],(i,j)=>PIERRE[(i+j*2)%4],{bas:false,haut:false});
   for(const x of [-.09,.09])eclat(F,[x-.05,-.2,s*.18],[x+.05,-.2,s*.18],[x*1.5,-.36,s*.26],PIERRE[3],PIERRE[0],.04)},
  avantBras({F,s}){tube(F,avant(1),INK,{haut:false});tube(F,[[.04,.13],[.08,.17],[.4,.186],[.8,.178],[.94,.15],[.95,.1]],(i,j)=>j===3&&dehors(i,s)?V2:PIERRE[(i+j)%4],{bas:false});bague(F,.44,.5,.196,.196,PIERRE[3])},
  main({F,s}){barre(F,PIERRE[1],[-.02,.0,-s*-.045],[.12,.0,-s*-.045],[.09,.02],[.085,.02]);},
  gant:()=>0x24242f,
  cuisse({F,s,C}){tube(F,pantalon(1.05),C.low);plaque(F,.08,.72,PI/2,.8,.17,PIERRE[0],PIERRE[2],.04)},
  jambe({F,s}){tube(F,[[-.2,.04],[-.13,.1],[0,.14],[.3,.14],[.8,.12],[1.04,.11]],INK);tube(F,[[.08,.13],[.1,.166],[.3,.172],[.7,.156],[1.0,.146],[1.05,.13]],(i,j)=>PIERRE[(i*3+j)%4],{bas:false});plaque(F,-.2,.14,PI/2,.8,.146,PIERRE[3],PIERRE[2],.06);barre(F,V2,[.178,.2,0],[.162,.7,0],[.012,.012],[.01,.012],[0,0,1])},
  tete(k){const {F,around,S}=k;const c=around(S,.0,0,.045);masque(k,[[-.17,.02,-.09,.0,.022],[-.09,.0,0,-.008,.026],[.09,.0,0,-.008,.026],[.17,.02,.09,.0,.022]]);barre(F,INK,[c[0],c[1]-.03,c[2]+.012],[c[0],c[1]+.03,c[2]+.012],[.036,.02],[.036,.02],[1,0,0]);barre(F,neon(0xe0a0ff,3),[0,-.02,c[2]+.03],[0,.02,c[2]+.03],[.018,.01],[.018,.01],[1,0,0]);
   // Un heaume : arcade lourde, crête basse, protège-nuque.
   for(let i=-4;i<4;i++){const a=i*.36,p=around(S,.075,a,.05),q=around(S,.075,a+.36,.05),r=around(S,.2,a,.045),t=around(S,.2,a+.36,.045);F(p,q,r,PIERRE[abs(i)%4]);F(r,q,t,PIERRE[abs(i+1)%4]);const u=around(S,.05,a,.09),v=around(S,.05,a+.36,.09);F(u,v,p,PIERRE[3]);F(p,v,q,PIERRE[3]);F(v,u,p,INK);F(v,p,q,INK)}
   for(let i=4;i<14;i++)for(const [y0,y1] of [[-.2,-.06],[-.06,.09]]){const a=i*.36,b=min(a+.36,TAU-1.44),A=a>PI?a-TAU:a,B=b>PI?b-TAU:b;if(a>TAU-1.45)continue;const p=around(S,y0,A,.05),q=around(S,y0,B,.05),r=around(S,y1,A,.05),t=around(S,y1,B,.05);F(p,q,r,PIERRE[i%4]);F(r,q,t,PIERRE[(i+1)%4]);F(q,p,r,INK);F(q,r,t,INK)}
   for(const s of [-1,1])eclat(F,[s*.2,.1,.08],[s*.23,.06,-.04],[s*.3,.36,-.05],PIERRE[1],V2,.03)},
  etoffes:({V})=>[1,-1].map(s=>pan({s,y:-.05,z:(s>0?.29+V:.28),bas:-.92,larg:k=>.17-.02*k,n:5,rangs:7,avance:.08,tenue:.008,ep:.018,bord:V2,col:(i,j)=>j===7?V2:i===1||i===2?PIERRE[1]:PIERRE[2],dedans:0x2a1650}))
 };
})();
