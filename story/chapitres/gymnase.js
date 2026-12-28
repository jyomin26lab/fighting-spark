'use strict';
// HISTOIRE, ACTE 1, CHAPITRE 6 : LE POIDS D'UN NOM. Un gymnase vide, un pas qui résiste depuis trois ans, un vrai duel. Et un centimètre.
const chapitreGymnase=o=>{
 const R=recit,{un,eleve}=distribution,{wait,fade,cut,glide,say,choix,va,place,joue,tourne,regarde}=R,{scene,finScene,flag,H,P,etape,escorte,nuitee,zone}=o,{PI,sin,cos,min}=Math,S=-PI/2,N=PI/2,E=0,O=PI,K='kai';
 // Le quatrième jour passe en trois images : on s'endort, on s'entraîne, on mange. Puis la lumière baisse.
 function* jour4(){
  const pupitre=(i,j)=>({x:-20.6+i*2.5,z:-6.9+j*2+.66,dir:N,geste:'assis'});P().heure='journee';etape('gymnase');R.suivreMoi();
  yield* R.aller('ecole',-16,-1.4,N);scene(un('ito',{x:-16.4,z:-9.5,dir:S,geste:'explique'}),un('ren',{...pupitre(1,1),humeur:'dort'}),un('mei',{...pupitre(2,1),geste:'lit'}));place('hero',-18.1,-2.24,N);joue('hero','assis','fatigue');cut([-13.8,1.7,-7.4],[-17,1.05,-4.2],38);glide([-14.4,1.6,-7.2],[-17.2,1.05,-4.2],36,130);yield* fade(0,16);yield* wait(100);yield* fade(1,16);finScene();
  const n=(flag('coach')||P().style+1)-1,id=distribution.COACHS[n],A=academie.COACHS[n];P().heure='apresmidi';yield* R.aller('academie',A[0]+1.6,A[1]+2.6,O);const g=voieDe().GESTES[n];scene(un(id,{x:A[0]-1.4,z:A[1]+2.4,dir:E,geste:g.left,humeur:'decide'}));joue('hero',g.left,'decide');cut([A[0]+5.4,2.1,A[1]+8],[A[0],1.3,A[1]+2.4],40);glide([A[0]+4,2,A[1]+8.4],[A[0],1.3,A[1]+2.4],38,150);yield* fade(0,16);yield* wait(60);joue(id,g.down);joue('hero',g.down);yield* wait(56);yield* fade(1,16);finScene();
  P().heure='fincours';yield* R.aller('academie',0,56,N);scene(un('ren',{x:1.8,z:55,dir:O}),un('mei',{x:-1.8,z:55,dir:E}));cut([3.4,1.7,59.4],[0,1.2,55.4],38);yield* fade(0,20);sound('hist',0,.9,'cloche');yield* wait(30);yield* say('ren','gym_0a',{geste:'etire',humeur:'joie'});sound('hist',0,.35,'choc');yield* wait(26);sound('hist',0,.35,'choc');yield* wait(20);joue('mei','ecoute','surprise');yield* say('mei','gym_0b',{geste:'ecoute',humeur:'calme'});yield* say('ren','gym_0c',{geste:'hausse',humeur:'content'});yield* o.finFondu();
 }
 const voieDe=()=>o.voie();

 // Mille par jour. Il en est à neuf cent quatre-vingt-dix-sept.
 function* gymnase(){
  const h=H(),dit=(k,g,m,q={})=>say(K,'gym_'+k,{geste:g,humeur:m,...q});R.suivreMoi();scene(un(K,{x:-6,z:-1.6,dir:O,geste:'katas',humeur:'decide'}));
  cut([-13.4,1.4,2.6],[-6.4,1.2,-1.6],36);glide([-11.6,1.35,1.8],[-6.2,1.2,-1.6],33,260);for(let i=0;i<3;i++){yield* wait(34);sound('hist',0,.5,'choc');yield* wait(26)}yield* dit(1,'katas','decide',{cam:false,garde:true});sound('hist',0,.5,'choc');yield* wait(40);yield* dit(2,'essouffle','plisse',{cam:false});
  va('hero',[-2.4,.4],{wait:false}).next();yield* wait(40);tourne(K,'hero');tourne('hero',K);yield* dit(3,'attente','plisse');const i=yield* choix('gym_a','gym_b');yield* dit(i?'4b':'4a','incline','calme');yield* dit(5,'garde','calme',{regard:false,lent:true});
  // Le pas. On le regarde faire, une fois, en entier.
  tourne(K,{x:-20,z:-1.6});yield* pas(K,-6,-1.6,O,.55);tourne(K,'hero');yield* dit(6,'essouffle','plisse');const j=yield* choix('gym_c','gym_d');if(j){yield* dit('7d','bras_croises','ferme');R.shoot(K,h,'gros');yield* wait(120);yield* dit('7e','attente','bas',{plan:'gros',lent:true})}else yield* dit('7c','hausse','plisse');Partie.lier(P(),K,j?3:1);
  // Les gradins vides, et samedi.
  regarde(K,{x:-6,z:-9});cut([-5,1.4,2.6],[-6.6,1.75,-6],48);yield* dit(8,'attente','bas',{cam:false,regard:false});yield* wait(50);yield* dit(9,'attente','bas',{cam:false,regard:false,lent:true});regarde(K,'hero');yield* wait(20);yield* dit(10,'garde','decide');yield* dit(11,'poings','decide',{plan:'gros'});
  const r=yield* combat.duel({qui:K,look:distribution.gens.kai.look,nom:'story.nom_kai',style:5,arene:'basket',niveau:1.7,vies:2,recit:true,xp:110,jetons:5,garde:['haut_8'],objets:['gain_tenue']});if(r.abandon){place('hero',0,5.4,S);finScene();return}
  flag('duel_kai_termine',true);flag('duel_kai',r.gagne?2:1);place(K,-6,-1.4,E);place('hero',-3.2,-1.4,O);
  if(r.gagne){joue(K,'genou','surprise');cut([-4.5,1.5,3.8],[-4.7,1.15,-1.4],38);yield* wait(50);yield* dit('g1','genou','surprise',{cam:false});yield* dit('g2','genou','bas',{cam:false,lent:true});joue('hero','tend','content');yield* wait(30);joue(K,'attente','calme');yield* wait(20);yield* sac.recevoir(K)}
  else{joue('hero','genou','fatigue');cut([-4.5,1.5,3.8],[-4.6,1.2,-1.4],38);yield* wait(50);yield* va(K,[-4.7,-1.4],{});yield* dit('p1','tend','calme',{cam:false});joue('hero','attente','content');yield* wait(16);yield* dit('p2','bras_croises','plisse',{cam:false})}
  Partie.lier(P(),K,r.gagne?8:5);yield* centimetre(dit)
 }
 // Un pas d'épaule du bajiquan : l'appui frappe, le corps suit, l'air se plie. k : à quel point il est juste.
 function* pas(id,x,z,dir,k){
  const h=R.who(id),c=5,ux=cos(dir),uz=-sin(dir);place(id,x,z,dir);joue(id,'garde','decide');h.teinte=cine.nues[c];cut([x+1.6*ux+5*uz,1.5,z+1.6*uz-5*ux],[x+.8*ux,1.3,z+.8*uz],38);yield* wait(34);let t0=null;sound('hist',0,.9,'choc');joue(id,'poings');
  o.fx(t=>{t0??=t;const a=t-t0,e=min(1,a*5);vfx.film(t,(q,s,M)=>{q(M.RING,h.x,.2,h.z,4*e*k,4*e*k,c,min(.98,a*1.6));q(M.GLOW,h.x+.5*ux,1.1,h.z+.5*uz,2.6*k*e,2.6*k*e,c,min(.98,a*1.1));if(k>.9)q(M.BURST,h.x+.7*ux,1.1,h.z+.7*uz,4*e,4*e,c,min(1,a*1.3))})});
  for(let i=0;i<10;i++){h.x+=ux*.11;h.z+=uz*.11;h.eclat=.6*k;yield}for(let i=0;i<40&&!R.skip;i++){h.eclat=.6*k*(1-i/40);yield}h.eclat=0;o.fx(null);
 }
 // Il recommence, une dernière fois. En face, le corps du joueur répond avant lui.
 function* centimetre(dit){
  const h=H();yield* wait(24);yield* dit(12,'garde','decide');yield* fade(1,10);place(K,-8.2,-1.4,E);place('hero',-4.4,-1.4,O);joue('hero','garde','decide');joue(K,'garde','decide');yield* fade(0,10);yield* pas(K,-8.2,-1.4,E,.6);
  // Le même. En entier.
  cut([-3.1,1.55,-.2],[-4.4,1.25,-1.4],26);joue('hero','garde','surprise');yield* wait(26);const teinte=h.teinte;yield* pas('hero',-4.4,-1.4,O,1);h.teinte=teinte;
  joue('hero','attente','surprise');joue(K,'attente','surprise');cut([-6,1.5,4.2],[-6,1.25,-1.4],34);musiqueCoupee(true);yield* wait(150);R.shoot(K,h,'gros');yield* wait(40);yield* dit(13,'attente','surprise',{plan:'gros',lent:true});const i=yield* choix('gym_e','gym_f','gym_g');flag('reponse_kai',i+1);
  if(i<2)yield* dit(i?'14f':'14e','attente',i?'calme':'plisse',{plan:'gros'});else{R.shoot(K,h,'gros');yield* wait(110)}
  regarde(K,null);va(K,[[-3.4,2.2],[0,6.6]],{pace:.055,wait:false}).next();cut([-7.4,1.7,-3.4],[-1.4,1.3,4.6],40);yield* wait(120);R.who(K).path=null;joue(K,'dos');yield* say(K,'gym_15',{cam:false,geste:'dos',humeur:'calme',regard:false,lent:true});R.who(K).visible=false;sound('hist',0,.7,'porte');glide([-6.6,2.2,-3],[-2,1,1],44,120);yield* wait(110);musiqueCoupee(false);
  yield* fade(1,36);finScene();P().heure='soir';etape('soir');yield* wait(20);yield* R.aller('academie',0,130,S);escorte();yield* o.soir();
 }
 const musiqueCoupee=v=>o.musique(v?'':null);

 // À la maison. Il y a des soirs où l'on ne raconte pas.
 function* rentrer(){
  const M='maman';R.suivreMoi();scene(un(M,{x:H().x+1.9,z:H().z-1.2,dir:S}));tourne(M,'hero');tourne('hero',M);yield* say(M,'soir4_1',{geste:'pense',humeur:'inquiet'});const i=yield* choix('soir4_a','soir4_b');yield* say(M,i?'soir4_2b':'soir4_2a',{geste:i?'hausse':'rit',humeur:i?'doux':'rire'});if(i){yield* wait(40);yield* say(M,'soir4_3b',{geste:'parle',humeur:'doux'})}else flag('confie_maman',true);
  yield* fade(1,30);finScene();yield* nuitee(2);yield* o.festival();
 }
 return {jour4,buts:{gymnase:['gymnase',-3,1.6],soir:['foyer',2,-1]},declencheurs:[zone('gymnase',-9,4,-3,5.4,p=>p.etape==='gymnase',gymnase),zone('foyer',-3,8,-3.4,4,p=>p.etape==='soir',rentrer)],
  peuple(id,p,add){if(id==='academie'&&p.etape==='gymnase'){add('ren',{x:3,z:112,dir:N,geste:'jongle',parler:function*(){yield* say('ren','gym_ren',{geste:'hausse',humeur:'content'})}});add('mei',{x:-2.6,z:113,dir:N,geste:'lit',parler:function*(){yield* say('mei','gym_mei',{geste:'parle',humeur:'calme'})}})}},
  desert:id=>id==='gymnase'&&P().etape==='gymnase',
  bloque:(ici,vers,e)=>ici==='academie'&&vers==='scolaire'&&e==='gymnase'?o.pense('avant_gym'):null};
};
