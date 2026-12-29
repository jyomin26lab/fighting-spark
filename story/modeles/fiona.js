'use strict';
// HISTOIRE, FIONA (identifiant interne : mei), d'après les planches d'Alexandre (dossier du projet : fiona/reference). Béret penché, col marin, pantalon plissé très large, ceinture noire, sac à dos.
// Tout est relevé en pixels de la planche, U les ramène à l'échelle du corps. Buste : y depuis les hanches ; tête : depuis le milieu des yeux. x négatif : à sa droite.
(()=>{
 const T=THREE,{sin,cos,PI,abs,max,min}=Math,TAU=PI*2,U=.00342,{vers,tissu,chair,poil,autour,morceau,patron,sat,mix,V}=peint,{uni}=window.peinture;
 const u=p=>p.map(v=>v*U),PIED=.857,SEMELLE=.119;

 const PEAU=0xb5682f,VIOLET=[0x33125a,0x4a1a78,0x642694,0x8446b4],MAUVE=[0x8a50b8,0xaa6cd0,0xcd8ce8,0xe6b6f6],CREME=[0xb79ac6,0xe6d0d6,0xfdf2e2,0xfffcf4],OR=[0xc8782a,0xe99c34,0xf9bf42,0xffdc84],NOIR=[0x120d18,0x1d1722,0x2c242e,0x4a3c4a],SAC=[0x261a58,0x37267a,0x4c3496,0x6a50b6],CREUX=uni(0x22093f);
 const P={peau:chair(PEAU),rose:chair(vers(PEAU,0xf0503a,.24)),creux:chair(vers(PEAU,0x8a2a2a,.3,.75)),cheveu:[0x1a111e,0x2a1d2b,0x3e2e3e,0x66506a],violet:VIOLET,mauve:MAUVE,creme:CREME,or:OR,noire:NOIR,sac:SAC,poche:SAC.map(c=>vers(c,0x7a60d0,.12)),metal:[0x7a7488,0xa49eae,0xccc8d2,0xf0eef4],
  toile:[0xbf9a9e,0xecd0b4,0xfde8c8,0xfff6e6],gomme:[0xa85e22,0xcc7e2c,0xe2953c,0xf6b866],
  blanc:[0xd8c2d0,0xf6eae2,0xfdf7f0,0xfdf7f0],iris:uni(0x6d2c9c),noir:uni(0x1c0c26),reflet:uni(0xffffff),trait:uni(0x1a0e16),sourcil:uni(0x1e1218),bouche:uni(0x5c2418),gorge:uni(0x5a1a28),langue:uni(0xe8706a)};

 // Le crâne : large, le menton petit et rond.
 const PROFIL=[[-57,[[0,66],[7,64],[13,56],[15,45],[14,34],[6,28],[0,27]]],[-47,[[0,74],[18,69],[36,50],[42,26],[33,4],[18,-10],[0,-14]]],[-28,[[0,79],[26,74],[57,51],[69,14],[57,-20],[28,-42],[0,-48]]],[-16,[[0,81],[29,76],[63,52],[77,10],[67,-34],[34,-62],[0,-70]]],
  [28,[[0,84],[32,79],[69,55],[86,4],[78,-48],[40,-86],[0,-96]]],[60,[[0,84],[32,79],[68,55],[86,2],[79,-50],[41,-89],[0,-99]]],[90,[[0,72],[27,67],[57,44],[72,-2],[65,-42],[34,-73],[0,-82]]],[118,[[0,38],[14,36],[27,18],[32,-2],[27,-21],[14,-36],[0,-40]]]].map(([y,h])=>[y*U,h.map(u)]);

 // Une plaque plate : des polygones convexes [x, y] posés en o, tournés vers n, épais de e.
 function plaque(A,formes,pal,o,n,e=3,mou){
  const z=V(...n).normalize(),x=V(0,1,0).cross(z).normalize(),y=z.clone().cross(x),place=(f,h)=>f.map(([a,b])=>V(...o).addScaledVector(x,a).addScaledVector(y,b).addScaledVector(z,h).multiplyScalar(U));
  for(const f of formes)A.gaine([place(f,-e),place(f,e)],pal,mou?{mou}:{});
 }
 // Le double chevron de sa maison : béret, barrettes, écusson, chaussures. k : taille, a : inclinaison.
 const chevrons=(k,a=0)=>[[-.32,.28],[.3,-.3]].flatMap(([x,y])=>[[[-.62,-.5],[-.3,-.5],[.1,.22],[-.1,.5]],[[-.1,.5],[.1,.22],[.72,.22],[.72,.5]]].map(f=>f.map(([p,q])=>{p+=x;q+=y;return [k*(p*cos(a)-q*sin(a)),k*(p*sin(a)+q*cos(a))]})));
 const etoile=r=>Array.from({length:5},(_,i)=>{const b=i*TAU/5,p=(a,k)=>[r*k*sin(a),r*k*cos(a)];return [[0,0],p(b-PI/5,.5),p(b,1),p(b+PI/5,.5)]});
 // Une bande cousue : sections de points, du bord intérieur au bord extérieur, doublées à l'épaisseur e.
 const bandeau=(A,sections,pal,e)=>A.gaine(sections.map(l=>[...l.map(p=>V(...u(p))),...l.slice().reverse().map(([x,y,z])=>V(...u([x+e[0]*Math.sign(x),y+e[1],z+e[2]*Math.sign(z)])))]),pal);
 // Des plis nets : une arête sur deux rentre.
 const plisse=(y,rx,rz,n=14,k=.045,cx=0,cz=0)=>Array.from({length:n},(_,i)=>{const a=(i+.5)*TAU/n,r=1+(i%2?k:-k);return [(cx+rx*r*sin(a))*U,y,(cz+rz*r*cos(a))*U]});

 // ── Le béret : un disque épais, penché vers sa droite et vers l'arrière.
 const HAUT=V(-.42,1,-.32).normalize(),COTE=V(0,0,1).cross(HAUT).normalize().negate(),FACE=COTE.clone().cross(HAUT).normalize(),BORD=[-17,45,-20];
 const surBeret=(h,r,a)=>V(...BORD).addScaledVector(HAUT,h).addScaledVector(COTE,r*sin(a)).addScaledVector(FACE,r*cos(a)).toArray();
 // Les cheveux s'arrêtent sous le bord du béret.
 const sousBeret=([x,y,z],m)=>min(y/U,BORD[1]+m+.42*(x/U-BORD[0])+.32*(z/U-BORD[2]));
 function beret(A){
  const n=16,an=(h,r)=>Array.from({length:n},(_,i)=>u(surBeret(h,r*(1+(i%2?.012:-.012)),(i+.5)*TAU/n)));
  A.hull([an(10,74),an(0,88),an(12,99),an(32,104),an(58,94),an(74,64),an(81,28)],(i,j)=>j===1?CREUX:P.violet,{bas:false,uv:p=>{const q=V(...p).divideScalar(U).sub(V(...BORD));return [q.dot(FACE),q.dot(HAUT)]},tag:(i,j)=>i<7&&j>2?'gauche':'',ao:(i,j)=>j===2?.35:j===3?.1:0});A.lisser();
  // Le liseré doré, un croissant sur le bord le plus haut, à sa gauche. Plan de découpe : vers l'avant, au-dessus du bord.
  const l=[[-88,60],[-50,46],[0,39],[50,45],[84,58]],d=[[-88,63],[-50,65],[0,66],[50,65],[84,62]];
  A.decouper('gauche',l.slice(1).map((q,i)=>[l[i],q,d[i+1],d[i]]),P.or);
  A.tube([surBeret(78,0,0),surBeret(92,3,0),surBeret(102,14,3.6),surBeret(102,30,3.8),surBeret(96,37,3.9)].map(u),[7,7.5,8.5,9.5,5].map(v=>v*U),6,P.violet);
 }
 // ── Le carré : une calotte, des panneaux droits derrière, des pointes qui rebiquent sur les côtés, une frange en trois dents.
 function cheveux(A){
  const at=(a,y,g,m)=>{const p=autour(PROFIL,y*U,a,g*U);return m===undefined?p:autour(PROFIL,sousBeret(p,m)*U,a,g*U)},N=18,bord=a=>{a=abs(a>PI?a-TAU:a);return a<.95?58:a<1.25?mix(58,14,(a-.95)/.3):a<1.7?14:mix(14,-44,sat((a-1.7)/.5))};
  A.hull([[0,1],[.12,9],[.5,13],[1,13],[1.1,1,44]].map(([k,g,m=16])=>Array.from({length:N},(_,i)=>{const a=(i-.5)*TAU/N;return at(a,mix(bord(a),106,k),g,m)})),P.cheveu,{bas:false,haut:false,ao:(i,j)=>j===1?.4:.05});
  // [trois points sur la tête (angle, hauteur, écart), pointe (angle, hauteur, rayon), demi-largeur, ombre]
  const m=(l,[a,y,r],w,o={},e=9)=>{const p=l.map(q=>at(...q,9)),q=u([r*sin(a),y,r*cos(a)]),c=p.at(-1);morceau(A,[...p,[mix(c[0],q[0],.5),mix(c[1],q[1],.55),mix(c[2],q[2],.5)],q],w*U,e*U,P.cheveu,{forme:[.8,1,1,.72,.03],libre:.32,...o})};
  for(let i=-2;i<=2;i++){const a=PI+i*.5;m([[a,78,11],[a,38,16],[a,-10,19]],[a+i*.05,i%2?-72:-80,90],35,{ao:i%2?.1:0,forme:[.8,1,1,.85,.1]})}
  for(const s of [-1,1]){
   m([[s*1.95,60,12],[s*1.98,24,15],[s*1.98,-8,18]],[s*1.8,-60,114],29,{ao:.06,forme:[.8,1,1,.8,.03]});            // le bas des côtés, qui sort sous l'oreille
   m([[s*1.62,80,8],[s*1.72,46,14],[s*1.76,20,18]],[s*1.7,-12,124],28);                       // la pointe haute, au-dessus de l'oreille
   m([[s*1.3,80,6],[s*1.28,50,8],[s*1.24,24,8]],[s*1.02,-26,80],13,{ao:.1},6);               // la mèche devant l'oreille
  }
  const f=(l,q,w,o)=>m(l,q,w,{forme:[.9,1,.95,.62,.03],...o},7);
  f([[-.95,96,6],[-.8,74,9],[-.68,54,9]],[-.55,24,86],25);f([[-.1,98,8],[.06,76,10],[.04,54,10]],[-.09,17,91],24,{ao:-.06});f([[.6,98,7],[.56,78,9],[.6,56,10]],[.56,27,88],22);
  f([[1.0,94,6],[.98,74,9],[1.0,52,9]],[1.02,14,83],17,{ao:.08});f([[-1.18,86,6],[-1.1,68,8],[-1.08,48,8]],[-1.02,8,83],15,{ao:.08});
  // Les deux barrettes, à sa gauche.
  const b=at(.86,66,13);plaque(A,chevrons(15,-.35),P.mauve,b.map(v=>v/U),[.72,.12,.62],2.5);
 }

 const PIECES={
  visage(A){
   for(const c of [-1,1]){
    const or=(k,x)=>[[17,9],[23,-2],[19,-15],[4,-21],[-17,-14],[-22,-3],[-12,8]].map(([y,z])=>V(...u([c*x-c*z*.18,-13+y*k,-4+z*k])));
    A.gaine([or(.7,72),or(1.05,87),or(.92,91)],P.peau);A.gaine([or(.64,89),or(.5,92)],P.creux,{ao:.2})}
   const t=(a,b,c,ao)=>A.tri(u(a),u(b),u(c),P.peau,{ao}),h=[0,-10,82],b=[0,-22,92],d=[0,-28,81];
   for(const c of [-1,1]){const w=[c*7,-25,80],o=[c*4,-14,81];c>0?(t(h,o,b,.05),t(o,w,b,.05),t(b,w,d,.5)):(t(h,b,o,.05),t(o,b,w,.05),t(b,d,w,.5))}
   cheveux(A);beret(A);
   const c=V(...surBeret(34,102,.05));plaque(A,chevrons(21,-.25),P.or,c.toArray(),FACE.clone().multiplyScalar(.82).addScaledVector(HAUT,.42).toArray(),2.5);
  },
  veste(A){
   const r=(y,x,av,ar,n=12)=>Array.from({length:n},(_,i)=>{const a=(i-.5)*TAU/n,c=cos(a);return u([x*sin(a),y,(c>0?av:ar)*c])}),H=(l,pal,o)=>A.hull(l.map(q=>r(...q)),pal,o);
   H([[168,20,24,16,9],[184,17,18,16,9],[204,16,17,17,9],[226,15,16,16,9]],P.peau,{ao:(i,j)=>j===3?.45:.12});
   A.hull([plisse(-34*U,44,34),plisse(-14*U,64,48),plisse(20*U,58,48),plisse(62*U,43,35)],P.violet,{ao:i=>i%2?.16:0});
   // La chemise, rentrée dans la ceinture, blouse un peu au-dessus.
   H([[62,40,32,30],[78,49,38,35],[108,50,40,36],[140,51,41,37],[162,50,38,37],[178,38,29,31],[192,19,21,18]],P.creme,{bas:false,haut:false,ao:(i,j)=>j===1?.4:j===2&&i%3===1?.2:0});
   H([[51,43,35,33],[53,46,38,36],[74,45,37,35],[76,42,34,32]],P.noire,{bas:false,haut:false});
   plaque(A,[[[-11,-5],[-7,-11],[7,-11],[11,-5],[11,6],[6,11],[-6,11],[-11,6]]],P.noire,[0,64,41],[0,0,1],6);
   // Le col marin : deux pointes devant, un carré dans le dos, deux galons crème qui suivent le bord.
   const q=[0,.42,.55,.68,.81,1],G=[P.violet,P.creme,P.violet,P.creme,P.violet];
   for(const s of [-1,1])bandeau(A,[[[21,191,-14],[61,172,-15]],[[21,188,8],[60,166,14]],[[16,180,28],[47,155,40]],[[9,164,41],[26,146,47]],[[2,149,45],[5,139,48]]].map(([a,b])=>q.map(k=>a.map((v,c)=>(c?1:s)*mix(v,b[c],k)))),(k,j)=>G[k]||P.violet,[-1,-5,-3]);
   const X=[-1,-.9,-.8,-.7,-.6,-.3,.3,.6,.7,.8,.9,1],Y=[[0],[.45],[.66],[.76],[.86],[.93],[1]];
   bandeau(A,Y.map(([k])=>X.map(x=>{const h=abs(x)*61;return [mix(x*61,x*47,k),mix(h<21?191:mix(191,172,(h-21)/40),146,k),mix(h<21?-20:-15,-47+4*x*x,min(1,k*2.2))]})),(k,j)=>{const d=k>10?9:min(k,10-k,Y.length-1-j);return d===1||d===3?P.creme:P.violet},[0,-2,-4]);
   // Le nœud mauve, sa pastille dorée, l'écusson.
   plaque(A,[[[0,2],[-31,-13],[-25,-36],[-3,-8]],[[-6,-4],[-15,-41],[2,-45],[4,-6]],[[-1,-6],[8,-36],[20,-30],[7,-2]]],P.mauve,[0,144,49],[0,.08,1],2.5);
   plaque(A,[Array.from({length:8},(_,i)=>[8*cos((i+.5)*TAU/8),8*sin((i+.5)*TAU/8)])],P.or,[0,144,51],[0,0,1],5);
   const e=[28,123,39.5],n=[.3,0,1],ecu=k=>[[-12,12],[0,16],[12,12],[12,-4],[0,-16],[-12,-4]].map(p=>p.map(v=>v*k));plaque(A,[ecu(1)],P.or,e,n,2.5);plaque(A,[ecu(.8)],P.violet,e,n,3.4);plaque(A,chevrons(9,.75),P.or,e,n,4.2);
   sac(A);
  },
  bras(A,P_,s){A.hull([[-.2,11],[-.1,19.5],[.05,24.5],[.4,26],[.62,28.5],[.69,29.3],[.74,29.9],[.8,30.6],[.85,31.2],[1,33],[.985,27],[.8,20]].map(([y,r],j)=>A.ring(y,r*U,r*U*.95,0,0,10,j<4?.02:0,j+(s>0?2:0))),(i,j)=>j===10||j===11?CREUX:[5,7].includes(j)||j===9?P.violet:P.creme,{haut:false,ao:(i,j)=>j===3&&i%3===1?.2:0});
   A.hull([[.7,14.5],[1.02,14]].map(([y,r])=>A.ring(y,r*U,r*U,0,0,8)),P.peau,{ao:.2})},
  'avant-bras'(A,P_,s){
   A.hull([[-.1,11],[.02,14],[.3,14.5],[.7,11.5],[1.02,10.5],[1.08,8]].map(([y,r])=>A.ring(y,r*U,r*U*.94,0,0,8)),P.peau);
   if(s<0)return;
   // Le bracelet tressé et ses deux pompons.
   A.hull([[.85,11],[.87,15],[.92,16],[.97,15],[.99,11]].map(([y,r],j)=>A.ring(y,r*U,r*U,0,0,12,0,j)),(i,j)=>[P.mauve,P.or,P.violet][(i+j)%3],{bas:false,haut:false});
   for(const z of [-5,6])A.tube([[14,79,z],[18,86,z*1.3],[19,97,z*1.8]].map(([x,y,z])=>[x*U,y/86,z*U]),[2.5,3.5,5].map(v=>v*U),5,(k,j)=>j===2?P.or:P.mauve);
  },
  main(A,P_,s){mainOuverte(A,s)},
  // La cuisse et la cloche de tissu (apres) ne font qu'un grand pantalon plissé. +x : devant.
  cuisse(A){A.hull([[-.1,34,18],[.08,48,26],[.3,52,33],[.65,55,38],[.97,58,41],[1.04,54,38],[1.08,42,29]].map(([y,x,z])=>plisse(y,x,z)),P.violet,{ao:(i,j)=>j===6?.3:i%2?.16:0})},
  // Le genou ferme le haut de la cloche : assise, on ne voit pas dedans.
  jambe(A){A.hull([[-.1,26,18],[-.05,47,33],[.03,56,40],[.12,55,39],[.16,30,22]].map(([y,x,z])=>plisse(y,x,z)),P.violet,{haut:false,ao:i=>i%2?.16:0});
   A.hull([[0,16],[.3,17],[.75,12.5],[1.06,12]].map(([y,r])=>A.ring(y,r*U,r*U*.95,0,0,8)),P.peau,{ao:(i,j)=>j<3?.4:.1})},
  pied(A,P_,s){chaussure(A,s)}
 };

 // Le sac à dos, toujours sur elle : corps arrondi, poche, anse, tirette et porte-clés étoile qui se balance.
 function sac(A){
  const F=(k,z,h=1,y0=94)=>[[-40,-56],[40,-56],[53,-44],[56,-20],[54,22],[43,46],[20,57],[-20,57],[-43,46],[-54,22],[-56,-20],[-53,-44]].map(([x,y])=>V(...u([x*k,y0+y*k*h,z])));
  A.gaine([F(.9,-38),F(1,-48),F(1,-78),F(.93,-92),F(.7,-101)],P.sac,{ao:(k,j)=>j===1?.3:0});
  A.gaine([F(.8,-84,.58,76),F(.82,-101,.6,76),F(.76,-109,.55,76),F(.6,-112,.45,76)],P.poche,{ao:(k,j)=>j===1?.3:0});
  A.tube([[-15,146,-52],[-13,166,-52],[0,172,-52],[13,166,-52],[15,146,-52]].map(u),[4.5,4.5,4.5,4.5,4.5].map(v=>v*U),5,P.sac);
  // Les bretelles : à plat sur l'épaule, puis sur la poitrine, jusqu'au bas du sac.
  for(const s of [-1,1]){const l=[[36,146,-46],[43,160,-30],[46,167,0],[47,154,34],[48,132,47],[49,98,46],[53,66,30],[54,54,0],[50,50,-44]].map(([x,y,z])=>V(s*x,y,z));
   A.gaine(l.map((p,i)=>{const t=l[min(8,i+1)].clone().sub(l[max(0,i-1)]).normalize(),n=t.clone().cross(V(1,0,0)).normalize().addScaledVector(V(s,0,0),i>4?.5:0).normalize(),w=t.clone().cross(n),e=i>5?6:9;return [[1,-.2],[.8,1],[-.8,1],[-1,-.2]].map(([a,b])=>p.clone().addScaledVector(w,a*e).addScaledVector(n,b*3.5).multiplyScalar(U))}),P.sac)}
  const o=[-29,103,-112],swing=p=>.9*sat((o[1]-6-p[1]/U)/30);
  plaque(A,[[[-3.5,4],[3.5,4],[3.5,-12],[-3.5,-12]]],P.metal,o,[0,0,-1],3);A.tube([[-29,92,-115],[-29,82,-117]].map(u),[1.8*U,1.8*U],4,P.metal,{mou:swing});
  plaque(A,etoile(14),P.or,[-29,71,-117],[0,0,-1],3.5,swing);
 }
 // La main de la planche, ouverte ; celle qui tient la sangle, fermée.
 const paume=(A,l)=>A.hull(l.map(([x,hy,hz])=>[[1,.55],[.55,1],[-.55,1],[-1,.55],[-1,-.55],[-.55,-1],[.55,-1],[1,-.55]].map(([a,b])=>[x*U,a*hy*U,b*hz*U])),P.peau);
 function mainOuverte(A,s){
  const z=-s;paume(A,[[-9,11,9],[8,14,10],[22,18,10],[32,17.5,8]]);
  for(let i=0;i<4;i++){const y=13.5-i*9,l=[27,32,30,23][i],e=1+[.3,.12,.14,.36][i];A.tube([[27,y,0],[30+l*.35,mix(y,y*e,.4),z],[30+l*.66,y*e,z*4],[30+l,y*e,z*9]].map(u),[5.2,5.4,4.9,3.4].map(v=>v*U),5,P.peau,{ao:i%2?.12:0})}
  A.tube([[2,10,z*2],[12,20,z*6],[24,27,z*9],[35,29,z*11]].map(u),[6.6,6.5,5.6,3.7].map(v=>v*U),5,P.peau);
 }
 function mainFermee(A,s){
  const z=-s;paume(A,[[-9,11,9],[8,14,11],[22,18,11],[31,17,9]]);
  for(let i=0;i<4;i++){const y=13-i*8.8;A.tube([[26,y,-z*3],[38,y,z*2],[38,y,z*14],[27,y,z*18],[19,y,z*13]].map(u),[5.6,5.9,5.7,5,4].map(v=>v*U),5,P.peau,{ao:i%2?.12:0})}
  A.tube([[3,10,z*4],[13,16,z*14],[24,10,z*21],[31,1,z*21]].map(u),[6.6,6.5,5.6,4].map(v=>v*U),5,P.peau);
 }
 // La basket : semelle gomme, bout rond, talon violet, chevrons sur le côté, lacets. +x : la pointe. Le jeu tasse le pied à la longueur des jambes : PIED le compense.
 function chaussure(A,s){
  const S=[[-10,31],[18,31],[44,32],[64,26],[77,0],[64,-26],[44,-32],[18,-31],[-10,-31],[-32,-27],[-42,0],[-32,27]],f=(y,k,g=x=>x)=>S.map(([x,z])=>[g(x)*U,(typeof y==='function'?y(x):y)*U/PIED,z*k*U]),sol=-SEMELLE*PIED/U;
  A.hull([f(sol,.97),f(sol+2,1),f(sol+11,1),f(sol+11.5,.92)],P.gomme,{haut:false});
  A.hull([f(sol+11,.95),f(x=>sol+24-max(0,x-40)*.05,.95),f(x=>sol+37-max(0,x-14)*.22,.8,x=>min(x,66)*.93),f(x=>sol+47-max(0,x)*.3,.62,x=>min(x,44)*.88-1),f(sol+50,.55,x=>min(x,16)-1),f(sol+44,.42,x=>min(x,12)-1)],(i,j)=>j===5?P.creux:P.toile,{bas:false,uv:p=>[p[0]/U,p[1]*PIED/U-sol],tag:(i,j)=>j<5?'cote':'',ao:(i,j)=>j===5?.4:0});A.lisser();
  A.decouper('cote',[[[-60,24],[-22,24],[-26,60],[-60,60]]],P.violet);A.decouper('cote',chevrons(17,-.12).map(q=>q.map(([x,y])=>[x+8,y+24])),P.violet);
  // Languette et lacets.
  A.tube([[2,sol+58,0],[18,sol+46,0],[40,sol+33,0]].map(([x,y,z])=>[x*U,y*U/PIED,z*U]),[11,11,9].map(v=>v*U),4,P.toile,{plat:1.3});
  for(const [x,y] of [[17,50],[27,45],[37,39]])A.tube([[-15],[0],[15]].map(([z],i)=>[(x+(i===1?2:-1))*U,(sol+y+(i===1?3:-5))*U/PIED,z*U]),[2.6,3,2.6].map(v=>v*U),4,P.toile);
 }

 // ── Le bas du pantalon : une cloche de tissu par jambe, du genou à la cheville. Galon mauve, galon crème.
 const RANGS=[[-10,50,35],[8,59,43],[62,65,52],[93,68,56.5],[104,69,58],[113,70,59],[124,71,60],[136,72,61]],COL=14;
 const cloche={grille:RANGS.map(([y,x,z])=>plisse(y*U,x,z,COL).reverse()),ferme:true,tenue:.05,air:2,ep:.012};
 const peauCloche=()=>patron(cloche,(i,j)=>j===4?P.mauve:j===6?P.creme:P.violet,{doublure:CREUX,ourlet:P.violet,ao:(i,j)=>i%2?0:.16});
 const bout=s=>etoffes.pan({x:s*13*U,y:62*U,z:44*U,bas:(s>0?-54:-50)*U,biais:s*5*U,larg:()=>12*U,n:3,rangs:5,avance:.05,sorti:[s*.9,.45],tenue:.006,ep:.018});

 // Là où sa main gauche tient la bretelle, dans le repère du buste.
 const PRISE=V(...u([52,100,52]));let Cloche,poing;
 peint.modele('fiona',{
  proportions:{height:.952,head:1,neck:.952,torso:.988,shoulders:.588,pelvis:.94,upper:.698,fore:.69,thigh:.762,calf:.951,hand:1,foot:1},
  profil:PROFIL,palette:P,traits:{oeil:[1.14,1.3],sourcil:.0125,cils:true,severe:-.5},pieces:PIECES,
  tissus:[-1,1].map(s=>({coupe:bout(s),patron:()=>patron(bout(s),(i,j)=>j===5?P.or:P.noire)})),rayons:{cuisse:.165,jambe:.19},
  apres(rig,m){
   // La cloche garde la direction du mollet ; la gravité la fait pendre. Un segment est étiré à la longueur de son os : elle se coud sur un repère jumeau, à l'échelle du corps.
   Cloche??=class extends etoffes.Toile{repere(E,K){return [0,4,8].map(c=>[E[c]/K,E[c+1]/K,E[c+2]/K])}};Cloche.prototype.pousse=etoffes.Etoffe.prototype.pousse;
   const peau=peauCloche(),jambes=['jambe-1','jambe1'].map(n=>{const os=rig.parts[n],g=new T.Group();g.name='couture-'+n;os.parent.add(g);return {os,g,toile:new Cloche(g,cloche,peau,m,rig.parts.visage)}});
   const suivre=rig.suivre,v=V(),main=rig.parts['main-1'],ouverte=main.geometry;if(!poing){const A=window.peinture.atelier();mainFermee(A,-1);poing=peint.fini(A,1)}
   rig.suivre=function(t){
    suivre.call(this,t);main.geometry=rig.parts.veste.worldToLocal(main.getWorldPosition(v)).distanceTo(PRISE)<.14?poing:ouverte;const sol=rig.root.getWorldPosition(v).y+.02;
    for(const {os,g,toile} of jambes){g.position.copy(os.position);g.quaternion.copy(os.quaternion);g.updateWorldMatrix(true,false);
     const e=g.matrixWorld.elements,K=Math.hypot(e[4],e[5],e[6]);toile.suivre(t,[{x:e[12],y:e[13],z:e[14],dx:e[4]/K,dy:e[5]/K,dz:e[6]/K,l:140*U*K,r:24*U*K}],sol)}
   };
  }
 });
})();
