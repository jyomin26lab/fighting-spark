'use strict';
// HISTOIRE, APPRENDRE CHEZ LES COACHS. Revenir voir un coach : lui demander un geste, relever son défi (defis.js) ou se mesurer à lui.
// La première fois, il veut savoir quel est le Spark du joueur, trouve ce que les deux ont en commun, puis pose sa question. Il dit oui ou non selon son caractère ; un non se discute au Spark Roll ou se gagne à son défi.
// Un geste à la fois, un par jour et par coach ; l'affinité ouvre les suivants (Partie.AFFINITE), l'Ultime ferme la marche. À chaque leçon, quelqu'un regarde.
// Drapeaux : geste_<i>_<n> appris, gestej_<i> jour du dernier, accepte_<i>, defi_ok_<i>, eux_vus combien de fois on a été vu.
const apprentissage=o=>{
 const R=recit,{un,COACHS}=distribution,{wait,cut,glide,say,choix,joue,tourne,regarde}=R,{flag,H,P,scene,finScene}=o,{sin,cos,hypot,PI}=Math;
 const ARENES=['basket','dojo','foot','cour','roda','cour','ring','piscine','cour','cour','cour'],TENUES=['haut_11','palette_12','palette_13','haut_12','palette_14','palette_15','palette_16','accessoire_10','accessoire_9','palette_18','palette_21'];
 // Leur façon de se tenir : quand ils demandent, quand ils acceptent, quand ils refusent.
 const TONS=[['levite joie','enthousiaste joie'],['ecoute calme','incline doux','incline calme'],['jongle joie','enthousiaste rire','nuque triste'],['dos calme','montre content','dos ferme'],['danse joie','enthousiaste joie'],['ecoute plisse','incline calme','pense ferme'],['pense calme','incline doux','pense triste'],['hanches malin','rit joie','hausse plisse'],['swing content','enthousiaste joie','hausse calme'],['montre plisse','incline content','recule ferme'],['montre_haut joie','enthousiaste rire','hausse plisse']];
 // La bonne réponse à sa question : 0 ou 1. Naël et Yara disent toujours oui ; Malo et Lin ne croient que ce qu'ils voient.
 const PLAIT=['tout',0,1,null,'tout',null,1,0,1,0,1];
 // Trois façons de le convaincre, de la plus juste à la plus maladroite.
 const ROLL=[null,[['agilite',11],['intuition',12],['creativite',16]],[['vitesse',13],['creativite',10],['charisme',16]],[['puissance',13],['agilite',12],['charisme',17]],null,[['agilite',13],['intuition',11],['charisme',16]],[['intuition',11],['charisme',13],['puissance',17]],[['charisme',12],['agilite',13],['intuition',11]],[['creativite',11],['spark',13],['charisme',17]],[['intuition',14],['creativite',11],['charisme',16]],[['creativite',11],['agilite',13],['charisme',17]]];
 const EUX=['visiteur','null1','ohm','null2','visiteur','null1','ohm','null2'];
 const coup=(i,n)=>tr(books[i][Partie.GESTES[n]].name),dire=(i,k,ton,q)=>{const [geste,humeur]=ton.split(' ');return say(COACHS[i],'app_'+COACHS[i]+'_'+k,{geste,humeur,...q})};
 const attendre=i=>say(COACHS[i],'coach_plus_tard',{geste:'hausse',humeur:'content'});
 // Le relais de Naël répond à son ballon : sans le ballon, il ne fait rien.
 const reste=i=>[0,1,2,3].filter(n=>!Partie.sait(P(),i,n)&&(i||n!==3||Partie.sait(P(),0,0)));
 // Il l'a déjà vu à l'œuvre : son défi réussi, ou un vrai duel gagné du temps où il était son coach.
 const prouve=i=>flag('defi_ok_'+i)||P().garde[TENUES[i]]||flag('mission_coach')&&flag('coach')===i+1;

 function* duel(i,mission){
  const p=P(),id=COACHS[i],c=TENUES[i],deja=!!p.garde[c];
  const r=yield* combat.duel({qui:id,nom:null,style:i,arene:ARENES[i],niveau:1.15,vies:2,...mission,xp:deja?20:70,jetons:deja?0:4,maitrise:[i,deja?6:20],garde:deja?[]:[c],objets:deja?[]:[c.startsWith('haut')?'gain_tenue':c.startsWith('pal')?'gain_couleurs':'gain_accessoire']});
  if(r.abandon){yield* attendre(i);return r}
  Partie.lier(p,id,r.gagne?12:7);if(!deja&&(r.gagne||p.relations[id]>=24))p.garde[c]=true;if(r.gagne)Partie.nouer(p,id,Math.min(3,Partie.lien(p,id)+1));return r;
 }
 // Rend vrai si le défi est réussi : il n'y a pas d'échec, on recommence ou on s'arrête.
 function* defi(i){
  const id=COACHS[i];yield* say(id,'defi_'+id,{geste:'garde',humeur:'decide'});const r=yield* duel(i,{mission:id});if(r.abandon)return false;
  if(!flag('defi_ok_'+i)){flag('defi_ok_'+i,true);yield* say(id,'defi_'+id+'_ok',{geste:'incline',humeur:'content',plan:'gros'})}else yield* say(id,'coach_'+id+'_fin',{geste:'salut',humeur:'content'});return true;
 }
 // Les deux de profil, vus du côté dégagé.
 function deux(i,f=36){const h=H(),c=R.who(COACHS[i]),d=hypot(h.x-c.x,h.z-c.z)||1,mx=(h.x+c.x)/2,mz=(h.z+c.z)/2,u=(h.x-c.x)/d,w=(h.z-c.z)/d,r=4.8+2.4*(c.K||c.size||1),vue=s=>[[mx,mz],[h.x,h.z],[c.x,c.z]].filter(q=>vie.libre(R.L,...q,mx-w*r*s,mz+u*r*s)).length,s=vue(1)>=vue(-1)?1:-1;cut([mx-w*r*s,h.y+2,mz+u*r*s],[mx,h.y+1.35,mz],f)}
 // Ren et Fiona sortent du champ pendant que le joueur et le coach travaillent.
 const seul=v=>{for(const g of R.suite)g.visible=!v};
 // « Mais c'est quoi, ton Spark ? » Le joueur ne le dit pas : il le montre.
 function* montrer(){
  const h=H(),s=P().style,de=(r,a)=>[h.x+r*cos(h.dir+a),h.y+1.7,h.z-r*sin(h.dir+a)],a=vie.libre(R.L,h.x,h.z,...de(5,1).filter((_,k)=>k!==1))?1:-1;h.teinte=cine.nues[s];seul(true);cut(de(5,a),[h.x,h.y+1.3,h.z],36);glide(de(4.2,a*1.25),[h.x,h.y+1.35,h.z],35,90);
  joue('hero','garde','decide');sound('hist',0,.8,'spark');o.fx(o.voie().lueur(h,s));for(let n=0;n<76&&!R.skip;n++){h.eclat=.5*sin(n/76*PI);yield}h.eclat=0;o.fx(null);joue('hero','attente','content');seul(false);
 }
 // La rencontre des deux Sparks. Rend vrai s'il accepte d'enseigner.
 function* rencontre(i,n){
  const id=COACHS[i],T=TONS[i];yield* dire(i,'q',T[0],{mots:{move:coup(i,n)}});yield* montrer();yield* dire(i,'l'+P().style,'pense surprise');yield* dire(i,'p','explique calme');
  const k=yield* choix('app_'+id+'_a','app_'+id+'_b');joue('hero',k?'hausse':'montre','content');
  if(PLAIT[i]==='tout'||PLAIT[i]===k)yield* dire(i,'oui',T[1]);
  else if(prouve(i))yield* dire(i,'rg',T[1]);
  else{yield* dire(i,'non',T[2]);if(!(yield* insister(i)))return false}
  flag('accepte_'+i,true);Partie.lier(P(),id,3);return true;
 }
 // Un non n'est jamais la fin : un seul jet de dé, et son défi tant qu'on veut.
 function* insister(i){
  const id=COACHS[i],ev={id:'app_'+id,choix:ROLL[i].map(([stat,diff],n)=>({cle:'abc'[n],stat,diff})),effets:(p,r)=>Partie.lier(p,id,r.gagne?5:1)};
  for(;;){
   const L=[...(De.issue(P(),ev)?[]:['app_insister']),'app_defi','app_plus_tard'],k=L[yield* choix(...L)];
   if(k==='app_plus_tard'){yield* attendre(i);return false}
   if(k==='app_defi'){if(!(yield* defi(i)))return false}
   else{const h=H(),r=yield* sparkroll.jouer(ev,{x:h.x,z:h.z,angle:h.dir});deux(i);if(!r.gagne){yield* dire(i,'rr',TONS[i][2]);continue}}
   yield* dire(i,'rg',TONS[i][1]);return true;
  }
 }
 // Quelqu'un regarde, de loin. L'endroit dégagé le plus long derrière le joueur, la caméra dans le dos de celui qui note.
 function guet(h,c){
  const x=(h.x+c.x)/2,z=(h.z+c.z)/2;let m=null;
  for(let k=0;k<24;k++){const a=k*PI/12;let d=0;while(d<12&&vie.libre(R.L,x,z,x+(d+1)*cos(a),z+(d+1)*sin(a)))d++;if(!m||d>m.d)m={a,d}}
  const d=m.d-2.4;return {x:x+d*cos(m.a),z:z+d*sin(m.a),u:cos(m.a),w:sin(m.a)};
 }
 function* eux(i){
  const h=H(),id=COACHS[i],c=R.who(id),vus=flag('eux_vus')||0,q=EUX[vus%8],g=guet(h,c),{x,z,u,w}=g;flag('eux_vus',vus+1);
  scene(un(id,{x:c.x,z:c.z,dir:c.dir}),un(q,{x,z,geste:'telephone'}));const y=R.who(q).y;tourne(q,'hero');regarde(q,'hero');
  cut([x+u*2.2-w*1.1,y+1.95,z+w*2.2+u*1.1],[h.x,h.y+1.1,h.z],36);yield* wait(44);sound('hist',0,.8,'photo');yield* wait(26);
  if(vus<8)yield* say(q,'eux_'+(vus+1),{nom:'nom_voix',cam:false,geste:'telephone',lent:true});
  finScene();tourne('hero',{x,z});cut([h.x-u*3+w*1.2,h.y+1.9,h.z-w*3-u*1.2],[x,y+1.3,z],38);joue('hero','ecoute','surprise');yield* wait(60);regarde('hero',null);tourne('hero',id);joue('hero','attente','content');
 }
 function* lecon(i,n){
  const id=COACHS[i],h=H(),V=o.voie(),G=V.GESTES[i];seul(true);yield* V.demonstration(i,id);
  deux(i);joue(id,'attente','calme');h.teinte=cine.nues[P().style];joue('hero',G.down,'decide');yield* wait(26);joue('hero',G.left,'decide');sound('hist',0,.7,'spark');o.fx(V.lueur(h,i));
  for(let k=0;k<84&&!R.skip;k++){if(k===30)h.teinte=cine.nues[i];if(k===48){joue('hero',G.right);sound('hist',0,.6,'choc');vibrate(0,8,90)}h.eclat=.55*sin(k/84*PI);yield}h.eclat=0;o.fx(null);joue('hero','attente','joie');
  flag('geste_'+i+'_'+n,true);flag('gestej_'+i,P().jour);yield* eux(i);seul(false);
  yield* dire(i,n===4?'maitre':'fin',TONS[i][1],{plan:'gros'});Partie.lier(P(),id,4);familles.estimer(P(),familles.STYLES[i]);yield* combat.gains({xp:30,maitrise:[i,14]},true);
  const S=P().speciaux,k=yield* choix('='+R.txt('app_mettre',{move:coup(S[n]??P().style,n)}),'app_garder');if(!k){S[n]=i;sound('upgrade')}story.garder();
 }
 function* demander(i){
  const p=P(),id=COACHS[i],n=Partie.appris(p,i),T=TONS[i];
  if(n===5){yield* dire(i,'tout',T[1]);return}
  if(flag('gestej_'+i)===p.jour){yield* dire(i,'jour','hausse content');return}
  if((p.relations[id]||0)<Partie.AFFINITE[n]){yield* dire(i,'loin','pense calme');return}
  let k=4;const L=reste(i);if(L.length){k=L[yield* choix(...L.map(q=>'='+coup(i,q)),'app_rien')];if(k==null){yield* attendre(i);return}}
  if(!flag('accepte_'+i)){if(!(yield* rencontre(i,k)))return}
  else if(k<4)yield* dire(i,'encore',T[1]);
  else{yield* dire(i,'ult','garde decide',{plan:'gros'});const r=yield* duel(i);if(r.abandon)return;if(!r.gagne){yield* dire(i,'perd','essouffle content');return}}
  yield* lecon(i,k);
 }
 const revoir=i=>function*(h){
  yield* o.voie().recul(h);
  const id=COACHS[i],L=[...(i===P().style?[]:['app_demander']),'app_defi','app_duel','app_partir'];yield* say(id,'coach_'+id+'_visite',{geste:'explique',humeur:'content'});
  const k=L[yield* choix(...L)];if(k==='app_demander')yield* demander(i);else if(k==='app_defi')yield* defi(i);
  else if(k==='app_duel'){const r=yield* duel(i);if(!r.abandon)yield* say(id,'coach_'+id+'_fin',{geste:'salut',humeur:'content'})}else yield* attendre(i);
 };
 return {revoir,demander,guet};
};
