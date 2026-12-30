'use strict';
// HISTOIRE, LE SAC. Les objets et les pin's en volume, ce qui est accroché au sac, ce qui attend d'être trouvé dans les lieux, et l'écran du sac.
// Les règles (effets, emplacements) sont dans regles.js : ici, seulement ce qui se voit et se manipule.
const sac=(()=>{
 const T=THREE,{sin,cos,PI,min,max,abs,floor,ceil,hypot}=Math,{Moule,shade,noise,ease}=monde,P=()=>recit.P,txt=(k,o)=>recit.txt(k,o),flag=(k,v)=>recit.flag(k,v),R=Regles;

 // ── Objets : quelques volumes chacun, posés sur y = 0, une trentaine de centimètres. Le même modèle sert au sol, dans la main et en vignette.
 const prisme=(b,pts,z0,z1,col,face=col)=>{const n=pts.length;for(let i=1;i<n-1;i++){b.tri([...pts[0],z1],[...pts[i],z1],[...pts[i+1],z1],face);b.tri([...pts[0],z0],[...pts[i+1],z0],[...pts[i],z0],face)}pts.forEach((p,i)=>{const q=pts[(i+1)%n];b.quad([...p,z1],[...p,z0],[...q,z0],[...q,z1],col)})};
 const RIZ=0xfdf8ea,ALGUE=0x1f3a30,PAIN=0xd89a4e,MIE=0xfff0cc,BOIS=0x9a5a34;
 const FORMES={
  pomme:b=>{b.blob(0,.13,0,.14,.125,.14,0xe8392c,3,.05,[0xb82430,0xe8392c,0xff6a48]);b.bar([0,.22,0],[.025,.31,0],.022,0x6a4226);b.tri([.02,.27,0],[.13,.33,.02],[.09,.25,.03],0x6cc04a);b.tri([.09,.25,.03],[.13,.33,.02],[.02,.27,0],0x4a9a3a)},
  onigiri:b=>{prisme(b,[[-.17,.03],[-.13,0],[.13,0],[.17,.03],[.045,.27],[0,.29],[-.045,.27]],-.06,.06,RIZ);b.box(0,-.004,0,.13,.13,.135,ALGUE)},
  sandwich:b=>{const t=k=>[[-.17*k,0],[.17*k,0],[-.17*k,.3*k]];for(const [z,h,c,k] of [[-.075,.04,PAIN,1],[-.034,.016,0x7cc84e,1.06],[-.018,.02,0xf04a3a,.98],[.002,.016,0xffd23a,1.05],[.018,.02,0xf4a0a0,1],[.038,.04,PAIN,1]])prisme(b,t(k),z,z+h,c,c===PAIN?MIE:c)},
  bento:(b,servi)=>{b.box(0,0,0,.42,.12,.3,0xc8283a,{tx:1.04,tz:1.04});b.box(0,.1,0,.38,.03,.26,0x2a1c24);b.box(-.1,.11,0,.17,.05,.24,RIZ);b.blob(-.1,.17,0,.028,.02,.028,0xe8392c,1,0);for(const z of [-.07,.02])b.blob(.06,.14,z,.05,.035,.045,PAIN,2,.1);b.box(.14,.11,-.05,.07,.045,.1,0xffd84a);b.blob(.13,.14,.07,.05,.04,.045,0x5cb84a,4,.2);if(!servi){b.bar([-.22,.16,.17],[.22,.17,.19],.016,BOIS);b.bar([-.22,.16,.2],[.22,.17,.21],.016,BOIS)}},
  // Le même, couvercle fermé.
  boite:b=>{b.box(0,0,0,.42,.12,.3,0xc8283a,{tx:1.04,tz:1.04});b.box(0,.12,0,.45,.05,.33,0x2a1c24,{tx:.95,tz:.95});b.box(0,.05,0,.05,.125,.345,0xfdf8ea)},
  repas:(b,servi)=>{b.cyl(0,0,0,.1,.2,.13,12,0x2a6fb8);b.cyl(0,.128,0,.185,.185,.012,12,0xf0c070);b.blob(-.06,.15,.02,.09,.04,.08,RIZ,2,.1);b.blob(.08,.155,-.03,.07,.04,.06,0xb8603a,3,.12);b.blob(.05,.16,.08,.045,.035,.04,0xffffff,1,.03);b.blob(.05,.185,.08,.02,.014,.02,0xffb02a,1,0);b.blob(-.05,.16,-.09,.05,.035,.035,0x62bc4c,5,.2);if(!servi){b.bar([.12,.13,.12],[.3,.3,.2],.014,BOIS);b.bar([.15,.13,.09],[.33,.29,.17],.014,BOIS)}},
  plat:(b,servi)=>FORMES.repas(b,servi),
  isotonique:b=>{b.cyl(0,0,0,.075,.08,.2,10,0x38b8f0);b.cyl(0,.2,0,.08,.035,.06,10,0x38b8f0);b.cyl(0,.07,0,.082,.083,.09,10,0xfdf8ea,{open:1});b.at(0,.115,.083,0,()=>b.etoile(0,0,0,.04,0xff6a3a,.008));b.cyl(0,.26,0,.04,.04,.05,8,0xff6a3a)},
  barre:b=>{b.at(0,.02,0,0,()=>{b.box(0,0,0,.34,.07,.13,0xff8a2a,{tz:.8});b.box(0,.012,0,.4,.02,.12,0xffd23a);b.box(.1,.004,0,.09,.072,.132,0x4a2a1c,{tz:.8})})},
  chaussures:b=>{for(const s of [-1,1])b.at(0,0,s*.085,s*-.12,()=>{b.box(.02,0,0,.3,.035,.12,0xffffff);b.box(.05,.035,0,.22,.06,.11,0x2ad0c0,{tx:.8,tz:.8});b.box(-.06,.035,0,.12,.13,.11,0x2ad0c0,{tz:.8});b.box(-.06,.16,0,.08,.012,.07,0x1a2a3a);b.tri([-.1,.12,s*.058],[-.24,.2,s*.075],[-.09,.06,s*.06],0xfff4d8);b.tri([-.09,.06,s*.06],[-.24,.2,s*.075],[-.1,.12,s*.058],0xfff4d8)})},
  serviette:b=>{for(const [y,z] of [[0,-.07],[0,.07],[.115,0]])b.at(0,y+.065,z,0,()=>{b.at(0,0,0,0,()=>{for(let i=0;i<10;i++){const a=i*PI/5,q=a+PI/5,r=.068,A=[r*cos(a),r*sin(a)],B=[r*cos(q),r*sin(q)];b.quad([-.15,A[1],A[0]],[.15,A[1],A[0]],[.15,B[1],B[0]],[-.15,B[1],B[0]],y?0x9fe0f4:0xfdf8ea);for(const s of [-1,1])b.tri([s*.15,0,0],[s*.15,...(s>0?[A[1],A[0]]:[B[1],B[0]])],[s*.15,...(s>0?[B[1],B[0]]:[A[1],A[0]])],0x7ac8e4)}})})},
  fragment:b=>b.lum(()=>{const o=(x,y,z,r,h,c)=>{for(let i=0;i<5;i++){const a=i*PI*.4,q=a+PI*.4,A=[x+r*cos(a),y+h*.42,z+r*sin(a)],B=[x+r*cos(q),y+h*.42,z+r*sin(q)];b.tri(B,A,[x,y+h,z],i%2?c:shade(c,1.4));b.tri(A,B,[x,y,z],i%2?shade(c,.7):shade(c,.85))}};o(0,.01,0,.075,.32,0x5ae8f4);o(-.09,.01,.03,.04,.18,0xff7ab8);o(.09,.01,.02,.045,.2,0xffd23a)}),
  jetons:b=>{for(let i=0;i<3;i++)b.cyl((i-1)*.02,i*.04,0,.13,.13,.034,12,i%2?0xffb02a:0xffd23a);b.at(.02,.13,0,0,()=>b.cyl(0,-.01,0,.06,.06,.012,8,0xff6a3a))},
  dossier:b=>{b.at(0,.02,0,0,()=>{b.box(0,0,0,.26,.32,.03,0xf0b050);b.box(.0,.02,.018,.21,.27,.012,0xfffbea);b.box(0,.24,.026,.21,.04,.006,0x2a4a9a);for(let i=0;i<4;i++)b.box(-.02,.06+i*.04,.026,.13,.012,.004,0x9aa4b8)})},
  carte:b=>{b.at(0,.05,0,0,()=>{b.box(0,0,0,.36,.22,.016,0xfdf6e6);b.box(0,.17,.002,.36,.05,.016,0xf08a2a);b.box(-.1,.03,.003,.1,.12,.016,0x3aa8c8);b.at(.09,.09,.012,0,()=>b.etoile(0,0,0,.05,0xff6a3a,.01))})},
  // Ce que les scènes mettent dans les mains. Une page penche vers celui qui la lit : l'écrit est de son côté (z négatif), et se lit à l'endroit sur ses deux faces.
  page:(b,w,h,papier,dessin)=>b.at(0,.0,0,0,()=>{const p=(x,y,d=0)=>[x,y*h,-.05+.17*y-d];b.quad(p(w/2,0),p(-w/2,0),p(-w/2,1),p(w/2,1),papier);b.quad(p(-w/2,0),p(w/2,0),p(w/2,1),p(-w/2,1),papier);dessin?.((x0,x1,y0,y1,c)=>{for(const s of [1,-1]){const d=-.006*s;b.quad(p(s*x1,y1,d),p(s*x0,y1,d),p(s*x0,y0,d),p(s*x1,y0,d),c)}})}),
  lettre:b=>FORMES.page(b,.26,.34,0xfdf8ea,r=>{for(let i=0;i<5;i++)r(-.09,i%2?.09:.05,.72-i*.12,.76-i*.12,0x8a94a8);r(.03,.08,.06,.16,0xd8433a)}),
  photo:b=>FORMES.page(b,.32,.26,0xffffff,r=>{r(-.135,.135,.2,.92,0x7ac8f0);r(-.135,.135,.2,.34,0x8ac86a);for(const [x,c] of [[-.08,0x6a2ac8],[0,0xf4ead8],[.08,0xff9a2a]]){r(x-.03,x+.03,.3,.56,c);r(x-.022,x+.022,.56,.74,0xb87850)}}),
  dossard:b=>FORMES.page(b,.34,.3,0xffffff,r=>{r(-.17,.17,.86,1,0x2a8ad8);for(const x of [-.07,.07]){r(x-.045,x+.045,.62,.7,0x26304a);r(x+.02,x+.045,.16,.66,0x26304a)}}),
  livre:b=>{for(const s of [-1,1]){const q=(x,z,y=0)=>[s*x,.06+.12*x+y,z*.9];for(const [y,w,c] of [[0,.2,0xc84a3a],[.02,.18,0xfff6e0]]){const l=[q(0,-.13,y),q(w,-.13,y),q(w,.13,y),q(0,.13,y)];b.quad(...l,c);b.quad(...[...l].reverse(),c)}}},
  calepin:b=>{b.box(0,0,0,.2,.27,.04,0x3a9a6a);b.box(.0,.02,-.004,.21,.23,.03,0xfff6e0);b.box(0,.12,.022,.12,.06,.006,0xfff6e0)},
  biscuits:b=>{b.box(0,0,0,.2,.3,.1,0xf0a040);b.box(0,.06,0,.205,.12,.105,0xfff4d8);b.at(0,.12,.055,0,()=>b.blob(0,0,0,.05,.05,.012,0xb8703a,2,.05));b.cyl(.05,.29,0,.045,.045,.05,9,0xd89a4e)},
  guide:b=>{b.cyl(0,0,0,.13,.13,.05,12,0xe8843a);b.cyl(0,.05,0,.105,.105,.012,12,0xfdf8ea);b.box(0,.062,.03,.03,.012,.12,0xe8402a);b.box(0,.062,-.05,.03,.012,.08,0x2a3040)},
  ballon:b=>b.at(0,.2,0,0,()=>distribution.balle(b,0xffa03a,.24)),
  bouchon:b=>{b.at(0,.08,0,0,()=>{b.blob(0,0,0,.08,.08,.018,0x1c1a28,2,0);b.blob(0,0,-.014,.05,.05,.012,0x5a5a70,2,0)})},
  coupe:b=>{b.box(0,0,0,.2,.06,.2,0x5a2e22);b.cyl(0,.06,0,.07,.03,.1,10,0xffc83e);b.cyl(0,.16,0,.05,.16,.2,10,0xffc83e);for(const s of [-1,1]){b.bar([s*.13,.32,0],[s*.23,.3,0],.03,0xffc83e);b.bar([s*.23,.3,0],[s*.1,.2,0],.03,0xffc83e)}b.at(0,.27,.14,0,()=>b.etoile(0,0,0,.06,0xffffff,.02))},
  appareil:b=>{b.box(0,0,0,.24,.17,.09,0x2a2a36);b.box(0,.17,0,.09,.04,.07,0x2a2a36);b.box(0,.1,0,.245,.03,.095,0xe8843a);b.bar([0,.08,.04],[0,.08,.13],.11,0x4a4a5a)},
  carton:b=>{b.box(0,-.05,0,.46,.26,.32,0xb8844c);for(let i=0;i<5;i++)b.box(-.15+i*.075,.1,0,.03,.2,.26,i%2?0xfdf8ea:0xf0b050)},
  etoile:b=>b.at(0,.09,0,0,()=>b.etoile(0,0,0,.1,0xffd23a,.03)),
  beignet:b=>{for(let i=0;i<9;i++){const a=i*PI*2/9;b.blob(.09*cos(a),.14+.09*sin(a),0,.05,.05,.045,i%2?0xe8a860:0xd8944a,i,.05)}},
  barrette:b=>{b.bar([-.15,.05,0],[.15,.05,0],.035,0xf0a0c0);b.at(.06,.09,.02,0,()=>b.etoile(0,0,0,.09,0xffd23a,.03))}
 };
 const objet=(id,k=1,servi)=>{const g=new T.Group(),b=new Moule();FORMES[id](b,servi);b.mesh(g);g.scale.setScalar(k);return g};

 // ── Pin's : le contour de l'illustration découpé dans le métal, l'émail posé dessus. Une rareté, un métal.
 const METAL=['#c4d0dc','#ffc83e','#a878ff','#ff6f91'],rarete=['pin_r0','pin_r1','pin_r2','pin_r3'],geos=new Map(),metaux=[];let email=null;
 const image=(id,p=P())=>'pin-'+id+(p&&R.stade(p,id)?'2':'');
 const points=(nom,k=1)=>{const D=art.D.epingles,[,,w,h]=D.z[nom],B=D.bords[nom],s=1/max(w,h),l=[];for(let i=0;i<B.length;i+=2)l.push([(B[i]-.5)*w*s*k,(.5-B[i+1])*h*s*k]);return l};
 function epingle(id,p=P()){
  const nom=image(id,p),D=art.D.epingles;let G=geos.get(nom);
  if(!G){
   const forme=k=>new T.Shape(points(nom,k).map(q=>new T.Vector2(...q))),bord=new T.ExtrudeGeometry(forme(1.07),{depth:.07,bevelEnabled:true,bevelThickness:.035,bevelSize:.03,bevelSegments:1,curveSegments:1}),face=new T.ShapeGeometry(forme(1)),[x,y,w,h]=D.z[nom],s=max(w,h),v=face.attributes.position,u=face.attributes.uv;
   face.translate(0,0,.112);for(let i=0;i<v.count;i++)u.setXY(i,(x+w/2+v.getX(i)*s)/D.w,1-(y+h/2-v.getY(i)*s)/D.h);geos.set(nom,G={bord,face})}
  email??=new T.MeshStandardMaterial({map:art.tex('epingles'),alphaTest:.5,roughness:.32,emissive:0xffffff,emissiveMap:art.tex('epingles'),emissiveIntensity:.18});
  const r=R.pin(p,id).r,g=new T.Group();metaux[r]??=new T.MeshStandardMaterial({color:METAL[r],roughness:.3,metalness:.55,flatShading:true,emissive:METAL[r],emissiveIntensity:.12});g.add(new T.Mesh(G.bord,metaux[r]),new T.Mesh(G.face,email));return g;
 }
 // Emplacements sur la face extérieure du sac : [x, y, contre la poche, inclinaison]. L'étoile du sac garde le milieu.
 const PLACES=[[-.115,.4,0,.12],[.115,.4,0,-.1],[-.07,.14,1,-.08],[.07,.14,1,.1],[-.125,.29,0,-.14],[.125,.29,0,.12]],TAILLE=.105,creux=([x,y,poche])=>[x,y,poche?-.436:-.4+.04*(y+.02)];
 // Accroche au sac de quelqu'un les pin's de sa partie (h.partie). À rappeler dès qu'un pin's change de place.
 function accrocher(h){
  const pack=h.rig?.pack,p=h.partie;if(!pack||!p||!art.D.epingles)return;if(h.broches)h.broches.removeFromParent();const g=h.broches=new T.Group();
  p.epingles.forEach((id,i)=>{if(!id)return;const o=epingle(id,p),[x,y,z]=creux(PLACES[i]);o.position.set(x,y,z);o.rotation.set(0,PI,PLACES[i][3]);o.scale.setScalar(TAILLE);o.userData.id=id;g.add(o)});pack.add(g);
 }

 // ── À trouver. [objet ou pin's, x, z, hauteur au-dessus du sol, angle] : chacun est là pour une raison, dans un coin où l'on ne passe pas par hasard.
 const CACHES={
  residentiel:[['pomme',124.5,-100.5],['onigiri',-47,-39],['pin:legers',45.5,9.5],['serviette',-57.4,98.6]],
  centre:[['pomme',62.5,33.6],['barre',-126,-112],['isotonique',-20,-90]],
  plage:[['pin:filante',-176,6],['isotonique',44,-20],['fragment',38,112]],
  route:[['sandwich',-14,266.4],['isotonique',38.2,222.6],['pin:souffle',-91,-40],['bento',119,-198]],
  parc:[['pomme',9.6,6.4],['sandwich',43.6,-108.4],['chaussures',-96,-61]],
  scolaire:[['isotonique',9.8,108.6],['fragment',-60.4,-45]],
  academie:[['serviette',137,74.6],['chaussures',-146,-94],['fragment',-184,-120],['barre',124,-146]],
  ecole:[['serviette',-45.5,-7.2]],
  chambre:[['fragment',-1.4,-4.2]]
 };
 let monde_=null;
 const cle=(L,q)=>'pris_'+L.id+'_'+q[0].replace(':','_');
 const reste=L=>(CACHES[L.id]||[]).filter(q=>!flag(cle(L,q)));
 // Posées au sol, une étincelle brève de temps en temps. Explorateur les fait briller de plus loin, et le personnage tourne la tête vers elles.
 function trouvailles(L,t){
  if(monde_?.L!==L){monde_?.root.removeFromParent();monde_={L,root:new T.Group(),l:[]};L.root.add(monde_.root);if(P().drapeaux.sac_recu||L.id!=='chambre')for(const q of CACHES[L.id]||[]){const o=q[0].startsWith('pin:')?epingle(q[0].slice(4)):objet(q[0]);if(q[0].startsWith('pin:'))o.scale.setScalar(.3);monde_.l.push({q,o});monde_.root.add(o)}}
  const h=recit.hero,flair=R.porte(P(),'flair'),loin=flair?46:17,brille=[];let vu=null,bas=14;
  for(const {q,o} of monde_.l){
   const [id,x,z,haut=0]=q,d=hypot(x-h.x,z-h.z);o.visible=d<70&&!flag(cle(L,q));if(!o.visible)continue;const y=L.ground(x,z,h.y+3)+haut,pin=id.startsWith('pin:');
   o.position.set(x,y+(pin?.24:.012),z);o.rotation.set(0,pin?sin(t*.9)*.7:.5+x,0);
   if(d<loin)brille.push([x,y,z,pin]);
   if(flair&&d<bas){bas=d;vu={x,z,y}}
  }
  // Un seul tirage d'effets pour toutes : le dernier demandé dans une image remplace les précédents.
  if(brille.length)vfx.film(t,(e,s,M)=>{for(const [x,y,z,pin] of brille){const u=(t*(flair?.55:.36)+noise(x))%1,k=u<.34?sin(u/.34*PI):0,r=(flair?.62:.4)*k;e(M.GLOW,x,y+.2,z,.9,.9,pin?1:7,0,{alpha:.26+.1*sin(t*2+x)});if(k)e(M.STAR,x+.1,y+.36,z,r,r,7,0,{rot:u*3})}});
  if(!recit.scene&&!recit.over){if(vu){h.lx=vu.x;h.lz=vu.z;h.ly=vu.y;monde_.vu=true}else if(monde_.vu){h.lx=h.lz=null;monde_.vu=false}}
 }
 const ramasser=(L,h)=>reste(L).find(q=>hypot(q[1]-h.x,q[2]-h.z)<.95&&abs(L.ground(q[1],q[2],h.y+1)-h.y)<1);
 // Il se penche, le prend, le lève un instant : on voit ce que c'est.
 const prendre=function*(L,q){
  const h=recit.hero,id=q[0];h.face(q[1],q[2]);recit.joue('hero','prend','surprise');yield* recit.wait(20);flag(cle(L,q),true);
  if(id.startsWith('pin:')){yield* recevoir(id.slice(4));return}
  R.donner(P(),id);sound('hist',0,.6,'spark');yield* lever(id);recit.garder();
 };
 // ── Dans ses mains. La paume se tourne vers l'objet et les doigts se referment dessus. Repère du corps : x devant, y en haut, z à sa droite.
 // Une prise : [où pointent les doigts, où regarde la paume], en bas puis à la bouche.
 const PLATS=['bento','repas','plat'],DROITS=['isotonique','barre'];
 const PRISES={paume:[[.8,.15,-.45],[0,1,-.1]],bouche:[[.35,.75,-.4],[-.35,0,-.9]],droit:[[1,.1,-.25],[-.2,0,-1]],gorgee:[[-.5,.86,-.1],[0,0,-1]],pince:[[.5,-.2,-.8],[-.4,-.8,-.1]],becquee:[[-.15,.3,-.9],[-.8,-.3,0]]};
 const mv=new T.Matrix4(),ax=new T.Vector3(),ay=new T.Vector3(),az=new T.Vector3(),q0=new T.Quaternion(),q1=new T.Quaternion();
 const oriente=(q,[d,n],s)=>{const m=s<0?-1:1;ax.set(d[0],d[1],d[2]*m).normalize();az.set(n[0],n[1],n[2]*m).addScaledVector(ax,-ax.dot(az)).normalize().multiplyScalar(-s);ay.crossVectors(az,ax);return q.setFromRotationMatrix(mv.makeBasis(ax,ay,az))};
 // Les doigts suivent un arc de rayon r, du côté de la paume.
 const refermer=(g,s,r)=>{const q=g.clone(),p=q.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),w=-s*p.getZ(i);if(x>.1){const a=(x-.1)/r;p.setX(i,.1+(r-w)*sin(a));p.setZ(i,-s*(r-(r-w)*cos(a)))}}q.computeVertexNormals();return q};
 // Rend de quoi reposer l'objet. mange : il va à la bouche ; sinon, il se montre.
 function tenir(h,id,mange){
  h.body();const p=h.rig.parts,deux=!mange&&!DROITS.includes(id)&&!['pomme','onigiri','sandwich','beignet'].includes(id),plat=mange&&PLATS.includes(id),droit=DROITS.includes(id),o=objet(id,deux||plat?1:.9,plat),corps=p.main1.parent,r=droit?.075:deux||plat?.3:.15,ote=[];
  const ferme=(s,r)=>{const m=p['main'+s],g=m.geometry;m.geometry=refermer(g,s,r);ote.push(()=>{m.geometry.dispose();m.geometry=g})};
  if(!plat)ferme(1,r);if(deux||plat)ferme(-1,r);corps.add(o);const objets=[o];let bag=null;
  if(plat){ferme(1,.07);const b=new Moule();b.bar([-.1,.0,-.012],[.27,0,-.006],.014,BOIS);b.bar([-.1,.02,.012],[.27,.006,.006],.014,BOIS);b.blob(.27,0,0,.035,.03,.035,RIZ,2,.1);bag=new T.Group();b.mesh(bag);corps.add(bag);objets.push(bag)}
  const creux=(s,v)=>v.applyQuaternion(p['main'+s].quaternion).add(p['main'+s].position),[bas,sommet]=plat?[.53,.6]:[.33,.6];
  // Où en est la main entre le plat et la bouche, dans le repère du buste : il peut courir penché.
  const haut=()=>max(0,min(1,(ay.copy(p.main1.position).sub(p.veste.position).applyQuaternion(q0.copy(p.veste.quaternion).invert()).y-bas)/(sommet-bas)));
  const suit=()=>{
   const k=mange?ease(haut()):0,A=p.main1,B=p['main-1'];
   if(deux||plat){oriente(B.quaternion,[[.9,.05,deux?-.1:-.45],[0,1,deux?-.45:-.1]],-1)}
   if(deux){oriente(A.quaternion,[[.9,.05,-.1],[0,1,-.45]],1);creux(1,ay.set(.13,0,-.05));creux(-1,az.set(.13,0,.05));o.position.copy(ay).add(az).multiplyScalar(.5);o.rotation.set(0,PI/2,0);return}
   const [a,b]=plat?['pince','becquee']:droit?['droit',id==='barre'?'bouche':'gorgee']:['paume','bouche'];oriente(q0,PRISES[a],1);oriente(q1,PRISES[b],1);A.quaternion.slerpQuaternions(q0,q1,k);
   if(plat){creux(-1,o.position.set(.13,0,.05));o.rotation.set(0,PI/2,0);// Les pointes vont exactement du plat à la bouche.
    creux(1,bag.position.set(.1,.03,-.05));ay.copy(o.position);ay.y+=.2;bag.quaternion.setFromUnitVectors(ax.set(1,0,0),ay.lerp(az.set(0,-.15,.27).applyQuaternion(p.visage.quaternion).add(p.visage.position),k).sub(bag.position).normalize());return}
   if(droit){const b=id==='barre';creux(1,b?o.position.set(.1,0,-.115):o.position.set(.1,-.13,-.075));o.quaternion.copy(A.quaternion);if(b)o.rotateZ(PI/2).rotateX(PI/2);return}
   // Posé debout dans la paume, puis tenu par le côté, la pointe vers la bouche.
   const [m,e,a1]=id==='pomme'?[.12,.12,.4]:[.11,.07,1];q0.setFromAxisAngle(ay.set(0,1,0),PI/2*(1-k));q1.setFromAxisAngle(ay.set(0,0,1),a1*k);o.quaternion.multiplyQuaternions(q1,q0);
   creux(1,ax.set(.13,0,-.045)).y+=m;creux(1,az.set(.13,0,-e));o.position.copy(ax).lerp(az,k).sub(ay.set(0,m,0).applyQuaternion(o.quaternion));
  };
  (h.suivent??=[]).push(suit);
  return ()=>{h.suivent=h.suivent.filter(f=>f!==suit);for(const f of ote)f();for(const x of objets){x.removeFromParent();x.traverse(q=>q.geometry?.dispose())}};
 }
 // Refaire un geste d'Ewan ou d'Alessia : le club ou le pinceau dans les mains de qui le répète, dans le sens que demande la pose (c, gestes.js).
 // Rend de quoi le ranger. Du bout au poing, puis la longueur gardée : le pinceau du dos est trop long pour se lire.
 const MANCHES={ewan:[p=>p.club,1.06,1],alessia:[p=>p.veste.getObjectByName('alessia-pinceau'),1.15,.5]};
 function manier(qui){
  if(!MANCHES[qui])return ()=>{};
  const [source,L,long]=MANCHES[qui],coach=recit.who(qui),modele=source(coach.body().parts),dos=qui==='alessia',ote=[];
  for(const h of dos?[recit.hero,coach]:[recit.hero]){
   const p=h.body().parts,corps=p.main1.parent,o=modele.clone();o.visible=true;o.scale.set(1.15,long,1.15);corps.add(o);
   for(const s of [1,-1]){const m=p['main'+s],g=m.geometry;m.geometry=refermer(g,s,.075);ote.push(()=>{m.geometry.dispose();m.geometry=g})}
   const suit=()=>{
    ay.set(.1,0,0).applyQuaternion(p['main-1'].quaternion).add(p['main-1'].position);ax.set(h.v[20],h.v[21],h.v[22]).normalize();
    // La tête de l'outil s'arrête au sol.
    const bas=(.1-corps.position.y-ay.y)/L;if(ax.y<bas){ax.y=0;ax.setLength(Math.sqrt(1-bas*bas));ax.y=bas}
    o.position.copy(ay).addScaledVector(ax,L);o.rotation.set(Math.asin(max(-1,min(1,-ax.z))),0,Math.atan2(ax.x,-ax.y),'ZXY')};
   (h.suivent??=[]).push(suit);ote.push(()=>{h.suivent=h.suivent.filter(f=>f!==suit);o.removeFromParent()});
  }
  if(dos){modele.visible=false;ote.push(()=>{modele.visible=true})}
  return ()=>{for(const f of ote)f()};
 }
 // Un objet gagné, présenté puis rangé : dans la main levée, ou dans les deux s'il est large.
 const lever=function*(id,n=54){
  annoncer(id);const h=recit.hero;
  if(recit.skip)return;if(!(monde.shot?.k>=1)){const q=h.K||.82,a=cos(h.turn),b=-sin(h.turn);recit.cut([h.x+3.7*q*a-1.5*q*b,h.y+1.9*q,h.z+3.7*q*b+1.5*q*a],[h.x,h.y+1.42*q,h.z],34)}const lache=tenir(h,id);recit.joue('hero',['pomme','onigiri','sandwich',...DROITS].includes(id)?'brandit':'presente','content');
  try{yield* recit.wait(n)}finally{lache();recit.joue('hero','attente','content')}
 };

 // ── Ce qu'il vient de gagner : l'image, le nom, l'effet. Une petite plaque par objet, qui s'efface seule sans retenir le joueur. Elle attend la fin d'un panneau ou d'un fondu.
 const TENUE=3.6;let gains=[],vu=0;
 const annoncer=(...ids)=>{gains.push(...ids.map(id=>({id,age:0})))};
 function gagnes(t){
  const dt=min(.1,max(0,t-vu));vu=t;if(recit.over||recit.decor||recit.veil.k>.3)return;gains=gains.filter(g=>(g.age+=dt)<TENUE);
  gains.forEach((g,i)=>{g.y=g.y==null?i:g.y+(i-g.y)*min(1,dt*9);const k=settle(g.age*4)*min(1,(TENUE-g.age)*3),x=70-40*(1-k),y=330+g.y*104;c.save();c.globalAlpha=k;menus.cadre(x,y,476,92,'rgba(16,11,30,.78)');c.drawImage(photo(g.id),x+14,y,92,92);menus.mot(txt('item_'+g.id),x+116,y+30,29,'#fdf6e6','left',340);menus.mot(txt('item_effet_'+g.id),x+116,y+65,24,'#cfc4e8','left',340);c.restore()});
 }
 const quitter=()=>{gains=[]};

 // ── Recevoir un pin's : il tourne en grand devant l'objectif, son nom, son effet en une phrase. Déjà possédé, il ne se passe rien.
 const recevoir=function*(id,{porte}={}){
  if(!R.obtenir(P(),id))return false;if(porte){R.equiper(P(),id);accrocher(recit.hero)}recit.joue('hero','joie','joie');if(!recit.skip&&recit.L){if(!monde.shot)recit.shoot('hero',null,'gros');sound('upgrade');yield* recit.ouvrir(decouvrir(id))}recit.joue('hero','attente','content');recit.garder();return true;
 };
 function decouvrir(id){
  let age=0,sort=0;const o=epingle(id),v=new T.Vector3(),u=new T.Vector3(),fin=()=>{o.removeFromParent();pan.close()},pan={
   nav(cmd){if(age>24&&!sort&&(cmd==='ok'||cmd==='back')){sort=1;sound('menu')}},step(){age++;if(sort&&++sort>12)fin()},
   // Le vrai volume, tenu à la même distance de l'objectif quelle que soit la focale.
   monde(t){if(!o.parent)world.add(o);o.visible=true;const L=monde.lens,k=settle(age/18)*(1-sort/13),d=1.1,h=2*d*Math.tan(L.fov*PI/360);L.getWorldDirection(v);u.set(1,0,0).applyQuaternion(L.quaternion);o.position.copy(L.position).addScaledVector(v,d).addScaledVector(u,-h*.36);o.position.y+=.02*h+.01*sin(t*2);o.quaternion.copy(L.quaternion);o.rotateY((1-settle(age/40))*PI*3+.35*sin(t*1.3));o.scale.setScalar(max(.001,h*.4*k));
    const p=o.position;vfx.film(t,(q,s,M)=>{q(M.GLOW,p.x-v.x*-.1,p.y,p.z-v.z*-.1,h*.9*k,h*.9*k,7,0,{alpha:.45});for(let i=0;i<7;i++){const a=i*.9+t*.5,r=h*(.24+.05*sin(t*2+i));q(M.STAR,p.x+u.x*r*cos(a),p.y+r*sin(a),p.z+u.z*r*cos(a),h*.05*k,h*.05*k,7,0,{rot:t+i})}})},
   draw(t){const k=settle((age-10)/16)*(1-sort/13),x=840,r=R.pin(P(),id).r;c.save();c.globalAlpha=k;c.translate(50*(1-k),0);menus.cadre(x,560,660,230);poly([x+4,560,x+16,560,x-8,790,x-20,790],METAL[r]);outlined(txt('pin_'+id),x+46,626,58,paper,'left',570);menus.texte(txt('pin_effet_'+id),x+46,692,570,28,'#cfc4e8');c.restore();zones.push({x:0,y:0,w:1600,h:900,cmd:'ok'})}
  };return pan;
 }

 // ── Vignettes : les objets sont photographiés une fois, les pin's dessinés depuis leur planche, avec leur métal.
 const photos=new Map();let planche=null;
 const photo=id=>{if(!photos.has(id))photos.set(id,creation.tirer([{root:objet(id)}],160,160,[.32,.52,.98],[0,.13,0]));return photos.get(id)};
 function dessine(id,x,y,s,connu=true){
  if(planche===null){planche=0;art.image('epingles').then(i=>planche=i||0)}const nom=image(id),l=points(nom,s*.93),bord=(k,col)=>{c.beginPath();for(const [a,b] of l)c.lineTo(x+a*k,y-b*k);c.closePath();c.fillStyle=col;c.fill();c.lineJoin='round'};
  if(!connu){bord(1,'rgba(255,255,255,.13)');return}
  c.strokeStyle=ink;c.lineWidth=s*.1;bord(1.05,ink);c.stroke();bord(1.07,METAL[R.pin(P(),id).r]);if(planche){const [a,b,w,h]=art.D.epingles.z[nom],k=s*.93/max(w,h);c.drawImage(planche,a,b,w,h,x-w*k/2,y-h*k/2,w*k,h*k)}
 }

 // ── L'écran du sac. Le personnage est là, dans son décor : il présente son sac, mange, se retourne, essaie une veste.
 const CATS=['soins','boosts','tenues','pins','cles','collection'];
 // Onglets : dessinés, pour être trouvés sans lire.
 const GLYPHES={soins:q=>{c.fillStyle=q;c.beginPath();c.moveTo(0,17);c.bezierCurveTo(-30,-3,-15,-24,0,-9);c.bezierCurveTo(15,-24,30,-3,0,17);c.fill()},boosts:q=>poly([4,-21,-14,3,-2,3,-5,21,14,-5,2,-5],q),tenues:q=>poly([-8,-16,8,-16,21,-8,15,3,10,0,10,17,-10,17,-10,0,-15,3,-21,-8],q),pins:(q,f)=>{star(0,0,1,q);c.save();c.scale(19,19);c.fillStyle=q;c.fill(starPath);c.restore();disk(0,0,5,f)},cles:(q,f)=>{disk(-8,-2,11,q);disk(-8,-2,4.5,f);box(2,-5,19,6,q,2);box(9,-1,5,9,q,1);box(16,-1,5,7,q,1)},collection:q=>{for(const [x,y] of [[-9,-9],[9,-9],[-9,9],[9,9]])poly([x-7,y,x,y-8,x+7,y,x,y+8],q)}};
 const CHAMPS=['haut','bas','chaussures','accessoire','palette','sac'],POSES=menus.POSES,ORDRE=Object.keys(R.PINS);
 // Ce que valent vraiment ses statistiques, pin's compris : sert à comparer avant de changer.
 const mesure=p=>{const m=R.mods(p,0,false);return [R.pvMax(p),m.damage*100,100/m.taken,m.speed*100,m.air*100,m.meter*100].map(Math.round)};
 const avec=(id,place)=>{const p=JSON.parse(JSON.stringify(P()));if(p.epingles.includes(id))R.retirer(p,id);else if(!R.equiper(p,id,place??undefined))R.equiper(p,id,0);return mesure(p)};
 function menu(cat0=0,retour){
  let k=cat0,i=0,dans=false,age=0,page=0,place=-1,mange=null,essai=null,rafale=0,haut=0;const h=recit.hero,dir=h.dir,w=monde.eye.yaw,lieu=recit.L,cam={p:null,l:null,f:34};
  h.moved=0;h.elan=0;h.allure=null;h.lx=h.lz=null;
  const id=()=>CATS[k],ouverts=()=>R.emplacements(P().niveau);
  const liste=()=>{const p=P();switch(id()){
   case 'soins':return R.soins.filter(q=>p.objets[q]);case 'boosts':return R.boosts.filter(q=>p.objets[q]);case 'tenues':return CHAMPS.filter(q=>q!=='sac'||p.drapeaux.sac_recu);
   case 'pins':return ORDRE.filter(q=>p.pins[q]);case 'cles':return ['jetons',...acte1.objets(p)].filter(q=>p.objets[q]);default:return [...ORDRE,...POSES.map((_,n)=>'pose:'+n)]}};
  const large=()=>id()==='collection'?8:id()==='tenues'?1:5,choix=f=>Array.from({length:wardrobe.FIELDS.find(q=>q[0]===f)[1]},(_,v)=>v).filter(v=>menus.possede(f,v));
  const habille=()=>{if(h.rig){world.remove(h.rig.root);h.rig=null}h.look={...P().fiche,...essai};h.sac=story.sacDe({...P(),fiche:h.look});h.net=true};
  const annule=()=>{if(essai){essai=null;habille()}};
  const change=n=>{annule();k=wrap(k+n,CATS.length);i=0;page=0;place=-1;sound('menu')};
  const fermer=()=>{annule();mange?.lache();recit.over=null;recit.rendre();h.dir=dir;h.geste='attente';h.humeur='calme';sound('menu');recit.garder();retour?.()};
  const refuse=()=>{sound('fizzle');h.geste='hausse';h.humeur='calme';rafale=40};
  function agir(){
   const p=P(),q=liste()[i];if(!q)return;
   if(id()==='soins'||id()==='boosts'){if(!R.utile(p,q)){refuse();return}const mains=['chaussures','serviette','fragment'].includes(q);mange={q,n:0,lache:tenir(h,q,!mains),mains,geste:mains?'presente':q==='isotonique'?'gorgee':PLATS.includes(q)?'baguettes':'croque'};return}
   if(id()==='pins'){
    if(place>=0){R.equiper(p,q,place);place=-1;sound('upgrade');accrocher(h);rafale=30;return}
    if(p.epingles.includes(q)){R.retirer(p,q);sound('menu');accrocher(h);return}
    if(R.equiper(p,q)){sound('upgrade');accrocher(h);rafale=30}else{place=0;sound('go')}return}
   if(id()==='tenues'){if(essai){Object.assign(p.fiche,essai);essai=null;sound('upgrade');h.geste='joie';h.humeur='content';rafale=50}return}
   if(id()==='collection'&&q.startsWith('pose:')){const n=+q.slice(5);if(n&&!p.garde['pose_'+n]){refuse();return}p.pose=n;h.geste=POSES[n];h.humeur='content';rafale=120;sound('go')}
  }
  const pan={
   get etat(){return {cat:id(),i,dans,place,mange:!!mange,liste:liste()}},
   nav(cmd){
    if(age<8||mange)return;const l=liste(),n=large();
    if(cmd==='pause'){fermer();return}
    if(place>=0){const m=ouverts();if(cmd==='left'||cmd==='up'){place=wrap(place-1,m);sound('menu')}else if(cmd==='right'||cmd==='down'){place=wrap(place+1,m);sound('menu')}else if(cmd==='ok')agir();else if(cmd==='back'){place=-1;sound('menu')}return}
    if(!dans){if(cmd==='left'||cmd==='right')change(cmd==='left'?-1:1);else if((cmd==='down'||cmd==='ok')&&l.length){dans=true;i=min(i,l.length-1);sound('menu')}else if(cmd==='back')fermer();return}
    if(cmd==='back'){annule();dans=false;sound('menu');return}
    if(id()==='tenues'&&(cmd==='left'||cmd==='right')){const f=l[i],v=choix(f),was=essai?.[f]??P().fiche[f]??0,q=v[wrap(max(0,v.indexOf(was))+(cmd==='left'?-1:1),v.length)];essai=q===(P().fiche[f]??0)?null:{[f]:q};habille();sound('menu');return}
    if(cmd==='ok'){agir();return}
    const was=i;if(cmd==='left'&&i%n)i--;else if(cmd==='right'&&i%n<n-1&&i<l.length-1)i++;else if(cmd==='down'){if(floor(i/n)<floor((l.length-1)/n))i=min(l.length-1,i+n)}else if(cmd==='up'){if(i<n){annule();dans=false}else i-=n}
    if(was!==i){annule();sound('menu')}
   },
   step(){
    age++;page++;if(id()==='pins')guidage.apprendre('pins');if(rafale&&!--rafale){h.geste='attente';h.humeur='calme'}const dos=id()==='pins'&&P().drapeaux.sac_recu;
    if(mange){const m=mange;m.n++;h.geste=m.geste;h.humeur=m.n>58?'joie':'content';if(!m.mains&&m.geste!=='gorgee'&&m.n%18===9){sound('hist',0,.25,'passage')}
     if(m.n===44){const pv=P().pv,r=R.utiliser(P(),m.q);sound(r?.soin?'ready':'upgrade');h.teinte=r?.soin?'#8affb0':'#ffd23a';m.pv=P().pv-pv}if(m.n>44)h.eclat=.45*max(0,1-(m.n-44)/26);if(m.n===50)m.lache();if(m.n>78){h.eclat=0;h.geste='attente';h.humeur='calme';mange=null;i=min(i,max(0,liste().length-1));if(!liste().length)dans=false}}
    // Présenter le sac, ou se retourner.
    h.dir=dos?w+PI/2+.42:id()==='tenues'&&h.look.sac!=null&&liste()[i]==='sac'&&dans?w+PI/2+.7:w-PI/2+(mange?.25:.1);h.step(lieu);
    const X=cos(w),Z=-sin(w),K=h.K||.82,d=dos?2.15:3.9,y=h.y+(dos?1.52*K:1.02),o=dos?.52:.86,p=[h.x+sin(w)*d+X*o,y+(dos?.12:.3),h.z+cos(w)*d+Z*o],q=[h.x+X*o,y,h.z+Z*o],e=cam.p?.13:1;cam.p??=p.slice();cam.l??=q.slice();for(let j=0;j<3;j++){cam.p[j]+=(p[j]-cam.p[j])*e;cam.l[j]+=(q[j]-cam.l[j])*e}recit.cut(cam.p,cam.l,34);
   },
   hover(z){if(z.onglet!=null)return;if(z.case!=null&&!mange&&place<0){if(z.case!==i){annule();i=z.case}dans=true}else if(z.place!=null&&place>=0)place=z.place},
   clic(z){if(z.onglet!=null){if(z.onglet!==k){dans=false;change(z.onglet-k)}return true}if(z.valeur!=null){dans=true;i=z.case;const f=liste()[i];essai=z.valeur===(P().fiche[f]??0)?null:{[f]:z.valeur};habille();sound('menu');return true}},
   draw(t){
    const p=P(),x=760,W=770,l=liste(),e=settle(age/14),q=l[i],f=settle(page/10);
    const g=c.createLinearGradient(520,0,1000,0);g.addColorStop(0,'rgba(10,6,24,0)');g.addColorStop(1,'rgba(10,6,24,.9)');c.globalAlpha=e;box(520,0,1080,900,g);
    CATS.forEach((n,j)=>{const on=j===k,X=x+34+j*126;poly([X-48,52,X+58,52,X+48,132,X-58,132],on?(dans?'#ffd23a':'#ff6a3a'):'rgba(255,255,255,.1)');c.save();c.translate(X,92);c.scale(1.25,1.25);GLYPHES[n](on?'#1a0f22':'#fdf6e6',on?'#ff6a3a':'#1a1230');c.restore();zones.push({x:X-56,y:50,w:112,h:84,onglet:j,cmd:'ok'})});
    logoText(txt('sac_'+id()).toUpperCase(),x-14,178,44,1);c.save();c.globalAlpha=e*f;c.translate(26*(1-f),0);
    const cadre=(X,Y,l,h,on)=>poly([X+8,Y,X+l+8,Y,X+l-8,Y+h,X-8,Y+h],on?'#ff6a3a':'rgba(255,255,255,.09)');
    if(id()==='tenues')l.forEach((n,j)=>{const Y=218+j*88,on=dans&&j===i,V=choix(n),v=essai?.[n]??p.fiche[n]??0,o=V.indexOf(v),de=max(0,min(o-2,V.length-5));if(on)poly([x-10,Y-4,x+W,Y-4,x+W-12,Y+80,x-22,Y+80],'rgba(255,255,255,.12)');
      V.slice(de,de+5).forEach((m,z)=>{const X=x+14+z*92,s=m===v;cadre(X,Y,78,76,s&&on);if(s&&!on)poly([X+8,Y+70,X+76,Y+70,X+75,Y+76,X-8+15,Y+76],'#ffd23a');
       if(n==='palette')wardrobe.PALETTES[m].forEach((r,a)=>box(X+4+a*17,Y+18,17,40,r));else{const im=creation.photo(p.fiche,n,m);if(im)c.drawImage(im,X,Y-1,78,78)}
       zones.push({x:X-6,y:Y,w:90,h:78,case:j,valeur:m,cmd:'ok'})});menus.mot(menus.nomHabit(n,v),x+W-24,Y+38,25,on?'#fff':'#cfc4e8','right',250)});
    else{const n=large(),C=n===8?96:146,H=n===8?94:140;if(!l.length){star(x+W/2-10,400,26,'rgba(255,255,255,.16)')}
     // La grille s'arrête au-dessus de la légende : elle défile rangée par rangée avec la case choisie.
     const vues=floor(490/H),reste=ceil(l.length/n)-vues,ici=floor(i/n);haut=max(0,min(reste,ici<haut?ici:max(haut,ici-vues+1)));
     for(const [a,Y,cmd] of [[haut>0,204,'up'],[haut<reste,214+vues*H-2,'down']])if(a){const X=x+W/2-10,d=cmd==='up'?-7:7;poly([X-13,Y,X+13,Y,X,Y+d],'#ffd23a');zones.push({x:X-40,y:Y-14,w:80,h:28,cmd})}
     l.forEach((o,j)=>{const rang=floor(j/n)-haut;if(rang<0||rang>=vues)return;const X=x+(j%n)*C,Y=214+rang*H,on=dans&&j===i,s=C-16;cadre(X,Y,s,H-14,on);const cx=X+s/2,cy=Y+(H-14)/2;
      if(o.startsWith('pose:')){const m=+o.slice(5),ok=!m||p.garde['pose_'+m];if(ok)c.drawImage(portrait(m),X,Y,s,H-14);else star(cx,cy,14,'rgba(255,255,255,.14)');if(p.pose===m)star(X+s-10,Y+12,9,'#ffd23a')}
      else if(R.PINS[o]&&(id()==='pins'||id()==='collection')){dessine(o,cx,cy,n===8?66:98,!!p.pins[o]);if(id()==='pins'&&p.epingles.includes(o))star(X+s-12,Y+16,12,'#ffd23a')}
      else{c.drawImage(photo(o),cx-62,cy-66,124,124);const m=p.objets[o];if(id()!=='cles'||o==='jetons')outlined('×'+m,X+s-4,Y+H-34,30,paper,'right');if(p.effets[o])star(X+16,Y+16,11,'#ffd23a',t);if((R.OBJETS[o])&&!R.utile(p,o)){c.globalAlpha*=.45;cadre(X,Y,s,H-14,false);c.globalAlpha=e*f}}
      zones.push({x:X-6,y:Y,w:s+12,h:H-14,case:j,cmd:'ok'})})}
    // Ce qu'on tient : son nom, une phrase, ce que cela change.
    const Y=772;if(dans&&q&&id()!=='tenues'){const pose=q.startsWith('pose:'),pin=!pose&&!!R.PINS[q]&&id()!=='cles',connu=pose?q==='pose:0'||p.garde['pose_'+q.slice(5)]:!pin||p.pins[q];
     if(connu){outlined(txt(pose?'pose_'+q.slice(5):pin?'pin_'+q:id()==='cles'?(q==='jetons'?'jetons':'objet_'+q):'item_'+q,{n:p.objets.jetons||0}),x,Y-60,42,paper,'left',540);if(pin){mot(txt(rarete[R.pin(p,q).r]),x+W-24,Y-60,24,METAL[R.pin(p,q).r],'right')}if(!pose&&id()!=='cles')menus.texte(txt((pin?'pin_effet_':'item_effet_')+q),x,Y-18,W-40,25,'#cfc4e8')}}
    else if(id()==='pins')menus.texte(txt(l.length?'pins_geste':'pins_aide'),x,Y-18,W-40,25,'#fdf6e6');
    if(id()==='soins')sante(p,x,846,W-40,mange?null:dans&&q?R.utile(p,q)?R.gainDe(p,q):0:0);
    if(id()==='pins'&&dans&&q&&page>4){const a=mesure(p),b=avec(q,place>=0?place:null);R.STATS.forEach((s,j)=>{const X=x+6+j*126,d=b[j]-a[j];progres.icone(s,X+14,846,15);mot(String(d?b[j]:a[j]),X+38,847,26,d>0?'#8ae08a':d<0?'#ff7a6a':'#cfc4e8');if(d){const u=d>0?-1:1;poly([X+92,847+u*8,X+100,847-u*6,X+84,847-u*6],d>0?'#8ae08a':'#ff7a6a')}})}
    c.restore();
    // Sur le vrai sac : les emplacements libres, ceux qui restent à gagner, celui qu'on va remplacer.
    if(id()==='pins'&&h.rig?.pack&&page>16){const v=new T.Vector3(),m=ouverts();h.rig.pack.updateMatrixWorld(true);PLACES.forEach((s,j)=>{const [X,Y2]=recit.outXY(...v.set(...creux(s)).applyMatrix4(h.rig.pack.matrixWorld).toArray()),on=j===place,r=on?44+3*sin(t*7):19;if(j>=m){disk(X,Y2,11,'rgba(10,6,24,.72)');box(X-5,Y2-2,10,8,'#b8aed8',2);c.strokeStyle='#b8aed8';c.lineWidth=2.4;c.beginPath();c.arc(X,Y2-2,3.6,PI,0);c.stroke()}else if(on||!p.epingles[j]){c.save();c.strokeStyle=on?'#ffd23a':'rgba(255,255,255,.75)';c.lineWidth=on?5:3;c.setLineDash(on?[]:[7,6]);c.beginPath();c.arc(X,Y2,r,0,7);c.stroke();c.restore()}if(j<m)zones.push({x:X-34,y:Y2-34,w:68,h:68,place:j,cmd:'ok'})})}
    c.globalAlpha=1;directions([backHelp],84);
   }};
  recit.over=pan;sound('go');return pan;
 }
 const mot=(...a)=>menus.mot(...a);
 // Santé dans l'écran du sac : ce qu'un objet rendrait se lit en clair avant de le manger.
 function sante(p,x,y,w,gain){const m=R.pvMax(p),k=p.pv/m,g=min(1,(p.pv+(gain||0))/m);progres.icone('vitalite',x+14,y,17);progres.barre(x+44,y-10,w-210,20,k,g);mot(p.pv+(gain?'  +'+gain:'')+' / '+m,x+w,y+1,27,gain?'#8ae08a':'#fdf6e6','right',150)}
 // Le personnage lui-même dans chaque pose de victoire.
 const poses=new Map();function portrait(n){const k=n+JSON.stringify(P().fiche);if(!poses.has(k)){if(poses.size>24)poses.clear();poses.set(k,creation.tirer([creation.modele(P().fiche,POSES[n],.4,-PI/2+.25,{humeur:'joie'})],100,100,[0,1.5,6.4],[0,1.35,0]))}return poses.get(k)}

 // ── Acheter à manger ou de quoi s'entraîner : un étal, des prix en jetons.
 function etal(rayon){
  let i=0,age=0,bon=0;const h=recit.hero,pan={
   nav(cmd){if(age<8)return;if(cmd==='left'||cmd==='up'){i=wrap(i-1,rayon.length);sound('menu')}else if(cmd==='right'||cmd==='down'){i=wrap(i+1,rayon.length);sound('menu')}else if(cmd==='back')pan.close(0);
    else if(cmd==='ok'){const q=rayon[i],prix=R.OBJETS[q].prix,p=P(),n=p.objets.jetons||0;if(n<prix||(p.objets[q]||0)>=99){sound('fizzle');h.geste='hausse';return}if(n>prix)p.objets.jetons=n-prix;else delete p.objets.jetons;R.donner(p,q);sound('upgrade');bon=30;h.geste='joie';h.humeur='content'}},
   step(){age++;if(bon)bon--;if(age%160===0)h.geste='attente'},hover(z){if(z.case!=null)i=z.case},
   draw(t){const p=P(),n=min(4,rayon.length),C=160,W=n*C+60,x=1540-W,H=ceil(rayon.length/4)*176+190,y=450-H/2,k=settle(age/14);c.save();c.globalAlpha=k;c.translate(50*(1-k),0);menus.cadre(x,y,W,H);
    rayon.forEach((q,j)=>{const X=x+32+(j%4)*C,Y=y+66+floor(j/4)*176,on=j===i,cher=(p.objets.jetons||0)<R.OBJETS[q].prix;poly([X+8,Y,X+C-6,Y,X+C-22,Y+164,X-8,Y+164],on?'#ff6a3a':'rgba(255,255,255,.09)');c.globalAlpha=k*(cher?.45:1);const s=124+(on&&bon?14*sin(bon/30*PI):0);c.drawImage(photo(q),X+C/2-8-s/2,Y+58-s/2,s,s);c.globalAlpha=k;disk(X+44,Y+140,11,'#ffd23a');star(X+44,Y+140,5,'#ff6a3a');mot(String(R.OBJETS[q].prix),X+62,Y+141,27,on?'#1a0f22':cher?'#ff8a7a':'#fdf6e6');if(p.objets[q])mot('×'+p.objets[q],X+C-26,Y+141,23,on?'#1a0f22':'#cfc4e8','right');zones.push({x:X-4,y:Y,w:C-8,h:164,case:j,cmd:'ok'})});
    mot(txt('jetons',{n:p.objets.jetons||0}),x+W-30,y+34,27,'#ffd23a','right');const q=rayon[i],Y=y+H-104;outlined(txt('item_'+q),x+32,Y,38,paper,'left',W-70);menus.texte(txt('item_effet_'+q),x+32,Y+42,W-60,23,'#cfc4e8');c.restore();directions([backHelp],84)}};
  return pan;
 }
 return {objet,epingle,accrocher,decouvrir,trouvailles,ramasser,prendre,lever,annoncer,gagnes,quitter,recevoir,menu,etal,tenir,manier,PLATS,photo,dessine,CACHES,CATS,GLYPHES,FORMES,METAL,PLACES,image,reste,cle};
})();
