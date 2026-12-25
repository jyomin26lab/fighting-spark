'use strict'
// La même partie, joueurs échangés et terrain retourné, doit donner le même résultat.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {Duel,roster}=new Function(['moves','silhouettes-data','collisions','chutes','renaissance','duel',...require('./ia-fichiers.cjs')].map(f=>fs.readFileSync(__dirname+'/../'+f+'.js','utf8')).join('\n')+';return {Duel,roster}')()
const keys=['light','light','heavy','special','special','grab','ult','guard','jump','stick']
function pilot(seed){
 let s=seed>>>0||1,left=0,u={x:0,y:0}
 const r=()=>(s=Math.imul(s,1664525)+1013904223>>>0)/4294967296
 return toward=>{
  if(--left<=0){
   left=1+Math.floor(r()*14)
   const a=r(),y=r(),k=keys[Math.floor(r()*keys.length)]
   u={x:a<.45?toward:a<.6?-toward:0,y:y<.15?1:y<.3?-1:0,rx:toward,ry:0}
   if(r()<.75)u[k]=true
  }
  return {...u}
 }
}
const flip=u=>({...u,x:-u.x,rx:-u.rx})
const seen=(p,k)=>[k*p.x,p.y,k*p.vx,p.vy,k*p.face,p.hp,p.meter,p.shield,p.stun,p.lives,p.air??0,p.rocks??0,p.flow??0,p.arms??0,p.seals??0]
const only=process.argv[2]
let steps=0,fails={}
function games(first,by){for(let a=first;a<roster.length;a+=by)for(let b=0;b<roster.length;b++){
 if(only&&share<0&&only!==a+'-'+b)continue
 for(let seed=1;seed<=+(process.argv[3]||6);seed++){
  const rules={seed:1,minutes:0},stage=1 // La Cour est symétrique, pas Le Toit
  const g=new Duel([a,b],stage,0,1,rules),h=new Duel([b,a],stage,0,1,rules)
  for(const p of [...g.ps,...h.ps]){p.meter=100;p.x*=.25}
  const A=pilot(seed*7919+a*31+b),B=pilot(seed*104729+a+b*37)
  for(let t=0;t<900&&g.winner<0;t++){
   const d=Math.sign(g.ps[1].x-g.ps[0].x)||1,ua=A(d),ub=B(-d)
   g.tick([ua,ub]);h.tick([flip(ub),flip(ua)]);steps++
   const G=[...seen(g.ps[0],1),...seen(g.ps[1],1)],H=[...seen(h.ps[1],-1),...seen(h.ps[0],-1)]
   const i=G.findIndex((v,i)=>!(Math.abs(v-H[i])<1e-7))
   if(i>=0){
    const n=roster[a].name+' / '+roster[b].name;(fails[n]??=[]).push({seed,t,champ:i,G:G[i],H:H[i],ev:g.events.map(e=>e.type+e.i+(e.key||'')).join(' ')});break
   }
  }
 }
}}
// Trois processus se partagent les affiches. Avec des arguments (affiche, graines), tout se joue ici.
const cp=require('node:child_process'),share=only?.startsWith('part=')?+only.slice(5):-1
if(share>=0){games(share,3);process.stdout.write(JSON.stringify([steps,fails]));return}
Promise.all(only?[games(0,1)]:[0,1,2].map(i=>require('node:util').promisify(cp.execFile)(process.execPath,[__filename,'part='+i],{maxBuffer:1e8}))).then(parts=>{
for(const p of parts)if(p){const [n,f]=JSON.parse(p.stdout);steps+=n;Object.assign(fails,f)}
if(process.argv[3])console.log(JSON.stringify(fails,null,1))
assert.deepEqual(Object.keys(fails),[],Object.keys(fails).length+' affiches dépendent du numéro de joueur')
console.log('Équité OK • '+steps+' pas, '+roster.length**2+' affiches, joueurs échangés')
})
