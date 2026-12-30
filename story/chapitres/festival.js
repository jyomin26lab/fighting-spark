'use strict';
// HISTOIRE, ACTE 1, CHAPITRE 7 : LE FESTIVAL DES PASSIONS. Une journée à flâner, un tournoi qu'on peut perdre, et cinq petits accidents que tout le monde explique très bien.
const chapitreFestival=o=>{
 const R=recit,{un,passant,eleve}=distribution,{wait,fade,cut,glide,say,choix,va,place,joue,tourne,regarde}=R,{scene,finScene,flag,H,P,etape,escorte,nuitee,zone}=o,{PI,sin,cos,min,floor}=Math,S=-PI/2,N=PI/2,E=0,O=PI;
 const nom=id=>R.txt('nom_'+id),dit=(id,k,g,m,q)=>say(id,'fete_'+k,{geste:g,humeur:m,...q}),apres=()=>P().etape!=='festival',gens=(id,n,q)=>({id,look:passant(n,q?.adulte!=null?{adulte:q.adulte}:{}),nom:q?.nom||'forain',coul:'#ffe0b0',timbre:.9+.05*(n%7),...q});

 function* arriver(){
  P().heure='apresmidi';etape('festival');yield* R.aller('festival',0,57,N);R.suivreMoi();const h=H();scene(un('ren',{x:1.5,z:56.4,dir:N}),un('mei',{x:-1.5,z:56.6,dir:N}));cut([0,17,86],[0,3,20],50);glide([-3,3.4,66],[0,3,30],46,250);yield* fade(0,30);sound('hist',0,.7,'murmure');yield* wait(230);cut([2.4,1.6,52.6],[0,1.35,57],40);
  yield* dit('ren','1','enthousiaste','joie',{cam:false});yield* dit('mei','2','tablette','calme',{a:'ren'});yield* dit('ren','3','nuque','joie',{a:'mei'});yield* dit('mei','4','montre','calme');yield* o.finFondu(escorte);
 }

 // ── Les stands.
 // Le « Plat des Passions » : on goûte sans savoir. Ren a déjà goûté les trois.
 const plat=function*(){
  yield* dit('marchand','plat_1','explique','content');const i=yield* choix('fete_plat_a','fete_plat_b','fete_plat_c');joue('marchand','donne:plat','content');yield* wait(26);joue('marchand','attente','content');joue('hero','mange:plat','surprise');yield* wait(70);joue('hero',['main_visage','rit','mange:plat'][i],['surprise','joie','content'][i]);sound('hist',0,.7,i?'bravo':'souffle');yield* dit('marchand','plat_2'+'abc'[i],i?'rit':'recule',i?'rire':'surprise');if(!flag('fete_plat')){flag('fete_plat',i+1);Regles.donner(P(),'plat');R.shoot('hero',null,'gros');yield* sac.lever('plat')}joue('hero','attente','content');
 };
 // Le tir : des boîtes qui passent sur trois étagères. Le patron a l'air de souhaiter qu'on échoue.
 const TIR=(x,y,z)=>[24+x*cos(.6)-z*sin(.6),y,28+x*sin(.6)+z*cos(.6)];
 const tir=function*(){
  yield* dit('tireur','tir_1','hanches','plisse');if(yield* choix('fete_tir_a','fete_non'))return;yield* fade(1,8);const C=[...TIR(0,1.7,4.4)];place('hero',...[TIR(0,0,2.4)[0],TIR(0,0,2.4)[2]],.6+N);H().sansTete=true;{const [x,,z]=TIR(-3.6,0,1.4);place('tireur',x,z,.6)}cut(C,TIR(0,2,-2.6),44);const g=new THREE.Group(),L=[];for(let i=0;i<6;i++){const b=new monde.Moule();b.cyl(0,0,0,.24,.24,.52,9,[0xe8583a,0xffd23a,0x3a9aa8][i%3]);b.cyl(0,.18,0,.245,.245,.16,9,0xfffaf0);const q=new THREE.Group();b.mesh(q);g.add(q);L.push(q)}R.L.root.add(g);const pos=(i,t)=>TIR(((i*1.7+t*(.018+.006*(i%3))*(i%2?1:-1))%4.4+4.4)%4.4-2.2,.78+(i%3)*.72,-2.45);let k=0,tourne_=true;o.fx(()=>{if(!tourne_)return;k++;L.forEach((q,i)=>{if(q.visible)q.position.set(...pos(i,k))})});yield* fade(0,8);
  let n;try{n=yield* R.ouvrir(jeux.viser({tirs:8,temps:1200,col:'#ff9a5a',cibles:L.map((_,i)=>()=>{const [x,y,z]=pos(i,k);return [x,y+.26,z,.3]}),tir:i=>{L[i].visible=false;sound('hist',0,.6,'choc')}}))}finally{tourne_=false;o.fx(null);g.removeFromParent();H().sansTete=false}
  const bien=n>=5;yield* dit('tireur',bien?'tir_2a':'tir_2b',bien?'recule':'rit',bien?'surprise':'rire');if(bien&&flag('fete_tir')!==2){yield* combat.gains({xp:25,jetons:4,garde:['accessoire_9'],objets:['gain_accessoire']},true)}flag('fete_tir',bien?2:1);
 };
 // La pêche aux pin's : la petite fille n'en a jamais remonté un. Le joueur a deux mains de plus.
 const peche=function*(){
  yield* dit('pecheuse','peche_1','genou','plisse');const i=yield* choix('fete_peche_a','fete_peche_b');joue('hero','genou:canne','decide');yield* wait(60);sound('hist',0,.7,'souffle');joue('hero','joie','joie');joue('pecheuse','joie','joie');yield* dit('pecheuse',i?'peche_2b':'peche_2a','enthousiaste','joie');if(!flag('fete_peche')){flag('fete_peche',i+1);yield* combat.gains({xp:12,jetons:i?1:3},true)}
 };
 // La cabine. La même pose, un autre jour ; l'album s'épaissit.
 const cabine=function*(){
  yield* dit('photographe','photo_1','montre','joie');if(yield* choix('fete_photo_a','fete_non'))return;yield* fade(1,10);const [x,z]=[-19.6,27.8];scene(un('ren',{x:x+.95,z:z-.4,dir:S+.5}),un('mei',{x:x-.95,z:z+.5,dir:S+.5}));place('hero',x,z,S+.5);cut([x+1.7,1.4,z+3.1],[x,1.2,z],38);yield* fade(0,10);for(const [q,g,m] of [['hero','victoire','joie'],['ren','levite','rire'],['mei','dos','content']])joue(q,g,m);yield* wait(40);yield* jeux.photo('festival');yield* wait(36);const der=P().album.findLast(q=>q.id==='festival');if(der)yield* R.ouvrir(jeux.montrer(der));joue('hero','attente');yield* dit('mei','photo_2','rit','joie');flag('photo_festival',true);yield* o.finFondu(escorte);
 };
 // La machine du docteur. Elle marchait très bien, avant.
 const machine=function*(){
  if(flag('stand_vide')){yield* dit('kanda','vol_2','main_visage','inquiet');return}
  if(flag('machine_panne')){yield* dit('kanda','mac_6','ouvre','calme');return}
  yield* dit('kanda','mac_1','enthousiaste','joie');yield* fade(1,8);scene(un('naoki',{x:-32.4,z:16.8,dir:O,geste:'attente'}),un('kanda',{x:-33.4,z:20.2,dir:S-.6}),un('ren',{x:-29,z:20,dir:O}),un('mei',{x:-28.6,z:18.2,dir:O}));place('hero',-29.6,16.4,O);cut([-28,1.8,13.6],[-33.6,1.35,17.8],42);yield* fade(0,8);yield* dit('kanda','mac_2','ajuste','content',{cam:false});sound('hist',0,.8,'bip');yield* wait(70);joue('naoki','attente','plisse');yield* dit('kanda','mac_3','tablette','bas',{cam:false});yield* say('naoki','fete_mac_4',{nom:'nom_voix',cam:false,geste:'hausse',humeur:'plisse'});yield* va('naoki',[[-26,10],[-10,8]],{pace:.13,wait:false});yield* wait(50);
  joue('kanda','montre','content');yield* say('kanda','fete_mac_5',{cam:false,geste:'montre',humeur:'content'});yield* va('hero',[-33,16.8],{});tourne('hero',{x:-38,z:16.8});joue('hero','attente','timide');let t0=null;sound('hist',0,.9,'bip');o.fx(t=>{t0??=t;const k=t-t0;vfx.film(t,(q,s,M)=>{for(let i=0;i<10;i++)q(M.GLOW,-37.6+.3*sin(k*9+i),2+.8*cos(i),17.8+.8*sin(i),.7+.4*sin(k*20+i),.7,floor(k*12+i)%9,0,{alpha:.8})})});yield* wait(70);sound('hist',0,1,'brouille');R.veil.c='#fff';R.veil.k=.8;R.veil.to=0;R.veil.by=.03;o.fx(null);flag('machine_panne',true);joue('kanda','recule','surprise');yield* wait(40);yield* dit('ren','mac_7','recule','surprise',{cam:false});yield* say('kanda','fete_mac_8',{cam:false,geste:'nuque',humeur:'content'});cut([-30.4,1.9,22.6],[-33.5,1.75,20],33);regarde('kanda',{x:-37,z:17.6});yield* wait(70);regarde('kanda',null);yield* o.finFondu(escorte);
 };
 // Un homme gris qui aime beaucoup les enfants en action. Il range toujours son appareil un peu trop tôt.
 const visiteur=function*(h){yield* dit('visiteur','vis_1','parle','content');const i=yield* choix('fete_vis_a','fete_vis_b');yield* dit('visiteur',i?'vis_2b':'vis_2a','hausse','content');yield* wait(16);yield* say('visiteur','fete_vis_3',{geste:'attente',humeur:'content',mots:{nom:P().nom}});flag('visiteur_vu',true);yield* va('visiteur',[[h.x-6,h.z+6],[h.x-16,h.z+18]],{pace:.05,wait:false});yield* wait(80);h.visible=false;tourne('hero','visiteur');joue('hero','pense','surprise')};

 const peindre=m=>{const h=H();if(m)P().fiche.peint=m;else delete P().fiche.peint;if(h.rig){world.remove(h.rig.root);h.rig=null}h.look={...P().fiche}};
 // ── L'atelier de Venus : un visage, deux minutes, aucun miroir avant la fin.
 const venus=function*(){
  yield* dit('venus','ven_1','explique','content');const m=yield* choix('fete_ven_a','fete_ven_b','fete_ven_c','fete_non');if(m===3)return;yield* fade(1,10);const [x,z]=[-31.4,-18.4];scene(un('venus',{x:x+1.25,z:z+.2,dir:O,geste:'peint'}),un('ren',{x:-27,z:-15.4,dir:O,geste:'mange'}),un('mei',{x:-27.6,z:-16.4,dir:O,geste:'tablette'}));place('hero',x,z,E);joue('hero','assis','timide');cut([x+.7,1.7,z+4.6],[x+.6,1.3,z],36);yield* fade(0,10);yield* wait(46);yield* say('venus','fete_ven_2',{cam:false,geste:'peint',humeur:'calme'});const i=yield* choix('fete_ven_d','fete_ven_e');yield* say('venus',i?'fete_ven_3b':'fete_ven_3a',{cam:false,geste:'peint',humeur:i?'bas':'content'});if(i){yield* wait(50);yield* say('venus','fete_ven_4',{cam:false,geste:'peint',humeur:'calme'})}
  yield* fade(1,12);peindre(m+1);joue('hero','attente','surprise');cut([x+2.7,1.5,z+.5],[x,1.42,z-.2],34);place('venus',x-.5,z-1.15,E);joue('venus','hanches','fier');yield* fade(0,14);yield* wait(80);joue('hero','joie','joie');yield* say('venus','fete_ven_5',{cam:false,geste:'hanches',humeur:'fier'});flag('atelier_venus',i+1);partage('venus');yield* o.finFondu(escorte);
 };
 const partage=id=>{Partie.lier(P(),id,6);if(Partie.lien(P(),id)>=2)Partie.nouer(P(),id,3)};

 // ── La fresque : elle demande ce qu'on aime. Un seul mot, dit-elle. Elle peint ce qu'on répond.
 const fresque=function*(){
  const A='alessia',a=(k,g,m,q)=>say(A,'fresque_'+k,{geste:g,humeur:m,...q});if(flag('fresque_finie')){yield* a('fin','hanches','content');return}
  if(!flag('alessia_vue')){yield* a('1','montre_haut','joie');yield* a(Partie.lien(P(),'alessia')?'2b':'2','rit','rire');yield* dit('mei','mei_mur','pense','calme');flag('alessia_vue',true)}
  yield* a('3','explique','content',{plan:'gros'});const k=yield* choix('fresque_a','fresque_b','fresque_c','fresque_d');joue(A,'attente','surprise');yield* wait(30);yield* a('4'+'abcd'[k],k===3?'pense':'enthousiaste',k===3?'doux':'joie');yield* a('5','donne:pinceau','decide');yield* fade(1,10);
  scene(un(A,{x:-41.6,z:-2.2,dir:E}),un('ren',{x:-42,z:4.6,dir:O,geste:'peint'}),un('mei',{x:-42,z:3,dir:O,geste:'peint'}),...[-6,-4.4,5.9].map((z,i)=>({...gens('peintre'+i,20+i*3,{nom:'eleve'}),x:-42,z,dir:O,geste:'peint'})));place('hero',-41.6,.2,E);cut([-35.6,2.1,-1],[-42,1.7,-1],48);yield* fade(0,10);yield* R.ouvrir(jeux.mimer({qui:A}));
  joue('ren','peint','surprise');cut([-39.4,1.6,6],[-42,1.35,4],36);yield* dit('ren','main','peint','surprise',{cam:false,a:'mei'});yield* dit('mei','main2','peint','joie',{cam:false,a:'ren'});yield* a('6','rit','rire',{cam:false});yield* fade(1,24);flag('fresque',k+1);flag('fresque_finie',true);place('hero',-37,.6,O);place(A,-37.2,-1.2,O);place('ren',-36.8,2.2,O);place('mei',-36.9,3.6,O);for(const q of ['hero',A,'ren','mei'])joue(q,'attente','surprise');cut([-31,2.4,.4],[-44,2.4,.2],34);yield* fade(0,40);glide([-27.6,2.6,.6],[-44,2.3,.2],44,200);sound('hist',0,.6,'spark');yield* wait(200);
  yield* a('7','hanches','doux',{cam:false,lent:true});yield* dit('mei','celadon','montre','content',{cam:false,a:A});yield* a('8','ecoute','surprise',{cam:false});yield* a('9','rit','rire',{cam:false});yield* jeux.photo('fresque');yield* combat.gains({xp:30},true);yield* sac.recevoir('fresque');yield* o.finFondu(escorte);
 };

 // ── Les coachs hors de leurs pavillons. Une phrase, une réponse, et quelque chose qui bouge.
 const LIEUX={nael:[29,-2,N,'dribble'],aya:[-15,-11,E,'ecoute'],teo:[26,2.6,O,'jongle'],malo:[-24.6,38,E,'assis'],yara:[-7,-26,S,'danse'],lin:[11,-25,S,'dos'],arun:[27,-24,O,'incline'],mako:[33,24,S,'telephone'],ewan:[13,24,S,'swing']};
 const TONS={nael:['salut','content'],aya:['incline','calme'],teo:['jongle','joie'],malo:['pense','timide'],yara:['danse','joie'],lin:['dos','plisse'],arun:['incline','calme'],mako:['hausse','content'],ewan:['pense','content']};
 const moment=id=>function*(){const d=(k,g,m,q)=>say(id,'fete_'+id+'_'+k,{geste:g,humeur:m,...q});if(flag('moment_'+id)){yield* d('3',...TONS[id]);return}yield* d('1',...TONS[id]);const i=yield* choix('fete_'+id+'_a','fete_'+id+'_b');joue(id,'attente',i?'surprise':'content');yield* wait(24);yield* d(i?'2b':'2a',i?'hausse':'rit',i?'content':'rire',{plan:'gros'});flag('moment_'+id,i+1);partage(id)};

 // ── LE TOURNOI. Huit noms à la craie. Chaque manche compte vraiment ; perdre n'arrête que le tableau.
 const inscrire=function*(){
  if(P().etape==='tournoi'){yield* tournoi();return}
  yield* dit('accueil','ins_1','explique','content');if(yield* choix('fete_ins_a','fete_ins_b')){yield* dit('accueil','ins_non','hausse','content');return}
  yield* say('accueil','fete_ins_2',{geste:'tablette',humeur:'content',mots:{nom:P().nom}});yield* dit('ren','ins_3','enthousiaste','joie');yield* dit('mei','ins_4','tablette','calme');yield* fade(1,10);scene(un('accueil',{x:15.2,z:-9.4,dir:S}),un('ren',{x:12.6,z:-6.4,dir:N}),un('mei',{x:14.6,z:-5.6,dir:N}),un('kai',{x:8,z:-6.4,dir:E,geste:'dos'}));place('hero',13.6,-5.4,N);yield* fade(0,10);yield* dit('ren','ins_5','montre','joie',{a:'kai'});yield* dit('kai','ins_6','dos','plisse',{a:'ren'});yield* dit('accueil','ins_7','tablette','calme',{a:'kai'});yield* wait(16);yield* dit('kai','ins_8','attente','bas',{lent:true});etape('tournoi');yield* tournoi();
 };
 const PLACES=[[39,-10],[45,-10]],public_=(n=22)=>[...Array(n)].map((_,i)=>gens('pub'+i,40+i*3,{nom:'passant',...(i%2?{x:36+(i*2.7)%13,z:-20.4-(i%3)*.9,dir:S}:{x:54.4+(i%3)*.9,z:-15+(i*2.3)%11,dir:O}),y:.5*(1+i%3),geste:['assis','enthousiaste','assis','joie'][i%4],foule:true}));
 const tours=()=>{const m=P().nom,q=flag('trn_q'),s=flag('trn_s'),f=flag('tournoi'),a=nom('nino');return [[m,a,nom('saki'),nom('isao'),nom('ren'),nom('riko'),nom('dario'),nom('vicky')],...(q?[[q===2?m:a,nom('saki'),nom('ren'),nom('dario')]]:[]),...(s?[[s===2?m:q===2?nom('saki'):a,nom('ren')]]:[]),...(f?[[f===4?m:nom('ren')]]:[])]};
 const tableau=()=>R.ouvrir(jeux.tableau({titre:R.txt('fete_tournoi'),tours:tours(),moi:P().nom}));
 function* manche(id,niveau,arene){
  yield* fade(1,12);scene(un(id,{x:PLACES[1][0],z:PLACES[1][1],y:.55,dir:O}),...(id!=='ren'?[un('ren',{x:37,z:-1.6,dir:N,geste:'enthousiaste'})]:[]),un('mei',{x:38.8,z:-1.2,dir:N,geste:'tablette'}),...public_());place('hero',PLACES[0][0],PLACES[0][1],E,{y:.55});cut([34,3.6,1],[43,1.4,-10],46);yield* fade(0,12);sound('hist',0,.9,'bravo');yield* wait(40);yield* dit(id,'av_'+id,id==='saki'?'incline':'poings',id==='saki'?'calme':'joie');
  const g=distribution.gens[id];return yield* combat.duel({qui:id,look:R.who(id).look,nom:'story.nom_'+id,style:g.athleteId??0,arene,niveau,vies:2,recit:true,xp:60,jetons:3});
 }
 function* tournoi(){
  R.suivreMoi();
  if(!flag('trn_q')){
   yield* tableau();const r=yield* manche('nino',.55,'foot');if(r.abandon){finScene();return}flag('trn_q',r.gagne?2:1);yield* dit('nino',r.gagne?'nino_g':'nino_p',r.gagne?'rit':'enthousiaste','joie');if(!r.gagne){yield* dit('mei','perdu_1','parle','doux');yield* dit('ren','perdu_2','enthousiaste','joie')}yield* demonstrationKai();
  }
  if(!flag('trn_s')){
   if(flag('trn_q')===2){
    // Saki n'existe plus. C'est écrit nulle part, justement.
    yield* fade(1,10);scene(un('accueil',{x:15.2,z:-9.4,dir:S,geste:'tablette'}),un('saki',{x:12.4,z:-6.6,dir:N}),un('ren',{x:10.8,z:-5.4,dir:N}),un('mei',{x:14.8,z:-5,dir:N}));place('hero',13.4,-4.8,N);yield* fade(0,10);yield* dit('accueil','efface_1','tablette','surprise');yield* dit('saki','efface_2','incline','calme',{a:'accueil'});yield* dit('accueil','efface_3','ecoute','content',{a:'saki'});yield* dit('mei','efface_4','tablette','calme');
    const r=yield* manche('saki',.8,'dojo');if(r.abandon){finScene();return}flag('trn_s',r.gagne?2:1);yield* dit('saki',r.gagne?'saki_g':'saki_p','incline',r.gagne?'content':'calme');
   }else flag('trn_s',1);
   // Le résultat à l'envers : la craie dit une chose, tout le monde en a vu une autre.
   yield* fade(1,10);scene(un('accueil',{x:15.2,z:-9.4,dir:N,geste:'attente'}),un('ren',{x:12.6,z:-6.2,dir:N}),un('mei',{x:18,z:-6,dir:N+.5}));place('hero',13.4,-5,N);cut([15.2,2.3,-2],[16,1.9,-11],42);yield* fade(0,10);yield* wait(30);cut([13.6,1.75,-8.6],[12.8,1.5,-5.9],36);yield* dit('ren','envers_1','recule','surprise',{cam:false});cut([15.2,2.3,-2],[16,1.9,-11],42);yield* dit('accueil','envers_2','pense','surprise',{cam:false});yield* wait(20);yield* dit('accueil','envers_3','peint','calme',{cam:false});flag('resultat_inverse',true);yield* tableau();
  }
  let f;if(flag('trn_s')===2){
   yield* dit('ren','fin_1','etire','decide');yield* dit('ren','fin_2','poings','joie',{plan:'gros'});const r=yield* manche('ren',1.05,'basket');if(r.abandon){finScene();return}f=r.gagne?4:3;flag('tournoi',f);if(f===4)familles.estimer(P(),familles.du(P()));yield* dit('ren',r.gagne?'ren_g1':'ren_p1',r.gagne?'essouffle':'joie',r.gagne?'rire':'joie');yield* dit('ren',r.gagne?'ren_g2':'ren_p2',r.gagne?'tend':'nuque',r.gagne?'content':'surprise',{plan:'gros'});Partie.lier(P(),'ren',10);
  }else{
   // Battu : on reste au bord, et ce qu'on crie compte.
   f=flag('trn_q')===2?2:1;flag('tournoi',f);const adv=flag('trn_q')===2?'saki':'nino';yield* fade(1,12);scene(un('ren',{x:PLACES[0][0],z:-10,y:.55,dir:E,geste:'garde'}),un(adv,{x:PLACES[1][0],z:-10,y:.55,dir:O,geste:'garde'}),un('mei',{x:40.4,z:-1.4,dir:N}),...public_());place('hero',38.8,-1.6,N);cut([35,2.4,2.6],[42,1.3,-8],44);yield* fade(0,12);yield* say('ren','fete_bord_1',{cam:false,geste:'essouffle',humeur:'fatigue'});const i=yield* choix('fete_bord_a','fete_bord_b');joue('hero','enthousiaste','joie');sound('hist',0,1,'bravo');yield* wait(30);joue('ren',i?'pense':'poings','decide');yield* wait(30);cut([42.4,1.9,-3],[42,1.35,-10],44);joue('ren','dribble','decide');yield* wait(26);joue(adv,'recule','surprise');joue('ren','levite','joie');sound('hist',0,1,'choc');yield* wait(50);joue(adv,'genou','fatigue');joue('ren','victoire','surprise');yield* wait(40);yield* say('ren','fete_bord_2',{cam:false,geste:'main_visage',humeur:'surprise'});yield* say('ren',i?'fete_bord_3b':'fete_bord_3a',{geste:'joie',humeur:'joie'});Partie.lier(P(),'ren',12);
  }
  yield* fade(1,12);yield* tableau();
  // La coupe.
  const champ=f===4?'hero':'ren';scene(un('aoki',{x:1.2,z:-35,y:1.16,dir:S}),un('ren',{x:champ==='ren'?-.6:-3,z:-35,y:1.16,dir:S}),un('mei',{x:-4.4,z:-35.2,y:1.16,dir:S}),...public_(9).map((q,i)=>({...q,x:-6+i*1.5,z:-24-(i%2),y:0,dir:N,geste:'joie'})));place('hero',champ==='hero'?-.6:-1.9,-35,S,{y:1.16});cut([1,3,-26.6],[-1,2.05,-35],36);yield* fade(0,16);sound('hist',0,1,'bravo');joue('aoki','donne:coupe','content');yield* wait(40);joue('aoki','attente','content');joue(champ,'presente:coupe','joie');{const h=R.who(champ);place(champ,h.x,h.z,S,{y:1.16});cut([h.x-.5,2.9,-31.4],[h.x-.05,2.85,-35],27)}yield* wait(70);cut([1,3,-26.6],[-1,2.05,-35],36);yield* dit('aoki','coupe_1','parle','calme',{cam:false});yield* dit('aoki',f===4?'coupe_2a':'coupe_2b','incline','content',{cam:false});if(f>=3)yield* combat.gains({xp:f===4?70:45,jetons:f===4?12:6,garde:f===4?['haut_10']:[],objets:f===4?['gain_tenue']:[]},true);yield* sac.recevoir('festival');joue(champ,'presente:coupe','joie');
  yield* wait(30);sound('hist',0,.8,'brouille');R.veil.k=.35;R.veil.to=0;R.veil.by=.02;for(const q of ['hero','ren','mei','aoki'])joue(q,q===champ?'porte:coupe':'recule','surprise');yield* wait(36);yield* dit('mei','cri','ecoute','surprise',{cam:false});yield* soir();
 }
 // Samedi. Troisième rang. Trois ans pour un centimètre.
 function* demonstrationKai(){
  const K='kai',G='genji',c=5;yield* fade(1,14);scene(un(K,{x:0,z:-35.4,y:1.16,dir:S,geste:'attente'}),un(G,{x:2,z:-23.4,dir:N,geste:'dos'}),un('lin',{x:-9.6,z:-31,dir:.4,geste:'dos'}),un('ren',{x:-3.6,z:-22,dir:N}),un('mei',{x:-5.2,z:-22,dir:N}),...[...Array(15)].map((_,i)=>gens('rang'+i,70+i*3,{nom:'passant',x:-5+(i%5)*2.4+(i>9?1.2:0),z:-27.8+floor(i/5)*2.2,dir:N,geste:'attente',foule:true})).filter(q=>Math.hypot(q.x-2,q.z+23.4)>1.3&&!(q.x>-2&&q.x<2.6&&q.z<-23.5)));place('hero',-2,-22,N);
  cut([-6,2.4,-18.4],[0,2,-34],42);yield* fade(0,18);yield* dit('ren','kai_1','ecoute','surprise',{cam:false,a:'mei'});cut([2.6,3,-30.2],[0,2.6,-35.4],32);joue(K,'incline','calme');yield* wait(70);joue(K,'katas','decide');for(let i=0;i<3;i++){yield* wait(34);sound('hist',0,.6,'choc')}
  const h=R.who(K);joue(K,'garde','decide');h.teinte=cine.nues[c];yield* wait(40);let t0=null;sound('hist',0,1,'choc');joue(K,'poings');o.fx(t=>{t0??=t;const a=t-t0;vfx.film(t,(q,s,M)=>{q(M.RING,h.x,1.3,h.z,7*min(1,a*4),7*min(1,a*4),c,min(.98,a*1.3));q(M.GLOW,h.x,2.3,h.z+.6,2.6,2.6,c,min(.98,a))})});for(let i=0;i<12;i++){h.z+=.1;yield}yield* wait(50);o.fx(null);
  cut([2.1,3,-30.4],[0,3,-34.2],27);joue(K,'attente','bas');yield* wait(70);sound('hist',0,1,'bravo');cut([-.4,2.1,-28],[2,2,-23.4],33);for(let i=0;i<15;i++)if(R.who('rang'+i))joue('rang'+i,'enthousiaste','joie');yield* wait(90);joue(G,'hausse','calme');yield* wait(40);
  // Il se lève, il passe. Trois mots, les premiers depuis quatre ans.
  yield* fade(1,12);place(K,-8.6,-24,S,{y:0});place(G,-8.2,-21.4,N);place('hero',-5.4,-19.6,O);place('ren',-4,-18.6,O);place('mei',-3.6,-17.8,O);h.y=0;h.teinte=null;cut([-2.9,2,-22.7],[-8.5,1.62,-22.7],40);yield* fade(0,12);joue(K,'attente','calme');yield* wait(40);yield* say(G,'fete_kai_2',{cam:false,geste:'attente',humeur:'calme',lent:true});yield* wait(20);yield* va(G,[[-13,-18],[-22,-12]],{wait:false,pace:.05});yield* wait(110);tourne(K,'hero');yield* say(K,'fete_kai_3',{geste:'attente',humeur:'surprise',plan:'gros',lent:true});const i=yield* choix('fete_kai_a','fete_kai_b');yield* say(K,i?'fete_kai_4b':'fete_kai_4a',{geste:i?'attente':'hausse',humeur:i?'bas':'plisse'});Partie.lier(P(),K,i?5:4);flag('demo_kai',i+1);yield* fade(1,12);
 }

 // ── LE SOIR. Le stand du docteur est vide. Tout s'explique, tout s'explique toujours.
 function* soir(){
  yield* fade(1,16);finScene();P().heure='soir';flag('stand_vide',true);etape('incidents');yield* R.aller('festival',-28,14,O);R.suivreMoi();scene(un('kanda',{x:-33,z:17.6,dir:E,geste:'main_visage'}),un('chercheuse',{x:-33.6,z:20.6,dir:O,geste:'genou'}),un('ren',{x:-28.4,z:16,dir:O}),un('mei',{x:-28.6,z:12.8,dir:O}),...[0,1,2,3].map(i=>gens('cur'+i,90+i*3,{nom:'passant',x:-25+i*.6,z:20-i*3.4,dir:O,foule:true})));place('hero',-29.6,14.6,O);cut([-26,2.2,12],[-35,1.4,18],44);yield* fade(0,20);
  yield* dit('kanda','vol_1','nuque','content',{cam:false});yield* dit('ren','vol_3','recule','surprise');yield* dit('kanda','vol_4','explique','content');joue('kanda','tend','bas');cut([-29.2,1.8,14.4],[-33,1.6,17.7],32);yield* wait(60);yield* dit('kanda','vol_5','paumes','inquiet',{cam:false});yield* o.finFondu(escorte);
 }
 // Fiona compte. Elle arrive à cinq. Personne n'a envie d'arriver à cinq un soir de fête.
 const cinq=function*(){
  if(flag('compte_mei'))return;R.suivreMoi();const h=H();yield* fade(1,10);place('hero',0,-15,S);scene(un('ren',{x:1.7,z:-15.6,dir:O,geste:'mange:beignet'}),un('mei',{x:-1.7,z:-15.4,dir:E,geste:'tablette'}));yield* fade(0,10);yield* dit('mei','c_1','tablette','inquiet');yield* dit('ren','c_2','mange:beignet','content',{a:'mei'});yield* dit('mei','c_3','tablette','calme',{a:'ren'});yield* dit('mei','c_4','ecoute','inquiet',{plan:'gros'});const i=yield* choix('fete_c_a','fete_c_b');yield* dit(i?'ren':'mei',i?'c_5b':'c_5a',i?'enthousiaste':'incline',i?'joie':'content');flag('compte_mei',i+1);Partie.lier(P(),i?'ren':'mei',5);yield* wait(20);sound('hist',0,.5,'choc');yield* feux();
 };
 // Le bouquet final. On le regarde assis dans l'herbe, avec des gens qu'on ne connaissait pas lundi.
 function* feux(){
  yield* fade(1,14);const L=[['hero',0],['ren',1.5],['mei',-1.5],['kai',6.4]];scene(un('ren',{x:-22.6,z:8,dir:N}),un('mei',{x:-25.4,z:8,dir:N}),un('kai',{x:-17.6,z:9.4,dir:N}),un('venus',{x:-30,z:6,dir:N}),un('alessia',{x:-31.6,z:6.2,dir:N}),...[0,1,2,3,4,5].map(i=>gens('herbe'+i,110+i*3,{nom:'passant',x:-35+i*4.4,z:3.4+(i%2),dir:N,geste:'assis_sol',foule:true})));place('hero',-24,8,N);for(const [id] of L)joue(id,'assis_sol','content');joue('kai','dos','calme');for(const id of ['venus','alessia'])joue(id,'montre_haut','joie');cut([-24,2.6,17],[-24,6.4,-10],54);
  let t0=null,n=-1;o.fx(t=>{t0??=t;const a=t-t0,k=floor(a/.85);if(k!==n&&a<12){n=k;sound('hist',0,.45,'choc')}vfx.film(t,(q,s,M)=>{for(let j=0;j<5;j++){const i=k-j,b=a-i*.85;if(i<0||i>13||b>2.6)continue;const X=-24+26*(monde.noise(i*3.1)-.5),Y=14+8*monde.noise(i*5.7),Z=-26,c=i%9,e=min(1,b*2.6);if(b<.3)q(M.STREAK,X,Y*b/.3,Z,.4,3,c,.2);else{q(M.BURST,X,Y,Z,27*e,27*e,c,min(.98,(b-.3)/2.2));for(let m=0;m<12;m++){const w=m*PI/6,r=1+11*e*(1-Math.exp(-(b-.3)*2.4));q(M.GLOW,X+r*cos(w),Y+r*sin(w)-1.6*(b-.3)**2,Z,1.6,1.6,(c+m%2)%9,min(.98,(b-.3)/2.2))}}}})});
  yield* fade(0,24);yield* wait(260);cut([-21.6,1.5,4.6],[-24,1,8],34);yield* dit('ren','f_1','assis_sol','joie',{garde:true,cam:false});yield* wait(30);yield* dit('mei','f_2','sol_lit:carnet','content',{garde:true,cam:false});yield* wait(40);regarde('hero','kai');cut([-20.6,1.7,6],[-17.6,1.5,9.4],34);yield* wait(80);regarde('hero',null);cut([-24,3.2,19],[-24,7,-10],52);yield* wait(170);yield* fade(1,50);o.fx(null);finScene();peindre(0);yield* nuitee();yield* o.naoki();
 }

 const FOULE=[[-6.4,45,E,'mange'],[-5.4,46.4,O,'parle'],[6.2,43.4,E,'attente'],[6,37,E,'explique'],[-6.6,33.6,O,'mange'],[-18.4,43,E,'assis_paume'],[17.4,41,O,'rit'],[18.8,42.6,S,'mange'],[4,28,S,'salut'],[-3,22,N,'telephone'],[2.6,14,O,'rit'],[1.2,14.2,E,'explique'],[-14,18,O,'montre'],[20.6,31.8,-1,'enthousiaste'],[43,28.6,S,'joie'],[45,29,S,'montre_haut'],[-39,-5,O,'peint'],[-39.6,7.6,O,'peint'],[-4,-23,N,'danse'],[-9.4,-24,N,'joie'],[2,-20,N,'enthousiaste'],[33,-1,N,'attente'],[35,-.6,N,'enthousiaste'],
  [-7.9,16.2,E,'assis_sol'],[-7.2,15.3,-2,'assis_sol'],[8.4,17.4,O,'assis_sol'],[-9.4,-2.4,.6,'assis_sol'],[8.6,-1.3,-.6,'assis_sol'],[9.5,-.5,2.6,'assis_sol'],[-24.6,9.2,E,'assis_sol'],[-33.4,4.4,O,'assis_sol'],[-9.4,-13,S,'dort'],[-10.4,9.4,O,'pense'],[-10.6,6.8,O,'montre'],[10.4,9.2,E,'explique'],[10.2,7.4,E,'pense'],[-3.2,30,S,'mange'],[3.4,38.6,N,'rit'],[2.4,39.4,-2.4,'explique'],[-2.6,10,N,'porte_sac'],[31.6,20,E,'attente'],[-28,20.4,O,'pense'],[-27.4,-16.4,O,'attente'],[-25.8,-15.2,O,'telephone'],[46,-1,N,'enthousiaste'],[14,-6.4,-1,'attente'],[-12,-22,N,'salut'],[6.4,-23.6,N,'danse']];
 return {
  arriver,ouvert:()=>['festival','tournoi','incidents','libre'].includes(P().etape),
  buts:{festival:['festival',14,-8.4],tournoi:['festival',14,-8.4],incidents:['festival',0,-15]},
  suite:p=>['festival','tournoi','incidents'].includes(p.etape)?['ren','mei']:null,
  declencheurs:[zone('festival',-14,14,-28,-6,p=>p.etape==='incidents'&&!p.drapeaux.compte_mei,()=>cinq())],
  peuple(id,p,add,L){
   if(id!=='festival')return;const e=p.etape,nuit=Partie.sombre(p),d=p.drapeaux;
   L.push({...gens('marchand',12,{nom:'marchand',adulte:true}),x:-7.2,z:47,dir:E,geste:'attente',veut:'agir',parler:plat},{...gens('tireur',15,{adulte:true}),x:21.4,z:30.6,dir:S,geste:'hanches',veut:'agir',parler:tir},{...gens('pecheuse',16,{nom:'fillette',adulte:false}),x:34.2,z:18.6,dir:E,geste:'genou',veut:'agir',parler:peche},{...gens('photographe',21,{nom:'photographe',adulte:true}),x:-16.4,z:29.6,dir:O,geste:'montre_objet:appareil',veut:'agir',parler:cabine},
    ...FOULE.map(([x,z,dir,geste],i)=>gens('fete'+i,130+i*7,{nom:'passant',x,z,dir,geste,foule:!['mange','telephone','peint'].includes(geste)})));
   add('alessia',{x:-40.4,z:-1.4,dir:E,geste:'peint',veut:'agir',parler:fresque});add('venus',{x:-31.2,z:-17.6,dir:.3,geste:'hanches',veut:'agir',parler:venus});add('kanda',{x:-33,z:20,dir:E,geste:d.stand_vide?'main_visage':'ajuste',veut:'agir',parler:machine});
   if(e!=='incidents')for(const [q,[x,z,dir,geste]] of Object.entries(LIEUX))add(q,{x,z,dir,geste,...(q==='teo'?{extra:distribution.spark.ballonpied}:q==='nael'?{extra:distribution.spark.dribble}:{}),veut:'parler',parler:moment(q)});
   if(e==='festival'||e==='tournoi'){add('accueil',{x:15.2,z:-9.4,dir:S,geste:'tablette',veut:'agir',parler:inscrire});if(!d.visiteur_vu)add('visiteur',{x:-9,z:4,dir:E,geste:'montre_objet:appareil',parler:visiteur})}
  },
  interdit:(id,p)=>id==='centre'&&R.L.id==='festival'&&['tournoi','incidents'].includes(p.etape)?o.pense('fete_reste'):null
 };
};
