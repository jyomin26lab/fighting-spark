'use strict';
// node tests/sound.cjs — horloge audio simulée, aucune sortie matérielle requise.
const fs=require('node:fs');
const assert=require('node:assert/strict');
const text=['langue.js','sounds-data.js','voix/fr-data.js','voix/en-data.js','music-data.js','ouverture-son.js','sound.js'].map(f=>fs.readFileSync(__dirname+'/../'+f,'utf8')).join('\n');
globalThis.ko={S:{volume:1}};globalThis.arcade={on:false,final:false,heat:.3};
globalThis.story={on:false,theme:null};globalThis.recit={L:null,hero:null,P:{heure:'matin'}};globalThis.Partie={sombre:p=>p.heure==='soir'};globalThis.monde={eye:{yaw:0}};
const env=new Function('document','window','cfg','game',`
 const BOSS=10,navigator={language:'fr-FR'},save=()=>{};let screenId='home',intro=0,tape={paused:false};
 ${text}
 return {audioOn,sound,music,duck,game,cfg,soundBank,songs,songBank,soundsReady,samples,openingSound,voiceTakes,setVoiceLanguage,get ctx(){return ac},
  scene(name,count=0,paused=false){screenId=name;intro=count;tape.paused=paused;music()}}
`);
class Param{
 constructor(){this.value=0}
 setValueAtTime(v,t){assert(Number.isFinite(v+t));this.value=v}
 setTargetAtTime(v,t,d){assert(d>0);this.setValueAtTime(v,t)}
 linearRampToValueAtTime(v,t){this.setValueAtTime(v,t)}
 exponentialRampToValueAtTime(v,t){assert(v>0);this.setValueAtTime(v,t)}
}
class AudioNode{
 connect(node){this.target=node;return node}
 disconnect(){this.target=null}
}
class Context {
 constructor(){
  this.state='running';this.sampleRate=48000;this.currentTime=1;
  this.sources=[];this.destination={};this.buses=[];
 }
 createDynamicsCompressor(){return Object.assign(new AudioNode(),{threshold:{},attack:{},release:{},ratio:{}})}
 createWaveShaper(){return new AudioNode()}
 createBuffer(n,size,rate){
  const data=Array.from({length:n},()=>new Float32Array(size));
  return {duration:size/rate,getChannelData:i=>data[i]};
 }
 createGain(){
  const g=Object.assign(new AudioNode(),{gain:new Param()});
  if(this.buses.length<4)this.buses.push(g);
  return g;
 }
 createBiquadFilter(){return Object.assign(new AudioNode(),{frequency:new Param(),Q:{}})}
 createOscillator(){
  const ctx=this;
  return Object.assign(new AudioNode(),{
   frequency:new Param(),
   start(t,offset=0){assert(t>=ctx.currentTime);this.begin=t;this.offset=offset;ctx.sources.push(this)},
   stop(t=ctx.currentTime){assert(Number.isFinite(t));this.end=t}
  });
 }
 createBufferSource(){return Object.assign(this.createOscillator(),{playbackRate:new Param()})}
 resume(){this.state='running';return Promise.resolve()}
 advance(s){
  this.currentTime+=s;
  for(const a of this.sources)if(a.end<=this.currentTime&&a.target)a.onended();
 }
}
// Décodage simulé : la durée suit le poids du fichier.
class OfflineAudioContext{
 decodeAudioData(data){assert.equal(Buffer.from(data.slice(0,4)).toString(),'OggS');return Promise.resolve({duration:Math.min(1.9,data.byteLength/9000)})}
}
async function create(AudioContext=Context){
 const doc={hidden:false,addEventListener(key,handler){this[key]=handler}};
 const api=env(doc,{AudioContext,OfflineAudioContext},{fx:7,speech:7,calls:7,master:10,music:4,lang:'fr',voice:''},{stage:0,ps:[{lives:3},{lives:3}],mode:1});
 await api.soundsReady;return {doc,api}
}
(async()=>{
for(const fail of [null,class {constructor(){throw Error('Indisponible')}}]){
 const {api}=await create(fail);api.audioOn();api.sound('start');api.music();assert.equal(api.ctx,null);
}
const {doc,api}=await create();
api.sound('jump');api.music();assert.equal(api.ctx,null);
api.audioOn();const ctx=api.ctx;assert(ctx);
ctx.state='suspended';api.audioOn();assert.equal(ctx.state,'running');
assert.equal(ctx,api.ctx);
const mix=()=>ctx.buses.map(g=>g.gain.value);
assert.deepEqual(mix(),[.4,.7,.7,.7]);
const voices=(type,id=0,n=1,key='')=>{
 const begin=ctx.sources.length;api.sound(type,id,n,key);
 const notes=ctx.sources.slice(begin);
 ctx.advance(2);
 return notes.map(v=>[v.channel,v.type,v.frequency.value,+(v.end-v.begin).toFixed(3)]);
};
api.scene('fight');
const cues='dial overspark dialGo upgrade surgeUp versus seconds stamp charge full release fizzle menu go count start ready ult sudden win jump dodge swish grip turn dribble bounce pass catch land block clash break combo finish hit ko cast warp reflect quake slam seal detonate rhythm volley bolt swap surge shatter gain barrage splash geyser stroke bubble trap pop flag pot plunge goal dunk ringout post rim board net wallhit splat crack wallbreak rope ropebreak walljump rebuild spike rally roda ramp spring'.split(' ');
for(const key of cues)assert(voices(key).length,key);
assert.notDeepEqual(voices('ko'),voices('win'));
assert.notDeepEqual(voices('ult'),voices('ready'));
// Chaque prise existe et sert ; chaque élément garde sa propre voix ; la direction change la hauteur.
const used=new Set(),names=new Map([...api.soundBank].map(([name,buffer])=>[buffer,name]));
assert.equal(names.size,Object.keys({...api.samples,...api.openingSound,...api.voiceTakes.fr}).filter(k=>!/^(mot|cri|rec)_/.test(k)).length);
// Annonceur : chaque annonce a sa voix, une nouvelle coupe la précédente, et le vainqueur est suivi de son nom.
for(const key of 'choix terrain arcade adversaire finale continuer bravo perdu temps ko joueur1 joueur2 vainqueur game'.split(' ')){const b=ctx.sources.length;assert(voices('announce',11,.1,key).length,key);for(const v of ctx.sources.slice(b))used.add(names.get(v.buffer))}
{const b=ctx.sources.length;api.sound('announce',3,.1,'vainqueur');const [said,name]=ctx.sources.slice(b);assert.equal(names.get(name.buffer),'voix_malo');assert(name.begin>said.begin);
 api.sound('announce',0,.1,'terrain');assert(said.end<=ctx.currentTime&&name.end<=ctx.currentTime);ctx.advance(3)}
for(const key of ['adversaire','finale']){const b=ctx.sources.length;api.sound('versus',0,1,key);for(const v of ctx.sources.slice(b))used.add(names.get(v.buffer));ctx.advance(3)}
// READY, SET, GO! : la voix de l'annonceur sur le signal.
for(const [type,key] of [['count','ready'],['count','set'],['start','go']]){const b=ctx.sources.length;assert.equal(voices(type,0,1,key).length,2,key);for(const v of ctx.sources.slice(b))used.add(names.get(v.buffer))}
// Jongle du chargement : chaque objet a sa frappe, chaque événement son signal.
for(const key of [...new Set([...require('node:fs').readFileSync(__dirname+'/../chargement.js','utf8').matchAll(/son:'(\w+)'/g)].map(m=>m[1])),'perfect','palier','feu','fete','rate','vide','pret','depart']){const b=ctx.sources.length;assert(voices('juggle',0,1,key).length,key);for(const v of ctx.sources.slice(b))used.add(names.get(v.buffer))}
// Spark Rebirth : chaque étape a son son.
for(const key of ['break','form','build','ready','release','end']){const b=ctx.sources.length;assert(voices('rebirth',5,1,key).length,key);for(const v of ctx.sources.slice(b))used.add(names.get(v.buffer))}
// Zoom de KO : couches superposées sur la même horloge, bus dédié, souffle panoramique, annonce seulement pour une sortie du cadre.
{const at=ctx.currentTime,begin=ctx.sources.length;api.sound('finImpact',5);const layers=ctx.sources.slice(begin);
 assert.equal(layers.length,5);assert(layers.every(v=>v.channel==='ko'&&v.begin>=at&&v.begin<=at+.05));
 for(const v of layers)used.add(names.get(v.buffer));ctx.advance(4);
 for(const [type,key] of [['finCritical',''],['finRelease',''],['finConfirm','ko'],['finConfirm','goal']]){const b=ctx.sources.length;api.sound(type,2,1,key);const l=ctx.sources.slice(b);assert(l.length,type);for(const v of l)used.add(names.get(v.buffer));ctx.advance(3)}
 const b=ctx.sources.length;api.sound('finConfirm',0,1,'goal');assert(!ctx.sources.slice(b).some(v=>names.get(v.buffer)==='ko_annonce'));ctx.advance(3)}
// Les chocs contre la cage, la roda et les cloisons de papier changent de son selon le terrain.
for(const look of ['octogone','roda','tatami']){api.game.map={look};for(const key of ['wallhit','crack','wallbreak']){const begin=ctx.sources.length;voices(key);for(const a of ctx.sources.slice(begin))used.add(names.get(a.buffer))}}
delete api.game.map;
// Matchs de ballon : passe, frappe, smash, contre, retour parfait sur chaque terrain ; annonces parlées.
for(const kind of ['volley','tennis','basket','foot']){api.game.match={kind};for(const [type,e] of [['touch',{set:1,force:.3}],['touch',{force:.9,smash:1}],['touch',{force:.6,block:1,perfect:1}],['ballbounce',null],['point',null],...['service','match','perfect','smash','block','out','point','game','fault'].map(call=>['call',{call}])]){
 const b=ctx.sources.length;api.sound(type,0,1,'side',e);const l=ctx.sources.slice(b);assert(l.length,kind+' '+type);for(const v of l)used.add(names.get(v.buffer));ctx.advance(3)}}
// Volley et tennis : chaque surface, chaque geste et chaque point a son son ; le murmure du public suit l'échange.
{const heard=(kind,type,e,n=.9)=>{api.game.match={kind,camps:true,rally:0,wait:0};const b=ctx.sources.length;api.sound(type,7,n,'side',e);const l=ctx.sources.slice(b).map(v=>names.get(v.buffer));assert(l.length&&l.every(Boolean),kind+' '+type);l.forEach(k=>used.add(k));ctx.advance(3);return l};
 for(const kind of ['volley','tennis']){for(const [type,e] of [['touch',{set:1}],['touch',{force:.2}],['touch',{force:.9,smash:1,save:1,perfect:1,block:1}],['bank',{aura:3}],['bank',{roof:1,aura:-1}],['ballbounce',null],['net',null],['dive',{}],['slide',{}],['arm',{}],['super',{step:'hold'}],['super',{step:'go'}],['point',{grade:0,why:'out',aura:-1}],['point',{grade:4,aura:2}]])heard(kind,type,e);
  assert.notDeepEqual(heard(kind,'bank',{roof:1,aura:-1}),heard(kind,'bank',{aura:-1}))}
 assert.notDeepEqual(heard('volley','bank',{aura:-1}),heard('tennis','bank',{aura:-1}));
 const loops=()=>ctx.sources.filter(v=>v.target&&names.get(v.buffer)==='amb_echange').length;
 api.game.match={kind:'volley',camps:true,rally:12,wait:0};api.scene('fight');assert.equal(loops(),1);api.scene('results');ctx.advance(1);assert.equal(loops(),0);api.scene('fight');ctx.advance(1)}
delete api.game.match;
for(const key of [...cues,...'tread conjure coreopen corehit rupture breach assimilate'.split(' ')])for(let i=0;i<12;i++)for(const n of [1,3,24])for(const move of ['','special','heavy','ult']){
 const begin=ctx.sources.length;voices(key,i,n,move);
 for(const a of ctx.sources.slice(begin))used.add(names.get(a.buffer));
}
// Venus : chaque accessoire a son bruit, chaque pigment sa hauteur.
for(const key of 'prisme rayon toupie parfum bris brume palette touche poudrier lotus eclos couronne houppe retouche'.split(' ')){const b=ctx.sources.length;assert(voices(key,9,1).length,key);for(const v of ctx.sources.slice(b))used.add(names.get(v.buffer));ctx.advance(3)}
{const rates=[1,0,2,3,4].map(pigment=>{const b=ctx.sources.length;api.sound('pigment',9,1,'',{pigment});ctx.advance(3);return ctx.sources[b].playbackRate.value});assert(rates.every((r,i)=>!i||r>rates[i-1]),'hauteur des pigments')}
// Alessia : chaque chose peinte a son bruit.
for(const key of 'bille bond tache fresque pierre effrite bras ruban vague coupole griffes ancre'.split(' ')){const b=ctx.sources.length;assert(voices(key,10,1).length,key);for(const v of ctx.sources.slice(b))used.add(names.get(v.buffer));ctx.advance(3)}
// Mode Histoire : chaque son demandé par ses fichiers existe.
{const fs=require('node:fs'),dir=__dirname+'/../story/',code=fs.readdirSync(dir,{recursive:true}).filter(f=>f.endsWith('.js')).map(f=>fs.readFileSync(dir+f,'utf8')).join('\n'),keys=new Set([...code.matchAll(/sound\('hist',0,[^,]+,'(\w+)'\)|'(de_\w+)'/g)].map(m=>m[1]||m[2]));assert(keys.size>4);
 for(const [type,key] of [...[...keys].map(k=>['hist',k]),...['bois','dalle','carrelage','metal','sable','herbe','terre'].map(k=>['foulee',k]),['syllabe','']]){const b=ctx.sources.length;api.sound(type,/^de_/.test(key)?1:0,.8,key);const l=ctx.sources.slice(b);assert(l.length,type+' '+key);for(const v of l)used.add(names.get(v.buffer));ctx.advance(3)}
 // Le dé a deux prises de frappe, l'une grave, l'autre aiguë.
 for(const ton of [.8,1.2]){const b=ctx.sources.length;api.sound('hist',ton,.8,'de_frappe');for(const v of ctx.sources.slice(b))used.add(names.get(v.buffer));ctx.advance(3)}}
// Les cinématiques d'ultime jouent leurs prises par leur nom, sur le bus du zoom de KO.
for(const [,key] of require('node:fs').readFileSync(__dirname+'/../cinematiques.js','utf8').matchAll(/\[[\d+*i]+,'(\w+)',/g).toArray().concat(require('node:fs').readFileSync(__dirname+'/../chimere/cinema.js','utf8').matchAll(/,'((?:boss|chimere|dit)_\w+)',/g).toArray(),require('node:fs').readFileSync(__dirname+'/../venus/cinema.js','utf8').matchAll(/\[[\d+*i]+,'(\w+)',/g).toArray(),require('node:fs').readFileSync(__dirname+'/../alessia/cinema.js','utf8').matchAll(/\[[\d+*i]+,'(\w+)',/g).toArray())){
 const b=ctx.sources.length;api.sound('finFilm',0,1,[key,1]);const l=ctx.sources.slice(b);assert(l.length===1&&l[0].channel===(key.startsWith('dit_')?'parole':key.startsWith('voix_')?'annonce':'ko'),key);used.add(names.get(l[0].buffer));ctx.advance(3)}
// Les ambiances d'arène (amb_*), la bande-son de l'ouverture (ouv_*) et le maintien d'une charge tournent en boucle, hors des événements.
// Couches d'un impact : deux pour un coup léger, le grave réservé aux coups puissants et jamais empilé, l'éjection à la fin du gel, jamais deux fois de suite la même prise.
{const e={intensite:.2,famille:'leger',gel:4},hear=(id,o,key='side')=>{const b=ctx.sources.length;api.sound('hit',id,9,key,{...e,...o});const l=ctx.sources.slice(b).map(v=>[names.get(v.buffer),v.begin-ctx.currentTime]);l.forEach(([n])=>used.add(n));return l};
 for(let id=0;id<12;id++)for(const pied of [false,true])for(let i=0;i<3;i++){
  const jab=hear(id,{pied});assert.equal(jab.length,2);assert(jab[0][0].startsWith(pied?'pied':'leger'));ctx.advance(.05);assert.notEqual(hear(id,{pied})[0][0],jab[0][0]);ctx.advance(2);
  const smash=hear(id,{pied,intensite:1,famille:'critique',gel:12,charge:i/2},'heavy'),launch=smash.find(([n])=>n.startsWith('envol'));assert(Math.abs(launch[1]-.2)<1e-9,'éjection à la fin du gel');
  assert(smash.some(([n])=>n==='grave')&&smash.length<=10);assert(!hear(id,{pied,intensite:1,famille:'lourd'}).some(([n])=>n==='grave'),'une seule basse à la fois');ctx.advance(3);
 }
 assert(hear(1,{contre:true}).some(([n])=>n==='parade'));ctx.advance(3)}
assert.deepEqual([...names.values()].filter(name=>!used.has(name)&&!name.startsWith('amb_')&&!name.startsWith('ouv_')&&!['charge_boucle','renait_souffle','jauge_flamme'].includes(name)),[]);
const signatures=new Set();
for(let i=0;i<11;i++){
 const start=ctx.sources.length;
 voices('cast',i,1,'specialU');voices('cast',i,1,'specialD');
 const [up,down]=ctx.sources.slice(start);
 signatures.add(up.buffer);assert.equal(up.buffer,down.buffer);
 assert(up.playbackRate.value>down.playbackRate.value);
}
assert.equal(signatures.size,11);
api.sound('ult');assert(mix()[0]<.4);ctx.advance(1.1);api.music();assert.equal(mix()[0],.4);
api.scene('pause');assert.deepEqual(mix(),[0,0,.7,0]);
assert.equal(voices('dribble').length,0);assert(voices('menu').length);
api.scene('replay',0,true);assert.equal(voices('hit').length,0);
api.scene('fight',30);api.cfg.fx=0;api.music();assert.equal(voices('hit').length,0);
assert.deepEqual(mix(),[.4,0,0,0]);
api.cfg.fx=9;api.cfg.music=0;api.music();assert.deepEqual(mix(),[0,.9,.9,.9]);
assert(voices('hit').length);
doc.hidden=true;doc.visibilitychange();assert.deepEqual(mix(),[0,0,0,0]);
assert.equal(voices('menu').length,0);
doc.hidden=false;doc.visibilitychange();assert.deepEqual(mix(),[0,.9,.9,.9]);
api.cfg.music=4;
// Un seul morceau à la fois, en boucle sur ses deux points, repris en place après une pause.
// Voix et annonceur ont chacun leur volume : couper l'un laisse l'autre, et les bruitages, intacts.
{const heard=(...a)=>{const b=ctx.sources.length;api.sound(...a);const l=ctx.sources.slice(b);ctx.advance(3);return l.map(v=>v.channel)};
 assert.deepEqual(heard('announce',0,.1,'terrain'),['annonce']);assert.deepEqual(heard('studio',0,1,'dit_nael'),['parole']);
 api.cfg.speech=0;api.music();assert.deepEqual(heard('studio',0,1,'dit_nael'),[]);assert.deepEqual(heard('announce',0,.1,'terrain'),['annonce']);assert(heard('hit').length);
 api.cfg.speech=7;api.cfg.calls=0;api.music();assert.deepEqual(heard('announce',0,.1,'terrain'),[]);api.cfg.calls=7;api.music()}
const played=()=>ctx.sources.filter(a=>a.channel==='music'&&a.end===undefined);
function theme(screen,stage=0,training=false,final=false){
 api.game.stage=stage;api.game.mode=training?2:1;api.game.ps[0].lives=final?1:3;
 api.scene(screen);const list=played();assert.equal(list.length,1);
 const name=[...api.songBank].find(([,buffer])=>buffer===list[0].buffer)[0],{start,end}=api.songs[name];
 assert(list[0].loop&&list[0].loopStart===start&&list[0].loopEnd===end&&end-start>30);
 return {name,src:list[0],rate:list[0].playbackRate.value,gain:list[0].target.gain.value};
}
assert.equal(api.songBank.size,8);
const roof=theme('fight');assert.equal(roof.name,'toit');
api.scene('pause');assert.equal(mix()[0],0);assert.equal(theme('fight').src,roof.src,'la pause garde le thème');
assert.equal(theme('home').name,'menu');assert.equal(theme('select').src,theme('options').src);
assert.equal(theme('fight',1).name,'cour');
// Arcade : son thème s'ouvre avec l'intensité, le dernier combat a le sien, le feu de la jauge est une boucle qui s'arrête en quittant l'écran.
{const fires=()=>ctx.sources.filter(a=>a.loop&&a.end===undefined&&a.buffer===api.soundBank.get('jauge_flamme'));
 arcade.on=true;arcade.heat=0;const calm=theme('intensity'),veil=calm.src.target.target;assert.equal(calm.name,'arcade');assert.equal(fires().length,1);const low=[veil.frequency.value,calm.rate,calm.gain,fires()[0].target.gain.value];
 arcade.heat=1;const hot=theme('intensity');[veil.frequency.value,hot.rate,hot.gain,fires()[0].target.gain.value].forEach((v,i)=>assert(v>low[i],'la musique ne suit pas l’intensité'));
 theme('rivals');assert.equal(fires().length,0);assert.equal(theme('fight',1).name,'cour');arcade.final=true;assert.equal(theme('versus').name,'finale');assert.equal(theme('fight',1).name,'finale');
 Object.assign(arcade,{on:false,final:false});assert.equal(theme('home').name,'menu');for(const s of ['dial','overspark','dialGo','upgrade','surgeUp','versus','seconds','stamp']){const n=ctx.sources.length;api.sound(s,0,.8);assert(ctx.sources.length>n,s+' est muet')}}
// Ambiance d'arène : une boucle par terrain sportif, sans le fondu de fin, arrêtée sur un toit ou hors du combat.
const amb=()=>ctx.sources.filter(a=>a.loop&&a.end===undefined&&[...api.soundBank].some(([n,b])=>b===a.buffer&&n.startsWith('amb_')));
api.game.map={look:'stade'};theme('fight',3);assert.equal(amb().length,1);assert(amb()[0].loopEnd<amb()[0].buffer.duration);
theme('fight',3);assert.equal(amb().length,1,'une seule boucle');
api.game.map={look:'toit'};theme('fight',0);assert.equal(amb().length,0);
api.game.map={look:'salle'};theme('fight',4);assert.equal(amb().length,1);theme('home');assert.equal(amb().length,0);
delete api.game.map;
// Charge d'un smash : une seule boucle, qui monte avec la charge et se tait dès que la charge s'arrête ou que le jeu est en pause.
{const hums=()=>ctx.sources.filter(a=>a.loop&&a.end===undefined&&a.buffer===api.soundBank.get('charge_boucle')),p=api.game.ps[0];
 const load=charge=>{p.id??=0;p.act={charging:true,loadAt:9,charge,held:charge};api.music();return hums()};
 api.scene('fight');const low=load(5);assert.equal(low.length,1);const at=low[0].playbackRate.value,high=load(55);assert.equal(high.length,1,'jamais deux boucles');assert.equal(high[0],low[0]);assert(high[0].playbackRate.value>at);
 api.scene('pause');api.music();assert.equal(hums().length,0);api.scene('fight');assert.equal(load(60).length,1);p.act=null;api.music();assert.equal(hums().length,0);
 // Suspension : son propre souffle, coupé au départ.
 const calm=()=>ctx.sources.filter(a=>a.loop&&a.end===undefined&&a.buffer===api.soundBank.get('renait_souffle')).length;
 p.reborn={wait:5};api.music();assert.equal(calm(),1);api.music();assert.equal(calm(),1);p.reborn=null;api.music();assert.equal(calm(),0);}
// Mode Histoire : le thème du lieu, le silence quand le récit le demande, la reprise là où le morceau s'était tu ; les sons du décor viennent de leur côté et s'arrêtent en partant.
{story.on=true;story.theme='ville';const first=theme('aventure');assert.equal(first.name,'ville');ctx.advance(12);story.theme='';api.scene('aventure');assert.equal(played().length,0,'le silence du récit');
 story.theme='ville';const back=theme('aventure');assert.notEqual(back.src,first.src);assert(back.src.offset>11.9,'le thème ne reprend pas où il était');
 recit.hero={x:0,z:0};recit.L={def:{},sounds:[{name:'riviere',x:10,z:0,r:40,k:1},{name:'mer',x:90,z:0,r:30,k:1}]};api.scene('aventure');
 const heard=()=>amb().map(a=>[...api.soundBank].find(([,b])=>b===a.buffer)[0]).sort();assert.deepEqual(heard(),['amb_feuillage','amb_oiseaux','amb_riviere']);
 recit.P.heure='soir';api.scene('aventure');assert.deepEqual(heard(),['amb_feuillage','amb_riviere']);recit.hero.x=-90;recit.L.def.interieur=true;api.scene('aventure');assert.deepEqual(heard(),[]);
 story.on=false;assert.equal(theme('home').name,'menu');assert.equal(amb().length,0)}
assert(theme('fight',0,false,true).rate>1);assert(theme('fight',0,true).gain<1);
const before=theme('fight').src;api.scene('fight',60);assert.equal(played().length,0);
assert.notEqual(theme('fight').src,before,'la revanche relance le thème');
api.scene('end');assert.equal(played().length,0);
api.scene('results');api.sound('win');api.music();assert.equal(mix()[0],0);
ctx.advance(3.3);assert.equal(theme('results').name,'menu');
const start=ctx.sources.length;
for(let i=0;i<500;i++)api.sound('hit',i%10,7);
assert(ctx.sources.length-start<=38);
api.cfg.music=0;ctx.advance(2);assert(ctx.sources.every(a=>!a.target||a===played()[0]));
console.log('Audio OK • '+cues.length+' événements, pause, mixage, page cachée, limite de voix');


// Option --browser : rendu stéréo réel dans Chrome, sans ouvrir de sortie audio.
// Option --demo : export du même rendu dans artifacts/sons-v4.wav.
async function suite(make,cues,exportAudio){
 const sampleRate=32000,report=[],preview=[],jobs=[];
 // Chaque rendu recharge toute la banque : atob rend un numéro et le vrai décodage n'a lieu qu'une fois par son.
 const real=window.atob,ids=new Map(),decoded=[];
 window.atob=data=>{if(!ids.has(data)){ids.set(data,ids.size);decoded.push(new OfflineAudioContext(2,1,48000).decodeAudioData(Uint8Array.from(real(data),c=>c.charCodeAt()).buffer))}return String(ids.get(data))};
 const Decoder=class{decodeAudioData(buffer){return decoded[+new TextDecoder().decode(buffer)]}};
 async function render(name,id,duration,sequence,demo=false){
  let now=0;
  const audio=new OfflineAudioContext(2,Math.round(duration*sampleRate),sampleRate);
  const win={OfflineAudioContext:Decoder,AudioContext:class {constructor(){return new Proxy(audio,{get(ctx,k){
   if(k==='state')return 'running';
   if(k==='currentTime')return now;
   return typeof ctx[k]==='function'?ctx[k].bind(ctx):ctx[k];
  }})}}};
  const api=make({addEventListener(){}},win,{music:name==='music'?5:0,fx:demo?7:10,master:10,speech:7,calls:7},{stage:0,mode:1,ps:[{lives:3},{lives:3}]});
  await api.soundsReady;api.game.stage=name==='music'&&id===1?1:0;api.audioOn();api.scene(name==='music'&&id===2?'home':'fight');
  for(const [when,type,damage=1,key='',feel=null] of sequence){
   now=when;api.sound(type,id,damage,key,feel);
  }
  const output=await audio.startRendering();
  let peak=0,energy=0,side=0;
  const l=output.getChannelData(0),r=output.getChannelData(1);
  const bytes=demo&&exportAudio?new Uint8Array(output.length*4):null;
  const pcm=bytes&&new DataView(bytes.buffer);
  for(let i=0;i<output.length;i++){
   peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i]));
   energy+=l[i]**2+r[i]**2;side+=(l[i]-r[i])**2;
   if(pcm){
    pcm.setInt16(i*4,Math.round(l[i]*32767),true);
    pcm.setInt16(i*4+2,Math.round(r[i]*32767),true);
   }
  }
  if(bytes){
   let raw='';
   for(let i=0;i<bytes.length;i+=8192)raw+=String.fromCharCode(...bytes.subarray(i,i+8192));
   preview[id]=btoa(raw);
  }
  report.push({name,id,peak,rms:Math.sqrt(energy/(2*l.length)),side:Math.sqrt(side/l.length)});
 }
 for(const type of cues){
  const id={reflect:1,surge:1,volley:2,quake:3,shatter:3,seal:5,swap:5,detonate:5,rhythm:4,barrage:6,splash:7,geyser:7,stroke:7,bubble:7,trap:7,pop:7,flag:8,pot:8,plunge:8}[type]||0;
  jobs.push(render(type,id,1.9,[[.02,type,['volley','surge','quake','seal','detonate','rhythm','barrage','splash','geyser','stroke','pot','crack'].includes(type)?3:['charge','full','release','fizzle'].includes(type)?1:24,'special']]));
 }
 for(let i=0;i<3;i++)jobs.push(render('music',i,8,[]));
 // Couture : de part et d'autre du retour, le son décodé par Chrome doit rester continu.
 const {songs,songBank,soundsReady}=make({addEventListener(){}},{OfflineAudioContext:Decoder},{},{});
 await soundsReady;
 const seams=Object.entries(songs).map(([name,{start,end}])=>{
  const buffer=songBank.get(name),data=buffer.getChannelData(0),rate=buffer.sampleRate;
  const at=Math.round(end*rate),from=Math.round(start*rate),near=Array.from({length:4800},(_,i)=>Math.abs(data[at-2400+i]-data[at-2401+i]));
  return {name,tail:buffer.duration-end,jump:Math.abs(data[from]-data[at-1]),usual:Math.max(...near)};
 });
 for(let i=0;i<9;i++){
  const move=['specialF','specialD','specialU','specialD','follow','specialU','specialF','follow','specialD'][i];
  const signature=['bolt','reflect','volley','quake','rhythm','swap','barrage','geyser','pot'][i];
  const sequence=[
   [.1,['dribble','grip','turn','land','dodge','seal','gain','splash','flag'][i]],[.44,'cast',1,move],
   [.55,'swish',1,move],[.63,signature,2,move],[.78,'hit',14,move],
   [1.73,'ult',1,'ult'],[2.04,'swish',1,'ult'],[2.35,'finish',27,'ult']
  ];
  if(i===5)sequence.push([2.35,'detonate',27,'ult']);
  // Dix impacts serrés puis le dernier, chargé à fond : le cas le plus dense du jeu.
  jobs.push(render('combo',i,2.4,Array.from({length:10},(_,j)=>[.05+j*.075,'hit',j>8?20:3,'heavy',{intensite:j>8?1:.25,famille:j>8?'critique':'leger',impact:j+1,of:10,fin:j>8,gel:j>8?14:3,charge:j>8?1:0,pied:i%2>0}])));
  jobs.push(render('demo',i,4,sequence,true));
  jobs.push(render('simultaneous',i,2,[[.05,'finish',27,'ult'],[.05,signature],[.05,'hit',22],[.05,'ko']]));
 }
 await Promise.all(jobs);return {report,preview,sampleRate,seams};
}
if(process.argv.includes('--browser')||process.argv.includes('--demo')){
 const toWav=process.argv.includes('--demo');
 const {spawn}=require('node:child_process');
 const dir=fs.mkdtempSync(require('node:path').join(require('node:os').tmpdir(),'hc-audio-'));
 // La page renvoie son résultat ici : --dump-dom copiait la page avant la fin du rendu.
 const page=`<meta charset=utf8><script>
 globalThis.ko={S:{volume:1}};globalThis.arcade={on:false,final:false,heat:.3};globalThis.story={on:false,theme:null};globalThis.recit={L:null,hero:null,P:{heure:"matin"}};globalThis.monde={eye:{yaw:0}};
 (${suite.toString()})(${env.toString()},${JSON.stringify(cues)},${toWav}).then(JSON.stringify,String).then(body=>fetch('/',{method:'POST',body}));
 </script>`;
 let child;
 const json=await new Promise((ok,no)=>{
  const server=require('node:http').createServer(async(req,res)=>{
   if(req.method!=='POST')return res.setHeader('content-type','text/html').end(page);
   let body='';for await(const part of req)body+=part;
   res.end();server.close();ok(body);
  }).listen(0,'127.0.0.1',()=>{
   child=spawn(process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--no-first-run','--disable-background-networking','--disable-extensions','--user-data-dir='+dir,
    'http://127.0.0.1:'+server.address().port+'/'],{windowsHide:true,stdio:'ignore'}).on('error',no);
  });
  setTimeout(()=>no(Error('Synthèse non terminée')),50000).unref();
 }).finally(()=>child?.kill());
 assert(json.startsWith('{'),json);
 const {report,preview,sampleRate,seams}=JSON.parse(json);
 assert.equal(report.length,cues.length+30);
 assert(seams.length&&seams.every(s=>s.tail>.1&&s.jump<=s.usual),JSON.stringify(seams));
 for(const m of report){
  assert(m.rms>.00001&&m.peak<1,JSON.stringify(m));
  if(m.name==='demo')assert(m.side>.005,JSON.stringify(m));
 }
 console.table(report.filter(m=>m.name==='demo'||m.name==='music'||m.name==='combo'));console.table(seams);
 console.log('Chrome OfflineAudioContext •',report.length,'rendus, pic maximal',Math.max(...report.map(m=>m.peak)));
 if(toWav){
  const pcm=Buffer.concat(preview.map(s=>Buffer.from(s,'base64')));
  assert.equal(pcm.length,sampleRate*4*36);
  const header=Buffer.alloc(44);
  header.write('RIFF',0);header.writeUInt32LE(pcm.length+36,4);header.write('WAVEfmt ',8);
  header.writeUInt32LE(16,16);header.writeUInt16LE(1,20);header.writeUInt16LE(2,22);
  header.writeUInt32LE(sampleRate,24);header.writeUInt32LE(sampleRate*4,28);
  header.writeUInt16LE(4,32);header.writeUInt16LE(16,34);
  header.write('data',36);header.writeUInt32LE(pcm.length,40);
  fs.writeFileSync(__dirname+'/../artifacts/sons-v4.wav',Buffer.concat([header,pcm]));
  console.log('artifacts/sons-v4.wav, stéréo 36 s');
 }
}
})();
