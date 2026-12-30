'use strict';
// HISTOIRE, ACTE 1, CHAPITRE 9 : SOUS LA SURFACE. On se réveille à l'infirmerie, et Léo n'est plus là. On prévient d'abord une grande personne ; ensuite, on pose des questions.
// Trois traces dans l'ordre qu'on veut, un carnet, une filature qu'on peut rater, et une vieille porte qui n'est pas fermée à clé.
const chapitreEnquete=o=>{
 const R=recit,{un,passant,COACHS}=distribution,{wait,fade,cut,glide,say,choix,va,place,joue,tourne}=R,{scene,finScene,flag,H,P,etape,escorte,zone}=o,{PI,sin,cos,min}=Math,S=-PI/2,N=PI/2,E=0,O=PI,V='visiteur';
 const dit=(id,k,g,m,q)=>say(id,'enq_'+k,{geste:g,humeur:m,...q}),TRACES=['ind_saki','ind_stand','ind_kanda'],adulte=()=>flag('adulte')===2?COACHS[(flag('coach')||P().style+1)-1]:'aoki';

 // ── Le matin, à l'infirmerie.
 function* matin(){
  const I='infirmier';P().heure='journee';yield* R.aller('ecole',16.1,-5.78,S);etape('enquete');R.suivreMoi();scene({id:I,nom:I,look:passant(101,{adulte:true,haut:'blouse',teintes:{haut:'#f4fbff',accent:'#e8402a'}}),x:15,z:-5.2,dir:.45,geste:'tablette'},un('ren',{x:15.6,z:-3.3,dir:N}),un('mei',{x:14.3,z:-3.6,dir:N-.5,geste:'tablette'}));place('hero',16.1,-5.78,S,{haut:.02});joue('hero','assis','fatigue');cut([18,2,-1.3],[15.6,1.22,-5.6],37);R.veil.c='#eafcff';yield* fade(0,60,'#eafcff');yield* wait(40);
  yield* dit(I,'1','tablette','calme',{cam:false});cut([17.3,1.7,-3.9],[15,1.7,-5.3],36);yield* dit(I,'2','ecoute','doux',{cam:false});R.who(I).visible=false;cut([16.7,1.6,-6.1],[14.9,1.3,-3.5],42);yield* dit('ren','3','nuque','triste',{cam:false});yield* dit('ren','3a','hausse','bas',{cam:false});yield* dit('ren','3b','enthousiaste','inquiet',{a:'mei',cam:false});joue('mei','attente','inquiet');yield* wait(40);cut([15.9,1.5,-5.3],[14.3,1.3,-3.6],32);yield* dit('mei','4','attente','bas',{cam:false,a:'ren'});yield* wait(24);
  let i=yield* choix('enq_a','enq_b','enq_c');if(i===2){yield* dit('mei','5','recule','decide',{plan:'gros'});i=0}flag('adulte',i+1);const A=adulte();
  yield* fade(1,10);yield* R.aller('ecole',0,-2.4,N);scene(un(A,{x:0,z:-5,dir:S}),un('naoki',{x:1.6,z:-2.6,dir:N}),un('ren',{x:2.9,z:-1.7,dir:N}),un('mei',{x:-1.6,z:-2.4,dir:N}));cut([-4.6,2.2,.8],[.2,1.45,-3.6],44);yield* fade(0,14);
  yield* dit('mei','6','explique','inquiet',{cam:false,a:A});yield* dit(A,'7','ecoute','calme',{cam:false,garde:true});yield* wait(30);yield* dit(A,'8','incline','calme',{plan:'epaule'});yield* dit('ren','9','recule','surprise',{a:A});joue(A,'telephone','plisse');yield* wait(40);yield* dit(A,'9b','telephone','plisse');yield* dit('naoki','9c','attente','bas',{a:A});yield* dit(A,'10','attente','calme');yield* dit(A,'11','montre','ferme');Partie.lier(P(),A,5);
  yield* fade(1,10);yield* R.aller('academie',0,96,S);scene(un('naoki',{x:1.4,z:98,dir:N}),un('ren',{x:-2.4,z:97.6,dir:N+.4}),un('mei',{x:-1,z:98.2,dir:N,geste:'tablette'}));cut([3.6,1.9,92.6],[-.2,1.2,97.2],41);yield* fade(0,14);
  yield* dit('mei','12','tablette','decide',{cam:false});yield* dit('ren','13','nuque','bas',{cam:false});yield* dit('naoki','14','etire','calme',{cam:false});yield* va('naoki',[[6,112],[4,140]],{run:true,wait:false});yield* wait(40);yield* o.finFondu(escorte);
 }

 // ── Trois traces.
 const trace=function*(k){flag(k,true);story.garder();if(TRACES.every(q=>flag(q)))yield* carnet()};
 const saki=function*(){
  yield* dit('saki','20','dos','calme');yield* dit('saki','21','pense','inquiet');const i=yield* choix('enq_d','enq_e');yield* dit('saki',i?'22e':'22d',i?'main_visage':'montre_objet',i?'bas':'calme',{plan:'gros'});yield* dit('saki','23','montre_objet','plisse');yield* dit('ren','24','incline','surprise');yield* dit('mei','25','tablette','inquiet',{plan:'gros'});yield* trace('ind_saki');
 };
 const docteur=function*(){
  yield* dit('kanda','30','nuque','content');yield* dit('mei','31','montre_objet','calme',{a:'kanda',plan:'gros'});joue('kanda','attente','surprise');yield* wait(56);yield* dit('kanda','32','recule','inquiet',{plan:'gros'});joue('kanda','ajuste','calme');yield* wait(20);const i=yield* choix('enq_f','enq_g');yield* dit('kanda',i?'33g':'33f',i?'hausse':'nuque',i?'content':'bas');yield* dit('kanda','34','main_visage','bas');yield* dit('mei','35','pense','plisse',{a:'hero',plan:'gros'});yield* trace('ind_kanda');
 };
 // La pelouse du festival. Il n'en reste qu'un ballon, un homme qui balaie, et ce que tout le monde a piétiné.
 const LIEU={id:'pelouse',choix:[{cle:'sentir',stat:'intuition',diff:11},{cle:'refaire',stat:'creativite',diff:12},{cle:'demander'}],effets(p,r){if(r.gagne)Partie.lier(p,'mei',4)}};
 const pelouse=function*(h){
  yield* dit('balayeur','40','balaie','calme');const r=yield* sparkroll.jouer(LIEU,{x:H().x,z:H().z,angle:N}),n=r.niveau;
  if(n===De.SUR){yield* dit('balayeur','41','donne:bouchon','calme')}
  else if(n<=De.ECHEC){joue('hero','genou','decide');yield* wait(60);joue('hero',n===De.DESASTRE?'recule':'montre_objet:sandwich',n===De.DESASTRE?'surprise':'content');sound('hist',0,.8,n===De.DESASTRE?'choc':'souffle');yield* wait(40);yield* dit('ren',n===De.DESASTRE?'42a':'42b',n===De.DESASTRE?'rit':'joie',n===De.DESASTRE?'rire':'joie');yield* dit('balayeur','43','donne:bouchon','content')}
  else{joue('hero','pense','calme');R.shoot('hero',null,'gros');yield* wait(56);if(H().rig)joue('hero','genou','decide');yield* wait(44);tourne('hero','mei');joue('hero','montre_objet:bouchon','surprise');yield* wait(45);R.shoot('hero','mei','gros');yield* wait(50);yield* dit('mei',n>=De.EXPLOIT?'44b':'44a','incline','surprise')}
  yield* dit('mei','45','tablette','plisse',{plan:'gros'});yield* trace('ind_stand');
 };

 // ── Le carnet de Fiona. Six cartes ; Ren tient beaucoup à la sixième.
 const D={
  panne(){box(-60,-60,120,84,'#8a94a8',10);box(-46,-48,92,46,'#1c2a3a',5);c.strokeStyle='#5ae0c8';c.lineWidth=5;c.beginPath();c.moveTo(-42,-24);c.lineTo(42,-24);c.stroke();star(48,-58,20,'#ff8a2a',.3)},
  fiche(){box(-50,-84,100,130,'#dce4f0',5);disk(0,-46,20,'#aab4c8');for(let i=0;i<4;i++)box(-36,-10+i*13,i%2?50:72,5,'#aab4c8');c.save();c.rotate(-.5);box(-64,-28,128,20,'rgba(255,255,255,.85)');c.restore()},
  photo(){box(-58,-64,116,80,'#2a2440',10);disk(0,-24,30,'#fff');disk(0,-24,23,'#3a6ad8');disk(-8,-32,7,'#dff');box(24,-78,26,16,'#2a2440',4)},
  resultat(){box(-66,-78,132,46,'#fff0c8',6);box(-66,-22,132,46,'#fff0c8',6);c.strokeStyle='#d8433a';c.lineWidth=8;for(const s of [-1,1]){c.beginPath();c.moveTo(s*40,-60);c.lineTo(-s*40,2);c.stroke()}},
  stand(){for(let i=0;i<5;i++)box(-70+i*28,-84,28,34,i%2?'#fff':'#e8583a');box(-66,-50,8,92,'#8a5a34');box(58,-50,8,92,'#8a5a34');box(-66,2,132,14,'#8a5a34')},
  sandwich(){poly([-62,20,62,20,0,-74],'#f0d8a0');poly([-48,20,48,20,0,-52],'#ffffff');box(-58,8,116,9,'#7cc84e');disk(34,-34,24,'#fffaf0')}
 };
 function* carnet(){
  const A=['panne','fiche','sandwich','photo','resultat','stand'];yield* fade(1,10);const h=H(),x=h.x,z=h.z;scene(un('ren',{x:x+1.3,z:z-.4,dir:O}),un('mei',{x:x-1.2,z:z-.5,dir:E,geste:'tablette'}));R.shoot('mei',h,'deux');yield* fade(0,12);yield* dit('mei','50','tablette','decide');yield* dit('ren','51','explique','decide',{a:'mei'});
  const f=yield* R.ouvrir(jeux.carnet(A.map(k=>({id:'enq_c_'+k,dessin:D[k],lien:k==='sandwich'?null:'papier'})),'papier'));yield* dit('mei','52','attente','surprise',{plan:'gros'});yield* dit('mei','53','tablette','inquiet');yield* dit('ren',f?'54b':'54a','nuque',f?'content':'bas',{a:'mei'});if(!f)yield* combat.gains({xp:40},true);
  yield* fade(1,12);P().heure='fincours';etape('piste');finScene();yield* R.aller('scolaire',30,97,E);R.suivreMoi();scene(un('naoki',{x:32,z:96.2,dir:O,geste:'essouffle'}),un('ren',{x:30.6,z:98.8,dir:N}),un('mei',{x:28.6,z:98.4,dir:N}));cut([26.6,1.9,92.8],[31,1.15,97.2],41);yield* fade(0,18);
  yield* dit('naoki','60','essouffle','decide',{cam:false});yield* dit('naoki','61','montre','calme');yield* dit('mei','62','parle','decide');yield* dit('naoki','63','etire','content',{a:'mei'});yield* o.finFondu(()=>{R.peupler()});
 }

 // ── La filature. S'il nous voit, il salue. Et quelqu'un d'autre se met à courir.
 const RUE=[[54,98,120],[60,62,130],[52,30,140],[52,3,120],[88,4,120],[88,-7]];
 const suivre=()=>{R.suivreMoi();R.peupler();const h=R.who(V);if(!h){R.lancer(porte);return}h.x=44;h.z=98.6;jeux.lancer('filature',{qui:V,chemin:RUE,v:.075,fin:apresFilature})};
 function* apresFilature(r){
  flag('filature_piste',r==='suivi'?2:1);if(r==='suivi'){yield* porte('suivi');return}
  const h=H(),v=R.who(V);if(r==='vu'&&v){tourne(V,'hero');tourne('hero',V);joue('hero','recule','surprise');R.shoot(V,h,'gros');yield* wait(20);yield* dit(V,'70','incline','content',{cam:false});yield* wait(20)}
  // Il s'en va tranquillement par l'autre côté. Un masqué, lui, détale vers la ruelle.
  yield* fade(1,8);const m=un('null1',{x:52,z:14,dir:N,geste:'recule',humeur:'surprise'});scene(m);place('hero',51.6,24,N);cut([56.6,1.9,28],[52,1.3,15],40);yield* fade(0,8);yield* wait(30);yield* va('null1',[52,8],{run:true,wait:false});yield* wait(30);fuite=true;finScene();R.peupler();if(!R.who('null1')){yield* porte();return}jeux.lancer('course',{qui:'null1',chemin:[[52,3],[70,3],[87,3],[88,-7]],but:[88,-6,4],v:.15,fin:porte});R.rendre();
 }
 let fuite=false;

 // ── La vieille porte.
 function* porte(r){
  fuite=false;P().heure='soir';yield* fade(1,10);R.suivreMoi();if(R.L.id!=='scolaire')yield* R.aller('scolaire',88,-19,N);scene(un('naoki',{x:90,z:-19.4,dir:O,geste:'essouffle'}),un('ren',{x:86.4,z:-18.6,dir:E}),un('mei',{x:87,z:-20.8,dir:S}));place('hero',88.4,-18.4,N);cut([88.8,2,-12.4],[88,1.25,-20],42);yield* fade(0,14);
  yield* dit('naoki',r==='suivi'?'71a':r==='gagne'?'71b':'71c','montre','calme',{cam:false});yield* dit('mei','72','pense','inquiet',{cam:false});yield* dit('naoki','73','attente','calme',{plan:'gros'});joue('mei','telephone','decide');yield* wait(40);yield* say(adulte(),'enq_74',{cam:false,plan:null});yield* dit('ren','75','hausse','inquiet');sound('hist',0,.9,'porte');yield* wait(26);yield* dit('naoki','76','ecoute','surprise');yield* dit('naoki','77','etire','decide',{plan:'gros'});yield* dit('ren','78','enthousiaste','surprise',{a:'naoki'});
  cut([84.6,1.5,-9],[88.6,1.1,-17],42);yield* va('naoki',[[88.4,-10],[88,2]],{run:true,wait:false});joue('ren','salut','joie');yield* wait(70);yield* dit('leo','79','enthousiaste','joie',{cam:false});joue('hero','recule','surprise');joue('ren','recule','surprise');yield* wait(20);const i=yield* choix('enq_h','enq_i');flag('entree',i+1);R.shoot('mei','hero','epaule');yield* dit(i?'ren':'mei',i?'80i':'80h',i?'timide':'poings','decide');
  yield* fade(1,16);etape('centre');yield* R.aller('friche',0,5.2,N);escorte();yield* fade(0,30);
 }

 return {
  matin,docteur,adulte,
  but:p=>{const d=p.drapeaux;if(p.etape!=='enquete')return null;return !d.ind_saki?['academie',-52,106]:!d.ind_stand?['centre',47,57]:!d.ind_kanda?['labo',2.6,-4.6]:null},
  buts:{enquete:['academie',-52,106],piste:['scolaire',44,97],centre:['friche',0,-6]},
  suite:p=>p.etape==='enquete'||p.etape==='centre'?['ren','mei']:null,
  declencheurs:[zone('scolaire',33,46,88,108,p=>p.etape==='piste'&&!fuite&&!jeux.actif&&!p.drapeaux.filature_piste,function*(){R.rendre();suivre()}),zone('scolaire',80,96,-12,4,p=>p.etape==='piste'&&!jeux.actif&&p.drapeaux.filature_piste,()=>porte())],
  peuple(id,p,add,L){const e=p.etape,d=p.drapeaux;
   if(e==='enquete'&&id==='academie'&&!d.ind_saki)add('saki',{x:-52,z:106,dir:E,geste:'dos',veut:'agir',parler:saki});
   if(e==='enquete'&&id==='centre'&&!d.ind_stand)L.push({id:'balayeur',nom:'balayeur',coul:'#c8e0ff',timbre:.8,look:passant(88,{adulte:true}),x:46,z:55,dir:S,geste:'balaie',veut:'agir',parler:pelouse});
   if(e==='piste'&&id==='scolaire'){if(!fuite&&!d.filature_piste)add(V,{x:44,z:98.6,dir:E,geste:'telephone'});if(fuite)add('null1',{x:52,z:8,dir:N})}},
  bloque:(ici,vers,e)=>e==='piste'&&ici==='scolaire'?o.pense('avant_piste'):e==='centre'?o.pense('avant_centre'):null
 };
};
