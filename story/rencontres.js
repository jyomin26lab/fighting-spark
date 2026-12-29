'use strict';
// HISTOIRE, LES RENCONTRES DE TRAJET. De petites scènes de rue qui se jouent d'elles-mêmes quand on passe : personne n'arrête le joueur, il s'en mêle ou il continue.
// Une rencontre : {id, lieu, ou:[x,z], si, gens(), *fil(E)}. Ses acteurs arrivent loin des yeux, fil avance d'un pas par pas du joueur et s'arrête si l'on s'éloigne.
// Une seule à la fois, un vrai silence entre deux, et la même ne revient qu'après longtemps. Ajouter une rencontre : une entrée dans LISTE, ses répliques dans locales/.
const rencontres=(()=>{
 const {sin,cos,hypot,min,max,abs,PI,floor}=Math,S=-PI/2,N=PI/2,E=0,O=PI,P=()=>recit.P,flag=(k,v)=>recit.flag(k,v),{un,passant,eleve}=distribution,ease=monde.ease;
 const SILENCE=4200,RETOUR=100000,VOIR=54,TROP_PRES=26,LOIN=74;
 const q=(id,x,z,look,o={})=>({id:'renc_'+id,nom:'renc_'+id,x,z,look,coul:'#ffd68a',geste:'attente',humeur:'calme',...o});
 let C=null,n=0;

 // ── Ce que les fils utilisent.
 const attends=function*(k){for(let i=0;i<k;i++)yield},jusqu=function*(f,k=1e9){for(let i=0;i<k&&!f();i++)yield};
 const qui=id=>recit.who('renc_'+id),file=(h,l,pace=.05)=>{h.path=l.map(p=>[...p]);h.once=true;h.leg=0;h.rest=0;h.pace=pace;h.geste='attente'};
 const court=function*(h,l,pace){file(h,l,pace);yield* jusqu(()=>!h.path,1500)};
 const son=(nom,x,z,v=.5)=>{const h=recit.hero,k=max(0,1-hypot(x-h.x,z-h.z)/30);if(k)sound('hist',0,v*k,nom)},loin=(x,z)=>hypot(x-recit.hero.x,z-recit.hero.z);
 const objet=f=>{const g=new THREE.Group(),b=new monde.Moule();f(b);b.mesh(g);monde.here.root.add(g);C.props.push(g);return g},sol=(x,z)=>recit.L.ground(x,z,recit.hero.y+4);
 // Un objet lancé d'un point à l'autre, avec sa cloche.
 const lance=function*(g,[x,z],k,haut=1.2,y=0,tour=.2){const X=g.position.x,Y=g.position.y,Z=g.position.z,Y1=sol(x,z)+y;for(let i=1;i<=k;i++){const u=i/k;g.position.set(X+(x-X)*u,Y+(Y1-Y)*u+4*haut*u*(1-u),Z+(z-Z)*u);g.rotation.z+=tour;yield}};
 // Un endroit où agir, le temps de la rencontre.
 const point=(x,z,agir,o={})=>{const s={x,z,r:1.3,y:.9,type:'agir',agir,...o};C.L.spots.push(s);C.points.push(s);return s},retire=s=>{const l=C?.points||[],i=l.indexOf(s);if(i>=0)l.splice(i,1);const L=C.L.spots,j=L.indexOf(s);if(j>=0)L.splice(j,1)};
 const CARTON=b=>{b.box(0,0,0,.52,.4,.46,0xd0985a);b.box(0,.4,0,.12,.012,.47,0xf4e2b8);b.box(0,.12,.235,.2,.14,.01,0xfff4dc)};

 const LISTE=[
  // Un ballon traverse l'avenue. On peut le renvoyer ; sinon le petit finit par aller le chercher.
  {id:'ballon',lieu:'residentiel',ou:[4,24],gens:()=>[q('tim',22,22,eleve(23),{dir:O,veut:null,parler:function*(h){yield* recit.say(h.id,'renc_ballon_1',{geste:'montre',humeur:'timide'})}})],*fil(){
   const h=qui('tim'),g=objet(b=>distribution.balle(b,0xffffff,.26));g.position.set(21,sol(21,22)+.26,22);h.geste='jongle';yield* jusqu(()=>loin(4,24)<24);
   son('choc',14,22);yield* lance(g,[-7,28],80,1.1,.26,-.3);h.geste='recule';file(h,[[11,24]],.13);let rendu=false;const s=point(-7,28,()=>{rendu=true},{y:.7});
   yield* jusqu(()=>!h.path);h.face(-7,28);h.geste='salut';yield* jusqu(()=>rendu,1500);retire(s);
   if(rendu){son('choc',-7,28,.7);yield* lance(g,[10.4,24],44,2.4,.5,.35);h.geste='joie';h.humeur='joie';acte1.decouverte(6);yield* attends(150)}else yield* court(h,[[-6.4,28]],.12);
   g.visible=false;yield* court(h,[[22,22]],.12)}},
  // Le livreur et ses trois cartons. Ramasser les trois vaut un pourboire.
  {id:'colis',lieu:'centre',ou:[-12,8],si:p=>Partie.apres(p,'route'),gens:()=>[q('livreur',-32,2,passant(431,{adulte:true,corps:'fin',haut:'tee',bas:'pantalon',accessoire:'casquette',teintes:{haut:'#e8803a',accent:'#fff4dc',bas:'#3a4468'}}),{dir:E,geste:'porte'})],*fil(){
   const h=qui('livreur'),l=[0,1,2].map(()=>objet(CARTON)),porte=()=>l.forEach((g,i)=>{g.position.set(h.x+.42*cos(h.turn),h.y+.82+i*.4,h.z-.42*sin(h.turn));g.rotation.set(0,h.turn,.05*sin(i*2+h.x))});
   porte();while(loin(-12,8)>22)yield;file(h,[[-12,8]],.05);h.geste='porte';while(h.path){porte();yield}
   const SOL=[[-9.6,10.4],[-13.6,11.2],[-9.2,6.2]],vol=l.map((g,i)=>lance(g,SOL[i],34+i*6,.9,0,.16));h.geste='recule';son('choc',-12,8);let reste=3;while(vol.some(v=>!v.next().done))yield;l.forEach(g=>g.rotation.set(0,g.rotation.y,0));
   h.geste='main_visage';h.humeur='triste';C.gens[0].parler=h.parler=function*(){yield* recit.say(h.id,'renc_colis_1',{geste:'main_visage',humeur:'triste'})};const pts=l.map((g,i)=>point(...SOL[i],()=>{g.visible=false;retire(pts[i]);reste--;son('feuilles',...SOL[i],.8);h.humeur='content';h.geste='joie'}));
   yield* jusqu(()=>!reste,1800);
   if(!reste){h.face(recit.hero.x,recit.hero.z);h.geste='incline';P().jetons=(P().jetons||0)+3;sound('hist',0,.6,'spark');acte1.decouverte(8);yield* attends(130)}
   else for(const [i,g] of l.entries())if(g.visible){yield* court(h,[SOL[i]],.06);g.visible=false;retire(pts[i])}
   C.gens[0].parler=h.parler=null;l.forEach(g=>{g.visible=true});file(h,[[-34,2]],.05);h.geste='porte';while(h.path){porte();yield}}},
  // Deux élèves règlent ça tout de suite. Ils cherchent un arbitre.
  {id:'duel',lieu:'scolaire',ou:[12,62],gens:()=>{const mot=h=>function*(){yield* recit.say(h.id,'renc_duel_1',{geste:'essouffle',humeur:'decide'});const autre=qui(h.id==='renc_aki'?'sora':'aki'),r=yield* recit.choix('renc_duel_toi','renc_duel_autre','renc_duel_nul');C.fini=true;yield* recit.say((r===1?autre:h).id,['renc_duel_2','renc_duel_3','renc_duel_4'][r],{geste:r===2?'rit':'joie',humeur:r===2?'rire':'joie'});acte1.decouverte(6)};
    return [q('aki',11,62,eleve(41),{dir:E,geste:'garde'}),q('sora',13.6,62,eleve(52),{dir:O,geste:'garde'})].map(h=>({...h,parler:g=>mot(g)()}))},*fil(E){
   const a=qui('aki'),b=qui('sora');for(let k=0;k<26&&!E.fini;k++){const [x,y]=k%2?[a,b]:[b,a];x.face(y.x,y.z);y.face(x.x,x.z);x.geste='poings';x.humeur='decide';yield* attends(20);y.geste=k%3?'recule':'garde';x.eclat=.5;son('choc',12,62,.35);yield* attends(26);x.eclat=0;x.geste=y.geste='garde';yield* attends(34)}
   a.geste=b.geste='essouffle';yield* attends(200);file(a,[[26,60]],.05);file(b,[[26,63]],.05);yield* jusqu(()=>!a.path&&!b.path,900)}},
  // Un chat, un sandwich, son propriétaire.
  {id:'chat',lieu:'residentiel',ou:[6,-66],si:p=>Partie.apres(p,'route'),gens:()=>[q('gourmand',22,-62,passant(512,{adulte:true,corps:'rond',haut:'chemise',bas:'pantalon'}),{dir:O,geste:'mange',parler:function*(h){
    yield* recit.say(h.id,'renc_chat_1',{geste:'essouffle',humeur:'triste'});if(!P().objets.sandwich||C.fini)return;if((yield* recit.choix('renc_chat_donner','renc_chat_garder'))===0){C.fini=true;if(!--P().objets.sandwich)delete P().objets.sandwich;P().jetons=(P().jetons||0)+4;yield* recit.say(h.id,'renc_chat_2',{geste:'joie',humeur:'joie'});acte1.decouverte(8)}}})],*fil(E){
   const h=qui('gourmand'),g=objet(b=>{b.box(-.05,.12,0,.5,.24,.2,0xe89a4a,{tx:.9});b.blob(.28,.42,0,.15,.14,.15,0xe89a4a,2,.04);for(const s of [-1,1])b.tri([.22,.5,s*.12],[.34,.5,s*.12],[.28,.68,s*.09],0xc87a34);b.bar([-.3,.3,0],[-.52,.66,0],.04,0xe89a4a);b.box(.46,.34,0,.24,.09,.17,0xf4d8a0);b.box(.46,.38,0,.22,.03,.19,0x6ab04a)});
   g.position.set(21,sol(21,-62.5),-62.5);yield* jusqu(()=>loin(6,-66)<23);h.geste='recule';son('feuilles',20,-62,.7);file(h,[[13,-64],[-9,-69]],.115);h.humeur='colere';
   const L=[[21,-62.5],[13,-64],[2,-67],[-14,-70],[-30,-66]];for(let i=1;i<L.length;i++){const [a,b]=L[i-1],[c,d]=L[i],m=hypot(c-a,d-b)/.15;for(let k=0;k<m;k++){const u=k/m,x=a+(c-a)*u,z=b+(d-b)*u;g.position.set(x,sol(x,z)+.14*abs(sin(k*.34)),z);g.rotation.set(0,Math.atan2(-(d-b),c-a),.16*sin(k*.34));yield}}
   g.visible=false;yield* jusqu(()=>!h.path,900);h.geste='essouffle';h.humeur='triste';yield* jusqu(()=>E.fini,1500);yield* court(h,[[13,-64],[22,-62]],.05)}},
  // Son Spark est plus fort qu'elle : elle flotte, et ne sait pas redescendre.
  {id:'envol',lieu:'parc',ou:[-13,-98],si:p=>Partie.apres(p,'mei')&&!De.issue(p,'envol'),gens:()=>[q('lune',-13,-98,eleve(67),{dir:E,geste:'levite',humeur:'surprise',portee:3.2,parler:function*(h){
    const r=yield* sparkroll.jouer(ENVOL,{x:h.x+1.6,z:h.z+1.2,angle:E});C.fini=true;h.geste=r.gagne?'joie':'rit';h.humeur=r.gagne?'joie':'rire';C.bas=r.gagne?.02:.006;yield* recit.until(()=>h.haut<.02,500);yield* recit.say(h.id,r.gagne?'renc_envol_2':'renc_envol_3',{geste:r.gagne?'joie':'rit',humeur:r.gagne?'joie':'rire'})}})],*fil(E){
   const h=qui('lune');let t=0;for(;!E.fini||h.haut>.01;){t++;if(E.fini)h.haut=max(0,h.haut-(E.bas||.02));else h.haut=1.1+.45*sin(t*.03);h.eclat=E.fini?h.haut*.5:.45+.25*sin(t*.21);if(t%90===0)son('spark',h.x,h.z,.4);if(t>5400)E.fini=true;yield}
   h.haut=0;h.eclat=0;yield* attends(300)}},
  // Le bus n'attend pas. Presque pas.
  {id:'bus',lieu:'scolaire',ou:[8,-34],si:p=>Partie.apres(p,'route')&&P().heure!=='soir',gens:()=>[[31,-19,71],[33,-21,72],[36,-18,73]].map(([x,z,k],i)=>q('retard'+i,x,z,eleve(k),{nom:'eleve',dir:O})).concat([{...un('kanda'),id:'chauffeur',nom:'chauffeur',look:passant(88,{adulte:true,corps:'rond',haut:'chemise',bas:'pantalon',accessoire:'casquette',coiffure:'court',cheveux:7,teintes:{haut:'#dfe8f6',accent:'#26346a',bas:'#26346a'}}),athlete:null,x:8,z:-30,dir:N}]),*fil(E){
   const b=E.bus=acte1.busA(5,-34),l=[0,1,2].map(i=>qui('retard'+i)),d=b.s;b.s=d-16;b.met();yield* jusqu(()=>loin(8,-34)<34);son('klaxon',5,-34,.5);l.forEach((h,i)=>{h.humeur='surprise';file(h,[[12+i,-26-i],[7.4,-33.5+i*.6]],.125-.012*i)});
   for(let i=0;i<90;i++){b.s=d-16*(1-i/90)**2;b.met();yield}for(const [i,h] of l.entries()){yield* jusqu(()=>!h.path,700);h.humeur='content';b.loge.push([h,-.85-i*1.05,.45,PI/2]);b.met();son('porte',5,-34,.3);yield* attends(16)}
   son('bus',5,-34,.8);let v=0;for(let i=0;i<220;i++){v=min(.26,v+.003);b.s+=v;b.met();yield}}},
  // Elle filme sa vie, et la vôtre si vous passez.
  {id:'video',lieu:'plage',ou:[-20,-12],gens:()=>[q('zoe',-20,-12,passant(640,{corps:'elance',haut:'debardeur',bas:'short',coiffure:'long',cheveux:5,accessoire:'rondes'}),{dir:S,geste:'telephone',humeur:'joie',parler:function*(h){
    yield* recit.say(h.id,'renc_video_1',{geste:'telephone',humeur:'joie'});const r=yield* recit.choix('renc_video_salut','renc_video_garde','renc_video_non');C.fini=true;recit.joue('hero',['salut','garde','hanches'][r],['joie','decide','plisse'][r]);yield* recit.wait(50);yield* recit.say(h.id,'renc_video_'+(r+2),{geste:['joie','enthousiaste','rit'][r],humeur:['joie','surprise','rire'][r]});if(r<2)acte1.decouverte(5)}})],*fil(E){
   const h=qui('zoe');for(let i=0;i<40&&!E.fini;i++){h.geste=['telephone','pense','salut','telephone','main_visage'][i%5];h.dir=S+.5*sin(i*1.7);yield* attends(130)}h.geste='telephone';yield* attends(400)}},
  // Trois gobelets, une bille, un vendeur trop sûr de lui.
  {id:'gobelets',lieu:'centre',ou:[25,17],si:p=>Partie.apres(p,'route')&&!De.issue(p,'gobelets'),gens:()=>[q('basile',25,17,passant(733,{adulte:true,corps:'costaud',haut:'chemise',bas:'pantalon',accessoire:'casquette',barbe:1}),{dir:S,geste:'enthousiaste',humeur:'content',parler:function*(h){
    yield* recit.say(h.id,'renc_gob_1',{geste:'enthousiaste',humeur:'content'});if((yield* recit.choix('renc_gob_oui','renc_gob_non'))===1){yield* recit.say(h.id,'renc_gob_4',{geste:'hausse',humeur:'content'});return}
    const r=yield* sparkroll.jouer(GOBELETS,{x:h.x-1.4,z:h.z+1.8,angle:N});C.fini=true;if(r.gagne)Regles.donner(P(),'sandwich');yield* recit.say(h.id,r.gagne?'renc_gob_2':'renc_gob_3',{geste:r.gagne?'recule':'rit',humeur:r.gagne?'surprise':'rire'});if(r.gagne){recit.shoot('hero',null,'gros');yield* sac.lever('sandwich')}}})],*fil(E){
   const g=objet(b=>{b.box(0,0,0,1.5,.8,.7,0xb06a30);b.box(0,.8,0,1.7,.08,.9,0xf4e2b8);for(let i=0;i<3;i++)b.cyl(-.45+i*.45,.88,0,.12,.09,.24,10,0xe8402a)});g.position.set(25,sol(25,18.1),18.1);const h=qui('basile'),L=recit.L,s=L.addSolid({x:25,z:18.1,y:sol(25,18.1)-.5,h:1.4,a:.8,b:.42,c:1,s:0});E.solide=s;
   for(let i=0;i<60&&!E.fini;i++){h.geste=['enthousiaste','jongle','montre'][i%3];yield* attends(150)}yield* attends(500)}},
  // Quelqu'un regarde, au bout de la ruelle. Quand on approche, il n'y a plus personne.
  {id:'ombre',lieu:'centre',ou:[-24,-99],si:p=>Partie.apres(p,'soir')&&!flag('renc_ombre'),gens:()=>[{...un('null1'),id:'renc_ombre',nom:'nom_voix',x:-34,z:-99,dir:E,geste:'dos',humeur:'plisse',furtif:false}],*fil(){
   const h=qui('ombre');yield* jusqu(()=>{h.face(recit.hero.x,recit.hero.z);const a=h.x-recit.hero.x,b=h.z-recit.hero.z,d=hypot(a,b)||1,w=monde.eye.yaw;return d<10||d<27&&(-sin(w)*a-cos(w)*b)/d>.86},4000);if(loin(h.x,h.z)>=27)return;yield* attends(24);son('disjoncteur',h.x,h.z,1);for(let i=0;i<34;i++){h.visible=i%7<4-i/12;h.eclat=1;yield}h.visible=false;h.eclat=0;son('spark',h.x,h.z,.5);yield* attends(60)}}
 ];
 const ENVOL={id:'envol',choix:[{cle:'souffler',stat:'charisme',diff:11},{cle:'tirer',stat:'agilite',diff:13},{cle:'spark',stat:'spark',diff:12}],effets(p,r){Partie.lier(p,'eleves',r.gagne?5:2)}};
 const GOBELETS={id:'gobelets',choix:[{cle:'suivre',stat:'intuition',diff:12},{cle:'vite',stat:'vitesse',diff:13},{cle:'bluff',stat:'charisme',diff:11}],effets(p,r){Partie.gagner(p,r.gagne?10:4)}};

 function commence(ev){C={ev,L:recit.L,props:[],points:[],fini:false,gens:ev.gens()};recit.peupler();C.fil=ev.fil(C)}
 function finir(){if(!C)return;const c=C;for(const s of [...c.points])retire(s);for(const g of c.props)g.removeFromParent();if(c.solide)c.solide.off=true;c.bus?.ote();for(const s of c.gens){const h=recit.who(s.id);if(h){h.driven=h.mene=false;h.haut=h.eclat=0;h.path=null}}C=null;if(recit.L?.id===c.ev.lieu&&!recit.scene)recit.peupler()}
 const pret=(ev,p)=>ev.lieu===recit.L.id&&(!ev.si||ev.si(p))&&p.temps-(p.drapeaux['renc_'+ev.id]??-RETOUR)>=RETOUR;
 // À chaque pas du joueur.
 function pas(H){
  const p=P();if(C){if(C.ev.lieu!==recit.L.id||loin(...C.ev.ou)>LOIN||C.fil.next().done)finir();return}
  if(++n%30||bagarreurs.chasse||guidage.grave(p)||!recit.L.def.vaste||p.temps<(p.drapeaux.renc_repos||0)||!Partie.apres(p,'tuto'))return;
  const ev=LISTE.find(e=>{if(!pret(e,p))return false;const d=loin(...e.ou);return d<VOIR&&d>TROP_PRES});if(!ev)return;
  flag('renc_'+ev.id,p.temps||1);flag('renc_repos',p.temps+SILENCE);commence(ev)}
 // Ceux qui jouent la rencontre font partie des gens d'ici tant qu'elle dure (acte1.peuple).
 const dans=id=>C&&C.ev.lieu===id?C.gens:[];
 return {LISTE,pas,dans,finir,commence,pret,get enCours(){return C}};
})();
