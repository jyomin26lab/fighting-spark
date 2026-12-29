'use strict';
// ALESSIA, LA FRESQUISTE, d'après les deux planches et le guide de combat d'Alexandre (dossier du projet, hors dépôt).
// Les mesures sont lues sur la planche habillée, en pixels (603 du talon au sommet du crâne), l'origine à la hauteur des hanches, puis mises à l'échelle du jeu par U ; la tête est lue sur son gros plan, 2,14 fois plus grand (Z). Les longueurs d'os (MORPHS, athletes.js) viennent des pivots de la planche du corps.
// Vue de face, la gauche de la planche est le côté -x : nœud de la ceinture, éclat de peinture sur la joue. C'est aussi le côté de la caméra.
// Le pinceau change de forme avec le coup : pinceau, lance, ruban, marteau. Le petit lion ailé est un corps à part, qui ne touche ni ne se fait toucher.
// Limite : comme pour les autres modèles peints, les épaisseurs et les couleurs de #morpho ne changent pas ces pièces.
(()=>{
 const T=THREE,{sin,cos,PI,abs,max,min,sign,hypot}=Math,TAU=PI*2,V=(...a)=>new T.Vector3(...a),mix=(a,b,k)=>a+(b-a)*k,borne=(v,a=0,b=1)=>max(a,min(b,v)),lisse=x=>{x=borne(x);return x*x*(3-2*x)};
 const {atelier,matiere,uni,rect,trait,tourner}=window.peinture,U=.0045,Z=U/2.14,u=l=>l.map(v=>v*U),z=l=>l.map(v=>v*Z),px=l=>l.map(f=>f.map(p=>u(p)));
 const table=(l,k)=>{let i=1;while(i<l.length-1&&l[i][0]<k)i++;const a=l[i-1],b=l[i],q=borne((k-a[0])/(b[0]-a[0]));return a.slice(1).map((v,c)=>mix(v,b[c+1],q))};
 const TENUE1={peau:[0xb25a36,0xe48450,0xf99e64,0xffbd8a],cheveu:[0x531b12,0x74291b,0x8f3a25,0xaa4d33],racine:[0x3c120d,0x561d14,0x6a281a,0x7c3323],vert:[0x04603d,0x088552,0x0ea366,0x36c388],doublure:[0x03472e,0x05603e,0x08754c,0x0c8a5a],or:[0xc67a0e,0xf0a313,0xffbd28,0xffe27e],
  creme:[0xd8bd8c,0xf2deb2,0xfcedce,0xfffaea],raie:[0xb3301a,0xdd4a22,0xf0602c,0xf97f45],rouge:[0x8e1e1c,0xc22c27,0xe33d30,0xf66450],orange:[0xc4600a,0xe98010,0xf9981d,0xffb851],cuir:[0x371410,0x55221a,0x6f3021,0x8a432e],bande:[0x857a66,0xa89c86,0xc4b9a2,0xdcd3bf]};
 // Tenue 2 : Venise, la nuit. Gilet bleu de lagune, pantalon ivoire, ceinture safran.
 const TENUE2={...TENUE1,vert:[0x172a6a,0x223f92,0x2f57b6,0x5a82d8],doublure:[0x101d4c,0x182c68,0x203a80,0x2a4a98],orange:[0xc3b092,0xe4d6bc,0xf4ead6,0xfffaf0],rouge:[0xb8660c,0xe48c14,0xf8a824,0xffc658],raie:[0x1c3a8c,0x2c55b4,0x3f6fd0,0x6b95e4],cuir:[0x15131f,0x242132,0x343047,0x4a4560]};
 let P=TENUE1;
 const PEINTURE=[0x077a56,0x0fae7e,0x1fcb98,0x8cf4d2],SOIE=[0xcdb48a,0xeedcb4,0xfbf0d2,0xffffff],BOIS=[0x3f160e,0x642a1a,0x844029,0xa65a3c];
 const TACHES={b:uni(0x1762ee),m:uni(0xee1f96),v:uni(0x8f3aa8),j:uni(0xffd21c),t:uni(0x19c9a4),c:uni(0xfbeccb)};
 const BLANC=[0xdcc8c0,0xfaf3ee,0xfffbf7,0xfffbf7],IRIS=uni(0xa8631a),NOIR=uni(0x23100c),PUPILLE=uni(0x4a2208),REFLET=uni(0xffffff),SOURCIL=uni(0x40180f),DENT=uni(0xfff7ee),GORGE=uni(0x4a1618),LEVRE=[0xc4553c,0xdf6e50,0xee8264,0xf69a7c],NARINE=uni(0xb9593a);
 // Une giclure : des pointes inégales autour d'un centre, étirées selon son geste. (x, y) dans le plan de la pièce ; ex, ey : unités par pixel.
 const giclure=(x,y,r,g,{ex=1,ey=1,n=7,biais=0,long=1.6}={})=>Array.from({length:n},(_,i)=>{const h=k=>{const v=sin(g*37.7+k*91.3)*4371;return v-Math.floor(v)},a=(i+.5*h(i))*TAU/n+biais,d=TAU/n*.62,R=r*(.65+.7*h(i+9))*(1+(long-1)*abs(cos(a-biais))),p=(b,q)=>[x+q*cos(b)*ex,y+q*sin(b)*ey],o=.16+.1*h(i+20);return [[x,y],p(a-d,r*.66),p(a-o,R*.92),p(a,R),p(a+o,R*.88),p(a+d,r*.66)]});
 const CORPS={visage:[-26,-39,-30,26,38,35],veste:[-46,-26,-32,46,168,46],bras:[-17,0,-17,17,1,17],'avant-bras':[-14,0,-14,14,1,14],main:[-6,-20,-12,44,20,14],cuisse:[-29,0,-29,29,1,29],jambe:[-24,0,-24,24,1,24],pied:[-22,-50,-19,64,0,19]};
 const OS=/bras|cuisse|jambe/;

 // ── Tête, en pixels du gros plan : demi-profils [x, z] de l'avant vers l'arrière, par hauteur. Visage en losange, menton étroit, crâne long.
 const PROFIL=[[-81,[[0,65],[8,63],[11,55],[10,43],[5,32],[0,28]]],[-68,[[0,71],[16,66],[27,48],[29,20],[17,-2],[0,-8]]],[-48,[[0,73],[20,67],[37,44],[41,12],[30,-18],[0,-30]]],[-28,[[0,71],[25,65],[43,42],[47,6],[37,-32],[0,-50]]],
  [-8,[[0,66],[27,61],[45,40],[49,2],[40,-42],[0,-60]]],[10,[[0,72],[27,66],[45,42],[50,0],[41,-46],[0,-64]]],[36,[[0,72],[24,65],[42,42],[48,-2],[38,-44],[0,-62]]],[60,[[0,54],[17,49],[30,30],[35,-4],[27,-34],[0,-46]]],[76,[[0,24],[10,22],[18,12],[20,-6],[14,-22],[0,-28]]]];
 const HUMEURS={calme:{ouvre:0,s:[0,0],bou:'coin'},hargne:{ouvre:-1.6,s:[-3,1.6],bou:'dents'},mal:{ouvre:null,s:[4,-4],bou:'cri'},joie:{ouvre:.8,s:[2.4,1.4],bou:'rire'},ferme:{ouvre:null,s:[1.5,0],bou:'coin'}};
 function visage({ouvre:o,s:[dedans,dehors],bou}){
  const A=atelier(),cote=i=>min(i,9-i);
  A.hull(PROFIL.map(([y,h])=>[...h.map(([x,q])=>z([x,y,q])),...h.slice(1,-1).reverse().map(([x,q])=>z([-x,y,q]))]),(i,j)=>cote(i)===4&&j>2||cote(i)===3&&j>4||cote(i)<3&&j>7?P.racine:P.peau,{uv:p=>[p[0],p[1]],tag:i=>cote(i)<3?'face':'',ao:(i,j)=>j===1?.28:0});A.lisser();
  const M=(l,pal,opt)=>A.decouper('face',l.map(f=>f.map(p=>z(p))),pal,opt),X=(l,pal,opt)=>{for(const s of [-1,1])M(l.map(f=>f.map(([x,y])=>[s*x,y])),pal,opt)};
  M([[[-60,43],[60,43],[60,90],[-60,90]]],P.racine);X([[[36,43],[60,43],[60,8],[46,14]]],P.racine);
  if(o!==null){
   X([[[11.5,-10.5],[15,-3.4+o],[24,-.6+o],[40,-3],[34,-10.6],[25,-13.6]]],BLANC);
   const rond=(r,k)=>[Array.from({length:8},(_,i)=>[24.6+r*cos((i+.5)*TAU/8),-6.8+k*r*sin((i+.5)*TAU/8)])];
   X(rond(6.6,1.08),IRIS,{seul:[BLANC]});X(rond(2.8,1.5),PUPILLE,{seul:[IRIS]});X([rect(25.6,28.2,-5,-2.4)],REFLET,{seul:[IRIS,PUPILLE]});
   X([[[10,-10.6],[12.6,-10],[16,-2.8+o],[13.6,-.6+o]],[[13.6,-.6+o],[16,-2.8+o],[25,.4+o],[25,3.4+o]],[[25,3.4+o],[25,.4+o],[39,-3.6],[45.5,1]],...trait([[25.6,-14],[34.4,-11],[40,-4]],.6)],NOIR);
   X(trait([[13,5+o],[25,8.6+o],[38,4.6]],.7),P.peau,{ao:.34,seul:[P.peau]});
  }else X([...trait([[11,-5],[25,-9.4],[41,-3]],1.7),...trait([[39,-3.4],[45,1]],1.1)],NOIR);
  X([[[7.4,2.6+dedans],[8,12+dedans],[31,18.4+dehors],[30,10+dehors]],[[30,10+dehors],[31,18.4+dehors],[45,7.4+dehors],[43,6+dehors]]],SOURCIL);
  // La bouche : deux lèvres pleines, le coin qui remonte.
  const levres=(e=0)=>M([[[-16.5,-46-e],[-5,-42.4],[0,-44],[5,-42.4],[16.5,-46-e],[0,-47.4]],[[-15,-47.6-e],[0,-48.4],[15,-47.6-e],[8,-56.6-e],[-8,-56.6-e]]],LEVRE);
  if(bou==='coin'){levres();M([...trait([[-20,-43.4],[-15.5,-47],[0,-48],[15.5,-47],[20,-43.4]],.75)],NOIR,{seul:[LEVRE,P.peau]})}
  if(bou==='dents'){M([[[-17,-43],[17,-43],[13,-57],[-13,-57]]],LEVRE);M([[[-15,-44.6],[15,-44.6],[11.6,-55],[-11.6,-55]]],GORGE);M([[[-13.8,-45.6],[13.8,-45.6],[13,-49.2],[-13,-49.2]],[[-12,-50.8],[12,-50.8],[11,-54],[-11,-54]]],DENT)}
  if(bou==='cri'){M([[[-7,-42],[7,-42],[12,-50],[7,-60],[-7,-60],[-12,-50]]],LEVRE);M([[[-5,-44],[5,-44],[9,-50.5],[5,-58],[-5,-58],[-9,-50.5]]],GORGE)}
  if(bou==='rire'){M([[[-19,-42],[19,-42],[12,-57.6],[0,-60],[-12,-57.6]]],LEVRE);M([[[-17,-43.4],[17,-43.4],[11,-55],[0,-57],[-11,-55]]],GORGE);M([[[-15.6,-44.2],[15.6,-44.2],[12.4,-49.6],[0,-51.4],[-12.4,-49.6]]],DENT)}
  M(giclure(-32,-31,10.5,3.3,{n:8,biais:.5,long:1.15}),PEINTURE);
  // Le nez long et droit : arête, ailes, dessous dans l'ombre.
  const q=(a,b,c,ao=0,pal=P.peau)=>A.tri(z(a),z(b),z(c),pal,{ao});for(const s of [-1,1]){const h=[0,2,68],b=[0,-29,88],w=[s*10,-32,70],l=[0,-37,71];s>0?(q(h,w,b,.2),q(b,w,l,.5,NARINE)):(q(h,b,w),q(b,l,w,.5,NARINE))}
  A.lisser();return A.geometrie();
 }

 // ── La coiffure, en pixels du gros plan. Une calotte, deux vagues qui partent de la raie, le rouleau de la nuque, le chignon rond et la longue mèche.
 const cheveux=()=>{
  const A=atelier(),n=14,ao=(i,j)=>((i*3+j*5)%4)*.055;
  // La calotte : bas de la racine (devant, tempe, nuque), puis le sommet.
  const bord=a=>{const c=cos(a);return c>0?mix(-8,45,c**.8):mix(-8,-40,-c)},pt=(a,k)=>{const y0=bord(a),y=mix(y0,86,k),e=k<.06?0:sin(PI*borne(k*.62+.2))**.5,c=cos(a),r=[mix(48,73,e),c>0?mix(70,88,e):mix(60,76,e)],d=(1-k**3.2)**.5;return z([r[0]*sin(a)*d-6*k,y,r[1]*c*d-4])};
  A.hull([0,.05,.24,.46,.68,.86,.97].map((k,j)=>Array.from({length:n},(_,i)=>pt((i-.5+(j%2)*.0)*TAU/n,k))),(i,j)=>j<2?P.racine:P.cheveu,{bas:false,ao});
  const vague=(pts,rs,plat,pal=P.cheveu,o={})=>A.tube(pts.map(p=>z(p)),z(rs),6,pal,{plat,ao:(k,j)=>((k*2+j*3)%5)*.05,...o});
  // De la raie, la grande vague vers sa gauche, la petite vers sa droite ; toutes deux filent vers la nuque.
  vague([[-38,58,60],[-16,74,54],[20,76,50],[52,56,46],[70,22,32],[76,-10,6],[72,-26,-26]],[9,21,26,26,24,24,18],.8);
  vague([[-28,66,60],[-50,58,46],[-66,30,34],[-70,2,12],[-68,-18,-18]],[9,20,23,22,16],.8);
  vague([[-34,64,58],[-28,56,70],[-6,56,76],[20,54,70]],[6,11,12,9],.7,P.racine);
  // Le rouleau bas.
  A.tube(Array.from({length:9},(_,i)=>{const a=mix(-1.75,1.75,i/8);return z([72*sin(a),-34-6*cos(a*1.2),-34-34*cos(a)])}),z([12,28,33,34,34,34,33,28,12]),7,P.cheveu,{ao:(k,j)=>((k*2+j)%4)*.06+.05});
  // Le chignon.
  A.gaine([[-1,.3],[-.72,.74],[-.2,1],[.36,.95],[.8,.62],[1,.24]].map(([h,k],j)=>Array.from({length:8},(_,i)=>{const a=(i+j*.5)*TAU/8;return V(...z([60*k*cos(a),-44+54*k*sin(a),-76-50*h]))})),P.cheveu,{ao:(k,j)=>((k*3+j*2)%5)*.05});
  // Les deux pinceaux piqués dedans.
  for(const [a,b] of [[[-46,-6,-62],[-108,64,-104]],[[-50,-26,-70],[-126,20,-132]]]){const A0=V(...z(a)),D=V(...z(b)).sub(A0),at=k=>A0.clone().addScaledVector(D,k).toArray();A.tube([at(0),at(.52)],z([5,5.4]),6,P.cuir);A.tube([at(.5),at(.56),at(.76)],z([6,7.4,7]),6,P.or);A.tube([at(.75),at(.87),at(1.1)],z([5.6,10.4,.6]),6,PEINTURE,{plat:.7})}
  return A.geometrie()};
 // La mèche qui tombe à sa gauche : souple, de plus en plus vers la pointe.
 const meche=()=>{const A=atelier();A.tube([[70,24,36],[84,-4,34],[92,-26,30],[86,-52,32],[72,-74,42],[88,-96,54],[104,-114,58],[92,-136,58],[78,-150,60],[92,-168,62],[82,-186,66]].map(p=>z(p)),z([14,24,25,20,16,16,16,12,10.5,8,2]),6,P.cheveu,{plat:.75,ao:(k,j)=>((k+j)%3)*.09,mou:p=>borne((10-p[1]/Z)/170)**1.3});return A.geometrie()};

 const carre=(v,e=.86)=>sign(v)*abs(v)**e,anneau=(y,x,av,ar,n=16)=>Array.from({length:n},(_,i)=>{const a=(i-.5)*TAU/n,c=carre(cos(a));return u([x*carre(sin(a)),y,c>0?c*av:c*ar])});
 // Hauteur, demi-largeur, avant, arrière.
 const TORSE=[[62,31.5,31,16],[78,29,30,14.5],[94,32.5,35.5,17.5],[110,38.5,44,22],[124,43,48,26.5],[138,46,42.5,29.5],[151,50,31,29],[161,54,22.5,25],[168,51,17,20.5],[172,34,14.5,17.5]];
 const BASSIN=[[-34,9,14,13],[-25,30,29,30],[-9,45,35,34],[9,46.5,37.5,34],[25,43,37.5,30],[42,36.5,34,22],[57,31.5,31,17],[66,30,30,15.5]];
 // Le décolleté, bordé d'or : du col à la broche.
 const COU=[[-27,176],[-31.5,163],[-21.5,145],[-6.5,118],[0,106]];
 // Les basques du gilet : [angle en haut, angle en bas, hauteur du bas], devant (0) vers l'arrière (PI).
 const BASQUES=[[.1,.62,4],[.55,.96,25],[1.1,1.32,43],[1.7,1.72,42],[2.3,2.3,22],[2.78,2.74,2],[3.04,3.08,42]];
 const NOEUD=[-44,30,16];

 // ── La ceinture : trois pans qui filent derrière elle. Dessinés de profil : x vers l'avant du corps, y vers le haut.
 const lame=(pts,larg,zz)=>pts.map(([x,y],j)=>{const a=pts[max(0,j-1)],b=pts[min(pts.length-1,j+1)],l=hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/l,(b[0]-a[0])/l];return [-1,0,1].map(q=>u([NOEUD[0]+x+n[0]*q*larg[j],NOEUD[1]+y+n[1]*q*larg[j],NOEUD[2]+zz*min(1,j/3)]))});
 const PANS=[
  {repos:[[0,-6],[-14,-36],[-28,-68],[-42,-100],[-58,-132],[-74,-162],[-92,-190],[-112,-214]],vol:[[0,-4],[-34,-10],[-70,-8],[-106,-18],[-142,-16],[-178,-28],[-212,-28],[-246,-42]],larg:[7,14,21,26,27,23,15,1.4],z:8,taches:[[1,4.4,.5,'c'],[.7,5.4,.34,'v'],[1.3,2.6,.3,'c']]},
  {repos:[[-4,0],[-30,-22],[-58,-44],[-86,-68],[-112,-94],[-136,-122]],vol:[[-4,2],[-38,8],[-74,4],[-110,10],[-146,2],[-184,8]],larg:[6,12,18,20,15,1.3],z:-4,taches:[[1,3.2,.4,'c']]},
  {repos:[[-2,-4],[-22,-36],[-42,-66],[-64,-98],[-88,-128],[-112,-160]],vol:[[-2,-2],[-34,-20],[-70,-30],[-104,-48],[-138,-56],[-174,-76]],larg:[6,12,18,21,16,1.3],z:2,taches:[]}];
 const peauPan=({repos,taches})=>{const A=atelier(),R=repos.length;for(let j=1;j<R;j++)for(let i=0;i<2;i++)for(const s of [-1,1]){const q=[[i,j-1],[i+1,j-1],[i+1,j],[i,j]].map(([x,y])=>[x,y,y===R-1?0:x===1?s*2.2:s]),o={ao:(i?-.06:.2)+(j%2)*.08+(s<0?.1:0),tag:'pan'},F=l=>A.tri(...l.map(k=>q[k]),P.rouge,{...o,uv:l.map(k=>[q[k][0],q[k][1]])});if(s>0){F([0,3,2]);F([0,2,1])}else{F([0,2,3]);F([0,1,2])}}
  A.lisser();
  // Une âme pleine entre les deux faces : sans elle, le bord des taches laisse voir le jour.
  for(let j=1;j<R;j++)for(let i=0;i<2;i++){const q=[[i,j-1,0],[i+1,j-1,0],[i+1,j,0],[i,j,0]];for(const l of [[0,1,2],[0,2,3],[0,2,1],[0,3,2]])A.tri(...l.map(k=>q[k]),P.rouge,{ao:.2})}
  taches.forEach(([x,y,r,c],i)=>A.decouper('pan',giclure(x,y,r,i+2.4,{ex:.7,biais:1.3}),TACHES[c]));return A.geometrie()};

 // Un poing serré sur le manche : y le suit, pouce vers les poils. Ongles verts.
 const doigt=(j,ongle=4)=>j>=ongle?PEINTURE:P.peau;
 const PIECES={
  oreilles(){
   const A=atelier();
   for(const s of [-1,1]){const or=(x,k)=>[[-41,5],[-34,11],[-20,13],[-10,8],[-9,-3],[-18,-11],[-33,-8]].map(([y,q])=>V(...z([s*x,-25+(y+25)*k,-3+(q+1)*k])));A.gaine([or(43,.8),or(55,1),or(58,.86)],P.peau);A.gaine([or(57.7,.56),or(59.4,.44)],P.peau,{ao:.6})}
   return A.geometrie();
  },
  veste(){
   const A=atelier(),xy=p=>[p[0],p[1]],deux=l=>l.flatMap(f=>[f,f.map(([x,y])=>[-x,y])]);
   A.hull([[158,24,16,18],[170,17,15,14.5],[182,14,13.5,12],[206,13,13,12]].map(r=>anneau(...r,10)),P.peau,{ao:(i,j)=>j>1?.34:.12});
   A.hull(TORSE.map(r=>anneau(...r)),P.vert,{bas:false,haut:false,uv:xy,tag:i=>i<5||i>12?'devant':'dos',ao:(i,j)=>(i+2*j)%5?0:.13});A.lisser();
   A.decouper('devant',px(COU.slice(1).flatMap((b,i)=>{const a=COU[i];return [[a,b,[0,b[1]],[0,a[1]]],[[-a[0],a[1]],[-b[0],b[1]],[0,b[1]],[0,a[1]]]]})),P.peau);
   A.decouper('devant',px(trait([[0,136],[-1,112]],.8)),P.peau,{ao:.5,seul:[P.peau]});A.decouper('devant',px(deux(trait([[-24,158],[-5,154]],.8))),P.peau,{ao:.34,seul:[P.peau]});
   A.decouper('devant',px(deux(trait(COU,2.3))),P.or);
   A.decouper('devant',px([[[-4,90],[4,90],[8,62],[-8,62]]]),P.creme);
   // Le dos : le grand soleil, sur une goutte crème qui s'étrangle à la taille.
   A.decouper('dos',px([[[-31,169],[31,169],[40,152],[37,132],[11,78],[-11,78],[-37,132],[-40,152]],[[-11,79],[11,79],[14,60],[-14,60]]]),P.creme);
   A.decouper('dos',px(Array.from({length:8},(_,i)=>{const a=i*TAU/8,l=i%2?31:36,p=(r,t)=>[r*sin(a+t),126+r*cos(a+t)];return [[p(16,-.3),p(16,.3),p(24,.3),p(24,-.06)],[p(24,-.06),p(24,.3),p(l*.92,-.04)],[p(24,.12),p(24,.3),p(l+3,.12),p(l*.86,-.06)]]}).flat()),P.raie);
   A.decouper('dos',px([Array.from({length:12},(_,i)=>[12.5*cos(i*TAU/12),126+12.5*sin(i*TAU/12)])]),P.or);
   // La hanche, et le tour de ceinture rouge qui descend vers le nœud.
   A.hull(BASSIN.map(r=>anneau(...r)),P.orange,{ao:(i,j)=>j===1?.3:(i+2*j)%5?0:.12});
   const tour=(dy,e)=>Array.from({length:18},(_,i)=>{const a=(i-.5)*TAU/18,y=36+dy+5*sin(a)*(sin(a)<0?1.4:.3),[w,av,ar]=table(BASSIN,y),c=carre(cos(a));return u([(w+e)*carre(sin(a)),y,c>0?c*(av+e):c*(ar+e)])});
   A.hull([tour(-13,.5),tour(-11,3.4),tour(-3,4.4),tour(5,3.8),tour(12,.8)],P.rouge,{bas:false,haut:false,ao:(i,j)=>(i+j*2)%3?.02:.2});
   A.gaine([[-9,9],[-4,16],[4,17.5],[10,13],[13,5]].map(([d,r],j)=>Array.from({length:8},(_,i)=>{const a=(i+j*.25)*TAU/8;return V(...u([NOEUD[0]-d*.6+r*cos(a)*.8,NOEUD[1]+r*sin(a),NOEUD[2]+d*.8+r*cos(a)*.6]))})),P.rouge,{ao:(k,j)=>(k>>1)%2?.18:0});
   A.tube([[-54,40,26],[-55,30,30],[-49,20,30]].map(p=>u(p)),u([5,8,5]),5,P.rouge,{ao:.1});
   // La broche : un petit soleil d'or au cœur rouge.
   const disque=(r,z0,z1,pal,n=10)=>A.gaine([[z0,r],[z1,r*.86],[z1+1.4,r*.4]].map(([d,q])=>Array.from({length:n},(_,i)=>{const a=(i+.5)*TAU/n;return V(...u([q*cos(a),97+q*sin(a),d]))})),pal);
   disque(12.5,33,41,P.or);disque(8,40,43,P.rouge);
   for(const s of [-1,1])for(const h of [-1,1])A.tube([[s*8,97+h*5,37],[s*17,97+h*7,35.5],[s*21,97+h*14,33],[s*26,97+h*11,32]].map(p=>u(p)),u([4,4.6,3.8,1.6]),5,P.or);
   // Le grand col : bas et haut, de l'avant au milieu du dos, puis l'autre côté.
   const B=[[-31,162,15],[-36,164,1],[-31,169,-13],[-17,172,-21],[0,173,-23]],H=[[-46,190,26],[-46,190,2],[-38,189,-19],[-20,188,-32],[0,188,-35]],col=l=>[...l,...l.slice(0,-1).reverse().map(([x,y,q])=>[-x,y,q])],b=col(B),h=col(H),L=(i,k,e)=>{const p=b[i].map((v,c)=>mix(v,h[i][c],k)),r=hypot(p[0],p[2]);return [p[0]*(1-e/r),p[1],p[2]*(1-e/r)]};
   for(let i=1;i<b.length;i++)for(const [k0,k1] of [[0,.78],[.78,1]])for(const e of [0,2.6]){const f=[L(i-1,k0,e),L(i,k0,e),L(i,k1,e),L(i-1,k1,e)].map(u),pal=k0||0?P.or:e?P.doublure:P.vert,o={ao:(i%2)*.1};if(e){A.tri(f[0],f[1],f[2],pal,o);A.tri(f[0],f[2],f[3],pal,o)}else{A.tri(f[0],f[2],f[1],pal,o);A.tri(f[0],f[3],f[2],pal,o)}}
   for(const i of [0,b.length-1])for(const [k0,k1] of [[0,1]]){const f=[L(i,k0,0),L(i,k1,0),L(i,k1,2.6),L(i,k0,2.6)].map(u);for(const l of [[0,1,2],[0,2,3],[0,2,1],[0,3,2]])A.tri(...l.map(k=>f[k]),P.or)}
   for(const s of [-1,1])A.tube([b[s<0?0:8],h[s<0?0:8]].map(p=>u(p)),u([2.4,2.2]),4,P.or);
   return A.geometrie();
  },
  // Les basques : à part, pour que les cuisses les poussent au lieu de les traverser.
  basques(){
   const A=atelier(),R=4,cols=[...BASQUES,...BASQUES.slice().reverse().map(([a,b,y])=>[TAU-a,TAU-b,y])],pt=([a0,a1,y1],r,e)=>{const k=r/R,y=mix(80,y1,k),a=mix(a0,a1,k),[w,av,ar]=table(BASSIN,y),d=3+6.5*k-e,c=carre(cos(a));return u([-(w+d)*carre(sin(a)),y,c>0?c*(av+d):c*(ar+d)])};
   for(let c=1;c<cols.length;c++){if(c===7)continue;for(let r=1;r<=R;r++)for(const e of [0,1.8]){const f=[pt(cols[c-1],r-1,e),pt(cols[c],r-1,e),pt(cols[c],r,e),pt(cols[c-1],r,e)],pal=e?P.doublure:P.vert,o={ao:((c+r)%3?0:.12),mou:p=>borne((78-p[1]/U)/60),tag:e?'':'basque'},F=l=>A.tri(...l.map(k=>f[k]),pal,{...o,uv:l.map(k=>[f[k][0]/U,f[k][1]/U])});if(e){F([0,2,1]);F([0,3,2])}else{F([0,1,2]);F([0,2,3])}}}
   A.lisser();A.decouper('basque',giclure(-31,53,4.6,1.7,{biais:1}),TACHES.c);A.decouper('basque',giclure(26,48,5,5.2,{biais:1.6,long:1.8}),TACHES.v);
   // Le liseré crème suit le bord ouvert et le bas.
   const mou={mou:p=>borne((78-p[1]/U)/60)},lis=l=>A.tube(l,l.map(()=>1.9*U),4,P.creme,mou);
   for(const [i,j] of [[0,6],[7,13]]){lis(Array.from({length:R+1},(_,r)=>pt(cols[i],r,.9)));lis(cols.slice(i,j+1).map(c=>pt(c,R,.9)));lis(Array.from({length:R+1},(_,r)=>pt(cols[j],r,.9)))}
   return A.geometrie();
  },
  bras(s){
   const A=atelier(),r=l=>l.map(([y,x,pli=.03],j)=>A.ring(y,x*U,x*U*.96,0,0,12,pli,j*1.7+(s>0?2:0))),tours=l=>[-TAU,0,TAU].flatMap(d=>l.map(f=>f.map(([a,y])=>[a+d,y])));
   A.hull(r([[-.27,8,0],[-.2,18,0],[-.04,21],[.16,25],[.4,30],[.6,31],[.74,27],[.83,20]]),P.creme,{haut:false,uv:'tour',tag:'manche',ao:(i,j)=>i%2?.14:0});A.lisser();
   for(let i=0;i<6;i++){const a=(i+.35)*TAU/6;A.decouper('manche',tours([rect(a-.17,a+.17,-.3,.84)]),P.or);A.decouper('manche',tours([rect(a-.115,a+.115,-.3,.84)]),P.raie)}
   for(const [a,y,q,g,c] of s>0?[[0,.24,.46,1.4,'b'],[1.3,.5,.36,2.6,'m'],[4.2,.36,.32,3.1,'t']]:[[1.4,.36,.44,4.4,'m'],[.2,.16,.2,5.7,'t'],[4.4,.5,.3,6.2,'j']])A.decouper('manche',tours(giclure(a,y,q,g,{ey:.62,biais:.7,long:1.9})),TACHES[c]);
   A.hull(r([[.8,14,0],[.81,22,0],[.88,25.5,0],[.98,25,0],[1.05,20,0],[1.06,11,0]]),P.vert,{bas:false,haut:false,ao:(i,j)=>(i+j)%3?0:.16});
   for(let i=0;i<3;i++){const a=.5+i*TAU/3,d=V(sin(a),0,cos(a)),t=V(cos(a),0,-sin(a));A.gaine([[25,5.4],[27.4,3.4],[28.4,.6]].map(([e,q])=>Array.from({length:6},(_,k)=>{const b=k*TAU/6;return d.clone().multiplyScalar(e*U).addScaledVector(t,q*cos(b)*U).add(V(0,.93+(q*sin(b)*(sin(b)<0?1.4:.9))*U/.4,0))})),P.or)}
   return A.geometrie();
  },
  'avant-bras'(){
   const A=atelier(),r=(l,n=8)=>l.map(([y,x,q=x])=>A.ring(y,x*U,q*U,0,0,n));
   A.hull(r([[-.1,9],[.03,12.4],[.2,13.4,13],[.42,12,11.4],[.7,9.8,9.2],[1.02,8.6,8]]),P.peau,{ao:(i,j)=>(i+2*j)%5?0:.15});
   A.hull(r([[.44,11],[.445,13.4],[.6,12.4],[.76,11.4],[.93,10.6],[.935,8]],9),P.bande,{uv:'tour',tag:'bande',bas:false,haut:false,ao:(i,j)=>i%3?0:.12});A.lisser();
   A.decouper('bande',[.52,.6,.68,.76,.84].map((y,i)=>[[-1,y-.03],[TAU+1,y+.035],[TAU+1,y+.047],[-1,y-.018]]),P.bande,{ao:.5});
   for(const [y,x] of [[.43,14],[.66,12.9],[.93,11.6]])A.hull(r([[y-.012,x-2],[y-.008,x+.9],[y+.03,x+.7],[y+.034,x-2]],9),P.or,{bas:false,haut:false});
   return A.geometrie();
  },
  poing(s){
   const A=atelier(),q=v=>v*s,sec=(x,hy,hz,cz)=>[[1,.5],[.5,1],[-.5,1],[-1,.5],[-1,-.5],[-.5,-1],[.5,-1],[1,-.5]].map(([a,b])=>V(x,a*hy,q(cz+b*hz)));
   A.gaine([sec(-.02,.03,.027,0),sec(.03,.047,.034,.008),sec(.085,.068,.034,.026),sec(.135,.067,.025,.04)],P.peau);
   for(let i=0;i<4;i++){const y=.05-i*.033,k=[1,1.06,1,.9][i];A.tube([[.115,y,q(.05)],[.16*k,y,q(.036)],[.174*k,y,q(-.008)],[.15*k,y,q(-.046)],[.095,y,q(-.052)],[.074,y,q(-.036)]],[.018,.0195,.019,.018,.0165,.011],5,(m,j)=>doigt(j,5),{ao:i%2?.16:0})}
   A.tube([[.02,.03,q(-.02)],[.06,.066,q(-.034)],[.105,.082,q(-.05)],[.13,.08,q(-.052)],[.15,.072,q(-.05)]],[.024,.0225,.02,.018,.011],5,(m,j)=>doigt(j),{});
   return A.geometrie();
  },
  main(s){ // ouverte, souple, longs doigts
   const A=atelier(),o=(x,hy,hz)=>[[1,.55],[.55,1],[-.55,1],[-1,.55],[-1,-.55],[-.55,-1],[.55,-1],[1,-.55]].map(([a,b])=>[x,a*hy,b*hz]);
   A.hull([o(-.02,.028,.025),o(.04,.048,.032),o(.12,.066,.03),o(.155,.064,.022)],P.peau);
   for(let i=0;i<4;i++){const y=.049-i*.0325,l=[.14,.162,.15,.118][i],e=1+[.5,.2,.2,.5][i];A.tube([[.14,y,0],[.155+l*.4,mix(y,y*e,.45),s*-.004],[.155+l*.72,y*e*.98,s*-.02],[.155+l*.86,y*e,s*-.034],[.155+l,y*e,s*-.048]],[.0175,.017,.015,.0135,.007],5,(m,j)=>doigt(j),{ao:i%2?.12:0})}
   A.tube([[.02,.033,0],[.066,.08,s*-.02],[.11,.11,s*-.036],[.132,.117,s*-.044],[.152,.122,s*-.054]],[.024,.022,.0185,.016,.009],5,(m,j)=>doigt(j),{ao:.05});
   return A.geometrie();
  },
  cuisse(s){
   const A=atelier(),r=l=>l.map(([y,x,q],j)=>A.ring(y,x*U,q*U,0,0,10,j>1&&j<l.length-1?.025:0,j)),tours=l=>[-TAU,0,TAU].flatMap(d=>l.map(f=>f.map(([a,y])=>[a+d,y])));
   A.hull(r([[-.14,11,11],[-.05,23,22],[.08,30.5,29],[.26,32,30],[.5,30.5,28.5],[.76,29,27],[1,28.5,27],[1.08,17,16]]),P.orange,{uv:'tour',tag:'toile',ao:(i,j)=>(i+2*j)%5?0:.15});A.lisser();
   for(const [a,y,q,g,c] of s>0?[[.95,.3,.66,1.2,'b'],[.45,.6,.36,2.2,'t'],[1.75,.74,.26,2.9,'j'],[4.4,.4,.5,3.7,'t'],[-.1,.84,.26,6.6,'m']]:[[1.6,.42,.74,4.1,'m'],[.85,.2,.3,5.2,'v'],[2.1,.78,.38,5.8,'v'],[.3,.72,.3,7.1,'c'],[4.3,.5,.44,7.7,'j']])A.decouper('toile',tours(giclure(a,y,q,g,{ey:.4,biais:.9,long:1.8,n:8})),TACHES[c]);
   return A.geometrie();
  },
  // Sous le pantalon : le genou, le mollet et la tige de la bottine.
  jambe(){
   const A=atelier(),r=l=>l.map(([y,x])=>A.ring(y,x*U,x*U,0,0,9));
   A.hull(r([[-.08,17],[.02,27],[.14,27]]),P.orange);A.hull(r([[.6,14],[.7,17],[.9,16],[1.06,15.6]]),P.cuir,{ao:.1});return A.geometrie();
  },
  // Le bas évasé et son soufflet vert plissé, tenu par une goutte d'or. Le tissu a du retard et se couche sur le sol au lieu d'y entrer.
  evase(s){
   const A=atelier(),n=16,c0=s<0?.4:PI-.4,l=[[-.05,20],[.03,28.5],[.14,28.5],[.32,30],[.52,34],[.74,41],[.94,48],[1.02,49]],mou=p=>borne((p[1]-.25)/.77)**1.4,ann=(l,d=0)=>l.map(([y,x],j)=>A.ring(y,(x-d)*U,(x*.96-d)*U,0,0,n,j>2?.02:0,2));
   A.hull(ann(l),P.orange,{bas:false,haut:false,uv:'tour',tag:'toile',mou,ao:(i,j)=>i%3?0:.13});A.hull(ann(l.slice(4).reverse(),1.2),P.orange,{bas:false,haut:false,mou,ao:.55});A.lisser();
   const f=(e0,e1)=>[[c0+e0*.08,.06],[c0+e1*.08,.06],[c0+e1*1.22,1.03],[c0+e0*1.22,1.03]],tours=l=>[-TAU,0,TAU].flatMap(d=>l.map(f=>f.map(([a,y])=>[a+d,y])));
   A.decouper('toile',tours([f(-1,1)]),P.vert);for(let i=-3;i<4;i++)A.decouper('toile',tours([f(i/3.6-.08,i/3.6+.07)]),P.vert,{ao:.42});
   for(const [a,y,q,g,c] of s>0?[[1.45,.46,.26,1.9,'c'],[1.55,.8,.36,2.7,'m'],[-.5,.42,.26,3.9,'j'],[4.6,.6,.42,4.6,'j'],[.1,.88,.26,8.1,'j']]:[[1.8,.4,.34,5.1,'j'],[1.55,.74,.32,6.4,'c'],[3,.86,.26,7.4,'v'],[4.5,.7,.4,8.8,'m']])A.decouper('toile',tours(giclure(a,y,q,g,{ey:.4,biais:1.2,long:1.7})),TACHES[c]);
   const d=V(sin(c0),0,cos(c0)),t=V(cos(c0),0,-sin(c0));A.gaine([[27,6.4],[31.6,4.4],[33,.8]].map(([e,q])=>Array.from({length:7},(_,k)=>{const b=(k+.5)*TAU/7-PI/2,hb=sin(b);return d.clone().multiplyScalar(e*U).addScaledVector(t,q*cos(b)*(hb>.3?.45:1)*U).add(V(0,.07-q*hb*(hb>0?2.1:1)*U/.67,0))})),P.or);
   return A.geometrie();
  },
  pied(h){ // bottine à talon ; la cheville est l'articulation, la semelle est à -50
   const A=atelier(),S=[[-22,0],[-20,11],[-8,15.4],[12,16],[34,18.4],[52,16.4],[62,9.6],[64.5,0]],tour=[...S.slice(1),...S.slice(0,-1).reverse().map(([x,q])=>[x,-q])],nez=x=>max(0,x-8)/56;
   const an=(y,k,f=x=>x)=>tour.map(([x,q])=>[f(x)*U,(typeof y==='function'?y(x):y)*h,q*k*U]);
   A.hull([an(x=>x>4?-50:-46,.96),an(x=>-44,1.02)],P.cuir,{haut:false,ao:.5});
   A.hull([[-23,-50,.9],[-23,-43,1]].map(([x0,y,k])=>[[x0,0],[x0+2,11],[x0+13,14.6],[x0+22,13],[x0+22,-13],[x0+13,-14.6],[x0+2,-11]].map(([x,q])=>[x*U,y*h,q*k*U])),P.cuir,{ao:.4});
   A.hull([an(-44,1),an(x=>-34-nez(x)*4,1.02),an(x=>-22-nez(x)*14,.92,x=>min(x*.97,61)),an(x=>-10-nez(x)*19,.8,x=>max(-18,min(x,38))),an(2,.92,x=>max(-15.5,min(x,15.5)))],P.cuir,{bas:false,ao:(i,j)=>(i+2*j)%5?0:.18});
   A.hull([an(-1,.94,x=>max(-16.5,min(x,16.5))),an(6,.96,x=>max(-16.5,min(x,16.5)))],P.cuir,{haut:false,bas:false});
   return A.geometrie();
  },
  // ── Le grand pinceau. Origine au bout des poils, manche vers +y.
  club(){
   const A=atelier(),r=l=>l.map(([y,x])=>A.ring(y,x,x,0,0,8));
   A.hull(r([[.9,.028],[1,.036],[1.9,.034],[2.9,.031],[3.06,.034],[3.1,.022]]),BOIS,{uv:'tour',tag:'manche',ao:(i,j)=>i%3?0:.2});A.lisser();
   const F=Object.values(TACHES);for(let i=0;i<13;i++)A.decouper('manche',giclure((i*2.1)%6,1.05+i*.148,.9,i+1.5,{ey:.06,n:5,long:1.2}),F[i%6]);
   A.hull(r([[.56,.062],[.575,.074],[.66,.066],[.8,.046],[.94,.041],[.95,.03]]),P.or,{ao:(i,j)=>j===2?.14:0});A.hull(r([[.7,.066],[.705,.07],[.73,.068],[.735,.05]]),P.or,{ao:.35});
   return A.geometrie();
  },
  'club-pinceau'(){const A=atelier(),S=[[.6,.055,0],[.5,.088,0],[.38,.1,0],[.27,.094,0],[.14,.062,.012],[.03,.026,.034],[-.03,.002,.05]];A.gaine(S.map(([y,q,x],j)=>Array.from({length:8},(_,i)=>{const a=(i+.5)*TAU/8;return V(x+q*cos(a),y+(j===2||j===3?(i%2?.035:-.035):0),q*sin(a)*.8)})),(k,j)=>j<3?SOIE:PEINTURE,{ao:(k,j)=>k%2?.12:0});return A.geometrie()},
  'club-lance'(){const A=atelier(),S=[[.6,.055],[.52,.076],[.42,.07],[.3,.046],[.1,.03],[-.2,.018],[-.62,.001]];A.gaine(S.map(([y,q],j)=>Array.from({length:6},(_,i)=>{const a=(i+.5)*TAU/6;return V(q*cos(a),y+(j===2?(i%2?.03:-.03):0),q*sin(a))})),(k,j)=>j<3?SOIE:PEINTURE,{ao:(k,j)=>k%2?.14:0});return A.geometrie()},
  'club-ruban'(){const A=atelier();A.gaine([[.6,.055],[.5,.086],[.4,.084]].map(([y,q])=>Array.from({length:8},(_,i)=>{const a=(i+.5)*TAU/8;return V(q*cos(a),y+(y<.45?(i%2?.03:-.03):0),q*sin(a)*.8)})),SOIE,{ao:(k,j)=>k%2?.1:0});A.tube([[0,.42,0],[.004,.24,0],[.03,.08,0],[.09,-.04,0],[.17,-.07,0]],[.082,.07,.052,.03,.004],7,PEINTURE,{plat:.6,ao:(k,j)=>k%2?.12:0});return A.geometrie()},
  // Le bloc de peinture, encore un peu frais : arêtes rabattues, une coulure.
  'club-marteau'(){const A=atelier(),q=(y,h,l,b)=>[[h-b,l],[-h+b,l],[-h,l-b],[-h,-l+b],[-h+b,-l],[h-b,-l],[h,-l+b],[h,l-b]].map(([x,w])=>[x,y,w]);
   A.hull([q(-.36,.27,.21,.05),q(-.3,.33,.27,.05),q(.32,.35,.29,.05),q(.39,.28,.22,.05)],PEINTURE,{ao:(i,j)=>[0,.14,.04,.2][i%4]});A.gaine([[.6,.055],[.5,.08],[.36,.1]].map(([y,r])=>Array.from({length:8},(_,i)=>{const a=(i+.5)*TAU/8;return V(r*cos(a),y,r*sin(a))})),SOIE);
   A.tube([[-.35,.2,.1],[-.37,.06,.1],[-.36,-.12,.1]],[.03,.045,.02],5,PEINTURE);return A.geometrie()},
  // ── Le petit lion ailé. x vers l'avant, y vers le haut, les pattes au sol. Longueurs dans l'unité du jeu.
  'lion-corps'(){
   const A=atelier(),o=(x,y,hy,hz,n=8)=>Array.from({length:n},(_,i)=>{const a=(i+.5)*TAU/n;return V(x,y+hy*sin(a),hz*cos(a))});
   A.gaine([o(-.25,.32,.05,.05),o(-.2,.31,.1,.085),o(-.06,.3,.095,.085),o(.1,.32,.12,.1),o(.19,.36,.09,.08)],SOIE,{ao:(k,j)=>(k+j)%4?0:.14});return A.geometrie();
  },
  // La tête, origine au cou : la crinière verte en flammes, le museau crème.
  'lion-tete'(){
   const A=atelier(),o=(x,y,hy,hz,n=9,d=0)=>Array.from({length:n},(_,i)=>{const a=(i+.5)*TAU/n,p=1+d*(i%2?1:-1);return V(x,y+hy*sin(a)*p,hz*cos(a)*p)});
   A.gaine([o(-.1,.0,.07,.06),o(-.06,.03,.16,.14,9,.1),o(.02,.07,.19,.165,9,.12),o(.08,.1,.15,.13,9,.08),o(.1,.1,.08,.08)],PEINTURE,{ao:(k,j)=>(k%2?.18:0)});
   A.gaine([o(.07,.09,.09,.085),o(.14,.085,.082,.075),o(.2,.055,.052,.05),o(.245,.05,.034,.036)],SOIE,{ao:(k,j)=>(k+j)%3?0:.1});
   A.gaine([o(.235,.07,.018,.022,6),o(.256,.066,.01,.014,6)],uni(0x4a2a22));
   for(const s of [-1,1]){A.gaine([[0,.03],[.05,.004]].map(([h,r])=>Array.from({length:5},(_,i)=>{const a=i*TAU/5;return V(.05+r*cos(a),.21+h,s*.085+r*sin(a))})),SOIE);A.tube([[.17,.105,s*.05],[.195,.1,s*.05]],[.014,.012],5,uni(0x2a1812));A.tube([[.14,.13,s*.05],[.2,.118,s*.048]],[.012,.006],4,PEINTURE)}
   // Ses mèches : deux couronnes de flammes couchées vers l'arrière, la plus haute en houppe.
   for(let c=0;c<2;c++)for(let i=0;i<10;i++){const a=(i+c*.5)*TAU/10,h=sin(a),k=cos(a),r=c?.15:.13,l=.1+.05*abs(sin(i*2.3+c))+.05*max(0,h),p=(q,d)=>[.05-.08*c+d,.075+(r+l*q)*h,(r*.9+l*q*.75)*k];A.tube([p(-.3,.03),p(.4,-.02),p(.8,-.08),p(1.05,-.05)],[.045,.055,.035,.002],4,(i+c)%3?PEINTURE:[0x055c43,0x0a8f69,0x14b486,0x5fe0bb],{tour:i,ao:(k,j)=>k%2?.14:0})}
   return A.geometrie();
  },
  'lion-patte'(){const A=atelier();A.tube([[0,.02,0],[.005,-.1,0],[-.01,-.2,0],[.0,-.29,0]],[.055,.045,.03,.032],6,SOIE,{ao:(k,j)=>k%2?.1:0});A.tube([[-.02,-.295,0],[.03,-.3,0],[.065,-.305,0]],[.03,.034,.018],6,SOIE);return A.geometrie()},
  // Une aile : trois rangs de plumes. Elle s'ouvre autour de x.
  'lion-aile'(){const A=atelier();for(let i=0;i<7;i++){const k=i/6,a=mix(2.62,1.72,k),l=mix(.5,.3,abs(k-.35)),b=[mix(-.07,.05,k),0,0],p=q=>[b[0]+l*q*cos(a),l*q*sin(a),.012*i];A.ruban([p(0),p(.45),p(.85),p(1)],[.03,.05,.042,.004],.009,[0,0,1],SOIE,{ao:(i%2)*.16})}for(let i=0;i<5;i++){const k=i/4,a=mix(2.5,1.8,k),b=[mix(-.06,.05,k),0,0],p=q=>[b[0]+.24*q*cos(a),.24*q*sin(a),.075];A.ruban([p(0),p(.6),p(1)],[.03,.042,.006],.01,[0,0,1],SOIE,{ao:.08+(i%2)*.12})}A.tube([[-.06,-.01,.03],[.05,.0,.03],[.08,.1,.03]],[.03,.036,.012],5,SOIE);return A.geometrie()},
  'lion-queue'(){const A=atelier();A.tube([[0,0,0],[-.1,-.02,0],[-.18,.04,0],[-.2,.14,0]],[.022,.017,.015,.014],5,SOIE);A.gaine([[.1,.02],[.16,.055],[.22,.05],[.31,.002]].map(([y,r],j)=>Array.from({length:6},(_,i)=>{const a=(i+j*.5)*TAU/6;return V(-.2+r*cos(a),y,r*sin(a))})),PEINTURE,{ao:(k,j)=>k%2?.16:0});return A.geometrie()},
  // ── Ce qui quitte ses mains (alessia/effets.js). La bille de peinture, rayon 1, une bande claire pour la voir rouler.
  bille(){const A=atelier();A.gaine([-.98,-.75,-.3,.25,.7,.98].map(y=>Array.from({length:9},(_,i)=>{const a=i*TAU/9,r=(1-y*y)**.5;return V(r*cos(a),r*sin(a),y)})),(k,j)=>(k+j)%4===0?uni(0xa2f7da):(k*3+j)%5===1?uni(0x077a56):PEINTURE,{ao:(k,j)=>k%3?0:.12});return A.geometrie()},
  // Le pan de fresque, posé au sol, face à la caméra : marbre vert, cadre de plâtre, une sentinelle en bas-relief.
  fresque(){
   const A=atelier(),MARBRE=[0x04563f,0x077a56,0x0b8f67,0x14a87c],PLATRE=[0x7f9c80,0xb9cfa8,0xe3ebc9,0xf8f8e4],CADRE=[0x0a7354,0x12936c,0x2fb78c,0x7fdcba],pave=(x,y,w,h,z,e,pal,b=.03)=>{const r=(q,i)=>[[-w+i,-h+i],[w-i,-h+i],[w-i,h-i],[-w+i,h-i]].map(([a,c])=>V(x+a,y+c,q));A.gaine([r(z-e,0),r(z+e-b,0),r(z+e,b)],pal,{ao:(k,j)=>[.16,.04,0,.08][k%4]})};
   pave(0,.09,.62,.09,0,.26,CADRE);pave(0,1.32,.52,1.16,0,.16,MARBRE);pave(0,2.55,.6,.08,0,.24,CADRE);pave(0,2.68,.36,.07,0,.18,PLATRE);
   for(const s of [-1,1])pave(s*.47,1.32,.055,1.14,.1,.12,CADRE);pave(0,.26,.42,.055,.12,.1,PLATRE);pave(0,2.36,.42,.055,.12,.1,PLATRE);
   const o=(x,y,rx,rz,n=8)=>Array.from({length:n},(_,i)=>{const a=(i+.5)*TAU/n;return V(x+rx*cos(a),y,.17+rz*sin(a))}),g=(l,pal=PLATRE)=>A.gaine(l.map(q=>o(...q)),pal,{ao:(k,j)=>(k+j)%3?0:.14});
   for(const s of [-1,1]){g([[s*.13,.34,.08,.09],[s*.12,.62,.055,.08],[s*.1,.95,.085,.1]]);g([[s*.24,1.72,.075,.09],[s*.29,1.42,.06,.09],[s*.24,1.16,.05,.1]])}
   g([[0,.88,.24,.12],[0,1.18,.17,.12]],MARBRE);g([[0,1.14,.17,.13],[0,1.4,.2,.15],[0,1.68,.26,.15],[0,1.8,.12,.11]]);
   g([[0,1.8,.07,.09],[0,1.92,.1,.12],[0,2.04,.11,.13],[0,2.14,.07,.09]]);g([[0,2.06,.13,.14],[0,2.16,.1,.12],[0,2.27,.03,.06]],MARBRE);
   A.gaine([[.0,.02],[.2,.05],[.21,.02]].map(([r,e])=>Array.from({length:9},(_,i)=>{const a=i*TAU/9;return V(-.26+r*cos(a),1.2+r*1.15*sin(a),.26+e)})),PEINTURE,{ao:(k,j)=>k%2?.12:0});A.tube([[.29,.4,.24],[.29,2.2,.24]],[.02,.02],5,PLATRE);
   return A.geometrie();
  },
  // Le bras de statue, le long de +x depuis l'épaule : la manche d'abord, étirée quand il sort, puis le poing.
  'pierre-bras'(){const A=atelier(),P0=[0x7f9c80,0xb9cfa8,0xe3ebc9,0xf8f8e4],o=(x,r,n=8)=>Array.from({length:n},(_,i)=>{const a=(i+.5)*TAU/n;return V(x,r*cos(a),r*.9*sin(a))});A.gaine([o(-.05,.36),o(.2,.38),o(.45,.29),o(.7,.31),o(1,.22)],(k,j)=>j===1&&k%2?PEINTURE:P0,{ao:(k,j)=>(k+j)%3?0:.16});return A.geometrie()},
  'pierre-poing'(){const A=atelier(),P0=[0x7f9c80,0xb9cfa8,0xe3ebc9,0xf8f8e4],o=(x,y,z,h,l)=>[[-1,-.6],[-.6,-1],[.6,-1],[1,-.6],[1,.6],[.6,1],[-.6,1],[-1,.6]].map(([a,b])=>V(x,y+a*h,z+b*l));
   A.gaine([o(-.08,0,0,.2,.18),o(.08,.02,0,.27,.23),o(.34,.02,0,.29,.25),o(.42,.02,0,.24,.2)],P0,{ao:(k,j)=>(k+j)%3?0:.12});for(let i=0;i<4;i++)A.gaine([o(.3,.2-.13*i,.06,.058,.2),o(.5,.2-.13*i,.06,.06,.2),o(.56,.2-.13*i,.06,.04,.15)],P0,{ao:(i%2)*.12});A.tube([[.12,.24,.18],[.34,.2,.27],[.48,.06,.28]],[.08,.075,.05],6,P0);return A.geometrie()},
  // La pierre d'accroche : une volute arrachée à une corniche.
  volute(){const A=atelier(),P0=[0xb79c78,0xe2cda6,0xf6e6c4,0xfff7e2],b=[[-.28,.1],[-.16,.28],[.18,.3],[.34,.12],[.26,-.12],[-.2,-.1]];A.gaine([-.17,.17].map((z,j)=>b.map(([x,y],i)=>V(x+.03*sin(i*3+j),y+.02*cos(i*2+j),z))),P0,{ao:(k,j)=>k%2?.14:0});
   A.tube(Array.from({length:9},(_,i)=>{const a=-.4+i*.72,r=.2-.018*i;return [-.02+r*cos(a),-.12+r*sin(a),.03]}),[.075,.075,.07,.065,.06,.055,.05,.045,.04],6,P0,{ao:(k,j)=>k%2?.12:0});return A.geometrie()}
 };

 const cache={},geo=(nom,fn)=>cache[nom]??=fn();
 const humeur=p=>/^(hurt|held|lying|tumble|ko|flinch|stagger|defaite)/.test(p.anim)||p.stun>0?'mal':p.mine||(p.anim==='win'?'joie':p.act?.m||['heavy','heavyU','heavyD','ult'].includes(p.anim)?'hargne':'calme');
 // La forme des poils selon le coup. Une forme nouvelle naît pendant l'armé, à la moitié du geste.
 const FORMES={side:'lance',heavy:'lance',airF:'lance',airB:'lance',specialF:'lance',up:'ruban',heavyU:'ruban',airU:'ruban',specialU:'ruban',down:'marteau',heavyD:'marteau',airD:'marteau'};
 const forme=p=>{const a=p.act,k=p.hold?.key||a?.releaseKey,nom=FORMES[k==='specialF'?k:a?.m?a.key:''];if(!nom)return ['pinceau',1];const n=a?.t??99,P=a?.m?.prep||1,fin=a?.m?P+a.m.active+a.m.recovery*.55:999;if(n>fin)return ['pinceau',1];const c=a?.charging?a.charge/60:(a?.charge||0)/60;return n<P*.3?['pinceau',1]:[nom,(.35+.65*lisse((n-P*.3)/(P*.55)))*(1+.22*c)]};

 // ── Le lion. Il ne quitte pas sa peintre : posé derrière elle en garde, il passe devant pour frapper, au galop à la course, en vol dès qu'elle quitte le sol.
 // Un film donne sa place lui-même : p.lion.
 // Rend sa place [x, y], son allure et son inclinaison, dans le repère du corps (x vers l'adversaire).
 // de : sa place quand le geste a commencé.
 function placeDuLion(p,t,de){
  const a=p.anim,A=p.act,n=A?.t??0,m=A?.m,P=m?.prep||0;
  if(a==='jab3'&&m){const k=n<P?lisse((n-P*.35)/(P*.75)):1-lisse((n-P-m.active-1)/(m.recovery*.8));return {x:mix(n<P?de:.78,1.55,k),y:mix(0,.62,k)+.12*sin(PI*k),mode:k>.05?'bond':'garde',k,net:true}}
  if(a==='special'&&m){const k=n<P?lisse(n/(P*.7)):1-lisse((n-P-4)/14);return {x:n<P?mix(de,.62,k):mix(.78,.98,k),y:0,mode:'pousse',k,net:true}}
  if(p.act?.releaseKey==='grab'&&p.act.releaseDirection===-2){const k=1-lisse((n-10)/16);return {x:mix(de,.95,k),y:.45*k,mode:k>.05?'bond':'garde',k,net:true}}
  if(a==='win'&&p.fin===0)return {x:-.42,y:0,mode:'assis',k:1};
  if(a==='win'&&p.fin===1)return {x:.92,y:0,mode:'assis',k:1};
  if(a==='poster'||a==='win'||a==='defaite')return {x:a==='poster'?.86:.8,y:0,mode:'assis',k:1};
  if(a==='run')return {x:.95,y:0,mode:'galop',k:1};
  if(!p.ground||p.held||/^(hurt|tumble|ledge|double|specialU|rebirth)/.test(a))return {x:-.62,y:.95+.06*sin(t*5),mode:'vol',k:1};
  if(/^(lying|rise|tech|getup|techroll|riseroll|dodge|heavyD|down|dash)/.test(a))return {x:-1.05,y:0,mode:'garde',k:1};
  if(/^(side|heavy$|specialF|throw|grab|ult)/.test(a))return {x:-.2,y:0,mode:'garde',k:1};
  if(/^(jab2?|up|heavyU)$/.test(a))return {x:.78,y:0,mode:'garde',k:1};
  if(a==='specialD')return {x:.1,y:0,mode:'assis',k:1};
  return {x:-1.5,y:0,mode:'garde',k:1};
 }

 // Son pinceau, qui change de forme, et son lion : sur elle, ou sur le héros de l'Histoire qui a appris sa discipline.
 function compagnie(o,m,cle){
  const {visage:tete,club}=o.parts,piece=(nom,s='',...a)=>geo(nom+s+cle,()=>PIECES[nom](s,...a));
  const accroche=(hote,nom,g)=>{const f=new T.Mesh(g,m);f.name=nom;f.castShadow=true;f.onBeforeRender=(hote.onBeforeRender!==T.Object3D.prototype.onBeforeRender?hote:tete).onBeforeRender;hote.add(f);return f};
  club.material=m;club.geometry=piece('club');
  const bouts=Object.fromEntries(['pinceau','lance','ruban','marteau'].map(n=>[n,accroche(club,'club-'+n,piece('club-'+n))]));
  const brosse=p=>{const [nom,k]=forme(p);for(const n in bouts){const b=bouts[n];b.visible=n===nom;if(b.visible){b.scale.set(n==='lance'?1:n==='marteau'&&p.anim==='airD'?k*1.35:k,n==='marteau'?k:1,n==='lance'?1:k);if(n==='lance'){const l=k;b.scale.y=l;b.position.y=.58*(1-l)}else b.position.y=n==='marteau'?.4*(1-k):0}}};
  const lion=new T.Group(),L={};lion.name='lion';o.body.add(lion);
  {const g=(nom,hote,x,y,z,s=1)=>{const f=accroche(hote,nom,piece(nom));f.position.set(x,y,z);f.scale.z=s;return f};L.c=g('lion-corps',lion,0,0,0);L.t=g('lion-tete',L.c,.19,.42,0);L.q=g('lion-queue',L.c,-.25,.34,0);L.a=[1,-1].map(s=>g('lion-aile',L.c,.05,.41,s*.06,s));L.p=[[.12,1],[.12,-1],[-.17,1],[-.17,-1]].map(([x,s])=>g('lion-patte',L.c,x,.3,s*.065,s))}
  let suivi=null;
  const poserLion=(p,t)=>{
   lion.visible=!p.court&&!o.sansLion&&p.lion!==false;if(!lion.visible)return;
   if(suivi&&suivi.a!==p.anim){suivi.a=p.anim;suivi.de=suivi.x}
   const b=p.lion||placeDuLion(p,t,suivi?.de??-1.5),dt=suivi?t-suivi.t:1,neuf=!suivi||dt<0||dt>.3,k=neuf||b.net?1:1-Math.exp(-dt*(b.mode==='vol'?7:9));if(neuf)suivi={x:b.x,y:b.y,face:p.face,tour:0};
   if(p.face!==suivi.face){suivi.face=p.face;suivi.x*=-1;suivi.tour=PI}
   const avance=neuf?0:(b.x-suivi.x)*k;suivi.t=t;suivi.x+=(b.x-suivi.x)*k;suivi.y+=(b.y-suivi.y)*k;suivi.tour*=neuf?0:Math.exp(-dt*14);
   const vole=lisse(suivi.y/.3),mode=b.mode,pas=mode==='galop'?t*13:abs(avance)>.004&&!b.net?t*15:0,s=sin(t*2.3);
   lion.position.set(suivi.x,suivi.y+.03+(mode==='galop'?.07*abs(sin(pas)):0),b.z??-.16);lion.scale.setScalar(b.s??1);lion.rotation.set(0,suivi.tour,0);L.c.rotation.set(0,0,0);L.c.position.set(0,0,0);
   const pattes=(a,c,e,g)=>[a,c,e,g].forEach((v,i)=>L.p[i].rotation.set(0,0,v)),ailes=(ouvre,bat)=>L.a.forEach((o3,i)=>{o3.rotation.set((i?-1:1)*(ouvre+bat),0,0)});
   L.t.rotation.set(0,0,.03*s);L.q.rotation.set(.3*sin(t*3.1),0,.12*sin(t*2.4));
   if(mode==='bond'){pattes(1.35*b.k,.9*b.k,-1.1*b.k,-.8*b.k);ailes(.5,.5*sin(t*24));L.c.rotation.z=.18*b.k;L.t.rotation.z=.1}
   else if(mode==='pousse'){pattes(.7*b.k,.45*b.k,-.5*b.k,-.2*b.k);ailes(.2,0);L.c.rotation.z=-.1*b.k;L.t.rotation.z=-.2*b.k}
   else if(vole>.5){pattes(.4,.6,-.7,-.5);ailes(.7,.75*sin(t*17));L.c.rotation.z=.12}
   else if(pas){const c=sin(pas),e=cos(pas);pattes(.8*c,.8*c-.25*e,-.8*c,-.8*c+.25*e);ailes(.15,.06*c);L.c.rotation.z=.1*e}
   else if(mode==='assis'){L.c.rotation.z=.62;L.c.position.set(-.02,-.02,0);pattes(-.6,-.62,.5,.5);L.t.rotation.z=-.5+.03*s;ailes(.12,0)}
   else{pattes(.06,-.08,-.06,.1);ailes(.16+.03*s,0);L.c.scale.y=1+.012*s}
  };
  return {accroche,piece,brosse,poserLion,lion};
 }
 const origine=window.makeAthlete;
 window.makeAthlete=(id,alt,M)=>{
  const o=origine(id,alt,M);if(id!==10)return o;
  if(M?.look){const {brosse,poserLion}=compagnie(o,matiere(),0),pose=o.pose;o.pose=(p,t)=>{pose(p,t);brosse(p);poserLion(p,t)};return o}
  P=alt?TENUE2:TENUE1;const m=matiere(),parts=o.parts,cle=Number(alt),tete=parts.visage,buste=parts.veste,club=parts.club,souples=[];
  const {accroche,piece,brosse,poserLion,lion}=compagnie(o,m,cle);
  buste.children.filter(c=>c.name==='ecusson').forEach(c=>c.removeFromParent());
  for(const [nom,o3] of Object.entries(parts)){
   const base=nom.replace(/-?1$/,''),s=nom.endsWith('-1')?-1:1,B=CORPS[base];
   if(!B)continue;
   const k=(v,i)=>i%3===1&&OS.test(base)?v:v*U;o3.userData.corps=new T.Box3(V(...B.slice(0,3).map(k)),V(...B.slice(3).map(k)));
   o3.material=m;o3.geometry=base==='pied'?geo('pied'+s+cle,()=>PIECES.pied(U/o3.scale.y)):base==='visage'?piece('oreilles'):piece(base,s);
  }
  // Un vêtement souple suit un point du corps avec le retard d'un ressort.
  const tissu=(o3,ressort,at,sol)=>{const b=o3.geometry;o3.geometry=b.clone();o3.frustumCulled=false;souples.push({o:o3,b:b.attributes.position.array,a:o3.geometry.attributes.position,mou:b.userData.mou,r:new locomotion.Ressort(ressort),at,sol});return souples.at(-1)};
  const faces=Object.fromEntries(Object.entries(HUMEURS).map(([k,h])=>[k,accroche(tete,'humeur-'+k,geo('humeur-'+k+cle,()=>visage(h)))]));
  accroche(tete,'cheveux',geo('cheveux'+cle,cheveux));tissu(accroche(tete,'meche',geo('meche'+cle,meche)),{raideur:120,amorti:8,air:.012,borne:.16},V(.19,-.2,.07));
  for(const s of [1,-1])tissu(accroche(parts[s<0?'jambe-1':'jambe1'],'evase',piece('evase',s)),{raideur:170,amorti:11,air:.012,borne:.11},V(0,.85,0),true);
  const basques=tissu(accroche(buste,'basques',piece('basques')),{raideur:210,amorti:12,air:.008,borne:.06},V(0,.1,0));
  const poings={'-1':piece('poing',-1),1:piece('poing',1)},mains={'-1':piece('main',-1),1:piece('main',1)};

  // Les mains prennent le manche pour de bon : le poing s'aligne dessus sans casser le poignet, puis le manche revient dans la paume.
  const d=V(),x=V(),y=V(),q=V(),w=V(),mat=new T.Matrix4(),creux=V(.1,0,0);
  const serrer=s=>{const h=parts['main'+s],b=parts['avant-bras'+s];y.set(0,-1,0).applyQuaternion(club.quaternion);x.set(0,1,0).applyQuaternion(b.quaternion);
   const k=y.dot(x),PLI=.72;w.copy(y).addScaledVector(x,-k);if(w.lengthSq()<1e-4)w.set(0,1,0).applyQuaternion(h.quaternion);w.normalize();
   const a=max(-PLI,min(PLI,Math.asin(borne(k,-1,1))));y.copy(w).multiplyScalar(cos(a)).addScaledVector(x,sin(a));x.multiplyScalar(cos(a)).addScaledVector(w,-sin(a));h.quaternion.setFromRotationMatrix(mat.makeBasis(x,y,q.crossVectors(x,y)));h.geometry=poings[s]};
  const tourne=new T.Quaternion(),paume=s=>V().copy(creux).applyQuaternion(parts['main'+s].quaternion).add(parts['main'+s].position);
  // Distance de la paume au manche.
  const loin=s=>{const h=parts['main'+s];d.copy(creux).applyQuaternion(h.quaternion).add(h.position).sub(club.position);y.set(0,1,0).applyQuaternion(club.quaternion);const l=d.dot(y);return l>.7&&l<3.2?d.addScaledVector(y,-l).length():9};

  let vole=0;const pose=o.pose;o.pose=(p,t)=>{
   pose(p,t);vole=p.anim==='run'||!p.ground||p.act?.m||p.anim==='dodge'?1:p.anim==='idle'?.8:p.anim==='guard'?.3:0;
   for(const s of ['1','-1']){tourner(parts['cuisse'+s],parts['jambe'+s]);tourner(parts['bras'+s],parts['avant-bras'+s]);parts['main'+s].geometry=mains[s]}
   const h=humeur(p);for(const k in faces)faces[k].visible=k===h;
   if(club.visible){
    brosse(p);
    const e={'-1':loin('-1'),1:loin('1')},prise=e['-1']<=e[1]?'-1':'1',autre=prise==='1'?'-1':'1';
    if(e[prise]<.3){w.copy(creux).applyQuaternion(parts['main'+prise].quaternion);const avant=w.clone();serrer(prise);club.position.add(d.copy(creux).applyQuaternion(parts['main'+prise].quaternion).sub(avant));
     // Les deux mains écartées : le manche pivote un peu dans la première pour passer aussi dans la seconde.
     const A=paume(prise),B=paume(autre),e=loin(autre);if(e<.34&&A.distanceTo(B)>.7){const bout=club.position.clone().sub(A);y.set(0,1,0).applyQuaternion(club.quaternion);w.copy(B).sub(A).normalize();if(w.dot(y)<0)w.negate();tourne.setFromUnitVectors(y,w);club.quaternion.premultiply(tourne);club.position.copy(bout.applyQuaternion(tourne).add(A));serrer(prise);serrer(autre)}else if(e<.17)serrer(autre)}
   }
   poserLion(p,t);
  };
  o.pose({face:1,ground:true},0);

  // Le repère des étoffes : l'avant du corps, d'aplomb ; couchée ou tête en bas, celui de la tête.
  const repere=function(E,K){const e=o.pivot.matrixWorld.elements,l=hypot(e[0],e[2])||1;if(E[5]/K>.2&&l>.3*K)return [[e[0]/l,0,e[2]/l],[0,1,0],[-e[2]/l,0,e[0]/l]];return [8,4,0].map(c=>[E[c]/K,E[c+1]/K,E[c+2]/K])};
  // Hors du navigateur (relevé des silhouettes, essais), le tissu n'est pas chargé : le corps suffit.
  const toiles=typeof etoffes==='undefined'?null:PANS.map((pan,i)=>{const n=new etoffes.Toile(buste,{grille:lame(pan.repos,pan.larg,pan.z),sorti:[0,1],tenue:.1,air:4,ep:.012},geo('pan'+i+cle,()=>peauPan(pan)),m,tete);return Object.assign(n,{repere,repos:n.R,vol:Float64Array.from(lame(pan.vol,pan.larg,pan.z).flat(2)),libre:n.R.slice()})});
  const capsule=(o3,a,b,r)=>{const e=o3.matrixWorld.elements,l=hypot(e[4],e[5],e[6]),K=hypot(e[0],e[1],e[2]);return {x:e[12]+e[4]*a,y:e[13]+e[5]*a,z:e[14]+e[6]*a,dx:e[4]/l,dy:e[5]/l,dz:e[6]/l,l:l*(b-a),r:r*U*K}};
  const porte=(n,k)=>{const e=buste.matrixWorld.elements,W=n.M?.elements;if(W)for(let i=n.n*3;i<n.N*3;i++){const v=k*(e[12+i%3]-W[12+i%3]);n.p[i]+=v;n.a[i]+=v}};
  const inv=new T.Matrix4(),rel=new T.Matrix4(),pt=V(),a0=V(),axe=V();let elan=0,avant=null;
  o.suivre=t=>{
   o.root.updateMatrixWorld(true);const plancher=(o.root.matrixWorld.elements[13]||0)+.015;
   for(const s of souples){const W=s.o.matrixWorld;pt.copy(s.at).applyMatrix4(W);const r=s.r.suivre(pt.x,pt.y,pt.z,t);pt.x+=r[0];pt.y+=r[1];pt.z+=r[2];pt.applyMatrix4(inv.copy(W).invert()).sub(s.at);
    const a=s.a.array;for(const [i,k] of s.mou){a[i]=s.b[i]+pt.x*k;a[i+1]=s.b[i+1]+pt.y*k;a[i+2]=s.b[i+2]+pt.z*k}
    if(s.sol){const e=W.elements,K2=e[1]*e[1]+e[5]*e[5]+e[9]*e[9];for(const [i] of s.mou){const h=plancher-(e[1]*a[i]+e[5]*a[i+1]+e[9]*a[i+2]+e[13]);if(h>0){a[i]+=h*e[1]/K2;a[i+1]+=h*e[5]/K2;a[i+2]+=h*e[9]/K2}}}
    // Une cuisse levée pousse la basque devant elle.
    if(s===basques)for(const n of ['-1','1']){const c=parts['cuisse'+n];rel.multiplyMatrices(inv,c.matrixWorld);a0.setFromMatrixPosition(rel);axe.setFromMatrixColumn(rel,1);const l=axe.length();axe.divideScalar(l);const R=36*U;
     for(const [i,k] of s.mou){if(k<.12)continue;const X=a[i]-a0.x,Y=a[i+1]-a0.y,Q=a[i+2]-a0.z,h=X*axe.x+Y*axe.y+Q*axe.z;if(h<0||h>l)continue;const px=X-h*axe.x,py=Y-h*axe.y,pz=Q-h*axe.z,r=hypot(px,py,pz)||1,g=(R-r)*min(1,h/(.12*l))*min(1,k*2.2);if(g>0){a[i]+=px/r*g;a[i+1]+=py/r*g;a[i+2]+=pz/r*g}}}
    s.a.needsUpdate=true}
   elan+=(vole-elan)*(avant===null?1:1-Math.exp(-7*borne(t-avant,0,.1)));avant=t;if(!toiles)return;
   const jambes=g=>['-1','1'].flatMap(s=>[capsule(parts['cuisse'+s],0,1,31+g),capsule(parts['jambe'+s],0,.5,30+g),capsule(parts['jambe'+s],.5,.95,40+g)]),murs=jambes(3);
   toiles.forEach((n,i)=>{const R=n.libre,L=n.m-1;for(let k=0;k<R.length;k++)R[k]=mix(n.repos[k],n.vol[k],elan);for(let k=n.n;k<n.N;k++){const h=(k/n.n|0)/L;R[k*3+1]+=.05*h*sin(t*(2.3+3.4*elan)-h*4.4+i*1.7)}n.R=R;porte(n,.8);n.suivre(t,murs,plancher)});
  };
  o.lion=lion;o.glow=(c,k)=>{m.U.uForce.value=k;if(k)m.U.uTeinte.value.set(c)};o.skin=m;return o;
 };
 // Un volume détaché d'elle, peint comme elle.
 let pate=null;
 window.alessiaCorps={volume(nom){const f=new T.Mesh(geo('volume-'+nom,PIECES[nom]),pate??=matiere());f.castShadow=true;return f},get matiere(){return pate}};
})();
