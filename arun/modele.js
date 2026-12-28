'use strict';
// ARUN, LE BOXEUR AU TIGRE, d'après les trois planches d'Alexandre (dossier du projet, hors dépôt).
// Toutes les mesures sont lues sur les planches, en pixels (631 du talon au sommet du crâne), puis mises à l'échelle du jeu par U : la fiche MORPHS d'Arun (athletes.js) vient des mêmes relevés.
// Vue de face, la gauche de la planche est le côté -x : le krama noué à la hanche. C'est aussi le côté de la caméra, comme sur l'illustration.
// Les zones de touche suivent le corps gris de la planche (CORPS), pas l'ampleur de la chemise ni du short.
// Limite : comme pour Naël, les épaisseurs et les couleurs de #morpho ne changent pas ces pièces.
(()=>{
 const T=THREE,{sin,cos,asin,PI,abs,max,min,sign,hypot}=Math,TAU=PI*2,V=(...a)=>new T.Vector3(...a),mix=(a,b,k)=>a+(b-a)*k,borne=(v,a=0,b=1)=>max(a,min(b,v));
 const {atelier,matiere,uni,rect,trait,tourner}=window.peinture,U=.00425,u=l=>l.map(v=>v*U);
 // Une couleur : ombre, moyen, clair, éclat, relevés sur l'illustration.
 const TENUE1={peau:[0xaa5642,0xd97e5c,0xea9264,0xfdb878],cheveu:[0x2a1e26,0x3f3036,0x4c3a40,0x755055],noir:[0x241c22,0x352a30,0x453740,0x57474f],chemise:[0xc3a0b0,0xf3d6c0,0xfde8d2,0xfff6e8],doublure:[0x8f6f8e,0xb292ae,0xcbaec2,0xdcc3cf],
  rouge:[0xb52c3c,0xe03a3e,0xf0504a,0xfa6f5c],jaune:[0xd98a2e,0xf7ad36,0xfdc04c,0xffd678],short:[0x9c2036,0xd4303a,0xe9393d,0xf6574c],or:[0xd58a28,0xf6aa38,0xfdbc48,0xffd574],bande:[0xc9a6b0,0xefd6c6,0xfdeada,0xfff8ee],corde:[0xd9a884,0xf7dcb4,0xfff0d4,0xfff9ec],
  kramaB:[0xd3a5ab,0xf5d6c8,0xfee9dc,0xfff6ec],kramaR:[0xc2596c,0xe37c80,0xf09690,0xf9b0a4],kramaF:[0xa32c44,0xc83d4a,0xdb4f56,0xe96c68],brassard:[0xb84a28,0xe06a34,0xf08846,0xfca866],gueule:[0x5c1424,0x7d1c2a,0x94262f,0x94262f],langue:[0xc84850,0xe05c5c,0xea6e68,0xea6e68]};
 // Tenue 2 : la nuit du combat, chemise bleu nuit au tigre blanc, short bleu roi.
 const TENUE2={...TENUE1,chemise:[0x141630,0x20254a,0x2b3260,0x3c4680],doublure:[0x3a2446,0x523562,0x6a4a7c,0x7f5e90],rouge:[0x1b7f86,0x2ba6a4,0x45c0b6,0x72d8c8],short:[0x1a2870,0x263c9c,0x3450bc,0x5270d6],kramaR:[0x4a68a8,0x6a8ccb,0x86a6dc,0xa4c0ea],kramaF:[0x20407e,0x2f58a2,0x4070ba,0x5a8acc],noir:[0x1c1a24,0x2c2934,0x3b3744,0x4c4757]};
 let P=TENUE1;
 const BLANC=[0xd8c4c0,0xf8efe8,0xfffaf4,0xffffff],IRIS=uni(0x553630),NOIR=uni(0x221820),REFLET=uni(0xffffff),SOURCIL=uni(0x2e2228),TRAIT=uni(0x7c3630),MARQUE=uni(0xf7c4a2),DENT=uni(0xfff6ea),GORGE=uni(0x4a1a22);
 // Le corps gris de la planche, en pixels : [x, y, z] mini, puis maxi. Les membres vont de 0 à 1 le long de l'os.
 const CORPS={visage:[-34,-39,-46,34,52,42],veste:[-58,-28,-36,58,194,44],bras:[-17,0,-17,17,1,17],'avant-bras':[-17,0,-17,17,1,17],main:[-6,-24,-16,64,26,22],cuisse:[-28,0,-28,28,1,28],jambe:[-32,0,-26,22,1,26],pied:[-28,-52,-28,85,0,28]};
 const OS=/bras|cuisse|jambe/;

 // ── Les motifs. decouper ne veut que des formes convexes : un contour quelconque est taillé en triangles.
 const aire=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 const tailler=f=>{
  let L=f.reduce((s,p,i)=>{const q=f[(i+1)%f.length];return s+p[0]*q[1]-q[0]*p[1]},0)<0?[...f].reverse():[...f];const R=[];
  while(L.length>3){const i=L.findIndex((b,i)=>{const n=L.length,a=L[(i+n-1)%n],c=L[(i+1)%n];return aire(a,b,c)>0&&!L.some(p=>p!==a&&p!==b&&p!==c&&aire(a,b,p)>=0&&aire(b,c,p)>=0&&aire(c,a,p)>=0)});
   if(i<0)throw Error('Arun : contour qui se croise');const n=L.length;R.push([L[(i+n-1)%n],L[i],L[(i+1)%n]]);L.splice(i,1)}
  return [...R,L];
 };
 // Une feuille découpée en doigts, comme un monstera : centre, taille, angle de la tige.
 const feuille=(x,y,t,angle)=>{const c=cos(angle),s=sin(angle),p=(l,w)=>[x+(w*c-l*s)*t,y+(w*s+l*c)*t];
  const moitie=[[-.62,.04],[-.36,.07],[-.5,.26],[-.4,.46],[-.2,.47],[-.06,.18],[-.08,.44],[.06,.58],[.24,.5],[.26,.17],[.34,.36],[.5,.42],[.62,.32],[.6,.15],[.78,.13]];
  return tailler([...moitie.map(q=>p(...q)),p(.96,0),...moitie.reverse().map(([l,w])=>p(l,-w))])};
 // Le tigre du dos, relevé point par point sur la planche de dos : contours en pixels d'image, dessous d'abord.
 const TIGRE=[['rouge',[930,150],[957,155],[952.5,150.5],[959.5,145.5],[992,149],[1018,165],[1000,175],[960,180],[948,171]],['rouge',[928.5,164],[933,173],[941,179],[927,203],[922,183]],
  ['rouge',[927,204],[953,192],[975,200],[990,240],[1007,238],[1002,244.5],[986,253],[964.5,234],[948,243.5],[946.5,221],[935,232]],
  ['jaune',[948,171],[956,163.5],[982,154.5],[1001,164],[996,157],[1010,163],[1017,166],[1012,170],[1026,178],[1007,180.5],[993,184.5],[983,186.5],[976,201],[979,217],[985,232],[987,241],[1006,238],[1003,241.5],[986,244],[967.5,218],[958,223],[956,211.5],[967,192],[950,202.5],[953.5,192],[935,198]],
  ['rouge',[943,189],[956,173],[964,170.5],[972,179.5],[962,179.5]],['gueule',[983,189],[1000,193],[1018,191],[1021,194],[1014,208],[1010,216],[1009,232],[986,232],[979,217],[976,201]],['langue',[983.5,208],[997,208],[1002,214],[1005,228],[987,229]],
  ['corde',[983,186.5],[993,184.5],[1007,180.5],[1016,187],[1018,191],[1000,193]],['corde',[1025,182],[1018.5,189],[1021,194.5]],['gueule',[1008,180],[1026,179],[1018.5,188]],
  ['corde',[991,192],[1001,194],[997,204],[992,209]],['corde',[1001,193.5],[1021,192.5],[1015,198.5],[1002,198]],['corde',[1015,198],[1021,193],[1018,204],[1014,208]],['corde',[986,231],[992.5,220],[994,229],[1004,229],[1009,221],[1008.5,232]],['corde',[985,232.5],[1008,232],[1006,238],[987,241]],
  ['gueule',[971,168],[980,164],[999,174.5],[984,177.5],[978,174]],['corde',[979,169.5],[986,171],[989,175],[983,176]],['corde',[985,162.5],[994,166.5],[996.5,172],[986,166]],['gueule',[1012,170],[1018,166],[1018,172.5]]];
 const carreau=(i,j)=>i%2&&j%2?P.kramaF:i%2||j%2?P.kramaR:P.kramaB;

 // ── Tête : demi-profils [x, z] de l'avant vers l'arrière, par hauteur (0 : les yeux). Mâchoire nette, joues droites, front haut.
 const PROFIL=[[-39,[[0,31],[8,30],[13,25],[13,15],[7,7],[0,4]]],[-31,[[0,34.5],[10,32.5],[19,24],[21,10],[14,-2],[0,-7]]],[-20,[[0,34.5],[14,32],[26,22],[29.5,3],[23,-17],[0,-25]]],
  [-7,[[0,33],[15,31],[29,21],[33,1],[26,-22],[0,-34]]],[4,[[0,33],[16,31.5],[30,21.5],[34,0],[28,-26],[0,-40]]],[13,[[0,36.5],[17,34],[31,23],[34.5,-1],[29,-28],[0,-43]]],[27,[[0,34],[16,32],[29,21],[34,-3],[28,-28],[0,-44]]],[38,[[0,22],[13,20],[23,11],[27,-5],[22,-24],[0,-34]]],[44,[[0,10],[7,9],[12,4],[14,-5],[11,-15],[0,-20]]]];
 // Un point de la tête : azimut az (0 devant, + vers x), hauteur y, à d pixels du crâne.
 const crane=(az,y,d=0)=>{
  let i=1;while(i<PROFIL.length-1&&PROFIL[i][0]<y)i++;const [a,b]=[PROFIL[i-1],PROFIL[i]],k=borne((y-a[0])/(b[0]-a[0])),t=a[1].map(([x,z],n)=>[mix(x,b[1][n][0],k),mix(z,b[1][n][1],k)]),X=sin(abs(az)),Z=cos(az);
  for(let n=1;n<6;n++){const [x0,z0]=t[n-1],[x1,z1]=t[n],D=X*(z1-z0)-Z*(x1-x0);if(abs(D)<1e-9)continue;const r=(x0*(z1-z0)-z0*(x1-x0))/D,m=abs(x1-x0)>abs(z1-z0)?(r*X-x0)/(x1-x0):(r*Z-z0)/(z1-z0);if(r>0&&m>-1e-6&&m<1+1e-6)return [sin(az)*(r+d),y,cos(az)*(r+d)]}
  throw Error('Arun : pas de crâne à '+az);
 };
 // lid : paupière baissée, de 0 à 1. s : hauteur des sourcils, côté nez puis côté tempe.
 const HUMEURS={calme:{lid:.3,s:[0,0],bou:'coin'},hargne:{lid:.35,s:[-1.6,1.4],bou:'dents'},mal:{lid:1,s:[3,-3],bou:'cri'},joie:{lid:1,s:[3.5,1],bou:'coin'}};
 function visage({lid,s:[dedans,dehors],bou}){
  const A=atelier();
  A.hull(PROFIL.map(([y,h])=>[...h.map(([x,z])=>u([x,y,z])),...h.slice(1,-1).reverse().map(([x,z])=>u([-x,y,z]))]),P.peau,{uv:p=>[p[0],p[1]],tag:i=>i<3||i>6?'face':'',ao:(i,j)=>j===1?.3:0});A.lisser();
  const X=(l,pal,o)=>{for(const s of [-1,1])A.decouper('face',l.map(f=>f.map(([x,y])=>[s*x*U,y*U])),pal,o)},M=(l,pal,o)=>A.decouper('face',l.map(f=>f.map(p=>u(p))),pal,o);
  if(lid<1){
   const h=mix(5.6,.6,lid);
   X([[[7,-2.6],[8.4,h-1.2],[14,h],[22,h+1.6],[23.4,2.4],[20,-3.6],[12.5,-5]]],BLANC);
   const rond=(r,k)=>[Array.from({length:8},(_,i)=>[14.8+r*cos((i+.5)*TAU/8),-.2+k*r*sin((i+.5)*TAU/8)])];
   X(rond(4.5,1.1),IRIS,{seul:[BLANC]});X(rond(2.6,1.15),NOIR,{seul:[IRIS]});X([rect(15.4,17.4,.4,2.4)],REFLET,{seul:[IRIS,NOIR]});
   X([[[5.6,h-3],[7,h-.4],[14,h+1.6],[14,h-.4]],[[14,h-.4],[14,h+1.6],[23,h+3.4],[25.6,3],[22,h+.8]]],NOIR);X(trait([[11,-6.6],[19,-5.8]],.45),P.peau,{ao:.4});
  }else X([...trait([[7,-1],[15,-3.4],[24,.6]],1.2)],NOIR);
  // Les gros sourcils droits, qui plongent vers le nez, chacun fendu d'une cicatrice claire.
  X([[[4.4,1.6+dedans],[25,9.6+dehors],[28.6,12.6+dehors],[24.4,17.4+dehors],[5.4,9.4+dedans]]],SOURCIL);X(trait([[20.6,21],[17.4,9.4]],.55),MARQUE);
  if(bou==='coin'){M(trait([[-10,-22.6],[0,-24.6],[9,-22.8],[14.5,-18.6]],.8),TRAIT);M([[[-5,-27.6],[6,-27.4],[4,-29.4],[-3,-29.4]]],P.peau,{ao:.3})}
  if(bou==='dents'){M([[[-11.5,-20.4],[12,-19.8],[11,-28.6],[-10.5,-28.6]]],GORGE);M([[[-10.4,-21.2],[11,-20.7],[10.6,-24],[-10.2,-24]],[[-9.8,-25],[10.4,-25],[9.8,-27.8],[-9.4,-27.8]]],DENT)}
  if(bou==='cri'){M([[[-5,-19],[5,-19],[8.5,-24.5],[5,-32],[-5,-32],[-8.5,-24.5]]],GORGE);M([[[-4.4,-19.7],[4.4,-19.7],[5.4,-21.8],[-5.4,-21.8]]],DENT)}
  // Le nez, court et large.
  const q=(a,b,c,ao=0)=>A.tri(u(a),u(b),u(c),P.peau,{ao});for(const s of [-1,1]){const n=(...f)=>f.forEach(([a,b,c,ao])=>s>0?q(a,c,b,ao):q(a,b,c,ao));
   const h=[0,1,33.2],H=[s*4,-1,32],b=[0,-12.6,42],B=[s*4.4,-13,39.5],w=[s*7.6,-15.6,33.4],l=[0,-17.4,37.6];n([h,H,B],[h,B,b],[H,w,B,.16],[B,w,l,.4],[b,B,l,.2],[w,[0,-18.4,33.6],l,.5])}
  A.lisser();return A.geometrie();
 }

 // Un anneau du buste : une ellipse un peu carrée, d'avant (av) en arrière (ar). Il part du milieu du devant.
 const EX=.84,carre=v=>sign(v)*abs(v)**EX,anneau=(y,x,av,ar,n=16)=>Array.from({length:n},(_,i)=>{const a=(i-.5)*TAU/n,c=carre(cos(a));return u([x*carre(sin(a)),y,c>0?c*av:c*ar])});
 // Le débardeur, puis la chemise ouverte : hauteur, demi-largeur, avant, arrière.
 const TORSE=[[12,46,38,30],[36,39,36,25],[66,33,37,22],[100,42,42,27],[130,51,44,31],[152,54,42,33],[169,49,35,32],[183,32,25,26],[194,18,18,17]];
 const CHEMISE=[[72,58,50,38],[98,59,52,40],[124,61,53,42],[146,64,51,43],[162,67,46,42],[175,60,38,38],[187,41,28,31],[197,25,21,23]];
 const dehors=(y,a,e=0)=>{let i=1;while(i<CHEMISE.length-1&&CHEMISE[i][0]<y)i++;const [p,q]=[CHEMISE[i-1],CHEMISE[i]],k=borne((y-p[0])/(q[0]-p[0])),[x,f,b]=[1,2,3].map(c=>mix(p[c],q[c],k)+e),c=carre(cos(a));return [x*carre(sin(a)),y,c>0?c*f:c*b]};
 // Le devant ouvert : la chemise commence à x pixels du milieu.
 const bord=(y,x)=>{let i=1;while(i<CHEMISE.length-1&&CHEMISE[i][0]<y)i++;const [p,q]=[CHEMISE[i-1],CHEMISE[i]];return asin((x/mix(p[1],q[1],borne((y-p[0])/(q[0]-p[0]))))**(1/EX))};
 // La chemise dépliée à plat, pour que les feuilles tournent sur les flancs sans s'étirer.
 const deplie=a=>52*(a>PI?a-TAU:a),devant=(x,y)=>[sign(x)*deplie(bord(y,abs(x))),y];
 const COL=17,OUVRE=y=>y>150?mix(24,20,borne((y-150)/47)):mix(30,24,borne((y-72)/78)),angles=y=>{const a=bord(y,OUVRE(y));return Array.from({length:COL},(_,i)=>mix(a,TAU-a,i/(COL-1)))};
 // Une nappe rigide de tissu, épaisse de e : endroit, doublure et tranche. G : rangs de points, en pixels ; un quatrième nombre donne le motif des colonnes « devant ». etiquette(i) : le tag de la colonne.
 function nappe(A,G,pal,{e=3,etiquette=()=>'',doublure=pal,ao=()=>0}={}){
  const dans=G.map(r=>r.map(([x,y,z])=>{const l=hypot(x,z)||1;return [x-x/l*e,y,z-z/l*e]})),m=G.length,n=G[0].length;
  const f=(a,b,c,vers,pl,o)=>{const N=V(...b).sub(V(...a)).cross(V(...c).sub(V(...a))),l=N.dot(V(...vers))>=0?[a,b,c]:[a,c,b];A.tri(...l.map(p=>u(p)),pl,{...o,uv:l.map(p=>[o.tag==='devant'?p[3]:p[0],p[1]])})},quad=(a,b,c,d,...r)=>{f(a,b,c,...r);f(a,c,d,...r)};
  for(let j=1;j<m;j++)for(let i=1;i<n;i++){const [a,b,c,d]=[G[j-1][i-1],G[j-1][i],G[j][i],G[j][i-1]],o=[a[0]+c[0],0,a[2]+c[2]];quad(a,b,c,d,o,pal,{tag:etiquette(i),ao:ao(i,j)});quad(dans[j-1][i-1],dans[j-1][i],dans[j][i],dans[j][i-1],o.map(v=>-v),doublure,{ao:.15})}
  for(let j=1;j<m;j++)for(const [i,k] of [[0,1],[n-1,n-2]]){const v=G[j][i].map((q,c)=>q-G[j][k][c]);quad(G[j-1][i],G[j][i],dans[j][i],dans[j-1][i],v,pal,{ao:-.1})}
  for(let i=1;i<n;i++)for(const [j,k] of [[0,-1],[m-1,1]])quad(G[j][i-1],G[j][i],dans[j][i],dans[j][i-1],[0,k,0],pal,{ao:.1});
 }
 // Une corde tressée le long d'un tour : at(a, h, e) rend le point à l'angle a, à la hauteur h de son axe, à e du support.
 const tresse=(A,at,n,l,ep,pals,a0=0,a1=TAU)=>{const p=(1/n)*(a1-a0);for(let i=0;i<n;i++){const a=a0+i*p;A.tube([[-.35,-l*.9,0],[.15,-l*.45,ep*.8],[.7,l*.45,ep*.8],[1.2,l*.9,0]].map(([k,h,e])=>u(at(a+k*p,h,e))),u([l*.42,l*.78,l*.78,l*.42]),5,pals[i%pals.length],{ao:i%2?.08:0})}};

 // ── Les étoffes : le bas de la chemise, les pans du krama, ceux du mongkhon.
 const RB=5,basque=()=>{const a=angles(72);return {grille:Array.from({length:RB},(_,j)=>{const k=j/(RB-1);return a.map(a=>{const c=carre(cos(a)),s=carre(sin(a)),h=max(0,-cos(a));return u([mix(58,73,k)*s,mix(72,cos(a)>0?2:2-14*h,k),c>0?mix(50,56,k)*c:mix(38,51,k)*c])})}),tenue:.1,air:1.9,ep:.012}};
 // Un patron : la nappe entière, endroit, doublure et ourlet, sur la grille du tissu.
 function patron(n,m,teinte,{pas=1,doublure=null,ao=()=>0}={},f=()=>{}){
  const A=atelier(),I=(n-1)/pas,J=m.length-1,q=(a,b,c,pl,o)=>A.tri(a,b,c,pl,{...o,uv:[a,b,c].map(p=>[p[0],p[1]])});
  for(let j=1;j<=J;j++)for(let i=0;i<I;i++){
   const h=[i*pas,m[j-1],0],H=[(i+1)*pas,m[j-1],0],b=[i*pas,m[j],0],B=[(i+1)*pas,m[j],0],d=p=>[p[0],p[1],-1],t=teinte(i,j-1),D=doublure||t,o={tag:'endroit',ao:ao(i,j)},r={ao:.15};
   q(b,B,h,t,o);q(h,B,H,t,o);q(d(B),d(b),d(h),D,r);q(d(B),d(h),d(H),D,r);
   if(j===J){q(d(b),d(B),b,t,{});q(b,d(B),B,t,{})}
   if(!i){q(d(b),b,d(h),t,{});q(d(h),b,h,t,{})}if(i===I-1){q(B,d(B),H,t,{});q(H,d(B),d(H),t,{})}
  }
  A.lisser();f(A);return A.geometrie();
 }
 // Sur la basque, une colonne vaut environ 23 pixels et un rang 18.
 const peauBasque=()=>patron(COL,[0,1,2,3,4],()=>P.chemise,{doublure:P.doublure,ao:(i,j)=>(i+2*j)%5?0:.12},A=>{
  const pose=(c,r,t,a,pal)=>A.decouper('endroit',feuille(0,0,t,a).map(f=>f.map(([x,y])=>[c+x/23,r-y/18])),pal,{seul:[P.chemise]});
  pose(14,2.05,58,.55,P.rouge);pose(1.9,1.9,56,-.4,P.rouge);pose(6.1,2.2,52,-.6,P.jaune);pose(10.1,2.2,56,.35,P.rouge)});
 const NOEUD=[-33,5,46],PAN=[{d:[-30,-88],l:[10,26],n:0},{d:[8,-78],l:[8,18],n:1}],RP=6;
 const pan=({d,l,n})=>({grille:Array.from({length:RP},(_,j)=>{const k=j/(RP-1),L=hypot(...d);return [-1,0,1].map(q=>u([NOEUD[0]+(n?5:-3)+d[0]*k+q*mix(l[0],l[1],k)*-d[1]/L,NOEUD[1]-8+d[1]*k+q*mix(l[0],l[1],k)*d[0]/L,NOEUD[2]+(n?0:5)+6*k-3*abs(q)]))}),sorti:[-.2,1],tenue:.05,air:2.2,ep:.013});
 const peauPan=()=>patron(3,Array.from({length:9},(_,i)=>i*5/8),carreau,{pas:.5,ao:(i,j)=>i%2?.08:-.04});
 const ATTACHE=[0,5,-49],RT=5,lien=s=>({grille:Array.from({length:RT},(_,j)=>{const k=j/(RT-1);return [-1,0,1].map(q=>u([ATTACHE[0]+s*(3+9*k)+q*mix(3.4,7.4,k),ATTACHE[1]-(s>0?40:34)*k,ATTACHE[2]-3-(s>0?20:27)*k-2*(s>0?1:0)]))}),sorti:[0,-1],tenue:.045,air:3,ep:.012});
 const peauLien=()=>patron(3,[0,1,2,3,4],()=>P.or,{ao:(i,j)=>j%2?.1:0});

 const BANDEAU=a=>mix(25,6,(min(a,TAU-a)/PI)**.85);
 const PIECES={
  visage(){
   const A=atelier();
   for(const s of [-1,1]){const or=(x,k,z0=0)=>[[-13,4],[-8,10],[3,15],[12,12],[15,4],[10,-3],[-5,-3]].map(([y,z])=>V(...u([s*(x+y*.2),-7+y*k,3-z*k+z0])));A.gaine([or(29,.6),or(35,.92,-1),or(40.5,1,-3),or(42.5,.84,-4)],P.peau);A.gaine([or(42,.56,-4),or(43.2,.48,-4)],P.peau,{ao:.6})}
   // Sous la corde : les côtés ras, la patte devant l'oreille, la nuque dégagée.
   const AN=[1,1.12,1.32,1.46,1.75,2.1,2.5,2.85],BAS=[12,-6,-8,8,6,-8,-19,-23],tour=[0,.5,...AN,PI,...[...AN].reverse().map(a=>TAU-a),TAU-.5],bas=[24,21,...BAS,-24,...[...BAS].reverse(),21];
   const an=(f,e)=>tour.map((a,i)=>u(crane(a>PI?a-TAU:a,f(bas[i],a),e)));
   A.hull([an(b=>b,-2),an(b=>b+.6,1.6),an((b,a)=>max(b+1,BANDEAU(a)),2),an((b,a)=>max(b+2,BANDEAU(a)+7),3),an(()=>32,4),an(()=>39.5,4.5),an(()=>43.9,5)],P.cheveu,{bas:false,ao:(i,j)=>j<3?.12:.3});
   // Le mongkhon : la corde tressée blanche et or, nouée derrière.
   const at=(a,h,e)=>{const q=(a%TAU+TAU)%TAU,y=BANDEAU(q)+h;return crane(q>PI?q-TAU:q,y,3.4+e)};
   A.gaine(Array.from({length:21},(_,i)=>{const a=i*TAU/20;return [[-4,0],[4,0],[3,3],[-3,3]].map(([h,e])=>V(...u(at(a,h,e))))}),P.or,{ao:.35});tresse(A,at,22,5,3.4,[P.corde,P.or]);
   A.tube([[-6,7,-49],[0,6,-54],[6,7,-49]].map(p=>u(p)),u([5,7,5]),6,P.or);
   // Les épis : larges à la base, taillés en pointe. [azimut, hauteur, longueur, élévation, largeur].
   const epi=(az,y,L,el,w,pli=0,ao=0)=>{const n=V(sin(az),0,cos(az)),c=V(cos(az),0,-sin(az)),d=n.clone().multiplyScalar(cos(el)).add(V(0,sin(el),0)).addScaledVector(c,pli),N=c.clone().cross(d).normalize(),B=V(...crane(az,min(y,43),-5));if(y>43)B.multiplyScalar((52-y)/12).setY(y-3);
    A.gaine([[0,1],[.42,.92],[.72,.5],[1,.02]].map(([k,l])=>[[1,0],[.1,.62],[-1,0],[-.1,-.62]].map(([a,b])=>B.clone().addScaledVector(d,L*k).addScaledVector(V(0,1,0),-7*k*k).addScaledVector(c,a*l*w).addScaledVector(N,b*l*w).multiplyScalar(U))),P.cheveu,{ao:(k,j)=>ao+(k===0?-.12:k===1?.06:.26)})};
   for(const [az,L,el,w,p] of [[0,24,1,13,.35],[.55,29,.75,13,.1],[1.1,31,.6,14,-.1],[1.7,31,.6,14,.1],[2.25,31,.6,14,-.1],[2.85,30,.65,14,.12]])for(const s of az?[-1,1]:[1])epi(s*az+(s<0?.12:0),BANDEAU(az)+10,L,el,w,s*p,.05);
   for(const [az,L,el,w,p] of [[.3,31,1.2,15,.2],[-.45,33,1.15,15,-.1],[1.1,32,1.05,15,0],[-1.2,33,1,15,.1],[1.85,33,1,15,.1],[-1.95,32,1.05,15,-.1],[2.6,34,1,15,.1],[-2.7,34,1,15,-.05]])epi(az,34,L,el,w,p);
   epi(.5,46,30,1.35,15,.15);epi(-1.2,46,33,1.3,15,-.1);epi(2.6,46,31,1.2,15,.1);
   return A.geometrie();
  },
  veste(){
   const A=atelier(),xy=p=>[p[0]/U,p[1]/U];
   A.hull([[178,30,24,26],[192,20,18,19],[206,17.4,17,16.5],[222,17,18,16]].map(r=>anneau(...r,10)),P.peau,{ao:(i,j)=>j>2?.5:.15});
   A.hull([[-34,14,16,14],[-24,36,36,29],[-6,52,43,35],[10,51,42,35],[16,47,39,31]].map(r=>anneau(...r)),P.short,{haut:false,ao:(i,j)=>j===1?.3:(i+2*j)%5?0:.14});
   A.hull(TORSE.map(r=>anneau(...r)),P.noir,{bas:false,haut:false,uv:xy,tag:i=>i<4||i>13?'devant':'',ao:(i,j)=>(i+2*j)%5?0:.14});A.lisser();
   A.decouper('devant',[[[-34,215],[34,215],[27,172],[13,158],[-13,158],[-27,172]]],P.peau);A.decouper('devant',trait([[0,158],[0,172]],.7),P.peau,{ao:.3,seul:[P.peau]});A.decouper('devant',[...trait([[-22,180],[-3,176]],.8),...trait([[22,180],[3,176]],.8)],P.peau,{ao:.3,seul:[P.peau]});
   A.hull([[13,45,38,29],[14,48.5,41,33],[35,42.5,39.5,28],[36,39,36,25]].map(r=>anneau(...r)),P.noir,{bas:false,haut:false,ao:(i,j)=>j===2?(i%3?.16:.3):.3});
   // La chemise : ouverte devant, imprimée ; le tigre rugit entre les épaules.
   const S=atelier();nappe(S,CHEMISE.map(([y])=>angles(y).map(a=>[...dehors(y,a),deplie(a)])),P.chemise,{doublure:P.doublure,etiquette:i=>i<5||i>12?'devant':'dos',ao:(i,j)=>(i+2*j)%5?0:.1});S.lisser();
   S.decouper('devant',feuille(-60,104,46,.5),P.jaune);S.decouper('devant',feuille(-58,152,30,-.4),P.rouge);S.decouper('devant',feuille(58,128,46,-.25),P.jaune);
   // L'ombre des revers sur la poitrine.
   for(const s of [-1,1])S.decouper('devant',[...trait([devant(s*49,166),devant(s*35,161)],1.6),...trait([devant(s*41,152),devant(s*22,131)],1.8)],P.chemise,{ao:.6});
   for(const [nom,...l] of TIGRE)S.decouper('dos',tailler(l.map(([X,Y])=>[(972.5-X)*1.06,325-Y])),P[nom]);
   // Le col ouvert : il fait le tour de la nuque et ses deux pointes tombent sur la poitrine.
   const col=k=>{const a=mix(.62,TAU-.62,k),d=max(0,-cos(a)),h=[21*sin(a)+3*sign(sin(a)),197+9*d,cos(a)>0?20*cos(a):25*cos(a)],b=dehors(mix(170,184,d),a,4);return [h,[mix(h[0],b[0],.5)*1.05,(h[1]+b[1])/2+4,mix(h[2],b[2],.5)*1.05],b]},CO=Array.from({length:15},(_,i)=>col(i/14));
   nappe(S,[0,1,2].map(j=>CO.map(c=>c[j])),P.chemise,{e:2.6,ao:(i,j)=>j===1?-.08:.04});
   for(const s of [-1,1]){const p=(x,y,e=5)=>{const w=dehors(y,bord(y,x),e+1.5);return [s*w[0],y,w[2]]},H=[p(19,190,4),p(33,184),p(46,168),p(33,163),p(38,152),p(23,136,3)],D=H.map(([x,y,z])=>[x,y,z-3.4]);
    const G=l=>S.gaine([l,l===H?D:H].map(q=>q.map(r=>V(...u(r)))),P.chemise,{ao:-.06});G(H)}
   return fondre(A.geometrie(),S.geometrie(),noeud());
  },
  // +x : la pointe du coude. L'extérieur du bras est en +z à droite (s 1), en -z à gauche.
  bras(s){
   const A=atelier(),an=([y,x,z=x],n=9,pli=0,j=0)=>A.ring(y,x*U,z*U,0,0,n,pli,j);
   A.hull([[.2,17],[.42,18.5,18],[.62,17.4,16.6],[.84,15.6,14.8],[1.02,14.6,14],[1.1,9]].map((r,j)=>an(r,8,j&&j<4?.03:0,j)),P.peau,{bas:false,ao:(i,j)=>(i+2*j)%5?0:.16});
   // La manche courte, large du bas.
   A.hull([[-.2,8],[-.13,16,17],[0,22.5,24],[.18,27,28],[.38,29.6,30],[.55,31.5,31.5],[.552,28.6,28.6],[.3,24,24]].map((r,j)=>an(r,10,j>1&&j<5?.02:0,j)),(i,j)=>j>5?P.doublure:P.chemise,{haut:false,uv:'tour',tag:(i,j)=>j<6?'manche':'',ao:(i,j)=>j===7?.35:(i+2*j)%5?0:.12});A.lisser();
   const dehors=s>0?0:PI;for(const [a,y,t,r,pal] of [[dehors-.15*s,.16,46,PI+.4*s,P.rouge],[dehors+2.6*s,.3,36,.5,P.jaune]])for(const q of [-TAU,0,TAU])A.decouper('manche',feuille(0,0,t,r).map(f=>f.map(([x,h])=>[a+q+x/29,y-h/99])),pal,{seul:[P.chemise]});
   // Le prajioud, tressé orange et or.
   A.hull([[.6,16],[.61,19.4],[.73,18.6],[.74,15]].map(r=>an(r,10)),P.brassard,{bas:false,haut:false,ao:.3});tresse(A,(a,h,e)=>[(18+e)*sin(a),(.67+h/99)/U,(17.4+e)*cos(a)],11,4.2,2.6,[P.brassard,P.or,P.corde]);
   return A.geometrie();
  },
  glands(){ // les deux cordons du brassard, qui pendent
   const A=atelier();for(const [x,l,pal] of [[-4,27,P.brassard],[4,30,P.or]])A.ruban([[x*.5,3,0],[x,-l*.4,1],[x*1.7,-l,0]].map(p=>u(p)),u([2.2,2.9,3.4]),1.2*U,[0,0,1],pal);return A.geometrie();
  },
  'avant-bras'(){
   const A=atelier(),an=([y,x,z=x*.95],n=9,j=0)=>A.ring(y,x*U,z*U,0,0,n,j>1?.03:0,j);
   A.hull([[-.12,9],[-.02,15.4],[.12,18.8],[.28,18.6],[.5,15.6]].map((r,j)=>an(r,8,j)),P.peau,{haut:false,ao:(i,j)=>(i+2*j)%5?0:.18});
   // La bande, trois tours qui se recouvrent.
   A.hull([[.4,15],[.402,20],[.6,18.8],[.602,17.8],[.61,18.7],[.79,17.4],[.792,16.4],[.8,17.2],[.96,16],[1.06,16]].map(r=>an(r,9)),P.bande,{bas:false,ao:(i,j)=>j===3||j===6?.6:j===1?.3:(i+j)%4?0:.12});
   return A.geometrie();
  },
  main(){ // le poing de l'illustration : paume et dos bandés, doigts nus
   const A=atelier(),o=(x,hy,hz,cy=0,cz=0)=>[[1,.5],[.6,1],[-.6,1],[-1,.5],[-1,-.5],[-.6,-1],[.6,-1],[1,-.5]].map(([a,b])=>u([x,cy+a*hy,cz+b*hz]));
   A.hull([o(-8,15.5,15),o(6,19,17.6),o(22,25.6,20,0,-1),o(37,26.4,18.6,0,-3),o(39,22,14,0,-4)],P.bande,{ao:(i,j)=>j===1?.14:(i+j)%4?0:.12});A.hull([o(30,24,16,0,-3),o(48,23,13,0,-5)],P.peau);
   for(let i=0;i<4;i++){const y=18.6-i*12.4,k=[.97,1.03,1,.9][i];A.tube([[42*k,y,-14.5],[56*k,y,-10],[62*k,y,3],[56*k,y,15],[40,y,20.5],[28,y,17]].map(p=>u(p)),u([6.6,7.7,7.7,7.3,6.8,5]),5,P.peau,{ao:i%2?.16:0})}
   A.tube([[12,19,9],[26,25,18],[40,19,26.5],[48,6,27.5],[50,-4,25]].map(p=>u(p)),u([9.4,9.2,8.6,7.8,5]),6,(k,j)=>j<2?P.bande:P.peau,{ao:.05});
   return A.geometrie();
  },
  paume(){ // la main ouverte de la planche : la prise, le rebord et le salut
   const A=atelier(),o=(x,hy,hz,cy=0)=>[[1,.5],[.6,1],[-.6,1],[-1,.5],[-1,-.5],[-.6,-1],[.6,-1],[1,-.5]].map(([a,b])=>u([x,cy+a*hy,b*hz]));
   A.hull([o(-8,15.5,14),o(6,18,13.6),o(26,25,13),o(35,25.4,11.6)],P.bande,{ao:(i,j)=>j===1?.16:0});A.hull([o(34,24,10),o(47,22,8)],P.peau);
   for(let i=0;i<4;i++){const y=18.4-i*12.3,l=[33,38,36,29][i];A.tube([[40,y,0],[46+l*.4,y*1.05,1],[46+l*.8,y*1.08,4],[46+l,y*1.08,8]].map(p=>u(p)),u([6.6,6.7,6.2,4.4]),5,P.peau,{ao:i%2?.15:0})}
   A.tube([[8,15,3],[24,28,7],[39,35,10],[52,36,13]].map(p=>u(p)),u([9,9,8,5]),5,(k,j)=>j<2?P.bande:P.peau,{ao:.06});
   return A.geometrie();
  },
  // +x : le devant du genou. L'extérieur de la jambe est en -z à droite (s 1), en +z à gauche.
  cuisse(s){
   const A=atelier(),an=([y,x,z=x],n=9,pli=0,j=0)=>A.ring(y,x*U,z*U,0,0,n,pli,j),dehors=s>0?PI:0;
   A.hull([[.3,26,25],[.52,27.4,26.4],[.7,25.6,24.6],[.86,22,20.6],[1,19,18],[1.08,14,13]].map((r,j)=>an(r,8,j&&j<5?.03:0,j)),P.peau,{bas:false,ao:(i,j)=>j===1?.3:(i+2*j)%5?0:.18});
   A.hull([[-.15,14],[-.07,28],[.08,37,36],[.28,41,39.5],[.5,45,43],[.56,46,44],[.562,42,40],[.36,32,31]].map((r,j)=>an(r,10,j>1&&j<5?.03:0,j)),P.short,{haut:false,uv:'tour',tag:(i,j)=>j<6?'toile':'',ao:(i,j)=>j===7?.7:j===6?.5:(i+2*j)%5<2?.22:0});A.lisser();
   A.decouper('toile',[rect(-1,TAU+1,.5,.7)],P.or);
   // La fente du côté, bordée d'or.
   for(const q of [0,TAU]){const a=dehors+q;A.decouper('toile',[[[a-.34,.7],[a-.05,.17],[a+.05,.17],[a+.34,.7]]],P.or);A.decouper('toile',[[[a-.17,.7],[a,.34],[a+.17,.7]]],P.peau,{ao:.3})}
   return A.geometrie();
  },
  jambe(){
   const A=atelier(),an=([y,x,z=x,c=0],n=9,j=0)=>A.ring(y,x*U,z*U,c*U,0,n,j>1?.02:0,j);
   A.hull([[-.09,12],[.01,19,18],[.12,22.5,22,-3],[.27,28,28,-9],[.42,26.4,26,-9],[.62,20.6,20.4,-6],[.86,16,16,-2]].map((r,j)=>an(r,8,j)),P.peau,{haut:false,ao:(i,j)=>(i+2*j)%5?0:.18});
   A.hull([[.79,15,15,-3],[.792,19.6,19,-3],[.9,18.6,18,-1.6],[.902,17.4,17,-1.6],[.915,18.4,17.8,-1.4],[1.06,18,17.4]].map(r=>an(r,9)),P.bande,{bas:false,ao:(i,j)=>j===3?.6:j===1?.25:i%3?0:.12});
   return A.geometrie();
  },
  pied(h,s){ // la cheville est l'articulation : pied nu, bande en étrier qui laisse le talon et les orteils libres
   const A=atelier(),S=[[-28,0],[-25,12],[-12,17],[8,18],[36,22],[56,26],[68,23],[71,0]],tour=[...S.slice(1),...S.slice(0,-1).reverse().map(([x,z])=>[x,-z])];
   const an=(y,k,f=x=>x)=>tour.map(([x,z])=>[f(x)*U,(typeof y==='function'?y(x):y)*h,z*k*U]),nez=x=>max(0,x-12)/54;
   A.hull([an(-52,.9),an(-48,1),an(x=>-35-nez(x)*7,1),an(x=>-21-nez(x)*16,.88,x=>min(x*.95,62)),an(x=>-10-nez(x)*22,.74,x=>max(-22,min(x,36))),an(-2,.66,x=>max(-15,min(x,16)))],P.peau,{ao:(i,j)=>j===1?.25:(i+j)%4?0:.12,uv:p=>[p[0]/U,p[1]/h],tag:'pied'});A.lisser();
   A.decouper('pied',[[[-23,8],[-9,-29],[45,-36],[62,-27],[24,8]],[[-9,-29],[-8,-60],[36,-60],[45,-36]]],P.bande);A.decouper('pied',[...trait([[-2,-60],[4,-34],[30,-4]],.8),...trait([[-14,-14],[12,-22],[46,-16]],.8),...trait([[24,-60],[30,-38],[52,-20]],.8)],P.bande,{ao:.45,seul:[P.bande]});
   // Cinq orteils, le gros vers l'intérieur.
   for(let i=0;i<5;i++){const z=-s*(-21+i*10.4),r=i===4?8.4:6.4,l=[68,74,79,82,81][i];A.tube([[l-24,-42.5,z],[l-8,-43,z],[l,-45.6,z]].map(([x,y,z])=>[x*U,y*h,z*U]),u([r,r,r*.62]),5,P.peau,{ao:i%2?.14:0})}
   A.hull([[-22,16],[-20,19],[-6,18.4],[5,17.4],[6,13]].map(([y,r])=>A.ring(y*h,r*U*1.06,r*U,0,0,9)),P.bande,{ao:(i,j)=>(i+j)%3?0:.14});
   return A.geometrie();
  }
 };
 // Le krama : le nœud à la hanche et le bout de tour qui file sous la chemise.
 function noeud(){
  const A=atelier(),[X,Y,Z]=NOEUD,rond=(y,rx,rz,z=0)=>Array.from({length:10},(_,i)=>{const a=(i+.5)*TAU/10;return V(...u([X+rx*sin(a),Y+y,Z+z+rz*cos(a)]))});
  A.gaine([rond(-19,10,8),rond(-12,19,14),rond(-1,22.5,17),rond(10,20.5,15.5),rond(18,12,10)],(k,j)=>carreau(k,j),{ao:(k,j)=>(k+j)%3?0:.08});
  const tour=[[-14,2,-1],[-24,3,-14],[-27,4,-34],[-23,4,-54]].map(([x,y,z])=>[X+x,Y+y,Z+z]);A.gaine(tour.map(([x,y,z])=>[[y-10,0],[y-4,3],[y+4,3],[y+10,0]].map(([h,e])=>V(...u([x-e,h,z+e*.4])))),(k,j)=>carreau(k,j));
  return A.geometrie();
 }
 // Plusieurs volumes peints séparément, réunis en une seule pièce.
 function fondre(...L){const g=new T.BufferGeometry();for(const [nom,{itemSize:n}] of Object.entries(L[0].attributes)){const a=new Float32Array(L.reduce((s,q)=>s+q.attributes[nom].array.length,0));let k=0;for(const q of L){a.set(q.attributes[nom].array,k);k+=q.attributes[nom].array.length}g.setAttribute(nom,new T.BufferAttribute(a,n))}g.userData.mou=[];return g}

 const cache={},geo=(nom,fn)=>cache[nom]??=fn();
 const humeur=p=>/^(hurt|held|lying|tumble|ko|flinch|stagger)/.test(p.anim)||p.stun>0?'mal':p.anim==='win'?'joie':p.act?.m||['heavy','heavyU','heavyD','ult'].includes(p.anim)?'hargne':'calme';
 // Le wai, les saisies et le rebord se font main ouverte ; tout le reste, poing fermé.
 const PAUME=new Set(['win','grab','throw','ledge','lying','rise']);
 const origine=window.makeAthlete;
 window.makeAthlete=(id,alt,M)=>{
  const o=origine(id,alt,M);if(id!==6||M?.look)return o;
  P=alt?TENUE2:TENUE1;const m=matiere(),parts=o.parts,cle=Number(alt),tete=parts.visage,buste=parts.veste;buste.children.filter(c=>c.name==='ecusson').forEach(c=>c.removeFromParent());
  for(const [nom,o3] of Object.entries(parts)){
   const base=nom.replace(/-?1$/,''),s=nom.endsWith('-1')?-1:1,B=CORPS[base];if(!B)continue;
   const k=(v,i)=>i%3===1&&OS.test(base)?v:v*U;o3.userData.corps=new T.Box3(V(...B.slice(0,3).map(k)),V(...B.slice(3).map(k)));
   o3.material=m;o3.geometry=geo(base+s+cle,()=>base==='pied'?PIECES.pied(U/o3.scale.y,s):PIECES[base](s));
  }
  const accroche=(hote,nom,g)=>{const f=new T.Mesh(g,m);f.name=nom;f.castShadow=true;f.onBeforeRender=hote.onBeforeRender;hote.add(f);return f};
  const faces=Object.fromEntries(Object.entries(HUMEURS).map(([k,h])=>[k,accroche(tete,'humeur-'+k,geo('humeur-'+k+cle,()=>visage(h)))]));
  const poing=parts.main1.geometry,paume=geo('paume'+cle,PIECES.paume);
  const pose=o.pose;o.pose=(p,t)=>{parts.main1.geometry=parts['main-1'].geometry=PAUME.has(p.anim)?paume:poing;pose(p,t);for(const s of ['1','-1']){tourner(parts['cuisse'+s],parts['jambe'+s]);tourner(parts['bras'+s],parts['avant-bras'+s])}const h=humeur(p);for(const k in faces)faces[k].visible=k===h};
  o.pose({face:1,ground:true},0);
  // Hors du navigateur (relevé des silhouettes, essais), le tissu n'est pas chargé : le corps suffit.
  const toile=(hote,coupe,peau)=>new etoffes.Toile(hote,coupe,peau,m,tete);
  const toiles=typeof etoffes==='undefined'?null:{basque:toile(buste,basque(),geo('basque'+cle,peauBasque)),pans:PAN.map(q=>toile(buste,pan(q),geo('pan'+cle,peauPan))),liens:[-1,1].map(s=>toile(tete,lien(s),geo('lien'+cle,peauLien)))};
  // Les cordons du brassard pendent toujours vers le bas, avec un peu de retard : ils sont portés par le corps, pas par le bras.
  const glands=[1,-1].map(s=>({s,bras:parts['bras'+s],o:accroche(o.pivot,'accessoire-glands',geo('glands'+cle,PIECES.glands)),r:new locomotion.Ressort({raideur:120,amorti:8,air:.012,borne:.16})}));
  // Une capsule du corps, vue par le tissu : du point a au point b du segment, rayon r en pixels.
  const capsule=(o3,a,b,r)=>{const e=o3.matrixWorld.elements,l=hypot(e[4],e[5],e[6]),K=hypot(e[0],e[1],e[2]);return {x:e[12]+e[4]*a,y:e[13]+e[5]*a,z:e[14]+e[6]*a,dx:e[4]/l,dy:e[5]/l,dz:e[6]/l,l:l*(b-a),r:r*U*K}};
  // Le tissu accompagne le buste, déplacement et rotation, pour une part k : sinon un coup de deux images le retourne et découvre la taille.
  const suite=new T.Matrix4(),q3=V(),porte=(n,k)=>{if(!n.M)return;suite.copy(n.M).invert().premultiply(buste.matrixWorld);for(let q=n.n*3;q<n.N*3;q+=3){q3.fromArray(n.p,q).applyMatrix4(suite);for(let c=0;c<3;c++){const d=k*(q3.getComponent(c)-n.p[q+c]);n.p[q+c]+=d;n.a[q+c]+=d}}};
  const pt=V(),bas=V(),inv=new T.Matrix4(),BAS=V(0,-1,0);
  o.suivre=t=>{
   o.root.updateMatrixWorld(true);const sol=o.root.matrixWorld.elements[13]+.02,cuisses=r=>['1','-1'].flatMap(s=>[capsule(parts['cuisse'+s],.05,.56,43+r),capsule(parts['cuisse'+s],.56,1,26+r),capsule(parts['jambe'+s],0,.7,28+r)]);
   porte(toiles.basque,.75);for(const n of toiles.pans)porte(n,.5);
   toiles.basque.suivre(t,cuisses(3),sol);const larges=cuisses(7);for(const n of toiles.pans)n.suivre(t,larges,sol);
   const dos=[capsule(buste,.15,.8,42),capsule(tete,-.12,.12,46)];for(const n of toiles.liens)n.suivre(t,dos,sol);
   inv.copy(o.pivot.matrixWorld).invert();for(const {s,bras,o:g,r} of glands){
    g.position.set(0,.7,s*20*U).applyMatrix4(bras.matrixWorld);const d=r.suivre(g.position.x,g.position.y,g.position.z,t);bas.set(d[0]*2.4,d[1]*1.2-.16,d[2]*2.4).transformDirection(inv);g.position.applyMatrix4(inv);g.quaternion.setFromUnitVectors(BAS,bas)}
  };
  o.glow=(c,k)=>{m.U.uForce.value=k;if(k)m.U.uTeinte.value.set(c)};o.skin=m;return o;
 };
})();
