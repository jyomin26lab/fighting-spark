'use strict';
// YARA, LA CAPOEIRISTE FLAMBOYANTE, d'après les trois planches d'Alexandre (dossier du projet, hors dépôt).
// Les mesures sont lues sur la planche habillée, en pixels (604 du talon au sommet du crâne), puis mises à l'échelle du jeu par U : la fiche MORPHS de Yara (athletes.js) vient des mêmes relevés. La tête est lue sur son gros plan, 1,74 fois plus grand (Z).
// Vue de face, la gauche de la planche est le côté -x : jambe nue, brassard, nœud, boucle d'oreille. C'est aussi le côté de la caméra, comme sur l'illustration.
// Limite : comme pour Naël, les épaisseurs et les couleurs de #morpho ne changent pas ces pièces.
(()=>{
 const T=THREE,{sin,cos,PI,abs,max,min,sign,hypot}=Math,TAU=PI*2,V=(...a)=>new T.Vector3(...a),mix=(a,b,k)=>a+(b-a)*k,borne=(v,a=0,b=1)=>max(a,min(b,v));
 const {atelier,matiere,uni,rect,trait,tourner}=window.peinture,U=.0045,Z=U/1.74,u=l=>l.map(v=>v*U),z=l=>l.map(v=>v*Z),px=l=>l.map(f=>f.map(p=>u(p)));
 // La valeur d'une table [clé, ...valeurs] entre deux lignes.
 const table=(l,k)=>{let i=1;while(i<l.length-1&&l[i][0]<k)i++;const a=l[i-1],b=l[i],q=borne((k-a[0])/(b[0]-a[0]));return a.slice(1).map((v,c)=>mix(v,b[c+1],q))};
 // Une couleur : ombre, moyen, clair, éclat, relevés sur l'illustration.
 const TENUE1={peau:[0x7e3d27,0xa65533,0xbd6640,0xd37a50],cheveu:[0x43231f,0x5a2f2f,0x713a3b,0x8a4c49],racine:[0x34191a,0x431f20,0x532829,0x663433],jaune:[0xdf9a35,0xf7bb3c,0xfed04a,0xffde72],corail:[0xbd4d45,0xe2685a,0xf57a69,0xff9684],doublure:[0x6a2c2e,0x833a3a,0x9b453f,0xab5249],
  vert:[0x2f6148,0x447c5a,0x56946d,0x7cb491],creme:[0xdcb497,0xf4d2b6,0xfee3c8,0xfff2e0],bande:[0xd6b29a,0xf1d3ba,0xfde4cc,0xfff3e4],or:[0xc97f12,0xf2ab1c,0xffc833,0xffe482],flamme:[0xeeb040,0xfccb50,0xffdc6c,0xffe890]};
 // Tenue 2 : le blanc des rodas de Salvador, blouson indigo, cordes orange.
 const TENUE2={...TENUE1,jaune:[0xb7abc4,0xddd4e2,0xf4eef3,0xfffcfa],corail:[0x2b2f78,0x3e47a2,0x525ec0,0x7180da],doublure:[0x191a48,0x23255e,0x2f3276,0x3c408c],vert:[0xae431d,0xdc672b,0xf4883a,0xffac60],creme:[0xc48722,0xecb23a,0xffcc58,0xffe18c],flamme:[0xf08a34,0xffaa48,0xffc263,0xffd88a]};
 let P=TENUE1;
 const BLANC=[0xdcc8c0,0xfaf3ee,0xfffbf7,0xfffbf7],IRIS=uni(0xf4b21a),NOIR=uni(0x1f1013),PUPILLE=uni(0x5e2c08),REFLET=uni(0xffffff),SOURCIL=uni(0x3a1b1a),DENT=uni(0xfff7ee),GORGE=uni(0x4a1618),LEVRE=uni(0x8a3a2a);
 // Le corps nu, en pixels : [x, y, z] mini, puis maxi. Les membres vont de 0 à 1 le long de l'os.
 const CORPS={visage:[-29,-40,-36,29,48,42],veste:[-46,-26,-35,46,152,52],bras:[-16,0,-16,16,1,16],'avant-bras':[-14,0,-14,14,1,14],main:[-6,-20,-12,78,24,18],cuisse:[-31,0,-31,31,1,31],jambe:[-26,0,-24,22,1,24],pied:[-21,-50,-23,70,0,23]};
 const OS=/bras|cuisse|jambe/;

 // ── Tête, en pixels du gros plan : demi-profils [x, z] de l'avant vers l'arrière, par hauteur. Menton fin, joues plates.
 const PROFIL=[[-67,[[0,58],[7,56],[11,49],[10,38],[5,28],[0,24]]],[-58,[[0,65],[13,61],[21,46],[23,22],[14,2],[0,-4]]],[-44,[[0,68],[17,63],[30,46],[34,14],[24,-14],[0,-26]]],[-26,[[0,67],[20,63],[36,45],[40,8],[29,-26],[0,-44]]],
  [-12,[[0,65],[21,62],[38,44],[42,4],[31,-34],[0,-50]]],[6,[[0,69],[22,65],[39,45],[43,0],[32,-38],[0,-54]]],[26,[[0,60],[20,56],[35,40],[42,-2],[32,-38],[0,-54]]],[44,[[0,44],[16,40],[29,26],[34,-5],[26,-32],[0,-44]]],[56,[[0,24],[10,22],[18,12],[20,-6],[14,-22],[0,-28]]]];
 const HUMEURS={calme:{ouvre:0,s:[0,0],bou:'coin'},hargne:{ouvre:-1.6,s:[-2.4,1.6],bou:'dents'},mal:{ouvre:null,s:[4,-4],bou:'cri'},joie:{ouvre:1.4,s:[3,1.5],bou:'rire'}};
 function visage({ouvre:o,s:[dedans,dehors],bou}){
  const A=atelier(),cote=i=>min(i,9-i);
  // Les cheveux courts des tempes et de la nuque sont peints sur le crâne.
  A.hull(PROFIL.map(([y,h])=>[...h.map(([x,q])=>z([x,y,q])),...h.slice(1,-1).reverse().map(([x,q])=>z([-x,y,q]))]),(i,j)=>cote(i)===4&&j>2||cote(i)===3&&j>4||cote(i)===2&&j>6?P.racine:P.peau,{uv:p=>[p[0],p[1]],tag:i=>cote(i)<3?'face':'',ao:(i,j)=>j===1?.3:0});A.lisser();
  const M=(l,pal,opt)=>A.decouper('face',l.map(f=>f.map(p=>z(p))),pal,opt),X=(l,pal,opt)=>{for(const s of [-1,1])M(l.map(f=>f.map(([x,y])=>[s*x,y])),pal,opt)};
  M([[[-60,29],[-16,31],[0,27],[0,80],[-60,80]],[[0,27],[16,31],[60,29],[60,80],[0,80]]],P.racine);
  if(o!==null){
   X([[[10.5,-18],[14,-12+o],[22,-8+o],[36.6,-5.6],[31.5,-13.5],[23.5,-19]]],BLANC);
   const rond=(r,k)=>[Array.from({length:8},(_,i)=>[21.8+r*cos((i+.5)*TAU/8),-13.2+k*r*sin((i+.5)*TAU/8)])];
   X(rond(5.9,1.05),IRIS,{seul:[BLANC]});X(rond(2.3,1.9),PUPILLE,{seul:[IRIS]});X([rect(22.6,25,-12,-9.6)],REFLET,{seul:[IRIS,PUPILLE]});
   // Le trait de khôl s'épaissit et file vers la tempe.
   X([[[8.6,-19.6],[10.8,-18.2],[14.4,-12+o],[12,-9.6+o]],[[12,-9.6+o],[14.4,-12+o],[22.4,-8.4+o],[21.6,-4.4+o]],[[21.6,-4.4+o],[22.4,-8.4+o],[37,-6],[41.5,0]],...trait([[23.5,-19.4],[31.8,-13.9],[38.4,-5]],.7)],NOIR);
  }else X([...trait([[10,-12],[22,-17],[38,-8]],1.8),...trait([[13,-7],[25,-9]],1.1)],NOIR);
  X([[[8.4,-6.6+dedans],[33,2.6+dehors],[31,9+dehors],[11.4,2.4+dedans]],[[33,2.6+dehors],[40,3+dehors],[31,9+dehors]]],SOURCIL);
  // Le grand sourire de l'illustration monte d'un côté et montre les dents.
  if(bou==='coin'){M([[[-17,-42],[1,-45.8],[4,-57.4],[-9,-54]],[[1,-45.8],[23,-36.6],[16.6,-51.4],[4,-57.4]]],GORGE);M([[[-15,-43.4],[1,-47],[3.6,-55.6],[-8.2,-52.6]],[[1,-47],[20.8,-38.8],[15.2,-50.4],[3.6,-55.6]]],DENT);M([[[-3,-59.2],[7,-58.8],[4.6,-60.8],[-1,-60.8]]],LEVRE)}
  if(bou==='dents'){M([[[-14,-43],[14,-43],[11.6,-54.4],[-11.6,-54.4]]],GORGE);M([[[-12.6,-44],[12.6,-44],[11.8,-48],[-11.8,-48]],[[-11.2,-49.4],[11.2,-49.4],[10.4,-53],[-10.4,-53]]],DENT)}
  if(bou==='cri')M([[[-5,-43],[5,-43],[9,-49.5],[5,-57.6],[-5,-57.6],[-9,-49.5]]],GORGE);
  if(bou==='rire'){M([[[-16,-42],[16,-42],[10.6,-54.6],[0,-57.6],[-10.6,-54.6]]],GORGE);M([[[-14,-43.4],[14,-43.4],[11.2,-49.2],[0,-51.4],[-11.2,-49.2]]],DENT)}
  const q=(a,b,c,ao=0)=>A.tri(z(a),z(b),z(c),P.peau,{ao});for(const s of [-1,1]){const h=[0,-13,65],b=[0,-33,77],w=[s*6.6,-37.6,65.4],l=[0,-40,67.4];s>0?(q(h,w,b,.18),q(b,w,l,.45)):(q(h,b,w),q(b,l,w,.45))}
  A.lisser();return A.geometrie();
 }

 // ── La grande coiffure : des mottes taillées à facettes, plus hautes et plus larges du côté -x→+x comme sur la planche. Centre et rayon, en pixels ; claires dehors, sombres contre la tête.
 const MOTTES=[[12,62,-12,29],[8,56,8,23],[-27,46,-10,26],[-42,14,-34,27],[41,50,-8,28],[64,26,-24,30],[63,-8,-36,31],[45,-35,-42,26],[18,-42,-52,24],[2,42,-52,34],[34,38,-54,31],[30,6,-72,34],[-15,10,-66,33],[8,-24,-74,28],[-26,-15,-52,21]],
  SOMBRES=[[-24,27,-16,20],[22,36,-8,20],[34,4,-14,22],[30,-20,-28,20],[12,8,-40,36],[-14,-10,-40,20],[14,-26,-46,22]];
 const cheveux=()=>{
  const A=atelier(),poids=p=>borne((hypot(p[0]/U-4,p[1]/U-4,p[2]/U+4)-38)/80)**1.2*.9;
  const motte=([x,y,zc,r],n,pal)=>{const axe=V(sin(n*2.4),1.1+.4*cos(n*1.7),cos(n*2.4)).normalize(),a=V(0,0,1).cross(axe).normalize(),b=axe.clone().cross(a);
   A.gaine([[-.9,.5],[-.42,.93],[.36,.95],[.88,.52]].map(([h,k],j)=>Array.from({length:6},(_,i)=>{const t=(i+(j>1?.5:0)+n*.37)*TAU/6,q=r*(1+.05*sin(i*3.1+n*1.9+j));return V(x,y,zc).addScaledVector(axe,h*q).addScaledVector(a,k*q*cos(t)).addScaledVector(b,k*q*sin(t)).multiplyScalar(U)})),pal,{ao:(k,j)=>((k*3+j*5+n*7)%4)*.06,mou:poids})};
  SOMBRES.forEach((m,n)=>motte(m,n+20,P.racine));MOTTES.forEach((m,n)=>motte(m,n,P.cheveu));return A.geometrie()};

 // Un anneau du buste : une ellipse un peu carrée, d'avant (av) en arrière (ar). Il part du milieu du devant.
 const carre=(v,e=.86)=>sign(v)*abs(v)**e,anneau=(y,x,av,ar,n=16)=>Array.from({length:n},(_,i)=>{const a=(i-.5)*TAU/n,c=carre(cos(a));return u([x*carre(sin(a)),y,c>0?c*av:c*ar])});
 // Hauteur, demi-largeur, avant, arrière.
 const TORSE=[[50,28,38,18],[62,26.6,38.5,16.5],[76,26.6,40,17],[87,29,45,19],[99,33.5,51.5,22],[111,36.5,53.5,25],[122,38,48,27],[134,40.5,37,28],[143,37,27,25],[149,25,19,18],[154,14.5,14.5,13.5]];
 const BASSIN=[[-31,9,13,12],[-22,29,31,29],[-8,45,38,35],[8,46.5,39,34],[24,42,39,28],[40,34.5,40,22],[52,29,40,19.5],[57,28.4,40,19]];
 // Le blouson : à chaque azimut (0 devant, en tournant par le côté -x), le haut et le bas. Il tient sur l'épaule -x et glisse de l'autre.
 const BLOUSON=[[.74,149,57],[1.12,151,51],[1.57,149,48],[2.1,150,48],[2.62,147,47],[3.14,134,46],[3.62,124,46],[4.1,117,47],[4.71,112,47],[5.08,113,44],[5.44,114,41]],
  AMPLE=[[40,54,48,32],[60,52,50,31],[85,50,55,32],[111,48,62,37],[132,47,48,38],[143,42,34,33],[151,33,26,26]];
 // Les trois flammes du dos : des couples de points le long de chaque langue, lus sur la vue de dos.
 const FLAMMES=[[[1027,166,1027.4,166],[1024,174,1029,179],[1015,182,1024,191],[998,191,1009,199],[989,202,999,208],[988,214,995,218],[994,230,996,232]],[[1035,186,1035.4,186],[1033,194,1037,197],[1024,201,1033,209],[1008,210,1018,217],[1001,220,1008,224],[1002,231,1005,233],[1006,242,1007,243]],[[1041,211,1041.4,211],[1038,217,1041,222],[1030,221,1038,231],[1018,229,1026,236],[1015,236,1019,238],[1016,242,1016.4,243]]]
  .flatMap(l=>l.slice(1).map(([c,d,e,f],i)=>{const [a,b,g,h]=l[i];return [[a,b],[g,h],[e,f],[c,d]].map(([X,Y])=>[1008-X,299-Y])}));
 const NOEUD=[-17,31,45];

 // ── Les étoffes : le grand pan vert et les deux bouts de corde.
 // Le pan est dessiné de profil, dans un plan : x vers l'avant du corps, y vers le haut. Il file derrière elle comme sur l'illustration.
 const HANCHE=[-34,42,-14],LARGE=[7,15,20,21,20,19,20,18,1.2];
 const lame=(origine,pts,larg)=>pts.map(([x,y],j)=>{const a=pts[max(0,j-1)],b=pts[min(pts.length-1,j+1)],l=hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/l,(b[0]-a[0])/l];return [-1,0,1].map(q=>u([origine[0]+x+n[0]*q*larg[j],origine[1]+y+n[1]*q*larg[j],origine[2]]))});
 const REPOS=lame(HANCHE,[[0,0],[-31,-10],[-66,-13],[-101,-12],[-134,-10],[-166,-22],[-196,-38],[-222,-63],[-255,-86]],LARGE),ELAN=lame(HANCHE,[[0,0],[-32,-5],[-68,-1],[-104,-8],[-138,-4],[-174,-12],[-210,-8],[-246,-20],[-288,-22]],LARGE),RP=REPOS.length;
 // Un ruban plié le long de son milieu : une moitié claire, une moitié dans l'ombre. Les faces suivent les colonnes, l'endroit dehors, puis l'envers.
 const peauPan=()=>{const A=atelier();for(let j=1;j<RP;j++)for(let i=0;i<2;i++)for(const s of [-1,1]){const [a,b,c,d]=[[i,j-1],[i+1,j-1],[i+1,j],[i,j]].map(([x,y])=>[x,y,y===RP-1?0:x===1?s*2.6:s]),o={ao:(i?-.06:.2)+(j%2)*.09+(s<0?.08:0)};if(s>0){A.tri(a,d,c,P.vert,o);A.tri(a,c,b,P.vert,o)}else{A.tri(a,c,d,P.vert,o);A.tri(a,b,c,P.vert,o)}}
  A.lisser();return A.geometrie()};
 // Une corde nouée en perles, portée par un ruban de tissu de trois colonnes.
 const RC=6,bout=(k,vol)=>Array.from({length:RC+1},(_,j)=>{const q=j/RC,l=k?90:70;return [-1,0,1].map(c=>u([NOEUD[0]+(k?5:-7)+c*7-(vol?(k?74:58):k?-46:-26)*q,NOEUD[1]-9-(vol?.5:1)*l*q,NOEUD[2]+(k?4:1)+(vol?0:4*min(1,q*3))]))});
 const peauCorde=k=>{const A=atelier(),n=k?4:3,R=[];for(let i=0;i<=n;i++)for(const [h,r] of i===n?[[0,4.4],[.07,7.4],[.55,8.4],[.94,7.6],[1,5]]:[[0,3.8],[.22,6.3],[.72,6.6]])R.push([(i+h)/(n+1),r+i*.25]);
  A.gaine(R.map(([y,r],j)=>Array.from({length:6},(_,i)=>{const a=(i+.5)*TAU/6;return V(1+r*cos(a)/7,y*RC,r*sin(a)/7)})),P.vert,{ao:(q,j)=>(q%3)*.07+(R[j]?.[1]<5?.3:0)});return A.geometrie()};

 const PIECES={
  visage(){
   const A=atelier();
   for(const s of [-1,1]){const or=(x,k)=>[[-35,4],[-28,10],[-12,12],[0,6],[1,-4],[-8,-13],[-24,-9]].map(([y,q])=>V(...z([s*x,-18+(y+18)*k,-1-(q+1)*-k])));A.gaine([or(38,.8),or(49,1),or(52,.86)],P.peau);A.gaine([or(51.7,.54),or(53,.44)],P.peau,{ao:.6});
    // La patte de cheveux devant l'oreille.
    A.gaine([[40,1],[44.6,.94]].map(([x,k])=>[[10,20],[13,26],[8,28],[2,19],[-17,13],[-4,4],[0,4]].map(([y,q])=>V(...z([s*(x-max(0,q-14)*.34),6+(y-6)*k,12+(q-12)*k])))),P.racine)}
   // Le bandeau : large sur le dessus, il passe derrière les oreilles et sous la masse des cheveux.
   const B=[[0,38,54],[18,36,50],[32,27,39],[44,9,11],[43,-15,-13],[34,-36,-30],[18,-41,-44],[0,-42,-48]],H=[[0,61,25],[20,57,21],[36,47,8],[47,21,-19],[46,-2,-30],[36,-17,-43],[20,-20,-55],[0,-20,-60]],tour=l=>[...l,...l.slice(0,-1).reverse().map(([x,y,q])=>[-x,y,q])],dehors=([x,y,q],e)=>{const l=hypot(x,y,q);return z([x,y,q].map(v=>v*(1+e/l)))},b=tour(B),h=tour(H);
   A.gaine(b.map((p,i)=>[dehors(p,-4),dehors(p,2.6),dehors(p.map((v,c)=>mix(v,h[i][c],.5)),5),dehors(h[i],2.6),dehors(h[i],-4)].map(p=>V(...p))),P.vert,{ao:(k,j)=>(k===1?.12:0)+(j%2?.06:0)});
   // La grande créole, à l'oreille du côté caméra.
   const C=V(-49,-54,3),n=V(-.72,0,.69),X=V(0,1,0).cross(n).normalize();
   A.gaine(Array.from({length:15},(_,i)=>{const a=i*TAU/14,r=X.clone().multiplyScalar(14*cos(a)).add(V(0,18*sin(a),0)),d=r.clone().normalize();return Array.from({length:5},(_,k)=>{const t=(k+.5)*TAU/5;return C.clone().add(r).addScaledVector(d,4*cos(t)).addScaledVector(n,3.4*sin(t)).multiplyScalar(Z)})}),P.or,{ao:(k,j)=>k%2?.08:-.05});
   return A.geometrie();
  },
  veste(){
   const A=atelier(),xy=p=>[p[0],p[1]],peau=(l,ao)=>A.decouper('devant',px(l),P.peau,{ao,seul:[P.peau]});
   A.hull([[148,21,17.5,17],[156,14.4,15.5,13],[170,13,13.4,11.5],[190,12.6,12.6,12]].map(r=>anneau(...r,10)),P.peau,{ao:(i,j)=>j>1?.4:.18});
   A.hull(TORSE.map(r=>anneau(...r)),P.peau,{bas:false,haut:false,uv:xy,tag:i=>i<5||i>12?'devant':'dos',ao:(i,j)=>(i+2*j)%5?0:.13});A.lisser();
   // Les creux du ventre et des clavicules, puis la brassière.
   peau([...trait([[0,84],[0,60]],.8),...trait([[-13,86],[-10,62]],.6),...trait([[13,86],[10,62]],.6),...trait([[-27,142],[-4,139]],.9),...trait([[27,142],[4,139]],.9),[[-1.6,124],[1.6,124],[1.2,96],[-1.2,96]]],.42);
   const deux=l=>l.flatMap(f=>[f,f.map(([x,y])=>[-x,y])]);
   A.decouper('devant',px(deux([[[21,158],[28,158],[39,113],[17.5,126]],[[17.5,126],[39,113],[31,93],[0,93],[0,96]]])),P.creme);A.decouper('devant',px([rect(-46,46,84,93.4)]),P.creme,{ao:.16});A.decouper('dos',px([rect(-46,46,84,93.4),[[21,158],[28,158],[34,93],[27,93]],[[-21,158],[-28,158],[-34,93],[-27,93]]]),P.creme);
   A.hull(BASSIN.map(r=>anneau(...r)),P.jaune,{ao:(i,j)=>j===1?.3:(i+2*j)%5?0:.12});
   // Le blouson ouvert : l'endroit corail, la doublure sombre, une tranche au bord. axe : où regarde une face.
   const R=6,G=BLOUSON.map(([a,haut,bas],c)=>Array.from({length:R},(_,r)=>{const y=mix(haut,bas,r/(R-1)),[w,av,ar]=table(AMPLE,y),k=1+.035*sin(c*2.3+r*1.9),s=-carre(sin(a)),q=carre(cos(a));return [w*k*s,y,(q>0?av:ar)*k*q]})),
    dedans=p=>{const l=hypot(p[0],p[2]);return [p[0]*(1-3/l),p[1],p[2]*(1-3/l)]},I=G.map(c=>c.map(dedans));
   const face=(a,b,c,vers,pal,o)=>{const [A0,B0,C0]=[a,b,c].map(p=>V(...p)),N=B0.clone().sub(A0).cross(C0.clone().sub(A0)),M=A0.clone().add(B0).add(C0),l=(N.x*M.x+N.z*M.z)*vers>=0?[a,b,c]:[a,c,b];A.tri(...l.map(u),pal,{...o,uv:l.map(p=>u([p[0],p[1]]))})};
   const bord=(a,b,c,d)=>{for(const l of [[a,b,c],[a,c,d],[a,c,b],[a,d,c]])A.tri(...l.map(u),P.corail,{ao:.1})};
   for(let c=1;c<G.length;c++){for(let r=1;r<R;r++){const o={ao:((c*2+r*3)%5<2?.16:0)+(r===R-1?.06:0),tag:c>3&&c<9?'blouson':''},[p,q,s,t]=[G[c-1][r-1],G[c][r-1],G[c][r],G[c-1][r]],[e,f,g,h]=[I[c-1][r-1],I[c][r-1],I[c][r],I[c-1][r]];if((c+r)%2){face(p,q,s,1,P.corail,o);face(p,s,t,1,P.corail,o)}else{face(p,q,t,1,P.corail,o);face(q,s,t,1,P.corail,o)}face(e,f,g,-1,P.doublure,{ao:.1});face(e,g,h,-1,P.doublure,{ao:.1})}
    bord(G[c-1][0],G[c][0],I[c][0],I[c-1][0]);bord(G[c-1][R-1],G[c][R-1],I[c][R-1],I[c-1][R-1])}
   for(const c of [0,G.length-1])for(let r=1;r<R;r++)bord(G[c][r-1],G[c][r],I[c][r],I[c][r-1]);
   A.lisser();A.decouper('blouson',px(FLAMMES),P.flamme);
   // La corde tressée fait le tour des hanches, plus basse du côté du nœud.
   const N=36,PENTE=[[0,31],[.8,37],[1.4,43],[2.7,44],[4.4,46],[5,48],[5.5,43],[TAU,31]];
   A.tube(Array.from({length:N+1},(_,i)=>{const t=i/N*TAU,a=-.42-t,[y]=table(PENTE,t),[w,av,ar]=table(BASSIN,y),c=carre(cos(a));return u([(w+3)*carre(sin(a)),y,c>0?c*(av+3):c*(ar+3)])}),Array.from({length:N+1},(_,i)=>(i%2?6.2:4)*U),5,P.vert,{ao:(k,j)=>(k%2?.1:0)+(j%4<2?.12:0)});
   A.gaine([[-10,7],[-5,11.6],[2,13],[8,10.6],[11,5]].map(([d,r],j)=>Array.from({length:8},(_,i)=>{const a=(i+j*.25)*TAU/8;return V(...u([NOEUD[0]+r*cos(a),NOEUD[1]+r*sin(a),NOEUD[2]+d]))})),P.vert,{ao:(k,j)=>(k>>1)%2?.2:0});
   return A.geometrie();
  },
  // +x : la pointe du coude. Le bras côté caméra (s 1) a sa manche à l'épaule, l'autre a l'épaule nue et la manche tombée.
  bras(s){
   const A=atelier(),r=l=>l.map(([y,x,q,pli=.05],j)=>A.ring(y,x*U,(q??x)*U,0,0,9,pli,j*1.7+(s>0?2:0))),ao=(i,j)=>[0,.2,.05,.14][(i+j*2)%4];
   if(s>0){A.hull(r([[.8,12,12,0],[1.04,11.4,11,0],[1.1,7,7,0]]),P.peau);A.hull(r([[-.24,8,8,0],[-.17,17,17,.02],[-.02,22,21.5],[.18,23,22],[.36,20.5,20],[.42,22,21.5],[.52,25,24.5],[.6,21.5,21],[.66,26.5,26],[.8,27.5,27],[.93,24,23.5]]),P.corail,{haut:false,ao});A.hull(r([[.93,24,23.5],[.88,9,9,0]]),P.doublure,{bas:false,haut:false,ao:.2})}
   else{A.hull(r([[-.21,7,7,0],[-.13,13.5,13,0],[.02,17,16.6,0],[.2,16,15.6,0],[.45,13.4,13,0],[.8,12,12,0],[1.04,11.4,11,0],[1.1,7,7,0]]),P.peau,{ao:(i,j)=>(i+2*j)%5?0:.15});
    A.hull(r([[.34,13,13,0],[.28,19,18.5],[.31,23.5,23],[.46,25,24.5],[.58,21.5,21],[.65,26.5,26],[.8,28.5,28],[.95,25,24.5]]),P.corail,{bas:false,haut:false,ao});A.hull(r([[.95,25,24.5],[.89,9,9,0]]),P.doublure,{bas:false,haut:false,ao:.2})}
   return A.geometrie();
  },
  'avant-bras'(s){
   const A=atelier();
   A.hull([[-.08,8,8],[.04,11.6,11.2],[.2,14,13.4],[.42,13,12],[.66,10.6,9.8],[.86,9.4,8.8]].map(([y,x,q],j)=>A.ring(y,x*U,q*U,0,0,8,j>0&&j<5?.02:0,j)),P.peau,{ao:(i,j)=>(i+2*j)%5?0:.16});
   if(s>0)A.hull([[.14,13,12.6],[.13,17.4,16.6],[.3,17,16],[.6,14,13],[.88,11.6,11],[.885,9,9]].map(([y,x,q])=>A.ring(y,x*U,q*U,0,0,8)),P.vert,{bas:false,haut:false,ao:(i,j)=>j===1?.4:i%3?0:.16});
   A.hull([[.85,9,9],[.86,10.8,10.4],[.95,10.2,9.8],[1.06,10,9.6]].map(([y,x,q])=>A.ring(y,x*U,q*U,0,0,8)),P.bande,{ao:(i,j)=>j===2?.14:0});
   return A.geometrie();
  },
  main(ouverte=true){ // doigts longs, écartés pour l'équilibre ; ou serrés et souples, près du visage
   const u=l=>l.map(v=>v*.0043),A=atelier(),o=(x,hy,hz,cy=0)=>[[1,.5],[.6,1],[-.6,1],[-1,.5],[-1,-.5],[-.6,-1],[.6,-1],[1,-.5]].map(([a,b])=>u([x,cy+a*hy,b*hz]));
   A.hull([o(-7,11,10.4),o(8,14,11),o(26,20,10.8),o(37,20.6,9.4)],P.bande,{ao:(i,j)=>j===1?.12:(i+j)%3?0:.12});A.hull([o(36,19.4,8.4),o(46,18.6,6.4)],P.peau,{ao:.05});
   for(let i=0;i<4;i++){const y=15.4-i*10.2,e=ouverte?[.3,.08,-.13,-.4][i]:[.06,.02,-.02,-.06][i],l=[38,44,41,33][i],c=ouverte?[-2,-2,2,7]:[-1,3,11,20],p=(k,q)=>u([41+k*l,y+e*k*l,q]);A.tube([p(0,0),p(.3,c[0]),p(.6,c[1]),p(.84,c[2]),p(1,c[3])],u([5.6,6.2,5.8,4.9,3]),5,P.peau,{ao:i%2?.14:0})}
   A.tube((ouverte?[[8,12,3],[21,27,7],[33,36,11],[43,39,17]]:[[8,12,3],[23,23,6],[37,27,9],[49,26,12]]).map(p=>u(p)),u([8,7.4,6.2,3.8]),5,P.peau,{ao:.05});
   return A.geometrie();
  },
  // +x : le devant du genou. La jambe côté caméra (s 1) est nue sous un short, l'autre jaune jusqu'à la cheville.
  cuisse(s){
   const A=atelier(),r=(l,g=0)=>l.map(([y,x,q],j)=>A.ring(y,(x+g)*U,(q+g)*U,0,0,9,j>1&&j<l.length-1?.02:0,j)),ao=(i,j)=>(i+2*j)%5?0:.15,JAMBE=[[.34,30,26.5],[.52,27.6,24.4],[.7,23,20.6],[.85,19,17],[1,18.4,16.4],[1.08,13,13]],HAUT=[[-.13,11,11],[-.05,20,19],[.08,28.5,26],[.22,31.5,28]];
   if(s>0){A.hull(r(JAMBE),P.peau,{ao:(i,j)=>(j===1?.2:0)+ao(i,j)});A.hull(r([...HAUT,[.39,32.4,28.4],[.392,28,25]]),P.jaune,{haut:false,ao:(i,j)=>j===5?.5:ao(i,j)})}
   else A.hull(r([...HAUT,...JAMBE],.6),P.jaune,{ao});
   return A.geometrie();
  },
  jambe(s){
   const A=atelier(),r=(l,g=0)=>l.map(([y,x,q,c=0],j)=>A.ring(y,(x+g)*U,(q+g)*U,c*U,0,10,j>1?.015:0,j)),MOLLET=[[-.08,12,12],[.02,18,16.4],[.1,20,18.4,-2],[.25,23.4,23,-5],[.35,22.6,22.4,-6],[.55,17.6,17.4,-4.4],[.74,13,12.6,-2],[.88,12,11.6,-.5]];
   A.hull(r(MOLLET,s>0?0:.6),s>0?P.peau:P.jaune,{haut:false,uv:'tour',tag:'mollet',ao:(i,j)=>(i+2*j)%5?0:.15});A.lisser();
   // Le lacet vert serpente autour du mollet : devant de l'intérieur vers l'extérieur, et son reflet derrière. a = 0 : le côté extérieur.
   if(s<0){const Y=[.15,.33,.56,.74,.9],h=.042,L=[];for(let i=1;i<Y.length;i++){const de=i%2?PI:0,a=i%2?0:PI,seg=f=>[[f(de),Y[i-1]-h],[f(a),Y[i]-h],[f(a),Y[i]+h],[f(de),Y[i-1]+h]];L.push(seg(v=>v),seg(v=>TAU-v),seg(v=>-v))}A.decouper('mollet',L,P.vert)}
   const y0=s>0?.82:.87;A.hull([[y0,11,11],[y0+.01,14,13.6],[.94,13.6,13.2],[1.06,13.4,13.4]].map(([y,x,q])=>A.ring(y,x*U,q*U,0,0,9)),P.bande,{ao:(i,j)=>i%3?0:.14});
   return A.geometrie();
  },
  pied(h,s){ // la cheville est l'articulation : talon et orteils nus, la bande tient la cheville et le cou-de-pied
   const A=atelier(),S=[[-21,0],[-18,11],[-7,16],[10,16.6],[34,20],[54,22.6],[62,20],[65,0]],tour=[...S.slice(1),...S.slice(0,-1).reverse().map(([x,q])=>[x,-q])];
   const an=(y,k,f=x=>x)=>tour.map(([x,q])=>[f(x)*U,(typeof y==='function'?y(x):y)*h,q*k*U]),nez=x=>max(0,x-10)/55;
   A.hull([an(-50,.9),an(-46,1),an(x=>-33-nez(x)*8,.98),an(x=>-20-nez(x)*18,.88,x=>min(x*.95,59)),an(x=>-10-nez(x)*22,.74,x=>max(-15,min(x,32))),an(-2,.7,x=>max(-12,min(x,13)))],P.peau,{ao:(i,j)=>j===1?.25:(i+j)%4?0:.12,uv:p=>[p[0]/U,p[1]/h],tag:'pied'});A.lisser();
   A.decouper('pied',[[[-32,6],[-27,-21],[-8,-24],[43,-24],[38,6]],[[-8,-24],[8,-56],[32,-56],[43,-36],[43,-24]]],P.bande);A.decouper('pied',[trait([[-20,-18],[24,-52]],.8),trait([[2,-8],[40,-46]],.8),trait([[-14,-8],[34,-28]],.8)].flat(),P.bande,{ao:.4,seul:[P.bande]});
   // Cinq orteils, le gros vers l'intérieur.
   for(let i=0;i<5;i++){const q=-s*(-18+i*8.8),r=i===4?7.4:5.5,l=[64,70,73,75,74][i];A.tube([[l-22,-41.4,q],[l-7,-41.8,q],[l,-45,q]].map(([x,y,q])=>[x*U,y*h,q*U]),u([r,r,r*.6]),5,P.peau,{ao:i%2?.12:0})}
   A.hull([[-19,13.6],[-17,15.6],[-6,14.8],[5,14.2],[6,11]].map(([y,r])=>A.ring(y*h,r*U*1.04,r*U,0,0,9)),P.bande,{ao:(i,j)=>(i+j)%3?0:.14});
   return A.geometrie();
  }
 };

 const cache={},geo=(nom,fn)=>cache[nom]??=fn();
 const humeur=p=>/^(hurt|held|lying|tumble|ko|flinch|stagger)/.test(p.anim)||p.stun>0?'mal':p.anim==='win'?'joie':p.act?.m||['heavy','heavyU','heavyD','ult'].includes(p.anim)?'hargne':'calme';
 const origine=window.makeAthlete;
 window.makeAthlete=(id,alt,M)=>{
  const o=origine(id,alt,M);if(id!==4||M?.look)return o;
  P=alt?TENUE2:TENUE1;const m=matiere(),parts=o.parts,cle=Number(alt),tete=parts.visage,buste=parts.veste;buste.children.filter(c=>c.name==='ecusson').forEach(c=>c.removeFromParent());
  for(const [nom,o3] of Object.entries(parts)){
   const base=nom.replace(/-?1$/,''),s=nom.endsWith('-1')?-1:1,B=CORPS[base];if(!B)continue;
   const k=(v,i)=>i%3===1&&OS.test(base)?v:v*U;o3.userData.corps=new T.Box3(V(...B.slice(0,3).map(k)),V(...B.slice(3).map(k)));
   o3.material=m;o3.geometry=geo(base+s+cle,()=>base==='pied'?PIECES.pied(U/o3.scale.y,s):base==='main'?PIECES.main():PIECES[base](s));
  }
  const accroche=(hote,nom,g)=>{const f=new T.Mesh(g,m);f.name=nom;f.castShadow=true;f.onBeforeRender=hote.onBeforeRender;hote.add(f);return f};
  const faces=Object.fromEntries(Object.entries(HUMEURS).map(([k,h])=>[k,accroche(tete,'humeur-'+k,geo('humeur-'+k+cle,()=>visage(h)))]));
  const ouverte=parts.main1.geometry,souple=geo('souple'+cle,()=>PIECES.main(false)),coiffe=geo('cheveux'+cle,cheveux),masse=accroche(tete,'cheveux',coiffe.clone()),sommets=masse.geometry.attributes.position;
  let court=false,sol=false;const pose=o.pose;o.pose=(p,t)=>{court=p.anim==='run';sol=p.ground;parts.main1.geometry=!p.act?.m&&['guard','poster','run'].includes(p.anim)?souple:ouverte;
   pose(p,t);for(const s of ['1','-1']){tourner(parts['cuisse'+s],parts['jambe'+s]);tourner(parts['bras'+s],parts['avant-bras'+s])}const h=humeur(p);for(const k in faces)faces[k].visible=k===h};
  o.pose({face:1,ground:true},0);
  // Le repère des étoffes : l'avant du corps, d'aplomb. Tête en bas ou couchée, c'est celui de la tête, l'avant au bout du nez.
  const repere=function(E,K){const e=o.pivot.matrixWorld.elements,l=hypot(e[0],e[2])||1;if(E[5]/K>.35&&l>.3*K)return [[e[0]/l,0,e[2]/l],[0,1,0],[-e[2]/l,0,e[0]/l]];return [8,4,0].map(c=>[E[c]/K,E[c+1]/K,E[c+2]/K])};
  const toile=(grille,vol,peau,opts)=>{const n=new etoffes.Toile(buste,{grille,...opts},peau,m,tete);return Object.assign(n,{repere,repos:n.R,vol:Float64Array.from(vol.flat(2)),libre:n.R.slice()})};
  // Hors du navigateur (relevé des silhouettes, essais), le tissu n'est pas chargé : le corps suffit.
  const toiles=typeof etoffes==='undefined'?null:[toile(REPOS,ELAN,geo('pan'+cle,peauPan),{sorti:[0,1],tenue:.045,air:4,ep:.012}),...[0,1].map(k=>toile(bout(k),bout(k,true),geo('corde'+k+cle,()=>peauCorde(k)),{sorti:[.5,.86],tenue:.05,air:2.4,ep:7*U}))];
  const capsule=(o3,a,b,r)=>{const e=o3.matrixWorld.elements,l=hypot(e[4],e[5],e[6]),K=hypot(e[0],e[1],e[2]);return {x:e[12]+e[4]*a,y:e[13]+e[5]*a,z:e[14]+e[6]*a,dx:e[4]/l,dy:e[5]/l,dz:e[6]/l,l:l*(b-a),r:r*U*K}};
  // Une roue ou un coup déplace le bassin d'un mètre en deux images : le corps porte une partie du tissu, qui sinon fouetterait le visage.
  const porte=(n,k)=>{const e=buste.matrixWorld.elements,V=n.M?.elements;if(V)for(let q=n.n*3;q<n.N*3;q++){const d=k*(e[12+q%3]-V[12+q%3]);n.p[q]+=d;n.a[q]+=d}};
  const ressort=new locomotion.Ressort({raideur:150,amorti:9,air:.012,borne:.13}),at=V(.05,.06,-.2),d=V(),inv=new T.Matrix4();
  let elan=0,avant=null;
  o.suivre=t=>{
   o.root.updateMatrixWorld(true);const plancher=o.root.matrixWorld.elements[13]+.02;
   // La masse des cheveux traîne puis rebondit, d'autant plus que c'est loin du crâne ; au sol, elle s'écrase.
   d.copy(at).applyMatrix4(tete.matrixWorld);const r=ressort.suivre(d.x,d.y,d.z,t);d.x+=r[0];d.y+=r[1];d.z+=r[2];d.applyMatrix4(inv.copy(tete.matrixWorld).invert()).sub(at);
   const b=coiffe.attributes.position.array,a=sommets.array;a.set(b);for(const [i,w] of coiffe.userData.mou){a[i]+=d.x*w;a[i+1]+=d.y*w;a[i+2]+=d.z*w}
   if(sol){const e=tete.matrixWorld.elements,K2=e[1]*e[1]+e[5]*e[5]+e[9]*e[9];for(let i=0;i<a.length;i+=3){const h=plancher-(e[1]*a[i]+e[5]*a[i+1]+e[9]*a[i+2]+e[13]);if(h>0){a[i]+=h*e[1]/K2;a[i+1]+=h*e[5]/K2;a[i+2]+=h*e[9]/K2}}}
   sommets.needsUpdate=true;
   // Du repos à la course, la forme rappelée glisse de l'une à l'autre ; une onde la parcourt.
   elan+=(Number(court)-elan)*(avant===null?1:1-Math.exp(-7*borne(t-avant,0,.1)));avant=t;
   toiles.forEach((n,i)=>{const R=n.libre,L=n.m-1;for(let q=0;q<R.length;q++)R[q]=mix(n.repos[q],n.vol[q],elan);if(!i)for(let q=n.n;q<n.N;q++){const k=(q/n.n|0)/L;R[q*3+1]+=.045*k*sin(t*(2.3+3.4*elan)-k*4.4)}n.R=R;porte(n,.6)});
   const jambes=g=>['-1','1'].flatMap(s=>[capsule(parts['cuisse'+s],0,.5,32+g),capsule(parts['cuisse'+s],.5,1,26+g),capsule(parts['jambe'+s],0,.7,26+g)]);
   toiles[0].suivre(t,jambes(3),plancher);const pleins=jambes(8);toiles[1].suivre(t,pleins,plancher);toiles[2].suivre(t,pleins,plancher);
  };
  o.glow=(c,k)=>{m.U.uForce.value=k;if(k)m.U.uTeinte.value.set(c)};o.skin=m;return o;
 };
})();
