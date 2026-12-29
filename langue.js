'use strict';
// LANGUES. Tout texte vu par le joueur est une clé (« menu.arcade ») écrite dans locales/<langue>.js ; les tables du jeu ne gardent que la clé
// et tr() la lit au moment d'afficher : changer de langue ne redémarre rien, et le duel ne dépend jamais de ce qui est écrit.
// Ajouter une langue : une ligne ici, un fichier locales/xx.js, un fichier voix/xx-data.js (facultatif) et leurs <script> dans index.html.
// dir:'rtl' retourne le sens d'écriture ; font passe devant les polices du jeu quand elles n'ont pas les caractères.
const languages={fr:{name:'Français'},en:{name:'English'}},locales={},voiceTakes={};
const region=typeof navigator!=='undefined'&&navigator.language||'fr';
// cfg.lang et cfg.voice valent '' tant que le joueur n'a rien choisi : la langue du navigateur décide, l'anglais pour qui n'a pas la sienne.
const spoken=l=>languages[l]?l:'';
const language=()=>typeof cfg!=='undefined'&&spoken(cfg.lang)||spoken(region.slice(0,2).toLowerCase())||'en';
// Langue du doublage général : annonceur, narration, Dr Kanda… En ORIGINAL (cfg.voice==='vo'), elle suit la langue des textes.
const voiceLanguage=()=>{const l=spoken(cfg.voice)||language();return voiceTakes[l]?l:'en'};
// Les sous-titres d'une réplique enregistrée peuvent être dans une troisième langue.
const subtitleLanguage=()=>typeof cfg!=='undefined'&&spoken(cfg.subLang)||language();
const subtitle=key=>subtitleLanguage()===language()?tr(key):locales[subtitleLanguage()][key]??tr(key);
// Langue des combattants : la leur en ORIGINAL, sinon celle du doublage. voiceChoices et setVoiceLanguage suffisent à un écran de réglage.
const voiceChoices=['vo','fr','en'],castLanguage=()=>cfg.voice==='vo'?'vo':voiceLanguage(),voiceChoice=()=>voiceChoices.includes(cfg.voice)?cfg.voice:voiceLanguage();
const voiceChoiceName=v=>v==='vo'?tr('options.voice_original'):languages[v].name;
// Une variante régionale (locales/en-GB) ne contient que ses différences.
const phrase=key=>{const l=language(),near=region.toLowerCase().startsWith(l)&&locales[region];return near&&near[key]||locales[l][key]};
// tr('clé',{n:3}) : {n} est remplacé, les nombres prennent l'écriture de la langue, et n choisit entre clé.one et clé.other.
// Une clé composée « move.implosion|3 » porte ses propres valeurs {0}, {1}… : c'est ainsi que le duel nomme un coup sans connaître la langue.
// Ce qui n'est pas une clé (un nom propre, un nom donné par le joueur) ressort tel quel.
// tr et non t : dans tout le jeu, t est le temps.
function tr(key,values){
 const parts=typeof key==='string'&&key.includes('|')?key.split('|'):null;
 const whole=key;if(parts){key=parts[0];values=parts.slice(1).map(x=>tr(x))}
 let text=phrase(key);
 if(text===undefined&&values?.n!==undefined)text=phrase(key+'.'+new Intl.PluralRules(language()).select(values.n))??phrase(key+'.other');
 if(text===undefined)return whole;
 return values?text.replace(/\{(\w+)\}/g,(all,k)=>values[k]===undefined?all:typeof values[k]==='number'?formatLocalizedNumber(values[k]):values[k]):text;
}
const formats=new Map();
function formatLocalizedNumber(value,digits){
 const id=language()+digits;
 if(!formats.has(id))formats.set(id,new Intl.NumberFormat(language(),digits===undefined?{maximumFractionDigits:2}:{minimumFractionDigits:digits,maximumFractionDigits:digits}));
 return formats.get(id).format(value);
}
const formatLocalizedTime=seconds=>tr('time.clock',{m:String(Math.floor(seconds/60)),s:String(Math.floor(seconds%60)).padStart(2,'0')});
// Polices : celles du jeu, précédées de celle de la langue s'il en faut une.
const typeface=family=>(languages[language()].font?languages[language()].font+', ':'')+family;
function dressPage(){
 const root=document.documentElement;root.lang=language();root.dir=languages[language()].dir||'ltr';
 document.title=tr('page.title');document.querySelector('main')?.setAttribute('aria-label',tr('page.help'));
}
// Prise d'un personnage pour un événement, ou null : 'name', son nom crié par l'annonceur ; 'intro', sa réplique d'entrée.
const voiceNames=['nael','aya','teo','malo','yara','lin','arun','mako','ewan','venus','alessia','chimere'];
const getLocalizedVoice=(character,event)=>{const name=({name:'voix_',intro:'dit_'})[event]+voiceNames[character];return soundBank.has(name)?name:null};
function setLanguage(l){cfg.lang=l;save();dressPage();loadVoices();if(typeof doublage!=='undefined')doublage.prepare()}
function setVoiceLanguage(l){cfg.voice=l;save();loadVoices();if(typeof doublage!=='undefined'){doublage.hush();doublage.prepare()}}
