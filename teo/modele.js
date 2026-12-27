'use strict';
// TÉO, LE FOOTBALLEUR MARTIAL, d'après les trois planches d'Alexandre (dossier du projet, hors dépôt).
// Toutes les mesures sont lues sur les planches, en pixels (636 du talon au sommet du crâne), puis mises à l'échelle du jeu par U : la fiche MORPHS de Téo vient des mêmes relevés.
// Les zones de touche suivent le corps nu de la planche (CORPS), pas l'ampleur des vêtements.
// Limite : comme pour Naël, les épaisseurs et les couleurs de #morpho ne changent pas ces pièces.
(()=>{
 const T=THREE,{sin,cos,PI,abs,max,min}=Math,TAU=PI*2,V=(...a)=>new T.Vector3(...a),mix=(a,b,k)=>a+(b-a)*k;
 const {atelier,matiere,uni,rect,bande,trait}=window.peinture,U=.0043,u=l=>l.map(v=>v*U);
 // Une couleur : ombre, moyen, clair, éclat, relevés sur la planche.
 const TENUE1={peau:[0xb86238,0xe58c52,0xf7a868,0xfec793],haut:[0x221d80,0x322eae,0x423ec9,0x5b57dc],filet:[0xcdb3b0,0xf0dfd4,0xfcefe4,0xfff9f2],nuit:[0x120f30,0x1e1a4c,0x2a2664,0x383480],noir:[0x1f1726,0x2f2636,0x3f3546,0x52475a],
  jaune:[0xc8920a,0xf0c10c,0xffd91c,0xffe966],blanc:[0xc9aeb0,0xeedccf,0xfbede1,0xfff9f2],bas:[0x221d80,0x322eae,0x423ec9,0x5b57dc],cheveu:[0x17101f,0x2a2034,0x3a2f45,0x55496a]};
 const TENUE2={...TENUE1,haut:[0xa9a2c8,0xdcd8ea,0xf4f1f8,0xffffff],filet:[0x221d80,0x322eae,0x423ec9,0x5b57dc],noir:[0x17134e,0x241f74,0x332d92,0x4742ae],bas:[0xa9a2c8,0xdcd8ea,0xf4f1f8,0xffffff]};
 let P=TENUE1;
 const BLANC=[0xd2c0c8,0xf6ece8,0xfcf6f2,0xfcf6f2],IRIS=uni(0x7a4322),NOIR=uni(0x1c1220),REFLET=uni(0xffffff),BOUCHE=uni(0x6d2e22),DENT=uni(0xfff6ee),GORGE=uni(0x47182a);
 // Le corps nu de la planche, en pixels : [x, y, z] mini, puis maxi. Les membres vont de 0 à 1 le long de l'os.
 const CORPS={visage:[-37,-46,-44,37,56,40],veste:[-54,-34,-39,54,172,46],bras:[-19,0,-19,19,1,19],'avant-bras':[-17,0,-17,17,1,17],main:[-6,-20,-10,94,20,10],cuisse:[-42,0,-42,42,1,42],jambe:[-35,0,-35,35,1,35],pied:[-35,-64,-33,86,0,33]};
 const OS=/bras|cuisse|jambe/;

 // ── Tête : demi-profils [x, z] de l'avant vers l'arrière, par hauteur. Menton pointu, joues plates, crâne large.
 const PROFIL=[[-46,[[0,31],[8,29],[13,21],[14,12],[9,4],[0,2]]],[-29,[[0,35],[12,32],[23,20],[27,4],[20,-14],[0,-20]]],[-12,[[0,36],[15,33.5],[29,20],[34,0],[28,-26],[0,-38]]],
  [6,[[0,37],[18,34.5],[32,21],[36.5,0],[31,-30],[0,-45]]],[24,[[0,35],[18,32],[31,19],[36,0],[31,-29],[0,-43]]],[38,[[0,23],[14,20],[24,12],[27,-4],[22,-24],[0,-33]]],[47,[[0,8],[8,6],[14,2],[15,-8],[11,-18],[0,-22]]]];
 const HUMEURS={calme:{lid:.15,s:[0,0],bou:'coin'},hargne:{lid:.1,s:[-1.5,1.5],bou:'dents'},mal:{lid:1,s:[2,-2],bou:'cri'},joie:{lid:0,s:[1.5,1],bou:'rire'}};
 function visage({lid,s:[dedans,dehors],bou}){
  const A=atelier(),px=l=>l.map(p=>u(p));
  A.hull(PROFIL.map(([y,h])=>[...h.map(([x,z])=>u([x,y,z])),...h.slice(1,-1).reverse().map(([x,z])=>u([-x,y,z]))]),P.peau,{uv:p=>[p[0],p[1]],tag:i=>i<3||i>6?'face':'',ao:(i,j)=>j===1?.3:0});A.lisser();
  const X=(l,pal,o)=>{for(const s of [-1,1])A.decouper('face',l.map(f=>f.map(([x,y])=>[s*x*U,y*U])),pal,o)},M=(l,pal,o)=>A.decouper('face',l.map(px),pal,o);
  if(lid<1){
   const h=mix(0,-8,lid);
   X([[[6,-7],[9,h-2],[24,h+4],[28,1],[24,-10],[11,-12]]],BLANC);
   const rond=(r,k)=>[Array.from({length:8},(_,i)=>[14.5+r*cos((i+.5)*TAU/8),-4.5+k*r*sin((i+.5)*TAU/8)])];
   X(rond(5,1.35),IRIS,{seul:[BLANC]});X(rond(3,1.4),NOIR,{seul:[IRIS]});X([rect(15.4,17.6,-3.5,-.8)],REFLET,{seul:[IRIS,NOIR]});
   X([[[5,-6.5],[9,h-2.4],[9,h-.2],[4.5,-4]],[[9,h-2.4],[24,h+3.4],[24,h+6],[9,h-.2]],[[24,h+3.4],[28,.4],[31,2.6],[24,h+6]]],NOIR);
  }else X([...trait([[6,-3],[16,-7],[28,-1]],1.4),...trait([[8,1],[18,0]],.9)],NOIR);
  // Les sourcils : deux lames épaisses qui plongent vers le nez.
  X([[[3,1+dedans],[4,-4+dedans],[31,9+dehors],[28,15+dehors]],[[31,9+dehors],[34,10+dehors],[28,15+dehors]]],NOIR);
  if(bou==='coin')M(trait([[-9,-31],[0,-32.5],[8,-31],[12,-28]],.95),BOUCHE);
  if(bou==='dents'){M([[[-12,-27.5],[12,-27.5],[11,-34],[-11,-34]]],GORGE);M([[[-10.5,-28.5],[10.5,-28.5],[10,-31],[-10,-31]],[[-9.5,-32],[9.5,-32],[9,-33.4],[-9,-33.4]]],DENT)}
  if(bou==='cri')M([[[-5,-26],[5,-26],[8,-31],[5,-37],[-5,-37],[-8,-31]]],GORGE);
  if(bou==='rire'){M([[[-13,-26],[0,-28],[13,-26],[8,-35],[0,-37],[-8,-35]]],GORGE);M([[[-11,-27],[0,-28.6],[11,-27],[8.5,-31],[0,-32.4],[-8.5,-31]]],DENT)}
  const q=(a,b,c,ao=0)=>A.tri(u(a),u(b),u(c),P.peau,{ao});for(const s of [-1,1]){const h=[0,-6,36],b=[0,-20,45],w=[s*5,-21,35],l=[0,-23,35];s>0?(q(h,w,b,.25),q(b,w,l,.6)):(q(h,b,w),q(b,l,w,.6))}
  A.lisser();return A.geometrie();
 }

 // ── Les étoffes. Un vêtement est dessiné sur sa grille de tissu (colonne, rang) : bandes et liserés y sont découpés, puis chaque sommet suit la nappe (story/etoffes.js).
 // f(A) découpe ; n colonnes, m rangs, ferme : la dernière colonne rejoint la première.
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
 // La culotte : une jambe de hakama court, large et plissée. s : côté. Rangs du haut de la hanche à l'ourlet, au-dessus du genou.
 const COL=16,RANG=6,HANCHE=[-10,150];
 const culotte=s=>({grille:Array.from({length:RANG},(_,j)=>{const k=j/(RANG-1),rx=mix(27,61,k**.85),rz=mix(32,66,k**.8);
  return Array.from({length:COL},(_,i)=>{const a=(i+.5)*TAU/COL,pli=1+(i%2?.035:-.035)*k;return u([s*(7+20*(1-k)**3)+rx*pli*sin(a),-mix(...HANCHE,k),-5*k+rz*pli*cos(a)])})}),ferme:true,tenue:.024,air:1.6,ep:.012});
 const peauCulotte=s=>patron(COL,RANG,true,P.noir,{ao:(i,j)=>i%2?.0:.2},A=>{
  // L'arc jaune : large sur le côté, il file en pointe vers l'entrejambe, devant comme derrière. L'extérieur est en -x à droite (s 1), en +x à gauche.
  const cote=s>0?COL*.75:COL*.25,arc=[];for(const d of [-1,1])for(let q=0;q<6;q++){const at=q=>{const k=q/6;return [cote+d*k*COL*.42-.5,3.35+1.15*k**1.5,.42*(1-k)**.8]},[x0,y0,e0]=at(q),[x1,y1,e1]=at(q+1);arc.push([[x0,y0-e0],[x1,y1-e1-.001],[x1,y1+e1+.001],[x0,y0+e0]])}
  // La grille se referme : un morceau qui passe la couture est découpé des deux côtés.
  A.decouper('endroit',arc.flatMap(f=>[-COL,0,COL].map(t=>f.map(([x,y])=>[x+t,y]))),P.jaune)});
 // La basque de la veste : de l'ouverture du devant à celle du dos, une par côté, deux pointes plus basses aux ouvertures.
 const BAS=9,BR=4;
 const basque=s=>({grille:Array.from({length:BR},(_,j)=>{const k=j/(BR-1);return Array.from({length:BAS},(_,i)=>{const q=s<0?i/(BAS-1):1-i/(BAS-1),a=mix(.05+.16*k,PI-.05-.16*k,q),bout=abs(q-.5)*2,c=cos(a);
  return u([(s<0?1:-1)*mix(41,88,k**.8)*sin(a),mix(34,-9-19*bout**2,k),(c>0?mix(37,66,k):mix(31,64,k))*c])})}),tenue:.035,air:1.7,ep:.012});
 const peauBasque=()=>patron(BAS,BR,false,P.haut,{ourlet:P.filet,ao:(i,j)=>j===1?.25:0},A=>A.decouper('endroit',[rect(-1,BAS,BR-1.42,BR),rect(-1,.42,-1,BR),rect(BAS-1.42,BAS,-1,BR)],P.filet));
 // Un ruban : les bouts de la ceinture et du bandeau. pts : son chemin au repos, larg : sa demi-largeur, cote : la direction de sa largeur.
 const ruban=(pts,larg,cote,o)=>({grille:pts.map((p,j)=>[-1,0,1].map(q=>u(p.map((v,c)=>v+cote[c]*q*larg[j])))),tenue:.025,air:1.7,ep:.016,...o});
 const NOEUD=[-40,33,33],BANDEAU=[0,16,-46];
 const ceinture=k=>ruban(Array.from({length:8},(_,j)=>{const q=j/7;return [NOEUD[0]-(k?70:88)*q**.8,NOEUD[1]-(k?172:138)*q**1.15,NOEUD[2]+(k?6:0)-(k?58:82)*q]}),[8,10,11.5,12.5,13.5,14.5,15,12],k?[.8,0,.6]:[.62,0,.78],{sorti:[-1,.1]});
 const peauCeinture=()=>patron(3,8,false,P.noir,{ao:(i,j)=>j%2*.12},A=>A.decouper('endroit',[[[-1,5.75],[3,5.35],[3,8],[-1,8]]],P.jaune,{ao:.22}));
 const pansBandeau=k=>ruban(Array.from({length:6},(_,j)=>{const q=j/5;return [BANDEAU[0]-6-(k?36:54)*q,BANDEAU[1]-(k?50:22)*q,BANDEAU[2]-4-(k?30:38)*q]}),[4,7,9.5,11,10,2],[.35,-.9,.25],{sorti:[0,-1],air:1.8,tenue:.013,ep:.01});
 const peauBandeau=()=>patron(3,6,false,P.blanc,{ao:(i,j)=>j%2*.15});

 const PIECES={
  visage(){
   const A=atelier();
   for(const s of [-1,1]){const or=(x,k)=>[[-16,-3],[-13,6],[-3,12],[9,11],[14,2],[9,-7],[-6,-9]].map(([y,z])=>V(...u([s*x,-8+y*k,-6-z*k])));A.gaine([or(30,.8),or(41,1),or(43,.85)],P.peau);A.gaine([or(42.6,.5),or(43.8,.42)],P.peau,{ao:.6})}
   // Le bandeau, serré au-dessus des sourcils, un peu plus bas derrière.
   const tour=(y,k)=>A.ring(0,...u([37.5*k,42*k,0,-3]),12).map(([x,,z])=>[x,(y+z/U*.05)*U,z]);
   A.hull([tour(9,1),tour(10,1.09),tour(22,1.08),tour(24,1)],P.blanc,{bas:false,haut:false,ao:(i,j)=>i%4===1?.12:0});
   // La nuque et les tempes, puis la calotte sous les mèches.
   A.hull([[-31,9,10,-26],[-20,27,24,-21],[-8,36,30,-17],[4,39,35,-12],[14,39,40,-6]].map(([y,x,z,c])=>A.ring(...u([y,x,z,0,c]),12)),(i,j)=>P.cheveu,{haut:false,ao:.2});
   A.hull([[20,37,42,-3],[25,42,46,-4],[40,42,45,-5],[54,32,35,-9],[65,12,14,-13]].map(([y,x,z,c])=>A.ring(...u([y,x,z,0,c]),10)),P.cheveu,{bas:false,ao:.35});
   // Une mèche : une lame à section de losange, effilée, couchée vers l'arrière.
   const libre=([x,y,z])=>max(0,min(1,(Math.hypot(x,y-.08,z)/U-46)/45))*.8;
   const meche=(pts,larg,ao=0)=>A.gaine(pts.map((p,i)=>{const o=V(...u(p)),a=V(...u(pts[max(0,i-1)])),b=V(...u(pts[min(pts.length-1,i+1)])),d=b.sub(a).normalize(),n=o.clone().sub(V(0,.06,-.02)).normalize();n.addScaledVector(d,-n.dot(d)).normalize();const w=d.clone().cross(n),l=larg[i]*U;
    return [[1,0],[0,.5],[-1,0],[0,-.5]].map(([x,y])=>o.clone().addScaledVector(w,l*x).addScaledVector(n,l*y))}),P.cheveu,{ao:(k,j)=>ao+(k%2?.0:.14),mou:libre});
   // Quatre étages de pétales, couchés vers l'arrière et vers sa droite ; à sa gauche, ils suivent le crâne.
   for(const [x,y,z,a,b,c,d,e,f,l] of [[8,34,22,14,58,18,4,84,4,18],[-10,32,18,-16,62,10,-32,88,-10,19],[-22,30,14,-34,50,2,-54,66,-22,18],[-28,28,12,-46,38,-6,-75,45,-30,15],
     [4,34,4,4,62,-14,-8,82,-46,21],[-10,30,-6,-20,54,-34,-34,64,-66,20],[-20,28,-10,-34,40,-38,-50,42,-78,16],[-2,28,-20,-8,40,-54,-20,38,-88,17],[22,32,16,34,54,2,26,74,-26,19],[26,30,8,45,42,-10,42,56,-48,19],[24,28,-4,42,38,-32,34,38,-68,16],[10,28,-18,18,42,-52,8,44,-84,17]])
    meche([[x,y,z],[mix(x,a,.55),mix(y,b,.6),mix(z,c,.5)],[a,b,c],[mix(a,d,.5),mix(b,e,.56),mix(c,f,.5)],[d,e,f]],[l*.8,l*1.05,l,l*.6,.4]);
   for(const s of [-1,1])meche([[s*36,8,3],[s*37,0,4],[s*35,-9,7]],[7,5.5,.4]);
   // La grande boucle passe par-dessus le bandeau : une mèche entre les yeux, l'autre devant sa tempe gauche.
   meche([[4,40,16],[18,56,32],[30,49,46],[27,32,53],[20,14,53],[9,-2,47]],[14,17,16,14,9,.4],-.05);meche([[12,40,16],[30,54,26],[45,42,34],[50,22,36],[49,-2,30]],[15,17,16,12,.4],.06);
   // Le nœud, derrière.
   A.tube([[-8,16,-45],[0,16,-51],[8,16,-45]].map(p=>u(p)),u([6,8.5,6]),5,P.blanc);
   return A.geometrie();
  },
  veste(){
   const A=atelier(),xy=p=>[p[0],p[1]],an=(y,x,av,ar,n=12)=>A.ring(y*U,x*U,1,0,0,n).map(([a,b,c])=>[a,b,c>0?c*av*U:c*ar*U]);
   A.hull([[158,24,20,22],[172,18.5,19,18],[186,17.5,20,17],[206,17,21,16]].map(r=>an(...r,9)),P.peau,{ao:(i,j)=>j>1?.4:.1});
   A.hull([[-36,14,12,12],[-20,44,34,36],[2,58,42,42],[30,46,36,34],[50,35,30,26]].map(r=>an(...r,10)),P.noir,{ao:.15});
   // La veste : taille prise, poitrine en avant, épaules droites. Le croisé, les filets et le numéro sont découpés dedans.
   A.hull([[46,37,32,26],[74,38,35,28],[100,46,42,34],[128,56,49,40],[146,59,47,41],[160,50,38,37],[170,32,25,28],[176,27,22,25]].map(r=>an(...r)),P.haut,{bas:false,haut:false,uv:xy,tag:i=>i<4||i>9?'devant':'dos'});A.lisser();
   const px=l=>l.map(f=>f.map(p=>u(p))),av=(l,p,o)=>A.decouper('devant',px(l),p,o),dos=(l,p,o)=>A.decouper('dos',px(l),p,o);
   av([[[-22,190],[22,190],[22,160],[3,118],[-22,160]]],P.nuit);
   av(trait([[-23,184],[-15,158],[4,112]],9),P.filet);av(trait([[24,186],[17,158],[-6,110],[-31,56]],10.5),P.filet);
   for(const s of [-1,1])dos([...trait([[s*33,173],[s*54,163]],2.8),...trait([[s*33,164],[s*54,154]],2.8)],P.filet);
   for(const s of [-1,1])dos(trait([[s*24,168],[s*40,132],[s*45,112]],1.4),P.filet);
   // Le 10, dans le dos : le 1 à gauche quand on le regarde de derrière.
   const N=(x,y)=>[33-x*1.4,90+y*1.3];dos([[[10,0],[17,0],[17,48],[10,48]],[[10,48],[10,40],[3,36],[3,42]],[[24,8],[31,8],[31,40],[24,40]],[[37,8],[44,8],[44,40],[37,40]],[[24,8],[29,0],[39,0],[44,8]],[[24,40],[44,40],[39,48],[29,48]]].map(f=>f.map(p=>N(...p))),P.filet);
   // Le col montant à côtes, ouvert devant.
   const col=(y,x,b)=>an(y,x,x*.94,x*.92,16).map(([a,,c])=>[a,(y-(c>0?b*max(0,c/(x*U)-.45):0))*U,c]);
   A.hull([col(168,28,4),col(184,27.5,14),col(188,25,16),col(170,22,6)],(i,j)=>P.nuit,{bas:false,haut:false,ao:(i,j)=>i%2?.0:.3});
   // La ceinture : trois tours de tissu, serrés, et le nœud sur la hanche droite.
   for(const [y,k,h,p] of [[31,1.05,13,.5],[42,1.02,12,-.6],[53,.99,12,.4]])A.hull([[y,37],[y+1,41],[y+h-1,40.5],[y+h,36]].map(([y,x])=>an(y,x*k,x*k*.92,x*k*.8,12).map(([a,b,c])=>[a,b+a*.07*p,c])),P.noir,{bas:false,haut:false,ao:(i,j)=>j===1?.35:0});
   const [X,Y,Z]=NOEUD;A.tube([[X-13,Y+9,Z-6],[X,Y+8,Z+8],[X+13,Y+12,Z+4]].map(p=>u(p)),u([8,14,8]),6,P.noir,{plat:.8});A.tube([[X+2,Y+18,Z+4],[X-2,Y+4,Z+14],[X-6,Y-10,Z+2]].map(p=>u(p)),u([6,9,7]),5,P.noir,{ao:.1});
   return A.geometrie();
  },
  // +x : la pointe du coude. L'extérieur du bras est en +z à droite (s 1), en -z à gauche.
  bras(s){
   const A=atelier(),a=s>0?0:PI,mou=([,y])=>max(0,min(1,(y-.1)/.7))*.5;
   A.hull([[-.2,6],[-.13,13],[.02,18],[.2,21.5],[.5,22],[.8,22.5],[1,21],[1.1,14]].map(([y,r],j)=>A.ring(y,r*U,r*U*.96,0,0,8,j>2&&j<7?.04:0,j)),P.haut,{ao:(i,j)=>(i+2*j)%5<2?.2:0,uv:'tour',tag:'manche',mou});A.lisser();
   A.decouper('manche',[-TAU,0,TAU].flatMap(t=>[-.27,.27].flatMap(d=>bande([[-.24,a+d+t],[1.1,a+d+t]],.125))),P.filet);
   // Le brassard de capitaine, au bras gauche.
   if(s<0)A.hull([[.32,22],[.33,26],[.7,26],[.71,22]].map(([y,r])=>A.ring(y,r*U,r*U,0,0,8)),P.jaune,{bas:false,haut:false});
   return A.geometrie();
  },
  'avant-bras'(s){
   const A=atelier(),a=s>0?0:PI,mou=([,y])=>max(0,sin(min(1,max(0,y/.84))*PI));
   A.hull([[-.1,13],[.0,20.5],[.22,24],[.5,28],[.7,28],[.8,22],[.83,16]].map(([y,r],j)=>A.ring(y,r*U,r*U*.95,j>1&&j<5?2*U:0,0,8,j>1&&j<5?.05:0,j+2)),P.haut,{ao:(i,j)=>(i+2*j)%5<2?.2:j===5?.25:0,uv:'tour',tag:'manche',mou});A.lisser();
   A.decouper('manche',[-TAU,0,TAU].flatMap(t=>[-.27,.27].flatMap(d=>bande([[-.1,a+d+t],[.79,a+d*.8+t]],.115))),P.filet);
   A.hull([[.8,15],[.81,17.5],[.98,16.5],[1.0,14]].map(([y,r])=>A.ring(y,r*U,r*U*.94,0,0,14)),P.nuit,{ao:(i,j)=>i%2?0:.3});
   A.hull([[.94,11],[1.06,11]].map(([y,r])=>A.ring(y,r*U,r*U*.8,0,0,7)),P.peau);
   return A.geometrie();
  },
  main(){ // main ouverte, doigts serrés : la garde de la planche
   const A=atelier(),o=(x,hy,hz,cy=0)=>[[1,.5],[.6,1],[-.6,1],[-1,.5],[-1,-.5],[-.6,-1],[.6,-1],[1,-.5]].map(([a,b])=>u([x,cy+a*hy,b*hz]));
   A.hull([o(-7,11,9),o(8,14,10),o(30,20,9.5),o(50,19.5,7.5),o(54,17,5)],P.peau,{ao:(i,j)=>j===1?.1:0});
   for(let i=0;i<4;i++){const y=14.4-i*9.6,l=[38,43,41,33][i];A.tube([[48,y,0],[52+l*.45,y*.98,1],[52+l*.8,y*.95,4],[52+l,y*.93,8]].map(p=>u(p)),u([5.6,5.4,4.9,3]),5,P.peau,{ao:i%2?.14:0})}
   A.tube([[10,12,3],[26,24,9],[40,29,14],[52,30,17]].map(p=>u(p)),u([8,7.4,6,3.4]),5,P.peau,{ao:.06});
   return A.geometrie();
  },
  // +x : le devant du genou. Sous la culotte, la cuisse porte un short de la même couleur : un pli qui s'ouvre ne montre pas de trou.
  cuisse(){
   const A=atelier();
   A.hull([[-.1,12],[.02,21],[.3,31],[.56,36],[.74,33]].map(([y,r])=>A.ring(y,r*U,r*U,0,0,8)),P.noir,{ao:.3});
   A.hull([[.6,31],[.76,33],[.9,27.5],[1,25.5],[1.1,18]].map(([y,r])=>A.ring(y,r*U,r*U*.97,0,0,8)),P.peau,{ao:(i,j)=>(j===1?.35:0)+(i%3?0:.12)});
   return A.geometrie();
  },
  jambe(){
   const A=atelier();
   A.hull([[-.1,18],[0,25],[.14,30],[.3,37]].map(([y,r],j)=>A.ring(y,r*U,r*U,j===3?-2*U:0,0,8)),P.peau,{ao:(i,j)=>i%3?0:.14});
   A.hull([[.27,36],[.275,39.5],[.34,38.5],[.6,31],[.88,23],[.92,20]].map(([y,r],j)=>A.ring(y,r*U,r*U,-(j<4?2.5:1)*U,0,8)),P.bas,{ao:(i,j)=>(j===3?.12:0)+((i+j)%3?0:.16)});
   return A.geometrie();
  },
  pied(hauteur){ // la cheville est l'articulation : la bande blanche monte au-dessus, la chaussure descend jusqu'aux crampons
   const A=atelier(),y0=hauteur,S=[[-35,0],[-31,17],[-14,25],[12,29],[42,33],[66,30],[81,19],[86,0]],T2=[...S.slice(1).map(([x,z])=>[x,z]),...S.slice(0,-1).reverse().map(([x,z])=>[x,-z])];
   // De +z vers +x : même sens que les autres anneaux.
   const an=(y,k,c=20,f=x=>x)=>T2.map(([x,z])=>[f((x-c)*k+c)*U,(typeof y==='function'?y(x):y)*y0,z*k*U]);
   const nez=x=>max(0,x-18)/68;
   A.hull([an(-59,.94),an(-58,1),an(-51,1.03),an(-49,.98)],P.blanc,{haut:false,ao:(i,j)=>j===1?.2:0});
   // Les crampons : des blocs carrés, deux rangées.
   for(const [x,z] of [[-22,14],[4,20],[34,24],[62,20]])for(const s of [-1,1])A.hull([[-67,8],[-57,10]].map(([y,r])=>[[1,1],[1,-1],[-1,-1],[-1,1]].map(([a,b])=>[(x+a*r)*U,y*y0,(s*z+b*r*.8)*U])),P.blanc,{ao:.12});
   A.hull([an(-50,.98),an(x=>-38-nez(x)*2,1),an(x=>-24-nez(x)*13,.9,10),an(x=>-12-nez(x)*24,.72,4,x=>min(x,56)),an(x=>-5-nez(x)*28,.54,-1,x=>min(x,34))],P.jaune,{bas:false,ao:(i,j)=>(j===3&&i%2?.14:0)+(j===1?.12:0)});
   // Le revers de tissu blanc, en deux plis au-dessus de la chaussure.
   A.hull([[-24,24,22,3],[-21,31,25,4],[-10,30,24.5,2],[-5,25,22,0]].map(([y,x,z,c])=>A.ring(y*y0,x*U,z*U,c*U,0,9)),P.blanc,{bas:false,ao:(i,j)=>j===1?.2:0});
   A.hull([[-7,23,21,0],[-3,28,24,0],[10,27,23.5,-1],[15,25.5,23,-1],[14,20,18,-1]].map(([y,x,z,c])=>A.ring(y*y0,x*U,z*U,c*U,0,9)),P.blanc,{bas:false,ao:(i,j)=>j===1?.28:j===4?.4:0});
   return A.geometrie();
  }
 };

 const cache={},geo=(nom,fn)=>cache[nom]??=fn(),vide=()=>geo('vide',()=>{const g=new T.BufferGeometry();for(const [n,s] of [['position',3],['normal',3],['color',3],['surf',2]])g.setAttribute(n,new T.BufferAttribute(new Float32Array(3*s),s));return g});
 const humeur=p=>/^(hurt|held|lying|tumble|ko|flinch|stagger)/.test(p.anim)||p.stun>0?'mal':p.anim==='win'?'joie':p.act?.m||['heavy','heavyU','heavyD','ult'].includes(p.anim)?'hargne':'calme';
 // Une nappe de story/etoffes.js, habillée d'un patron peint : la nappe calcule, le patron se dessine.
 let Toile;
 const coudre=(hote,coupe,peau,m,modele)=>{
  Toile??=class extends etoffes.Etoffe{
   vetir(peau,m,modele){
    const g=peau.clone(),uvw=peau.attributes.position.array,N=uvw.length/3,{n,R,ferme}=this,rang=this.m-1;this.o.visible=false;
    // Chaque sommet du patron tient à quatre points de la nappe (ou), avec quatre poids, et à une épaisseur (e).
    this.ou=new Int32Array(N*4);this.poids=new Float64Array(N*4);this.e=new Float64Array(N);
    for(let k=0;k<N;k++){const x=uvw[k*3],y=uvw[k*3+1],i=min(ferme?n-1:n-2,max(0,Math.floor(x))),j=min(rang-1,max(0,Math.floor(y))),a=x-i,b=y-j,l=ferme?(i+1)%n:i+1;
     this.ou.set([j*n+i,j*n+l,(j+1)*n+i,(j+1)*n+l].map(v=>v*3),k*4);this.poids.set([(1-a)*(1-b),a*(1-b),(1-a)*b,a*b],k*4);this.e[k]=uvw[k*3+2]*this.ep}
    this.dessus=Object.assign(new T.Mesh(g,m),{name:'accessoire-toile',castShadow:true,receiveShadow:true,frustumCulled:false,onBeforeRender:modele.onBeforeRender});this.o.parent.add(this.dessus);this.dessine();
    g.setAttribute('aP',new T.BufferAttribute(g.attributes.position.array.slice(),3));
    this.melange(g.attributes.nS.array,this.nor);
    return this;
   }
   melange(p,A,B){const {ou,poids,e}=this;for(let k=0,N=e.length;k<N;k++)for(let c=0;c<3;c++){let v=0;for(let q=k*4;q<k*4+4;q++){const o=ou[q]+c;v+=poids[q]*(B?A[o]+e[k]*B[o]:A[o])}p[k*3+c]=v}}
   // La culotte garde sa jambe dedans. Une basque ou un ruban sort de la cuisse par le plus court, en penchant vers son côté : poussé toujours du même côté, il tremblerait quand la jambe est haute.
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
  return new Toile({parts:{veste:hote}},{col:0,dedans:0,...coupe},p=>p,m).vetir(peau,m,modele);
 };
 const origine=window.makeAthlete;
 window.makeAthlete=(id,alt,M)=>{
  const o=origine(id,alt,M);if(id!==2||M?.look)return o;
  P=alt?TENUE2:TENUE1;const m=matiere(),parts=o.parts,cle=Number(alt),tete=parts.visage,souples=[];parts.veste.children.filter(c=>c.name==='ecusson').forEach(c=>c.removeFromParent());
  for(const [nom,o3] of Object.entries(parts)){
   const base=nom.replace(/-?1$/,''),s=nom.endsWith('-1')?-1:1,B=CORPS[base];if(/^ceinture/.test(nom)){o3.geometry=vide();continue}if(!B)continue;
   const k=(v,i)=>i%3===1&&OS.test(base)?v:v*U;o3.userData.corps=new T.Box3(V(...B.slice(0,3).map(k)),V(...B.slice(3).map(k)));
   const g=geo(base+s+cle,()=>PIECES[base](base==='pied'?U/o3.scale.y:s));o3.material=m;o3.geometry=g;
   // Mèches et manches : du retard sur le corps, et pour les manches un ventre de tissu qui tombe sous le bras.
   if(g.userData.mou.length){const c=o3.geometry=g.clone(),bras=base!=='visage';souples.push({o:o3,b:g.attributes.position.array,a:c.attributes.position,mou:g.userData.mou,at:bras?V(0,.5,0):V(0,.2,-.2),tombe:bras?base==='bras'?.03:.05:0,r:new locomotion.Ressort(bras?{raideur:150,amorti:10,air:.01,borne:.09}:{raideur:210,amorti:9,air:.006,borne:.1})})}
  }
  const accroche=(hote,nom,g)=>{const f=new T.Mesh(g,m);f.name=nom;f.castShadow=true;f.onBeforeRender=hote.onBeforeRender;hote.add(f);return f};
  const faces=Object.fromEntries(Object.entries(HUMEURS).map(([k,h])=>[k,accroche(tete,'humeur-'+k,geo('humeur-'+k+cle,()=>visage(h)))]));
  // Chaque segment garde son avant du côté du pli : les bandes des manches restent à l'extérieur du bras.
  const Y=V(0,1,0),axe=V(),pli=V(),bord=V(),mat=new T.Matrix4(),A=V(),E=V();
  const tourner=(a,b)=>{E.copy(Y).multiplyScalar(b.scale.y).applyQuaternion(b.quaternion).add(b.position);A.subVectors(E,a.position).normalize();pli.subVectors(b.position,a.position);pli.addScaledVector(A,-pli.dot(A));if(pli.lengthSq()<1e-7)return;pli.normalize();
   for(const o of [a,b]){axe.copy(Y).applyQuaternion(o.quaternion);const x=pli.clone().addScaledVector(axe,-pli.dot(axe)).normalize();o.quaternion.setFromRotationMatrix(mat.makeBasis(x,axe,bord.crossVectors(x,axe)))}};
  // La hanche porte la culotte : entre le bassin et la cuisse, pour que le tissu tombe au lieu de tourner avec la jambe.
  const hanches=[-1,1].map(s=>{const h=new T.Group();h.name='hanche'+s;h.s=s;o.pivot.add(h);return h});
  const poserHanche=h=>{const c=parts['cuisse'+h.s];h.position.copy(c.position);A.copy(Y).applyQuaternion(c.quaternion).multiplyScalar(-.45);E.copy(Y).applyQuaternion(parts.veste.quaternion);A.addScaledVector(E,.55);if(A.lengthSq()<.02)A.copy(E);A.normalize();
   pli.set(0,0,1).applyQuaternion(parts.veste.quaternion);pli.addScaledVector(A,-pli.dot(A)).normalize();h.quaternion.setFromRotationMatrix(mat.makeBasis(bord.crossVectors(A,pli),A,pli))};
  const pose=o.pose;o.pose=(p,t)=>{pose(p,t);for(const s of ['1','-1']){tourner(parts['cuisse'+s],parts['jambe'+s]);tourner(parts['bras'+s],parts['avant-bras'+s])}hanches.forEach(poserHanche);const h=humeur(p);for(const k in faces)faces[k].visible=k===h};
  o.pose({face:1,ground:true},0);
  // Hors du navigateur (relevé des silhouettes, essais), le tissu n'est pas chargé : le corps suffit.
  const nappes=typeof etoffes==='undefined'?null:{
   culottes:hanches.map(h=>coudre(h,culotte(h.s),geo('culotte'+h.s+cle,()=>peauCulotte(h.s)),m,tete)),
   basques:[-1,1].map(s=>coudre(parts.veste,basque(s),geo('basque'+cle,peauBasque),m,tete)),
   ceinture:[0,1].map(k=>coudre(parts.veste,ceinture(k),geo('bout'+cle,peauCeinture),m,tete)),
   bandeau:[0,1].map(k=>coudre(tete,pansBandeau(k),geo('pan'+cle,peauBandeau),m,tete))};
  const pt=V(),inv=new T.Matrix4(),q0=V();
  // Une capsule du corps, vue par le tissu : du point a au point b du segment, rayon r en pixels.
  const capsule=(o3,a,b,r)=>{const e=o3.matrixWorld.elements,l=Math.hypot(e[4],e[5],e[6]),K=Math.hypot(e[0],e[1],e[2]);return {x:e[12]+e[4]*a,y:e[13]+e[5]*a,z:e[14]+e[6]*a,dx:e[4]/l,dy:e[5]/l,dz:e[6]/l,l:l*(b-a),r:r*U*K}};
  o.suivre=t=>{
   for(const q of souples){q.o.updateWorldMatrix(true,false);const e=q.o.matrixWorld.elements,L=Math.hypot(e[4],e[5],e[6])||1;pt.copy(q.at).applyMatrix4(q.o.matrixWorld);const d=q.r.suivre(pt.x,pt.y,pt.z,t);
    pt.x+=d[0];pt.y+=d[1]-q.tombe*Math.hypot(e[0],e[1],e[2])*(1-abs(e[5]/L));pt.z+=d[2];pt.applyMatrix4(inv.copy(q.o.matrixWorld).invert()).sub(q.at);
    if(q.vu&&q.vu.distanceToSquared(pt)<1e-8)continue;(q.vu??=V()).copy(pt);for(const [i,w] of q.mou){q.a.array[i]=q.b[i]+pt.x*w;q.a.array[i+1]=q.b[i+1]+pt.y*w;q.a.array[i+2]=q.b[i+2]+pt.z*w}q.a.needsUpdate=true}
   o.root.updateMatrixWorld(true);const sol=o.root.getWorldPosition(q0).y+.02,buste=capsule(parts.veste,-.1,.68,46),jambe=(s,r)=>[capsule(parts['cuisse'+s],.15,.45,29+r),capsule(parts['cuisse'+s],.45,.75,36+r),capsule(parts['cuisse'+s],.7,1,31+r),capsule(parts['jambe'+s],0,.7,37+r)];
   for(const h of hanches)nappes.culottes[h.s<0?0:1].suivre(t,jambe(h.s,3),sol);
   const larges=[...jambe(-1,12),...jambe(1,12)];for(const n of nappes.basques)n.suivre(t,larges,sol);
   const pleins=[...jambe(-1,18),...jambe(1,18)];for(const n of nappes.ceinture)n.suivre(t,pleins,sol);
   for(const n of nappes.bandeau)n.suivre(t,[buste],sol);
  };
  o.glow=(c,k)=>{m.U.uForce.value=k;if(k)m.U.uTeinte.value.set(c)};o.skin=m;return o;
 };
})();
