'use strict';
// SPARK STUDIO, timeline : lecture au 60e de seconde, poses et pistes, phases d'attaque, zones, effets, sons, événements, repères.
(S=>{
 const C=sparkClips,M=sparkMods,{min,max,abs,round,floor,ceil,hypot}=Math,clamp=S.clamp,HEAD_W=132,RULER=22,ROW=24;
 const tl=S.tl={px:9,x:0,y:0,closed:new Set(['corps'])};
 // ── Lecture.
 S.toggle=(on=!S.play.on,dir)=>{if(on&&S.loose){S.loose=false;S.say('studio.unsaved_pose_discarded_hit_save')}
  S.play.on=on;if(dir)S.play.dir=dir;if(on){const [a,b]=S.span();if(S.play.dir>0&&S.frame>=b)S.frame=a;if(S.play.dir<0&&S.frame<=a)S.frame=b}else S.seek(round(S.frame));S.dirty('transport','time')};
 S.span=()=>S.range||[0,S.doc.dur];
 S.go=f=>{if(S.play.on)S.toggle(false);if(S.loose&&round(f)!==round(S.frame)&&S.auto)S.key();S.seek(round(f))};
 S.jump=dir=>{const l=[...new Set([0,...S.frames(),S.doc.dur])].sort((a,b)=>a-b),f=round(S.frame);S.go((dir<0?l.filter(x=>x<f).at(-1):l.find(x=>x>f))??f)};
 S.advance=dt=>{
  const P=S.play;if(!P.on)return;const [a,b]=S.span(),from=S.frame;let to=from+dt*60*P.speed*P.dir;
  const cross=(x,y)=>{if(P.dir<0||S.mute)return;for(const s of S.doc.sounds)if(s.f>=x&&s.f<y)M.cue({...s,type:'son'},0);for(const e of S.doc.events)if(e.f>=x&&e.f<y)M.cue(e,0)};
  if(to>=b||to<a){if(!P.loop){cross(from,b+1);S.frame=P.dir>0?b:a;S.toggle(false);S.seek(S.frame);return}cross(from,b+1);const n=max(1,b-a);to=a+((to-a)%n+n)%n;cross(a,to)}else cross(from,to);
  S.frame=to;S.pose=S.sample(to);S.dirty('time','frame');
 };
 // ── Lignes affichées.
 const BODY=[['spin','studio.full_body'],['hips','studio.hips'],['torso','studio.torso'],['head','studio.head'],['armL','studio.left_arm'],['armR','studio.right_arm'],['legL','studio.left_leg'],['legR','studio.right_leg'],['ball','studio.ball'],['club','studio.club'],['move','studio.movement_3']];
 function rows(){
  const d=S.doc,out=[];if(d.attack)out.push({kind:'phase',name:'studio.phases'});
  out.push({kind:'keys',track:'*',name:'studio.poses'});
  if(!S.simple){out.push({kind:'fold',id:'corps',name:'studio.body_parts'});if(!tl.closed.has('corps'))for(const [k,name] of BODY)if(d.base[k])out.push({kind:'keys',track:k,name,sub:true})}
  else if(d.tracks.move?.length)out.push({kind:'keys',track:'move',name:'studio.movement_3'});
  if(d.attack){const kinds=S.simple?[['hit hurt safe','studio.boxes']]:[['hit','studio.hitboxes'],['hurt safe','studio.body_boxes']];
   for(const [k,name] of kinds){const l=d.boxes.map((b,i)=>[b,i]).filter(([b])=>k.includes(b.kind)),lanes=[];for(const e of l){let n=lanes.findIndex(q=>q.every(([o])=>o.to<e[0].from||o.from>e[0].to));if(n<0){n=lanes.length;lanes.push([])}lanes[n].push(e)}(lanes.length?lanes:[[]]).forEach((items,i)=>out.push({kind:'boxes',items,name:i?'':name}))}
   if(d.attack.cancel.length||!S.simple)out.push({kind:'cancel',name:'studio.cancels'})}
  out.push({kind:'fx',name:'studio.effects'},{kind:'sounds',name:'studio.sounds'});if(!S.simple||d.events.length)out.push({kind:'events',name:'studio.events'});
  if(d.markers.length)out.push({kind:'markers',name:'studio.markers'});
  return out;
 }
 const framesOf=track=>track==='*'?S.frames({tracks:Object.fromEntries(S.bodyTracks().map(k=>[k,S.doc.tracks[k]||[]]))}):(S.doc.tracks[track]||[]).map(k=>k.f);
 // Clés désignées par la sélection : [piste, clé].
 const picked=(doc=S.doc)=>{const out=[],seen=new Set();for(const id of S.tsel){const [,t,f]=id.split(':');for(const k of t==='*'?S.bodyTracks():[t])for(const o of doc.tracks[k]||[])if(o.f===+f&&!seen.has(k+f)){seen.add(k+f);out.push([k,o])}}return out};
 S.pickedKeys=picked;
 // Déplace des clés : une clé déplacée remplace celle qui occupait déjà l'image d'arrivée.
 function remap(doc,map,duplicate){
  const sel=picked(doc),ids=new Set(sel.map(([k,o])=>k+':'+o.f)),next=new Set();
  for(const k in doc.tracks){const kept=doc.tracks[k].filter(o=>duplicate||!ids.has(k+':'+o.f)),moved=doc.tracks[k].filter(o=>ids.has(k+':'+o.f)).map(o=>({...S.copy(o),f:clamp(round(map(o.f)),0,doc.dur)})),at=new Map();for(const o of [...kept,...moved])at.set(o.f,o);doc.tracks[k]=[...at.values()].sort((a,b)=>a.f-b.f)}
  for(const id of S.tsel){const [a,t,f]=id.split(':');next.add([a,t,clamp(round(map(+f)),0,doc.dur)].join(':'))}return next;
 }
 Object.assign(S.ops,{
  delete(){
   if(S.item){const [type,i]=S.item,list=listOf(type);list?.splice(i,1);S.item=null;S.commit('studio.delete_item');return}
   if(!S.tsel.size){const f=round(S.frame);if(!S.frames().includes(f))return S.say('studio.select_a_pose_in_the');S.tsel.add('k:*:'+f)}
   const sel=new Set(picked().map(([k,o])=>k+':'+o.f));for(const k in S.doc.tracks){const l=S.doc.tracks[k].filter(o=>!sel.has(k+':'+o.f));if(!l.length&&S.doc.tracks[k].length)S.doc.base[k]=S.doc.tracks[k][0].v;S.doc.tracks[k]=l}S.tsel.clear();S.seek(S.frame);S.commit('studio.delete_pose')},
  copy(){if(!S.tsel.size)return S.ops.copyPose();const sel=picked(),f0=min(...sel.map(([,o])=>o.f));S.clip={keys:sel.map(([k,o])=>[k,o.f-f0,S.copy(o)]),dims:S.copy(S.doc.dims)};S.say(tr('studio.poses_copied',{n:new Set(sel.map(([,o])=>o.f)).size}))},
  paste(){
   if(!S.clip?.keys)return S.ops.pastePose();const f=round(S.frame),same=JSON.stringify(S.clip.dims)===JSON.stringify(S.doc.dims),last=max(...S.clip.keys.map(([,d])=>d));
   if(f+last>S.doc.dur&&!S.doc.attack)S.doc.dur=f+last;S.tsel.clear();
   const whole=new Map();for(const [k,d,o] of S.clip.keys)(whole.get(d)||whole.set(d,{}).get(d))[k]=o;
   for(const [d,part] of whole){if(f+d>S.doc.dur)continue;const base=C.sample(S.doc,f+d),p={...base};for(const k in part)if(S.doc.base[k])p[k]=part[k].v;const q=same?p:C.adapt(p,S.clip.dims,S.doc.dims);for(const k in part)if(S.doc.base[k]){S.putKey(k,f+d,q[k]);S.doc.tracks[k].find(o=>o.f===f+d).c=part[k].c}S.tsel.add('k:*:'+(f+d))}
   S.seek(f);S.commit('studio.paste_poses')},
  duplicate(){if(S.item){const [type,i]=S.item,l=listOf(type),o=S.copy(l[i]);if(o.f!=null)o.f=min(S.doc.dur,o.f+4);l.push(o);S.item=[type,l.length-1];S.commit('studio.duplicate_item');return}
   if(!S.tsel.size)S.tsel.add('k:*:'+(S.frames().filter(x=>x<=S.frame).at(-1)??0));const fs=picked().map(([,o])=>o.f);if(!fs.length)return S.say('studio.select_a_pose_in_the');const a=min(...fs),b=max(...fs),to=round(S.frame)>b?round(S.frame):b+max(4,min(8,b-a+4));
   if(!S.doc.attack&&to+b-a>S.doc.dur)S.doc.dur=to+b-a;if(to>S.doc.dur)return S.say('studio.no_room_after_this_point');S.tsel=remap(S.doc,f=>f-a+to,true);S.go(to);S.commit('studio.duplicate_poses')},
  selectAll(){S.tsel=new Set(framesOf('*').map(f=>'k:*:'+f));S.item=null;S.dirty('time','right')},
  marker(){S.doc.markers.push({f:round(S.frame),name:tr('studio.marker_n',{n:S.doc.markers.length+1})});S.item=['marker',S.doc.markers.length-1];S.commit('studio.add_marker')},
  rangeIn(){const [,b]=S.span();S.range=[min(round(S.frame),b-1),b];S.dirty('time')},rangeOut(){const [a]=S.span();S.range=[a,max(round(S.frame),a+1)];S.dirty('time')},rangeAll(){S.range=null;S.dirty('time')},
  fit(){const w=(cv?.clientWidth||900)-HEAD_W-30;tl.px=clamp(w/S.doc.dur,1.2,40);tl.x=0;S.dirty('time')}
 });
 const listOf=type=>({box:S.doc.boxes,fx:S.doc.fx,sound:S.doc.sounds,event:S.doc.events,marker:S.doc.markers,cancel:S.doc.attack?.cancel})[type];
 S.listOf=listOf;S.pickItem=(type,i)=>{S.item=[type,i];S.tsel.clear();S.dirty('time','right')};S.unpick=()=>{S.item=null};
 // Courbe des clés choisies, ou de la pose courante.
 S.setCurve=c=>{let sel=picked();if(!sel.length){const f=S.frames().filter(x=>x<=S.frame).at(-1)??0;S.tsel.add('k:*:'+f);sel=picked()}for(const [,o] of sel)o.c=S.copy(c);S.seek(S.frame);S.commit('studio.change_speed')};
 S.curveNow=()=>{const sel=picked();if(sel.length)return sel[0][1].c;const l=S.doc.tracks.hips||[];return l.filter(o=>o.f<=S.frame).at(-1)?.c||'naturel'};
 // ── Dessin.
 let cv,g,layout=[],zones=[];
 const X=f=>HEAD_W+12+(f-tl.x)*tl.px,F=x=>(x-HEAD_W-12)/tl.px+tl.x;
 const colors={hit:'#ff4d4d',hurt:'#4fd06a',safe:'#e9e6dc'};
 function draw(){
  if(!cv)return;const k=devicePixelRatio||1,W=cv.clientWidth,H=cv.clientHeight;if(!W||!H)return;if(cv.width!==round(W*k)||cv.height!==round(H*k)){cv.width=round(W*k);cv.height=round(H*k)}
  g.setTransform(k,0,0,k,0,0);g.fillStyle='#1b1c21';g.fillRect(0,0,W,H);const d=S.doc,n=d.dur;if(S.play.on){const x=X(S.frame);if(x>W-40||x<HEAD_W)tl.x=max(0,S.frame-4)}
  layout=rows();const all=RULER+layout.length*ROW;tl.y=clamp(tl.y,0,max(0,all-H+6));zones=[];
  g.save();g.beginPath();g.rect(HEAD_W,0,W-HEAD_W,H);g.clip();
  g.fillStyle='#212329';g.fillRect(X(0),RULER,n*tl.px,H);
  const [ra,rb]=S.span();if(S.range){g.fillStyle='#ff6a1a14';g.fillRect(X(ra),RULER,(rb-ra)*tl.px,H)}
  const every=[1,2,5,10,20,30,60,120].find(v=>v*tl.px>=46)||240,small=tl.px>=6?1:every>=10?every/5:every/2;
  for(let f=0;f<=n;f+=small){const x=X(f);if(x<HEAD_W||x>W)continue;const big=f%every===0;g.strokeStyle=big?'#3a3d46':'#282a31';g.lineWidth=1;g.beginPath();g.moveTo(x+.5,big?RULER-8:RULER);g.lineTo(x+.5,H);g.stroke()}
  layout.forEach((r,i)=>{const y=RULER+i*ROW-tl.y,mid=y+ROW/2;if(y>H||y<-ROW)return;g.strokeStyle='#15161a';g.beginPath();g.moveTo(HEAD_W,y+ROW-.5);g.lineTo(W,y+ROW-.5);g.stroke();
   const bar=(a,b,color,on,text,alpha=.85)=>{const x=X(a),w=max(6,(b-a)*tl.px);g.globalAlpha=alpha;g.fillStyle=color;g.beginPath();g.roundRect(x,y+4,w,ROW-8,4);g.fill();g.globalAlpha=1;if(on){g.strokeStyle='#fff';g.lineWidth=2;g.stroke()}if(text&&w>26){g.save();g.beginPath();g.rect(x,y,w,ROW);g.clip();const n=parseInt(color.slice(1),16);g.fillStyle=(n>>16)*.3+(n>>8&255)*.59+(n&255)*.11<110?'#fff':'#121316';g.font='600 11px system-ui';g.textAlign='left';g.textBaseline='middle';g.fillText(tr(text),x+6,mid+.5);g.restore()}};
   const diamond=(f,color,on,hold)=>{const x=X(f),s=on?7:5.5;g.fillStyle=on?'#fff':color;g.beginPath();if(hold)g.rect(x-s*.8,mid-s*.8,s*1.6,s*1.6);else{g.moveTo(x,mid-s);g.lineTo(x+s,mid);g.lineTo(x,mid+s);g.lineTo(x-s,mid)}g.closePath();g.fill();g.strokeStyle=on?'#ff6a1a':'#121316';g.lineWidth=on?2.5:1;g.stroke()};
   if(r.kind==='phase'){
    const A=d.attack,a=A.prep,b=a+A.active;bar(0,a,'#f0c23b',false,'studio.startup_n'+'|'+a);bar(a,b,'#ff5050',false,'studio.active_n'+'|'+A.active);bar(b,n,'#5b98ff',false,'studio.recovery_n'+'|'+A.recovery);
    for(const [key,f] of [['prep',a],['active',b],['recovery',n]])zones.push({x:X(f)-6,y,w:12,h:ROW,phase:key,cursor:'ew-resize'});
   }else if(r.kind==='keys'){
    const fs=framesOf(r.track);g.strokeStyle='#4a4d57';g.lineWidth=2;if(fs.length>1){g.beginPath();g.moveTo(X(fs[0]),mid);g.lineTo(X(fs.at(-1)),mid);g.stroke()}
    for(const f of fs){const id='k:'+r.track+':'+f,on=S.tsel.has(id)||r.track!=='*'&&S.tsel.has('k:*:'+f),step=(S.doc.tracks[r.track==='*'?'hips':r.track]||[]).find(o=>o.f===f)?.c==='step';diamond(f,r.track==='*'?'#ffb067':'#c9b28f',on,step);zones.push({x:X(f)-8,y,w:16,h:ROW,key:id,f,cursor:'grab'})}
    const sel=[...S.tsel].filter(id=>id.startsWith('k:'+r.track+':')).map(id=>+id.split(':')[2]);if(sel.length>1){const a=min(...sel),b=max(...sel);g.fillStyle='#ff6a1a';g.fillRect(X(b)+11,y+4,5,ROW-8);zones.unshift({x:X(b)+8,y,w:12,h:ROW,stretch:[a,b],cursor:'ew-resize'})}
   }else if(r.kind==='boxes'){
    for(const [b,i] of r.items){const on=S.item?.[0]==='box'&&S.item[1]===i;bar(b.from,b.to+1,colors[b.kind],on,b.name||S.names[b.a]||'studio.box');span('box',i,b.from,b.to+1,y)}
   }else if(r.kind==='cancel')(d.attack.cancel).forEach((b,i)=>{bar(b.from,b.to+1,'#7fd13b',S.item?.[0]==='cancel'&&S.item[1]===i,b.hit?'studio.on_hit':'studio.always');span('cancel',i,b.from,b.to+1,y)});
   else if(r.kind==='fx')d.fx.forEach((e,i)=>{const len=e.life/e.speed;bar(e.f,e.f+len,vfx.palettes[M.TEINTES[e.pal]??e.pal]?.[1]||'#c08bff',S.item?.[0]==='fx'&&S.item[1]===i,M.fxTypes[e.type][0]);zones.push({x:X(e.f)+len*tl.px-5,y,w:10,h:ROW,item:['fx',i],edge:'life',cursor:'ew-resize'},{x:X(e.f),y,w:max(8,len*tl.px),h:ROW,item:['fx',i],cursor:'grab'})});
   else for(const [type,list,color,text] of [['sound',d.sounds,'#63d2c6',s=>s.name.replace(/^perso:/,'')],['event',d.events,'#b07cff',e=>e.type==='secousse'?'studio.shake':'studio.rumble'],['marker',d.markers,'#ffffff',m=>m.name]])if(r.kind===type+'s')list.forEach((o,i)=>{const on=S.item?.[0]===type&&S.item[1]===i;bar(o.f,o.f+max(3,58/tl.px),color,on,text(o),.8);zones.push({x:X(o.f)-2,y,w:max(14,60),h:ROW,item:[type,i],cursor:'grab'})});
  });
  g.fillStyle='#17181c';g.fillRect(HEAD_W,0,W,RULER);g.font='600 11px system-ui';g.textAlign='center';g.textBaseline='middle';
  for(let f=0;f<=n;f+=every){g.fillStyle='#b8b3a6';g.fillText(f,X(f),RULER/2)}
  if(S.range){g.fillStyle='#ff6a1a';g.fillRect(X(ra),RULER-4,(rb-ra)*tl.px,4)}
  g.fillStyle='#ffffff30';g.fillRect(X(n),0,2,H);if(!d.attack)zones.push({x:X(n)-5,y:0,w:11,h:RULER,end:true,cursor:'ew-resize'});
  const x=X(S.frame);g.fillStyle='#ff6a1a';g.fillRect(x-1,0,2,H);g.beginPath();g.roundRect(x-17,2,34,17,5);g.fill();g.fillStyle='#fff';g.font='700 11px system-ui';g.fillText(round(S.frame),x,11);
  if(box){g.strokeStyle='#ff6a1a';g.fillStyle='#ff6a1a22';g.lineWidth=1;const [a,b,c,e]=box;g.fillRect(a,b,c-a,e-b);g.strokeRect(a,b,c-a,e-b)}
  g.restore();
  g.fillStyle='#212329';g.fillRect(0,0,HEAD_W,H);g.textAlign='left';
  layout.forEach((r,i)=>{const y=RULER+i*ROW-tl.y,mid=y+ROW/2;if(y<RULER-ROW)return;g.fillStyle=r.kind==='fold'?'#2b2e36':'#212329';g.fillRect(0,y,HEAD_W,ROW-1);g.fillStyle=r.kind==='fold'?'#ffb067':r.sub?'#b8b3a6':'#f2ead9';g.font=(r.sub?'500':'600')+' 12px system-ui';g.fillText((r.kind==='fold'?(tl.closed.has(r.id)?'▸ ':'▾ '):'')+tr(r.name),r.sub?20:10,mid,HEAD_W-22);if(r.kind==='fold')zones.push({x:0,y,w:HEAD_W,h:ROW,fold:r.id,cursor:'pointer'});else if(r.kind==='keys')zones.push({x:0,y,w:HEAD_W,h:ROW,row:r.track,cursor:'pointer'})});
  g.fillStyle='#17181c';g.fillRect(0,0,HEAD_W,RULER);
 }
 const span=(type,i,a,b,y)=>zones.push({x:X(a)-5,y,w:9,h:ROW,item:[type,i],edge:'from',cursor:'ew-resize'},{x:X(b)-5,y,w:10,h:ROW,item:[type,i],edge:'to',cursor:'ew-resize'},{x:X(a),y,w:(b-a)*tl.px,h:ROW,item:[type,i],cursor:'grab'});
 S.panel('time',()=>draw());
 // ── Manipulation.
 let drag=null,box=null;S.busy=()=>!!drag;
 S.mountTime=el=>{
  cv=el;g=el.getContext('2d');const at=e=>{const r=el.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]},hit=(x,y)=>zones.find(z=>x>=z.x&&x<=z.x+z.w&&y>=z.y&&y<=z.y+z.h&&(x>=HEAD_W||z.x<HEAD_W));
  el.addEventListener('contextmenu',e=>e.preventDefault());
  el.addEventListener('pointerdown',e=>{
   if(e.button===1||e.button===2){e.preventDefault();drag={pan:true};el.setPointerCapture(e.pointerId);return}if(e.button)return;const [x,y]=at(e),z=hit(x,y);el.setPointerCapture(e.pointerId);document.activeElement?.blur?.();
   if(z?.fold){tl.closed.has(z.fold)?tl.closed.delete(z.fold):tl.closed.add(z.fold);draw();return}
   if(z?.row){S.tsel=new Set(framesOf(z.row).map(f=>'k:'+z.row+':'+f));S.item=null;S.dirty('time','right');return}
   if(S.play.on&&(z||y<RULER))S.toggle(false);
   const base=JSON.stringify(S.doc),f0=F(x);
   if(z?.end){drag={label:'studio.duration',move:f=>{S.doc=JSON.parse(base);S.setDur(max(1,JSON.parse(base).dur+f-f0),drag.e.altKey)}};return}
   if(y<RULER){drag={scrub:true};S.go(clamp(F(x),0,S.doc.dur));return}
   if(z?.phase){const was=S.doc.attack[z.phase];drag={label:'studio.change_phase_length',move:f=>{S.doc=JSON.parse(base);S.setPhase(z.phase,was+f-f0)}};return}
   if(z?.stretch){const [a,b]=z.stretch,sel=new Set(S.tsel);drag={label:'studio.stretch_poses',move:f=>{S.doc=JSON.parse(base);S.tsel=new Set(sel);const k=max(.05,(b-a+f-f0)/(b-a)),end=a+(b-a)*k;if(end>S.doc.dur&&!S.doc.attack)S.doc.dur=ceil(end);S.tsel=remap(S.doc,v=>a+(v-a)*k);S.seek(S.frame)}};return}
   if(z?.key){
    if(e.ctrlKey||e.shiftKey){S.tsel.has(z.key)?S.tsel.delete(z.key):S.tsel.add(z.key)}else if(!S.tsel.has(z.key)){S.tsel=new Set([z.key])}S.item=null;S.go(z.f);
    const sel=new Set(S.tsel),copy=e.altKey;drag={label:copy?'studio.duplicate_poses':'studio.move_pose_in_time',move:f=>{const d=round(f-f0);if(!d&&!drag.moved)return;drag.moved=true;S.doc=JSON.parse(base);S.tsel=new Set(sel);S.tsel=remap(S.doc,v=>v+d,copy);S.seek(clamp(z.f+d,0,S.doc.dur))}};S.dirty('right','time');return}
   if(z?.item){
    const [type,i]=z.item;S.pickItem(type,i);const o=S.copy(listOf(type)[i]),n=S.doc.dur;
    drag={label:'studio.move_item',move:f=>{const d=round(f-f0),t=listOf(type)[i];if(!d&&!drag.moved)return;drag.moved=true;
     if(z.edge==='life')t.life=max(1,round((o.life/o.speed+d)*o.speed));else if(z.edge==='from')t.from=clamp(o.from+d,0,o.to);else if(z.edge==='to')t.to=clamp(o.to+d,o.from,n);
     else if(o.from!=null){const s=clamp(d,-o.from,n-o.to);t.from=o.from+s;t.to=o.to+s}else t.f=clamp(o.f+d,0,n)}};return}
   drag={box:[x,y],keep:e.ctrlKey||e.shiftKey?new Set(S.tsel):new Set()};if(!e.ctrlKey&&!e.shiftKey){S.tsel.clear();S.item=null}S.dirty('time','right');
  });
  el.addEventListener('pointermove',e=>{
   const [x,y]=at(e);if(!drag){const z=hit(x,y);el.style.cursor=z?.cursor||(y<RULER?'ew-resize':'default');return}
   drag.e=e;if(drag.pan){tl.x=max(-2,tl.x-e.movementX/tl.px);tl.y-=e.movementY;S.dirty('time');return}
   if(drag.scrub){S.go(clamp(F(x),0,S.doc.dur));return}
   if(drag.box){box=[...drag.box,x,y];const [a,b]=[min(box[0],x),max(box[0],x)],[c,d]=[min(box[1],y),max(box[1],y)];S.tsel=new Set(drag.keep);for(const z of zones)if(z.key&&z.x+8>=a&&z.x+8<=b&&z.y+ROW/2>=c&&z.y+ROW/2<=d)S.tsel.add(z.key);S.dirty('time');return}
   drag.move?.(F(x));S.dirty('time','frame');
  });
  const end=()=>{const d=drag;drag=null;if(!d)return;if(d.box){const [x]=d.box;if(!box)S.go(clamp(F(x),0,S.doc.dur));box=null;S.dirty('time','right');return}if(d.label){S.commit(d.label);S.dirty()}};
  el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
  el.addEventListener('wheel',e=>{e.preventDefault();const [x]=at(e);if(e.shiftKey||abs(e.deltaX)>abs(e.deltaY)){tl.x=max(-2,tl.x+(e.deltaX||e.deltaY)/tl.px*.6)}else if(e.altKey)tl.y+=e.deltaY*.5;else{const f=F(x);tl.px=clamp(tl.px*Math.exp(-e.deltaY*.0015),1,46);tl.x=max(-2,f-(x-HEAD_W-12)/tl.px)}S.dirty('time')},{passive:false});
 };
})(Studio);
