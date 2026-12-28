'use strict';
// HISTOIRE, LES ÉPREUVES DE L'ACTE 1. Une épreuve : {id, choix, effets(p,r)} pour les règles (de.js) et une scène qui raconte chaque issue.
// Rien n'y bloque l'histoire : rater change ce qui se passe, jamais ce qui devient possible. acte1.js prête ses outils (o) et choisit le moment.
const epreuves=o=>{
 const R=recit,{un}=distribution,{wait,until,fade,cut,glide,say,va,place,joue,tourne,regarde}=R,{sin,cos,PI,min,max,abs,hypot}=Math,S=-PI/2,N=PI/2,E=0,O=PI,{scene,finScene,flag,H,P}=o,pose=gestes.pose,mix=monde.mix,ease=monde.ease;
 const {DESASTRE,ECHEC,PRESQUE,REUSSI,EXPLOIT,CRITIQUE,SUR}=De,sport=(p,...l)=>l.includes(p.style);
 // f(k) de 0 à 1 en n pas ; passée, la scène arrive tout de même au bout.
 const anim=function*(n,f){for(let i=1;i<=n&&!R.skip;i++){f(i/n);yield}f(1)};
 // Un corps que la scène déplace elle-même : pas de foulée, pas de sol sous les pieds.
 const tenir=(h,mime)=>{h.path=null;h.moved=0;h.driven=true;h.mime=mime},lacher=h=>{h.driven=h.mene=false;h.moved=0;h.mime=null;h.haut=0;h.net=true};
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
  if(n===ECHEC){yield* wait(12);yield* anim(16,k=>{h.z=mix(Z,Z+1,k)});lacher(h);joue('hero','essouffle','triste');yield* wait(30);yield* va(ren,[PORTAIL+.7,G+1.5],{});place('hero',PORTAIL-.5,G+1.6,N);cut([PORTAIL-1.8,1.5,G+6.2],[PORTAIL+.2,1.25,G+.6],40);yield* say(ren,'rac_f2',{cam:false,geste:'poings',humeur:'decide'});const q=R.who(ren);tenir(h,fixe(POSE.epaule));tenir(q,fixe(POSE.epaule));q.dir=q.turn=N;yield* anim(14,k=>{h.z=q.z=mix(G+1.6,Z,k*k)});cogner(1);flag('grille_stade',true);yield* wait(6);yield* anim(16,k=>{h.z=mix(Z,G-1.8,k);q.z=mix(Z,G-1.3,k)});lacher(h);lacher(q);joue('hero','rit','rire');joue(ren,'rit','rire');yield* wait(50);yield* arrivee(h);return}
  flag('grille_stade',true);yield* anim(14,k=>{h.z=mix(Z,G-1.6,k)});lacher(h);joue('hero','poings','content');joue(ren,'recule','surprise');cut([PORTAIL+3.8,1.5,G-4.6],[PORTAIL+.3,1.3,G+.2],40);yield* wait(24);
  if(n===PRESQUE){joue('hero','montre_objet','surprise');const m=new monde.Moule(),g=new THREE.Group();m.bar([0,0,0],[0,.26,0],.06,0xffd23a);m.bar([0,.24,0],[.14,.24,0],.06,0xffd23a);m.mesh(g);h.body();h.rig.parts.main1.add(g);yield* wait(40);yield* say(ren,'rac_f3',{cam:false,geste:'pense',humeur:'surprise'});joue('hero','nuque','timide');yield* wait(36);g.removeFromParent();yield* arrivee(h);return}
  if(n===CRITIQUE){const z0=b.z,x0=b.x;joue('hero','hanches','joie');yield* anim(60,k=>{b.z=mix(z0,h.z-1,ease(k));b.x=mix(x0,h.x,k);b.y=sol+.45+.4*abs(sin(k*PI*4))*(1-k)});yield* say(ren,'rac_f6',{cam:false,geste:'joie',humeur:'rire'});return}
  yield* say(ren,n===EXPLOIT?'rac_f5':'rac_f4',{cam:false,geste:'nuque',humeur:'surprise'});yield* arrivee(h);
 }
 // Par le bout de la clôture : rien à lancer, juste du souffle à trouver.
 function* tour(n,ren,h){
  yield* say(ren,'rac_7',{geste:'essouffle',humeur:'fatigue'});va('hero',[X+28,G+2.4],{run:true,wait:false}).next();va(ren,[X+25,G+2.8],{run:true,wait:false}).next();for(let i=0;i<120&&!R.skip;i++){cut([h.x+4.6,1.9,G+8.6],[h.x-.6,1.25,G+2],40);yield}yield* fade(1,10);for(const q of [h,R.who(ren)])q.path=null;place('hero',X+4,-42,O);place(ren,X+9,-40.6,O);yield* arrivee(h,false,true);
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

 // ── LE BUS SCOLAIRE. Il part ; enfin, presque toujours.
 const BUS={id:'bus',choix:[{cle:'courir',stat:'vitesse',diff:12},{cle:'couper',stat:'agilite',diff:12},{cle:'appeler',stat:'charisme',diff:10},{cle:'marcher'}],
  effets(p,r){if(r.niveau===CRITIQUE)p.objets.jetons=(p.objets.jetons||0)+3;if(r.niveau===ECHEC)Regles.donner(p,'pomme')}};
 const sol=(x,z)=>R.L.ground(x,z,9);
 // La chaussée la plus proche, parcourue vers le nord. sur(v,s,cote) : s pas de 1,4 m plus loin, cote mètres sur la droite.
 const voie=(x,z,l=5.1)=>{let m=null;for(const r of hikari.plans(R.L.id).routes)if(r.larg>=l)r.ax.forEach(([a,c],i)=>{const d=hypot(a-x,c-z);if(!m||d<m.d)m={d,i,ax:r.ax}});m.sens=m.ax[m.i][3]<0?1:-1;return m};
 const sur=(v,s,cote=0)=>{const n=v.ax.length,q=max(0,min(n-1.001,v.i+v.sens*s)),i=Math.floor(q),k=q-i,[x,z,dx,dz]=v.ax[i],[X,Z,DX,DZ]=v.ax[i+1],a=mix(dx,DX,k)*v.sens,b=mix(dz,DZ,k)*v.sens,l=hypot(a,b)||1,u=a/l,w=b/l;return {x:mix(x,X,k)-w*cote,z:mix(z,Z,k)+u*cote,a:Math.atan2(-w,u)}};
 // Un petit autobus sans vitres : on voit qui est dedans. Le nez vers +x, la porte sur son flanc droit.
 const carrosse=()=>{const g=objet(b=>{const O1=0xf08a2a,CR=0xfbf0d8,NU=0x26346a,W=1.18;
   b.box(0,.42,0,7.1,.14,2.3,0x3a3f58);for(const s of [-1,1])for(const [x,l] of s>0?[[-1.55,3.9],[3.32,.36]]:[[0,7]]){b.box(x,.36,s*W,l,.62,.1,O1);b.box(x,.98,s*W,l,.4,.1,CR)}
   for(const s of [-1,1]){b.box(s*3.5,.36,0,.12,.62,2.46,O1);b.box(s*3.5,.98,0,.12,.4,2.46,CR)}
   for(const s of [-1,1])for(const x of [-3.5,-1.75,0,1.9,3.5])b.box(x,1.38,s*W,.12,1.22,.1,CR);b.box(0,2.6,0,7.3,.2,2.56,NU);b.box(0,2.8,0,6.7,.12,2.1,CR);
   b.lum(()=>{b.box(3.6,2.32,0,.08,.3,1.5,0xffc83a);for(const z of [-.82,.82])b.box(3.58,.58,z,.06,.22,.34,0xfff4c0)});for(const z of [-.86,.86])b.box(-3.58,.62,z,.06,.24,.26,0xe03a2a);
   for(const [x,z] of [[-2.6,-.6],[-2.6,.6],[-1.2,-.6]]){b.box(x,.56,z,.62,.42,.84,NU);b.box(x-.3,.98,z,.12,.5,.84,NU)}b.box(2.3,.56,-.6,.6,.4,.7,NU);
   for(const x of [-2.3,2.35])for(const z of [-1.16,1.16])b.at(x,.42,z,0,()=>{for(let i=0;i<10;i++){const a=i/10*2*PI,e=(i+1)/10*2*PI,s=z>0?.12:-.12,p=(q,r,c)=>[r*cos(q),r*sin(q),c];b.quad(p(a,.42,-s),p(e,.42,-s),p(e,.42,s),p(a,.42,s),0x22242e);for(const [r,c,d] of [[.42,0x22242e,s],[.2,CR,s*1.15]]){b.tri([0,0,d],p(a,r,d),p(e,r,d),c);b.tri([0,0,d],p(e,r,d),p(a,r,d),c)}}})});
  // loge : [corps, avant, droite, regard]. Tout ce monde roule avec le bus.
  const bus={g,s:0,cote:1.5,v:null,loge:[],t:0,
   loc(x,z,y=0){const {x:X,y:Y,z:Z}=g.position,a=g.rotation.y;return [X+x*cos(a)+z*sin(a),Y+y,Z-x*sin(a)+z*cos(a)]},
   met(){const q=sur(bus.v,bus.s,bus.cote);bus.t++;g.position.set(q.x,sol(q.x,q.z)+.012*sin(bus.t*.9),q.z);g.rotation.y=q.a;for(const [h,x,z,d,y=.4] of bus.loge){if(!h)continue;const [X,Y,Z]=bus.loc(x,z,0);h.path=null;h.driven=h.mene=true;h.moved=0;h.x=X;h.z=Z;h.y=Y;h.haut=y;h.dir=h.turn=q.a+d}},
   ote(){g.removeFromParent();for(const [h] of bus.loge)if(h){h.driven=h.mene=false;h.haut=0;h.net=true}}};
  return bus};
 // Courir sans chemin : la foulée suit la distance vraiment parcourue.
 const foule=(h,x,z)=>{const d=hypot(x-h.x,z-h.z);h.path=null;h.driven=h.mene=true;h.mime=null;if(d>.002)h.dir=h.turn=Math.atan2(-(z-h.z),x-h.x);h.moved=d;h.x=x;h.z=z;h.y=sol(x,z)};
 const EQUIPAGE=()=>[{id:'chauffeur',nom:'chauffeur',coul:'#ffc85a',timbre:.82,look:distribution.passant(88,{adulte:true,corps:'rond',haut:'chemise',bas:'pantalon',accessoire:'casquette',coiffure:'court',cheveux:7,teintes:{haut:'#dfe8f6',accent:'#26346a',bas:'#26346a'}}),x:0,z:0,geste:'attente'},{id:'passager',nom:'eleve',coul:'#9ae0ff',look:distribution.eleve(9),x:0,z:0,geste:'attente'}];
 const garer=(v,s)=>{const b=carrosse();b.v=v;b.s=s;b.loge=[[R.who('chauffeur'),2.35,-.55,0,.02],[R.who('passager'),-2.9,.45,PI,.2]];b.met();return b};
 function* busScolaire(){
  const h=H(),C='chauffeur',v=voie(0,-92);yield* fade(1,8);scene(...EQUIPAGE());let b=garer(v,0);const pas=k=>sur(v,k,3.4),ou=k=>{const q=pas(k);return [q.x,q.z]};
  try{
   place('hero',-2.4,-70.5,N);joue('hero','attente','surprise');cut([-2.6,1.95,-64.5],[5.4,1.5,-84.5],42);sound('hist',0,.8,'klaxon');yield* fade(0,8);
   const r=yield* sparkroll.jouer(BUS,{x:-1,z:-74,angle:E}),n=r.niveau;b.met();
   if(n===SUR){joue('hero','salut','content');yield* wait(30);sound('hist',0,.8,'bus');yield* roule(b,90,.2);return}
   if(n===DESASTRE){
    // Trois plans d'une course héroïque. Le bus n'en faisait pas partie.
    h.teinte=cine.nues[P().style||0];for(const [i,[p,l,f]] of [[[1.4,.5,-9],[0,1.3,0],40],[[4.2,1.2,-1],[0,1.25,-.4],34],[[-1.1,2,-4.6],[0,1.35,0],36]].entries()){h.x=-1.2;h.z=-69;h.net=true;h.humeur=i?'colere':'decide';sound('hist',0,.6,i===2?'coeur':'elan');for(let k=0;k<58&&!R.skip;k++){foule(h,-1.2+.02*k*.3,-69-.132*k);h.eclat=.12+.2*i;cut([h.x+p[0],p[1]+.4,h.z+p[2]],[h.x+l[0],l[1]+.4,h.z+l[2]],f);yield}}
    h.eclat=0;h.driven=h.mene=false;const [X,,Z]=b.loc(2.7,2.4);place('hero',X-1.2,Z+7,N);const q=b.loc(8.6,4.6,1.9),w=b.loc(1.4,.9,1.35);cut(q,w,40);yield* va('hero',[X,Z],{run:true});joue('hero','essouffle','fatigue');regarde(C,h);yield* wait(50);yield* say(C,'bus_1',{cam:false,geste:'attente',humeur:'calme',regard:false});joue('hero','nuque','timide');yield* wait(44);yield* balade(b);return}
   if(r.c===1){const x0=8;place('hero',x0,-70.6,N);cut([3.4,1.5,-79.4],[7.6,1.35,-73],42);yield* va('hero',[x0,-72.2],{run:true});const z0=h.z;tenir(h,fixe(POSE.voltige));sound('hist',0,.6,'elan');yield* anim(26,k=>{h.z=mix(z0,-76.2,k);h.haut=1.35*(1-(2*k-1)**2);h.mime=fixe(k>.7?vers(POSE.voltige,POSE.chute,(k-.7)/.3):POSE.voltige)});h.haut=0;h.mime=fixe(POSE.reception);sound('land',0,.5);yield* wait(12);lacher(h)}
   else if(r.c===2){place('hero',-1.4,-73,N);cut([-.2,1.5,-78.4],[-1.2,1.45,-73],36);joue('hero','joie','surprise');yield* wait(60)}
   // Le départ, puis la poursuite le long du trottoir.
   sound('hist',0,.9,'bus');let k=-7.5,vb=0;{const [x,z]=ou(k);place('hero',x,z,N)}h.humeur='decide';const max0=n===ECHEC?.2:n===PRESQUE?.118:n===REUSSI?.112:.12,vh=n===ECHEC?.118:n>=EXPLOIT?.235:.158,fin=n>=EXPLOIT?9:1.4;if(n===CRITIQUE)h.teinte=cine.nues[P().style||0];
   for(let i=0;i<190&&!R.skip;i++){
    vb=min(max0,vb+.0022);b.s+=vb;b.met();k+=vh*min(1,(i+8)/22);foule(h,...ou(k));if(n===CRITIQUE)h.eclat=.55;
    const A=n>=EXPLOIT||n>ECHEC&&k>b.s-3.4,p=sur(v,A?max(k,b.s)+6.5:k-3.2,A?5.4:-.6),l=sur(v,A?(k+b.s)/2:k+4,A?2.4:2.5);cut([p.x,sol(p.x,p.z)+(A?1.5:1.9),p.z],[l.x,sol(l.x,l.z)+1.35,l.z],A?42:44);
    yield;if(n===ECHEC?i>120:k>=b.s+fin)break}
   h.eclat=0;h.driven=h.mene=false;h.moved=0;
   if(n===ECHEC){
    // Le petit du fond fait signe ; ce qu'il tenait roule jusqu'aux pieds du héros.
    joue('hero','essouffle','triste');joue('passager','salut','joie');const [px,py,pz]=b.loc(-3.9,.3,.6),pomme=objet(B=>{B.blob(0,.13,0,.14,.13,.14,0xe03a2a,3,.05);B.box(0,.25,0,.03,.07,.03,0x6a4a2a)});
    try{const c=sur(v,k-2.6,-1);cut([c.x,sol(c.x,c.z)+1.7,c.z],[h.x+1,sol(h.x,h.z)+1.2,h.z-9],40);const dx=h.x+.1-px,dz=h.z-.75-pz;for(let i=0;i<96&&!R.skip;i++){b.s+=.17;b.met();const u=min(1,i/84),x=px+dx*ease(u),z=pz+dz*ease(u);pomme.position.set(x,sol(x,z)+max(0,py-sol(x,z))*(1-min(1,u*4))+.12*abs(sin(u*15))*(1-u),z);pomme.rotation.x=-u*18;yield}
     joue('hero',null,'surprise');cut([h.x-1.7,h.y+1.1,h.z-2.8],[h.x,h.y+.95,h.z],36);yield* wait(40);joue('hero','prend');yield* wait(22);pomme.removeFromParent();joue('hero','mange','content');yield* wait(70)}finally{pomme.removeFromParent()}
    return}
   for(let i=0;i<30&&!R.skip;i++){vb*=.9;b.s+=vb;b.met();yield}
   const D=b.loc(2.7,2.2);if(n>=EXPLOIT){place('hero',D[0],D[2],b.g.rotation.y+PI/2);joue('hero','hanches','content');sound('hist',0,.6,'klaxon')}else{yield* va('hero',[D[0],D[2]],{run:true});h.dir=b.g.rotation.y+PI/2;joue('hero','essouffle','content')}
   cut(b.loc(7.4,4.6,1.85),b.loc(1.9,.8,1.45),38);regarde(C,h);regarde('hero',R.who(C));yield* wait(24);
   if(n!==PRESQUE)yield* say(C,n===REUSSI?'bus_4':n===EXPLOIT?'bus_5':'bus_6',{cam:false,geste:n===REUSSI?'attente':'salut',humeur:n===REUSSI?'content':'surprise',regard:false});
   if(n===PRESQUE)yield* terminus(b);else yield* balade(b)
  }finally{b.ote();regarde('hero',null);h.driven=h.mene=false;h.haut=0;finScene()}
 }
 function* roule(b,n,v){let q=0;for(let i=0;i<n&&!R.skip;i++){q=min(v,q+.004);b.s+=q;b.met();yield}}
 // Monté : la route défile, et quelqu'un la court plus vite que le bus.
 function* balade(b){
  const h=H();yield* fade(1,16);b.ote();sound('hist',0,.8,'bus');yield* R.aller('route',4.6,300,O);flag('vu_route',true);const v=voie(-4,292),kai=!flag('kai_route');scene(...EQUIPAGE(),...(kai?[un('kai',{x:0,z:300,dir:N})]:[]));b=garer(v,0);b.cote=.9;b.loge.push([h,-.85,-.55,PI/2]);b.met();joue('hero','attente','content');
  try{const K=R.who('kai');let k=-6.4,q=0;const cam=()=>cut(b.loc(1.7,-5,1.95),b.loc(-.7,0,1.75),46);cam();fade(0,20).next();
   for(let i=0;i<300&&!R.skip;i++){q=min(.105,q+.004);b.s+=q;b.met();if(K){k+=q+(i<60?0:.048);const o=sur(v,b.s+k,-1.75);foule(K,o.x,o.z);if(k>-3&&k<4){regarde('hero',K);if(k>-.6)joue('hero',null,'surprise')}}cam();yield}
   if(kai)flag('kai_route',true);yield* fade(1,20)}finally{b.ote();regarde('hero',null)}
  yield* R.aller('parc',6.6,172,O);const w=voie(0,170);scene(...EQUIPAGE());b=garer(w,1.5);
  try{const [x,,z]=b.loc(2.7,2.6);place('hero',x,z,b.g.rotation.y-PI/2);regarde('hero',null);cut([x-6.5,h.y+1.9,z+6.5],[x,h.y+1.4,z-1.5],42);yield* fade(0,20);joue('hero','salut','content');sound('hist',0,.8,'bus');yield* roule(b,110,.2)}finally{b.ote()}
 }
 // HIKARI TRANSIT. Il arrive, on monte, on descend. Une pression sur saut ou valider abrège tout ce qui reste.
 function* transit(g){
  // Le premier angle d'où rien ne cache le bus : ni lampadaire, ni tronc, ni abri devant l'objectif.
  const angle=q=>[[8.4,6],[9.6,4.2],[7,7.6],[10.5,6.6],[5.6,6],[-8.4,6],[-9.8,4.4],[9,-5]].find(([a,o])=>{for(let i=0;i<15;i++){const k=i/20,x=mix(a,.6,k),z=mix(o,.6,k),X=q.x+x*cos(q.a)+z*sin(q.a),Z=q.z-x*sin(q.a)+z*cos(q.a);if(R.L.near(X,Z,s=>hypot(s.x-X,s.z-Z)<(s.r??min(s.a,s.b))+(i<8?1.7:.8)))return false}return true})||[8.4,6];let A;
  const plan=(b,s)=>{const q=sur(b.v,s,b.cote);A||=angle(q);const [a,o]=A,Y=sol(q.x,q.z);cut([q.x+a*cos(q.a)+o*sin(q.a),max(Y,sol(q.x+a*cos(q.a)+o*sin(q.a),q.z-a*sin(q.a)+o*cos(q.a)))+2.3,q.z-a*sin(q.a)+o*cos(q.a)],[q.x,Y+1.3,q.z],42)};
  // Ceux qui suivent le héros font le voyage avec lui.
  const amis=[...R.suite],SIEGES=[[-.85,.45,PI/2],[-2,.45,PI/2],[-1.2,-.6,0]],installer=b=>{for(const [i,q] of [h,...amis].entries())if(SIEGES[i]){q.humeur='content';q.suit=null;b.loge.push([q,...SIEGES[i]])}b.met()},descendre=b=>{const [x,,z]=b.loc(.9,2.2);b.loge.length=2;for(const [i,q] of [h,...amis].entries()){q.driven=q.mene=false;q.haut=0;q.net=true;const u=i*.95;q.x=x+u*sin(b.g.rotation.y);q.z=z+u*cos(b.g.rotation.y);q.y=sol(q.x,q.z);q.path=null;q.at=null;if(i)q.suit=h}place('hero',x,z,b.g.rotation.y-PI/2)};
  const h=H(),zone=cartes.zoneDe(g),[X,Z,D]=acte1.BUS[g];let vite=false;const suite=()=>R.skip||(vite||=!!(story.entree?.jump||story.entree?.light)),anime=function*(n,f){for(let i=0;i<n&&!suite();i++){if(R.L.id!==zone)hikari.avancer(zone,3,X,Z);f(i/n);yield}f(1)};
  scene(...EQUIPAGE());let b=garer(voie(h.x,h.z,4),0);
  try{
   const d0=b.s;b.s=d0-13;b.met();plan(b,d0);sound('hist',0,.8,'bus');yield* anime(66,k=>{b.s=d0-13*(1-k)**2;b.met();h.face(b.g.position.x,b.g.position.z)});
   sound('hist',0,.45,'porte');joue('chauffeur','salut','content');if(!suite()){const [x,,z]=b.loc(.9,2.3);if(hypot(x-h.x,z-h.z)>9){const [u,,w]=b.loc(1.4,6);place('hero',u,w,0)}yield* va('hero',[x,z],{})}
   installer(b);yield* anime(16,()=>{});sound('hist',0,.35,'porte');sound('hist',0,.7,'bus');let q=0;yield* anime(64,()=>{q=min(.2,q+.004);b.s+=q;b.met()});yield* fade(1,vite?6:14);b.ote();
   yield* R.aller(zone,X,Z,D);scene(...EQUIPAGE());b=garer(voie(X,Z,4),0);if(!vite){const s=b.s;b.s=s-7;A=null;installer(b);plan(b,s);R.veil.to=0;R.veil.by=1/18;yield* anime(52,k=>{b.s=s-7*(1-k)**2;b.met()});sound('hist',0,.45,'porte');descendre(b);if(!suite())yield* va('hero',[X,Z],{});joue('hero',null,'content')}
   if(!vite){sound('hist',0,.6,'bus');let v=0;yield* anime(70,()=>{v=min(.24,v+.006);b.s+=v;b.met()})}else{b.ote();place('hero',X,Z,D);yield* R.wait(3);yield* fade(0,14)}
  }finally{b.ote();for(const q of amis){q.driven=q.mene=false;q.haut=0;q.suit=h}h.driven=h.mene=false;h.haut=0;if(hypot(h.x-X,h.z-Z)>6&&R.L.id===zone)place('hero',X,Z,D);finScene()}
 }
 // Il l'a eu. Ce n'était pas le bon.
 function* terminus(b){
  const h=H(),C='chauffeur';yield* fade(1,16);b.ote();yield* R.aller('route',4.6,300,O);scene(...EQUIPAGE());b=garer(voie(0,302),0);
  try{const [x,,z]=b.loc(2.7,2.5);place('hero',x,z,b.g.rotation.y+PI/2);cut(b.loc(7.4,4.8,1.9),b.loc(1.9,.9,1.45),38);regarde(C,h);yield* fade(0,18);yield* wait(20);yield* say(C,'bus_3',{cam:false,geste:'attente',humeur:'rire',regard:false});joue('hero','hausse','surprise');yield* wait(50);yield* fade(1,14)}finally{b.ote()}
  yield* fade(0,14);
 }

 // ── LA FILATURE. Quelqu'un regarde le laboratoire depuis les arbres, et ne s'attend pas à être regardé.
 const FILATURE={id:'filature',choix:[{cle:'suivre',stat:'agilite',diff:12},{cle:'deviner',stat:'intuition',diff:12},{cle:'laisser'}],
  effets(p,r){const f=p.drapeaux;f.indice_silhouette=true;if(r.niveau===ECHEC){f.indice_leo=true}if(r.niveau===PRESQUE||r.niveau>=REUSSI&&r.niveau<SUR)f.indice_ecoute=true;if(r.niveau===EXPLOIT)f.indice_carte=true;if(r.niveau===CRITIQUE)f.indice_tablette=true}};
 const plan=h=>{const o=distribution.jouet(h,'plan',B=>{B.box(0,-.02,0,.46,.03,.36,0x1c1a28);B.lum(()=>{B.box(0,.012,0,.4,.006,.3,0x3a1a6a);for(let i=0;i<5;i++){const p=a=>[.12*cos(a),.022,.12*sin(a)],a=i*1.2566;B.tri([0,.022,0],p(a+.5),p(a-.5),0xb04aff)}B.bar([-.16,.03,-.11],[.16,.03,.11],.022,0xffffff)})});o.visible=h.geste==='tablette';if(o.visible)h.rig.root.worldToLocal(o.position.copy(h.point('main-1'))).add({x:.1,y:.05,z:.08})};
 function* filature(){
  const h=H(),avant=h.extra,M='null1',at=(x,z,y=0)=>[x,sol(x,z)+y,z];yield* fade(1,8);scene(un(M,{x:-128,z:-24,dir:.25,geste:'bras_croises'}));
  place('hero',-122,-16.2,O);tourne('hero',M);joue('hero','recule','surprise');cut(at(-118.6,-13.6,1.85),at(-122.7,-22.7,1.25),42);yield* fade(0,8);yield* wait(30);
  const r=yield* sparkroll.jouer(FILATURE,{x:-120,z:-20,angle:E,avant:q=>{if(q.d)R.who(M).visible=false}}),n=r.niveau,m=R.who(M);m.visible=true;
  try{
   if(n===SUR){va(M,[[-139,-30],[-146,-46]],{pace:.13,wait:false}).next();yield* wait(50);joue('hero','hausse','inquiet');yield* wait(60);yield* fade(1,16);return}
   // Il s'enfonce sous les arbres.
   va(M,[[-131,-33],[-131.6,-42]],{pace:.075,wait:false}).next();
   if(n===DESASTRE){
    // Une cachette portative.
    const buis=objet(B=>{for(let i=0;i<9;i++)B.blob(.34*cos(i*2.4)*(i%3)/2,.16+.13*(i%4),.34*sin(i*2.4)*(i%3)/2,.26,.22,.26,i%2?0x5a9c3a:0x4a8a34,i+3,.25)});
    try{place('hero',-133.6,-35,S);joue('hero','genou','decide');const f=Math.atan2(-(-39-h.z),-132-h.x);h.dir=h.turn=f;buis.position.set(h.x+.62*cos(f),sol(h.x,h.z)+.12,h.z-.62*sin(f));place(M,-131.4,-34.4,N);m.path=null;cut(at(-134.4,-41.4,1.35),at(-132.4,-35.4,1.05),40);yield* va(M,[-131.9,-37],{pace:.05});yield* wait(34);tourne(M,'hero');regarde(M,h);yield* wait(46);sound('hist',0,.5,'feuilles');buis.position.y+=.05;yield* wait(50);yield* say(M,'fil_1',{cam:false,geste:'attente',humeur:'calme'});joue('hero',null,'timide');yield* wait(30);va(M,[[-131.6,-42],[-134,-56]],{pace:.06,wait:false}).next();regarde(M,null);yield* wait(80);joue('hero','assis_sol','triste');yield* wait(40);yield* fade(1,16)}finally{buis.removeFromParent()}return}
   if(r.c===0){
    // D'un tronc à l'autre.
    place('hero',-130,-19.6,O);h.furtif=true;cut(at(-127.4,-13.8,1.9),at(-133,-27,1.1),42);yield* va('hero',[[-133,-23.4],[-137.2,-27.2]],{pace:.075});h.furtif=false;joue('hero','dos','inquiet');yield* wait(26);yield* va('hero',[[-139.2,-30],[-138.2,-35]],{pace:.12})}
   else{joue('hero','pense','calme');R.shoot('hero',null,'gros');yield* wait(56);yield* fade(1,10);place('hero',-138.2,-35,N);place(M,-131,-33,N);va(M,[-131.6,-42],{pace:.06,wait:false}).next();cut(at(-141.4,-30.4,1.9),at(-134.6,-38,1.1),40);yield* fade(0,10)}
   h.dir=h.turn=Math.atan2(5.6,6.6);joue('hero','dos','decide');cut(at(-139.7,-30.9,1.85),at(-134.9,-39.7,1.2),40);yield* until(()=>!m.path,260);m.dir=S+.5;
   if(n===ECHEC){
    // Une branche, un oiseau, plus personne. Enfin, si.
    h.furtif=true;yield* va('hero',[-136.4,-37.4],{pace:.05});h.furtif=false;sound('land',0,.9);joue('hero','recule','surprise');cut(at(-135,-39.4,1.5),at(-136.6,-37,1.35),32);yield* wait(40);m.visible=false;m.path=null;cut(at(-135.7,-34.3,1.85),at(-133,-42,1.1),42);yield* wait(56);
    scene(un('leo',{x:-134.3,z:-34.7,dir:N}));tourne('leo','hero');cut(at(-131.5,-38.9,1.5),at(-135.5,-35.9,1.15),38);yield* wait(30);yield* say('leo','fil_2',{cam:false,geste:'pense',humeur:'calme'});tourne('hero','leo');joue('hero','recule','surprise');yield* wait(30);yield* say('leo','fil_2b',{geste:'montre',humeur:'decide'});yield* say('leo','fil_2c',{geste:'recule',humeur:'malin'});va('leo',[[-132,-30],[-124,-26]],{run:true,wait:false}).next();yield* wait(70);yield* fade(1,14);return}
   joue(M,'telephone','calme');yield* wait(30);
   if(n===CRITIQUE){
    // Si discret qu'on le prend pour un collègue.
    h.furtif=true;yield* va('hero',[-133,-40.4],{pace:.06});h.furtif=false;tourne('hero',M);joue('hero','ecoute','calme');cut(at(-136.2,-45.2,1.6),at(-132.4,-41,1.25),36);yield* say(M,'fil_4',{cam:false,geste:'telephone',humeur:'calme',garde:true,regard:false});tourne(M,'hero');joue(M,'tend','calme');yield* say(M,'fil_6',{cam:false,geste:'tend',humeur:'calme'});tourne(M,{x:-126,z:-46});joue(M,'telephone');joue('hero','tablette','surprise');h.extra=plan;
    cut(at(-132.5,-42.8,2.15),at(-133,-40.5,1.15),40);yield* wait(104);h.extra=avant;tourne(M,'hero');joue(M,'prend','calme');joue('hero','tend','timide');cut(at(-136.2,-45.2,1.6),at(-132.4,-41,1.25),36);yield* wait(24);yield* say(M,'fil_6b',{cam:false,geste:'incline',humeur:'calme'});va(M,[-134,-58],{pace:.07,wait:false}).next();yield* wait(40);joue('hero','hausse','surprise');yield* wait(56);yield* fade(1,16);return}
   yield* say(M,n===PRESQUE?'fil_3':'fil_4',{cam:false,geste:'telephone',humeur:'calme',garde:true,regard:false});
   if(n===PRESQUE){tourne(M,'hero');joue(M,'attente','plisse');sound('hist',0,.5,'feuilles');yield* wait(34);va(M,[-132,-60],{run:true,wait:false}).next();joue('hero','recule','surprise');yield* wait(64);yield* fade(1,14);return}
   yield* say(M,'fil_4b',{cam:false,geste:'telephone',humeur:'calme',garde:true,regard:false});va(M,[-133,-60],{pace:.075,wait:false}).next();
   if(n===EXPLOIT){
    const carte=objet(B=>{B.box(0,0,0,.34,.02,.22,0x1c1a28);B.at(0,.03,0,0,()=>{B.box(0,0,0,.1,.012,.1,0xb04aff);B.bar([-.09,.012,-.07],[.09,.012,.07],.025,0xffffff)})});try{const [x,y,z]=at(-131.8,-43.6,.03);carte.position.set(x,y,z);carte.rotation.y=.4;yield* wait(90);place('hero',x-.7,z+.9,N);tourne('hero',{x,z});joue('hero','genou','surprise');cut([x+1.5,y+1.35,z-2],[x-.25,y+.72,z+.4],42);yield* wait(56);yield* say('hero','fil_5',{cam:false,geste:'genou',humeur:'inquiet',garde:true});yield* fade(1,14)}finally{carte.removeFromParent()}return}
   yield* wait(60);joue('hero','pense','inquiet');R.shoot('hero',null,'gros');yield* wait(60);yield* fade(1,14);
  }finally{h.furtif=false;h.extra=avant;if(h.jouets?.plan)h.jouets.plan.visible=false;finScene();fade(0,16).next()}
 }
 // Dans la ruelle, ceux qui se sont déjà vus se reconnaissent.
 const reconnaitre=function*(qui){const i=De.issue(P(),FILATURE);if(!i)return;if(qui==='leo'&&i.niveau===ECHEC)yield* say('leo','fil_apres',{geste:'resiste',humeur:'surprise'});if(qui==='null1'&&(i.niveau===DESASTRE||i.niveau===CRITIQUE))yield* say('null1',i.niveau===DESASTRE?'fil_apres_1':'fil_apres_6',{cam:false,geste:'scanne',humeur:'plisse'})};

 // ── LE BALLON INCONTRÔLABLE. Ren sait le faire flotter. Le rappeler, c'est le chapitre suivant.
 // La voie du milieu est celle de la discipline du moment : son nom, son dessin et sa force changent avec elle.
 const FORCE=['agilite','puissance','agilite','puissance','agilite','puissance','vitesse','spark','spark','charisme'];
 const BALLON={id:'ballon',choix:[{cle:'rattraper',stat:'agilite',diff:12},{get cle(){return 'art_'+P().style},get stat(){return FORCE[P().style]},get sport(){return P().style},diff:10,si:p=>p.style!=null},{cle:'prevenir',stat:'charisme',diff:10},{cle:'laisser'}],
  effets(p,r){Partie.lier(p,'ren',[0,3,3,4,5,7,10,3][r.niveau]);if(r.c===2&&r.gagne)Partie.lier(p,'eleves',3)}};
 const /* shortcut: relevés sur le bâtiment et la statue, à reprendre s'ils changent. */VITRE=[-15.86,8.4,18.76],TETE=[-18.1,5.93,24.95];
 // Le geste de chaque discipline, bras et jambes ouverts vers le ballon.
 const ART=[pose({h:[0,1.1],b:[-.08,0],r:[0,.5],m0:[.2,2.1,-.24],m1:[.2,2.1,.24],p0:[.1,.3,-.2],p1:[-.3,.5,.2]}),pose({h:[0,1.1],b:[.1,.3],r:[0,.4],m0:[.55,1.8,-.3],m1:[.4,2,.4],p0:[.2,.4,-.3],p1:[-.3,.35,.3]}),pose({h:[-.1,1.15],b:[-.4,0],r:[0,.5],m0:[-.4,1.5,-.6],m1:[-.4,1.5,.6],p0:[.5,1.5,-.1],p1:[-.2,.3,.2]}),pose({h:[0,1.1],b:[.9,0],r:[0,.5],m0:[.8,1.7,-.2],m1:[.8,1.7,.2],p0:[-.6,.7,-.2],p1:[-.7,.6,.2]}),pose({h:[0,1.2],b:[-.9,.4],r:[0,.4],m0:[-.5,.8,-.4],m1:[-.4,1.5,.6],p0:[.4,2,-.1],p1:[-.1,.5,.3]}),POSE.epaule,pose({h:[.1,1.2],b:[-.1,.2],r:[0,.4],m0:[.3,1.6,-.3],m1:[-.2,1.3,.4],p0:[.45,1.1,-.1],p1:[-.3,.3,.2]}),pose({h:[0,1.15],b:[.6,0],r:[0,.5],m0:[.6,2.1,-.1],m1:[.6,2.1,.1],p0:[-.5,.6,-.15],p1:[-.5,.6,.15]}),pose({h:[0,1.1],b:[.1,.9],r:[.2,.4],m0:[-.2,2,.3],m1:[-.25,2,.4],p0:[.2,.35,-.3],p1:[-.3,.4,.3]}),pose({h:[0,1.1],b:[0,.5],r:[.2,.4],m0:[-.3,1.2,-.6],m1:[.5,2.1,.2],p0:[.1,.3,-.1],p1:[-.4,.8,.2]})];
 function* ballon(){
  const h=H(),Rn='ren',A=[-2.2,2.5,63];let trou=null;enCours=true;const col=cine.nues[P().style||0];yield* fade(1,8);
  scene(un('ren',{x:-2.2,z:63.6,dir:N}),el(1,{x:-9.4,z:34,dir:S,geste:'telephone'}),el(2,{x:6,z:58,dir:O,geste:'ecoute'}));place('hero',1.2,66,N+.6);regarde('hero',R.who(Rn));tourne('hero',Rn);
  const g=objet(b=>distribution.balle(b,0xffa03a,.3)),pos=(x,y,z)=>g.position.set(x,y,z),traj=k=>[mix(A[0],VITRE[0],k),mix(A[1],VITRE[1],k)+2.2*k*(1-k),mix(A[2],VITRE[2],k)],met=k=>pos(...traj(k)),aura=t=>{const {x,y,z}=g.position;g.rotation.set(t*7,t*5,0);vfx.film(t,(q,s,M)=>{q(M.GLOW,x,y,z,1.5,1.5,0,0);for(let i=0;i<3;i++){const f=Math.floor(t*11)+i*7,a=monde.noise(f)*6.3;cine.eclair(q,M,[x,y,z],[x+.8*cos(a),y+.8*sin(a),z],.03,0,f)}})};
  try{
   o.fx(aura);joue(Rn,'levite','joie');pos(A[0],1.6,A[2]-.5);cut([2.6,1.6,58.4],[-1.6,1.4,64],38);yield* fade(0,8);const mot=say(Rn,'bal_1',{cam:false,geste:'levite',humeur:'joie',garde:true});let i=0;while(!mot.next().done){i++;pos(A[0]+.1*sin(i*.05),min(2.5,1.6+i*.01),A[2]-.5);yield}
   sound('hist',0,.9,'spark');vibrate(0,8,120);joue(Rn,'recule','surprise');joue('hero',null,'surprise');regarde('hero',null);tourne('hero',{x:VITRE[0],z:VITRE[2]});cut([4,1.95,74],[0,5,20],44);yield* anim(20,k=>met(.26*ease(k)));yield* say(Rn,'bal_2',{cam:false,geste:'montre',humeur:'surprise',regard:false});
   const r=yield* sparkroll.jouer(BALLON,{x:0,z:58,y:0,angle:E,avant:q=>{if(q.d){g.visible=false;for(const k of ['ren','hall1','hall2'])R.who(k).visible=false}}}),n=r.niveau;g.visible=true;for(const k of ['ren','hall1','hall2'])R.who(k).visible=true;o.fx(aura);
   const facade=()=>{place('hall1',-4,30,S);cut([-10.4,2,41],[-16.6,6.9,18.8],42)},bris=()=>{sound('hist',0,1,'verre');vibrate(0,16,200)};
   if(n===SUR){
    // Une main de la vitre. Puis retour à l'envoyeur, sans ralentir.
    joue(Rn,'tend','decide');facade();yield* anim(44,k=>met(mix(.4,.985,ease(k))));yield* wait(54);const Q=R.who(Rn);cut([1.2,1.6,57.4],[-.9,1.5,64],40);sound('hist',0,.6,'spark');yield* say(Rn,'bal_s',{cam:false,geste:'hanches',humeur:'content',garde:true,regard:false});yield* anim(26,k=>pos(mix(-8,Q.x,k),mix(5,Q.y+1.95,k)+1.2*sin(k*PI),mix(46,Q.z-.1,k)));sound('land',0,.8);joue(Rn,'nuque','surprise');yield* anim(24,k=>pos(Q.x-.9*k,Q.y+1.95+1.1*sin(k*PI)*(1-k)-1.65*k*k,Q.z-1.1*k));joue('hero','rit','rire');yield* wait(56);return}
   // Qui s'en occupe : le héros, d'un bond, ou l'élève prévenue sous la fenêtre.
   let k=.26;
   if(r.c===2){joue('hero','joie','surprise');cut([-1.4,1.55,60],[1,1.45,66],34);yield* wait(40);tourne('hall1',{x:-6,z:60});joue('hall1',n===ECHEC?'salut':'montre_haut',n===ECHEC?'joie':'surprise');cut([-5.4,1.5,29.4],[-9.8,2.6,36],44);const e=R.who('hall1');yield* anim(34,u=>{met(mix(.4,.6,u));if(n!==ECHEC){tenir(e,fixe(vers(POSE.appel,ART[0],u)));e.haut=max(0,u-.45)*3.4;e.x=mix(-9.4,-10.3,u);e.z=mix(34,36.4,u)}});k=.6;if(n!==ECHEC){sound('hist',0,.6,'choc');const de=[...g.position];if(n>=REUSSI){yield* anim(30,u=>{pos(mix(de[0],h.x-.3,u),mix(de[1],1.3,u)+1.4*sin(u*PI),mix(de[2],h.z-.5,u));e.haut=max(0,1.87-3*u)});lacher(e);joue('hall1','joie','joie')}else{yield* anim(12,u=>{e.haut=1.87*(1-u)});lacher(e)}}}
   else{
    const I=traj(.44);place('hero',I[0]+3.4,I[2]+9,N+.35);cut([I[0]+3.8,1.1,I[2]-6.4],[I[0]+.4,2.9,I[2]+1.2],48);h.teinte=col;met(.26);yield* va('hero',[I[0]+.9,I[2]+2.4],{run:true});const x0=h.x,z0=h.z,HT=3.5,P1=r.c===1?ART[P().style]:ART[0];h.dir=h.turn=N+.35;tenir(h,fixe(POSE.appel));yield* wait(9);sound('hist',0,.8,'elan');h.eclat=.5;
    yield* anim(20,u=>{h.x=mix(x0,I[0]+.25,u);h.z=mix(z0,I[2]+.45,u);h.haut=HT*sin(u*PI/2);h.mime=fixe(vers(POSE.appel,P1,min(1,u*1.8)));met(mix(.26,.44,u))});sound('hist',0,n>=REUSSI?.5:.8,'choc');vibrate(0,12,140);k=.44;
    const x1=h.x,z1=h.z,rate=n===ECHEC;yield* anim(24,u=>{h.x=mix(x1,I[0]-.5,u);h.z=mix(z1,I[2]-1.4,u);h.haut=HT*(1-u*u);h.mime=fixe(vers(P1,POSE.chute,min(1,u*1.6)));if(n>=REUSSI)pos(h.x-.25,h.y+h.haut+mix(1.95,1.25,u),h.z-.35);else met(mix(.44,rate?.62:.5,u))});h.eclat=0;h.haut=0;h.mime=fixe(POSE.reception);sound('land',0,.6);yield* wait(12);lacher(h)}
   if(n>=REUSSI){
    joue('hero','porte','content');const b=h.point?.('main1');if(b)pos(h.x+.42*cos(h.turn),h.y+1.12,h.z-.42*sin(h.turn));place(Rn,h.x+3.6,h.z+4.4,N);va(Rn,[h.x+1.5,h.z+.9],{run:true,wait:false}).next();tourne('hero',{x:h.x+3,z:h.z+3});pos(h.x+.42*cos(h.dir),h.y+1.12,h.z-.42*sin(h.dir));cut([h.x+3.4,1.6,h.z-3.6],[h.x+.6,1.4,h.z+.3],38);yield* until(()=>!R.who(Rn).path,120);tourne(Rn,'hero');
    if(n===REUSSI){yield* say(Rn,'bal_r1',{cam:false,geste:'hausse',humeur:'content'});place('hall1',h.x+2.4,h.z-1.4,O);tourne('hall1',Rn);cut([h.x+.9,1.65,h.z-5],[h.x+1.3,1.25,h.z],40);yield* say('hall1','bal_r2',{cam:false,geste:'bras_croises',humeur:'calme',a:Rn});joue(Rn,'nuque','rire');yield* wait(40);return}
    if(n===CRITIQUE){for(const [i,x,z] of [[1,-2.2,-.6],[2,.3,2.9]]){place('hall'+i,h.x+x,h.z+z,N);tourne('hall'+i,'hero');joue('hall'+i,'joie','joie')}joue(Rn,'joie','surprise');sound('upgrade');yield* wait(60)}
    yield* say(Rn,n===CRITIQUE?'bal_c':'bal_x',{cam:false,geste:'enthousiaste',humeur:'joie'});g.visible=false;o.fx(null);
    if(yield* R.choix('jouer_oui','jouer_non')){yield* say(Rn,'bal_non',{geste:'hausse',humeur:'content'});return}
    for(const k of ['hall1','hall2'])R.who(k).visible=false;
    const d=yield* combat.duel({qui:Rn,look:distribution.gens.ren.look,nom:'story.nom_ren',style:0,arene:'basket',niveau:.6,regles:{sport:true,target:3,two:0,size:2},minutes:4,xp:42,jetons:3,maitrise:[0,10]});if(!d.abandon){flag('sport_joue',true);Partie.lier(P(),Rn,4);yield* say(Rn,d.gagne?'bal_xg':'bal_xp',{geste:d.gagne?'nuque':'joie',humeur:'rire'})}return}
   if(n===PRESQUE){const de=[...g.position],T=TETE;cut([-10.6,2.2,35.4],[-17.4,4.6,25],42);yield* anim(46,u=>pos(mix(de[0],T[0],u),mix(de[1],T[1],u)+2.6*sin(u*PI),mix(de[2],T[2],u)));sound('land',0,.7);yield* anim(20,u=>pos(T[0],T[1]+.3*abs(sin(u*PI*2))*(1-u),T[2]));o.fx(null);yield* wait(56);place('hero',-13.2,32.4,N+.5);place(Rn,-10.5,31,N+.6);place('hall1',-6.2,30.4,O);cut([-8.2,1.75,36.6],[-14.8,3,27],44);yield* wait(30);yield* say(Rn,'bal_p',{cam:false,regard:false,geste:'pense',humeur:'content'});return}
   facade();yield* anim(22,u=>met(mix(k,1,u)));
   if(n===ECHEC){sound('hist',0,.8,'choc');vibrate(0,10,120);yield* anim(40,u=>pos(VITRE[0]+1.4*u,VITRE[1]*(1-u*u)+.4*u,VITRE[2]+3.4*u));yield* wait(30);yield* say(Rn,'bal_e',{cam:false,geste:'joie',humeur:'content',regard:false,auto:true});sound('hist',0,.45,'verre');traces(true);cut([-13.4,6.6,25],[-15.9,8.3,18.7],36);yield* wait(80);return}
   bris();trou=objet(b=>{const p=i=>{const a=i*PI/7,d=i%2?.36+.1*(i%3):.62+.08*(i%4);return [VITRE[0]+d*cos(a),VITRE[1]+1.5*d*sin(a),VITRE[2]+.03]};for(let i=0;i<14;i++)b.tri([VITRE[0],VITRE[1],VITRE[2]+.03],p(i),p((i+1)%14),0x0c0a16)});g.visible=false;let e=0;const F=VITRE;o.fx(t=>{e=min(1,e+.022);vfx.film(t,(q,s,M)=>{for(let i=0;i<26;i++){const a=i*2.4,d=(.3+monde.noise(i)*2.4)*e;q(M.SHARD,F[0]+d*cos(a),F[1]+d*sin(a)-5.5*e*e,F[2]+.3+2.6*e*monde.noise(i+9),.34*(1-e*.6),.26*(1-e*.6),i%3?7:1,0,{rot:a+e*9})}})});yield* wait(90);o.fx(null);
   place('hero',h.x,h.z,null);cut([1.4,1.55,57.6],[-1.4,1.4,64],38);place('hero',.2,63.8,N);joue('hero',null,'timide');joue(Rn,null,'timide');yield* wait(30);yield* say('accueil','bal_d1',{cam:false,lent:false,nom:'nom_accueil',coul:distribution.gens.accueil.coul});joue(Rn,'recule','surprise');yield* say(Rn,'bal_d2',{cam:false,geste:'nuque',humeur:'inquiet',regard:false});joue('hero','nuque','timide');yield* wait(40);
  }finally{o.fx(null);trou?.removeFromParent();enCours=false;g.removeFromParent();h.eclat=0;h.driven=false;h.haut=0;h.mime=null;finScene();traces()}
 }
 // Ce que la cour en garde : un carton scotché, une vitre fendue, un ballon là où personne n'ira le chercher.
 let enCours=false;
 function traces(vite){
  if(R.L?.id!=='academie'||enCours&&!vite)return;const root=monde.here.root,i=De.issue(P(),BALLON);if(!i||i.niveau>PRESQUE||root.userData.ballon===P())return;if(i.niveau===PRESQUE&&vite)return;root.userData.ballon=P();const [x,y,z]=VITRE;
  if(i.niveau===PRESQUE)objet(b=>b.at(...TETE,.6,()=>distribution.balle(b,0xffa03a,.3)));
  else if(i.niveau===DESASTRE)objet(b=>{b.box(x-.02,y-1.55,z,1.5,3.1,.05,0xc89a64);for(const s of [-1,1])b.at(x,y+s*1.36,z+.04,0,()=>b.box(0,-.1,0,1.62,.2,.03,0xf0e4c0));b.box(x-.1,y-.9,z+.04,.12,1.9,.02,0xb88850)});
  else objet(b=>{const c=[x+.12,y+.2,z];for(const [a,l] of [[.3,.7],[1.2,1],[2.1,.8],[3.3,.75],[4.4,1.3],[5.3,.9]]){const m=[c[0]+.55*l*cos(a),c[1]+.55*l*sin(a),z],e=[max(x-.6,min(x+.6,c[0]+l*cos(a+.25))),c[1]+l*sin(a+.25),z];b.bar(c,m,.035,0xeaf4ff);b.bar(m,e,.025,0xeaf4ff)}});
 }

 const replique=()=>{const i=De.issue(P(),DEFI);return !!i?.gagne&&i.c===0};

 return {transit,voie,garer,busScolaire,filature,reconnaitre,ballon,traces,BUS,FILATURE,BALLON,duHall,replique,raccourci,cinqMinutes,machine,apresMachine,impression,el,defi,apresDefi,RACCOURCI,CINQ,MACHINE,IMPRESSION,DEFI,POSE};
};
