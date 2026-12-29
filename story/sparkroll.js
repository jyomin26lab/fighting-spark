'use strict';
// HISTOIRE, SPARK ROLL : CE QU'ON VOIT DU DÉ. Le choix, le grand D20 de cristal, les frappes, l'envoi, la face qui se montre. Les nombres viennent de de.js.
// Le résultat entre ici déjà tiré. Rien n'en ressort : ni les coups, ni la vitesse du dé, ni l'écran ne peuvent le changer.
// Le héros se bat avec le vrai moteur de duel, posé dans le lieu où il se trouve : « u » est la droite du plan de jeu, la caméra regarde ce plan de côté.
const sparkroll=(()=>{
 const T=THREE,{sin,cos,PI,abs,min,max,hypot,atan2,floor,round,sign,sqrt}=Math,TAU=PI*2,V=T.Vector3,Q=T.Quaternion,mix=monde.mix,ease=monde.ease,noise=monde.noise,borne=(v,a=0,b=1)=>max(a,min(b,v));
 const R=.92,D=De,ACIER='#5fe0ff',NUIT='rgba(16,17,48,.94)',OR='#ffd23a',MANDARINE='#ff8a2a';

 // ── LE CRISTAL. Vingt triangles séparés, chacun avec son liseré d'or, son numéro et son sens de lecture. Deux faces opposées font 21.
 const FACES=(()=>{
  const g=new T.IcosahedronGeometry(1,0).attributes.position,l=[];
  for(let i=0;i<20;i++){const [a,b,c]=[0,1,2].map(k=>new V().fromBufferAttribute(g,i*3+k).normalize()),o=a.clone().add(b).add(c).divideScalar(3),n=o.clone().normalize(),h=a.clone().sub(o).normalize();l.push({a,b,c,o,n,h,d:new V().crossVectors(h,n),nombre:0})}
  // Les paires se rangent dans un ordre brassé : deux grands nombres ne se touchent pas tous.
  const paires=[];l.forEach((f,i)=>{const j=l.findIndex(q=>q.n.dot(f.n)<-.99);if(i<j)paires.push([i,j])});[3,8,1,10,5,7,2,9,4,6].forEach((n,k)=>{const [i,j]=paires[k];l[k%2?j:i].nombre=n;l[k%2?i:j].nombre=21-n});return l})();
 const faceDe=n=>FACES.find(f=>f.nombre===n);
 // Chiffres : tracés une fois sur une planche. Rouge : le plein ; vert : la gravure autour. 6 et 9 sont soulignés.
 function planche(){
  const W=256,o=document.createElement('canvas'),g=o.getContext('2d');o.width=W*5;o.height=W*4;g.fillStyle='#000';g.fillRect(0,0,o.width,o.height);g.textAlign='center';g.textBaseline='alphabetic';g.lineJoin='round';
  for(let i=0;i<20;i++){const x=(i%5+.5)*W,y=(floor(i/5)+.5)*W,s=String(i+1),h=i>8?124:148;g.font='bold '+h+'px Georgia, "Times New Roman", "Noto Serif", serif';const m=g.measureText(s),b=y+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2-(i===5||i===8?8:0),trait=()=>{if(i===5||i===8)g.fillRect(x-34,b+17,68,11)};
   g.strokeStyle='#0f0';g.lineWidth=20;g.strokeText(s,x,b);if(i===5||i===8){g.fillStyle='#0f0';g.fillRect(x-40,b+22,80,18)}g.fillStyle='#ff0';g.fillText(s,x,b);trait()}
  const t=new T.CanvasTexture(o);t.colorSpace=T.NoColorSpace;t.anisotropy=8;return t;
 }
 const VERTEX=`attribute vec3 aC;attribute vec4 aI;attribute vec2 aU;uniform float uE;varying vec3 vP,vN;varying vec2 vU;varying vec4 vI;
mat3 tour(vec3 a,float t){float c=cos(t),s=sin(t),o=1.-c;return mat3(o*a.x*a.x+c,o*a.x*a.y+a.z*s,o*a.z*a.x-a.y*s,o*a.x*a.y-a.z*s,o*a.y*a.y+c,o*a.y*a.z+a.x*s,o*a.z*a.x+a.y*s,o*a.y*a.z-a.x*s,o*a.z*a.z+c);}
void main(){float k=clamp(uE*1.75-aI.z*.75,0.,1.);vec3 o=aC*.795,n=normalize(aC.yzx+.3),p=position;
 p=o+tour(n,k*(4.+5.*aI.w))*(p-o)*(1.-.82*k*k);p=tour(vec3(0.,1.,0.),k*2.6)*(p+aC*k*(1.9+1.7*aI.w));
 vP=p;vN=aC;vU=aU;vI=vec4(aI.xy,k,aI.z);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
 // Un cristal feint : le regard entre dans la pierre, cherche la facette du fond, le cœur et ses étincelles. Vingt plans suffisent, aucune passe de plus.
 const FRAGMENT=`precision highp float;varying vec3 vP,vN;varying vec2 vU;varying vec4 vI;uniform sampler2D uM;uniform vec3 uN[20],uO,uL;uniform float uT,uLit,uFace,uFeu,uOr,uFele,uChoc;
float H(float n){return fract(sin(n*127.1)*43758.5453);}
float B(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float n=dot(i,vec3(1.,57.,113.));return mix(mix(mix(H(n),H(n+1.),f.x),mix(H(n+57.),H(n+58.),f.x),f.y),mix(mix(H(n+113.),H(n+114.),f.x),mix(H(n+170.),H(n+171.),f.x),f.y),f.z);}
void main(){
 vec3 n=normalize(vN),d=normalize(vP-uO);if(dot(n,d)>0.)n=-n;
 float jour=.5+.5*dot(n,uL),fr=pow(1.-max(0.,dot(n,-d)),2.2),brille=pow(max(0.,dot(reflect(d,n),uL)),22.);
 vec3 fonce=mix(vec3(.006,.03,.2),vec3(.3,.1,.004),uOr),corps=mix(vec3(.02,.17,.72),vec3(1.,.42,.02),uOr),clair=mix(vec3(.16,.62,1.),vec3(1.,.82,.3),uOr),violet=mix(vec3(.4,.12,.95),vec3(1.,.5,.1),uOr);
 fonce=mix(fonce,vec3(.012,.008,.03),uFele);corps=mix(corps,vec3(.07,.03,.16),uFele);clair=mix(clair,vec3(.3,.16,.5),uFele);
 vec3 or=mix(vec3(1.,.53,.07),vec3(1.,.9,.5),clamp(jour*.8+brille,0.,1.));or=mix(or,vec3(.3,.18,.3),uFele*.75);
 if(vI.y>.5){gl_FragColor=vec4(or*(.62+.7*jour+.5*uChoc+.35*uFeu)+vec3(.4,.8,1.)*vI.z,1.);return;}
 vec3 r=refract(d,n,.76),c;float t1=9.,t2=9.,q=0.;
 for(int i=0;i<20;i++){float e=dot(uN[i],r);if(e>.02){float t=(.795-dot(uN[i],vP))/e;if(t<t1){t2=t1;t1=t;q=float(i);}else if(t<t2)t2=t;}}
 float fond=H(q+3.),arete=1.-smoothstep(.0,.075,t2-t1),b=length(cross(vP,r)),pouls=.85+.15*sin(uT*4.);
 c=mix(fonce,corps,.18+.5*jour*jour+.34*fond);c=mix(c,clair,.16*smoothstep(.55,1.,fond)+.32*fr);c+=violet*(.3*fr+.16*smoothstep(.5,0.,abs(fond-.35)));c+=or*arete*.26;
 vec3 pr=vP-r*dot(vP,r);float et=abs(pr.x*pr.y)*26.+dot(pr,pr)*5.;c+=mix(vec3(.3,.85,1.),vec3(1.,.95,.6),uOr)*(exp(-et*2.2)*1.15+exp(-b*b*7.)*.42)*pouls*(1.-.8*uFele)*(1.+.8*uChoc);
 for(int i=0;i<6;i++){float f=float(i),a=uT*(.7+.3*f)+f*2.1;vec3 s=vec3(cos(a),sin(a*1.3+f),sin(a))*(.28+.05*f);c+=vec3(1.,.95,.8)*smoothstep(.045,.0,length(cross(s-vP,r)))*step(0.,dot(s-vP,r))*(1.-uFele);}
 c+=vec3(.75,.92,1.)*brille*.85;
 vec4 m=texture2D(uM,vU);float allume=step(vI.w,uLit),elu=step(abs(vI.x-uFace),.4)*uFeu,plein=smoothstep(.36,.64,m.r),creux=smoothstep(.3,.7,m.g);
 c*=1.-.62*creux*(1.-plein)*allume-.3*uFeu*(1.-elu);c=mix(c,fonce*2.2+corps*.18,elu*.62);
 vec3 chiffre=mix(vec3(.95,.8,.5),vec3(1.,.97,.84),.4+.6*jour)*(.86+.3*jour)+vec3(.35,.2,.02)*elu;chiffre=mix(chiffre,vec3(.72,.62,.9),uFele*.6);c=mix(c,chiffre,plein*mix(.12,1.,allume));c+=vec3(1.,.5,.06)*elu*smoothstep(.02,.5,m.g)*(1.-plein)*.28;
 float fe=abs(B(vP*3.4+4.)+.5*B(vP*7.)-.76);c=mix(c,vec3(.75,.3,1.),uFele*smoothstep(.055,.03,fe)*.8);c=mix(c,vec3(.004,.0,.01),uFele*smoothstep(.03,.012,fe));
 c+=vec3(.5,.9,1.)*vI.z*1.4+clair*uChoc*.45;gl_FragColor=vec4(c,1.);}`;
 // Un voile devant le décor, derrière les acteurs : il écrase aussi la profondeur, donc rien de la rue ne passe devant le dé (même procédé que progres.js).
 const dessus=o=>({transparent:false,depthFunc:T.AlwaysDepth,depthWrite:true,toneMapped:false,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,side:T.DoubleSide,...o}),PLAT='varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
 let S=null;
 function monter(){
  if(S)return S;
  const pos=[],aC=[],aI=[],aU=[],RETRAIT=.9;
  FACES.forEach((f,i)=>{const P=[f.a,f.b,f.c],I=P.map(p=>p.clone().sub(f.o).multiplyScalar(RETRAIT).add(f.o).addScaledVector(f.n,-.012)),n=f.nombre-1,rayon=.7947*.7639*.5*1.52;
   const met=(p,bord)=>{pos.push(p.x,p.y,p.z);aC.push(f.n.x,f.n.y,f.n.z);aI.push(i,bord,noise(i*3.7+1),noise(i*9.1+4));const q=p.clone().sub(f.o),x=q.dot(f.d)/rayon*.5,y=q.dot(f.h)/rayon*.5;aU.push((n%5+.5+borne(x,-.49,.49))/5,1-(floor(n/5)+.5-borne(y,-.49,.49))/4)};
   for(const p of I)met(p,0);for(let k=0;k<3;k++){const j=(k+1)%3;for(const p of [P[k],P[j],I[j],P[k],I[j],I[k]])met(p,1)}});
  const geo=new T.BufferGeometry();for(const [n,l,k] of [['position',pos,3],['aC',aC,3],['aI',aI,4],['aU',aU,2]])geo.setAttribute(n,new T.Float32BufferAttribute(l,k));
  const U={uE:{value:1},uM:{value:planche()},uN:{value:FACES.map(f=>f.n)},uO:{value:new V()},uL:{value:new V()},uT:{value:0},uLit:{value:0},uFace:{value:-1},uFeu:{value:0},uOr:{value:0},uFele:{value:0},uChoc:{value:0}};
  const pierre=new T.Mesh(geo,new T.ShaderMaterial({uniforms:U,vertexShader:VERTEX,fragmentShader:FRAGMENT,side:T.DoubleSide,toneMapped:false}));pierre.frustumCulled=false;pierre.renderOrder=62;
  // Un ruban de lumière au sol sous le dé, une ombre sous chacun.
  const disque=(col,code,o)=>{const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial(dessus({uniforms:{K:{value:0},C:{value:new T.Color(col)}},vertexShader:PLAT,depthWrite:false,fragmentShader:'varying vec2 u;uniform float K;uniform vec3 C;void main(){float r=length(u-.5)*2.;'+code+'}',...o})));m.rotation.x=-PI/2;m.frustumCulled=false;m.renderOrder=61;return m};
  const ombres=[0,1].map(()=>disque('#070414','gl_FragColor=vec4(C,K*smoothstep(1.,.35,r));')),lueur=disque('#ffb62e','float a=smoothstep(1.,0.,r);gl_FragColor=vec4(C*(a*a*1.6+smoothstep(.09,.0,abs(r-.62))*.8)*K,1.);',{blending:T.AdditiveBlending});lueur.renderOrder=61.5;
  const toile=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial(dessus({uniforms:{K:{value:0},X:{value:0},C:{value:new V(.5,.5,0)},T:{value:0},A:{value:new T.Color('#0a0a2c')},Z:{value:0}},vertexShader:PLAT,
   fragmentShader:`varying vec2 u;uniform float K,X,T,Z;uniform vec3 C,A;float H(float n){return fract(sin(n*91.7)*4375.5);}
void main(){vec2 p=(u-C.xy)*vec2(1.78,1.);float d=length((u-.5)*vec2(1.5,1.)),r=length(p),a=atan(p.y,p.x)*3.8197+T*.12,i=floor(a),f=abs(fract(a)-.5);
 float rai=smoothstep(.5,.5-.34*H(i+30.),f+.18)*smoothstep(.12,.3,r)*smoothstep(1.15,.35,r)*(.35+.65*H(i+7.))*X;
 vec3 c=mix(A*1.9,A*.45,smoothstep(.1,.85,d))+vec3(.42,.16,1.)*rai*.8;gl_FragColor=vec4(c,min(1.,K*mix(.74,1.12,smoothstep(.15,.85,d))+rai*.4+Z));}`})));toile.frustumCulled=false;toile.renderOrder=50;
  const G=new T.Group(),porte=new T.Group();porte.add(pierre);G.add(porte,...ombres,lueur);G.visible=toile.visible=false;world.add(G,toile);
  return S={G,porte,pierre,U,ombres,lueur,toile};
 }

 // ── CHAQUE DISCIPLINE JOUE AVEC LE DÉ À SA FAÇON. Seul le spectacle change.
 // fin : le coup final, tiré de la fiche du combattant ; saut : hauteur d'où il part ; vers : 0 le dé file droit, 1 il monte, -1 il s'écrase au sol ; tient : le dé est saisi, puis jeté.
 // jeu(k) : où part le dé sur un coup ordinaire (degrés, ou null pour l'angle du coup) ; g : sa pesanteur ; sol : ce qu'il garde d'un rebond.
 const FACONS=[
  {fin:'airD',saut:1.75,vers:-1,g:.0125,sol:.86,jeu:k=>/^jab|side|dash/.test(k)?-64:null},        // basket : il dribble, puis il dunke
  {fin:'throw',saut:0,vers:1,g:.0085,sol:.5,tient:1,jeu:()=>null},                                 // judo : il saisit et il projette
  {fin:'airF',saut:1.25,vers:0,g:.0095,sol:.72,jeu:k=>/^jab|side|down/.test(k)?80:null},            // football : il jongle, puis reprend de volée
  {fin:'specialF',saut:0,vers:0,g:.0105,sol:.45,jeu:()=>null},                                     // rugby : la charge d'épaule
  {fin:'heavy',saut:0,vers:1,g:.009,sol:.6,jeu:()=>null},                                          // capoeira
  {fin:'heavy',saut:0,vers:0,g:.0095,sol:.5,jeu:()=>null},                                         // bajiquan : presque rien, puis tout
  {fin:'heavyU',saut:0,vers:1,g:.009,sol:.55,jeu:()=>null},                                        // muay-thaï : le genou du tigre
  {fin:'heavy',saut:0,vers:1,g:.006,sol:.6,jeu:k=>/^jab|side/.test(k)?66:null},                    // natation : une vague le soulève
  {fin:'heavy',saut:0,vers:1,g:.0095,sol:.66,jeu:()=>null},                                        // golf : le swing
  {fin:'heavy',saut:0,vers:1,g:.007,sol:.6,jeu:()=>null},                                          // cosmétique : la houppette
  {fin:'heavy',saut:0,vers:1,g:.0088,sol:.6,jeu:()=>null}                                          // fresque : la lance
 ],NOVICE={...FACONS[6],fin:'side',vers:1};
 const TEMPS={frappes:180,montee:50};

 // ── LA SÉQUENCE. r : résultat de De.lire ; o : {angle, x, z, voile (0 à 1, décor caché), titre:false}.
 function sequence(r,o={}){
  const p=recit.P,h=recit.hero,mode=cfg.roll||0,style=p.style,fac=style==null?NOVICE:FACONS[style]||NOVICE,id=style??6;
  const s=monter(),{G,porte,pierre,U,ombres,lueur,toile}=s,K=h.K||h.size||.82,a0=o.angle??h.dir,x0=o.x??h.x,z0=o.z??h.z,y0=o.y??h.y;
  G.position.set(x0,y0,z0);G.rotation.set(0,a0,0);G.scale.setScalar(K);G.updateMatrixWorld(true);
  const g=new Duel([id,id?0:1],2,0,1,{minutes:0,seed:5}),j=g.ps[0],autre=g.ps[1],liste=[],face=1;j.x=-1.35;j.face=face;
  const cle=[{key:'spark-roll',look:h.look,name:''}],distribue=f=>{const av=casting;casting=cle;try{return f()}finally{casting=av}},nom=distribue(()=>modelKey(j,false));
  // Le corps qui se bat porte sa tenue, son sac et ses pin's.
  const rig=wardrobe.person(h.look,id);models.set(nom,rig);G.add(rig.root);if(h.sac){const q={rig,sac:h.sac,partie:p};monde.dress.sac(q);sac.accrocher(q)}rig.root.traverse(m=>{if(m.isMesh)m.renderOrder+=60});
  const de={x:.55,y:1.55,vx:0,vy:0,q:new Q().setFromEuler(new T.Euler(.4,.7,.2)),w:new V(.012,.02,.004),ecrase:0,axe:0,choc:0,tenu:0,vu:0};
  const cam={p:null,l:null,f:32,roll:0},face20=faceDe(r.d);
  // phase : naissance, frappes, final, vol, face. n compte les pas de la phase.
  let phase='naissance',n=0,temps=0,horloge=0,gel=0,coups=0,sort=0,sorti=false,neuf=0,K0=0,vol=null,cible=null,dernier=null,impacts=new WeakMap(),tremble=0,sauteFin=false,montre=0;
  const son=(k,v=1,o=1)=>sound('hist',o,v,k),va=(q,m=0)=>{phase=q;n=m};
  const plan=(P,L,f=32,e=.12,roll=0)=>{const k=cam.p?e:1;cam.p??=new V(...P);cam.l??=new V(...L);cam.p.lerp(new V(...P),k);cam.l.lerp(new V(...L),k);cam.f+=(f-cam.f)*k;cam.roll+=(roll-cam.roll)*k};
  const filmer=()=>{if(!cam.p)return;const q=tremble*(cfg.shake&&!cfg.calm?1:0),P=G.localToWorld(cam.p.clone()),L=G.localToWorld(cam.l.clone());P.y+=q*.09*sin(temps*2.7);L.y+=q*.09*sin(temps*2.7);recit.cut(P.toArray(),L.toArray(),cam.f,cam.roll)};

  // Un contact : le dé recule, tourne, s'écrase un peu, et le temps se retient deux ou trois images.
  function toucher(force,angle,x,y,fin=false){
   const v=.075+.3*force;de.vx=cos(angle)*v*face;de.vy=sin(angle)*v+(angle<-.2?0:.05);de.w.set(.05*sin(coups*2.1),.07*sin(coups*1.7+1),-face*(.07+.32*force));de.ecrase=.1+.2*force;de.axe=angle*face;de.choc=1;coups++;gel=fin?0:force>.4?5:3;tremble=max(tremble,force*.9);
   const X=mix(x,de.x-cos(angle)*face*R*.8,.6),Y=mix(y,de.y-sin(angle)*R*.6,.6);
   liste.push({type:'hit',age:0,x:X,y:Y,z:0,power:4+10*force,intensite:force,famille:fin?'critique':force>.45?'lourd':'leger',i:0,id,source:id,dir:face,key:dernier||'jab',charge:0,size:1});
   son('de_frappe',.55+.45*force,.9+.24*noise(coups*3.3));vibrate(0,5+13*force,fin?260:70);
  }
  // Les gestes touchent le dé avec large tolérance : jongler doit être facile.
  function contacts(){
   if(de.tenu)return;const A=j.act;
   if(A&&!A.charging&&A.m.zone&&A.m.kind!=='shot'&&A.t>=A.m.prep&&A.t<A.m.prep+A.m.active){
    const z=strikeBox(j),k=A.m.impacts?impactAt(A):0,vus=impacts.get(A);
    if(vus!==k&&abs(z.x-de.x)<z.w/2+R+.22&&abs(z.y-de.y)<z.h/2+R+.25){
     impacts.set(A,k);A.hit=true;dernier=A.key;
     if(/^grab/.test(A.key)){de.tenu=1;son('de_frappe',.4,.8);return}
     const voulu=fac.jeu(A.key),deg=voulu??(A.m.angle||20),f=borne((A.m.damage||4)/20+(A.m.base||.1)*.9-.06+(A.charge||0)/220,.08,.8);toucher(f,deg*PI/180,z.x,z.y);return}
   }
   for(const q of [j.ball,j.wave,j.bubble,j.bolt])if(q&&!(impacts.get(q)>temps)&&hypot(q.x-de.x,q.y-de.y)<R+.6){impacts.set(q,temps+16);dernier='special';if(q===j.ball&&!q.returning)q.returning=true;toucher(.34,.5,q.x,q.y)}
  }
  function bouger(){
   // Saisi : il suit les mains, puis il est jeté vers le haut.
   if(de.tenu){de.tenu++;de.x+=(j.x+face*1.05-de.x)*.3;de.y+=(j.y+1.5-de.y)*.3;de.vx=de.vy=0;if(de.tenu===12){g.start(j,'throw')}if(de.tenu>18){de.tenu=0;toucher(.42,1.25,de.x,de.y)}return}
   if(coups){
    // Un ressort mou le ramène vers le combattant ; un coussin d'air l'empêche de rester au sol.
    de.vy-=fac.g;if(de.y<1.3)de.vy+=(1.3-de.y)*.017;const X=borne(j.x+face*1.5,-3.2,3.2);de.vx+=(X-de.x)*.0024;de.vx*=.978;de.vy*=.988;
   }else{de.vy+=(1.5+.09*sin(temps*.06)-de.y)*.01;de.vy*=.9}
   de.x+=de.vx;de.y+=de.vy;
   if(de.y<R*.86&&de.vy<0){const v=-de.vy;de.y=R*.86;de.vy=v*fac.sol+.02;de.w.multiplyScalar(.8);if(v>.05){de.ecrase=min(.24,v*1.2);de.axe=-PI/2;son('de_rebond',min(1,v*4),1);liste.push({type:'land',age:0,x:de.x,y:0,power:1,i:0,id,dir:face,size:1})}}
   if(de.y>4.6){de.y=4.6;de.vy=min(0,de.vy)}if(abs(de.x)>3.9){de.x=3.9*sign(de.x);de.vx*=-.6}
  }
  const tourner=(k=1)=>{const a=de.w.length();if(a>1e-5)de.q.premultiply(new Q().setFromAxisAngle(de.w.clone().normalize(),a*k));const rep=.032;if(a>rep)de.w.multiplyScalar(.985)};

  // Un pas du duel. Les commandes sont celles du joueur ; ni ultime, ni garde brisée, ni ressource : seulement des gestes.
  function duel(u){
   autre.x=9.2;autre.y=0;autre.vx=autre.vy=0;autre.ground=true;autre.act=null;j.meter=0;g.time=3600;g.tick([u,neutral()]);g.cine=null;if(g.stop>8)g.stop=0;
   j.x=borne(j.x,-3.6,3.6);j.hp=0;if('air' in j&&j.air<3)j.air=3;
   for(const e of g.events)if(e.i===0&&!/^(hit|ko|finish)$/.test(e.type)){if(!/^(charge|full|release)$/.test(e.type)||n>20)sound(e.type,e.id,(e.power||1)*.8,e.key);liste.push({...e,age:0,size:.6})}
  }
  const vide=()=>({...neutral()});
  // Sans discipline encore, il n'a que ses poings et ses pieds.
  function commandes(){const e=story.entree,u={...vide(),...(e||{})};u.ult=u.guard=false;u.pressed={...(e?.pressed||{}),ult:false,guard:false};if(style==null&&u.special){u.light=true;u.special=false;u.pressed.light=u.pressed.special;u.pressed.special=false}if(!fac.tient)u.grab=u.pressed.grab=false;return u}
  // Après chaque geste il se tourne vers le dé : on ne frappe pas dans le vide.
  const viser=()=>{if(!j.act&&abs(de.x-j.x)>.5&&abs(j.u?.x||0)<.3)j.face=sign(de.x-j.x)};

  // ── Le coup final. Le dé vient se placer là où le geste passera ; la préparation est ralentie, le contact arrête tout.
  function finir(){
   if(phase!=='frappes'&&phase!=='naissance')return;va('final');de.tenu=0;j.act=null;j.stun=0;j.face=face;j.vx=j.vy=0;j.x=borne(de.x-1.25,-3,1.2);j.ball=j.wave=j.bubble=null;
   if(fac.saut){j.y=fac.saut;j.ground=false;j.vy=.05}else{j.y=0;j.ground=true}
   cible=fac.fin;g.start(j,books[id][cible]?cible:'heavy');son('de_charge',.8);
  }
  function frapper(){
   const A=j.act,m=A?.m;const prep=max(2,m?.prep||2),avant=!A||A.t<prep;
   if(!K0){
    // Ralenti : la préparation dure une bonne demi-seconde, quel que soit le coup.
    const pas=max(1,round(32/prep));if(n%pas===0){if(fac.saut)j.vy=max(j.vy,.012);duel(vide())}
    const B=j.act,z=B&&B.m.zone&&B.m.zone.w?strikeBox(j):{x:j.x+.95,y:j.y+1.25,w:1,h:1},q=.22;de.x+=(z.x+(fac.vers<0?.15:.5)-de.x)*q;de.y+=(max(R*.9,z.y+(fac.vers<0?-.55:0))-de.y)*q;de.vx=de.vy=0;de.w.multiplyScalar(.96);
    if(!B||B.t>=prep+(fac.tient?0:1)||n>70){K0=n;gel=cfg.calm?6:13;dernier=cible;toucher(1,[-1.35,.12,.62][fac.vers+1],z.x,z.y,true);son('de_final',1);tremble=1.4;vol={x:de.x,y:de.y,q:null}}
   }else if(n>K0+(cfg.calm?5:11)){va('vol')}
  }
  // ── Le vol : trois arcs écrits d'avance, donc une course et des rebonds qui finissent toujours au même endroit.
  const ARCS=fac.vers<0?[[9,0,.12],[30,2.1,.5],[17,.62,.25],[11,.14,.13]]:[[28,fac.vers?1.5:.55,.55],[21,.95,.27],[12,.24,.18]],LONG=ARCS.reduce((a,b)=>a+b[0],0),LOIN=mode===1?3.6:5;
  function voler(){
   const RASE=R*.82;let k=n,x=vol.x,y=vol.y,i=0;for(;i<ARCS.length-1&&k>=ARCS[i][0];i++){k-=ARCS[i][0];x+=LOIN*ARCS[i][2];y=RASE}
   const [d,H,l]=ARCS[i],e=min(1,k/d);de.x=x+LOIN*l*e;de.y=mix(y,RASE,i?1:e*e)+4*H*e*(1-e)*1;if(k===0&&i){const v=[1,.8,.5,.3][i];son('de_rebond',v,1.1-.08*i);de.ecrase=.2*v;de.axe=-PI/2;tremble=.6*v;de.choc=.5*v;vibrate(0,7*v,60);liste.push({type:'land',age:0,x:de.x,y:0,power:1,i:0,id,dir:face,size:1})}
   if(!i){de.w.set(.03,.05,-face*.33);tourner()}
   else{
    // Dès le premier rebond, la rotation est relue à l'envers depuis la face à montrer : elle part exactement de l'orientation du moment et s'éteint sur le résultat.
    if(!vol.q){vol.q=viserFace();vol.t=n;const D0=vol.q.clone().invert().multiply(de.q);if(D0.w<0)D0.set(-D0.x,-D0.y,-D0.z,-D0.w);vol.a=2*Math.acos(min(1,D0.w));vol.axe=new V(D0.x,D0.y,D0.z);if(vol.axe.lengthSq()<1e-6)vol.axe.set(0,0,1);vol.axe.normalize()}
    const u=(n-vol.t)/(LONG-vol.t+10);poser(u)}
   if(n>=LONG)va('face');
  }
  const poser=u=>{const s=(1-borne(u))**2.1;de.q.copy(vol.q).multiply(new Q().setFromAxisAngle(vol.axe,(vol.a+TAU*2)*s))};
  // Caméra de la révélation, connue dès l'envoi : le dé à gauche, la place des plaques à droite.
  const oeil=X=>[[X+1.15,1.35,5.3],[X+1.02,1.0,0]];
  // L'orientation qui tourne la vraie face vers l'objectif, chiffre droit, avec un léger biais qui garde le volume.
  function viserFace(X=vol.x+LOIN){
   const [P]=oeil(X),b=new V(...P).sub(new V(X,1.02,0)).normalize(),dr=new V(0,1,0).cross(b).normalize(),ht=b.clone().cross(dr),M=new T.Matrix4().makeBasis(dr,ht,b),F=new T.Matrix4().makeBasis(face20.d,face20.h,face20.n);
   return new Q().setFromAxisAngle(dr,.1).multiply(new Q().setFromAxisAngle(ht,-.13)).multiply(new Q().setFromRotationMatrix(M)).multiply(new Q().setFromRotationMatrix(F).invert());
  }
  // ── La face : elle s'allume, les bonus s'ajoutent, le total monte, le verdict tombe.
  const N=r.niveau,NATUREL=r.d===1||r.d===20,L=NATUREL?[]:r.bonus,pasB=mode===2?8:16,tB=mode===2?14:26,tT=tB+L.length*pasB,tV=tT+(NATUREL?6:mode===2?12:26),tFin=tV+(mode===2?48:104);
  function montrer(){
   if(!vol)vol={x:0,y:1,q:null};if(!vol.q){vol.q=viserFace();vol.a=0;vol.axe=new V(0,0,1);vol.t=0}
   if(vol.t!=null&&n<=10&&mode!==2)poser((LONG-vol.t+n)/(LONG-vol.t+10));else de.q.copy(vol.q);
   de.x=vol.x+LOIN;de.y+=(1.02+.025*sin(temps*.05)-de.y)*.14;
   if(n===6)son('de_chiffre',1);if(!NATUREL)L.forEach((b,i)=>{if(n===tB+i*pasB)sound('count')});if(!NATUREL&&n>tT&&n<tT+14&&n%4===0)sound('count');
   if(n===tV){son(['','de_desastre','de_rate','de_rate','de_reussi','de_reussi','de_critique'][N],1);tremble=N===6||N===1?1.3:.5;vibrate(0,N>3?16:9,N===6?420:160);de.choc=N>3?1:.4}
   if(n>=tFin)sort=1;
  }
  const fermer=()=>{if(sorti)return;sorti=true;rig.root.removeFromParent();models.delete(nom);for(const o of objets)o.removeFromParent();balls.delete(id*2+3);flags.delete(3);G.visible=toile.visible=false;h.visible=visible;h.net=true;choc.memoire=0;pan.close(r)};
  // Passer l'animation, pas le résultat : on arrive devant la face.
  const passer=()=>{if(phase==='face'){sort||=1;return}va('face',mode===2?0:4);vol??={x:de.x*.3,y:1,q:null};U.uE.value=0;U.uLit.value=1;K0=0;sauteFin=true;cam.p=null};

  const visible=h.visible,pan={combat:true,
   get etat(){return {phase,n,coups,de,j,montre,d:r.d,face:orientee()}},passer,
   nav(cmd,d){if(sort)return;if(cmd==='pause'||cmd==='back'&&d<0){passer();return}if(phase==='face'&&cmd==='ok'){if(n<tV)n=tV-1;else if(n>tV+16)sort=1}},
   step(){
    temps++;h.visible=false;const u=commandes();
    if(tremble>.01)tremble*=.88;de.choc*=.86;de.ecrase*=.84;for(let i=liste.length;i--;)if(++liste[i].age>=fxLife)liste.splice(i,1);
    // Le décor ralentit : le vent, les pétales et l'eau n'avancent plus qu'au quart.
    monde.uT.value-=.75/60*K1();
    if(sort){neuf=borne(sort/22);U.uE.value=N===1?0:ease(neuf);sort++;filmer();if(sort>24)fermer();return}
    if(gel>0){gel--;filmer();return}
    n++;horloge+=phase==='final'&&!K0?.4:1;
    if(phase==='naissance'){
     const F=mode?26:TEMPS.montee;U.uE.value=1-ease(borne((n-6)/(F-16)));U.uLit.value=borne((n-F*.55)/(F*.45));if(n===2)son('spark',.9);if(n===8)son('de_monte',.9);
     duel(vide());bouger();tourner();plan([.1,1.75,7.7],[.1,1.5,0],32,cam.p?.12:1);
     if(mode===2){vol={x:-LOIN+.4,y:1,q:null};de.x=.4;de.y=1.02;U.uE.value=1-ease(borne(n/14));U.uLit.value=1;if(n>12){cam.p=null;va('face')}}
     else if(n>=F)mode===1?finir():va('frappes');
    }else if(phase==='frappes'){
     // Le bouton des grands coups déclenche le final ; sans rien toucher, il part tout seul.
     if((u.pressed.heavy||u.pressed.stick)&&n>14||n>=TEMPS.frappes&&!j.act||n>TEMPS.frappes+40){finir()}
     else{viser();duel(u);bouger();contacts();tourner();const m=(j.x+de.x)/2;const ht=max(de.y,j.y+1.5);plan([m*.55+.05,1.75+max(0,ht-2)*.22,7.7+max(0,ht-2.4)*1.1],[m*.55+.05,1.5+max(0,ht-2)*.34,0],32,.1)}
    }else if(phase==='final'){frapper();tourner(K0?1:.4);const w=K0?.35:min(1,n/26);plan([mix(de.x*.6,de.x-2.5,w),mix(1.7,.75,w),mix(7.6,4.5,w)],[de.x-.35,1.45+(fac.saut?.55:0),0],mix(32,40,w),.13,cfg.calm?0:-.07*w)}
    else if(phase==='vol'){duel(vide());voler();const w=borne((n-8)/(LONG-18)),[P,C]=oeil(vol.x+LOIN);plan([mix(de.x-1.2,P[0],w),mix(1.5,P[1],w),mix(7.4,P[2],w)],[mix(de.x,C[0],w),mix(max(1.1,de.y*.7),C[1],w),0],mix(38,31,w),.16)}
    else{montrer();const [P,C]=oeil(vol.x+LOIN);plan(P,C,31,cam.p?.2:1);montre=n}
    filmer();
   },
   monde(t){
    if(!cam.p)return;G.visible=toile.visible=true;G.updateMatrixWorld(true);
    const k=K1(),face3=phase==='face',Lc=monde.lens,v=new V();
    porte.position.set(de.x,de.y,0);porte.rotation.z=de.axe;porte.scale.set(R*(1-de.ecrase),R*(1+de.ecrase*.55),R*(1+de.ecrase*.55));pierre.quaternion.copy(new Q().setFromAxisAngle(new V(0,0,1),-de.axe)).multiply(de.q);porte.updateMatrixWorld(true);
    const inv=pierre.matrixWorld.clone().invert();U.uO.value.copy(Lc.position).applyMatrix4(inv);U.uL.value.set(-.45,.75,.62).applyQuaternion(pierre.quaternion.clone().invert()).normalize();U.uT.value=temps/60;U.uChoc.value=de.choc*(cfg.flash?1:.35);U.uFace.value=face3?FACES.indexOf(face20):-1;U.uFeu.value=face3?ease(borne((n-4)/12)):0;
    U.uOr.value=face3&&N===6?ease(borne((n-6)/20)):0;U.uFele.value=face3&&N===1?ease(borne((n-tV+4)/14)):0;pierre.visible=U.uE.value<.995;
    const corps=!face3&&!(mode===2);rig.root.visible=corps;
    ombres.forEach((o,i)=>{const q=i?de:j,hh=max(0,q.y-(i?R*.8:0));o.visible=i?pierre.visible:corps;o.position.set(q.x,.03+i*.004,0);o.scale.setScalar((i?1.9:1.25)*(1+.16*hh));o.material.uniforms.K.value=k*.6/(1+hh*.7)});
    lueur.visible=k>.02;lueur.position.set(de.x,.045,0);lueur.scale.setScalar(face3?4.2:2.6);lueur.material.uniforms.K.value=k*(N===1&&face3&&n>tV?.12:1)*(1-U.uE.value)*(face3?.95:.4/(1+de.y*.4));
    // Le voile se tient juste derrière le plan de jeu.
    // Une branche ou un poteau entre l'objectif et le jeu : le plan de coupe avant l'écarte.
    Lc.getWorldDirection(v);Lc.near=max(.15,.42*v.dot(G.localToWorld(new V(cam.l.x,1.2,0)).sub(Lc.position)));Lc.updateProjectionMatrix();const c0=G.localToWorld(new V(cam.l.x,1.2,0)),dd=v.dot(c0.clone().sub(Lc.position))+K*(phase==='final'?3.4:1.9),H0=2*dd*Math.tan(Lc.fov*PI/360);toile.position.copy(Lc.position).addScaledVector(v,dd);toile.quaternion.copy(Lc.quaternion);toile.scale.set(H0*1.86,H0*1.05,1);
    const Z=toile.material.uniforms;Z.K.value=k*(face3?.72:phase==='final'?.74:.56);Z.Z.value=k*(o.voile||0);Z.T.value=temps/60;Z.X.value=face3?k*ease(borne(n/20))*(N===1?.5:1):0;Z.A.value.set(o.teinte||'#0b0b34');{const q=G.localToWorld(new V(de.x,de.y,0)).project(Lc);Z.C.value.set(q.x*.5+.5,q.y*.5+.5,0)}
    distribue(()=>{
     if(corps){rig.root.position.set(j.x,j.y,0);rig.frappe=j.act?.t>=j.act?.m?.prep;rig.pose(j,horloge/60);rig.glow?.(...(phase==='final'?[cine.nues[id],.35+.25*sin(temps*.5)]:vfx.glow(j)));rig.mood?.(j.act?'effort':'decide',false,0);rig.suivre?.(horloge/60);rig.root.traverse(m=>{if(m.isMesh&&m.renderOrder<50)m.renderOrder+=60});balle()}
     vfx.draw(g,liste,0,true,0,{plan:G.matrixWorld,peindre});
    });
   },
   draw(t){interface_(t)}
  };
  // Ballon, balle et drapeau de sa discipline : ceux du duel, rangés dans le plan de jeu (place 3, que personne n'occupe).
  const objets=[];
  function balle(){for(const o of objets)o.visible=false;if(sort||phase==='naissance')return;drawBall({...j,i:3},horloge/60);for(const o of [balls.get(id*2+3),flags.get(3)?.root])if(o&&!objets.includes(o)){G.add(o);o.traverse(m=>{if(m.isMesh)m.renderOrder+=60});objets.push(o)}}
  const K1=()=>(1-neuf)*(phase==='naissance'?ease(borne(n/22)):1);
  // Quelle face regarde vraiment l'objectif : le test s'en sert pour vérifier l'image, pas le calcul.
  function orientee(){if(!cam.p)return 0;const b=cam.p.clone().sub(new V(de.x,de.y,0)).normalize();let m=-2,f=null;for(const q of FACES){const c=q.n.clone().applyQuaternion(de.q).dot(b);if(c>m){m=c;f=q}}return {n:f.nombre,droit:f.h.clone().applyQuaternion(de.q).y,aplomb:m}}
  // Lumières autour du dé, dans la même planche que les effets du combat.
  function peindre(q,M,etincelles){
   const c=t=>temps/60*t,{x,y}=de,E=U.uE.value,ton=style==null?7:id;
   if(phase==='naissance'){const u=borne(n/18);q(M.GLOW,x,y,.2,3.4*u*(.4+.6*E),3.4*u*(.4+.6*E),1,0,{alpha:.8});q(M.STAR,x,y,1.2,2.6*u*E,2.6*u*E,1,0,{rot:c(2),extra:1})}
   const v=phase==='vol'?.19:hypot(de.vx,de.vy);
   if(phase==='vol'||phase==='frappes'&&v>.1&&coups){const a=phase==='vol'?atan2(de.y-(vol.py??de.y),de.x-(vol.px??de.x-.1)):atan2(de.vy,de.vx);for(let i=0;i<3;i++)q(M.STREAK,x-cos(a)*(1.5+i*.5),y-sin(a)*(1.5+i*.5)+(i-1)*.45,-.4,3.2,.5-.1*i,i%2?1:7,.25,{rot:a,seed:i,alpha:min(1,v*5)});vol&&Object.assign(vol,{px:x,py:y})}
   if(phase==='final'){
    if(!K0){const f=vfx.focus(g,j,j.act?.key||'heavy'),u=borne(n/28);q(M.GLOW,f[0],f[1],.5,1.6+u,1.6+u,ton,0,{alpha:.7});q(M.STAR,f[0],f[1],1.3,1+1.3*u,1+1.3*u,ton,0,{rot:c(3),extra:u});for(let i=0;i<8;i++){const a=i*2.4+c(5),d=1.9*(1-((c(1.6)+i*.13)%1));q(M.SHARD,f[0]+cos(a)*d,f[1]+sin(a)*d,.9,.32,.1,ton,0,{rot:a+PI,seed:i})}}
    else{const u=borne((n-K0+13-gel)/24);q(M.BURST,x-.5,y,-.9,5.6,5.6,1,u*.8,{seed:3});q(M.RING,x-.4,y,1.1,6.5,6.5,ton,u,{seed:5});q(M.STAR,x-.55,y,1.6,5.2*(1-u),5.2*(1-u),1,0,{rot:.4,extra:1});etincelles(x-.4,y,20,u,5,ton,7,1.6)}}
   if(phase==='face'&&n>=tV){const u=borne((n-tV)/30);
    if(N===6){q(M.STAR,x,y,-.8,6.4*settle(u*2),6.4*settle(u*2),1,0,{rot:c(.5),extra:1});q(M.STAR,x,y,-.9,4.6*settle(u*2),4.6*settle(u*2),7,0,{rot:c(-.4)+.78,extra:1});for(let i=0;i<4;i++)etincelles(x,y,8,u,4+i*.5,[0,2,6,7][i],i*17,1.5);for(let i=0;i<18;i++){const a=i*2.4,e=(c(.35)+noise(i))%1;q(M.SHARD,x+cos(a)*(1.1+1.7*e),y+sin(a)*(1.1+1.7*e),1,.26*(1-e),.1,[0,2,6,7,8][i%5],0,{rot:a})}}
    else if(N>3){if(u<1){q(M.RING,x,y,1,5.4,5.4,1,u,{seed:2});etincelles(x,y,N===5?22:12,u,N===5?4.4:3.2,1,9,1.3)}if(N===5)q(M.STAR,x,y,-.8,4.4*settle(u*2),4.4*settle(u*2),7,0,{rot:c(.4),extra:.6})}
    else if(N===1){for(let i=0;i<9;i++){const e=(c(.42)+i*.137)%1;q(M.SMOKE,x+(noise(i+3)-.5)*1.9+.3*sin(e*5+i),y+.55+e*1.9,-.95,.8+1.5*e,.8+1.3*e,5,.15+.85*e,{seed:i})}for(let i=0;i<3;i++){const e=(c(1.4)+i*.37)%1;q(M.BOLT,x+cos(i*2+floor(c(1.4)+i*.37))*1.1,y+sin(i*3.1)*.7,1.1,.5,1.1,5,e,{rot:i*1.7,seed:floor(c(9))+i})}}}
  }

  // ── À L'ÉCRAN. Peu de mots, posés comme sur une affiche : le titre pendant les frappes, puis le calcul.
  function interface_(t){
   zones.push({x:0,y:0,w:1600,h:900,cmd:'ok'});
   if(o.titre!==false&&(phase==='naissance'||phase==='frappes')&&!sort){const e=settle((phase==='naissance'?n-10:60)/16);if(e>0){c.save();c.globalAlpha=e;c.translate(-160*(1-e),0);titre('SPARK ROLL',70,92,64);c.restore()}}
   // Le bouton, tant que personne n'a frappé.
   if(phase==='frappes'&&!coups){const e=settle(n/12);c.save();c.globalAlpha=e;const y=790;poly([190,y-34,520,y-34,496,y+34,166,y+34],NUIT);poly([520,y-34,530,y-34,506,y+34,496,y+34],ACIER);disk(138,y,47,ink);disk(138,y,43,ACIER);disk(138,y,36,'#141640');const k=keyName(cfg.binds[bindingBank(devices[0])][fields.indexOf('light')]);iconSplit.test(k)?label(k,138,y+2,54,paper,'center'):label(k,138,y+2,34,paper,'center',60);outlined(recit.txt('roll_frapper'),212,y+3,42,paper,'left',270);c.restore()}
   if(phase==='face')compte(t);
  }
  function compte(t){
   const fin=1-neuf,X=930;let y=250;c.save();c.globalAlpha=fin;
   const plaque=(age,w,hh,fond,bord,dessin,glisse=90)=>{const e=settle(age/9);if(age<0)return;c.save();c.globalAlpha=fin*min(1,e*1.3);c.translate(X+glisse*(1-e),y);c.rotate(-.035);poly([30,0,w+30,0,w,hh,0,hh],ink);poly([33,5,w+24,5,w-3,hh-5,5,hh-5],fond);if(bord)poly([w+36,0,w+48,0,w+18,hh,w+6,hh],bord);dessin();c.restore()};
   L.forEach(([g0,k,v],i)=>{plaque(n-(tB+i*pasB),440,84,NUIT,ACIER,()=>{outlined(nomBonus(g0,k),56,45,44,ACIER,'left',270);outlined((v>0?'+':'−')+abs(v),416,45,50,ACIER,'right')});y+=98});
   if(!NATUREL){const u=borne((n-tT-2)/16),v=round(mix(r.d,r.total,ease(u)));plaque(n-tT+2,440,132,NUIT,null,()=>{const s=1+.16*sin(PI*u);outlined(String(v),250,72,120*s,paper,'right',210);outlined('/ '+r.diff,276,84,56,'#b9c4ea','left',150)});y+=146}
   const [fond,col]=[0,['#3a1650','#e6c8ff'],['#39406a','#e8ecff'],[MANDARINE,'#1a1030'],[OR,'#141640'],['#7df0ff','#101a44'],['#fff0a8','#7a2a00']][N],a=n-tV;
   if(a>=0){const e=settle(a/8),s=1+.75*(1-e),mot=recit.txt('roll_issue_'+N);c.save();c.globalAlpha=fin*e;c.translate(X+250,y+56);c.rotate(-.05);c.scale(s,s);c.font='92px '+typeface('Impact, Haettenschweiler, sans-serif');const w=min(600,c.measureText(mot).width+96)/2;poly([-w+20,-62,w+20,-62,w-20,62,-w-20,62],ink);poly([-w+22,-54,w+10,-54,w-24,54,-w-10,54],fond);c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.fillText(mot,0,6,w*2-60);if(N>3){star(w+8,-50,N===6?46:34,N===6?'#fff':OR,.3+.1*sin(t*3));if(N===6)star(-w-6,48,30,OR,-t)}c.restore()}
   c.restore();
  }
  U.uLit.value=0;U.uE.value=1;return pan;
 }
 const nomBonus=(g,k)=>g==='stat'?nomStat(k):k[0]==='#'?tr(fighters[+k.slice(1)].sport):recit.txt(k);
 const nomStat=s=>recit.txt('stat_'+s);

 // Plaque de titre, penchée : l'étoile de Spark à gauche, un trait bleu qui la termine.
 function titre(mot,x,y,s){
  c.save();c.translate(x,y);c.rotate(-.045);c.font=s+'px '+typeface('Impact, Haettenschweiler, sans-serif');const w=min(780,c.measureText(mot).width),H=s*.78;poly([20,-H,w+s*2+20,-H,w+s*2-16,H,-16,H],ink);poly([24,-H+6,w+s*2+10,-H+6,w+s*2-18,H-6,-6,H-6],'#15184a');poly([w+s*2+18,-H,w+s*2+32,-H,w+s*2-4,H,w+s*2-18,H],ACIER);poly([w+s*2+40,-H,w+s*2+46,-H,w+s*2+10,H,w+s*2+4,H],ACIER);star(s*.62,0,s*.4,OR,0);outlined(mot,s*1.25,3,s,paper,'left',780);c.restore();
 }

 // ── LE CHOIX. Une plaque, deux à quatre lignes : le geste, son dessin, la difficulté. Une solution sûre n'a pas de nombre.
 const trait=(col,w=4)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round'},chemin=l=>{c.beginPath();l.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))};
 const ICONES={
  charisme:k=>{chemin([[-17,-14],[17,-14],[17,8],[2,8],[-7,18],[-6,8],[-17,8]]);c.closePath();c.fill();trait(k,3);c.stroke();for(const x of [-8,0,8])disk(x,-3,2.6,k)},
  intuition:k=>{c.beginPath();c.moveTo(-19,0);c.quadraticCurveTo(0,-19,19,0);c.quadraticCurveTo(0,19,-19,0);c.fill();trait(k,3);c.stroke();disk(0,0,7,k)},
  creativite:k=>{chemin([[-16,17],[-13,5],[9,-17],[17,-9],[-5,13]]);c.closePath();c.fill();trait(k,3);c.stroke();chemin([[-13,5],[-5,13]]);c.stroke()},
  detour:k=>{trait(k==='#141640'?'#141640':paper,6);c.beginPath();c.moveTo(-14,16);c.lineTo(-14,-2);c.quadraticCurveTo(-14,-10,-6,-10);c.lineTo(12,-10);c.stroke();chemin([[5,-18],[14,-10],[5,-2]]);c.stroke()}};
 const TONS={charisme:'#ff8fb4',intuition:'#c69aff',creativite:'#ffb84a',detour:paper};
 function icone(k,x,y,r){if(!ICONES[k])return progres.icone(k,x,y,r);c.save();c.translate(x,y);c.scale(r/20,r/20);c.fillStyle=TONS[k];ICONES[k](ink);c.restore()}
 function choix(ev){
  const l=De.ouverts(recit.P,ev),pan={i:0,pris:-1,choisir:true,get liste(){return l.map(i=>ev.choix[i])},
   nav(cmd){if(pan.pris>=0||pan.age<12)return;if(cmd==='up'||cmd==='down'){pan.i=wrap(pan.i+(cmd==='up'?-1:1),l.length);sound('menu')}else if(cmd==='ok'){pan.pris=0;sound('go');vibrate(0,6,50)}},
   step(){if(pan.pris>=0&&++pan.pris>16)pan.close(l[pan.i])},hover(z){if(z?.choix!=null&&pan.pris<0)pan.i=z.choix},
   draw(t){
    const x=ev.x??880,h=88,y0=ev.y??(470-(l.length*h+110)/2),fin=pan.pris<0?1:1-ease(borne((pan.pris-7)/9)),e=settle(pan.age/14);c.save();c.globalAlpha=e*fin;titre(recit.txt('roll_'+ev.id),x+60*(1-e),y0+36,52);
    l.forEach((q,i)=>{const k=ev.choix[q],u=settle((pan.age-5-i*4)/14),on=i===pan.i,pris=on&&pan.pris>=0;if(u<=0)return;const X=x+14+90*(1-u)-(on?18:0),Y=y0+112+i*h,W=600;c.save();c.globalAlpha=u*fin*(pan.pris>=0&&!on?.35:1);if(pris){const s=1+.05*sin(min(1,pan.pris/8)*PI);c.translate(X+W/2,Y+36);c.scale(s,s);c.translate(-X-W/2,-Y-36)}
     poly([X+20,Y-4,X+W+22,Y-4,X+W-2,Y+76,X-4,Y+76],on?'#ffe9a0':ink);poly([X+22,Y,X+W+16,Y,X+W-4,Y+72,X+2,Y+72],on?MANDARINE:NUIT);disk(X+58,Y+36,29,on?'#141640':'#262a66');icone(k.icone||k.stat||'detour',X+58,Y+36,20);
     // Une étoile de la couleur de la discipline : cette voie s'est ouverte grâce à elle.
     if(k.sport!=null)star(X+20,Y+8,13,cine.nues[k.sport],t);
     recit.police(37);c.textAlign='left';c.textBaseline='middle';c.fillStyle=on?'#1a1030':'#fdf6e6';c.fillText(recit.txt('roll_'+ev.id+'_'+k.cle),X+104,Y+38,k.stat?390:470);if(k.stat)outlined(String(k.diff),X+W-36,Y+39,52,paper,'right');c.restore();zones.push({x:X,y:Y-6,w:W+10,h:h-4,choix:i,cmd:'ok'})});c.restore()}};
  return pan;
 }
 // Les matières du dé et du corps qui luit se préparent pendant que le joueur choisit : sans cela, le dé saccadait à son arrivée et au coup final.
 function chauffer(){
  monter();const r=recit.hero.rig;r?.glow?.('#ffffff',1);renderer.setRenderTarget(retro.target());
  try{renderer.compileAsync(world,monde.lens).catch(()=>{})}finally{renderer.setRenderTarget(null);r?.glow?.(0,0)}
 }

 // ── JOUER UNE ÉPREUVE, depuis une scène : const r=yield* sparkroll.jouer(ev,{…}). Le dé est écrit dans la sauvegarde avant la première image du dé ;
 // les conséquences (ev.effets) avec l'issue, avant la scène qui les raconte. Déjà vécue, l'épreuve rend son issue sans rien rejouer (r.deja).
 function* jouer(ev,o={}){
  const p=recit.P,fait=De.issue(p,ev);if(fait)return {...fait,deja:true};
  // Un souvenir d'avant le dé se revoit sans dé : la copie de la partie n'a rien à tirer ni à écrire.
  if(p.film)return {c:ev.choix.findIndex(k=>!k.stat),niveau:De.SUR,gagne:true,deja:true};
  let r;const a=De.attente(p,ev);if(a)r=De.lire(p,ev,a.c,a.d);else{chauffer();const c=yield* recit.ouvrir(choix(ev));r=De.jeter(p,ev,c);story.garder()}
  o.avant?.(r);if(r.d)yield* recit.ouvrir(sequence(r,o));
  De.conclure(p,ev,r,ev.effets&&(q=>ev.effets(p,q)));story.garder();return r;
 }
 return {jouer,sequence,choix,titre,icone,FACES,faceDe,FACONS};
})();
