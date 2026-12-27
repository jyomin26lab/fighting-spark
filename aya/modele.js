'use strict';
// AYA, LA JUDOKA DES VAGUES, d'après les trois planches d'Alexandre (dossier du projet, hors dépôt).
// Toutes les mesures sont lues sur les planches, en pixels (636 du talon au sommet du crâne), puis mises à l'échelle du jeu par U : la fiche MORPHS d'Aya vient des mêmes relevés.
// Les zones de touche suivent le corps nu de la planche (CORPS), pas l'ampleur du judogi.
// Limite : comme pour Naël, les épaisseurs et les couleurs de #morpho ne changent pas ces pièces.
(()=>{
 const T=THREE,{sin,cos,PI,abs,max,min}=Math,TAU=PI*2,V=(...a)=>new T.Vector3(...a),mix=(a,b,k)=>a+(b-a)*k;
 const {atelier,matiere,uni,rect,trait}=window.peinture,U=.0043,u=l=>l.map(v=>v*U);
 // Une couleur : ombre, moyen, clair, éclat, relevés sur l'illustration.
 const TENUE1={peau:[0xc05c48,0xee9262,0xfdb283,0xffcfa4],kimono:[0xc0a4b4,0xf4dccc,0xfeecdb,0xfff6ec],rouge:[0x9a2a3c,0xd83834,0xec443a,0xf8665a],fond:[0x54182a,0x742034,0x8b2839,0x9e3a44],
  noir:[0x1d1821,0x2b2530,0x3b3340,0x52485b],cheveu:[0x1a1622,0x292331,0x393143,0x54495f],clair:[0x3b93b4,0x4eb4c8,0x64c8d4,0x8cdcde],bleu:[0x1a5490,0x1c70b4,0x2684c8,0x4ba0d8],
  marine:[0x1c2148,0x2a3262,0x39447a,0x4c5990],bande:[0xc6b0ba,0xeadcd6,0xfaf0e6,0xfffaf2]};
 // Tenue 2 : le judogi bleu du judo de compétition, l'écume devient crème et le liseré or.
 const TENUE2={...TENUE1,kimono:[0x1b2a6e,0x2b459c,0x3a5abc,0x5b7cd6],rouge:[0xc07a2c,0xf0ae3e,0xffcb5c,0xffde8c],fond:[0x141c4a,0x1c2860,0x263474,0x30408a],clair:[0xbda9bc,0xf0dcd0,0xfdf0e2,0xfffaf2],bleu:[0x8a2438,0xc23440,0xdc4a4a,0xf07068],marine:[0xb99fb6,0xf0d6cc,0xfdeadb,0xfff6ec]};
 let P=TENUE1;
 const BLANC=[0xd8c4cc,0xf8eeea,0xfdf7f3,0xfdf7f3],IRIS=uni(0x5a4146),NOIR=uni(0x211a26),REFLET=uni(0xffffff),FARD=uni(0xb8543e),BOUCHE=uni(0x7c2f2c),LEVRE=uni(0xe0604e),DENT=uni(0xfff6ee),GORGE=uni(0x47182a);
 // Le corps nu de la planche, en pixels : [x, y, z] mini, puis maxi. Les membres vont de 0 à 1 le long de l'os.
 const CORPS={visage:[-40,-50,-48,40,62,46],veste:[-62,-34,-46,62,172,56],bras:[-24,0,-24,24,1,24],'avant-bras':[-21,0,-21,21,1,21],main:[-6,-24,-12,94,28,18],cuisse:[-42,0,-42,42,1,42],jambe:[-37,0,-37,37,1,37],pied:[-34,-52,-30,81,0,30]};
 const OS=/bras|cuisse|jambe/;

 // ── Les vagues, relevées point par point sur la planche. Un contour quelconque devient des triangles, que la découpe accepte.
 const plein=c=>T.ShapeUtils.triangulateShape(c.map(p=>new T.Vector2(...p)),[]).map(t=>t.map(i=>c[i]));
 // La vague des jambes : u de 0 à 1 d'un bord à l'autre, v de 0 (crête) à 1 (ourlet). Elle se raccorde à elle-même.
 const JAMBE={clair:[[0,.38],[.12,.36],[.22,.25],[.3,.12],[.38,.04],[.47,.01],[.57,.02],[.65,.08],[.69,.17],[.68,.26],[.65,.21],[.59,.2],[.52,.24],[.475,.32],[.48,.42],[.53,.49],[.61,.52],[.7,.51],[.8,.46],[.9,.4],[1,.38],[1,1.2],[0,1.2]],
  bleu:[[[0,.58],[.15,.56],[.28,.47],[.36,.36],[.365,.5],[.355,.58],[.25,.76],[.12,1],[.12,1.2],[0,1.2]],[[.4,1.2],[.4,1],[.52,.84],[.68,.72],[.82,.62],[.92,.59],[1,.58],[1,1.2]]]};
 // La vague rouge des manches : u de la pointe du coude au pli, v du coude à l'ourlet.
 const MANCHE=[[0,.67],[.08,.61],[.2,.61],[.36,.66],[.51,.62],[.6,.52],[.63,.4],[.57,.31],[.48,.29],[.43,.33],[.39,.41],[.34,.34],[.33,.24],[.4,.13],[.52,.08],[.66,.11],[.77,.22],[.87,.42],[.93,.57],[1,.67],[1,1.2],[0,1.2]];
 // La grande vague du dos, en pixels de la planche agrandie cinq fois : large aplat bleu, deux lames claires.
 const DOS=l=>l.map(([x,y])=>u([127-x/5,208-y/5]));
 const VAGUE=DOS([[300,560],[340,450],[362,405],[410,340],[470,280],[540,230],[620,202],[690,197],[760,210],[820,245],[860,300],[870,350],[855,390],[825,410],[790,405],[812,385],[812,355],[790,330],[755,323],[715,340],[685,375],[680,420],[695,475],[735,515],[790,540],[850,545],[960,515],[960,800],[300,800]]),
  LAMES=[DOS([[300,540],[340,450],[362,405],[410,340],[470,280],[540,230],[620,202],[690,197],[760,210],[812,240],[835,270],[790,258],[740,254],[680,272],[620,310],[575,360],[530,410],[440,455]]),
   DOS([[330,800],[410,650],[470,580],[550,515],[620,488],[690,483],[735,515],[790,540],[850,545],[960,515],[960,540],[850,568],[780,575],[700,570],[630,585],[550,630],[430,740],[380,800]])];

 // ── Tête : demi-profils [x, z] de l'avant vers l'arrière, par hauteur. Menton fin, joues plates, crâne profond.
 const PROFIL=[[-50,[[0,40],[7,38],[10,31],[9,20],[6,10],[0,6]]],[-35,[[0,43],[13,38.5],[25,24],[28,6],[20,-12],[0,-18]]],[-17,[[0,42],[17,38.5],[33,24],[37,2],[30,-24],[0,-36]]],
  [2,[[0,44],[20,40],[35,25],[39,2],[33,-28],[0,-42]]],[20,[[0,43],[19,38.5],[33,24],[38,0],[32,-29],[0,-42]]],[36,[[0,32],[15,28],[26,17],[30,-2],[25,-24],[0,-34]]],[46,[[0,12],[9,10],[15,3],[16,-8],[12,-18],[0,-24]]]];
 const HUMEURS={calme:{lid:.12,s:[0,0],bou:'coin'},hargne:{lid:.1,s:[-1.2,1.2],bou:'dents'},mal:{lid:1,s:[2,-2],bou:'cri'},joie:{lid:0,s:[1.5,1],bou:'rire'}};
 function visage({lid,s:[dedans,dehors],bou}){
  const A=atelier(),px=l=>l.map(p=>u(p));
  A.hull(PROFIL.map(([y,h])=>[...h.map(([x,z])=>u([x,y,z])),...h.slice(1,-1).reverse().map(([x,z])=>u([-x,y,z]))]),P.peau,{uv:p=>[p[0],p[1]],tag:i=>i<3||i>6?'face':'',ao:(i,j)=>j===1?.3:0});A.lisser();
  const X=(l,pal,o)=>{for(const s of [-1,1])A.decouper('face',l.map(f=>f.map(([x,y])=>[s*x*U,y*U])),pal,o)},M=(l,pal,o)=>A.decouper('face',l.map(px),pal,o);
  if(lid<1){
   const h=mix(-3.5,-9,lid);
   X([[[10,-4],[24,1],[27,-1],[24,-5],[11,-8]]],FARD);
   X([[[7.5,-13.5],[11,-7],[16,h],[24.5,h],[23.5,-9.5],[17.5,-15.5]]],BLANC);
   const rond=(r,k)=>[Array.from({length:8},(_,i)=>[15.3+r*cos((i+.5)*TAU/8),-9+k*r*sin((i+.5)*TAU/8)])];
   X(rond(5.4,1.15),IRIS,{seul:[BLANC]});X(rond(3.4,1.25),NOIR,{seul:[IRIS]});X([rect(16.4,18.8,-7.8,-5)],REFLET,{seul:[IRIS,NOIR]});
   X([[[6.4,-13.8],[8.2,-13.8],[12,h-2.6],[11,h-.2]],[[12,h-2.6],[16,h-.2],[16,h+2.2],[11,h-.2]],[[16,h-.2],[25,h-.4],[29.5,h+1.8],[16,h+2.2]],[[25,h-.4],[24.6,-9],[26,-9],[29.5,h+1.8]]],NOIR);
   X(trait([[14,-15.4],[19,-15.2],[23.6,-10.5]],.4),FARD);
  }else X([...trait([[7,-9],[16,-13],[27,-7]],1.4),...trait([[9,-5],[18,-6]],.9)],NOIR);
  // Les sourcils : deux lames nettes qui remontent vers les tempes.
  X([[[6.5,-5.5+dedans],[15,-.6+dedans],[15,4+dedans],[8.5,-1+dedans]],[[15,-.6+dedans],[25,1.4+dehors],[23,6+dehors],[15,4+dedans]],[[25,1.4+dehors],[29.5,5+dehors],[23,6+dehors]]],NOIR);
  if(bou==='coin'){M([[[-6,-35.6],[0,-36.2],[7,-35],[4,-39],[-3,-39.2]]],LEVRE);M(trait([[-9,-34.6],[-2,-35.6],[5,-35],[11,-31.6]],.8),BOUCHE)}
  if(bou==='dents'){M([[[-10,-31],[10,-31],[9,-37.5],[-9,-37.5]]],GORGE);M([[[-9,-31.8],[9,-31.8],[8.5,-34],[-8.5,-34]],[[-8,-35],[8,-35],[7.5,-36.6],[-7.5,-36.6]]],DENT)}
  if(bou==='cri')M([[[-4,-30],[4,-30],[7,-35],[4,-41],[-4,-41],[-7,-35]]],GORGE);
  if(bou==='rire'){M([[[-11,-30],[0,-32],[11,-30],[7,-39],[0,-41],[-7,-39]]],GORGE);M([[[-9.5,-31],[0,-32.6],[9.5,-31],[7.5,-35],[0,-36.4],[-7.5,-35]]],DENT)}
  const q=(a,b,c,ao=0)=>A.tri(u(a),u(b),u(c),P.peau,{ao});for(const s of [-1,1]){const h=[0,-10,43],b=[0,-24.5,48.5],w=[s*4.5,-26,41.5],l=[0,-27.5,42];s>0?(q(h,w,b,.2),q(b,w,l,.5)):(q(h,b,w),q(b,l,w,.5))}
  A.lisser();return A.geometrie();
 }

 // ── Les étoffes. Un vêtement est dessiné sur sa grille de tissu (colonne, rang) : liserés et vagues y sont découpés, puis chaque sommet suit la nappe (story/etoffes.js).
 // f(A) découpe ; n colonnes, m rangs, ferme : la dernière colonne rejoint la première.
 function patron(n,m,ferme,pal,{ao=0,doublure=pal,ourlet=pal}={},f=()=>{}){
  const A=atelier(),C=ferme?n:n-1,om=typeof ao==='function'?ao:()=>ao,q=(a,b,c,pl,o)=>A.tri(a,b,c,pl,{...o,uv:[a,b,c].map(p=>[p[0],p[1]])});
  for(let j=1;j<m;j++)for(let i=0;i<C;i++){
   const h=[i,j-1,0],H=[i+1,j-1,0],b=[i,j,0],B=[i+1,j,0],d=p=>[p[0],p[1],-1],o={tag:'endroit',ao:om(i,j)},r={tag:'doublure',ao:.35};
   q(b,B,h,pal,o);q(h,B,H,pal,o);q(d(B),d(b),d(h),doublure,r);q(d(B),d(h),d(H),doublure,r);
   if(j===m-1){q(d(b),d(B),b,ourlet,{});q(b,d(B),B,ourlet,{})}
   if(!ferme&&!i){q(d(b),b,d(h),ourlet,{});q(d(h),b,h,ourlet,{})}if(!ferme&&i===C-1){q(B,d(B),H,ourlet,{});q(H,d(B),d(H),ourlet,{})}
  }
  A.lisser();f(A);return A.geometrie();
 }
 // Un membre porte son tissu le long de l'os, vers les y croissants : colonnes tournées en conséquence, l'endroit reste dehors.
 const tube=(col,rangs,rayon,haut,bas)=>Array.from({length:rangs},(_,j)=>{const k=j/(rangs-1),[rx,rz=rx]=[].concat(rayon(k));
  return Array.from({length:col},(_,i)=>{const a=(i+.5)*TAU/col,pli=1+(i%2?.03:-.03)*k;return u([rx*pli*sin(a),mix(haut,bas,k),-rz*pli*cos(a)])})});
 // La manche : du coude au milieu de l'avant-bras, elle s'ouvre en cloche. Son poids la fait pendre sous le bras.
 const MC=12,MR=6,manche=()=>({grille:tube(MC,MR,k=>mix(35,58,k**.8),-6,84),ferme:true,tenue:.011,air:2.2,ep:.014,membre:true});
 const peauManche=s=>patron(MC,MR,true,P.kimono,{doublure:P.fond,ourlet:P.rouge,ao:(i,j)=>i%2?0:.12},A=>{
  // Trois vagues autour du bras. La grille se referme : un morceau qui passe la couture est découpé des deux côtés.
  A.decouper('endroit',plein(MANCHE).flatMap(f=>[-1,0,1,2,3].map(k=>f.map(([x,y])=>[s*(x+k)*4+(s>0?0:MC)-.5,y*(MR-1)]))),P.rouge)});
 // Le bas du pantalon : une cloche courte du genou au mi-mollet.
 const JC=16,JR=5,cloche=()=>({grille:tube(JC,JR,k=>33+21*sin(min(1,k*2)*PI/2)-2*k,-8,120),ferme:true,tenue:.02,air:1.8,ep:.014,membre:true});
 const peauCloche=()=>patron(JC,JR,true,P.kimono,{ourlet:P.bleu,ao:(i,j)=>i%2?0:.12},A=>{
  const place=f=>[-1,0,1,2,3,4].map(k=>f.map(([x,y])=>[(x+k)*4-1.5,(.4+.6*y)*(JR-1)]));
  A.decouper('endroit',plein(JAMBE.clair).flatMap(place),P.clair);A.decouper('endroit',JAMBE.bleu.flatMap(c=>plein(c).flatMap(place)),P.bleu);A.decouper('doublure',[rect(-1,JC+1,JR-2,JR)],P.bleu)});
 // Les basques de la veste, d'un seul tenant : du pan de dessus, croisé devant, au pan de dessous, en passant par le dos.
 const BC=17,BR=4;
 const basques=()=>({grille:Array.from({length:BR},(_,j)=>{const k=j/(BR-1);return Array.from({length:BC},(_,i)=>{const a=mix(-.5,TAU-.25,i/(BC-1)),c=cos(a),w=sin(a),r=i<2?1.05:i>BC-3?.95:1;
  return u([mix(47,87,k**.85)*w*r,mix(46,-25-14*c*c,k),mix(c>0?43:36,c>0?70:66,k**.85)*c*r])})}),tenue:.03,air:1.7,ep:.014});
 const peauBasques=()=>patron(BC,BR,false,P.kimono,{doublure:P.kimono,ourlet:P.rouge,ao:(i,j)=>j===1?.2:i%2*.08},A=>A.decouper('endroit',[rect(-1,BC,BR-1.55,BR),rect(-1,.55,-1,BR)],P.rouge));
 // Un ruban : les bouts de la ceinture et du lien des cheveux. pts : son chemin au repos, larg : sa demi-largeur, cote(j) : la direction de sa largeur au rang j.
 const ruban=(pts,larg,cote,o)=>({grille:pts.map((p,j)=>[-1,0,1].map(q=>u(p.map((v,c)=>v+cote(j)[c]*q*larg[j])))),tenue:.025,air:1.7,ep:.016,...o});
 const NOEUD=[0,53,-50],LIEN=[25,46,2];
 const ceinture=s=>ruban(Array.from({length:7},(_,j)=>{const q=j/6;return [s*(6+40*q),NOEUD[1]-6-132*q,NOEUD[2]-30*q**.7]}),[7,9.5,11,12,13,14,15],()=>[-1,-.12*s,0],{sorti:[0,-1],tenue:.012});
 // Le même bout quand elle court : il file derrière, sur la tranche, une ondulation dedans ; l'un plus haut que l'autre. Le premier rang ne quitte pas le nœud.
 const ceintureEnVol=s=>ruban(Array.from({length:7},(_,j)=>{const q=j/6;return [s*(6+14*q),NOEUD[1]-6-(s>0?84:34)*q+7*sin(q*5),NOEUD[2]-128*q]}),[7,9.5,11,12,13,14,15],j=>{const a=min(1,j/2)*1.25;return [-cos(a),-.12*s-s*sin(a),0]},{}).grille.flat(2);
 const peauCeinture=()=>patron(3,7,false,P.noir,{ao:(i,j)=>j%2*.14});
 const lien=k=>ruban([[0,0],[20,k?7:-4],[40,k?11:-16],[60,k?8:-31],[82,k?-2:-46]].map(([x,y])=>[LIEN[0]+x,LIEN[1]+y,LIEN[2]-x*(k?.35:.1)]),[2.5,6,8.5,10,11],()=>k?[-.1,-1,0]:[.4,-.9,0],{sorti:[1,0],tenue:.045,air:1.9,ep:.011});
 const peauLien=()=>patron(3,5,false,P.rouge,{ao:(i,j)=>j%2*.16});

 // Le buste habillé : hauteur, demi-largeur, avant, arrière.
 const TORSE=[[46,46,42,34],[66,49,46,37],[82,51,48,39],[106,56,54,44],[133,63,60,48],[152,68,55,47],[168,68,40,41],[178,50,30,36],[187,31,25,29]];
 const PIECES={
  visage(){
   const A=atelier();
   for(const s of [-1,1]){const or=(x,k)=>[[-17,4],[-13,12],[-2,16],[10,14],[14,5],[9,-5],[-7,-7]].map(([y,z])=>V(...u([s*x,-10+y*k,4-z*k])));A.gaine([or(34,.8),or(47,1),or(50,.85)],P.peau);A.gaine([or(49.6,.5),or(50.8,.42)],P.peau,{ao:.6})}
   // Les cheveux tirés : un bord qui dessine la pointe du front, dégage l'oreille et descend sur la nuque.
   const AN=[0,.3,.62,1,1.35,1.85,2.4],tour=[...AN,PI,...AN.slice(1).reverse().map(a=>-a)],BORD=[13,17.5,22,12,6,-14,-31],bord=[...BORD,-38,...BORD.slice(1).reverse()];
   const cap=(y,x,z,c,nuque=1)=>tour.map((a,i)=>{const k=abs(a)>2?nuque:1;return u([k*x*sin(a),typeof y==='function'?y(i):y,c+k*z*cos(a)])});
   A.hull([cap(i=>bord[i]+1,36,41,-1,.6),cap(i=>bord[i],43,47.5,-1,.68),cap(i=>max(0,bord[i]+5),44,47.5,-1),cap(28,42,45,-2),cap(40,31,34,-6),cap(50,17,20,-11)],P.cheveu,{bas:false,ao:(i,j)=>(i+j)%3?0:.14});
   // Le chignon : une gemme à huit pans, penchée en arrière, et le lien rouge à sa base.
   const N=V(0,.87,-.49),W=V(1,0,0),H=V(0,.49,.87),pan=(t,r,n=8)=>Array.from({length:n},(_,i)=>{const a=(i+.5)*TAU/n;return V(0,41,-10).addScaledVector(N,t).addScaledVector(W,r*sin(a)).addScaledVector(H,r*cos(a)).multiplyScalar(U)});
   A.gaine([pan(3,18),pan(14,32),pan(33,36),pan(56,19)],P.cheveu,{ao:(k,j)=>(k+j)%3?0:.16});
   A.gaine([pan(-7,24,10),pan(-5,26.5,10),pan(6,24.5,10),pan(8,21,10)],P.rouge,{ao:(k,j)=>j===3?.2:k%3?0:.1});
   A.tube([[-3,6,0],[4,0,1],[7,-8,0]].map(p=>u(p.map((v,i)=>v+LIEN[i]))),u([5,8,5]),5,P.rouge);
   // Deux longues mèches plates devant les oreilles, taillées en biais.
   for(const s of [-1,1])A.gaine([[30,31,.7],[20,38,1],[2,40.5,1],[-24,39,.96],[-46,36.5,.86],[-60,34,.5],[-70,31.5,.06]].map(([y,x,l],j)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>V(...u([s*(x-b*4*l+a*2.6),y,(j>4?20:16.5)+b*11*l])))),P.cheveu,{ao:(k,j)=>k%2?.1:0,mou:([,y])=>max(0,min(1,(4-y/U)/70))**1.3});
   return A.geometrie();
  },
  veste(){
   const A=atelier(),xy=p=>[p[0],p[1]],an=(y,x,av,ar,n=12)=>A.ring(y*U,x*U,1,0,0,n).map(([a,b,c])=>[a,b,c>0?c*av*U:c*ar*U]),px=l=>l.map(f=>f.map(p=>u(p)));
   A.hull([[158,24,22,20],[172,19.5,20,18],[186,18,20,18],[212,17.5,22,17]].map(r=>an(...r,9)),P.peau,{ao:(i,j)=>j>1?.4:.1});
   A.hull([[-38,16,14,14],[-22,42,36,36],[4,50,42,42],[30,46,40,36],[50,40,36,30]].map(r=>an(...r,10)),P.kimono,{ao:.3});
   // La veste : taille prise, poitrine en avant, épaules tombantes. Le croisé, les liserés et la vague sont découpés dedans.
   A.hull(TORSE.map(r=>an(...r)),P.kimono,{bas:false,haut:false,uv:xy,tag:i=>i<4||i>9?'devant':'dos',ao:(i,j)=>(i+2*j)%5<2?.1:0});A.lisser();
   const av=(l,p,o)=>A.decouper('devant',px(l),p,o);
   av([[[-20,200],[20,200],[20,150],[-2,106],[-20,148]]],P.peau);av([[[-20,153],[20,153],[20,146],[-2,104],[-20,146]]],P.marine);
   A.decouper('dos',plein(VAGUE),P.bleu);A.decouper('dos',LAMES.flatMap(plein),P.clair);
   // Le col et les revers : une bande épaisse, droite sur la nuque, qui descend de chaque côté du cou et se croise. Bord intérieur, bord extérieur ; plus bas que la clavicule, elle suit la poitrine.
   const sur=(x,y)=>{const i=max(1,TORSE.findIndex(r=>r[0]>=y)),[a,b]=[TORSE[i-1],TORSE[i]],k=(y-a[0])/(b[0]-a[0]),w=mix(a[1],b[1],k);return [x,y,mix(a[2],b[2],k)*Math.sqrt(max(0,1-(x/w)**2))]};
   const revers=(s,pts,e)=>{
    const bas=[[[-s*20,177],[-s*37,168]],[[-s*18.5,152],[-s*35.5,149]],...pts],suite=bas.flatMap((q,i)=>i?[.33,.67,1].map(k=>q.map((p,c)=>p.map((v,d)=>mix(bas[i-1][c][d],v,k)))):[q]).map(q=>q.map(([x,y])=>sur(x,y)));
    A.gaine([[[0,203,-27],[0,183,-37]],[[-s*19,201,-19],[-s*29,180,-26]],[[-s*24,193,2],[-s*39,175,4]],...suite].map(([a,b])=>{
     const A=V(...a),B=V(...b),m=A.clone().add(B).multiplyScalar(.5),n=V(m.x,0,m.z+(m.y<170?30:0)).normalize();return [[A,-3],[B,-3],[B,e],[A,e]].map(([p,q])=>p.clone().addScaledVector(n,q).multiplyScalar(U))}),P.rouge,{ao:(k,j)=>k%2*.12})};
   revers(1,[[[-9,122],[-25,116]],[[4,98],[-10,92]]],3.4);revers(-1,[[[10,133],[28,128]],[[-31,65],[-13,58]]],5.6);
   // La ceinture et son nœud, dans le dos comme sur la planche.
   A.hull([[40,46],[42,53],[53,52],[64,51.5],[66,46]].map(([y,x])=>an(y,x,x*.92,x*.79)),P.noir,{bas:false,haut:false,ao:(i,j)=>j===3?.12:0});
   A.gaine([[-3,14],[5,22],[14,15]].map(([z,r])=>Array.from({length:6},(_,i)=>{const a=(i+.2)*TAU/6;return V(...u([r*1.05*sin(a),NOEUD[1]+r*.85*cos(a),NOEUD[2]+8-z]))})),P.noir,{ao:(k,j)=>k%2*.15});
   return A.geometrie();
  },
  // +x : la pointe du coude. La manche s'élargit de l'épaule au coude.
  bras(){
   const A=atelier();
   A.hull([[-.12,6],[-.08,13],[.02,21],[.2,29],[.55,33.5],[.86,37],[1.02,36.5],[1.13,24]].map(([y,r],j)=>A.ring(y,r*U,r*U,0,0,8,j>2&&j<7?.035:0,j)),P.kimono,{ao:(i,j)=>(i+2*j)%5<2?.18:0});
   return A.geometrie();
  },
  'avant-bras'(){
   const A=atelier();
   A.hull([[-.1,14],[.05,23],[.25,25],[.55,22],[.85,16.5],[1.05,15]].map(([y,r],j)=>A.ring(y,r*U,r*U*.94,0,0,7,j>1?.03:0,j)),P.peau,{ao:(i,j)=>(j<4?.3:0)+((i+j)%3?0:.2)});
   return A.geometrie();
  },
  main(){ // main ouverte, doigts écartés et recourbés : la prise qui s'annonce, comme sur l'illustration
   const A=atelier(),o=(x,hy,hz,cy=0)=>[[1,.5],[.6,1],[-.6,1],[-1,.5],[-1,-.5],[-.6,-1],[.6,-1],[1,-.5]].map(([a,b])=>u([x,cy+a*hy,b*hz]));
   A.hull([o(-8,13,11),o(8,16,12),o(28,24,12.5),o(46,25,10),o(52,22,6)],P.peau,{ao:(i,j)=>j===1?.12:0});
   for(let i=0;i<4;i++){const y=18-i*12,e=[.3,.1,-.1,-.32][i],l=[41,46,44,36][i],p=(k,z)=>u([46+k*l,y+e*k*l,z]);
    A.tube([p(0,0),p(.18,-1),p(.52,1)],u([6.6,7.6,7.4]),5,(k,j)=>j>1?P.bande:P.peau,{ao:i%2?.1:0});A.tube([p(.5,1),p(.78,7),p(.95,17)],u([6.5,6.4,4.6]),5,P.peau,{ao:i%2?.14:0})}
   A.tube([[8,14,4],[24,30,8],[37,38,14],[45,38,24]].map(p=>u(p)),u([9,8.6,7.6,5]),5,P.peau,{ao:.05});
   return A.geometrie();
  },
  poing(){ // main fermée de la course : doigts repliés, bande sur les phalanges
   const A=atelier(),o=(x,hy,hz,cz=0)=>[[1,.5],[.6,1],[-.6,1],[-1,.5],[-1,-.5],[-.6,-1],[.6,-1],[1,-.5]].map(([a,b])=>u([x,a*hy,cz+b*hz]));
   A.hull([o(-8,13,11),o(6,16,13),o(20,21,15,3),o(33,22,15,4),o(37,18,11,4)],P.peau,{ao:(i,j)=>j===1?.12:0});
   for(let i=0;i<4;i++){const y=16-i*11,l=[2,4,3,0][i];A.tube([[28,y,-9],[36+l,y,-5],[39+l,y,8]].map(p=>u(p)),u([6.4,7.4,7.2]),5,(k,j)=>j>0?P.bande:P.peau,{ao:i%2?.12:0});A.tube([[39+l,y,7],[32,y,20],[20,y,19]].map(p=>u(p)),u([7.1,7,5.6]),5,(k,j)=>j<2?P.bande:P.peau,{ao:i%2?.16:.04})}
   A.tube([[2,15,8],[14,20,20],[26,14,27],[33,4,26]].map(p=>u(p)),u([9,8.6,7.4,5.6]),5,P.peau,{ao:.05});
   return A.geometrie();
  },
  // +x : le devant du genou. Le pantalon est ample de la hanche au genou, la cloche prend la suite.
  cuisse(){
   const A=atelier();
   A.hull([[-.14,10],[-.08,20],[.05,26],[.2,35],[.36,43],[.55,46],[.82,38],[.98,34],[1.08,28],[1.14,12]].map(([y,r],j)=>A.ring(y,r*1.1*U,r*U,0,0,8,j>2&&j<8?.04:0,j)),P.kimono,{ao:(i,j)=>(i+2*j)%5<2?.2:0});
   return A.geometrie();
  },
  jambe(){
   const A=atelier();
   A.hull([[-.05,18],[.12,20],[.35,22],[.62,21],[.84,20.5],[1.04,18.5]].map(([y,r])=>A.ring(y,r*U,r*U,0,0,8)),P.peau,{ao:(i,j)=>(j<4?.3:0)+(i%3?0:.14)});
   return A.geometrie();
  },
  pied(hauteur,s){ // la cheville est l'articulation : pied nu, bande en étrier
   const A=atelier(),y0=hauteur,S=[[-34,0],[-30,13],[-16,19],[8,20],[36,25],[58,28],[66,24],[68,0]],tour=[...S.slice(1),...S.slice(0,-1).reverse().map(([x,z])=>[x,-z])];
   const an=(y,k,f=x=>x)=>tour.map(([x,z])=>[f(x)*U,(typeof y==='function'?y(x):y)*y0,z*k*U]),nez=x=>max(0,x-12)/56;
   // La bande en étrier est peinte dans la peau du pied : en biais, du talon au cou-de-pied.
   A.hull([an(-52,.9),an(-48,1),an(x=>-34-nez(x)*8,.98),an(x=>-22-nez(x)*17,.86,x=>min(x*.94,62)),an(x=>-13-nez(x)*22,.66,x=>max(-24,min(x,34))),an(-10,.4,x=>max(-14,min(x,12)))],P.peau,{ao:(i,j)=>j===1?.25:(i+j)%4?0:.12,uv:p=>[p[0]/U,p[1]/y0],tag:'pied'});A.lisser();
   A.decouper('pied',[[[-16,-54],[4,-54],[34,-8],[14,-8]]],P.bande);
   // Cinq orteils, le gros vers l'intérieur.
   for(let i=0;i<5;i++){const z=-s*(-21+i*10.4),r=i===4?8.6:6.4,l=[70,76,80,82,80][i];A.tube([[l-22,-42,z],[l-7,-42.5,z],[l,-46,z]].map(([x,y,z])=>[x*U,y*y0,z*U]),u([r,r,r*.6]),5,P.peau,{ao:i%2?.12:0})}
   // Le tour de cheville.
   A.hull([[-27,18],[-26,23.5],[-10,22.5],[6,21],[7,17]].map(([y,r])=>A.ring(y*y0,r*U*1.08,r*U,1*U,0,9)),P.bande,{ao:(i,j)=>(i+j)%3?0:.14});
   return A.geometrie();
  }
 };

 const cache={},geo=(nom,fn)=>cache[nom]??=fn(),vide=()=>geo('vide',()=>{const g=new T.BufferGeometry();for(const [n,s] of [['position',3],['normal',3],['color',3],['surf',2]])g.setAttribute(n,new T.BufferAttribute(new Float32Array(3*s),s));return g});
 const humeur=p=>/^(hurt|held|lying|tumble|ko|flinch|stagger)/.test(p.anim)||p.stun>0?'mal':p.anim==='win'?'joie':p.act?.m||['heavy','heavyU','heavyD','ult'].includes(p.anim)?'hargne':'calme';
 // Une nappe de story/etoffes.js, habillée d'un patron peint : la nappe calcule, le patron se dessine.
 let Toile;const pas=new T.Matrix4(),pt=V();
 const coudre=(hote,coupe,peau,m,modele)=>{
  Toile??=class extends etoffes.Etoffe{
   vetir(peau,m,modele,membre){
    const g=peau.clone(),uvw=peau.attributes.position.array,N=uvw.length/3,{n,ferme}=this,rang=this.m-1;this.o.visible=false;this.membre=membre;
    // Chaque sommet du patron tient à quatre points de la nappe (ou), avec quatre poids, et à une épaisseur (e). Les poids suivent les deux triangles de la maille : une découpe posée sur sa diagonale y reste, sans fente.
    this.ou=new Int32Array(N*4);this.poids=new Float64Array(N*4);this.e=new Float64Array(N);
    for(let k=0;k<N;k++){const x=uvw[k*3],y=uvw[k*3+1],i=min(ferme?n-1:n-2,max(0,Math.floor(x))),j=min(rang-1,max(0,Math.floor(y))),a=x-i,b=y-j,l=ferme?(i+1)%n:i+1;
     this.ou.set([j*n+i,j*n+l,(j+1)*n+i,(j+1)*n+l].map(v=>v*3),k*4);this.poids.set([1-max(a,b),a-min(a,b),b-min(a,b),min(a,b)],k*4);this.e[k]=uvw[k*3+2]*this.ep}
    this.dessus=Object.assign(new T.Mesh(g,m),{name:'accessoire-toile',castShadow:true,receiveShadow:true,frustumCulled:false,onBeforeRender:modele.onBeforeRender});this.o.parent.add(this.dessus);this.dessine();
    g.setAttribute('aP',new T.BufferAttribute(g.attributes.position.array.slice(),3));
    this.melange(g.attributes.nS.array,this.nor);
    return this;
   }
   melange(p,A,B){const {ou,poids,e}=this;for(let k=0,N=e.length;k<N;k++)for(let c=0;c<3;c++){let v=0;for(let q=k*4;q<k*4+4;q++){const o=ou[q]+c;v+=poids[q]*(B?A[o]+e[k]*B[o]:A[o])}p[k*3+c]=v}}
   // Une manche garde la forme de son bras, même levé ; seule la gravité la fait pendre.
   repere(E,K){return this.membre?[0,4,8].map(c=>[E[c]/K,E[c+1]/K,E[c+2]/K]):super.repere(E,K)}
   // Un coup part en trois images : la manche et la jambe de pantalon suivent alors leur membre pour l'essentiel (part), sinon le mollet sortirait du tissu. Le reste du temps, elles flottent.
   // Un demi-tour retourne le membre d'une image à l'autre : le tissu part avec lui en entier, sinon il se retrousserait.
   suivre(t,...o){
    if(this.part){
     const B=this.rig.parts.veste.matrixWorld;
     if(this.avant&&t!==this.t){const e=B.elements,v=this.avant.elements,part=[0,4,8].some(i=>e[i]*v[i]+e[i+1]*v[i+1]+e[i+2]*v[i+2]<0)?[1,1,1]:this.part;pas.copy(B).multiply(this.avant.invert());const {p,a,C,N}=this;for(const [l,n] of [[p,N],[C,this.n]])for(let q=0;q<n*3;q+=3){pt.set(l[q],l[q+1],l[q+2]).applyMatrix4(pas);for(let c=0;c<3;c++){const d=part[c]*(pt.getComponent(c)-l[q+c]);l[q+c]+=d;if(l===p)a[q+c]+=d}}}
     (this.avant??=new T.Matrix4()).copy(B);
    }
    return super.suivre(t,...o);
   }
   // Une manche ou une jambe de pantalon garde son membre dedans. Une basque ou un ruban sort de la cuisse par le plus court, en penchant vers son côté : poussé toujours du même côté, il tremblerait quand la jambe est haute.
   pousse(jambes,sol,assise,K){
    if(this.ferme)return super.pousse(jambes,sol,assise,K);
    const {n,N,p,a,w}=this;
    for(let q=n*3;q<N*3;q+=3){
     const [wx,W,wz]=w[q/3%n];
     for(const J of jambes){
      let x=p[q]-J.x,y=p[q+1]-J.y,z=p[q+2]-J.z;const c=max(0,min(J.l,x*J.dx+y*J.dy+z*J.dz));x-=c*J.dx;y-=c*J.dy;z-=c*J.dz;const d2=x*x+y*y+z*z;if(d2>=J.r*J.r)continue;
      const av=max(0,wx*J.dx+W*J.dy+wz*J.dz),wy=W+1.6*av*av,wd=wx*J.dx+wy*J.dy+wz*J.dz,b=.5*J.r;let ox=x+(wx-wd*J.dx)*b,oy=y+(wy-wd*J.dy)*b,oz=z+(wz-wd*J.dz)*b;const l=Math.sqrt(ox*ox+oy*oy+oz*oz)||1;ox/=l;oy/=l;oz/=l;
      const e=x*ox+y*oy+z*oz,s=-e+Math.sqrt(e*e-d2+J.r*J.r),f=.35;
      for(const [i,o] of [[q,ox*s],[q+1,oy*s],[q+2,oz*s]]){p[i]+=o;a[i]+=o+(p[i]-a[i]-o)*f}
     }
     if(p[q+1]<sol){p[q+1]=sol;a[q]+=(p[q]-a[q])*.5;a[q+2]+=(p[q+2]-a[q+2])*.5}
    }
   }
   dessine(){super.dessine();if(!this.dessus)return;const a=this.dessus.geometry.attributes.position;this.melange(a.array,this.l,this.nor);a.needsUpdate=true}
  };
  return new Toile({parts:{veste:hote}},{col:0,dedans:0,...coupe},p=>p,m).vetir(peau,m,modele,coupe.membre);
 };
 const origine=window.makeAthlete;
 window.makeAthlete=(id,alt,M)=>{
  const o=origine(id,alt,M);if(id!==1||M?.look)return o;
  P=alt?TENUE2:TENUE1;const m=matiere(),parts=o.parts,cle=Number(alt),tete=parts.visage;parts.veste.children.filter(c=>c.name==='ecusson').forEach(c=>c.removeFromParent());
  for(const [nom,o3] of Object.entries(parts)){
   const base=nom.replace(/-?1$/,''),s=nom.endsWith('-1')?-1:1,B=CORPS[base];if(/^ceinture/.test(nom)){o3.geometry=vide();continue}if(!B)continue;
   const k=(v,i)=>i%3===1&&OS.test(base)?v:v*U;o3.userData.corps=new T.Box3(V(...B.slice(0,3).map(k)),V(...B.slice(3).map(k)));
   o3.material=m;o3.geometry=geo(base+s+cle,()=>PIECES[base](base==='pied'?U/o3.scale.y:s,s));
  }
  // Les mèches ont du retard sur la tête.
  const base=tete.geometry,meches={b:base.attributes.position.array,at:V(0,-.1,.08),r:new locomotion.Ressort({raideur:120,amorti:8,air:.012,borne:.12})};tete.geometry=base.clone();
  const accroche=(hote,nom,g)=>{const f=new T.Mesh(g,m);f.name=nom;f.castShadow=true;f.onBeforeRender=hote.onBeforeRender;hote.add(f);return f};
  const faces=Object.fromEntries(Object.entries(HUMEURS).map(([k,h])=>[k,accroche(tete,'humeur-'+k,geo('humeur-'+k+cle,()=>visage(h)))]));
  // Chaque segment garde son avant du côté du pli : les vagues des manches restent sur les faces du bras.
  const Y=V(0,1,0),axe=V(),pli=V(),bord=V(),mat=new T.Matrix4(),A=V(),E=V();
  const tourner=(a,b)=>{E.copy(Y).multiplyScalar(b.scale.y).applyQuaternion(b.quaternion).add(b.position);A.subVectors(E,a.position).normalize();pli.subVectors(b.position,a.position);pli.addScaledVector(A,-pli.dot(A));if(pli.lengthSq()<1e-7)return;pli.normalize();
   for(const o of [a,b]){axe.copy(Y).applyQuaternion(o.quaternion);const x=pli.clone().addScaledVector(axe,-pli.dot(axe)).normalize();o.quaternion.setFromRotationMatrix(mat.makeBasis(x,axe,bord.crossVectors(x,axe)))}};
  // Un segment est étiré à la longueur de son os : le tissu se coud sur un repère jumeau, à l'échelle du corps.
  const jumeaux=['avant-bras-1','avant-bras1','jambe-1','jambe1'].map(nom=>{const g=new T.Group();g.name='couture-'+nom;g.de=parts[nom];o.pivot.add(g);return g});
  const ouverte=parts.main1.geometry,poing=geo('poing'+cle,PIECES.poing);
  // Un demi-tour en pleine course passe deux images à l'arrêt : les poings restent fermés.
  let part,court=false,foulee=-9;const pose=o.pose;o.pose=(p,t)=>{pose(p,t);for(const s of ['1','-1']){tourner(parts['cuisse'+s],parts['jambe'+s]);tourner(parts['bras'+s],parts['avant-bras'+s])}for(const g of jumeaux){g.position.copy(g.de.position);g.quaternion.copy(g.de.quaternion)}if(p.anim==='run')foulee=t;court=p.anim==='run'||p.anim==='idle'&&Math.abs(t-foulee)<.12;part=p.act?.85:.65;const main=court?poing:ouverte;for(const s of ['1','-1'])parts['main'+s].geometry=main;const h=humeur(p);for(const k in faces)faces[k].visible=k===h};
  o.pose({face:1,ground:true},0);
  // Hors du navigateur (relevé des silhouettes, essais), le tissu n'est pas chargé : le corps suffit.
  const nappes=typeof etoffes==='undefined'?null:{
   manches:jumeaux.slice(0,2).map((h,i)=>coudre(h,manche(),geo('manche'+i+cle,()=>peauManche(i?1:-1)),m,tete)),
   cloches:jumeaux.slice(2).map(h=>coudre(h,cloche(),geo('cloche'+cle,peauCloche),m,tete)),
   basques:coudre(parts.veste,basques(),geo('basques'+cle,peauBasques),m,tete),
   ceinture:[-1,1].map(s=>coudre(parts.veste,ceinture(s),geo('bout'+cle,peauCeinture),m,tete)),
   lien:[0,1].map(k=>coudre(tete,lien(k),geo('lien'+cle,peauLien),m,tete))};
  if(nappes)nappes.ceinture.forEach((n,i)=>{n.repos=n.R;n.vol=Float64Array.from(ceintureEnVol(i?1:-1))});
  const inv=new T.Matrix4(),q0=V();
  // Une capsule du corps, vue par le tissu : du point a au point b du segment, rayon r en pixels.
  const capsule=(o3,a,b,r)=>{const e=o3.matrixWorld.elements,l=Math.hypot(e[4],e[5],e[6]),K=Math.hypot(e[0],e[1],e[2]);return {x:e[12]+e[4]*a,y:e[13]+e[5]*a,z:e[14]+e[6]*a,dx:e[4]/l,dy:e[5]/l,dz:e[6]/l,l:l*(b-a),r:r*U*K}};
  o.suivre=t=>{
   o.root.updateMatrixWorld(true);const sol=o.root.getWorldPosition(q0).y+.02,buste=capsule(parts.veste,-.1,.68,46);
   pt.copy(meches.at).applyMatrix4(tete.matrixWorld);const d=meches.r.suivre(pt.x,pt.y,pt.z,t);pt.x+=d[0];pt.y+=d[1];pt.z+=d[2];pt.applyMatrix4(inv.copy(tete.matrixWorld).invert()).sub(meches.at);
   if(!meches.vu||meches.vu.distanceToSquared(pt)>1e-8){(meches.vu??=V()).copy(pt);const a=tete.geometry.attributes.position;for(const [i,w] of base.userData.mou)for(let c=0;c<3;c++)a.array[i+c]=meches.b[i+c]+pt.getComponent(c)*w;a.needsUpdate=true}
   for(const n of nappes.cloches)n.part=[part,part,part];for(const n of nappes.manches)n.part=court?[.92,.92,.92]:[part,part,part];nappes.basques.tenue=court?.075:.03;
   // À la course, l'air porte les rubans : le lien et la ceinture filent derrière elle au lieu de ballotter à chaque foulée.
   for(const n of nappes.lien){n.tenue=court?.004:.045;n.air=court?6:1.9}for(const n of nappes.ceinture){n.R=court?n.vol:n.repos;n.tenue=court?.028:.012}
   for(const n of [...nappes.lien,...nappes.ceinture])n.part=[0,court?.8:0,0];
   nappes.manches.forEach((n,i)=>n.suivre(t,[capsule(parts['avant-bras'+(i?'1':'-1')],.1,1.1,20)],sol));
   nappes.cloches.forEach((n,i)=>n.suivre(t,[capsule(parts['jambe'+(i?'1':'-1')],.1,.9,30)],sol));
   const cuisses=r=>['-1','1'].flatMap(s=>[capsule(parts['cuisse'+s],0,.2,24+r),capsule(parts['cuisse'+s],.2,.4,37+r),capsule(parts['cuisse'+s],.4,.72,46+r),capsule(parts['cuisse'+s],.72,1,38+r),capsule(parts['jambe'+s],0,.7,50+r)]);
   nappes.basques.suivre(t,cuisses(5),sol);const larges=cuisses(12);for(const n of nappes.ceinture)n.suivre(t,larges,sol);
   for(const n of nappes.lien)n.suivre(t,[buste],sol);
  };
  o.glow=(c,k)=>{m.U.uForce.value=k;if(k)m.U.uTeinte.value.set(c)};o.skin=m;return o;
 };
})();
