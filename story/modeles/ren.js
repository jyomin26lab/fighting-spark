'use strict';
// HISTOIRE, REN, d'après les trois planches d'Alexandre (dossier du projet : ren/reference). Le basketteur de quartier : maillot trop grand, veste nouée à la taille, manchon, genouillère, nattes à perles d'or.
// Toutes les mesures sont lues sur les planches, en pixels (595 du talon au sommet du crâne), puis mises à l'échelle du jeu par U ; la tête l'est par E, dans le repère de peint.js, l'origine à hauteur des yeux.
(()=>{
 const {sin,cos,PI,abs,max,min,hypot}=Math,TAU=PI*2,{V,sat,mix}=peint,{rect,trait,uni}=window.peinture,U=.0042,E=.0044,JAMBE=.9205;
 const u=(...l)=>l.map(v=>v*U),e=l=>l.map(v=>v*E),px=p=>[p[0]/U,p[1]/U];
 // Ombre, moyen, clair, éclat.
 const BLEU=[0x26267c,0x323a9e,0x3c4bc0,0x5a68da],SHORT=[0x202068,0x2b3188,0x3541a6,0x4c58c0],CREME=[0xd3aab4,0xf2d2c2,0xfee9d4,0xfff6e8],OR=[0xd98420,0xf5a326,0xffb824,0xffd06a],NUIT=[0x18173a,0x232050,0x2f2a62,0x433d7c];
 const P={peau:[0x8e3f34,0xb5562f,0xcd6c38,0xea9054],rose:[0x93392f,0xbd5030,0xd9653c,0xee8a58],oreille:[0x86372e,0xab4a2c,0xc65f34,0xe08450],cheveu:[0x1d1534,0x2c2247,0x3d315c,0x57487c],maillot:[0xd2651f,0xf08524,0xffa21f,0xffbf4c],creme:CREME,bleu:BLEU,short:SHORT,or:OR,nuit:NUIT,
  rosee:[0xd4949a,0xeeb4ac,0xfaccbf,0xffe2d6],turquoise:[0x2f8f98,0x43b0ae,0x5cc9bd,0x8ae0d0],citron:[0xc8a832,0xe4c944,0xf5dd5a,0xffed8c],
  blanc:[0xd8c2d0,0xf6eae2,0xfdf5ec,0xfdf5ec],iris:uni(0x4a2822),noir:uni(0x20121c),reflet:uni(0xffffff),trait:uni(0x241526),sourcil:uni(0x2a1c3a),bouche:uni(0x6a2a20),gorge:uni(0x5a1a28),langue:uni(0xe8706a)};

 // ── Tête. Menton pointu, joues hautes, crâne rond.
 const CRANE=[[-48.5,[[0,38],[5,37.5],[9,35],[9.5,31],[7,28],[4,27],[0,27]]],[-38,[[0,45],[11,43],[20,34],[22,22],[16,14],[8,12],[0,12]]],[-24,[[0,46.5],[14,44],[31,32],[38,10],[33,-8],[15,-20],[0,-24]]],[-8,[[0,46],[17,44],[37,32],[46,6],[43,-24],[21,-44],[0,-48]]],
  [8,[[0,45.5],[18,43.5],[40,31],[49,4],[47,-28],[23,-51],[0,-56]]],[27,[[0,44],[18,42],[40,29],[49.5,2],[47,-29],[23,-52],[0,-57]]],[46,[[0,36],[16,34],[34,22],[43,-1],[39,-29],[19,-46],[0,-50]]],[66,[[0,12],[8,11],[16,6],[18,-6],[15,-16],[8,-21],[0,-22]]]].map(([y,h])=>[y*E,h.map(e)]);
 const at=(y,a,g=0)=>peint.autour(CRANE,y*E,a,g*E).map(v=>v/E);
 // Le bandeau est haut sur le front et bas sur la nuque : [bas, haut] à la profondeur z.
 const BANDEAU=[z=>25+(z-45)*.34,z=>44+(z-45)*.3];
 const surBandeau=(k,a,g)=>{let p=[0,20,0];for(let i=0;i<8;i++)p=at(BANDEAU[k](p[2]),a,g);return p};
 // Point du crâne dans une direction, vu d'un centre placé derrière le front.
 const COEUR=V(0,8,-6),vers=(d,g)=>{let r0=0,r1=90;for(let i=0;i<14;i++){const r=(r0+r1)/2,p=d.clone().multiplyScalar(r).add(COEUR),q=at(p.y,Math.atan2(p.x,p.z));if(p.y<66&&hypot(p.x,p.z)<hypot(q[0],q[2]))r0=r;else r1=r}return d.clone().multiplyScalar(r0+g).add(COEUR)};
 function coiffure(A){
  // Sept grosses tresses couchées, du front à la nuque ; la peau du crâne se voit entre elles. Elles s'écrasent en passant sous le bandeau.
  const axe=V(0,.32,1).normalize(),haut=V(0,1,-.32).normalize(),cote=V(1,0,0),N=15,ang=i=>.3+i/N*2.5;
  for(let b=-3;b<=3;b++){
   const f=b*.335,rad=haut.clone().multiplyScalar(cos(f)).addScaledVector(cote,sin(f)),dir=t=>axe.clone().multiplyScalar(cos(t)).addScaledVector(rad,sin(t)),travers=axe.clone().cross(rad).normalize(),R=[];
   for(let i=0;i<=N;i++){const d=dir(ang(i)),p=vers(d,0),k=sat((p.y-BANDEAU[1](p.z)+2)/7),r=(i%2?1.08:.9),w=(3+6.4*k)*r*sin(ang(i))**.4,h=(1.2+7.2*k)*r;
    R.push([[1,-.25],[.78,.62],[0,1],[-.78,.62],[-1,-.25]].map(([x,y])=>V(...e(p.clone().addScaledVector(travers,x*w).addScaledVector(d,y*h).toArray()))))}
   A.gaine(R,P.cheveu,{ao:(k,j)=>((k+j)%2?.02:.2)+(k===4?.3:0)});
  }
  // Sous le bandeau : une patte devant l'oreille, puis les cheveux ras jusqu'à la nuque.
  const bas=a=>{const l=[[1.42,14],[1.56,2],[1.85,-4],[2.15,-16],[2.6,-23],[PI,-25]];let i=0;while(i<l.length-2&&l[i+1][0]<a)i++;return mix(l[i][1],l[i+1][1],sat((a-l[i][0])/(l[i+1][0]-l[i][0])))},M=24,col=i=>1.42+i*(TAU-2.84)/M,sym=a=>a>PI?TAU-a:a;
  for(let i=0;i<M;i++){const [a,b]=[col(i),col(i+1)],h=(x,k)=>{const s=surBandeau(0,x,1.6);return at(mix(bas(sym(x)),s[1]+3,k),x,2.6)};for(const [k0,k1] of [[0,.34],[.34,.67],[.67,1]]){const [p,q,r,s]=[h(a,k0),h(b,k0),h(a,k1),h(b,k1)].map(e);A.tri(p,q,r,P.cheveu,{ao:.25});A.tri(r,q,s,P.cheveu,{ao:.25})}}
  // Le bandeau.
  const tour=(k,g,dy=0)=>Array.from({length:16},(_,i)=>{const p=surBandeau(k,(i-.5)*TAU/16,g);return e([p[0],p[1]+dy,p[2]])});
  A.hull([tour(0,.5,1.5),tour(0,5.4),tour(1,5.4,-1),tour(1,.5,.5)],P.bleu,{bas:false,haut:false,ao:(i,j)=>j===1?.4:j===3?.05:0});
  // Sept nattes libres, en éventail, chacune sa perle.
  for(const [a,...bout] of [[0,0,-38,-80],[.28,24,-45,-73],[.58,46,-46,-59],[.94,63,-38,-38]])for(const s of a?[-1,1]:[1]){
   const o=surBandeau(0,PI-s*a,1),b=[s*bout[0],bout[1],bout[2]],R=[],pal=[],n=10;o[1]+=2;const l=Array.from({length:n+1},(_,i)=>{const k=i/n;return [mix(o[0],b[0],k),mix(o[1],b[1],k**1.25),mix(o[2],b[2],k**.8)]}),mou=p=>.8*sat(hypot(p[0]/E-o[0],p[1]/E-o[1],p[2]/E-o[2])/48)**1.6;
   A.tube(l.slice(0,9).map(e),l.slice(0,9).map((_,i)=>[2.6,4.6][i]*E||(i%2?6.4:5.3)*E),6,P.cheveu,{mou,ao:(k,j)=>j%2*.14});A.tube([l[7],l[7.5|0],l[8]].map((p,i)=>e(i===1?p.map((v,c)=>mix(v,l[8][c],.5)):p)),[6.6,7.6,6.6].map(v=>v*E),6,P.or,{mou});A.tube(l.slice(8).map(e),[5.4,5.8,4.2].map(v=>v*E),6,P.cheveu,{mou});
  }
 }
 // Une bande de tissu autour d'un membre : [hauteur, rayon], le premier et le dernier rang rentrent dessous.
 const manchette=(A,l,pal,o={})=>A.hull(l.map(([y,r,c=0])=>A.ring(y,r*U,r*.95*U,c*U,0,o.n||8)),pal,{bas:false,haut:false,ao:(i,j)=>j===l.length-1||j===1?.35:0,...o});
 const pieces={
  visage(A){
   for(const c of [-1,1]){ // grandes oreilles décollées
    const or=(x,k)=>[[14,-13],[17,-23],[8,-33],[-6,-31],[-18,-20],[-19,-11],[-8,-5],[6,-5]].map(([y,z])=>V(...e([c*(x+(-z-18)*.22),-4+y*k,-18+(z+18)*k])));
    A.gaine([or(43,.8),or(55,1.04),or(59,.9)],P.oreille);A.gaine([or(58.6,.62),or(60,.5)],P.oreille,{ao:.5})}
   const n=(a,b,c,ao=0)=>A.tri(e(a),e(b),e(c),P.rose,{ao}),h=[0,-7,45.5],b=[0,-17.5,53],l=[0,-22,46];for(const c of [-1,1]){const w=[c*5.5,-20.5,44.5];c>0?(n(h,w,b,.1),n(b,w,l,.55)):(n(h,b,w),n(b,l,w,.55))}
   coiffure(A);
  },
  veste(A){
   A.hull([[148,19,17,-3],[164,15.5,15,-3],[182,14.5,14.5,-3],[200,14,15,-5],[214,12,14,-7]].map(([y,x,z,c])=>A.ring(y*U,x*U,z*U,0,c*U,9)),P.peau,{ao:(i,j)=>j>=2?.42:.12});
   A.hull([[-32,20,26],[-18,41,37],[2,50,41],[22,47,38],[34,42,34]].map(([y,x,z],j)=>A.ring(y*U,x*U,z*U,0,0,12)),P.short,{ao:(i,j)=>j>2?.35:0});
   // Le maillot : étroit aux épaules, il blouse sur la hanche et pend plus bas à sa droite.
   const B=[[38,45,36,5,1],[27,54,44,6,1],[31,60,49,7,1],[46,61.5,49,7,.7],[62,56,45,6,.25],[86,49.5,41,5],[112,46,38,5],[136,46.5,36,3],[152,45,31,0],[163,38,25,-3],[170,29,21,-4]];
   A.hull(B.map(([y,x,z,c,t=0],j)=>A.ring(y*U,x*U,z*U,0,c*U,14,j>1&&j<5?.028:0,j*.9).map(p=>[p[0],p[1]-t*19*U*sat(-p[0]/U/52),p[2]])),(i,j)=>P.maillot,{bas:false,uv:px,tag:(i,j)=>i<4||i>11?'devant':'dos',ao:(i,j)=>j===1?.6:j===2?.24:j===4&&i%3===1?.3:0});A.lisser();
   for(const t of ['devant','dos'])for(const s of [-1,1]){const m=l=>l.map(f=>f.map(([x,y])=>[s*x,y]));A.decouper(t,m([[[41,190],[41,140],[44,112],[46,102],[80,102],[80,190]]]),P.creme,{ao:.16});A.decouper(t,m(trait([[36.5,176],[39.5,146],[42.4,116],[46,99]],2.4)),P.creme)}
   A.decouper('devant',[[[20,142],[-15,96],[2,95],[7,105.5]],[[-13,54],[22,104.5],[7,105.5],[2,95]]],P.creme);
   A.decouper('devant',[[[-44,22],[-8,40],[-46,34]],[[4,38],[44,56],[36,46]],[[20,60],[46,84],[44,66]]],P.maillot,{ao:.4});A.decouper('dos',[[[10,40],[46,58],[40,44]],[[-46,30],[-14,50],[-44,42]]],P.maillot,{ao:.4});
   // Le col du tee-shirt.
   const col=(y,r,z,c=-4)=>A.ring(0,r*U,z*U,0,c*U,12).map(p=>[p[0],(y-.42*max(0,p[2]/U+4))*U,p[2]]);
   A.hull([col(163,31,24),col(169,30,24.5),col(174,25.5,20),col(170,17,15)],P.creme,{bas:false,haut:false,ao:(i,j)=>j===3?.5:j===1?.2:0});
   // La veste nouée : un boudin autour des hanches, le nœud devant.
   A.tube(Array.from({length:17},(_,i)=>{const a=i*TAU/16;return u(52*sin(a),19+5*cos(a),2+43*cos(a))}),Array(17).fill(7.5*U),6,P.bleu,{ao:(k,j)=>j%2*.14});
   A.tube([u(-15,24,45),u(-6,25,54),u(6,24,54),u(15,23,45)],[7*U,12*U,12*U,7*U],7,P.bleu,{plat:.75});
   // La sacoche, à sa gauche, et sa sangle sombre.
   const a=.95,O=V(...u(48*sin(a),9,2+44*cos(a))),t=V(cos(a),0,-sin(a)),n=V(sin(a),.1,cos(a)).normalize(),h=n.clone().cross(t),S=(x,y,z)=>O.clone().addScaledVector(t,x*U).addScaledVector(h,y*U).addScaledVector(n,z*U),plaque=(l,H,z,c)=>[[1,1-c],[1-c,1],[c-1,1],[-1,1-c],[-1,c-1],[c-1,-1],[1-c,-1],[1,c-1]].map(([p,q])=>S(p*l,q*H,z)),bloc=(x0,x1,y0,y1,z0,z1)=>[z0,z1].map(z=>[[x1,y0],[x1,y1],[x0,y1],[x0,y0]].map(([x,y])=>S(x,y,z)));
   A.gaine([plaque(22,19.5,2,.3),plaque(24,21.5,8,.3),plaque(24,21.5,15,.3),plaque(19.5,17.5,20,.3)],P.bleu,{ao:(k,j)=>j===0?.4:0});
   A.gaine([plaque(24.6,22,9.5,.3),plaque(24.6,22,12.5,.3)],P.nuit);
   A.gaine(bloc(-15,16,7,11.5,19,22),P.or);A.gaine(bloc(-15,-10,-6,9,20,24),P.or);A.gaine(bloc(-10,14,-13,1,19.4,21),P.bleu,{ao:.22});
   A.gaine(Array.from({length:9},(_,i)=>{const q=.1+i*.21;return [[53,22],[59.5,22],[59.5,14],[53,14]].map(([r,y])=>V(...u(r*sin(q),y+5*cos(q),2+(r-8.5)*cos(q))))}),P.nuit);
  },
  bras(A,_,s){
   A.hull([[-.1,8],[.3,11.5],[.75,11.5],[.96,10.8],[1.08,8]].map(([y,r])=>A.ring(y,r*U,r*.95*U,0,0,8)),(i,j)=>s>0?P.bleu:P.peau,{ao:(i,j)=>j<3?.4:0});
   // Manche courte et large, un double ourlet.
   A.hull([[-.25,7],[-.18,14],[-.05,19],[.2,20.5],[.48,23],[.66,25],[.67,25.8],[.85,27],[.85,22],[.6,12]].map(([y,r],j)=>A.ring(y,r*U,r*.96*U,0,0,9,j>2&&j<8?.03:0,j<5?j+(s>0?2:0):4)),P.creme,{haut:false,ao:(i,j)=>j===6?.5:j>7?.55:j===5&&i%3===1?.25:0});
  },
  'avant-bras'(A,_,s){
   A.hull([[-.13,6],[-.03,10.4],[.2,12],[.5,10.6],[.86,8.2],[1.04,7.4]].map(([y,r],j)=>A.ring(y,r*U,r*.94*U,j===2?U:0,0,8)),s>0?P.bleu:P.peau,{ao:(i,j)=>(i+j)%4===1?.16:0});
   if(s>0)manchette(A,[[.84,7],[.85,10],[1.0,9.6],[1.01,7]],P.creme);
   else manchette(A,[[.87,7],[.88,10],[.93,10.4],[.98,10],[.99,7]],(i,j)=>(i+(j>2))%2?P.citron:P.turquoise,{n:12});
  },
  main(A,_,s){
   const z=-s,o=(x,hy,hz)=>[[1,.55],[.55,1],[-.55,1],[-1,.55],[-1,-.55],[-.55,-1],[.55,-1],[1,-.55]].map(([a,b])=>u(x,a*hy,b*hz)),doigt=(l,r,ao)=>A.tube(l.map(p=>u(...p)),r.map(v=>v*U),5,P.peau,{ao});
   A.hull([o(-8,10,8.5),o(7,13,10),o(20,17.5,10),o(31,17,8.5)],P.peau);
   for(let i=0;i<4;i++){const y=12.8-i*8.6,l=[28,33,31,24][i],k=1+[.28,.1,.12,.34][i];doigt([[28,y,0],[30+l*.35,mix(y,y*k,.4),z],[30+l*.66,y*k,z*5],[30+l,y*k,z*10]],[5,5.2,4.8,3.4],i%2?.12:0)}
   doigt([[0,9,z*2],[12,20.5,z*6],[24,26,z*9.5],[34,27.5,z*12.5]],[6.6,6.4,5.5,3.6]);
  },
  cuisse(A,_,s){
   A.hull([[.5,20],[.85,20.5],[1.0,19.5],[1.12,14]].map(([y,r])=>A.ring(y,r*U,r*.96*U,0,0,8)),P.peau,{ao:(i,j)=>j<3?.3:0});
   A.hull([[-.16,14],[-.07,30],[.08,36],[.4,38],[.77,40],[.775,41.2],[.94,42.4],[.945,36],[.7,20]].map(([y,r],j)=>A.ring(y,r*1.04*U,r*.92*U,0,0,10,j>2&&j<7?.02:0,j<5?j+(s>0?2:0):4)),(i,j)=>j===5||j===6?P.creme:P.short,{haut:false,ao:(i,j)=>j>6?.6:j===4&&i%3===1?.32:j===5?.1:0});
  },
  jambe(A,_,s){
   A.hull([[-.18,10],[-.08,19],[.1,20.2],[.34,21.6,-2.5],[.6,17.4,-1]].map(([y,r,c=0])=>A.ring(y,r*U,r*.95*U,c*U,0,8)),P.peau,{ao:(i,j)=>(i+j)%4===1?.14:0});
   manchette(A,[[.57,16,-1],[.58,18.6,-1],[.72,17.2],[.9,16],[1.03,15]],P.creme);
   if(s<0)return;
   // Genouillère, plaque d'or sur la rotule (devant : +x).
   A.hull([[-.12,18],[-.11,23],[.06,24.5],[.26,24.6],[.265,18]].map(([y,r])=>A.ring(y,r*U,r*.95*U,0,0,10)),P.bleu,{bas:false,haut:false,uv:'tour',tag:'genou',ao:(i,j)=>j===1||j===4?.3:0});A.lisser();A.decouper('genou',[rect(PI/2-.5,PI/2+.5,-.045,.165)],P.or);
  },
  pied(A){
   // Le pied est étiré par la jambe (athletes.js) : ses hauteurs s'écrivent en pixels, ramenées d'avance.
   const H=U/JAMBE,pt=([x,y,z])=>[x*U,y*H,z*U],S=[[0,26],[20,30],[45,31],[64,24],[74,0],[64,-24],[45,-31],[20,-30],[0,-26],[-26,-21],[-35,0],[-26,21]],an=(k,y,f=x=>x,kz=k)=>S.map(([x,z])=>pt([f(x)*k+(1-k)*16,typeof y==='function'?y(x):y,z*kz])),o={uv:p=>[p[0]/U,p[1]/H]};
   // Semelle épaisse : rose au talon, sous la voûte et à la pointe, crème au-dessus.
   A.hull([an(.95,-54),an(1,-52),an(1,x=>x<-10?-38:x>50?-43:-47),an(1,-35),an(.93,-33.5)],(i,j)=>j<3?P.rosee:P.creme,{haut:false,ao:(i,j)=>j===1?.12:0});
   A.hull([an(.92,-34),an(.93,x=>-21-max(0,x-34)*.22),an(.88,x=>-8-max(0,x-4)*.4,x=>min(x,54),.76),an(.86,x=>3-max(0,x)*.2,x=>min(x,26),.68),an(.84,8,x=>min(x,13),.62)],P.creme,{bas:false,...o,tag:'cote',ao:(i,j)=>j===3?.08:0});A.lisser();
   A.decouper('cote',[[[-36,-30],[-34,-17],[-10,-4],[-9,-22]],[[-10,-4],[18,-24],[9,-34.5],[-9,-22]],[[43,-36],[45,-27.5],[80,-25.5],[80,-36]]],P.bleu);
   const tour=(l,pal,q)=>A.hull(l.map(([y,x,z,c=-5])=>A.ring(y*H,x*U,z*U,c*U,0,9)),pal,{bas:false,haut:false,...q});
   tour([[4,20,18],[20,18.5,17],[29,19.5,18],[30,14,13]],P.creme,{ao:(i,j)=>j===3?.5:0});
   tour([[-2,18,16,-7],[-1,22.5,21,-7],[13,22.5,21,-6],[14,17,15,-6]],P.or,{ao:(i,j)=>j===1?.25:0});
   // Languette haute, lacets, œillets bleus.
   A.ruban([[37,-18,0],[26,-3,0],[20.5,12,0],[20,32,0]].map(pt),[11,12.5,14.5,16.5].map(v=>v*U),3.2*U,[1,.35,0],P.creme,{ao:(k,j)=>j<2?.34:.05});
   for(const [x,y] of [[24,.5],[31.5,-8],[39,-16]]){A.tube([[x-4,y-5,-15.5],[x+3,y,0],[x-4,y-5,15.5]].map(pt),[2.8,3.4,2.8].map(v=>v*U),4,P.creme);A.tube([[x-7,y-9,-15],[x-1,y-5,-12.5]].map(pt),[2.6*U,2.6*U],4,P.bleu);A.tube([[x-7,y-9,15],[x-1,y-5,12.5]].map(pt),[2.6*U,2.6*U],4,P.bleu)}
  }
 };

 // ── Le tissu qui pend : le dos de la veste, d'une hanche à l'autre, et ses deux manches nouées devant.
 const COL=13,RANG=6,veste={grille:Array.from({length:RANG},(_,j)=>{const k=j/(RANG-1);return Array.from({length:COL},(_,i)=>{const q=i/(COL-1),a=mix(1.02-.12*k,TAU-1.02+.12*k,q),pli=1+(i%2?.05:-.05)*k,bas=-64-20*abs(cos(q*PI))**1.5-(i%2?7:0);return u((mix(53,80,k**.8)*pli)*sin(a),mix(20,bas,k),mix(44,62,k**.8)*pli*cos(a)+2)})}),tenue:.014,ep:.016};
 const manche=s=>etoffes.pan({x:s*4*U,y:21*U,z:55*U,bas:(s<0?-64:-52)*U,biais:s*15*U,larg:k=>mix(7,13.5,k**.6)*U,avance:.04,n:3,rangs:5,tenue:.012,ep:.03});
 const manches=[-1,1].map(manche);
 peint.modele('ren',{
  proportions:{height:1,head:U/E,neck:1.02,neckW:.7,torso:1.072,shoulders:.6955,chest:.7,waist:.6,pelvis:.96,depth:.85,upper:.808,fore:.779,thigh:.913,calf:.928,cog:.127},
  profil:CRANE,palette:P,traits:{oeil:[.94,1.04],sourcil:.0135,severite:-.42},pieces,rayons:{cuisse:.10,jambe:.075},
  tissus:[{coupe:veste,patron:()=>peint.patron(veste,P.bleu,{ao:(i,j)=>(i%2?.22:0)+(j===RANG-1?.1:0),doublure:P.bleu})},...manches.map(c=>({coupe:c,patron:()=>peint.patron(c,(i,j)=>j>3?P.creme:P.bleu,{ao:(i,j)=>j===4?.12:i*.1})}))]
 });
})();
