'use strict';
// node tests/smashs.cjs — les 27 smashs contre des cibles réelles. Scénarios 18 à 23 de la demande, zones et charge.
const fs=require('node:fs'),assert=require('node:assert/strict');
require('../silhouettes.cjs');  // charge Three et les athlètes : les corps personnalisés sont relevés pour de vrai
const L=new Function(['moves','silhouettes-data','collisions','chutes','renaissance','duel',...require('./ia-fichiers.cjs')].map(f=>fs.readFileSync(__dirname+'/../'+f+'.js','utf8')).join('\n')+'\nreturn {Duel,books,feel,roster,pushWidth,fitBody,silhouettes,smashState,smashEdits}')();
global.feel=L.feel;
const {Duel,books,feel,roster}=L,N=()=>({x:0,y:0}),keys=['heavy','heavyU','heavyD'],ids=roster.map(f=>f.id),name=id=>roster[id].name;
// Un smash contre une cible posée à dx devant l'attaquant ; charge en pas tenus.
function blow(id,rival,key,{dx=1.2,y=0,face=1,crouch=false,down=false,hold=0}={}){
 const g=new Duel([id,rival],0,2,1,{minutes:0}),[p,q]=g.ps,log=[];
 Object.assign(p,{x:0,y:0,face,ground:true});Object.assign(q,{x:dx*face,y,face:-face,ground:!y});if(y)q.vy=.02;
 if(down)Object.assign(q,{down:{side:'supine',t:0,from:0}});
 g.start(p,key,true);p.act.src='heavy';
 for(let i=0,last=0;i<260&&p.act;i++){
  g.tick([{x:0,y:0,heavy:p.act.held<hold},crouch?{x:0,y:-1}:N()]);for(const e of g.events)log.push(e);
  if(crouch&&!q.stun)q.x=dx*face;
  if(q.hp!==last){log.push({type:'dégâts',power:q.hp-last,at:i,x:q.x*face,vx:q.vx*face,vy:q.vy});last=q.hp}
 }
 const hits=log.filter(e=>e.type==='hit'||e.type==='finish'||e.type==='combo');
 return {hp:q.hp,hits,hit:hits.at(-1),log,q,p};
}
const ok=(n,text)=>console.log(String(n).padStart(2,'0'),text);
const touch=(id,key,o)=>blow(id,o.rival??0,key,o).hp>0;

for(const id of ids)for(const o of [{},{crouch:true},{dx:1.6,crouch:true}])assert(touch(id,'heavyD',{rival:5,...o}),name(id)+' smash bas contre Lin '+JSON.stringify(o));
ok(18,'smash bas des neuf athlètes contre la plus petite morphologie, debout et accroupie');

for(const id of ids)for(const rival of [0,3,5])for(const key of keys){
 const p={id},q={id:rival},dx=L.pushWidth(p)+L.pushWidth(q)+.02,r=blow(id,rival,key,{dx});
 assert(r.hp>0,name(id)+' '+key+' manque '+name(rival)+' collé');
}
ok(19,'les 27 smashs touchent un adversaire collé, de trois gabarits');

{const reach={};
 for(const id of ids)for(const key of ['heavy','heavyD']){let d=4.5;while(d>.5&&!touch(id,key,{dx:d}))d-=.05;
  assert(d>=(key==='heavy'?2.4:2.35),name(id)+' '+key+' portée '+d.toFixed(2));const r=blow(id,0,key,{dx:d-.05}),m=books[id][key],one=(m.impacts||[m]).length===1;
  // Bout de course : la pointe, une seule fois, plus forte que la zone principale.
  if(one){assert.equal(r.hits.length,1);if(id===9){assert(!r.hit.pointe,'le baiser et les vagues de Venus voyagent : pas de pointe');continue}assert(r.hit.pointe,name(id)+' '+key+' pointe');assert.equal(r.hp,Math.round(m.damage*feel.tipDamage))}
  if(key==='heavy')reach[name(id)]=+d.toFixed(2)}
 ok(20,'à portée maximale, la pointe touche : '+JSON.stringify(reach))}

for(const id of ids){
 assert(touch(id,'heavyU',{dx:.2,y:2.2}),name(id)+' smash haut sous une cible à 2,2');assert(touch(id,'heavyU',{dx:.7,y:1.4}),name(id)+' smash haut de côté');
 assert(touch(id,'heavy',{dx:1.3,y:.9}),name(id)+' smash avant contre un petit saut');
}
ok(21,'cible en l’air : smash haut au-dessus et de côté, smash avant contre un petit saut');

for(const id of ids)for(const key of keys)for(const dx of [.9,2]){const a=blow(id,1,key,{dx}),b=blow(id,1,key,{dx,face:-1});
 assert.equal(a.hp,b.hp,name(id)+' '+key);const f=r=>r.log.filter(e=>e.type==='dégâts').map(e=>[e.at,e.x,e.vx,e.vy].map(v=>+v.toFixed(5)));assert.deepEqual(f(a),f(b),name(id)+' '+key)}
ok(22,'mêmes effets vers la droite et vers la gauche');

{ // Corps personnalisés extrêmes sur chaque athlète : le relevé suit, les smashs touchent encore, l'allonge suit la taille.
 const forms={nain:{height:.72,upper:.8,fore:.8,thigh:.8,calf:.8},géant:{height:1.35,upper:1.3,fore:1.3,thigh:1.2,calf:1.2}},far=id=>{let d=5;while(d>.5&&!touch(id,'heavy',{dx:d}))d-=.1;return d};
 for(const id of [0,2,5,8]){const seen={};
  for(const [form,m] of Object.entries(forms)){
   morphology.set(id,m);L.fitBody(id);
   for(const key of keys)assert(touch(id,key,{dx:.95}),name(id)+' '+form+' '+key);
   assert(touch(id===0?1:0,'heavyD',{rival:id,dx:1.1,crouch:true}),'smash bas contre '+name(id)+' '+form);seen[form]=far(id);
  }
  assert(seen.géant>seen.nain,name(id)+' allonge');morphology.set(id,null);L.fitBody(id);
 }
 ok(23,'athlètes personnalisés, du nain au géant')}

// Trois zones, un seul verdict : collé ×0,85, principale ×1, pointe ×1,1.
{const m=books[1].heavy,seen=new Set();for(let dx=.6;dx<3.2;dx+=.1){const r=blow(1,0,'heavy',{dx});if(r.hp){assert.equal(r.hits.length,1);seen.add(r.hp)}}
 assert.deepEqual([...seen].sort((a,b)=>a-b),[feel.closeDamage,1,feel.tipDamage].map(k=>Math.round(m.damage*k)))}
// Une seule touche par impact, quelle que soit la distance.
for(const id of ids)for(const key of keys)for(let dx=.6;dx<3.4;dx+=.4)assert(blow(id,4,key,{dx}).log.filter(e=>e.type==='dégâts').length<=(books[id][key].impacts?.length||1),name(id)+' '+key+' double touche');
// La charge renforce dégâts et arrêt sur image ; l'événement porte la charge pour l'image et le son.
{const a=blow(6,0,'heavy',{dx:1.5}),b=blow(6,0,'heavy',{dx:1.5,hold:60});assert.equal(b.hp,Math.round(a.hp/1*1.4)>=b.hp-1&&b.hp>a.hp?b.hp:NaN);assert.equal(b.hit.charge,1);assert(!a.hit.charge);
 for(const [r,n] of [[a,0],[b,1]]){assert.equal(r.log.filter(e=>e.type==='full').length,n);assert.equal(r.log.filter(e=>e.type==='release').length,n);assert.equal(r.log.filter(e=>e.type==='fizzle').length,0)}}
// Interrompue : un seul événement « fizzle », jamais de libération.
{const g=new Duel([6,0],0,2,1,{minutes:0}),[p,q]=g.ps,log=[];p.x=0;q.x=1.2;p.face=1;q.face=-1;for(let i=0;i<60;i++){if(i===0){g.start(p,'heavy',true);p.act.src='heavy'}g.tick([{x:0,y:0,heavy:true},{x:0,y:0,light:i===25}]);log.push(...g.events.map(e=>e.type))}
 assert(p.hp>0);assert.equal(log.filter(t=>t==='fizzle').length,1);assert(!log.includes('release'))}
console.log('Smashs OK');
