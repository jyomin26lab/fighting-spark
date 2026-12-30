'use strict';
// HISTOIRE, LES CAUSERIES. Comment on parle avec un habitant : ce qu'il dit dépend de ce qui s'est passé, et il ne redit pas ce qu'il a déjà dit.
// Les répliques sont dans paroles.js, les personnes dans population.js, les quêtes et devinettes dans quetes.js : en ajouter une ne touche pas ce fichier.
//
// Une voix est une liste de blocs [condition, …répliques]. Le premier bloc jamais entendu dont la condition est vraie est joué, une seule fois.
//   condition : mots séparés par des espaces, tous vrais ; « ! » nie. Voir TESTS, plus « q:quête=étape » et n'importe quel drapeau (« drapeau », « drapeau=2 »).
//   suite     : on enchaîne sur le bloc suivant qui convient.   encore : phrases de fond, une par visite, quand le reste a été dit.
//   urgent    : l'étape d'une quête, jouée avant tout le reste. Pour ajouter une étape à une voix déjà publiée.
//   réplique  : « clé geste humeur », « quelqu'un>clé geste humeur », ou une fonction ; si elle rend 'encore', le bloc sera rejoué.
// Les blocs entendus sont comptés par leur rang : n'en ajouter qu'à la fin d'une voix déjà publiée.
const causeries=(()=>{
 const R=recit,P=()=>R.P,flag=R.flag,{min}=Math;let elan=0;
 // Les jours sans urgence : on peut parler d'omelettes.
 const CALME=['cours','match','ville','festival','tournoi','lettre','annonce','libre'];
 const TESTS={avant:v=>!Partie.apres(P(),v),apres:v=>Partie.apres(P(),v),etape:v=>P().etape===v,calme:()=>CALME.includes(P().etape),soir:()=>Partie.sombre(P()),jour:v=>P().jour>=+v,niveau:v=>P().niveau>=+v,pv:v=>Regles.part(P())*100<+v,
  pins:v=>Object.keys(P().pins).length>=+v,pin:v=>P().epingles.includes(v),a:v=>!!P().pins[v],style:v=>P().style===+v,haut:v=>P().fiche.haut===wardrobe.TOPS.indexOf(v),court:()=>elan>420,
  n:(v,k)=>(flag('n_'+k)||0)>=+v,dv:v=>flag('dv_'+v)!==2,devins:v=>quetes.resolues(P())>=+v,
  // Les quatre familles : la case du joueur ; la même que celui qui parle ; combien de familles lui ont appris quelque chose. Ce qu'il a fait pour l'une d'elles se lit dans « fam_voie>1 ».
  famille:v=>familles.du(P())===v,notres:(v,k)=>familles.du(P())===familles.fiche(k)?.famille,melange:v=>familles.apprises(P()).length>=+v,chats:v=>Object.keys(P().drapeaux).filter(k=>k.startsWith('n_chat_')).length>=+v,croise:v=>quetes.croise(P())>=+v};
 const juge=(mot,k)=>{const [,nom,arg,op,val]=/^(\w+)(?::(\w+))?(?:([=<>])(\d+))?$/.exec(mot);if(TESTS[nom])return TESTS[nom](arg,k);const v=+(nom==='q'?flag('q_'+arg):flag(nom))||0;return !op?v>0:op==='<'?v<+val:op==='>'?v>+val:+val?v===+val:v<=0};
 const mots=c=>c.split(' ').filter(m=>m&&m!=='suite'&&m!=='encore'&&m!=='urgent'),a=(c,m)=>c.split(' ').includes(m),vrai=(c,k)=>mots(c).every(m=>m[0]==='!'?!juge(m.slice(1),k):juge(m,k));

 // Assis, on reste assis : seuls les bras parlent. Une bête n'a pas de réplique : on raconte ce qu'elle fait.
 const jouer=function*(h,l){for(const s of l){if(typeof s==='function'){if((yield* s(h))==='encore')return 'encore';continue}
  let [k,geste,humeur]=s.split(' '),qui=h.id;if(k.includes('>'))[qui,k]=k.split('>');if(h.bete){R.joue('hero','genou','content');yield* R.say(null,k);continue}
  const siege=R.who(qui)?.siege;yield* R.say(qui,k,{geste:siege?(/^(assis|lit)$/.test(siege)?'assis_parle':siege):geste||'parle',humeur})}};
 const parler=(k,blocs,origine)=>function*(h){
  const n=min(99,(flag('n_'+k)||0)+1);flag('n_'+k,n);if(blocs.some(([c])=>c.includes('croise:')))flag('ou_'+k+'_'+R.L.id,true);if(n===1&&!h.bete)Partie.lier(P(),k,2);let dit=false;
  for(const [i,[c,...l]] of [...blocs.entries()].sort((p,q)=>a(q[1][0],'urgent')-a(p[1][0],'urgent'))){if(a(c,'encore')||(flag('d_'+k)||0)&1<<i||!vrai(c,k))continue;
   if((yield* jouer(h,l))!=='encore')flag('d_'+k,(flag('d_'+k)||0)|1<<i);dit=true;if(!a(c,'suite'))return}
  if(dit)return;if(origine){yield* origine(h);return}
  const fond=blocs.filter(([c])=>a(c,'encore')&&vrai(c,k)).flatMap(b=>b.slice(1)),vus=blocs.filter(([c],i)=>(flag('d_'+k)||0)&1<<i&&vrai(c,k)).flatMap(b=>b.slice(1)).filter(s=>typeof s==='string');
  if(fond.length||vus.length)yield* jouer(h,[fond.length?fond[n%fond.length]:vus.at(-1)]);
 };

 // ── Donner, proposer, avancer, conclure. Tout passe par un drapeau : rien ne se reçoit deux fois.
 const don=(...ids)=>function*(){for(const id of ids){Regles.donner(P(),id);sound('hist',0,.6,'spark');R.shoot('hero',null,'gros');yield* sac.lever(id)}};
 const gagner=function*(g){if(g.xp||g.jetons)yield* combat.gains({xp:g.xp,jetons:g.jetons,garde:g.garde,maitrise:[P().style??0,0],objets:g.objets},true);yield* don(...(g.sac||[]))();if(g.pin)yield* sac.recevoir(g.pin)};
 const propose=id=>function*(h){for(;;){
  const i=yield* R.choix({mot:'q_'+id+'_demande',de:h},'q_accepter','q_raconte','q_refuser');
  if(i===1){yield* jouer(h,['q_'+id+'_plus explique']);continue}
  flag('q_'+id,i?-1:1);R.neuf=true;yield* jouer(h,['q_'+id+(i?'_non hausse':'_oui enthousiaste content')]);return i?'encore':undefined}};
 const avance=(id,n)=>function*(){flag('q_'+id,n);R.neuf=true};
 const conclut=id=>function*(){const q=quetes.QUETES[id];flag('q_'+id,99);R.neuf=true;Partie.lier(P(),q.qui,12);for(const f of q.gain.fam||[familles.fiche(q.qui)?.famille])if(f)familles.estimer(P(),f);yield* gagner(q.gain);if(P().suivie===id)delete P().suivie};
 // Une devinette : la question reste affichée, on peut passer, se tromper ne coûte rien. À la deuxième erreur, un indice.
 const devine=id=>function*(h){
  const D=quetes.DEVINETTES[id],f='dv_'+id;if(flag(f)===2)return;
  const i=yield* R.choix({mot:f,de:h},...['a','b','c','d'].map(l=>f+'_'+l),'dv_passe');if(i===4){yield* jouer(h,[f+'_passe hausse calme']);return 'encore'}
  if(i!==D.bonne){const deja=flag(f);yield* jouer(h,[f+(deja?'_indice explique malin':'_non rit content')]);flag(f,1);return 'encore'}
  flag(f,2);yield* jouer(h,[f+'_oui enthousiaste joie']);yield* gagner(D.gain);
 };
 // Chacun reçoit sa voix : la sienne, ou celle de la personne qu'il est dans tous les quartiers (nom).
 const animer=l=>{for(const s of l){const {voix,noms,seul}=paroles,k=voix[s.id]?s.id:voix[s.nom]?s.nom:null;if(!k)continue;s.parler=parler(k,voix[k],seul.has(k)?null:s.parler);if(noms.has(k))s.nom=k}return l};
 // Courir sans arrêt se remarque.
 const pas=h=>{elan=h.moved>.1?min(600,elan+1):Math.max(0,elan-6)};
 return {CALME,vrai,jouer,parler,don,gagner,propose,avance,conclut,devine,animer,pas,TESTS,mots};
})();
