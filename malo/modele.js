'use strict';
// MALO, LE RUGBYMAN MONTAGNARD, d'après les trois planches d'Alexandre (dossier du projet, hors dépôt).
// Toutes les mesures sont lues sur les planches, en pixels (556 du talon au sommet du crâne), puis mises à l'échelle du jeu par U : la fiche MORPHS de Malo (athletes.js) vient des mêmes relevés.
// Les zones de touche suivent le corps gris de la planche (CORPS), pas l'ampleur du gilet ni de la capuche.
// Limite : comme pour Naël, les épaisseurs et les couleurs de #morpho ne changent pas ces pièces.
(()=>{
 const T=THREE,{sin,cos,PI,abs,max,min,hypot,sign}=Math,TAU=PI*2,V=(...a)=>new T.Vector3(...a),mix=(a,b,k)=>a+(b-a)*k;
 const {atelier,matiere,uni,rect,bande,trait,tourner}=window.peinture,U=.00435,u=l=>l.map(v=>v*U);
 // Une couleur : ombre, moyen, clair, éclat, relevés sur l'illustration.
 const TENUE1={peau:[0xb9503f,0xe57560,0xfb8d74,0xffa98c],vert:[0x1f2c22,0x2f4530,0x3f573d,0x55704d],gilet:[0x665052,0x8d7370,0xa58c80,0xb9a294],laine:[0xc79c80,0xeacaa6,0xfbe1bd,0xfff0d6],blanc:[0xbfa9a4,0xe8dcd0,0xfaf3e8,0xffffff],
  cuir:[0x3a1f1c,0x5a332a,0x74402f,0x8f5540],botte:[0x6b3628,0x99503a,0xb4603f,0xcb7a54],semelle:[0x35201f,0x4e2f2a,0x633c32,0x7a4d3f],corde:[0xa63e20,0xdc5f30,0xf07038,0xff9058],acier:[0x6c6468,0xa09498,0xbfb5b4,0xe6dedb],
  bas:[0x5b5160,0x7a6e7a,0x918792,0xa89da5],basclair:[0x776d78,0x968b95,0xaaa0a8,0xbdb3b8],revers:[0x9d8a88,0xc5b0a8,0xdac5b9,0xeadbd0],poil:[0x6b2716,0x94381f,0xae4a2b,0xc65f3a]};
 const TENUE2={...TENUE1,vert:[0x4e1220,0x7a1f30,0x9b2f3e,0xb84a53],gilet:[0x26304a,0x3a4a6c,0x4d6188,0x667ca2],cuir:[0x1f1a26,0x352c3c,0x4a3f50,0x61546a],corde:[0xb07a12,0xe0a322,0xf6be3c,0xffd76e]};
 let P=TENUE1;
 const BLANC=[0xd8c0ba,0xf7ece4,0xfffaf4,0xffffff],IRIS=uni(0x5a3426),NOIR=uni(0x2a1614),REFLET=uni(0xffffff),TRAIT=uni(0x8a3527),DENT=uni(0xfff6ea),GORGE=uni(0x4a1719);
 // Le corps gris de la planche, en pixels : [x, y, z] mini, puis maxi. Les membres vont de 0 à 1 le long de l'os.
 const CORPS={visage:[-46,-45,-28,46,58,82],veste:[-104,-32,-72,104,186,92],bras:[-46,0,-38,46,1,38],'avant-bras':[-44,0,-38,44,1,38],main:[-6,-43,-20,124,50,20],cuisse:[-52,0,-52,52,1,52],jambe:[-50,0,-50,50,1,50],pied:[-63,-60,-50,86,0,50]};
 const OS=/bras|cuisse|jambe/;

 // ── Tête : demi-profils [x, z] de l'avant vers l'arrière, par hauteur. La mâchoire est plus large que le crâne : la barbe est peinte dessus.
 const PROFIL=[[-44,[[0,70],[13,67],[20,57],[21,42],[14,30],[6,24],[0,23]]],[-36,[[0,78],[17,75],[35,62],[39,38],[28,20],[12,8],[0,6]]],[-22,[[0,83],[17,79],[38,65],[46,36],[39,8],[20,-12],[0,-16]]],[-10,[[0,80],[17,76],[36,64],[45,34],[41,2],[24,-20],[0,-25]]],
  [-3,[[0,76],[17,72],[34,61],[42,32],[40,0],[25,-22],[0,-27]]],[8,[[0,73],[17,68],[33,59],[40,32],[38,-2],[24,-22],[0,-27]]],[17,[[0,77],[17,74],[33,62],[39,32],[36,-1],[21,-19],[0,-23]]],[30,[[0,62],[15,59],[28,49],[33,28],[30,2],[18,-12],[0,-16]]],[46,[[0,40],[10,38],[18,32],[21,22],[19,10],[11,0],[0,-3]]]];
 // Sur la peau, la largeur se lit déroulée : x devant, puis la joue jusqu'à l'oreille.
 const DEROULE=[0,17,33,61,85,110,135];
 // lid : paupière baissée, de 0 à 1. s : hauteur des sourcils, côté nez puis côté tempe.
 const HUMEURS={calme:{lid:.3,s:[0,0],bou:'trait'},hargne:{lid:.2,s:[-2,2.5],bou:'dents'},mal:{lid:1,s:[3,-3],bou:'cri'},joie:{lid:.1,s:[2.5,2],bou:'rire'}};
 function visage({lid,s:[dedans,dehors],bou}){
  const A=atelier(),carte=new Map(),point=(x,y,z,k)=>{const p=u([x,y,z]);carte.set(p,[k*U,p[1]]);return p};
  A.hull(PROFIL.map(([y,h])=>[...h.map(([x,z],i)=>point(x,y,z,DEROULE[i])),...h.slice(1,-1).map(([x,z],i)=>point(-x,y,z,-DEROULE[i+1])).reverse()]),(i,j)=>i>2&&i<9&&j>4?P.vert:i>3&&i<8&&j>1&&j<5?P.poil:P.peau,{uv:p=>carte.get(p)||[0,0],tag:i=>i<4||i>7?'face':'',ao:(i,j)=>j===1?.25:0});A.lisser();
  const X=(l,pal,o)=>{for(const s of [-1,1])A.decouper('face',l.map(f=>f.map(([x,y])=>[s*x*U,y*U])),pal,o)},M=(l,pal,o)=>A.decouper('face',l.map(f=>f.map(p=>u(p))),pal,o);
  // La barbe : pattes le long de la jugulaire, moustache sous le nez, menton entier ; quelques mèches plus sombres.
  X([[[60,15],[63,15],[63,-50],[53,-50],[53,-5]],[[53,-5],[53,-50],[30,-50],[30,-9]],[[30,-9],[30,-50],[0,-50],[0,-3.5],[12,-2]]],P.poil);
  X([[[9,-25],[13,-25],[17,-50],[6,-50]],[[30,-14],[36,-12],[33,-50],[26,-50]],[[50,-18],[55,-16],[50,-50],[44,-50]]],P.poil,{ao:.2,seul:[P.poil]});
  if(lid<1){
   const h=mix(0,-7,lid);
   X([[[6.5,8.6],[7,h+13],[21,h+15.6],[22.5,11],[19,7.6],[10,7]]],BLANC);
   const rond=(r,k)=>[Array.from({length:8},(_,i)=>[13.2+r*cos((i+.5)*TAU/8),11+k*r*sin((i+.5)*TAU/8)])];
   X(rond(4,1.1),IRIS,{seul:[BLANC]});X(rond(2.3,1.1),NOIR,{seul:[IRIS]});X([rect(13.6,15.4,11.4,13.2)],REFLET,{seul:[IRIS,NOIR]});
   X([[[5.5,h+12.2],[23,h+15.4],[23,h+17],[5.5,h+14.2]]],NOIR);X(trait([[9,5.8],[19,6]],.5),P.peau,{ao:.3});
  }else X([...trait([[6,11],[14,8],[24,12]],1.3),...trait([[9,14],[18,13]],.8)],NOIR);
  X([[[3,12.5+dedans],[3.5,20+dedans],[23,24.5+dehors],[25.5,17+dehors]],[[23,24.5+dehors],[31.5,17+dehors],[25.5,17+dehors]]],P.poil,{ao:.12});
  // La bouche, découpée dans la barbe.
  if(bou==='trait'){M([[[-20,-18.5],[-17,-10.5],[17,-10.5],[20,-18.5]],[[-20,-18.5],[-6,-16.5],[-9,-20.5]],[[20,-18.5],[9,-20.5],[6,-16.5]]],P.peau);M(trait([[-17,-12],[0,-11.2],[17,-12]],.9),TRAIT)}
  if(bou==='dents'){M([[[-20,-9],[20,-9],[21,-20],[-21,-20]]],P.peau);M([[[-18,-10],[18,-10],[19,-19],[-19,-19]]],GORGE);M([[[-16.5,-10.6],[16.5,-10.6],[17,-14.2],[-17,-14.2]],[[-17,-15],[17,-15],[16.5,-18.4],[-16.5,-18.4]]],DENT)}
  if(bou==='cri'){M([[[-9,-7],[9,-7],[14,-15],[9,-26],[-9,-26],[-14,-15]]],P.peau);M([[[-7,-9],[7,-9],[11,-15],[7,-23.5],[-7,-23.5],[-11,-15]]],GORGE);M([[[-7,-9],[7,-9],[8,-11.5],[-8,-11.5]]],DENT)}
  if(bou==='rire'){M([[[-22,-7],[0,-10],[22,-7],[15,-22],[-15,-22]]],P.peau);M([[[-19,-9],[0,-11.5],[19,-9],[12.5,-20.5],[-12.5,-20.5]]],GORGE);M([[[-17.5,-9.8],[0,-12],[17.5,-9.8],[14.5,-14.5],[-14.5,-14.5]]],DENT)}
  // Le nez, large et rond du bout.
  const q=(a,b,c,ao=0)=>A.tri(u(a),u(b),u(c),P.peau,{ao});for(const s of [-1,1]){const n=(...f)=>f.forEach(([a,b,c,ao])=>s>0?q(a,c,b,ao):q(a,b,c,ao));
   const h=[0,13,75],H=[s*4.5,11,71],b=[0,1,91],B=[s*6,1.5,88],w=[s*10.5,-2,78],W=[s*8,-5,79],l=[0,-5.5,85];n([h,H,B],[h,B,b],[H,w,B,.12],[B,w,W,.2],[b,B,W,.1],[b,W,l,.3])}
  A.lisser();return A.geometrie();
 }

 // Un anneau du buste : une ellipse un peu carrée, plus creuse devant (av) que derrière (ar) ou l'inverse. Il part du milieu du devant.
 const carre=(v,e=.8)=>sign(v)*abs(v)**e,anneau=(y,x,av,ar,n=16)=>Array.from({length:n},(_,i)=>{const a=(i-.5)*TAU/n,c=carre(cos(a));return u([x*carre(sin(a)),y,c>0?c*av:c*ar])});

 // ── Les étoffes : la basque du gilet, les bouts de la ceinture, la corde et son mousqueton.
 const COL=20,RANG=5;
 const basque=()=>({grille:Array.from({length:RANG},(_,j)=>{const k=j/(RANG-1);return Array.from({length:COL},(_,i)=>{const a=i*TAU/COL,s=carre(sin(a)),c=carre(cos(a)),bas=c>0?-22-38*max(0,cos(a))**5-(i<COL/2?0:4):-24-26*abs(c)**1.6;
   return u([mix(100,122,k**.8)*s,mix(18,bas,k),c>0?mix(79,97,k**.8)*c:mix(62,88,k**.8)*c])})}),ferme:true,tenue:.11,air:1.7,ep:.016});
 function patron(n,m,ferme,pal,{ao=0,doublure=pal,ourlet=pal}={},f=()=>{}){
  const A=atelier(),C=ferme?n:n-1,om=typeof ao==='function'?ao:()=>ao,q=(a,b,c,pl,o)=>A.tri(a,b,c,pl,{...o,uv:[a,b,c].map(p=>[p[0],p[1]])});
  for(let j=1;j<m;j++)for(let i=0;i<C;i++){
   const h=[i,j-1,0],H=[i+1,j-1,0],b=[i,j,0],B=[i+1,j,0],d=p=>[p[0],p[1],-1],o={tag:'endroit',ao:om(i,j)},r={tag:'doublure',ao:.55};
   q(b,B,h,pal,o);q(h,B,H,pal,o);q(d(B),d(b),d(h),doublure,r);q(d(B),d(h),d(H),doublure,r);
   if(j===m-1){q(d(b),d(B),b,ourlet,{});q(b,d(B),B,ourlet,{})}
   if(!ferme&&!i){q(d(b),b,d(h),ourlet,{});q(d(h),b,h,ourlet,{})}if(!ferme&&i===C-1){q(B,d(B),H,ourlet,{});q(H,d(B),d(H),ourlet,{})}
  }
  A.lisser();f(A);return A.geometrie();
 }
 // Le pan croisé : la couture descend de la ceinture, à droite, jusqu'à la pointe du devant.
 const peauBasque=()=>patron(COL,RANG,true,P.gilet,{ao:(i,j)=>j===1?.3:0},A=>{for(const t of [0,COL])A.decouper('endroit',trait([[t-2.4,0],[t-.05,RANG-1]],.06),P.gilet,{ao:.7})});
 const NOEUD=[0,24,-66];
 const bout=s=>({grille:Array.from({length:5},(_,j)=>{const k=j/4;return [-1,0,1].map(q=>u([s*(5+31*k)-q*mix(7,15.5,k),NOEUD[1]-6-64*k,NOEUD[2]-8-20*k**.7+1.5*abs(q)]))}),sorti:[0,-1],tenue:.03,air:1.7,ep:.02});
 const peauBout=()=>patron(3,5,false,P.cuir,{ao:(i,j)=>j%2*.14});
 // La corde : dessinée entière sur un ruban de tissu qui la porte. Colonnes 0 à 2 : 44 pixels de large ; rangs 0 à 6 : 114 de haut.
 const corde=()=>({grille:Array.from({length:7},(_,j)=>[-1,0,1].map(q=>u([-56+q*20,30-19*j,84+4*min(1,j/2)-abs(q)*3]))),sorti:[-.25,1],tenue:.05,air:2.4,ep:U*10});
 const peauCorde=()=>{const A=atelier(),p=([x,y,z=0])=>V(1+x/20,(30-y)/19,z/10),fil=(pts,l,e,pal,o)=>{const Q=pts.map(p);A.gaine(Q.map((c,i)=>{const [X0,Y0]=pts[max(0,i-1)],[X1,Y1]=pts[min(pts.length-1,i+1)],d=hypot(X1-X0,Y1-Y0)||1,nx=-(Y1-Y0)/d,ny=(X1-X0)/d;return [[1,1],[-1,1],[-1,-1],[1,-1]].map(([a,b])=>p([pts[i][0]+nx*a*l,pts[i][1]+ny*a*l,(pts[i][2]||0)+b*e]))}),pal,o)};
  fil([[-2,28],[9,27],[13,20],[17,-6],[14,-13],[-15,-13],[-18,-6],[-8,24],[-2,28]],3.6,3.6,P.acier);
  // Deux brins qui se croisent sous le mousqueton et se rejoignent en bas.
  fil([[-6,-8,5],[-13,-24,4],[-17,-46,3],[-15,-64,3],[-6,-77,3],[3,-80,3]],6,4.6,P.corde);fil([[2,-80,1],[14,-72,1],[18,-56,2],[14,-36,3],[4,-16,6],[-4,-8,7]],6,4.6,P.corde,{ao:.08});fil([[4,-14,-3],[-2,-36,-5],[-6,-58,-4],[-1,-68,-3],[7,-58,-4],[8,-38,-5],[2,-12,-4]],5,3.6,P.corde,{ao:.3});
  // La grille du tissu descend : ce qu'on y dessine en relief se lit en miroir, chaque face est donc retournée.
  const g=A.geometrie();for(const {array:a,itemSize:n} of Object.values(g.attributes))for(let i=0;i<a.length;i+=3*n)for(let c=0;c<n;c++)[a[i+n+c],a[i+2*n+c]]=[a[i+2*n+c],a[i+n+c]];
  return g};

 // La capuche de laine, posée sur les épaules : pour chaque place du tour, une section [x, y, z] du bord intérieur, de la crête, du bourrelet, de l'ourlet et du dessous. Le milieu du dos d'abord, puis le côté.
 const CAPUCHE=[[[0,226,-26],[0,243,-46],[0,222,-86],[0,192,-100],[0,184,-62]],[[34,226,-20],[48,240,-40],[64,214,-88],[60,182,-100],[50,176,-58]],[[48,222,-4],[82,232,-26],[114,200,-68],[100,144,-88],[78,162,-42]],
  [[50,206,18],[102,208,-2],[148,187,-20],[142,168,-22],[96,163,-4]],[[50,188,44],[90,194,40],[134,178,24],[118,162,34],[80,163,30]],[[49,170,76],[70,173,82],[104,160,72],[98,145,72],[74,156,58]],[[42,146,91],[56,146,97],[78,133,92],[72,126,88],[58,137,78]]];
 function capuche(){
  const A=atelier(),moitie=(a,b,k=.5)=>a.map((v,i)=>mix(v,b[i],k)),plus=CAPUCHE.flatMap((s,i)=>i?[s.map((p,k)=>moitie(CAPUCHE[i-1][k],p)),s]:[s]).map(([a,b,c,d,e])=>[a,b,moitie(b,c),c,moitie(c,d),d,e]);
  A.gaine([...plus.slice(1).reverse().map(s=>s.map(([x,y,z])=>[-x,y,z])),...plus].map(s=>s.map(p=>V(...u(p)))),P.laine,{ao:(k,j)=>k>4?.45:k>2?.16:(j>>1)+k&3?0:.12,mou:([x,y,z])=>max(0,min(1,(hypot(x,z)/U-60)/70))});return A.geometrie();
 }

 const PIECES={
  visage(){
   const A=atelier();
   // Les oreilles, bien décollées.
   for(const s of [-1,1]){const or=(x,k,z0=0)=>[[-14,6],[-9,15],[6,21],[14,17],[16,8],[10,-1],[-6,-1]].map(([y,z])=>V(...u([s*x,7+y*k,11+(z-10)*k+z0])));A.gaine([or(37,.8),or(47,1.02,-3),or(52,.9,-5)],P.peau);A.gaine([or(51,.56,-5),or(52.8,.5,-5)],P.peau,{ao:.6})}
   // Le casque de mêlée : une calotte, et des coussins posés dessus. Les rainures sont l'écart entre deux coussins.
   const C=[0,16,20],R=[41,38,46],sph=(f,l,k)=>{const a=f*PI/180,b=l*PI/180;return u([C[0]+R[0]*k*sin(b),C[1]+R[1]*k*cos(b)*sin(a)+(1-cos(b))*10,C[2]+R[2]*k*cos(b)*cos(a)])};
   const o=V(...u(C)),bomber=(a,b,c,ao)=>{const n=b.clone().sub(a).cross(c.clone().sub(a)).dot(a.clone().sub(o));A.tri(...(n>0?[a,b,c]:[a,c,b]).map(v=>v.toArray()),P.vert,{ao})},pt=(...a)=>V(...sph(...a));
   for(let f=8;f<205;f+=28)for(let l=-84;l<84;l+=28){const a=pt(f,l,1.05),b=pt(f+28,l,1.05),c=pt(f+28,l+28,1.05),d=pt(f,l+28,1.05);bomber(a,b,c,.55);bomber(a,c,d,.55)}
   const coussin=(f0,f1,l0,l1)=>{const c=(k,m)=>[[f0+m,l0+m],[f0+m,(l0+l1)/2],[f0+m,l1-m],[(f0+f1)/2,l1-m*.6],[f1-m,l1-m],[f1-m,(l0+l1)/2],[f1-m,l0+m],[(f0+f1)/2,l0+m*.6]].map(([f,l])=>pt(f,l,k));A.gaine([c(1.02,1.2),c(1.13,1.6),c(1.2,6)],P.vert,{ao:(k,j)=>j===1?.3:0});
    // Le dessus se bombe.
    const h=c(1.2,6),m=pt((f0+f1)/2,(l0+l1)/2,1.25);h.forEach((a,i)=>bomber(a,h[(i+1)%8],m,0))};
   for(const [a,b] of [[8,42],[43,82],[83,122],[123,162],[163,204]])coussin(a,b,-31,31);
   for(const s of [-1,1])for(const [a,b,l] of [[14,58,68],[59,104,72],[105,150,72],[151,200,74]])s>0?coussin(a,b,32,l):coussin(a,b,-l,-32);
   // La jugulaire, devant l'oreille, jusque sous le menton.
   for(const s of [-1,1])A.ruban([[s*39,27,36],[s*42.5,8,31],[s*45.5,-8,31],[s*46.5,-20,34],[s*36,-37,38],[s*18,-46,40],[0,-47,40]].map(p=>u(p)),u([5,4.4,4.4,4.4,4.4,4,4]),3*U,[s,-.25,0],P.vert,{ao:.12});
   return A.geometrie();
  },
  veste(){
   const A=atelier(),xy=p=>[p[0],p[1]];
   // Le cou, pris dans les trapèzes, penché vers l'avant.
   A.hull([[150,50,60,40],[178,44,52,34],[200,37,48,22],[218,33,46,12]].map(([y,x,av,ar])=>anneau(y,x,av,ar,10)),P.peau,{ao:(i,j)=>j>2?.45:.1});
   // Le bassin du short.
   A.hull([[-44,40,38,34],[-34,82,66,54],[-14,98,76,62],[14,94,74,58]].map(r=>anneau(...r,12)),P.vert,{ao:.1});
   A.hull([[12,99,80,62],[38,101,83,65],[64,104,88,70],[95,107,94,80],[125,107,97,90],[150,106,95,96],[168,100,86,94],[184,78,68,82],[198,48,50,56]].map(r=>anneau(...r)),P.gilet,{bas:false,haut:false,uv:xy,tag:i=>i<5||i>12?'devant':'dos',ao:(i,j)=>(i+2*j)%7?0:.14});A.lisser();
   const px=l=>l.map(f=>f.map(p=>u(p))),av=(l,p,o)=>A.decouper('devant',px(l),p,o),dos=(l,p,o)=>A.decouper('dos',px(l),p,o);
   // Le devant, de dessous en dessus : revers droit, revers gauche croisé par-dessus, maillot à chevrons, col blanc, gorge.
   av([[[-125,215],[-115,167],[-49,165],[-50,215]],[[-115,167],[-63,112],[-32,125],[-49,165]],[[-63,112],[-14,68],[-6,78],[-32,125]]],P.laine);
   av([[[125,215],[50,215],[50,165],[115,167]],[[115,167],[50,165],[33,125],[73,125]],[[33,125],[24,108],[27,74],[73,125]],[[24,108],[-10,76],[-2,51],[27,74]],[[-10,76],[-58,32],[-34,30],[-2,51]]],P.laine);
   av(trait([[73,125],[27,74],[-2,51],[-34,29]],.9),P.gilet,{ao:.6});av(trait([[-63,112],[-13,68]],.9),P.gilet,{ao:.6});
   av([[[-50,215],[50,215],[50,165],[33,125],[24,108],[-9,76],[-32,125],[-49,165]]],P.vert);
   const Z=[[-34,123,107],[-17,139,118],[0,125,104],[17,139,118],[36,123,107]];av(Z.slice(1).map(([x,h,b],i)=>{const [X,H,B]=Z[i];return [[X,H],[x,h],[x,b],[X,B]]}),P.laine,{seul:[P.vert]});
   for(const s of [-1,1])av([[[s*40,215],[s*56,196],[s*48,163],[s*24,179]],[[s*40,215],[s*24,179],[0,149],[0,164]]],P.blanc);
   av([[[-39,215],[39,215],[36,200],[0,163],[-36,200]]],P.peau);
   // La montagne, dans le dos.
   dos([[[-81,80],[-36,149],[-25,141],[-24,95]],[[-25,141],[2,179],[30,144],[30,106],[-24,95]],[[30,144],[40,150],[41,116],[30,106]],[[40,150],[75,88],[41,116]]],P.laine);
   dos([[[-81,78],[-37,113],[-24,100],[-24,76],[-72,58]],[[-24,100],[7,131],[30,110],[28,98],[-24,76]],[[30,110],[41,121],[79,74],[28,98]]],P.vert);
   // La ceinture et son nœud, derrière.
   A.hull([[12,99],[13,104],[37,105],[38,100]].map(([y,x])=>anneau(y,x,x*.82,x*.66)),P.cuir,{bas:false,haut:false,ao:(i,j)=>j===2?0:.3});
   const [X,Y,Z0]=NOEUD;A.tube([[X-15,Y+3,Z0],[X,Y,Z0-11],[X+15,Y+3,Z0]].map(p=>u(p)),u([11,17,11]),6,P.cuir,{plat:.8});
   return A.geometrie();
  },
  // +x : la pointe du coude. L'extérieur du bras est en +z à droite (s 1), en -z à gauche.
  bras(){
   const A=atelier(),an=([y,x,z],pli=0,j=0)=>A.ring(y,x*U,z*U,0,0,9,pli,j);
   A.hull([[-.26,18,16],[-.17,33,26],[-.0,45,36],[.25,54,43],[.55,56,45],[.72,53,43]].map((r,j)=>an(r,j>1?.03:0,j)),P.vert,{haut:false,ao:(i,j)=>(i+2*j)%5?0:.2});
   // La manche retroussée : deux tours de tissu.
   A.hull([[.5,50,40],[.53,60,49],[.66,63,52],[.74,59,48]].map((r,j)=>an(r,.03,j+3)),P.vert,{bas:false,haut:false,ao:(i,j)=>j===3?.4:i%4?0:.14});
   A.hull([[.7,58,47],[.75,62.5,51.5],[.93,61,50],[1.0,55,44],[.98,44,34]].map((r,j)=>an(r,.03,j+7)),P.vert,{bas:false,haut:false,ao:(i,j)=>j===4?.6:i%3?0:.14});
   A.hull([[.7,40,32],[.95,43,34],[1.1,34,27]].map(r=>an(r)),P.peau,{bas:false,ao:.3});
   return A.geometrie();
  },
  'avant-bras'(s){
   const A=atelier(),a=s>0?0:PI,an=([y,x,z],n=9)=>A.ring(y,x*U,z*U,0,0,n);
   A.hull([[-.2,24,20],[-.05,41,33],[.14,47.5,38],[.32,46,38]].map(r=>an(r)),P.peau,{haut:false,ao:(i,j)=>i%3?0:.16});
   A.hull([[.27,45,37],[.28,49.5,41],[.36,49,41],[.37,47,39],[.38,49,40.5],[.47,48,40],[.48,44,36]].map(r=>an(r)),P.laine,{bas:false,haut:false,ao:(i,j)=>j===3||j===4?.3:0});
   A.hull([[.45,44,37],[.46,51,43.5],[.66,49.5,42.5],[1.03,43,37.5],[1.04,34,28]].map(r=>an(r)),P.cuir,{haut:false,bas:false,uv:'tour',tag:'cuir',ao:(i,j)=>j===1?.4:i%3?0:.16});A.lisser();
   // Le laçage, trois croix sur l'extérieur.
   for(const y of [.57,.73,.89])for(const d of [-1,1])for(const t of [-TAU,0,TAU])A.decouper('cuir',bande([[y-d*.055,a+t-.15],[y+d*.055,a+t+.15]],.055),P.corde,{ao:-.25});
   return A.geometrie();
  },
  main(){ // main ouverte, doigts à demi pliés : prête à saisir, comme sur l'illustration
   const A=atelier(),o=(x,hy,hz,cy=0,cz=0)=>[[1,.5],[.62,1],[-.62,1],[-1,.5],[-1,-.5],[-.62,-1],[.62,-1],[1,-.5]].map(([a,b])=>u([x,cy+a*hy,cz+b*hz]));
   A.hull([o(-7,30,24),o(2,36,27),o(24,40,24),o(26,34,18)],P.laine,{ao:(i,j)=>j===1?.3:0});
   A.hull([o(16,36,21),o(36,42,22),o(58,44,20),o(66,41,15)],P.peau,{ao:(i,j)=>j===1?.25:(i+j)%4?0:.14});
   for(let i=0;i<4;i++){const y=32.5-i*21.6,l=[54,62,60,49][i],e=1.03;A.tube([[56,y,0],[62+l*.3,y*e,2],[62+l*.66,y*e,8],[62+l*.9,y*e,19],[62+l,y*e*.98,25]].map(p=>u(p)),u([11.5,11.8,11,9.6,5.5]),6,P.peau,{ao:i%2?.16:0})}
   A.tube([[14,26,6],[34,46,12],[54,60,19],[70,62,25],[78,60,28]].map(p=>u(p)),u([16,15,13,11.5,6]),6,P.peau,{ao:.08});
   return A.geometrie();
  },
  // +x : le devant du genou.
  cuisse(){
   const A=atelier(),an=([y,x,z],j=0,pli=0)=>A.ring(y,x*U,z*U,0,0,9,pli,j);
   A.hull([[-.12,26,22],[0,44,38],[.18,55,47],[.45,62,54],[.86,66,59],[.87,56,49],[.7,50,44]].map((r,j)=>an(r,j,j>1&&j<5?.03:0)),P.vert,{haut:false,ao:(i,j)=>j>4?.6:(i+2*j)%5?0:.18});
   A.hull([[.6,50,45],[.84,49,45],[.97,46,43],[1.12,36,34]].map(r=>an(r)),P.peau,{bas:false,ao:(i,j)=>i%3?0:.16});
   return A.geometrie();
  },
  jambe(){
   const A=atelier(),an=([y,x,z],n=9)=>A.ring(y,x*U,z*U,0,0,n);
   A.hull([[-.16,32,30],[-.02,47,44],[.14,53,50],[.36,53,49]].map(r=>an(r)),P.peau,{haut:false,ao:(i,j)=>i%3?0:.16});
   A.hull([[.5,53,49],[.62,52,48],[.84,45,42],[1.02,41,38]].map(r=>an(r)),P.bas,{bas:false,uv:'tour',tag:'bas',ao:(i,j)=>j===1?.25:i%3?0:.14});
   A.hull([[.31,46,42],[.315,58,54],[.36,61,57],[.53,60,56],[.57,56,52],[.55,46,42]].map(r=>an(r,14)),P.revers,{bas:false,haut:false,uv:'tour',tag:'revers',ao:(i,j)=>j>3?.4:i%2?0:.12});A.lisser();
   // Un grand losange clair devant, le mollet dans l'ombre ; les côtes du revers.
   A.decouper('bas',[[[PI/2-.95,.7],[PI/2-.62,.5],[PI/2+.62,.5],[PI/2+.95,.7],[PI/2+.62,1.03],[PI/2-.62,1.03]]],P.basclair);
   for(let i=0;i<14;i++)A.decouper('revers',[rect(i*TAU/14-.02,i*TAU/14+.02,.34,.55)],P.revers,{ao:.45});
   return A.geometrie();
  },
  pied(h){ // la cheville est l'articulation ; h ramène les hauteurs, que le squelette étire
   const A=atelier(),S=[[-63,0],[-57,30],[-34,45],[0,49],[38,54],[64,47],[80,29],[86,0]],TOUR=[...S.slice(1),...S.slice(0,-1).reverse().map(([x,z])=>[x,-z])];
   const an=(y,k,f=x=>x,kz=k)=>TOUR.map(([x,z])=>[(f(x)*k)*U,(typeof y==='function'?y(f(x)):y)*h,z*kz*U]),nez=x=>max(0,x-22);
   A.hull([an(-51,.95),an(-50,1),an(-43,1.03),an(-41,.97)],P.semelle,{haut:false,ao:(i,j)=>j===3?.3:0});
   for(const [x,z] of [[-42,24],[-6,30],[40,33],[70,18]])for(const s of [-1,1])A.hull([[-60,6],[-47,8]].map(([y,r])=>[[1,1],[1,-1],[-1,-1],[-1,1]].map(([a,b])=>[(x+a*r)*U,y*h,(s*z+b*r)*U])),P.laine,{ao:.05});
   const pente=(y,x0,k)=>x=>y-max(0,x-x0)*k,court=v=>x=>min(x,v);
   A.hull([an(-42,.96),an(-35,1),an(pente(-22,58,.35),.97),an(pente(-12,30,.27),.9,court(76)),an(pente(-3,20,.38),.86,court(56),.8),an(5,.92,court(32),.84),an(10,.95,court(30),.88),an(11,.8,court(26),.74)],P.botte,
    {bas:false,uv:p=>[p[0],p[1]/h*U],tag:'cote',ao:(i,j)=>j===7?.6:j===5?.25:0});A.lisser();
   A.decouper('cote',[[[-70,20],[40,20],[36,0],[-34,-20],[-62,-12]],[[-34,-20],[36,0],[52,-19],[14,-38],[-14,-34]]].map(f=>f.map(p=>u(p))),P.cuir,{ao:.05});
   // Les lacets : deux barres et une croix, en relief sur le cou-de-pied.
   const lacet=(l)=>A.ruban(l.map(([x,y,z])=>[x*U,y*h,z*U]),u([4.6,5.4,4.6]),2.4*U,[.75,.66,0],P.corde);
   lacet([[24,7,-34],[31,8,0],[24,7,34]]);lacet([[30,0,-36],[44,-6,-2],[40,-14,35]]);lacet([[40,-14,-35],[45,-6,2],[30,0,36]]);lacet([[51,-20,-33],[60,-15,0],[51,-20,33]]);
   return A.geometrie();
  }
 };

 const cache={},geo=(nom,fn)=>cache[nom]??=fn();
 const humeur=p=>/^(hurt|held|lying|tumble|ko|flinch|stagger)/.test(p.anim)||p.stun>0?'mal':p.anim==='win'?'joie':p.act?.m||['heavy','heavyU','heavyD','ult'].includes(p.anim)?'hargne':'calme';
 const origine=window.makeAthlete;
 window.makeAthlete=(id,alt,M)=>{
  const o=origine(id,alt,M);if(id!==3||M?.look)return o;
  P=alt?TENUE2:TENUE1;const m=matiere(),parts=o.parts,cle=Number(alt),tete=parts.visage,buste=parts.veste;buste.children.filter(c=>c.name==='ecusson').forEach(c=>c.removeFromParent());
  for(const [nom,o3] of Object.entries(parts)){
   const base=nom.replace(/-?1$/,''),s=nom.endsWith('-1')?-1:1,B=CORPS[base];if(!B)continue;
   const k=(v,i)=>i%3===1&&OS.test(base)?v:v*U;o3.userData.corps=new T.Box3(V(...B.slice(0,3).map(k)),V(...B.slice(3).map(k)));
   o3.material=m;o3.geometry=geo(base+s+cle,()=>PIECES[base](base==='pied'?U/o3.scale.y:s));
  }
  const accroche=(hote,nom,g)=>{const f=new T.Mesh(g,m);f.name=nom;f.castShadow=true;f.onBeforeRender=hote.onBeforeRender;hote.add(f);return f};
  const faces=Object.fromEntries(Object.entries(HUMEURS).map(([k,h])=>[k,accroche(tete,'humeur-'+k,geo('humeur-'+k+cle,()=>visage(h)))]));
  const laine=geo('capuche'+cle,capuche),col=accroche(buste,'capuche',laine.clone());
  const pose=o.pose;o.pose=(p,t)=>{pose(p,t);for(const s of ['1','-1']){tourner(parts['cuisse'+s],parts['jambe'+s]);tourner(parts['bras'+s],parts['avant-bras'+s])}const h=humeur(p);for(const k in faces)faces[k].visible=k===h};
  o.pose({face:1,ground:true},0);
  // Hors du navigateur (relevé des silhouettes, essais), le tissu n'est pas chargé : le corps suffit.
  const toiles=typeof etoffes==='undefined'?null:{basque:new etoffes.Toile(buste,basque(),geo('basque'+cle,peauBasque),m,tete),bouts:[-1,1].map(s=>new etoffes.Toile(buste,bout(s),geo('bout'+cle,peauBout),m,tete)),corde:new etoffes.Toile(buste,corde(),geo('corde'+cle,peauCorde),m,tete)};
  // Une capsule du corps, vue par le tissu : du point a au point b du segment, rayon r en pixels.
  const capsule=(o3,a,b,r)=>{const e=o3.matrixWorld.elements,l=hypot(e[4],e[5],e[6]),K=hypot(e[0],e[1],e[2]);return {x:e[12]+e[4]*a,y:e[13]+e[5]*a,z:e[14]+e[6]*a,dx:e[4]/l,dy:e[5]/l,dz:e[6]/l,l:l*(b-a),r:r*U*K}};
  // La capuche a du retard sur le buste, et une épaule qui monte la soulève au lieu de la traverser.
  const ressort=new locomotion.Ressort({raideur:190,amorti:10,air:.008,borne:.07}),poids=new Float32Array(laine.attributes.position.count);for(const [i,w] of laine.userData.mou)poids[i/3]=w;
  const at=V(0,200*U,-60*U),pt=V(),inv=new T.Matrix4(),a=V(),b=V(),q=V(),base=laine.attributes.position,vu=col.geometry.attributes.position;
  const poserCapuche=t=>{
   pt.copy(at).applyMatrix4(buste.matrixWorld);const d=ressort.suivre(pt.x,pt.y,pt.z,t);pt.x+=d[0];pt.y+=d[1];pt.z+=d[2];pt.applyMatrix4(inv.copy(buste.matrixWorld).invert()).sub(at);
   const bras=['bras1','bras-1'].map(n=>{const e=parts[n];a.set(0,-.2,0).applyMatrix4(e.matrixWorld).applyMatrix4(inv);b.set(0,1,0).applyMatrix4(e.matrixWorld).applyMatrix4(inv).sub(a);const l=b.length(),d=b.clone().divideScalar(l),k=max(0,min(1,(d.y-.25)/.5));return {a:a.clone(),d,l,cote:V(0,1-1.4*k,-k)}});
   for(let i=0;i<vu.count;i++){
    const w=poids[i];q.fromBufferAttribute(base,i).addScaledVector(pt,w);
    if(w)for(const J of bras){
     // À l'intérieur du bras : la laine ressort du côté où elle repose, sur l'épaule tant que le bras est bas, derrière lui quand il est levé.
     a.subVectors(q,J.a);const c=max(0,min(J.l,a.dot(J.d))),r=mix(48,64,min(1,c/J.l/.65))*U;a.addScaledVector(J.d,-c);if(a.lengthSq()>r*r)continue;
     b.copy(J.cote).addScaledVector(a,.6/r);b.addScaledVector(J.d,-b.dot(J.d)).normalize();const e=a.dot(b);q.addScaledVector(b,(Math.sqrt(e*e-a.lengthSq()+r*r)-e)*min(1,w*3));
    }
    vu.setXYZ(i,q.x,q.y,q.z);
   }
   vu.needsUpdate=true;
  };
  o.suivre=t=>{
   o.root.updateMatrixWorld(true);poserCapuche(t);const sol=o.root.matrixWorld.elements[13]+.02,jambes=r=>[1,-1].flatMap(s=>[capsule(parts['cuisse'+s],.12,.45,55+r),capsule(parts['cuisse'+s],.45,.86,61+r),capsule(parts['jambe'+s],0,.7,54+r)]);
   const larges=jambes(4),pleins=jambes(10);toiles.basque.suivre(t,larges,sol);for(const n of toiles.bouts)n.suivre(t,pleins,sol);toiles.corde.suivre(t,pleins,sol);
  };
  o.glow=(c,k)=>{m.U.uForce.value=k;if(k)m.U.uTeinte.value.set(c)};o.skin=m;return o;
 };
})();
