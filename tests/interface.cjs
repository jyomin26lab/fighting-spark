'use strict';
// node tests/interface.cjs — ce que l'affichage de combat a le droit d'écrire à chaque niveau, pendant de vrais duels.
// Une mécanique n'ajoute pas de texte : si ce test échoue après un ajout, montrer la mécanique sur le corps, le terrain ou par le son.
const assert=require('node:assert/strict'),fs=require('node:fs');
const read=f=>fs.readFileSync(__dirname+'/../'+f+'.js','utf8').replace(/^'use strict';/,'');
const texts=[],heads=[],any=new Proxy(function(){},{get:(_,k)=>k===Symbol.toPrimitive?()=>0:k==='measureText'?s=>({width:20*String(s).length,actualBoundingBoxAscent:150}):k==='fillText'?s=>texts.push(String(s)):k==='drawImage'?o=>typeof o==='string'&&heads.push(o):any,set:()=>true,apply:()=>any,construct:()=>any});
const U=new Function('ctx','bg','Image','Path2D','document','addEventListener','localStorage','navigator',`
 let mode=1,screenId='fight',intro=0,outro=0,fx=[],drill=null,slow=0,game=null,viewSpan=20;const fxLife=34,percent=n=>tr('unit.percent',{n});
 const project=(x,y)=>[800+x*40,500-y*40],pass=new Proxy(function(){},{get:(_,k)=>k===Symbol.toPrimitive?()=>0:pass,apply:()=>pass,construct:()=>pass});
 const cosmosImage='',vfx={palettes:Array(9).fill(['#000','#111','#222','#333'])},getPortrait=()=>Object.assign(()=>{},{tetes:['J1','J2','perdue']}),arenaThumbs=[],THREE=pass,world=pass,nameOf=p=>tr(fighters[p.id].name),sound=()=>{},audioOn=()=>{},pauseGame=()=>{},film={on:false};
 ${['langue','locales/fr','locales/en','moves','techniques','silhouettes-data','collisions','chutes','renaissance','courts','sport','duel',...require('./ia-fichiers.cjs'),'input','ui','match','screens','volumes'].map(read).join('\n')}
 return {tr,Duel,cpu,cfg,roster,books,hudLevels,infoNames,toggleInfo,shown,stageDefs,sportRules,
  draw(g,m){game=g;mode=m;tallyCombo(g);hud(g,g.clock/60)},level(h,infos=7){cfg.hud=h;cfg.infos=infos}}
`)(any,any,any,any,any,()=>{},{getItem:()=>null,setItem(){}},{getGamepads:()=>[],language:'fr-FR'});
assert.equal(U.cfg.hud,1,'STANDARD par défaut');assert.equal(U.tr(U.hudLevels[1]),'STANDARD');
const names=new Set(U.roster.map(f=>f.name.toUpperCase()));
const basic=/^(J1|J2|CPU|%|–|\d+|\d+ : \d\d|SUDDEN DEATH|(GOAL|SLAM DUNK|RING OUT|SMASH|MATCH POINT|OUT|FAULT) !|TROP DE TOUCHES|FILET|FAUTE DE SERVICE|DEUXIÈME REBOND|SECOND SERVICE|DEHORS)$/;
// Un duel entier entre deux CPU, dessiné à chaque pas au niveau demandé.
function play(level,ids,stage,steps,opts={}){
 U.level(level,opts.infos);const g=new U.Duel(ids,stage,opts.mode??1,2,{...U.sportRules(U.cfg,stage),seed:9}),all=new Set();
 for(const p of g.ps)p.meter=100;
 for(let i=0;i<steps&&g.winner<0;i++){g.tick([U.cpu(g,g.ps[0],g.ps[1]),U.cpu(g,g.ps[1],g.ps[0])]);texts.length=0;U.draw(g,opts.mode??1);for(const s of texts)all.add(s)}
 return all;
}
const pairs=[[0,1],[2,3],[4,5],[6,7],[8,0]];
// Dans un match de ballon, le nom prend la place des dégâts.
for(const [n,ids] of pairs.entries())for(const stage of [n,n+5,n+10]){
 for(const s of play(0,ids,stage,900))assert(basic.test(s)||U.stageDefs[stage].match?.half&&names.has(s),'MINIMAL écrit « '+s+' »');
 for(const s of play(1,ids,stage,900))assert(basic.test(s)||names.has(s),'STANDARD écrit « '+s+' »');
}
// DÉTAILLÉ nomme les techniques et compte les coups ; ENTRAÎNEMENT montre chaque donnée choisie, et elle seule.
const rich=[...play(2,[4,5],0,1500)],moves=new Set([4,5].flatMap(id=>Object.values(U.books[id]).map(m=>m.name&&U.tr(m.name).toUpperCase())));
assert(rich.some(s=>moves.has(s)),'aucune technique nommée');assert(rich.some(s=>/COUPS/.test(s)),'aucun enchaînement compté');
const seen=infos=>[...play(3,[4,5],0,600,{infos})];
assert(seen(1).some(s=>moves.has(s))&&!seen(1).some(s=>/Prépa|COUPS/.test(s)));assert(seen(2).some(s=>/^Prépa/.test(s)));assert(seen(4).some(s=>/^\+|COUPS/.test(s)));
assert(seen(32).some(s=>s==='État'));for(const s of seen(0))assert(basic.test(s)||names.has(s),'donnée non choisie : '+s);
// L'entraînement garde ses données au niveau STANDARD ; le banc d'essai allume les zones qu'il règle.
assert([...play(1,[0,1],0,600,{mode:2})].some(s=>/^Prépa/.test(s)));
U.level(1,0);U.toggleInfo(7);assert.equal(U.cfg.infos,128|24);U.toggleInfo(7);assert.equal(U.cfg.infos,24);
// Une tête par vie : à la couleur du joueur tant qu'elle est là, grise une fois perdue. Aucune à l'entraînement.
{const g=new U.Duel([0,1],0,1,2,{seed:9,stocks:5});g.ps[0].lives=2;const drawn=m=>{heads.length=0;g.mode=m;U.draw(g,m);return ['J1','J2','perdue'].map(k=>heads.filter(h=>h===k).length)};
 assert.deepEqual(drawn(1),[2,5,3]);assert.deepEqual(drawn(2),[0,0,0])}
console.log('Interface OK • '+pairs.length*6+' duels, '+U.hudLevels.length+' niveaux, '+U.infoNames.length+' données');
