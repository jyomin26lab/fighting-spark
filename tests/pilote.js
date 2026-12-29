// Pilote d'essai : joue l'acte sans dessiner, sauf aux arrêts demandés.
window.PIL=(()=>{
 loop=()=>{};const dodo=()=>new Promise(r=>setTimeout(r)),errs=[];addEventListener('error',e=>errs.push(e.message));let n=0,vic=true,reps=[],panneaux=null;
 const pas=u=>{n++;if(window.W1?.due)return;if(screenId==='aventure'){loading.curtain();story.step(u||{x:0,y:0,rx:0,ry:0})}else if(screenId==='fight'&&!P.vrai){if((P.f=(P.f||0)+1)>(P.fl||20)){P.f=0;combat.fin(vic)}else tick()}else tick()};
 function sert(){ // avance dialogues, choix, panneaux
  if(screenId!=='aventure')return;
  if(recit.over){panneau(recit.over);return}
  if(recit.ask){const a=recit.ask;if(a.age>=10){a.i=reps.length?reps.shift():0;P.vus.push('? '+a.list.join(' / ')+' -> '+a.i);recit.nav('ok',-1)}return}
  if(recit.dial&&!recit.dial.lu){recit.dial.lu=1;P.vus.push(recit.dial.nom+' : '+recit.dial.chars.join(''))}
  if(recit.dial&&n%3===0)recit.nav('ok',-1)}
 function panneau(o){if(o.auto){if(n%30===0)o.auto();return}if('attendu' in o){if(o.attendu&&n%6===0)recit.nav(o.attendu,-1);return}if(P.panneau){P.panneau(o);return}if((o.age||0)%50===49){P.vus.push('[panneau]');recit.nav('ok',-1)}}
 const etat=()=>({n,screenId,lieu:recit.L?.id,etape:recit.P?.etape,xz:[+recit.hero?.x.toFixed(1),+recit.hero?.z.toFixed(1)],scene:!!recit.scene,errs:errs.slice(0,3)});
 // Avance jusqu'à la condition.
 async function jusque(ok,most=20000){let t=performance.now();for(let i=0;i<most;i++){if(ok())return true;if(window.W1?.due){await new Promise(r=>setTimeout(r,8));i--;continue}sert();pas();if(performance.now()-t>40||screenId==='loading'||recit.decor){await(screenId==='loading'?image():dodo());t=performance.now()}}return false}
 const libre=()=>jusque(()=>screenId==='aventure'&&!recit.scene&&recit.veil.k<.3);
 // Grille de marche du lieu courant, puis marche réelle avec le stick.
 function chemin(x,z,r=1.2){const L=recit.L,h=recit.hero,Z=hikari.all[L.id];const q=Z?1:.5,[a,b,c,d]=Z?Z.def.bornes:[-52,-16,42,14],w=Math.ceil((c-a)/q)+1,H=Math.ceil((d-b)/q)+1;if(Z)for(const m of L.def.morceaux)if((m.items.length||m.rubans.length)&&!L.built.has(m))L.build(m);
  const D=new Float32Array(w*H).fill(1e9),Y=new Float32Array(w*H),par=new Int32Array(w*H).fill(-1),X0=(h.x-a)/q,Z0=(h.z-b)/q,s=Math.round(Z0)*w+Math.round(X0);D[s]=0;Y[s]=h.y;const B=[[s]],hh=i=>Math.hypot(a+(i%w)*q-x,b+Math.floor(i/w)*q-z)/q,put=(i)=>(B[Math.round((D[i]+hh(i))*4)]??=[]).push(i);B[0]=[];put(s);let but=-1;
  for(let k=0;k<B.length&&but<0;k++)for(let e=0;e<(B[k]?.length||0);e++){const i=B[k][e];if(hh(i)*q<=r){but=i;break}const X=i%w,V=(i-X)/w;if(par[i]<-1)continue;for(let u=-1;u<2;u++)for(let v=-1;v<2;v++){if(!u&&!v)continue;const xx=X+u,zz=V+v;if(xx<0||zz<0||xx>=w||zz>=H)continue;const j=zz*w+xx,nd=D[i]+Math.hypot(u,v);if(nd>=D[j]-.01)continue;let o={x:a+X*q,z:b+V*q,y:Y[i]},ok=1;const N=Math.ceil(q*4);for(let g=1;g<=N;g++){const px=o.x,pz=o.z;o.x=a+(X+u*g/N)*q;o.z=b+(V+v*g/N)*q;const tx=o.x,tz=o.z;L.slide(o,.36,px,pz);if(Math.hypot(o.x-tx,o.z-tz)>.2*q){ok=0;break}const G=L.ground(o.x,o.z,o.y+.3);if(G>o.y+.8||G<o.y-1.1){ok=0;break}o.y=G}
   if(!ok)continue;D[j]=nd;Y[j]=o.y;par[j]=i;put(j)}}
  if(but<0)return null;const l=[];for(let i=but;i>=0;i=par[i])l.push([a+(i%w)*q,b+Math.floor(i/w)*q]);return l.reverse()}
 // Marche vers un point ; s'arrête si une scène démarre. Rend la durée en secondes.
 async function va(x,z,r=1.2,o={}){await libre();const n0=n,L=recit.L;let l=chemin(x,z,r);if(!l){return {fail:'aucun chemin vers '+x+','+z+' depuis '+JSON.stringify(etat())}}let k=0,coince=0,ox=0,oz=0,t=performance.now();const h=recit.hero;
  if(o.fin)l.push(o.fin);
  for(let i=0;i<o.max||i<9000;i++){if(window.W1?.due){await new Promise(r=>setTimeout(r,8));i--;continue}if(recit.scene||recit.L!==L||screenId!=='aventure')return {s:(n-n0)/60,stop:'scene'};while(k<l.length-1&&Math.hypot(l[k][0]-h.x,l[k][1]-h.z)<(hikari.all[L.id]?1.1:.6))k++;const dx=l[k][0]-h.x,dz=l[k][1]-h.z,d=Math.hypot(dx,dz)||1e-3;if(k===l.length-1&&(d<.5||!o.fin&&Math.hypot(h.x-x,h.z-z)<r))break;const w=monde.eye.yaw,X=(Math.cos(w)*dx-Math.sin(w)*dz)/d,Y=(-Math.sin(w)*dx-Math.cos(w)*dz)/d;pas({x:X,y:Y,rx:0,ry:0,special:o.sprint});
   if(i%60===59){if(Math.hypot(h.x-ox,h.z-oz)<.6){if(++coince>3)return {fail:'coincé '+JSON.stringify(etat())+' vers '+l[k]};l=chemin(x,z,r)||l;k=0}else coince=0;ox=h.x;oz=h.z}if(performance.now()-t>40){await dodo();t=performance.now()}}
  return {s:(n-n0)/60}}
 // Agit avec ce qui est visé.
 async function agit(){for(let i=0;i<4;i++)pas();if(!recit.cible)return {fail:'rien à viser '+JSON.stringify(etat())};const q=recit.cible.h?.id||recit.cible.s?.id||recit.cible.s?.lire;recit.nav('ok',-1);pas();return {vise:q}}
 async function voir(id){const h=recit.who(id);if(!h||!recit.gens.includes(h))return {fail:id+' absent de '+recit.L.id};let r=await va(h.x,h.z,1.3);if(r.fail)return r;for(let i=0;i<90&&recit.cible?.h!==h&&!recit.scene;i++){const dx=h.x-recit.hero.x,dz=h.z-recit.hero.z,d=Math.hypot(dx,dz)||1,w=monde.eye.yaw;pas({x:(Math.cos(w)*dx-Math.sin(w)*dz)/d*.6,y:(-Math.sin(w)*dx-Math.cos(w)*dz)/d*.6,rx:0,ry:0})}if(recit.scene)return r;return {...r,...await agit()}}
 async function un(){if(!recit.scene&&screenId==='aventure'&&recit.veil.k<.3){await new Promise(r=>setTimeout(r,2));return}sert();pas();if(screenId==='loading'||screenId==='fight')await image();else if(n%20===0||recit.decor)await dodo()}
 function image(){return new Promise(r=>requestAnimationFrame(()=>{try{frames++;draw(n/60,1)}catch(e){errs.push(e.stack.slice(0,300))}r()}))}
 const P={vus:[],get vic(){return vic},set vic(v){vic=v},set reps(v){reps=v},pas,jusque,libre,un,chemin,va,voir,agit,etat,errs,get n(){return n},
  async photo(){for(let i=0;i<3;i++)await image();return 1},lis(){const v=P.vus;P.vus=[];return v},
  nouvelle(o={}){story.open(-1);cine.passage.passer?.();const p=Partie.neuve();Object.assign(p,{nom:'Akira'},o);p.drapeaux={...p.drapeaux,prologue:true,...o.drapeaux};story.commencer(2,p);return 1}};
 return P})();1
