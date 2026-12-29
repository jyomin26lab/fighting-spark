// Mode Arcade : règles du parcours, puis vrais combats joués par l'ordinateur des deux côtés.
const fs=require('fs'),assert=require('assert/strict'),read=f=>fs.readFileSync(__dirname+'/../'+f+'.js','utf8');
const memory={};
const L=new Function('localStorage',['moves','chimere/fiche','silhouettes-data','chimere/silhouette','collisions','chutes','renaissance','courts','sport','duel',...require('./ia-fichiers.cjs'),'chimere/combat','arcade/regles'].map(read).join('\n')+
 `;setFeel('ultimate');return {BOSS,Duel,roster,bodies,books,cpu,sportCpu,openCpu,hurtVolumes,player,stageDefs,ArcadeRun,ArcadeDifficulty,ArcadeIntensity,ArcadeOpponentPool,ArcadeEncounter,ArcadeRewards,ArcadeModifiers,ArcadeMinigames,ArcadeScore,ArcadeSave,arcadeUpgrades,arcadeHomes,neutral}`)({getItem:k=>memory[k]??null,setItem:(k,v)=>{memory[k]=v}});
const {ArcadeRun:Run,ArcadeDifficulty:Dif,ArcadeOpponentPool:Pool,ArcadeEncounter:Enc,ArcadeRewards:Rew,ArcadeModifiers:Mods,ArcadeScore:Score,ArcadeSave:Save,arcadeUpgrades:ups,roster}=L;
const sheets=JSON.stringify([L.bodies,L.books,roster]);
const result=(won,o={})=>({won,lives:won?2:0,lost:1,damage:80,seconds:35,points:won?[3,1]:[1,3],...o});

// Jauge : tous les dixièmes, sans dérive ; hors bornes et valeurs abîmées ramenées.
let v=0;for(let i=0;i<=100;i++){assert.equal(v,i/10);assert.ok(Dif.level(v)>=0&&Dif.level(v)<=3);v=Dif.snap(v+.1)}
assert.equal(v,10);assert.equal(Dif.snap(-4),0);assert.equal(Dif.snap(NaN),3);
assert.deepEqual([0,1.9,2,4,6,8,9.9,10].map(x=>Dif.tier(x)),[0,0,1,2,3,4,4,5]);
let moved=0,frames=0;while(moved<100)moved+=Dif.pace(frames++);assert.ok(frames>100&&frames<300,'toute la jauge en 2 à 5 s : '+frames);

// Parcours entiers, pour chaque athlète et plusieurs graines : chacun battu une fois, aucun doublon, propositions reproductibles.
for(const f of roster)for(let seed=1;seed<=40;seed++){
 const run=Run.create(f.id,seed%11,seed%3===0,seed),met=[];let guard=0;
 assert.deepEqual(run.plan.filter(k=>k==='volley'||k==='tennis'),['volley','tennis']);assert.deepEqual(run.plan.slice(-2),['final','boss0']);
 if(!run.plan.includes('miroir'))assert.deepEqual(run.plan,['combat','combat','combat','volley','combat','combat','combat','tennis','combat','combat','combat','final','boss0']);
 while(run.phase!=='fin'){
  assert.ok(++guard<60);
  Object.assign(run,JSON.parse(JSON.stringify(run)));assert.ok(Save.valid(run));
  if(run.phase==='choix'){
   const offers=Pool.offers(run);assert.deepEqual(offers,Pool.offers(run));
   assert.equal(offers.length,Math.min(3,run.remainingOpponents.length));assert.equal(new Set(offers.map(o=>o.id)).size,offers.length);
   for(const o of offers){assert.ok(run.remainingOpponents.includes(o.id)&&o.id!==f.id&&L.stageDefs[o.stage]&&o.intensity>=0&&o.intensity<=10)}
   for(let i=1;i<offers.length;i++)assert.ok(offers[i].reward>offers[i-1].reward&&offers[i].intensity>=offers[i-1].intensity&&offers[i].mult>offers[i-1].mult);
   Run.choose(run,seed%offers.length);
  }else if(run.phase==='combat'){
   const e=run.currentEncounter,lose=(seed+guard)%9===0;if(e.type==='combat'||e.type==='final')if(!lose)met.push(e.id);
   assert.equal(Enc.rules(run).seed,Enc.rules(run).seed);
   Run.finish(run,result(!lose));
  }else if(run.phase==='prime'){
   const l=Rew.draw(run);assert.deepEqual(l,Rew.draw(run));assert.equal(new Set(l).size,3);
   for(const k of l)assert.ok(run.upgrades.filter(u=>u===k).length<ups[k][4]);
   Run.take(run,l[seed%3]);
  }else if(run.phase==='continue'){const was=run.currentIntensity,n=run.upgrades.length;Run.retry(run);assert.ok(run.continuesRemaining>=0&&run.upgrades.length===n&&run.currentIntensity<=was)}
  assert.ok(run.currentIntensity>=0&&run.currentIntensity<=10&&run.highestIntensity>=run.currentIntensity&&run.totalScore>=0);
  if(run.locked)assert.equal(run.currentIntensity,run.initialIntensity);
 }
 if(run.won){assert.deepEqual(met.sort((a,b)=>a-b),roster.map(x=>x.id).filter(id=>id!==f.id));assert.equal(run.remainingOpponents.length,0)}
}
// Le nombre d'adversaires suit le jeu : de 1 à 20, les épreuves restent intercalées et le dernier reste le dernier.
for(let n=1;n<=20;n++)for(let seed=0;seed<5;seed++){const p=Enc.plan(n,seed);assert.equal(p.filter(k=>k==='combat'||k==='final').length,n);assert.deepEqual(p.slice(-2),['final','boss0'])}
// Chimère-09 : une réserve de vie, une seule vie, pas de chronomètre ; vaincu, il termine le parcours sans compter parmi les athlètes.
{const r=Run.create(0,6,true,3);r.step=r.plan.length-1;Run.arrive(r);assert.deepEqual([r.phase,r.currentEncounter.type,r.currentEncounter.id],['combat','boss',L.BOSS]);assert.ok(Save.valid(JSON.parse(JSON.stringify(r))));
 const g=new L.Duel([0,L.BOSS],17,1,1,Enc.rules(r));assert.deepEqual([g.boss.I,g.ps[1].lives,g.limit],[6,1,0]);const beaten=r.defeatedOpponents.length;Run.finish(r,result(true));assert.ok(r.won&&r.defeatedOpponents.length===beaten);
 // Un parcours enregistré avant son arrivée le reçoit.
 const old=Run.create(1,3,false,8);old.plan.pop();memory[Save.key]=JSON.stringify({records:{},run:old});assert.equal(Save.read().run.plan.at(-1),'boss0');
 // Un parcours commencé quand le jeu comptait neuf athlètes se termine avec ses huit adversaires, et le boss y retrouve son numéro.
 const neuf=Run.create(1,3,false,8);neuf.remainingOpponents=neuf.remainingOpponents.filter(id=>id<9);neuf.plan=Enc.plan(8,8);memory[Save.key]=JSON.stringify({records:{},run:neuf});assert.equal(Save.read().run.remainingOpponents.length,8);
 neuf.step=neuf.plan.length-1;Run.arrive(neuf);neuf.currentEncounter.id=9;memory[Save.key]=JSON.stringify({records:{},run:neuf});assert.equal(Save.read().run.currentEncounter.id,L.BOSS);delete memory[Save.key]}

// Intensité : seul le meilleur exploit compte, jamais au-dessus de 10.
const gain=o=>L.ArcadeIntensity.gain(result(true,o));
assert.deepEqual([gain(),gain({seconds:20}),gain({lost:0,seconds:20}),gain({lost:0,damage:0,seconds:20})],[.2,.3,.4,.5]);
// Cumul : chaque effet respecte son plafond, même tout pris au maximum ; rien n'est offert au-delà du cumul permis.
const all=Object.entries(ups).flatMap(([k,u])=>Array(u[4]).fill(k)),full=Mods.of(all);
for(const [k,[lo,hi]] of Object.entries(Mods.caps))assert.ok(full[k]===undefined||full[k]>=lo&&full[k]<=hi,k);
const run=Run.create(0,5,false,3);run.currentEncounter=Pool.offers(run)[0];run.upgrades=all.slice();assert.equal(Rew.draw(run).length,0);
run.upgrades=all.slice(1);assert.equal(Rew.draw(run).length,1);
// Le Phénix ne sert qu'à un combat.
// Trois vies pour le joueur, une seule pour chaque adversaire ; au temps, c'est la vie perdue qui compte, pas l'écart de départ.
{run.upgrades=[];const g=new L.Duel([0,1],0,1,1,Enc.rules(run)),[a,b]=g.ps;assert.deepEqual([a.lives,b.lives],[3,1]);a.hp=80;b.hp=20;g.time=0;g.tick([]);assert.equal(g.winner,1)}
run.phase='combat';run.upgrades=['phenix','poing'];assert.equal(new L.Duel([0,1],0,1,1,Enc.rules(run)).ps[0].lives,4);Run.finish(run,result(true));assert.deepEqual(run.upgrades,['poing']);
// Quitter : aucun Continue, la partie s'arrête et ne garde rien.
const lost=Run.create(2,3,false,9);Run.choose(lost,0);for(const _ of [0,1]){Run.finish(lost,result(false));assert.equal(lost.phase,'continue');Run.retry(lost)}Run.finish(lost,result(false));assert.equal(lost.phase,'fin');assert.equal(lost.won,false);

// Score et rangs : SPARK demande le sommet, sans Continue ; une victoire facile reste loin derrière.
const play=(I,o)=>{const r=Run.create(1,I,false,5);let n=0;while(r.phase!=='fin'&&n++<60){if(r.phase==='choix')Run.choose(r,Pool.offers(r).length-1);else if(r.phase==='combat')Run.finish(r,result(true,o));else Run.take(r,Rew.draw(r)[0])}return r};
const ace=play(8,{lives:3,lost:0,damage:0,seconds:22,points:[3,0]}),easy=play(0,{lives:1,lost:2,seconds:90,points:[3,2]}),mid=play(4);
assert.equal(Score.rank(ace),'SPARK');assert.ok(['D','C'].includes(Score.rank(easy)),Score.rank(easy));assert.ok(['B','A'].includes(Score.rank(mid)),Score.rank(mid));
assert.ok(ace.totalScore>mid.totalScore&&mid.totalScore>easy.totalScore);ace.continuesUsed=1;assert.notEqual(Score.rank(ace),'SPARK');

// Sauvegarde : aller-retour, records, fichier abîmé.
const data=Save.read();assert.deepEqual(data,{records:{},run:null,boss:false});
data.run=JSON.parse(JSON.stringify(Run.create(4,6,true,77)));assert.equal(Save.record(data.records,mid,'B'),true);assert.equal(Save.record(data.records,easy,'D'),false);Save.write(data);
const back=Save.read();assert.deepEqual(back.run,data.run);assert.deepEqual(back.records[1],{score:mid.totalScore,rank:'B',top:mid.highestIntensity,time:Math.min(mid.totalTime,easy.totalTime),runs:2,clean:2});
for(const bad of ['{','null','{"run":{"v":1}}','{"records":{"1":{"rank":"Z"}},"run":{"v":1,"playerId":0,"remainingOpponents":[0]}}',JSON.stringify({run:{...data.run,upgrades:['constructor']}}),JSON.stringify({run:{...data.run,remainingOpponents:[0,0]}})]){memory[Save.key]=bad;assert.deepEqual(Save.read(),{records:{},run:null,boss:false})}
memory[Save.key]='{"boss":true}';assert.equal(Save.read().boss,true);delete memory[Save.key];

// Moteur : sans écart, le duel de l'Arcade est celui des autres modes, au pas près.
const track=(g,n=1500)=>{let h=0;for(let k=0;k<n;k++){g.tick([L.cpu(g,g.ps[0],g.ps[1])]);for(const p of g.ps)h=Math.imul(h^Math.round(p.x*1e4)^Math.round(p.y*1e4)^Math.round(p.hp*10),16777619)}return h};
assert.equal(track(new L.Duel([3,4],0,1,2,{seed:5})),track(new L.Duel([3,4],0,1,2,{seed:5,mods:[{},{}],gravity:1})));
// Chaque amélioration change ce qu'elle annonce, sur le combattant seulement.
const duel=(mods,o={})=>new L.Duel([0,1],0,1,1,{seed:5,mods,...o});
{const hit=(m,q={},n=1)=>{const g=duel([m,q]);let last=0;while(n--)g.hit(g.ps[0],g.ps[1],{...L.books[0].heavy,key:'heavy'},1,60,false);return g.ps[1]};
 const plain=hit({});assert.ok(hit({damage:1.2}).hp>plain.hp&&hit({},{taken:.9}).hp<plain.hp&&hit({launch:1.15}).knock>plain.knock&&hit({smash:1.26}).knock>plain.knock&&hit({},{heavy:1.3}).knock<plain.knock&&hit({first:1.6}).hp>plain.hp);
 const small=(m)=>{const g=duel([m,{}]);for(let i=0;i<30;i++){g.ps[1].hp=0;g.ps[0].usage=[];g.hit(g.ps[0],g.ps[1],{...L.books[0].jab,name:'x'+i},1,0,false);small.sum+=g.ps[1].hp}};
 small.sum=0;small({});const base=small.sum;small.sum=0;small({damage:1.05});assert.ok(small.sum>base&&small.sum<=base*1.06+1,'+5 % sur de petits coups : '+base+' → '+small.sum)}
{const g=duel([{jumps:1},{}]);const p=g.ps[0];p.y=6;p.ground=false;let n=0;for(let i=0;i<60;i++){const was=p.jumps;g.tick([{...L.neutral(),jump:i%6===0},L.neutral()]);if(p.jumps<was)n++}assert.equal(n,2,'deux sauts en l’air')}
{const g=duel([{size:1.45},{size:.62}]),top=p=>Math.max(...L.hurtVolumes(p).map(v=>Math.max(v.y1,v.y2)+v.r));assert.ok(top(g.ps[0])/top(g.ps[1])>2)}
{const air=gravity=>{const g=duel([{},{}],{gravity});let n=0;g.tick([{...L.neutral(),jump:true},L.neutral()]);do{g.tick([{...L.neutral(),jump:true},L.neutral()]);n++}while((n<10||!g.ps[0].ground)&&n<400);return n};assert.ok(air(.55)>air(1)*1.35)}

// Vrais combats : toutes les intensités finissent un parcours entier, épreuves comprises, sans blocage.
const fight=(ids,rules,skill)=>{
 const g=new L.Duel(ids,rules.stage,1,rules.level,rules);let n=0;
 while(g.winner<0&&n++<(rules.minutes||9)*3600+4000){const save=g.level;g.level=skill;const u=(g.match?g.match.camps?L.sportCpu:L.openCpu:L.cpu)(g,g.ps[0],g.ps[1]);g.level=save;g.tick([u])}
 return {g,n};
};
const all10=[];
for(const [id,I] of [[0,0],[3,5],[7,10]]){
 const r=Run.create(id,I,true,id*7+1);let n=0;
 while(r.phase!=='fin'&&n++<40){
  if(r.phase==='choix')Run.choose(r,n%Pool.offers(r).length);
  else if(r.phase==='prime')Run.take(r,Rew.draw(r)[0]);
  else if(r.phase==='continue')Run.retry(r);
  else{const e=r.currentEncounter,{g,n:t}=fight([r.playerId,e.id],{...Enc.rules(r),stage:e.stage},3);assert.ok(g.winner>=0,'combat fini : '+e.type+' '+e.id+' terrain '+e.stage);
   all10.push(t);const st=g.stats[1];Run.finish(r,{won:n%25===24||g.winner===0||r.continuesRemaining===0,lives:Math.max(1,g.ps[0].lives),lost:3-g.ps[0].lives,damage:Math.round(st.damage),seconds:t/60,points:g.points.slice()})}
 }
 assert.ok(r.won,'parcours terminé '+id+' '+r.phase);
}
// L'ordinateur progresse : d'une intensité à l'autre, il bat de plus en plus un adversaire fixe de niveau Sportif.
const rate=[0,3.3,6.7,10].map(I=>{let w=0,n=0;for(let k=0;k<36;k++){const a=k%9,b=(k*4+1+(k/9|0))%9,{g}=fight([a,b],{stage:2,level:Dif.level(I),clever:true,minutes:5,stocks:2,seed:k*91+7},1);n++;w+=g.winner===1}return w/n});
console.log('victoires contre un Sportif, intensités 0 · 3.3 · 6.7 · 10 :',rate.map(x=>x.toFixed(2)).join(' · '));
assert.ok(rate[0]<.35&&rate[0]<rate[1]&&rate[1]<rate[3]&&rate[2]<=rate[3]+.06&&rate[3]>.6,'IA progressive');
// Après tout cela, les fiches des athlètes sont intactes.
assert.equal(JSON.stringify([L.bodies,L.books,roster]),sheets);
console.log('arcade ok');
