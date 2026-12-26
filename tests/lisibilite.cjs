'use strict';
// LISIBILITÉ DES COUPS. Le vrai moteur joue chaque coup, le vrai modèle est réduit à une ombre chinoise, à la taille qu'il a en jeu
// sur une image de 480 lignes. Ce qu'un adversaire peut lire sans couleur, sans effet et sans texte, en surfaces de corps :
//  armé      : écart entre la garde et la pose tenue aux trois cinquièmes de la préparation
//  contraste : écart entre cette pose et celle du contact, donc l'ampleur du geste
//  contact   : écart entre la garde et le contact
//  jumeau    : l'autre coup du même athlète, au sol ou en l'air comme lui, dont l'armé ressemble le plus au sien, et leur écart
// node tests/lisibilite.cjs : contrôle. Avec un nom d'athlète : son tableau. Les effets et les couleurs ne sont pas jugés ici.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
require('../silhouettes.cjs');
const files=['moves','silhouettes-data','collisions','chutes','renaissance','duel',...require('./ia-fichiers.cjs')];
const L=new Function(files.map(f=>fs.readFileSync(path.join(__dirname,'..',f+'.js'),'utf8')).join('\n')+'\nreturn {Duel,books,feel,roster}')();
global.feel=L.feel;
const {Duel,books,roster}=L,T=THREE;
// 480 lignes pour un cadre de 21 unités de large : 40 points par unité. Fenêtre de 6 × 5 unités autour des pieds.
const K=40,W=6*K,H=5*K,OX=3*K,OY=1.2*K,CA=Math.cos(Math.PI/20),SA=Math.sin(Math.PI/20);
const v=new T.Vector3();
function raster(meshes,px,py,out=new Uint8Array(W*H)){
 for(const o of meshes){
  const pos=o.geometry.attributes.position,ix=o.geometry.index,n=ix?ix.count:pos.count,P=[];
  for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld);P.push([(v.x-px)*K+OX,((v.y-py)*CA-v.z*SA)*K+OY])}
  for(let i=0;i<n;i+=3){
   const [a,b,c]=[0,1,2].map(k=>P[ix?ix.getX(i+k):i+k]),d=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);if(!d)continue;
   const x0=Math.max(0,Math.ceil(Math.min(a[0],b[0],c[0])-.5)),x1=Math.min(W-1,Math.floor(Math.max(a[0],b[0],c[0])-.5)),y0=Math.max(0,Math.ceil(Math.min(a[1],b[1],c[1])-.5)),y1=Math.min(H-1,Math.floor(Math.max(a[1],b[1],c[1])-.5));
   for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const X=x+.5,Y=y+.5,u=((b[0]-X)*(c[1]-Y)-(b[1]-Y)*(c[0]-X))/d,w=((c[0]-X)*(a[1]-Y)-(c[1]-Y)*(a[0]-X))/d;if(u>=-1e-9&&w>=-1e-9&&u+w<=1+1e-9)out[y*W+x]=1}
  }
 }
 return out;
}
const area=s=>{let n=0;for(const p of s)n+=p;return n},xor=(a,b)=>{let n=0;for(let i=0;i<a.length;i++)n+=a[i]^b[i];return n};
const rigs=[],rigOf=id=>rigs[id]??=makeAthlete(id,false);
const seen=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true};
const meshesOf=rig=>{const l=[];rig.root.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&seen(o))l.push(o)});return l};
// Les images d'un coup, jouées par le moteur : la garde, puis {t, s : ombre}.
function play(id,key){
 const g=new Duel([id,1],2,0,1,{minutes:0}),[p,q]=g.ps,rig=rigOf(id),N={x:0,y:0},m=books[id][key],frames=[];
 const show=()=>{g.pose(p);rig.root.position.set(p.x,p.y,0);rig.pose(p,g.clock/60);rig.root.updateMatrixWorld(true);return raster(meshesOf(rig),p.x,p.y)};
 p.x=-3;q.x=10;p.meter=100;for(let i=0;i<20;i++){g.tick([N,N]);show()}
 if(key.startsWith('air')){Object.assign(p,{y:5,ground:false,vy:.02});for(let i=0;i<4;i++){g.tick([N,N]);show()}}
 const rest=show();g.start(p,key,true);p.act.src='heavy';
 for(let i=0;i<200&&p.act?.key===key&&!p.hold;i++){const s=show();if(frames.at(-1)?.t!==p.act.t)frames.push({t:p.act.t,s});g.stop=0;g.cine=null;g.tick([N,N])}
 return {m,rest,frames};
}
const KEYS=['jab','jab2','jab3','side','up','down','dash','heavy','heavyU','heavyD','air','airF','airB','airU','airD','grab','special','specialF','specialU','specialD','ult'];
// Dès six images de préparation, un coup s'annonce : son armé quitte la garde et ne se confond avec aucun autre. À partir de onze, on a
// le temps de réagir (près d'un cinquième de seconde) : l'écart exigé grandit. Un coup et sa version chargée partent du même côté, c'est voulu. Le deuxième et le troisième coup
// d'un enchaînement ne partent jamais seuls : rien à confondre.
const VIF=6,LENT=11,ARME=.4,JUMEAU=.38,DISTINCT=.2,meme=(a,b)=>'heavy'+{side:'',up:'U',down:'D'}[a.key]===b.key;
function report(id){
 const l=KEYS.map(key=>{const {m,rest,frames}=play(id,key),A=area(rest),at=t=>frames.findLast(f=>f.t<=t).s,wind=at(Math.floor(m.prep*.6)),hit=at(m.prep+Math.min(1,m.active-1));
  return {key,prep:m.prep,A,wind,arme:xor(wind,rest)/A,contraste:xor(wind,hit)/A,contact:xor(hit,rest)/A}});
 const air=a=>a.key.startsWith('air'),vus=l.filter(a=>a.prep>=VIF&&!/^jab[23]$/.test(a.key));
 for(const a of vus)for(const b of vus)if(a!==b&&air(a)===air(b)&&!meme(a,b)&&!meme(b,a)&&(a.prep<LENT||b.prep>=LENT)){const e=xor(a.wind,b.wind)/a.A;if(!(e>=a.ecart))Object.assign(a,{ecart:e,jumeau:b.key})}
 return l;
}
if(process.argv[2]){
 const f=n=>n.toFixed(2).padStart(10),r=roster.find(r=>r.name===process.argv[2]);
 console.log(r.name.padEnd(9),'prép.      armé contraste   contact  jumeau');
 for(const a of report(r.id))console.log(a.key.padEnd(9),String(a.prep).padStart(5),f(a.arme),f(a.contraste),f(a.contact),a.jumeau?' '+a.jumeau+' '+a.ecart.toFixed(2):'');
}else{
 const faibles=roster.flatMap(r=>report(r.id).filter(a=>a.jumeau&&(a.prep>=LENT&&!a.key.startsWith('air')?a.arme<ARME||a.ecart<JUMEAU:a.ecart<DISTINCT)).map(a=>r.name+' '+a.key+' '+a.arme.toFixed(2)+' '+a.jumeau+' '+a.ecart.toFixed(2)));
 assert.deepEqual(faibles,[]);
 // Pochoir : celui qui frappe se découpe sur ses propres effets (athletes.js, encre.js, vfx.js).
 for(const r of roster){const rig=rigOf(r.id);for(const frappe of [true,false]){rig.frappe=frappe;rig.root.traverse(o=>{if(o.isMesh&&o.material===rig.skin){o.onBeforeRender(null,null,null,null,o.material);assert(o.material.stencilWrite&&o.material.stencilRef===Number(frappe),r.name+' '+o.name)}})}}
 console.log('Lisibilité OK • chaque préparation se reconnaît, chaque attaquant reste devant ses effets');
}
