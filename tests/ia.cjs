'use strict';
// node tests/ia.cjs — le cerveau des adversaires (ai/) : règles qu'il respecte, niveaux et rangs, tempéraments, mémoire, coût.
// Les duels tournent sur tous les cœurs (tests/ia-banc.cjs) ; mêmes graines et côtés échangés pour chaque comparaison.
const assert=require('node:assert/strict'),B=require('./ia-banc.cjs'),L=B.load(),none=()=>({x:0,y:0});
const run=(hide,steps=2600)=>{
 const g=new L.Duel([2,5],0,0,2,{seed:31}),out=[];
 for(let t=0;t<steps&&g.winner<0;t++){
  const u=g.ps.map((p,i)=>{const q=g.ps[1-i],keep=[q.u,q.prev,q.buf];if(hide){q.u={x:-1,y:1,heavy:true};q.prev={light:true,x:1};q.buf={special:{x:1,y:1,n:3}}}
   const c=L.cpu(g,p,q);[q.u,q.prev,q.buf]=keep;return c});
  g.tick(u);out.push(g.ps.map(p=>p.x.toFixed(4)+p.hp+(p.act?.key||'')).join())}
 return out.join('|');
};
const plain=run(false);assert.equal(plain,run(false),'même graine, même duel');
assert.equal(plain,run(true),'l’ordinateur lit les commandes de son adversaire');
// Un coup n'existe pour lui qu'après son temps de réaction, à chaque niveau.
for(const level of [0,1,2,3]){
 const g=new L.Duel([0,1],2,0,level,{seed:5+level}),[p,q]=g.ps;p.x=-4;q.x=4;for(let t=0;t<60;t++)g.tick([L.cpu(g,p,q)&&none(),none()]);
 g.start(q,'heavy');const act=q.act;let seen=-1;for(let t=0;t<60&&seen<0;t++){L.cpu(g,p,q);if(L.mindOf(g,p).seen.act===act)seen=t;g.tick([none(),none()])}
 const [lo,hi]=[[24,44],[17,30],[11,22],[8,16]][level];assert(seen>=lo&&seen<=hi,'niveau '+level+' voit un coup après '+seen+' pas');
}
// Mémoire : une garde répétée se remarque, puis s'oublie quand le joueur change de jeu.
{
 const g=new L.Duel([0,3],2,0,3,{seed:9}),M=L.mindOf(g,g.ps[0]),S=L.skillOf(3),P=L.tempers[0],odds=()=>L.odds(M,S,P,'approche','garde',.16),before=odds();
 for(let i=0;i<8;i++)L.learn(M,'approche','garde');const after=odds();for(let i=0;i<14;i++)L.learn(M,'approche','coup');
 assert(after>before+.3,'habitude non retenue '+after);assert(odds()<after-.25,'habitude jamais oubliée '+odds());
 assert.equal(L.odds(M,L.skillOf(0),P,'approche','garde',.16),.16,'un débutant ne lit pas les habitudes');
}
const side=(brain,level,style)=>({brain,level,clever:brain==='neuf'||level>2,style}),duo=(tag,a,b,o)=>B.jobsFor(a,b,{seeds:1,...o}).map(j=>({...j,tag}));
// Une paire sur deux suffit aux écarts attendus : quatre-vingt-dix duels par comparaison.
const half=[];for(let a=0;a<10;a++)for(let b=0;b<a;b++)half.push((a+b)%2?[a,b]:[b,a]);
const N=(l,s)=>side('neuf',l,s),jobs=[...duo('expert',N(2),side('vieux',2)),...duo('0-1',N(1),N(0),{pairs:half}),...duo('1-2',N(2),N(1),{pairs:half}),
 ...duo('rang',N(1,{rang:'rival'}),N(1,{rang:'debutant'}),{pairs:half}),...duo('eleve',N(1,{rang:'avance'}),N(1,{rang:'debutant'}),{pairs:half})];
B.series(jobs).then(res=>{
 const by={};for(const r of res)(by[r.job.tag]??=[]).push(r);
 const T=Object.fromEntries(Object.entries(by).map(([k,l])=>[k,B.total(l)])),wins=k=>T[k].A['victoires %'];
 for(const k in T)console.log(k.padEnd(8),wins(k)+' % de victoires,',T[k].n,'duels');
 const {A,B:O}=T.expert;console.log('Expert, nouvelle / ancienne : dans le vide',A['coups dans le vide %'],'/',O['coups dans le vide %'],'· suicides',A['suicides/combat'],'/',O['suicides/combat'],'· punitions',A['punitions/combat'],'/',O['punitions/combat']);
 assert(wins('expert')>70);assert(A['coups dans le vide %']<O['coups dans le vide %']-12);assert(A['punitions/combat']>O['punitions/combat']*1.3);assert(A['suicides/combat']<.04);assert(A['retours réussis %']>86);
 assert(wins('0-1')>62,'Sportif ne bat pas Découverte');assert(wins('1-2')>62,'Expert ne bat pas Sportif');assert(wins('rang')>70,'un rival ne domine pas un débutant');assert(wins('eleve')>58);
 assert(T['1-2'].A['temps en garde %']<25&&T['1-2'].A['attaques/min']>20,'trop passif');
 // Répit : il ne s'acharne pas, d'autant moins que le niveau est bas.
 const rest=t=>[t.A['répit moyen (s)'],t.A['plus longue série'],t.A['séries de 4 et plus/min']],[r1,b1,l1]=rest(T['0-1']),[r2,,l2]=rest(T['1-2']);console.log('répit Sportif',r1,'s, plus longue série',b1,'· Expert',r2,'s');
 assert(r1>1.8&&b1<=6&&l1<.2,'Sportif ne laisse pas respirer');assert(r2>1.25&&r2<r1&&l2<.6,'Expert ne laisse pas respirer');
 // Tempéraments : on les reconnaît à leurs chiffres.
 const M=Array.from({length:10},()=>B.blank());for(const r of [...by.expert,...by['1-2']])B.add(M[r.job.ids[r.job.A]],r.m[r.job.A]);
 const air=i=>Object.entries(M[i].keys).filter(([k])=>k.startsWith('air')).reduce((a,[,n])=>a+n,0)/M[i].attacks,grab=i=>M[i].grabs/M[i].attacks,shots=i=>['special','specialD'].reduce((a,k)=>a+(M[i].keys[k]||0),0)/M[i].attacks;
 console.log('part aérienne',M.map((_,i)=>air(i).toFixed(2)).join(' '),'\nsaisies',M.map((_,i)=>grab(i).toFixed(2)).join(' '),'\ntirs',M.map((_,i)=>shots(i).toFixed(2)).join(' '));
 assert(air(0)>air(3)*1.25,'Naël pas plus aérien que Malo');assert(grab(1)>grab(4)*1.3&&grab(3)>grab(2)*1.3,'Aya et Malo ne saisissent pas plus');assert(shots(8)>shots(3)&&shots(2)>shots(0)*.8,'Ewan et Téo ne tirent pas');
 console.log('IA OK');
});
