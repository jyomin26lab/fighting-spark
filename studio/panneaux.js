'use strict';
// SPARK STUDIO, panneaux : briques d'interface, panneau de gauche (personnages, animations, squelette), propriétés de droite.
(S=>{
 const C=sparkClips,M=sparkMods,T=THREE,{min,max,round,abs,PI}=Math,D=PI/180,clamp=S.clamp;
 // ── Briques. el('button.primary',{onclick},…enfants) : les textes et les bulles passent par tr() ici, le reste du studio ne manipule que des clés.
 const el=S.el=(tag,props={},...kids)=>{const [name,...cls]=tag.split('.'),o=document.createElement(name||'div');if(cls.length)o.className=cls.join(' ');
  for(const [k,v] of Object.entries(props)){if(v==null||v===false)continue;if(k.startsWith('on'))o[k]=v;else if(k==='style')o.style.cssText=v;else if(['value','checked','disabled','textContent'].includes(k))o[k]=v;else o.setAttribute(k,v===true?'':['title','aria-label','placeholder'].includes(k)?tr(v):v)}
  o.append(...kids.flat(9).filter(x=>x!=null&&x!==false).map(x=>tr(x)));return o};
 const paths={undo:'M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3',redo:'m15 14 5-5-5-5M20 9H10a6 6 0 0 0 0 12h3',play:'M7 4v16l13-8z!',pause:'M7 4h4v16H7zM14 4h4v16h-4z!',back:'M17 4v16L4 12z!',first:'M6 5v14M19 5v14L8 12z',last:'M18 5v14M5 5v14l11-7z',prev:'m15 5-7 7 7 7',next:'m9 5 7 7-7 7',
  loop:'M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3',key:'M12 3l8 9-8 9-8-9z',move:'M12 2v20M2 12h20M12 2l-3 3M12 2l3 3M12 22l-3-3M12 22l3-3M2 12l3-3M2 12l3 3M22 12l-3-3M22 12l-3 3',rotate:'M20 12a8 8 0 1 1-2.5-5.8M20 3v5h-5',
  lock:'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',open:'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 6.8-1.2',copy:'M9 9h11v11H9zM5 15H4V4h11v1',paste:'M8 4h8v3H8zM8 5H5v16h14V5h-3',mirror:'M12 3v18M9 7 3 17h6zM15 7l6 10h-6z',trash:'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',plus:'M12 5v14M5 12h14',minus:'M5 12h14',
  save:'M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6',eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6',grid:'M4 4h16v16H4zM4 10h16M4 15h16M10 4v16M15 4v16',onion:'M9 4a6 6 0 1 0 0 12A6 6 0 0 0 9 4zM15 8a6 6 0 1 1-6 6',trail:'M3 18c5 0 4-10 9-10s4 6 9 6M12 8h.01M21 14h.01',image:'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h.01',
  bolt:'M13 2 5 14h6l-1 8 8-12h-6z',target:'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6',sound:'M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11',home:'M4 11l8-7 8 7v9h-5v-6H9v6H4z',full:'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',flag:'M6 21V4h12l-3 4 3 4H6',fold:'m6 9 6 6 6-6',help:'M9 9a3 3 0 1 1 4 2.8c-.8.4-1 1-1 2.2M12 18h.01',guard:'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',reset:'M4 12a8 8 0 1 0 2.5-5.8M4 3v5h5',swap:'M4 8h14l-3-3M20 16H6l3 3',film:'M4 5h16v14H4zM8 5v14M16 5v14M4 9h4M4 15h4M16 9h4M16 15h4'};
 const icon=S.icon=(n,size=18)=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg'),d=paths[n]||'',fill=d.endsWith('!');for(const [k,v] of Object.entries({viewBox:'0 0 24 24',width:size,height:size,fill:fill?'currentColor':'none',stroke:'currentColor','stroke-width':2,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}))s.setAttribute(k,v);const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',d.replace('!',''));s.append(p);return s};
 // tip : bulle au survol, nom lu par les lecteurs d'écran.
 const btn=S.btn=(ic,text,onclick,{tip,on,cls='',disabled,id}={})=>el('button'+(cls?'.'+cls.split(' ').join('.'):'')+(text?'':'.icon'),{type:'button',onclick,title:tip||(text?null:''),'aria-label':text||tip,'aria-pressed':on==null?null:String(!!on),disabled,'data-id':id},ic&&icon(ic),text);
 const section=S.section=(name,...kids)=>{const id='s:'+name,shut=closed.has(id);return el('section',{},el('button.head',{type:'button','aria-expanded':String(!shut),onclick:()=>{closed.has(id)?closed.delete(id):closed.add(id);S.dirty('right','left')}},name,icon('fold',14)),shut?null:el('div.body',{},...kids))};
 const closed=S.closed=new Set();
 // Curseur et nombre liés. set : effet immédiat ; l'historique ne retient que le relâchement.
 const slider=S.slider=(name,get,set,lo,hi,step=.01,{unit='',tip,label=name}={})=>{
  const v=()=>+(+get()).toFixed(4),r=el('input',{type:'range',min:lo,max:hi,step,'aria-label':name}),n=el('input',{type:'number',step,'aria-label':tr(name)+(unit?' ('+tr(unit)+')':'')}),show=()=>{r.value=v();n.value=+v().toFixed(step>=1?0:2)};show();
  r.oninput=()=>{set(+r.value);n.value=+(+r.value).toFixed(2);S.dirty('time')};r.onchange=()=>S.done(label);
  n.onchange=()=>{if(n.value!==''&&Number.isFinite(+n.value)){set(clamp(+n.value,lo,hi));S.done(label)}show()};
  return el('label.slide',{title:tip},el('span',{},name),n,unit?el('i',{},unit):null,r)};
 const check=S.check=(name,get,set,{tip,label=name,quiet}={})=>el('label.check',{title:tip},el('input',{type:'checkbox',checked:get(),onchange:e=>{set(e.target.checked);quiet?S.dirty():S.commit(label)}}),name);
 const choice=S.choice=(name,list,get,set,{label=name,quiet}={})=>el('label.pick',{},name&&el('span',{},name),el('select',{'aria-label':name||label,value:get(),onchange:e=>{set(e.target.value);quiet?S.dirty():S.commit(label)}},list.map(([v,t])=>el('option',{value:v,selected:String(v)===String(get())},t))));
 const segments=S.segments=(list,get,set,name)=>el('div.seg',{role:'group','aria-label':name},list.map(([v,t,tip])=>el('button',{type:'button',title:tip,'aria-pressed':String(v===get()),onclick:()=>{set(v);S.dirty()}},t)));
 const input=S.input=(name,get,set,label=name)=>el('label.pick',{},el('span',{},name),el('input',{type:'text',value:get(),maxlength:60,onchange:e=>{set(e.target.value.trim()||get());S.commit(label)}}));
 // Un panneau redessiné garde sa position, et le contrôle actif reste actif au clavier.
 const fill=S.fill=(box,...kids)=>{if(!box)return;const a=document.activeElement,inside=box.contains(a),all=inside?[...box.querySelectorAll('button,input,select')]:[],i=all.indexOf(a),top=box.scrollTop;box.replaceChildren(...kids.flat(9).filter(x=>x!=null&&x!==false));box.scrollTop=top;if(inside&&i>=0)box.querySelectorAll('button,input,select')[i]?.focus({preventScroll:true})};
 // ── Gauche.
 S.tab='perso';
 S.panel('left',()=>{
  const box=S.ui.left;if(!box)return;const d=S.doc;
  const tabs=el('div.tabs',{role:'tablist'},[['perso','studio.fighters'],['anims','studio.animations'],['corps','studio.skeleton']].map(([k,n])=>el('button',{type:'button',role:'tab','aria-selected':String(S.tab===k),onclick:()=>{S.tab=k;S.dirty('left')}},n)));
  if(S.tab==='perso')fill(box,tabs,el('div.cards',{},roster.map(f=>el('button.card',{type:'button','aria-pressed':String(f.id===d.char),onclick:()=>S.openSlot(f.id,d.slot&&(M.postures[d.slot]||M.isAttack(f.id,d.slot))?d.slot:'idle')},face(f.id),el('b',{},f.name),el('small',{},f.sport||f.style||'')))),
   el('p.hint',{},'studio.click_a_fighter_to_open'));
  else if(S.tab==='anims')fill(box,tabs,el('div.row',{},S.btn('film','studio.library',()=>S.library(),{cls:'primary wide',tip:'studio.every_animation_as_moving_thumbnails'})),el('div.row',{},S.btn('plus','studio.new_animation',()=>S.newAnim(),{cls:'wide'})),animList());
  else{
   const joint=(k,name,deep)=>el('button.joint'+(deep?'.deep':''),{type:'button','aria-pressed':String(S.sel===k),onclick:()=>{S.sel=k;S.dirty()}},el('i',{style:'background:'+(k.includes('L')&&k!=='ball'?'#6fb7ff':k.includes('R')?'#ff9d5c':'#f2ead9')}),name);
   fill(box,tabs,joint('body','studio.full_body'),joint('hips','studio.hips'),joint('torso','studio.torso',1),joint('head','studio.head',1),Object.keys(C.limbs).map(l=>[el('div.limb',{},el('b',{},S.names[l]),segments([[false,'IK','studio.pull_the_hand_or_foot'],[true,'FK','studio.rotate_each_joint_one_after']],()=>S.fk(l),v=>{S.setFk(l,v)},S.names[l]),btn(S.locks[l]?'lock':'open','',()=>{S.locks[l]=!S.locks[l];S.dirty()},{tip:S.locks[l]?'studio.locked_stays_put_when_the':'studio.free_follows_the_body',on:S.locks[l]})),
     joint(l+'.s',S.names[l+'.s'],1),joint(l+'.k',S.names[l+'.k'],1),joint(l+'.e',S.names[l+'.e'],1)]),['ball','club'].filter(k=>d.base[k]).map(k=>joint(k,S.names[k])));
  }
 });
 S.setFk=(l,v)=>{if(v)S.doc.fk[l]=true;else delete S.doc.fk[l];S.commit(v?'studio.free_rotation_fk':'studio.guided_limb_ik')};
 const face=id=>{const c=el('canvas',{width:96,height:96});S.portrait(id,c);return c};
 function animList(){
  const d=S.doc,groups=new Map();for(const [k,name,cat] of M.slotsOf(d.char)){if(!groups.has(cat))groups.set(cat,[]);groups.get(cat).push([k,name])}
  const own=[...S.drafts.values()].filter(a=>a.char===d.char&&!a.slot);
  return [own.length?section('studio.my_animations',own.map(a=>el('button.joint',{type:'button','aria-pressed':String(a.uid===d.uid),onclick:()=>S.load(S.copy(a))},a.name))):null,
   [...groups].map(([cat,list])=>section(cat,list.map(([k,name])=>el('button.joint',{type:'button','aria-pressed':String(d.slot===k),onclick:()=>S.openSlot(d.char,k)},S.applied.get(M.slotKey(d.char,k))?el('i',{style:'background:#ff6a1a',title:'studio.changed_in_the_game'}):el('i',{style:'background:#4a4d57'}),name))))];
 }
 // ── Droite : dépend du mode et de ce qui est choisi.
 S.panel('right',()=>{const box=S.ui.right;if(!box)return;const make=S.pages[S.mode]||S.pages.pose;fill(box,S.item&&S.mode!=='model'&&S.mode!=='test'?itemPage():null,make())});
 // Angles d'une partie, en degrés, dans l'ordre penché / tourné / incliné.
 const eul=()=>{const s=S.sel.split('.')[0],p=S.pose,q=C.limbs[s]?C.quat(p[s],6):s==='hips'?C.quat(p.hips,3):s==='ball'||s==='club'?C.quat(p[s],3):C.quat(p[s]),e=new T.Euler().setFromQuaternion(q,'YXZ');return [e.x/D,e.y/D,e.z/D]};
 const setEul=(i,v)=>{const e=eul(),old=new T.Quaternion().setFromEuler(new T.Euler(e[0]*D,e[1]*D,e[2]*D,'YXZ'));e[i]=v;const q=new T.Quaternion().setFromEuler(new T.Euler(e[0]*D,e[1]*D,e[2]*D,'YXZ')).multiply(old.invert());S.pose=S.turn(S.pose,S.sel,q);S.unsaved=true};
 const pos=(i,name)=>slider(name,()=>S.gripAt(S.sel).getComponent(i),v=>{const g=S.gripAt(S.sel);g.setComponent(i,v);S.pose=S.pull(S.pose,S.sel,S.toPose(g));S.unsaved=true},-2.5,i===1?3:2.5,.01,{label:'studio.position_of'+'|'+name});
 const actions=()=>section('studio.pose',el('div.grid2',{},
  btn('copy','studio.copy',S.ops.copyPose,{tip:'studio.copy_pose_ctrl_c'}),btn('paste','studio.paste',S.ops.pastePose,{tip:'studio.paste_pose_ctrl_v'}),
  btn('mirror','studio.mirror',S.ops.mirror,{tip:'studio.swaps_left_and_right'}),btn('guard','studio.guard',S.ops.guard,{tip:'studio.go_back_to_the_guard'}),
  btn('prev','studio.previous',()=>S.ops.neighbour(-1),{tip:'studio.copy_the_previous_pose_here'}),btn('next','studio.next',()=>S.ops.neighbour(1),{tip:'studio.copy_the_next_pose_here'}),
  btn('swap','studio.swap',S.ops.swap,{tip:'studio.swap_two_poses_selected_in'}),btn('reset','studio.original',S.ops.original,{tip:'studio.the_games_original_pose_at'})),
  el('div.row',{},btn('save','studio.keep_this_pose',()=>S.keepPose(),{cls:'wide',tip:'studio.add_it_to_your_pose'})),
  S.poses.length?el('div.chips',{},S.poses.map((p,i)=>el('span.chip',{},el('button',{type:'button',title:'studio.apply_this_pose',onclick:()=>S.usePose(p)},p.name),el('button',{type:'button','aria-label':tr('studio.remove',{name:p.name}),onclick:()=>S.dropPose(i)},'×')))):null);
 S.poses=[];
 const selected=()=>{
  if(!S.sel)return el('div.empty',{},icon('target',30),el('p',{},'studio.click_a_body_part_and'),el('p.hint',{},'studio.right_click_to_orbit_scroll'));
  const [l,j]=S.sel.split('.'),limb=C.limbs[l],body=S.sel==='body';
  return [section(S.names[S.sel],
   limb?[el('div.row',{},el('span.grow',{},'studio.movement'),segments([[false,'IK'],[true,'FK']],()=>S.fk(l),v=>S.setFk(l,v),'studio.ik_or_fk')),
    el('div.row',{},btn(S.locks[l]?'lock':'open',S.locks[l]?'studio.locked_in_place':'studio.lock_in_place',()=>{S.locks[l]=!S.locks[l];S.dirty()},{on:S.locks[l],cls:'wide',tip:'studio.stays_where_it_is_when'})),
    el('div.row',{},btn('reset',C.isArm(l)?'studio.natural_elbow':'studio.natural_knee',()=>{S.pose=S.natural(S.pose,l);S.posed('studio.natural_bend',[l])},{cls:'wide'}))]:null,
   body?[0,1,2].map(i=>slider(['studio.side_tilt','studio.spin','studio.forward_back_roll'][i],()=>S.pose.spin[i],v=>{S.pose=S.copy(S.pose);S.pose.spin[i]=v;S.unsaved=true},-1080,1080,1,{unit:'°',tip:'studio.360_one_full_turn',label:'studio.rotate_body'})).concat([0,1].map(i=>slider(['studio.forward','studio.height'][i],()=>S.pose.move[i],v=>{S.pose=S.copy(S.pose);S.pose.move[i]=v;S.unsaved='move'},-8,8,.05,{label:'studio.move_fighter'}))):null),
  body?null:section('studio.position',['studio.forward_back','studio.height','studio.depth'].map((n,i)=>pos(i,n))),
  body?null:section('studio.rotation',['studio.pitch','studio.yaw','studio.roll'].map((n,i)=>slider(n,()=>eul()[i],v=>setEul(i,v),-180,180,1,{unit:'°',label:'studio.rotation_of'+'|'+S.names[S.sel]})))];
 };
 const helpers=()=>section('studio.helpers',check('studio.auto_key',()=>S.auto,v=>S.auto=v,{quiet:true,tip:'studio.every_move_you_make_is'}),check('studio.feet_on_the_ground',()=>S.ground,v=>S.ground=v,{quiet:true,tip:'studio.feet_never_sink_into_the'}),check('studio.stay_on_the_fight_plane',()=>S.flat,v=>S.flat=v,{quiet:true,tip:'studio.depth_stays_fixed'}),check('studio.joint_limits',()=>S.limits.on,v=>S.limits.on=v,{quiet:true}),
  slider('studio.influence_on_nearby_poses',()=>S.soft,v=>{S.soft=v},0,60,1,{unit:'studio.unit_frames',tip:'studio.game_animations_have_lots_of'}),
  S.simple?null:['elbow','knee','torso','head'].map(k=>slider({elbow:'studio.elbow_max_bend',knee:'studio.knee_max_bend',torso:'studio.torso_max_lean',head:'studio.head_max_turn'}[k],()=>S.limits[k],v=>S.limits[k]=v,...(k==='elbow'||k==='knee'?[8,90]:[10,180]),1,{unit:'°'})));
 // ── Vitesse du mouvement.
 const presets=[['naturel','studio.natural'],['anticipation','studio.anticipation'],['explosion','studio.explosive_burst'],['impact','studio.sharp_impact'],['garde','studio.back_to_guard'],['lourd','studio.heavy'],['rapide','studio.fast'],['aerien','studio.airy'],['rotation','studio.steady_spin']],plain=[['lin','studio.linear'],['step','studio.hold'],['in','studio.ease_in'],['out','studio.ease_out'],['io','studio.ease_in_and_out']];
 const drawCurve=(c,w=64,h=40)=>{const cv=el('canvas',{width:w*2,height:h*2,style:`width:${w}px;height:${h}px`}),g=cv.getContext('2d');g.scale(2,2);g.strokeStyle='#ffb067';g.lineWidth=2;g.beginPath();for(let i=0;i<=30;i++){const t=i/30,v=c==='step'?+(t===1):C.ease(c,t),x=5+t*(w-10),y=h-8-v*(h-16);i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();return cv};
 function curvePage(){
  const now=S.curveNow(),same=k=>JSON.stringify(k)===JSON.stringify(now),card=([k,n])=>el('button.curve',{type:'button','aria-pressed':String(same(k)),onclick:()=>S.setCurve(k)},drawCurve(k),n);
  return [section('studio.speed_to_next_pose',el('div.grid3',{},presets.map(card)),S.simple?null:el('div.grid3',{},plain.map(card))),S.simple?null:section('studio.custom_curve',editor(now))];
 }
 function editor(now){
  const c=Array.isArray(now)?[...now]:[...(C.eases[now]||[.33,.33,.67,.67])],w=236,h=190,cv=el('canvas',{width:w*2,height:h*2,style:`width:${w}px;height:${h}px;touch-action:none`,'aria-label':'studio.speed_curve_drag_the_two'}),g=cv.getContext('2d'),X=v=>20+v*(w-40),Y=v=>h-45-v*(h-90);g.scale(2,2);let held=-1;
  const paint=()=>{g.clearRect(0,0,w,h);g.fillStyle='#17181c';g.fillRect(0,0,w,h);g.strokeStyle='#3a3d46';g.strokeRect(X(0),Y(1),X(1)-X(0),Y(0)-Y(1));g.strokeStyle='#6a6e7a';for(const [a,b,x,y] of [[0,0,c[0],c[1]],[1,1,c[2],c[3]]]){g.beginPath();g.moveTo(X(a),Y(b));g.lineTo(X(x),Y(y));g.stroke()}
   g.strokeStyle='#ffb067';g.lineWidth=2.5;g.beginPath();g.moveTo(X(0),Y(0));g.bezierCurveTo(X(c[0]),Y(c[1]),X(c[2]),Y(c[3]),X(1),Y(1));g.stroke();g.lineWidth=1;for(const [x,y] of [[c[0],c[1]],[c[2],c[3]]]){g.fillStyle='#ff6a1a';g.beginPath();g.arc(X(x),Y(y),7,0,7);g.fill()}};
  const at=e=>{const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
  cv.onpointerdown=e=>{const [x,y]=at(e);held=[0,1].sort((a,b)=>Math.hypot(X(c[2*a])-x,Y(c[2*a+1])-y)-Math.hypot(X(c[2*b])-x,Y(c[2*b+1])-y))[0];cv.setPointerCapture(e.pointerId);cv.onpointermove(e)};
  cv.onpointermove=e=>{if(held<0)return;const [x,y]=at(e);c[2*held]=+clamp((x-20)/(w-40),0,1).toFixed(3);c[2*held+1]=+clamp((h-45-y)/(h-90),-.6,1.6).toFixed(3);paint()};cv.onpointerup=()=>{held=-1;S.setCurve(c)};paint();return cv;
 }
 const animPage=()=>[section('studio.animation',input('studio.name',()=>S.doc.name,v=>S.doc.name=v,'studio.name'),S.doc.attack?null:slider('studio.duration',()=>S.doc.dur,v=>{const o=S.doc.dur;if(v!==o)S.setDur(v,false)},1,240,1,{unit:'studio.unit_frames',tip:'studio.60_frames_1_second'}),el('p.hint',{},tr('studio.length_and_poses',{seconds:formatLocalizedNumber(S.doc.dur/60,2),poses:S.frames().length})),check('studio.loop',()=>S.doc.loop,v=>S.doc.loop=v),
   el('div.grid2',{},btn('swap','studio.reverse',S.ops.reverse,{tip:'studio.play_it_backward'}),btn('mirror','studio.mirror_all',S.ops.mirrorAll),btn('trail','studio.smooth_transition',()=>S.ops.bridge('douce'),{tip:'studio.adds_a_pose_between_the'}),btn('bolt','studio.punchy_transition',()=>S.ops.bridge('elan'),{tip:'studio.winds_up_before_the_move'})),
   el('div.row',{},btn('minus','studio.simplify_fewer_poses',()=>S.ops.thin(.16),{cls:'wide',tip:'studio.keeps_the_poses_that_matter'}))),curvePage()];
 S.pages={pose:()=>[selected(),actions(),helpers()],animate:()=>[animPage(),S.sel?selected():null,actions(),helpers()]};
 // ── Élément choisi dans la timeline.
 const jointsList=()=>Object.entries(M.joints).filter(([k])=>k!=='tool'||S.doc.base.ball||S.doc.base.club).map(([k,[,n]])=>[k,n]),im={unit:'studio.unit_frames'};
 S.jointsList=jointsList;
 function itemPage(){
  const [type,i]=S.item,o=S.listOf(type)?.[i],n=S.doc.dur;if(!o){S.item=null;return null}
  const set=(k,f=v=>v)=>v=>{o[k]=f(v)},num=(name,k,lo,hi,step,opt)=>slider(name,()=>o[k],set(k),lo,hi,step,opt),when=()=>choice('studio.trigger',[['always','studio.always'],['hit','studio.only_on_hit']],()=>o.when,set('when')),tail=el('div.grid2',{},btn('copy','studio.duplicate',S.ops.duplicate),btn('trash','studio.delete',S.ops.delete));
  const time=()=>[slider('studio.start',()=>o.from,v=>o.from=min(v,o.to),0,n,1,im),slider('studio.end',()=>o.to,v=>o.to=max(v,o.from),0,n,1,im)];
  if(type==='marker')return section('studio.marker',input('studio.name',()=>o.name,set('name')),num('studio.frame','f',0,n,1),tail);
  if(type==='cancel')return section('studio.cancel_window',time(),check('studio.only_on_hit_2',()=>o.hit,set('hit')),el('p.hint',{},'studio.during_these_frames_another_action'),tail);
  if(type==='sound')return section(tr('studio.sound_of',{name:o.name.replace(/^perso:/,'')}),num('studio.frame','f',0,n,1),num('studio.volume','vol',0,2),num('studio.speed','rate',.25,4),when(),btn('sound','studio.play',()=>{audioOn();M.cue({...o,type:'son'},0)},{cls:'wide'}),tail);
  if(type==='event')return section(o.type==='secousse'?'studio.camera_shake':'studio.controller_rumble',num('studio.frame','f',0,n,1),num('studio.strength','k',0,1),when(),tail);
  if(type==='fx')return section('studio.effect_of'+'|'+M.fxTypes[o.type][0],choice('studio.shape',Object.entries(M.fxTypes).map(([k,[t]])=>[k,t]),()=>o.type,set('type')),choice('studio.attached_to',jointsList(),()=>o.joint,set('joint')),
   el('div.swatches',{role:'group','aria-label':'studio.color'},vfx.palettes.slice(0,20).map((p,j)=>vfx.palettes[M.TEINTES[j]]||p).map((p,j)=>el('button',{type:'button',style:`background:linear-gradient(135deg,${p[0]},${p[1]} 45%,${p[2]||p[1]})`,'aria-label':tr('studio.color_n',{n:j+1}),'aria-pressed':String(o.pal===j),onclick:()=>{o.pal=j;S.commit('studio.color')}}))),
   num('studio.size','size',.1,10),num('studio.intensity','alpha',0,1),num('studio.start_frame','f',0,n,1),num('studio.duration','life',1,120,1,im),num('studio.speed','speed',.1,5),num('studio.yaw','rot',-180,180,1,{unit:'°'}),num('studio.forward_back_offset','x',-4,4),num('studio.height_offset','y',-4,4),check('studio.follow_the_limb',()=>o.follow,set('follow')),check('studio.behind_the_fighter',()=>o.back,set('back')),when(),tail);
  const base=S.doc.attack,own1={damage:'studio.its_own_damage',angle:'studio.its_own_angle'},own=(name,k,def,lo,hi,step)=>[check(own1[k],()=>o[k]!=null,v=>o[k]=v?def:null),o[k]!=null?num(name,k,lo,hi,step):null];
  return section({hit:'studio.hitbox',hurt:'studio.hurtbox',safe:'studio.invincible_part'}[o.kind],choice('studio.role',[['hit','studio.hitbox_red'],['hurt','studio.extra_hurtbox_green'],['safe','studio.invincible_white']],()=>o.kind,set('kind')),
   o.kind==='safe'?choice('studio.body_part',jointsList().filter(([k])=>k!=='tool'&&!k.endsWith('.s')),()=>o.a,set('a')):[choice('studio.shape',[['sphere','studio.sphere'],['capsule','studio.capsule'],['segment','studio.along_a_limb']],()=>o.shape,v=>{o.shape=v;if(v==='segment'&&/\.e$/.test(o.a)){o.b=o.a;o.a=o.a.replace('.e','.k')}}),
    choice(o.shape==='segment'?'studio.from':'studio.attached_to_2',jointsList(),()=>o.a,set('a')),o.shape==='segment'?choice('studio.to',jointsList(),()=>o.b,set('b')):null,num('studio.radius','r',.03,2),o.shape==='capsule'?[num('studio.length','len',0,5),num('studio.angle','ang',-180,180,1,{unit:'°'})]:null,num('studio.forward_back_offset','x',-3,3),num('studio.height_offset','y',-3,3)],
   time(),o.kind==='hit'&&base?[choice('studio.hitbox_strength',[['1','studio.normal'],['1.4','studio.sweet_spot'],['0.6','studio.sour_spot']],()=>String(o.power??1),v=>o.power=+v===1?null:+v),own('studio.damage','damage',base.damage,0,60,1),own('studio.launch_angle','angle',base.angle,-180,180,1)]:null,tail);
 }
})(Studio);
