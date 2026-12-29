'use strict';
// SPARK STUDIO, partie jeu : remplace les animations, les données d'attaque, les zones, les effets et les sons par ceux du studio.
// Les valeurs d'origine sont mises de côté avant toute modification et reviennent à l'identique (off). Sans création, tout reste neutre.
window.sparkMods=(()=>{
 const {max,min,round,sin,cos,PI,hypot}=Math,D=PI/180,has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
 let active=[],originals=[];const byId=new Map(),motions=new WeakMap();
 // Distance d'une foulée complète de chaque athlète (locomotion.js) : la course avance avec le terrain parcouru, jamais avec le temps.
 const cycles=locomotion.COMBAT;
 const slotKey=(char,slot)=>char+'/'+slot;
 // ── Postures sans attaque : comment elles avancent dans le jeu, et comment les relever (state : ce que le moteur fournit à l'image f sur n).
 const once=o=>({...o,loop:false}),postures={
  idle:{name:'studio.idle',cat:'studio.idle',dur:id=>[80,80,80,108,65,80,80,80,80][id]??80,loop:true},
  guard:{name:'studio.shield',cat:'studio.shield',dur:id=>gardes.DUREE[id],loop:true,state:f=>({guard:true,garde:f})},
  crouch:{name:'studio.crouch',cat:'studio.guard',dur:()=>60,loop:true},
  run:{name:'studio.run',cat:'studio.run',dur:()=>30,loop:true,state:(f,n,id)=>({vx:.2,x:f/n*cycles[id],travelled:f/n*cycles[id]})},
  jump:once({name:'studio.jump_rising',cat:'studio.jump',dur:()=>18,state:(f,n)=>({ground:false,vy:.43*(1-f/n)})}),
  double:once({name:'studio.double_jump',cat:'studio.jump',dur:id=>doubleJump[id],state:()=>({ground:false})}),
  fall:once({name:'studio.fall',cat:'studio.fall',dur:()=>18,state:(f,n)=>({ground:false,vy:-.5*f/n})}),
  land:once({name:'studio.landing',cat:'studio.landing',dur:()=>12,state:(f,n)=>({anim:'idle',land:n-f,landMax:n,fell:.4})}),
  hurt:once({name:'studio.hit_launched',cat:'studio.hit_reactions',dur:()=>20,state:(f,n)=>({ground:false,stun:n-f+1,vx:-.2,vy:.1})}),
  flinch:once({name:'studio.hit_grounded',cat:'studio.hit_reactions',dur:()=>14,state:(f,n)=>({stun:n-f+1,reactMax:n})}),
  stagger:once({name:'studio.staggered',cat:'studio.hit_reactions',dur:()=>20,state:(f,n)=>({stun:n-f+1,reactMax:n})}),
  held:once({name:'studio.grabbed',cat:'studio.hit_reactions',dur:()=>20,state:(f,n)=>({ground:false,held:true,heldPhase:f/n})}),
  tumble:{name:'studio.tumble',cat:'studio.hit_reactions',dur:()=>30,loop:true,state:(f,n)=>({ground:false,spin:f/n*2*PI})},
  supine:{name:'studio.down_on_back',cat:'studio.knockdown',dur:()=>30,loop:true,state:()=>({anim:'lying',down:{side:'supine',t:60,from:0}})},
  prone:{name:'studio.down_on_stomach',cat:'studio.knockdown',dur:()=>30,loop:true,state:()=>({anim:'lying',down:{side:'prone',t:60,from:0}})},
  ledge:{name:'studio.ledge_hang',cat:'studio.jump',dur:()=>60,loop:true,state:()=>({ground:false})},
  throw:once({name:'studio.throw',cat:'studio.throws',dur:()=>36}),
  win:{name:'studio.victory',cat:'studio.victories',dur:()=>90,loop:true},poster:{name:'studio.poster_pose',cat:'studio.victories',dur:()=>60,loop:true}
 };
 const attackCats=[[/^(jab|side|up|down)/,'studio.normal_attacks'],[/^dash$/,'studio.dash'],[/^air/,'studio.aerial_attacks'],[/^heavy/,'studio.smash_attacks'],[/^(special|follow)/,'studio.special_moves'],[/^ult$/,'studio.ultimates'],[/^grab/,'studio.throws'],[/^dodge/,'studio.dodge'],[/^(rise|getup|tech)/,'studio.get_ups']];
 const slotNames={jab:'studio.neutral_1',jab2:'studio.neutral_2',jab3:'studio.neutral_3',side:'studio.tilt_side',up:'studio.tilt_up',down:'studio.tilt_down',dash:'studio.dash_attack',air:'studio.neutral_air',airF:'studio.forward_air',airB:'studio.back_air',airU:'studio.up_air',airD:'studio.down_air',
  heavy:'studio.forward_smash',heavyU:'studio.up_smash',heavyD:'studio.down_smash',special:'studio.neutral_special',specialF:'studio.side_special',specialU:'studio.up_special',specialD:'studio.down_special',follow:'studio.special_follow_up',ult:'studio.ultimate',grab:'studio.grab',dodge:'studio.dodge',
  rise:'studio.get_up',riseroll:'studio.get_up_roll',getup:'studio.get_up_attack',tech:'studio.tech',techroll:'studio.tech_roll'};
 const isAttack=(id,slot)=>!postures[slot]&&!!(books[id]?.[slot]&&moveFrames[id]?.[slot])&&!['ball','bolt','well'].includes(slot);
 // Tout ce que le jeu sait jouer pour un athlète : [clé, nom, catégorie].
 function slotsOf(id){
  return [...Object.entries(postures).map(([k,o])=>[k,o.name,o.cat]),
   ...Object.keys(moveFrames[id]).filter(k=>isAttack(id,k)).map(k=>[k,tr(slotNames[k]||k)+' · '+tr(books[id][k].name),attackCats.find(([r])=>r.test(k))?.[1]||'studio.special_moves'])];
 }
 const airborne=(id,k)=>k.startsWith('air')||k==='specialU'||k==='ult'&&id===0;
 // Ce que le moteur donnerait à dessiner à l'image f d'une posture ou d'une attaque.
 function stateAt(id,slot,f,dur,extra={}){
  const base={...player(id,0),x:0,y:0,face:1},P=postures[slot];
  if(slot==='throw'){const half=dur/2,m=books[id].throw;return f<half?{...base,anim:'throw',phase:f/half,gesture:f/half,contact:sin(PI*f/half),hold:{key:'grab',m,n:f,dir:0,x:0,y:0}}:
   {...base,anim:'throw',act:{key:'throw',m,t:round((f-half)/half*m.recovery),x:0,y:0,releaseKey:'grab',releaseDirection:1},phase:(f-half)/half,gesture:(f-half)/half,contact:0}}
  if(P)return {...base,anim:slot,phase:f/dur,gesture:f/dur,...P.state?.(f,dur,id),...extra};
  const m=books[id][slot],act={key:slot,m,t:f,charge:0,held:0,loadAt:slot.startsWith('heavy')?round(m.prep*feel.chargeAt):0,x:1.5,y:0,dir:1,side:'supine'},p={...base,anim:slot,ground:!airborne(id,slot),act,...extra};
  const n=Duel.prototype.shown(act);
  return {...p,phase:n/(m.prep+m.active+m.recovery),gesture:Duel.prototype.gesture(p,n),contact:clamp(min((f-m.prep+5)/5,(m.prep+m.active+8-f)/8),0,1)};
 }
 const durationOf=(id,slot)=>{const P=postures[slot],m=books[id][slot];return P?P.dur(id):m.prep+m.active+m.recovery};
 // ── Choix de l'animation pendant le jeu.
 const lookup=(id,slot)=>byId.get(id)?.[slot];
 const looped=(f,n)=>((f%n)+n)%n;
 // start : instant où la posture a commencé. clipAt : image imposée (relevé des collisions).
 function pick(id,p,t,start=t){
  const mine=byId.get(id);if(!mine||p.play||p.reborn)return null;
  const a=p.anim||'idle',slot=a==='lying'?p.down?.side:a==='idle'&&p.land>0&&p.ground&&mine.land?'land':a,anim=mine[slot];
  if(!anim)return null;
  const n=anim.dur,still=p.clipAt,once=min(n,still??(t-start)*60);
  if(!postures[slot])return {anim,f:p.act?.charging?p.act.loadAt||p.act.m.prep:clamp(p.gesture||0,0,1)*n};
  if(slot==='throw')return {anim,f:clamp(p.phase||0,0,1)*n/2+(p.hold?0:n/2)};
  if(slot==='run')return {anim,f:looped(p.x==null?t*60:(p.travelled||0)/cycles[id]*n,n)};
  if(slot==='jump')return {anim,f:clamp(1-(p.vy||0)/.43,0,1)*n};
  if(slot==='double')return {anim,f:clamp(p.phase||0,0,1)*n};
  if(slot==='fall')return {anim,f:clamp(-(p.vy||0)/.5,0,1)*n};
  if(slot==='land')return {anim,f:clamp(1-p.land/(p.landMax||7),0,1)*n};
  if(slot==='tumble')return {anim,f:looped((p.spin||0)/(2*PI)*n,n)};
  if(slot==='held')return {anim,f:clamp(p.heldPhase||0,0,1)*n};
  return {anim,f:anim.loop?looped(still??t*60,n):once};
 }
 // ── Zones. Les articulations sont celles du relevé des collisions : le plan de jeu X/Y, comme tout le moteur.
 const joints={head:[HEAD,'studio.head'],hips:[PELVIS,'studio.hips'],'armL.s':[SHOULDER,'studio.l_shoulder'],'armR.s':[SHOULDER+1,'studio.r_shoulder'],'armL.k':[ELBOW,'studio.l_elbow'],'armR.k':[ELBOW+1,'studio.r_elbow'],'armL.e':[HAND,'studio.l_hand'],'armR.e':[HAND+1,'studio.r_hand'],
  'legL.k':[KNEE,'studio.l_knee'],'legR.k':[KNEE+1,'studio.r_knee'],'legL.e':[TOE,'studio.l_foot'],'legR.e':[TOE+1,'studio.r_foot'],tool:[TOOL,'studio.ball_club'],body:[-1,'studio.body_fixed']};
 const NOWHERE=-20,near=(b,f)=>f>=b.from&&f<=b.to;
 // Une zone à une image : une capsule du moteur. sphere : un point ; capsule : une longueur et un angle ; segment : d'une articulation à une autre.
 function volumeOf(b,s,x,y,face){
  const of=k=>{const i=joints[k]?.[0];if(i==null||i<0)return [x,y+1];return s[2*i]<NOWHERE?null:[x+face*s[2*i],y+s[2*i+1]]},A=of(b.a);if(!A)return null;
  const ox=face*b.x,oy=b.y;let p=[A[0]+ox,A[1]+oy],q=p;
  if(b.shape==='segment'){const B=of(b.b);if(!B)return null;q=[B[0]+ox,B[1]+oy]}
  else if(b.shape==='capsule'){const l=b.len/2,c=face*cos(b.ang*D)*l,n=sin(b.ang*D)*l;q=[p[0]+c,p[1]+n];p=[p[0]-c,p[1]-n]}
  return {x1:p[0],y1:p[1],x2:q[0],y2:q[1],r:b.r,tag:'coeur',box:b};
 }
 const frameAt=(p,f)=>f*(p.act.m.prep+p.act.m.active+p.act.m.recovery);
 function hit(p,f,x,y){const s=skeletonAt(p.id,p.act.key,f),t=round(frameAt(p,f));return p.act.m.boxes.filter(b=>near(b,t)).map(b=>volumeOf(b,s,x,y,p.face)).filter(Boolean)}
 // Corps vulnérable : zones ajoutées, et parties rendues intouchables le temps voulu (body : tout le corps).
 const limbTags={head:['tête'],hips:['bassin','ventre'],'armL.e':['bras','avant-bras'],'armR.e':['bras','avant-bras'],'legL.e':['cuisse','jambe','pied'],'legR.e':['cuisse','jambe','pied']};
 function hurt(p,list){
  const l=p.act?.m.hurt;if(!l)return list;
  const f=gestureOf(p),t=round(frameAt(p,f)),now=l.filter(b=>near(b,t));if(!now.length)return list;
  let out=list;
  for(const b of now)if(b.kind==='safe'){if(b.a==='body')return [];const tags=limbTags[b.a.replace(/\.[sk]$/,'.e')]||[],side=b.a.includes('R.')?1:0;out=out.filter(v=>!(tags.includes(v.tag)&&(v.side==null||v.side===side)))}
  const s=skeletonAt(p.id,p.act.key,f);
  return [...out,...now.filter(b=>b.kind==='hurt').map(b=>{const v=volumeOf(b,s,p.x,p.y,p.face);if(v)v.tag='buste';return v}).filter(Boolean)];
 }
 // Rectangle qui contient toutes les zones de frappe : l'ordinateur s'en sert pour juger sa distance, le mode ORIGINAL pour toucher.
 function zoneOf(anim,id,list){
  const h=morphology.get(id).height;let l=9,r=-9,b=9,t=-9;
  for(const z of list)for(let f=z.from;f<=z.to;f++){
   const P=sparkClips.points(sparkClips.sample(anim,f),anim.dims),s=new Float32Array(POINTS*2).fill(-99);
   for(const k in joints){const i=joints[k][0],v=P[k==='tool'?(P.club?'club':'ball'):k];if(i>=0&&v){s[2*i]=v.x*h;s[2*i+1]=v.y*h}}
   const v=volumeOf(z,s,0,0,1);if(!v)continue;l=min(l,v.x1-v.r,v.x2-v.r);r=max(r,v.x1+v.r,v.x2+v.r);b=min(b,v.y1-v.r,v.y2-v.r);t=max(t,v.y1+v.r,v.y2+v.r);
  }
  return r>l?{x:(l+r)/2,y:(b+t)/2,w:r-l,h:t-b}:null;
 }
 // ── Données d'attaque. Mêmes noms et mêmes unités que move() (moves.js), plus quelques réglages neutres par défaut (duel.js).
 const attackOf=(id,slot)=>{const m=books[id][slot];return {name:m.name,kind:m.kind,prep:m.prep,active:m.active,recovery:m.recovery,damage:m.damage,angle:m.angle,base:m.base,growth:m.growth,stun:m.stun??1,gel:m.gel??0,shield:m.shield??1,prio:m.prio??0,
  chargeMax:m.chargeMax??60,chargeK:m.chargeK??1,land:m.land??null,push:m.carry?.[0]??null,lift:m.lift??0,hits:m.impacts&&!m.exact?null:m.impacts?{n:m.impacts.length,gap:m.impacts[1].at}:null,cancel:m.cancel??[],shake:0,rumble:0,quiet:false}};
 function apply(anim){
  const id=anim.char,slot=anim.slot,A=anim.attack;if(!A||!isAttack(id,slot))return;
  const m=books[id][slot],o=moveFrames[id][slot];originals.push([m,{...m},o,{...o}]);
  const times=m.impacts?.map(h=>h.at/max(1,m.active));
  Object.assign(m,{exact:true,name:A.name||m.name,prep:A.prep,active:A.active,recovery:A.recovery,damage:A.damage,angle:A.angle,base:A.base,growth:A.growth,stun:A.stun,gel:A.gel,shield:A.shield,prio:A.prio,chargeMax:A.chargeMax,chargeK:A.chargeK,lift:A.lift,quiet:A.quiet,
   cancel:A.cancel?.length?A.cancel:null});
  if(A.land!=null)m.land=A.land;
  if(A.push!=null)m.carry=[A.push,m.carry?.[1]];
  if(A.hits?.n>1){
   const n=A.hits.n,part=max(1,round(A.damage/(n+1)));
   m.impacts=Array.from({length:n},(_,i)=>({at:min(A.active-1,i*A.hits.gap),damage:i<n-1?part:max(1,A.damage-part*(n-1)),link:.8,fin:i===n-1}));
  }else if(A.hits)delete m.impacts;
  else if(m.impacts){const own=m.impacts,sum=own.reduce((s,h)=>s+h.damage,0)||1;m.impacts=own.map((h,i)=>({...h,at:round(times[i]*A.active),damage:max(1,round(h.damage*A.damage/sum))}))}
  const hits=anim.boxes.filter(b=>b.kind==='hit'),rest=anim.boxes.filter(b=>b.kind!=='hit');
  if(hits.length){m.boxes=hits;const z=zoneOf(anim,id,hits);if(z){m.zone=z;m.impacts?.forEach(h=>delete h.zone)}}
  if(rest.length)m.hurt=rest;
  if(anim.fx.length)m.fx=anim;
  const cues=[...anim.sounds.map(s=>({...s,type:'son'})),...(A.shake?[{f:A.prep,when:'hit',type:'secousse',k:A.shake}]:[]),...(A.rumble?[{f:A.prep,when:'hit',type:'vibration',k:A.rumble}]:[]),...anim.events.filter(e=>e.type!=='repere')];
  if(cues.length)m.cues=cues;
  if(anim.tracks.move?.length>1)m.path=Array.from({length:anim.dur},(_,f)=>{const a=sparkClips.track(anim,'move',f),b=sparkClips.track(anim,'move',f+1);return [b[0]-a[0],b[1]-a[1]]});
  Object.assign(o,{prep:m.prep,active:m.active,recovery:m.recovery,at:m.impacts?.map(h=>h.at)});
 }
 // Encadre applyFeel (moves.js) : les valeurs d'origine reviennent avant tout recalcul, les créations se reposent dessus ensuite.
 function off(){
  for(const [m,was,o,old] of originals.reverse()){for(const k in m)if(!has(was,k))delete m[k];Object.assign(m,was);Object.assign(o,old)}
  originals=[];
 }
 function on(){for(const a of active)apply(a)}
 function use(list){
  off();active=list.filter(a=>roster[a.char]);byId.clear();
  for(const a of active){if(!byId.has(a.char))byId.set(a.char,{});byId.get(a.char)[a.slot]=a}
  if(typeof applyFeel==='function')applyFeel();
 }
 // Empreinte des créations d'un athlète : ses silhouettes sont relevées de nouveau quand elle change (fitBody).
 const marks=new WeakMap();let count=0;
 const key=id=>{const l=byId.get(id);return l?Object.values(l).map(a=>{if(!marks.has(a))marks.set(a,++count);return marks.get(a)}).join('.'):''};
 // ── Effets et sons.
 // Une création garde ses numéros de couleur : 9 (flamme bleue), 10 (poussière) et 11 (basket) ont cédé leur place à Venus, à Alessia et à CHIMÈRE-09.
 const TEINTES={9:24,10:36,11:45};
 const fxTypes={trainee:['studio.light_trail',null,12],eclat:['studio.explosion','BURST',18],onde:['studio.shockwave','RING',20],etoile:['studio.impact_star','STAR',14],croissant:['studio.cutting_crescent','SLASH',14],aura:['studio.aura','AURA',30],lueur:['studio.glow','GLOW',20],
  eclair:['studio.lightning_bolt','BOLT',12],vitesse:['studio.speed_line','STREAK',14],tornade:['studio.tornado','TORNADO',30],tourbillon:['studio.ground_whirl','SPIRAL',30],fumee:['studio.smoke','SMOKE',26],colonne:['studio.energy_column','BEAM',22],cercle:['studio.circle','CIRCLE',30],
  bille:['studio.energy_orb','ORB',20],fissure:['studio.ground_crack','CRACK',30],bulle:['studio.bubble','BUBBLE',30],tigre:['studio.tiger_head','TIGER',20],trou:['studio.black_hole','HOLE',30],machoires:['studio.jaws','JAW',18],losange:['studio.shard','SHARD',14]};
 const pointAt=(anim,f,joint,dims)=>{const P=sparkClips.points(sparkClips.adapt(sparkClips.sample(anim,clamp(f,0,anim.dur)),anim.dims,dims),dims);return joint==='body'?{x:0,y:1,z:0}:P[joint==='tool'?(P.club?'club':'ball'):joint]||P.hips};
 // Dessine les effets d'une création à l'image f. Tout se déduit de l'image : ralenti, pause et relecture montrent la même chose.
 function paintAnim(anim,f,p,quad,M,hitAt=null){
  const M0=morphology.get(p.id),dims=sparkClips.dimsOf(M0),h=M0.height*(typeof modOf==='function'?modOf(p,'size'):1);
  for(const e of anim.fx){
   const start=e.when==='hit'?hitAt==null?NaN:max(hitAt,0):e.f,age=(f-start)*e.speed,k=age/e.life;
   if(!(age>=0&&k<1))continue;
   const pal=TEINTES[e.pal]??e.pal;
   const J=(at,g)=>{const v=pointAt(anim,g,e.joint,dims);return [p.x+p.face*(v.x*h+e.x),p.y+v.y*h+e.y,v.z*h+.35]};
   const alpha=min(1,e.alpha*min(1,(1-k)*4)),rot=p.face>0?e.rot*D:PI-e.rot*D,opt={rot,seed:e.f+3,alpha};
   if(e.type==='trainee'){
    // La traînée suit le membre là où il est passé, et s'éteint par la queue.
    const n=min(9,Math.floor(f-start+.001));let to=J(0,f);
    for(let i=1;i<=n*2;i++){const from=J(0,f-i/2),d=hypot(to[0]-from[0],to[1]-from[1]),w=e.size*.42*(1-i/(n*2+1));
     if(d>.004)for(const [layer,s] of [[1,2.1],[2,1.2],[3,.5]])quad(M.SEG,(to[0]+from[0])/2,(to[1]+from[1])/2,max(to[2],.6),d+w*.9,w*s,pal,0,{rot:Math.atan2(to[1]-from[1],to[0]-from[0]),extra:layer,alpha:alpha*(1-i/(n*2+2))});
     to=from}
    quad(M.GLOW,...J(0,f).slice(0,2),.9,e.size*1.5,e.size*1.5,pal,0,{alpha:alpha*.8});continue;
   }
   const [x,y,z]=J(0,e.follow?f:start),s=e.size,mode=M[fxTypes[e.type][1]],flat=['SPIRAL','CRACK'].includes(fxTypes[e.type][1]),tall=['AURA','BOLT','TORNADO','BEAM'].includes(fxTypes[e.type][1]),long=fxTypes[e.type][1]==='STREAK';
   quad(mode,x,y,e.back?-.8:max(1,z),mode===M.SLASH?s*p.face:s*(long?1.8:tall?.7:1),flat?s*.3:long?s*.4:tall?s*1.4:s,pal,['GLOW','CIRCLE','STAR'].includes(fxTypes[e.type][1])?0:min(.98,k),{...opt,rot:flat?0:tall?rot-(p.face>0?0:PI):rot,extra:fxTypes[e.type][1]==='STAR'?1-k:1});
  }
 }
 function paint(g,quad,M){for(const p of g.ps){const a=p.act;if(a?.m.fx)paintAnim(a.m.fx,frameAt(p,p.gesture??0),p,quad,M,a.hitAt)}}
 // Un son, une secousse ou une vibration placés sur la timeline.
 function cue(e,i){
  if(e.type==='son')sound('studio',0,e.vol,e.name,{speed:e.rate});
  else if(e.type==='secousse')trauma=max(trauma,e.k);
  else if(e.type==='vibration')vibrate(i,22*e.k,120);
 }
 // ── Validation d'une création importée ou relue : seules les valeurs de la bonne forme passent, tout le reste prend une valeur sûre.
 const num=(v,lo,hi,d)=>typeof v==='number'&&Number.isFinite(v)?min(hi,max(lo,v)):d,int=(v,lo,hi,d)=>round(num(v,lo,hi,d)),text=(v,d,n=60)=>typeof v==='string'?v.slice(0,n):d;
 const row=(v,k)=>{const [n,q,s]=sparkClips.layout[k],size=n+(q?4:0)+(s||0);return Array.isArray(v)&&v.length===size&&v.every(x=>typeof x==='number'&&Number.isFinite(x)&&Math.abs(x)<1e5)?v:null};
 const curve=c=>typeof c==='string'&&has(sparkClips.eases,c)?c:c==='step'?c:Array.isArray(c)&&c.length===4&&c.every(Number.isFinite)?[num(c[0],0,1),num(c[1],-2,3),num(c[2],0,1),num(c[3],-2,3)]:'naturel';
 function cleanAnim(a){
  if(!a||typeof a!=='object')throw Error('studio.theres_no_animation_in_this');
  const char=int(a.char,0,roster.length-1,-1);if(char<0||a.char!==char)throw Error('studio.unknown_fighter');
  const slot=typeof a.slot==='string'&&(has(postures,a.slot)||isAttack(char,a.slot))?a.slot:null,dur=int(a.dur,1,1200,40),base={};
  for(const k of sparkClips.names){const v=row(a.base?.[k],k);if(v)base[k]=v;else if(!['ball','club'].includes(k))throw Error(tr('studio.start_pose_incomplete',{part:k}))}
  const d=a.dims||{},pair=k=>Array.isArray(d[k])&&d[k].length===2&&d[k].every(v=>v>0&&v<5),triple=k=>Array.isArray(d[k])&&d[k].length===3&&d[k].every(Number.isFinite);
  if(!['L1','L2','K1','K2'].every(pair)||!triple('hip')||!triple('sho')||!(d.head>0&&d.head<5))throw Error('studio.the_body_measurements_cant_be');
  const tracks={};for(const k of sparkClips.names){if(!base[k])continue;const seen=new Map();for(const key of Array.isArray(a.tracks?.[k])?a.tracks[k]:[]){const v=row(key?.v,k),f=int(key?.f,0,dur,-1);if(v&&f>=0)seen.set(f,{f,v,c:curve(key.c)})}tracks[k]=[...seen.values()].sort((x,y)=>x.f-y.f)}
  const list=(l,fn)=>(Array.isArray(l)?l.slice(0,200):[]).filter(o=>o&&typeof o==='object').map(fn).filter(Boolean),jt=(k,d)=>has(joints,k)?k:d,A=a.attack;
  const own=slot&&!postures[slot]?attackOf(char,slot):null;
  const attack=A&&typeof A==='object'?{name:text(A.name,own?.name||''),kind:own?.kind||'strike',prep:int(A.prep,0,300,5),active:int(A.active,1,300,4),recovery:int(A.recovery,0,600,12),damage:num(A.damage,0,200,8),angle:num(A.angle,-180,180,35),base:num(A.base,0,3,.17),growth:num(A.growth,0,.05,.002),
   stun:num(A.stun,0,5,1),gel:int(A.gel,-10,60,0),shield:num(A.shield,0,10,1),prio:int(A.prio,-9,9,0),chargeMax:int(A.chargeMax,5,300,60),chargeK:num(A.chargeK,0,5,1),land:A.land==null?null:int(A.land,0,120,0),push:A.push==null?null:num(A.push,-1,1,0),lift:num(A.lift,0,1,0),
   hits:A.hits&&typeof A.hits==='object'?{n:int(A.hits.n,1,12,1),gap:int(A.hits.gap,1,60,4)}:null,cancel:list(A.cancel,c=>({from:int(c.from,0,dur,0),to:int(c.to,0,dur,dur),hit:!!c.hit})),shake:num(A.shake,0,1,0),rumble:num(A.rumble,0,1,0),quiet:!!A.quiet}:null;
  const when=v=>v==='hit'?'hit':'always';
  return {v:1,uid:typeof a.uid==="string"&&/^[\w-]{4,40}$/.test(a.uid)?a.uid:newId(),name:text(a.name,tr('studio.animation')),char,slot,fps:60,dur:attack?attack.prep+attack.active+attack.recovery:dur,loop:!!a.loop,dims:JSON.parse(JSON.stringify(d)),
   fk:Object.fromEntries(Object.keys(sparkClips.limbs).filter(l=>a.fk?.[l]).map(l=>[l,true])),base,tracks,
   markers:list(a.markers,m=>({f:int(m.f,0,dur,0),name:text(m.name,tr('studio.marker'),30)})),attack,
   boxes:list(a.boxes,b=>({kind:['hit','hurt','safe'].includes(b.kind)?b.kind:'hit',shape:['sphere','capsule','segment'].includes(b.shape)?b.shape:'sphere',a:jt(b.a,'hips'),b:jt(b.b,'hips'),x:num(b.x,-6,6,0),y:num(b.y,-6,6,0),r:num(b.r,.03,4,.25),len:num(b.len,0,8,.6),ang:num(b.ang,-360,360,0),
    from:int(b.from,0,dur,0),to:int(b.to,0,dur,dur),damage:b.damage==null?null:num(b.damage,0,200,0),angle:b.angle==null?null:num(b.angle,-180,180,0),power:b.power==null?null:num(b.power,0,5,1),name:text(b.name,'',30)})),
   fx:list(a.fx,e=>has(fxTypes,e.type)&&{type:e.type,f:int(e.f,0,dur,0),life:int(e.life,1,300,14),joint:jt(e.joint,'body'),x:num(e.x,-8,8,0),y:num(e.y,-8,8,0),size:num(e.size,.1,20,1.5),alpha:num(e.alpha,0,1,1),pal:int(e.pal,0,19,char<9?char:0),rot:num(e.rot,-360,360,0),speed:num(e.speed,.1,5,1),follow:!!e.follow,back:!!e.back,when:when(e.when)}),
   sounds:list(a.sounds,s=>typeof s.name==='string'&&{name:s.name.slice(0,80),f:int(s.f,0,dur,0),vol:num(s.vol,0,2,.8),rate:num(s.rate,.25,4,1),when:when(s.when)}),
   events:list(a.events,e=>['secousse','vibration'].includes(e.type)&&{type:e.type,f:int(e.f,0,dur,0),k:num(e.k,0,1,.3),when:when(e.when)})};
 }
 // Copie modifiable d'une animation du jeu : chaque image est posée sur le vrai modèle, puis réduite aux poses utiles.
 function bake(id,slot,{tolerance=.08,rig=makeAthlete(id)}={}){
  const was=active;use([]);
  try{
   const dur=durationOf(id,slot),poses=[],attack=isAttack(id,slot)?attackOf(id,slot):null;
   for(let f=0;f<=dur;f++){
    const p=stateAt(id,slot,f,dur,{original:true}),t=1000+f/60;
    if(!f)rig.pose(p,t-10);rig.pose(p,t);
    poses.push(rig.body.visible||!f?sparkClips.read(rig):poses.at(-1));
   }
   const frames=sparkClips.reduce(poses,tolerance,attack?[attack.prep,attack.prep+attack.active]:postures[slot].loop?[1,2,3].map(i=>round(dur*i/4)):[]);
   return {v:1,uid:newId(),name:tr(postures[slot]?.name||slotNames[slot]||slot)+(attack?' · '+tr(attack.name):''),char:id,slot,fps:60,dur,loop:!!postures[slot]?.loop,fk:{},...sparkClips.fromPoses(poses,frames,rig.dims),markers:[],attack,boxes:[],fx:[],sounds:[],events:[]};
  }finally{use(was)}
 }
 const newId=()=>'a'+Date.now().toString(36)+Math.floor(Math.random()*1e9).toString(36);
 // ── Créations enregistrées dans ce navigateur, lues au lancement du jeu. Le studio écrit dans la même base.
 const names=['brouillons','jeu','versions','sons','reglages'];let base=null;
 const open=()=>base??=new Promise((ok,no)=>{const r=indexedDB.open('spark-studio',1);r.onupgradeneeded=()=>{for(const n of names)if(!r.result.objectStoreNames.contains(n))r.result.createObjectStore(n)};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
 const ask=async(name,mode,fn)=>{const db=await open();return new Promise((ok,no)=>{const tx=db.transaction(name,mode),r=fn(tx.objectStore(name));tx.oncomplete=()=>ok(r.result);tx.onerror=tx.onabort=()=>no(tx.error||r.error)})};
 const store={all:async name=>{const [k,v]=await Promise.all([ask(name,'readonly',s=>s.getAllKeys()),ask(name,'readonly',s=>s.getAll())]);return k.map((key,i)=>[key,v[i]])},set:(name,k,v)=>ask(name,'readwrite',s=>s.put(v,k)),del:(name,k)=>ask(name,'readwrite',s=>s.delete(k))};
 let library=[];// ce que le jeu utilise : livré avec lui, remplacé par ce qui est appliqué dans ce navigateur
 function gather(applied){
  const map=new Map();for(const a of [...(window.sparkCreations?.anims||[]),...applied])try{const c=cleanAnim(a);if(c.slot)map.set(slotKey(c.char,c.slot),c)}catch(e){console.warn('Création ignorée :',e.message)}
  return [...map.values()];
 }
 async function load(){
  let applied=[],sounds=[];try{applied=await store.all('jeu');sounds=await store.all('sons')}catch{} // navigation privée : le jeu garde ses animations livrées
  for(const [name,data] of [...Object.entries(window.sparkCreations?.sounds||{}),...sounds])if(typeof data==='string')decode(soundBank,name,data);
  for(const [id,m] of Object.entries(window.sparkCreations?.morphs||{}))if(roster[id]&&!morphology.custom(+id))morphology.lend(+id,m);
  // Un emplacement rendu au jeu d'origine est enregistré vide : il annule aussi une création livrée.
  const none=new Set(applied.filter(([,v])=>v===null).map(([k])=>k));
  library=gather(applied.map(([,v])=>v).filter(Boolean)).filter(a=>!none.has(slotKey(a.char,a.slot)));use(library);return library;
 }
 return {postures,slotsOf,slotNames,isAttack,airborne,stateAt,durationOf,cycles,joints,volumeOf,hit,hurt,attackOf,fxTypes,TEINTES,paintAnim,paint,cue,cleanAnim,newId,bake,pick,has:id=>byId.has(id),key,off,on,use,store,load,slotKey,
  get active(){return active},get library(){return library}};
})();
if(typeof document!=='undefined'&&typeof indexedDB!=='undefined')sparkMods.ready=sparkMods.load();
