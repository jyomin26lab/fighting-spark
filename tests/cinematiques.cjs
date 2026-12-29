'use strict';
// Cinématiques d'ultime : elles partent pour les dix athlètes, rendent le coup final une seule fois, et ne changent rien au duel.
const fs=require('node:fs'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(__dirname+'/../'+f+'.js','utf8');
const {Duel,film,cfg,roster,sounds,open}=new Function("let intro=0,game=null;const countdown=110,cfg={films:true},duck=()=>{},sound=()=>{},THREE={PerspectiveCamera:class{},Vector3:class{},Quaternion:class{}};\n"+
 ['moves','silhouettes-data','collisions','chutes','renaissance','duel',...require('./ia-fichiers.cjs'),'cinematiques','venus/cinema','alessia/cinema','sounds-data'].map(read).concat(read('langue')+read('voix/fr-data')).join('\n')+';return {Duel,film,cfg,roster,sounds:{...samples,...voiceTakes.fr},open:{start(g){game=g;intro=countdown+film.opening(g)},step(skip){intro=film.enter(skip)},get left(){return intro-countdown}}}')();
const u=key=>({x:0,y:0,[key]:true});
// Même ordre que fightStep (main.js) : cinématique, puis pas de duel, puis événements montrés ou retenus.
function play(id,by,films){
 film.stop();cfg.films=films;
 const rival=(id+1)%10,g=new Duel(by?[rival,id]:[id,rival],0,0,0,{seed:3}),a=g.ps[by],b=g.ps[1-by],shown=[];
 a.x=by?.6:-.6;b.x=-a.x;a.face=by?-1:1;b.face=-a.face;a.meter=100;
 let first=true,steps=0,started=0;const trace=[];
 for(let i=0;i<900&&steps<260;i++){
  const reel=film.step();
  if(reel==='wait')continue
  if(reel&&reel!=='run'){shown.push(...reel);continue}
  const input=[u(),u()];if(first)input[by]=u('ult');first=false;
  g.tick(input);steps++;trace.push(g.ps.map(p=>[p.x,p.y,p.hp,p.anim,p.stun].join()).join('|'));
  const was=film.on;if(!film.take(g))shown.push(...g.events);if(!was&&film.on)started++;
 }
 return {shown,trace,started};
}
for(const {id,name} of roster)for(const by of [0,1]){
 const off=play(id,by,false),on=play(id,by,true),finals=r=>r.shown.filter(e=>e.type==='finish'&&e.key==='ult').length;
 assert.equal(off.started,0);assert.equal(on.started,1,name+' : la cinématique doit partir une fois, joueur '+(by+1));
 assert.equal(finals(off),1,name+' : coup final');assert.equal(finals(on),1,name+' : coup final rendu une seule fois');
 assert.deepEqual(on.trace,off.trace,name+' : le duel doit être identique avec et sans cinématique');
 const l=film.length(id);assert(l>=120&&l<=280,name+' : durée '+l);
 assert(film.reels[id].shots.length>=3,name+' : plans');
}
for(const reel of film.reels)for(const [at,key] of reel.cues){assert(sounds[key],'son absent : '+key);assert(at<reel.shots.reduce((n,[l])=>n+l,0),'son après la fin : '+key)}
// Entrées : une petite scène de huit à onze secondes avec sa réplique et son nom, J1 puis J2, une pression passe à la suivante, et l'option les coupe.
for(const reel of film.entrances){
 const l=reel.shots.reduce((n,[l])=>n+l,0);assert(reel.shots.length>=4&&l>=480&&l<=660,'durée '+l);
 for(const kind of ['dit_','voix_'])assert.equal(reel.cues.filter(([,k])=>k.startsWith(kind)).length,1,kind);
 for(const [at,key] of reel.cues){assert(sounds[key],'son absent : '+key);assert(at<l,'son après la fin : '+key)}
}
// La caméra et les gestes passent par leurs clés, sans jamais les dépasser.
{const keys=[[0,1,5],[10,3,5],[30,2,-1],[40,2,4]];for(const free of [false,true])for(let t=-5;t<=45;t++){const v=film.curve(t,keys,free),i=Math.min(2,keys.filter(k=>k[0]<=t).length-1),a=keys[Math.max(0,i)],b=keys[Math.max(0,i)+1];
 v.forEach((x,n)=>assert(x>=Math.min(a[n+1],b[n+1])-1e-9&&x<=Math.max(a[n+1],b[n+1])+1e-9,'dépassement'));const k=keys.find(k=>k[0]===t);if(k)v.forEach((x,n)=>assert(Math.abs(x-k[n+1])<1e-9))}}
{const g=new Duel([4,8],0,0),first=film.length(4,film.entrances),both=first+film.length(8,film.entrances);
 cfg.films=true;open.start(g);assert.equal(open.left,both);assert(film.on);
 for(let i=0;i<both;i++){assert(film.on);open.step(false)}assert.equal(open.left,0);assert(!film.on,'le compte à rebours suit les deux entrées');
 open.start(g);open.step(false);open.step(true);assert.equal(open.left,both-first,'première entrée passée');open.step(true);assert.equal(open.left,0,'seconde entrée passée');
 cfg.films=false;open.start(g);assert.equal(open.left,0);assert(!film.on);cfg.films=true}
console.log('Dix entrées, enchaînement, passage et option OK');
console.log('Dix cinématiques des deux côtés, duel identique, sons présents OK');
// Prise rompue en pleine cinématique, ou match terminé : retour immédiat au duel, rien ne reste bloqué.
for(const fn of [(g,by)=>{g.ps[by].hold=null;g.ps[1-by].held=false;g.ps[1-by].heldBy=null},g=>{g.winner=0}]){
 film.stop();cfg.films=true;const g=new Duel([0,1],0,0,0,{seed:3});Object.assign(g.ps[0],{x:-.6,face:1,meter:100});g.ps[1].x=.6;
 for(let i=0;i<200&&!film.on;i++){film.step();g.tick([i?u():u('ult'),u()]);film.take(g)}
 assert(film.on,'cinématique lancée');fn(g,0);g.events=[];assert.equal(film.take(g),false);assert(!film.on,'la cinématique doit s’arrêter');
}
console.log('Prise rompue et fin de match OK');
