const fs=require('fs');const L=new Function(['moves','chimere/fiche','silhouettes-data','chimere/silhouette','collisions','chutes','renaissance','courts','sport','duel',...require(process.cwd()+'/tests/ia-fichiers.cjs'),'chimere/combat'].map(f=>fs.readFileSync(f+'.js','utf8')).join('\n')+';setFeel("ultimate");return {Duel,cpu,venus,books,BOSS,roster}')();
module.exports=L;
if(require.main===module){
const {Duel}=L;
const run=(keys,o={})=>{const g=new Duel([9,o.foe??4],o.stage??2,0);g.ps[0].x=o.x??-2;g.ps[1].x=o.x2??1.5;Object.assign(g.ps[0],o.p||{});Object.assign(g.ps[1],o.q||{});const ev=[];for(let f=0;f<(o.n??160);f++){g.tick([keys(f,g),o.k2?.(f,g)||{x:0,y:0}]);for(const e of g.events)if(!['land','swish'].includes(e.type))ev.push(f+':'+e.type+(e.power>1?'('+(+e.power).toFixed(1)+')':'')+'@'+e.x.toFixed(1)+','+e.y.toFixed(1))}return {ev:ev.join(' '),hp:g.ps.map(p=>p.hp),pos:g.ps.map(p=>[p.x.toFixed(2),p.y.toFixed(2)].join()),w:g.winner,pig:g.ps[0].pigment}};
const at=(a,b,k)=>f=>f>=a&&f<=b?{x:0,y:0,...k}:{x:0,y:0};
const T={
 rayon:[at(2,4,{special:1})],
 rayonTenu:[at(2,60,{special:1})],
 toupieTap:[at(2,4,{x:1,special:1})],
 toupieGuide:[f=>f<3?{x:0,y:0}:f<50?{x:f<8?1:.2,y:f<8?0:1,special:1}:{x:0,y:0}],
 brume:[at(2,4,{y:1,special:1})],
 brumeTenu:[f=>f<2?{x:0,y:0}:f<60?{x:f<9?0:1,y:1,special:1}:{x:0,y:0}],
 lotus:[at(2,4,{y:-1,special:1}),{x2:-1,n:200}],
 combo:[f=>f>1&&f<5?{x:0,y:-1,special:1}:f>60&&f<63?{x:0,y:0,special:1}:{x:0,y:0},{x2:6,n:200}],
 palette:[f=>f<2?{x:0,y:0}:f<40?{x:f<14?0:1,y:f<14?-1:0,special:1}:{x:0,y:0}],
 kiss:[at(2,4,{x:1,heavy:1}),{x2:2}],
 crown:[at(2,4,{y:1,heavy:1}),{x2:-1.6}],
 blush:[at(2,4,{y:-1,heavy:1}),{x2:1}],
 grabF:[f=>f>1&&f<5?{x:0,y:0,grab:1}:f>20?{x:1,y:0}:{x:0,y:0},{x2:-.8,n:70}],
 grabB:[f=>f>1&&f<5?{x:0,y:0,grab:1}:f>20?{x:-1,y:0}:{x:0,y:0},{x2:-.8,n:70}],
 grabU:[f=>f>1&&f<5?{x:0,y:0,grab:1}:f>20?{x:0,y:1}:{x:0,y:0},{x2:-.8,n:70}],
 grabD:[f=>f>1&&f<5?{x:0,y:0,grab:1}:f>20?{x:0,y:-1}:{x:0,y:0},{x2:-.8,n:70}],
 ult:[at(2,4,{ult:1}),{x2:0,p:{meter:100},n:200}],
 airD:[f=>f===6?{x:0,y:-1,light:1}:{x:0,y:0},{p:{y:5,ground:false},x2:-1.2}],
 mirorBall:[at(24,26,{special:1}),{foe:0,x2:2.5,k2:at(2,4,{special:1}),n:140}],
 mirorVenus:[at(16,18,{special:1}),{foe:9,x2:2.5,k2:at(2,4,{special:1}),n:140}],
 jabs:[f=>({x:0,y:0,light:f%12<3}),{x2:-1,n:60}]
};
for(const k in T){const r=run(...T[k]);console.log(k.padEnd(12),JSON.stringify(r).slice(0,520))}
}
