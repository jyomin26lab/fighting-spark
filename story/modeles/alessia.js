'use strict';
// HISTOIRE, ALESSIA, LA FRESQUISTE : le modèle fait d'après les planches d'Alexandre (dossier du projet : alessia/reference), dans son habit vert et orange. Il vient de la combattante, en pause ; seule son apparence est ici, sans ses coups.
// Les mesures sont lues sur la planche habillée, en pixels (603 du talon au sommet du crâne), l'origine à la hauteur des hanches, puis mises à l'échelle du jeu par U ; la tête est lue sur son gros plan, 2,14 fois plus grand (Z).
// Vue de face, la gauche de la planche est le côté -x : nœud de la ceinture, éclat de peinture sur la joue.
(()=>{
 const T=THREE,{sin,cos,PI,abs,max,min,sign,hypot}=Math,TAU=PI*2,V=(...a)=>new T.Vector3(...a),{mix,sat:borne}=peint;
 // Le visage commun (story/peint.js) est dessiné pour une grande tête : la sienne, plus petite, y est agrandie, et TETE la ramène à sa taille.
 const {atelier,uni,rect,trait}=window.peinture,TETE=.5,U=.0045,Z=U/2.14/TETE,PIED=1.149,u=l=>l.map(v=>v*U),z=l=>l.map(v=>v*Z),px=l=>l.map(f=>f.map(p=>u(p)));
 const table=(l,k)=>{let i=1;while(i<l.length-1&&l[i][0]<k)i++;const a=l[i-1],b=l[i],q=borne((k-a[0])/(b[0]-a[0]));return a.slice(1).map((v,c)=>mix(v,b[c+1],q))};
 const P={peau:[0xb25a36,0xe48450,0xf99e64,0xffbd8a],cheveu:[0x531b12,0x74291b,0x8f3a25,0xaa4d33],racine:[0x3c120d,0x561d14,0x6a281a,0x7c3323],vert:[0x04603d,0x088552,0x0ea366,0x36c388],doublure:[0x03472e,0x05603e,0x08754c,0x0c8a5a],or:[0xc67a0e,0xf0a313,0xffbd28,0xffe27e],
  creme:[0xd8bd8c,0xf2deb2,0xfcedce,0xfffaea],raie:[0xb3301a,0xdd4a22,0xf0602c,0xf97f45],rouge:[0x8e1e1c,0xc22c27,0xe33d30,0xf66450],orange:[0xc4600a,0xe98010,0xf9981d,0xffb851],cuir:[0x371410,0x55221a,0x6f3021,0x8a432e],bande:[0x857a66,0xa89c86,0xc4b9a2,0xdcd3bf],
  rose:[0xb9593a,0xd9704c,0xee8264,0xf69a7c],blanc:[0xdcc8c0,0xfaf3ee,0xfffbf7,0xfffbf7],iris:uni(0xa8631a),noir:uni(0x4a2208),reflet:uni(0xffffff),trait:uni(0x23100c),sourcil:uni(0x40180f),bouche:uni(0x4a1f16),gorge:uni(0x4a1618),langue:uni(0xe8706a)};
 const PEINTURE=[0x077a56,0x0fae7e,0x1fcb98,0x8cf4d2],SOIE=[0xcdb48a,0xeedcb4,0xfbf0d2,0xffffff],BOIS=[0x3f160e,0x642a1a,0x844029,0xa65a3c];
 const TACHES={b:uni(0x1762ee),m:uni(0xee1f96),v:uni(0x8f3aa8),j:uni(0xffd21c),t:uni(0x19c9a4),c:uni(0xfbeccb)};
 const LEVRE=[0xc4553c,0xdf6e50,0xee8264,0xf69a7c],NARINE=uni(0xb9593a);
 // Une giclure : des pointes inégales autour d'un centre, étirées selon son geste. (x, y) dans le plan de la pièce ; ex, ey : unités par pixel.
 const giclure=(x,y,r,g,{ex=1,ey=1,n=7,biais=0,long=1.6}={})=>Array.from({length:n},(_,i)=>{const h=k=>{const v=sin(g*37.7+k*91.3)*4371;return v-Math.floor(v)},a=(i+.5*h(i))*TAU/n+biais,d=TAU/n*.62,R=r*(.65+.7*h(i+9))*(1+(long-1)*abs(cos(a-biais))),p=(b,q)=>[x+q*cos(b)*ex,y+q*sin(b)*ey],o=.16+.1*h(i+20);return [[x,y],p(a-d,r*.66),p(a-o,R*.92),p(a,R),p(a+o,R*.88),p(a+d,r*.66)]});

 // ── Tête, en pixels du gros plan : demi-profils [x, z] de l'avant vers l'arrière, par hauteur. Visage en losange, menton étroit, crâne long.
 const PROFIL=[[-81,[[0,65],[8,63],[11,55],[10,43],[5,32],[0,28]]],[-68,[[0,71],[16,66],[27,48],[29,20],[17,-2],[0,-8]]],[-48,[[0,73],[20,67],[37,44],[41,12],[30,-18],[0,-30]]],[-28,[[0,71],[25,65],[43,42],[47,6],[37,-32],[0,-50]]],
  [-8,[[0,66],[27,61],[45,40],[49,2],[40,-42],[0,-60]]],[10,[[0,72],[27,66],[45,42],[50,0],[41,-46],[0,-64]]],[36,[[0,72],[24,65],[42,42],[48,-2],[38,-44],[0,-62]]],[60,[[0,54],[17,49],[30,30],[35,-4],[27,-34],[0,-46]]],[76,[[0,24],[10,22],[18,12],[20,-6],[14,-22],[0,-28]]]].map(([y,h])=>[y*Z,[...h.slice(0,4),h[3].map((v,c)=>(v+h[4][c])/2),...h.slice(4)].map(z)]);
 // Ce qui est peint sur sa peau : la racine des cheveux, l'éclat de peinture, les lèvres pleines autour de la bouche.
 const LEVRES=[[[-16.5,-46],[-5,-42.4],[0,-44],[5,-42.4],[16.5,-46],[0,-47.4]],[[-15,-47],[0,-47],[15,-47],[8,-56.6],[-8,-56.6]]];
 const FARD=[[[[[-60,43],[60,43],[60,90],[-60,90]],...[-1,1].map(s=>[[36,43],[60,43],[60,8],[46,14]].map(([x,y])=>[s*x,y]))],P.racine],[giclure(-32,-31,10.5,3.3,{n:8,biais:.5,long:1.15}),PEINTURE],[LEVRES,LEVRE,{seul:[P.peau]}]].map(([l,...r])=>[l.map(f=>f.map(z)),...r]);

 // ── La coiffure, en pixels du gros plan. Une calotte, deux vagues qui partent de la raie, le rouleau de la nuque, le chignon rond et la longue mèche.
 const cheveux=A=>{
  const n=14,ao=(i,j)=>((i*3+j*5)%4)*.055;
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
 };
 // La mèche qui tombe à sa gauche : souple, de plus en plus vers la pointe.
 const meche=A=>A.tube([[70,24,36],[84,-4,34],[92,-26,30],[86,-52,32],[72,-74,42],[88,-96,54],[104,-114,58],[92,-136,58],[78,-150,60],[92,-168,62],[82,-186,66]].map(p=>z(p)),z([14,24,25,20,16,16,16,12,10.5,8,2]),6,P.cheveu,{plat:.75,ao:(k,j)=>((k+j)%3)*.09,mou:p=>borne((10-p[1]/Z)/170)**1.3});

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

 const doigt=(j,ongle=4)=>j>=ongle?PEINTURE:P.peau;
 // Les basques, souples : elles se balancent avec le buste.
 function basques(A){
  const R=4,cols=[...BASQUES,...BASQUES.slice().reverse().map(([a,b,y])=>[TAU-a,TAU-b,y])],pt=([a0,a1,y1],r,e)=>{const k=r/R,y=mix(80,y1,k),a=mix(a0,a1,k),[w,av,ar]=table(BASSIN,y),d=3+6.5*k-e,c=carre(cos(a));return u([-(w+d)*carre(sin(a)),y,c>0?c*(av+d):c*(ar+d)])};
  for(let c=1;c<cols.length;c++){if(c===7)continue;for(let r=1;r<=R;r++)for(const e of [0,1.8]){const f=[pt(cols[c-1],r-1,e),pt(cols[c],r-1,e),pt(cols[c],r,e),pt(cols[c-1],r,e)],pal=e?P.doublure:P.vert,o={ao:((c+r)%3?0:.12),mou:p=>borne((78-p[1]/U)/60),tag:e?'':'basque'},F=l=>A.tri(...l.map(k=>f[k]),pal,{...o,uv:l.map(k=>[f[k][0]/U,f[k][1]/U])});if(e){F([0,2,1]);F([0,3,2])}else{F([0,1,2]);F([0,2,3])}}}
  A.lisser();A.decouper('basque',giclure(-31,53,4.6,1.7,{biais:1}),TACHES.c);A.decouper('basque',giclure(26,48,5,5.2,{biais:1.6,long:1.8}),TACHES.v);
  // Le liseré crème suit le bord ouvert et le bas.
  const mou={mou:p=>borne((78-p[1]/U)/60)},lis=l=>A.tube(l,l.map(()=>1.9*U),4,P.creme,mou);
  for(const [i,j] of [[0,6],[7,13]]){lis(Array.from({length:R+1},(_,r)=>pt(cols[i],r,.9)));lis(cols.slice(i,j+1).map(c=>pt(c,R,.9)));lis(Array.from({length:R+1},(_,r)=>pt(cols[j],r,.9)))}
 }
 // Le bas évasé et son soufflet vert plissé, tenu par une goutte d'or.
 function evase(A,s){
  const n=16,c0=s<0?.4:PI-.4,l=[[-.05,20],[.03,28.5],[.14,28.5],[.32,30],[.52,34],[.74,41],[.94,48],[1.02,49]],ann=(l,d=0)=>l.map(([y,x],j)=>A.ring(y,(x-d)*U,(x*.96-d)*U,0,0,n,j>2?.02:0,2));
  A.hull(ann(l),P.orange,{bas:false,haut:false,uv:'tour',tag:'toile',ao:(i,j)=>i%3?0:.13});A.hull(ann(l.slice(4).reverse(),1.2),P.orange,{bas:false,haut:false,ao:.55});A.lisser();
  const f=(e0,e1)=>[[c0+e0*.08,.06],[c0+e1*.08,.06],[c0+e1*1.22,1.03],[c0+e0*1.22,1.03]],tours=l=>[-TAU,0,TAU].flatMap(d=>l.map(f=>f.map(([a,y])=>[a+d,y])));
  A.decouper('toile',tours([f(-1,1)]),P.vert);for(let i=-3;i<4;i++)A.decouper('toile',tours([f(i/3.6-.08,i/3.6+.07)]),P.vert,{ao:.42});
  for(const [a,y,q,g,c] of s>0?[[1.45,.46,.26,1.9,'c'],[1.55,.8,.36,2.7,'m'],[-.5,.42,.26,3.9,'j'],[4.6,.6,.42,4.6,'j'],[.1,.88,.26,8.1,'j']]:[[1.8,.4,.34,5.1,'j'],[1.55,.74,.32,6.4,'c'],[3,.86,.26,7.4,'v'],[4.5,.7,.4,8.8,'m']])A.decouper('toile',tours(giclure(a,y,q,g,{ey:.4,biais:1.2,long:1.7})),TACHES[c]);
  const d=V(sin(c0),0,cos(c0)),t=V(cos(c0),0,-sin(c0));A.gaine([[27,6.4],[31.6,4.4],[33,.8]].map(([e,q])=>Array.from({length:7},(_,k)=>{const b=(k+.5)*TAU/7-PI/2,hb=sin(b);return d.clone().multiplyScalar(e*U).addScaledVector(t,q*cos(b)*(hb>.3?.45:1)*U).add(V(0,.07-q*hb*(hb>0?2.1:1)*U/.67,0))})),P.or);
 }
 const PIECES={
  visage(A){
   for(const s of [-1,1]){const or=(x,k)=>[[-41,5],[-34,11],[-20,13],[-10,8],[-9,-3],[-18,-11],[-33,-8]].map(([y,q])=>V(...z([s*x,-25+(y+25)*k,-3+(q+1)*k])));A.gaine([or(43,.8),or(55,1),or(58,.86)],P.peau);A.gaine([or(57.7,.56),or(59.4,.44)],P.peau,{ao:.6})}
   // Le nez long et droit : arête, ailes, dessous dans l'ombre.
   const q=(a,b,c,ao=0,pal=P.peau)=>A.tri(z(a),z(b),z(c),pal,{ao});for(const s of [-1,1]){const h=[0,2,68],b=[0,-29,88],w=[s*10,-32,70],l=[0,-37,71];s>0?(q(h,b,w,.2),q(b,l,w,.5,NARINE)):(q(h,w,b),q(b,w,l,.5,NARINE))}
   cheveux(A);meche(A);
  },
  veste(A){
   const xy=p=>[p[0],p[1]],deux=l=>l.flatMap(f=>[f,f.map(([x,y])=>[-x,y])]);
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
   basques(A);
  },
  bras(A,P_,s){
   const r=l=>l.map(([y,x,pli=.03],j)=>A.ring(y,x*U,x*U*.96,0,0,12,pli,j*1.7+(s>0?2:0))),tours=l=>[-TAU,0,TAU].flatMap(d=>l.map(f=>f.map(([a,y])=>[a+d,y])));
   A.hull(r([[-.27,8,0],[-.2,18,0],[-.04,21],[.16,25],[.4,30],[.6,31],[.74,27],[.83,20]]),P.creme,{haut:false,uv:'tour',tag:'manche',ao:(i,j)=>i%2?.14:0});A.lisser();
   for(let i=0;i<6;i++){const a=(i+.35)*TAU/6;A.decouper('manche',tours([rect(a-.17,a+.17,-.3,.84)]),P.or);A.decouper('manche',tours([rect(a-.115,a+.115,-.3,.84)]),P.raie)}
   for(const [a,y,q,g,c] of s>0?[[0,.24,.46,1.4,'b'],[1.3,.5,.36,2.6,'m'],[4.2,.36,.32,3.1,'t']]:[[1.4,.36,.44,4.4,'m'],[.2,.16,.2,5.7,'t'],[4.4,.5,.3,6.2,'j']])A.decouper('manche',tours(giclure(a,y,q,g,{ey:.62,biais:.7,long:1.9})),TACHES[c]);
   A.hull(r([[.8,14,0],[.81,22,0],[.88,25.5,0],[.98,25,0],[1.05,20,0],[1.06,11,0]]),P.vert,{bas:false,haut:false,ao:(i,j)=>(i+j)%3?0:.16});
   for(let i=0;i<3;i++){const a=.5+i*TAU/3,d=V(sin(a),0,cos(a)),t=V(cos(a),0,-sin(a));A.gaine([[25,5.4],[27.4,3.4],[28.4,.6]].map(([e,q])=>Array.from({length:6},(_,k)=>{const b=k*TAU/6;return d.clone().multiplyScalar(e*U).addScaledVector(t,q*cos(b)*U).add(V(0,.93+(q*sin(b)*(sin(b)<0?1.4:.9))*U/.4,0))})),P.or)}
  },
  'avant-bras'(A){
   const r=(l,n=8)=>l.map(([y,x,q=x])=>A.ring(y,x*U,q*U,0,0,n));
   A.hull(r([[-.1,9],[.03,12.4],[.2,13.4,13],[.42,12,11.4],[.7,9.8,9.2],[1.02,8.6,8]]),P.peau,{ao:(i,j)=>(i+2*j)%5?0:.15});
   A.hull(r([[.44,11],[.445,13.4],[.6,12.4],[.76,11.4],[.93,10.6],[.935,8]],9),P.bande,{uv:'tour',tag:'bande',bas:false,haut:false,ao:(i,j)=>i%3?0:.12});A.lisser();
   A.decouper('bande',[.52,.6,.68,.76,.84].map((y,i)=>[[-1,y-.03],[TAU+1,y+.035],[TAU+1,y+.047],[-1,y-.018]]),P.bande,{ao:.5});
   for(const [y,x] of [[.43,14],[.66,12.9],[.93,11.6]])A.hull(r([[y-.012,x-2],[y-.008,x+.9],[y+.03,x+.7],[y+.034,x-2]],9),P.or,{bas:false,haut:false});
  },
  main(A,P_,s){ // ouverte, souple, longs doigts
   const o=(x,hy,hz)=>[[1,.55],[.55,1],[-.55,1],[-1,.55],[-1,-.55],[-.55,-1],[.55,-1],[1,-.55]].map(([a,b])=>[x,a*hy,b*hz]);
   A.hull([o(-.02,.028,.025),o(.04,.048,.032),o(.12,.066,.03),o(.155,.064,.022)],P.peau);
   for(let i=0;i<4;i++){const y=.049-i*.0325,l=[.14,.162,.15,.118][i],e=1+[.5,.2,.2,.5][i];A.tube([[.14,y,0],[.155+l*.4,mix(y,y*e,.45),s*-.004],[.155+l*.72,y*e*.98,s*-.02],[.155+l*.86,y*e,s*-.034],[.155+l,y*e,s*-.048]],[.0175,.017,.015,.0135,.007],5,(m,j)=>doigt(j),{ao:i%2?.12:0})}
   A.tube([[.02,.033,0],[.066,.08,s*-.02],[.11,.11,s*-.036],[.132,.117,s*-.044],[.152,.122,s*-.054]],[.024,.022,.0185,.016,.009],5,(m,j)=>doigt(j),{ao:.05});
  },
  cuisse(A,P_,s){
   const r=l=>l.map(([y,x,q],j)=>A.ring(y,x*U,q*U,0,0,10,j>1&&j<l.length-1?.025:0,j)),tours=l=>[-TAU,0,TAU].flatMap(d=>l.map(f=>f.map(([a,y])=>[a+d,y])));
   A.hull(r([[-.14,11,11],[-.05,23,22],[.08,30.5,29],[.26,32,30],[.5,30.5,28.5],[.76,29,27],[1,28.5,27],[1.08,17,16]]),P.orange,{uv:'tour',tag:'toile',ao:(i,j)=>(i+2*j)%5?0:.15});A.lisser();
   for(const [a,y,q,g,c] of s>0?[[.95,.3,.66,1.2,'b'],[.45,.6,.36,2.2,'t'],[1.75,.74,.26,2.9,'j'],[4.4,.4,.5,3.7,'t'],[-.1,.84,.26,6.6,'m']]:[[1.6,.42,.74,4.1,'m'],[.85,.2,.3,5.2,'v'],[2.1,.78,.38,5.8,'v'],[.3,.72,.3,7.1,'c'],[4.3,.5,.44,7.7,'j']])A.decouper('toile',tours(giclure(a,y,q,g,{ey:.4,biais:.9,long:1.8,n:8})),TACHES[c]);
  },
  // Sous le pantalon : le genou, le mollet et la tige de la bottine.
  jambe(A,P_,s){
   const r=l=>l.map(([y,x])=>A.ring(y,x*U,x*U,0,0,9));
   A.hull(r([[-.08,17],[.02,27],[.14,27]]),P.orange);A.hull(r([[.6,14],[.7,17],[.9,16],[1.06,15.6]]),P.cuir,{ao:.1});evase(A,s);
  },
  pied(A){ // bottine à talon ; la cheville est l'articulation, la semelle est à -50
   const S=[[-22,0],[-20,11],[-8,15.4],[12,16],[34,18.4],[52,16.4],[62,9.6],[64.5,0]],tour=[...S.slice(1),...S.slice(0,-1).reverse().map(([x,q])=>[x,-q])],nez=x=>max(0,x-8)/56;
   const an=(y,k,f=x=>x)=>tour.map(([x,q])=>[f(x)*U,(typeof y==='function'?y(x):y)*U/PIED,q*k*U]);
   A.hull([an(x=>x>4?-50:-46,.96),an(x=>-44,1.02)],P.cuir,{haut:false,ao:.5});
   A.hull([[-23,-50,.9],[-23,-43,1]].map(([x0,y,k])=>[[x0,0],[x0+2,11],[x0+13,14.6],[x0+22,13],[x0+22,-13],[x0+13,-14.6],[x0+2,-11]].map(([x,q])=>[x*U,y*U/PIED,q*k*U])),P.cuir,{ao:.4});
   A.hull([an(-44,1),an(x=>-34-nez(x)*4,1.02),an(x=>-22-nez(x)*14,.92,x=>min(x*.97,61)),an(x=>-10-nez(x)*19,.8,x=>max(-18,min(x,38))),an(2,.92,x=>max(-15.5,min(x,15.5)))],P.cuir,{bas:false,ao:(i,j)=>(i+2*j)%5?0:.18});
   A.hull([an(-1,.94,x=>max(-16.5,min(x,16.5))),an(6,.96,x=>max(-16.5,min(x,16.5)))],P.cuir,{haut:false,bas:false});
  },
 };
 // ── Ce qui l'accompagne : son grand pinceau (origine au bout des poils, manche vers +y) et le petit lion ailé (x vers l'avant, y vers le haut, pattes au sol).
 const AUTRES={
  pinceau(){
   const A=atelier(),r=l=>l.map(([y,x])=>A.ring(y,x,x,0,0,8));
   A.hull(r([[.9,.028],[1,.036],[1.9,.034],[2.9,.031],[3.06,.034],[3.1,.022]]),BOIS,{uv:'tour',tag:'manche',ao:(i,j)=>i%3?0:.2});A.lisser();
   const F=Object.values(TACHES);for(let i=0;i<13;i++)A.decouper('manche',giclure((i*2.1)%6,1.05+i*.148,.9,i+1.5,{ey:.06,n:5,long:1.2}),F[i%6]);
   A.hull(r([[.56,.062],[.575,.074],[.66,.066],[.8,.046],[.94,.041],[.95,.03]]),P.or,{ao:(i,j)=>j===2?.14:0});A.hull(r([[.7,.066],[.705,.07],[.73,.068],[.735,.05]]),P.or,{ao:.35});
   const S=[[.6,.055,0],[.5,.088,0],[.38,.1,0],[.27,.094,0],[.14,.062,.012],[.03,.026,.034],[-.03,.002,.05]];A.gaine(S.map(([y,q,x],j)=>Array.from({length:8},(_,i)=>{const a=(i+.5)*TAU/8;return V(x+q*cos(a),y+(j===2||j===3?(i%2?.035:-.035):0),q*sin(a)*.8)})),(k,j)=>j<3?SOIE:PEINTURE,{ao:(k,j)=>k%2?.12:0});
   return A.geometrie();
  },
  corps(){
   const A=atelier(),o=(x,y,hy,hz,n=8)=>Array.from({length:n},(_,i)=>{const a=(i+.5)*TAU/n;return V(x,y+hy*sin(a),hz*cos(a))});
   A.gaine([o(-.25,.32,.05,.05),o(-.2,.31,.1,.085),o(-.06,.3,.095,.085),o(.1,.32,.12,.1),o(.19,.36,.09,.08)],SOIE,{ao:(k,j)=>(k+j)%4?0:.14});return A.geometrie();
  },
  tete(){
   const A=atelier(),o=(x,y,hy,hz,n=9,d=0)=>Array.from({length:n},(_,i)=>{const a=(i+.5)*TAU/n,p=1+d*(i%2?1:-1);return V(x,y+hy*sin(a)*p,hz*cos(a)*p)});
   A.gaine([o(-.1,.0,.07,.06),o(-.06,.03,.16,.14,9,.1),o(.02,.07,.19,.165,9,.12),o(.08,.1,.15,.13,9,.08),o(.1,.1,.08,.08)],PEINTURE,{ao:(k,j)=>(k%2?.18:0)});
   A.gaine([o(.07,.09,.09,.085),o(.14,.085,.082,.075),o(.2,.055,.052,.05),o(.245,.05,.034,.036)],SOIE,{ao:(k,j)=>(k+j)%3?0:.1});
   A.gaine([o(.235,.07,.018,.022,6),o(.256,.066,.01,.014,6)],uni(0x4a2a22));
   for(const s of [-1,1]){A.gaine([[0,.03],[.05,.004]].map(([h,r])=>Array.from({length:5},(_,i)=>{const a=i*TAU/5;return V(.05+r*cos(a),.21+h,s*.085+r*sin(a))})),SOIE);A.tube([[.17,.105,s*.05],[.195,.1,s*.05]],[.014,.012],5,uni(0x2a1812));A.tube([[.14,.13,s*.05],[.2,.118,s*.048]],[.012,.006],4,PEINTURE)}
   A.tube([[-.02,.22,0],[-.07,.28,0],[-.05,.33,0]],[.06,.04,.002],5,PEINTURE);
   return A.geometrie();
  },
  patte(){const A=atelier();A.tube([[0,.02,0],[.005,-.1,0],[-.01,-.2,0],[.0,-.29,0]],[.055,.045,.03,.032],6,SOIE,{ao:(k,j)=>k%2?.1:0});A.tube([[-.02,-.295,0],[.03,-.3,0],[.065,-.305,0]],[.03,.034,.018],6,SOIE);return A.geometrie()},
  aile(){const A=atelier();for(let i=0;i<7;i++){const k=i/6,a=mix(2.62,1.72,k),l=mix(.5,.3,abs(k-.35)),b=[mix(-.07,.05,k),0,0],p=q=>[b[0]+l*q*cos(a),l*q*sin(a),.012*i];A.ruban([p(0),p(.45),p(.85),p(1)],[.03,.05,.042,.004],.009,[0,0,1],SOIE,{ao:(i%2)*.16})}for(let i=0;i<5;i++){const k=i/4,a=mix(2.5,1.8,k),b=[mix(-.06,.05,k),0,0],p=q=>[b[0]+.24*q*cos(a),.24*q*sin(a),.075];A.ruban([p(0),p(.6),p(1)],[.03,.042,.006],.01,[0,0,1],SOIE,{ao:.08+(i%2)*.12})}A.tube([[-.06,-.01,.03],[.05,.0,.03],[.08,.1,.03]],[.03,.036,.012],5,SOIE);return A.geometrie()},
  queue(){const A=atelier();A.tube([[0,0,0],[-.1,-.02,0],[-.18,.04,0],[-.2,.14,0]],[.022,.017,.015,.014],5,SOIE);A.gaine([[.1,.02],[.16,.055],[.22,.05],[.31,.002]].map(([y,r],j)=>Array.from({length:6},(_,i)=>{const a=(i+j*.5)*TAU/6;return V(-.2+r*cos(a),y,r*sin(a))})),PEINTURE,{ao:(k,j)=>k%2?.16:0});return A.geometrie()}
 };
 // Assis à sa gauche, il regarde autour de lui.
 const LION={x:.42,z:-.6,pattes:[[.12,1,-.6],[.12,-1,-.62],[-.17,1,.5],[-.17,-1,.5]]};

 let autres;
 peint.modele('alessia',{
  // La hauteur du cou rattrape la tête plus petite : elle se pose à .62 buste + .207 cou + .223 tête (athletes.js).
  proportions:{height:1.06,torso:1.213,chest:.8,shoulders:.745,shoulderVolume:.8,depth:.95,waist:.65,pelvis:.985,neck:1.046+.223/.207*(.93-TETE),neckW:.75,head:TETE,upper:.952,fore:1.015,upperT:[.8,.7],foreT:[.8,.7],thigh:1.111,calf:1.187,thighT:[1,.8],calfT:[1.1,.65],hand:1,foot:1,cog:.064},
  profil:PROFIL,palette:P,traits:{oeil:[1,.72],ecart:.104,haut:-.03,sourcil:.0145,cils:true,severe:-.1,levres:-47*Z,fard:FARD},pieces:PIECES,
  tissus:PANS.map(p=>({coupe:{grille:lame(p.repos,p.larg,p.z),sorti:[0,1],tenue:.1,air:4,ep:.012},patron:()=>peauPan(p)})),rayons:{cuisse:.14,jambe:.16},
  apres(rig,m){
   autres??=Object.fromEntries(Object.entries(AUTRES).map(([n,f])=>[n,f()]));
   const pose=(hote,nom,x,y,z,s=1)=>{const o=new T.Mesh(autres[nom],m);o.name='alessia-'+nom;o.castShadow=true;o.position.set(x,y,z);o.scale.z=s;hote.add(o);return o};
   // Le pinceau en travers du dos, les poils au-dessus de l'épaule droite.
   pose(rig.parts.veste,'pinceau',-.85,1.55,-.27).rotation.z=PI+.61;
   const lion=new T.Group();lion.name='lion';lion.position.set(LION.x,.03,LION.z);rig.body.add(lion);
   const c=pose(lion,'corps',-.02,-.02,0),tete=pose(c,'tete',.19,.42,0),queue=pose(c,'queue',-.25,.34,0);c.rotation.z=.62;
   for(const s of [1,-1])pose(c,'aile',.05,.41,s*.06,s).rotation.x=s*.12;
   for(const [x,s,a] of LION.pattes)pose(c,'patte',x,.3,s*.065,s).rotation.z=a;
   const suivre=rig.suivre;rig.suivre=function(t){suivre.call(this,t);tete.rotation.set(0,.5*sin(t*.7)*abs(sin(t*.7)),-.5+.03*sin(t*2.3));queue.rotation.set(.3*sin(t*3.1),0,.12*sin(t*2.4))};
  }
 });
})();
