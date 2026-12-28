'use strict';
// La foulée : boucle sans couture, vraie suspension, angles d'une course, pied d'appui immobile dans le monde, même mouvement à 30 comme à 144 images par seconde.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
global.window=global;require('../vendor/three.js');require('../athletes.js');require('../venus/gestes.js');require('../venus/modele.js');require('../alessia/gestes.js');require('../alessia/modele.js');require('../nael/modele.js');require('../aya/modele.js');require('../teo/modele.js');require('../malo/modele.js');require('../ewan/modele.js');require('../lin/modele.js');require('../yara/modele.js');require('../mako/modele.js');require('../arun/modele.js');
const L=locomotion,D=180/Math.PI,N=240,out=[];
const {roster}=new Function(fs.readFileSync(path.join(__dirname,'..','moves.js'),'utf8')+'\nreturn {roster}')();
// 1. Le cycle, à toutes les vitesses et pour tous les profils.
for(const nom of [undefined,...Object.keys(L.PROFILS)])for(const v of [.8,1.6,2.6,4,5,7,9,11,14]){
 const P=L.profil(nom),q0=L.vecteur(L.poser(0,v,P)),q1=L.vecteur(L.poser(1-1e-9,v,P));q0.forEach((x,i)=>assert(Math.abs(x-q1[i])<1e-4,`couture ${nom} ${v} ${i}`));
 let vol=0,pli=0,talon=0,bas=9,haut=0,last,pose=9;
 for(let i=0;i<N;i++){
  const q=L.poser(i/N,v,P),z=L.vecteur(q);assert(z.every(Number.isFinite),nom+' '+v);
  if(!q.contacts[0]&&!q.contacts[1])vol++;pose=Math.min(pose,+q.contacts[0]+ +q.contacts[1]);
  for(let k=0;k<2;k++){const f=q.feet[k];assert(f[1]>=L.CHEVILLE-1e-6,'pied sous le sol '+nom+' '+v);if(q.contacts[k]){pli=Math.max(pli,q.genoux[k][1]*D);assert(Math.hypot(f[0]-q.x,f[1]-q.y)<=L.JAMBE+1e-3,'jambe étirée '+nom+' '+v+' '+i)}else talon=Math.max(talon,q.genoux[k][1]*D)}
  if(last)z.forEach((x,n)=>assert(Math.abs(x-last[n])<.11,`à-coup ${nom} ${v} ${i} ${n}`));last=z;bas=Math.min(bas,q.y);haut=Math.max(haut,q.y);
  // Bras et jambes opposés : à la suspension, la main avant est du côté de la jambe arrière.
  if(v>=9&&Math.abs(q.feet[0][0]-q.feet[1][0])>.9)assert((q.hands[0][0]-q.hands[1][0])*(q.feet[0][0]-q.feet[1][0])<0,'bras et jambe du même côté '+nom);
 }
 if(v<=2.6)assert.equal(pose,1,'la marche garde un pied au sol '+nom+' '+v);
 if(v>=9){assert(vol/N>.3,'pas de suspension '+nom+' '+vol/N);assert(talon>95&&talon<140,'talon '+nom+' '+talon);assert(haut-bas>.02&&haut-bas<.26,'rebond '+nom+' '+(haut-bas))}
 if(!nom)out.push(`${v} : ${(v/L.cycle(v)).toFixed(2)} cycles/s, en l'air ${Math.round(vol/N*100)} %`);
}
// 2. Le pied d'appui ne glisse pas : le corps réel (os, étirements, hanches comprises) est suivi dans le monde.
const at=new THREE.Vector3(),glisse=(rig,K,avance,vitesse,pas)=>{let pire=0,tenu=[null,null],n=0;
 for(let i=0;i<pas;i++){const c=avance(i);rig.root.updateMatrixWorld(true);for(const k of [0,1]){const o=rig.root.getObjectByName('pied'+(k?1:-1));at.set(0,-.05,.0).applyMatrix4(o.matrixWorld);if(c[k]===1){if(tenu[k]){pire=Math.max(pire,Math.hypot(at.x-tenu[k].x,at.z-tenu[k].z));n++}else tenu[k]=at.clone()}else tenu[k]=null}}
 assert(n>10);return pire/(vitesse*60/8)};
for(const f of roster){
 const rig=makeAthlete(f.id),M=rig.morph,long=(M.thigh+M.calf)/2*M.height,p={id:f.id,i:0,anim:'run',ground:true,face:1,vx:f.speed,x:0,travelled:20,ball:{},now:0};
 const g=glisse(rig,1,i=>{p.x+=f.speed;p.travelled+=f.speed;rig.root.position.x=p.x;rig.pose(p,i/60);const C=L.course(f.id,f.speed*60/long,long),u=p.travelled/L.COMBAT[f.id];return [0,1].map(k=>{const s=L.frac(u+k*.5)/C.D;return i>8&&s<.42?1:0})},f.speed,240);
 assert(g<.1,`${f.id} : le pied d'appui glisse (${g.toFixed(3)} de la distance d'un huitième de seconde)`);out.push(`combattant ${f.id} : glissement ${(g*100).toFixed(1)} %`);
}
// 3. Un habitant mené pas à pas, en ligne droite puis en virage : pied ancré, départ immédiat, arrêt, mur.
{
 const rig=makeAthlete(0),M=rig.morph,K=.8,long=(M.thigh+M.calf)/2*M.height*K,A=new L.Allure(long,L.profil('heros'),M),b={x:0,y:0,z:0,turn:0,dir:0,K,d:0},repos=L.vecteur(L.poser(.3,0));
 const p={id:0,i:0,anim:'idle',ground:true,face:1,ball:{},now:0};let t=0;
 const pas=(d,w=0)=>{b.turn+=w;b.dir=b.turn;b.x+=Math.cos(b.turn)*d;b.z-=Math.sin(b.turn)*d;b.d=d;A.pas(b);p.play={v:A.fondre(repos),roule:A.k>0,bassin:A.out.bassin};rig.root.position.set(b.x,0,b.z);rig.root.rotation.set(0,b.turn,0);rig.root.scale.setScalar(K);rig.pose(p,t+=1/60);return A.pieds.map((f,k)=>f.pose&&A.k===1&&A.out.phases[k]<.42?1:0)};
 pas(.135);assert(A.k>0,'le corps répond dès la première image');const u0=A.u;for(let i=0;i<8;i++)pas(.135);assert(A.k===1&&A.u!==u0);
 for(const [d,w,nom] of [[.135,0,'course'],[.185,0,'sprint'],[.045,0,'marche'],[.135,.03,'virage']]){for(let i=0;i<40;i++)pas(d,w);const g=glisse(rig,K,()=>pas(d,w),d,120);assert(g<.14,nom+' : le pied d’appui glisse '+g);out.push(`${nom} : glissement ${(g*100).toFixed(1)} %`)}
 for(let i=0;i<20;i++)pas(.135);pas(0);let vu=0;for(let i=0;i<60;i++){pas(0);vu=Math.max(vu,A.frein)}assert(vu>.5,'pas de freinage');assert(A.k===0&&!A.frein,'il ne s’arrête pas');const u=A.u;for(let i=0;i<30;i++)pas(0);assert.equal(A.u,u,'contre un mur, la course ne tourne pas à vide');
}
// 4. Sac et cheveux : le même balancement quelle que soit la cadence d'affichage.
{
 const fin=fps=>{const r=new L.Ressort({raideur:260,amorti:14,borne:.2});let m=0;for(let i=0;i<=fps*1.5;i++){const t=i/fps,d=r.suivre(t<1?t*2:2,.06*Math.sin(t*20),0,t);m=Math.max(m,Math.hypot(...d))}return [m,...r.d]},ref=fin(60);
 for(const fps of [30,120,144]){const q=fin(fps);assert(Math.abs(q[0]-ref[0])<.02,`ressort à ${fps} : ${q[0]} contre ${ref[0]}`)}
}
console.log(out.join('\n')+'\nLocomotion OK');
