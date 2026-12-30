'use strict';
// HISTOIRE, ACTE 1, CHAPITRE 8 : LES LAISSÉS-POUR-COMPTE. Un garçon qui court tous les matins, trois lettres rangées dans l'ordre, et la première qui dit oui.
// On ne le sauve pas. On court avec lui, et on regarde les autres s'apercevoir qu'il courait déjà.
const chapitreNaoki=o=>{
 const R=recit,{un,passant,eleve}=distribution,{wait,fade,cut,glide,say,choix,va,place,joue,tourne,regarde}=R,{scene,finScene,flag,H,P,etape,escorte,nuitee}=o,{PI,sin,cos,min,floor}=Math,S=-PI/2,N=PI/2,E=0,O=PI,Q='naoki';
 // Il ne donne son nom qu'à la table du club (nao_21).
 const dit=(id,k,g,m,q)=>say(id,'nao_'+k,{geste:g,humeur:m,nom:id===Q&&!(parseInt(k)>20)?'nom_voix':undefined,...q}),lien=n=>{Partie.nouer(P(),Q,n);Partie.lier(P(),Q,6)};
 const MER=[[-36,117.6],[-4,115],[-2.4,140],[-2,157.4],[-36,163.6],[-84,165.6]];

 // ── L'aube. Sa ligne passe devant la porte.
 function* aube(){
  P().heure='aube';etape('naoki');yield* R.aller('residentiel',-61,117.6,E);R.suivreMoi();scene(un(Q,{x:-96,z:120.4,dir:E,geste:'attente'}));tourne('hero',{x:-61,z:124});joue('hero','etire','fatigue');cut([-52.6,1.7,123.6],[-62,1.15,118.6],38);glide([-54,1.6,123],[-62,1.15,118.8],36,170);yield* fade(0,34);yield* va(Q,[[-72,119.8],[-63.4,118.4]],{run:true,wait:false});yield* wait(150);joue('hero','recule','surprise');yield* R.until(()=>!R.who(Q).path,240);
  tourne(Q,'hero');tourne('hero',Q);yield* dit(Q,'1','essouffle','plisse',{plan:'gros'});yield* dit(Q,'2','attente','calme',{plan:'gros'});const i=yield* choix('nao_a','nao_b');yield* dit(Q,i?'3b':'3a',i?'hausse':'nuque',i?'plisse':'content');yield* dit(Q,'4','etire','decide');finScene();courir();
 }
 // On le suit jusqu'à la mer. Il ne ralentit pas par gentillesse ; c'est sa façon d'être poli.
 function courir(){R.peupler();const h=R.who(Q)||null;if(!h){R.lancer(plage,'perdu');return}h.x=-58;h.z=118.6;jeux.lancer('course',{qui:Q,chemin:MER,but:[...MER.at(-1),5],v:.166,fin:plage})}
 // Le sentier débouche sur la jetée. On s'assoit au bout, les pieds au-dessus de l'eau.
 function* plage(r){
  if(r&&typeof r==='string')flag('course_naoki',r==='gagne'?2:1);yield* fade(1,16);const X=40,Z=92;R.suivreMoi();yield* R.aller('plage',X+.8,Z,S);scene(un(Q,{x:X-.9,z:Z,dir:S,geste:'essouffle'}));joue('hero','essouffle','fatigue');cut([X+5.4,3.5,Z+5.6],[X-.1,2.3,Z-.2],38);yield* fade(0,16);yield* wait(50);yield* dit(Q,r==='gagne'?'5a':'5b','essouffle',r==='gagne'?'surprise':'content',{cam:false});joue(Q,'assis_sol','calme');joue('hero','assis_sol','calme');yield* wait(40);
  yield* dit(Q,'6','assis_sol','bas',{garde:true,cam:false});const i=yield* choix('nao_c','nao_d');yield* dit(Q,i?'7b':'7a','assis_sol',i?'bas':'surprise',{garde:true,cam:false});cut([X-1.7,3,Z+3.6],[X-.7,2,Z-.1],36);yield* dit(Q,'8','assis_sol','plisse',{garde:true,cam:false});yield* dit(Q,'9','assis_sol','calme',{garde:true,cam:false,lent:true});yield* wait(20);cut([X+3.3,2.7,Z+3.6],[X-.3,2,Z-.1],38);yield* dit(Q,'10','assis_sol','bas',{garde:true,cam:false});const j=yield* choix('nao_e','nao_f');yield* dit(Q,j?'11f':'11e','assis_sol',j?'surprise':'rire',{garde:true,cam:false});flag('naoki_mer',j+1);lien(1);
  cut([X-.1,3.4,Z-6],[X,2.4,Z+9],48);glide([X-.1,4,Z-8],[X,2.6,Z+9],46,220,{e:k=>k});yield* wait(130);yield* dit(Q,'12','assis_sol','calme',{garde:true,cam:false});joue(Q,'etire','decide');yield* dit(Q,'13','etire','timide',{cam:false,garde:true});yield* fade(1,26);finScene();
  P().heure='matin';yield* R.aller('residentiel',-62,116,S);escorte();yield* fade(0,24);
 }
 const revoir=function*(){yield* dit(Q,'attend','etire','plisse')};

 // ── Le club. Une table, un tampon, une phrase que tout le monde connaît par cœur.
 const T=[-88.6,-84.2],LIGNE=[[-40,-106],[-61,-82],[-63.6,-46],[-60,-23]];
 function* club(){
  R.suivreMoi();const sol={...chef(),x:T[0]-1.7,z:T[1],dir:E},bas={...sprinteur(),x:T[0]-2.4,z:T[1]+2.4,dir:E,geste:'etire'};yield* fade(1,10);scene(un(Q,{x:T[0]+1.4,z:T[1],dir:O}),sol,bas,un('ren',{x:T[0]+2.8,z:T[1]+2.2,dir:O}),un('mei',{x:T[0]+3.4,z:T[1]-1.7,dir:O}));place('hero',T[0]+2.2,T[1]+1,O);cut([T[0]+1.4,2,T[1]+6],[T[0]+.5,1.15,T[1]],43);yield* fade(0,14);
  yield* dit('solene','20','tablette','calme',{cam:false});yield* dit(Q,'21','attente','calme',{cam:false});joue('solene','attente','bas');yield* wait(34);yield* dit('solene','22','hausse','calme',{cam:false});yield* dit(Q,'23','attente','content',{plan:'gros'});joue('mei','pense','triste');const i=yield* choix('nao_g','nao_h');yield* dit('solene',i?'24h':'24g',i?'hausse':'pense',i?'content':'plisse');yield* dit('basile','25','poings','joie');yield* dit(Q,'26','recule','surprise',{a:'hero'});
  yield* fade(1,16);place('hero',-3,-116.6,O);scene({...sprinteur(),x:-3,z:-114.6,dir:O},un(Q,{x:-60,z:-21,dir:O,geste:'etire'}),un('mei',{x:-57.4,z:-19.4,dir:S}));finScene();R.peupler();depart=true;yield* fade(0,16);const h=R.who('basile');if(!h){yield* relais('perdu');return}yield* wait(20);sound('hist',0,1,'choc');jeux.lancer('course',{qui:'basile',chemin:LIGNE,but:[...LIGNE.at(-1),4],v:.16,fin:relais});
 }
 let depart=false;
 // Le deuxième relais n'est pas le nôtre. On l'a dans les jambes, on le regarde.
 function* relais(r){
  const mieux=r==='gagne';depart=false;flag('relais',mieux?2:1);yield* fade(1,8);scene(un(Q,{x:-61.6,z:-21.6,dir:O,geste:'tend',humeur:'decide'}),{...sprinteur(),x:mieux?-55:-66,z:-24,dir:O},{...chef(),x:-87,z:-86.4,dir:E},un('ren',{x:-84,z:-80.4,dir:.6}),un('mei',{x:-86.4,z:-79.6,dir:.6}));place('hero',-60.1,-21.6,O);joue('hero','tend:temoin','decide');cut([-60.4,1.6,-17],[-60.8,1.1,-21.8],36);yield* fade(0,8);yield* dit(Q,mieux?'30a':'30b','tend','decide',{cam:false});joue('hero','essouffle','decide');joue(Q,'tend:temoin','decide');yield* wait(24);joue(Q,'attente:temoin','decide');
  const B=R.who('basile'),A=R.who(Q);o.fx(t=>vfx.film(t,(q,s,M)=>{if(B.moved<.01)return;for(let i=0;i<7;i++)q(M.STREAK,B.x-cos(B.dir)*(.5+i*.36),.7+.7*monde.noise(i+floor(t*20)),B.z+sin(B.dir)*(.5+i*.36),1.3,.16,3,.2,{seed:i});q(M.GLOW,B.x,1.1,B.z,2.2,2.2,3,0,{alpha:.5})}));
  // Trois plans : l'écart, le virage, la ligne. Il ne brille pas. On n'entend que ses pas.
  const file=function*(a,b,n,v,w){place(Q,...a);place('basile',...b);yield* va(Q,[v],{run:true,wait:false});yield* va('basile',[w],{run:true,wait:false});A.pace*=1.12;yield* wait(n)};
  cut([-58,1.2,-36],[-63.4,1.2,-30],46);yield* file([-62.4,-24,N],[mieux?-62:-63.4,mieux?-20:-29,N],70,[-63.4,-46],[-64.6,-46]);
  cut([-67.6,.7,-56],[-63,1.3,-48],44);glide([-66.8,.8,-59],[-63,1.3,-50],44,90);yield* file([-62.6,-45,N],[-64.2,-47.4,N],80,[-61.6,-66],[-63.8,-64]);joue('ren','enthousiaste','surprise');
  cut([-92,1.5,-80.6],[-74,1.2,-83.4],34);sound('hist',0,.9,'bravo');yield* file([-64,-83.4,O],[-63.4,-84.8,O],96,[-86,-82.4],[-85,-85]);joue(Q,'genoux:temoin','fatigue');joue('basile','couche','fatigue');yield* wait(50);
  o.fx(null);yield* fade(1,10);scene(un(Q,{x:T[0]+1.4,z:T[1],dir:O,geste:'essouffle'}),{...chef(),x:T[0]-1.7,z:T[1],dir:E},{...sprinteur(),x:T[0]+.4,z:T[1]-2.3,dir:S,geste:'assis_sol',humeur:'fatigue'},un('ren',{x:T[0]+2.8,z:T[1]+2.2,dir:O,geste:'joie'}),un('mei',{x:T[0]+3.4,z:T[1]-1.7,dir:O}));place('hero',T[0]+2.2,T[1]+1,O);cut([T[0]+1.4,2,T[1]+6],[T[0]+.5,1.15,T[1]],43);yield* fade(0,14);
  yield* dit('solene','31','attente','surprise',{cam:false});yield* dit('ren','32','enthousiaste','joie',{cam:false});yield* dit('basile','33','assis_sol','fatigue',{garde:true,cam:false});yield* dit('solene','34','tablette','bas',{cam:false});yield* wait(20);const G=T[0]-1.6;
  yield* fade(1,8);scene(un(Q,{x:T[0]+1.4,z:T[1],dir:O}),{...chef(),x:T[0]-1.7,z:T[1],dir:E},un('aoki',{x:G+.6,z:T[1]-2.6,dir:S}),un('ren',{x:T[0]+2.8,z:T[1]+2.2,dir:O}),un('mei',{x:T[0]+3.4,z:T[1]-1.7,dir:O}));cut([T[0]+2.6,1.9,T[1]+4.6],[T[0]-.8,1.35,T[1]-1],40);yield* fade(0,8);tourne('solene','aoki');yield* dit('aoki','35','attente','calme',{cam:false});yield* dit('solene','36','pense','surprise',{cam:false});yield* dit('aoki','37','incline','calme',{cam:false,lent:true});tourne('solene',Q);yield* wait(40);sound('hist',0,.9,'choc');
  yield* dit('solene','38','tablette','content',{cam:false});yield* dit(Q,'39','attente','content',{plan:'gros'});yield* dit(Q,'40','montre_objet:dossard','surprise',{a:'hero'});joue(Q,'montre_objet:dossard');const j=yield* choix('nao_i','nao_j');yield* dit(Q,j?'41j':'41i','montre_objet:dossard','content',{plan:'gros'});flag('naoki_club',j+1);lien(2);yield* combat.gains({xp:45},true);
  yield* fade(1,24);finScene();yield* nuitee();yield* lendemain();
 }

 // ── La lettre. Un beau papier, un nom bien orthographié.
 function* lendemain(){P().heure='fincours';etape('lettre');yield* R.aller('academie',0,96,S);escorte();yield* fade(0,24)}
 const lettre=function*(){
  R.suivreMoi();yield* fade(1,10);const z=121;scene(un(Q,{x:.8,z:z+.4,dir:N,geste:'montre_objet'}),un('ren',{x:2.4,z:z-1,dir:S+.6}),un('mei',{x:-1.7,z:z-.8,dir:-.6}));place('hero',.4,z-1.6,S);cut([-3.4,1.8,z-5],[.3,1.15,z-.4],40);yield* fade(0,12);
  yield* dit(Q,'50','montre_objet','content',{cam:false});yield* dit(Q,'51','montre_objet','doux',{plan:'gros',lent:true});yield* dit('ren','52','enthousiaste','joie');yield* dit('mei','52b','pense','plisse',{a:'ren'});yield* dit('mei','53','pense','plisse');yield* dit(Q,'54','montre_objet','calme');yield* dit('mei','55','ecoute','inquiet',{a:Q});yield* dit(Q,'56','hausse','calme',{a:'mei'});yield* wait(24);yield* dit('mei','57','attente','inquiet',{a:'hero'});const i=yield* choix('nao_k','nao_l');yield* dit(Q,i?'58l':'58k','attente',i?'bas':'timide',{plan:'gros'});
  // Léo en a reçu une aussi. Il a déjà son carnet, son plan et un faux nom.
  yield* fade(1,6);scene(un('leo',{x:-3.6,z:z+3.2,dir:N+.4,geste:'enthousiaste'}),un(Q,{x:.8,z:z+.4,dir:O}),un('ren',{x:2.4,z:z-1,dir:O}),un('mei',{x:-1.7,z:z-.8,dir:S}));cut([1.6,1.7,z-4.2],[-2.2,1.05,z+1.8],40);yield* fade(0,8);yield* dit('leo','60','montre_objet:lettre','joie',{plan:'gros'});yield* dit('mei','61','recule','inquiet',{a:'leo'});yield* dit('leo','62','explique','content',{a:'mei'});yield* dit('leo','63','montre_objet:calepin','decide');const j=yield* choix('nao_m','nao_n');yield* dit('leo',j?'64n':'64m',j?'pense':'salut',j?'plisse':'joie');yield* va('leo',[[-6,z+12],[-5,z+30]],{run:true,wait:false});yield* wait(60);yield* dit('ren','65','rit','content',{a:'mei'});joue('mei','attente','inquiet');yield* wait(50);
  // Kaï passait. Il a entendu.
  const K='kai';yield* fade(1,8);scene(un(K,{x:3.4,z:z+1.5,dir:O}),un(Q,{x:.8,z:z+.4,dir:E,geste:'montre_objet'}),un('ren',{x:2.4,z:z-1,dir:S}),un('mei',{x:-1.7,z:z-.8,dir:-.6}));cut([-2.4,1.8,z-3.8],[2,1.2,z+.7],42);yield* fade(0,10);yield* dit(K,'70','dos','calme',{cam:false,a:Q});yield* dit(Q,'71','attente','surprise',{a:K});yield* dit(K,'72','dos','calme',{plan:'gros',a:Q});yield* dit(Q,'73','montre_objet','bas',{a:K});yield* wait(24);yield* dit(K,'74','attente','calme',{plan:'gros',a:Q});yield* dit('ren','75','recule','surprise',{a:K});yield* dit(K,'76','incline','calme',{a:'ren'});regarde(K,null);va(K,[[5,z+8],[4,z+30]],{wait:false}).next();yield* wait(60);yield* dit('mei','77','attente','content',{a:'ren'});yield* dit('ren','78','timide','joie',{plan:'gros'});
  yield* dit(Q,'66','montre_objet','bas',{a:'hero'});flag('promesse_leo',j+1);flag('lettre_vue',i+1);lien(3);yield* fade(1,26);finScene();yield* ruelle();yield* o.enquete();
 };
 // ── Sept heures. On devait regarder de loin.
 function* ruelle(){
  const A='null1',B='null2',X=88,h=H(),nuit=(id,k,g,m,q)=>say(id,'nuit_'+k,{geste:g,humeur:m,cam:false,...q}),groupe=()=>cut([X+2.6,1.9,-12.6],[X-.1,1.35,-18],40);P().heure='soir';R.suivreMoi();yield* R.aller('scolaire',X-2.7,-4.4,N);scene(un('ren',{x:X-1.6,z:-5.4,dir:N}),un('mei',{x:X+1.8,z:-5.2,dir:N}),un('leo',{x:X,z:-16,dir:N}),un(A,{x:X+.9,z:-18.4,dir:S,geste:'dos',humeur:'calme',outil:'scanner'}),un(B,{x:X-1.3,z:-18.8,dir:S,geste:'montre_objet:calepin',humeur:'calme'}));
  cut([X+.3,2.3,.4],[X,1.4,-17],38);glide([X+.2,2.1,-2.4],[X,1.4,-17],32,240);yield* fade(0,40);yield* wait(110);cut([X-.2,1.7,-8.6],[X-1.9,1.4,-5],36);yield* nuit('ren','1','incline','plisse',{a:'mei'});
  groupe();yield* nuit('leo','2','recule','inquiet',{a:A});yield* nuit(A,'3','dos','doux',{a:'leo'});yield* nuit('leo','4','tend','inquiet',{a:B});yield* nuit(B,'5','montre_objet:calepin','calme',{a:'leo'});cut([X+.1,1.5,-19.4],[X,1.05,-16],36);yield* nuit('leo','6','timide','peur',{a:A});cut([X+1.7,1.6,-15.4],[X+.85,1.7,-18.4],30);yield* nuit(A,'7','incline','doux',{a:'leo',lent:true});cut([X+.1,1.5,-18.8],[X,1.05,-16],26);yield* wait(40);yield* nuit('leo','8','recule','peur',{a:A,lent:true});
  // Ren n'a jamais su regarder de loin.
  cut([X-.3,2,-21],[X-.2,1.2,-11],44);va('mei',[X+1.8,-9.8],{run:true,wait:false}).next();va('hero',[X+.5,-10.6],{run:true,wait:false}).next();yield* va('ren',[X-1.7,-11.2],{run:true});yield* nuit('ren','9','poings','colere',{a:B});groupe();yield* nuit(A,'10','dos','doux',{a:'hero'});place(B,X-1.5,-14.8,S);joue(B,'garde','calme');yield* wait(30);cut([X+.8,1.7,-15],[X+.4,1.25,-10.4],42);yield* nuit('mei','11','recule','inquiet',{a:'ren'});
  yield* va('hero',[X,-12.4],{});joue('hero','garde','decide');joue('ren','recule','surprise');cut([X+1.3,1.6,-15.6],[X,1.25,-12.4],36);yield* wait(30);
  // Le geste part. Toutes les couleurs aussi.
  let u=0;o.fx(t=>{u=min(1,u+.006);vfx.film(t,(q,s,M)=>{for(let i=0;i<9;i++){const a=t*1.6+i*PI*2/9,r=(.7+.4*sin(t*2+i))*u;q(M.STAR,h.x+r*cos(a),1.15+.7*sin(a*2+i)*u,h.z+r*sin(a),.2*u,.2*u,i,0,{rot:t*3+i})}q(M.GLOW,h.x,1.15,h.z,3*u,3*u,floor(t*5)%9,0,{alpha:.5})})});sound('hist',0,.9,'spark');const lueur=function*(n){for(let i=0;i<n&&!R.skip;i++){h.teinte=cine.nues[floor(i/6)%9];h.eclat=.6*u;yield}};
  try{yield* lueur(60);joue('hero','recule','surprise');yield* lueur(40);place(B,X-.9,-18.7,S);joue(A,'scanne','surprise');cut([X+1.6,1.6,-14.8],[X+.4,1.65,-18.4],34);sound('hist',0,.8,'bip');yield* wait(30);yield* nuit(B,'12','incline','plisse',{a:A});yield* nuit(A,'13','scanne','surprise',{a:'hero',lent:true});
   cut([X+.5,1.5,-13],[X+1.8,1.35,-9.8],32);joue('mei','attente','surprise');yield* lueur(50);sound('hist',0,1,'choc');vibrate(0,40,500);yield* fade(1,5,'#fff')}finally{h.eclat=0;o.fx(null)}
  yield* fade(1,1);yield* wait(110);finScene();Partie.demain(P(),'matin',1);Regles.reposer(P(),'infirmerie');
 }
 function chef(){return {id:'solene',nom:'solene',coul:'#ffc0d8',timbre:1.14,look:passant(44,{adulte:false,age:14,coiffure:'queue',haut:'teddy',bas:'short',chaussures:'course',teintes:{haut:'#26346a',accent:'#ff8a2a',bas:'#26346a',chaussures:'#ffffff'}})}}
 function sprinteur(){return {id:'basile',nom:'basile',coul:'#8ae0ff',timbre:1.02,look:passant(61,{adulte:false,age:14,corps:'elance',haut:'debardeur',bas:'short',chaussures:'course',accessoire:'bandeau',teintes:{haut:'#3a8ae0',accent:'#ffffff',bas:'#26346a',chaussures:'#ffd23a'}})}}
 return {
  aube,
  but:p=>p.etape!=='naoki'?null:p.drapeaux.naoki_mer?['academie',T[0]+3,T[1]+1]:null,buts:{naoki:['residentiel',-84,165],lettre:['academie',0,119]},
  suite:p=>p.etape==='naoki'&&p.drapeaux.naoki_mer&&!depart||p.etape==='lettre'?['ren','mei']:null,
  declencheurs:[o.zone('academie',-97,-80,-96,-80,p=>p.etape==='naoki'&&p.drapeaux.naoki_mer&&!depart,()=>club()),o.zone('academie',-9,9,113,126,p=>p.etape==='lettre',()=>lettre())],
  peuple(id,p,add,L){const e=p.etape,d=p.drapeaux;
   if(e==='naoki'&&id==='residentiel'&&!d.naoki_mer)add(Q,{x:-58,z:118.6,dir:E,geste:'etire',veut:'agir',parler:function*(){yield* dit(Q,'4','etire','decide');courir()}});
   if(e==='naoki'&&id==='academie'&&d.naoki_mer){L.push({...chef(),x:T[0]-1.7,z:T[1],dir:E,geste:'tablette'});if(depart){L.push({...sprinteur(),x:-3,z:-114.6,dir:O,geste:'garde'});add(Q,{x:-60,z:-21,dir:O,geste:'etire'})}else{L.push({...sprinteur(),x:T[0]-2.4,z:T[1]+2.4,dir:E,geste:'etire'});add(Q,{x:T[0]+4.6,z:T[1],dir:O,geste:'attente',parler:revoir})}}
   if(e==='lettre'&&id==='academie')add(Q,{x:.8,z:121.4,dir:N,geste:'montre_objet'})}
 };
};
