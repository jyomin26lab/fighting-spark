'use strict';
// node tests/doublage.cjs — voix des combattants : réglage, repli, priorités, silences. Aucun son réel n'est joué.
const fs=require('node:fs'),assert=require('node:assert/strict'),read=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
const code=['langue.js','locales/fr.js','locales/en.js','locales/en-GB.js','input.js','voix/fr-data.js','voix/en-data.js','voix/vo-data.js','voix/cris-data.js','voix/distribution.js','doublage.js'].map(read).join('\n');
const world=(stored,region='fr-FR')=>new Function('stored','navigator','clamp',`
 const localStorage={getItem:()=>stored,setItem(k,v){stored=v}},document={documentElement:{},querySelector(){}};addEventListener=()=>{};let now=100;const performance={now:()=>now*1000};
 const window={OfflineAudioContext:1},played=[],decode=(bank,name,data)=>{bank.set(name,{name,duration:1});return Promise.resolve()};
 const vocal=(buffer,o)=>{played.push({name:buffer.name,...o});return true},fadeVocal=()=>{},loadVoices=()=>{},story={on:false};let screenId='fight',score=[0,0],casting=null;
 ${code}
 return {cfg,doublage,played,voiceCast,voiceNames,voiceTakes,voiceChoices,castLanguage,voiceLanguage,language,setVoiceLanguage,setLanguage,story,phrase,readSettings,wait:s=>{now+=s},set casting(v){casting=v},set screen(v){screenId=v},set score(v){score=v}}`)(stored,{language:region},(x,a,b)=>Math.min(b,Math.max(a,x)));
const duel=(a,b,more)=>({ids:[a,b],mode:1,winner:-1,ps:[{x:-3},{x:3}],...more}),lang=p=>p.name.split('/')[0];
(async()=>{
// Réglage : ORIGINAL pour un nouveau joueur, rien ne change pour les autres, et la langue des textes n'y touche pas.
assert.equal(world(null).cfg.voice,'vo');
for(const [was,now] of [[undefined,''],['',''],['fr','fr'],['en','en'],['vo','vo'],['xx','']])assert.equal(world(JSON.stringify({lang:'en',voice:was})).cfg.voice,now,'voix '+was);
{const w=world(null);for(const v of w.voiceChoices)for(const l of ['fr','en']){w.setLanguage(l);w.setVoiceLanguage(v);assert.equal(w.language(),l);assert.equal(w.castLanguage(),v);assert.equal(w.voiceLanguage(),v==='vo'?l:v,'narration');assert.equal(w.readSettings().voice,v,'réglage non retenu')}}

// Distribution : chaque fiche est complète et chaque combattant a toutes ses phrases, dans sa langue et dans les deux doublages, et tous ses cris.
const w=world(null),fields=['nationality','hometown','nativeLanguage','nativeLocale','accent','voiceId','voiceModel','voiceSettings','vocalPersonality','fallbackVoice','subtitleKey'];
const events={choix:2,debut:2,coup:2,ultime:2,nargue:3,victoire:3,defaite:2,rival:1,chimere:1},cries={leger:4,fort:3,charge:2,mal:4,lourd:2,ejecte:2,ko:2};
for(const who of w.voiceNames){
 const card=w.voiceCast[who],boss=who==='chimere';for(const f of fields)assert(f in card,who+' '+f);if(!boss)assert(w.voiceCast[card.rival],who+' sans rival');
 for(const l of ['fr','en',...(boss?[]:['vo'])])for(const [e,n] of Object.entries(boss?{choix:1,debut:1,ultime:1,victoire:1,defaite:1}:events))for(let i=1;i<=n;i++)assert(w.voiceTakes[l]['mot_'+who+'_'+e+i],l+' '+who+' '+e+i);
 for(const l of boss?['cris']:['vo','cris'])for(const [e,n] of Object.entries(cries))for(let i=1;i<=n;i++)assert(w.voiceTakes[l]['cri_'+who+'_'+e+i],l+' cri '+who+' '+e+i);
 for(const l of ['fr','en']){w.setLanguage(l);assert(w.phrase(card.hometown));for(const e of ['debut1','victoire1','defaite1',...(boss?[]:['rival1','chimere1'])])assert(w.phrase(card.subtitleKey+e),card.subtitleKey+e)}
}
// Repli : prise d'origine absente, le doublage parle ; CHIMÈRE-09 garde le sien.
w.setLanguage('fr');w.setVoiceLanguage('vo');
assert.equal(w.doublage.source('mot_aya_ultime1')[0],'vo/mot_aya_ultime1');delete w.voiceTakes.vo.mot_aya_ultime1;assert.equal(w.doublage.source('mot_aya_ultime1')[0],'fr/mot_aya_ultime1');
delete w.voiceTakes.vo.cri_aya_ko1;assert.equal(w.doublage.source('cri_aya_ko1')[0],'cris/cri_aya_ko1');
assert.equal(w.doublage.source('mot_chimere_ultime1')[0],'fr/mot_chimere_ultime1');assert.equal(w.doublage.source('rien'),null);
w.setVoiceLanguage('en');assert.equal(w.doublage.source('mot_lin_ultime1')[0],'en/mot_lin_ultime1');assert.equal(w.doublage.source('cri_malo_ko1')[0],'cris/cri_malo_ko1');
// Malo a son interprète français : en français il garde ses propres cris, les autres non.
w.setVoiceLanguage('fr');assert.equal(w.doublage.source('mot_malo_ultime1')[0],'fr/mot_malo_ultime1');assert.equal(w.doublage.source('cri_malo_ko1')[0],'vo/cri_malo_ko1');assert.equal(w.doublage.source('cri_teo_ko1')[0],'cris/cri_teo_ko1');w.setVoiceLanguage('vo');

// En combat. Chacun sa langue, jamais deux fois la même prise de suite, et une petite plainte ne coupe pas un ultime.
const g=duel(4,5);await w.doublage.prepare(g.ids);
let old='';for(let k=0;k<30;k++){w.wait(9);w.doublage.event(g,{type:'ult',i:1});const p=w.played.at(-1);assert(/^vo\/mot_lin_ultime/.test(p.name)&&p.line&&p.seat===1);assert.notEqual(p.name,old);old=p.name;const n=w.played.length;for(let q=0;q<20;q++)w.doublage.event(g,{type:'hit',i:1,famille:'leger',intensite:.2});assert.equal(w.played.length,n,'un ultime coupé par une plainte')}
w.wait(9);w.doublage.event(g,{type:'ko',i:0});assert(/cri_yara_ko/.test(w.played.at(-1).name)||/nargue/.test(w.played.at(-1).name));
// Une rafale de coups ne fait pas parler : ni phrase, ni cri à chaque impact.
{w.wait(20);const n=w.played.length;for(let k=0;k<60;k++){w.wait(.1);w.doublage.event(g,{type:'swish',i:0,key:'light1'})}const heard=w.played.slice(n);assert(heard.length&&heard.length<12,heard.length+' cris en 6 s');assert(heard.every(p=>!p.line))}
{const n=w.played.length;w.cfg.speech=0;w.wait(9);w.doublage.event(g,{type:'ult',i:0});assert.equal(w.played.length,n);w.cfg.speech=7}
// Un duel n'est jamais modifié par ses voix.
{const f=duel(0,2);for(const p of f.ps)Object.freeze(p);Object.freeze(f.ps);Object.freeze(f);await w.doublage.prepare([0,2]);for(const type of ['ult','cast','swish','charge','release','break','finish','hit','ko'])w.doublage.event(f,Object.freeze({type,i:0,key:'heavyF',power:1,famille:'lourd',intensite:.9}))}
// Le corps prêté au héros de l'Histoire ne lui donne pas la voix du combattant ; son coach, lui, garde la sienne.
{const n=w.played.length;w.casting=[{key:'x'},null];w.wait(9);w.doublage.event(duel(0,2),{type:'ult',i:0});assert.equal(w.played.length,n);w.doublage.event(duel(0,2),{type:'ult',i:1});assert(/mot_teo_ultime/.test(w.played.at(-1).name));w.casting=null}
// Début et fin : les rivaux se parlent, les sous-titres suivent les textes et s'éteignent avec leur réglage.
w.doublage.hush();w.wait(9);w.doublage.open(duel(0,2));assert(/mot_(nael|teo)_rival1/.test(w.played.at(-1).name));w.wait(1);assert.match(w.doublage.caption()[0],/^voice\.(nael|teo)_rival1$/);
w.wait(9);assert.equal(w.doublage.caption(),null);
{w.cfg.subs=false;w.doublage.hush();w.doublage.open(duel(0,2));w.wait(1);assert.equal(w.doublage.caption(),null);w.cfg.subs=true}
{w.doublage.hush();w.wait(9);const n=w.played.length;w.doublage.filmed=true;w.doublage.open(duel(0,2,{ids:[0,0]}));assert.equal(w.played.length,n,'une entrée filmée a déjà parlé');w.story.on=true;w.doublage.filmed=false;w.doublage.open(duel(0,2));assert.equal(w.played.length,n);w.story.on=false}
{w.screen='results';w.wait(9);w.doublage.finish(duel(0,2,{winner:0}),2);const p=w.played.at(-1);assert(/mot_nael_victoire/.test(p.name)&&p.delay===2);w.doublage.hush()}
// Coachs : leurs sept répliques, dans la langue choisie.
for(const who of w.voiceNames.slice(0,9))for(const k of [1,2,3,4,'fin','visite'].map(s=>'coach_'+who+'_'+s).concat('coach_plus_tard'))assert(w.doublage.line(who,k),who+' '+k);
assert.equal(w.doublage.line('kanda','coach_nael_1'),null);
console.log('Doublage OK • '+w.voiceNames.length+' voix, '+w.voiceChoices.length+' réglages');
})().catch(e=>{console.error(e);process.exit(1)});
