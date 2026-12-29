'use strict';
// ATELIER DE COURSE : ouvrir le jeu avec #locomotion à la fin de l'adresse. Outil de développement, jamais montré au joueur.
// Le personnage est conduit par le vrai meneur (locomotion.js) aux vraies vitesses du jeu ; un tapis de dalles défile sous lui : un pied qui glisse se voit tout de suite.
function ateliercourse(){
 const T=THREE,V=T.Vector3,{sin,cos,PI,floor,max,min,hypot}=Math,TAU=PI*2,{Habitant,WALK,RUN,SPRINT}=monde,L=locomotion;
 const noms=['heros','ren','mei','kai','kanda','maman','nino','saki','dario','isao','vera','gaspard','nana','jules','lola'].filter(n=>n==='heros'||distribution.gens[n]);
 // Un essai : pas n → [direction, vitesse voulue]. Les vitesses sont celles de l'exploration.
 const marcher=v=>()=>[0,v],ESSAIS={Marche:marcher(WALK),Footing:marcher(RUN*.74),Course:marcher(RUN),Sprint:marcher(SPRINT),
  'Départ':n=>[0,n%130<50?0:RUN],Freinage:n=>[0,n%150<90?SPRINT:0],Virage:n=>[n*.024,RUN],'Demi-tour':n=>[floor(n/75)%2*PI,RUN]};
 const SOLS={Plat:()=>0,'Montée':x=>x*.32,Descente:x=>-x*.32,Escalier:(x,fin)=>fin?floor(x/.6+1)*.27:x*.45};
 const VUES={Profil:0,'Trois quarts':.8,Face:PI/2,Dos:-PI/2};
 const S={qui:'heros',essai:'Course',sol:'Plat',yaw:0,haut:.08,dist:5.6,vitesse:1,joue:true,os:false,traces:true,centre:false,avant:false,tapis:true,phase:-1,n:0,reste:0,opacite:.5,ref:null};
 let h,vieux,combat,traces,centres;
 const lens=new T.PerspectiveCamera(30,16/9,.2,120),m4=new T.Matrix4(),dalles=new T.InstancedMesh(new T.BoxGeometry(.58,.3,.58),new T.MeshStandardMaterial({roughness:1}),40*18);
 dalles.frustumCulled=false;dalles.receiveShadow=true;world.add(dalles);
 const sol=(x,fin)=>SOLS[S.sol](x,fin),lieu={ground:(x,z,y,fin)=>sol(x,fin),def:{}};
 function corps(){return S.qui==='heros'?new Habitant({id:'hero',look:Partie.neuve().fiche,sac:wardrobe.SACS[0]}):/^\d/.test(S.qui)?new Habitant({athlete:+S.qui}):new Habitant(distribution.un(S.qui))}
 function choisir(){
  for(const o of [h,vieux])if(o?.rig)world.remove(o.rig.root);
  combat=S.qui[0]==='c'?+S.qui.slice(1):null;h=vieux=null;
  if(combat==null){h=corps();h._foulee={...(S.qui==='heros'?L.profil('heros'):h.foulee)};h.dir=h.turn=0;h.body();vieux=corps();vieux.dir=vieux.turn=0;vieux.body()}
  S.n=0;traces=[[],[]];centres=[];reglages();
 }
 // Un pas de jeu : l'élan du joueur (recit.js, bouger), sans murs.
 function pas(){
  const [D,v]=ESSAIS[S.essai](S.n++);
  if(combat!=null){S.p??=player(combat,0);if(S.p.id!==combat)S.p=player(combat,0);S.p.anim=v?'run':'idle';S.p.ground=true;S.p.travelled=(S.p.travelled||0)+(v&&fighters[combat].speed||0);S.p.x=0;return}
  for(const o of [h,vieux]){
   o.driven=true;o.elan=(o.elan||0)+(v-(o.elan||0))*(v?.16:.3);if(o.elan<.004)o.elan=0;if(v)o.dir=D;
   o.x+=cos(o.dir)*o.elan;o.z-=sin(o.dir)*o.elan;o.moved=o.elan;o.step(lieu)}
  // L'ancienne foulée, telle qu'elle était : une longueur de pas fixe, des sinus.
  vieux.u0=(vieux.u0||0)+vieux.moved/((vieux.moved>.095?2.86:1.45)*vieux.long);vieux.allure=null;
 }
 const ancienne=()=>{const c=vieux.moved>.095;return gestes.gait(vieux.u0,c?{A:.6,H:.42,on:.42,drop:.1,lean:.26,arm:.42,fold:.34,bob:.05}:{A:.42,H:.13,on:.58,drop:.05,lean:.05,arm:.26,fold:.03,bob:.018})};
 const ecran=v=>{const p=v.clone().project(lens);return [800+800*p.x,450-450*p.y]};
 function trait(P,color,w=3){c.strokeStyle=color;c.lineWidth=w;c.beginPath();P.forEach((p,i)=>{const [x,y]=ecran(p);i?c.lineTo(x,y):c.moveTo(x,y)});c.stroke()}
 function point(p,color,r=6){const [x,y]=ecran(p);c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
 function segments(rig){const out=[];rig.root.updateMatrixWorld(true);rig.root.traverseVisible(m=>{if(m.userData.bone)out.push([new V().applyMatrix4(m.matrixWorld),new V(0,1,0).applyMatrix4(m.matrixWorld)])});return out}
 // Centre de gravité : milieux des segments, pesés comme un corps humain (tête 8 %, tronc 50 %, bras 5 % chacun, jambes 16 % chacune).
 function gravite(rig){const o=new V(),q=new V();let w=0;const add=(n,k,y=0)=>{const m=rig.parts[n];if(m){o.addScaledVector(q.set(0,y,0).applyMatrix4(m.matrixWorld),k);w+=k}};add('visage',.08);add('veste',.5);for(const s of [-1,1]){add('bras'+s,.03,.5);add('avant-bras'+s,.02,.5);add('cuisse'+s,.1,.5);add('jambe'+s,.06,.5)}return o.divideScalar(w)}
 const cheville=(rig,i)=>new V().setFromMatrixPosition(rig.parts[i?'pied1':'pied-1'].matrixWorld);
 function rendre(o,t,z=0){
  clearWorld();const x=o?o.x:S.p?.travelled||0,zz=o?o.z:0,y=o?.allure?.y??0;
  if(S.tapis){dalles.visible=true;const i0=floor(x/.6),j0=floor(zz/.6);let n=0;for(let i=-20;i<20;i++)for(let j=-9;j<9;j++){const X=(i0+i+.5)*.6;dalles.setMatrixAt(n,m4.makeTranslation(X,sol(X,1)-.15-.004*((i0+i+j0+j)&1),(j0+j+.5)*.6));dalles.setColorAt(n++,teinte.set((i0+i+j0+j)&1?0xd9cdb6:0xc6b99f))}dalles.instanceMatrix.needsUpdate=dalles.instanceColor.needsUpdate=true}
  const a=S.yaw,C=S.centreVue=new V(x,y+.95,zz+z/2);lens.position.set(x+sin(a)*cos(S.haut)*S.dist,C.y+sin(S.haut)*S.dist,C.z+cos(a)*cos(S.haut)*S.dist);lens.lookAt(C);lens.updateMatrixWorld();
  if(o){
   if(S.phase>=0){const A=o.allure;o.allure=null;const u=o.u,m=o.moved;o.u=S.phase;o.moved=max(.013,ESSAIS[S.essai](60)[1]||RUN);o.net=true;o.draw(t);o.allure=A;o.u=u;o.moved=m}
   else o.draw(t);
   if(S.avant){const G=gestes.G,f=G.furtif;vieux.furtif=true;G.furtif=vieux.moved>.012?ancienne:f;vieux.x=o.x;vieux.z=o.z-1.7;vieux.draw(t);G.furtif=f;vieux.x=o.x;vieux.z=o.z}
   return o.rig}
  const rig=actor(S.p,t,S.p.travelled||0,0);return rig;
 }
 const teinte=new T.Color(),PHASES=q=>{const i=q.contacts[0]?0:q.contacts[1]?1:-1;if(i<0)return 'SUSPENSION';const k=q.phases[i];return (k<.12?'Contact':k<.42?'Amortissement':k<.62?'Passage':'Propulsion')+(q.contacts[0]&&q.contacts[1]?' (deux pieds)':'')+(i?' droite':' gauche')};
 window.tick=()=>{};
 window.draw=function(){
  zones=[];c=ctx;c.clearRect(0,0,1600,900);bg.fillStyle='#cfe0ea';bg.fillRect(0,0,1600,900);surface.style.visibility='visible';
  if(S.joue&&S.phase<0){S.reste+=S.vitesse;while(S.reste>=1){S.reste--;pas()}}
  if(S.planche){planche();surface.style.visibility='hidden';return}
  // L'horloge des ressorts est celle des pas : au ralenti, le sac se balance au ralenti.
  const t=S.n/60,rig=rendre(h,t);
  world.updateMatrixWorld(true);
  if(S.phase<0&&S.n!==S.vu){S.vu=S.n;for(let i=0;i<2;i++){traces[i].push(cheville(rig,i));if(traces[i].length>110)traces[i].shift()}centres.push(gravite(rig));if(centres.length>110)centres.shift()}
  world.overrideMaterial=null;renderer.render(world,lens);
  if(S.traces&&S.phase<0){trait(traces[0],'#ff7a2a');trait(traces[1],'#2a7aff')}
  if(S.centre){if(S.phase<0)trait(centres,'#d02ad0',2);point(gravite(rig),'#d02ad0',9)}
  if(S.os){const l=segments(rig);for(const [a,b] of l){trait([a,b],'#00c2a8',4);point(a,'#0b3d36',5);point(b,'#0b3d36',5)}}
  if(S.ref&&S.opacite){const k=min(1100/S.ref.width,860/S.ref.height);c.globalAlpha=S.opacite;c.drawImage(S.ref,20,20,S.ref.width*k,S.ref.height*k);c.globalAlpha=1}
  if(h){const A=h.allure,v=S.phase<0?A?.v||0:(ESSAIS[S.essai](60)[1]||RUN)*60/h.long,P=h.foulee,q=S.phase<0?A?.out:L.poser(S.phase,v,P),M=q?.M,u=S.phase<0?h.u:S.phase;if(!q)return;
   const X=60,W=900,Y=800;box(20,Y-62,W+80,150,'#151520e0',8);
   for(let i=0;i<2;i++){c.fillStyle='#ffffff22';c.fillRect(X,Y+i*22,W,16);c.fillStyle=i?'#2a7aff':'#ff7a2a';const a=(1-i*.5)%1,d=M.D;c.fillRect(X+a*W,Y+i*22,min(d,1-a)*W,16);if(a+d>1)c.fillRect(X,Y+i*22,(a+d-1)*W,16)}
   c.fillStyle='#fff';c.fillRect(X+u*W-2,Y-6,4,52);
   label(PHASES(q),X,Y-30,26,q.contacts[0]||q.contacts[1]?'#fff':'#ffd23a','left',420,'big');
   label(`vitesse ${(v*h.long).toFixed(1)} u/s · cycle ${(M.C*h.long).toFixed(2)} u · ${(v/M.C).toFixed(2)} cycles/s · en l'air ${Math.round(100*max(0,1-2*M.D))} % · buste ${Math.round(q.lean*180/PI)}° · genoux ${q.genoux.map(g=>Math.round(g[1]*180/PI)).join('° / ')}°`,X,Y+66,17,'#cfe0ea','left',W)}
 };
 // Seize poses d'un cycle entier, à la même échelle.
 function planche(){
  const p=S.phase,t=S.tapis;if(!h)return;for(let k=0;k<16;k++){S.phase=k/16;const rig=rendre(h,S.n/60);renderer.render(world,lens);const x=k%8*200,y=60+floor(k/8)*400;c.drawImage(surface,surface.width*.3125,0,surface.width*.375,surface.height,x,y,200,300);label((k/16).toFixed(2),x+100,y+318,18,'#223','center',180)}
  S.phase=p;S.tapis=t}
 // ── Panneau.
 const box_=document.createElement('aside');box_.id='foulees';box_.setAttribute('aria-label','Atelier de course');box_.style.cssText='position:fixed;right:0;top:0;width:290px;height:100vh;overflow:auto;background:#151520f0;color:#f6ead2;font:12px/1.5 system-ui;padding:8px 12px;z-index:9;box-sizing:border-box';
 for(const e of ['pointerdown','mousedown','mouseup','click','wheel','keydown','keyup','touchstart'])box_.addEventListener(e,v=>v.stopPropagation());
 const el=(tag,o={},...kids)=>{const e=Object.assign(document.createElement(tag),o);e.append(...kids);return e},ligne=(nom,...x)=>{const l=el('label',{},nom+' ',...x);l.style.cssText='display:block;margin:3px 0';return l};
 const liste=(k,opts,fait)=>{const s=el('select');for(const [v,n] of opts)s.add(new Option(n,v));s.value=S[k];s.onchange=()=>{S[k]=s.value;fait?.();s.blur()};return s},coche=(k,n)=>{const i=el('input',{type:'checkbox',checked:S[k]});i.onchange=()=>S[k]=i.checked;return ligne(n,i)};
 const curseur=(nom,lo,hi,v,f,pas=.01)=>{const n=el('output',{textContent:(+v).toFixed(2)}),i=el('input',{type:'range',min:lo,max:hi,step:pas,value:v});i.style.width='100%';i.oninput=()=>{f(+i.value);n.textContent=(+i.value).toFixed(2)};return ligne(nom,n,i)};
 const bouton=(n,f)=>{const b=el('button',{textContent:n,onclick:()=>{f();b.blur()}});b.style.margin='2px 4px 2px 0';return b};
 const zone=el('div'),recommence=()=>{S.n=0;for(const o of [h,vieux])if(o)Object.assign(o,{x:0,z:0,elan:0,dir:0,turn:0,allure:null,net:true});traces=[[],[]];centres=[]};
 // Les réglages modifient le profil du personnage et l'allure affichée sur le champ ; « Copier » donne ce qu'il faut reporter dans locomotion.js.
 const ORIGINE=JSON.parse(JSON.stringify(L.ALLURES));
 function reglages(){
  zone.replaceChildren();if(!h)return;const P=h.foulee,nom={Marche:'marche',Footing:'footing',Sprint:'sprint',Freinage:'sprint'}[S.essai]||'course',G=L.ALLURES[nom];
  const f=(t,...x)=>{const s=el('details',{open:true},el('summary',{textContent:t}),...x);zone.append(s)};
  f('Profil du personnage',...L.CLES.map(k=>curseur(k,...({buste:[-12,14],coude:[-30,30],bas:[-.05,.12],garde:[0,1],boite:[-.3,.3]}[k]||[0,2.2]),P[k],v=>P[k]=v)));
  const n=[];for(const k in G){const v=G[k];if(typeof v==='number')n.push(curseur(k,v>1.5?0:-.1,v>1.5?v*2.2:max(.3,v*2),v,x=>G[k]=x));else if(typeof v[0]==='number')v.forEach((q,i)=>n.push(curseur(`${k} ${i+1}`,q<0?q*2.2:0,q<0?0:q*2.2,q,x=>v[i]=x)));else v.forEach((r,i)=>r.forEach((q,j)=>j&&n.push(curseur(`retour ${i+1} ${['','cuisse','genou','cheville'][j]}`,-60,140,q,x=>r[j]=x,1))))}
  f('Allure « '+nom+' »',...n);
 }
 const copier=()=>navigator.clipboard.writeText(JSON.stringify({profil:Object.fromEntries(L.CLES.filter(k=>h.foulee[k]!==L.BASE[k]).map(k=>[k,h.foulee[k]])),allures:Object.fromEntries(Object.entries(L.ALLURES).filter(([k,v])=>JSON.stringify(v)!==JSON.stringify(ORIGINE[k])))},null,1));
 const image=el('input',{type:'file',accept:'image/*'});image.onchange=()=>{const f=image.files[0];if(f)createImageBitmap(f).then(b=>S.ref=b)};
 box_.append(ligne('Personnage',liste('qui',[...noms.map(n=>[n,n]),...roster.map((r,i)=>[String(i),tr(r.name)+' (monde)']).slice(0,BOSS),...fighters.map((r,i)=>['c'+i,tr(r.name)+' (combat)'])],choisir)),
  ligne('Mouvement',liste('essai',Object.keys(ESSAIS).map(k=>[k,k]),()=>{recommence();reglages()})),ligne('Sol',liste('sol',Object.keys(SOLS).map(k=>[k,k]),recommence)),
  el('div',{},...Object.entries(VUES).map(([n,a])=>bouton(n,()=>{S.yaw=a;S.haut=.08}))),
  el('div',{},bouton('Lecture / pause',()=>S.joue=!S.joue),bouton('Image suivante',()=>{S.joue=false;pas()}),bouton('Recommencer',recommence)),
  curseur('Vitesse de lecture',.05,1,1,v=>S.vitesse=v),curseur('Phase tenue (−1 : lecture)',-1,.99,-1,v=>S.phase=v<0?-1:v),
  coche('os','Squelette'),coche('traces','Trajectoire des pieds'),coche('centre','Centre de gravité'),coche('avant','Ancienne foulée, derrière'),coche('tapis','Dalles'),coche('planche','Planche de 16 poses'),
  ligne('Image de référence',image),curseur('Opacité de la référence',0,1,.5,v=>S.opacite=v),bouton('Copier les réglages',copier),zone);
 document.body.append(box_);
 // Rotation libre à la souris, zoom à la molette.
 let tire=null;addEventListener('pointerdown',e=>{tire=[e.clientX,e.clientY]});addEventListener('pointerup',()=>tire=null);
 addEventListener('pointermove',e=>{if(!tire)return;S.yaw-=(e.clientX-tire[0])*.008;S.haut=max(-.1,min(1.3,S.haut+(e.clientY-tire[1])*.006));tire=[e.clientX,e.clientY]});
 addEventListener('wheel',e=>{S.dist=max(2.2,min(16,S.dist*(e.deltaY>0?1.1:1/1.1)))},{passive:true});
 choisir();window.foulees={S,choisir,pas,get h(){return h}};
}
if(location.hash==='#locomotion')addEventListener('load',ateliercourse);
