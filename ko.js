'use strict';
// Zoom de KO. Quand la prédiction du moteur (predictKO, duel.js) annonce qu'un coup sort l'adversaire pour de bon,
// le temps s'arrête sur l'impact : la simulation attend, la caméra, les effets et le son continuent sur leur propre horloge.
// Le coup est déjà résolu dans le moteur : la séquence ne change ni les dégâts ni la trajectoire, elle retarde seulement les pas suivants.
// Réglages en direct : ouvrir le jeu avec #ko à la fin de l'adresse.
const ko=(()=>{
 const {PI,sin,cos,atan2,hypot,min,max,abs,round}=Math;
 // Clé, libellé, minimum, maximum, pas.
 const FIELDS=[
  ['on','Zoom de KO',0,1,1],['predict','Prédiction du KO',0,1,1],['horizon','Horizon de prédiction (pas)',60,240,10],
  ['confidence','Confiance exigée',.6,1,.05],['zoom','Intensité du zoom ×',1.4,3.5,.1],['zoomIn','Durée du zoom (ms)',30,200,10],
  ['freeze','Durée du gel (ms)',150,1200,25],['slow','Ralenti des effets pendant le gel',0,1,.05],['yaw','Angle de caméra (°)',0,30,1],
  ['roll','Roulis (°)',0,12,.5],['shake','Secousse',0,2,.1],['bolts','Nombre d’éclairs',0,12,1],['boltPower','Intensité des éclairs',0,1.5,.05],
  ['burst','Intensité du fond',0,1,.05],['flash','Images d’impact',0,3,1],['distort','Distorsion de l’écran',0,1.5,.05],
  ['particles','Densité des particules',0,2,.1],['bloom','Halo',0,1.5,.05],['volume','Volume du son',0,1.5,.05],
  ['duck','Baisse de la musique (dB)',0,24,1],['trail','Longueur de la traînée (pas)',0,48,2],['confirm','Effets de confirmation',0,1,1]];
 // slow : les étincelles du coup continuent au ralenti pendant le gel, assez vite pour ne pas masquer les corps.
 const base={on:1,predict:1,horizon:180,confidence:1,slow:.45,volume:1,confirm:1};
 const PRESETS=[
  ['preset.off',{...base,on:0,zoom:1.8,zoomIn:120,freeze:300,yaw:8,roll:3,shake:.5,bolts:5,boltPower:.7,burst:.6,flash:1,distort:0,particles:.6,bloom:.3,duck:10,trail:14}],
  ['preset.light',{...base,zoom:1.8,zoomIn:120,freeze:300,yaw:8,roll:3,shake:.5,bolts:5,boltPower:.7,burst:.6,flash:1,distort:0,particles:.6,bloom:.3,duck:10,trail:14}],
  ['preset.arcade',{...base,zoom:2.3,zoomIn:90,freeze:480,yaw:14,roll:5,shake:.8,bolts:7,boltPower:.9,burst:.85,flash:2,distort:.5,particles:.8,bloom:.6,duck:13,trail:20}],
  ['preset.cinema',{...base,zoom:2.8,zoomIn:60,freeze:700,yaw:20,roll:6,shake:1,bolts:9,boltPower:1,burst:1,flash:2,distort:.8,particles:1,bloom:.8,duck:16,trail:26}],
  ['preset.extreme',{...base,zoom:3.5,zoomIn:40,freeze:950,yaw:30,roll:10,shake:1.4,bolts:12,boltPower:1.3,burst:1,flash:2,distort:1.2,particles:1.5,bloom:1.2,duck:18,trail:36}]];
 const KEY='hors-cadre-ko',S={...PRESETS[3][1],preset:3};
 // Valeurs relues du navigateur : bornées une à une, une valeur absurde reprend celle du préréglage.
 try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&typeof s==='object'){
  for(const [k,,lo,hi] of FIELDS)if(Number.isFinite(+s[k]))S[k]=clamp(+s[k],lo,hi);
  if(Number.isInteger(s.preset))S.preset=clamp(s.preset,0,PRESETS.length);
 }}catch{}
 function store(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}}
 // Un préréglage remplace tout ; toucher un réglage passe en CUSTOM (indice PRESETS.length).
 function set(k,v){if(k==='preset'){Object.assign(S,PRESETS[v]?.[1]||{});S.preset=v}else{S[k]=v;S.preset=PRESETS.length}store()}
 const presetName=()=>PRESETS[S.preset]?.[0]??'preset.custom';

 const ease={outExpo:x=>x>=1?1:1-2**(-10*x),inOutCubic:x=>x<.5?4*x*x*x:1-(-2*x+2)**3/2,outQuad:x=>1-(1-x)*(1-x)};
 const ticks=ms=>round(ms*.06);
 const scoreKinds=new Set(['goal','dunk','ringout','spike']);
 let seq=null,armed=false,drift=0,last=null,debug=false;
 // État de la séquence (CinematicKOState). Le nom suit le pas de présentation, la durée vient des réglages.
 function phase(){
  if(!seq)return 'IDLE';
  const t=seq.t,P=seq.ph;
  if(seq.confirmed!=null)return t<seq.confirmed+40?'CONFIRMED_KO':'RECOVERY';
  return t<3?'IMPACT':t<P.zoom?'CAMERA_ZOOM':t<P.freeze?'DRAMATIC_FREEZE':t<P.release-6?'ENERGY_BURST':t<P.release?'RELEASE':t<P.back?'LAUNCH':'RECOVERY';
 }
 // Gel complet du coup final ; le coup critique se contente d'un ralenti d'un pas sur deux.
 function phases(final){
  if(!final)return {zoom:4,freeze:0,release:2,back:30,slow:26};
  const F=max(ticks(S.zoomIn)+2,ticks(S.freeze));
  return {zoom:max(1,ticks(S.zoomIn)),freeze:F,release:F+12,back:F+27,slow:0};
 }
 // Point de contact : centre du recouvrement entre la zone active de l'attaquant et le corps de la cible.
 function contact(g,e){
  const z=g.ps[1-e.i].showZone,q=g.ps[e.i];
  if(!z)return [e.x,e.y];
  const h={x:q.x,y:q.y+1.1,w:.86,h:2.2};
  return [(max(z.x-z.w/2,h.x-h.w/2)+min(z.x+z.w/2,h.x+h.w/2))/2,(max(z.y-z.h/2,h.y-h.h/2)+min(z.y+z.h/2,h.y+h.h/2))/2];
 }
 // Appelé pour chaque événement du pas de simulation (main.js, fightStep).
 function event(g,e){
  if(seq&&e.i===seq.i&&(e.type==='ko'||scoreKinds.has(e.type))&&seq.confirmed==null){
   // L'explosion de sortie se place au bord du cadre de l'arène, là où le joueur la voit.
   const V=g.map?.view;seq.confirmed=seq.t;seq.exit=V?[clamp(e.x,V.left+1.5,V.right-1.5),clamp(e.y,V.bottom+1.5,V.top-1.5)]:[e.x,e.y];seq.kind=e.type;
   if(S.confirm&&seq.level==='final')sound('finConfirm',seq.id,1,e.type);
   return;
  }
  if(e.type!=='hit'&&e.type!=='finish'||seq||!S.on||g.winner>=0)return;
  // Attaque à plusieurs impacts : seul le dernier impact peut déclencher la séquence.
  if(e.impact&&e.of&&e.impact<e.of)return;
  const forced=armed,pred=S.predict||debug?predictKO(g,e.i,debug,S.horizon):null;
  if(debug)last={pred,at:performance.now(),i:e.i};
  const kos=pred?pred.runs.filter(r=>r.ko):[];
  const final=forced||!!(S.predict&&pred&&kos.length&&pred.share>=S.confidence&&kos.every(r=>r.final));
  const critical=!final&&S.predict&&pred&&pred.share>=.6;
  if(!final&&!critical)return;
  armed=false;
  const q=g.ps[e.i],by=1-e.i,[x,y]=contact(g,e),a=g.ps[by];
  seq={t:0,level:final?'final':'critical',i:e.i,by,id:a.id,x,y,ang:atan2(q.vy,q.vx),speed:hypot(q.vx,q.vy),
   kind:kos[0]?.kind||'ko',share:pred?.share??1,ph:phases(final),trail:[],confirmed:null,
   ax:a.x,ay:a.y+1.1,dx:q.x,dy:q.y+1.1};
  sound(final?'finImpact':'finCritical',seq.id,S.volume,'');
  if(final)duck((seq.ph.release+20)/60,S.duck);
 }
 // Un pas de présentation (60 par seconde). Vrai quand la simulation doit attendre ce pas.
 function step(g){
  if(!seq)return false;
  const P=seq.ph,t=++seq.t,final=seq.level==='final';
  if(final&&t===P.freeze)sound('finRelease',seq.id,cos(seq.ang)<0?-1:1,'');
  const hold=final?t<P.release:t<P.slow&&t%2===1;
  if(hold)drift+=final?S.slow:.5;
  else if(t>=P.release){const q=g.ps[seq.i];if(q&&seq.confirmed==null){seq.trail.push(q.x,q.y+1.1);if(seq.trail.length>2*max(2,S.trail))seq.trail.splice(0,2)}}
  // Sans sortie après la projection, la cible a survécu : le combat reprend normalement.
  if(t>P.back+150||seq.confirmed!=null&&t>seq.confirmed+60)seq=null;
  return hold;
 }
 // Vitesse d'écoulement des effets déjà lancés (fx de main.js) : presque figés pendant le gel.
 const rate=()=>seq&&(seq.level==='final'?seq.t<seq.ph.release:seq.t<seq.ph.slow)?(seq.level==='final'?S.slow:.5):1;
 const live=()=>seq&&screenId!=='replay';
 // Remplacement du décor : 1 pendant le gel, dissipé pendant la libération.
 function veil(){
  if(!live()||seq.level!=='final')return 0;
  const t=seq.t,P=seq.ph;
  return t<P.freeze?min(1,(t+1)/2):t<P.release?1-ease.inOutCubic((t-P.freeze)/(P.release-P.freeze)):0;
 }
 // Lumière de scène : contre-jour coloré et face assombrie, pour que les silhouettes se détachent du fond.
 function hot(){
  if(!live())return 0;
  const t=seq.t,P=seq.ph;
  return seq.level==='final'?(t<P.release?1:max(0,1-(t-P.release)/15)):max(0,.6-t/40);
 }
 // Image d'impact : une ou deux images à deux tons, jamais avec « Flashs réduits ».
 function frame(){
  if(!live()||seq.level!=='final'||!cfg.flash||seq.t>=S.flash)return null;
  return {e:{type:'finish',x:seq.x,y:seq.y,source:koPal(seq.id),age:seq.t},dark:seq.t===1};
 }
 // Caméra d'impact : point focal 60 % contact, 20 % attaquant, 20 % cible, orbite vers le côté de l'éjection.
 function camera(vx,vy,vw){
  if(!live())return null;
  const t=seq.t,P=seq.ph,final=seq.level==='final',side=cos(seq.ang)<0?-1:1,still=!cfg.shake;
  let k;
  if(t<P.zoom)k=ease.outExpo(t/P.zoom);
  else if(t<P.release)k=1;
  else k=1-ease.outQuad(clamp((t-P.release)/(P.back-P.release),0,1));
  if(k<=0)return null;
  const fx=seq.x*.6+seq.ax*.2+seq.dx*.2,fy=seq.y*.6+seq.ay*.2+seq.dy*.2;
  // Les deux silhouettes restent entières : largeur au moins égale à leur écart, plus une marge.
  const need=max(abs(seq.ax-seq.dx)+5,(abs(seq.ay-seq.dy)+3.2)*1.75*16/9);
  let w=final?clamp(vw/S.zoom,need,vw):clamp(vw/1.35,need,vw);
  const push=final&&t>=P.zoom&&t<P.freeze?ease.inOutCubic((t-P.zoom)/max(1,P.freeze-P.zoom)):t>=P.freeze&&final?1:0;
  if(!still)w*=1-.08*push;
  const deg=PI/180,orbit=final&&!still?1:0;
  const yaw=side*S.yaw*deg*k*orbit,roll=-side*(S.roll*deg*k+.4*deg*sin(t*.09)*push)*orbit,tilt=final?7*deg*k*orbit:0;
  // Secousse orientée dans l'axe de l'éjection au moment où le temps repart.
  const s=t>=P.release&&t<P.release+10&&!still?(1-(t-P.release)/10)*.3*S.shake*sin(t*2.6):0;
  return {x:vx+(fx-vx)*k+cos(seq.ang)*s,y:vy+(fy-vy)*k+sin(seq.ang)*s,w:vw+(w-vw)*k,yaw,roll,tilt};
 }
 // Écran : distorsion et halo du filtre, nuls avec « Flashs réduits ».
 function kick(){
  const v=veil(),r=live()&&seq.level==='final'&&seq.t>=seq.ph.freeze&&seq.t<seq.ph.release+6?1:0;
  const k=cfg.flash?max(v*.6,r):0;
  return {chroma:k*S.distort*.45,wobble:k*S.distort*2,glow:k*S.bloom*.45};
 }
 // Lignes de vitesse (effects.js) vers le point d'impact pendant le gel.
 function focus(){
  if(!live())return null;
  const t=seq.t,P=seq.ph,k=seq.level==='final'?(t<P.release?1:0):max(0,.7-t/30);
  return k>0?{x:seq.x,y:seq.y,k,pal:koPal(seq.id)}:null;
 }
 // Calque de debug : trajectoires simulées de la dernière prédiction (rouge : sortie, bleu : survie).
 function overlay(){
  if(!debug)return;
  c.save();c.font='600 20px system-ui';c.fillStyle='#fff';
  c.fillText(`ZOOM DE KO  ${tr(presetName())}  •  ${phase()}${seq?' • '+round(seq.t/.06)+' ms':''}${armed?'  •  ARMÉ':''}`,520,120);
  if(last?.pred){
   for(const r of last.pred.runs){
    c.strokeStyle=r.ko?r.final?'#ff2a3a':'#ffb23a':'#3ac8ff';c.lineWidth=r.ko?3:2;c.beginPath();
    for(let j=0;j<r.path.length;j+=2){const [x,y]=project(r.path[j],r.path[j+1]+1.1);j?c.lineTo(x,y):c.moveTo(x,y)}
    c.stroke();
   }
   const {share,level}=last.pred;c.fillText(`Prédiction : ${level} (${round(share*9)}/9 scénarios)`,520,148);
  }
  c.restore();
 }
 // Éclairs procéduraux : polylignes fracturées par déplacement du point milieu (amplitude divisée par deux à chaque niveau),
 // ramifiées, dessinées en trois couches. Chaque éclair vit 80 à 350 ms puis frappe ailleurs ; « Flashs réduits » les fige.
 const R=i=>{const x=sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
 function fracture(x0,y0,x1,y1,segs,sd,amp){
  let pts=[x0,y0,x1,y1];
  for(let l=0;pts.length/2-1<segs;l++,amp*=.5){
   const out=[];
   for(let i=0;i<pts.length-2;i+=2){
    const ax=pts[i],ay=pts[i+1],bx=pts[i+2],by=pts[i+3],d=hypot(bx-ax,by-ay)||1,o=(R(sd+l*53+i)-.5)*2*amp;
    out.push(ax,ay,(ax+bx)/2-(by-ay)/d*o,(ay+by)/2+(bx-ax)/d*o);
   }
   out.push(pts.at(-2),pts.at(-1));pts=out;
  }
  return pts;
 }
 function lightning(segs,j,t,final){
  const life=5+round(R(j*7+1)*16),flicker=cfg.flash,age=flicker?((t+R(j)*life)%life)/life:.3;
  const sd=j*31+(flicker?Math.floor((t+R(j)*life)/life):0)*7+seq.id*101;
  // De part et d'autre du contact, resserrés autour de l'axe d'éjection.
  const a=seq.ang+(j%2?PI:0)+(R(sd)-.5)*(j<2?.9:2.4),len=(final?7:3.6)*(.5+.6*R(sd+1))*(j%2?.75:1);
  // L'éclair de premier plan part loin du contact : il traverse l'image sans couvrir les corps.
  const x0=seq.x+cos(a)*(j?.5:2.4),y0=seq.y+sin(a)*(j?.5:2.4),n=final?8<<(R(sd+2)*1.7|0):8;
  const pts=fracture(x0,y0,x0+cos(a)*len,y0+sin(a)*len,n,sd,len*.17);
  // Un seul éclair passe devant les combattants, et il reste fin : les silhouettes doivent rester lisibles.
  const w=(final?.11:.075)*S.boltPower*(1-age*.55)*(j?1:.6),z=j?-8.4:1.35;
  segs.push([pts,w,z]);
  for(let b=0,nb=1+(R(sd+3)*3.99|0);b<nb;b++){
   const k=2+(R(sd+4+b)*(pts.length/2-4)|0),bx=pts[k*2],by=pts[k*2+1],ba=a+(R(sd+9+b)>.5?1:-1)*(.45+.5*R(sd+12+b)),bl=len*(.22+.3*R(sd+15+b));
   segs.push([fracture(bx,by,bx+cos(ba)*bl,by+sin(ba)*bl,4,sd+20+b,bl*.22),w*.6,z]);
  }
 }
 // Couches de la séquence dans le maillage d'effets (vfx.draw) : fond, éclairs, arc d'impact, onde de choc, traînée, sortie.
 function draw(quad,M,sparks){
  if(!live())return;
  const t=seq.t,P=seq.ph,final=seq.level==='final',pal=koPal(seq.id),ang=seq.ang,v=veil(),dense=S.particles;
  if(final&&v>0)quad(M.KOBURST,seq.x,seq.y,-9,90,90,pal,t/60,{rot:ang,seed:seq.id+1,alpha:S.burst,extra:v});
  const bolts=final?(t<P.release+8?S.bolts:0):(t<20?min(3,S.bolts):0);
  if(bolts&&S.boltPower>0){
   const segs=[];for(let j=0;j<bolts;j++)lightning(segs,j,t,final);
   for(const [layer,k] of [[0,2.6],[1,1.4],[2,.45]])for(const [pts,w,z] of segs){
    const n=pts.length/2-1;
    for(let i=0;i<n;i++){
     const ax=pts[i*2],ay=pts[i*2+1],bx=pts[i*2+2],by=pts[i*2+3],d=hypot(bx-ax,by-ay),ww=w*k*(1-.65*i/n);
     quad(M.SEG,(ax+bx)/2,(ay+by)/2,z,d+ww,ww,pal,0,{rot:atan2(by-ay,bx-ax),extra:layer});
    }
   }
  }
  if(final){
   // Arc blanc figé au contact, puis anneaux de compression de l'air à la libération.
   // Derrière les corps (z négatif) : les silhouettes restent entières devant l'impact.
   if(t<P.release)quad(M.SLASH,seq.x,seq.y,-1.5,2.8,2.8,pal,.22+.12*min(1,t/P.freeze),{rot:ang,seed:3});
   if(t<P.freeze)quad(M.GLOW,seq.x,seq.y,-1.6,3.2,3.2,pal,0,{alpha:.45+.1*sin(t*.5)});
   if(t<P.release)quad(M.BURST,seq.x,seq.y,1.6,1.7,1.7,pal,.16+.02*sin(t*.7),{seed:7});
   const q=(t-P.freeze)/16;
   if(q>=0&&q<1){for(let i=0;i<3;i++)quad(M.RING,seq.x,seq.y,-1.6,3+i*2.4,3+i*2.4,pal,min(1,q*(1+i*.4)),{seed:i});quad(M.BURST,seq.x,seq.y,1.65,2.4,2.4,pal,q,{seed:9})}
   if(q>=0&&q<1.2)sparks(seq.x,seq.y,round(14*dense),min(1,q),5.5,pal,seq.id*7,1.3,ang);
  }
  // Traînée lumineuse sur la vraie trajectoire de la cible, épaisse quand elle va vite.
  const tr=seq.trail;
  if(choc.moderne)choc.comete(tr,(final?1.5:.9)*min(1,seq.speed*1.6+.25),seq.id,pal);
  else for(let i=2;i<tr.length;i+=2){
   const ax=tr[i-2],ay=tr[i-1],bx=tr[i],by=tr[i+1],d=hypot(bx-ax,by-ay),k=i/tr.length;
   if(d>.02)quad(M.STREAK,(ax+bx)/2,(ay+by)/2,-.4,d*1.6+.3,(final?.75:.45)*k*min(1.4,seq.speed*2.2+.3),pal,.25*(1-k),{rot:atan2(by-ay,bx-ax),seed:i});
  }
  // Confirmation : explosion de sortie et onde de choc à la limite du terrain.
  if(seq.confirmed!=null&&S.confirm&&final&&seq.exit){
   const q=(t-seq.confirmed)/40,[x,y]=seq.exit;
   if(q<1){quad(M.BURST,x,y,1.2,9,9,pal,q,{seed:4});for(let i=0;i<2;i++)quad(M.RING,x,y,1.3,10+i*6,10+i*6,pal,min(1,q*(1.4-i*.3)),{seed:i+2});sparks(x,y,round(18*dense),q,8,pal,11,2)}
  }
 }
 const reset=()=>{seq=null;drift=0};
 return {S,FIELDS,PRESETS,said:()=>S.confirm&&seq?.level==='final'&&seq.confirmed!=null,set,presetName,event,step,rate,veil,hot,frame,camera,kick,focus,overlay,reset,phase,draw,
  arm(){armed=true},get armed(){return armed},get drift(){return drift},get seq(){return live()?seq:null},set debug(v){debug=v}};
})();
// Palette de l'explosion par athlète (vfx.js, après les palettes d'éléments).
const koPal=id=>id===9?9:11+id;
// Panneau de réglages en direct (#ko) : préréglages, curseurs, déclenchement forcé du prochain coup.
function koPanel(){
 ko.debug=true;
 const panel=document.createElement('aside');panel.setAttribute('aria-label','Réglages du zoom de KO');
 panel.style.cssText='position:fixed;top:0;right:0;width:330px;height:100vh;overflow:auto;background:#151520f2;color:#f6ead2;font:13px system-ui;padding:10px 12px;z-index:9;box-sizing:border-box';
 for(const t of ['keydown','keyup'])panel.addEventListener(t,e=>e.stopPropagation());
 document.body.append(panel);
 function render(){
  panel.innerHTML='<b style="font-size:15px">Zoom de KO</b><div style="margin:6px 0">'+[...ko.PRESETS.map(p=>tr(p[0])),'CUSTOM'].map((n,i)=>
   `<button data-p="${i}" style="margin:2px;${ko.S.preset===i?'background:#ffb56a':''}" ${i===ko.PRESETS.length?'disabled':''}>${n}</button>`).join('')+'</div>'
   +'<button data-k="arm" style="width:100%;padding:6px;margin:4px 0">Forcer la séquence au prochain coup</button>'
   +'<button data-k="train" style="width:100%;padding:6px;margin:0 0 8px">Entraînement : mannequin à 160 %</button>';
  for(const [k,label,lo,hi,step] of ko.FIELDS){
   const row=document.createElement('label');row.style.cssText='display:block;margin:3px 0';
   const show=v=>step>=1?String(v):(+v).toFixed(2);
   row.innerHTML=`${label} <span style="float:right">${show(ko.S[k])}</span><input type="range" min="${lo}" max="${hi}" step="${step}" value="${ko.S[k]}" style="width:100%">`;
   row.querySelector('input').oninput=e=>{const v=clamp(+e.target.value,lo,hi);ko.set(k,v);row.querySelector('span').textContent=show(v);panel.querySelectorAll('[data-p]').forEach(b=>b.style.background='')};
   panel.append(row);
  }
  panel.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{ko.set('preset',+b.dataset.p);render()});
  panel.querySelector('[data-k=arm]').onclick=()=>ko.arm();
  panel.querySelector('[data-k=train]').onclick=()=>{mode=2;startGame();Object.assign(game.ps[1],{hp:160,x:game.ps[0].x+1.15})};
 }
 render();
}
if(location.hash==='#ko')addEventListener('load',()=>koPanel());
