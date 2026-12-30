'use strict';
// HISTOIRE, ACTE 1, CHAPITRE 3 : BIENVENUE À SEICHŌ. La cérémonie dans l'amphithéâtre, la galerie des champions, le portrait, puis la première soirée à la maison.
const chapitreRentree=o=>{
 const R=recit,{un}=distribution,{wait,fade,cut,glide,say,choix,va,place,joue,tourne,regarde}=R,{scene,finScene,finFondu,flag,H,P,etape,escorte,nuitee}=o,{PI,sin,cos,floor}=Math,S=-PI/2,N=PI/2,E=0,O=PI;
 const eleve=n=>distribution.eleve(n),gradin=(i,j)=>{const a=PI+.32+(PI-.64)*(i+.5)/11,r=13.6+j*1.7;return {x:r*cos(a),z:-64+r*sin(a),y:.5+j*.55,dir:Math.atan2(sin(a),-cos(a))}};
 // On s'assoit au bord du gradin suivant, les pieds sur le sien.
 // Le public : assis sur les gradins, tourné vers la scène. Cinq places restent libres au premier rang.
 const public_=()=>[...Array(33)].map((_,n)=>{const i=n%11,j=floor(n/11);if(!j&&i>1&&i<7)return null;const g=gradin(i,j);return {id:'cer'+n,look:eleve(70+n),...g,geste:'assis',foule:true}}).filter(Boolean);

 // ── LA CÉRÉMONIE.
 function* ceremonie(){
  const A='aoki',Y='yara',dit=(id,k,geste,humeur,q={})=>say(id,'cer_'+k,{geste,humeur,...q}),places={hero:gradin(5,0),ren:gradin(5.52,0),mei:gradin(4.48,0)};
  yield* fade(1,20);R.suivreMoi();scene(un(A,{x:0,z:-65.4,y:.3,dir:N,geste:'attente'}),un('ren',{...places.ren}),un('mei',{...places.mei}),...RANG.map(id=>un(id,{...aSaPlace(id),geste:'dos'})),bavard(1),bavard(2),...FIGURANTS(),...public_());
  const assis=()=>{for(const [id,g] of Object.entries(places)){place(id,g.x,g.z,g.dir,{y:g.y,haut:0});joue(id,'assis','content')}};assis();
  cut([0,9,-40],[0,1.6,-72],48);glide([5.6,3.2,-56.6],[0,1.8,-70],46,230);yield* wait(4);yield* fade(0,30);sound('hist',0,.5,'murmure');yield* wait(150);
  cut([2.4,2.3,-69.4],[0,1.75,-65.4],34);yield* dit(A,1,'attente','calme',{cam:false});cut([-1.5,2.1,-68.6],[0,1.85,-65.4],28);yield* dit(A,2,'parle','calme',{cam:false,lent:true});yield* dit(A,3,'montre','content',{cam:false});
  yield* wait(20);cut([3.4,2.5,-70],[0,1.7,-65.4],36);yield* dit(A,4,'explique','calme',{cam:false});sound('hist',0,.9,'murmure');cut([.4,1.9,-71.6],[.2,1.45,-77],36);joue('ren','assis_parle','surprise');yield* dit('ren',5,'assis_parle','surprise',{cam:false,a:'mei'});joue('ren','assis');yield* dit('mei',6,'assis_parle','calme',{cam:false,a:'ren'});joue('mei','assis');
  cut([2.4,2.3,-69.4],[0,1.75,-65.4],34);yield* dit(A,7,'incline','calme',{cam:false});cut([1.6,1.8,-73],[1,1.4,-77],32);yield* dit('ren',8,'assis_parle','inquiet',{cam:false,a:'mei'});joue('ren','assis');cut([-1.5,2.1,-68.6],[0,1.85,-65.4],28);yield* dit(A,9,'dos','content',{cam:false});sound('hist',0,.7,'bravo');place(A,-1.6,-65.4,N,{y:.3});cut([-.4,1.5,-70.4],[0,3.1,-56],50);glide([.4,1.7,-69.8],[0,3.3,-56],50,200);yield* dit(A,10,'explique','content',{cam:false});
  yield* demonstrations(A,dit,assis);
  // Une règle : Ren l'explique à tout le monde, et l'oublie devant tout le monde.
  place(A,0,-62.4,N,{y:.3});cut([-1.5,2.1,-67.6],[0,1.85,-62.4],30);yield* dit(A,'s1','explique','calme',{cam:false});cut([.4,1.9,-71.6],[.2,1.45,-77],36);joue('ren','assis_parle','joie');yield* dit('ren','s2','assis_parle','joie',{cam:false,a:A});
  yield* fade(1,12);place('arun',2.3,-64,O,{y:.3});place('ren',-2.3,-64,E,{y:.3});joue('arun','attente','calme');joue('ren','levite','joie');R.who('ren').extra=distribution.spark.levite;cut([.2,2.1,-71.4],[.1,1.45,-63.4],40);yield* fade(0,12);joue('arun','incline','calme');yield* wait(30);joue('ren','tir','decide');yield* wait(12);
  joue(A,'tend','ferme');joue('ren','recule','surprise');yield* dit(A,'s3','tend','ferme',{cam:false});yield* dit(A,'s4','attente','calme',{cam:false});cut([.2,1.9,-66.8],[-2.2,1.6,-64],32);yield* dit('ren','s5','nuque','timide',{cam:false,a:A});cut([.2,2.1,-71.4],[.1,1.45,-63.4],40);yield* dit(A,'s6','explique','calme',{cam:false});
  // Ils se saluent : le champ s'ouvre entre eux, et le ballon s'y écrase sans toucher personne.
  joue('ren','incline','calme');joue('arun','incline','calme');yield* wait(44);let ouvert=0,vol=0;sound('hist',0,.8,'spark');o.fx(t=>vfx.film(t,(q,s,M)=>{ouvert=Math.min(1,ouvert+.04);q(M.RING,0,1.5,-64,6.6*ouvert,6.6*ouvert,6,.2,{alpha:.55});q(M.CIRCLE,0,1.5,-64,6.4*ouvert,6.4*ouvert,0,(t*.12)%1,{alpha:.3});if(!vol)return;vol=Math.min(1,vol+.02);if(vol<.35)q(M.ORB,-1.8+9*vol,1.7,-64,.6,.6,0,0);else if(vol<1){const u=(vol-.35)/.65;q(M.BURST,1.4,1.7,-64,3*u,3*u,0,u)}}));
  joue('arun','garde','calme');joue('ren','levite','content');yield* dit(A,'s7','incline','content',{cam:false});R.who('ren').extra=null;joue('ren','tir','decide');yield* wait(12);vol=.01;yield* wait(18);sound('hist',0,.8,'choc');yield* wait(50);sound('hist',0,.7,'bravo');yield* fade(1,10);o.fx(null);assis();ranger('arun');yield* fade(0,8);
  // Il faut quelqu'un.
  place(Y,0,-64.6,N,{y:.3});cut([1.8,1.9,-69.8],[0,1.5,-64.6],36);joue(Y,'danse','joie');yield* wait(40);yield* dit(Y,11,'enthousiaste','joie',{cam:false});cut([.4,1.9,-71.6],[0,1.45,-77],36);const cache=yield* choix('cer_a','cer_b');let n=3;
  if(cache){joue('hero','main_visage','timide');yield* wait(30);yield* dit(Y,'12',"montre",'joie');yield* fade(1,12);place('ren',1.6,-64.6,O,{y:.3});tourne('ren',Y);joue('ren','timide','surprise');tourne(Y,'ren');cut([.8,1.9,-70.6],[.8,1.4,-64.6],38);yield* fade(0,12);yield* dit('ren','12r','hausse','inquiet',{cam:false});for(const g of ['danse','levite','danse','essouffle']){joue(Y,'danse','joie');joue('ren',g,g==='essouffle'?'fatigue':'surprise');yield* wait(44)}yield* dit(Y,'13c','rit','rire',{cam:false});sound('hist',0,.9,'bravo')}
  else{yield* fade(1,12);place('hero',-1.7,-64.6,N,{y:.3});joue('hero','attente','timide');place(Y,1.5,-64.6,N,{y:.3});cut([0,2,-71],[0,1.45,-64.6],38);yield* fade(0,12);yield* dit(Y,'12b','explique','joie',{cam:false});cut([0,2,-71],[0,1.45,-64.6],38);const f=yield* R.ouvrir(jeux.mimer({qui:Y,gestes:{up:'montre_haut',down:'genou',left:'danse',right:'tend'},suites:[3,4]}));n=f<2?1:2;
   joue('hero',n<2?'victoire':'nuque',n<2?'joie':'timide');sound('hist',0,1,'bravo');yield* wait(30);yield* dit(Y,n<2?'13a':'13b',n<2?'pense':'rit',n<2?'surprise':'rire',{cam:false});if(n<2){flag('aisance',(flag('aisance')||0)+1);cut([1.2,1.8,-73.2],[-1,1.4,-77],32);joue('mei','assis_parle','surprise');yield* wait(60)}Partie.lier(P(),Y,4)}
  flag('ceremonie',n);yield* fade(1,12);assis();ranger(Y);place(A,0,-65.4,N,{y:.3});cut([2.4,2.3,-69.4],[0,1.75,-65.4],34);yield* fade(0,12);
  yield* dit(A,'f1','explique','calme',{cam:false,lent:true});cut([-1.5,2.1,-68.6],[0,1.85,-65.4],28);yield* dit(A,'f2','tend','content',{cam:false,lent:true});sound('hist',0,.9,'bravo');yield* dit(A,14,'incline','content',{cam:false});yield* fade(1,20);
  yield* drapeaux(dit);
  etape('galerie');finScene();place('hero',0,-46,S);escorte();R.rendre();monde.shot=null;monde.suivre(R.L,H(),true);yield* fade(0,18);
 }

 // ── LES QUATRE FAMILLES. Les coachs attendent derrière la scène, chacun sous son drapeau ; chaque famille monte à son tour.
 const RANG=['aya','lin','yara','arun','nael','teo','malo','mako','venus','alessia'],aSaPlace=id=>({x:[-5.2,-4.3,-3.4,-2.2,1.7,2.5,3.3,4.1,4.9,5.6][RANG.indexOf(id)],z:-58.7,y:.3,dir:N}),ranger=id=>{const g=aSaPlace(id);place(id,g.x,g.z,g.dir,{y:g.y,haut:0});joue(id,'dos','content');R.who(id).extra=null};
 // Deux élèves du premier rang, qui parlent pendant les discours.
 const bavard=n=>({id:'cer_e'+n,look:eleve(50+n),nom:'eleve',coul:'#d8e4ff',timbre:1.15+.12*n,...gradin([0,3,2][n],0),geste:'assis',humeur:'calme'});
 const FIGURANTS=()=>[['k1',61,'kimono','#fffaf0','#9c1426'],['k2',62,'kimono','#fffaf0','#9c1426'],['b',63,'debardeur','#1c1720','#f07a12'],['d1',64,'sport','#ff2fa6','#1fd8cf'],['d2',65,'sport','#5a22b8','#ff2fa6']].map(([k,n,haut,c,accent])=>({id:'cer_'+k,look:distribution.passant(n,{adulte:false,haut,bas:haut==='kimono'?'pantalon':'short',teintes:{haut:c,accent,bas:haut==='kimono'?'#fffaf0':'#26346a'}}),x:0,z:-58.6,y:.3,dir:N,geste:'attente',humeur:'decide',visible:false}));
 // La peinture gagne les gradins, une travée après l'autre. Rien n'en reste ensuite.
 const fresque=()=>{const T=monde.T,g=new T.Group(),couleurs=[0x5a22b8,0xff2fa6,0xff8a3a,0xffd23a,0x1fd8cf];g.travees=[...Array(16)].map((_,i)=>{const b=new monde.Moule(),h=new T.Group(),a0=PI+.24+(PI-.48)*i/16,a1=PI+.24+(PI-.48)*(i+1)/16;
   for(let j=0;j<5;j++){const r=12+j*1.7,y=.5+j*.55,Q=(q,a,y)=>[q*cos(a),y,-64+q*sin(a)],c=couleurs[(j+Math.round(1.6+1.6*sin(i*.8)))%5];b.quad(Q(r+1.7,a0,y+.025),Q(r-.02,a0,y+.025),Q(r-.02,a1,y+.025),Q(r+1.7,a1,y+.025),c);b.quad(Q(r-.025,a1,0),Q(r-.025,a1,y+.02),Q(r-.025,a0,y+.02),Q(r-.025,a0,0),c)}
   b.mesh(h);h.visible=false;g.add(h);return h});R.L.root.add(g);return g};
 function* demonstrations(A,dit,assis){
  let film=null,t0=null;o.fx(t=>{if(!film)return;t0??=t;vfx.film(t,(q,s,M)=>film(q,M,t-t0,t))});const effet=f=>{film=f;t0=null},{min,max}=Math,C=familles.COULEURS;
  const annonce=function*(k){effet(null);place(A,0,-65.4,N,{y:.3});cut([1.9,2.2,-69.2],[0,1.8,-65.4],34);yield* dit(A,k,'explique','content',{cam:false});place(A,-6.6,-66.4,.5,{y:.3});joue(A,'dos','content')};
  // La Voie : quatre personnes, un seul geste. Un cercle s'ouvre derrière elles à chaque frappe.
  yield* annonce('v1');const voie=['aya','lin','cer_k1','cer_k2'];voie.forEach((id,i)=>{place(id,[-1.1,1.1,-3.1,3.1][i],[-64.6,-64.6,-63,-63][i],N,{y:.3,seed:0});joue(id,'incline','calme')});cut([0,1.7,-72.4],[0,2,-63],40);glide([0,2.5,-70.6],[0,1.9,-63],38,300);yield* wait(44);
  for(const id of voie)joue(id,'katas','decide');effet((q,M,k,t)=>{const u=((t%1.6)/1.6),e=min(1,k*1.4);q(M.CIRCLE,0,2.1,-61.6,6.2*e,6.2*e,17,0,{alpha:.8});q(M.RING,0,2.1,-61.8,7*u,7*u,17,u);for(let i=0;i<10;i++)q(M.SHARD,5*sin(i*2.4+1),.5+((k*.6+i*.31)%1)*3.4,-62.6+cos(i*1.7),.16,.26,17,0,{rot:k*2+i,alpha:.9})});
  for(let i=0;i<4;i++){sound('hist',0,.6,'elan');yield* wait(48)}effet(null);for(const id of voie)joue(id,'incline','calme');sound('hist',0,.75,'bravo');cut([-3.6,1.9,-69.6],[-7,1.5,-75.2],34);yield* dit('cer_e2','v2','assis_parle','surprise',{cam:false,a:'cer_e1'});ranger('aya');ranger('lin');for(const id of voie.slice(2))R.who(id).visible=false;
  // Le Ring : ils se saluent, puis tout va très vite. Le dernier poing s'arrête à un doigt du nez.
  yield* annonce('r1');const X='cer_b';place('arun',1.5,-64,O,{y:.3});place(X,-1.5,-64,E,{y:.3});joue('arun','incline','calme');joue(X,'incline','decide');cut([0,1.9,-70],[0,1.5,-64],40);yield* wait(50);joue('arun','garde','calme');joue(X,'garde','decide');yield* wait(34);
  joue(X,'katas','decide');place(X,-.75,-64,E,{y:.3});let coup=0;effet((q,M,k)=>{const u=min(1,(k-coup)*2.6);if(coup)q(M.BURST,.35,1.75,-64.3,2.3*u,2.3*u,3,u);q(M.RING,0,.35,-64,5,-5,3,(k*.7)%1,{alpha:.5})});cut([-2.8,1.9,-69],[.2,1.7,-64],36);for(let i=0;i<3;i++){coup=.01+i*.62;sound('hist',0,.7,'choc');yield* wait(37)}
  joue('arun','tend','decide');place('arun',.42,-64,O,{y:.3});joue(X,'recule','surprise');cut([.3,2,-69.4],[-.1,1.8,-64],32);effet((q,M,k)=>{const u=min(1,k*1.1);q(M.RING,-.1,1.72,-63.2,4.6*u,4.6*u,3,u);for(let i=0;i<7;i++)q(M.STREAK,-.5-2.6*u,1.1+i*.2,-64.2,1.6,.12,3,u,{rot:PI})});sound('hist',0,1,'choc');yield* wait(64);effet(null);joue('arun','incline','content');joue(X,'incline','rire');sound('hist',0,.6,'bravo');yield* wait(40);
  place('arun',-1.9,-60.4,O,{y:.3});R.who(X).visible=false;tourne('aya','arun');tourne('arun','aya');cut([-3.4,1.9,-67.4],[-3.5,1.65,-59.6],36);yield* dit('aya','r2','attente','content',{cam:false,a:'arun'});yield* dit('arun','r3','parle','content',{cam:false,a:'aya'});ranger('arun');ranger('aya');
  // Le Stade : la salle applaudit avant que quelqu'un ait bougé.
  yield* annonce('t1');sound('hist',0,1,'bravo');cut([-3.6,1.9,-69.6],[-7,1.5,-75.2],34);yield* dit('cer_e1','t2','assis_parle','joie',{cam:false,a:'nael'});cut([.4,1.9,-71.6],[.2,1.45,-77],36);yield* dit('ren','t3','assis_parle','surprise',{cam:false,a:'mei'});joue('ren','assis','joie');
  const passe=function*(id,geste,extra,haut,peint){place(id,-.4,-64.2,N,{y:.3,haut});joue(id,geste,'joie');R.who(id).extra=extra;const g=id==='mako';cut([g?2.8:2.2,1.6,-71.6],[0,1.75+haut,-64.2],38);glide([-2.2,2,-70.6],[0,1.8+haut,-64.2],37,84);effet(peint);sound('hist',0,.9,'spark');yield* wait(46);sound('hist',0,.7,'choc');yield* wait(38);ranger(id)};
  const S4=distribution.spark;yield* passe('nael','levite',S4.levite,0,(q,M,k,t)=>{const u=min(1,k);for(let i=0;i<3;i++)q(M.BOLT,-1.6+i*1.5,3,-63.4,.7,3.6,1,.2,{seed:i+Math.floor(t*9)});q(M.RING,0,.36,-64.2,6*u,-6*u,1,u)});
  yield* passe('teo','jongle',S4.ballonpied,0,(q,M,k)=>{for(let i=0;i<8;i++)q(M.STREAK,-3+((k*5+i*.8)%6),1+.35*i,-63.4,1.4,.14,1,.2);const u=min(1,max(0,k-.6)*1.6);q(M.BURST,.6,2,-63.6,4*u,4*u,2,u)});
  yield* passe('malo','poings',null,0,(q,M,k)=>{const u=min(1,max(0,k-.5)*1.4);q(M.CRACK,0,.36,-64.2,7*u,-4*u,3,u);q(M.RING,0,.36,-64.2,8*u,-8*u,1,u);for(let i=0;i<8;i++)q(M.SMOKE,3.4*u*cos(i*.8),.6,-64.2+3*u*sin(i*.8),1,.9,1,u)});
  yield* passe('mako','nage',null,1.1,(q,M,k)=>{const e=min(1,k*2);q(M.BUBBLE,-.4,2.5,-64,4.6*e,4.6*e,7,0,{alpha:.8});for(let i=0;i<14;i++)q(M.ORB,2.2*sin(i*2.4+k),.6+((k*.7+i*.17)%1)*3.4,-63.8+cos(i),.22,.22,7,0)});
  effet(null);sound('hist',0,1,'bravo');place(A,-6.6,-66.4,.5,{y:.3});cut([.4,3.4,-68.6],[0,1.3,-77],50);yield* wait(80);
  // L'Atelier : des élèves se lèvent déjà. Puis plus personne ne bouge.
  yield* annonce('a1');cut([-3.6,1.9,-69.6],[-7,1.5,-75.2],34);yield* dit('cer_e1','a2','assis_parle','content',{cam:false,a:'cer_e2'});joue('cer_e1','assis');yield* dit('cer_e2','a3','assis_parle','plisse',{cam:false,a:'cer_e1'});joue('cer_e2','assis','plisse');
  place('venus',1,-64.4,E,{y:.3});place('teo',2.8,-62.8,O,{y:.3});tourne('teo','venus');tourne('venus','teo');joue('venus','attente','calme');cut([4,2,-70.4],[1.8,1.75,-63.6],34);yield* dit('teo','rouge_1','hausse','rire',{cam:false,a:'venus'});joue('teo','hanches');cut([2.6,2.3,-70.4],[1.4,2.05,-64.2],30);yield* dit('venus','rouge_2','attente','calme',{cam:false,a:'teo'});yield* dit('venus','rouge_3','tend','malin',{cam:false,a:'teo'});ranger('teo');
  const mur=fresque();try{place('venus',1.7,-64,N,{y:.3});place('alessia',-1.7,-64,N,{y:.3});place('cer_d1',-3.6,-62.6,N,{y:.3});place('cer_d2',3.6,-62.6,N,{y:.3});joue('alessia','peint','decide');joue('venus','tend','decide');joue('cer_d1','danse','joie');joue('cer_d2','danse','joie');cut([0,1.8,-70],[0,1.8,-63.4],42);
   effet((q,M,k)=>{const e=min(1,k*.45);for(const [x,c,r] of [[-1.7,10,1],[1.7,9,-1]])for(let i=0;i<5;i++){const u=min(1,max(0,k*.7-i*.22));if(u>0&&u<1)q(M.STREAK,x,1.6+.3*i,-64.6,7*u,1.1,c,u*.7,{rot:r>0?PI-.3-.35*i:.3+.35*i})}
    for(let i=0;i<120;i++){const u=(k*.16+i*.0618)%1,r=(3+13*((i*.37)%1))*e,a=i*2.4+k*.25,h=5.6*(1-u)+.5;q(i%4?M.SHARD:M.GLOW,r*cos(a),h,-64+r*sin(a)*(i%3?1:-.4),i%4?.2:.45,i%4?.13:.45,[9,10,6,9,5][i%5],0,{rot:a+k*1.4,alpha:min(1,(1-u)*4)})}});
   sound('hist',0,.9,'elan');yield* wait(70);cut([0,5.4,-55.6],[0,1.2,-74],54);glide([0,3.2,-60.2],[0,1.9,-76],52,230);for(let i=0;i<8;i++){mur.travees[7-i].visible=mur.travees[8+i].visible=true;sound('hist',0,.35+.05*i,i%2?'spark':'souffle');yield* wait(17)}yield* wait(70);
   // Un silence. C'est Malo qui applaudit le premier.
   for(const n of [1,2]){const b=bavard(n);place(b.id,b.x,b.z,b.dir,{y:b.y});joue(b.id,'assis','surprise')}cut([-3.6,1.9,-69.6],[-7,1.5,-75.2],30);yield* wait(80);yield* dit('cer_e2','a4','assis_parle','malin',{cam:false,a:'cer_e1'});cut([3.2,2.1,-64.6],[3.3,1.85,-58.7],36);joue('malo','applaudit','joie');yield* wait(50);sound('hist',0,1,'bravo');for(const id of ['yara','teo','nael'])joue(id,'applaudit','joie');cut([1.6,3,-66.8],[0,1.4,-77],50);yield* wait(100);yield* fade(1,12)}finally{mur.removeFromParent();o.fx(null)}
  for(const id of ['cer_d1','cer_d2'])R.who(id).visible=false;for(const id of RANG)ranger(id);assis();yield* fade(0,12);
 }
 // ── LES DRAPEAUX. Tout le monde s'en va ; l'étoile du sac passe d'un drapeau à l'autre et ne s'arrête devant aucun.
 function* drapeaux(dit){
  scene(un('ren',{x:3.1,z:-61.6,dir:S}),un('mei',{x:-2.4,z:-61.2,dir:S}));for(const id of RANG){const h=R.who(id);if(h)h.visible=false}place('hero',0,-59.4,S,{haut:0});for(const id of ['hero','ren','mei'])joue(id,'attente','calme');const X=[-9.8,-4.9,4.9,9.8];let t0=null;const etoile=new monde.T.Group(),b=new monde.Moule();b.lum(()=>{b.etoile(0,0,0,.8,0xffc93a,.1);for(const z of [-.08,.08])b.etoile(0,0,z,.42,0xffffff,.1)});b.mesh(etoile);R.L.root.add(etoile);
  o.fx(t=>vfx.film(t,(q,s,M)=>{t0??=t;const k=(t-t0)*60,n=Math.min(1,k/70),i=Math.min(3.999,Math.max(0,(k-70)/62)),a=X[floor(i)],b=X[Math.min(3,floor(i)+1)],u=(i%1)**3,fin=Math.min(1,Math.max(0,(k-330)/70)),f=1-(1-fin)**2;let x=a+(b-a)*u,y=4.2+.3*sin(k*.09),z=-55.4;x=x*n;y=1.9+(y-1.9)*n;z=-59.2+(z+59.2)*n;x=x*(1-f)+(.9*cos(k*.08))*f;y=y*(1-f)+2.35*f;z=z*(1-f)+(-59.4+.7*sin(k*.08))*f;
   const c=k>70&&k<318?familles.COULEURS[familles.LISTE[floor(i)]].vfx:4;q(M.GLOW,x,y,z,1.5,1.5,c,0);etoile.position.set(x,y,z);etoile.rotation.set(0,.5*sin(k*.05),.3*sin(k*.07));for(let j=1;j<6;j++)q(M.SHARD,x-.16*j*(b>a?1:-1)*(1-f),y+.1*sin(j+k*.2),z,.12,.08,4,0,{alpha:1-j/6})}));
  cut([0,1.5,-66],[0,3.4,-54.4],56);glide([0,1.9,-64.4],[0,3.7,-54.4],54,240);yield* fade(0,20);sound('hist',0,.5,'spark');yield* wait(330);cut([1.6,1.8,-62.6],[0,1.75,-59.4],36);sound('hist',0,.4,'souffle');yield* wait(46);
  joue('hero','ecoute','surprise');yield* dit('mei','e1','pense','surprise',{a:'hero'});yield* dit('ren','e2','hausse','rire',{a:'hero'});yield* fade(1,16);o.fx(null);etoile.removeFromParent();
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
