'use strict';
// BANC DE MESURE DE L'ORDINATEUR : des duels ordinateur contre ordinateur, à graines identiques et côtés échangés.
//   node tests/ia-banc.cjs [A] [B] [niveau A] [niveau B] [graines]   A et B : neuf, vieux (avant la refonte) ou vieux+ (celle de l'Arcade)
// Chaque côté a son ordinateur et son niveau. Les mesures sont prises sur le moteur, jamais dans l'ordinateur.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{Worker,isMainThread,parentPort,workerData}=require('node:worker_threads');
const root=path.join(__dirname,'..')+'/',has=f=>fs.existsSync(root+f+'.js');
function load(){
 const files=['moves','chimere/fiche','silhouettes-data','chimere/silhouette','collisions','chutes','renaissance','courts','sport','duel',...require('./ia-fichiers.cjs').filter(has),'chimere/combat','tests/ancienne-ia'];
 return new Function(files.map(f=>fs.readFileSync(root+f+'.js','utf8')).join('\n')+`;setFeel('ultimate');return {Duel,oldCpu,cpu:typeof cpu==='function'?cpu:oldCpu,floorsOf,active,roster,fighters,books,familyOf,stageDefs,mindOf:typeof mindOf==='function'?mindOf:null,skillOf,tempers,learn,odds}`)();
}
const blank=()=>({attacks:0,whiffs:0,strikes:0,grabs:0,grabbed:0,keys:{},same:0,hits:0,damage:0,combos:0,comboHits:0,best:0,deaths:0,suicides:0,offstage:0,returned:0,punishes:0,blocks:0,guard:0,ults:0,stuck:0,edge:0,frames:0,wins:0,far:0,free:0,rows:0,rowHits:0,rowBest:0,rowLong:0,rests:0,rest:0});
// side[i] = {brain, level, clever, style}
function fight(L,ids,stage,sides,seed,o={}){
 const g=new L.Duel(ids,stage,0,0,{seed,minutes:3,stocks:3,styles:sides.map(s=>s.style),...o}),M=[blank(),blank()],mem=[0,1].map(()=>({act:null,last:'',prev2:'',off:false,still:0,x:0,run:0,runN:0,row:0,calm:0,rest:-1}));
 const lost=p=>!L.floorsOf(g.map).some(([l,r,y])=>p.x>=l&&p.x<=r&&y<=p.y+.3);
 let ms=0,peak=0;
 while(g.winner<0&&g.frame<15000){
  const [a,b]=g.ps,was=g.ps.map(p=>({act:p.act,t:p.act?.t,hit:p.act?.hit,stun:p.stun,x:p.x}));
  const t0=performance.now();
  const u=g.ps.map((p,i)=>{const s=sides[i];g.level=s.level;g.clever=!!s.clever;return s.brain==='neuf'?L.cpu(g,p,g.ps[1-i]):L.oldCpu(g,p,g.ps[1-i])});
  const dt=performance.now()-t0;ms+=dt;if(g.frame>120)peak=Math.max(peak,dt);
  g.tick(u);if(o.watch)o.watch(g,u);
  g.ps.forEach((p,i)=>{
   const m=M[i],k=mem[i],q=g.ps[1-i],key=p.act?.key;m.frames++;
   if(!p.stun&&!p.reborn&&!p.down)m.free++;if(p.guard)m.guard++;if(Math.abs(p.x-q.x)>6)m.far++;
   if(p.act!==k.act){
    const o=k.act;if(o&&o.count){if(!o.hit&&!o.touched)m.whiffs++}
    k.act=p.act;
    if(p.act&&!['dodge','throw','rise','riseroll','getup','tech','techroll','follow'].includes(key)){
     m.attacks++;m.keys[key]=(m.keys[key]||0)+1;if(key===k.last&&key===k.prev2&&!/^jab/.test(key))m.same++;k.prev2=k.last;k.last=key;
     if(key==='ult')m.ults++;if(p.act.m.kind==='grab')m.grabs++;if(p.act.m.kind==='strike'){m.strikes++;p.act.count=true}
    }
   }
   if(p.hold&&p.hold.n===1&&p.hold.key==='grab')m.grabbed++;
   // Ce que subit l'adversaire : une série dure tant qu'il n'a pas eu trois quarts de seconde à lui. Le répit va de sa liberté au prochain coup lancé près de lui.
   const taken=q.stun||q.down||q.held||q.tumble||q.reborn;k.calm=taken?0:k.calm+1;
   if(k.row&&k.calm===45){m.rows++;m.rowHits+=k.row;m.rowBest=Math.max(m.rowBest,k.row);if(k.row>3)m.rowLong++;k.row=0}
   if(was[1-i].stun&&!taken)k.rest=0;else if(taken)k.rest=-1;
   if(k.rest>=0&&(p.act&&p.act!==was[i].act&&key!=='dodge'&&Math.abs(p.x-q.x)<4||++k.rest>300)){m.rests++;m.rest+=k.rest;k.rest=-1}
   const out=!p.ground&&!p.stun&&!p.reborn&&!p.ledge&&!p.held&&lost(p);
   if(out&&!k.off){k.off=true;m.offstage++}
   if(k.off&&(p.ground||p.ledge)){k.off=false;m.returned++}
   if(p.reborn)k.off=false;
   const idle=!p.act&&!p.stun&&!p.reborn&&!q.reborn&&!p.guard&&!p.ledge&&!p.down&&Math.abs(p.x-q.x)>3&&Math.abs(p.x-k.x)<.35;if(idle){if(++k.still===240)m.stuck++}else{k.still=0;k.x=p.x}
  });
  for(const e of g.events){
   if(e.type==='hit'||e.type==='finish'){const i=1-e.i,m=M[i],k=mem[i];m.hits++;m.damage+=e.power;if(g.ps[i].act)g.ps[i].act.touched=true;
    const v=was[e.i],a=v.act;if(a&&!v.hit&&!v.stun&&a.t>=a.m.prep+a.m.active)m.punishes++;
    // Un enchaînement compte des coups différents : les impacts d'une même attaque n'en font qu'un.
    const blow=g.ps[i].act||e.key,cont=v.stun>0&&k.run;if(cont&&blow===k.blow)0;else if(cont){k.run++;if(k.run===2)m.combos++,m.comboHits+=2;else m.comboHits++;m.best=Math.max(m.best,k.run)}else k.run=1;if(blow!==k.blow)k.row++;k.blow=blow}
   if(e.type==='block'){M[e.i].blocks++;const a=g.ps[1-e.i].act;if(a)a.touched=true}
   if(e.type==='ko'){const p=was[e.i],b=g.clock-(e.i?b2(g,1):b2(g,0));M[e.i].deaths++;const f=g.ps[e.i].reborn?.fall||g.ps[e.i];if(g.clock-(f.launchedAt??-999)>200)M[e.i].suicides++;else if(Math.abs(f.launchX||0)>g.map.edge)M[1-e.i].edge++}
  }
 }
 if(g.winner>=0)M[g.winner].wins=1;
 return {m:M,frames:g.frame,winner:g.winner,us:ms/g.frame/2*1000,peak};
}
const b2=(g,i)=>g.ps[i].lastFrame||0;
const add=(a,b)=>{for(const k in b)if(k==='keys')for(const j in b.keys)a.keys[j]=(a.keys[j]||0)+b.keys[j];else if(k==='best'||k==='rowBest')a[k]=Math.max(a[k],b[k]);else a[k]=(a[k]||0)+b[k];return a};
const entropy=k=>{const v=Object.values(k),n=v.reduce((a,b)=>a+b,0);return n?-v.reduce((s,x)=>s+x/n*Math.log2(x/n),0):0};
const pct=(a,b)=>b?Math.round(a/b*1000)/10:0;
const report=(m,n)=>({'victoires %':pct(m.wins,n),'variété (bits)':+entropy(m.keys).toFixed(2),'coups dans le vide %':pct(m.whiffs,m.strikes),'répétitions %':pct(m.same,m.attacks),'attaques/min':+(m.attacks/m.frames*3600).toFixed(1),'saisies % des attaques':pct(m.grabs,m.attacks),'saisies réussies %':pct(m.grabbed,m.grabs),'touches/combat':+(m.hits/n).toFixed(1),'enchaînements/combat':+(m.combos/n).toFixed(1),'longueur moyenne':+(m.comboHits/(m.combos||1)).toFixed(2),'plus long':m.best,'punitions/combat':+(m.punishes/n).toFixed(1),'suicides/combat':+(m.suicides/n).toFixed(3),'retours réussis %':pct(m.returned,m.offstage),'KO hors du terrain/combat':+(m.edge/n).toFixed(2),'gardes gagnantes/combat':+(m.blocks/n).toFixed(1),'temps en garde %':pct(m.guard,m.frames),'ultimes/combat':+(m.ults/n).toFixed(2),'blocages/combat':+(m.stuck/n).toFixed(3),'temps loin %':pct(m.far,m.frames),'coups par série':+(m.rowHits/(m.rows||1)).toFixed(2),'plus longue série':m.rowBest,'séries de 4 et plus/min':+(m.rowLong/m.frames*3600).toFixed(2),'répit moyen (s)':+(m.rest/(m.rests||1)/60).toFixed(2)});
// Une série : toutes les paires demandées, réparties sur les cœurs. Chaque duel est rejoué les côtés échangés.
function series(jobs){
 const n=Math.min(Math.max(1,os.cpus().length-2),jobs.length),out=[];
 return Promise.all([...Array(n)].map((_,w)=>new Promise((ok,no)=>{const k=new Worker(__filename,{workerData:jobs.filter((_,i)=>i%n===w)});k.on('message',r=>out.push(r));k.on('error',no);k.on('exit',ok)}))).then(()=>out);
}
const jobsFor=(A,B,{seeds=2,stages=[0,1,2,5,12,15,16,19],pairs}={})=>{const l=[];for(let a=0;a<10;a++)for(let b=0;b<10;b++){if(pairs?!pairs.some(([x,y])=>x===a&&y===b):a===b)continue;for(let s=0;s<seeds;s++){const stage=stages[(a*5+b*3+s)%stages.length],seed=1000*a+100*b+s+7;l.push({ids:[a,b],stage,sides:[A,B],seed,A:0},{ids:[b,a],stage,sides:[B,A],seed,A:1})}}return l};
function total(res){
 const T=[blank(),blank()];let n=0,frames=0,us=0,peak=0;const by=[...Array(10)].map(()=>[blank(),0]);
 for(const r of res){n++;frames+=r.frames;us+=r.us;peak=Math.max(peak,r.peak);add(T[0],r.m[r.job.A]);add(T[1],r.m[1-r.job.A]);const id=r.job.ids[r.job.A];add(by[id][0],r.m[r.job.A]);by[id][1]++}
 return {n,A:report(T[0],n),B:report(T[1],n),'durée (s)':+(frames/n/60).toFixed(1),'µs par décision':+(us/n).toFixed(1),'pointe (ms)':+peak.toFixed(2),raw:T,by};
}
module.exports={load,fight,series,jobsFor,total,report,entropy,blank,add};
if(!isMainThread&&workerData){const L=load();for(const j of workerData)parentPort.postMessage({...fight(L,j.ids,j.stage,j.sides,j.seed,j.o),job:j})}
else if(require.main===module){
 const [a='neuf',b='vieux',la=2,lb=la,seeds=2]=process.argv.slice(2),side=(n,l)=>({brain:n==='neuf'?'neuf':'vieux',level:+l,clever:n!=='vieux'});
 series(jobsFor(side(a,la),side(b,lb),{seeds:+seeds})).then(r=>{const t=total(r);console.log(`${a} (${la}) contre ${b} (${lb}), ${t.n} duels, ${t['durée (s)']} s en moyenne, ${t['µs par décision']} µs par décision, pointe ${t['pointe (ms)']} ms`);
  console.table(Object.fromEntries(Object.keys(t.A).map(k=>[k,{[a+' '+la]:t.A[k],[b+' '+lb]:t.B[k]}])));
  console.log('Victoires de',a,'par athlète :',t.by.map(([m,n],i)=>i+':'+Math.round(m.wins/n*100)+'%').join(' '))});
}
