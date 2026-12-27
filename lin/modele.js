'use strict';
// LIN, L'OMBRE VIOLETTE, d'après les trois planches d'Alexandre (dossier du projet, hors dépôt).
// Toutes les mesures sont lues sur les planches, en pixels (558 du talon au sommet du crâne), puis mises à l'échelle du jeu par U : la fiche MORPHS de Lin (athletes.js) vient des mêmes relevés.
// Tête et buste sont écrits comme sur la planche de face (épaulière à gauche de l'image), puis retournés par COTE : l'épaulière va du côté de l'adversaire et les pans plissés traînent derrière, comme sur l'illustration.
// Les zones de touche suivent le corps gris de la planche (CORPS), pas l'ampleur du pantalon ni des pans.
// Limite : comme pour Naël, les épaisseurs et les couleurs de #morpho ne changent pas ces pièces.
(()=>{
 const T=THREE,{sin,cos,PI,abs,max,min,hypot,sign,floor}=Math,TAU=PI*2,V=(...a)=>new T.Vector3(...a),mix=(a,b,k)=>a+(b-a)*k,borne=(v,a=0,b=1)=>max(a,min(b,v));
 const {atelier,matiere,uni,rect,trait,tourner}=window.peinture,U=.005,COTE=-1,u=l=>l.map(v=>v*U);
 // Une couleur : ombre, moyen, clair, éclat, relevés sur l'illustration.
 const TENUE1={peau:[0xb85c4e,0xea8e6e,0xffae88,0xffc6a2],cheveu:[0x1b1826,0x2c2740,0x3e3756,0x5a5279],nuit:[0x170c1a,0x28132f,0x371a42,0x4b2359],toile:[0x1e0e25,0x3a1a49,0x522466,0x6b3183],lisere:[0x43214f,0x642f76,0x8445a0,0xa45cc0],
  echarpe:[0x4a2054,0x6b3277,0x853f92,0x9f5bb2],chemise:[0x7c59b4,0xa27bd8,0xbd96ef,0xd0aefa],cotes:[0x2c1a49,0x432e68,0x563e82,0x6b509e],lavande:[0x8f68c6,0xbd90ea,0xd3aaf8,0xe8c9ff],glace:[0x6c8fcc,0x98b9ea,0xbcd8f7,0xe9f3fd],creux:[0x2b2c50,0x3d4676,0x53629a,0x6c80bb]};
 // Tenue 2 : l'aube après la nuit, toile bleu nuit, écharpe rouge et boutons dorés du bajiquan.
 const TENUE2={...TENUE1,nuit:[0x0e1524,0x17243a,0x21344f,0x2f4a69],toile:[0x101b2e,0x1d3350,0x2a4a6e,0x3d668f],lisere:[0x7c4a1c,0xb87a2e,0xdda044,0xf6c669],echarpe:[0x5a1424,0x8c2234,0xb23341,0xcf5355],chemise:[0xb79f9c,0xe3cfc0,0xf6e6d4,0xfff5e8],
  cotes:[0x43101d,0x6a1b2b,0x8c2a39,0xa83f4a],lavande:[0xc07a2c,0xe8a844,0xfcc862,0xffe08e],glace:[0xb0762a,0xdfa540,0xf9cb62,0xffe79c],creux:[0x3c2410,0x5a3717,0x774b20,0x96632e]};
 let P=TENUE1;
 const BLANC=[0xcfc0cf,0xf4eaee,0xfdf7f7,0xffffff],IRIS=uni(0x55505c),NOIR=uni(0x1d1824),REFLET=uni(0xffffff),TRAIT=uni(0x93423d),SOURCIL=uni(0x2a2436),DENT=uni(0xfff6ea),GORGE=uni(0x4a1a22);
 // Le corps gris de la planche, en pixels : [x, y, z] mini, puis maxi. Les membres vont de 0 à 1 le long de l'os.
 const CORPS={visage:[-37,-39,-39,37,55,50],veste:[-80,-32,-48,80,184,68],bras:[-29,0,-31,29,1,31],'avant-bras':[-26,0,-26,26,1,26],main:[-6,-24,-20,62,26,22],cuisse:[-40,0,-40,40,1,40],jambe:[-36,0,-36,36,1,36],pied:[-49,-52,-42,78,0,42]};
 const OS=/bras|cuisse|jambe/;
 // Ce que porte un seul côté du corps : l'épaulière est au bras droit de la planche, donc au bras COTE.
 const EPAULE=COTE;

 // ── Tête : demi-profils [x, z] de l'avant vers l'arrière, par hauteur. Mâchoire carrée, joues droites, menton en avant.
 const PROFIL=[[-36,[[0,51],[8,49.5],[15,44],[17,32],[14,14],[8,4],[0,2]]],[-30,[[0,54],[12,51.5],[21.5,42],[25,26],[21,6],[11,-6],[0,-9]]],[-21,[[0,51.5],[15,48.5],[28,38],[31.5,20],[29,-2],[17,-18],[0,-22]]],[-13,[[0,49.5],[15,47],[29,37],[33,19],[32,-6],[22,-26],[0,-31]]],
  [-3,[[0,47],[15,45],[29,35],[33,17],[33,-8],[25,-30],[0,-36]]],[7,[[0,44.5],[15,42.5],[28,34],[32.5,16],[33,-9],[26,-32],[0,-38]]],[15,[[0,46],[15,44.5],[29,35.5],[33,17],[33.5,-9],[26.5,-32],[0,-38.5]]],[25,[[0,48],[15,46],[29,36],[33,17],[33.5,-9],[26.5,-32],[0,-38.5]]],
  [39,[[0,43],[14,41],[26,31],[31,14],[31,-10],[24,-31],[0,-37]]],[50,[[0,28],[10,26],[18,19],[22,8],[22,-8],[17,-20],[0,-25]]],[55,[[0,16],[7,15],[13,10],[15,3],[14,-6],[10,-12],[0,-14]]]];
 // Sur la peau, la largeur se lit déroulée : x devant, puis la joue jusqu'à l'oreille.
 const DEROULE=[0,15,31,50,75,98,125];
 // lid : paupière baissée, de 0 à 1. s : hauteur des sourcils, côté nez puis côté tempe.
 const HUMEURS={calme:{lid:.85,s:[0,0],bou:'coin'},hargne:{lid:.62,s:[-2.4,1.2],bou:'dents'},mal:{lid:1,s:[3,-3],bou:'cri'},joie:{lid:.7,s:[2,1.5],bou:'rire'}};
 function visage({lid,s:[dedans,dehors],bou}){
  const A=atelier(),carte=new Map(),point=(x,y,z,k)=>{const p=u([x,y,z]);carte.set(p,[k*U,p[1]]);return p};
  A.hull(PROFIL.map(([y,h])=>[...h.map(([x,z],i)=>point(x,y,z,DEROULE[i])),...h.slice(1,-1).map(([x,z],i)=>point(-x,y,z,-DEROULE[i+1])).reverse()]),P.peau,{uv:p=>carte.get(p)||[0,0],tag:i=>i<4||i>7?'face':'',ao:(i,j)=>j<2?.25:j===2&&i>1&&i<10?.1:0});A.lisser();
  const X=(l,pal,o)=>{for(const s of [-1,1])A.decouper('face',l.map(f=>f.map(([x,y])=>[s*x*U,y*U])),pal,o)},M=(l,pal,o)=>A.decouper('face',l.map(f=>f.map(p=>u(p))),pal,o);
  X([[[34,4],[46,2],[42,-14],[31,-9]]],P.peau,{ao:.12});
  if(lid<1){
   const h=mix(17,10.5,lid);
   X([[[7,h+4.6],[27,h+6],[29,h+3],[7,h+2]]],P.peau,{ao:.28});
   X([[[7.6,8.8],[9,h-.6],[24.5,h+1],[28,10.6],[22,7.6],[12,7.2]]],BLANC);
   const rond=(r,k)=>[Array.from({length:8},(_,i)=>[16.4+r*cos((i+.5)*TAU/8),11+k*r*sin((i+.5)*TAU/8)])];
   X(rond(5.4,1.05),IRIS,{seul:[BLANC]});X(rond(3.1,1.05),NOIR,{seul:[IRIS]});X([rect(17.6,19.8,10.8,12.8)],REFLET,{seul:[IRIS,NOIR]});
   X([[[6,h-2.4],[7,h+.2],[24,h+2.8],[24.8,h+.6]],[[24,h+2.8],[31,h+.4],[24.8,h+.6]]],NOIR);
   X(trait([[11,4.8],[19,4.4],[25,6.8]],.45),P.peau,{ao:.35});
  }else X([...trait([[7,10],[16,7],[28,11.5]],1.3),...trait([[9,13.5],[19,12.5]],.8)],NOIR);
  X([[[5,15.5+dedans],[6.4,23+dedans],[22,29+dehors],[23.5,21.5+dehors]],[[22,29+dehors],[37,20+dehors],[23.5,21.5+dehors]]],SOURCIL);
  // Le sourire en coin, qui monte d'un seul côté.
  if(bou==='coin'){M(trait([[-15,-15],[0,-16.4],[12,-14.6],[21,-9]],.85),TRAIT);M([[[-7,-20.6],[8,-20.4],[5,-23],[-4,-23]]],P.peau,{ao:.3})}
  if(bou==='dents'){M([[[-16,-11.5],[17,-10.5],[17,-20],[-15,-19.5]]],GORGE);M([[[-14.5,-12.4],[15.5,-11.6],[15.6,-15],[-14.6,-15]],[[-14.2,-16],[15.4,-16],[15,-18.8],[-13.8,-18.4]]],DENT)}
  if(bou==='cri'){M([[[-9,-10],[9,-10],[13,-17],[8,-26],[-8,-26],[-13,-17]]],GORGE);M([[[-7.5,-11],[7.5,-11],[8.5,-13.6],[-8.5,-13.6]]],DENT)}
  if(bou==='rire'){M([[[-19,-9.5],[0,-13],[20,-8],[13,-21],[-11,-21]]],GORGE);M([[[-17,-10.6],[0,-13.9],[18,-9.2],[14.5,-15.5],[-13.5,-15.5]]],DENT)}
  // Le nez, droit et taillé en pointe.
  const q=(a,b,c,ao=0)=>A.tri(u(a),u(b),u(c),P.peau,{ao});for(const s of [-1,1]){const n=(...f)=>f.forEach(([a,b,c,ao])=>s>0?q(a,c,b,ao):q(a,b,c,ao));
   const h=[0,20,46.5],H=[s*4.6,18,45],b=[0,-1,57],B=[s*4.8,-1.4,54],w=[s*9,-5,45.5],W=[s*6.4,-7,47.5],l=[0,-7.4,52];n([h,H,B],[h,B,b],[H,w,B,.14],[B,w,W,.25],[b,B,W,.12],[b,W,l,.4],[w,[s*7,-8,46],W,.5])}
  A.lisser();return A.geometrie();
 }
 // Un point de la tête : azimut az (0 devant, + vers x), hauteur y, à d pixels du crâne.
 const crane=(az,y,d=0)=>{
  let i=1;while(i<PROFIL.length-1&&PROFIL[i][0]<y)i++;const [a,b]=[PROFIL[i-1],PROFIL[i]],k=borne((y-a[0])/(b[0]-a[0])),t=a[1].map(([x,z],n)=>[mix(x,b[1][n][0],k),mix(z,b[1][n][1],k)]),X=sin(abs(az)),Z=cos(az);
  for(let n=1;n<7;n++){const [x0,z0]=t[n-1],[x1,z1]=t[n],D=X*(z1-z0)-Z*(x1-x0);if(abs(D)<1e-9)continue;const r=(x0*(z1-z0)-z0*(x1-x0))/D,m=abs(x1-x0)>abs(z1-z0)?(r*X-x0)/(x1-x0):(r*Z-z0)/(z1-z0);if(r>0&&m>-1e-6&&m<1+1e-6)return [sin(az)*(r+d),y,cos(az)*(r+d)]}
  return [sin(az)*(33+d),y,cos(az)*(33+d)];
 };

 // Un anneau du buste : une ellipse un peu carrée, d'avant (av) en arrière (ar). Il part du milieu du devant.
 const carre=(v,e=.8)=>sign(v)*abs(v)**e,anneau=(y,x,av,ar,n=16)=>Array.from({length:n},(_,i)=>{const a=(i-.5)*TAU/n,c=carre(cos(a));return u([x*carre(sin(a)),y,c>0?c*av:c*ar])});
 // Le buste habillé : hauteur, demi-largeur, avant, arrière.
 const TORSE=[[20,63,50,42],[44,61,51,40],[70,71,59,44],[100,81,68,51],[128,84,70,55],[150,82,61,57],[168,70,47,53],[184,50,35,43],[196,38,28,34]];
 // La surface du devant (cote 1) ou du dos (-1) au point (x, y), avancée de e pixels.
 const sur=(x,y,e=0,cote=1)=>{let i=1;while(i<TORSE.length-1&&TORSE[i][0]<y)i++;const a=TORSE[i-1],b=TORSE[i],k=borne((y-a[0])/(b[0]-a[0])),w=mix(a[1],b[1],k),p=cote>0?mix(a[2],b[2],k):mix(a[3],b[3],k),s=min(1,abs(x)/w)**1.25;return [x,y,cote*(p*(1-s*s)**.4+e)]};

 // ── Les étoffes : la cape courte sur une épaule, et les trois étages de pans plissés à la hanche.
 const miroir=g=>COTE>0?g:g.map(r=>r.map(([x,y,z])=>[-x,y,z]).reverse());
 const CC=7,CR=6,RANG=[0,.25,.5,.75,.945,1];
 const cape=()=>({grille:miroir(Array.from({length:CR},(_,j)=>{const k=RANG[j],BAS=[[86,122,48],[114,114,46],[136,112,28],[144,114,-2],[134,108,-34],[104,94,-60],[62,82,-66]];
  return Array.from({length:CC},(_,i)=>{const f=i*PI/(CC-1),s=sin(f),c=cos(f),h=[50+8*s,160+22*s,c>0?44*c:52*c],m=[64+58*s,143+58*s,c>0?58*c:68*c];return u([0,1,2].map(q=>(1-k)**2*h[q]+2*k*(1-k)*m[q]+k*k*BAS[i][q]))})})),tenue:.15,air:1.9,ep:.02});
 const PC=7,PR=5,ETAGE=[0,.31,.62,.92,1],LONG=[84,130,172];
 const pans=e=>({grille:miroir(Array.from({length:PR},(_,j)=>{const k=ETAGE[j];return Array.from({length:PC},(_,i)=>{
  const f=(26+i*19)*PI/180,pli=i%2,L=LONG[e]*(pli?1:.78),r=1+k*.17*(pli?1:-1),X=70+3*(2-e)+L*.4*k,Z=50+2*(2-e)+L*.1*k;return u([X*r*sin(f)**.7,-4-3*e-L*.93*k,Z*cos(f)*r])})})),tenue:.2,air:2.1,ep:.016});
 // Un patron : la nappe entière, endroit, doublure et ourlet.
 function patron(n,m,pal,{ao=()=>0,doublure=pal,ourlet=pal}={}){
  const A=atelier(),q=(a,b,c,pl,o)=>A.tri(a,b,c,pl,o);
  for(let j=1;j<m;j++)for(let i=0;i<n-1;i++){
   const h=[i,j-1,0],H=[i+1,j-1,0],b=[i,j,0],B=[i+1,j,0],d=p=>[p[0],p[1],-1],o={ao:ao(i,j)},r={ao:.12+.1*(i%2)};
   const p=j===m-1?ourlet:pal;q(b,B,h,p,o);q(h,B,H,p,o);q(d(B),d(b),d(h),doublure,r);q(d(B),d(h),d(H),doublure,r);
   if(j===m-1){q(d(b),d(B),b,ourlet,{});q(b,d(B),B,ourlet,{})}
   if(!i){q(d(b),b,d(h),ourlet,{});q(d(h),b,h,ourlet,{})}if(i===n-2){q(B,d(B),H,ourlet,{});q(H,d(B),d(H),ourlet,{})}
  }
  A.lisser();return A.geometrie();
 }
 const peauCape=()=>patron(CC,CR,P.echarpe,{ourlet:P.lavande,ao:(i,j)=>(i+j)%3?0:.14}),peauPans=()=>patron(PC,PR,P.toile,{doublure:P.lavande,ourlet:P.lavande,ao:(i,j)=>(j===1?.25:0)+(i%2?.22:-.05)});

 // Une mèche : une feuille pliée sur sa nervure, large au milieu, pointue au bout. face : la direction que regarde son plat (l'extérieur du crâne, par défaut).
 // Elle flotte d'autant plus que c'est loin de sa racine.
 const meche=(A,pts,l,{face,e=.36,libre=.8,ao=0}={})=>{
  const N=8,Q=new T.CatmullRomCurve3(pts.map(p=>V(...p))).getPoints(N),L=Q.slice(1).reduce((s,p,i)=>s+p.distanceTo(Q[i]),0)*U,r=V(...u(pts[0])),n=face?V(...face):Q[0].clone().sub(V(0,14,0));
  const large=i=>{const k=i/N*(l.length-1),n=min(l.length-2,floor(k));return mix(l[n],l[n+1],k-n)};
  A.gaine(Q.map((p,i)=>{const d=Q[min(N,i+1)].clone().sub(Q[max(0,i-1)]).normalize();n.addScaledVector(d,-n.dot(d)).normalize();const w=d.clone().cross(n),h=large(i);
   return [[1,-.1],[.15,1],[-1,-.1],[-.15,face?-1:-.6]].map(([a,b])=>p.clone().addScaledVector(w,a*h).addScaledVector(n,b*h*e).multiplyScalar(U))}),P.cheveu,{ao:(k,j)=>ao+(k===1?.16:k===0?-.06:.3)+(j===1?.12:0),mou:p=>libre*borne(hypot(p[0]-r.x,p[1]-r.y,p[2]-r.z)/L)**1.6});
 };
 // Une plaque de tissu épais posée sur la poitrine, entre deux bords haut(x) et bas(x) : la poche et son rabat.
 const plaque=(A,w,haut,bas,e,pal,tag)=>{
  const N=6,R=3,at=(i,j,k=e)=>{const x=mix(-w,w,i/N);return u(sur(x,mix(bas(x),haut(x),j/R),k))},xy=p=>[p[0],p[1]],f=(a,b,c,t,ao=0)=>A.tri(a,b,c,t?pal:P.nuit,{tag:t?tag:'',ao,uv:[a,b,c].map(xy)});
  for(let j=0;j<R;j++)for(let i=0;i<N;i++){const [a,b,c,d]=[at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)];f(a,b,c,1);f(a,c,d,1)}
  const bord=(a,b,c,d)=>{f(a,c,b,0,.1);f(b,c,d,0,.1)};
  for(let i=0;i<N;i++){bord(at(i,0),at(i+1,0),at(i,0,-2),at(i+1,0,-2));bord(at(i+1,R),at(i,R),at(i+1,R,-2),at(i,R,-2))}
  for(let j=0;j<R;j++){bord(at(0,j+1),at(0,j),at(0,j+1,-2),at(0,j,-2));bord(at(N,j),at(N,j+1),at(N,j,-2),at(N,j+1,-2))}
 };
 const px=l=>l.map(f=>f.map(p=>u(p)));
 // Le tour de cou : un boudin de tissu, section par section. c(a) : son centre ; [r, h] : sa demi-épaisseur vers l'extérieur et en hauteur.
 const boudin=(A,c,r,h,n,pli)=>A.gaine(Array.from({length:n+1},(_,i)=>{const a=i*TAU/n,[x,y,z]=c(a),d=hypot(x,z);return Array.from({length:7},(_,k)=>{const b=(k+.3)*TAU/7+pli*sin(a*2+k)*.18,q=1+pli*.13*sin(k*2.3+a*3);return V(...u([x+x/d*r*q*cos(b),y+h*q*sin(b),z+z/d*r*q*cos(b)]))})}),P.echarpe,{ao:(k,j)=>k===4||k===5?.45:(k+j)%4?0:.16});

 const PIECES={
  visage(){
   const A=atelier();
   // Les oreilles.
   for(const s of [-1,1]){const or=(x,k)=>[[-12,5],[-4,8.5],[8,7.5],[16,3],[18,-5],[13,-12],[0,-12],[-9,-5]].map(([y,z])=>V(...u([s*x,3+(y-3)*k,-2+(z+2)*k])));A.gaine([or(31,.85),or(38.5,1),or(41.5,.88)],P.peau);A.gaine([or(41,.56),or(42.4,.48)],P.peau,{ao:.6})}
   // La calotte : une pointe sur le front, les tempes dégagées, une patte devant l'oreille, la nuque couverte.
   const BORD=[[0,31],[.3,36],[.55,39],[.8,37],[.98,22],[1.12,3],[1.34,3],[1.5,19],[1.95,15],[2.2,-12],[2.6,-34],[PI,-36]],TOUR=[...BORD,...BORD.slice(1,-1).reverse().map(([a,y])=>[-a,y])];
   A.hull([TOUR.map(([a,y])=>u(crane(a,y,-1.5))),TOUR.map(([a,y])=>u(crane(a,y+1.5,abs(a)<1?2.5:3.5))),TOUR.map(([a,y])=>u(crane(a,mix(y,46,.5),abs(a)<1?4:6.5))),TOUR.map(([a])=>u(crane(a,44,6.5))),TOUR.map(([a])=>{const p=crane(a,48,5);return u([p[0]*.7,59,p[2]*.7])})],P.cheveu,{bas:false,ao:.3});
   let rang=0;const M=(p,l,o)=>meche(A,p,l,{ao:[0,.13,-.04,.09,.2][rang++%5],...o}),C=(...l)=>l.map(p=>crane(...p));
   // Devant, tout part de la pointe du front : la houppe, puis deux longues mèches qui tombent d'un côté du visage.
   M([[-6,35,46],[-13,52,49],[-28,62,38],[-46,62,18],[-63,59,2]],[7,18,20,13,.5],{libre:.35});
   M([[-5,37,46],[-20,54,53],[-41,55,57],[-57,39,58],[-65,13,59],[-61,-11,61]],[8,17,17,13.5,9,.5]);
   M([[-5,33,47.5],[-18,43,54],[-35,41,59],[-49,25,60],[-55,2,60],[-47,-20,59]],[6,13,14,12,8.5,.5]);
   // Le dessus, couché vers l'arrière.
   M([[0,35,47],[3,56,41],[5,67,14],[6,65,-16],[8,55,-40],[10,62,-70]],[6,19,23,20,12,.5],{libre:.5});
   M([[2,34,47],[19,51,41],[30,59,16],[34,55,-12],[41,46,-34],[56,58,-56]],[5,16,21,19,12,.5],{libre:.5});
   M([[2,33,47],[20,41,43],[36,42,20],[43,39,-4],[51,33,-24],[64,43,-36]],[4,12,17,18,13,.5],{libre:.6});
   M([[-10,48,42],[-27,59,20],[-35,57,-10],[-43,48,-32],[-55,56,-50]],[9,19,20,14,.5],{libre:.5});
   M([[-20,40,38],[-38,42,14],[-46,36,-8],[-54,31,-24],[-67,40,-36]],[8,16,17,12,.5],{libre:.6});
   // L'arrière du crâne, couvert de larges mèches couchées.
   for(const s of [-1,1]){M(C([s*1.5,34,5],[s*1.95,30,9],[s*2.4,18,12],[s*2.7,2,14],[s*2.8,-14,13]),[8,17,20,16,.5],{libre:.3});M(C([s*1.7,14,5],[s*2,4,9],[s*2.35,-8,11],[s*2.6,-22,11]),[9,16,17,.5],{libre:.3})}
   M(C([2.9,50,8],[3,34,14],[3.2,12,17],[3.35,-8,17]),[12,21,21,.5],{libre:.3});M(C([PI,14,10],[PI,-4,15],[3.05,-24,15]),[15,20,.5],{libre:.3});
   for(const x of [-17,17,0])M([[x,0,-36],[x*1.1,-18,-39],[x*1.3,-38,-41]],[12,15,.5],{libre:0});
   // Autour, trois étages de flammes : chacune plonge, puis relève sa pointe. Un point : [distance à l'axe du crâne, hauteur].
   const ETAGES=[[[[18,50],[40,47],[58,36],[74,30],[92,43]],[10,16,14,9,.5]],[[[18,28],[42,18],[60,5],[77,-1],[95,12]],[11,16,14.5,9.5,.5]],[[[18,8],[42,-5],[59,-17],[74,-21],[90,-9]],[10,14,12.5,8.5,.5]],[[[20,-8],[40,-18],[54,-25],[72,-25]],[10,12,9,.5]]];
   for(const [b,k,h] of [[2.05,.86,-4],[-2.05,.86,-4],[2.6,1,2],[-2.6,1,2]])for(const [Q,l] of ETAGES)M(Q.map(([R,y])=>[sin(b)*R*k,y+h,cos(b)*R*k]),l,{face:[cos(b),.25,-sin(b)],e:.5});
   return A.geometrie();
  },
  veste(){
   const A=atelier(),xy=p=>[p[0],p[1]];
   A.hull([[160,42,30,34],[184,33,28,29],[206,31,28,27],[222,29,29,24]].map(r=>anneau(...r,10)),P.peau,{ao:(i,j)=>j>2?.5:.2});
   // Le bassin du pantalon, ses poches arrière, puis la ceinture.
   A.hull([[-46,30,26,24],[-36,56,44,44],[-14,75,54,55],[6,71,55,52],[22,64,52,44]].map(r=>anneau(...r,12)),P.toile,{uv:xy,tag:i=>i>2&&i<10?'fesse':'',ao:(i,j)=>j===4?.3:(i*2+j)%5<2?.32:0});
   // La chemise, en V : dos large, poitrine en avant. La salopette et ses bretelles sont découpées dedans.
   A.hull(TORSE.map(r=>anneau(...r)),P.chemise,{bas:false,haut:false,uv:xy,tag:i=>i<5||i>12?'devant':'dos',ao:(i,j)=>(i+2*j)%5?0:.18});A.lisser();
   const av=(l,p,o)=>A.decouper('devant',px(l),p,o),dos=(l,p,o)=>A.decouper('dos',px(l),p,o),deux=l=>[l,l.map(([x,y])=>[-x,y])];
   for(const l of deux([[30,120],[56,120],[64,166],[41,166]]))av([l],P.nuit);for(const l of deux([[41,166],[64,166],[62,205],[42,205]]))av([l],P.nuit);
   for(const s of [-1,1])for(const x of [0,1])av(trait([[s*(33+x*20),124],[s*(44+x*17),166],[s*(45+x*14),200]],.9),P.lisere);
   av([[[-60,124],[60,124],[66,90],[-66,90]],[[-66,90],[66,90],[76,64],[-76,64]],rect(-99,99,10,64)],P.nuit);
   av([...trait([[-60,123],[60,123]],1.2),...[-1,1].flatMap(s=>trait([[s*59,123],[s*65,90],[s*75,63]],1.2))],P.lisere);
   dos([rect(-99,99,10,56)],P.nuit);dos([-1,1].flatMap(s=>trait([[s*99,57],[s*50,50]],1.2)),P.lisere);
   // Les bretelles se croisent dans le dos, l'une sur l'autre.
   for(const s of [-1,1]){const B=[[s*57,44],[s*22,44],[-s*64,170],[-s*40,170]];dos([[B[0],B[1],B[2],B[3]]],P.nuit,{ao:s>0?0:.1});dos([[[-s*40,170],[-s*64,170],[-s*62,205],[-s*42,205]]],P.nuit);dos([...trait([[s*53,44],[-s*42,168]],.9),...trait([[s*26,44],[-s*61,168]],.9)],P.lisere)}
   av([rect(-3.5,3.5,122,158)],P.glace,{seul:[P.chemise]});
   const fesse=(l,p,o)=>A.decouper('fesse',px(l),p,o);
   for(const s of [-1,1]){fesse([[[s*7,5],[s*55,5],[s*54,-34],[s*31,-42],[s*8,-34]]],P.lisere);fesse([[[s*9.5,-12],[s*52.5,-12],[s*51.5,-32],[s*31,-39],[s*10.5,-32]]],P.toile);fesse([rect(min(s*9.5,s*52.5),max(s*9.5,s*52.5),-9.5,2.5)],P.toile,{ao:-.1})}
   A.hull([[15,62,51,42],[17,67,56,46],[45,66,56,45],[47,61,51,40]].map(r=>anneau(...r)),P.nuit,{bas:false,haut:false,ao:(i,j)=>j===3?-.1:i%3?.05:.18});
   // La grande poche et son rabat à grecques.
   plaque(A,41,()=>84,x=>28+18*abs(x)/41,8,P.toile,'poche');plaque(A,45,()=>109,x=>66+13*abs(x)/45,11.5,P.toile,'rabat');A.lisser();
   A.decouper('poche',px([...trait([[-39,84],[-39,48],[0,30.5],[39,48],[39,84]],2.6)]),P.lisere);
   A.decouper('rabat',px([...trait([[-43,107],[-43,81],[0,68.6],[43,81],[43,107]],2.6),...trait([[-44,107.2],[44,107.2]],1.8)]),P.lisere);
   for(const s of [-1,1])A.decouper('rabat',px(trait([[-18.5,91],[-18.5,84.6],[-36,84.6],[-36,99.5],[-24.5,99.5],[-24.5,92],[-30,92]].map(([x,y])=>[s*x,y]),1.8)),P.lisere);
   // Le bouton noué, clair comme la glace, et la boucle de la bretelle.
   const barre=[[-20,148],[-7,148],[7,148],[20,148]].map(([x,y])=>u(sur(x,y,5)));A.tube(barre,u([3.4,3.2,3.2,3.4]),6,P.glace);for(const p of [barre[0],barre[3]])A.gaine([-6,-3.4,3.4,6].map(q=>Array.from({length:6},(_,i)=>{const a=(i+.5)*TAU/6,r=abs(q)>5?2.4:5.6;return V(p[0]+q*U,p[1]+r*U*cos(a),p[2]+r*U*sin(a))})),P.glace);
   const cadre=[[-13,11],[15,8],[12,-13],[-16,-10]].map(([x,y])=>u(sur(48+x,122+y,5)));cadre.forEach((p,i)=>A.tube([p,cadre[(i+1)%4]],u([4,4]),4,P.glace,{tour:PI/4,ao:i===2?.15:0}));
   A.tube([[45,107],[44,98]].map(([x,y])=>u(sur(x,y,4))),u([7,7]),4,P.glace,{plat:.4});
   // L'écharpe : deux tours, celui du dessous tombe sur la poitrine.
   boudin(A,a=>[56*sin(a),176-13*max(0,cos(a))+9*max(0,-cos(a)),cos(a)>0?46*cos(a):54*cos(a)],15,16,16,1);boudin(A,a=>[43*sin(a),194-9*max(0,cos(a))+8*max(0,-cos(a)),2+(cos(a)>0?40*cos(a):42*cos(a))],13,12.5,16,-1);
   // Le nœud porte-bonheur à quatre boucles, devant et derrière, relié par un cordon qui passe sur l'épaule.
   const fleur=(c,n)=>{const N=V(...n).normalize(),X=V(0,1,0).cross(N).normalize(),Y=N.clone().cross(X),C=V(...c);for(let i=0;i<4;i++){const a=i*PI/2+.12,d=X.clone().multiplyScalar(cos(a)).addScaledVector(Y,sin(a)),t=X.clone().multiplyScalar(-sin(a)).addScaledVector(Y,cos(a)),L=i%2?14:17;
     A.tube(Array.from({length:8},(_,k)=>{const q=k*TAU/7;return C.clone().addScaledVector(d,L*.55*(1-cos(q))).addScaledVector(t,6.4*sin(q)*(.7+.3*(1-cos(q))/2)).multiplyScalar(U).toArray()}),Array(8).fill(2.5*U),4,P.lavande)}
     A.gaine([-3,3.4].map(q=>Array.from({length:4},(_,i)=>{const a=i*PI/2+.9;return C.clone().addScaledVector(X,4.4*cos(a)).addScaledVector(Y,4.4*sin(a)).addScaledVector(N,q).multiplyScalar(U)})),P.lavande)};
   fleur([-63,172,50],[-.35,.35,1]);fleur([-66,176,-52],[-.35,.35,-1]);
   for(const z of [50,-54])A.tube([[-64,176,z],[-64,190,z*.92],[-44,196,z*.62]].map(p=>u(p)),u([2.8,2.8,2.8]),5,P.lavande);
   return A.geometrie();
  },
  // +x : la pointe du coude. L'extérieur du bras est en +z à droite (s 1), en -z à gauche.
  bras(s){
   const A=atelier();
   // Sous la cape, l'épaule de la chemise est un peu plus fine, pour ne pas percer le tissu.
   const c=s===EPAULE?1:.6;A.hull([[-.24,12*c,12*c],[-.14,26*c,25*c],[.03,33*c,32*c],[.3,33*(1+c)/2,31*(1+c)/2],[.55,31,30],[.8,33,32],[1.02,35,33.5],[1.12,26,25]].map(([y,x,z],j)=>A.ring(y,x*U,z*U,0,0,9,j>1&&j<7?.035:0,j)),P.chemise,{ao:(i,j)=>(i+2*j)%5<2?.2:0});
   if(s!==EPAULE)return A.geometrie();
   // L'épaulière : trois lames qui se recouvrent, chacune ourlée. Elle suit le bras.
   // Une lame : son profil [hauteur, rayon] du haut vers le bas, et son demi-tour o.
   const N=8,F=4.6/96;for(const [Q,o] of [[[[.2,38],[.42,41],[.62,43]],1.35],[[[-.08,38],[.14,42],[.36,44.5]],1.45],[[[-.46,2],[-.34,24],[-.14,39],[.1,45.5]],1.6]]){
    const [y1,r1]=Q.at(-1),n=Q.length;A.gaine(Array.from({length:N+1},(_,i)=>{const a=mix(-o,o,i/N)-.12,bas=.045*cos(a*1.1),p=(y,r)=>V(-r*U*sin(a),y,s*r*U*cos(a));
     return [...Q.slice(0,-1).map(([y,r])=>p(y,r)),p(y1-F+bas,r1-.4),p(y1-F+bas,r1+1.6),p(y1+bas,r1+1.8),p(y1+bas,r1-4),p(Q[0][0],Q[0][1]-2)]}),k=>k<n-1?P.toile:k<n+1?P.lisere:P.nuit,{ao:(k,j)=>k>n?.5:k<n-1?(j%2?.14:0):0})}
   return A.geometrie();
  },
  'avant-bras'(){
   const A=atelier();
   // La manche retroussée, puis le poignet de laine à côtes.
   A.hull([[.27,22,22],[.28,27.5,26.5],[.5,26,25],[.74,23,22],[.93,21,20],[.96,21.5,20.5],[.965,15,14]].map(([y,x,z])=>A.ring(y,x*U,z*U,0,0,12)),P.cotes,{bas:false,uv:'tour',tag:'cotes',ao:(i,j)=>j===1?.35:i%3?0:.1});A.lisser();
   for(let i=0;i<12;i++)A.decouper('cotes',[rect(i*TAU/12-.045,i*TAU/12+.045,.2,.94)],P.cotes,{ao:.5});
   A.hull([[-.24,16,16],[-.12,29,28],[.05,35,33.5],[.2,36,34],[.31,33.5,31.5],[.325,25,24]].map(([y,x,z],j)=>A.ring(y,x*U,z*U,0,0,9,j>1&&j<5?.04:0,j+2)),P.chemise,{haut:false,ao:(i,j)=>j===5?.5:(i+j)%3?0:.2});
   return A.geometrie();
  },
  main(){ // le poing fermé de l'illustration
   const A=atelier(),o=(x,hy,hz,cy=0,cz=0)=>[[1,.5],[.6,1],[-.6,1],[-1,.5],[-1,-.5],[-.6,-1],[.6,-1],[1,-.5]].map(([a,b])=>u([x,cy+a*hy,cz+b*hz]));
   A.hull([o(-8,14,13),o(6,17,16),o(20,23,19,0,-1),o(40,24.5,17,0,-4),o(50,22,13,0,-5)],P.peau,{ao:(i,j)=>j===1?.2:(i+j)%4?0:.12});
   for(let i=0;i<4;i++){const y=18-i*12,k=[.97,1.03,1,.9][i];A.tube([[44*k,y,-14],[55*k,y,-9],[60*k,y,3],[54*k,y,14],[38,y,19],[26,y,16]].map(p=>u(p)),u([6.6,7.4,7.4,7,6.6,5]),5,P.peau,{ao:i%2?.14:0})}
   A.tube([[10,18,8],[24,24,17],[38,18,25],[46,6,26],[48,-3,24]].map(p=>u(p)),u([9,9,8.4,7.6,5]),6,P.peau,{ao:.05});
   return A.geometrie();
  },
  paume(){ // la main ouverte de la planche : la paume qui repousse
   const A=atelier(),o=(x,hy,hz,cy=0)=>[[1,.5],[.6,1],[-.6,1],[-1,.5],[-1,-.5],[-.6,-1],[.6,-1],[1,-.5]].map(([a,b])=>u([x,cy+a*hy,b*hz]));
   A.hull([o(-8,14,12),o(6,17,13),o(24,24,13),o(42,25,11),o(48,22,8)],P.peau,{ao:(i,j)=>j===1?.18:0});
   for(let i=0;i<4;i++){const y=18.6-i*12.4,l=[34,39,38,31][i];A.tube([[40,y,0],[46+l*.4,y*1.04,1],[46+l*.8,y*1.06,4],[46+l,y*1.05,8]].map(p=>u(p)),u([6.8,6.9,6.4,4.6]),5,P.peau,{ao:i%2?.15:0})}
   A.tube([[8,15,3],[24,28,7],[40,35,10],[54,36,13]].map(p=>u(p)),u([9,9,8,5]),5,P.peau,{ao:.06});
   return A.geometrie();
  },
  // +x : le devant du genou. De grands plis taillés à la serpe, plus qu'un tube.
  cuisse(s){
   const A=atelier();
   A.hull(plis([[-.16,16],[-.05,27],[.2,41],[.5,50],[.78,53],[1.0,51],[1.12,32]],s,0),P.toile,{ao:(i,j)=>FACETTE[(i*3+j*5+(s>0?2:0))%7]});
   return A.geometrie();
  },
  jambe(s){
   const A=atelier();
   A.hull([[.6,17],[.8,18.5],[1.06,18]].map(([y,r])=>A.ring(y,r*U,r*U,0,0,8)),P.nuit,{ao:.2});
   A.hull(plis([[-.2,30],[-.05,51],[.2,59],[.42,61],[.64,49],[.79,34],[.8,24]],s,3),P.toile,{ao:(i,j)=>j===6?.6:FACETTE[(i*3+j*5+(s>0?4:1))%7]});
   // Le bord-côte de la cheville.
   A.hull([[.67,23],[.68,28.5],[.8,30],[.92,29],[.955,27],[.96,20]].map(([y,r])=>A.ring(y,r*U,r*U*.96,0,0,12)),P.toile,{bas:false,haut:false,uv:'tour',tag:'cotes',ao:(i,j)=>j===5?.6:i%2?.05:.16});A.lisser();
   for(let i=0;i<12;i++)A.decouper('cotes',[rect(i*TAU/12-.05,i*TAU/12+.05,.7,.94)],P.nuit);
   return A.geometrie();
  },
  pied(h){ // la cheville est l'articulation ; h ramène les hauteurs, que le squelette étire
   const A=atelier(),S=[[-49,0],[-47,24],[-32,37],[-9,38],[20,40],[33,42],[46,42],[58,40],[72,28],[78,0]],TOUR=[...S.slice(1),...S.slice(0,-1).reverse().map(([x,z])=>[x,-z])];
   const an=(y,k,f=x=>x,kz=k)=>TOUR.map(([x,z])=>[f(x)*k*U,(typeof y==='function'?y(f(x)):y)*h,z*kz*U]),uv=p=>[p[0],p[1]/h*U];
   // La semelle de glace : crantée dessous, son bord monte au milieu et plonge avant les orteils.
   const HAUT=[[-49,-29],[-20,-29],[-9,-26.5],[20,-26.5],[33,-36.5],[46,-36.5],[58,-31.5],[78,-31.5]],haut=x=>{let i=1;while(i<HAUT.length-1&&HAUT[i][0]<x)i++;const [a,b]=[HAUT[i-1],HAUT[i]];return mix(a[1],b[1],borne((x-a[0])/(b[0]-a[0])))};
   A.hull([an(-52,.95),an(-49.5,1),an(x=>haut(x)-2,1.03),an(haut,.98)],P.glace,{haut:false,uv,tag:'semelle',ao:(i,j)=>j===1?.3:j===2?.02:0});
   A.hull([an(x=>haut(x)-3,.92),an(x=>max(haut(x)+5,-25),.94),an(x=>x>30?-15-(x-30)*.12:-13,.88),an(x=>x>10?-2-(x-10)*.34:-3,.76,x=>min(x,64)),an(x=>x>6?6-(x-6)*.5:0,.7,x=>min(x,40),.72),an(x=>x>-6?12:3,.74,x=>min(x,20),.62),an(x=>x>-6?8:0,.6,x=>min(x,16),.5)],P.nuit,{bas:false,uv,tag:'cote',ao:(i,j)=>j===6?.6:(i+j)%4?0:.14});A.lisser();
   A.decouper('semelle',px([[[-8,-60],[18,-60],[12,-43],[-3,-43]]]),P.creux);
   A.decouper('cote',px([[[-70,-60],[-6,-60],[-20,-7],[-36,-3],[-70,-3]]]),P.lavande);A.decouper('cote',px([[[40,-17],[44,-8],[90,-8],[90,-19]]]),P.lisere);
   // Trois brides sur le cou-de-pied.
   for(const [x,y,w] of [[41,-11,30],[29,-3,29],[17,5,27]])A.ruban([[x-8,y-15,-w-2],[x-2,y-1,-w*.66],[x+1,y+3,0],[x-2,y-1,w*.66],[x-8,y-15,w+2]].map(([a,b,c])=>[a*U,b*h,c*U]),u([4.6,4.8,4.8,4.8,4.6]),2.6*U,[.6,.8,0],P.lisere);
   return A.geometrie();
  }
 };
 // Les plis du pantalon : à chaque anneau de huit points, des arêtes sorties et des creux. s retourne la jambe.
 const FACETTE=[0,.42,.06,.5,-.1,.3,.1],BOSSE=[[1,1.04,.96,1.03,.97,1.05,.95,1.02],[1.1,.94,1.07,.93,1.04,.95,1.08,.92],[.95,1.1,.92,1.08,.96,1.09,.93,1.06],[1.09,.95,1.05,1.1,.92,1.04,.97,1.08]];
 const plis=(R,s,q)=>R.map(([y,r],j)=>Array.from({length:8},(_,i)=>{const n=s>0?7-i:i,k=j>0&&j<R.length-1?BOSSE[(j+q)%4][n]:1,a=(i-.5)*TAU/8,b=j>1&&j<R.length-2?.035*sin(n*2.7+j*1.9+q):0;return [r*k*U*sin(a),y+b,r*k*U*.98*cos(a)]}));

 // Retourne une pièce de gauche à droite.
 const retourner=g=>{if(COTE>0)return g;for(const [nom,{array:a,itemSize:n}] of Object.entries(g.attributes)){if(/^(position|normal|nS|aP)$/.test(nom))for(let i=0;i<a.length;i+=3)a[i]*=-1;for(let i=0;i<a.length;i+=3*n)for(let c=0;c<n;c++)[a[i+n+c],a[i+2*n+c]]=[a[i+2*n+c],a[i+n+c]]}
  g.userData.mou=g.userData.mou.map(([i,w])=>{const k=i/3%3;return [i+(k===1?3:k===2?-3:0),w]});return g};

 const cache={},geo=(nom,fn)=>cache[nom]??=fn();
 const humeur=p=>/^(hurt|held|lying|tumble|ko|flinch|stagger)/.test(p.anim)||p.stun>0?'mal':p.anim==='win'?'joie':p.act?.m||['heavy','heavyU','heavyD','ult'].includes(p.anim)?'hargne':'calme';
 // Les gestes de paume du bajiquan ; tout le reste se fait poing fermé.
 const PAUME=new Set(['guard','grab','throw','ledge','jab3','heavy','heavyD','air','specialF','lying','rise','hurt']);
 const origine=window.makeAthlete;
 window.makeAthlete=(id,alt,M)=>{
  const o=origine(id,alt,M);if(id!==5||M?.look)return o;
  P=alt?TENUE2:TENUE1;const m=matiere(),parts=o.parts,cle=Number(alt),tete=parts.visage,buste=parts.veste;buste.children.filter(c=>c.name==='ecusson').forEach(c=>c.removeFromParent());
  for(const [nom,o3] of Object.entries(parts)){
   const base=nom.replace(/-?1$/,''),s=nom.endsWith('-1')?-1:1,B=CORPS[base];if(!B)continue;
   const k=(v,i)=>i%3===1&&OS.test(base)?v:v*U;o3.userData.corps=new T.Box3(V(...B.slice(0,3).map(k)),V(...B.slice(3).map(k)));
   o3.material=m;o3.geometry=geo(base+s+cle,()=>{const g=PIECES[base](base==='pied'?U/o3.scale.y:s);return base==='visage'||base==='veste'?retourner(g):g});
  }
  const accroche=(hote,nom,g)=>{const f=new T.Mesh(g,m);f.name=nom;f.castShadow=true;f.onBeforeRender=hote.onBeforeRender;hote.add(f);return f};
  const faces=Object.fromEntries(Object.entries(HUMEURS).map(([k,h])=>[k,accroche(tete,'humeur-'+k,geo('humeur-'+k+cle,()=>retourner(visage(h))))]));
  const poing=parts.main1.geometry,paume=geo('paume'+cle,PIECES.paume);
  // Les mèches ont du retard sur la tête.
  const base=tete.geometry,meches={b:base.attributes.position.array,at:V(0,.05,-.2),r:new locomotion.Ressort({raideur:130,amorti:9,air:.012,borne:.13})};tete.geometry=base.clone();
  const pose=o.pose;o.pose=(p,t)=>{const g=PAUME.has(p.anim)?paume:poing;parts.main1.geometry=parts['main-1'].geometry=g;pose(p,t);for(const s of ['1','-1']){tourner(parts['cuisse'+s],parts['jambe'+s]);tourner(parts['bras'+s],parts['avant-bras'+s])}const h=humeur(p);for(const k in faces)faces[k].visible=k===h};
  o.pose({face:1,ground:true},0);
  // Ici le tissu garde sa coupe dans le repère du corps : une cape d'épaule laissée d'aplomb se retournerait dès que le buste se cambre. tour : ce que la cape suit du bras.
  const AXES=[V(1,0,0),V(0,1,0),V(0,0,1)],repere=function(E,K){return AXES.map(a=>{const {x,y,z}=a.clone().applyQuaternion(this.tour);return [0,1,2].map(c=>(E[c]*x+E[4+c]*y+E[8+c]*z)/K)})},toile=(hote,...a)=>Object.assign(new etoffes.Toile(hote,...a,m,tete),{repere,tour:new T.Quaternion()});
  // Hors du navigateur (relevé des silhouettes, essais), le tissu n'est pas chargé : le corps suffit.
  const toiles=typeof etoffes==='undefined'?null:{cape:toile(buste,cape(),geo('cape'+cle,peauCape)),pans:[.95,.8,.62].map((suit,e)=>{
   // Chaque étage est cousu sur une charnière à la hanche, qui suit plus ou moins la cuisse : jambe pendante, ils se superposent ; jambe levée, ils s'ouvrent en éventail.
   const charniere=new T.Object3D();buste.add(charniere);return {suit,charniere,n:toile(charniere,pans(e),geo('pans'+cle,peauPans))}})};
  // Une capsule du corps, vue par le tissu : du point a au point b du segment, rayon r en pixels.
  const capsule=(o3,a,b,r)=>{const e=o3.matrixWorld.elements,l=hypot(e[4],e[5],e[6]),K=hypot(e[0],e[1],e[2]);return {x:e[12]+e[4]*a,y:e[13]+e[5]*a,z:e[14]+e[6]*a,dx:e[4]/l,dy:e[5]/l,dz:e[6]/l,l:l*(b-a),r:r*U*K}};
  const pt=V(),inv=new T.Matrix4(),tourne=new T.Quaternion(),nu=-EPAULE,BAS=V(0,-1,0),REPOS=V(EPAULE*.55,-.835,0).normalize();
  o.suivre=t=>{
   o.root.updateMatrixWorld(true);const sol=o.root.matrixWorld.elements[13]+.02;
   pt.copy(meches.at).applyMatrix4(tete.matrixWorld);const d=meches.r.suivre(pt.x,pt.y,pt.z,t);pt.x+=d[0];pt.y+=d[1];pt.z+=d[2];pt.applyMatrix4(inv.copy(tete.matrixWorld).invert()).sub(meches.at);
   if(!meches.vu||meches.vu.distanceToSquared(pt)>1e-8){(meches.vu??=V()).copy(pt);const a=tete.geometry.attributes.position;for(const [i,w] of base.userData.mou)for(let c=0;c<3;c++)a.array[i+c]=meches.b[i+c]+pt.getComponent(c)*w;a.needsUpdate=true}
   inv.copy(buste.matrixWorld).invert();const vers=o3=>V().setFromMatrixColumn(o3.matrixWorld,1).transformDirection(inv),J=parts['cuisse'+nu];
   toiles.cape.tour.identity().slerp(tourne.setFromUnitVectors(REPOS,vers(parts['bras'+nu])),.35);toiles.cape.suivre(t,[capsule(parts['bras'+nu],-.1,.2,28),capsule(parts['bras'+nu],.2,1,36)],sol);
   tourne.setFromUnitVectors(BAS,vers(J));   toiles.pans.forEach(({suit,charniere,n},e)=>{const r=4*(2-e);charniere.quaternion.identity().slerp(tourne,suit);charniere.updateMatrixWorld(true);n.suivre(t,[capsule(J,.05,.95,54+r),capsule(parts['jambe'+nu],0,.6,62+r)],sol)});
  };
  o.glow=(c,k)=>{m.U.uForce.value=k;if(k)m.U.uTeinte.value.set(c)};o.skin=m;return o;
 };
})();
