'use strict';
// Mesures du ressenti, prises dans le vrai moteur. L'éditeur (#feel) les affiche, tests/ressenti.cjs les vérifie.
const feelInput=(x=0,y=0,key)=>({x,y,...(key?{[key]:true}:{})});
function feelLab(id,rival=1){
 const g=new Duel([id,rival],2,0,1,{minutes:0}),[a,b]=g.ps;a.x=-4;b.x=9;
 for(let i=0;i<20;i++)g.tick([feelInput(),feelInput()]);
 return {g,a,b,step:(u,v=feelInput())=>g.tick([u,v])};
}
// Un saut complet. input(t, joueur) donne les commandes ; path garde la trajectoire.
function feelJump(id,input,run=0){
 const {a,step}=feelLab(id);if(run){a.x=-9;for(let i=0;i<run;i++)step(feelInput(1))}
 const x0=a.x,path=[[0,0]];let apex=0,height=0,t=0;
 while(t<300){step(input(t,a));t++;path.push([a.x-x0,a.y]);if(a.y>height){height=a.y;apex=t}if(t>8&&a.ground)break}
 return {apex,air:t,fall:t-apex,height,dx:a.x-x0,path};
}
const feelFull=t=>feelInput(0,0,t<40?'jump':null);
function feelMeasure(id){
 const full=feelJump(id,feelFull),hop=feelJump(id,t=>feelInput(0,0,t?null:'jump'));
 const double=feelJump(id,t=>feelInput(0,0,t<full.apex-1||t>=full.apex?'jump':null));
 const fast=feelJump(id,(t,a)=>t>4&&a.vy<0?feelInput(0,-1):feelFull(t));
 const drift=feelJump(id,t=>({...feelFull(t),x:1})),leap=feelJump(id,t=>({...feelFull(t),x:1}),30);
 // Sol : traversée de 16 unités, freinage, demi-tour.
 let {a,step}=feelLab(id),cross=0;a.x=-8;while(a.x<8&&cross<400){step(feelInput(1));cross++}
 const top=a.vx;a.x=-8;const from=a.x;let brake=0;while(a.vx>.002&&brake<120){step(feelInput());brake++}const slide=a.x-from;
 a.x=-8;for(let i=0;i<30;i++)step(feelInput(1));let turn=0;while(a.vx>-top*.6&&turn<90){step(feelInput(-1));turn++}
 // Projection : la puissante de l'athlète sur Aya à 60 %, sans influence.
 const L=feelLab(id);L.a.x=0;L.b.x=1.1;L.b.hp=60;L.a.face=1;let stop=0,fly=0,far=0,hit=-1;
 for(let t=0;t<240;t++){
  L.step(feelInput(0,0,t?null:'stick'));if(!t&&L.a.act==null)break;
  if(hit<0&&L.b.hp>60){hit=t;stop=L.g.stop}
  if(hit>=0){if(L.b.stun)fly++;far=Math.max(far,Math.abs(L.b.x-1.1));if(L.b.lives<3||!L.b.stun&&L.b.ground)break}
 }
 // Retour : lâché hors du terrain, double saut puis spécial haut.
 const R=feelLab(id);Object.assign(R.a,{x:-13,y:-.5,ground:false,vx:0,vy:0});let back=0;
 while(back<200&&R.a.lives===3&&!R.a.ground){const p=R.a;R.step(p.ledge?feelInput(1):{...feelInput(1),jump:p.jumps>0&&back%2===0,...(!p.jumps&&p.vy<0&&!p.upUsed?{special:back%2===0,y:1}:{})});back++}
 const r=n=>+n.toFixed(2);
 return {'Saut : sommet (pas)':full.apex,'Saut : descente (pas)':full.fall,'Saut : temps en l’air (pas)':full.air,'Saut : hauteur':r(full.height),'Petit saut : temps en l’air':hop.air,'Petit saut : hauteur':r(hop.height),
  'Double saut : temps en l’air':double.air,'Double saut : hauteur':r(double.height),'Chute rapide : temps en l’air':fast.air,'Saut avancé : distance':r(drift.dx),'Saut en course : distance':r(leap.dx),
  'Traversée de 16 unités (pas)':cross,'Demi-tour (pas)':turn,'Freinage (pas)':brake,'Freinage : distance':r(slide),'Puissante : arrêt (pas)':stop,'Puissante : étourdissement réel (pas)':fly,'Puissante : distance':r(far),'Retour au terrain (pas)':R.a.lives===3?back:'—'};
}
// Durées moyennes d'une famille : [démarrage, actif, récupération].
function feelTempo(family){
 const l=roster.flatMap(f=>Object.keys(moveFrames[f.id]).filter(k=>familyOf(k)===family).map(k=>books[f.id][k]));
 return ['prep','active','recovery'].map(k=>+(l.reduce((s,m)=>s+m[k],0)/l.length).toFixed(1));
}
// Exécute fn avec un autre préréglage, puis remet celui en cours.
function withFeel(name,fn){const old=feelName;setFeel(name);try{return fn()}finally{setFeel(old)}}

// Réglages enregistrés et commandes communes à cet éditeur et à la vue des collisions (volumes.js).
const feelRead=()=>{try{return JSON.parse(localStorage.getItem(feelStore))||{}}catch{return {}}};
const saved=()=>feelRead().saved||{},keep=all=>{try{localStorage.setItem(feelStore,JSON.stringify({...feelRead(),saved:all}))}catch{}};
const copy=()=>structuredClone({set:Object.fromEntries(Object.keys(feelKeys).map(k=>[k,feel[k]])),profiles:feelCustom.profiles,aerials:feelCustom.aerials,hits:feelCustom.hits});
// Passe sur CUSTOM en partant du préréglage affiché. L'ancien CUSTOM reste récupérable dans la liste.
function toCustom(){
 if(feelName==='custom')return;
 keep({...saved(),'CUSTOM précédent':feelCustom});
 feelCustom={set:copy().set,profiles:{},aerials:{},hits:{}};setFeel('custom');
}
function feelSlider(box,label,v,old,lo,hi,step,set,apply,done){
 const row=document.createElement('label'),n=step>=1?0:step<.005?4:step<.1?2:1,show=x=>x.toFixed(n)+(old==null?'':` <i style="opacity:.6">(${old.toFixed(n)})</i>`);
 row.style.cssText='display:block;margin:3px 0';
 row.innerHTML=`${tr(label)} <span style="float:right">${show(v)}</span><input type="range" min="${lo}" max="${hi}" step="${step}" value="${v}" style="width:100%">`;
 const input=row.querySelector('input');
 input.oninput=()=>{const x=clamp(+input.value,lo,hi);set(x);apply();row.querySelector('span').innerHTML=show(x)};
 input.onchange=done;box.append(row);
}
function feelButton(box,text,fn,on,done){
 const b=document.createElement('button');b.textContent=tr(text);b.style.cssText='margin:2px;padding:4px 7px;'+(on?'background:#ffb56a':'');b.onclick=()=>{fn();done()};box.append(b);
}
// Éditeur de ressenti (mode développement) : ouvrir le jeu avec #feel à la fin de l'adresse.
// Tout s'applique au pas suivant, sans relancer le combat. Modifier une valeur passe sur le préréglage CUSTOM.
let feelDebug=false;
const feelTrace={game:null,frame:-1,rows:[],airFrom:0,air:0,apex:0,top:0,act:null,ground:[0,0],paths:null};
function feelEditor(){
 feelDebug=true;
 const panel=document.createElement('aside');panel.setAttribute('aria-label','Éditeur de ressenti');
 panel.style.cssText='position:fixed;top:0;right:0;width:350px;height:100vh;overflow:auto;background:#151520f2;color:#f6ead2;font:13px system-ui;padding:10px 12px;z-index:9;box-sizing:border-box';
 for(const t of ['keydown','keyup'])panel.addEventListener(t,e=>e.stopPropagation());
 document.body.append(panel);
 const open=new Set(['Préréglages','Avant / après']);let id=ids[0],key='air',wait=0;
 const apply=()=>{setFeel(feelName);saveFeel();feelTrace.paths=null;clearTimeout(wait);wait=setTimeout(table,250)};
 const group=(name,build)=>{
  const d=document.createElement('details');d.open=open.has(name);d.style.margin='6px 0';d.innerHTML=`<summary style="color:#ffb56a;font-weight:600;cursor:pointer">${name}</summary>`;
  d.ontoggle=()=>open[d.open?'add':'delete'](name);build(d);panel.append(d);return d;
 };
 const slider=(box,label,v,old,lo,hi,step,set)=>feelSlider(box,label,v,old,lo,hi,step,x=>{toCustom();set(x)},apply,render),button=(box,text,fn,on)=>feelButton(box,text,fn,on,render);
 // Mesures du vrai moteur, d'abord avec le jeu d'origine puis avec le réglage en cours.
 function table(){
  const at=panel.querySelector('[data-k=table]');if(!at)return;
  const old=withFeel('original',()=>feelMeasure(id)),now=feelMeasure(id),phys=jumpPhysics(now['Saut : hauteur'],now['Saut : sommet (pas)']);
  const line=(a,b,d)=>`<tr><td>${a}</td><td style="text-align:right;opacity:.6">${b}</td><td style="text-align:right;color:#ffd28a">${d}</td></tr>`;
  const head=t=>`<tr><th style="text-align:left;padding-top:8px">${t}</th><th style="opacity:.6">origine</th><th>actuel</th></tr>`;
  at.innerHTML='<table style="width:100%;border-spacing:0 2px">'+head('Mouvement')+Object.keys(now).map(k=>line(k,old[k],now[k])).join('')
   +`<tr><td colspan="3" style="opacity:.75">Montée équivalente : gravité 2h/t² = ${phys.gravity.toFixed(4)}, impulsion 2h/t = ${phys.velocity.toFixed(3)} par pas</td></tr>`
   +head('Coups : démarrage / actif / retour')+Object.entries(moveFrames[id]).filter(([k])=>familyOf(k)).map(([k,o])=>{const m=books[id][k];return line(tr(m.name||k),[o.prep,o.active,o.recovery].join(' / '),[m.prep,m.active,m.recovery].join(' / '))}).join('')+'</table>';
 }
 function render(){
  const top=panel.scrollTop;panel.innerHTML='<b style="font-size:15px">Éditeur de ressenti</b><div style="opacity:.75">Entre parenthèses : la valeur du jeu d’origine.</div>';
  group('Préréglages',d=>{
   for(const [k,p] of Object.entries(feelPresets))button(d,p.name,()=>{setFeel(k);apply()},k===feelName);
   d.append(document.createElement('hr'));
   const name=document.createElement('input');name.placeholder='Nom du réglage';name.maxLength=30;name.style.width='150px';d.append(name);
   button(d,'Enregistrer',()=>{if(name.value.trim())keep({...saved(),[name.value.trim()]:copy()})});
   for(const n of Object.keys(saved())){
    const row=document.createElement('div');button(row,n,()=>{feelCustom=readFeel(saved()[n]);setFeel('custom');apply()});button(row,'✕',()=>{const all=saved();delete all[n];keep(all)});d.append(row);
   }
   d.append(document.createElement('hr'));
   button(d,'Rétablir le jeu d’origine',()=>{setFeel('original');apply()});
   button(d,'Entraînement',()=>{mode=2;ids[0]=id;startGame()});
   button(d,feelDebug?'Masquer les tracés':'Afficher les tracés',()=>feelDebug=!feelDebug);
  });
  const who=document.createElement('select');who.setAttribute('aria-label','Athlète');who.style.width='100%';
  for(const f of roster)who.add(new Option(tr(f.name)+' · '+tr(f.sport),f.id,false,f.id===id));
  who.onchange=()=>{id=+who.value;mode=2;ids[0]=id;startGame();render()};panel.append(who);
  group('Avant / après',d=>{const t=document.createElement('div');t.dataset.k='table';d.append(t)});
  // Gravités : la hauteur du saut ne change pas, seule la durée suit (g = 2h/t²).
  group('Gravité',d=>{
   const g=t=>1/t**2,time=x=>clamp(1/Math.sqrt(x),.7,1.8);
   slider(d,'Gravité ×',g(Math.sqrt(feel.rise*feel.fall)),1,.32,2,.01,x=>{const k=time(x)/Math.sqrt(feel.rise*feel.fall);for(const a of ['rise','fall'])feelCustom.set[a]=clamp(feel[a]*k,.7,1.8)});
   slider(d,'Gravité de montée ×',g(feel.rise),1,.32,2,.01,x=>feelCustom.set.rise=time(x));
   slider(d,'Gravité de chute ×',g(feel.fall),1,.32,2,.01,x=>feelCustom.set.fall=time(x));
  });
  for(const [title,...rows] of feelFields)group(tr(title),d=>{for(const [k,label,old,lo,hi,step] of rows)slider(d,label,feel[k],old,lo,hi,step,x=>feelCustom.set[k]=x)});
  group('Identité de '+roster[id].name,d=>{const P=profileOf(id);
   for(const [k,label] of profileFields)slider(d,label+' ×',P[k]??1,feelProfiles[id]?.[k]??1,.5,1.8,.01,x=>(feelCustom.profiles[id]??={})[k]=x)});
  group('Coups aériens de '+roster[id].name,d=>{
   for(const k of Object.keys(aerialBase))button(d,books[id][k].name,()=>key=k,k===key);
   const A=aerialOf(id,key),base={...aerialBase[key],...feelAerials[id]?.[key]};
   for(const [k,label,lo,hi,step] of aerialFields)slider(d,label,A[k],base[k],lo,hi,step,x=>((feelCustom.aerials[id]??={})[key]??={})[k]=x)});
  panel.scrollTop=top;table();
 }
 mode=2;startGame();render();
}
// Tracés par-dessus le combat (ui.js, hud) : vitesse (blanc), gravité (orange), trajectoires de saut, courbes et durées du joueur 1.
function feelOverlay(g){
 const T=feelTrace,p=g.ps[0],P=project;
 if(T.game!==g)Object.assign(T,{game:g,frame:-1,rows:[],act:null,air:0,apex:0,ground:[p.x,p.y],last:[p.x,p.y]});
 if(g.frame!==T.frame){
  const n=Math.max(1,g.frame-T.frame);T.rows.push([(p.x-T.last[0])/n*60,(p.y-T.last[1])/n*60]);if(T.rows.length>180)T.rows.shift();
  if(p.ground){T.airFrom=g.frame;T.top=-99;T.ground=[p.x,p.y]}
  else{T.air=g.frame-T.airFrom;if(p.y>T.top){T.top=p.y;T.apex=T.air}}
  if(p.act?.m.prep!=null&&p.act.key!=='dodge')T.act={key:p.act.key,m:p.act.m,t:p.act.t,live:true};else if(T.act)T.act.live=false;
  T.frame=g.frame;T.last=[p.x,p.y];
 }
 if(T.paths?.id!==p.id){
  const jump=()=>[feelFull,t=>feelInput(0,0,t?null:'jump')].map(f=>feelJump(p.id,(t,a)=>({...f(t,a),x:1})).path);
  T.paths={id:p.id,old:withFeel('original',jump),now:jump()};
 }
 c.save();c.lineCap='round';
 const curve=(path,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();path.forEach(([x,y])=>c.lineTo(...P(T.ground[0]+x*p.face,T.ground[1]+y+1)));c.stroke();
  for(let i=10;i<path.length;i+=10)disk(...P(T.ground[0]+path[i][0]*p.face,T.ground[1]+path[i][1]+1),w,col)};
 if(!T.act?.live){for(const l of T.paths.old)curve(l,'#ffffff55',2);for(const l of T.paths.now)curve(l,'#ffb56acc',3)}
 const arrow=(q,x,y,col)=>{const a=P(q.x,q.y+1),b=P(q.x+x,q.y+1+y);c.strokeStyle=col;c.lineWidth=4;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();disk(...b,5,col)};
 for(const q of g.ps){const pace=g.launchPace(q);arrow(q,q.vx*pace*10,q.vy*(q.lift??1)*10,'#ffffff');if(q.pull)arrow(q,0,-q.pull*70,'#ff7a2f')}
 // Cadre : courbe des 180 derniers pas, compteur d'envol, frame data du coup en cours.
 const X=24,Y=150,W=360;box(X,Y,W,236,'#141421d8',8);
 label('Vitesse : horizontale / verticale (unités par seconde)',X+12,Y+17,15,paper,'left',W-24);
 const mid=Y+74,k=1.6;c.strokeStyle='#ffffff40';c.lineWidth=1;c.beginPath();c.moveTo(X+10,mid);c.lineTo(X+W-10,mid);c.stroke();
 [cyan,'#ffb56a'].forEach((col,j)=>{c.strokeStyle=col;c.lineWidth=2;c.beginPath();T.rows.forEach((r,i)=>c.lineTo(X+10+i*(W-20)/180,mid-clamp(r[j]*k,-42,42)));c.stroke()});
 const now=T.rows.at(-1)||[0,0];label(now[0].toFixed(1),X+12,Y+126,17,cyan);label(now[1].toFixed(1),X+72,Y+126,17,'#ffb56a');
 label(`${p.ground?'Dernier envol':'En l’air'} : ${T.air} pas (${(T.air/60).toFixed(2)} s) · sommet à ${T.apex}`,X+12,Y+152,17,paper,'left',W-24);
 const a=T.act;if(a){
  const {prep,active:on,recovery}=a.m,total=prep+on+recovery,o=moveFrames[p.id][a.key];let x=X+12;
  for(const [n,col] of [[prep,'#4fc96b'],[on,'#ff4d4d'],[recovery,'#4d8dff']]){const w=n/total*(W-24);box(x,Y+190,w-1,16,col);x+=w}
  box(X+12+clamp(a.t/total,0,1)*(W-24)-2,Y+186,4,24,paper);
  label(`${tr(a.m.name||a.key)} : ${prep} / ${on} / ${recovery}`+(o?`   (origine ${o.prep} / ${o.active} / ${o.recovery})`:''),X+12,Y+176,16,paper,'left',W-24);
  label('Démarrage / actif / retour, en pas de 1/60 s',X+12,Y+222,14,'#ffffffa0','left',W-24);
 }
 c.restore();
}
if(typeof location!=='undefined'&&location.hash==='#feel')addEventListener('load',()=>feelEditor());
