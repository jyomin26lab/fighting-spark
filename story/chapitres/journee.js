'use strict';
// HISTOIRE, ACTE 1, CHAPITRE 5 : UNE JOURNÉE PRESQUE NORMALE. Le flan de la cantine, le cours de Mme Ito, un match, la ville et une photo. Personne ne sauve rien ; c'est la journée dont ils se souviendront.
const chapitreJournee=o=>{
 const R=recit,{un}=distribution,{wait,fade,cut,glide,say,choix,va,place,joue,tourne,regarde}=R,{scene,finScene,finFondu,flag,H,P,etape,escorte,nuitee,zone}=o,{PI,sin,cos,min,max,floor,hypot}=Math,S=-PI/2,N=PI/2,E=0,O=PI;
 const {T,Moule}=monde,eleve=(id,n,q)=>({id,look:distribution.eleve(n),nom:'eleve',coul:'#d8e4ff',timbre:1.1+.07*(n%5),...q});

 // ── Ce qui vole.
 const plat=n=>{const g=new T.Group(),b=new Moule();[()=>{b.blob(0,0,0,.17,.15,.17,0xe03a28,3,.1);b.blob(0,.14,0,.07,.04,.07,0x4a9a3a,2,.2)},()=>{b.blob(0,0,0,.24,.13,.13,0xd89a50,4,.15);b.box(-.1,.09,0,.05,.05,.16,0xf0c880)},()=>{b.cyl(0,-.1,0,.17,.12,.2,9,0xffd860);b.cyl(0,.1,0,.12,.12,.03,9,0x9a4a18)},()=>b.blob(0,0,0,.2,.15,.2,0xfff0c8,5,.3)][n%4]();b.mesh(g);return g},TACHE=['#e03a28','#e8b060','#ffd860','#fff0c8'];

 // ── La bataille : trois allées, on glisse de l'une à l'autre, on attrape ce qui arrive et on le renvoie. Rend {pris,touche}.
 // Dos au comptoir, face à toute la salle : la caméra regarde vers le sud, la droite de l'écran est du côté des x plus petits.
 const ALLEES=[29.9,28,26.1],LIGNE=-8.05;
 function bataille(tireurs){
  const h=H(),vols=[],taches=[];let k=0,n=0,voie=1,pris=0,touche=0,geste=0,fini=0,seed=R.P.temps|0;const hasard=()=>(seed=(seed*1103515245+12345)&0x7fffffff)/0x7fffffff,TOTAL=26;
  const lance=(q,ligne,retour)=>{const o3=retour?.o||plat(floor(hasard()*4));if(!retour)R.L.root.add(o3);vols.push({o:o3,q,ligne,t:0,d:retour?20:max(34,62-n*1.1),retour:!!retour,n:retour?.n??0});joue(q.id,'tir','joie')};
  const prenable=()=>vols.find(v=>!v.retour&&v.ligne===voie&&v.t/v.d>.7&&v.t/v.d<1);
  const pan={plein:true,get attendu(){if(prenable())return 'ok';const v=vols.find(q=>!q.retour&&q.t/q.d>.45);return v&&v.ligne!==voie?(v.ligne>voie?'right':'left'):null},
   nav(cmd){if(fini)return;if(cmd==='left')voie=max(0,voie-1);else if(cmd==='right')voie=min(2,voie+1);else if(cmd==='ok'){const v=prenable();geste=14;joue('hero',v?'tir':'tend','joie');if(v){vols.splice(vols.indexOf(v),1);pris++;sound('hist',0,.7,'passage');lance(v.q,v.ligne,v)}}},
   step(){
    k++;h.x+=(ALLEES[voie]-h.x)*.24;if(geste&&--geste===0)joue('hero','garde','joie');
    if(!fini&&n<TOTAL&&k%max(20,50-n)===0){n++;const q=tireurs[floor(hasard()*tireurs.length)];lance(q,hasard()<.62?voie:floor(hasard()*3));if(n>14&&n%3===0)lance(tireurs[floor(hasard()*tireurs.length)],floor(hasard()*3))}
    for(let i=vols.length-1;i>=0;i--){const v=vols[i],a=v.t/v.d,m=R.who(v.q.id);v.t++;const x0=v.retour?ALLEES[v.ligne]:m.x,z0=v.retour?LIGNE+.4:m.z-.4,x1=v.retour?m.x:ALLEES[v.ligne],z1=v.retour?m.z:LIGNE,u=min(1,a);v.o.position.set(x0+(x1-x0)*u,1.45+1.5*sin(PI*u)*(v.retour?.4:1),z0+(z1-z0)*u);v.o.rotation.set(v.t*.2,v.t*.13,0);
     if(a>=1){v.o.removeFromParent();vols.splice(i,1);sound('hist',0,.6,'plat');if(v.retour){joue(v.q.id,'recule','rire')}else if(v.ligne===voie){touche++;joue('hero','recule','surprise');geste=18;const [X,Y]=jeux.ecran(h.x,1.4,LIGNE);taches.push({x:X+90*(hasard()-.5),y:Y-60*hasard(),r:46+30*hasard(),c:TACHE[i%4],t:0})}}}
    for(const q of taches)q.t++;if(!fini&&n>=TOTAL&&!vols.length)fini=1;if(fini&&++fini>30)pan.close({pris,touche})},
   draw(){for(const q of taches){if(q.t>120)continue;c.globalAlpha=min(1,(120-q.t)/40);for(let i=0;i<7;i++){const a=i*.9+q.r;disk(q.x+cos(a)*q.r*(i?.75:0),q.y+sin(a)*q.r*(i?.6:0)+q.t*.25,q.r*(i?.34:.8),q.c)}c.globalAlpha=1}
    zones.push({x:0,y:0,w:560,h:900,cmd:'left'},{x:1040,y:0,w:560,h:900,cmd:'right'},{x:560,y:0,w:480,h:900,cmd:'ok'})},
   vide(){for(const v of vols)v.o.removeFromParent()}};
  return pan;
 }
 // Il a suffi d'un flan. Ren voulait vérifier une théorie.
 function* cantine(){
  const T1='bat_a',T2='bat_b',dit=(id,k,g,m,q={})=>say(id,'bat_'+k,{geste:g,humeur:m,...q}),L=R.L;let tomate=null;yield* fade(1,14);
  const lanceurs=[[22.2,-1.2],[22.4,-6.4],[25.2,-1],[30.6,-1.1],[29.8,-4.7],[34,-4.6]].map(([x,z],i)=>eleve('bat_t'+i,54+i*3,{x,z,dir:N,geste:'mange'}));
  scene(eleve(T1,41,{x:26.9,z:-2.1,dir:N,geste:'assis_parle'}),eleve(T2,47,{x:32.4,z:-2.1,dir:N,geste:'assis_mange'}),un('ren',{x:28,z:-3.88,dir:S,geste:'assis'}),un('mei',{x:29.15,z:-3.88,dir:S,geste:'assis_mange'}),...lanceurs);place('hero',28.05,-2.1,N);joue('hero','assis_mange','content');
  cut([24.8,1.8,-4.6],[27.8,1.05,-2.8],38);yield* fade(0,14);yield* wait(30);yield* dit(T1,1,'assis_parle','fier',{cam:false,a:'ren'});joue('ren','assis','surprise');yield* wait(26);yield* dit('ren',2,'assis_parle','joie',{cam:false,a:T1});yield* dit('mei',3,'assis_parle','calme',{a:'ren'});
  // La cuillère, le flan, le silence.
  const flan=plat(2);L.root.add(flan);try{cut([29.7,1.75,-1.5],[28,1.1,-3.7],32);flan.position.set(28,1.02,-3.35);joue('ren','assis_mange','decide');yield* wait(46);sound('juggle',0,1);cut([34.2,2,-4.7],[30.4,1.6,-2.7],48);for(let i=0;i<54;i++){const u=i/54;flan.position.set(28+4.4*u,1.05+2.3*sin(PI*u)+.3*u,-3.35+1.25*u);flan.rotation.x=i*.14;yield}sound('hist',0,.8,'plat');flan.position.set(32.4,1.52,-2.1);flan.rotation.set(0,0,.1);
   cut([31.2,1.5,-4.4],[32.4,1.25,-2.1],32);joue(T2,'assis','ferme');yield* wait(80);yield* dit(T2,4,'assis_parle','calme',{cam:false,lent:true});yield* wait(24);joue('ren','assis','timide')}finally{flan.removeFromParent()}
  cut([28,3.3,-10.5],[28,.9,-2.4],60);for(const q of lanceurs)joue(q.id,'joie','joie');yield* say(T1,'bat_5',{cam:false,geste:'enthousiaste',humeur:'joie'});sound('hist',0,1,'bravo');yield* fade(1,10);
  // En place.
  place('ren',33.2,-7.8,S);joue('ren','poings','joie');place('mei',22.9,-7.8,S);joue('mei','recule','surprise');place(T1,27.4,-1.2,N);place(T2,32.6,-1.1,N);lanceurs.push({id:T1},{id:T2});for(const q of lanceurs)joue(q.id,'enthousiaste','joie');place('hero',28,LIGNE,S);joue('hero','garde','joie');cut([28,2.55,-10.85],[28,1.05,-4],54);yield* fade(0,10);
  for(const g of R.gens)if(hypot(g.x-28,g.z+7.4)<3.4&&g.id!=='hero'&&!lanceurs.some(q=>q.id===g.id))g.visible=false;
  const pan=bataille(lanceurs);let r;try{r=yield* R.ouvrir(pan)}finally{pan.vide()}flag('bataille',max(1,r.pris));joue('hero','rit','rire');
  if(r.pris>=7)yield* dit('ren','6a','enthousiaste','joie');else if(r.touche>3)yield* dit('mei','6b','montre','calme');else yield* dit('ren','6c','rit','rire');
  // La dernière tomate. Tout le monde l'a vue partir ; personne n'a vu qui.
  const I='ito';try{yield* wait(6);scene(un(I,{x:20.2,z:-1.3,dir:E,geste:'attente'}),un('ren',{x:27.6,z:-5,dir:O}),un('mei',{x:30.4,z:-1.3,dir:O,geste:'tir'}),eleve(T1,41,{x:24,z:-8,dir:O}),eleve(T2,47,{x:32.6,z:-5.6,dir:O}),...lanceurs.slice(0,6).map((q,i)=>({...q,x:23+i*1.9,z:i%2?-8:-4.8,geste:'recule',humeur:'surprise',dir:O})));place('hero',29.6,-7.9,O);joue('hero','recule','surprise');sound('hist',0,.9,'porte');cut([22.9,1.85,-2],[20.2,1.75,-1.3],34);yield* wait(70);
   tomate=plat(0);L.root.add(tomate);cut([28.4,2.3,-5.3],[26.6,1.8,-1.4],42);glide([22.8,2.1,-4.6],[21,1.85,-1.3],36,150,{e:k=>k});for(let i=0;i<150&&!R.skip;i++){const u=i/150;tomate.position.set(30-9.5*u,1.4+.9*sin(PI*u)+.55*u,-1.3);tomate.rotation.z=i*.06;yield}
   sound('hist',0,1,'plat');tomate.position.set(20.52,1.95,-1.3);tomate.scale.set(.5,1,1.1);cut([22.4,2,-1.7],[20.2,1.9,-1.3],28);joue(I,'attente','ferme');yield* wait(110);cut([27.9,1.5,-1.7],[30.4,1.2,-1.3],32);yield* wait(46);yield* dit('mei',7,'tir','inquiet',{cam:false,lent:true});cut([22.4,2,-1.7],[20.2,1.9,-1.3],28);joue(I,'main_visage','ferme');yield* wait(60);tomate.removeFromParent();tomate=null;yield* dit(I,8,'main_visage','calme',{cam:false,lent:true});yield* wait(20);yield* dit(I,9,'montre','calme',{cam:false})}finally{tomate?.removeFromParent()}
  // Les éponges.
  yield* fade(1,20);scene(un('ren',{x:25,z:-1.3,dir:S,geste:'frotte:eponge'}),un('mei',{x:31,z:-1.4,dir:O,geste:'balaie'}),un('kai',{x:36,z:1.5,dir:O,geste:'attente'}));place('hero',28,-1.2,S);joue('hero','frotte:eponge','content');cut([25.6,2.7,-6],[28.2,1,-.6],46);yield* fade(0,20);yield* wait(70);va('kai',[[28.6,1.5],[19.4,1.5]],{pace:.06,wait:false}).next();yield* wait(120);joue('kai','attente');R.who('kai').path=null;tourne('kai','hero');yield* say('kai','bat_10',{geste:'montre',humeur:'calme',cam:false});va('kai',[18.8,1.5],{wait:false}).next();yield* say('ren','bat_11',{geste:'essouffle',humeur:'rire',a:'mei',cam:false});sound('hist',0,.9,'cloche');yield* wait(40);
  yield* fade(1,20);finScene();P().heure='apresmidi';etape('cours');for(const id of ['ren','mei'])Partie.lier(P(),id,3);place('hero',14.6,.8,O);R.peupler();R.rendre();monde.shot=null;monde.suivre(R.L,H(),true);yield* fade(0,18);
 }

 // ── LE COURS DE MME ITO. Des questions sans mauvaise réponse, puis un mot plié qu'il faut faire passer.
 function* cours(){
  const I='ito',dit=(id,k,g,m,q={})=>say(id,'cours_'+k,{geste:g,humeur:m,...q}),siege=(i,j)=>({x:-20.6+i*2.5,z:-6.9+j*2+.66,dir:N,geste:'assis'});yield* fade(1,20);R.suivreMoi();
  scene(un(I,{x:-16.4,z:-9.5,dir:S,geste:'explique'}),un('ren',siege(0,1)),un('mei',siege(3,1)),...[[0,0],[1,0],[2,0],[3,0],[0,2],[3,2]].map(([i,j],n)=>eleve('cl'+n,60+n*3,{...siege(i,j),...([1,2,4,5].includes(n)?{humeur:'dort'}:{})})));const m=siege(1,2);place('hero',m.x+1.25,m.z,N);const h=H();h.x=siege(1,2).x;joue('hero','assis','calme');
  const tableau=()=>cut([-17.4,1.75,-6],[-16.3,1.62,-9.6],37),salle=()=>cut([-15.4,2,-9.9],[-17,1,-4],52);cut([-10.4,2.5,-1],[-16.6,1.1,-7],50);glide([-11.4,2.2,-1.4],[-16.6,1.2,-7.6],46,200);yield* fade(0,24);yield* wait(90);
  salle();yield* dit(I,0,'attente','plisse',{cam:false});tableau();yield* dit(I,1,'montre','calme',{cam:false});salle();const i=yield* choix('cours_a','cours_b','cours_c');joue('hero','assis_parle','content');yield* wait(30);joue('hero','assis','calme');tableau();yield* dit(I,'2'+'abc'[i],i===2?'pense':'parle',['calme','surprise','content'][i],{cam:false});
  yield* dit(I,3,'parle','calme',{cam:false});cut([-14.8,1.5,-8.6],[-14.9,1.1,-6.1],34);yield* dit('cl3',4,'assis_parle','calme',{cam:false,a:I});tableau();joue(I,'attente','surprise');yield* wait(60);yield* dit(I,5,'pense','bas',{cam:false});cut([-14.4,1.5,-6.7],[-13.1,1.15,-4.3],30);yield* dit('mei','5b','assis_parle','calme',{cam:false,a:I});joue('mei','assis');tableau();yield* dit(I,'5c','attente','calme',{cam:false});cut([-14.4,1.5,-6.7],[-13.1,1.15,-4.3],30);yield* dit('mei','5d','assis_parle','plisse',{cam:false,a:I});joue('mei','assis');tableau();joue(I,'attente','surprise');yield* wait(50);yield* dit(I,'5e','pense','bas',{cam:false});cut([-16.5,1.5,-4.8],[-18,1.1,-2.3],36);
  if(!(yield* choix('cours_d','cours_e'))){joue('hero','assis_parle','calme');yield* wait(40);joue('hero','assis','calme');tableau();joue(I,'attente','surprise');yield* wait(50);yield* dit(I,6,'parle','calme',{cam:false,lent:true});flag('question_deux',true);cut([-14.4,1.5,-6.7],[-13.1,1.15,-4.3],30);regarde('mei','hero');joue('mei','lit','surprise');yield* wait(80);regarde('mei',null)}else{regarde('hero',{x:-24,z:-3});yield* wait(70);regarde('hero',null)}
  // « Psst. »
  tableau();yield* dit(I,7,'explique','calme',{cam:false});tourne(I,{x:-16.4,z:-12});joue(I,'peint');cut([-18.5,1.45,-5.2],[-20.5,1.05,-4.2],40);joue('ren','lit:lettre','joie');yield* say('ren','cours_8',{cam:false,geste:'lit:lettre',humeur:'joie'});joue('ren','assis','joie');
  cut([-17.4,2.05,-.5],[-17.1,1.15,-8],64);H().sansTete=true;const papier=new T.Group(),b=new Moule();b.cyl(-22.6,0,-9.8,.3,.24,.62,9,0x4a7ab0);b.cyl(-22.6,.62,-9.8,.32,.32,.05,9,0x35608c);b.mesh(papier);R.L.root.add(papier);let n;
  const J=['ren','mei',null];try{n=yield* R.ouvrir(jeux.viser({tirs:6,temps:1100,col:'#fffaf0',cibles:[t=>[-20.6+.35*sin(t*.03),1.75,-4.3,.36],t=>[-13.1,1.7+.2*sin(t*.045),-4.3,.36],t=>[-22.6,.95,-9.8,.4]],tir:q=>{if(J[q])joue(J[q],'recoit','joie')}}))}finally{papier.removeFromParent();H().sansTete=false}flag('cible_cours',n);
  if(n>=2){cut([-18.5,1.45,-5.2],[-20.5,1.05,-4.2],40);yield* dit('ren','9a','assis_parle','joie',{cam:false})}else{tourne(I,'hero');tableau();joue(I,'montre_objet','plisse');yield* wait(50);yield* dit(I,'9b','montre_objet','calme',{cam:false});salle();joue('ren','assis','timide');yield* wait(40);tableau();yield* dit(I,'9c','hausse','content',{cam:false})}
  sound('hist',0,.9,'cloche');yield* fade(1,24);finScene();etape('match');yield* R.aller('ecole',-10,.6,E);yield* fade(0,18);
 }

 // ── VOLLEY OU TENNIS. Ils ne sont pas d'accord. C'est au joueur de trancher.
 const TERRAIN=[46,92];
 function* sport(){
  const dit=(id,k,g,m,q)=>say(id,'match_'+k,{geste:g,humeur:m,...q});yield* va('hero',[TERRAIN[0]+1.1,TERRAIN[1]+2],{});yield* dit('ren',1,'enthousiaste','joie',{a:'mei'});yield* dit('mei',2,'hausse','calme',{a:'ren'});tourne('ren','hero');tourne('mei','hero');const k=yield* choix('match_a','match_b'),qui=k?'mei':'ren',autre=k?'ren':'mei';
  const r=yield* combat.duel({qui,look:R.who(qui).look,nom:'story.nom_'+qui,style:k?1:0,arene:k?'tennis':'volley',niveau:.55,regles:{sport:true,target:3,two:0,size:2},minutes:4,xp:50,jetons:2,garde:['accessoire_'+(k?8:7)],objets:['gain_accessoire']});if(r.abandon)return;
  flag('match_ecole',r.gagne?2:1);flag('sport_joue',true);Partie.lier(P(),qui,6);yield* dit(qui,(k?'m':'r')+(r.gagne?'g':'p'),r.gagne?'essouffle':'joie',r.gagne?'rire':'joie');yield* dit(autre,k?'r3':'m3','rit','rire',{a:qui});yield* dit('ren',4,'enthousiaste','joie');
  yield* fade(1,24);P().heure='fincours';etape('ville');yield* hikari.arriver('centre',0,104);yield* R.aller('centre',0,104,N);escorte();R.rendre();monde.shot=null;monde.suivre(R.L,H(),true);yield* fade(0,20);
 }

 // ── LA VILLE. Le compte à rebours, un coureur, et la preuve qu'on y était.
 function* ville(){
  const X=1.6,Z=12,dit=(id,k,g,m,q={})=>say(id,'ville_'+k,{geste:g,humeur:m,...q});R.suivreMoi();const h=H();scene(un('ren',{x:h.x+1.4,z:h.z+.6,dir:N}),un('mei',{x:h.x-1.4,z:h.z+.7,dir:N}),eleve('fan1',33,{x:X-4.4,z:Z-6,dir:E,geste:'explique',look:distribution.passant(133,{adulte:false,age:13,haut:'sport',palette:2})}),eleve('fan2',34,{x:X-2.6,z:Z-6,dir:O,geste:'hanches',look:distribution.passant(134,{adulte:false,age:13,haut:'sport',palette:5})}));
  cut([h.x+.6,1.5,h.z-1.4],[-6.4,3,13.6],44);glide([h.x-.6,1.5,h.z-2],[-7,3.2,13.6],40,150);yield* wait(40);yield* dit('ren',1,'montre_haut','joie',{cam:false});tourne('fan1','fan2');yield* dit('fan1',2,'poings','decide',{a:'fan2'});yield* dit('fan2',3,'hausse','fier',{a:'fan1'});yield* dit('mei',4,'pense','calme',{a:'ren'});
  // Il court tous les jours à la même heure. Un coup de vent, un pardon, plus personne.
  const n=un('naoki',{x:h.x+16,z:h.z+5,dir:O});scene(un('ren',{x:h.x+1.4,z:h.z+.6,dir:E}),un('mei',{x:h.x-1.4,z:h.z+.7,dir:E}),n);cut([h.x-6,1.8,h.z+4.6],[h.x+2,1.2,h.z+2.6],42);va('naoki',[[h.x+2.4,h.z+2],[h.x-16,h.z+3]],{pace:.14,wait:false}).next();yield* wait(62);joue('ren','recule','surprise');yield* say('naoki','ville_5',{nom:'nom_voix',cam:false,geste:'course',humeur:'calme',regard:false,garde:true});yield* wait(60);yield* dit('ren',6,'nuque','surprise',{a:'mei'});yield* dit('mei',7,'parle','calme',{a:'ren'});
  // La cabine à photos.
  yield* dit('mei','a1','montre_objet','inquiet',{a:'ren'});yield* dit('ren','a2','incline','calme',{a:'mei'});yield* dit('mei','a3','attente','bas',{a:'ren'});yield* wait(30);yield* dit('mei',8,'montre','content');yield* fade(1,14);scene(un('ren',{x:h.x+.95,z:h.z,dir:S}),un('mei',{x:h.x-.95,z:h.z+.06,dir:S}));place('hero',h.x,h.z+.12,S);cut([h.x,1.5,h.z+3.9],[h.x,1.3,h.z],38);yield* fade(0,14);const p=yield* choix('ville_p1','ville_p2','ville_p3');for(const [q,g,m] of [[['hero','victoire','joie'],['ren','joie','joie'],['mei','salut','content']],[['hero','hanches','fier'],['ren','hanches','fier'],['mei','hanches','fier']],[['hero','levite','rire'],['ren','recule','surprise'],['mei','rit','rire']]][p])joue(q,g,m);
  yield* wait(44);yield* jeux.photo('copains');yield* wait(40);const der=(P().album||[]).findLast(q=>q.id==='copains');if(der)yield* R.ouvrir(jeux.montrer(der));joue('hero','attente');yield* dit('ren',9,'rit','rire');yield* dit('mei','9b','timide','doux');for(const id of ['ren','mei'])Partie.lier(P(),id,8);flag('photo_copains',p+1);yield* finFondu(escorte);
 }
 // Elle regarde la photo plus longtemps que prévu.
 function* rentrer(){
  const M='maman';R.suivreMoi();scene(un(M,{x:H().x+1.9,z:H().z-1.2,dir:S}));tourne(M,'hero');tourne('hero',M);yield* say(M,'soir3_1',{geste:'enthousiaste',humeur:'joie'});joue('hero','donne:photo','content');yield* wait(26);joue('hero','attente','content');joue(M,'montre_objet:photo','joie');yield* wait(60);yield* say(M,'soir3_2',{geste:'montre_objet:photo',humeur:'rire'});joue(M,'montre_objet:photo','doux');yield* wait(80);yield* say(M,'soir3_3',{geste:'montre_objet:photo',humeur:'doux',lent:true});yield* fade(1,30);finScene();yield* nuitee();yield* o.jour4();
 }

 return {
  cantine,cours,sport,ville,
  buts:{cours:['ecole',-16,-1.4],match:['academie',...TERRAIN],ville:['centre',0,16]},
  but:p=>p.etape==='ville'&&p.drapeaux.photo_copains?['foyer',2,-1]:null,
  suite:p=>p.etape==='ville'?['ren','mei']:null,
  declencheurs:[zone('ecole',-23,-9,-6,1,p=>p.etape==='cours',cours),zone('centre',-12,12,6,30,p=>p.etape==='ville'&&!p.drapeaux.photo_copains,ville),zone('foyer',-3,8,-3.4,4,p=>p.etape==='ville'&&!!p.drapeaux.photo_copains,rentrer)],
  peuple(id,p,add){if(id==='academie'&&p.etape==='match'){add('ren',{x:TERRAIN[0],z:TERRAIN[1],dir:E,geste:'enthousiaste',humeur:'joie',veut:'agir',parler:sport});add('mei',{x:TERRAIN[0]+2.2,z:TERRAIN[1]+.2,dir:O,geste:'hausse',veut:'agir',parler:sport})}},
  bloque:(ici,vers,e)=>ici==='academie'&&vers==='scolaire'&&['cours','match'].includes(e)?o.pense('avant_fin'):null
 };
};
