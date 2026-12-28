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
  yield* say(r1,'rac_1',{cam:false,geste:'montre',humeur:'surprise'});yield* fade(1,9);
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
  deBiais(n===CRITIQUE?.5:0);if(n>=EXPLOIT){cut([X-5.4,1.15,G-4.4],[X+.3,1.7,G+.6],44);yield* va('hero',[X,G+6],{run:true});h.dir=N;joue('hero','poings','decide');yield* wait(14);yield* va('hero',[X,G+1.7],{run:true})}
  if(n===CRITIQUE){
   b.z=G-3.4;b.x=X;const vole=anim(46,k=>{b.y=sol+.5+3.6*sin(min(1,k*1.35)*PI/2);if(k>.55){b.z=h.z-.3;b.y=h.y+h.haut+1.1;b.x=h.x}}),saut=franchir(h,true,G-3.6);for(let i=0;i<16;i++){saut.next();yield}
   let q;do{q=saut.next();vole.next();h.eclat=.5;h.teinte=cine.nues[P().style];if(!q.done)yield}while(!q.done);h.eclat=0;joue('hero','porte','joie');b.pris=true;cut([X-3.2,1.5,G-9],[X+.4,1.35,G-3],37);sound('upgrade');joue(ren,'joie','surprise');yield* wait(50);b.pris=false;b.t=30;b.x=h.x+.4;b.z=h.z-.4;b.y=sol+1;yield* say(ren,'rac_s6',{cam:false,geste:'enthousiaste',humeur:'surprise'});return}
  yield* franchir(h);joue(ren,'recule','surprise');yield* wait(14);if(n===EXPLOIT){yield* arrivee(h,true);cut([X-1.9,1.5,G-3.4],[X+2.5,1.4,G+2],38);yield* say(ren,'rac_s5',{cam:false,geste:'enthousiaste',humeur:'surprise',regard:false});return}
  cut([X-1.9,1.5,G-3.4],[X+2.5,1.4,G+2],38);yield* say(ren,'rac_s4',{cam:false,geste:'recule',humeur:'surprise'});yield* arrivee(h);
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

 return {raccourci,RACCOURCI,POSE};
};
