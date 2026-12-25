'use strict';
// ATELIER DE L'IA : ouvrir le jeu avec #aidebug à la fin de l'adresse. Outil de développement, jamais montré au joueur.
// Deux ordinateurs s'affrontent en vrai, avec ce que chacun voit, veut et craint ; une série rapide compte les victoires.
function atelierIA(){
 const KEY='hors-cadre-ia',styles=['PLAYMAKER','COUNTER','TRICKSTER','JUGGERNAUT','DANCER','EXECUTIONER','PRESSURE','HUNTER','STRATEGIST'];
 const S={ids:[0,1],niveau:[2,2],rang:['',''],style:[-1,-1],joueur:false,arene:0,vitesse:1,combats:20,trajets:true,zones:true,routes:true};
 try{const d=JSON.parse(localStorage.getItem(KEY));if(d&&Array.isArray(d.ids)&&d.ids.every(i=>roster[i]))for(const k in S)if(typeof d[k]===typeof S[k])S[k]=d[k];if(!maps[S.arene])S.arene=0}catch{}
 const TEINTE=['#ffb04a','#5ad0ff'],panel=document.createElement('aside');panel.setAttribute('aria-label','Atelier de l’IA');
 panel.style.cssText='position:fixed;top:0;right:0;width:350px;height:100vh;overflow:auto;background:#151520e8;color:#f6ead2;font:12px system-ui;padding:8px 10px;z-index:9;box-sizing:border-box';
 for(const t of ['keydown','keyup'])panel.addEventListener(t,e=>e.stopPropagation());
 document.body.append(panel);
 const make=(tag,props,box=panel)=>{const o=Object.assign(document.createElement(tag),props);box.append(o);return o},tete=make('div'),vif=make('div'),bilan=make('pre');bilan.style.cssText='white-space:pre-wrap;font:12px ui-monospace,monospace';
 const pick=(label,list,value,fn,box)=>{const s=make('select',{ariaLabel:label,title:label,onchange:()=>{fn(s.value);garde()}},box);s.style.cssText='margin:2px;max-width:104px';for(const [v,t] of list)s.add(new Option(t,v,false,String(v)===String(value)))};
 const button=(t,fn,box)=>{make('button',{textContent:t,onclick:fn},box).style.cssText='margin:2px;padding:4px 7px'},garde=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
 const maniere=i=>({rang:S.rang[i]||undefined,temper:S.style[i]<0?undefined:tempers[S.style[i]]});
 // Chacun son niveau : le moteur n'en connaît qu'un, relu juste avant la décision de chacun.
 const decide=(g,i)=>{const save=g.level;g.level=S.niveau[i];try{return (g.match?g.match.camps?sportCpu:openCpu:cpu)(g,g.ps[i],g.ps[1-i])}finally{g.level=save}};
 const regler=g=>{g.styles=[0,1].map(i=>S.rang[i]||S.style[i]>=0?maniere(i):undefined);g.level=S.niveau[1];return g};
 function lancer(){ids=[...S.ids];arena=S.arene;mode=1;startGame();intro=0}
 // Les commandes du premier joueur viennent du même cerveau, sauf si l'on veut l'affronter soi-même.
 function brancher(g){regler(g);const tick=g.tick;
  // Non énumérable : les copies du duel que l'ordinateur simule gardent le vrai pas du moteur.
  Object.defineProperty(g,'tick',{enumerable:false,value(u=[]){return tick.call(this,[S.joueur?u[0]:decide(this,0),decide(this,1)])}})}
 let vu=null,serie=null,image=0;
 function options(){
  tete.innerHTML='<b style="font-size:15px">Atelier de l’IA</b>';
  for(const i of [0,1]){const r=make('div',{},tete);r.style.cssText='border-left:4px solid '+TEINTE[i]+';padding-left:4px;margin:4px 0';
   pick('Athlète',roster.slice(0,9).map((f,k)=>[k,f.name]),S.ids[i],v=>{S.ids[i]=+v;lancer()},r);
   pick('Niveau',[[0,'0 Découverte'],[.5,'0,5'],[1,'1 Sportif'],[1.5,'1,5'],[2,'2 Expert'],[2.5,'2,5'],[3,'3 Maximum']],S.niveau[i],v=>{S.niveau[i]=+v;if(game)regler(game)},r);
   pick('Rang',[['','sans rang'],...Object.keys(ranks).map(k=>[k,k])],S.rang[i],v=>{S.rang[i]=v;if(game)regler(game)},r);
   pick('Personnalité',[[-1,'la sienne'],...styles.map((n,k)=>[k,n])],S.style[i],v=>{S.style[i]=+v;if(game)regler(game)},r)}
  const r=make('div',{},tete);pick('Arène',maps.map((m,i)=>[i,tr(stageDefs[i].name)]),S.arene,v=>{S.arene=+v;lancer()},r);
  pick('Vitesse',[[0,'pause'],[1,'× 1'],[2,'× 2'],[4,'× 4'],[8,'× 8']],S.vitesse,v=>S.vitesse=+v,r);pick('Premier joueur',[[0,'ordinateur'],[1,'moi']],+S.joueur,v=>S.joueur=v==='1',r);
  for(const [k,n] of [['trajets','trajectoires'],['zones','zones de danger'],['routes','retours']]){const l=make('label',{},r);l.style.marginRight='8px';l.append(make('input',{type:'checkbox',checked:S[k],onchange:e=>{S[k]=e.target.checked;garde()}},l),n)}
  const q=make('div',{},tete);button('Recommencer',lancer,q);pick('Combats',[4,20,50,100].map(n=>[n,n+' combats']),S.combats,v=>S.combats=+v,q);button('Lancer la série',()=>{serie={n:0,total:S.combats,g:null,wins:[0,0],nul:0,pas:0,coups:[0,0]}},q);
 }
 // La série avance dans le temps libre de chaque image. Une fois sur deux, les côtés s'échangent.
 function avancer(){
  const Z=serie,fin=performance.now()+10;
  while(performance.now()<fin&&Z.n<Z.total){
   const flip=Z.n%2;
   if(!Z.g){Z.g=new Duel(flip?[S.ids[1],S.ids[0]]:S.ids,S.arene,0,S.niveau[1],{stocks:2,minutes:4,...sportRules(cfg,S.arene),seed:900+(Z.n>>1)*31});Z.g.styles=[0,1].map(k=>{const i=flip?1-k:k;return S.rang[i]||S.style[i]>=0?maniere(i):undefined})}
   const g=Z.g;for(let t=0;t<40&&g.winner<0;t++){const u=g.ps.map((p,k)=>{const i=flip?1-k:k;g.level=S.niveau[i];return (g.match?g.match.camps?sportCpu:openCpu:cpu)(g,p,g.ps[1-k])});g.tick(u)}
   if(g.winner>=0||g.frame>40000){if(g.winner<0)Z.nul++;else Z.wins[flip?1-g.winner:g.winner]++;g.stats.forEach((s,k)=>{const i=flip?1-k:k;Z.coups[i]+=s.hits||0});Z.pas+=g.frame;Z.n++;Z.g=null}
  }
  const n=Math.max(1,Z.n),L=i=>`${roster[S.ids[i]].name} (${S.niveau[i]}) : ${Z.wins[i]} victoires, ${Math.round(Z.wins[i]/n*100)} %, ${(Z.coups[i]/n).toFixed(1)} coups portés`;
  bilan.textContent=`Série ${Z.n} / ${Z.total}, côtés échangés\n${L(0)}\n${L(1)}\nDurée moyenne ${(Z.pas/n/60).toFixed(0)} s`;if(Z.n>=Z.total)serie=null;
 }
 // ── Ce que chacun a en tête.
 const nb=v=>Number.isFinite(v)?v.toFixed(1):'–',txt=s=>String(s??'').replace(/[<&]/g,'');
 function pensees(g){
  return g.ps.map((p,i)=>{
   const M=mindOf(g,p),s=M.seen,K=levelSkill(g,p),P=M.temper||tempers[p.id],hab=Object.entries(M.habits).map(([w,h])=>{const n=countOf(h),[a,k]=Object.entries(h).sort((a,b)=>b[1]-a[1])[0]||[];return n>1.2&&a?`${w} : ${a} ${Math.round(k/n*100)} % (confiance ${Math.round(sureOf(M,w)*100)} %)`:''}).filter(Boolean).slice(0,5);
   return `<div style="border-left:4px solid ${TEINTE[i]};padding-left:6px;margin:8px 0"><b>${txt(roster[p.id].name)}</b> · ${P.style} · ${p.hp.toFixed(0)} %<br>État : <b>${txt(M.mode)}</b> · Objectif : ${txt(M.plan?.name||M.route?.name||'–')}<br>Raison : ${txt(M.why)}<br>Réaction : ${M.late} pas (${Math.round(M.late/.06)} ms) · erreur ${nb(M.err)}<br>`+
    `Voit : ${s?`${nb(s.dist)} m, ${s.key?txt(s.key)+' '+s.phase:s.off?'hors du terrain':'libre'}, bloqué ${nb(s.lock)} pas`:'–'}<br>Suite prévue : ${txt(M.combo||'–')} · menace dans ${M.alert?nb(M.alert)+' pas':'–'}<br>`+
    `<table style="width:100%;font:11px ui-monospace,monospace">${M.best.map((o,k)=>`<tr style="opacity:${k?.75:1}"><td>${txt(o.name)}</td><td style="text-align:right">${nb(o.score)}</td><td style="text-align:right">${o.chance==null?'':Math.round(o.chance*100)+' %'}</td></tr>`).join('')}</table>`+
    (hab.length?'Habitudes adverses<br>'+hab.map(h=>'· '+txt(h)).join('<br>')+'<br>':'')+`Lecture ${nb(K.read)} · suivi ${nb(K.follow)} · pièges ${nb(K.trick)}</div>`}).join('');
 }
 const retours=new WeakMap();
 function dessiner(g){
  c.save();c.lineWidth=3;
  for(const p of g.ps){
   const M=mindOf(g,p),s=M.seen,q=g.ps[1-p.i],col=TEINTE[p.i];c.strokeStyle=c.fillStyle=col;
   // Où il croit que l'adversaire sera : la physique prolonge ce qu'il a vu.
   if(S.trajets&&s?.path){c.setLineDash([6,6]);c.beginPath();for(let k=s.dt||0;k<=Math.min(s.path.n,(s.dt||0)+48);k+=3){const [x,y]=project(s.path.xs[k],s.path.ys[k]+1);k===(s.dt||0)?c.moveTo(x,y):c.lineTo(x,y)}c.stroke();c.setLineDash([]);const [x,y]=project(s.x,s.y+1);c.beginPath();c.arc(x,y,9,0,7);c.stroke()}
   // Ce qu'il redoute : la zone du coup adverse qu'il a vu partir.
   if(S.zones&&s?.act&&s.m?.zone?.w&&s.phase!=='suite'){const z=s.m.zone,[a,b]=project(s.x+s.face*z.x-z.w/2,s.y+z.y+z.h/2),[d,e]=project(s.x+s.face*z.x+z.w/2,s.y+z.y-z.h/2);c.globalAlpha=.28;c.fillStyle='#ff3a4a';c.fillRect(a,b,d-a,e-b);c.globalAlpha=1;c.strokeStyle='#ff3a4a';c.strokeRect(a,b,d-a,e-b)}
   if(S.routes&&!p.ground&&!p.reborn&&!p.ledge&&!p.stun&&floorUnder(g,p.x,p.y)===null){
    let r=retours.get(p);if(!r||g.clock-r.at>12)retours.set(p,r={at:g.clock,l:['derive','saut','esquive','haut','saut+haut'].map(n=>[n,(n.includes('saut')&&!p.jumps||n.includes('haut')&&p.upUsed)?-1:tryReturn(g,p,routeScript(g,n,0,aims[0]))])});
    const [x,y]=project(p.x,p.y+2.6);c.font='bold 20px system-ui';c.textAlign='center';r.l.forEach(([n,t],k)=>{c.fillStyle=t<0?'#ff6a6a':'#8aff9a';c.fillText(n+(t<0?' ✕':' '+t),x,y-22*k)})}
  }
  c.restore();
 }
 function boucle(){
  if(screenId==='results')lancer();
  if(game&&game!==vu&&screenId==='fight'){vu=game;brancher(game)}
  if(screenId==='fight'){for(let k=1;k<S.vitesse&&screenId==='fight';k++)tick();if(vu)dessiner(vu);if(vu&&++image%6===0)vif.innerHTML=pensees(vu)}
  if(serie)avancer();requestAnimationFrame(boucle);
 }
 const pas=fightStep;fightStep=u=>S.vitesse?pas(u):false; // vitesse 0 : l'image reste, les pensées aussi
 options();lancer();requestAnimationFrame(boucle);
}
if(typeof location!=='undefined'&&location.hash==='#aidebug')addEventListener('load',atelierIA);
