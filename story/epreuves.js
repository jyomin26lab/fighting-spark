'use strict';
// HISTOIRE, LES ÉPREUVES DE L'ACTE 1. Une épreuve : {id, choix, effets(p,r)} pour les règles (de.js) et une scène qui raconte chaque issue.
// Rien n'y bloque l'histoire : rater change ce qui se passe, jamais ce qui devient possible. acte1.js prête ses outils (o) et choisit le moment.
const epreuves=o=>{
 const R=recit,{un}=distribution,{wait,until,fade,cut,glide,say,va,place,joue,tourne,regarde}=R,{sin,cos,PI,min,max,abs,hypot}=Math,S=-PI/2,N=PI/2,E=0,O=PI,{scene,finScene,flag,H,P}=o,pose=gestes.pose,mix=monde.mix,ease=monde.ease;
 const {DESASTRE,ECHEC,PRESQUE,REUSSI,EXPLOIT,CRITIQUE,SUR}=De,sport=(p,...l)=>l.includes(p.style);
 // f(k) de 0 à 1 en n pas ; passée, la scène arrive tout de même au bout.
 const anim=function*(n,f){for(let i=1;i<=n&&!R.skip;i++){f(i/n);yield}f(1)};
 // Un corps que la scène déplace elle-même : pas de foulée, pas de sol sous les pieds.
 const tenir=(h,mime)=>{h.path=null;h.moved=0;h.driven=true;h.mime=mime},lacher=h=>{h.driven=false;h.moved=0;h.mime=null;h.haut=0;h.net=true};
 const POSE={
  appel:pose({h:[-.06,.92],b:[.42,0],r:[0,-.2],m0:[-.4,.9,-.4],m1:[-.4,.9,.4],p0:[.16,.119,-.16],p1:[-.2,.119,.16]}),
  // Une main sur la barre, les jambes ramenées de côté.
  voltige:pose({h:[0,1.2],b:[.5,.35],r:[.25,-.2],m0:[.16,1.02,-.46],m1:[.25,1.95,.7],p0:[.62,1.16,.34],p1:[.72,1.3,.56],o:[-.5,-.5]}),
  chute:pose({h:[0,1.12],b:[.1,0],m0:[-.05,1.9,-.65],m1:[-.05,1.9,.65],p0:[.22,.35,-.2],p1:[-.06,.3,.2],o:[-.4,-.4]}),
  salto:pose({h:[0,1.05],b:[1.1,0],r:[0,.4],m0:[.5,.95,-.2],m1:[.5,.95,.2],p0:[.42,.72,-.16],p1:[.42,.72,.16]}),
  reception:pose({h:[-.08,.78],b:[.5,0],r:[0,-.3],m0:[.3,.5,-.36],m1:[-.2,1.3,.62],p0:[.2,.119,-.24],p1:[-.24,.119,.24]}),
  // Étoile de mer contre le grillage.
  colle:pose({h:[.12,1.18],b:[-.02,0],r:[.7,-.05],m0:[.3,1.95,-.72],m1:[.3,1.95,.72],p0:[.2,.32,-.48],p1:[.2,.3,.48],o:[-.6,-.6]}),
  cheval:pose({h:[0,1.05],b:[.5,0],r:[.3,.1],m0:[.42,1.02,-.16],m1:[.42,1.02,.16],p0:[.05,.4,-.42],p1:[.05,.4,.42]}),
  epaule:pose({h:[.08,1.02],b:[.42,.9],r:[-.6,0],m0:[.42,1.4,-.1],m1:[-.1,1.1,.3],p0:[.24,.119,-.16],p1:[-.4,.119,.16]})
 };
 const vers=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k)),fixe=v=>()=>v;

 // ── LE RACCOURCI. Le ballon de Ren a sauté la clôture du stade ; le portail est juste à côté.
 const RACCOURCI={id:'raccourci',
  choix:[{cle:'sauter',stat:'agilite',diff:12,plus:p=>sport(p,0,2,4,7)?[['#'+p.style,2]]:[]},{cle:'forcer',stat:'puissance',diff:15,plus:p=>sport(p,1,3,5,6)?[['#'+p.style,2]]:[]},{cle:'tour'}],
  effets(p,r){Partie.lier(p,'ren',[0,6,5,4,4,6,9,2][r.niveau])}};
 const X=-95,G=-33.6,PORTAIL=-90,HAUT=2.1;
 function* raccourci(){
  const h=H(),r1='ren',b=o.balle();sound('hist',0,.7,'spark');joue('hero','recule','surprise');
  yield* say(r1,'rac_1',{geste:'montre',humeur:'surprise'});yield* fade(1,9);
  // Du côté du terrain : le ballon passe au-dessus de l'objectif, eux courent vers la clôture.
  scene(un('ren',{x:X+3.4,z:-15.4,dir:N}));place('hero',X-.6,-19,N);const sol=R.L.ground(X,-40,9);cut([X-1.4,1.25,-38.4],[X+.7,1.5,-24],44);b.o&&(b.o.visible=true);
  const bonds=[[-27,2.2],[-39.4,4.6],[-47,2.4]];b.x=X+1.4;b.z=-22;b.d=null;b.t=30;
  va('hero',[X-.6,G+2.6],{run:true,wait:false}).next();va(r1,[X-3.1,G+3.2],{run:true,wait:false}).next();yield* fade(0,8);
  for(const [z,haut] of bonds){const z0=b.z,x0=b.x;sound('hist',0,.5,'spark');yield* anim(24,k=>{b.z=mix(z0,z,k);b.x=mix(x0,X+.8,k);b.y=sol+.5+haut*4*k*(1-k)})}
  yield* until(()=>!h.path&&!R.who(r1).path,160);b.x=X-.4;b.z=-47;b.y=sol+.5;tourne('hero',{x:X,z:-60});joue('hero','attente','surprise');joue(r1,'essouffle','surprise');cut([X+3.2,1.75,G+7.4],[X-1.3,1.3,G+1.6],40);
  yield* say(r1,'rac_2',{cam:false,geste:'montre',humeur:'surprise',regard:false});place('hero',X,G+2.1,N);joue('hero','attente','decide');place(r1,X-3.3,G+3.6,N+.5);regarde(r1,h);cut([X+1.7,1.85,G+6.3],[X+2.1,1.5,G-7],40);glide([X+1.6,1.8,G+6],[X+2,1.5,G-7],40,400);
  const r=yield* sparkroll.jouer(RACCOURCI,{x:X,z:G+3,angle:E,avant:q=>{if(q.d)R.who(r1).visible=false}});R.who(r1).visible=true;
  place(r1,X+2.7,G+1.9,N+.7);joue(r1,'attente','surprise');regarde(r1,h);place('hero',X,G+2.2,N);
  yield* (r.c===2?tour:r.c===1?forcer:sauter)(r.niveau,r1,h,b,sol);
  flag('grille_stade',true);b.x=h.x+.5;b.z=h.z-.4;
 }
 const cogner=(v=.9)=>{sound('hist',0,v,'grillage');vibrate(0,14,140)};
 // Franchir : appel, une main sur la barre, réception. salto : il ne touche même pas la clôture.
 function* franchir(h,salto=false,Z=G-2.6){
  const z0=h.z,K=h.K||.82;tenir(h,fixe(POSE.appel));yield* wait(16);sound('hist',0,.7,'elan');const haut=salto?2.7:HAUT-1.02*K+.02,volt=salto?POSE.salto:POSE.voltige;
  yield* anim(salto?46:36,k=>{h.z=mix(z0,Z,k);h.haut=haut*(1-(2*k-1)**2)**(salto?1:.8);h.mime=fixe(k<.22?vers(POSE.appel,volt,k/.22):k>.72?vers(volt,POSE.chute,(k-.72)/.28):volt)});
  h.haut=0;h.mime=fixe(POSE.reception);sound('land',0,.5);yield* wait(14);lacher(h);
 }
 // Ce qu'on voit du bord du terrain : la clôture de biais, lui au-dessus, Ren en dessous.
 const deBiais=(d=0)=>{cut([X-3.6,1.15,G-4.4],[X+.7,1.75+d,G+.5],42);glide([X-3.2,1.3,G-4.9],[X+.5,1.7+d,G-.2],41,110)};
 function* sauter(n,ren,h,b,sol){
  if(n===DESASTRE){
   // Un élan superbe, une étoile de mer. Puis Ren pose la main sur la poignée.
   cut([X-4.4,1.5,G+3.4],[X,1.3,G+1.8],40);joue('hero','poings','decide');yield* wait(30);yield* va('hero',[X,G+7.6],{pace:.09});h.dir=N;joue('hero','etire','decide');yield* wait(46);cut([X+1.6,1.5,G-5.4],[X+.5,1.5,G+1],40);yield* va('hero',[X,G+1.5],{run:true});
   const z0=h.z;tenir(h,fixe(POSE.chute));yield* anim(11,k=>{h.z=mix(z0,G+.42,k);h.haut=.75*sin(k*PI/2)});cogner(1);h.humeur='surprise';h.mime=fixe(POSE.colle);h.net=true;yield* wait(48);yield* anim(70,k=>{h.haut=.75*(1-ease(k))});h.mime=null;h.driven=false;h.haut=0;joue('hero','assis_sol','timide');yield* wait(26);
   yield* portail(ren,h);yield* say(ren,'rac_s1',{cam:false,geste:'hausse',humeur:'calme'});joue('hero','nuque','timide');yield* wait(40);yield* entrer(h,ren);return}
  if(n===ECHEC){
   // Ses doigts glissent ; Ren lui prête ses mains.
   deBiais();joue('hero','poings','decide');yield* wait(20);tenir(h,fixe(POSE.appel));yield* wait(12);yield* anim(16,k=>{h.z=mix(G+2.2,G+.5,k);h.haut=1.05*sin(k*PI/2);h.mime=fixe(POSE.colle)});cogner(.6);yield* wait(16);yield* anim(16,k=>{h.haut=1.05*(1-k*k)});lacher(h);joue('hero','assis_sol','triste');yield* wait(46);
   yield* va(ren,[X+.9,G+1.1],{});tourne(ren,h);yield* say(ren,'rac_s2',{cam:false,geste:'tend',humeur:'content'});joue('hero','attente','decide');joue(ren,'genou','decide');place('hero',X+.1,G+1.5,N);yield* wait(24);yield* franchir(h);joue(ren,'joie','joie');yield* wait(36);yield* arrivee(h);return}
  if(n===PRESQUE){
   // Il passe, mais son sac reste : à cheval sur la barre, le ballon qui le regarde.
   deBiais(.75);tenir(h,fixe(POSE.appel));yield* wait(16);sound('hist',0,.7,'elan');const z0=h.z,Y=HAUT-.74*(h.K||.82);yield* anim(24,k=>{h.z=mix(z0,G,k);h.haut=Y*sin(k*PI/2);h.mime=fixe(vers(POSE.appel,POSE.cheval,min(1,k*1.4)))});cogner(.5);h.humeur='surprise';h.dir=h.turn=N;
   for(let i=0;i<70&&!R.skip;i++){h.mime=fixe(vers(POSE.cheval,POSE.chute,.12*sin(i*.35)));yield}yield* say(ren,'rac_s3',{cam:false,geste:'recule',humeur:'inquiet'});
   yield* anim(22,k=>{h.z=mix(G,G-1.7,k);h.haut=Y*(1-k*k);h.mime=fixe(vers(POSE.cheval,POSE.colle,k))});sound('land',0,.9);vibrate(0,10,120);lacher(h);joue('hero','assis_sol','timide');yield* wait(40);
   // Le ballon revient de lui-même se poser contre lui.
   const zb=b.z;cut([X-3.6,1.15,G-6.4],[X+.2,1.05,G-1.9],37);yield* anim(50,k=>{b.z=mix(zb,h.z-.95,ease(k));b.x=mix(X-.4,h.x,k);b.y=sol+.42+.5*abs(sin(k*PI*3))*(1-k)});sound('hist',0,.4,'spark');joue('hero',null,'surprise');yield* wait(34);joue('hero','attente','content');return}
  // Réussi : une main, et par-dessus. Exploit : il ne ralentit pas. Critique : il cueille le ballon en l'air.
  deBiais(n===CRITIQUE?.5:.35);if(n>=EXPLOIT){cut([X-5.4,1.15,G-4.4],[X+.3,1.7,G+.6],44);yield* va('hero',[X,G+6],{run:true});h.dir=N;joue('hero','poings','decide');yield* wait(14);yield* va('hero',[X,G+1.7],{run:true})}
  if(n===CRITIQUE){
   b.z=G-3.4;b.x=X;const vole=anim(46,k=>{b.y=sol+.5+3.6*sin(min(1,k*1.35)*PI/2);if(k>.55){b.z=h.z-.3;b.y=h.y+h.haut+1.1;b.x=h.x}}),saut=franchir(h,true,G-3.6);for(let i=0;i<16;i++){saut.next();yield}
   let q;do{q=saut.next();vole.next();h.eclat=.5;h.teinte=cine.nues[P().style];if(!q.done)yield}while(!q.done);h.eclat=0;joue('hero','porte','joie');b.pris=true;cut([X-3.2,1.5,G-9],[X+.4,1.35,G-3],37);sound('upgrade');joue(ren,'joie','surprise');yield* wait(50);b.pris=false;b.t=30;b.x=h.x+.4;b.z=h.z-.4;b.y=sol+1;yield* say(ren,'rac_s6',{cam:false,geste:'enthousiaste',humeur:'surprise'});return}
  yield* franchir(h);joue(ren,'recule','surprise');yield* wait(14);if(n===EXPLOIT){yield* arrivee(h,true);cut([X+1.6,1.5,G-3.4],[X+2.6,1.4,G+2],38);yield* say(ren,'rac_s5',{cam:false,geste:'enthousiaste',humeur:'surprise',regard:false});return}
  cut([X+1.6,1.5,G-3.4],[X+2.6,1.4,G+2],38);yield* say(ren,'rac_s4',{cam:false,geste:'recule',humeur:'surprise'});yield* arrivee(h);
 }
 // Forcer : l'épaule contre le portail. Il s'ouvre dans l'autre sens.
 function* forcer(n,ren,h,b,sol){
  const Z=G+.62,coup=function*(de=2.6){const z0=h.z;joue('hero','poings','decide');yield* wait(20);yield* anim(12,k=>{h.z=mix(z0,Z+de,k)});tenir(h,fixe(POSE.epaule));h.net=true;const z1=h.z;yield* anim(13,k=>{h.z=mix(z1,Z,k*k)})};
  place('hero',PORTAIL,G+2.2,N);place(ren,PORTAIL+2.4,G+2.3,N+.8);regarde(ren,h);cut([PORTAIL-4,1.5,G+4.2],[PORTAIL+.4,1.3,G+.6],40);yield* coup();cogner(1);
  if(n===DESASTRE){h.mime=fixe(POSE.colle);h.net=true;yield* wait(20);yield* anim(24,k=>{h.z=mix(Z,Z+1.2,k);h.haut=.25*sin(k*PI)});lacher(h);joue('hero','assis_sol','timide');yield* wait(30);yield* portail(ren,h);yield* say(ren,'rac_f1',{cam:false,geste:'hausse',humeur:'calme'});joue('hero','nuque','timide');yield* wait(40);yield* entrer(h,ren);return}
  if(n===ECHEC){yield* wait(12);yield* anim(16,k=>{h.z=mix(Z,Z+1,k)});lacher(h);joue('hero','essouffle','triste');yield* wait(30);yield* va(ren,[PORTAIL+.7,G+1.5],{});place('hero',PORTAIL-.5,G+1.6,N);yield* say(ren,'rac_f2',{cam:false,geste:'poings',humeur:'decide'});const q=R.who(ren);tenir(h,fixe(POSE.epaule));tenir(q,fixe(POSE.epaule));q.dir=q.turn=N;yield* anim(14,k=>{h.z=q.z=mix(G+1.6,Z,k*k)});cogner(1);flag('grille_stade',true);yield* wait(6);yield* anim(16,k=>{h.z=mix(Z,G-1.8,k);q.z=mix(Z,G-1.3,k)});lacher(h);lacher(q);joue('hero','rit','rire');joue(ren,'rit','rire');yield* wait(50);yield* arrivee(h);return}
  flag('grille_stade',true);yield* anim(14,k=>{h.z=mix(Z,G-1.6,k)});lacher(h);joue('hero','poings','content');joue(ren,'recule','surprise');cut([PORTAIL-3.4,1.4,G-4.4],[PORTAIL+.5,1.35,G+.2],40);yield* wait(24);
  if(n===PRESQUE){joue('hero','montre_objet','surprise');const m=new monde.Moule(),g=new THREE.Group();m.bar([0,0,0],[0,.26,0],.06,0xffd23a);m.bar([0,.24,0],[.14,.24,0],.06,0xffd23a);m.mesh(g);h.body();h.rig.parts.main1.add(g);yield* wait(40);yield* say(ren,'rac_f3',{cam:false,geste:'pense',humeur:'surprise'});joue('hero','nuque','timide');yield* wait(36);g.removeFromParent();yield* arrivee(h);return}
  if(n===CRITIQUE){const z0=b.z,x0=b.x;joue('hero','hanches','joie');yield* anim(60,k=>{b.z=mix(z0,h.z-1,ease(k));b.x=mix(x0,h.x,k);b.y=sol+.45+.4*abs(sin(k*PI*4))*(1-k)});yield* say(ren,'rac_f6',{cam:false,geste:'joie',humeur:'rire'});return}
  yield* say(ren,n===EXPLOIT?'rac_f5':'rac_f4',{cam:false,geste:'nuque',humeur:'surprise'});yield* arrivee(h);
 }
 // Par le bout de la clôture : rien à lancer, juste du souffle à trouver.
 function* tour(n,ren,h){
  yield* say(ren,'rac_7',{geste:'essouffle',humeur:'fatigue'});cut([X+14,3.2,G+9],[X+18,1.2,G],42);va('hero',[X+28,G+2.4],{run:true,wait:false}).next();va(ren,[X+25,G+2.8],{run:true,wait:false}).next();glide([X+20,2.8,G+8],[X+28,1.2,G-1],42,150);yield* wait(130);yield* fade(1,10);for(const q of [h,R.who(ren)])q.path=null;place('hero',X+4,-42,O);place(ren,X+9,-40.6,O);yield* arrivee(h,false,true);
 }
 // Ren ouvre, tout simplement.
 function* portail(ren,h){cut([X-1.4,1.55,G+5],[X+3.2,1.25,G+.4],41);yield* va(ren,[PORTAIL-.1,G+1.2],{pace:.05});R.who(ren).dir=N;joue(ren,'ouvre','calme');yield* wait(26);flag('grille_stade',true);sound('hist',0,.6,'porte');regarde('hero',R.who(ren));joue('hero',null,'surprise');yield* wait(56);tourne(ren,h)}
 function* entrer(h,ren){yield* fade(1,10);place(ren,PORTAIL+.6,G-2.4,N);place('hero',PORTAIL-.6,G-2.2,N);yield* arrivee(h,false,true)}
 // Jusqu'au ballon, qui n'a plus nulle part où aller.
 function* arrivee(h,vite=false,noir=false){const b=o.balle();cut([X+3.6,1.5,-52],[X,1,-45],40);if(noir)yield* fade(0,10);joue('hero','attente','decide');yield* va('hero',[b.x,b.z+1.1],{run:true});if(vite)sound('hist',0,.5,'spark')}

 // Un petit objet tenu ou posé, le temps d'une scène.
 const objet=(f,parent=monde.here.root)=>{const g=new THREE.Group(),b=new monde.Moule();f(b);b.mesh(g);parent.add(g);return g};

 // ── CINQ MINUTES DE PLUS. Sa mère appelle d'en bas ; il n'a encore ni Spark, ni discipline, ni chaussettes.
 const CINQ={id:'cinq',choix:[{cle:'supplier',stat:'charisme',diff:10},{cle:'ruser',stat:'creativite',diff:12},{cle:'lever'}],
  effets(p,r){Partie.lier(p,'maman',[0,1,1,2,3,4,6,3][r.niveau]);if(r.niveau===CRITIQUE)Regles.donner(p,'onigiri')}};
 function* cinqMinutes({maman,oeil}){
  const h=H(),r=yield* sparkroll.jouer(CINQ,{x:-.5,z:-.4,y:0,angle:E,voile:1}),n=r.niveau,lit=()=>{cut([-2.72,1.5,-2.62],[-3.62,.87,-3.32],27);glide([-2.76,1.46,-2.68],[-3.62,.87,-3.32],26,300)};
  lit();if(n===SUR){joue('hero',null,'decide');yield* wait(24);return}
  joue('hero',null,'timide');yield* say('hero',r.c?'cinq_ruse':'cinq_mot',{cam:false});
  if(n===DESASTRE){
   // Les rideaux d'abord. L'aspirateur ensuite.
   const M='maman';scene(un(M,{x:-1.7,z:-1.6,dir:N}));cut([1.5,1.75,.7],[-1.1,1.35,-2.6],42);va(M,[-1.3,-2.55],{pace:.07,dir:N,wait:false}).next();yield* wait(26);joue(M,'montre_haut','decide');sound('hist',0,.9,'rideau');yield* fade(1,5,'#fff6dc');yield* wait(10);joue(M,'hanches','content');yield* fade(0,34,'#fff6dc');yield* wait(20);
   lit();joue('hero',null,'ferme');yield* wait(40);
   const m=R.who(M),asp=objet(b=>{b.box(0,.04,0,.5,.26,.34,0xd8402e,{tx:.8,tz:.86});b.box(-.05,.3,0,.2,.06,.12,0x26304a);for(const s of [-1,1])b.cyl(-.16,.0,s*.17,.1,.1,.05,8,0x26304a);b.bar([.2,.2,0],[.46,.36,0],.055,0x3a4460)}),tube=objet(b=>{b.bar([0,0,0],[0,1.02,0],.045,0xb8c4d8);b.box(0,-.07,0,.12,.08,.42,0x26304a)});
   try{
    place(M,-1.2,-1.5,O);joue(M,'balaie','joie');cut([1.7,1.85,2],[-1.7,.9,-1.7],43);glide([1.3,1.75,1.8],[-1.8,.9,-1.7],42,260);let i=0;const suce=function*(k){for(;k>0&&!R.skip;k--,i++){if(i%130===0)sound('hist',0,.8,'aspirateur');const a=.38*sin(i*.09);m.x=-1.25+a*.5;asp.position.set(-.35+a*.2,0,-.9);tube.position.set(m.x-.95+a,.1,-1.5);tube.rotation.z=-.72;yield}};
    yield* suce(70);const mot=say(M,'cinq_1',{cam:false,geste:'balaie',humeur:'joie',garde:true,regard:false}),bruit=suce(1e4);while(!mot.next().done){bruit.next();yield}
    lit();joue('hero',null,'colere');sound('hist',0,.8,'aspirateur');yield* oeil([2,20],[0,16],[2,24]);h.oeilMi=null;
   }finally{for(const g of [asp,tube])g.removeFromParent()}
   yield* fade(1,8);scene();yield* fade(0,8);return}
  if(n===ECHEC){yield* maman('cinq_2');joue('hero',null,'triste');yield* oeil([2,30],[1,16]);h.oeilMi=null;return}
  if(n===PRESQUE){yield* maman('cinq_3');joue('hero',null,'dort');yield* wait(110);yield* maman('cinq_3b');joue('hero',null,'surprise');yield* wait(30);return}
  yield* maman(n===REUSSI?'cinq_4':n===EXPLOIT?'cinq_5':'cinq_6');joue('hero',null,'dort');yield* fade(1,40);yield* wait(n>REUSSI?70:40);
  if(n===CRITIQUE){
   const M='maman';scene(un(M,{x:-2.15,z:-2.7,dir:O}));const m=R.who(M);m.body();const plat=objet(b=>{b.box(0,0,0,.62,.04,.4,0x9a5c30);for(const x of [-.14,.13]){b.tri([x-.12,.04,.05],[x+.12,.04,.05],[x,.27,.05],0xfffaf0);b.tri([x+.12,.04,-.05],[x-.12,.04,-.05],[x,.27,-.05],0xfffaf0);b.quad([x-.12,.04,-.05],[x-.12,.04,.05],[x,.27,.05],[x,.27,-.05],0xf0ece0);b.quad([x+.12,.04,.05],[x+.12,.04,-.05],[x,.27,-.05],[x,.27,.05],0xf0ece0);b.box(x,.04,.0,.1,.1,.13,0x20304a)}});
   try{joue(M,'donne','joie');joue('hero',null,'surprise');plat.position.set(-2.72,1.02,-2.7);plat.rotation.y=PI/2;cut([-3.5,2,1.2],[-2.75,1.3,-2.9],39);glide([-3.45,1.9,.8],[-2.78,1.3,-2.9],38,240);yield* fade(0,30);yield* wait(40);yield* say(M,'cinq_6b',{cam:false,geste:'donne',humeur:'content',garde:true})}finally{plat.removeFromParent()}
   yield* fade(1,12);scene();lit();yield* fade(0,12);return}
  yield* fade(0,40);joue('hero',null,'content');yield* wait(20);
 }

 // ── LE PREMIER RÉVEIL DU SPARK. Quoi qu'il tente, la machine finit par s'arrêter, et personne ne sait pourquoi.
 const MACHINE={id:'machine',choix:[{cle:'calmer',stat:'spark',diff:12},{cle:'tenir',stat:'puissance',diff:14},{cle:'ecouter',stat:'intuition',diff:10},{cle:'lacher'}],
  effets(p,r){Partie.lier(p,'kanda',[0,3,2,3,4,5,8,3][r.niveau])}};
 // base : l'orage que la scène dessine déjà. On le rend à la fin, prêt à repartir.
 function* machine(base){
  const r=yield* sparkroll.jouer(MACHINE,{x:0,z:1.4,y:0,angle:E,voile:1}),n=r.niveau,K='kanda';cut([-3.4,1.9,3.6],[.9,1.6,-1.8],46,-.03);
  if(n>=PRESQUE&&n<=CRITIQUE){
   // L'orage se range : un seul anneau qui tourne, doré quand tout s'accorde.
   let k=0;const c=n===CRITIQUE?7:n>=REUSSI?1:2;R.clignote=false;o.ambiance('labo');cine.dalle.mode='veille';sound('hist',0,.8,'spark');joue(K,'attente','surprise');glide([-2.9,1.8,3.1],[.8,1.7,-1.9],44,130);
   o.fx(t=>{cine.ecran(t);k=min(1,k+.02);vfx.film(t,(q,s,M)=>{q(M.RING,0,1.95,-1.2,2.5*k,2.5*k,c,.3,{alpha:.9});q(M.GLOW,0,1.95,-1.2,4*k,4*k,c,0,{alpha:.6});for(let i=0;i<(n>=EXPLOIT?22:12);i++){const a=t*1.4+i*PI*2/(n>=EXPLOIT?22:12);q(n===CRITIQUE?M.STAR:M.SHARD,1.75*k*cos(a),1.95+1.75*k*sin(a),-1.15,.16,.2,c,0,{rot:t*2+i})}})});
   yield* wait(n===PRESQUE?34:n===CRITIQUE?130:84);
   // Et puis non.
   sound('fizzle');vibrate(0,12,140)}
  else{let k=0;joue(K,'recule','inquiet');o.fx(t=>{base(t);k=min(1,k+.03);vfx.film(t,(q,s,M)=>{for(let i=0;i<(n===DESASTRE?9:n===ECHEC?5:0);i++){const f=Math.floor(t*17)+i*3,a=monde.noise(f)*6.3;cine.eclair(q,M,[0,1.9,-1.2],[4.2*cos(a),1.9+2.6*sin(a),1.2*sin(a)],.07,2,f)}if(n===DESASTRE)for(let i=0;i<7;i++)q(M.SMOKE,-2+.7*i,1.1+((t*.5+i*.31)%1)*2,-2.2,1.2*k,1.2*k,5,(t*.4+i*.2)%1,{alpha:.7})})});sound('hist',0,.8,'choc');vibrate(0,20,200);yield* wait(n===DESASTRE?70:46)}
  o.fx(base);return r;
 }
 const apresMachine=function*(cam){const i=De.issue(P(),MACHINE);if(i)yield* cam(i.niveau)};

 // ── PREMIÈRE IMPRESSION. Le hall de l'académie, quatre élèves, et la bouche soudain très sèche.
 const IMPRESSION={id:'impression',choix:[{cle:'parler',stat:'charisme',diff:10},{cle:'briller',stat:'spark',diff:13},{cle:'duo',stat:'agilite',diff:10,si:p=>(p.relations.ren||0)>=15,plus:()=>[['nom_ren',2]]},{cle:'signe'}],
  effets(p,r){Partie.lier(p,'eleves',[0,3,1,3,5,7,10,2][r.niveau]);if(r.c===2)Partie.lier(p,'ren',3)}};
 const el=(i,o)=>({id:'hall'+i,nom:'eleve',look:distribution.eleve([6,5,8][i-1]),...o});
 function* impression(){
  const h=H(),foule=[el(1,{x:2.6,z:-5,dir:O+.6,geste:'parle'}),el(2,{x:1.5,z:-5.6,dir:S+.4,geste:'rit'}),el(3,{x:-.1,z:-5,dir:.4,geste:'bras_croises'})],tous=(g,m)=>{for(const i of [1,2,3])joue('hall'+i,g,m)};
  scene(un('ren',{x:-2.4,z:-2,dir:.5}),un('mei',{x:-3.3,z:-2.7,dir:.3}),...foule);place('hero',.9,-1.6,N);cut([-.2,1.9,2.6],[2.6,1.35,-2.7],42);for(const i of [1,2,3]){tourne('hall'+i,'hero');regarde('hall'+i,h)}tous('attente','calme');joue('hero','attente','timide');yield* wait(50);
  const r=yield* sparkroll.jouer(IMPRESSION,{x:0,z:-1.4,y:0,angle:E,avant:q=>{if(q.d)for(const i of ['ren','mei'])R.who(i).visible=false}}),n=r.niveau,dit=(id,k,geste,humeur,q={})=>say(id,'imp_'+k,{geste,humeur,...q});for(const i of ['ren','mei'])R.who(i).visible=true;
  tourne('hero','hall1');const deux=()=>cut([-1.6,1.7,-1.1],[1.9,1.35,-4.4],38),face=()=>cut([1.9,1.55,-4.5],[.7,1.32,-1.4],36);
  if(n===SUR){face();joue('hero','incline','calme');yield* wait(50);deux();tous('incline','content');yield* wait(56);tous('attente','content');yield* wait(20);scene();return}
  if(r.c===0){
   face();yield* dit('hero',n===DESASTRE?'p1':n===ECHEC?'p2':'p3',n>=REUSSI?'salut':'timide',n>=REUSSI?'content':'timide',{cam:false,mots:{nom:P().nom}});
   if(n===DESASTRE){deux();tous('recule','surprise');yield* wait(60);cut([1.9,1.6,1.4],[-.9,1.3,-1.8],40);joue('ren','rit','rire');joue('mei','pense','surprise');yield* wait(30);yield* dit('ren','r1','hausse','rire',{cam:false});face();joue('hero','nuque','timide');yield* wait(40);scene();return}
   deux()}
  else if(r.c===1){
   face();joue('hero','garde','decide');h.teinte=cine.nues[P().style];sound('hist',0,.8,'spark');yield* anim(46,k=>{h.eclat=(n===ECHEC?.16:.6)*sin(k*PI*.5)});
   if(n===DESASTRE){sound('hist',0,.9,'disjoncteur');yield* fade(1,2,'#fff');h.eclat=0;yield* fade(1,1,'#000');yield* wait(56);R.veil.to=.55;R.veil.by=.05;deux();tous('recule','surprise');joue('hero','nuque','timide');yield* wait(30);yield* dit('accueil','b1','hausse','calme',{nom:'nom_accueil',cam:false,coul:distribution.gens.accueil.coul});yield* fade(0,30);scene();return}
   if(n===ECHEC){sound('fizzle');h.eclat=0;joue('hero','paumes','surprise');yield* wait(40);deux()}
   else{if(n===CRITIQUE)for(let i=0;i<50&&!R.skip;i++){h.teinte=i%12<6?'#ffd23a':cine.nues[P().style];h.eclat=.7;if(i===4)sound('hist',0,.7,'de_reussi');yield}h.eclat=0;deux();if(n===PRESQUE){sound('hist',0,.7,'feuilles');const l=[...Array(9)].map((_,i)=>objet(b=>b.box(0,0,0,.24,.01,.32,0xfffdf4)));const vole=T=>l.forEach((g,i)=>{const t=T*.9+i;g.position.set(-1+i*.55+.4*sin(t*2+i),2.6-((t*.5+i*.37)%1)*2.4,-3.6+.5*cos(t+i));g.rotation.set(sin(t*3+i),t,cos(t*2+i))});o.fx(vole);tous('montre_haut','surprise');yield* wait(50);yield* dit('accueil','b3','recule','surprise',{nom:'nom_accueil',cam:false,coul:distribution.gens.accueil.coul});l.forEach(g=>g.removeFromParent());o.fx(null);scene();return}}}
  else{
   // Le ballon de Ren passe de l'un à l'autre, dans le dos, par-dessus la tête.
   cut([3.4,1.8,1.7],[-.7,1.35,-1.9],38);tourne('hero','ren');tourne('ren','hero');joue('ren','jongle','joie');joue('hero','jongle','decide');const g=objet(b=>distribution.balle(b,0xffa03a,.24)),rn=R.who('ren'),tours=n===DESASTRE||n===ECHEC?2:4;
   for(let i=0;i<tours;i++){const [a,b]=i%2?[h,rn]:[rn,h];sound('hist',0,.4,'spark');yield* anim(24,k=>g.position.set(mix(a.x,b.x,k),1.4+1.1*sin(k*PI),mix(a.z,b.z,k)-.4))}
   if(n<=ECHEC){yield* anim(20,k=>g.position.set(mix(h.x,n===DESASTRE?rn.x:2.6,k),1.5+.7*sin(k*PI),mix(h.z-.4,n===DESASTRE?rn.z:-5,k)));sound('land',0,.7);joue(n===DESASTRE?'ren':'hall1','recule','surprise');yield* wait(30)}else{joue('ren','joie','joie');joue('hero','victoire','joie');yield* wait(30)}g.removeFromParent();if(n===DESASTRE){yield* dit('ren','d1','nuque','rire');scene();return}deux()}
  // La réponse du hall : un peu plus de monde se retourne à chaque palier.
  if(n>=REUSSI)tous(n===CRITIQUE?'joie':'enthousiaste',n===CRITIQUE?'joie':'content');else if(n===ECHEC)tous('hausse','calme');yield* wait(26);
  yield* dit('hall1',n===CRITIQUE?'h6':n===EXPLOIT?'h5':n===REUSSI?'h4':n===PRESQUE?'h3':r.c?'h2b':'h2',n===CRITIQUE?'enthousiaste':n>=REUSSI?'joie':'pense',n===CRITIQUE?'joie':n>=REUSSI?'content':'calme',{cam:false});
  if(n===CRITIQUE){cut([-3.4,2.3,1.6],[.8,1.25,-3.2],44);for(const [i,x,z] of [[1,1.9,-2.9],[2,.7,-3.4],[3,-.6,-3]])va('hall'+i,[x,z],{wait:false}).next();yield* wait(70);tous('joie','joie');yield* wait(40)}
  scene();
 }

 // Le hall s'en souvient, les jours suivants.
 const duHall=()=>{const i=De.issue(P(),IMPRESSION);return i?[el(1,{x:3.4,z:-4.4,dir:S,geste:'attente',parler:function*(){yield* say('hall1',i.niveau===DESASTRE&&i.c===0?'imp_apres_1':i.gagne?'imp_apres_3':'imp_apres_2',{geste:i.gagne?'enthousiaste':'incline',humeur:'content'})}})]:[]};

 // ── LE DÉFI DE KAÏ. Une phrase, avant le duel. Il n'oubliera pas la bonne ; Ren n'oubliera pas la mauvaise.
 const DEFI={id:'defi',choix:[{cle:'provoquer',stat:'charisme',diff:13},{cle:'blaguer',stat:'creativite',diff:10},{cle:'katas',stat:'intuition',diff:11,si:p=>!!p.drapeaux.kai_aube},{cle:'silence'}],
  effets(p,r){Partie.lier(p,'kai',[0,1,1,2,4,6,10,3][r.niveau]);if(r.niveau===DESASTRE)Partie.lier(p,'ren',2)}};
 function* defi(){
  const h=H(),K='kai';cut([1.1,1.75,-48.2],[2.2,1.3,-57.4],40);const r=yield* sparkroll.jouer(DEFI,{x:0,z:-52.4,angle:E,avant:q=>{if(q.d)for(const i of ['ren','mei'])R.who(i).visible=false}}),n=r.niveau,dit=(id,k,geste,humeur,q={})=>say(id,'def_'+k,{geste,humeur,...q});for(const i of ['ren','mei'])R.who(i).visible=true;tourne('hero',K);
  if(n===SUR){joue('hero','garde','decide');R.shoot('hero',R.who(K),'gros');yield* wait(56);regarde(K,h);joue(K,'garde','decide');R.shoot(K,h,'gros');yield* wait(44);return}
  const rang=n===DESASTRE?1:n===ECHEC?2:n===PRESQUE?3:4,L='pbk'[r.c];
  yield* dit('hero',L==='p'?'p'+rang:L,['montre','hausse','parle'][r.c],n===DESASTRE&&!r.c?'timide':'decide',{a:K,plan:'gros'});joue(K,'bras_croises',n>=REUSSI?'surprise':'plisse');R.shoot(K,h,'gros');yield* wait(n===DESASTRE?70:36);
  if(L==='p'&&n===DESASTRE)yield* dit('ren','p1r','nuque','inquiet',{a:'hero'});
  else if(n===CRITIQUE){yield* dit(K,'6','bras_croises','content',{plan:'gros',lent:true});joue('ren','joie','surprise');yield* dit('ren','6r','joie','surprise',{a:'mei'})}
  else{
   if(n>=REUSSI&&L!=='k'){joue('ren','rit','rire');yield* dit('ren',L==='p'?'p4r':'b4r','rit','rire',{a:'mei'})}
   if(!(L==='p'&&n>=REUSSI))yield* dit(K,L+(L==='k'&&n===EXPLOIT?5:rang)+'k','bras_croises',n>=REUSSI?'surprise':'plisse',{plan:'gros',lent:n===PRESQUE});
   if(n===EXPLOIT&&L!=='k')yield* dit('mei','5m','parle','content',{a:K})}
  joue(K,'garde','decide');tourne(K,'hero');joue('hero','garde','decide');yield* wait(24);
 }
 // Ce qu'il en reste, une fois le duel fini.
 const apresDefi=function*(){const i=De.issue(P(),DEFI);if(i&&i.niveau===DESASTRE&&i.c===0)yield* say('ren','def_1fin',{geste:'nuque',humeur:'rire'})};

 const replique=()=>{const i=De.issue(P(),DEFI);return !!i?.gagne&&i.c===0};

 return {duHall,replique,raccourci,cinqMinutes,machine,apresMachine,impression,el,defi,apresDefi,RACCOURCI,CINQ,MACHINE,IMPRESSION,DEFI,POSE};
};
