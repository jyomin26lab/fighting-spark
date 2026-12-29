'use strict';
// Un seul contexte, créé au premier geste. Trois sorties permettent de couper
// le terrain en pause tout en gardant les sons de navigation accessibles.
let ac=null;
// Les prises sont décodées dès le chargement : le premier clic s'entend déjà.
const soundBank=new Map(),songBank=new Map();
const decode=(bank,name,data)=>new window.OfflineAudioContext(2,1,48000).decodeAudioData(Uint8Array.from(atob(data),ch=>ch.charCodeAt()).buffer)
 .then(buffer=>bank.set(name,buffer),()=>{});
const soundsReady=window.OfflineAudioContext?Promise.all([
 ...Object.entries(openingSound).map(([name,data])=>decode(soundBank,name,data)),
 ...Object.entries(samples).map(([name,data])=>decode(soundBank,name,data)),
 ...Object.entries(songs).map(([name,{data}])=>decode(songBank,name,data)),
 loadVoices()
]):Promise.resolve();
// Annonceur et répliques des films : seule la langue choisie est décodée, et elle remplace la précédente. Les voix du combat se préparent à part (doublage.js).
function loadVoices(){
 const l=voiceLanguage(),mine=castLanguage(),bank=new Map(),takes=Object.entries({...voiceTakes[l],...voiceTakes[mine]}).filter(([name])=>!/^(mot|cri|rec)_/.test(name));
 return window.OfflineAudioContext?Promise.all(takes.map(([name,data])=>decode(bank,name,data))).then(()=>{if(voiceLanguage()===l&&castLanguage()===mine)for(const [name,take] of bank)soundBank.set(name,take)}):Promise.resolve();
}
const {audioOn,sound,music,duck,reelSound,vocal,fadeVocal}=(()=>{
 const voices=new Set();
 // ko : couches du zoom de KO, qui passent au-dessus du reste du mixage.
 // annonce, parole : la voix de l'annonceur et celles des combattants, quel que soit le moment du jeu qui les appelle.
 const level={music:0,match:0,ui:0,ko:0,annonce:0,parole:0};
 const voiceBus=name=>/^(voix_|annonce_|ko_annonce)/.test(name)?'annonce':name.startsWith('dit_')?'parole':null;
 let channels,output,loud=-1,song=null,duckUntil=0,unavailable=false,koUntil=0,koGain=1,ambGain=1;
 const volume=v=>Math.min(1,Math.max(0,Number(v)||0)/10);
 function stopGroup(group){
  for(const src of voices){
   if(!group||src.channel===group){
    src.stop();
    voices.delete(src);
   }
  }
 }
 function syncMix(){
  const hidden=document.hidden;
  const paused=screenId==='pause'||(screenId==='replay'&&tape.paused);
  // Le thème du menu attend la fin du jingle de victoire.
  const silence=hidden||paused||screenId==='end'||(screenId==='fight'&&intro>30)||(screenId==='results'&&ac.currentTime<duckUntil);
  const effects=hidden?0:volume(cfg.fx);
  // Zoom de KO : musique, ambiance et autres bruitages s'effacent (attaque ~25 ms), puis reviennent (~400 ms).
  const ko=ac.currentTime<koUntil;
  const tune=silence?0:volume(cfg.music)*(ac.currentTime<duckUntil?.33:1)*(ko?koGain:1);
  function set(k,v){
   if(level[k]===v)return;
   const rising=(k==='music'||k==='match')&&level[k]&&v>level[k];
   level[k]=v;
   channels[k].gain.setTargetAtTime(v,ac.currentTime,rising?.12:.009);
   if(v===0)stopGroup(k);
  }
  set('music',tune);
  set('match',paused?0:effects*(ko?.45:1));
  set('ko',paused?0:effects);
  set('ui',effects);
  set('annonce',hidden||paused?0:volume(cfg.calls));set('parole',hidden||paused?0:volume(cfg.speech));
  if(loud!==cfg.master)output.gain.setTargetAtTime(volume(loud=cfg.master),ac.currentTime,.009);
  if(amb){const g=.32*(ko?ambGain:1);if(amb.level!==g){amb.env.gain.setTargetAtTime(g,ac.currentTime,g<amb.level?.009:.13);amb.level=g}}
 }
 function audioOn(){
  if(unavailable||document.hidden||!window.AudioContext)return;
  if(!ac){
   try{
    ac=new window.AudioContext({latencyHint:'interactive'});
    const master=ac.createDynamicsCompressor();
    master.threshold.value=-12;master.ratio.value=5;master.attack.value=.003;master.release.value=.14;
    // Les pics superposés d'un coup final sont arrondis au lieu de saturer la sortie.
    const soft=ac.createWaveShaper();
    soft.curve=Float32Array.from({length:1025},(_,i)=>{const x=i/512-1,a=Math.abs(x);return a<.6?x:Math.sign(x)*(.6+.38*Math.tanh((a-.6)/.38))});
    master.connect(soft);
    channels={};
    for(const k of Object.keys(level)){
     const bus=channels[k]=ac.createGain();
     bus.gain.value=0;bus.connect(master);
    }
    // Volume général, après le limiteur : le mixage garde le même équilibre à tous les niveaux.
    output=ac.createGain();output.gain.value=volume(loud=cfg.master);soft.connect(output);output.connect(ac.destination);
    document.addEventListener('visibilitychange',()=>{
     syncMix();
     if(document.hidden)stopGroup();
    });
    syncMix();
   }catch{
    unavailable=true;
    if(ac)ac.close().catch(()=>{});
    ac=null;return;
   }
  }
  if(ac.state==='suspended'||ac.state==='interrupted')ac.resume().catch(()=>{});
 }

 // Chaque événement empile des prises ElevenLabs : [nom, volume, vitesse, retard].
 // Un coup raté ne déclenche jamais le corps du choc.
 const elements=['foudre','eau','vent','roche','feu','ombre','esprit','abysse','gravite','fard','fresque','chimere'];
 const signals={ready:.34,ult:1,finish:.8,ko:.8,sudden:.9,win:3.2,start:.5,announce:1.2,quake:.46,slam:.3,bolt:.4,detonate:.6,barrage:.5,geyser:.4,pot:.45};
 const pace=[1.12,1,1.18,.84,1.06,1.26,.96,1.02,.9,1.1,.94,.72];
 const juggles={foot:['frappe_ballon',1],basket:['rebond',1],volley:['manchette',1.05],tennis:['balle',1.05],rugby:['frappe_ballon',.82],medecine:['reception',.7],spark:['renait_lache',1.25],pasteque:['pasteque',1],bombe:['boing',.85],haltere:['poteau',.75],poulet:['poulet',1],tete:['boing',1.2]};
 // VOLLEY ET TENNIS. La main ou la raquette, puis la matière touchée : panneau, vitre, verrière, sable, court, filet.
 // Plus c'est fort, plus c'est ample et grave. Le public réagit au point selon ce qu'il vient de voir.
 function courtMix(type,id,n,e){
  const tennis=game.match.kind==='tennis',el=elements[id]||elements[0],k=e?.force||0;
  switch(type){
   case 'touch':{
    const hit=e.set?['manchette',.95,tennis?1.2:1]:tennis?k>.55||e.smash?['raquette',.7+.3*k,1.12-.2*k]:['balle',.65+.35*k,1.18-.3*k]:k>.45||e.smash?['main_ballon',.65+.35*k,1.12-.22*k]:['manchette',.8+.2*k,1.05-.15*k];
    return [hit,...(e.smash?[['lourd',.4,.85],['souffle_lourd',.35,1.15]]:k>.6?[['souffle',.4,.85]]:[]),...(e.block?[['garde',.5]]:[]),...(e.save?[['reception',.45,.85],['foule_oh',.4,1.15,.05]]:[]),...(e.perfect?[['parfait',.8]]:[])];
   }
   case 'bank':return [e.roof?['toit_verre',.3+.65*n,1.2-.3*n]:[tennis?'vitre_serre':'vitre_halle',.35+.65*n,1.15-.25*n],...(n>.6?[['lourd',.5*n,.75]]:[]),...(e.aura>=0?[[elements[e.aura]+'_choc',.5,1.1,.01]]:[])];
   case 'ballbounce':return [tennis?['balle',.2+.35*n,.72]:['reception',.2+.45*n,.8],...(!tennis&&n>.5?[['plonge_sable',.3*n,1.4]]:[])];
   case 'net':return [['filet_balle',Math.min(1,.45+n*.55)]];
   case 'dive':return [['esquive',.55,.9],['saut',.3,.85]];
   case 'slide':return tennis?[['glisse_court',.75],['reception',.3,.7]]:[['plonge_sable',.85]];
   case 'arm':return n?[['charge_debut',.5,pace[id]],[el+'_appel',.35,1.1]]:[['charge_debut',.25,.6]];
   case 'super':return e.step==='hold'?[['regard',.45,1.25],[el+'_appel',.75],['charge_boucle',.2,1.4]]:[[el+'_ultime',.8,1.15],['final',.5,1.1],[tennis?'raquette':'main_ballon',.9,.8],...(id===7?[['morsure',.45,1.1,.05]]:id===6?[['tigre',.5,1.15,.04]]:[])];
   case 'point':{
    const g=e.grade||0,own=e.aura>=0;
    return [...(g?[['final',.25+.1*g,1.05-.05*g]]:[]),...(own?[[elements[e.aura]+'_choc',.6,.85]]:[]),['sifflet',.35,1.05,.12],...(g>1?[['foule',.5+.12*g,1,.05],['applaudit',.55,1,.7]]:e.why==='out'||e.why==='serve'||e.why==='net'?[['foule_oh',.5]]:[['applaudit',.45+.2*g,1,.1]]),...(g>3?[['victoire',.5,1,.5]]:[])];
   }
  }
 }
 // Un impact, couche par couche : attaque sèche, corps (poing ou pied), élément, puis basse et éjection pour les seuls coups puissants.
// L'attaque tombe sur l'image du contact ; l'éjection part quand le gel se termine.
function impactMix(id,el,key,tilt,e){
 const k=e.intensite,f=e.famille,serie=e.impact&&!e.fin,body=e.pied?'pied':'leger',big=e.pied?'pied_lourd':'lourd';
 // Dans une attaque à plusieurs impacts, chaque impact sonne un ton plus haut que le précédent : la montée se fait entendre.
 const rise=1+.06*Math.min(8,(e.impact||1)-1);
 if(e.contre)return [['parade',.9],[big,.35+.3*k,1.05],[el+'_choc',.3+.3*k,1.1*tilt,.01]];
 if(f==='leger')return [[body,(serie?.34:.45)+.5*k,1.12*pace[id]*rise],[el+'_choc',(serie?.1:.16)+.5*k,1.2*tilt*rise,.004]];
 const low=(f==='critique'?.85:f==='special'?1:.94)*(1.1-.2*k),full=e.charge>=.95;
 return [
  ['claque',.3+.35*k,1.1-.2*k],
  [full?'smash_plein':big,.5+.45*k,full?1:low],
  ...(id===8&&(key==='specialF'||key?.startsWith('heavy'))?[['swing',.7,.9]]:[]),
  [el+'_choc',.4+.5*k,(1.12-.25*k)*tilt,.004],
  ...(id===5?[['encre',.25+.4*k,1.1-.2*k,.01]]:id===8&&k>.5?[['effondre',.5*k,1,.01]]:[]),
  ...(k>.45||e.charge>0?[['grave',.3+.5*Math.max(k,e.charge||0),1.1-.25*k]]:[]),
  ...(f==='critique'?[['critique',.7]]:[]),
  ...(e.charge>0?[['ko_crac',.2+.4*e.charge,1.1]]:[]),
  // À la pointe, un éclat sec en plus.
  ...(e.pointe?[['ko_crac',.5,1.35],['charge_pleine',.28,1.5,.02]]:[]),
  ...(k>.55?[['envol',.2+.35*k,1.1-.2*k,(e.gel||0)/60]]:[])];
}
// Variantes d'une même prise (nom, nom2, nom3) : elles tournent, un enchaînement ne répète jamais deux fois de suite le même son.
const turns=new Map();
function takeOf(name){
 let t=turns.get(name);
 if(!t){t={list:[name,name+2,name+3].filter(n=>soundBank.has(n)),i:0};if(t.list.length)turns.set(name,t)}
 return t.list.length?t.list[t.i++%t.list.length]:name;
}
let lowUntil=0;
function mixFor(type,id,n,key,feel){
  if(game?.match?.camps){const court=courtMix(type,id,n,feel);if(court)return court}
  const el=elements[id]||elements[0],force=Math.min(1,Math.max(0,n)/24);
  const tilt=key==='specialU'?1.16:key==='specialD'?.86:key==='specialF'?1.07:key==='follow'?1.12:1;
  switch(type){
   case 'studio':return [[key,n,feel?.speed||1]]; // son choisi dans SPARK STUDIO
   case 'menu':return [['menu',.4]];
   case 'go':return screenId==='results'?[]:[['valider',.55,screenId==='pause'?.85:1.1]];
   case 'count':return [['compte',.5,1.15],...(key?[['voix_'+key,1]]:[])];
   case 'start':return [['debut',.8],...(key?[['voix_'+key,1]]:[])];
   case 'ready':return [['pret',.5]];
   // L'annonceur (n : retard) : une phrase aux moments qui comptent, jamais pendant un échange. Une nouvelle annonce coupe la précédente.
   case 'announce':return key==='vainqueur'?[['annonce_vainqueur',.95,1,n],[getLocalizedVoice(id,'name'),1,1,n+.15+(soundBank.get('annonce_vainqueur')?.duration||0)]]:[[key==='game'?'voix_game':'annonce_'+key,.95,1,n]];
   case 'sudden':return [['mort_subite',.85],['annonce_subite',.95,1,.15]];
   // Arcade. n suit l'intensité : chaque cran de la jauge monte d'un ton.
   case 'dial':return [['jauge_cran',.3+.45*n,.7+1.2*n],...(n>.55?[['souffle_lourd',.3*n,.8+.5*n]]:[])];
   case 'overspark':return [['overspark',1]];
   case 'dialGo':return [['valider',.55,1.2],['charge_lache',.5,1.1]];
   case 'upgrade':return [['amelioration',.9]];
   case 'surgeUp':return [['energie_monte',.7]];
   case 'versus':return [['vs_choc',1],['ko_foudre',.45,1.1,.02],['annonce_'+key,.95,1,.35]];
   case 'seconds':return [['jongle_perfect',.35,.55],['lourd',.35,.8]];
   case 'stamp':return [['rang',1]];
   case 'win':return [['victoire',.85]];
   case 'cast':return [[el+'_appel',.5,tilt],...(key==='special'&&[2,3,6,8].includes(id)?[['charge',.2]]:[])];
   // L'éclat métallique retombe en basse quand le temps repart.
   case 'ult':return [['regard',.9,1.5],['aura',.6],[el+'_appel',.5,.8,.12]];
   case 'warp':return id===5?[['teleport',.4,.8],['fumee',.55,1.25,.02]]:[['teleport',.55,1.2],['foudre_choc',.4,1.35,.03]];
   case 'bolt':return [['eclair_ciel',.95],['foudre_choc',.6,.85,.02],['lourd',.4,.8,.02]];
   case 'swap':return [['fumee',.9],['ombre_choc',.5,1.2,.04]];
   case 'reflect':return id===9?[['venus_renvoi',1],['venus_ting',.5,1.2,.05]]:[['renvoi',.95],['eau_choc',.6,1.1]];
   // Venus : chaque accessoire a son bruit, et chaque pigment sa hauteur.
   case 'prisme':return [['venus_prisme',.8],['venus_ouvre',.4]];
   case 'rayon':return [['venus_rayon',.65+.12*n,1.08-.05*n]];
   case 'toupie':return [['venus_toupie',.8]];
   case 'parfum':return [['venus_parfum',.8,key==='throw'?.95:1.08],...(n>1?[['venus_houppe',.45,1.2]]:[])];
   case 'bris':return [['venus_bris',.8]];
   case 'brume':return [['fard_appel',.6,1.1],['venus_soie',.4,1.15]];
   case 'palette':return [['venus_palette',.7]];
   case 'touche':return [['venus_touche',.3,1.35]];
   case 'pigment':return [['venus_touche',.8,[1,.84,1.12,1.26,1.4][feel.pigment]],['venus_ting',.35,1.1,.06]];
   case 'poudrier':return [['venus_ouvre',.7]];
   case 'lotus':return [['venus_poudrier',.55],['venus_ting',.3,.9,.05]];
   case 'eclos':return [['venus_lotus',.75+.1*n],...(n>1?[['venus_rayon',.35,.9,.04]]:[])];
   case 'couronne':return [['venus_prisme',.4+.2*n,1.25]];
   case 'houppe':return [['venus_houppe',Math.min(1,.45+.2*n),1.15-.1*n]];
   case 'retouche':return [['venus_pinceau',.6]];
   // Alessia : la peinture claque et goutte, le plâtre cogne et s'effrite, le lion répond.
   case 'bille':return [['alessia_trempe',.6],['alessia_lion',.4,1.1]];
   case 'bond':return [['alessia_goutte',.9,.9]];
   case 'tache':return [['alessia_tache',.6]];
   case 'fresque':return [['alessia_ruban',.7,.95],['alessia_pierre',.45,.85,.05]];
   case 'pierre':return [['alessia_pierre',.9]];
   case 'effrite':return [['alessia_fissure',.65]];
   case 'bras':return [['alessia_brise',.6,1.15]];
   case 'ruban':return [['alessia_ruban',.8,1.1]];
   case 'vague':return [['alessia_vague',.45+.2*n,1.2-.1*n]];
   case 'coupole':return [['alessia_ruban',.45+.2*n,1-.1*n]];
   case 'griffes':return [['alessia_lion',.7,1.15]];
   case 'ancre':return [['alessia_pierre',.8,1.15]];
   case 'volley':return [['volee',.55+.12*n,.88+.12*n],['frappe_ballon',.7]];
   case 'surge':return [['eau_choc',.5+.12*n,1.1-.1*n],['eau_appel',.5,1.2]];
   case 'shatter':return [['armure',.95],['garde',.5,.75]];
   case 'barrage':return [['rafale',.85,1.2-.1*n],['esprit_choc',.45+.1*n,.9,.06+.07*n]];
   case 'splash':return [['plongee',n>2?1:.85,n>2?.78:1]];
   case 'geyser':return [['geyser',Math.min(1,.5+.13*n),1.2-.09*n],['plongee',.5,.85],...(n>2?[['lourd',.4,.75]]:[])];
   case 'stroke':return key==='specialU'?[['plongee',.75,1+.1*n],['souffle_lourd',.35,1.2]]:[['abysse_appel',.3,1.1+.2*n]];
   case 'flag':return n?[['drapeau',.85],['gravite_appel',.45,.8,.08]]:[['garde',.6,1.2],['drapeau',.3,1.4]];
   case 'pot':return [['effondre',.6],['implosion',.7+.1*n,1.2-.13*n],['reception',.5,1.6],...(n>2?[['final',.6,.9,.1]]:[])];
   case 'plunge':return [['gravite_appel',.7,1.4],['souffle_lourd',.4,.8]];
   case 'bubble':return [['plongee',.4,1.5],['abysse_appel',.5,1.3]];
   case 'trap':return [['abysse_choc',.8,1.2],['plongee',.5,.75]];
   case 'pop':return [['plongee',.7,1.45]];
   case 'gain':return id===7?[['plongee',.35,1.35]]:id===3?[['roche_appel',.5,1.2]]:id===6?[['esprit_appel',.42,1.35]]:[['eau_appel',.4,1.45],['pret',.13,1.5]];
   case 'quake':return [['seisme',.95,1.1-.07*n],['lourd',.6,.7],['roche_choc',.6,.8,.06]];
   case 'rhythm':return [['enchaine',.65,.84+.16*n],['feu_appel',.5,.9+.12*n]];
   case 'seal':return [['sceau',.5+.1*n,.84+.12*n]];
   case 'detonate':return [['encre',.6,.9],['rupture',.7+.1*n,1.12-.1*n],['ombre_choc',.6,.8],...(n>1?[['final',.5,1.1,.08]]:[])];
   case 'jump':return [['saut',.4]];
   case 'dodge':return [['esquive',.6]];
   // Smash chargé : départ, pleine puissance, libération ; le maintien est une boucle à part (holding).
   case 'charge':return [['charge_debut',.6,pace[id]],[el+'_appel',.3,1.25]];
   case 'full':return [['charge_pleine',.9,.94+.12*pace[id]-.06],['pret',.16,1.4]];
   case 'release':return [['charge_lache',.35+.65*n,1.2-.3*n],[el+'_appel',.2+.35*n,1.2-.2*n,.02],...(n>=.99?[['souffle_lourd',.5,.75]]:[])];
   case 'fizzle':return [['charge_debut',.35,.6]];
   case 'swish':return key==='ult'?[[el+'_ultime',1],['souffle_lourd',.6]]:
    key.startsWith('special')||key==='follow'?[['souffle_lourd',.4,1.2*tilt],[el+'_appel',.25,1.35]]:
    key.startsWith('heavy')||key==='dash'?[['souffle_lourd',.5,pace[id]]]:[['souffle',.45,pace[id]]];
   case 'grip':return [['saisie',.75],...(id===1?[['eau_appel',.3,1.3]]:[])];
   case 'turn':return id===0||id===2?[['crisse',.2,id?1.15:1]]:[['pas',.3,1.3]];
   case 'dribble':return [['rebond',.28,id===2?1.3:1]];
   case 'bounce':return [['rebond',id===8?.3:.55,id===8?1.9:id===2?1.25:1]];
   case 'pass':return id===BOSS?[['frappe_ballon',.8,.8],['chimere_appel',.6,1.3]]:id===8?[['swing',.95],['gravite_appel',.35,1.2]]:id===2?[['frappe_ballon',.9],['vent_appel',.45,1.2]]:[['rebond',.6,1.15],['foudre_appel',.4,1.1]];
   case 'catch':return [['reception',.65]];
   // Corps au sol : mat, puis de plus en plus grave ; le plus fort fait craquer le terrain.
   case 'slam':return [[['reception',.8,.7],['pas',.5,.6]],[['lourd',.7,.72],['reception',.7,.6,.02]],[['seisme',.8,1],['lourd',.8,.6],['roche_choc',.55,.8,.05]]][Math.min(2,n)];
   case 'land':return n>1?[['reception',.7,.8],['pas',.6,.75]]:[['pas',id===3?.65:.35,id===3?.72:1.05]];
   case 'block':return [['garde',.75]];
   case 'clash':return [['choc',.95]];
   case 'break':return [['garde_brisee',1],['lourd',.5,.9]];
   case 'combo':
    if(id===6&&key==='ult')return [['genou',.7],['lourd',.25,1.3]];
    if(id===7&&key==='ult')return [['morsure',1]];
   // Sans genou, une touche de combo sonne comme un coup.
   case 'hit':
    if(feel){
     return impactMix(id,el,key,tilt,feel);
    }
    return n<9?
    [['leger',.5+force,1.12*pace[id]],[el+'_choc',.16+.5*force,1.2*tilt,.004]]:
    [['lourd',.55+.45*force,1.14-.3*force],...(id===8&&(key==='specialF'||key?.startsWith('heavy'))?[['swing',.7,.9]]:[]),[el+'_choc',.4+.5*force,(1.12-.25*force)*tilt,.004]];
   case 'finish':return [['claque',.8],['grave',.9,.8],...(id===7?[['morsure',1,.85]]:id===8?[['swing',1,.85]]:[]),['final',1],['lourd',.8,.82],[el+'_choc',.8,.85,.01]];
   case 'ko':return [['ko',1],['final',.5,.92]];
   // Zoom de KO : prises ElevenLabs superposées sur la même horloge (craquement, explosion, décharge, résonance).
   // Le bajiquan de Lin descend d'un cran : l'impact le plus grave du jeu. n donne le côté de l'éjection.
   case 'finImpact':{const v=ko.S.volume,low=id===5?.84:1;return [['ko_crac',v],['ko_choc',v,low],['ko_foudre',.7*v,1,.015],['ko_resonance',.85*v,low,.04],[el+'_choc',.5*v,.78*low,.008]]}
   case 'finFilm':return [key];
   // Chimère-09.
   case 'tread':return [['boss_pas',.3+.2*n]];
   case 'conjure':return [['boss_ballon',.7,1.15]];
   case 'coreopen':return [['boss_noyau',.9]];
   case 'corehit':return [['boss_noyau_choc',.9]];
   case 'rupture':return [['boss_rupture',1],['boss_genou',.7,1,.1]];
   case 'breach':return [['boss_genou',.5,1.2],['chimere_appel',.6]];
   case 'assimilate':return [['boss_assimile',.75]];
   case 'finCritical':{const v=ko.S.volume;return [['ko_crac',.75*v,1.12],['lourd',.75*v,.82],['ko_foudre',.45*v,1.2,.02]]}
   case 'finRelease':{const v=ko.S.volume;return [['ko_depart',v,1,0,n],['ko_choc',.4*v,1.3,.01],[el+'_appel',.35*v,.9,.03]]}
   // Une sortie du cadre s'annonce ; un but, un panier ou un smash ont déjà leur bandeau et leur son.
   case 'finConfirm':return key==='ko'?[['ko_annonce',ko.S.volume,1,.3],['foule',.9*ko.S.volume,1,.1]]:[['foule',.6*ko.S.volume,1,.1]];
   // Arènes : objectifs, surfaces et public.
   case 'goal':return [['but',1],['foule',.95],['final',.45,.92],['voix_goal',1,1,.12]];
   case 'dunk':return [['panier',1],['foule',.95],['final',.45,.92],...(key==='call.basket'?[]:[['voix_dunk',1,1,.12]])];
   // Matchs de ballon. feel est l'événement complet : passe, frappe, smash ou retour parfait ; plus c'est fort, plus c'est grave.
   case 'touch':{
    const kind=game?.match?.kind,k=feel?.force||0,pitch=1.18-.3*k;
    if(feel?.set)return [['manchette',.9],['frappe_ballon',.25,1.3]];
    return [kind==='tennis'?['balle',.7+.3*k,pitch]:kind==='basket'?['rebond',.9,.8]:['frappe_ballon',.6+.4*k,pitch],...(k>.5?[['volee',.7*k,pitch]]:[]),...(feel?.smash?[['smash',.8],['lourd',.5,.8]]:[]),...(feel?.block?[['garde',.6]]:[]),...(feel?.perfect?[['charge_pleine',.45,1.25]]:[])];
   }
   case 'ballbounce':return [[game?.match?.kind==='tennis'?'balle':game?.match?.kind==='volley'?'reception':'rebond',.25+.4*n,game?.match?.kind==='tennis'?.7:1]];
   case 'point':return [['foule',.8],['sifflet',.5],['final',.35,.95]];
   case 'call':return feel?.call==='service'?[['sifflet',.45,1.1],['voix_service',.8,1,.1]]:[['voix_'+(feel?.call||'point'),1,1,['point','game'].includes(feel?.call)?.18:0],...(feel?.call==='game'?[['foule',1]]:[])];
   case 'ringout':return [['ko',.85],['foule',.8]];
   case 'post':case 'rim':return [['poteau',Math.min(1,.35+n*.7),type==='rim'?1.25:1]];
   case 'board':return [['poteau',.6,.75],['lourd',.35,1.2]];
   case 'net':return [['filet',Math.min(1,.4+n*.6)]];
   // Un même choc sonne selon le terrain : grillage de la cage, public de la roda, cloisons de papier du dojo.
   case 'wallhit':case 'splat':{const look=game?.map?.look;return look==='octogone'?[['grillage',.9],['lourd',.45,.85]]:look==='roda'?[['foule',.45,1.1],['lourd',.35,.9]]:[['lourd',.55,.85],['fissure',.3]]}
   case 'crack':return game?.map?.look==='tatami'?[['papier',.5,1.2]]:[['fissure',Math.min(1,.4+.15*n),1.15-.08*n]];
   case 'wallbreak':return game?.map?.look==='tatami'?[['papier',1],['foule',.3]]:[['mur_brise',1],['foule',.6],['lourd',.5,.7]];
   case 'spike':return [['smash',1],['foule',.9],['final',.4,.95]];
   case 'rally':return [['balle',Math.min(1,.55+.07*n),1+.04*Math.min(n,6)]];
   case 'roda':return [['berimbau',Math.min(1,.45+.1*n)]];
   case 'ramp':return [['skate',Math.min(1,.4+n)]];
   case 'spring':return [['ressort',Math.min(1,.3+n),1.15-.3*Math.min(n,.6)]];
   case 'rope':return [['corde',Math.min(1,.35+n*.8)]];
   case 'ropebreak':return [['corde',1,.7],['mur_brise',.45,1.4]];
   case 'walljump':return [['saut',.45,1.1],['pas',.4,.9]];
   // Spark Rebirth : un son par étape, chacun à la hauteur de l'athlète. Assez bas pour rester supportables à chaque vie.
   case 'rebirth':return {break:[['renait_brise',.6,pace[id]]],form:[['renait_orbe',.5,pace[id]]],build:[['renait_corps',.55]],ready:[['renait_pret',.55]],release:[['renait_lache',.6,pace[id]]],end:[['renait_fin',.3]]}[key]||[];
   // Jongle du chargement : chaque objet a sa frappe, plus sèche quand elle est bien placée.
   case 'juggle':{
    if(key==='perfect')return [['jongle_perfect',.6,1+.04*Math.min(n,9)]];
    const [name,speed]=juggles[key]||[];if(name)return [[name,.35+.5*n,speed*(1.08-.12*n)],['pas',.25*n]];
    return {palier:[['jongle_palier',.7,.9+.06*n]],feu:[['jongle_palier',.6,1.1],['voix_feu',1,1,.1]],fete:[['fete',1],['poulet',.7,.9,.5],['poulet',.7,1.2,1.1],['voix_annule',1,1,.35]],
     rate:[['jongle_rate',.6]],vide:[['souffle',.25,1.3]],pret:[['valider',.5,1.2],['voix_pret',.9,1,.08]],depart:[['charge_lache',.8],['souffle_lourd',.6,.8,.12],['final',.5,1.1,.3]]}[key]||[];
   }
   case 'rebuild':return [['armure',.5,.8]];
   // Mode Histoire. syllabe (n : hauteur) : le murmure du texte, quand la réplique n'est pas enregistrée (doublage.js).
   case 'syllabe':return [['hist_syllabe',.16,n]];
   // Un pas : key est la matière sous le pied (hikari.matiere).
   case 'foulee':{const [nom,k,v=1]={bois:['pas_parquet',1],carrelage:['pas_carrelage',.8],metal:['pas_metal',.7],sable:['pas_sable',.9],herbe:['pas_pelouse',.9],terre:['pas_pelouse',1,.86]}[key]||['pas_herbe',1];return [[nom,.3*n*k,v]]}
   case 'hist':return {passage:[['hist_passage',n],['souffle_lourd',.35*n,.7]],coeur:[['hist_battement',n]],spark:[['hist_spark',.7*n]],choc:[['hist_choc',n],['foudre_choc',.45*n,.8]],porte:[['hist_porte',n]],cloche:[['hist_cloche',n]],murmure:[['hist_murmure',n]],bravo:[['hist_bravo',n]],photo:[['hist_photo',n]],plat:[['hist_plat',n],['encre2',.5*n]],brouille:[['hist_brouille',n]],repere:[['charge_lache',.55*n,1.2],['ko_crac',.35*n,.8]],barres:[['lourd',.8*n,.7],['souffle_lourd',.6*n,.7]],
    // Spark Roll : le cristal sonne plus haut ou plus grave selon le coup (id), et deux prises alternent.
    de_monte:[['de_monte',.6*n]],de_frappe:[[id>1?'de_frappe':'de_frappe2',.75*n,id]],de_rebond:[['de_rebond',.7*n,id]],de_charge:[['charge_lache',.4*n,.8]],de_final:[['de_final',n],['final',.35*n,1.1]],de_chiffre:[['de_chiffre',.6*n]],de_reussi:[['de_reussi',.75*n]],de_rate:[['de_rate',.7*n]],de_critique:[['de_critique',.9*n]],de_desastre:[['de_desastre',.8*n]],grillage:[['grillage',n]],elan:[['saut',.6*n]],souffle:[['souffle_lourd',.7*n]],bip:[['de_chiffre',.6*n,1.4]],rideau:[['rideau',n]],aspirateur:[['aspirateur',.6*n]],disjoncteur:[['disjoncteur',n]],feuilles:[['papier',.5*n,1.2]],verre:[['boss_verre',.7*n]],bus:[['bus_part',.8*n]],klaxon:[['bus_klaxon',.6*n]]}[key]||[];
  }
  return [];
 }
 function sound(type,id=0,n=1,key='',feel=null){
  if(!ac||document.hidden||ac.state==='closed')return;
  const bus=['go','menu','win','announce','dial','overspark','dialGo','upgrade','surgeUp','versus','seconds','stamp'].includes(type)?'ui':type.startsWith('fin')?'ko':'match';
  const now=ac.currentTime;
  if(signals[type]&&cfg.fx)duckUntil=Math.max(duckUntil,now+signals[type]);
  syncMix();
  if(type==='announce')for(const src of voices)if(src.said){src.stop();voices.delete(src)}
  for(const [name,volume,speed=1,delay=0,pan=0] of mixFor(type,id,n,key,feel)){
   const route=type==='voix'?'parole':voiceBus(name)||bus,buffer=level[route]&&soundBank.get(takeOf(name));
   if(!buffer||voices.size>=38)continue;
   // Une seule basse à la fois : un combo rapide ne sature pas le grave.
   if(name==='grave'){if(now<lowUntil)continue;lowUntil=now+.16}
   const src=ac.createBufferSource(),env=ac.createGain();
   src.buffer=buffer;src.playbackRate.value=speed*(.96+Math.random()*.08);
   // Panoramique : le souffle traverse l'image vers le côté de l'éjection.
   const out=pan&&ac.createStereoPanner?ac.createStereoPanner():null;
   if(out){out.pan.setValueAtTime(-pan*.35,now+delay);out.pan.linearRampToValueAtTime(pan*.9,now+delay+.5);env.connect(out);out.connect(channels[route])}else env.connect(channels[route]);
   src.connect(env);env.gain.value=volume*.72;
   src.channel=route;src.said=type==='announce'||name.startsWith('annonce_');voices.add(src);
   src.onended=()=>{voices.delete(src);src.disconnect();env.disconnect();out?.disconnect()};
   src.start(now+delay);src.stop(now+delay+buffer.duration/src.playbackRate.value+.01);
  }
 }
 // Ambiance de l'arène (public, salle, chantier) sous le thème, en boucle sans le fondu de fin.
 let amb=null;
 function ambience(look){
  const name=look&&soundBank.has('amb_'+look)?'amb_'+look:null;
  if(amb&&(amb.name!==name||!level.match)){amb.env.gain.setTargetAtTime(0,ac.currentTime,.2);amb.src.stop(ac.currentTime+1);amb=null}
  if(amb||!name||!level.match||ac.state!=='running')return;
  const buffer=soundBank.get(name),src=ac.createBufferSource(),env=ac.createGain();
  src.buffer=buffer;src.loop=true;src.loopStart=.2;src.loopEnd=buffer.duration-.55;
  src.connect(env);env.connect(channels.match);env.gain.value=.32;src.onended=()=>{src.disconnect();env.disconnect()};
  src.start(ac.currentTime);amb={name,src,env,level:.32};
 }
 // Mode Histoire : les sons posés dans le décor. Chacun grandit en approchant et vient de son côté ; dehors, de jour, les oiseaux partout.
 const near=new Map();
 function places(){
  const want=new Map(),L=screenId==='aventure'&&story.on?recit.L:null,h=L&&recit.hero;
  if(h){
   const w=monde.eye.yaw;
   for(const s of L.sounds){const dx=s.x-h.x,dz=s.z-h.z,k=Math.max(0,1-Math.hypot(dx,dz)/s.r)**1.6*(s.k||1);if(k>.01&&k>(want.get(s.name)?.k||0))want.set(s.name,{k,pan:.7*(Math.cos(w)*dx-Math.sin(w)*dz)/(Math.hypot(dx,dz)+4)})}
   if(!L.def.interieur){const day=!Partie.sombre(recit.P);for(const [name,k] of [['oiseaux',day?.3:0],['feuillage',.22]])if(k>(want.get(name)?.k||0))want.set(name,{k,pan:0})}
  }
  for(const [name,v] of near)if(!want.has(name)||!level.match){v.env.gain.setTargetAtTime(0,ac.currentTime,.25);v.src.stop(ac.currentTime+1.4);near.delete(name)}
  if(!level.match||ac.state!=='running')return;
  for(const [name,{k,pan}] of want){
   let v=near.get(name);
   if(!v){
    const buffer=soundBank.get('amb_'+name);if(!buffer)continue;
    const src=ac.createBufferSource(),env=ac.createGain(),out=ac.createStereoPanner?.();
    src.buffer=buffer;src.loop=true;src.loopStart=.2;src.loopEnd=buffer.duration-.55;env.gain.value=0;src.connect(env);if(out){env.connect(out);out.connect(channels.match)}else env.connect(channels.match);
    src.onended=()=>{src.disconnect();env.disconnect();out?.disconnect()};src.start(ac.currentTime,.2+Math.random()*3);near.set(name,v={src,env,out});
   }
   v.env.gain.setTargetAtTime(.34*k,ac.currentTime,.12);v.out?.pan.setTargetAtTime(pan,ac.currentTime,.12);
  }
 }
 // Bourdonnement de charge, une boucle au plus par combattant : il monte et bat avec la charge, puis se tait au pas où elle s'arrête.
 const hums=[null,null];
 function holding(on){
  for(const i of [0,1]){
   const p=on&&game.ps[i],a=p?.act,spark=p?.reborn&&p.reborn.wait>0,live=(spark||a?.charging&&a.loadAt)&&level.match&&ac.state==='running',name=spark?'renait_souffle':'charge_boucle';
   let hum=hums[i];
   if(hum&&(!live||hum.name!==name)){hum.env.gain.setTargetAtTime(0,ac.currentTime,.008);hum.src.stop(ac.currentTime+.04);hum=hums[i]=null}
   if(!live)continue;
   if(!hum){
    const buffer=soundBank.get(name);if(!buffer)continue;
    const src=ac.createBufferSource(),env=ac.createGain();
    src.buffer=buffer;src.loop=true;src.channel='match';env.gain.value=0;src.connect(env);env.connect(channels.match);
    voices.add(src);src.onended=()=>{voices.delete(src);src.disconnect();env.disconnect()};
    src.start(ac.currentTime,spark?0:a.held%40/20);hum=hums[i]={src,env,name};
   }
   // Suspension : un souffle discret qui respire.
   if(spark){hum.src.playbackRate.setTargetAtTime(pace[p.id],ac.currentTime,.03);hum.env.gain.setTargetAtTime(.13+.05*Math.sin(p.reborn.wait*.1),ac.currentTime,.03);continue}
   const k=a.charge/60,full=k>=1;
   hum.src.playbackRate.setTargetAtTime(pace[p.id]*(full?1.5:.75+.65*k),ac.currentTime,.03);
   hum.env.gain.setTargetAtTime((.1+.26*k)*(1-(full?.22:.4*k)*(.5+.5*Math.sin(a.held*(full?.17:.25+.3*k)))),ac.currentTime,.02);
  }
 }
 // Le public d'un long échange : un murmure qui enfle frappe après frappe, et retombe au point.
 let stands=null;
 function tension(){
  const m=screenId==='fight'&&game?.match,on=m?.camps&&level.match&&ac.state==='running',k=on&&!m.wait?Math.max(0,Math.min(1,(m.rally-3)/13)):0;
  if(!on){if(stands){stands.env.gain.setTargetAtTime(0,ac.currentTime,.1);stands.src.stop(ac.currentTime+.6);stands=null}return}
  if(!stands){
   const buffer=k&&soundBank.get('amb_echange');if(!buffer)return;
   const src=ac.createBufferSource(),env=ac.createGain();src.buffer=buffer;src.loop=true;src.loopStart=.2;src.loopEnd=buffer.duration-.55;env.gain.value=0;src.connect(env);env.connect(channels.match);src.onended=()=>{src.disconnect();env.disconnect()};src.start(ac.currentTime);stands={src,env};
  }
  stands.env.gain.setTargetAtTime(.5*k,ac.currentTime,k?.5:.25);stands.src.playbackRate.setTargetAtTime(1+.08*k,ac.currentTime,.5);
 }
 // Le feu de l'écran d'intensité : une boucle qui grossit avec les flammes.
 let fire=null;
 function furnace(){
  const on=screenId==='intensity'&&ac.state==='running'&&level.ui,k=on?arcade.heat:0;
  if(!on){if(fire){fire.env.gain.setTargetAtTime(0,ac.currentTime,.08);fire.src.stop(ac.currentTime+.5);fire=null}return}
  if(!fire){
   const buffer=soundBank.get('jauge_flamme');if(!buffer)return;
   const src=ac.createBufferSource(),env=ac.createGain();src.buffer=buffer;src.loop=true;env.gain.value=0;src.connect(env);env.connect(channels.ui);src.onended=()=>{src.disconnect();env.disconnect()};src.start(ac.currentTime);fire={src,env};
  }
  fire.env.gain.setTargetAtTime(.02+.5*k*k,ac.currentTime,.08);fire.src.playbackRate.setTargetAtTime(.7+.6*k,ac.currentTime,.08);
 }
 // Les thèmes de l'histoire s'éteignent en douceur et reprennent où ils en étaient : on ne réentend pas l'ouverture à chaque porte.
 const tales=new Set(['ville','academie','mystere']),heard={};
 function stopSong(){
  if(!song)return;
  const slow=tales.has(song.name)&&screenId==='aventure',{start,end}=songs[song.name];
  if(tales.has(song.name)){const t=song.from+ac.currentTime-song.at;heard[song.name]=t<end?t:start+(t-start)%(end-start)}
  song.env.gain.setTargetAtTime(0,ac.currentTime,slow?.5:.06);song.src.stop(ac.currentTime+(slow?2.5:.4));song=null;
 }
 // Chaque thème joue son ouverture, puis tourne entre les points trouvés par sons/musique.py.
 function music(){
  if(!ac||ac.state==='closed')return;
  syncMix();
  // En pause, le thème du combat continue en silence.
  const playing=screenId==='fight'||screenId==='replay';
  holding(playing);
  if(screenId==='pause'||screenId==='intro'||screenId==='boot'&&!song||!song&&ac.currentTime<reelSound.until)return;
  const last=arcade.on&&arcade.final,name=last?'finale':playing?(game.stage%2?'cour':'toit'):arcade.on?'arcade':story.on?story.theme??'ville':'menu';
  furnace();tension();
  ambience(playing&&(game.map?.look==='parc'?'oiseaux':game.map?.look));
  places();
  // Fin de la première configuration : le thème s'éteint avant le film d'ouverture.
  const hush=screenId==='setup'&&setup.leaving;
  if(song&&(song.name!==name||hush||screenId==='fight'&&intro>30))stopSong();
  if(ac.state!=='running'||!level.music||hush)return;
  if(!song){
   const buffer=songBank.get(name);
   if(!buffer)return;
   const src=ac.createBufferSource(),env=ac.createGain();
   src.buffer=buffer;src.loop=true;src.loopStart=songs[name].start;src.loopEnd=songs[name].end;
   src.channel='music';src.connect(env);
   // Le thème de l'Arcade s'ouvre avec l'intensité : étouffé et posé à 0, plein et pressé à 10.
   const veil=name==='arcade'?ac.createBiquadFilter():null;if(veil){env.connect(veil);veil.connect(channels.music)}else env.connect(channels.music);
   src.onended=()=>{src.disconnect();env.disconnect();veil?.disconnect()};
   const from=tales.has(name)&&heard[name]||0;src.start(ac.currentTime,from);song={name,src,env,veil,from,at:ac.currentTime};
  }
  // La dernière vie accélère le thème ; l'entraînement le laisse en retrait.
  const training=playing&&game.mode===2;
  const heat=song.veil?Math.round(arcade.heat*50)/50:0,rate=song.veil?.95+.12*heat:playing&&!training&&game.ps.some(p=>p.lives===1&&!(arcade.on&&p.i))?1.06:1,gain=training?.6:song.veil?.6+.4*heat:1;
  if(song.veil&&song.heat!==heat)song.veil.frequency.setTargetAtTime(700*28**(song.heat=heat),ac.currentTime,.2);
  if(song.rate!==rate)song.src.playbackRate.setTargetAtTime(song.rate=rate,ac.currentTime,.15);
  if(song.gain!==gain)song.env.gain.setValueAtTime(song.gain=gain,ac.currentTime);
 }
 // Baisse de la musique, de l'ambiance (aux trois quarts) et des bruitages pendant le zoom de KO.
 function duck(seconds,db){
  if(!ac)return;
  koUntil=ac.currentTime+seconds;koGain=10**(-db/20);ambGain=10**(-db*.75/20);syncMix();
 }
 // Voix d'un combattant (doublage.js) : hauteur intacte, une à la fois par côté. La précédente s'efface en 50 ms au lieu d'être tranchée.
 function fadeVocal(seat){for(const src of voices)if(src.seat===seat){src.env.gain.setTargetAtTime(0,ac.currentTime,.015);src.stop(ac.currentTime+.06);src.seat=null}}
 // Toujours sur le volume des voix, où que le jeu l'appelle.
 function vocal(buffer,{seat=0,volume=1,delay=0,pan=0,line=false}){
  if(!ac||document.hidden||ac.state==='closed')return false;
  fadeVocal(seat);
  // Une réplique baisse la musique le temps d'être dite, pas les coups.
  if(line&&cfg.speech)duckUntil=Math.max(duckUntil,ac.currentTime+delay+buffer.duration);
  syncMix();const bus='parole';if(!level[bus])return false;
  const src=ac.createBufferSource(),env=ac.createGain(),out=pan&&ac.createStereoPanner?ac.createStereoPanner():null;
  src.buffer=buffer;env.gain.value=volume*.8;src.connect(env);if(out){out.pan.value=pan;env.connect(out);out.connect(channels[bus])}else env.connect(channels[bus]);
  Object.assign(src,{channel:bus,seat,env});voices.add(src);src.onended=()=>{voices.delete(src);src.disconnect();env.disconnect();out?.disconnect()};
  src.start(ac.currentTime+delay);src.stop(ac.currentTime+delay+buffer.duration+.01);return true;
 }
 // Bande-son de l'ouverture : musique et bruitages suivent chacun leur réglage de volume. play rend l'horloge du son, que le film suit.
 const reelSound={until:0,parts:[],
  play(){
   const list=[['music','ouv_musique'],['match','ouv_effets']].map(([k,name])=>[k,soundBank.get(name)]);
   if(!ac||ac.state!=='running'||document.hidden||list.some(([,b])=>!b))return null;
   syncMix();const at=ac.currentTime+.06;
   this.parts=list.map(([channel,buffer])=>{const src=ac.createBufferSource(),env=ac.createGain();src.buffer=buffer;src.channel=channel;src.connect(env);env.connect(channels[channel]);
    voices.add(src);src.onended=()=>{voices.delete(src);src.disconnect();env.disconnect()};src.start(at);return {src,env}});
   this.until=at+16.6;return ()=>ac.currentTime-at;
  },
  // Film passé : le son s'efface en un souffle. Film terminé : la dernière résonance s'éteint seule.
  stop(){if(!ac||ac.currentTime>this.until-1)return;for(const {src,env} of this.parts){env.gain.setTargetAtTime(0,ac.currentTime,.05);src.stop(ac.currentTime+.3)}this.parts=[];this.until=ac.currentTime+.25}
 };
 return {audioOn,sound,music,duck,reelSound,vocal,fadeVocal};
})();


