'use strict';
// HISTOIRE, LES COMPAGNONS ET LE RIVAL. Ce que Ren et Mei se disent en marchant, ce qu'ils répondent quand on leur parle, et où se trouve Kaï selon le moment.
// Ajouter un bavardage : une ligne dans BAVARDAGES et ses répliques dans locales/. Les conditions et les répliques s'écrivent comme dans causeries.js.
const compagnons=(()=>{
 const {hypot,PI}=Math,S=-PI/2,E=0,P=()=>recit.P,flag=(k,v)=>recit.flag(k,v);
 // [nom, condition, lieu ou null, …répliques]. Joué une seule fois, dans cet ordre, pendant que le joueur continue de marcher.
 const BAVARDAGES=[
  ['ballon','etape:mei',null,'ren>bav_ballon_1 levite content','ren>bav_ballon_2 hausse rire','ren>bav_ballon_3 nuque calme'],
  ['petitdej','etape:mei',null,'ren>bav_petitdej_1 parle joie','ren>bav_petitdej_2 explique content'],
  ['carnet','etape:kai',null,'ren>bav_carnet_1 parle surprise','mei>bav_carnet_2 parle calme','ren>bav_carnet_3 hausse surprise','mei>bav_carnet_4 parle calme','ren>bav_carnet_5 timide surprise','mei>bav_carnet_6 parle content'],
  ['blouse','etape:kai',null,'ren>bav_blouse_1 pense surprise','mei>bav_blouse_2 parle calme','ren>bav_blouse_3 hausse surprise'],
  ['page','etape:kai',null,'ren>bav_page_1 montre content','mei>bav_page_2 pense calme','ren>bav_page_3 hausse inquiet','mei>bav_page_4 parle content'],
  ['gagne','etape:pont duel_kai=2',null,'ren>bav_gagne_1 joie joie','mei>bav_gagne_2 parle content'],
  ['perdu','etape:pont duel_kai=1',null,'ren>bav_perdu_1 parle content','mei>bav_perdu_2 parle calme','ren>bav_perdu_3 rit rire'],
  ['raccourci','etape:academie',null,'ren>bav_raccourci_1 montre content','mei>bav_raccourci_2 parle calme','ren>bav_raccourci_3 hausse rire'],
  ['mots','etape:pont',null,'ren>bav_mots_1 montre surprise','mei>bav_mots_2 parle calme','ren>bav_mots_3 parle content','mei>bav_mots_4 parle calme','ren>bav_mots_5 joie surprise','mei>bav_mots_6 parle content'],
  ['peur','etape:academie',null,'ren>bav_peur_1 parle inquiet','mei>bav_peur_2 parle calme','ren>bav_peur_3 timide inquiet','mei>bav_peur_4 parle calme','ren>bav_peur_5 hausse surprise','mei>bav_peur_6 timide content'],
  ['reveil','etape:soir kai_demain',null,'ren>bav_reveil_1 poings decide','mei>bav_reveil_2 parle calme','ren>bav_reveil_3 parle joie','mei>bav_reveil_4 parle calme','ren>bav_reveil_5 rit rire'],
  ['maison','etape:libre','residentiel','ren>bav_maison_1 parle content','mei>bav_maison_2 parle calme'],
  ['marche','etape:libre','centre','ren>bav_marche_1 parle joie','mei>bav_marche_2 parle calme','ren>bav_marche_3 hausse content'],
  ['mer','etape:libre','plage','mei>bav_mer_1 pense doux','ren>bav_mer_2 parle content','mei>bav_mer_3 parle calme','ren>bav_mer_4 parle content'],
  ['foret','etape:libre','route','ren>bav_foret_1 montre calme','mei>bav_foret_2 parle surprise','ren>bav_foret_3 nuque content'],
  ['observe','etape:libre','parc','mei>bav_observe_1 parle doux','ren>bav_observe_2 montre surprise','mei>bav_observe_3 parle calme','ren>bav_observe_4 hausse surprise','mei>bav_observe_5 parle content'],
  ['pont','etape:libre','scolaire','ren>bav_pont_1 montre content','mei>bav_pont_2 parle calme','ren>bav_pont_3 montre surprise'],
  ['vitre','etape:libre','academie','ren>bav_vitre_1 montre inquiet','mei>bav_vitre_2 parle calme','ren>bav_vitre_3 nuque rire'],
  ['omelette','etape:libre toit_ensemble',null,'ren>bav_omelette_1 joie joie','mei>bav_omelette_2 parle calme','ren>bav_omelette_3 parle surprise','mei>bav_omelette_4 parle doux'],
  ['amis','etape:libre',null,'ren>bav_amis_1 pense calme','mei>bav_amis_2 parle calme','ren>bav_amis_3 parle content','mei>bav_amis_4 parle content']
 ];
 // Quand le joueur leur parle : à tour de rôle, selon le moment.
 const R1='avec_ren_',M1='avec_mei_',PROPOS={
  ren:{route:[[R1+'route enthousiaste content'],[R1+'route_2 parle content',R1+'route_2b nuque rire'],[R1+'route_3 rit rire']],soir:[[R1+'soir enthousiaste content'],[R1+'soir_2 rit fatigue']],alarme:[[R1+'alarme poings inquiet']],
   libre:[[R1+'libre enthousiaste content'],[R1+'libre_2 timide inquiet','mei>'+R1+'libre_2b parle calme',R1+'libre_2c joie joie'],[R1+'libre_3 parle joie']]},
  mei:{route:[[M1+'route pense content'],[M1+'route_2 parle calme',M1+'route_2b timide doux'],[M1+'route_3 parle calme',M1+'route_3b parle content']],soir:[[M1+'soir pense content'],[M1+'soir_2 parle content']],alarme:[[M1+'alarme montre inquiet']],
   libre:[[M1+'libre pense content'],[M1+'libre_2 parle doux','ren>'+M1+'libre_2b hausse surprise',M1+'libre_2c parle content'],[M1+'libre_3 pense calme',M1+'libre_3b parle content']]}};
 const moment=e=>['soir','alarme','libre'].includes(e)?e:'route';
 const parler=id=>function*(h){const m=moment(P().etape),l=PROPOS[id][m],k='propos_'+id+'_'+m,n=flag(k)||0;flag(k,n+1);yield* causeries.jouer(h,l[n%l.length])};

 // ── Le bavardage en cours. b : la ligne de BAVARDAGES ; i : la réplique ; n : son âge en pas de 1/60 s.
 const PAUSE=480,PAUSE_LIBRE=2100,REPRISE=100,PRES=8;let C=null,repos=REPRISE;
 const lire=s=>{const [,id,k,geste,humeur]=/^(\w+)>(\w+) (\w+) (\w+)$/.exec(s);return {id,k,geste,humeur}};
 const convient=([,si,lieu,...l])=>(!lieu||recit.L.id===lieu)&&causeries.vrai(si,'')&&l.every(s=>recit.suite.includes(recit.who(lire(s).id)));
 const duree=mot=>70+3.1*mot.length;
 const calmer=()=>{for(const h of recit.suite){h.lx=h.lz=null;h.geste='attente';h.humeur='calme'}};
 function dire(H){
  const s=lire(C.b[3+C.i]),h=recit.who(s.id),autre=recit.suite.find(q=>q!==h)||H;
  if(!C.n){C.nom=recit.txt('nom_'+s.id);C.mot=recit.txt(s.k);C.col=h.coul;recit.log.push([C.nom,C.mot]);if(recit.log.length>60)recit.log.shift();calmer();h.geste=s.geste;h.humeur=s.humeur}
  recit.regarde(h.id,autre);if(autre!==H)recit.regarde(autre.id,h);if(h.moved<.01&&autre!==H)h.face(autre.x,autre.z);
  if(++C.n<C.mot.length*1.6){h.parle=6;if(C.n%6===1)sound('syllabe',0,h.timbre)}
  if(C.n<duree(C.mot))return;
  C.n=0;if(++C.i<C.b.length-3)return;flag('bav_'+C.b[0],true);C=null;calmer();repos=P().etape==='libre'?PAUSE_LIBRE:PAUSE;
 }
 // À chaque pas du joueur. Une scène, une poursuite ou un compagnon distancé suspendent la conversation ; elle reprend à la même réplique.
 function pas(H){
  if(repos>0){repos--;return}
  if(!recit.suite.length||bagarreurs.chasse||recit.suite.some(h=>hypot(h.x-H.x,h.z-H.z)>PRES))return;
  if(C&&!convient(C.b))C=null;
  if(!C){if(guidage.annonce||guidage.cours)return;const b=BAVARDAGES.find(b=>!flag('bav_'+b[0])&&convient(b));if(!b){repos=60;return}C={b,i:0,n:0}}
  dire(H);
 }
 // Une phrase dite tout de suite, une seule fois, si personne ne parle.
 const dis=b=>{if(C||flag('bav_'+b[0])||guidage.annonce||!convient(b))return false;C={b,i:0,n:0};return true};
 const lache=()=>{if(C){C.n=0;calmer()}repos=REPRISE};
 const quitter=()=>{C=null;repos=REPRISE};
 // Petit, sur un voile léger, le nom dans la couleur de celui qui parle : rien n'arrête le joueur.
 function draw(){
  if(!C||!C.n||recit.scene||recit.over)return;const L=recit.lignes([...C.mot],860,25),k=Math.min(1,C.n/10,(duree(C.mot)-C.n)/10);recit.police(25);
  const w=Math.max(...L.map(l=>c.measureText(l).width)),nw=c.measureText(C.nom).width+18,x=800-(w+nw)/2,h=16+16*L.length,y=792-h;
  c.save();c.globalAlpha=Math.max(0,k);poly([x-20,y-h,x+w+nw+30,y-h,x+w+nw+20,y+h,x-30,y+h],'rgba(16,11,30,.5)');menus.mot(C.nom,x,y-16*(L.length-1)+1,25,C.col);L.forEach((l,i)=>menus.mot(l,x+nw,y-16*(L.length-1)+32*i+1,25));c.restore();
 }

 // ── Kaï. Où il est, selon l'étape et l'heure : [lieu, x, z, direction, geste]. Le matin il est dans la cour, comme il l'a dit ; le soir, sur son pont.
 const AUBE=['residentiel',-70,76,E,'katas'],COUR=['academie',-44,92,S,'katas'],BANC=['toit',-3.4,6.72,S,'assis'],PONT=['scolaire',1.8,-57.4,S,'bras_croises'];
 const ou=p=>({labo:AUBE,choix:AUBE,tuto:AUBE,coach:COUR,journee:BANC,libre:p.heure==='matin'?COUR:PONT})[p.etape];
 // Un vrai adversaire se rejoue. Il tient les comptes, duel du pont compris ; seule la première victoire rapporte beaucoup.
 const score=()=>({a:(flag('revanche_g')||0)+(flag('duel_kai')===2?1:0),b:(flag('revanche_p')||0)+(flag('duel_kai')===1?1:0)});
 function* revanche(h){
  const K=h.id;if(yield* recit.choix({mot:'rev_offre',de:h},'rev_oui','rev_non')){yield* recit.say(K,'rev_attend',{geste:'bras_croises',humeur:'calme'});return}
  recit.joue(K,'garde','decide');recit.joue('hero','garde','decide');recit.shoot(h,recit.hero,'epaule');yield* recit.wait(30);
  const p=P(),g=flag('revanche_g')||0,r=yield* combat.duel({qui:K,look:h.look,nom:'story.nom_kai',style:5,arene:recit.L.id==='academie'?'cour':'riviere',niveau:1.7+.06*p.niveau,vies:2,xp:g?25:80,jetons:g?1:4});if(r.abandon)return;
  const f=r.gagne?'revanche_g':'revanche_p',n=(flag(f)||0)+1;flag(f,n);Partie.lier(p,K,3);
  yield* recit.say(K,(r.gagne?'rev_g':'rev_p')+(n%2?1:2),{geste:r.gagne?'essouffle':'incline',humeur:r.gagne?'content':'decide'});yield* recit.say(K,'rev_compte',{geste:'bras_croises',humeur:'calme',mots:score()});
 }
 return {BAVARDAGES,PROPOS,parler,ou,revanche,score,lire,dis,pas,lache,quitter,draw,get enCours(){return C}};
})();
