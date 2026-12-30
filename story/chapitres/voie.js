'use strict';
// HISTOIRE, ACTE 1, CHAPITRE 4 : TROUVER SA VOIE. Onze pavillons ouverts, dans l'ordre qu'on veut. Chacun montre, laisse essayer, répond à ce qu'on lui demande ; on choisit quand on a envie de revenir.
// Le coach choisi peut enseigner autre chose que le Spark du joueur. Rien n'est jamais fermé : les autres restent là.
const chapitreVoie=o=>{
 const R=recit,{un,COACHS}=distribution,{wait,fade,cut,glide,say,choix,va,place,joue,tourne,regarde}=R,{scene,finScene,flag,H,P,etape,nuitee}=o,{PI,sin,cos,min}=Math,S=-PI/2,N=PI/2;
 const sport=i=>tr(fighters[i].sport),nom=i=>tr(fighters[i].name);
 // Quatre gestes par discipline, pour ses démonstrations. Ceux que le joueur refait sont dans jeux.mimer.
 const GESTES=[{up:'levite',down:'dribble',left:'garde',right:'tend'},{up:'incline',down:'genou',left:'tire',right:'tend'},{up:'jongle',down:'dribble',left:'tir',right:'enthousiaste'},{up:'porte',down:'resiste',left:'poings',right:'tire'},{up:'montre_haut',down:'genou',left:'danse',right:'tend'},{up:'incline',down:'poings',left:'katas',right:'tend'},{up:'garde',down:'genou',left:'poings',right:'paumes'},{up:'etire',down:'genou',left:'nage',right:'paumes'},{up:'pense',down:'genou',left:'swing',right:'montre'},{up:'peint',down:'incline',left:'tend',right:'main_visage'},{up:'montre_haut',down:'arrose',left:'peint',right:'tend'}];
 const TON=['content','calme','joie','calme','joie','calme','calme','rire','content','content','joie'];

 // On prend un pas de recul : un adulte se regarde d'un peu plus loin.
 function* recul(h,d=2.9,a=.45){tourne(h.id,'hero');const q=h.dir+a,to={x:h.x+d*cos(q),z:h.z-d*sin(q),y:H().y};R.L.slide(to,.34,h.x,h.z);if(Math.hypot(H().x-h.x,H().z-h.z)<2.4)yield* va('hero',[to.x,to.z]);tourne('hero',h.id);tourne(h.id,'hero')}

 // Le Spark d'une discipline autour de quelqu'un : une lueur, puis des éclats.
 const lueur=(h,i)=>{const {x,z}=h,y=h.y+1.2;let t0=null;return t=>{t0??=t;const k=t-t0,e=min(1,k*1.6);vfx.film(t,(q,s,M)=>{q(M.GLOW,x,y,z,3*e,3*e,i,0,{alpha:.7});if(k>.8)q(M.BURST,x,y,z,min(6,(k-.8)*10),min(6,(k-.8)*10),i,min(1,(k-.8)*1.5));for(let j=0;j<10;j++){const a=j*.63+k*4,r=.7+e*.8;q(M.SHARD,x+r*cos(a),y-.6+1.6*((j*.37+k*.6)%1),z+r*sin(a),.11,.18,i,0,{rot:a})}})}};
 // Sa démonstration : un seul geste, à sa couleur, et le silence d'après.
 function* demonstration(i,id){
  const h=R.who(id),G=GESTES[i],dir=h.dir,x=h.x,z=h.z;joue(id,G.down,'decide');const de=(r,a)=>[x+r*cos(dir+a),h.y+1.75,z-r*sin(dir+a)];cut(de(5.8,-.3),[x,h.y+1.4,z],40);glide(de(5,-.62),[x,h.y+1.45,z],38,150);yield* wait(34);joue(id,G.left,'decide');h.teinte=cine.nues[i];sound('hist',0,.8,'spark');
  o.fx(lueur(h,i));
  for(let n=0;n<96&&!R.skip;n++){h.eclat=.5*sin(n/96*PI);if(n===48){joue(id,G.right);sound('hist',0,.6,'choc')}yield}h.eclat=0;o.fx(null);joue(id,'attente',TON[i]);tourne(id,'hero');yield* wait(16);
 }
 // Refaire son geste, tous deux face à la caméra. Réussi presque sans erreur, le coach s'arrête : ce n'est pas normal. Personne ne dit ce que c'est.
 function* essayer(i,id){
  const dit=(k,g,m,q)=>say(id,'voie_'+id+'_'+k,{geste:g,humeur:m,...q}),h=H(),c=R.who(id),d=Math.hypot(h.x-c.x,h.z-c.z)||1,mx=(h.x+c.x)/2,mz=(h.z+c.z)/2,u=(h.x-c.x)/d,w=(h.z-c.z)/d;yield* dit('d','explique','calme');
  const r=4.6+2.6*(c.K||c.size||1);cut([mx-w*r,h.y+2,mz+u*r],[mx,h.y+1.85,mz],44);for(const g of R.suite)g.visible=false;for(const q of ['hero',id])joue(q,'attente','decide');
  const f=yield* R.ouvrir(jeux.mimer({qui:id,vite:[50,60,46,60,48,54,50,52,64,56,50][i]}));joue('hero','attente','content');joue(id,'attente');tourne('hero',id);tourne(id,'hero');for(const g of R.suite)g.visible=true;const bien=f<2;
  if(bien){joue(id,'attente','surprise');R.shoot(id,h,'gros');yield* wait(54);yield* dit('c','pense','surprise',{plan:'gros'});flag('aisance',(flag('aisance')||0)+1);flag('tech_'+i,true);Partie.nouer(P(),id,2);if(!flag('essai_'+i))yield* combat.gains({xp:18,maitrise:[i,20]},true)}else yield* dit('r','rit','rire');
  flag('essai_'+i,Math.max(flag('essai_'+i)||0,bien?2:1));Partie.lier(P(),id,bien?4:3);
 }
 const visiter=i=>function*(h){
  const id=COACHS[i],neuf=!flag('observe_'+i),dit=(k,g,m)=>say(id,'voie_'+id+'_'+k,{geste:g,humeur:m});
  yield* recul(h);if(neuf){yield* say(id,'coach_'+id+'_visite',{geste:'explique',humeur:'content'});yield* demonstration(i,id);flag('observe_'+i,true);Partie.nouer(P(),id,1);Partie.lier(P(),id,3);if(Partie.observes(P())===8)yield* sac.recevoir('prodige')}else yield* say(id,'voie_encore',{geste:'hausse',humeur:'content'});
  // On demande ce qu'on veut, dans l'ordre qu'on veut ; une question posée ne revient pas.
  const dits=new Set();for(;;){
   const L=[['essayer','voie_essayer'],...(dits.has('p')?[]:[['p','voie_pourquoi']]),...(dits.has('o')?[]:[['o','voie_jeux']]),...(P().etape==='coach'?[['ici','voie_ici']]:[]),['suite','voie_suite']],k=L[yield* choix(...L.map(q=>q[1]))][0];
   if(k==='essayer')yield* essayer(i,id);else if(k==='p'||k==='o'){dits.add(k);yield* dit(k,k==='p'?'pense':'hausse',k==='p'?'content':TON[i])}
   else if(k==='suite'){yield* say(id,'coach_plus_tard',{geste:'hausse',humeur:'content'});return}
   else if(!(yield* choix('voie_sur','voie_passur'))){yield* choisir(i,id);return}}
 };
 function* choisir(i,id){
  const autre=i!==P().style;flag('coach',i+1);
  if(autre){yield* say(id,'voie_autre_1',{geste:'pense',humeur:'surprise',mots:{sport:sport(P().style)}});const k=yield* choix('voie_autre_a','voie_autre_b');joue('hero',k?'timide':'poings',k?'inquiet':'decide');yield* say(id,'voie_autre_2',{geste:'dos',humeur:'calme'});yield* wait(30);yield* say(id,'voie_autre_3',{geste:'hausse',humeur:'content'})}
  yield* lecon(i);
 }
 const ARENES=['basket','dojo','foot','cour','roda','cour','ring','piscine','cour','cour','cour'];
 function* lecon(n=(flag('coach')||P().style+1)-1){
  const id=COACHS[n],k='coach_'+id+'_';tourne('hero',id);const g=[['levite','salut','enthousiaste'],['incline','explique','montre'],['jongle','enthousiaste','montre'],['dos','rit','poings'],['danse','enthousiaste','montre'],['ecoute','pense','garde'],['garde','dos','poings'],['hanches','rit','montre'],['swing','pense','montre'],['incline','explique','rit'],['hausse','explique','montre_haut']][n];
  for(let i=1;i<4;i++)yield* say(id,k+i,{geste:g[i-1],humeur:['content','calme','decide'][i-1]});
  const r=yield* combat.duel({qui:id,nom:null,style:n,joueur:n,arene:ARENES[n],mission:n,xp:90,jetons:4,maitrise:[n,30],garde:['pose_1'],objets:['gain_pose']});
  if(r.abandon){yield* say(id,'coach_plus_tard',{geste:'hausse',humeur:'content'});return}
  yield* say(id,k+'4',{geste:'joie',humeur:'joie'});yield* say(id,k+'fin',{geste:'salut',humeur:'content'});Partie.lier(P(),id,15);Partie.nouer(P(),id,2);flag('tech_'+n,true);flag('mission_coach',true);yield* o.temoin(id);yield* finJour(n);
 }
 // Fin du deuxième jour : on compare, on se moque un peu, et la nuit passe.
 function* finJour(n){
  yield* fade(1,20);P().heure='fincours';yield* R.aller('academie',.4,99,S);scene(un('ren',{x:2.2,z:98.4,dir:PI}),un('mei',{x:-1.6,z:98.2,dir:0}));cut([3.6,1.7,103.4],[.2,1.3,98.6],38);yield* fade(0,24);
  yield* say('ren','voie_6',{geste:'enthousiaste',humeur:'surprise',mots:{coach:nom(n)}});yield* say('mei','voie_7',{geste:'tablette',humeur:'content'});yield* say('ren','voie_8',{geste:'essouffle',humeur:'rire',a:'mei'});yield* fade(1,30);finScene();
  yield* nuitee();P().heure='journee';etape('journee');P().repos='infirmerie';yield* R.aller('academie',0,44,N);yield* fade(0,24);
 }
 return {recul,visiter,lecon,GESTES,demonstration,lueur};
};
