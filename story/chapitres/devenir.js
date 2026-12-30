'use strict';
// HISTOIRE, ACTE 1, CHAPITRE 10 : CE QUE JE VEUX DEVENIR. Des dossiers bien rangés, trois combats, deux gestes dans la même main. Puis une cuisine, une phrase, et un tableau.
// Gagner ou perdre, l'histoire continue ; ce qui change, c'est qui a arrêté quoi. Personne n'explique les couleurs.
const chapitreDevenir=o=>{
 const R=recit,{un,gens,COACHS}=distribution,eleve=(n,q)=>({look:distribution.eleve(n),...q}),{wait,fade,cut,glide,say,choix,va,place,joue,tourne,regarde}=R,{scene,finScene,flag,H,P,etape,escorte,nuitee,zone}=o,{PI,sin,cos,min,floor}=Math,S=-PI/2,N=PI/2,E=0,O=PI,A='null1',B='null2',C='ohm';
 const dit=(id,k,g,m,q)=>say(id,'dev_'+k,{geste:g,humeur:m,...q}),adulte=()=>o.adulte();
 const petits=()=>[un('leo',{x:-3.8,z:-10.7,dir:S,geste:'assis',humeur:'content'}),eleve(31,{id:'jeune1',nom:'eleve',x:-6.2,z:-10.7,dir:S,geste:'assis',humeur:'bas'}),eleve(47,{id:'jeune2',nom:'eleve',x:-8.6,z:-10.7,dir:S,geste:'assis',humeur:'fatigue'})];
 const masques=(a={},b={},c={})=>[un(A,{x:0,z:-5,dir:N,geste:'dos',humeur:'calme',...a}),un(B,{x:-2.3,z:-4.4,dir:N,humeur:'calme',...b}),un(C,{x:2.1,z:-4.4,dir:N,geste:'tablette',humeur:'content',...c})];

 // ── Derrière la vitre.
 function* dossiers(){
  R.suivreMoi();yield* fade(1,10);if(flag('climax')){scene(...petits(),...masques(),un('mei',{x:1.7,z:-9.2,dir:S}),un('ren',{x:-1.6,z:-9.2,dir:S}));place('hero',.1,-9.4,S);cut([1.5,1.75,-11.8],[0,1.35,-6],46);yield* fade(0,12);yield* combats();return}
  scene(...petits(),un('mei',{x:4.6,z:-9.5,dir:N,geste:'incline'}),un('ren',{x:6.2,z:-9.4,dir:N}));place('hero',3.1,-9.4,N);cut([2.2,2.3,-12.9],[4.7,1.35,-9.4],50);yield* fade(0,16);
  yield* dit('mei','1','incline','plisse',{cam:false});yield* dit('ren','2','hausse','inquiet',{cam:false});yield* dit('mei','3','montre_objet:dossier','inquiet',{cam:false});yield* dit('ren','4','montre_objet:dossier','surprise',{cam:false});
  cut([4.6,1.8,-8.6],[6.3,2.2,-13.8],46);glide([6.1,2.3,-10.8],[6.6,2.45,-13.8],32,190);yield* wait(150);yield* dit('mei','5','attente','surprise',{cam:false});yield* dit('mei','6','attente','inquiet',{cam:false,lent:true});R.shoot('hero',null,'gros');joue('hero','recule','inquiet');yield* wait(56);
  cut([-1.4,2,-7.9],[-6,1,-11],44);tourne('mei','leo');tourne('ren','leo');yield* dit('leo','7','assis_parle','joie',{cam:false});yield* dit('jeune1','8','assis_parle','bas',{cam:false});yield* dit('jeune2','9','assis','fatigue',{cam:false,lent:true});yield* wait(30);
  sound('hist',0,.8,'porte');yield* fade(1,5);scene(...petits(),...masques(),un('mei',{x:1.7,z:-9.2,dir:S}),un('ren',{x:-1.6,z:-9.2,dir:S}));place('hero',.1,-9.4,S);cut([1.5,1.75,-11.8],[0,1.35,-6],46);yield* fade(0,6);
  yield* dit(A,'10a','dos','doux',{cam:false});yield* dit('ren','10b','recule','inquiet',{a:'hero'});yield* dit(A,'10','dos','calme');yield* dit(A,'11','explique','calme',{plan:'epaule'});const i=yield* choix('dev_a','dev_b');flag('null_question',i+1);
  if(i){yield* dit(A,'12b','attente','calme',{plan:'gros',lent:true});yield* dit(A,'13','incline','calme')}else yield* dit(A,'12a','explique','calme');
  // Chaque geste appris chez un autre coach a été vu (apprendre.js).
  if(flag('eux_vus')>1)yield* say(A,'dev_13b',{geste:'montre',humeur:'calme',mots:{n:flag('eux_vus')}});
  yield* dit(B,'14','porte:carton','calme');joue('ren','poings','decide');yield* dit('ren','15','poings','decide',{a:B,plan:'gros'});yield* dit(B,'16','incline','calme',{a:'hero'});yield* combats();
 }
 const duel=(id,style,q)=>combat.duel({qui:id,look:gens[id].look,nom:'story.nom_'+id,style,arene:'dojo',recit:true,vies:1,xp:80,jetons:3,...q}),autres=n=>n===P().style||n>8;

 function* combats(){
  // Un : Basalte. Il range avant, il range après. climax : le nombre de combats déjà faits, pour reprendre au bon endroit après avoir quitté.
  const fait=flag('climax')||0;if(!fait){const r1=yield* duel(B,3,{niveau:1});if(r1.abandon)return;etapes(1);yield* reprendre();cut([-1.1,2,-7.3],[-2.3,1.8,-4.4],44);yield* dit(B,r1.gagne?'17a':'17b',r1.gagne?'incline':'tend',r1.gagne?'surprise':'calme',{cam:false})}
  const h=H(),g=o.voie().GESTES;let n=(flag('deuxieme')||0)-1;if(fait<2){
  // Ohm allume son appareil. Le geste qu'on fait depuis des semaines ne répond plus.
  yield* dit(C,'18','enthousiaste','joie',{plan:'gros'});yield* dit(A,'19','attente','plisse',{a:C,plan:'gros'});yield* dit(C,'20','tablette','rire',{plan:'gros'});brouille(true);sound('hist',0,1,'brouille');vibrate(0,20,400);cut([5.4,2.2,-7],[9.2,1.4,-10.2],44);yield* wait(70);R.shoot('hero',null,'epaule');
  joue('hero',g[P().style].left,'decide');for(let n=0;n<70&&!R.skip;n++){h.teinte=cine.nues[P().style];h.eclat=n<34?.02*n:n%7<3?.5:0;if(n===36){sound('fizzle');joue('hero','recule','surprise')}yield}h.eclat=0;
  yield* dit(C,'21','enthousiaste','joie',{plan:'gros'});yield* dit('ren','22','montre_objet:ballon','inquiet');yield* dit('mei','23','poings','decide',{plan:'gros'});
  // Un geste qu'on a regardé, refait, raté peut-être : il est resté quelque part.
  const L=[...new Set([...Array(9).keys()].sort((a,b)=>souvenir(b)-souvenir(a)))].filter(n=>!autres(n)).slice(0,4),k=yield* choix(...L.map(n=>'='+tr(fighters[n].sport)));n=L[k];flag('deuxieme',n+1);
  tourne('hero',C);R.shoot('hero',null,'epaule');joue('hero',g[n].down,'decide');yield* wait(30);joue('hero',g[n].left,'decide');sound('hist',0,.9,'spark');for(let i=0;i<64&&!R.skip;i++){h.teinte=cine.nues[n];h.eclat=.7*sin(min(1,i/40)*PI/2);yield}joue('mei','attente','surprise');yield* wait(20);h.eclat=0;
  const r2=yield* duel(C,P().style===4||n===4?0:4,{niveau:.9,vies:2,xp:100,accord:{autre:n,cuirasse:3}});if(r2.abandon){brouille(false);return}etapes(2);yield* reprendre();if(r2.gagne)yield* dit(C,'24a','main_visage','surprise');else{joue('ren','tire:cable','decide');yield* dit('ren','24b','tire:cable','content')}
  flag('brouilleur_hs',true);brouille(false);sound('hist',0,1,'choc');vibrate(0,30,200);cut([5.4,2.2,-7],[9.2,1.2,-10.2],44);yield* wait(60);
  }
  // Les deux gestes reviennent en même temps. Et le reste avec.
  scene(...petits(),...masques({x:0,z:-6.2,geste:'scanne',outil:'scanner'},{x:-3.1},{x:3.2,z:-4,geste:'recule',humeur:'surprise'}),un('mei',{x:2.4,z:-9.8,dir:O}),un('ren',{x:-2.2,z:-9.8,dir:E}));place('hero',0,-9.6,S);cut([2.4,1.5,-6.6],[0,1.25,-9.6],38);glide([1.7,1.35,-7.2],[0,1.3,-9.6],33,260);joue('hero',g[P().style].left,'decide');let u=0;
  o.fx(t=>{u=min(1,u+.012);const y=1.15;vfx.film(t,(q,s,M)=>{for(let i=0;i<9;i++){const a=t*1.6+i*PI*2/9,r=(.7+.5*sin(t*2+i))*u;q(M.STAR,h.x+r*cos(a),y+.7*sin(a*2+i)*u,h.z+r*sin(a),.2*u,.2*u,i,0,{rot:t*3+i});q(M.STREAK,h.x+r*cos(a-.3),y+.7*sin(a*2+i-.4)*u,h.z+r*sin(a-.3),.8*u,.07,i,.2,{seed:i})}q(M.GLOW,h.x,y,h.z,3.2*u,3.2*u,floor(t*5)%9,0,{alpha:.55})})});
  for(let i=0;i<150&&!R.skip;i++){h.teinte=cine.nues[floor(i/6)%9];h.eclat=.6*min(1,i/50);if(i===60)joue('hero',g[n].right,'surprise');if(i===10||i===70)sound('hist',0,.9,'spark');yield}
  yield* dit(C,'25','recule','surprise',{plan:null,cam:false});yield* say(A,'ruelle_5',{geste:'scanne',humeur:'surprise',plan:'gros',lent:true});yield* say(A,'ruelle_6',{geste:'recule',humeur:'surprise',plan:'gros',lent:true});yield* dit('ren','26','recule','joie',{plan:'gros'});joue('mei','attente','surprise');R.shoot('mei',null,'gros');yield* wait(56);yield* dit(A,'27','garde','decide',{a:'hero'});o.fx(null);h.eclat=0;
  const r3=yield* duel(A,[5,6,7].find(s=>s!==P().style&&s!==n),{niveau:1.35,vies:2,xp:140,jetons:6,accord:{autre:n,libre:true}});if(r3.abandon)return;flag('duel_vesper',r3.gagne?2:1);yield* reprendre();yield* dit(A,r3.gagne?'28a':'28b',r3.gagne?'essouffle':'attente',r3.gagne?'surprise':'calme');yield* secours();
 }
 const souvenir=n=>(flag('coach')===n+1?8:0)+(flag('tech_'+n)?4:0)+(flag('essai_'+n)||0)+(flag('observe_'+n)?1:0)+Partie.appris(P(),n)*6;
 const etapes=n=>{flag('climax',n);story.garder()};
 function* reprendre(){joue('mei','attente','inquiet');joue('ren','poings','decide');yield* wait(10)}
 const brouille=on=>o.ambiance(on?'veille':null);

 // ── Neuf minutes.
 function* secours(){
  sound('hist',0,1,'porte');yield* dit('naoki','29','essouffle','decide',{cam:false,plan:null});joue(B,'ecoute','calme');yield* say(A,'ruelle_7',{geste:'telephone',humeur:'calme',plan:'gros'});yield* say(A,'ruelle_8',{geste:'telephone',humeur:'calme',plan:'gros',lent:true});
  // Ils s'en vont par le fond, sans courir. Basalte remet la dernière chaise en place.
  yield* fade(1,6);flag('dossier_parti',true);scene(...petits(),un(A,{x:8,z:-12.2,dir:E}),un(C,{x:6.6,z:-11.9,dir:E,geste:'porte_sac:carton'}),un(B,{x:8.2,z:3.2,dir:S,geste:'incline'}),un('mei',{x:1.6,z:-9.2,dir:E}),un('ren',{x:-1.4,z:-9,dir:E}));place('hero',.2,-9.4,E);cut([5.2,2.3,-1],[8.4,1.35,3.6],44);yield* fade(0,6);yield* wait(70);
  cut([2.2,2,-7.9],[8,1.1,-12],42);yield* va(A,[12,-12.6],{wait:false});yield* va(C,[12,-12.2],{run:true,wait:false});yield* wait(80);
  const a=adulte(),G=COACHS.includes(a)?'aoki':COACHS[P().style===3?1:3];yield* fade(1,12);scene(un(a,{x:-.6,z:-1.6,dir:N}),un(G,{x:4.2,z:-3.6,dir:O}),un('naoki',{x:1.5,z:-1,dir:N,geste:'essouffle'}),un('leo',{x:-3,z:-4.2,dir:E,geste:'enthousiaste'}),eleve(31,{id:'jeune1',nom:'eleve',x:-4.4,z:-3.4,dir:E}),eleve(47,{id:'jeune2',nom:'eleve',x:-4.6,z:-2,dir:E}),un('ren',{x:1.8,z:-4.6,dir:S}),un('mei',{x:-1.2,z:-5.2,dir:S}));place('hero',.4,-4.8,S);cut([5.8,3.1,3.4],[-.6,1.1,-3],44);yield* fade(0,16);
  yield* dit(a,'30','attente','inquiet',{cam:false});yield* dit('leo','31','enthousiaste','joie');yield* dit(a,'32','incline','surprise',{a:'naoki'});yield* dit('naoki','33','essouffle','content',{plan:'gros'});yield* dit('jeune2','34','timide','bas');yield* dit(a,'35','incline','doux',{a:'jeune2'});yield* wait(20);
  yield* dit('ren','37','incline','surprise',{a:'hero'});const i=yield* choix('dev_c','dev_d');yield* dit('ren',i?'38d':'38c','nuque',i?'inquiet':'content',{a:'hero'});yield* dit('mei','39','tablette','calme',{plan:'gros'});flag('couleurs_vues',i+1);Partie.lier(P(),'naoki',10);Partie.lier(P(),'ren',8);Partie.lier(P(),'mei',8);yield* fade(1,30);finScene();o.ambiance(null);yield* bols();yield* maison();
 }

 // ── Quatre bols sur la jetée. Fiona n'avait pas noté que l'heure.
 let seuls=false;
 function* bols(){
  seuls=true;
  const X=40,Z=92,ici=(id,k,m,q)=>dit(id,k,id==='ren'?'sol_lit:repas':'sol_lit:calepin',m,{cam:false,garde:true,...q}),L=[];P().heure='nuit';R.suivreMoi();yield* R.aller('plage',X,Z,S);scene(un('ren',{x:X+1,z:Z,dir:S,geste:'sol_baguettes:repas',humeur:'content'}),un('mei',{x:X-1,z:Z,dir:S,geste:'assis_sol',humeur:'calme'}));joue('hero','sol_baguettes:repas','fatigue');
  for(const x of [-1.45,1.5]){const g=sac.objet('repas');g.position.set(X+x,H().y,Z+.25);R.L.root.add(g);L.push(g)}
  const large=()=>cut([X+5.4,3.5,Z+5.6],[X-.1,2.3,Z-.2],36),fiona=()=>cut([X+.8,2.7,Z+2.8],[X-.9,2.1,Z],32),ren=()=>cut([X-.8,2.7,Z+2.8],[X+.9,2.1,Z],32);
  try{large();glide([X+4.2,3.2,Z+4.8],[X-.1,2.2,Z-.2],34,400);yield* fade(0,40);yield* wait(60);yield* ici('ren','50','joie');joue('ren','sol_baguettes:repas','joie');yield* wait(70);fiona();joue('hero','sol_lit:repas','calme');joue('ren','sol_lit:repas','content');yield* ici('mei','51','bas');regarde('ren','mei');regarde('hero','mei');yield* wait(30);ren();yield* ici('ren','52','surprise');fiona();yield* ici('mei','53','calme',{lent:true});ren();yield* ici('ren','54','surprise');fiona();yield* ici('mei','55','inquiet');
   const i=yield* choix('dev_e','dev_f');fiona();yield* ici('mei',i?'56f':'56e','bas');yield* wait(30);ren();yield* ici('ren','57','calme');fiona();yield* ici('mei','58','calme');ren();yield* wait(30);yield* ici('ren','59','doux');regarde('ren',null);regarde('mei',null);regarde('hero',null);cut([X-.1,3.4,Z-6],[X,2.4,Z+9],48);glide([X-.1,4,Z-8],[X,2.6,Z+9],46,220,{e:k=>k});yield* wait(150);yield* fade(1,40)}
  finally{seuls=false;for(const g of L)g.removeFromParent()}
  finScene();
 }

 // ── La cuisine, tard. Elle ne demande rien ; elle fait chauffer du lait.
 function* maison(){
  const M='maman',mot=(k,g,m,q={})=>say(M,'mere_'+k,{geste:g,humeur:m,cam:false,garde:true,...q});P().heure='nuit';etape('maison');R.suivreMoi();yield* R.aller('foyer',4.85,.6,N);scene(un(M,{x:4.85,z:-1.6,dir:S,geste:'assis',humeur:'calme'}));joue('hero','assis','bas');
  cut([7.9,2.2,3],[4.9,1,-.5],34);glide([7,1.75,2.1],[4.88,1.06,-.42],32,420);yield* fade(0,44);yield* wait(80);yield* mot(1,'assis_parle','doux');yield* wait(40);yield* mot(2,'assis_parle','calme');const i=yield* choix('mere_a','mere_b');flag('confie_mere',i+1);
  joue('hero',i?'assis':'assis_parle','bas');yield* wait(30);yield* mot(i?'3b':'3a','assis',i?'doux':'calme');if(i){yield* wait(90);cut([5.7,1.45,-.75],[4.8,1.12,.6],34);yield* say('hero','mere_3c',{geste:'assis_parle',humeur:'bas',cam:false,garde:true,lent:true})}
  cut([3.2,1.6,1.7],[4.86,1.18,-1.5],31);glide([3.5,1.55,1.1],[4.86,1.2,-1.5],27,620);yield* wait(40);
  yield* mot('q1','assis_parle','doux');yield* mot('q2','assis_parle','content');yield* mot('q3','assis_parle','content');yield* mot('q4','assis_parle','rire');joue(M,'assis','content');R.shoot('hero',null,'gros');joue('hero','assis','content');yield* wait(56);cut([3.6,1.52,.7],[4.86,1.36,-1.5],26);yield* wait(40);
  yield* mot('q5','assis','doux',{lent:true});yield* wait(20);yield* mot('q6','assis','joie',{lent:true});yield* wait(70);const j=yield* choix('mere_c','mere_d');cut([7,1.75,2.1],[4.88,1.06,-.42],32);yield* mot(j?'4d':'4c','assis_parle',j?'doux':'rire');joue('hero','assis','joie');yield* wait(60);yield* fade(1,50);Partie.lier(P(),M,12);finScene();yield* nuitee();
  P().heure='matin';etape('annonce');yield* R.aller('academie',0,166,N);escorte();yield* fade(0,30);
 }

 // ── Le tableau des inscrits.
 const tableau=moi=>t=>{c=ctx;box(0,0,1600,900,'#1c2440');box(120,60,1360,780,'#8a5a34',12);box(142,82,1316,736,'#24382c',6);outlined(R.txt('annonce_titre'),800,146,46,'#ffd24a','center',1200);noms().forEach((n,i)=>{const x=i%2?840:210,y=250+floor(i/2)*92;if(n===moi)box(x-24,y-38,590,76,'rgba(255,210,74,.16)',8);menus.mot(n,x,y,42,n===moi?'#ffe48a':'#e8f0e4','left',540)})};
 const noms=()=>[R.txt('nom_kai'),R.txt('nom_mei'),R.txt('nom_saki'),R.txt('nom_isao'),R.txt('nom_ren'),R.txt('nom_nino'),R.txt('nom_naoki'),R.txt('nom_solene'),R.txt('nom_basile'),P().nom];
 function* annonce(){
  R.suivreMoi();const z=121,K='kai',F=[[-5,z+3.4],[-3.6,z+4.4],[4.4,z+3.6],[5.8,z+2.6],[-6.4,z+1.8],[3,z+4.8]];yield* fade(1,12);scene(un('aoki',{x:0,z:z-4.4,dir:S}),un('ren',{x:1.5,z:z+.6,dir:N}),un('mei',{x:-1.5,z:z+.7,dir:N}),un('naoki',{x:2.9,z:z-.2,dir:N+.3,geste:'etire'}),un('leo',{x:-2.9,z:z-.2,dir:N-.3}),un(K,{x:-6.6,z:z-3.6,dir:E,geste:'dos'}),...F.map(([x,y],i)=>eleve(60+i*5,{id:'foule'+i,nom:'eleve',x,z:y,dir:N})));place('hero',0,z,N);
  cut([7.4,3,z+7],[-.6,1.2,z-1.6],44);glide([5.6,2.4,z+5.4],[-.4,1.3,z-2],42,200);yield* fade(0,20);yield* dit('aoki','40','attente','calme',{cam:false});yield* dit('aoki','41','montre','content',{plan:'gros'});sound('hist',0,1,'bravo');for(let i=0;i<6;i++)joue('foule'+i,'enthousiaste','joie');yield* dit('ren','42','enthousiaste','joie');yield* dit('naoki','43','montre','content');
  R.decor=tableau(P().nom);yield* wait(150);R.decor=null;
  // Lui aussi lisait. Il s'est arrêté à la même ligne.
  place(K,-2.1,z-3.4,E);cut([1.3,1.7,z-1.2],[-2,1.45,z-3.4],36);tourne(K,{x:3,z:z-6});joue(K,'attente','surprise');yield* wait(70);tourne(K,'hero');tourne('hero',K);yield* dit(K,'44','dos','decide',{cam:false,lent:true});yield* wait(24);va(K,[[-6,z-10],[-9,z-24]],{wait:false}).next();joue('hero','joie','joie');yield* wait(80);
  flag('acte1_fini',true);etape('libre');yield* combat.gains({xp:120,jetons:8},true);yield* fade(1,40);finScene();yield* appel();yield* R.aller('academie',0,z,S);P().heure='matin';escorte();o.musique(null);yield* fade(0,40);
 }

 // ── Au laboratoire, le même soir. Le joueur n'y est pas ; il ne saura rien.
 let equipe=null;
 const photo=t=>{c=ctx;box(0,0,1600,900,'#120e18');c.save();c.translate(800,460);c.rotate(-.04);box(-560,-370,1120,740,'#efe2c4',6);box(-520,-332,1040,600,'#a88a68');
  if(equipe){const [x,y,w,h]=art.D.recit.z['photo-equipe'];c.drawImage(equipe,x,y,w,h,-520,-318,1040,579)}
  c.restore();box(0,0,1600,900,'rgba(24,14,8,.28)')};
 function* appel(){
  art.image('recit').then(i=>{equipe=i});
  const K='kanda',mot=(k,q={})=>say(k[0]==='v'?'vass':K,'appel_'+k,{cam:false,...q});yield* R.aller('labo_bureau',2.6,2.4,N);H().visible=false;o.musique('mystere');scene(un(K,{x:0,z:-2.5,dir:S,geste:'telephone',humeur:'calme'}));cut([3.4,2.2,2.6],[0,1.1,-2.2],38);glide([2,1.8,1.2],[0,1.25,-2.3],34,520);yield* fade(0,44);yield* wait(50);
  yield* mot('v1',{nom:'nom_vass',coul:'#d8d0e8'});joue(K,'attente','surprise');yield* wait(110);yield* mot('k1',{geste:'telephone',humeur:'inquiet',lent:true});yield* wait(20);yield* mot('v2',{nom:'nom_vass',coul:'#d8d0e8'});yield* wait(50);joue(K,'incline','inquiet');cut([-1.5,2.2,-.4],[.2,.85,-1.7],34);yield* wait(110);
  R.decor=photo;yield* wait(170);yield* fade(1,60);R.decor=null;yield* wait(50);H().visible=true;finScene();
 }

 return {
  dossiers,appel,annonce,maison,secours,combats,
  buts:{maison:['foyer',4.85,.6],annonce:['academie',0,121]},
  suite:p=>p.etape==='annonce'?['ren','mei']:null,
  declencheurs:[zone('friche',-3.4,3.4,-7,-3.4,p=>p.etape==='centre',()=>dossiers()),zone('academie',-9,9,113,127,p=>p.etape==='annonce',()=>annonce())],
  desert:id=>id==='friche'||seuls,
  peuple(id,p,add,L){if(id==='friche'&&p.etape==='centre')L.push(...petits())}
 };
};
