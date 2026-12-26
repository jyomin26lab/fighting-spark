'use strict';
// SPARK STUDIO (#studio) : état de l'éditeur, historique, enregistrement automatique et outils de pose.
// Rien ici ne tourne pendant le jeu : le studio est construit à la première ouverture (studio.js).
const Studio={};
(S=>{
 const C=sparkClips,M=sparkMods,V=C.V,T=THREE,{min,max,round,abs,PI}=Math,D=PI/180;
 const copy=o=>JSON.parse(JSON.stringify(o)),clamp=(v,a,b)=>max(a,min(b,v));
 Object.assign(S,{copy,clamp,mode:'pose',tool:'move',space:'global',simple:true,auto:true,axis:null,sel:null,tsel:new Set(),frame:0,pose:null,loose:false,doc:null,rig:null,
  locks:{legL:true,legR:true,armL:false,armR:false},limits:{on:true,elbow:30,knee:30,torso:100,head:110},ground:true,soft:0,clip:null,open:false,
  play:{on:false,dir:1,speed:1,loop:true},drafts:new Map(),applied:new Map(),versions:new Map(),sounds:new Map(),
  view:{grid:true,axes:true,look:'normal',light:'neutre',stage:0,decor:false,back:'#24262c',handles:true,onion:{on:false,before:2,after:2,step:4,alpha:.35,limb:false},trail:{on:false,points:['armR.e'],span:20}}});
 // ── Abonnements : chaque panneau se redessine au plus une fois par image, seulement si ce qu'il montre a changé.
 const parts={},due=new Set();
 S.panel=(name,fn)=>{parts[name]=fn};
 S.dirty=(...names)=>{for(const n of names.length?names:Object.keys(parts))due.add(n)};
 S.flush=()=>{const now=[...due];due.clear();for(const n of now)parts[n]?.()};
 // ── Messages courts, en bas de la vue. Les erreurs restent plus longtemps.
 S.say=(text,bad=false)=>{S.note={text:tr(text),bad,until:performance.now()+(bad?7000:2600)};S.dirty('note')};
 S.guard=fn=>async(...a)=>{try{return await fn(...a)}catch(e){console.error(e);S.say(e.message||'studio.that_didnt_work',true)}};
 // ── Historique. Un geste continu (glisser une main, tirer un curseur) appelle commit() une seule fois, au relâchement.
 const past=[],future=[];let now=null;
 const shot=()=>({doc:JSON.stringify(S.doc),frame:S.frame,loose:S.loose?JSON.stringify(S.pose):null,morph:JSON.stringify(morphology.custom(S.doc.char)||null),sel:S.sel});
 function restore(s){
  const morph=JSON.stringify(morphology.custom(S.doc.char)||null);
  S.doc=JSON.parse(s.doc);S.frame=s.frame;S.sel=s.sel;S.tsel.clear();
  if(s.morph!==morph){S.putMorph(S.doc.char,JSON.parse(s.morph))}
  S.seek(s.frame);if(s.loose){S.pose=JSON.parse(s.loose);S.loose=true}
  S.save();S.dirty();
 }
 S.reset=()=>{past.length=future.length=0;now=S.doc?shot():null};
 S.commit=label=>{const s=shot();if(now&&s.doc===now.doc&&s.loose===now.loose&&s.morph===now.morph){now=s;return}if(now)past.push({...now,label});if(past.length>150)past.shift();now=s;future.length=0;S.save();S.dirty()};
 S.undo=()=>{const s=past.pop();if(!s)return S.say('studio.nothing_to_undo');future.push({...now,label:s.label});now=s;restore(s);S.say(tr('studio.undone',{what:tr(s.label)}))};
 S.redo=()=>{const s=future.pop();if(!s)return S.say('studio.nothing_to_redo');past.push({...now,label:s.label});now=s;restore(s);S.say(tr('studio.redone',{what:tr(s.label)}))};
 S.can=()=>[past.length>0,future.length>0];
 // ── Brouillon : gardé tout seul, une seconde après le dernier geste. Il ne change jamais le jeu.
 let timer=0;
 S.save=()=>{if(!S.doc)return;S.drafts.set(S.doc.uid,S.doc);S.saving=true;clearTimeout(timer);timer=setTimeout(S.flushSave,900);S.dirty('top')};
 S.flushSave=async()=>{clearTimeout(timer);if(!S.saving||!S.doc)return;const doc=copy(S.doc);try{await M.store.set('brouillons',doc.uid,{...doc,at:Date.now()});S.saving=false;S.lost=false}catch{if(!S.lost)S.say('studio.this_browser_wont_save_export',true);S.lost=true}S.dirty('top')};
 // ── Pose courante : lue sur l'animation, ou retouchée et pas encore enregistrée (loose).
 S.sample=f=>C.adapt(C.sample(S.doc,f),S.doc.dims,S.rig.dims);
 S.seek=(f,keep=false)=>{const n=S.doc.dur;S.frame=clamp(f,0,n);if(!keep||!S.loose){S.pose=S.sample(S.frame);if(S.loose){S.loose=false;S.say('studio.unsaved_pose_discarded_ctrl_z')}}S.dirty('time','frame')};
 S.dims=()=>S.rig.dims;S.height=()=>S.rig.dims.height;
 // Images où au moins une piste a une clé.
 S.frames=(doc=S.doc)=>[...new Set(Object.values(doc.tracks).flatMap(l=>l.map(k=>k.f)))].sort((a,b)=>a-b);
 S.bodyTracks=()=>C.names.filter(k=>S.doc.base[k]&&k!=='move');
 const near=(l,f)=>{let i=-1;while(i+1<l.length&&l[i+1].f<=f)i++;return l[i]};
 function put(k,f,v){
  const l=S.doc.tracks[k]||=[],i=l.findIndex(o=>o.f===f);
  if(i>=0)l[i]={...l[i],v};else{l.push({f,v,c:near(l,f)?.c||'naturel'});l.sort((a,b)=>a.f-b.f)}
 }
 S.putKey=put;
 // Le corps affiché peut différer de celui de l'animation (morphologie changée) : la pose y revient avant d'être écrite.
 S.home=p=>{const q=C.adapt(p,S.rig.dims,S.doc.dims);return JSON.parse(JSON.stringify(q))};
 // Enregistre la pose à l'image courante. Les poses voisines d'une animation du jeu, très serrées, suivent en douceur (soft).
 S.key=(tracks=S.bodyTracks(),label='studio.pose_saved')=>{
  const f=round(S.frame),p=S.home(S.pose),was=S.soft?C.sample(S.doc,f):null;S.frame=f;
  if(was)for(const k of tracks){
   const [n,rot]=C.layout[k];
   for(const o of S.doc.tracks[k]||[]){
    const d=abs(o.f-f);if(!d||d>S.soft)continue;const w=.5+.5*Math.cos(PI*d/(S.soft+1)),v=[...o.v];
    for(let i=0;i<n;i++)v[i]+=(p[k][i]-was[k][i])*w;
    if(rot){const turn=C.quat(p[k],n).multiply(C.quat(was[k],n).invert()),q=new T.Quaternion().slerp(turn,w).multiply(C.quat(o.v,n));q.toArray().forEach((x,i)=>v[n+i]=x)}
    o.v=v;
   }
  }
  // Une boucle finit comme elle commence : ses deux bouts sont la même pose.
  const twin=S.doc.loop&&(f===0||f===S.doc.dur)?S.doc.dur-f:null;
  for(const k of tracks)if(p[k]){put(k,f,p[k]);if(twin!=null&&S.doc.tracks[k].some(o=>o.f===twin))put(k,twin,p[k])}
  S.loose=false;S.commit(label);
 };
 // Fin d'un geste sur la pose : enregistrée tout de suite avec les clés automatiques, sinon gardée en attente.
 S.posed=(label,touched)=>{if(S.auto)S.key(S.simple&&touched?.[0]!=='move'?S.bodyTracks():touched||changed(),label);else{S.loose=true;S.commit(label)}};
 // Fin d'un réglage de panneau : une pose retouchée suit la même règle qu'un geste dans la vue.
 S.done=label=>{const u=S.unsaved;S.unsaved=false;u?S.posed(label,u==='move'?['move']:S.sel?S.tracksOf(S.sel):null):S.commit(label)};
 const changed=()=>{const p=S.home(S.pose),q=C.sample(S.doc,round(S.frame));return S.bodyTracks().filter(k=>p[k]?.some((v,i)=>abs(v-q[k][i])>1e-4))};
 // ── Outils de pose. Chaque outil part de la pose affichée et la remplace ; les longueurs des membres ne changent jamais.
 const at=(a,i=0)=>V(a[i],a[i+1],a[i+2]),list=(v,...r)=>[v.x,v.y,v.z,...r],limbsOf=()=>Object.keys(C.limbs);
 const minAngle=l=>S.limits.on?(C.isArm(l)?S.limits.elbow:S.limits.knee):8;
 const write=(p,l,e,k,q)=>{p[l]=C.flat(e,k,q)};
 // Un objet tenu suit la main la plus proche.
 function carry(was,p){
  for(const k of ['ball','club']){
   if(!p[k]?.[7])continue;
   const d=['armR','armL'].map(l=>[l,at(was[k]).distanceTo(at(was[l]))]).sort((a,b)=>a[1]-b[1])[0];if(d[1]>(k==='club'?1.35:.45))continue;
   const l=d[0],turn=C.quat(p[l],6).multiply(C.quat(was[l],6).invert());
   const v=at(was[k]).sub(at(was[l]));if(k==='club')v.applyQuaternion(turn);v.add(at(p[l]));p[k]=C.flat(v,k==='club'?turn.multiply(C.quat(was[k],3)):C.quat(was[k],3),[p[k][7]]);
  }
 }
 // Le bassin ne s'éloigne jamais d'un pied verrouillé au-delà de la jambe : il est retenu, la jambe ne s'étire pas.
 function hold(p){
  const d=S.rig.dims;
  for(let n=0;n<12;n++){let moved=false;for(const l of limbsOf()){if(!S.locks[l]||C.isArm(l))continue;const s=C.startOf(p,d,l),e=at(p[l]),[a,b]=C.lengths(d,l),over=s.distanceTo(e)-(a+b)*.999;if(over>1e-4){const v=e.sub(s).setLength(over);p.hips[0]+=v.x;p.hips[1]+=v.y;p.hips[2]+=v.z;moved=true}}if(!moved)break}
 }
 // Redresse les membres sur leur nouvelle attache : le bout reste où il est s'il est verrouillé, sinon il a déjà suivi.
 function settle(p){const d=S.rig.dims;for(const l of limbsOf()){const s=C.startOf(p,d,l),r=C.solve(s,at(p[l]),at(p[l],3),...C.lengths(d,l),1,minAngle(l));write(p,l,r.end,r.knee,C.quat(p[l],6))}return p}
 function limit(p){
  if(!S.limits.on)return;const t=C.quat(p.torso),h=C.quat(p.head),a=t.angleTo(h),m=S.limits.head*D;if(a>m)p.head=C.flat(t.clone().slerp(h,m/a));
 }
 S.moveHips=(was,target)=>{
  const p=copy(was),H=at(was.hips);p.hips=C.flat(target,p.hips.slice(3));if(S.ground)p.hips[1]=max(.28,p.hips[1]);hold(p);
  const d=at(p.hips).sub(H);for(const l of limbsOf()){const e=at(p[l]),k=at(p[l],3).add(d);if(!S.locks[l])e.add(d);p[l]=C.flat(e,k,p[l].slice(6))}
  settle(p);carry(was,p);return p;
 };
 // Tourne une partie et ce qui en dépend. q : rotation à ajouter, dans le repère du corps.
 S.turn=(was,sel,q)=>{
  const p=copy(was),d=S.rig.dims,H=at(was.hips),spinAround=(l,o,k=true)=>{const e=at(p[l]).sub(o).applyQuaternion(q).add(o),n=k?at(p[l],3).sub(o).applyQuaternion(q).add(o):at(p[l],3);write(p,l,e,n,q.clone().multiply(C.quat(p[l],6)))};
  const add=(k,i=0)=>q.clone().multiply(C.quat(p[k],i));
  const arms=()=>{for(const l of ['armL','armR'])if(!S.locks[l])spinAround(l,H)};
  if(sel==='hips'){p.hips=C.flat(H,add('hips',3));p.torso=C.flat(add('torso'));p.head=C.flat(add('head'));arms();for(const l of ['legL','legR'])if(!S.locks[l])spinAround(l,H);hold(p)}
  else if(sel==='torso'){p.torso=C.flat(add('torso'));if(S.limits.on){const up=V(0,1,0).applyQuaternion(C.quat(p.torso)).angleTo(V(0,1,0));if(up>S.limits.torso*D)return was}p.head=C.flat(add('head'));arms()}
  else if(sel==='head'){p.head=C.flat(add('head'));limit(p)}
  else if(sel==='ball'||sel==='club'){p[sel]=C.flat(at(p[sel]),add(sel,3),[p[sel][7]]);return p}
  else{
   const [l,j]=sel.split('.'),s=C.startOf(p,d,l);
   if(j==='s')spinAround(l,s);
   else if(j==='k'&&S.fk(l)){const k=at(p[l],3),e=at(p[l]).sub(k).applyQuaternion(q).add(k);if(e.distanceTo(s)<C.fold(...C.lengths(d,l),minAngle(l)))return was;write(p,l,e,k,q.clone().multiply(C.quat(p[l],6)))}
   else if(j==='k'){const o=at(p[l]),x=at(p[l],3).sub(s).applyQuaternion(q).add(s);const r=C.solve(s,o,x,...C.lengths(d,l),1,minAngle(l));write(p,l,r.end,r.knee,C.quat(p[l],6))}
   else p[l]=C.flat(at(p[l]),at(p[l],3),add(l,6));
  }
  settle(p);carry(was,p);return p;
 };
 const between=(a,b)=>new T.Quaternion().setFromUnitVectors(a.clone().normalize(),b.clone().normalize());
 // Amène une articulation vers un point : la main tire le bras, le pied tire la jambe, la poitrine penche, la tête regarde.
 S.pull=(was,sel,target)=>{
  const d=S.rig.dims;
  if(sel==='hips')return S.moveHips(was,target);
  if(sel==='ball'||sel==='club'){const p=copy(was);p[sel]=C.flat(target,p[sel].slice(3));return p}
  const P=C.points({...was,spin:[0,0,0]},d),H=at(was.hips);
  if(sel==='torso')return S.turn(was,'torso',between(P.torso.clone().sub(H),target.clone().sub(H)));
  if(sel==='head'){const neck=H.clone().lerp(P.head,.72);return S.turn(was,'head',between(P.head.clone().sub(neck),target.clone().sub(neck)))}
  const [l,j]=sel.split('.'),s=C.startOf(was,d,l),e=at(was[l]),k=at(was[l],3),p=copy(was);
  if(S.fk(l)){
   if(j==='s')return S.turn(was,sel,between(k.clone().sub(s),target.clone().sub(s)));
   if(j==='k')return S.turn(was,sel,between(e.clone().sub(k),target.clone().sub(k)));
   const f=V(1,0,0).applyQuaternion(C.quat(was[l],6));return S.turn(was,sel,between(f,target.clone().sub(e)));
  }
  if(j==='k'){const r=C.solve(s,e,target,...C.lengths(d,l),1,minAngle(l));write(p,l,r.end,r.knee,C.quat(p[l],6));return p}
  const arm=C.isArm(l);if(S.ground&&!arm)target.y=max(target.y,C.ANKLE);if(S.ground&&arm)target.y=max(target.y,.08);
  // Le coude garde sa place par rapport au bras : tourné avec lui, il ne se retourne jamais d'un coup.
  const hint=k.clone().sub(s).applyQuaternion(between(e.clone().sub(s),target.clone().sub(s))).add(s),r=C.solve(s,target,hint,...C.lengths(d,l),1,minAngle(l));
  const q=C.quat(was[l],6);if(arm)q.premultiply(between(e.clone().sub(k),r.end.clone().sub(r.knee)));
  write(p,l,r.end,r.knee,q);carry(was,p);return p;
 };
 S.fk=l=>!!S.doc.fk[l];
 // Coude ou genou remis dans son sens naturel : le genou vers l'avant du corps, le coude à l'opposé.
 S.natural=(was,l)=>{
  const p=copy(was),d=S.rig.dims,s=C.startOf(p,d,l),e=at(p[l]),dir=e.clone().sub(s).normalize(),turn=dir.y>.985?null:new T.Quaternion().setFromUnitVectors(V(0,-1,0),dir),f=turn?V(1,0,0).applyQuaternion(turn):V(-1,0,0);
  if(C.isArm(l)){const front=turn?V(0,0,1).applyQuaternion(C.quat(p.torso)):V(0,0,1);f.copy(front).negate().addScaledVector(V(0,-1,0),.5)}
  const r=C.solve(s,e,s.clone().lerp(e,.5).add(f),...C.lengths(d,l),1,minAngle(l));write(p,l,r.end,r.knee,C.quat(p[l],6));return p;
 };
 // ── Opérations sur les poses et l'animation. Chacune a son bouton et compte pour une étape d'historique.
 const cache=new Map();
 // Animation du jeu d'origine d'un emplacement, jamais modifiée.
 S.source=(char,slot,fine=false)=>{const k=[char,slot,fine,JSON.stringify(morphology.custom(char)),feelName].join();if(!cache.has(k)){if(cache.size>60)cache.clear();cache.set(k,M.bake(char,slot,{tolerance:fine?.02:.08}))}return copy(cache.get(k))};
 S.setPose=(p,label)=>{S.pose=settle(copy(p));if(!p.ball!==!S.pose.ball)delete S.pose.ball;S.posed(label,S.bodyTracks())};
 const from=anim=>f=>C.adapt(C.sample(anim,f),anim.dims,S.rig.dims);
 const wear=p=>{const q=copy(p);for(const k of ['ball','club']){if(!S.doc.base[k])delete q[k];else if(!q[k])q[k]=S.pose[k]}q.move=S.pose.move;return q};
 S.ops={
  key:()=>S.key(S.simple||!S.sel?S.bodyTracks():S.tracksOf(S.sel)),
  keyAll:()=>S.key(S.bodyTracks()),
  copyPose(){S.clip={pose:copy(S.pose),dims:copy(S.rig.dims)};S.say('studio.pose_copied');S.dirty('right')},
  pastePose(){if(!S.clip?.pose)return S.say('studio.no_pose_copied_yet');S.setPose(wear(C.adapt(S.clip.pose,S.clip.dims,S.rig.dims)),'studio.paste_pose')},
  mirror(){S.setPose(wear(C.mirror(S.pose)),'studio.mirror_pose')},
  guard(){S.setPose(wear(from(S.source(S.doc.char,'idle'))(0)),'studio.guard_pose')},
  original(){if(!S.doc.slot)return S.say('studio.the_game_has_no_original');const a=S.source(S.doc.char,S.doc.slot,true);S.setPose(wear(from(a)(S.frame/S.doc.dur*a.dur)),'studio.original_pose')},
  neighbour(step){const l=S.frames(),f=round(S.frame),g=step<0?l.filter(x=>x<f).at(-1):l.find(x=>x>f);if(g==null)return S.say(step<0?'studio.no_earlier_pose':'studio.no_later_pose');S.setPose(S.sample(g),step<0?'studio.copy_previous_pose':'studio.copy_next_pose')},
  // Deux poses choisies dans la timeline échangent leur contenu ; sinon la pose courante s'échange avec la suivante.
  swap(){const l=S.frames(),f=round(S.frame),pick=[...new Set([...S.tsel].filter(k=>k.startsWith('k:')).map(k=>+k.split(':')[2]))].sort((a,b)=>a-b),[a,b]=pick.length===2?pick:[l.filter(x=>x<=f).at(-1),l.find(x=>x>f)];
   if(a==null||b==null)return S.say('studio.select_two_poses_in_the');
   for(const k in S.doc.tracks){const l=S.doc.tracks[k],x=l.find(o=>o.f===a),y=l.find(o=>o.f===b);if(x&&y)[x.v,y.v]=[y.v,x.v]}S.seek(S.frame);S.commit('studio.swap_poses')},
  reverse(){const n=S.doc.dur,flip=c=>{const b=Array.isArray(c)?c:C.eases[c];return b?[1-b[2],1-b[3],1-b[0],1-b[1]].map(v=>+v.toFixed(3)):c};
   for(const k in S.doc.tracks){const l=S.doc.tracks[k];S.doc.tracks[k]=l.map((o,i)=>({f:n-o.f,v:o.v,c:i?flip(l[i-1].c):o.c})).reverse()}
   for(const o of [...S.doc.boxes])[o.from,o.to]=[n-o.to,n-o.from];S.seek(S.frame);S.commit('studio.reverse_animation')},
  mirrorAll(){for(const f of S.frames()){const own=Object.keys(S.doc.tracks).filter(k=>S.doc.tracks[k].some(o=>o.f===f)),m=C.mirror(C.sample(S.doc,f));own.keep=m;for(const k of own){const src=C.other[k]&&!own.includes(C.other[k])?null:m[k];if(src)(own.out||={})[k]=copy(src)}S.doc._m=(S.doc._m||[]).concat([[f,own.out||{}]])}
   for(const [f,out] of S.doc._m)for(const k in out)put(k,f,out[k]);delete S.doc._m;S.doc.base=C.mirror(S.doc.base);
   const flip=k=>k?.replace(/(arm|leg)([LR])/,(_,a,s)=>a+(s==='L'?'R':'L'));for(const o of S.doc.boxes){o.a=flip(o.a);o.b=flip(o.b)}for(const o of S.doc.fx)o.joint=flip(o.joint);S.seek(S.frame);S.commit('studio.mirror_animation')},
  // Transition entre deux poses voisines : douce (les membres décrivent un arc) ou avec élan (recul avant, dépassement après).
  bridge(kind){const l=S.frames(),f=round(S.frame),a=l.filter(x=>x<=f).at(-1),b=l.find(x=>x>max(f,a??-1));if(a==null||b==null||b-a<3)return S.say('studio.move_between_two_poses_at');
   const A=C.sample(S.doc,a),B=C.sample(S.doc,b),add=(f,u)=>{const p=arcPose(A,B,u);for(const k of S.bodyTracks())put(k,f,p[k])},n=b-a;
   if(kind==='elan'){add(a+max(1,round(n*.35)),-.16);if(n>5)add(b-max(1,round(n*.15)),1.05)}else{add(a+round(n/2),.5)}
   for(const k of S.bodyTracks())for(const o of S.doc.tracks[k])if(o.f>=a&&o.f<b)o.c=kind==='elan'&&o.f>a?'explosion':'io';S.seek(S.frame);S.commit('studio.add_transition')},
  // Ne garder que les poses qui comptent.
  thin(tolerance){const n=S.doc.dur,poses=Array.from({length:n+1},(_,f)=>C.sample(S.doc,f)),A=S.doc.attack,before=S.frames().length,frames=C.reduce(poses,tolerance,A?[A.prep,A.prep+A.active]:[]),t=C.fromPoses(poses,frames,S.doc.dims,'io').tracks;
   if(frames.length>=before)return S.say(tr('studio.already_simple',{before}));t.move=S.doc.tracks.move||[];S.doc.tracks=t;S.doc.fk={};S.tsel.clear();S.seek(S.frame);S.commit('studio.simplify_animation');S.say(tr('studio.simplified',{before,after:frames.length}))}
 };
 // Mélange de deux poses où les membres tournent autour de leur attache (u hors de 0-1 : recul ou dépassement).
 function arcPose(A,B,u){
  const d=S.doc.dims,p={},soft=(a,b)=>{const q=C.quat(a),t=C.quat(b).multiply(q.clone().invert());if(t.w<0)t.set(-t.x,-t.y,-t.z,-t.w);const an=2*Math.acos(min(1,t.w)),ax=V(t.x,t.y,t.z);return an<1e-4?q:new T.Quaternion().setFromAxisAngle(ax.normalize(),an*u).multiply(q)};
  const line=(a,b,n)=>a.slice(0,n).map((v,i)=>v+(b[i]-v)*u);
  p.hips=C.flat(line(A.hips,B.hips,3),soft(A.hips.slice(3),B.hips.slice(3)));p.torso=C.flat(soft(A.torso,B.torso));p.head=C.flat(soft(A.head,B.head));p.spin=line(A.spin,B.spin,3);
  for(const l of limbsOf()){
   if(!C.isArm(l)&&A[l][1]<.16&&B[l][1]<.16){p[l]=C.flat(line(A[l],B[l],6),soft(A[l].slice(6),B[l].slice(6)));continue}
   const sa=C.startOf(A,d,l),sb=C.startOf(B,d,l),s=C.startOf(p,d,l),arc=(x,y)=>{const X=x.clone().normalize(),q=new T.Quaternion().setFromUnitVectors(X,y.clone().normalize()),an=2*Math.acos(min(1,q.w)),ax=V(q.x,q.y,q.z);return (an<1e-4?X:X.applyAxisAngle(ax.normalize(),an*u)).multiplyScalar(x.length()+(y.length()-x.length())*clamp(u,0,1))};
   const k=s.clone().add(arc(at(A[l],3).sub(sa),at(B[l],3).sub(sb))),e=k.clone().add(arc(at(A[l]).sub(at(A[l],3)),at(B[l]).sub(at(B[l],3))));
   if(!C.isArm(l))e.y=max(e.y,C.ANKLE);p[l]=C.flat(e,k,soft(A[l].slice(6),B[l].slice(6)));
  }
  for(const k of ['ball','club'])if(A[k])p[k]=C.flat(line(A[k],B[k],3),soft(A[k].slice(3,7),B[k].slice(3,7)),[A[k][7]]);
  p.move=A.move;return p;
 }
 // Pistes touchées par une partie du corps.
 S.tracksOf=sel=>sel==='hips'?['hips','torso','head','armL','armR','legL','legR',...['ball','club'].filter(k=>S.doc.base[k])]:sel==='torso'?['torso','head','armL','armR']:sel==='body'?['spin']:[sel.split('.')[0]];
 // ── Durées. Tout ce qui est daté suit : poses, zones, effets, sons, repères.
 S.retime=(map,dur)=>{
  const d=S.doc,f=v=>clamp(round(map(v)),0,dur);
  for(const k in d.tracks){const seen=new Map();for(const o of d.tracks[k])seen.set(f(o.f),{...o,f:f(o.f)});d.tracks[k]=[...seen.values()].sort((a,b)=>a.f-b.f)}
  for(const o of d.boxes){o.from=f(o.from);o.to=max(o.from,f(o.to))}for(const o of [...d.fx,...d.sounds,...d.events,...d.markers])o.f=f(o.f);
  if(d.attack)for(const c of d.attack.cancel){c.from=f(c.from);c.to=f(c.to)}
  d.dur=dur;
 };
 S.setDur=(n,stretch)=>{n=clamp(round(n),1,1200);const old=S.doc.dur;if(S.doc.attack)return S.setPhase('recovery',S.doc.attack.recovery+n-old);if(n!==old)S.retime(v=>stretch?v*n/old:v,n);S.seek(min(S.frame,n))};
 // Une phase plus longue étire ses propres poses et décale les suivantes.
 S.setPhase=(k,n)=>{
  const A=S.doc.attack,was={...A};n=clamp(round(n),k==='active'?1:0,300);if(n===A[k])return;A[k]=n;if(A.prep+A.active+A.recovery<1)A.recovery=1;
  const o=[0,was.prep,was.prep+was.active,was.prep+was.active+was.recovery],b=[0,A.prep,A.prep+A.active,A.prep+A.active+A.recovery];
  // Une zone qui couvrait toute la phase active la couvre encore.
  const full=S.doc.boxes.filter(x=>x.kind==='hit'&&x.from===o[1]&&x.to===o[2]-1);
  S.retime(v=>{for(let i=0;i<3;i++)if(v<=o[i+1]||i===2)return o[i+1]===o[i]?b[i]:b[i]+(v-o[i])*(b[i+1]-b[i])/(o[i+1]-o[i])},b[3]);
  for(const x of full){x.from=b[1];x.to=b[2]-1}S.seek(min(S.frame,b[3]));
 };
 // ── Ouverture d'une animation : son brouillon, sinon ce que le jeu utilise, sinon l'original relevé sur le jeu.
 S.make=(char,slot)=>{const applied=S.applied.get(M.slotKey(char,slot));return applied?copy(applied):S.source(char,slot)};
 S.dense=d=>{const n=d.tracks.hips?.length||0;return n>6&&n>d.dur/8};
 S.load=doc=>{
  if(S.doc)S.flushSave();S.doc=doc;S.play.on=false;S.loose=false;S.tsel.clear();S.sel=null;S.frame=0;S.soft=S.dense(doc)?5:0;S.play.loop=true;S.range=null;
  S.ground=!(doc.slot&&(M.airborne(doc.char,doc.slot)||['jump','double','fall','hurt','held','ledge','tumble'].includes(doc.slot)));
  S.useRig(doc.char);S.seek(0);S.reset();S.dirty();
 };
 // Animation neuve, à partir de la garde : une première pose, prête à être modifiée.
 S.create=(char,slot=null,name=tr('studio.new_animation'))=>{
  const g=S.source(char,'idle'),base=C.sample(g,0),attack=slot&&M.isAttack(char,slot)?{...M.attackOf(char,slot)}:null;
  if(attack)attack.hits??={n:1,gap:4};
  const dur=attack?attack.prep+attack.active+attack.recovery:40,tracks={};for(const k of C.names)if(base[k])tracks[k]=k==='move'?[]:[{f:0,v:base[k],c:'naturel'}];
  return M.cleanAnim({v:1,name,char,slot,dur,loop:false,dims:g.dims,fk:{},base,tracks,markers:[],attack,boxes:[],fx:[],sounds:[],events:[]});
 };
})(Studio);
