'use strict';
// Éditeur d'arène (mode développement) : ouvrir le jeu avec #arene à la fin de l'adresse.
// Les réglages sont enregistrés par arène dans ce navigateur et utilisés avec la taille PERSO.
// Calque coloré : rouge limites d'élimination, bleu cadre de caméra, vert sols, orange surfaces, violet objectifs,
// jaune destructible, cyan zones de récupération ; trajectoires prévues et vecteurs vitesse des combattants.
let areneDebug=false;
function areneEditor(){
 areneDebug=true;
 // Clé (chemin), libellé, minimum, maximum, pas. Un groupe n'apparaît que si l'arène possède l'objet.
 const fields=[
  [null,'Terrain et espace',[['edge','Demi-largeur du sol',6,20,.1],['out','Espace extérieur (côtés)',3,10,.1],['air','Hauteur de la limite haute',8,20,.1],
   ['under','Profondeur de la limite basse',4,10,.1],['launch','Éjection à haut pourcentage ×',1,1.5,.01],['viewMax','Recul maximal de la caméra',30,70,1]]],
  ['goals','Cages',[['goals.mouth','Ligne de but (x)',6,16,.1],['goals.depth','Profondeur',1.5,6,.1],['goals.height','Hauteur de la barre',2.2,9,.1],['goals.e','Rebond des poteaux',0,1,.05]]],
  ['hoops','Paniers',[['hoops.x','Position du cercle (x)',6,12,.1],['hoops.y','Hauteur du cercle',3.5,9,.1],['hoops.r','Rayon du cercle',.8,3,.05],['hoops.low','Panneau sous le cercle',.3,2,.1],['hoops.up','Panneau au-dessus',1,5,.1],['hoops.net','Longueur du filet',.8,3,.1],['hoops.e','Rebond du cercle',0,1,.05]]],
  ['walls','Murs cassables',[['walls.height','Hauteur',4,16,.5],['walls.hp','Résistance',20,400,5],['walls.e','Rebond',.1,1,.05]]],
  ['ropes','Cordes',[['ropes.x','Position (x)',7,12,.1],['ropes.k','Raideur',.03,.25,.005],['ropes.damping','Amortissement',0,.2,.005],['ropes.stretch','Étirement maximal',.8,2.8,.05],
   ['ropes.over','Vitesse de passage par-dessus',.4,1.6,.02],['ropes.rebound','Renvoi ×',1,1.6,.02]]],
  ['net','Filet',[['net.height','Hauteur du filet',.6,4,.05]]],
  // Matchs de ballon : le terrain, puis le ballon (profil de sport.js). La hauteur du filet et la barrière des camps sont indépendantes.
  ['match.half','Terrain de match',[['match.half','Longueur d’un camp',7,18,.1],['match.edge','Fond du terrain (x)',9,24,.1],['match.net','Hauteur du filet du match',.6,5,.05]]],
  ['match','Ballon de match',[['ball.radius','Rayon',.2,1.1,.01],['ball.reach','Marge de frappe autour de la balle',0,1.2,.05],['ball.time','Rythme de la balle ×',.3,1.2,.01],['ball.gravity','Gravité',.002,.025,.0005],['ball.maxSpeed','Vitesse maximale',.3,1.4,.01],['ball.e','Rebond',.1,.95,.01],['ball.power','Puissance des frappes ×',.2,1.6,.01],
   ['ball.magnus','Courbure de l’effet',0,.08,.001],['ball.drag','Freinage de l’air',0,.02,.001],['ball.touches','Touches autorisées',1,6,1],['ball.bounces','Rebonds permis',0,3,1],['ball.pace','Accélération par échange',0,.1,.005],['ball.paceMax','Accélération maximale ×',1,2.5,.05]]],
  ['ramps','Rampes',[['ramps.width','Largeur',2,6,.1],['ramps.height','Hauteur',1.5,6,.1]]],
  ['grip','Glace',[['grip','Adhérence du sol',.05,1,.01]]],
  ['boards','Bandes',[['boards','Hauteur des bandes',.5,4,.1]]],
  ['spring','Trampoline',[['spring','Ressort du sol',.1,1.1,.01]]],
  ['water','Eau',[['water','Niveau de l’eau',-4,-.5,.05]]]];
 const panel=document.createElement('aside');panel.id='arene';panel.setAttribute('aria-label','Éditeur d’arène');
 panel.style.cssText='position:fixed;top:0;right:0;width:320px;height:100vh;overflow:auto;background:#151520f2;color:#f6ead2;font:13px system-ui;padding:10px 12px;z-index:9;box-sizing:border-box';
 // Les touches tapées dans le panneau ne pilotent pas les combattants.
 for(const t of ['keydown','keyup'])panel.addEventListener(t,e=>e.stopPropagation());
 document.body.append(panel);
 let stage=Math.max(2,arena);
 const get=(o,k)=>k.split('.').reduce((v,p)=>v?.[p],o);
 function set(k,v){
  const cur=structuredClone(arenaCustom[stage]||{}),[a,b]=k.split('.');
  if(b)cur[a]={...stageDefs[stage][a],...cur[a],[b]:+v.toFixed(4)};else cur[a]=v;
  arenaCustom[stage]=cur;store();
 }
 function store(){try{localStorage.setItem('hors-cadre-arenes',JSON.stringify(arenaCustom))}catch{}}
 // Relance un entraînement sur l'arène, en taille PERSO, sans enregistrer ce choix dans les réglages.
 function play(){arena=stage;mode=2;cfg.size=4;cfg.sport=cfg.ballon=1;startGame()}
 function render(){
  const d={...stageDefs[stage],...arenaCustom[stage]},m=makeMap(stage,4);
  panel.innerHTML='<b style="font-size:15px">Éditeur d’arène</b><br><select data-k="stage" style="width:100%;margin:6px 0">'+stageDefs.map((s,i)=>`<option value="${i}" ${i===stage?'selected':''}>${s.name}</option>`).join('')+'</select>'
   +`<div style="opacity:.75;margin-bottom:6px">Limites : ${m.blast.left.toFixed(1)} → ${m.blast.right.toFixed(1)} · haut ${m.blast.top.toFixed(1)} · bas ${m.blast.bottom.toFixed(1)}</div>`;
  for(const [need,title,rows] of fields){
   if(need&&!get(d,need))continue;
   const h=document.createElement('div');h.innerHTML=`<div style="margin:10px 0 4px;color:#ffb56a;font-weight:600">${title}</div>`;panel.append(h);
   for(const [k,label,lo,hi,step] of rows){
    if(k.startsWith('ball.')&&sportBase[d.match.kind][k.slice(5)]===undefined)continue;  // au football et au basket : ni touches ni rebonds comptés
    // Valeur par défaut du moteur quand l'arène ne la précise pas (duel.js, arenaParts).
    const v=get(d,k)??(k.startsWith('ball.')?sportBase[d.match.kind][k.slice(5)]:undefined)??{launch:m.launch,viewMax:m.view.max,'goals.e':.75,'hoops.e':.5,'walls.e':.6}[k]??lo,row=document.createElement('label');
    row.style.cssText='display:block;margin:3px 0';
    row.innerHTML=`${label} <span style="float:right">${(+v).toFixed(step<.01?4:step<.1?2:1)}</span><input type="range" min="${lo}" max="${hi}" step="${step}" value="${v}" style="width:100%">`;
    row.querySelector('input').oninput=e=>{const n=clamp(+e.target.value,lo,hi);set(k,n);row.querySelector('span').textContent=n.toFixed(step<.01?4:step<.1?2:1)};
    row.querySelector('input').onchange=()=>{play();render()};
    panel.append(row);
   }
  }
  const tools=document.createElement('div');tools.style.marginTop='12px';
  tools.innerHTML='<button data-k="reset">Réinitialiser cette arène</button> <button data-k="export">Exporter</button><textarea data-k="out" rows="5" style="width:100%;margin-top:6px;display:none"></textarea>';
  panel.append(tools);
  panel.querySelector('[data-k=stage]').onchange=e=>{stage=+e.target.value;play();render()};
  tools.querySelector('[data-k=reset]').onclick=()=>{delete arenaCustom[stage];store();play();render()};
  tools.querySelector('[data-k=export]').onclick=()=>{const t=tools.querySelector('[data-k=out]');t.style.display='block';t.value=JSON.stringify({[stageDefs[stage].name]:arenaCustom[stage]||{}},null,1)};
 }
 render();play();
}
// Calque de debug dessiné par-dessus le combat (ui.js, hud).
function areneOverlay(g){
 const m=g.map,E=g.env,P=(x,y)=>project(x,y);
 const rect=(l,b,r,t,col,w=3)=>{const [x0,y0]=P(l,t),[x1,y1]=P(r,b);c.strokeStyle=col;c.lineWidth=w;c.strokeRect(x0,y0,x1-x0,y1-y0)};
 const seg=(a,b,d,e,col,w=4)=>{const [x0,y0]=P(a,b),[x1,y1]=P(d,e);c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke()};
 c.save();
 rect(m.blast.left,m.blast.bottom,m.blast.right,m.blast.top,'#ff3b3b',4);
 rect(m.view.left,m.view.bottom,m.view.right,m.view.top,'#3b8bff',2);
 // Récupération : sous le niveau du sol, entre le bord et la limite latérale.
 c.globalAlpha=.18;c.fillStyle='#2fe0ff';
 for(const [l,r] of [[m.blast.left,-m.edge],[m.edge,m.blast.right]]){const [x0,y0]=P(l,0),[x1,y1]=P(r,m.blast.bottom);c.fillRect(x0,y0,x1-x0,y1-y0)}
 c.globalAlpha=1;
 for(const [l,r,y,solid] of floorsOf(m))seg(l,y,r,y,solid?'#3bff6a':'#9dff9d',solid?5:3);
 for(const w of E.walls)if(!w.broken)seg(w.x,Math.max(w.bottom,m.blast.bottom),w.x,w.top,w.hp!=null?'#ffd23b':'#ff9a2f',w.hp!=null?6:4);
 for(const o of E.posts){const [x,y]=P(o.x,o.y);c.strokeStyle='#ff9a2f';c.lineWidth=3;c.beginPath();c.arc(x,y,Math.max(4,o.r*30),0,7);c.stroke()}
 for(const k of E.ceilings)seg(k.l,k.y,k.r,k.y,'#ff9a2f',4);
 for(const r of E.ropes)if(!r.broken)seg(r.x-r.n*(r.pull||0),0,r.x-r.n*(r.pull||0),r.height,'#ff9a2f',4);
 for(const z of E.goals){const a=z.s*z.mouth,b=z.s*(z.mouth+z.depth);rect(Math.min(a,b),0,Math.max(a,b),z.height,'#b45bff',4)}
 for(const h of E.hoops)seg(h.x-h.r,h.y,h.x+h.r,h.y,'#b45bff',6);
 // Rampes (courbe), eau (niveau), sols à ressort (rose).
 for(const q of E.ramps)for(let i=0;i<10;i++){const u=i/10,v=(i+1)/10;seg(q.s*(q.a+(q.b-q.a)*u),q.h*u*u,q.s*(q.a+(q.b-q.a)*v),q.h*v*v,'#3bff6a',5)}
 if(E.water!=null)for(const s of [-1,1])seg(s*m.edge,E.water,s*80,E.water,'#2fb8ff',5);
 for(const [l,r,y,,k] of floorsOf(m))if(k)seg(l,y+.08,r,y+.08,'#ff5ad8',4);
 for(const x of [-2,2]){const [sx,sy]=P(x,5.7);c.strokeStyle='#ffffff';c.lineWidth=2;c.strokeRect(sx-6,sy-6,12,12)}
 // Vecteur vitesse (×10) et trajectoire prévue sur 50 pas : gravité, plafond de chute et recul qui s'use.
 for(const p of g.ps){
  seg(p.x,p.y+1,p.x+p.vx*10,p.y+1+p.vy*10,'#ffffff',3);
  let {x,y,vx,vy,rx,ry}=p;const w=fighters[p.id].weight;c.fillStyle='#ffffffaa';
  for(let i=0;i<50&&(Math.hypot(vx,vy)>.05||!p.ground);i++){
   const n=Math.hypot(rx,ry),k=n>recoil?1-recoil/n:0;vx-=rx*(1-k);vy-=ry*(1-k);rx*=k;ry*=k;
   vy=Math.max(-.57,vy-.018*w);x+=vx;y+=vy;if(y<0&&Math.abs(x)<m.edge)break;
   if(i%3===0){const [sx,sy]=P(x,y+1);c.fillRect(sx-2,sy-2,4,4)}
  }
 }
 c.restore();
}
if(location.hash==='#arene')addEventListener('load',()=>areneEditor());
// Vignettes du choix de l'arène : ouvrir le jeu avec #vignettes, puis remplacer vignettes-data.js par le fichier téléchargé.
function arenaThumbFile(){
 const cv=document.createElement('canvas');cv.width=160;cv.height=100;
 return "'use strict';\n// Généré par le jeu ouvert avec #vignettes (arene.js).\nconst arenaThumbs="+JSON.stringify(maps.map((m,i)=>{
  clearWorld();positionCamera(0,2.4,22);stageFor(i,0,null);renderer.render(world,cam);
  cv.getContext('2d').drawImage(surface,(surface.width-surface.height*1.6)/2,0,surface.height*1.6,surface.height,0,0,160,100);return cv.toDataURL('image/jpeg',.72);
 }))+';\n';
}
if(location.hash==='#vignettes')addEventListener('load',()=>Object.assign(document.createElement('a'),{href:URL.createObjectURL(new Blob([arenaThumbFile()])),download:'vignettes-data.js'}).click());
