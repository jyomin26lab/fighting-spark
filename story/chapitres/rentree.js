'use strict';
// HISTOIRE, ACTE 1, CHAPITRE 3 : BIENVENUE À SEICHŌ. La cérémonie dans l'amphithéâtre, la galerie des champions, le portrait, puis la première soirée à la maison.
const chapitreRentree=o=>{
 const R=recit,{un}=distribution,{wait,fade,cut,glide,say,choix,va,place,joue,tourne,regarde}=R,{scene,finScene,finFondu,flag,H,P,etape,escorte,nuitee}=o,{PI,sin,cos,floor}=Math,S=-PI/2,N=PI/2,E=0,O=PI;
 const eleve=n=>distribution.eleve(n),gradin=(i,j)=>{const a=PI+.32+(PI-.64)*(i+.5)/11,r=13.6+j*1.7;return {x:r*cos(a),z:-64+r*sin(a),y:.5+j*.55,dir:Math.atan2(sin(a),-cos(a))}};
 // On s'assoit au bord du gradin suivant, les pieds sur le sien.
 // Le public : assis sur les gradins, tourné vers la scène. Trois places restent libres au premier rang.
 const public_=()=>[...Array(33)].map((_,n)=>{const i=n%11,j=floor(n/11);if(!j&&i>3&&i<7)return null;const g=gradin(i,j);return {id:'cer'+n,look:eleve(70+n),...g,geste:'assis',foule:true}}).filter(Boolean);

 // ── LA CÉRÉMONIE.
 function* ceremonie(){
  const A='aoki',Y='yara',dit=(id,k,geste,humeur,q={})=>say(id,'cer_'+k,{geste,humeur,...q}),places={hero:gradin(5,0),ren:gradin(5.52,0),mei:gradin(4.48,0)};
  yield* fade(1,20);R.suivreMoi();scene(un(A,{x:0,z:-65.4,y:.3,dir:N,geste:'attente'}),un('ren',{...places.ren}),un('mei',{...places.mei}),...['aya','malo','arun',Y].map((id,i)=>un(id,{x:[-4.6,-3.2,3.2,4.6][i],z:-61.2,y:.3,dir:N,geste:'dos'})),...public_());
  const assis=()=>{for(const [id,g] of Object.entries(places)){place(id,g.x,g.z,g.dir,{y:g.y,haut:0});joue(id,'assis','content')}};assis();
  cut([0,9,-40],[0,1.6,-72],48);glide([5.6,3.2,-56.6],[0,1.8,-70],46,230);yield* wait(4);yield* fade(0,30);sound('hist',0,.5,'murmure');yield* wait(150);
  cut([2.4,2.3,-69.4],[0,1.75,-65.4],34);yield* dit(A,1,'attente','calme',{cam:false});cut([-1.5,2.1,-68.6],[0,1.85,-65.4],28);yield* dit(A,2,'parle','calme',{cam:false,lent:true});yield* dit(A,3,'montre','content',{cam:false});
  yield* wait(20);cut([3.4,2.5,-70],[0,1.7,-65.4],36);yield* dit(A,4,'explique','calme',{cam:false});sound('hist',0,.9,'murmure');cut([.4,1.9,-71.6],[.2,1.45,-77],36);joue('ren','assis_parle','surprise');yield* dit('ren',5,'assis_parle','surprise',{cam:false,a:'mei'});joue('ren','assis');yield* dit('mei',6,'assis_parle','calme',{cam:false,a:'ren'});joue('mei','assis');
  cut([2.4,2.3,-69.4],[0,1.75,-65.4],34);yield* dit(A,7,'incline','calme',{cam:false});cut([1.6,1.8,-73],[1,1.4,-77],32);yield* dit('ren',8,'assis_parle','inquiet',{cam:false,a:'mei'});joue('ren','assis');cut([-1.5,2.1,-68.6],[0,1.85,-65.4],28);yield* dit(A,9,'dos','content',{cam:false});sound('hist',0,.7,'bravo');yield* dit(A,10,'montre','content',{cam:false});
  // Trois disciplines, trois couleurs, sans un mot.
  yield* va(A,[-6.4,-66],{wait:false});let t0=null,qui=null;o.fx(t=>{if(!qui)return;t0??=t;const h=R.who(qui),k=t-t0,c={aya:7,malo:4,arun:0}[qui];if(!h)return;vfx.film(t,(q,s,M)=>{const e=Math.min(1,k*2);q(M.GLOW,h.x,1.6,h.z,3*e,3*e,c,0);if(k>.7){const u=Math.min(1,(k-.7)*2.2);q(M.BURST,h.x,1.4,h.z-1,5*u,5*u,c,u)}for(let i=0;i<9;i++)q(M.SHARD,h.x+(1+k)*cos(i*.7+k*3),1.2+.9*sin(i*2+k*4),h.z+(1+k)*sin(i*.7+k*3),.12,.2,c,0,{rot:k*4+i})})});
  for(const [id,g] of [['aya','tend'],['malo','poings'],['arun','garde']]){qui=null;place(id,0,-63.6,N,{y:.3});joue(id,'incline','decide');cut([2,2.3,-71],[0,1.55,-63.6],38);glide([-1.8,2,-70],[0,1.65,-63.6],36,120);yield* wait(26);t0=null;qui=id;joue(id,g,'decide');sound('hist',0,.8,'spark');yield* wait(58);sound('hist',0,.6,'choc');yield* wait(40);qui=null;place(id,{aya:-4.6,malo:-3.2,arun:3.2}[id],-61.2,N,{y:.3});joue(id,'dos','content')}o.fx(null);sound('hist',0,.8,'bravo');
  // Une règle : Ren l'explique à tout le monde, et l'oublie devant tout le monde.
  place(A,0,-62.4,N,{y:.3});cut([-1.5,2.1,-67.6],[0,1.85,-62.4],30);yield* dit(A,'s1','explique','calme',{cam:false});cut([.4,1.9,-71.6],[.2,1.45,-77],36);joue('ren','assis_parle','joie');yield* dit('ren','s2','assis_parle','joie',{cam:false,a:A});
  yield* fade(1,12);place('arun',2.3,-64,O,{y:.3});place('ren',-2.3,-64,E,{y:.3});joue('arun','attente','calme');joue('ren','levite','joie');R.who('ren').extra=distribution.spark.levite;cut([.2,2.1,-71.4],[.1,1.45,-63.4],40);yield* fade(0,12);joue('arun','incline','calme');yield* wait(30);joue('ren','tir','decide');yield* wait(12);
  joue(A,'tend','ferme');joue('ren','recule','surprise');yield* dit(A,'s3','tend','ferme',{cam:false});yield* dit(A,'s4','attente','calme',{cam:false});cut([.2,1.9,-66.8],[-2.2,1.6,-64],32);yield* dit('ren','s5','nuque','timide',{cam:false,a:A});cut([.2,2.1,-71.4],[.1,1.45,-63.4],40);yield* dit(A,'s6','explique','calme',{cam:false});
  // Ils se saluent : le champ s'ouvre entre eux, et le ballon s'y écrase sans toucher personne.
  joue('ren','incline','calme');joue('arun','incline','calme');yield* wait(44);let ouvert=0,vol=0;sound('hist',0,.8,'spark');o.fx(t=>vfx.film(t,(q,s,M)=>{ouvert=Math.min(1,ouvert+.04);q(M.RING,0,1.5,-64,6.6*ouvert,6.6*ouvert,6,.2,{alpha:.55});q(M.CIRCLE,0,1.5,-64,6.4*ouvert,6.4*ouvert,0,(t*.12)%1,{alpha:.3});if(!vol)return;vol=Math.min(1,vol+.02);if(vol<.35)q(M.ORB,-1.8+9*vol,1.7,-64,.6,.6,0,0);else if(vol<1){const u=(vol-.35)/.65;q(M.BURST,1.4,1.7,-64,3*u,3*u,0,u)}}));
  joue('arun','garde','calme');joue('ren','levite','content');yield* dit(A,'s7','incline','content',{cam:false});R.who('ren').extra=null;joue('ren','tir','decide');yield* wait(12);vol=.01;yield* wait(18);sound('hist',0,.8,'choc');yield* wait(50);sound('hist',0,.7,'bravo');yield* fade(1,10);o.fx(null);assis();place('arun',3.2,-61.2,N,{y:.3});joue('arun','dos','content');yield* fade(0,8);
  // Il faut quelqu'un.
  place(Y,0,-64.6,N,{y:.3});cut([1.8,1.9,-69.8],[0,1.5,-64.6],36);joue(Y,'danse','joie');yield* wait(40);yield* dit(Y,11,'enthousiaste','joie',{cam:false});cut([.4,1.9,-71.6],[0,1.45,-77],36);const cache=yield* choix('cer_a','cer_b');let n=3;
  if(cache){joue('hero','main_visage','timide');yield* wait(30);yield* dit(Y,'12',"montre",'joie');yield* fade(1,12);place('ren',1.6,-64.6,O,{y:.3});tourne('ren',Y);joue('ren','timide','surprise');tourne(Y,'ren');cut([.8,1.9,-70.6],[.8,1.4,-64.6],38);yield* fade(0,12);yield* dit('ren','12r','hausse','inquiet',{cam:false});for(const g of ['danse','levite','danse','essouffle']){joue(Y,'danse','joie');joue('ren',g,g==='essouffle'?'fatigue':'surprise');yield* wait(44)}yield* dit(Y,'13c','rit','rire',{cam:false});sound('hist',0,.9,'bravo')}
  else{yield* fade(1,12);place('hero',-1.7,-64.6,N,{y:.3});joue('hero','attente','timide');place(Y,1.5,-64.6,N,{y:.3});cut([0,2,-71],[0,1.45,-64.6],38);yield* fade(0,12);yield* dit(Y,'12b','explique','joie',{cam:false});cut([0,2,-71],[0,1.45,-64.6],38);const f=yield* R.ouvrir(jeux.mimer({qui:Y,gestes:{up:'montre_haut',down:'genou',left:'danse',right:'tend'},suites:[3,4]}));n=f<2?1:2;
   joue('hero',n<2?'victoire':'nuque',n<2?'joie':'timide');sound('hist',0,1,'bravo');yield* wait(30);yield* dit(Y,n<2?'13a':'13b',n<2?'pense':'rit',n<2?'surprise':'rire',{cam:false});if(n<2){flag('aisance',(flag('aisance')||0)+1);cut([1.2,1.8,-73.2],[-1,1.4,-77],32);joue('mei','assis_parle','surprise');yield* wait(60)}Partie.lier(P(),Y,4)}
  flag('ceremonie',n);yield* fade(1,12);assis();place(Y,4.6,-61.2,N,{y:.3});place(A,0,-65.4,N,{y:.3});cut([2.4,2.3,-69.4],[0,1.75,-65.4],34);yield* fade(0,12);yield* dit(A,14,'incline','content',{cam:false});sound('hist',0,.9,'bravo');yield* fade(1,20);
  etape('galerie');finScene();place('hero',0,-46,S);escorte();R.rendre();monde.shot=null;monde.suivre(R.L,H(),true);yield* fade(0,18);
 }

 // ── LE PORTRAIT. On le reconnaît avant d'avoir vu son visage.
 function* portrait(){
  const K='kai',dit=(id,k,geste,humeur,q={})=>say(id,'gal_'+k,{geste,humeur,...q}),e=(n,q)=>({id:'gal_e'+n,look:eleve(40+n),nom:'eleve',coul:'#d8e4ff',timbre:1.2+.1*n,...q});R.suivreMoi();
  scene(un(K,{x:0,z:-4.3,dir:N,geste:'dos',humeur:'calme'}),e(1,{x:-1.7,z:-3.6,dir:.5}),e(2,{x:1.6,z:-3.4,dir:PI-.5}),un('ren',{x:3.2,z:1.4,dir:N}),un('mei',{x:-2.4,z:1.6,dir:N}));
  va('hero',[.8,.2],{wait:false}).next();cut([0,1.1,2.6],[0,3.1,-6.2],50);glide([.6,1.5,.4],[0,2.9,-6.2],40,210);nommer('gal_nom');yield* wait(150);cut([2.6,1.7,-1.4],[-.2,1.45,-4],36);
  yield* dit('gal_e1',1,'montre','surprise',{cam:false,a:K});yield* dit('gal_e2',2,'pense','calme',{cam:false,a:'gal_e1'});cut([-1.2,1.75,-6],[0,1.5,-4.1],32);joue(K,'dos','plisse');yield* dit('gal_e1',3,'enthousiaste','joie',{cam:false,a:K});yield* wait(30);
  tourne(K,'gal_e1');yield* dit(K,4,'dos','plisse',{cam:false,a:'gal_e1'});yield* dit('gal_e2',5,'joie','joie',{a:K});joue(K,'attente','plisse');yield* wait(60);for(const [q,x] of [['gal_e1',-2],['gal_e2',2]])va(q,[[x,1.6],[x*.4,4.2]],{wait:false}).next();yield* dit('gal_e1',7,'parle','content',{a:'gal_e2'});R.who('gal_e1').visible=R.who('gal_e2').visible=false;
  // Ren et Fiona le rejoignent : la fenêtre de l'an dernier.
  tourne(K,'hero');yield* va('ren',[1.9,-1.9],{});va('mei',[-1.9,-1.6],{wait:false}).next();tourne('ren',K);cut([3.9,1.65,-5.3],[.75,1.3,-2.9],40);
  yield* say(K,'hall_1',{cam:false,geste:'dos',humeur:'plisse',a:'ren'});yield* say('ren','hall_2',{cam:false,geste:'timide',humeur:'inquiet',a:K});yield* say(K,'hall_3',{cam:false,geste:'attente',humeur:'calme',a:'ren'});yield* wait(24);yield* say(K,'hall_4',{cam:false,geste:'incline',humeur:'calme',a:'ren'});yield* wait(30);tourne('hero',K);tourne(K,'hero');
  const i=yield* choix('gal_a','gal_b','gal_c');if(i===2){R.shoot(K,H(),'gros');yield* wait(110)}yield* dit(K,'8'+'abc'[i],['dos','hausse','incline'][i],['plisse','calme','calme'][i],{plan:'gros'});Partie.lier(P(),K,[1,3,6][i]);
  cut([-2.2,1.5,-1.6],[.1,2.4,-6],44);yield* dit(K,9,'attente','bas',{cam:false,regard:false,lent:true});const g=flag('course_kai')===2;tourne(K,'hero');yield* dit(K,g?'10a':'10b','incline','calme');regarde(K,null);va(K,[[1.6,.8],[0,4.2]],{wait:false}).next();yield* wait(70);R.who(K).visible=false;
  tourne('ren','mei');tourne('mei','ren');yield* dit('ren',11,'hausse','surprise',{a:'mei'});yield* dit('mei',12,'parle','content',{a:'ren'});flag('vu_portrait',true);
  yield* soiree();
 }
 const nommer=k=>R.nommer(k,null,130);

 // ── LA PREMIÈRE SOIRÉE. Le bol fume, elle veut tout savoir ; on ne raconte pas tout.
 function* soiree(){
  const M='maman',dit=(k,geste,humeur,q={})=>say(M,'soir1_'+k,{geste,humeur,...q});tourne('ren','hero');yield* say('ren','soir1_ren',{geste:'salut',humeur:'joie'});yield* say('mei','soir1_mei',{geste:'incline',humeur:'content'});yield* fade(1,30);finScene();P().heure='soir';
  yield* R.aller('foyer',4.85,.6,N);scene(un(M,{x:4.85,z:-1.6,dir:S,geste:'assis',humeur:'joie'}));const bol=sac.objet('repas');bol.position.set(4.85,.765,-.12);bol.rotation.y=2.4;R.L.root.add(bol);
  try{joue('hero','assis','fatigue');cut([7.3,1.95,2.3],[4.9,1,-.5],33);glide([6.7,1.62,1.75],[4.88,1.06,-.42],31,420);yield* fade(0,30);joue('hero','assis_mange');yield* wait(60);yield* dit(1,'assis_parle','joie',{cam:false});joue(M,'assis','joie');joue('hero','assis','content');
   const i=yield* choix('soir1_a','soir1_b','soir1_c');flag('raconte',i+1);cut([3.1,1.6,1.9],[4.86,1.2,-1.5],30);if(i===2){yield* dit('2c','assis_parle','surprise',{cam:false});joue(M,'assis','bas');yield* wait(70);yield* dit('3c','assis_parle','inquiet',{cam:false})}else{yield* dit('2'+'ab'[i],'assis_parle',i?'doux':'rire',{cam:false});yield* dit('3'+'ab'[i],'assis_parle','content',{cam:false})}
   if(flag('interview')){joue('hero','assis_parle','surprise');yield* wait(26);joue('hero','assis');yield* dit(4,'assis_parle','surprise',{cam:false})}joue(M,'assis','joie');yield* dit(5,'assis_parle','content',{cam:false});yield* fade(1,30)}
  finally{bol.removeFromParent()}
  finScene();Partie.lier(P(),M,3);yield* nuitee();etape('coach');yield* matin();
 }
 // Deuxième jour : la cour, les pavillons, dix portes ouvertes.
 function* matin(){
  yield* R.aller('academie',0,96,N);H().visible=false;scene(un('ren',{x:1.8,z:93.6,dir:O}),un('mei',{x:-1.8,z:93.6,dir:E}),un('accueil',{x:0,z:90.4,dir:S,geste:'tablette'}),un('naoki',{x:0,z:92.1,dir:N}));cut([0,34,128],[0,2,10],50);glide([0,20,118],[0,3,40],48,230);yield* fade(0,30);yield* wait(170);H().visible=true;place('hero',0,94,N);cut([3.6,1.9,97.4],[0,1.35,92],38);
  // Un garçon, de dos. On ne sait pas encore qui c'est.
  const X={nom:'nom_voix',cam:false},A='accueil';cut([3.5,1.8,91.6],[0,1.35,91.2],38);yield* say(A,'ins_1',{cam:false,geste:'tablette',humeur:'calme',a:'naoki'});yield* say('naoki','ins_2',{...X,geste:'attente',humeur:'calme',a:A});yield* say(A,'ins_3',{cam:false,geste:'hausse',humeur:'triste',a:'naoki'});yield* say('naoki','ins_4',{...X,geste:'incline',humeur:'calme',a:A});
  regarde('naoki',null);va('naoki',[[-4,88],[-22,74]],{run:true,wait:false}).next();yield* wait(50);yield* say('mei','ins_5',{geste:'tablette',humeur:'calme',a:'ren'});R.who('naoki').visible=false;cut([3.6,1.9,97.4],[0,1.35,92],38);
  yield* say('accueil','voie_1',{cam:false,geste:'tablette',humeur:'content'});yield* say('accueil','voie_2',{cam:false,geste:'montre',humeur:'content'});yield* say('ren','voie_3',{geste:'enthousiaste',humeur:'joie'});yield* say('mei','voie_4',{geste:'parle',humeur:'calme'});yield* say('ren','voie_5',{geste:'hausse',humeur:'rire',a:'mei'});yield* finFondu(()=>R.suivreMoi());
 }
 return {
  buts:{ceremonie:['academie',0,-50],galerie:['galerie',0,-1.6]},
  declencheurs:[o.zone('academie',-13,13,-58,-44,p=>p.etape==='ceremonie',ceremonie),o.zone('galerie',-4,4,-4,1.4,p=>p.etape==='galerie',portrait)],
  bloque:(ici,vers,e)=>ici==='academie'&&vers==='scolaire'&&['ceremonie','galerie'].includes(e)?o.pense('avant_fin'):null,
  soiree,matin
 };
};
