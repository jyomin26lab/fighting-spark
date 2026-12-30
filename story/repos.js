'use strict';
// HISTOIRE, SE REPOSER. La table de maman, le lit, l'infirmerie, la cantine, et ce qui arrive quand il n'a plus de forces. Les nombres sont dans regles.js.
// Ajouter un lieu de soin : une entrée dans LIEUX (où l'on se réveille) et une scène qui finit par remonter().
const repos=(()=>{
 const R=recit,{wait,fade,cut,glide,say,place,joue,tourne,regarde}=R,{PI,sin,cos,floor}=Math,S=-PI/2,N=PI/2,MIEL='#ffcf96',P=()=>R.P,H=()=>R.hero,flag=R.flag;
 const plein=()=>P().pv>=Regles.pvMax(P());
 // Les forces reviennent : la jauge remonte à l'écran, une chaleur le traverse, le visage s'éclaire.
 const remonter=function*(lieu,part){
  const h=H(),n=part?Regles.soigner(P(),part):Regles.reposer(P(),lieu);progres.montrer(230);yield* wait(16);if(n)sound('ready');h.teinte='#ffb46a';for(let i=0;i<84&&!R.skip;i++){h.eclat=.34*sin(PI*i/84);if(i===34)h.humeur='content';yield}h.eclat=0;h.humeur='joie';R.garder()};
 const pose=(o,x,y,z,ry=0)=>{o.position.set(x,y,z);o.rotation.y=ry;R.L.root.add(o);return o},ote=o=>{o.removeFromParent();o.traverse(q=>q.geometry?.dispose())};

 // Ses amis lui laissent la place, puis se retrouvent à côté de lui.
 const seul=()=>R.suite.forEach(a=>a.visible=false),ensemble=()=>{const h=H();h.trace=[[h.x,h.z]];const pris=[];for(const a of R.suite){const libre=[PI/2,-PI/2,PI*.75,-PI*.75,PI/4,-PI/4,PI].flatMap(d=>[1.3,2.3].map(r=>[h.x+r*cos(h.dir+d),h.z-r*sin(h.dir+d)])).find(([x,z])=>{const o={x,z,y:h.y};R.L.slide(o,.32,x,z);return Math.hypot(o.x-x,o.z-z)<.03&&Math.abs(R.L.ground(x,z,h.y+1)-h.y)<.25&&pris.every(p=>Math.hypot(p[0]-x,p[1]-z)>1)})||[h.x,h.z];pris.push(libre);place(a.id,...libre,h.dir,{at:null})}};

 // ── Chez maman : ce qu'elle dit dépend de ce qu'elle voit. Puis la table, un bol chaud, et le temps qu'il faut.
 function* maman(){
  const M='maman',e=Regles.etat(P()),h=H(),x=h.x,z=h.z;
  yield* say(M,'soin_'+e,{geste:{haut:'enthousiaste',moyen:'ecoute',bas:'main_visage'}[e],humeur:{haut:'joie',moyen:'inquiet',bas:'surprise'}[e]});
  if(!plein()){
   const bol=sac.objet('repas');yield* fade(1,16,MIEL);
   try{seul();place('hero',4.85,.6,N);joue('hero','assis',e==='haut'?'content':'fatigue');place(M,4.85,-1.6,S);joue(M,'assis_parle','content');regarde(M,'hero');regarde('hero',null);pose(bol,4.85,.765,-.12,2.4);cut([7.3,1.95,2.3],[4.9,1,-.5],33);glide([6.7,1.62,1.75],[4.88,1.06,-.42],31,300);yield* fade(0,20,MIEL);
    joue('hero','assis_mange');yield* wait(70);yield* remonter('maison');joue('hero','assis','joie');joue(M,'assis','joie');yield* wait(36);yield* fade(1,16,MIEL)}
   finally{ote(bol)}
   place(M,2.6,-1.8,S);joue(M,'attente','content');place('hero',x,z);tourne('hero',M);ensemble();tourne(M,'hero');R.rendre();yield* fade(0,16,MIEL);joue('hero','joie','joie');yield* wait(40);
   if(!P().objets.bento){Regles.donner(P(),'bento');joue(M,'donne','content');yield* wait(18);joue(M,'attente','joie');yield* sac.lever('bento')}
  }else Regles.reposer(P(),'maison');
  yield* say(M,'maman_9',{geste:'enthousiaste',humeur:'joie'});joue(M,'arrose','content');
 }

 // ── Au lit : la tête sur l'oreiller, la couette qui respire. debout : comment il se relève.
 const drap=dort=>{const D=R.L;D.dort.userData.range=!dort;D.leve.userData.range=dort};
 function* auLit(cote){
  const h=H();seul();drap(true);place('hero',-3.7,-2.6,S,{haut:.53});h.mime=t=>{const v=gestes.reveil(0).slice(),s=sin(t*1.9);v[2]+=.012*s;v[7]+=.012*s;v[10]+=.012*s;return v};acte1.aligner(h);joue('hero',null,'dort');
  cut([-2.55,1.95,-2.3],[-3.66,.86,-3.36],27);glide([-2.75,1.7,-2.5],[-3.66,.87,-3.36],24,260);yield* fade(0,34,cote);yield* wait(46);yield* remonter('maison');h.humeur='dort';yield* wait(30);h.humeur='fatigue';yield* wait(24);h.humeur='content';yield* wait(30);yield* fade(1,16,MIEL);
  h.mime=h.oeilMi=null;drap(false);story.habiller();place('hero',-1.9,-1.7,S,{haut:0});ensemble();R.rendre();joue('hero','etire','content');yield* fade(0,18,MIEL);yield* wait(56);joue('hero','joie','joie');yield* wait(34);
 }
 // Une fois l'acte fini, on choisit quand se lever : chaque moment a ses habitants, sa lumière et ses portes ouvertes.
 function* dormir(){
  const p=P();if(p.etape==='libre'){const M=['matin','fincours','soir'],h=M[yield* R.choix('dormir_1','dormir_2','dormir_3')],I=Partie.HEURES;yield* fade(1,26,'#000');Partie.demain(p,h,I.indexOf(h)<=I.indexOf(p.heure)?1:0)}else yield* fade(1,26,'#000');yield* auLit('#000')}

 // ── À l'infirmerie de l'académie : assis au bord du lit, un pansement en étoile.
 function* soigne(I,e){
  const h=H();seul();place('hero',16.1,-5.78,S,{haut:.02});joue('hero','assis',e==='haut'?'content':'fatigue');place(I,15.2,-5.1,.55);joue(I,'ajuste','calme');regarde(I,'hero');regarde('hero',I);cut([18,2,-1.3],[15.6,1.22,-5.6],37);glide([17.6,1.85,-1.7],[15.6,1.22,-5.6],35,300);yield* fade(0,18,'#eafcff');yield* wait(44);yield* remonter('infirmerie');joue(I,'attente','content');yield* wait(34);yield* fade(1,14,'#eafcff');
  place(I,12.4,-6.4,S);place('hero',13.4,-4.6,S,{haut:0});ensemble();tourne('hero',I);R.rendre();yield* fade(0,16,'#eafcff');joue('hero','joie','joie');yield* wait(34);
 }
 function* infirmerie(q){
  const e=Regles.etat(P());if(plein()){Regles.reposer(P(),'infirmerie');yield* say(q.id,'infirmier_1',{geste:'explique',humeur:'content'});return}
  yield* say(q.id,e==='bas'?'infirmier_bas':'infirmier_moyen',{geste:e==='bas'?'montre':'explique',humeur:e==='bas'?'inquiet':'content'});yield* fade(1,14,'#eafcff');yield* soigne(q.id,e);yield* say(q.id,'infirmier_fin',{geste:'salut',humeur:'content'});
 }
 // La cantine nourrit bien sans remettre à neuf. Au troisième plateau, le cuisinier partage son secret.
 function* cantine(q){
  if(plein()){yield* say(q.id,'cuisinier_1',{geste:'jongle',humeur:'rire'});return}
  // Les fruits qu'il jongle attendent la fin du service.
  const jeu=q.extra;q.extra=null;
  yield* say(q.id,'cuisinier_sert',{geste:'enthousiaste',humeur:'joie'});joue(q.id,'donne','joie');const bol=sac.objet('repas',.8),h=H();
  try{pose(bol,h.x+(q.x-h.x)*.42,1.02,-9.42);yield* wait(30);joue('hero','mange:cuillere','content');yield* wait(34);yield* remonter(null,50)}finally{ote(bol)}
  const n=(flag('plateaux')||0)+1;flag('plateaux',n);joue('hero','joie','joie');yield* wait(26);if(n>=3&&!P().pins.gourmand){yield* say(q.id,'cuisinier_pin',{geste:'rit',humeur:'rire'});yield* sac.recevoir('gourmand')}
  joue(q.id,'jongle','rire');q.extra=jeu;
 }

 // ── À bout de forces. Le Spark vacille, les genoux cèdent, puis un lit quelque part. On ne perd que le chemin.
 const LIEUX={maison:['chambre',-1.9,-1.7,S],infirmerie:['ecole',13.4,-4.6,S]};
 function* epuise(){
  const h=H(),col=cine.nues[P().style??0],y=h.y+1,vue=a=>[h.x+sin(a)*4.6+1.1*cos(a),y+.75,h.z+cos(a)*4.6-1.1*sin(a)],
   // L'angle où ni mur ni personne ne passe devant lui.
   gene=q=>{let n=0;for(let i=2;i<11;i++){const k=i/10,x=h.x+(q[0]-h.x)*k,z=h.z+(q[2]-h.z)*k;if(R.L.inside(x,y+.75*k,z))n+=3;for(const g of R.gens)if(g.visible&&(g.x-x)**2+(g.z-z)**2<.7)n++}return n},
   Q=[0,.8,-.8,1.6,-1.6,2.4,-2.4,PI].map(a=>vue(monde.eye.yaw+a)).reduce((a,b)=>gene(b)<gene(a)?b:a);h.path=null;joue('hero','epuise','fatigue');sound('fizzle');for(const q of R.suite){tourne(q.id,'hero');regarde(q.id,'hero');joue(q.id,null,'inquiet')}glide(Q,[h.x,y,h.z],36,70);h.teinte=col;
  for(let i=0;i<150&&!R.skip;i++){const f=monde.noise(floor(i/4)+h.seed);h.eclat=i<112&&f>.5?.55*f*(1-i/150):0;if(i===62){joue('hero','genoux','dort');sound('foulee',0,1,'dalle')}if(i===84)glide([h.x+(Q[0]-h.x)*.72,y+.3,h.z+(Q[2]-h.z)*.72],[h.x,y-.35,h.z],33,90);if(i===40||i===96)sound('hist',0,.5,'coeur');yield}
  h.eclat=0;yield* fade(1,46,'#000');const lieu=LIEUX[P().repos]?P().repos:'maison';yield* R.aller(...LIEUX[lieu]);acte1.escorte();yield* wait(24);
  if(lieu==='infirmerie'){yield* soigne('infirmier','bas');if(!flag('epuise_infirmerie')){flag('epuise_infirmerie',true);yield* say('infirmier','infirmier_reveil',{geste:'explique',humeur:'content'})}}
  else{yield* auLit('#000');if(!flag('epuise_maison')){flag('epuise_maison',true);yield* say('maman','reveil_epuise',{cam:false,coul:distribution.gens.maman.coul})}}
  // Même passée d'un coup, la scène rend toutes les forces.
  if(P().pv<=0)Regles.reposer(P(),lieu);
 }
 return {maman,dormir,infirmerie,cantine,epuise,LIEUX,plein};
})();
