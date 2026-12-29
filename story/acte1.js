'use strict';
// HISTOIRE, ACTE 1. Le scénario, dans l'ordre où on le vit : ici la première matinée, puis ce qui relie tout ; les chapitres suivants sont dans story/chapitres/. Chaque scène fait avancer P.etape (voir Partie.ETAPES) ; une scène passée change la partie de la même façon qu'une scène vue.
const acte1=(()=>{
 const R=recit,{un}=distribution,{wait,until,fade,cut,glide,say,choix,va,place,joue,tourne,regarde,nommer}=R,{PI,sin,cos,min,max,abs,hypot,floor}=Math,S=-PI/2,N=PI/2,E=0,O=PI;
 const P=()=>R.P,flag=R.flag,etape=e=>{P().etape=e},est=e=>P().etape===e,apres=e=>Partie.apres(P(),e),H=()=>R.hero,moi=()=>({nom:P().nom});
 // Distribution d'une scène : remplace un moment les habitants du lieu. fx : ce que la scène ajoute à l'image.
 let roles=null,fx=null,musiqueDe=null,ambiance=null,balle=null;
 const scene=(...l)=>{roles=l.map(q=>({...q,force:true}));R.peupler();roles=roles.map(({force,...q})=>q)},finScene=()=>{roles=null;fx=null;ambiance=null;R.peupler()};
 // Fin en fondu, quand la caméra de l'exploration est de l'autre côté : sans lui, elle traverserait les personnages.
 const finFondu=function*(apres){yield* fade(1,16);finScene();apres?.();R.rendre();monde.shot=null;yield* fade(0,18)};
 const film=(make)=>{let t0=null;R.decor=t=>{t0??=t;make(t-t0)}};
 const vu=k=>{if(!P().vus.includes(k))P().vus.push(k)};
 const eclair=(c='#fff')=>{R.veil.c=c;R.veil.k=1;R.veil.to=0;R.veil.by=.07};

 // Éditeur de personnage : le voile se lève sur son décor à lui et retombe à la sortie.
 const editer=function*(o){yield* fade(1,14);R.veil.to=0;R.veil.by=.06;yield* R.ouvrir(creation.editeur(P(),o));R.veil.k=R.veil.to=1;story.habiller()};

 // ── 1. PROLOGUE. Le docteur parle au joueur, face à lui.
 function* discours(){
  const v=R.veil;v.k=v.to=1;v.c='#000';ambiance='labo';yield* R.aller('labo',5.6,5.2,N);H().visible=false;while(!montage.preparer())yield;scene({...un('kanda',{x:6.9,z:2.3,dir:N,geste:'tablette',outil:'tablette'})});
  cut([5.2,1.72,6.1],[6.65,1.72,2.3],35);yield* wait(70);yield* fade(0,100);yield* wait(80);
  const K='kanda',dit=(k,geste,humeur,o={})=>say(K,'pro_'+k,{geste,humeur,cam:false,...o}),
   // Un plan du montage dure le temps de ses répliques. Entre deux souvenirs, une coupe franche ; le blanc est réservé au Spark.
   vig=function*(nom,blanc,...l){if(blanc)yield* fade(1,8,'#fff');film(montage.plan(nom));if(blanc)yield* fade(0,14,'#fff');else yield* wait(22);for(const [i,[k,o]] of l.entries()){if(i)montage.etat.phase=i;yield* dit(k,null,null,{regard:false,...o})}};
  tourne(K,H());regarde(K,H());joue(K,'recule','surprise');glide([5.4,1.76,5.9],[6.7,1.74,2.3],34,60);yield* wait(26);
  yield* dit(1,'recule','surprise');yield* dit(2,'nuque','rire');yield* dit(3,'enthousiaste','joie');
  // L'étincelle naît entre ses mains.
  joue(K,'donne','content');let e=0;const h=R.who(K);fx=t=>{e=min(1,e+.02);const x=h.x+.62*cos(h.turn),z=h.z-.62*sin(h.turn);vfx.film(t,(q,s,M)=>{q(M.GLOW,x,1.42,z,1.3*e,1.3*e,1,0);q(M.STAR,x,1.42,z+.05,(.5+.1*sin(t*9))*e,(.5+.1*sin(t*9))*e,7,0,{rot:t});for(let i=0;i<5;i++)q(M.SHARD,x+.3*cos(t*3+i*1.3),1.42+.3*sin(t*2+i*2),z,.06,.09,i,0,{rot:t+i})})};sound('hist',0,.7,'spark');glide([5.9,1.72,5.3],[6.8,1.7,2.3],34,120);yield* wait(60);
  yield* vig('terre',1,[4]);yield* vig('stade',0,[5]);yield* vig('dojo',0,[6]);yield* vig('atelier',0,[7],[8,{lent:true}]);
  yield* vig('rues',1,[9],[10]);yield* vig('spark',1,[11,{lent:true}]);yield* vig('stade',1,[25],[26],[27]);yield* vig('academie',1,[12],[13]);
  yield* fade(1,16,'#fff');R.decor=null;fx=null;cut([5.4,1.78,5.7],[6.7,1.76,2.3],34);joue(K,'pense','calme');yield* fade(0,24,'#fff');yield* wait(44);
  yield* dit(14,'rit','rire');yield* dit(15,'explique','content');
 }
 function* prologue(){
  const K='kanda',dit=(k,geste,humeur,o={})=>say(K,'pro_'+k,{geste,humeur,cam:false,...o});yield* discours();vu('prologue');
  yield* dit(16,'ecoute','content');P().nom=yield* R.ouvrir(creation.prenom(P().nom));
  yield* dit(17,'pense','content');yield* dit(18,'enthousiaste','joie');yield* dit(19,'ecoute','content');
  P().fiche.age=11+(yield* choix(...[11,12,13,14].map(n=>'='+R.txt('ans',{n}))));story.habiller();
  yield* dit(20,'main_visage','content');
  for(let encore=true;encore;){
   yield* editer();
   // Le personnage apparaît devant le docteur.
   const h=H();h.visible=true;place('hero',4.7,2.5,.1);place(K,7.1,2.4,O);regarde('hero',K);regarde(K,'hero');cut([5.7,1.5,7.2],[5.85,1.42,2.4],36);yield* fade(0,16);joue('hero','salut','joie');yield* wait(50);joue('hero','attente','content');
   yield* dit(21,'enthousiaste','joie',{plan:null});encore=(yield* choix('pro_oui','pro_modifier'))===1;joue('hero','attente','content');if(encore)yield* fade(1,10);
  }
  yield* dit(22,'joie','joie');yield* dit(23,'pense','calme');R.shoot(K,H(),'epaule');yield* wait(20);yield* dit(24,'salut','joie');
  yield* fade(1,40);flag('prologue',true);story.garder();finScene();yield* wait(30);
 }

 // ── 2. HIKARI TOWN au lever du soleil : la mer, les commerces, les rues, la maison.
 function* survol(){
  P().heure='aube';H().visible=false;R.veil.k=R.veil.to=1;
  yield* R.aller('plage',20,-20,N);H().visible=false;cut([70,9,-34],[10,7,60],46);nommer('hikari_town',null,250);yield* fade(0,50);glide([34,17,-46],[-10,4,70],46,330);yield* wait(260);yield* fade(1,26);
  yield* R.aller('centre',0,20,N);H().visible=false;cut([16,7,40],[-4,2,-6],46);glide([-12,11,34],[-34,3,-10],46,270);yield* fade(0,24);yield* wait(210);yield* fade(1,24);
  yield* R.aller('residentiel',-30,100,N);H().visible=false;cut([10,15,176],[-3,2,90],46);glide([-34,18,146],[-62,3,104],42,330);yield* fade(0,24);nommer('titre_1','acte_1',250);yield* wait(230);glide([-58,4.4,125],[-62,3.2,104],40,130);yield* wait(110);yield* fade(1,40);H().visible=true;
 }
 // La tête posée au creux de l'oreiller, le reste sous la couette. Rend de quoi montrer (0) ou cacher (1) le corps.
 function aligner(h){
  h.draw(0);h.rig.root.updateMatrixWorld(true);const visage=h.rig.root.getObjectByName('visage'),tete=new Set(),q=new THREE.Vector3().setFromMatrixPosition(visage.matrixWorld),corps=n=>h.rig.root.traverse(o=>{if(!tete.has(o))o.layers.set(n)});
  visage.traverse(o=>tete.add(o));corps(1);h.x+=-3.7-q.x;h.haut+=.862-q.y;h.z+=-3.314-q.z;return corps;
 }
 // Le réveil. Le corps suit une seule courbe (gestes.reveil puis gestes.lever) ; u avance vers but, la scène ne fait que dire jusqu'où.
 function* lever(){
  const h=H(),LIT=[-3.7,-2.6],MAT=.53;yield* R.aller('chambre',-2.2,-1.4,0);const D=R.L,drap=n=>{for(const k of ['dort','leve'])D[k].userData.range=k!==n};
  let u=0,mime=gestes.reveil;drap('dort');place('hero',...LIT,S,{haut:MAT});
  // En pyjama, pieds nus : il s'habille une fois debout.
  if(h.rig){world.remove(h.rig.root);h.rig=null}h.look={...P().fiche,haut:0,bas:2,chaussures:4,accessoire:0,teintes:{haut:'#dfe8f6',accent:'#7f9fd8',bas:'#8fa8d6',chaussures:wardrobe.SKINS[P().fiche.peau]}};
  h.mime=t=>{const v=mime(u).slice(),s=sin(t*1.9);v[2]+=.012*s;v[7]+=.012*s;v[10]+=.012*s;return v};
  // Au lit, seule la tête est dessinée, toujours au même endroit de l'oreiller : aucune carrure ne traverse la couette ni ne sort du cadre.
  const corps=aligner(h);
  // Le geste avance avec la scène, jamais avec l'affichage : une machine lente ne le ralentit pas.
  const va=function*(n,p){while(abs(u-n)>.002&&!R.skip){u+=Math.max(-p,Math.min(p,n-u));yield}};
  const maman=k=>say('maman',k,{cam:false,coul:distribution.gens.maman.coul}),oeil=function*(...l){for(const [v,n] of l){h.oeilMi=v;yield* wait(n)}};
  joue('hero',null,'dort');cut([-2.55,1.95,-2.3],[-3.66,.86,-3.36],27);glide([-2.7,1.8,-2.45],[-3.66,.87,-3.36],24,300);yield* fade(0,70);yield* wait(110);
  // Une voix, en bas. Il se tourne, rentre la tête, puis un œil.
  joue('hero',null,'dort');{const mot=maman('reveil_1'),geste=va(1,.022);for(;!mot.next().done;){geste.next();yield}yield* geste}
  glide([-2.72,1.5,-2.62],[-3.62,.87,-3.32],27,200);yield* wait(26);joue('hero',null,'fatigue');yield* oeil([2,16],[1,22],[2,26],[1,14],[2,8],[1,20]);h.oeilMi=null;yield* wait(22);joue('hero',null,'calme');yield* wait(16);
  yield* EP.cinqMinutes({maman,oeil});yield* maman('reveil_2');
  // Coupe franche : il est déjà assis au bord. Au ras du sol, un pied, puis l'autre.
  const K=h.K||h.size;corps(0);drap('leve');mime=gestes.lever((.63+.13)/K);u=0;place('hero',-2.62,-2.05,0,{haut:0});h.net=true;cut([-1.05,.34,-1.15],[-2.45,.3,-2.02],34);glide([-1.15,.36,-1.05],[-2.42,.34,-2.02],32,150);yield* wait(14);yield* va(1,.045);yield* wait(6);yield* va(1.6,.05);yield* wait(20);
  cut([.35,1.4,-.3],[-2.35,1.02,-2.05],37);glide([.7,1.5,.1],[-2.2,1.26,-2.05],38,120);yield* wait(12);yield* va(3.6,.04);
  const X=h.x+.31*K;h.mime=null;place('hero',X,-2.05,0);h.net=false;joue('hero','etire','dort');yield* wait(95);joue('hero','attente','content');h.dir=S+.5;yield* wait(24);
  yield* maman('reveil_3');joue('hero','hausse','surprise');yield* wait(40);
  yield* fade(1,16);h.mime=h.oeilMi=null;drap('leve');story.habiller();place('hero',-1.9,-1.7,S,{haut:0});joue('hero','attente','content');R.rendre();yield* fade(0,18);
 }
 function* ouverture(){yield* survol();vu('ouverture');yield* lever();etape('maman')}

 // ── 3. MAMAN.
 function* maman(){
  const M='maman';yield* va('hero',[-1.2,-1.9],{});tourne(M,'hero');regarde(M,'hero');joue(M,'enthousiaste','joie');
  yield* say(M,'maman_1',{geste:'hanches',humeur:'content'});yield* say(M,'maman_2',{geste:'joie',humeur:'joie'});yield* say(M,'maman_3',{geste:'enthousiaste',humeur:'rire'});yield* interview();
  const i=yield* choix('maman_a','maman_b','maman_c');flag('reponse_maman',i+1);joue('hero',['joie','timide','pense'][i],['joie','timide','inquiet'][i]);yield* wait(34);
  for(const [k,g,m] of [[['a1','rit','rire'],['a2','montre','content']],[['b1','incline','content'],['b2','ecoute','content']],[['c1','rit','surprise'],['c2','ecoute','content']]][i])yield* say(M,'maman_'+k,{geste:g,humeur:m});
  yield* say(M,'maman_10',{geste:'ecoute',humeur:'content'});yield* say(M,'maman_11',{geste:'hanches',humeur:'content'});const doute=yield* choix('maman_d','maman_e');flag('doute_maman',!!doute);joue('hero',doute?'timide':'hausse',doute?'inquiet':'rire');yield* say(M,doute?'maman_12b':'maman_12a',{geste:doute?'ecoute':'rit',humeur:doute?'doux':'rire'});
  joue('hero','attente','content');yield* say(M,'maman_4',{geste:'explique',humeur:'content'});yield* say(M,'maman_5',{geste:'montre',humeur:'content'});yield* say(M,'maman_6',{geste:'enthousiaste',humeur:'joie'});
  joue('hero','attente','content');yield* sacDeMaman();flag('sac_recu',true);P().objets.dossier=1;sound('upgrade');story.habiller();joue('hero','endosse','content');Partie.lier(P(),M,[10,8,8][i]);yield* wait(50);yield* etoileDuFoyer();yield* say(M,'maman_7',{geste:'salut',humeur:'joie'});etape('sortir');
 }
 // La télévision du petit-déjeuner. L'homme qu'on y voit n'a pas encore de nom pour le joueur ; il aura un portrait le jour même.
 function* interview(){
  if(yield* choix('tele_oui','tele_non')){yield* say('maman','tele_file',{geste:'rit',humeur:'rire'});return}
  const dit=(qui,k,o={})=>say(null,'tele_'+k,{cam:false,nom:'nom_'+qui,coul:qui==='genji'?distribution.gens.genji.coul:'#ffd8a0',...o});yield* va('hero',[-3.6,-1.7],{});H().face(-5,-3.9);regarde('hero',{x:-5,z:-3.9,y:1.3});joue('hero','mange','content');cut([-3.1,1.75,-.4],[-5,1.35,-3.9],34);glide([-3.9,1.6,-1.5],[-5,1.35,-3.9],30,420);
  yield* dit('presentatrice',1);yield* dit('genji',2,{lent:true});joue('hero',null,'surprise');yield* dit('presentatrice',3);yield* dit('genji',4);yield* dit('presentatrice',5);yield* dit('genji',6);joue('hero','rit','rire');yield* dit('presentatrice',7);flag('interview',true);regarde('hero',null);joue('hero','attente','content');yield* va('hero',[-1.2,-1.9],{});tourne('hero','maman');
 }
 // Le sac attendait sur le plan de travail. Elle va le chercher, le porte à deux mains, le tend ; il passe d'une paire de mains à l'autre.
 function* sacDeMaman(){
  const M=R.who('maman'),h=H(),SOL=[3.6,.98,-4.3],v=new THREE.Vector3(),w=new THREE.Vector3(),mains=q=>{const p=q.rig.parts;q.rig.root.updateMatrixWorld(true);v.setFromMatrixPosition(p['main-1'].matrixWorld);w.setFromMatrixPosition(p.main1.matrixWorld);return v.add(w).multiplyScalar(.5).toArray()};
  const objet=new THREE.Group();{const b=new monde.Moule(),c=0x26346a;b.box(0,-.27,0,.44,.52,.22,c,{tx:.86,tz:.8,top:monde.shade(c,1.3)});b.box(0,-.22,.13,.3,.25,.06,monde.shade(c,.8));b.at(0,.06,.13,0,()=>b.etoile(0,0,.02,.12,0xffffff,.03));b.bar([-.1,.24,0],[0,.36,0],.05,monde.shade(c,.7));b.bar([.1,.24,0],[0,.36,0],.05,monde.shade(c,.7));b.mesh(objet)}objet.scale.setScalar(.86);monde.here.root.add(objet);
  let ou='meuble',k=0;const suit=fx;fx=t=>{suit?.(t);const m=ou==='meuble'?SOL:mains(M);k=Math.min(1,k+(ou==='enfant'?.035:0));const e=monde.ease(k),n=ou==='enfant'?mains(h):m;objet.visible=ou!=='dos';objet.position.set(m[0]+(n[0]-m[0])*e,m[1]+(n[1]-m[1])*e,m[2]+(n[2]-m[2])*e);const a=ou==='meuble'?.3:M.turn+PI/2;objet.rotation.y=a};
  try{
   regarde(M.id,{x:3.6,z:-4.3,y:1});R.cut([1.2,2,.9],[3.3,1.05,-3.6],38);R.glide([.6,1.9,.7],[2.7,1.1,-3.2],38,200);yield* va(M.id,[3.6,-3.55],{pace:.052,dir:N});joue(M.id,'prend','content');yield* wait(30);ou='maman';joue(M.id,'porte_sac');M.arret=null;yield* wait(22);
   const x=h.x+1.02,z=h.z;regarde(M.id,'hero');M.charge=true;yield* va(M.id,[x,z],{pace:.05,wait:false});yield* wait(20);R.shoot(M.id,h,'deux');while(M.path&&!R.skip)yield;M.charge=false;tourne(M.id,'hero');tourne('hero',M.id);joue(M.id,'donne','content');yield* wait(20);joue('hero','recoit','surprise');yield* wait(26);
   ou='enfant';k=0;yield* wait(34);joue('hero',null,'content');joue(M.id,'attente','content');yield* wait(34);ou='dos';
  }finally{objet.removeFromParent();fx=suit}
 }
 // Son étoile, qu'elle accroche elle-même dans son dos ; puis de quoi tenir la journée. Il ne voit rien : nous, si.
 function* etoileDuFoyer(){
  const M=R.who('maman'),h=H();for(const k of ['pomme','onigiri','repas'])if(!P().objets[k])Regles.donner(P(),k);if(!Regles.obtenir(P(),'foyer'))return;
  const a=h.dir,c1=cos(a),s1=-sin(a),K=h.K||.82;joue('hero','attente','content');regarde('hero',null);h.dir=a;yield* va(M.id,[[h.x+1.1*s1-.3*c1,h.z-1.1*c1-.3*s1],[h.x-1.02*c1,h.z-1.02*s1]],{pace:.05});M.dir=a;regarde(M.id,{x:h.x,z:h.z,y:h.y+1.2});
  cut([h.x-.9*c1+3.3*s1,h.y+1.7,h.z-.9*s1-3.3*c1],[h.x-.5*c1,h.y+1.35,h.z-.5*s1],33);joue(M.id,'ajuste','content');joue('hero',null,'surprise');yield* wait(58);
  Regles.equiper(P(),'foyer');sac.accrocher(h);sound('upgrade');cut([h.x-1.7*c1+1.1*s1,h.y+1.6*K,h.z-1.7*s1-1.1*c1],[h.x-.2*c1,h.y+1.35*K,h.z-.2*s1],27);M.visible=false;for(let i=0;i<30&&!R.skip;i++){const o=h.broches?.children[0];if(o)o.scale.setScalar(.105*(1+.9*sin(i/30*PI)*(1-i/30)));yield}joue(M.id,'attente','joie');joue('hero',null,'joie');
  M.visible=false;if(!R.skip)yield* R.ouvrir(sac.decouvrir('foyer'));M.visible=true;
  yield* va(M.id,[[h.x-.3*c1+1.1*s1,h.z-.3*s1-1.1*c1],[h.x+1.1*c1,h.z+1.1*s1]],{pace:.05});tourne(M.id,'hero');regarde(M.id,'hero');regarde('hero',M.id);R.shoot(M.id,h,'deux');joue(M.id,'donne','content');yield* wait(26);joue(M.id,'attente','joie');yield* sac.lever('repas',70);
 }
 // Premier pas dehors : la zone se dévoile, puis le regard glisse jusqu'au dôme du laboratoire.
 function* dehors(s){
  yield* fade(1,14);const [id,x,z,dir]=s.vers;yield* R.aller(id,x,z,dir??S);if(!flag('vu_'+id))yield* R.decouvrir(id);
  if(est('sortir')){etape('labo');yield* hikari.arriver('residentiel',-104,-34);cut([-70,5.5,128],[-60,1.6,106],42);glide([-96,11,22],[-104,3,-34],40,150);yield* fade(0,16);yield* R.regarder(170);R.rendre()}else yield* fade(0,18);
 }

 // ── 3 bis. LE MATIN DE TOUT LE MONDE. Avant qu'ils aient un nom, le protagoniste croise Kaï, Mei et Ren, chacun occupé à être lui-même.
 const INCONNU={nom:'nom_voix'};
 // Le ballon de Ren file d'un point à l'autre ; but est relu à chaque image, pour finir dans une main qui bouge.
 function* lancerBallon(de,but,n){
  const g=new THREE.Group(),b=new monde.Moule();distribution.balle(b,0xffa03a,.3);b.mesh(g);monde.here.root.add(g);const suit=fx;let k=0;
  fx=t=>{suit?.(t);const e=min(1,k/n),q=but();g.position.set(de[0]+(q[0]-de[0])*e,de[1]+(q[1]-de[1])*e+1.6*sin(e*PI),de[2]+(q[2]-de[2])*e);g.rotation.set(t*9,t*6,0);const {x,y,z}=g.position;vfx.film(t,(q,s,M)=>{q(M.GLOW,x,y,z,1.5,1.5,0,0);for(let i=0;i<3;i++){const f=floor(t*11)+i*7,a=monde.noise(f)*6.3;cine.eclair(q,M,[x,y,z],[x+.8*cos(a),y+.8*sin(a),z],.03,0,f)}})};
  try{for(;k<n&&!R.skip;k++)yield}finally{g.removeFromParent();fx=suit}
 }
 function* kaiAube(){
  const K='kai',h=H(),main=()=>R.who(K).point('main1').toArray(),dit=(k,geste,humeur,o={})=>say(K,'aube_'+k,{...INCONNU,geste,humeur,...o});
  flag('kai_aube',true);scene(un('kai',{x:-70,z:76,dir:E,geste:'katas',humeur:'decide'}));cut([-66.4,1.5,72.6],[-70,1.35,76],34);glide([-66.8,1.45,73.4],[-70,1.4,76],31,200);va('hero',[-73.4,79],{wait:false}).next();
  yield* dit(1,'katas','decide',{cam:false,regard:false,garde:true});yield* dit(2,'katas','decide',{cam:false,regard:false,garde:true});
  // Il ne tourne pas la tête : la main est déjà là.
  sound('hist',0,.6,'spark');joue(K,'tend','calme');yield* lancerBallon([-58,3,88],main,34);sound('hist',0,.5,'choc');joue(K,'montre_haut','calme');R.who(K).extra=distribution.spark.levite;yield* wait(24);
  yield* say('voix','aube_3',{cam:false,coul:distribution.gens.ren.coul,...INCONNU});yield* dit(4,'levite','calme',{cam:false,regard:false});
  tourne(K,{x:-58,z:88});joue(K,'poings','decide');yield* wait(16);R.who(K).extra=null;sound('hist',0,.7,'spark');yield* lancerBallon(main(),()=>[-52,4,96],26);yield* until(()=>!h.path,200);
  tourne(K,'hero');tourne('hero',K);yield* dit(5,'bras_croises','calme');const i=yield* choix('aube_a','aube_b');yield* dit(i?'6b':'6a','parle','plisse');yield* dit(7,'attente','plisse');
  regarde(K,null);tourne(K,{x:-60,z:76});R.shoot(K,null,'gros');yield* wait(20);yield* dit(8,'katas','decide',{cam:false,regard:false,garde:true});yield* finFondu();
 }
 // En sortant du laboratoire : quelqu'un regarde les mains du protagoniste, et note.
 function* meiCarnet(){
  const h=H(),M='mei';place('hero',-104,-20.5,S);scene(un('mei',{x:-99.6,z:-12.4,dir:2,geste:'attente',extra:distribution.spark.carnet}));
  h.teinte=cine.nues[P().style];joue('hero','paumes','content');cut([-102.6,1.7,-16.6],[-104,1.35,-20.5],34);yield* fade(0,16);for(let i=0;i<70&&!R.skip;i++){h.eclat=.42*min(1,i/24);if(i===6)sound('hist',0,.5,'spark');yield}
  joue(M,'tablette','calme');regarde(M,'hero');const y=R.who(M).y;cut([-98,y+1.9,-9.2],[-101.4,y+1,-15.6],36);yield* wait(64);cut([-101.4,y+1.5,-15.4],[-99.6,y+1.12,-12.4],31);yield* say(M,'mei_carnet',{...INCONNU,cam:false,geste:'tablette',humeur:'surprise',garde:true});h.eclat=0;
  joue(M,'attente','content');regarde(M,null);va(M,[-86,-3],{wait:false}).next();yield* wait(34);joue('hero','hausse','surprise');regarde('hero',M);R.shoot('hero',null,'gros');yield* wait(60);finScene();
 }
 // Quelqu'un coupe la route du protagoniste en courant.
 function* renPasse(){
  const h=H(),z=h.z-6;scene(un('ren',{x:h.x-15,z:z-1.5,dir:E}));sound('hist',0,.7,'spark');tourne('hero',{x:h.x-12,z});joue('hero','recule','surprise');cut([h.x+3.4,h.y+1.7,z+5.6],[h.x-3,h.y+1.25,z-.6],42);
  const vole=lancerBallon([h.x-10,h.y+2,z],()=>[h.x+20,h.y+3,z+1],110);va('ren',[h.x+18,z],{run:true,wait:false}).next();const suivre=function*(){for(;;){const x=R.who('ren').x;monde.shot.l.x+=(max(h.x-3,min(h.x+9,x))-monde.shot.l.x)*.12;if(vole.next().done||R.skip)return;yield}};
  const pas=suivre(),parle=say('ren','ren_passe',{...INCONNU,cam:false,regard:false,auto:true,humeur:'surprise'});let a=false,b=false;while(!(a&&b)){a||=pas.next().done;b||=parle.next().done;yield}finScene();
 }
 function* kaiRoute(){
  const h=H(),K='kai',u=.555,w=-.832,a=(d,c)=>[h.x+u*d-w*c,h.z+w*d+u*c];scene(un('kai',{x:a(-13,1.7)[0],z:a(-13,1.7)[1],dir:1}));tourne('hero',{x:h.x+u,z:h.z+w});cut([h.x+u*7.5,h.y+1.8,h.z+w*7.5+1.4],[h.x-u*2,h.y+1.3,h.z-w*2],40);
  yield* va(K,[a(0,1.7),a(4.6,1.2)],{run:true});tourne(K,'hero');tourne('hero',K);yield* say(K,'kai_route_1',{...INCONNU,geste:'attente',humeur:'calme'});joue('hero','recule','surprise');yield* say(K,'kai_route_2',{...INCONNU,geste:'parle',humeur:'calme'});
  flag('kai_route',true);regarde(K,null);va(K,a(26,1),{run:true,wait:false}).next();R.shoot('hero',null,'gros');joue('hero','essouffle','surprise');yield* wait(70);finScene();
 }

 // ── 4. LE LABORATOIRE.
 function* retrouvailles(){
  const K='kanda',h=H();yield* va('hero',[1.8,3.6],{});tourne(K,'hero');joue(K,'salut','surprise');
  yield* say(K,'labo_1',{geste:'salut',humeur:'surprise'});yield* say(K,'labo_2',{geste:'enthousiaste',humeur:'joie'});yield* say(K,'labo_3',{geste:'nuque',humeur:'rire'});joue(K,'rit','rire');joue('hero','nuque','rire');yield* wait(50);
  yield* say(K,'labo_4',{geste:'ecoute',humeur:'content'});
  yield* va(K,[2.6,.2],{wait:false});yield* wait(20);cut([4.4,2.1,5],[0,1.7,-1.4],42);glide([-3.6,2.3,4.6],[0,1.6,-1.4],40,260);yield* say(K,'labo_5',{cam:false,geste:'montre',humeur:'content',regard:false});yield* say(K,'labo_6',{cam:false,geste:'explique',humeur:'joie',regard:false});
  tourne(K,'hero');yield* say(K,'labo_7',{geste:'hausse',humeur:'content'});yield* say(K,'labo_8',{geste:'montre',humeur:'joie'});etape('choix');
 }
 // Le test, à travers les yeux du protagoniste.
 function* test(){
  const h=H(),K='kanda',E1=cine.E,face=-.24;cine.dalle.mode='veille';yield* va('hero',[-.3,-.35],{});yield* va(K,[1.55,-.4],{wait:false,dir:O+face});yield* wait(24); // tous deux devant l'anneau, jamais dedans
  // Les yeux du protagoniste : posés dans sa tête, tournés comme lui, un peu plus haut ou plus bas. Ses mains et ses manches restent dans le champ.
  const oeil=(d,y,o=0)=>{const a=face+o,x=h.x+.12*cos(face),z=h.z-.12*sin(face),Y=h.y+2.06*h.size;return [[x,Y,z],[x+d*cos(a),Y+y,z-d*sin(a)],62]};
  cut([-3.4,2.1,4],[-.2,1.4,-1],40);h.turn=h.dir=face;joue('hero','attente','timide');yield* until(()=>!R.who(K).path,300);regarde(K,'hero');h.lx=h.lz=null;
  glide([-2.4,1.9,.8],[.8,1.5,-1.4],46,70);yield* wait(66);glide(...oeil(2,-.2),50);yield* wait(48);h.sansTete=true;joue('hero','paumes','calme');yield* wait(8);glide(...oeil(1,-.62),44);yield* wait(80);
  // Le docteur approche son appareil du visage.
  glide(...oeil(2,.16),40);yield* wait(24);yield* va(K,[h.x+1.3*cos(face),h.z-1.3*sin(face)],{pace:.035});tourne(K,'hero');regarde(K,'hero');joue(K,'ajuste','calme');yield* wait(74);sound('menu');yield* wait(30);
  // Lumières basses, vitre holographique.
  ambiance='veille';sound('fizzle');let v=0;const vx=h.x+.95*cos(face),vz=h.z-.95*sin(face),vy=h.y+2*h.size;fx=t=>{v=min(1,v+.03);cine.ecran(t);vfx.film(t,(q,s,M)=>{q(M.CIRCLE,vx,vy,vz,1.05*v,1.05*v,7,(t*.2)%1,{alpha:.5});q(M.RING,vx,vy,vz,.8*v,.8*v,1,.25,{alpha:.45});for(let i=0;i<7;i++)q(M.STREAK,vx-.36*sin(face)*(i-3)*.4,vy+.36*sin(t*1.3+i),vz-.36*cos(face)*(i-3)*.4,.2,.012,7,.2,{seed:i,alpha:.7*v})})};
  joue('hero','attente');yield* va(K,[h.x+2.5*cos(face-.28),h.z-2.5*sin(face-.28)],{pace:.04});tourne(K,'hero');glide(...oeil(2,.02),60);yield* wait(34);for(const [k,g] of [[1,'explique'],[2,'incline']])yield* say(K,'test_'+k,{cam:false,geste:g,humeur:'content'});
  yield* fade(1,46);yield* say(K,'test_3',{cam:false,lent:true});yield* wait(40);
  // Dans sa tête.
  Object.assign(E1,{n:0,etincelle:0,ronde:0,tous:0,mele:0,serre:0});musiqueDe='';let pouls=66;const bat=()=>{E1.n++;if(E1.n%pouls===0)cine.battre()};
  for(let i=0;i<150&&!R.skip;i++){bat();yield}
  R.decor=t=>cine.mental(t);yield* fade(0,30);
  const vers=function*(k,to,n){const a=E1[k];for(let i=1;i<=n&&!R.skip;i++){E1[k]=a+(to-a)*monde.ease(i/n);bat();yield}E1[k]=to};
  yield* vers('etincelle',1,110);yield* vers('ronde',1,300);for(let i=0;i<70&&!R.skip;i++){bat();yield}
  pouls=46;yield* vers('tous',.5,130);pouls=32;yield* vers('tous',1,110);yield* vers('mele',.6,100);
  // Le laboratoire s'affole : les vrais écrans de la machine, une seconde à peine, dans le dos du docteur.
  sound('fizzle');eclair();cine.dalle.mode='fou';h.visible=false;place(K,1.9,1.2,O);joue(K,'recule','surprise');const base=fx;fx=t=>{cine.ecran(t);R.clignote=floor(t*17)%3===0;ambiance=R.clignote?'labo':'veille';vfx.film(t,(q,s,M)=>{for(let i=0;i<7;i++){const f=floor(t*13)+i*5,a=monde.noise(f)*6.3;cine.eclair(q,M,[0,1.9,-1.2],[2.6*cos(a),1.9+2*sin(a),-1.2],.05,i,f)}q(M.GLOW,0,1.9,-1.2,4,4,1,0)})};
  R.decor=null;cut([3.4,2.3,3.8],[-.4,2,-5],44,.05);R.flou=.12;yield* wait(46);R.flou=0;yield* EP.machine(fx);R.flou=.12;cine.dalle.mode='multiple';cut([.6,2.2,-4.6],[0,2.18,-8.7],40,-.03);yield* wait(48);cine.dalle.mode='inconnu';glide([.2,2.2,-5.6],[0,2.18,-8.7],36,40);yield* wait(48);
  R.flou=0;R.decor=t=>cine.mental(t);eclair();pouls=20;yield* vers('mele',1,50);yield* vers('serre',1,56);sound('hist',0,1,'choc');yield* fade(1,3,'#fff');cine.dalle.mode='eteint';R.decor=null;yield* wait(30);
  // Silence. Noir. Puis le laboratoire revient.
  fx=t=>cine.ecran(t);ambiance='veille';h.visible=true;h.sansTete=true;joue('hero','paumes','surprise');cut(...oeil(1,-.5));place(K,h.x+2.1*cos(face+.1),h.z-2.1*sin(face+.1),O+face);regarde(K,{x:2.5,z:-.9});joue(K,'attente','surprise');yield* fade(1,1,'#000');yield* wait(100);yield* fade(0,90,'#000');glide(...oeil(2,-.1),80);yield* wait(60);ambiance=null;sound('menu');yield* wait(20);
  joue(K,'tape','surprise');yield* wait(40);sound('menu');
  yield* say(K,'apres_1',{cam:false,geste:'tape',humeur:'surprise',regard:false});yield* say(K,'apres_2',{cam:false,geste:'nuque',humeur:'surprise',regard:false});yield* EP.apresMachine(n=>say(K,'mach_'+n,{cam:false,geste:n>3&&n<7?'enthousiaste':'hausse',humeur:n>3&&n<7?'joie':'rire'}));yield* say(K,'apres_3',{cam:false,geste:'pense',humeur:'inquiet',regard:false});
  glide(...oeil(2,-.42,-.3),70);yield* va(K,[2.3,.5],{pace:.05});tourne(K,{x:3,z:-1.4});joue(K,'genou','calme');yield* wait(50);yield* say(K,'apres_4',{cam:false,geste:'genou',humeur:'calme',regard:false});yield* say(K,'apres_5',{cam:false,geste:'nuque',humeur:'rire',regard:false});
  joue(K,'attente');yield* va(K,[h.x+1.9*cos(face),h.z-1.9*sin(face)],{pace:.05});tourne(K,'hero');regarde(K,'hero');glide(...oeil(2,-.08),50);yield* say(K,'apres_6',{cam:false,geste:'hausse',humeur:'content'});yield* say(K,'apres_7',{cam:false,geste:'ecoute',humeur:'content'});
 }
 function* laboTest(){
  yield* test();vu('test');musiqueDe=null;flag('indice_test',true);
  // Il choisit : les neuf passions reviennent autour de lui.
  yield* fade(1,20,'#fff');const pan=cine.choisir(P().fiche,P().style??0);R.decor=pan.decor;R.veil.to=0;R.veil.by=.05;const n=yield* R.ouvrir(pan);P().style=n;P().speciaux=[n,n,n,n];flag('discipline_choisie',true);
  yield* fade(1,8,'#fff');R.decor=null;fx=t=>cine.ecran(t);cine.dalle.mode='veille';const h=H(),K='kanda',sport=tr(fighters[n].sport);h.sansTete=false;h.visible=true;place('hero',0,1.3,S);place(K,1.5,2.6,O);tourne(K,'hero');tourne('hero',K);h.turn=h.dir;regarde('hero',K);joue('hero','poings','decide');h.teinte=cine.nues[n];h.eclat=.5;R.shoot('hero',K,'gros');yield* fade(0,24,'#fff');
  for(let i=0;i<40&&!R.skip;i++){h.eclat=.5*(1-i/40);yield}h.eclat=0;joue('hero','attente','content');const D={mots:{sport}};
  yield* say(K,'choix_1',{...D,geste:'recule',humeur:'surprise'});yield* say(K,'choix_2',{geste:'pense',humeur:'joie'});yield* say(K,'choix_3',{geste:'tablette',humeur:'content'});yield* say(K,'choix_4',{geste:'joie',humeur:'joie'});yield* say(K,'choix_5',{geste:'enthousiaste',humeur:'joie'});
  yield* va(K,[h.x+1.25*cos(h.dir),h.z-1.25*sin(h.dir)],{pace:.05});tourne(K,'hero');joue(K,'donne','content');joue('hero','tend','content');yield* wait(30);P().objets.carte=1;sound('upgrade');yield* carteSpark();etape('tuto');
  yield* say(K,'tuto_1',{geste:'enthousiaste',humeur:'joie'});yield* entrainement();
 }
 // La carte d'identification : le personnage lui-même, son prénom, sa discipline.
 function* carteSpark(){
  let age=0;const h=H(),pan={nav(c){if(age>40&&(c==='ok'||c==='back'))pan.close()},step(){if(++age>260)pan.close()},draw(t){
   const p=P(),k=settle(age/22),col=cine.nues[p.style];cine.debut();cine.fond('#0d2a3a','#1a5a6a',col+'60',800,450,700);const w=[h.x,h.z,h.y,h.dir,h.turn,h.geste,h.lx,h.haut];Object.assign(h,{x:-1.02,z:0,y:0,dir:S,turn:S,geste:'hanches',humeur:'joie',lx:null,haut:0,moved:0});h.draw(t);[h.x,h.z,h.y,h.dir,h.turn,h.geste,h.lx,h.haut]=w;h.net=true;
   cine.plateau('carte',root=>({g:cine.bloc(root,b=>{b.box(0,-.3,-.6,5.2,3,.12,0xfdf6e6);b.box(-1.02,-.1,-.52,1.9,2.6,.04,0x3aa8c8);b.box(0,2.45,-.52,5.2,.25,.04,0xf08a2a)})}));cine.vue([.1,1.25,5.2+1.2*(1-k)],[0,1.18,0],36,.02*(1-k));cine.fin('labo');
   c=ctx;c.globalAlpha=clamp((age-14)/16,0,1);menus.mot(R.txt('carte'),800,262,25,'#5a6a7a');menus.mot(p.nom,800,328,70,'#1a2036','left',400);menus.mot(tr(fighters[p.style].sport),800,404,42,'#1a2036','left',400);menus.mot(R.txt('ans',{n:p.fiche.age}),800,460,30,'#5a6a7a');star(1140,560,44,col,t*.6);menus.mot('SPARK 0417-'+String(p.style+1).padStart(2,'0'),800,566,26,'#8a96a4');c.globalAlpha=1;zones.push({x:0,y:0,w:1600,h:900,cmd:'ok'})}};
  yield* R.ouvrir(pan);
 }

 // ── 5. PREMIER COMBAT.
 function* entrainement(){
  const K='kanda',n=P().style,i=yield* choix('tuto_oui','tuto_direct','tuto_non');let r=null;
  if(i<2){
   yield* fade(1,16);yield* R.aller('essai',-2.6,-7,E);scene({...un('kanda',{x:-5.4,z:-3.4,dir:.6,geste:'tablette',outil:'tablette'})},{id:'holo',look:combat.HOLO,x:1.6,z:-7,dir:O,geste:'garde',eclat:.3,teinte:'#7affff'});cut([-.4,1.7,-1.6],[-.6,1.1,-7],40);yield* fade(0,18);const h=R.who('holo');h.haut=0;sound('hist',0,.6,'spark');yield* wait(30);
   if(!i){yield* say(K,'tuto_2',{geste:'montre',humeur:'content'});r=yield* combat.duel({qui:'holo',look:combat.HOLO,nom:'story.nom_holo',style:n,arene:'essai',tuto:true,sansGain:true})}
   yield* say(K,'tuto_3',{geste:'enthousiaste',humeur:'joie'});r=yield* combat.duel({qui:'holo',look:combat.HOLO,nom:'story.nom_holo',style:n,arene:'essai',niveau:0,vies:1,minutes:2,xp:70,jetons:2});joue('holo','incline');
   yield* fade(1,16);finScene();yield* R.aller('labo',5.6,-6.6,O);yield* fade(0,18);
  }
  scene({...un('kanda',{x:3.4,z:-5.2,dir:0,geste:'attente',outil:'tablette'})});tourne(K,'hero');tourne('hero',K);
  yield* say(K,i===2?'tuto_4c':'tuto_4',{geste:'joie',humeur:'joie'});if(i<2)yield* say(K,'tuto_5',{geste:'pense',humeur:'content'});joue(K,'tablette','surprise');yield* wait(70);joue(K,'tablette','calme');
  yield* say(K,'tuto_6',{geste:'rit',humeur:'rire'});yield* say(K,'tuto_7',{geste:'montre',humeur:'content'});yield* say(K,'tuto_8',{geste:'enthousiaste',humeur:'joie'});
  Partie.lier(P(),K,10);yield* sac.recevoir('kanda');yield* say(K,'guide_1',{geste:'donne',humeur:'joie'});joue('hero','recoit','surprise');flag('guide_recu',true);yield* wait(30);yield* say(K,'guide_2',{geste:'nuque',humeur:'rire'});finScene();P().heure='matin';etape('route');
 }
 // Resté seul, le docteur relit la machine.
 function* seul(){
  const h=H();yield* fade(1,20);yield* R.aller('labo',7,6.8,S);h.visible=false;scene({...un('kanda',{x:0,z:-4.5,dir:N,geste:'tablette',outil:'tablette',humeur:'content'})});cine.dalle.mode='veille';fx=t=>cine.ecran(t);musiqueDe='';
  cut([2.6,1.9,1.4],[0,1.7,-6],40);yield* fade(0,30);yield* va('kanda',[0,-6.2],{pace:.04});joue('kanda','ecoute','content');yield* wait(40);cine.dalle.mode='signatures';sound('menu');yield* wait(40);
  cut([.3,2.2,-8.9],[0,2.02,-6.2],30);glide([.1,2.18,-8.3],[0,2.08,-6.2],26,170);joue('kanda','attente','surprise');yield* wait(56);joue('kanda',null,'inquiet');yield* wait(30);yield* say('kanda','seul',{cam:false,lent:true,humeur:'inquiet',regard:false,auto:true});yield* fade(1,9);h.visible=true;cine.dalle.mode='veille';finScene();musiqueDe=null;
 }

 // ── 6. ROUTE 01, puis le parc : le ballon de Ren.
 const BONDS=[[-3,134],[-60,112],[44,130],[40,34],[-13,16]],OUTILS={scene,finScene,finFondu,flag,H,P,etape,est,apres,balle:()=>balle,fx:f=>{fx=f},ambiance:v=>{ambiance=v},musique:m=>{musiqueDe=m},escorte:()=>escorte(),temoin:id=>temoin(id),nuitee:(...a)=>nuitee(...a),pense:(...a)=>pense(...a),zone:(...a)=>zone(...a),EP:()=>EP},EP=epreuves(OUTILS);
 function* renArrive(){
  const h=H();P().objets.dossier=1;scene(un('ren',{x:6,z:128,dir:S,geste:'essouffle'}));balle={i:0,t:0};cut([-3,2.2,152],[2,1.2,130],40);
  yield* va('ren',[[0,133]],{run:true});bond(1);yield* say('ren','ren_0',{cam:false,geste:'enthousiaste',humeur:'surprise',regard:false});yield* va('ren',[[-3,130],[3,141]],{run:true});tourne('ren','hero');joue('ren','essouffle','surprise');yield* wait(30);
  yield* say('ren','ren_1',{geste:'essouffle',humeur:'surprise'});yield* say('ren','ren_2',{geste:'montre',humeur:'inquiet'});yield* voirBalle();etape('ren');roles=null;R.peupler();
 }
 const bond=i=>{const [x,z]=BONDS[i],L=R.L;if(balle.x!=null)balle.d=[balle.x,balle.y,balle.z];Object.assign(balle,{i,x,z,y:L.ground(x,z,40)+.9,t:0});sound('hist',0,.7,'spark')};
 const voirBalle=function*(){const {x,y,z}=balle,h=H(),d=hypot(x-h.x,z-h.z)||1,a=(x-h.x)/d,b=(z-h.z)/d;glide([x-a*7,y+3.4,z-b*7+2],[x,y,z],40,44);yield* wait(74);R.rendre()};
 function* renBalle(){
  const i=balle.i;if(i<BONDS.length-1){bond(i+1);joue('hero','recule','surprise');yield* wait(18);if(i===2)yield* say('ren','ren_3',{cam:false,geste:'essouffle',humeur:'rire'});yield* voirBalle();return}
  // Un dernier bond, par-dessus la clôture du stade ; puis, attrapé.
  yield* EP.raccourci();const h=H();balle.pris=true;joue('hero','porte','joie');sound('upgrade');h.teinte=cine.nues[P().style];h.eclat=.4;yield* wait(30);h.eclat=0;scene(un('ren',{x:h.x+7,z:h.z+3,dir:O,geste:'essouffle'}));yield* va('ren',[h.x+1.5,h.z+.5],{run:true});tourne('ren','hero');tourne('hero','ren');
  yield* say('ren','ren_4',{geste:'essouffle',humeur:'joie'});joue('hero','donne','content');balle=null;R.who('ren').extra=distribution.spark.levite;yield* say('ren','ren_5',{geste:'levite',humeur:'timide'});yield* say('ren','ren_6',{geste:'essouffle',humeur:'rire'});
  yield* say('ren','ren_7',{geste:'montre',humeur:'surprise'});const r=yield* choix('ren_a','ren_b');joue('hero',r?'timide':'salut','joie');yield* say('ren',r?'ren_8b':'ren_8a',{geste:'enthousiaste',humeur:'joie'});yield* say('ren','ren_9',{geste:'joie',humeur:'rire'});yield* say('ren','ren_10',{geste:'pense',humeur:'decide'});const reve=yield* choix('ren_c','ren_d');flag('reve_ren',reve+1);if(reve)joue('hero','rit','rire');yield* say('ren',reve?'ren_11b':'ren_11a',{geste:reve?'rit':'timide',humeur:reve?'rire':'surprise'});yield* say('ren','ren_12',{geste:'nuque',humeur:'timide'});
  R.who('ren').extra=null;Partie.lier(P(),'ren',18);flag('ren_rencontre',true);etape('mei');finScene();yield* combat.gains({xp:40,jetons:2},true);yield* sac.recevoir('ren');escorte();
 }
 // Une balle qui disparaît pour reparaître ailleurs.
 function dessinerBalle(t){
  if(!balle||balle.pris||R.L?.id!=='parc'||balle.x==null)return;balle.t++;const L=R.L;if(!balle.o){const g=new THREE.Group(),b=new monde.Moule();distribution.balle(b,0xffa03a,.34);b.mesh(g);balle.o=g}if(balle.o.parent!==L.root)L.root.add(balle.o);const k=min(1,balle.t/14),y=balle.y+.35*abs(sin(t*4));balle.o.position.set(balle.x,y,balle.z);balle.o.rotation.set(t*3,t*2,0);balle.o.scale.setScalar(k);
  vfx.film(t,(q,s,M)=>{q(M.GLOW,balle.x,y,balle.z,2.6*k,2.6*k,0,0);for(let i=0;i<4;i++){const f=floor(t*11)+i*7,a=monde.noise(f)*6.3;cine.eclair(q,M,[balle.x,y,balle.z],[balle.x+1.1*cos(a),y+1.1*sin(a),balle.z],.03,0,f)}if(balle.t<26)q(M.BURST,balle.x,y,balle.z,4.4,4.4,0,balle.t/26);if(balle.d&&balle.t<26)q(M.BURST,...balle.d,4.4,4.4,0,balle.t/26)});
 }
 const cacherBalle=()=>{if(balle?.o)balle.o.visible=!balle.pris};

 // ── 7. MEI. Ren veut voir ; le Spark répond, et quelqu'un a l'œil.
 function* mei(){
  const h=H(),col=cine.nues[P().style],R1='ren',M='mei';R.suivreMoi();const x=0,z=-36;scene(un('ren',{x:R.who('ren').x,z:R.who('ren').z,dir:N}),un('mei',{x:-13,z:-44,dir:E,geste:'bras_croises'}));
  yield* va('hero',[x-1.4,z],{wait:false});yield* va(R1,[x+1.8,z+.2],{});yield* until(()=>!h.path,200);tourne(R1,'hero');tourne('hero',R1);yield* say(R1,'mei_1',{geste:'enthousiaste',humeur:'joie'});yield* say(R1,'mei_2',{geste:'garde',humeur:'decide'});
  if(!(yield* choix('mei_oui','mei_non'))){const r=yield* combat.duel({qui:R1,look:distribution.gens.ren.look,nom:'story.nom_ren',style:0,arene:'parc',niveau:.7,vies:2,xp:60,jetons:3,recit:true});flag('duel_ren',r.gagne?2:1);yield* say(R1,r.gagne?'mei_3a':'mei_3b',{geste:r.gagne?'nuque':'joie',humeur:'rire'})}else yield* say(R1,'mei_3c',{geste:'hausse',humeur:'content'});
  // La garde, le Spark, et une seconde de trop.
  joue('hero','garde','decide');h.teinte=col;R.shoot('hero',null,'gros');for(let i=0;i<110&&!R.skip;i++){const f=i>58&&i<86;h.teinte=f?cine.nues[floor(i/4)%9]:col;h.eclat=f?.62:.42*min(1,i/20);if(i===58)sound('hist',0,.6,'spark');yield}h.eclat=0;h.teinte=col;joue('hero','attente','surprise');
  cut([-11.4,1.6,-41.6],[-13,1.42,-44],30);joue(M,'bras_croises','surprise');yield* wait(56);yield* va(M,[[x-3.6,z-1.4]],{});tourne(M,'hero');tourne('hero',M);tourne(R1,M);
  yield* say(M,'mei_4',{geste:'pense',humeur:'calme'});yield* say(M,'mei_5',{geste:'montre',humeur:'calme'});joue('hero','hausse','surprise');yield* say(R1,'mei_6',{geste:'pense',humeur:'surprise',a:M});joue(M,'ecoute','calme');yield* wait(40);yield* say(M,'mei_7',{geste:'incline',humeur:'content'});
  yield* say(R1,'mei_8',{geste:'enthousiaste',humeur:'joie',a:M});yield* say(M,'mei_9',{geste:'hausse',humeur:'content',a:R1});Partie.lier(P(),M,12);flag('mei_rencontree',true);etape('kai');finScene();yield* combat.gains({xp:25,jetons:1},true);yield* sac.recevoir('mei');escorte();
 }

 // ── 8. KAÏ, au pied du pont.
 function* kai(){
  const K='kai',h=H();R.suivreMoi();const [r,m]=['ren','mei'].map(R.who);scene(un('ren',{x:r.x,z:r.z,dir:N}),un('mei',{x:m.x,z:m.z,dir:N}),un('kai',{x:0,z:-57.4,dir:S,geste:'bras_croises'}));
  cut([5,1.4,-46],[0,1.5,-57.4],38);glide([3.4,1.7,-49],[0,1.6,-57.4],34,130);va('ren',[2.4,-49.4],{wait:false}).next();va('mei',[-2.6,-49.6],{wait:false}).next();yield* va('hero',[0,-52.2],{});tourne('hero',K);yield* wait(20);
  yield* say('mei','kai_0a',{geste:'incline',humeur:'calme',a:K,plan:'gros'});yield* say(K,'kai_0b',{geste:'bras_croises',humeur:'plisse',a:'mei',plan:'gros'});tourne('ren','mei');yield* say('ren','kai_0c',{geste:'montre',humeur:'surprise',a:'mei'});yield* say('mei','kai_0d',{geste:'parle',humeur:'calme',a:'ren'});tourne('ren',K);tourne('mei',K);
  yield* say(K,flag('kai_aube')?'kai_1b':'kai_1',{geste:'bras_croises',humeur:'calme'});yield* say(K,'kai_2',{geste:'ecoute',humeur:'calme'});joue('hero','garde','decide');yield* wait(24);yield* say(K,'kai_3',{geste:'hausse',humeur:'calme'});
  yield* say('ren','kai_4',{geste:'montre',humeur:'colere',a:K});yield* say(K,'kai_4b',{geste:'bras_croises',humeur:'decide',a:'ren'});yield* say('ren','kai_4c',{geste:'recule',humeur:'triste',a:K});yield* say(K,'kai_5',{geste:'incline',humeur:'calme',a:'ren'});yield* say(K,'kai_6',{geste:'garde',humeur:'decide',garde:true});yield* EP.defi();
  // La première cloche, juste avant le premier coup. Leur duel attendra le gymnase.
  sound('hist',0,.9,'cloche');cut([4.6,2,-47],[0,1.5,-55],40);yield* wait(34);for(const q of [K,'hero','ren','mei'])regarde(q,{x:0,z:-150,y:14});joue(K,'attente','surprise');joue('hero','attente','surprise');yield* wait(40);yield* say('mei','pont_1',{geste:'montre',humeur:'inquiet',a:'ren'});tourne(K,'hero');yield* say(K,'pont_2',{geste:'bras_croises',humeur:'calme'});yield* say('ren','pont_3',{geste:'main_visage',humeur:'inquiet',a:'mei'});yield* say(K,'pont_4',{geste:'incline',humeur:'decide',plan:'gros'});joue('hero','poings','decide');yield* EP.apresDefi();
  etape('pont');const depart=[h.x,h.z];finScene();escorte();const k=R.who(K);k.driven=true;jeux.lancer('course',{qui:K,chemin:COURSE_PONT,but:[...COURSE_PONT.at(-1),6],fin:arriveePont});return;
 }
 const COURSE_PONT=[[1.5,-66],[1.5,-86],[1,-110],[0,-132],[0,-152]];
 // Au bout de la route : premier ou second, il a couru avec quelqu'un.
 function* arriveePont(res){
  const K='kai',h=H(),g=res==='gagne';flag('course_kai',g?2:1);const k=R.who(K);place(K,h.x+2.2,h.z-1.6,O);tourne(K,'hero');tourne('hero',K);joue(K,g?'essouffle':'bras_croises',g?'surprise':'calme');joue('hero','essouffle',g?'joie':'fatigue');sound('hist',0,.7,'cloche');yield* wait(40);
  yield* say(K,g?'pont_g1':'pont_p1',{geste:g?'essouffle':'bras_croises',humeur:g?'surprise':'calme'});yield* say(K,g?'pont_g2':'pont_p2',{geste:'incline',humeur:'decide'});Partie.lier(P(),K,g?6:4);regarde(K,null);va(K,[k.x,k.z-14],{run:true,wait:false}).next();yield* wait(30);yield* say('ren',g?'pont_5a':'pont_5b',{geste:g?'joie':'essouffle',humeur:'rire'});yield* finFondu(escorte);
 }
 // ── 9. SEICHŌ ACADEMY se révèle.
 function* reveler(){
  const h=H();flag('vu_academie',true);scene(un('ren',{x:2.4,z:184,dir:N}),un('mei',{x:-2.4,z:184.6,dir:N}));place('hero',0,183,N);R.veil.k=R.veil.to=1;for(const [q,x] of [['hero',0],['ren',2.4],['mei',-2.4]])va(q,[x,158],{pace:.05,wait:false}).next();
  cut([0,.9,189],[0,3.4,168],44);glide([0,2.2,181],[0,7,150],46,190);yield* fade(0,40);yield* wait(140);glide([3,26,168],[0,9,30],50,230);yield* wait(90);nommer('zone_academie',null,240);yield* wait(130);
  // Un ballon chargé traverse le champ.
  let u=0;fx=t=>{if((u+=.02)<1)vfx.film(t,(q,s,M)=>{const x=-9+20*u,y=20+4*sin(u*PI),z=150;q(M.ORB,x,y,z,1.4,1.4,0,0);for(let i=0;i<9;i++)q(M.STREAK,x-.8*i,y-.1*i,z,1.6,.3,0,.2,{seed:i,alpha:1-i/9})})};yield* wait(40);
  for(const [a,b,l,m,f] of [[[-92,9,-78],[-104,12,-92],[-122,1,-118],[-122,1,-112],46],[[118,9,96],[130,8,90],[146,.5,66],[146,.5,62],46],[[-112,6,48],[-120,5,42],[-131,4,16],[-130,4,18],44],[[-18,9,-30],[14,12,-40],[0,2,-76],[0,2,-80],46]]){cut(a,l,f);glide(b,m,f,120,{e:k=>k});yield* wait(78)}
  const p=[['hero',0],['ren',1.7],['mei',-1.7]];for(const [q,x] of p){R.who(q).path=null;place(q,x,157.6,N);joue(q,'attente','surprise')}cut([-1.4,1.7,152.6],[.4,1.45,157.6],36);joue('ren','joie','surprise');
  yield* say('ren','acad_1',{cam:false,geste:'joie',humeur:'surprise',regard:false});yield* say('ren','acad_2',{cam:false,geste:'enthousiaste',humeur:'joie'});cut([-3.4,1.6,154.4],[-1.6,1.36,157.6],32);yield* say('mei','acad_3',{cam:false,geste:'montre',humeur:'content',regard:false});yield* fade(1,16);finScene();
 }
 function* arriver(){yield* reveler();vu('academie');etape('academie');escorte();R.rendre();monde.shot=null;monde.suivre(R.L,H(),true)}

 // ── 10. PREMIÈRE JOURNÉE.
 function* rentree(){
  const A='accueil',c=distribution.COACHS[P().style];tourne(A,'hero');yield* say(A,'rentree_1',{geste:'incline',humeur:'content'});yield* say(A,'rentree_2',{geste:'tablette',humeur:'content'});delete P().objets.dossier;yield* say(A,'rentree_3',{geste:'montre',humeur:'content',mots:{coach:tr(fighters[P().style].name),sport:tr(fighters[P().style].sport)}});
  if(R.suite.length){R.suivreMoi();place('hero',2.4,-1.2,O);place('ren',.1,-.7,E);place('mei',0,-2,E);cut([3.5,1.75,.5],[.2,1.32,-1.4],35);yield* say('ren','rentree_4',{cam:false,geste:'salut',humeur:'joie'});yield* say('mei','rentree_5',{cam:false,geste:'incline',humeur:'content'});yield* EP.impression();finScene()}
  P().repos='infirmerie';P().heure='journee';yield* sac.recevoir('seicho');yield* fade(1,16);R.suivreMoi();etape('ceremonie');R.peupler();
  // Le chemin, montré plutôt qu'expliqué : l'amphithéâtre est derrière.
  yield* wait(4);yield* R.aller('academie',0,-30,N);H().visible=false;cut([16,10,-22],[0,1,-62],44);glide([9,6,-34],[0,1,-68],42,130);yield* fade(0,14);yield* wait(120);yield* fade(1,14);yield* R.aller('ecole',2,-1.6,S);H().visible=true;escorte();yield* fade(0,14);
 }
 // De loin, sans se montrer : Kaï a tout vu.
 function* temoin(id){
  const h=H(),c=R.who(id),L=R.L;let p=null;for(let i=0;i<16&&!p;i++){const a=i*PI/8,q=[h.x+10*cos(a),h.z+10*sin(a)];if(hypot(q[0]-c.x,q[1]-c.z)>7&&vie.libre(L,h.x,h.z,...q)&&vie.libre(L,...q,q[0]+6*cos(a),q[1]+6*sin(a)))p=[...q,cos(a),sin(a)]}if(!p)return;
  const [x,z,u,w]=p,k=un('kai',{x,z,geste:'bras_croises'});scene(un(id,{x:c.x,z:c.z,dir:c.dir}),k);const y=R.who('kai').y;tourne('kai','hero');regarde('kai','hero');
  cut([x+u*2.6-w*1.5,y+1.9,z+w*2.6+u*1.5],[h.x,h.y+1.1,h.z],36);yield* wait(80);cut([x-u*2.9-w*1.1,y+1.95,z-w*2.9+u*1.1],[x,y+1.66,z],31);yield* wait(30);joue('kai','bras_croises','plisse');yield* say('kai','lecon_kai',{cam:false,geste:'bras_croises',humeur:'plisse',lent:true});
  regarde('kai',null);va('kai',[x+u*6,z+w*6],{wait:false}).next();yield* wait(56);finScene();
 }
 // Ce qu'on ne dit qu'à table : la fenêtre de Ren, les couleurs de Mei.
 function* confidences(parle){
  yield* parle('ren','cafe_r1','timide');yield* parle('ren','cafe_r2','triste');yield* parle('mei','cafe_r3','calme');yield* parle('ren','cafe_r4','fatigue');const i=yield* choix('cafe_ra','cafe_rb');yield* parle('ren',i?'cafe_r5b':'cafe_r5a',i?'rire':'doux');
  yield* parle('mei','cafe_m1','calme');yield* parle('mei','cafe_m2','bas');yield* parle('ren','cafe_m3','joie');yield* parle('mei','cafe_m4','doux');joue('ren','assis','surprise');yield* wait(40);yield* parle('ren','cafe_m5','joie');yield* parle('mei','cafe_m6','calme');yield* parle('mei','cafe_m7','content');
 }
 // Les plans du banc, pris côté grillage : de l'autre côté, on ne verrait que des dos. a, b : les deux places ; g, d : par terre.
 const auBanc=q=>cut(...({a:[[-1.5,1.55,8.15],[-3.45,1.3,6.7]],b:[[-4.4,1.55,8.15],[-2.45,1.3,6.7]],g:[[-3.5,1.35,8.1],[-5.2,.85,7.4]],d:[[-2.9,1.35,8.1],[-1.1,.85,7.4]]})[q],36);
 // Le toit, à quatre : Kaï sur son banc, face à la ville, et trois personnes qu'il n'a pas invitées.
 function* toitEnsemble(){
  const K='kai',h=H(),duel=flag('course_kai')===2,dit=(id,k,geste,humeur,o={})=>say(id,'toit_'+k,{geste,humeur,...o});
  yield* fade(1,20);yield* R.aller('toit',-4.4,1.4,S);scene(un('kai',{x:-3.4,z:6.72,dir:S,geste:'assis_mange'}),un('ren',{x:-2.4,z:.6,dir:S}),un('mei',{x:-5.8,z:.4,dir:S}));cut([3.4,2.6,1],[-3.6,1,6.4],40);glide([1.6,2.1,2.2],[-3.6,1.1,6.2],38,230);yield* fade(0,18);
  va('mei',[-3,4.2],{wait:false}).next();va('hero',[-4.7,4.3],{wait:false}).next();yield* va('ren',[-1.9,5.3],{});yield* until(()=>!R.who('mei').path&&!h.path,200);tourne('ren',K);cut([-7.1,1.8,7.6],[-3.9,1.2,5.5],42);yield* dit('ren',1,'enthousiaste','joie',{a:K,cam:false});joue(K,'assis','calme');yield* dit(K,2,'assis_parle','calme',{a:'ren',cam:false});joue(K,'assis');
  yield* dit('ren',3,'montre','joie',{a:K,cam:false});yield* dit(K,4,'assis_parle','calme',{a:'ren',cam:false});joue(K,'assis');yield* dit('mei',5,'montre','calme',{a:K});auBanc('a');yield* dit(K,6,'assis','plisse',{a:'mei',cam:false,garde:true});yield* wait(30);
  // Assis, enfin.
  yield* fade(1,12);joue(K,'assis','calme');place('ren',-2.5,6.72,S);joue('ren','assis','content');place('mei',-5.2,7.4,.3);joue('mei','assis_sol','content');place('hero',-1.1,7.4,2.5);joue('hero','assis_sol','content');cut([-6.6,1.5,3.4],[-3,.9,9],42);glide([-5.6,1.8,2.6],[-3,.9,9],42,300);yield* fade(0,12);yield* wait(70);
  const plan=id=>auBanc({kai:'a',ren:'b',mei:'g',hero:'d'}[id]),assis=function*(id,k,humeur){plan(id);yield* dit(id,k,id==='mei'?'assis_sol':'assis_parle',humeur,{cam:false,regard:false});joue(id,id==='mei'?'assis_sol':'assis')};
  regarde('ren',K);regarde('mei',K);regarde('hero',K);regarde(K,'ren');yield* assis('ren',7,'content');yield* assis(K,8,'plisse');yield* assis('ren',9,'content');yield* assis(K,10,'plisse');yield* assis('ren',11,'decide');yield* assis(K,12,'ferme');yield* assis('mei',13,'content');regarde(K,'mei');yield* assis(K,14,'plisse');
  regarde(K,'hero');plan('hero');if(yield* choix('toit_a','toit_b')){yield* assis(K,duel?'15b':'15c','calme');yield* assis('ren','16b','surprise')}else{yield* assis(K,'15a','calme');yield* assis('mei','16a','calme')}
  plan(K);joue(K,'assis_mange','calme');yield* wait(110);yield* assis(K,17,'calme');regarde('ren',K);yield* assis('ren',18,'joie');yield* assis(K,19,'plisse');regarde('mei','ren');regarde('ren','mei');yield* assis('mei',20,'content');cut([-6.2,2.2,2.2],[-3,1.1,9],44);glide([-7.4,3.4,-.6],[-3,1.4,12],44,200);joue('ren','assis','rire');yield* wait(130);
  flag('toit_ensemble',true);for(const id of ['ren','mei',K])Partie.lier(P(),id,4);yield* fade(1,24);finScene();yield* R.aller('ecole',28,-.6,S);yield* fade(0,18);
 }
 // Seul avec lui. Il ne le dira qu'une fois.
 function* kaiConfie(h){
  const K=h.id,h0=H(),dit=(k,humeur,o)=>{auBanc('a');return say(K,'confie_'+k,{cam:false,geste:'assis_parle',humeur,...o})};if(flag('kai_confie')){yield* say(K,'toit_banc',{geste:'assis_parle',humeur:'calme'});return}
  yield* say(K,'confie_1',{geste:'assis_parle',humeur:'calme'});yield* choix('confie_a','confie_b');
  yield* fade(1,12);place('hero',-2.5,6.72,S);joue('hero','assis','calme');joue(K,'assis','bas');regarde(K,null);regarde('hero',K);auBanc('a');yield* fade(0,14);yield* wait(50);yield* dit(2,'bas',{regard:false});
  // La même, toujours minuscule.
  h.geste='assis_paume';sound('hist',0,.35,'spark');let e=0;fx=t=>{e=min(1,e+.03);const {x,y,z}=h.point('main1');vfx.film(t,(q,s,M)=>{q(M.GLOW,x,y+.2,z,.6*e,.6*e,5,0);q(M.STAR,x,y+.2,z,(.15+.03*sin(t*7))*e,(.15+.03*sin(t*7))*e,5,0,{rot:t})})};
  yield* dit(3,'doux',{regard:false,lent:true,geste:'assis_paume'});fx=null;h.geste='assis';regarde(K,'hero');yield* dit(4,'calme');joue(K,'assis');auBanc('b');const i=yield* choix('confie_c','confie_d');yield* dit(i?'5d':'5c',i?'decide':'calme');joue(K,'assis','plisse');yield* wait(40);yield* dit(6,'plisse');flag('kai_confie',true);Partie.lier(P(),K,10);
  joue(K,'assis','calme');cut([-6.2,2.2,2.2],[-3,1.1,9],44);glide([-7,3,.2],[-3,1.3,11],44,170);yield* wait(130);yield* fade(1,16);place('hero',h0.x,4.7,S);regarde(K,null);yield* fade(0,12);
 }
 // La cafétéria : Ren et Mei attendent. Rien ne presse ; c'est le joueur qui décide de rentrer.
 function* cafeteria(){
  // Assis face à face : Ren et Mei d'un côté de la table, le protagoniste de l'autre.
  const deja=flag('cafeteria'),parle=function*(q,k,humeur){cut(...(q==='ren'?[[26.9,1.62,-.9],[28.2,1.22,-3.9]]:[[30.3,1.6,-1],[29,1.22,-3.9]]),34);yield* say(q,k,{cam:false,geste:'assis_parle',humeur});joue(q,'assis')};
  if(!deja){yield* say('ren','cafe_1',{geste:'assis_parle',humeur:'joie'});joue('ren','assis')}yield* fade(1,12);place('hero',28,-2.14,N);joue('hero','assis','content');cut([25.4,1.9,-.4],[28.4,1.05,-3.2],36);glide([25.9,1.8,-.7],[28.4,1.05,-3.2],36,240);yield* fade(0,14);yield* wait(deja?0:40);
  if(!deja){yield* parle('mei','cafe_2','content');yield* parle('ren','cafe_3','rire');yield* confidences(parle);flag('cafeteria',true)}
  if(!flag('toit_ensemble')){yield* parle('ren','cafe_7','joie');if(!(yield* choix('cafe_c','cafe_d'))){yield* parle('ren','cafe_c1','joie');yield* parle('mei','cafe_c2','content');yield* toitEnsemble()}}
  yield* CH[2].cantine();
 }

 // ── 11. LE SOIR.
 function* soir(){
  const r=[['hero',0],['ren',1.7],['mei',-1.7]];R.suivreMoi();scene(un('ren',{x:1.7,z:130,dir:S}),un('mei',{x:-1.7,z:130,dir:S}));for(const [q,x] of r){place(q,x,130,S);va(q,[x,174],{pace:.045,wait:false}).next()}
  // La caméra marche avec eux.
  const suit=(p,l,f)=>{const z=H().z,n=max(1,floor((174-z)/.045));cut([p[0],p[1],z+p[2]],[l[0],l[1],z+l[2]],f);glide([p[0],p[1],174+p[2]],[l[0],l[1],174+l[2]],f,n,{e:k=>k})};
  cut([16,8,156],[0,7,92],46);glide([4,2.6,149],[0,2,132],40,210);yield* fade(0,50);yield* wait(170);
  suit([.7,1.6,5],[0,1.25,0],38);
  yield* say('ren','soir_1',{cam:false,geste:'joie',humeur:'joie'});suit([-3.7,1.55,3],[-.7,1.3,0],35);yield* say('mei','soir_2',{cam:false,geste:'ecoute',humeur:'content',a:'ren'});suit([-3.4,1.5,3.2],[.9,1.4,0],33);joue('ren','pense','surprise');yield* wait(50);yield* say('ren','soir_3',{cam:false,geste:'hausse',humeur:'rire',a:'mei'});joue('hero','rit','rire');joue('mei','rit','rire');yield* wait(40);
  for(const [q] of r)R.who(q).path=null;yield* kaiPortail();yield* finFondu(escorte);
 }
 // Adossé au portail, il attendait. Première fois qu'il prononce ce nom.
 function* kaiPortail(){
  const K='kai',r=[['hero',0,157],['ren',1.7,156.6],['mei',-1.7,156.4]];scene(un('ren',{x:1.7,z:156.6,dir:S}),un('mei',{x:-1.7,z:156.4,dir:S}),un('kai',{x:-3.7,z:162.6,dir:E,geste:'bras_croises',humeur:'calme'}));for(const [q,x,z] of r)place(q,x,z,S);
  cut([2.9,1.75,166.4],[-1.7,1.2,160.4],41);for(const [q,x,z] of r)va(q,[x,z+2.6],{pace:.045,wait:false}).next();yield* wait(50);yield* say(K,'portail_1',{cam:false,geste:'bras_croises',humeur:'calme',lent:true,garde:true});for(const [q] of r){R.who(q).path=null;tourne(q,K)}joue('hero','recule','surprise');joue('ren','recule','surprise');yield* wait(30);
  yield* va(K,[-1.6,161.8],{});tourne(K,'hero');yield* say(K,'portail_2',{geste:'bras_croises',humeur:'calme'});const i=yield* choix('portail_a','portail_b');yield* say(K,i?'portail_3b':'portail_3a',{geste:i?'hausse':'incline',humeur:'calme'});flag('kai_demain',true);
  regarde(K,null);va(K,[[-4.2,158],[-4.2,140]],{wait:false}).next();yield* wait(50);tourne('ren','hero');yield* say('ren','portail_4',{geste:'joie',humeur:'surprise'});tourne('mei','ren');yield* say('mei','portail_5',{geste:'parle',humeur:'content',a:'ren'});tourne('ren','mei');
  yield* say('ren','portail_6',{geste:'timide',humeur:'content',a:'mei'});yield* say('mei','portail_7',{geste:'parle',humeur:'calme',a:'ren'});joue('ren','attente','surprise');yield* wait(40);yield* say('ren','portail_8',{geste:'hausse',humeur:'rire',a:'mei'});
 }
 function* alerte(){
  musiqueDe='';const z=H().z;R.suivreMoi();const [r,m]=['ren','mei'].map(R.who);scene(un('ren',{x:r.x,z:r.z,dir:S}),un('mei',{x:m.x,z:m.z,dir:S}));joue('mei','ecoute','inquiet');yield* wait(40);
  yield* say('mei','alerte_1',{geste:'ecoute',humeur:'inquiet',regard:false});yield* say('mei','alerte_2',{geste:'ecoute',humeur:'inquiet'});joue('ren','attente','surprise');yield* wait(50);
  yield* say('voix','alerte_3',{cam:false,coul:'#ffd8b0',nom:'nom_voix'});joue('hero','recule','surprise');joue('ren','recule','surprise');cut([40,9,14],[88,2,-4],44);glide([66,5,9],[88,1.6,-8],40,110);yield* wait(110);yield* say('ren','alerte_4',{geste:'montre',humeur:'inquiet'});yield* say('mei','alerte_5',{geste:'ecoute',humeur:'peur',a:'ren'});yield* say('ren','alerte_6',{geste:'timide',humeur:'inquiet',a:'mei'});yield* say('mei','alerte_7',{geste:'poings',humeur:'decide',a:'ren'});etape('alarme');finScene();escorte();
 }
 // La ruelle. Pas de combat ici : la coupure arrive avant le premier coup.
 function* ruelle(){
  const h=H(),A='null1',B='null2',L='leo';R.suivreMoi();musiqueDe='';const rr=R.who('ren'),mm=R.who('mei');scene(un('ren',{x:89.4,z:-3.2,dir:N}),un('mei',{x:86.6,z:-2.6,dir:N}),un('null1',{x:87.2,z:-22.6,dir:N,geste:'scanne',outil:'scanner',humeur:'calme'}),un('null2',{x:88.4,z:-25.6,dir:S+.5,geste:'tire',humeur:'calme'}),un('leo',{x:88.7,z:-24.2,dir:N,geste:'resiste',humeur:'inquiet'}));place('hero',88,-1.2,N);
  tourne(B,L);tourne(L,B);tourne(A,L);cut([88.9,1.4,-14],[88.1,1.35,-24],38);glide([88.6,1.5,-17.5],[88.1,1.35,-24],33,180);yield* fade(0,18);yield* wait(90);
  yield* say(A,'ruelle_1',{cam:false,geste:'scanne',humeur:'calme',a:L});yield* say(A,'ruelle_2',{geste:'scanne',humeur:'calme',a:L});va('hero',[88,-14.4],{pace:.05,wait:false}).next();va('ren',[89.3,-13.4],{pace:.05,wait:false}).next();va('mei',[86.8,-13.2],{pace:.05,wait:false}).next();
  joue(B,'tire');tourne(B,'hero');regarde(B,'hero');cut([89.9,1.55,-21.2],[88.35,1.85,-25.6],34);yield* say(B,'ruelle_3',{cam:false,geste:'tire',humeur:'calme'});yield* EP.reconnaitre('leo');place('hero',88,-14.4,N);place('ren',89.3,-13.4,N);place('mei',86.8,-13.2,N);
  cut([88.6,1.6,-19.4],[88.6,1.25,-13.8],36);joue('ren','recule','inquiet');yield* wait(26);yield* say('ren','ruelle_4',{cam:false,geste:'montre',humeur:'colere',a:B});
  tourne(A,'hero');regarde(A,'hero');cut([86.9,1.6,-18.4],[87.25,1.62,-22.6],33);yield* wait(40);yield* EP.reconnaitre('null1');
  // Le scanner s'affole.
  let fou=1;fx=t=>{const p=R.who(A).point?.('main1');if(p&&fou)vfx.film(t,(q,s,M)=>{const f=floor(t*12);q(M.GLOW,p.x,p.y+.1,p.z,.9,.9,f%9,0);for(let i=0;i<4;i++)q(M.SHARD,p.x+.3*cos(t*7+i*1.6),p.y+.25+.2*sin(t*5+i),p.z,.07,.11,(f+i)%9,0,{rot:t*3+i})})};sound('fizzle');regarde(A,{x:87.9,z:-22.2});cut([86.35,2.5,-23.9],[87.5,1.3,-21.7],38);yield* wait(56);regarde(A,'hero');cut([86.9,1.6,-18.6],[87.2,1.72,-22.6],30);yield* wait(44);regarde(A,{x:87.9,z:-22.2});yield* wait(36);regarde(A,'hero');
  yield* say(A,'ruelle_5',{cam:false,geste:'scanne',humeur:'surprise',lent:true});yield* say(A,'ruelle_6',{cam:false,geste:'recule',humeur:'surprise',lent:true});R.shoot('hero',R.who(A),'epaule');yield* wait(50);yield* say(A,'ruelle_7',{geste:'telephone',humeur:'calme',plan:'gros'});yield* say(A,'ruelle_8',{geste:'telephone',humeur:'calme',plan:'gros',lent:true});
  // L'œil.
  h.dir=h.turn=N;joue('hero','attente','decide');yield* wait(8);const v=R.head(h),y=v.y;cut([h.x+.42,y+.02,h.z-1.5],[h.x+.06,y+.0,h.z-.2],20);glide([h.x+.22,y+.01,h.z-.98],[h.x+.08,y+.01,h.z-.2],14,100);yield* wait(70);sound('hist',0,.9,'coeur');let w=0;fx=t=>{w=min(1,w+.03);const q0=R.head(h),x=q0.x+.1,yy=q0.y-.03,z=q0.z-.32;vfx.film(t,(q,s,M)=>{q(M.STAR,x,yy,z,.34*w,.34*w,w<.9?7:floor(t*13)%9,0,{rot:t*2});q(M.GLOW,x,yy,z,.6*w,.6*w,w<.9?7:floor(t*13)%9,0)})};yield* wait(46);
  h.eclat=.7;for(let i=0;i<60&&!R.skip;i++){h.teinte=i<8?'#ffffff':cine.nues[floor(i/3)%9];h.eclat=.7;if(i===14)cut([h.x+1.2,1.7,h.z-3.4],[h.x,1.25,h.z],36);yield}fx=null;h.eclat=0;tourne('mei','hero');regarde('mei','hero');yield* say('mei','ruelle_9',{geste:'recule',humeur:'surprise',lent:true});
  // Les gardes se lèvent ; la caméra part comme pour un duel.
  joue(A,'garde','decide');joue(B,'poings','colere');place(L,89.4,-27,N);joue(L,'genou','inquiet');joue('hero','poings','decide');cut([88.7,1.05,-18.2],[88,1.25,-14.4],32);yield* wait(40);place('ren',89.9,-10.4,N);place('mei',86.2,-10.6,N);joue('hero','garde','decide');h.teinte='#ffffff';const a=R.who(A);place(A,88,-18.4,S);a.teinte='#a85aff';
  for(let i=0;i<74&&!R.skip;i++){const k=i/74,q=.85+.6*k;cut([88+3*Math.sin(q),1.7-.4*k,-16.6+6.2*cos(q)],[88,1.1,-16.6],46);h.eclat=a.eclat=.2+.5*k;yield}
  let n=0;sound('hist',0,.8,'choc');R.decor=combat.choc(h,a,7,5,()=>n);for(;n<25&&!R.skip;n++)yield;h.eclat=a.eclat=0;R.decor=null;R.veil.c='#000';R.veil.k=R.veil.to=1;finScene();
 }
 // ── Revoir une cinématique : elle se joue sur une copie, la partie n'y gagne ni n'y perd rien.
 const FILMS={prologue:discours,ouverture:function*(){yield* survol();yield* lever()},test,academie:function*(){yield* R.aller('academie',0,183,N);yield* reveler()},ruelle:function*(){P().heure='soir';yield* R.aller('scolaire',88,-1,N);yield* ruelle()}};
 function* revoir(k){
  const p=P(),lieu={...p.lieu};R.P=JSON.parse(JSON.stringify(p));R.P.film=true;R.suivreMoi();yield* fade(1,10);if(k==='test')yield* R.aller('labo',0,3,N),scene(un('kanda',{x:2.2,z:2,dir:O,outil:'tablette'})),yield* fade(0,20);yield* FILMS[k]();R.P=p;p.lieu=lieu;H().visible=true;H().sansTete=false;H().couche=false;H().haut=0;finScene();musiqueDe=null;R.decor=null;yield* fade(1,10);
 }

 // Une nuit passe : la maison sous les étoiles, puis le matin. n : combien de jours. La santé revient, comme après un vrai sommeil.
 function* nuitee(n=1){
  P().heure='nuit';R.suivreMoi();yield* R.aller('residentiel',-62,118,S);H().visible=false;R.peupler();cut([-52,5.6,124],[-62,3,103],42);glide([-56,9,130],[-62,5.4,102],42,230,{e:k=>k});yield* fade(0,40);yield* wait(170);yield* fade(1,40);Partie.demain(P(),'matin',n);Regles.reposer(P(),'maison');H().visible=true;
 }

 // ── Compagnons, selon le moment.
 const quiSuit=p=>parCh('suite',p)||({mei:['ren'],kai:['ren','mei'],pont:['ren','mei'],academie:['ren','mei'],ceremonie:['ren','mei'],galerie:['ren','mei'],soir:['ren','mei'],libre:['ren','mei']})[p.etape]||[];
 function escorte(){const l=quiSuit(P());roles=l.map((id,i)=>un(id,{x:H().x+(i?-1.5:1.5),z:H().z+1.1,dir:H().dir}));R.peupler();roles=null;R.suivreMoi(...l);for(const id of l)R.who(id).parler=compagnons.parler(id);R.peupler()}

 const encore=function*(){yield* say('kai','aube_encore',{...INCONNU,geste:'katas',humeur:'plisse'})};

 // ── Qui est là. Les rôles d'une scène d'abord, puis les personnages de l'histoire, puis les habitants.
 function peuple(id,p){
  // Pendant une scène, la vie continue alentour : seuls les habitants trop proches s'effacent.
  if(roles){const h=H(),pris=new Set(roles.map(q=>q.id));return parCh('desert',id)?[...roles]:[...roles,...causeries.animer([...population.accueillir(id,habitants.dans(id,p),p),...bagarreurs.dans(id,p),...rencontres.dans(id)]).filter(q=>!pris.has(q.id)&&hypot(q.x-h.x,q.z-h.z)>(q.foule?3.5:9))]}
  const desert=parCh('desert',id),L=desert?[]:[...population.accueillir(id,habitants.dans(id,p),p),...bagarreurs.dans(id,p),...rencontres.dans(id)],e=p.etape,add=(q,o)=>L.push(un(q,o));
  if(id==='foyer')add('maman',{x:2.6,z:-1.8,dir:S,geste:e==='maman'?'hanches':'arrose',parler:Partie.apres(p,'route')?repos.maman:function*(){yield* say('maman','maman_8',{geste:'enthousiaste',humeur:'content'})}});
  if(id==='labo')add('kanda',{x:2.6,z:Partie.apres(p,'tuto')?-4.6:.8,dir:S,geste:'tablette',outil:'tablette',...(e==='tuto'?{x:4.4,z:2.4,dir:O}:{}),parler:e==='tuto'?function*(){yield* say('kanda','tuto_1',{geste:'enthousiaste',humeur:'joie'});yield* entrainement()}:e==='enquete'&&!p.drapeaux.ind_kanda?CH[6].docteur:function*(){yield* say('kanda',e==='choix'?'labo_8':Partie.apres(p,'coach')?'kanda_apres2':'kanda_apres',{geste:'nuque',humeur:'content'})}});
  if(id==='parc'&&e==='ren')add('ren',{x:3,z:141,dir:N,geste:'essouffle',parler:function*(){yield* say('ren','ren_3',{geste:'essouffle',humeur:'rire'});if(balle)yield* voirBalle()}});
  if(id==='ecole'&&e==='journee'){add('ren',{x:28,z:-3.88,dir:S,geste:'assis',humeur:'joie',portee:3.1,parler:cafeteria});add('mei',{x:29.15,z:-3.88,dir:S,geste:'assis',humeur:'content',portee:3.1,parler:cafeteria})}
  if(id==='ecole'&&['coach','journee'].includes(e))L.push(...EP.duHall());
  const k=compagnons.ou(p);if(k?.[0]===id)add('kai',{x:k[1],z:k[2],dir:k[3],geste:k[4],...(k[4]==='assis'?{portee:2.9}:{}),parler:({labo:p.drapeaux.kai_aube?encore:kaiAube,choix:encore,tuto:encore,journee:kaiConfie,libre:compagnons.revanche})[e]||function*(){yield* say('kai',EP.replique()?'kai_cour_c':p.drapeaux.duel_kai===2?'kai_cour_a':'kai_cour_b',{geste:'bras_croises',humeur:'calme'})}});
  if(id==='academie'&&e==='coach'){add('ren',{x:-24,z:80,dir:E,extra:distribution.spark.levite,path:[[-24,80],[-6,72,'essouffle',60],[-10,88]],pace:.12,parler:function*(){yield* say('ren','cour_ren',{geste:'levite',humeur:'surprise'})}});add('mei',{x:-29,z:66,dir:S,geste:'tablette',extra:distribution.spark.carnet,parler:function*(){yield* say('mei','cour_mei',{geste:'parle',humeur:'content'})}})}
  for(const c of CH)c.peuple?.(id,p,add,L);
  return causeries.animer(L);
 }

 // ── Là où l'histoire se déclenche en marchant.
 const zone=(lieu,x0,x1,z0,z1,si,scene)=>({lieu,x0,x1,z0,z1,si,scene});
 // ── Les chapitres suivants, chacun dans son fichier : ses scènes, ses déclencheurs, ses gens, ses buts.
 const CH=[chapitreRentree(OUTILS),chapitreVoie(OUTILS),chapitreJournee(OUTILS),chapitreGymnase(OUTILS),chapitreFestival(OUTILS),chapitreNaoki(OUTILS),chapitreEnquete(OUTILS),chapitreDevenir(OUTILS)],voieDe=CH[1];
 Object.assign(OUTILS,{voie:()=>voieDe,jour4:()=>CH[3].jour4(),soir:()=>soir(),festival:()=>CH[4].arriver(),naoki:()=>CH[5].aube(),enquete:()=>CH[6].matin(),adulte:()=>CH[6].adulte(),climax:()=>CH[7]});
 const parCh=(f,...a)=>{for(const c of CH){const v=c[f]?.(...a);if(v)return v}return null};
 const declencheurs=[
  zone('foyer',-3,8,-3.4,4,p=>p.etape==='maman',maman),
  zone('residentiel',-86,-66,70,86,p=>p.etape==='labo'&&!p.drapeaux.kai_aube,kaiAube),
  zone('labo',-9,9,-9,5.8,p=>p.etape==='labo',retrouvailles),
  zone('labo',-1.5,1.5,-2.6,1.1,p=>p.etape==='choix',laboTest),
  zone('centre',-9,9,126,150,p=>p.etape==='route'&&!p.drapeaux.ren_passe,function*(){flag('ren_passe',true);yield* renPasse()}),
  zone('centre',-9,9,-82,-64,p=>p.etape==='route'&&!De.issue(p,'bus'),EP.busScolaire),
  zone('academie',-18,18,27,84,p=>p.etape==='coach'&&!De.issue(p,'ballon'),EP.ballon),
  zone('route',-4,30,244,272,p=>p.etape==='route'&&!p.drapeaux.kai_route,kaiRoute),
  zone('parc',-14,14,100,158,p=>p.etape==='route',renArrive),
  zone('parc',-26,26,-52,-30,p=>p.etape==='mei',mei),
  zone('scolaire',-9,9,-64,-44,p=>p.etape==='kai',kai),
  zone('ecole',-6,6,-4,1.6,p=>p.etape==='academie',rentree),
  ...CH.flatMap(c=>c.declencheurs||[])
 ];
 // ── Portes, objets, interdits.
 const pense=(k,geste='pense')=>function*(){joue('hero',geste);yield* say('hero',k,{geste,plan:'gros'})};
 function interdit(s){const id=s.vers[0],p=P();
  if(p.etape==='maman'&&R.L.id==='foyer'&&['residentiel'].includes(id))return function*(){yield* say('maman','maman_attends',{geste:'enthousiaste',humeur:'rire'})};
  const non=parCh('interdit',id,p);if(non)return non;
  if(id==='essai'&&!apres('tuto'))return pense('pas_encore_la');return null}
 function porte(s){
  const non=interdit(s);if(non){H().elan=0;R.lancer(function*(){const h=H(),L=R.L;yield* va('hero',[h.x-Math.cos(h.dir)*1.1,h.z+Math.sin(h.dir)*1.1],{});yield* non()});return}
  const vers=s.vers;sound('hist',0,.35,'porte');
  if(R.L.id==='labo_accueil'&&vers[0]==='residentiel'&&est('route')&&!flag('kanda_seul')){R.lancer(function*(){yield* seul();flag('kanda_seul',true);yield* R.aller(...vers);yield* meiCarnet();/* La rue, et au bout le chemin de l'académie. */yield* navigation.montrer()});return}
  if(hikari.all[vers[0]]&&(!flag('vu_'+vers[0])||est('sortir'))){R.lancer(dehors,s);return}
  R.passer(...vers);
 }
 // Passages que l'histoire garde fermés pour l'instant : le personnage le dit, et fait demi-tour.
 function bloque(vers,ici=R.L.id){const e=P().etape;
  if(ici==='residentiel'&&vers==='centre'&&!apres('route'))return pense('avant_labo');
  if(ici==='parc'&&vers==='scolaire'&&!apres('kai'))return function*(){const r=apres('mei')?'ren':'hero';yield* say(r,r==='ren'?'attends_ren':'avant_parc',{geste:'enthousiaste',humeur:'content'})};
  if(ici==='scolaire'&&vers==='academie'&&!apres('pont'))return pense('avant_kai');
  if(ici==='academie'&&vers==='scolaire'&&['academie','coach','journee'].includes(e))return pense('avant_fin');
  return parCh('bloque',ici,vers,e);
 }
 function* miroir(){const age=P().fiche.age;yield* editer();P().fiche.age=age;yield* fade(0,14)}
 const INDICES={camionnette:['camionnette_1','indice_camionnette'],symbole:['symbole_1','indice_symbole']};
 function spot(s){
  const id=s.id;if(s.agir){s.agir();return}
  if(id==='lit'){R.lancer(repos.dormir);return}
  if(id==='armoire'||id==='miroir'){R.lancer(miroir);return}
  if(INDICES[id]){const [k,f]=INDICES[id];R.lancer(function*(){const h=H();cut([s.x+2.2*Math.sign(h.x-s.x||1),1.7,h.z+2.4],[s.x,1.3,s.z],38);yield* say('hero',k,{cam:false,geste:'pense',humeur:'inquiet'});flag(f,true);
   // Deux traces du même groupe : ce qui brillait par terre n'est pas à lui.
   if(flag('indice_camionnette')&&flag('indice_symbole'))yield* sac.recevoir('null')});return}
  if(id==='portillon'){R.lancer(function*(){sound('hist',0,.5,'porte');flag('raccourci_foret',true);joue('hero','ouvre');yield* wait(30);joue('hero','attente')});return}
  if(id==='clairiere'||id==='sanctuaire'){R.lancer(function*(){const h=H(),k='secret_'+id;if(!flag(k)){flag(k,true);h.eclat=0;for(let i=0;i<90&&!R.skip;i++){h.teinte=cine.nues[floor(i/5)%9];h.eclat=.5*sin(i/90*PI);if(i===2){joue('hero','montre_haut','surprise');R.shoot('hero',null,'gros');sound('hist',0,.7,'spark')}yield}h.eclat=0;yield* say('hero',k,{geste:'pense',humeur:'surprise'});yield* combat.gains({xp:35,jetons:3},true);yield* sac.recevoir(id==='clairiere'?'etincelle':'chance')}else yield* say('hero',k,{geste:'pense',humeur:'calme'})});return}
  if(id==='transit'){R.lancer(function*(){const g=yield* R.ouvrir(cartes.panneau());if(g)yield* EP.transit(g)});return}
  if(id==='serre'){R.lancer(pense('serre_fermee'));return}
  if(id==='barrette'){R.lancer(function*(){joue('hero','genou','surprise');yield* wait(24);P().objets.barrette=1;sound('upgrade');joue('hero','joie','joie');yield* wait(50)});return}
  if(s.lire)R.lancer(function*(){const h=H();if(s.lire==='affiche_disparu')flag('indice_affiche',true);cut([h.x+1.6,h.y+1.9,h.z+3],[s.x,h.y+1.3,s.z],36);yield* say('hero',s.lire,{cam:false,geste:'pense'});if(s.lire==='affiche_disparu')yield* say('hero','affiche_disparu2',{cam:false,geste:'pense',humeur:'inquiet'})});
 }
 const spotVisible=s=>!!s.agir||!(s.id==='portillon'&&flag('raccourci_foret'))&&!(s.id==='barrette'&&(flag('barrette')!==1||P().objets.barrette))&&!(s.id==='lit'&&!P().drapeaux.sac_recu)&&(!!s.lire||['lit','armoire','miroir','portillon','clairiere','sanctuaire','serre','barrette',...(voyage(P())?['transit']:[]),...Object.keys(INDICES)].includes(s.id));

 // ── À chaque pas du joueur : lieux découverts, éclats ramassés, balle touchée, silhouette qui s'éclipse. Rien ne s'affiche.
 let souffle=0;
 function pas(h){
  causeries.pas(h);vie.regards(h);guidage.pas(h);jeux.pas(h);if(R.scene)return;if(!jeux.actif)bagarreurs.pas(h);if(R.scene)return;compagnons.pas(h);if(!jeux.actif){meneur.veille(h);rencontres.pas(h)}const L=R.L,p=P(),id=L.id;if(p.pv<=0){R.lancer(repos.epuise);return}
  let xp=0;const pris=p.drapeaux.sac_recu&&sac.ramasser(L,h);if(pris){h.elan=0;R.lancer(sac.prendre,L,pris);return}
  if(!p.pins.explorateur&&Object.keys(p.drapeaux).filter(k=>/^(eclat|pris)_/.test(k)).length>=10){R.lancer(sac.recevoir,'explorateur');return}
  if(!flag('vu_'+id)){flag('vu_'+id,true);xp+=8}
  xp+=habitants.cueillir(L,h);if(++souffle%20===0)xp+=habitants.approcher(id,h);
  if(id==='parc'&&p.etape==='ren'){if(!balle){balle={i:0,t:0};bond(1)}if(balle.x!=null&&hypot(balle.x-h.x,balle.z-h.z)<1.8){R.lancer(renBalle);return}}
  if(id==='residentiel'&&!flag('indice_silhouette')){const n=R.gens.find(q=>q.id==='null1');if(n&&hypot(n.x-h.x,n.z-h.z)<27){R.lancer(EP.filature);return}}
  if(parCh('pas',h,id))return;
  if(xp)decouverte(xp);
 }
 // Expérience silencieuse ; un niveau gagné ouvre quand même le choix de la statistique.
 function decouverte(n){const p=P();if(p.niveau<Partie.TOP&&p.xp+n>=Partie.xpPour(p.niveau))R.lancer(()=>combat.gains({xp:n},true));else Partie.gagner(p,n)}

 function ouvrir(p){
  if(!p.drapeaux.prologue){R.lancer(function*(){yield* prologue();yield* ouverture();yield* demarre()});return}
  if(p.etape==='reveil'){R.lancer(function*(){R.veil.k=R.veil.to=1;yield* ouverture();yield* demarre()});return}
  R.lancer(function*(){R.veil.k=R.veil.to=1;const l=p.lieu;let id=l.id;if(!hikari.all[id]&&!monde.connu(id)){id='residentiel';l.x=-62;l.z=114;l.dir=S}yield* R.aller(id,l.x,l.z,l.dir);
   // Repris au milieu d'un départ de scène : rien n'est perdu, la scène recommence.
   if(p.etape==='tuto'&&R.L.id==='essai')yield* R.aller('labo',3,2.6,S);escorte();yield* wait(6);yield* fade(0,26)});
 }
 const demarre=function*(){R.rendre();yield* fade(0,1)};

 // ── Carte, objectif, liens, objets : ce que lit le menu d'aventure. Le journal est dans quetes.js.
 const DEHORS={chambre:['residentiel',-62,106],palier:['residentiel',-62,106],foyer:['residentiel',-62,106],labo_accueil:['residentiel',-104,-30],labo:['residentiel',-104,-34],labo_bureau:['residentiel',-106,-34],labo_recherche:['residentiel',-102,-34],essai:['residentiel',-104,-38],festival:['centre',48,60],friche:['scolaire',88,-26],boutique:['centre',-66,-15],cafe:['centre',-46,8],librairie:['centre',51,-17],superette:['centre',116,-17],ecole:['academie',0,14],etage:['academie',0,10],toit:['academie',0,6],gymnase:['academie',130,4],galerie:['academie',-6,8],dojo:['academie',-130,12]};
 for(const [k,[zone,x,z]] of Object.entries(DEHORS))DEHORS[k]={zone,x,z,dir:S};
 const BUS={residentiel:[12,-30,O],centre:[8.4,-90,S],plage:[6,-70,O],route:[4.6,300,O],parc:[6.6,172,O],scolaire:[5,-34,O],academie:[6.4,180,N],labo:[-114,-7.6,S]};
 // Le but du moment, à sa vraie place (la boussole y mène) ; la carte, elle, montre le bâtiment.
 const BUTS={maman:['foyer',2.6,-1.8],sortir:['labo',2.6,.8],labo:['labo',2.6,.8],choix:['labo',0,-.7],tuto:['labo',4.4,2.4],route:['parc',0,150],ren:['parc',0,60],mei:['parc',0,-40],kai:['scolaire',0,-56],pont:['academie',0,176],academie:['ecole',0,-1.2],journee:['ecole',28,-2.6],...Object.assign({},...CH.map(c=>c.buts||{}))};
 const but=p=>{const j=p===P()&&jeux.but();if(j)return j;const b=parCh('but',p)||(p.etape==='coach'?['academie',...academie.COACHS[p.style]]:p.etape==='ren'&&balle?.x!=null?['parc',balle.x,balle.z]:BUTS[p.etape]);return b?{lieu:b[0],x:b[1],z:b[2]}:null};
 const cible=p=>{const b=but(p);return b&&(DEHORS[b.lieu]||{zone:b.lieu,x:b.x,z:b.z})};
 const liens=p=>Object.keys(p.relations).filter(k=>distribution.gens[k]).sort((a,b)=>p.relations[b]-p.relations[a]),objets=p=>Object.keys(p.objets).filter(k=>k!=='jetons'&&!Regles.OBJETS[k]);
 // Moments où l'histoire retient le joueur : ni bus, ni voyage, ni bagarreurs.
 const RETENU=['piste','centre','maison'],grave=p=>RETENU.includes(p.etape),voyage=p=>apres('route')&&!grave(p)&&p.etape!=='ren';
 // Affichage propre à l'acte, au-dessus du monde.
 function effets(t){habitants.eclats(R.L,t);sac.trouvailles(R.L,t);guidage.signaler(t);EP.traces();cacherBalle();dessinerBalle(t);if(R.L.id==='labo'&&!fx)cine.ecran(t);fx?.(t)}
 const musique=()=>musiqueDe!=null?musiqueDe:P()&&['piste','centre'].includes(P().etape)?'mystere':!R.L?'':R.L.id==='academie'||['ecole','etage','toit','gymnase','dojo','scolaire'].includes(R.L.id)?'academie':'ville';
 return {ouvrir,peuple,declencheurs,porte,spot,spotVisible,bloque,pas,effets,musique,garder:()=>story.garder(),menu:()=>menus.aventure(),carte:()=>menus.aventure('carte',true),
  reveler:v=>v==='academie'&&est('pont')?arriver():null,rentree,lecon:()=>voieDe.lecon(),visiter:voieDe.visiter,grave,fete:()=>!!P()&&CH[4].ouvert(),aligner,but,cible,liens,objets,reperes:habitants.reperes,voyage,decouverte,busA:(x,z)=>EP.garer(EP.voie(x,z,4),0),BUS,DEHORS,films:p=>Object.keys(FILMS).filter(k=>p.vus.includes(k)),revoir,
  nomLieu:id=>hikari.all[id]?'zone_'+id:'lieu_'+({chambre:'foyer',palier:'foyer',labo_accueil:'labo',labo_bureau:'labo',labo_recherche:'labo',essai:'labo',etage:'ecole',toit:'ecole'}[id]||id),objectif:p=>'obj_'+p.etape,get ambiance(){return ambiance},BONDS,escorte,EP,essaiBalle:i=>{balle={i,t:0};bond(i)}};
})();
