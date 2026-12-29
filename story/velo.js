'use strict';
// HISTOIRE, LE VÉLO. Il attend devant la maison et vient dès qu'on l'appelle : on monte, on pédale, on se penche dans les virages, on saute les bosses, on le laisse où l'on veut.
// Il ne remplace que le pas du joueur (recit.bouger) : collisions, passages entre quartiers et course automatique restent les mêmes. Il n'entre dans aucun bâtiment.
// D'autres montures viendront se ranger dans ENGINS : leurs réglages de conduite, leur pose et leur modèle.
const velo=(()=>{
 const T=THREE,{sin,cos,atan2,hypot,min,max,abs,PI,sign}=Math,P=()=>recit.P,TAU=PI*2;
 // pointe : vitesse maximale (par pas de 1/60 s). amis : la même avec des compagnons, qui doivent pouvoir suivre. prise : virage à l'arrêt et lancé.
 const ENGINS={velo:{pointe:.3,danseuse:.345,amis:.2,elan:.016,roule:.988,frein:.93,prise:[.085,.034],saut:.105}};
 const E=ENGINS.velo,CHEZ={lieu:'residentiel',x:-56.8,z:117.1,dir:.06};
 const M={etat:null,n:0,v:0,u:0,roue:0,penche:0,guidon:0,h:0,vh:0,de:null};// etat : null (posé), monte, roule, descend
 let V=null;
 const ici=()=>{const p=P();return p&&(p.velo||=({...CHEZ}))};
 const occupe=()=>M.etat!==null,L=()=>recit.L;
 // Pose du corps : le pédalier commande les pieds ; lancé, on se couche sur le guidon, en danseuse on se lève.
 function mime(){const a=M.u,d=M.danse||0,k=M.etat==='monte'?monde.ease(min(1,M.n/26)):M.etat==='descend'?1-monde.ease(min(1,M.n/18)):1,q=gestes.G.velo(a/TAU*.9),r=gestes.G.attente(0);q[1]+=.13*d;q[0]+=.1*d;q[2]+=.12*d+.1*min(1,M.v/.3);q[8]-=.05-.12*M.guidon;q[11]+=.05-.12*M.guidon;return k>=1?q:q.map((v,i)=>r[i]+(v-r[i])*k)}
 function monter(){const h=recit.hero,q=ici();if(occupe()||q.lieu!==L().id)return;Object.assign(M,{etat:'monte',n:0,v:0,h:0,vh:0,penche:0,guidon:0,de:[h.x,h.z],a:[q.x,q.z,q.dir]});h.roule=true;h.mime=mime;h.elan=0;sound('hist',0,.35,'elan')}
 // Le bouton du vélo : dessus, on descend ; sinon il vient sous le joueur, d'où qu'il soit. Resté à portée de main, il ne bouge pas.
 // Ni à l'intérieur, ni pendant une course à pied ou une filature : elles se gagnent avec les jambes.
 const possible=()=>!!L().def.vaste&&!jeux.actif;
 function appeler(){
  if(occupe()){poser();return}if(!possible())return;const h=recit.hero,q=ici();guidage.apprendre('appel');
  if(q.lieu!==L().id||hypot(q.x-h.x,q.z-h.z)>1.7){Object.assign(q,{lieu:L().id,x:h.x,z:h.z,dir:h.dir});M.surgit=true;monde.poussiere(hikari.matiere(L(),h.x,h.z,h.y),h.x,h.y,h.z,h.dir+PI,6,.9);sound('hist',0,.4,'spark');vibrate(0,12,70)}
  monter()}
 // Le laisser là : à sa droite, sur sa béquille. Vite : une scène commence, une porte s'ouvre.
 function poser(vite){
  if(!occupe())return;const h=recit.hero,q=ici();if(M.etat!=='roule'&&!vite)return;guidage.apprendre('velo');
  // Lancé, il freine d'abord ; il pose le pied une fois presque arrêté.
  if(!vite&&M.v>.07){M.stop=true;return}M.stop=false;
  Object.assign(q,{lieu:L().id,x:h.x,z:h.z,dir:h.dir});const o={x:h.x+sin(h.dir)*.75,z:h.z+cos(h.dir)*.75};L().slide(o,.3,h.x,h.z);
  if(vite){Object.assign(M,{etat:null,v:0,h:0,stop:false});h.haut=0;libere(h);h.x=o.x;h.z=o.z}else Object.assign(M,{etat:'descend',n:0,v:0,h:0,de:[h.x,h.z],a:[o.x,o.z]});story.garder()}
 const libere=h=>{h.roule=false;h.mime=null;h.elan=0;h.net=false};
 // Un pas à vélo, à la place de la marche. Rend vrai quand c'est lui qui conduit.
 function rouler(u,X,Y,m,w){
  if(!occupe())return false;const h=recit.hero,l=L(),px=h.x,pz=h.z;h.driven=true;
  if(M.etat==='monte'||M.etat==='descend'){
   const k=monde.ease(min(1,++M.n/(M.etat==='monte'?26:18)));h.x=M.de[0]+(M.a[0]-M.de[0])*k;h.z=M.de[1]+(M.a[1]-M.de[1])*k;h.haut=.22*sin(PI*k);
   if(M.etat==='monte')h.dir=M.a[2];h.moved=0;h.step(l);
   if(k>=1){h.haut=0;if(M.etat==='monte'){M.etat='roule';h.turn=h.dir}else{M.etat=null;libere(h)}}return true}
  const pousse=m>.15&&!M.stop&&recit.veil.k<=.5,seul=!recit.suite.length;let vire=0;
  if(pousse){const dx=cos(w)*X-sin(w)*Y,dz=-sin(w)*X-cos(w)*Y,a=atan2(-dz,dx)-h.dir,d=atan2(sin(a),cos(a)),lance=min(1,M.v/E.pointe),pr=E.prise[0]+(E.prise[1]-E.prise[0])*lance;
   // Pousser à l'opposé, c'est freiner ; presque arrêté, on repart de l'autre côté.
   if(abs(d)>2.3&&M.v>.05){M.v*=E.frein;if(M.v>.12&&recit.P.temps%4===0)monde.poussiere(hikari.matiere(l,h.x,h.z,h.y),h.x,h.y,h.z,h.turn,3,.7)}
   else{vire=max(-pr,min(pr,d*.16));h.dir+=vire;const top=(seul?u.sprint?E.danseuse:E.pointe:E.amis)*min(1,m/.8)*(u.auto?.9:1)*(1-.45*min(1,abs(d)/1.4));M.v+=max(-.006,min(E.elan*(1-.55*M.v/E.pointe)*(u.sprint?1.35:1)*.5,top-M.v))}}
  else M.v*=E.roule;
  if(u?.guard||M.stop)M.v*=E.frein;if(M.stop&&M.v<=.07){poser();return true}if(M.v<.004)M.v=0;
  M.danse=(M.danse||0)+((u?.sprint&&pousse&&seul?1:0)-(M.danse||0))*.08;
  // Un petit saut, pour rien, pour les trottoirs et pour le plaisir.
  if(u?.jump&&!M.tenu&&!M.h){M.vh=E.saut;M.h=.001;sound('hist',0,.25,'elan')}M.tenu=!!u?.jump;
  if(M.h>0){M.h+=M.vh;M.vh-=.0065;if(M.h<=0){M.h=0;monde.poussiere(hikari.matiere(l,h.x,h.z,h.y),h.x,h.y,h.z,h.turn,4,.8);sound('foulee',0,1,hikari.matiere(l,h.x,h.z,h.y))}}h.haut=M.h;
  if(M.v){
   h.x+=cos(h.dir)*M.v;h.z-=sin(h.dir)*M.v;
   for(const g of recit.gens)if(g.visible&&!g.suit&&!g.passe){const a=h.x-g.x,b=h.z-g.z,d=hypot(a,b);if(d<.8&&abs(g.y-h.y)<1){h.x=g.x+a/(d||1)*.8;h.z=g.z+b/(d||1)*.8}}
   l.slide(h,.42,px,pz);const g=l.ground(h.x,h.z,h.y+.3);if(g>h.y+.8||g<h.y-1.1){h.x=px;h.z=pz}
   const fait=hypot(h.x-px,h.z-pz);
   // Un mur de face arrête net ; un mur longé freine à peine.
   if(fait<M.v*.72){if(M.v>.13&&fait<M.v*.3){sound('hist',0,.35,'choc');vibrate(0,90,120)}M.v=max(fait,M.v*.5)}}
  h.moved=hypot(h.x-px,h.z-pz);M.roue+=h.moved/.36;if(pousse)M.u+=h.moved*1.55;
  M.penche+=(max(-.5,min(.5,vire*M.v*62))-M.penche)*.12;M.guidon+=(max(-.6,min(.6,vire*9))-M.guidon)*.2;h.step(l);h.turn=h.dir;Object.assign(ici(),{lieu:l.id,x:h.x,z:h.z,dir:h.dir});return true}
 // Passage d'un quartier à l'autre : la scène avance le corps toute seule, les roues suivent.
 function suivre(){const h=recit.hero;if(M.etat==='roule'&&recit.scene){M.roue+=h.moved/.36;M.u+=h.moved*1.55;M.penche*=.9;M.guidon*=.9}}

 // ── Le modèle, à la mesure de la pose : cadre, guidon qui tourne, roues et pédalier qui tournent, le carton du paquet à livrer sur le porte-bagages.
 function creer(){
  const J=0xffae1a,N=0x1e1c2a,A=0xd8dce4,piece=f=>{const g=new T.Group(),b=new monde.Moule();f(b);b.mesh(g);return g};
  const roue=()=>piece(b=>{for(let i=0;i<14;i++){const a=i/14*TAU,c=(i+1)/14*TAU;b.bar([.36*cos(a),.36*sin(a),0],[.36*cos(c),.36*sin(c),0],.075,N);b.bar([.31*cos(a),.31*sin(a),0],[.31*cos(c),.31*sin(c),0],.03,A)}for(let i=0;i<5;i++){const a=i*PI/5;b.bar([.31*cos(a),.31*sin(a),0],[-.31*cos(a),-.31*sin(a),0],.016,A)}b.cyl(0,0,0,.05,.05,.1,8,N)});
  const root=new T.Group(),corps=new T.Group();root.add(corps);
  corps.add(piece(b=>{for(const [p,q,e] of [[[-.56,.37,0],[-.22,.84,0],.055],[[-.22,.84,0],[.38,.92,0],.075],[[.04,.38,0],[.4,.8,0],.085],[[.04,.38,0],[-.26,.92,0],.075],[[-.56,.37,0],[.04,.38,0],.06]])b.bar(p,q,e,J);b.box(-.27,.93,0,.34,.07,.18,N,{tx:.8});b.bar([-.5,.74,0],[-.86,.74,0],.05,N);b.bar([-.82,.74,0],[-.6,.38,0],.03,N);b.box(-.68,.77,0,.36,.25,.36,0xc89a5c,{tx:1.1,tz:1.1});b.box(-.68,1.02,0,.08,.012,.38,0xf4e2b8);for(let i=0;i<5;i++){const a=.5+i*.5,c=a+.5;b.quad([-.56+.45*cos(a),.37+.45*sin(a),-.06],[-.56+.45*cos(a),.37+.45*sin(a),.06],[-.56+.45*cos(c),.37+.45*sin(c),.06],[-.56+.45*cos(c),.37+.45*sin(c),-.06],J)}b.bar([-.2,.34,.06],[-.36,.02,.28],.035,A)}));
  const av=new T.Group();av.position.set(.38,.9,0);corps.add(av);av.add(piece(b=>{b.bar([.24,-.53,0],[0,0,0],.06,J);b.bar([0,0,0],[.02,.22,0],.05,N);b.bar([.02,.22,-.3],[.02,.22,.3],.045,N);for(const s of [-1,1])b.bar([.02,.22,s*.3],[.12,.23,s*.32],.055,0xe8402a);b.lum(()=>b.box(.12,.02,0,.1,.13,.14,0xfff0b0));b.cyl(.04,.25,-.14,.04,.03,.05,6,0xffd23a)}));
  const r1=roue();r1.position.set(-.56,.37,0);corps.add(r1);const r0=roue();r0.position.set(.24,-.53,0);av.add(r0);
  const ped=piece(b=>{for(const s of [-1,1]){b.bar([0,0,s*.09],[s*.17,0,s*.09],.035,A);b.box(s*.17,-.02,s*.15,.14,.04,.12,N)}b.cyl(0,-.02,.05,.1,.1,.03,10,A)});ped.position.set(.09,.37,0);corps.add(ped);
  root.traverse(o=>{if(o.isMesh)o.castShadow=true});world.add(root);return V={root,corps,av,r0,r1,ped}}
 function dessiner(t){
  const p=P(),l=L();if(!p||!l){if(V)V.root.visible=false;return}suivre();const q=ici(),h=recit.hero,sur=M.etat==='monte'||M.etat==='roule';
  if(!l.def.vaste||!sur&&(q.lieu!==l.id||hypot(q.x-monde.eye.x,q.z-monde.eye.z)>95)||recit.over){if(V)V.root.visible=false;return}
  if(!V)creer();const {root,corps,av,r0,r1,ped}=V;root.visible=true;
  if(M.etat==='roule'){
   const g=(d)=>l.ground(h.x+cos(h.turn)*d,h.z-sin(h.turn)*d,h.y+.5),a=g(.5),b=g(-.5),pente=abs(a-b)<.7?Math.atan2(a-b,1):0;M.pente=(M.pente||0)+(pente-(M.pente||0))*.2;
   root.position.set(h.x,h.y+(h.haut||0),h.z);root.rotation.set(-M.penche,h.turn,M.pente+M.h*.25,'YXZ');h.rig.root.rotation.set(-M.penche,h.turn,M.pente+M.h*.25,'YXZ');corps.rotation.x=0}
  else{const y=l.ground(q.x,q.z,(q.y??h.y)+2),k=M.etat==='monte'?1-min(1,M.n/20):M.etat==='descend'?min(1,M.n/16):1;root.position.set(q.x,y,q.z);root.rotation.set(0,q.dir,0,'YXZ');corps.rotation.x=.13*k}
  // Appelé, il grandit d'un coup sous le joueur.
  if(M.etat!=='monte')M.surgit=false;root.scale.setScalar((recit.hero.size||.85)*(M.surgit?monde.ease(min(1,(M.n+1)/14)):1));
  av.rotation.y=(M.etat==='roule'?M.guidon:.35);r0.rotation.z=r1.rotation.z=-M.roue;ped.rotation.z=-M.u}
 // L'endroit où l'on monte : le vélo lui-même, comme un objet du décor.
 const spot=()=>{const q=P()&&ici();if(!q||occupe()||q.lieu!==L().id||!L().def.vaste)return null;return {x:q.x,z:q.z,r:1.15,y:.9,type:'velo',agir:monter}};
 // On rentre chez soi : quelqu'un a rangé le vélo devant la maison.
 const rentrer=()=>{if(!occupe()&&P())P().velo={...CHEZ}};
 const quitter=()=>{if(occupe())libere(recit.hero);Object.assign(M,{etat:null,v:0,h:0});if(V)V.root.visible=false};
 return {ENGINS,CHEZ,possible,appeler,monter,poser,rouler,dessiner,spot,rentrer,quitter,get etat(){return M.etat},get vitesse(){return M.v},M};
})();
