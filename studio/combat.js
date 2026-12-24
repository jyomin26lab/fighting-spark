'use strict';
// SPARK STUDIO, modes ATTACK et VFX : propriétés du coup, zones dessinées dans la vue, effets et sons posés sur la timeline.
(S=>{
 const M=sparkMods,C=sparkClips,V=C.V,{min,max,round,abs,PI,sin,cos,hypot,atan2}=Math,D=PI/180,clamp=S.clamp,{el,btn,section,slider,check,choice,input}=S;
 const im={unit:'im.'};
 // Relie l'animation à une commande du jeu : elle en prend le type et les réglages.
 S.assign=slot=>{const d=S.doc;if(slot===d.slot)return;d.slot=slot||null;if(slot&&M.isAttack(d.char,slot)){const n=d.dur;d.attack={...M.attackOf(d.char,slot)};d.loop=false;const A=d.attack;d.dur=A.prep+A.active+A.recovery;const k=d.dur/n;for(const t in d.tracks){const at=new Map();for(const o of d.tracks[t])at.set(round(o.f*k),{...o,f:round(o.f*k)});d.tracks[t]=[...at.values()].sort((a,b)=>a.f-b.f)}}else d.attack=null;S.seek(min(S.frame,d.dur));S.commit('Commande choisie')};
 const slotList=attacks=>M.slotsOf(S.doc.char).filter(([k])=>!attacks||M.isAttack(S.doc.char,k)).map(([k,n])=>[k,n]);
 S.slotList=slotList;
 // Cadran de l'angle d'éjection : on tire la flèche.
 function dial(A){
  const s=132,cv=el('canvas',{width:s*2,height:s*2,style:`width:${s}px;height:${s}px;touch-action:none;cursor:grab`,'aria-label':'Direction du recul'}),g=cv.getContext('2d');g.scale(2,2);let held=false;
  const paint=()=>{g.clearRect(0,0,s,s);g.strokeStyle='#3a3d46';g.lineWidth=2;g.beginPath();g.arc(s/2,s/2,48,0,7);g.moveTo(10,s/2);g.lineTo(s-10,s/2);g.moveTo(s/2,10);g.lineTo(s/2,s-10);g.stroke();const a=A.angle*D,x=s/2+48*cos(a),y=s/2-48*sin(a);g.strokeStyle=g.fillStyle='#ff6a1a';g.lineWidth=5;g.beginPath();g.moveTo(s/2,s/2);g.lineTo(x,y);g.stroke();g.beginPath();g.arc(x,y,9,0,7);g.fill();g.fillStyle='#f2ead9';g.font='700 13px system-ui';g.textAlign='center';g.fillText(round(A.angle)+'°',s/2,s-4)};
  const move=e=>{const r=cv.getBoundingClientRect();A.angle=round(atan2(s/2-(e.clientY-r.top),e.clientX-r.left-s/2)/D/(e.ctrlKey?15:1))*(e.ctrlKey?15:1);paint()};
  cv.onpointerdown=e=>{held=true;cv.setPointerCapture(e.pointerId);move(e)};cv.onpointermove=e=>{if(held)move(e)};cv.onpointerup=()=>{held=false;S.commit('Direction du recul')};paint();return el('div.center',{},cv);
 }
 S.addBox=kind=>{const d=S.doc,A=d.attack,f=round(S.frame),sel=S.sel&&M.joints[S.sel]?S.sel:null,a=sel||'armR.e',box={kind,shape:'sphere',a:kind==='safe'&&!sel?'body':a,b:a,x:0,y:0,r:kind==='hit'?.32:.25,len:.6,ang:0,from:kind==='hit'?A.prep:f,to:kind==='hit'?A.prep+A.active-1:min(d.dur,f+8),name:''};d.boxes.push(box);S.pickItem('box',d.boxes.length-1);if(f<box.from||f>box.to)S.seek(box.from);S.commit('Zone ajoutée')};
 S.pages.attack=()=>{
  const d=S.doc,A=d.attack;
  const link=section('Commande',choice('Dans le jeu',[['','Aucune (animation libre)'],...slotList()],()=>d.slot||'',v=>S.assign(v)),input('Nom de l’animation',()=>d.name,v=>d.name=v));
  if(!A)return [link,el('div.empty',{},icon0('bolt'),el('p',{},'Cette animation n’est pas une attaque.'),el('p.hint',{},'Choisis une commande d’attaque ci-dessus pour lui donner des dégâts et des zones.'))];
  const n=(name,k,lo,hi,step,o)=>slider(name,()=>A[k],v=>A[k]=v,lo,hi,step,o),phase=(name,k,lo)=>slider(name,()=>A[k],v=>S.setPhase(k,v),lo,120,1,im),heavy=d.slot.startsWith('heavy'),air=M.airborne(d.char,d.slot),shot=!['strike'].includes(A.kind);
  const zone=(kind,text,ic)=>btn(ic,text,()=>S.addBox(kind),{cls:'z-'+kind});
  return [link,section('Zones',el('div.grid3',{},zone('hit','Frappe','plus'),zone('hurt','Vulnérable','plus'),zone('safe','Intouchable','plus')),el('p.hint',{},d.boxes.some(b=>b.kind==='hit')?'Tire une zone dans la vue pour la déplacer, son bord pour la grossir.':'Sans zone de frappe, le coup garde celles d’origine, posées sur le membre qui frappe.')),
   section('Durées',phase('Préparation','prep',0),phase('Actif','active',1),phase('Récupération','recovery',0),el('p.hint',{},'Total : '+d.dur+' images, '+(d.dur/60).toFixed(2).replace('.',',')+' s')),
   section('Puissance',n('Dégâts','damage',0,60,1),dial(A),slider('Recul de base',()=>A.base*100,v=>A.base=v/100,0,80,.5),slider('Recul ajouté par les dégâts',()=>A.growth*1000,v=>A.growth=v/1000,0,15,.1,{tip:'Plus la cible est blessée, plus elle part loin'}),n('Étourdissement','stun',0,3,.05,{unit:'×'}),n('Arrêt sur impact ajouté','gel',-10,30,1,im),n('Dégâts au bouclier','shield',0,4,.05,{unit:'×'}),n('Priorité','prio',-9,9,1,{tip:'Quand deux coups se croisent, le plus haut gagne'}),
    shot?el('p.hint',{},'Ce coup lance ou saisit : son projectile ou sa projection garde ses propres dégâts.'):null),
   section('Coups répétés',slider('Nombre d’impacts',()=>A.hits?.n??1,v=>A.hits={n:round(v),gap:A.hits?.gap??4},1,8,1),(A.hits?.n??1)>1?slider('Images entre deux impacts',()=>A.hits.gap,v=>A.hits.gap=round(v),1,20,1,im):null),
   heavy?section('Charge',n('Charge complète','chargeMax',10,180,1,im),n('Force gagnée par la charge','chargeK',0,3,.05,{unit:'×'})):null,
   section('Mouvement',check('Élan pendant le coup',()=>A.push!=null,v=>A.push=v?.1:null),A.push!=null?slider('Vitesse de l’élan',()=>A.push*60,v=>A.push=v/60,-20,20,.2,{unit:'m/s'}):null,slider('Impulsion vers le haut',()=>A.lift*100,v=>A.lift=v/100,0,70,1),air?[check('Récupération à l’atterrissage choisie',()=>A.land!=null,v=>A.land=v?10:null),A.land!=null?n('Récupération à l’atterrissage','land',0,40,1,im):null]:null),
   section('Enchaînements',btn('plus','Autoriser une autre action',()=>{A.cancel.push({from:min(d.dur,A.prep+A.active),to:d.dur,hit:false});S.pickItem('cancel',A.cancel.length-1);S.commit('Enchaînement ajouté')},{cls:'wide'})),
   el('div.row',{},btn('reset','Réglages d’origine',()=>{const was=S.source(d.char,d.slot).attack;for(const k of ['prep','active','recovery'])S.setPhase(k,was[k]);d.attack=was;d.boxes=[];S.commit('Réglages d’origine')},{cls:'wide'}))];
 };
 const icon0=n=>S.icon(n,30);
 // ── VFX.
 const jointOf=()=>{const s=S.sel;return !s||s==='body'?'body':M.joints[s]?s:s==='ball'||s==='club'?'tool':s==='torso'||s.startsWith('leg')?'hips':'body'};
 S.addFx=type=>{const d=S.doc,A=d.attack,t=M.fxTypes[type],joint=S.sel?jointOf():type==='trainee'?(d.boxes.find(b=>b.kind==='hit')?.a||'armR.e').replace('.k','.e'):'armR.e',f=round(S.frame),start=type==='trainee'&&A&&f===0?max(0,A.prep-3):f;d.fx.push({type,f:start,life:type==='trainee'&&A?A.active+8:t[2],joint,x:0,y:0,size:type==='trainee'?.6:['fissure','tourbillon'].includes(type)?3:1.6,alpha:1,pal:d.char,rot:0,speed:1,follow:type==='trainee'||type==='aura',back:false,when:'always'});S.pickItem('fx',d.fx.length-1);if(f<start||f>=start+t[2])S.seek(start);S.commit('Effet ajouté')};
 S.addSound=name=>{const f=round(S.frame);S.doc.sounds.push({name,f,vol:.8,rate:1,when:'always'});S.pickItem('sound',S.doc.sounds.length-1);S.commit('Son ajouté')};
 let search='';
 S.pages.vfx=()=>{
  const d=S.doc,names=[...S.sounds.keys(),...Object.keys(samples)].filter(n=>n.toLowerCase().includes(search.toLowerCase()));
  return [section('Ajouter un effet',el('p.hint',{},'Sur : '+(S.names[jointOf()==='tool'?'tool':S.sel]||(S.sel?'Corps':'Main droite'))+' · à l’image '+round(S.frame)+'. Clique une partie du corps pour changer.'),el('div.grid2',{},Object.entries(M.fxTypes).map(([k,[n]])=>btn('bolt',n,()=>S.addFx(k))))),
   section('Ajouter un son',el('div.row',{},el('input.grow',{type:'search',placeholder:'Chercher un son',value:search,'aria-label':'Chercher un son',oninput:e=>{search=e.target.value;S.dirty('right')}}),btn('plus','Importer',()=>S.importSound(),{tip:'Un fichier audio de ton ordinateur'})),el('div.sounds',{},names.slice(0,80).map(n=>el('div.row',{},btn('play','',()=>{audioOn();M.cue({type:'son',name:n,vol:.8,rate:1},0)},{tip:'Écouter '+n}),el('span.grow',{},n.replace(/^perso:/,'★ ')),btn('plus','',()=>S.addSound(n),{tip:'Placer '+n+' ici'}))))),
   section('Sensations',el('div.grid2',{},btn('target','Secousse',()=>{d.events.push({type:'secousse',f:round(S.frame),k:.4,when:'hit'});S.pickItem('event',d.events.length-1);S.commit('Secousse ajoutée')}),btn('move','Vibration',()=>{d.events.push({type:'vibration',f:round(S.frame),k:.5,when:'hit'});S.pickItem('event',d.events.length-1);S.commit('Vibration ajoutée')})),d.attack?check('Masquer les effets d’origine du coup',()=>d.attack.quiet,v=>d.attack.quiet=v):null,el('p.hint',{},'L’arrêt sur impact se règle dans ATTACK et se voit dans TEST.'))];
 };
 // ── Zones et effets dans la vue.
 const rgb={hit:'255,70,70',hurt:'70,214,106',safe:'245,242,232'};let spots=[];
 const now=b=>S.frame>=b.from&&S.frame<=b.to+.999;
 S.overlay=(g,P)=>{
  spots=[];if(S.mode==='model')return;S.drawRefBox?.(g);
  if(S.mode==='attack'||S.view.boxes){
   const s=S.jointArray(),[mx,my]=S.pose.move;
   S.doc.boxes.forEach((b,i)=>{
    const on=S.item?.[0]==='box'&&S.item[1]===i,live=now(b);if(!live&&!on||S.play.on&&!live)return;
    const v=b.a==='body'&&b.kind==='safe'?{x1:mx+S.pose.hips[0]*S.height(),y1:my+.35,x2:mx+S.pose.hips[0]*S.height(),y2:my+1.6*S.height(),r:.5}:M.volumeOf(b,s,mx,my,1);if(!v)return;
    const A=S.project(V(v.x1,v.y1)),B=S.project(V(v.x2,v.y2)),R=S.project(V(v.x1,v.y1).addScaledVector(S.rightDir(),v.r)),r=max(4,hypot(R[0]-A[0],R[1]-A[1])),a=atan2(B[1]-A[1],B[0]-A[0]);
    g.beginPath();g.arc(A[0],A[1],r,a+PI/2,a-PI/2);g.arc(B[0],B[1],r,a-PI/2,a+PI/2);g.closePath();g.fillStyle=`rgba(${rgb[b.kind]},${live?.34:.12})`;g.fill();g.lineWidth=on?3:2;g.setLineDash(live?[]:[5,5]);g.strokeStyle=on?'#fff':`rgb(${rgb[b.kind]})`;g.stroke();g.setLineDash([]);
    if(b.kind!=='safe'){spots.push({i,b,A,B,r});if(on&&!S.play.on){S.dot((A[0]+B[0])/2,(A[1]+B[1])/2-r,6,'#fff','#121316');if(b.shape==='capsule')S.dot(B[0],B[1],6,'#ffd23f','#121316')}}
   });
  }
  if(S.mode==='vfx'&&!S.play.on)S.doc.fx.forEach((e,i)=>{const on=S.item?.[0]==='fx'&&S.item[1]===i;if(!on&&(S.frame<e.f||S.frame>e.f+e.life/e.speed))return;const p=fxAt(e,P),[x,y]=S.project(p);spots.push({fx:i,e,A:[x,y],B:[x,y],r:14});S.dot(x,y,on?9:6,on?'#ff6a1a':vfx.palettes[e.pal===9?24:e.pal][1],'#fff')});
 };
 const fxAt=(e,P)=>{const v=e.joint==='body'?V(0,1,0):P[e.joint==='tool'?(P.club?'club':'ball'):e.joint]||P.hips;return S.toWorld(v).add(V(e.x,e.y,0))};
 const gap=(o,x,y)=>{const [a,b]=o.A,[c,d]=o.B,u=c-a,v=d-b,t=clamp(((x-a)*u+(y-b)*v)/(u*u+v*v||1),0,1);return hypot(x-a-u*t,y-b-v*t)};
 S.over=(x,y)=>spots.some(o=>gap(o,x,y)<=o.r);
 S.press=(x,y)=>{
  if(S.mode==='anim')return null;const ref=S.pressRef?.(x,y);if(ref)return ref;
  const cur=S.item&&spots.find(o=>o.fx!=null?S.item[0]==='fx'&&S.item[1]===o.fx:S.item[0]==='box'&&S.item[1]===o.i);
  const edit=(o,label,move)=>{const was=JSON.stringify(S.doc);return {move,end:()=>S.commit(label),cancel:()=>{S.doc=JSON.parse(was)}}};
  if(cur?.b){const o=cur,mx=(o.A[0]+o.B[0])/2,my=(o.A[1]+o.B[1])/2,b=o.b;
   if(hypot(x-mx,y-my+o.r)<11){const r0=b.r,k=r0/o.r;return edit(o,'Taille de la zone',(X,Y)=>{b.r=clamp(+(max(4,my-Y)*k).toFixed(3),.03,4)})}
   if(b.shape==='capsule'&&hypot(x-o.B[0],y-o.B[1])<11){const c=S.combatHit(mx,my);return edit(o,'Forme de la zone',(X,Y,e)=>{const p=S.combatHit(X,Y);if(!p||!c)return;b.len=+min(8,2*hypot(p.x-c.x,p.y-c.y)).toFixed(3);b.ang=round(atan2(p.y-c.y,p.x-c.x)/D/(e.ctrlKey?15:1))*(e.ctrlKey?15:1)})}}
  const hit=(cur&&gap(cur,x,y)<=cur.r?cur:null)||[...spots].filter(o=>gap(o,x,y)<=o.r).sort((a,b)=>a.r-b.r)[0];if(!hit)return null;
  const o=hit.b||hit.e,x0=o.x,y0=o.y,from=S.combatHit(x,y);S.pickItem(hit.fx!=null?'fx':'box',hit.fx??hit.i);
  return edit(o,hit.fx!=null?'Effet déplacé':'Zone déplacée',(X,Y)=>{const p=S.combatHit(X,Y);if(p&&from){o.x=+clamp(x0+p.x-from.x,-6,6).toFixed(3);o.y=+clamp(y0+p.y-from.y,-6,6).toFixed(3)}});
 };
})(Studio);
