'use strict';
// HISTOIRE, LA NAVIGATION. Une seule destination à la fois, et trois façons de la rejoindre : regarder autour de soi, suivre le Spark Guide, ou laisser le personnage courir.
// La destination : celle choisie sur la carte (p.nav), sinon la quête suivie, sinon l'histoire. Boussole, carte, guide et course automatique lisent tous but().
// Le Spark Guide sort de l'étoile du sac à dos ; il connaît le chemin (chemins.js) mais n'agit jamais : ni porte ouverte, ni dialogue, ni combat à la place du joueur.
const navigation=(()=>{
 const T=THREE,{PI,sin,cos,atan2,hypot,min,max,abs,floor,sign}=Math,P=()=>recit.P,H=()=>recit.hero,TAU=PI*2;
 // Commande : relâchée avant TAPE, elle appelle ou congédie le guide ; tenue jusqu'à TENU, elle lance la course. En pas de 1/60 s.
 const TAPE=22,TENU=48,ARRIVE=2.2;

 // ── La destination. {lieu,x,z,type} ; type choisit l'icône de la boussole et de la carte.
 function voulu(){
  const p=P();if(p.nav)return p.nav;const q=quetes.cible(p);if(q)return {lieu:q.zone,x:q.x,z:q.z,type:'quete',id:p.suivie};
  const b=acte1.but(p);return b&&{...b,type:'histoire',id:p.etape}}
 // Le premier passage que l'histoire garde fermé entre ici et là, s'il y en a un.
 function ferme(but,de=recit.L?.id){let l=de;for(let n=0;l&&l!==but.lieu&&n<20;n++){const v=guidage.pas1(l,but.lieu);if(!v)return 'inconnu';if(menus.ORDRE.includes(l)&&menus.ORDRE.includes(v)&&acte1.bloque(v,l))return v;l=v}return null}
 // Ce vers quoi on guide vraiment : un lieu encore fermé renvoie à l'étape de l'histoire qui l'ouvrira.
 function but(){const b=voulu();if(!b)return null;if(b.type!=='histoire'&&ferme(b)){const h=acte1.but(P());return h?{...h,type:'histoire',id:P().etape}:null}return b}
 const memes=(a,b)=>a&&b&&a.lieu===b.lieu&&a.x===b.x&&a.z===b.z;
 function choisir(d){const p=P();if(d)p.nav={lieu:d.lieu,x:d.x,z:d.z,type:d.type||'libre',...(d.id?{id:d.id}:{})};else delete p.nav;story.garder()}

 // ── Le chemin dans le lieu où l'on est. Le champ se remplit un peu à chaque pas ; l'ancien sert tant que le nouveau n'est pas prêt.
 let C=null,suivant=null,but_=null,cap=null,calculs=0;
 function chemin(){
  const L=recit.L,b=but();if(!b||!L){C=suivant=cap=null;but_=null;return null}
  if(!memes(b,but_)){but_=b;repartir()}
  cap=guidage.cap(b);if(!cap){C=suivant=null;return null}
  const n=chemins.vers(L.id,cap.x,cap.z,P());if(!n){C=suivant=null;return null}
  if(n!==C){if(n!==suivant){suivant=n;if(!n.pret)calculs++}if(n.avancer(9000)){C=n;suivant=null}else if(C&&C.G!==n.G)C=null}
  return C}
 // Arrivé pour de bon : dans le bon lieu, tout près du but.
 const reste=()=>{const h=H();if(!C)return null;const m=C.metres(h.x,h.z);return m==null?null:m};
 const rendu=()=>but_&&recit.L.id===but_.lieu&&hypot(cap.x-H().x,cap.z-H().z)<ARRIVE+(but_.type==='bus'?1:0);

 // ── Le Spark Guide. etat : sort (du sac), mene, attend, perdu, arrive (il montre l'endroit), rentre (dans le sac).
 let G=null,vus=[],mieux=1e9,egare=0,neuf=true;
 const possible=()=>!!P()?.drapeaux.sac_recu,plein=()=>Partie.apres(P(),'route');
 const dos=h=>[h.x-cos(h.turn)*.34,h.y+1.35*(h.K||h.size||1),h.z+sin(h.turn)*.34];
 function repartir(){mieux=1e9;egare=0}
 function appeler(){
  if(!possible())return false;const h=H(),[x,y,z]=dos(h);G={etat:'sort',n:0,x,y,z,vx:0,vz:0,a:h.turn+PI,vif:0};vus=[];repartir();sound('hist',0,.5,'spark');vibrate(0,12,70);return true}
 function renvoyer(etat='rentre'){if(G&&G.etat!=='rentre'){G.etat=etat;G.n=0}}
 // Où il se place : quelques mètres devant sur le chemin, moins loin quand le chemin tourne, pour qu'on voie de quel côté.
 function devant(h){
  const l=C?.suite(h.x,h.z,16)||[];if(l.length<2){const q=cap||h;return {x:q.x,z:q.z,tourne:false,l}}
  const vite=min(1,h.moved/.185),loin=3.4+3.2*vite;let m=0,i=0,tourne=false,q=C.G.q;const pas=max(2,Math.round(1.6/q)),dir=(a,b)=>atan2(l[b][1]-l[a][1],l[b][0]-l[a][0]);
  for(i=1;i<l.length&&m<loin;i++){m+=hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]);if(i>=pas&&i+pas<l.length&&abs(atan2(sin(dir(i,i+pas)-dir(i-pas,i)),cos(dir(i,i+pas)-dir(i-pas,i))))>.75){tourne=true;if(m>2.2)break}}
  const e=l[min(i,l.length-1)];return {x:e[0],z:e[1],tourne,l,fin:l.length<=i+1}}
 function animer(){
  const h=H(),L=recit.L,g=G;g.n++;const [bx,by,bz]=dos(h),tour=(r,v,y)=>{g.a+=v;return [h.x+cos(g.a)*r,h.y+y,h.z+sin(g.a)*r]};let X,Y,Z,v=.12;
  if(g.etat==='sort'){ // elle jaillit du sac, fait un tour du personnage, puis part devant
   const u=g.n/64;[X,Y,Z]=tour(.5+.75*min(1,u*1.6),.13,.7+1.2*u);v=.3;if(g.n>64){g.etat=but_&&C?'mene':'rentre';g.n=0}}
  else if(g.etat==='rentre'){X=bx;Y=by;Z=bz;v=.1+g.n*.008;if(hypot(g.x-bx,g.z-bz)<.4||g.n>90){G=null;h.sparkSac=1;sound('hist',0,.25,'spark');return}}
  else if(g.etat==='arrive'){const q=cap||h;g.a+=.1;X=q.x+cos(g.a)*.8;Z=q.z+sin(g.a)*.8;Y=L.ground(q.x,q.z,h.y+1)+1+.8*min(1,g.n/70);if(g.n>110)renvoyer()}
  else if(g.etat==='perdu'){[X,Y,Z]=tour(1.5,.05,1.7);if(g.n>150)renvoyer()}
  else{
   if(!C||!but_){if(!suivant&&!but_)renvoyer();[X,Y,Z]=tour(1.3,.05,1.5)}
   else{const d=devant(h),bouge=h.moved>.03;g.etat=bouge?'mene':'attend';X=d.x;Z=d.z;
    // Il attend en flottant, regarde autour de lui ; au tournant, il insiste un peu.
    if(!bouge){const t=g.n*.03;X+=.35*sin(t*1.3);Z+=.35*cos(t)}
    Y=L.ground(X,Z,h.y+2.5)+1.35+(cap.zone||cap.porte?.15:0);v=d.tourne?.075:.11;
    const m=reste();if(m!=null){if(m<mieux){mieux=m;egare=max(0,egare-2)}else if(m>mieux+14&&bouge)egare++;if(m<mieux+4)egare=0}
    if(egare>260){g.etat='perdu';g.n=0}
    if(rendu()){g.etat='arrive';g.n=0;arriver()}}}
  // Un ressort doux : elle a son poids, dépasse un peu, revient.
  const k=min(.4,v*(1+hypot(X-g.x,Z-g.z)*.05));g.vx=g.vx*.62+(X-g.x)*k*.5;g.vz=g.vz*.62+(Z-g.z)*k*.5;const s=hypot(g.vx,g.vz),M=.5;if(s>M){g.vx*=M/s;g.vz*=M/s}g.x+=g.vx;g.z+=g.vz;g.y+=(Y+.1*sin(g.n*.07)-g.y)*.14;g.vif+=((s>.05?1:.55)-g.vif)*.08;
  if(!vus.length||hypot(vus.at(-1)[0]-g.x,vus.at(-1)[1]-g.y,vus.at(-1)[2]-g.z)>.11){vus.push([g.x,g.y,g.z]);if(vus.length>18)vus.shift()}else if(g.n%4===0&&vus.length>1)vus.shift()}
 // Une destination choisie à la main a fini de servir ; celles de l'histoire et des quêtes vivent leur vie.
 function arriver(){if(P().nav&&memes(P().nav,but_)){delete P().nav;story.garder()}}

 // ── La course automatique. Elle pousse le stick à la place du joueur, rien de plus : tout ce qui arrête un joueur l'arrête aussi.
 let A=null,tenu=0,leve=true;
 function lancerAuto(){if(!but_||!C&&!suivant)return false;A={lieu:recit.L.id,par:{},n:0,mieux:1e9,vide:0,rate:0,cote:0,detour:0};if(!G&&possible())appeler();sound('hist',0,.35,'elan');return true}
 let motif='';
 function lacher(m='joueur'){if(!A)return;A=null;motif=m}
 // Une scène se joue : passer une porte, changer de quartier ou ramasser un objet laisse la course continuer ; une parole, un choix, un menu ou un combat rendent la main.
 function scene(){if(!A)return;if(recit.dial||recit.ask||recit.over||recit.decor||screenId!=='aventure')lacher('scene');else A.scene=true}
 function piloter(h){
  if(A.scene){A.scene=false;A.mieux=1e9;A.vide=0;if(recit.L.id!==A.lieu){A.lieu=recit.L.id;
   // Repasser trois fois par le même lieu, c'est tourner en rond : on rend la main.
   if((A.par[A.lieu]=(A.par[A.lieu]||0)+1)>2){lacher('en rond');return null}}}
  if(!but_){lacher('sans_but');return null}if(!C)return ++A.vide>240?(lacher('sans_chemin'),null):[0,0];A.n++;
  if(rendu()){lacher('arrive');if(G)G.etat='arrive',G.n=0;arriver();return null}
  const m=reste();if(m==null){lacher('hors_chemin');return null}
  // Tout près, on vise la porte ou le passage lui-même.
  const pres=hypot(cap.x-h.x,cap.z-h.z);let q=pres<4||m<1.5?[cap.x,cap.z]:C.viser(h.x,h.z,6.5);if(cap.zone&&pres<9){const s=hikari.passage(recit.L.id,cap.zone);q=[h.x*(s.nz?1:0)+(s.nx?s.x+s.nx*6:0),h.z*(s.nx?1:0)+(s.nz?s.z+s.nz*6:0)];if(abs(s.nz?h.x-s.x:h.z-s.z)>s.l-1)q=[s.x+s.nx*3,s.z+s.nz*3]}
  let dx=q[0]-h.x,dz=q[1]-h.z,l=hypot(dx,dz)||1;dx/=l;dz/=l;
  // Quelqu'un sur le chemin : on passe à côté, du côté où il laisse le plus de place.
  let e=0;const gens=[...recit.gens.filter(g=>g.visible&&!g.suit),...recit.foule.filter(f=>!f.corps&&!f.dedans)];for(const g of gens){const a=g.x-h.x,b=g.z-h.z,f=a*dx+b*dz,s=-a*dz+b*dx;if(f>-.2&&f<3.4&&abs(s)<1.05)e+=(s>=0?-1:1)*(1.05-abs(s))*(1-f/4.4)}
  e=max(-1.1,min(1.1,e));if(A.detour>0){A.detour--;e=1.5*A.cote}
  if(e){const u=dx-dz*e,w=dz+dx*e,n=hypot(u,w);dx=u/n;dz=w/n}
  // Plus aucun progrès : on essaie d'un côté, de l'autre, puis on rend la main proprement.
  if(m<A.mieux-.4){A.mieux=m;A.vide=0;A.rate=max(0,A.rate-.02)}else if(++A.vide>50){A.vide=0;A.mieux=m+.4;bloques.push([h.x,h.z,recit.L.id]);if(bloques.length>30)bloques.shift();if(++A.rate>5){lacher('bloque');return null}A.cote=A.cote>0?-1:1;A.detour=16+8*A.rate}
  // Longue ligne droite : on allonge la foulée. Il reste du souffle, et le trajet dure moins.
  A.file=recit.L.def.vaste&&m>16&&!e;
  return [dx,dz]}
 const bloques=[];
 // Appelé par recit.bouger avant tout mouvement : rend les commandes à suivre, celles du joueur ou celles de la course.
 function conduire(u){
  const h=H();chemin();
  if(u?.ult){if(leve&&++tenu===TENU){leve=false;tenu=0;if(A)lacher();else if(!lancerAuto())rappeler();else guidage.apprendre('course')}}
  else{if(leve&&tenu>0&&tenu<=TAPE)taper();tenu=0;leve=true}
  if(demande&&!recit.scene){if(C&&but_){if(demande.q==='guide'){if(!G||G.etat==='rentre')appeler()}else lancerAuto();demande=null}else if(++demande.n>200)demande=null}
  if(G&&!recit.scene)animer();if(h.sparkSac>0)h.sparkSac-=.03;
  if(!A)return u;
  if(hypot(u?.x||0,u?.y||0)>.25||u&&(u.jump||u.light||u.guard||u.grab||u.pause||u.heavy||u.special)||veto()){lacher();return u}
  const d=piloter(h);if(!d)return u;const w=monde.eye.yaw,[dx,dz]=d;
  return {...u,x:cos(w)*dx-sin(w)*dz,y:-sin(w)*dx-cos(w)*dz,sprint:A.file,special:false,heavy:false,auto:true}}
 // Demandé depuis la carte : le menu se ferme, puis le guide sort ou la course part dès que le chemin est connu.
 let demande=null;const demander=q=>{demande={q,n:0}};
 // Se rendre tout de suite à un endroit connu : le noir passe, on arrive à quelques pas.
 function rejoindre(d){recit.lancer(function*(){const o=acte1.DEHORS[d.lieu],z=o?.zone||d.lieu,a=chemins.abord(z,o?o.x:d.x,o?o.z:d.z);if(!a)return;sound('hist',0,.6,'passage');yield* recit.fade(1,16);yield* recit.aller(z,a.x,a.z,a.dir);yield* recit.wait(4);recit.nommer('zone_'+z,null,120);yield* recit.fade(0,20)})}
 // Montrer la route : la caméra s'élève derrière le joueur, regarde là où le chemin s'en va, et revient. Trois secondes ; une pression ou un mouvement l'abrège.
 function* montrer(n=150){
  if(!cfg.camera)return;const h=H();chemin();for(let i=0;i<120&&!C?.pret;i++){chemin();yield}if(!C?.pret||!but_)return;
  const l=C.suite(h.x,h.z,60),a=l[min(l.length-1,Math.round(14/C.G.q))]||[h.x,h.z],b=l.at(-1)||a,d=hypot(a[0]-h.x,a[1]-h.z)||1,ux=(a[0]-h.x)/d,uz=(a[1]-h.z)/d;h.dir=atan2(-uz,ux);
  const s=(recul,haut,loin)=>[[h.x-ux*recul,h.y+haut,h.z-uz*recul],[h.x+(b[0]-h.x)*loin+ux*4,h.y+1.4,h.z+(b[1]-h.z)*loin+uz*4]],[p,q]=s(5.4,2.6,.15),[p2,q2]=s(3.2,6.4,.8);
  recit.cut(p,q,44);recit.glide(p2,q2,46,n,{e:monde.ease});yield* recit.regarder(n);recit.rendre()}
 const veto=()=>recit.veil.k>.6;
 function taper(){if(A){lacher();return}if(G&&G.etat!=='rentre'){renvoyer();return}rappeler();if(appeler())guidage.apprendre('guide')}
 const rappeler=()=>guidage.rappeler();

 // ── Le dessin : un cœur blanc à quatre branches, un contour cyan, un liseré or, un halo, une traîne courte. Rien ne reste au sol.
 let V=null;const v3=new T.Vector3();
 function etoile(r,creux,ep){const p=[],s=[];for(let i=0;i<8;i++){const a=i*PI/4,k=i%2?r*creux:i%4?r*.78:r;s.push([sin(a)*k,cos(a)*k,0])}for(let i=0;i<8;i++){const a=s[i],b=s[(i+1)%8];for(const z of [ep,-ep])p.push(...(z>0?[...b,...a]:[...a,...b]),0,0,z)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));return g}
 function creer(){
  const mat=(c,o={})=>new T.MeshBasicMaterial({color:c,fog:false,toneMapped:false,side:T.DoubleSide,...o}),add={transparent:true,depthWrite:false,blending:T.AdditiveBlending};
  const g=new T.Group(),or=new T.Mesh(etoile(.36,.27,.02),mat(0xffc93a)),cyan=new T.Mesh(etoile(.31,.29,.05),mat(0x35dcff)),blanc=new T.Mesh(etoile(.21,.36,.09),mat(0xffffff));g.add(or,cyan,blanc);
  const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),d=x.createRadialGradient(32,32,0,32,32,32);d.addColorStop(0,'rgba(255,255,255,1)');d.addColorStop(.25,'rgba(120,230,255,.55)');d.addColorStop(1,'rgba(40,160,255,0)');x.fillStyle=d;x.fillRect(0,0,64,64);
  const halo=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),...add,fog:false,toneMapped:false}));const traine=new T.InstancedMesh(etoile(.13,.3,.03),mat(0xffffff,add),24);traine.instanceColor=new T.InstancedBufferAttribute(new Float32Array(72),3);traine.frustumCulled=false;
  const root=new T.Group();root.add(g,halo,traine);world.add(root);return V={root,g,halo,traine,m:new T.Matrix4(),c:new T.Color()}}
 // Appelé à chaque image du monde, après les personnages.
 function dessiner(t){
  const h=H(),sac=h?.sparkSac>0;if(!G&&!sac){if(V)V.root.visible=false;return}if(!V)creer();const {root,g,halo,traine,m,c}=V,fort=plein()?1:.55;root.visible=!recit.scene&&!recit.over;if(!root.visible)return;
  if(!G){const [x,y,z]=dos(h);g.visible=false;traine.count=0;halo.visible=true;halo.position.set(x,y,z);halo.scale.setScalar(1.3*h.sparkSac);return}
  const q=G,naît=q.etat==='sort'?min(1,q.n/22):q.etat==='rentre'?max(.35,1-q.n/70):1,vit=1+.06*sin(t*7.3)+.04*sin(t*3.1),s=1.45*naît*fort**.3*vit,tour=q.etat==='attend'?sin(t*1.7)*.45:q.etat==='arrive'||q.etat==='sort'?t*7:max(-.7,min(.7,(q.vx*cos(monde.eye.yaw)-q.vz*sin(monde.eye.yaw))*-4));
  g.visible=true;g.position.set(q.x,q.y,q.z);g.quaternion.copy(monde.lens.quaternion);g.rotateY(q.etat==='attend'?sin(t*1.1)*.7:0);g.rotateZ(tour);g.scale.setScalar(s);
  halo.visible=true;halo.position.copy(g.position);halo.scale.setScalar(s*(.95+.15*sin(t*4.1))*(.6+.4*fort));halo.material.opacity=(cfg.flash?.55:.3)*fort;
  const n=vus.length,seuls=plein()?n:0;for(let i=0;i<seuls;i++){const [x,y,z]=vus[i],k=1.4*(i+1)/n;m.makeScale(k,k,k).setPosition(v3.set(x+.05*sin(i*2.4+t*3),y+.06*sin(i*1.7+t*4)-(1-k)*.12,z));traine.setMatrixAt(i,m);traine.setColorAt(i,c.set(i%3?0x35dcff:0xffc93a).multiplyScalar(k*k*.45))}
  traine.count=seuls;traine.instanceMatrix.needsUpdate=traine.instanceColor.needsUpdate=true}

 function quitter(){C=suivant=but_=cap=null;G=A=demande=null;tenu=0;leve=true;if(V)V.root.visible=false;chemins.oublier()}
 return {demander,montrer,rejoindre,but,voulu,ferme,choisir,chemin,conduire,scene,dessiner,appeler,renvoyer,lancerAuto,lacher,rappeler,possible,quitter,reste,rendu,devant,bloques,
  get auto(){return A},get guide(){return G},get cap(){return cap},get champ(){return C},get calculs(){return calculs},get motif(){return motif}};
})();
