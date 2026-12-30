'use strict';
// HISTOIRE, LES QUÊTES ET LES DEVINETTES. Une quête tient en une ligne de QUETES : qui la donne, où aller à chaque étape, ce qu'on y gagne. Ses répliques sont dans paroles.js, ses textes dans locales/ (story.quete_…, story.q_…).
// Le drapeau « q_<quête> » dit où l'on en est : -1 connue mais refusée, 1, 2, 3… en cours, 99 terminée.
const quetes=(()=>{
 const R=recit,P=()=>R.P,flag=R.flag,{max,min,round,PI}=Math,N=PI/2,S=-PI/2,E=0,O=PI,{don,gagner,propose,avance,conclut,devine,jouer}=causeries;
 const ZONES=['residentiel','centre','plage','route','parc','scolaire','academie'],compte=(p,l)=>l.filter(k=>p.drapeaux[k]).length;
 // pas : l'étape montrée dans le journal, quand le drapeau seul ne suffit pas. ou : [zone, personne] ou [zone, x, z] par étape ; la case 0 est celui qui donne la quête.
 const reste=(...l)=>p=>{const q=l.find(([f])=>!(p.drapeaux[f]>1||p.drapeaux[f]===true));return q?q.slice(1):null};
 const QUETES={
  cadeau:{qui:'balai',ou:[['residentiel','balai'],['residentiel',-62,106],['residentiel','balai']],gain:{xp:25,souvenir:true}},
  ballon:{qui:'tomi',ou:[['residentiel','tomi'],['residentiel','facteur'],['residentiel','tomi']],gain:{xp:25,sac:['onigiri','serviette']}},
  chaussette:{qui:'theo',pas:p=>p.drapeaux.socks>2?2:1,ou:[['residentiel','theo'],reste(['sock_gaspard','residentiel','gaspard'],['sock_dormeur','plage','dormeur'],['sock_chats','scolaire','chats_dame']),['residentiel','theo']],gain:{xp:35,jetons:2,pin:'chaussette'}},
  express:{qui:'livreuse',ou:[['centre','livreuse'],reste(['colis_rosa','centre','rosa'],['colis_bo','centre','bo'],['colis_boulanger','centre','boulanger']),['centre','livreuse']],gain:{xp:35,jetons:5}},
  toit:{qui:'boulanger',ou:[['centre','boulanger'],['route','lise'],['centre','boulanger']],gain:{xp:35,jetons:3,sac:['sandwich']}},
  poisson:{qui:'pecheur',pas:p=>p.drapeaux.idees>2?2:1,ou:[['plage','pecheur'],reste(['idee_glacier','plage','glacier'],['idee_noa','plage','noa'],['idee_surfeur','plage','surfeur']),['plage','pecheur']],gain:{xp:45,jetons:3,pin:'poisson'}},
  perdu:{qui:'perdu',ou:[['route','perdu'],['route','perdu'],['plage','perdu2']],gain:{xp:25,jetons:2}},
  collection:{qui:'momo',ou:[['parc','momo'],['parc','momo']],gain:{xp:20,pin:'chat'},promis:true},
  prodige:{qui:'zed',ou:[['parc','zed'],reste(['indice_pia','parc','pia'],['indice_nour','parc','nour']),['parc','zed']],gain:{xp:40,jetons:3,pin:'carton'}},
  dessin:{qui:'mirabelle',ou:[['parc','mirabelle'],['parc','gribouille'],['parc','mirabelle']],gain:{xp:35,jetons:3}},
  champion:{qui:'tanaka',ou:[['parc','tanaka'],reste(['champ_bram','parc','bram'],['champ_sol','parc','sol'],['champ_iris','parc','iris']),['parc','tanaka']],gain:{xp:80,jetons:6,garde:['haut_10','palette_17'],objets:['gain_tenue','gain_couleurs']}},
  mur:{qui:'tibo',ou:[['scolaire','tibo'],['scolaire','s3'],['scolaire','tibo']],gain:{xp:20,sac:['isotonique']}},
  disparue:{qui:'satomi',ou:[['scolaire','satomi'],reste(['vu_gardien','scolaire','gardien'],['vu_cleo','scolaire','s1']),['scolaire','emi'],['scolaire','satomi']],gain:{xp:60,pin:'lanterne'}},
  journal:{qui:'ines',pas:p=>p.drapeaux.temoins>2?2:1,ou:[['scolaire','ines'],reste(['temoin_van','parc','temoin_van'],['temoin_soeur','centre','c3'],['temoin_frere','route','routier']),['scolaire','ines']],gain:{xp:45,sac:['barre']}},
  pousse:{qui:'hina',ou:[['academie','hina'],['academie','goro'],['academie','hina']],gain:{xp:45,jetons:2,pin:'pousse'}},
  banc:{qui:'takumi',ou:[['academie','takumi'],['academie','takumi']],gain:{xp:40,pin:'banc'}},
  // Les quatre familles : celles et ceux que la case arrange mal.
  couture:{qui:'swann',ou:[['academie','swann'],['academie','cassius']],gain:{xp:40,jetons:4,sac:['serviette'],fam:['atelier','ring']}},
  pere:{qui:'cassius',apres:'couture',ou:[['academie','cassius'],['academie','swann'],['academie','cassius']],gain:{xp:50,jetons:4,fam:['ring','atelier']}},
  salle:{qui:'del_atelier',ou:[['academie','del_atelier'],reste(['salle_stade','academie','del_stade'],['salle_prof','academie','prof_sport']),['academie','del_atelier']],gain:{xp:45,jetons:4,fam:['atelier','stade']}},
  grandsperes:{qui:'honore',ou:[['parc','honore'],['parc','raymond'],['parc','honore'],['parc','raymond']],gain:{xp:45,sac:['onigiri','onigiri'],fam:['voie','ring']}},
  cinquieme:{qui:'romy',ou:[['academie','romy'],reste(['cinq_lila','academie','lila'],['cinq_loic','academie','jardinier']),['academie','romy']],gain:{xp:45,sac:['barre','barre'],fam:['voie','stade','atelier']}},
  une:{qui:'maud',ou:[['centre','maud'],reste(['une_axel','parc','axel'],['une_ludivine','centre','ludivine']),['scolaire','ines'],['centre','maud']],gain:{xp:50,jetons:5,fam:['atelier','stade']}}
 };
 // Celles d'avant : l'histoire les tient, le journal les montre. [drapeau qui les ouvre, faite quand, zone, personne ou point]
 const ok=v=>v===2,vrai=v=>!!v;
 const ANCIENNES={ren:['ren_rencontre',vrai,'parc',0,60,'ren'],barrette:['barrette',ok,'residentiel','nana'],jongle:['jongle_joue',ok,'parc','jules'],volley:['volley_joue',ok,'plage','lola'],tennis:['tennis_joue',ok,'parc','marco'],foot:['foot_joue',ok,'route','toma'],nino:['duel_nino',ok,'centre','nino'],saki:['duel_saki',ok,'route','saki'],dario:['duel_dario',ok,'route','dario'],isao:['duel_isao',ok,'academie','isao'],portillon:['raccourci_foret',vrai,'route',-79,-20],clairiere:['secret_clairiere',vrai,'parc',-177,-157]};

 // ── Devinettes. bonne : 0 pour la réponse a, 1 pour b… La question, les réponses et les réactions sont dans locales/ (story.dv_…).
 const DEVINETTES={trou:{bonne:1,gain:{sac:['sandwich']}},trente:{bonne:2,gain:{xp:12,jetons:3}},barrette:{bonne:2,gain:{xp:12,jetons:2}},prenom:{bonne:0,gain:{pin:'prenom'}},serviette:{bonne:2,gain:{sac:['serviette']}},touches:{bonne:1,gain:{sac:['isotonique']}},lea:{bonne:2,gain:{sac:['pomme']}},carte:{bonne:1,gain:{sac:['onigiri']}},cavalier:{bonne:2,gain:{xp:12,jetons:3}},deuxieme:{bonne:1,gain:{sac:['barre']}},timbre:{bonne:1,gain:{xp:12,jetons:3}},escalier:{bonne:1,gain:{sac:['onigiri']}},quartiers:{bonne:2,gain:{xp:12,jetons:3}},nageuse:{bonne:2,gain:{sac:['onigiri']}},golf:{bonne:1,gain:{sac:['barre']}}};
 const resolues=p=>Object.keys(DEVINETTES).filter(k=>p.drapeaux['dv_'+k]===2).length,croise=p=>ZONES.filter(z=>p.drapeaux['ou_joggeur_'+z]).length;

 // ── Journal : en cours, puis connues, puis faites. Rien de ce que le joueur n'a pas encore appris n'y figure.
 const etat=(p,id)=>{const f=p.drapeaux,a=ANCIENNES[id];if(a)return f[a[0]]?(a[1](f[a[0]])?'faite':'cours'):null;if(id==='observer')return !Partie.apres(p,'coach')?null:Partie.observes(p)>7?'faite':'cours';const v=f['q_'+id]||0;return v===99?'faite':v>0?'cours':v<0?'connue':null};
 const pas=(p,id)=>{const q=QUETES[id],v=p.drapeaux['q_'+id];return !q?1:v<0?0:v===99?0:max(v,q.pas?.(p)||0)};
 const journal=p=>{const l=[...Object.keys(ANCIENNES),'observer',...Object.keys(QUETES)].map(id=>({id,etat:etat(p,id)})).filter(q=>q.etat);return ['cours','connue','faite'].flatMap(e=>l.filter(q=>q.etat===e))};
 // Ce que quelqu'un a à proposer : une quête jamais acceptée, ou une rencontre que le journal ne connaît pas encore.
 const offre=(p,qui)=>Object.keys(QUETES).find(id=>QUETES[id].qui===qui&&(!QUETES[id].apres||p.drapeaux['q_'+QUETES[id].apres]===99)&&!((p.drapeaux['q_'+id]||0)>0))||Object.keys(ANCIENNES).find(id=>ANCIENNES[id][3]===qui&&!etat(p,id));
 const vivants=(zone,p)=>population.accueillir(zone,habitants.dans(zone,p),p);
 // Où aller maintenant : la personne elle-même, là où elle se trouve en plein jour si elle est rentrée chez elle.
 const cherche=(p,zone,x,z)=>{if(typeof x==='number')return {zone,x,z};for(const q of [p,{...p,etape:'libre',heure:'matin'}]){const h=vivants(zone,q).find(h=>h.id===x);if(h)return {zone,x:h.x,z:h.z,qui:h.nom||h.id}}return null};
 const lieu=(p,id)=>{const a=ANCIENNES[id];if(a)return cherche(p,...a.slice(2,5));const q=QUETES[id];if(!q)return null;const o=q.ou[pas(p,id)];return cherche(p,...((typeof o==='function'?o(p)||q.ou[0]:o)||q.ou[0]))};
 // L'étoile de la carte : relue seulement quand quelque chose a changé.
 let garde=null;const cible=p=>{const id=p.suivie;if(!id||!['cours','connue'].includes(etat(p,id)))return null;const k=[id,pas(p,id),p.etape,p.heure,p.drapeaux.socks,p.drapeaux.idees,p.drapeaux.temoins,Object.keys(p.drapeaux).length].join();if(garde?.k!==k)garde={k,v:lieu(p,id)};return garde.v};
 const gain=id=>QUETES[id]?.gain;

 // ── Les moments écrits pour une seule quête. Chacun rend 'encore' tant qu'il n'est pas allé au bout.
 const dis=(...l)=>h=>jouer(h,l),oui=function*(k,h,...rep){return (yield* R.choix({mot:k,de:h},...(rep.length?rep:['jouer_oui','jouer_non'])))===0};
 const total=(n,l)=>flag(n,compte(P(),l));
 // Trois chaussettes, trois idées, trois témoins : on compte ceux qu'on a vus.
 const sock=k=>function*(){flag('sock_'+k,true);total('socks',['sock_gaspard','sock_dormeur','sock_chats'])};
 const idee=k=>function*(){flag('idee_'+k,true);total('idees',['idee_glacier','idee_surfeur','idee_noa'])};
 const temoin=k=>function*(){flag('temoin_'+k,true);total('temoins',['temoin_van','temoin_soeur','temoin_frere'])};
 const indice=k=>function*(){flag('indice_'+k,true);if(flag('indice_pia')&&flag('indice_nour'))flag('q_prodige',2)};
 const piste=k=>function*(){flag('vu_'+k,true);if(flag('vu_gardien')&&flag('vu_cleo')){flag('q_disparue',2);R.neuf=true}};
 // Deux personnes à voir dans l'ordre qu'on veut : quand c'est fait, la quête avance.
 const deux=(id,a,b)=>k=>function*(){flag(k,true);if(flag(a)&&flag(b))flag('q_'+id,2);R.neuf=true},salle=deux('salle','salle_stade','salle_prof'),cinq=deux('cinquieme','cinq_lila','cinq_loic'),une=deux('une','une_axel','une_ludivine');
 const pin=id=>function*(){yield* sac.recevoir(id)};

 // Livraison : le temps ne compte que quand on marche, et rien ne l'affiche. Une minute, trois adresses.
 const COLIS=['colis_rosa','colis_bo','colis_boulanger'],MINUTE=60;
 const express=chrono=>function*(){for(const k of COLIS)flag(k,1);if(chrono)flag('chrono',max(1,P().temps))};
 const colis=k=>function*(){flag('colis_'+k,2);if(COLIS.every(c=>flag(c)===2)){if(flag('chrono')>0)flag('chrono_fin',max(1,round((P().temps-flag('chrono'))/60)));else flag('q_express',2)}yield* R.wait(10);return 'encore'};
 const expressReste=()=>function*(h){yield* jouer(h,['express_reste montre inquiet']);return 'encore'};
 const expressChrono=()=>function*(h){
  if(COLIS.some(c=>flag(c)===1)){yield* jouer(h,['express_reste montre inquiet']);return 'encore'}
  const n=flag('chrono_fin');if(n){flag('chrono',0);flag('chrono_fin',0);const bien=n<=MINUTE;yield* R.say(h.id,bien?'express_gagne':'express_perd',{geste:bien?'enthousiaste':'rit',humeur:bien?'surprise':'content',mots:{n}});if(!bien)return 'encore';yield* sac.recevoir('express');return}
  if(!(yield* oui('express_encore',h))){yield* jouer(h,['express_non hausse content']);return 'encore'}
  yield* jouer(h,['express_go enthousiaste decide']);yield* express(true)();return 'encore'};

 // Un duel ou un match amical dans une quête : perdu, on recommence quand on veut.
 const duel=function*(h,o){return yield* combat.duel({qui:h.id,look:h.look,nom:'story.nom_'+(h.nom||h.id),vies:2,jetons:0,...o})};
 const STYLES={bram:[3,.7,'cour'],sol:[6,.85,'ring'],iris:[4,.95,'roda']};
 const champion=k=>function*(h){
  yield* jouer(h,[k+'_avant garde decide']);if(yield* R.choix('duel_oui','duel_non'))return 'encore';const [style,niveau,arene]=STYLES[k],r=yield* duel(h,{style,niveau,arene,xp:30});if(r.abandon)return 'encore';
  yield* jouer(h,[k+(r.gagne?'_gagne rit content':'_perd explique content')]);if(!r.gagne)return 'encore';flag('champ_'+k,true);if(['bram','sol','iris'].every(q=>flag('champ_'+q)))flag('q_champion',2)};
 const tanakaFinale=()=>function*(h){
  yield* jouer(h,['tanaka_1 assis_parle joie','tanaka_2 assis_parle malin']);if(yield* R.choix('tanaka_go','tanaka_attend')){yield* jouer(h,['tanaka_plus_tard assis_parle content']);return 'encore'}
  const siege=h.siege;h.siege=null;h.geste='attente';const r=yield* duel(h,{style:5,niveau:1.2,arene:'parc',xp:40});h.siege=siege;h.geste=siege||'attente';if(r.abandon)return 'encore';
  yield* jouer(h,[r.gagne?'tanaka_gagne assis_parle rire':'tanaka_perd assis_parle content']);if(!r.gagne)return 'encore';yield* jouer(h,['tanaka_fin assis_parle doux']);yield* conclut('champion')()};
 // Goro : se battre ou écouter, les deux finissent par des excuses.
 const goro=()=>function*(h){
  yield* jouer(h,['goro_1 dos plisse']);const i=yield* R.choix('goro_a','goro_b','goro_c');if(i===2)return 'encore';
  if(i===0){yield* jouer(h,['goro_duel poings decide']);const r=yield* duel(h,{style:3,niveau:.6,arene:'cour',xp:30});if(r.abandon)return 'encore';yield* jouer(h,[r.gagne?'goro_gagne nuque fatigue':'goro_perd recule surprise'])}else yield* jouer(h,['goro_2 recule surprise']);
  yield* jouer(h,['goro_3 dos triste','goro_4 montre inquiet','goro_5 nuque inquiet']);flag('q_pousse',2)};
 const volley=function*(h,xp){return yield* duel(h,{style:7,niveau:.55,arene:'volley',minutes:4,regles:{sport:true,target:3,two:0,size:2},xp})};
 const takumiMatch=()=>function*(h){
  if(!(yield* oui('takumi_pret',h))){yield* jouer(h,['takumi_non assis_parle calme']);return 'encore'}
  const r=yield* volley(h,0);if(r.abandon)return 'encore';if(!r.gagne){yield* jouer(h,['takumi_perd joie surprise']);return 'encore'}
  yield* jouer(h,['takumi_gagne_1 essouffle joie','takumi_gagne_2 donne doux']);yield* conclut('banc')()};
 const takumiEncore=()=>function*(h){if(yield* oui('takumi_pret',h)){const r=yield* volley(h,14);if(!r.abandon)yield* jouer(h,[r.gagne?'takumi_gagne_1 essouffle joie':'takumi_perd joie surprise'])}else yield* jouer(h,['takumi_non hausse calme'])};
 // L'échange : on dit ce qu'on donne et ce qu'on reçoit, et l'on peut garder le sien.
 const echange=()=>function*(h){
  if(!(yield* oui('echange_question',h,'echange_oui','echange_non'))){yield* jouer(h,['echange_garde hausse content']);return 'encore'}
  const p=P();Regles.retirer(p,'legers');delete p.pins.legers;sac.accrocher(R.hero);yield* jouer(h,['echange_fait joie joie']);yield* conclut('collection')()};
 const zedVerite=()=>function*(h){
  yield* jouer(h,['zed_1 nuque inquiet']);const i=yield* R.choix('zed_a','zed_b');yield* jouer(h,i?['zed_rb recule surprise']:['zed_ra hausse triste']);yield* jouer(h,['zed_2 timide triste','zed_3 donne doux']);yield* conclut('prodige')()};
 const inesArticle=()=>function*(h){
  yield* jouer(h,['ines_1 pense inquiet','ines_2 explique peur']);const i=yield* R.choix('ines_a','ines_b');yield* jouer(h,[i?'ines_rb explique malin':'ines_ra explique decide','ines_3 donne content']);yield* conclut('journal')()};
 const polaMur=()=>function*(h){yield* jouer(h,['pola_mur_1 pense plisse','pola_mur_2 montre calme']);flag('q_mur',2)};
 const perduRoute=()=>function*(h){
  yield* R.say(null,'perdu_question');const i=yield* R.choix('perdu_a','perdu_b','perdu_c');yield* jouer(h,[['perdu_ra enthousiaste surprise','perdu_rb tablette content','perdu_rc recule surprise'][i]]);if(i===1)return 'encore';yield* jouer(h,['perdu_fin salut joie']);flag('q_perdu',2)};
 const perduFin=()=>conclut('perdu');
 // Emi rentre : le chemin se fait dans le noir, et l'on arrive devant chez elle, à côté de sa mère.
 const emiRentre=()=>function*(){
  yield* R.fade(1,30);flag('q_disparue',3);const m=vivants('scolaire',P()).find(h=>h.id==='satomi');R.peupler();if(m)R.place('hero',m.x,m.z+1.7,Math.PI/2);R.hero.trace=[[R.hero.x,R.hero.z]];for(const a of R.suite)Object.assign(a,{x:R.hero.x,z:R.hero.z,at:null});R.rendre();monde.shot=null;monde.suivre(R.L,R.hero,true);yield* R.wait(30);yield* R.fade(0,30)};

 // ── Les quatre familles. Quelqu'un rejoint quelqu'un : un fondu, et ils sont là. Les amis se rangent derrière le héros.
 const rejoint=function*(l,cam){yield* R.fade(1,16);for(const [id,x,z,dir] of l)R.place(id,x,z,dir);
  const {x,z,dir}=R.hero,c=Math.cos(dir),s=Math.sin(dir);R.hero.trace=[[x,z]];R.suite.forEach((a,i)=>{const k=i%2?1:-1;R.place(a.id,x-c*.6+s*k*1.1,z+s*.6+c*k*1.1,dir);a.at=null});if(cam)R.cut(...cam);yield* R.fade(0,16)};
 // Deux personnes qui se parlent : g à gauche, d à droite, le héros et ses amis derrière, qui regardent. La caméra reste devant et va de l'un à l'autre.
 const LARGE=(x,y,z)=>[[x-.95,y+1.95,z+5.8],[x-.95,y+1.4,z],36];
 const reunis=(g,d,{x,y,z})=>rejoint([[d,x,z,O],[g,x-1.9,z,E],['hero',x-.95,z-2,S]],LARGE(x,y,z));
 const enFace=function*(g,d,l){const {x,y,z}=R.who(d);for(const [i,s] of l.entries()){const [t,geste,humeur]=s.split(' '),[qui,k]=t.split('>'),e=qui===g?-1:1,X=x-.95+e*.95;
  R.cut(...i%4?[[X-e*1.4,y+1.8,z+3.4],[X-e*.3,y+1.6,z],34]:LARGE(x,y,z));yield* R.say(qui,k,{geste,humeur,a:qui===g?d:g,cam:false})}};
 // Un délégué : quelques passes amicales, puis l'écusson quand la famille le connaît bien.
 const DELEGUES={voie:[5,.9,'cour'],ring:[6,.9,'ring'],stade:[0,.85,'cour'],atelier:[9,.85,'cour']};
 const defiDelegue=f=>function*(h){
  yield* jouer(h,['v_del_'+f+'_4 explique content']);if(yield* R.choix('duel_oui','duel_non'))return 'encore';
  const [style,niveau,arene]=DELEGUES[f],r=yield* duel(h,{style,niveau,arene,xp:30});if(r.abandon)return 'encore';yield* jouer(h,['v_del_'+f+(r.gagne?'_5 rit joie':'_6 enthousiaste content')]);familles.estimer(P(),f)};
 // Swann et Cassius : on convainc avec des mots ou sur le ring, et la barre s'élève.
 const barre=()=>function*(h){
  yield* jouer(h,['couture_1 hausse rire','dylan>couture_2 rit rire']);if(yield* R.choix('couture_a','couture_b')){
   yield* jouer(h,['couture_3 poings joie']);const r=yield* duel(h,{style:6,niveau:.8,arene:'ring',xp:30});if(r.abandon)return 'encore';yield* jouer(h,[r.gagne?'couture_gagne rit content':'couture_perd explique content'])}else yield* jouer(h,['couture_4 hausse content']);
  const s=R.who('swann'),{x,z}=s;s.barre=1;yield* rejoint([['swann',x,z,E],['cassius',x+4.4,z+1.2,O],['dylan',x+4.8,z-1,O],['hero',x-1.6,z+1.2,-.2]],[[x+1.6,2.1,z+7],[x+2.2,1.5,z],42]);
  // La barre tient toute la largeur : la caméra reste où on l'a posée.
  const large=[[x+1.6,2.1,z+7],[x+2.2,1.5,z],42],lui=[[x+1.5,1.7,z+2.9],[x+.1,1.12,z],32],eux=[[x+2.7,1.85,z+4.6],[x+4.3,1.5,z-.1],34],dit=(id,k,geste,humeur,plan)=>{if(plan)R.cut(...plan);return R.say(id,'couture_'+k,{geste,humeur,a:id==='swann'?'cassius':'swann',cam:false})};
  yield* dit('swann',5,'montre','content');R.joue('swann','ouvre','decide');sound('hist',0,.8,'spark');s.barre=2;R.glide([x+.4,1.7,z+6.2],[x+2.2,1.9,z],40,130);yield* R.wait(60);R.joue('dylan','recule','surprise');R.joue('cassius','recule','surprise');yield* R.wait(80);
  yield* dit('dylan',6,'recule','surprise',eux);R.place('cassius',x+3.3,z+.2,O);R.joue('cassius','tire','effort');R.cut(...large);sound('hist',0,.5,'elan');yield* R.wait(70);yield* dit('cassius',7,'tire','effort');yield* dit('swann',8,'explique','malin',lui);yield* dit('dylan',9,'nuque','triste',eux);
  s.barre=1;R.joue('cassius','pense','plisse');R.cut(...large);yield* R.wait(50);yield* dit('cassius',10,'pense','calme',eux);yield* dit('swann',11,'attente','surprise',lui);yield* dit('cassius',12,'nuque','inquiet',eux);yield* dit('dylan',13,'recule','surprise');s.barre=0;yield* jouer(R.who('swann'),['couture_14 donne joie']);yield* conclut('couture')()};
 // Le peignoir : ce que Cassius n'arrive pas à dire, son père le voit dans les points.
 const peignoir=()=>function*(h){
  yield* reunis('marceau','cassius',h);
  yield* enFace('marceau','cassius',['cassius>pere_3 donne inquiet','marceau>pere_4 recoit surprise','marceau>pere_5 pense calme','cassius>pere_6 recule surprise','marceau>pere_7 parle doux','cassius>pere_8 timide inquiet']);
  if(yield* R.choix('pere_b','pere_a')){R.joue('marceau','endosse','calme');yield* R.wait(70);yield* enFace('marceau','cassius',['marceau>pere_rb1 hanches surprise','cassius>pere_rb2 nuque inquiet'])}else yield* enFace('marceau','cassius',['marceau>pere_ra1 ecoute surprise','cassius>pere_ra2 nuque inquiet']);
  yield* enFace('marceau','cassius',['marceau>pere_9 tend doux']);yield* jouer(h,['pere_10 enthousiaste joie']);yield* conclut('pere')()};
 // La salle : deux clubs à l'étroit, et un planning que personne n'avait regardé.
 const partage=()=>function*(h){
  yield* jouer(h,['salle_5 ecoute surprise']);const i=yield* R.choix('salle_a','salle_b');yield* jouer(h,[i?'salle_rb enthousiaste joie':'salle_ra rit joie']);
  yield* reunis('del_stade','del_atelier',h);
  yield* enFace('del_stade','del_atelier',['del_stade>salle_6 parle content','del_atelier>salle_7 rit malin','del_stade>salle_8 rit rire']);yield* jouer(h,['salle_9 donne joie']);yield* conclut('salle')()};
 // Les deux grands-pères, enfin face à face, comme tous les matins.
 const grandsperes=()=>function*(h){
  yield* jouer(h,['gp_5 recule surprise','gp_6 parle doux','gp_7 enthousiaste malin']);
  yield* reunis('honore','raymond',h);
  yield* enFace('honore','raymond',['raymond>gp_8 poings decide','honore>gp_9 montre decide','raymond>gp_10 nuque malin','honore>gp_11 explique fier']);const i=yield* R.choix('gp_a','gp_b','gp_c');
  yield* jouer(h,[['gp_ra recule colere'],['honore>gp_rb recule colere'],['gp_rc hausse surprise','honore>gp_rc2 rit rire']][i]);yield* conclut('grandsperes')()};
 // Le règlement du club : à l'article deux, tout le monde a compris.
 const club=()=>function*(h){
  yield* jouer(h,['cinq_1 explique fier','ousmane>cinq_2 pense calme','judith>cinq_3 timide inquiet','cinq_4 pense surprise','ousmane>cinq_5 hausse malin']);const i=yield* R.choix('cinq_a','cinq_b');
  yield* jouer(h,[i?'cinq_rb main_visage rire':'cinq_ra joie joie','cinq_6 enthousiaste joie','judith>cinq_7 parle calme','ousmane>cinq_8 explique content']);yield* conclut('cinquieme')()};
 const laUne=()=>function*(h){yield* jouer(h,['une_ines_1 enthousiaste joie','une_ines_2 donne content']);const i=yield* R.choix('une_a','une_b');flag('une_titre',i+1);yield* jouer(h,[i?'une_rb enthousiaste rire':'une_ra tablette fier']);flag('q_une',3);R.neuf=true};
 const unePremiere=()=>function*(h){yield* jouer(h,['une_1 recule surprise',flag('une_titre')===2?'une_2b rit joie':'une_2a main_visage joie','une_3 rit rire']);yield* conclut('une')()};
 const gagneChats=()=>function*(){yield* gagner({xp:30,jetons:9,sac:['bento']})};
 return {QUETES,ANCIENNES,DEVINETTES,resolues,croise,offre,etat,pas,journal,lieu,cible,gain,
  don,propose,avance,conclut,devine,sock,idee,temoin,indice,piste,pin,express,colis,expressReste,expressChrono,champion,tanakaFinale,goro,takumiMatch,takumiEncore,echange,zedVerite,inesArticle,polaMur,perduRoute,perduFin,emiRentre,gagneChats,
  salle,cinq,une,defiDelegue,barre,peignoir,partage,grandsperes,club,laUne,unePremiere};
})();
