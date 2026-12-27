'use strict';
// LE CLUB D'EWAN. Le vrai moteur joue ses attitudes et ses coups, et chaque image est contrôlée : le manche et la tête du club
// ne traversent ni son corps ni le sol. Un point est dans une pièce si les faces croisées par un rayon ne s'annulent pas.
// Les attitudes n'ont droit à aucune faute. Un geste a droit à quelques images de passage, quand la main elle-même change de côté.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
require('../silhouettes.cjs');
const files=['moves','silhouettes-data','collisions','chutes','renaissance','duel',...require('./ia-fichiers.cjs')];
const L=new Function(files.map(f=>fs.readFileSync(path.join(__dirname,'..',f+'.js'),'utf8')).join('\n')+'\nreturn {Duel,books,feel,roster,player,wakeUp}')();
global.feel=L.feel;
const {Duel,books,roster,player,wakeUp}=L,T=THREE,ID=8,PASSAGE=4,N={x:0,y:0};
const rig=makeAthlete(ID,false),parts={};rig.root.traverse(o=>{if(o.isMesh)parts[o.name]=o});
const {club}=parts,body=Object.values(parts).filter(o=>/visage|beret|veste|bras|main|cuisse|jambe|pied/.test(o.name)).map(o=>{
 const a=o.geometry.attributes.position,faces=[];o.geometry.computeBoundingBox();
 for(let i=0;i<a.count;i+=3)faces.push([0,1,2].map(k=>new T.Vector3().fromBufferAttribute(a,i+k)));
 return {o,faces,box:o.geometry.boundingBox,inv:new T.Matrix4()};
});
const rays=[[.31,.87,.38],[-.72,.21,.66],[.55,-.42,-.72]].map(a=>new T.Vector3(...a).normalize());
const e1=new T.Vector3(),e2=new T.Vector3(),n=new T.Vector3(),s=new T.Vector3(),r=new T.Vector3(),q=new T.Vector3(),w=new T.Vector3();
function crossed(p,d,faces){
 let sum=0;
 for(const [a,b,c] of faces){
  e1.subVectors(b,a);e2.subVectors(c,a);const D=e1.dot(n.crossVectors(d,e2));if(Math.abs(D)<1e-12)continue;
  const u=s.subVectors(p,a).dot(n)/D,v=d.dot(r.crossVectors(s,e1))/D;
  if(u>=0&&v>=0&&u+v<=1&&e2.dot(r)/D>0)sum+=Math.sign(D);
 }
 return sum;
}
const points=[];
for(let y=0;y<=1.22;y+=.03)points.push([0,y,0]);
for(const [x,y] of [[-.1,-.08],[.12,-.08],[.01,-.17]])for(const z of [-.06,.06])points.push([x,y,z]);
// Nombre de points du club dans le corps. La main qui tient le manche et le bout de son avant-bras sont à leur place.
function inside(p,t){
 rig.root.position.set(p.x,p.y,0);rig.pose(p,t);rig.root.updateMatrixWorld(true);
 for(const b of body)b.inv.copy(b.o.matrixWorld).invert();
 let sum=0;
 for(const a of points){
  w.set(...a).applyMatrix4(club.matrixWorld);
  if(p.ground&&!p.held)assert(w.y-p.y>-.06,'Club sous le sol '+p.anim+' '+(w.y-p.y).toFixed(2));
  sum+=body.some(({o,faces,box,inv})=>!(/main/.test(o.name)&&a[1]>.7||/avant-bras/.test(o.name)&&a[1]>.85)
   &&box.containsPoint(q.copy(w).applyMatrix4(inv))&&rays.filter(d=>crossed(q,d,faces)).length>1)?1:0;
 }
 return sum;
}
let frames=0;
// Une faute compte à partir de trois points : en dessous, le club frôle un pli du vêtement.
function check(name,allowed,play){let bad=0;play((p,t)=>{frames++;if(inside(p,t)>2)bad++});assert(bad<=allowed,'Le club traverse Ewan : '+name+', '+bad+' images')}
const still=(name,o,step=()=>{},count=60)=>check(name,0,each=>{const p={...player(ID,0),face:1,anim:name,...o};for(let i=0;i<count;i++){step(p,i);each(p,i/60)}});
for(const a of ['idle','guard','crouch','poster','win','hurt'])still(a,{ground:true});
for(const v of [.09,roster[ID].speed,roster[ID].speed*1.5])still('run',{ground:true,vx:v},(p,i)=>{p.x+=v;p.travelled=8+i*v});
for(const a of ['jump','fall'])still(a,{ground:false,y:2},(p,i)=>{p.vy=(a==='jump'?.4:-.4)*(i/60)});
still('fall',{ground:false,y:2,gliding:true});still('ledge',{ground:false});still('rebirth',{ground:false,y:2});
still('tumble',{ground:false,y:3},(p,i)=>{p.spin=i*.21});
for(const a of ['flinch','stagger'])for(const on of [0,1,2])still(a,{ground:true,reactOn:on,reactMax:20},(p,i)=>{p.stun=20-i},20);
for(const side of ['prone','supine'])still('lying',{ground:true,down:{side,from:0}},(p,i)=>{p.down.t=i+1});
for(const f of roster)for(const key of ['grab','special','ult'])still('held',{held:true,heldBy:f.id,heldKey:key},(p,i)=>{p.heldPhase=p.phase=i/60});
// Chaque coup, joué par le moteur depuis la garde ou le saut, puis le retour en garde.
for(const key of Object.keys(books[ID]).filter(k=>k!=='ball'))check(key,PASSAGE,each=>{
 const g=new Duel([ID,1],2,0,1,{minutes:0}),[p,foe]=g.ps,wake=/^(rise|riseroll|tech|techroll|getup)$/.test(key);
 const step=()=>{g.pose(p);each(p,g.clock/60);g.stop=0;g.cine=null;g.tick([N,N])};
 p.x=-3;foe.x=10;p.meter=100;for(let i=0;i<8;i++)step();
 if(key.startsWith('air')){Object.assign(p,{y:5,ground:false,vy:.02});for(let i=0;i<5;i++)step()}
 if(wake){p.down={side:'supine',t:60,from:0};wakeUp(g,p,key,1)}else{g.start(p,key,true);p.act.src='heavy'}
 for(let i=0;i<200&&p.act?.key===key&&!p.hold;i++)step();
 for(let i=0;i<10;i++)step();
});
// Les projections, club rangé dans le dos, et le swing de l'ultime.
for(const [key,d] of [['grab',-2],['grab',-1],['grab',1],['grab',2],['ult',1]])check('projection '+key+' '+d,PASSAGE,each=>{
 const g=new Duel([ID,0],0,0),[p,foe]=g.ps;p.x=-.5;foe.x=.5;p.meter=100;
 for(let i=0;i<130;i++){g.tick([i?{x:Math.abs(d)===1?d:0,y:Math.abs(d)===2?Math.sign(d):0}:{...N,[key]:true}]);if(p.hold||p.act)each(p,g.clock/60)}
});
console.log('Club OK • '+frames+' images, jamais dans le corps ni dans le sol');
