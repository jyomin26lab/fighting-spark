'use strict';
// VUE DES COLLISIONS (entraînement, « Données affichées »). Dessine les volumes exacts que le moteur compare, affiche l'état des deux
// athlètes, et règle le tout pendant le duel : pause, pas à pas, ralenti, taille et place de chaque coup, tolérances, essai immédiat.
const tints={hit:'#ff2b3f',hurt:'#35e06f',push:'#3d8bff',sweet:'#ffe02e',multi:'#ff9326',grab:'#b45cff',ground:'#35e6ff',safe:'#ffffff',swept:'#ff7ad9'};
const viewer={paused:false,step:false,panel:null,key:'jab',gap:1.2,loop:false,idle:0};
// Tous les volumes d'une même couleur forment un seul tracé : la transparence ne s'accumule pas là où ils se recouvrent.
function paintVolumes(list,color,fill=.3){
 if(!list.length)return;
 const unit=1600/viewSpan;c.save();c.beginPath();
 for(const v of list){
  const [ax,ay]=project(v.x1,v.y1),[bx,by]=project(v.x2,v.y2),a=Math.atan2(by-ay,bx-ax),r=v.r*unit,q=Math.PI/2;
  c.moveTo(bx+Math.cos(a-q)*r,by+Math.sin(a-q)*r);c.arc(bx,by,r,a-q,a+q);c.arc(ax,ay,r,a+q,a+3*q);c.closePath();
 }
 c.globalAlpha=fill;c.fillStyle=color;c.fill();c.globalAlpha=.75;c.lineWidth=1.5;c.strokeStyle=color;c.stroke();c.restore();
}
const isSafe=p=>p.inv>0||p.act?.key==='dodge'&&active(p.act);
function strikeColor(p){
 const m=p.act.m,i=m.impacts?impactAt(p.act):-1;
 return ['grab','capture'].includes(m.kind)?tints.grab:m.impacts&&!(i>=0&&m.impacts[i].fin)?tints.multi:tints.hit;
}
// Volumes d'un athlète, au même endroit et au même instant que dans le moteur.
function drawVolumes(g,p){
 for(const [l,r,y] of floorsOf(g.map)){const [a,b]=project(l,y),[d]=project(r,y);box(a,b-2,d-a,4,tints.ground)}
 if(feel.push&&solidBody(p)){const w=pushWidth(p);paintVolumes([boxed({x:p.x,y:p.y+.8,w:w*2,h:1.6},'corps')],tints.push,.16)}
 if(g!==game||shown(4))paintVolumes(feel.volumes?hurtVolumes(p):[boxed(hurtbox(p),'corps')],isSafe(p)?tints.safe:tints.hurt,.26);
 const [fx,fy]=project(p.x,p.y);disk(fx,fy,5,tints.ground);
 if(!p.showZone||g===game&&!shown(3))return;
 if(!p.showHits){paintVolumes([boxed(p.showZone,'coeur')],strikeColor(p));return}
 const now=p.showHits.at(-1),key=p.act?.key,far=['heavy','heavyD'].includes(key)?reachOf(p)*2/3:9e9;
 const roof=key==='heavyU'?p.y+.6*(Math.max(...now.map(v=>Math.max(v.y1,v.y2)+v.r))-p.y):9e9;
 paintVolumes(p.showHits.slice(0,-1).flat(),tints.swept,.14);
 paintVolumes(now,strikeColor(p));
 paintVolumes(now.filter(v=>Math.max((v.x1-p.x)*p.face,(v.x2-p.x)*p.face)>=far||Math.max(v.y1,v.y2)>=roof),tints.sweet,.45);
}
const reactions=['—','state.flinch','state.stagger','state.heavy','state.tumble','state.floored'];
const poses={idle:'state.idle',run:'state.run',jump:'state.jump',double:'state.double',fall:'state.fall',crouch:'state.crouch',guard:'state.shield',ledge:'state.ledge',held:'state.grabbed',throw:'state.grabbing'};
const wakeNames={rise:'state.rise',riseroll:'state.riseroll',getup:'state.getup',tech:'state.tech',techroll:'state.techroll'};
function stateName(p){
 if(p.down)return p.down.side==='supine'?p.down.missed?'state.supine_missed':'state.supine':p.down.missed?'state.prone_missed':'state.prone';
 if(p.act)return wakeNames[p.act.key]||(p.act.key==='dodge'?'state.dodge':'state.attack');
 if(p.tumble)return p.bounced?'state.tumble_bounce'+'|'+p.bounced:'state.tumble';
 if(p.stun)return p.reaction?reactions[p.hitLevel]:'state.hitstun'+'|'+reactions[p.hitLevel];
 return poses[animOf(p)]||poses[p.anim]||p.anim;
}
function inspect(g,p,x,y){
 const a=p.act,m=a?.m,i=m?.impacts?impactAt(a):0,phase=!a?'':tr(...a.charging?['phase.charge',{n:a.charge}]:a.t<m.prep?['phase.startup',{n:a.t,of:m.prep}]:active(a)?['phase.active',{n:a.t-m.prep+1,of:m.active}]:['phase.recovery',{n:a.t-m.prep-m.active+1,of:m.recovery}]);
 const rows=[
  ['info.state',tr(stateName(p))+(isSafe(p)?' · '+tr('info.invincible'):'')],['info.frame',g.frame],
  ['info.attack',a?tr(m.name||a.key)+' · '+movementOf(a.key):'—'],['info.phase',phase+(m?.impacts?' · '+tr('info.hit_n',{n:i<0?'—':i+1,of:m.impacts.length}):'')||'—'],
  ['info.damage',m?.damage??'—'],['info.knockback',tr('info.level',{v:formatLocalizedNumber(p.knock||0,2),n:p.hitLevel||0})],
  ['info.stun',p.stun+' / '+(g.stop+(p.hitlag||0))],['info.speed',p.vx.toFixed(2)+' / '+p.vy.toFixed(2)],
  ['feel.teching',p.techWin?tr('info.tech_open',{n:p.techWin}):p.techLock?tr('info.tech_locked',{n:p.techLock}):tr('info.tech_ready')],['move.get_up',tr(wakeOptions(p))||'—']];
 c.save();c.globalAlpha=.82;box(x,y,330,34+rows.length*21,ink,8);c.globalAlpha=1;
 label(tr('battle.player',{n:p.i+1})+'  '+nameOf(p).toUpperCase(),x+12,y+18,19,colors[p.i],'left',300);
 rows.forEach(([k,v],n)=>{label(tr(k),x+12,y+42+n*21,14,'#a9a8b8','left',100);label(String(v),x+112,y+42+n*21,14,paper,'left',208)});
 c.restore();
}
// COMMANDES : ce que la manette (ou le clavier) envoie, ce que le jeu en comprend, et pourquoi il refuse.
const askNames={jump:'state.jump',light:'state.attack',tilt:'ask.tilt',smash:'ask.smash',heavy:'ask.heavy',stick:'ask.stick',special:'ask.special',ult:'ask.ultimate',guard:'state.shield',grab:'ask.grab'};
const wayName=(x,y)=>Math.abs(y)>=Math.abs(x)&&y?y>0?'way.up':'way.down':x?x>0?'way.right':'way.left':'way.neutral';
function commandLines(g,p,d){
 const f=readLog(d),l=inputLogs.get(d),a=p.act,smash=a?.key.startsWith('heavy'),n=v=>(v<0?'':' ')+v.toFixed(2),list=o=>logButtons.filter(k=>f?.[o][k]).map(k=>tr(askNames[k])).join(', ')||'—';
 if(!f)return [];
 const left=l.flick?feel.smashWindow-(f.frame-l.flick.at):0,buffered=Object.entries(p.buf).filter(([,b])=>b).map(([k,b])=>tr(askNames[k])+' '+b.ttl);
 const rows=[['input.axes',n(f.x)+' / '+n(f.y)],['input.tilt',n(f.mag)+' / '+Math.round(f.angle*180/Math.PI)+'°'],['input.speed',tr('input.per_frame',{v:n(f.speed)})],
  ['input.last_flick',l.flick?tr({right:'way.right',left:'way.left',up:'way.up',down:'way.down'}[l.flick.name]||wayName(l.flick.x,l.flick.y)):'—'],['input.still_valid',left>0?tr(p.cmd.flick===l.flick.id?'input.flick_used':'input.flick_left',{n:left}):tr('input.no')],
  ['input.pressed',list('pressed')],['input.held',list('held')],['input.released',list('released')],['input.buffered',buffered.join(', ')||'—'],
  ['input.action',a?tr(a.m.name||a.key):'—'],['input.refused',p.cmd.lost&&g.clock-p.cmd.at<180?tr('input.refusal',{what:tr(askNames[p.cmd.lost]),why:tr(p.cmd.why)}):'—']];
 const last=smash?a:viewer.smash;
 if(smash)viewer.smash=a;
 if(last){
  const k=last.charge/60,m=last.m,z=smash&&p.showHits?.at(-1),shown=smash?smashState(a):tr('input.done');
  rows.push(['ask.smash',{heavy:tr('way.forward')+(p.face>0?' →':' ←'),heavyU:tr('way.up')+' ↑',heavyD:tr('way.down')+' ↓'}[last.key]+' · '+shown],['input.charge',tr('input.charge_line',{n:last.charge,p:Math.round(k*100),held:last.held})],['input.damage',tr('input.damage_line',{x:formatLocalizedNumber(1+.4*k,2),n:Math.round(m.damage*(1+.4*k)),tip:Math.round(m.damage*feel.tipDamage*(1+.4*k))})],
   ['input.knockback',tr('input.knockback_line',{base:formatLocalizedNumber(m.base*(1+.25*k),3),growth:formatLocalizedNumber(m.growth*(1+.25*k),4)})],['input.move_frame',last.t+' / '+(m.prep+m.active+m.recovery)],['input.phases',m.prep+' / '+m.active+' / '+m.recovery],
   ['input.first_free',String(freeAt(last))],['input.hitboxes',z?z.length+' · '+[...new Set(z.map(v=>v.tag))].join(', '):'—']);
 }
 return rows;
}
function drawCommands(g,p,x,y){
 const d=devices[p.i],rows=commandLines(g,p,d),f=readLog(d);if(!f)return;
 const w=318,r=52,cx=x+w-r-14,cy=y+r+34;
 c.save();c.globalAlpha=.82;box(x,y,w,150+rows.length*19,ink,8);c.globalAlpha=1;label(tr('input.title',{n:p.i+1}),x+12,y+18,19,colors[p.i],'left',180);
 // Le stick : zone morte, seuil des directionnels, seuil du smash, et le trajet des 30 derniers pas.
 const ring=(k,col)=>{c.beginPath();c.arc(cx,cy,r*k,0,7);c.strokeStyle=col;c.lineWidth=1.5;c.stroke()};
 ring(1,'#a9a8b8');ring(cfg.dead/100,'#666478');ring(feel.tiltAt,tints.push);ring(feel.smashAt,tints.hit);
 c.beginPath();for(let i=logSize-1;i>=0;i--){const q=readLog(d,i);if(q)c.lineTo(cx+q.x*r,cy-q.y*r)}c.strokeStyle=tints.sweet;c.lineWidth=2;c.stroke();disk(cx+f.x*r,cy-f.y*r,6,paper);
 // Historique : une colonne par pas, du plus ancien au plus récent. Plein : maintenu ; blanc : enfoncé ; trait bas : relâché.
 logButtons.forEach((k,j)=>{label(tr(askNames[k]),x+12,y+40+j*15,11,'#a9a8b8','left',56);for(let i=0;i<logSize;i++){const q=readLog(d,logSize-1-i);if(q)box(x+70+i*3.6,y+35+j*15,2.8,q.pressed[k]?11:q.held[k]?9:q.released[k]?3:1,q.pressed[k]?'#ffffff':q.held[k]?tints.hurt:q.released[k]?tints.multi:'#454357')}});
 rows.forEach(([k,v],n)=>{label(tr(k),x+12,y+146+n*19,13,k==='ask.smash'?tints.sweet:'#a9a8b8','left',126);label(String(v),x+142,y+146+n*19,13,paper,'left',w-150)});
 c.restore();
}
function viewerOverlay(g){const states=shown(5);if(states)for(const p of g.ps)inspect(g,p,18,110+p.i*254);if(shown(6))drawCommands(g,g.ps[0],states?356:18,110)}
// Essai immédiat : les deux athlètes sont replacés à la distance choisie et le coup part tout de suite.
function tryMove(){
 const [,old]=game.ps,hp=old.hp;game.reset();const [p,q]=game.ps,air=viewer.key.startsWith('air');
 Object.assign(p,{x:-viewer.gap/2,face:1});Object.assign(q,{x:viewer.gap/2,face:-1,hp});
 if(air)for(const o of [p,q])Object.assign(o,{y:2.4,ground:false,vy:.06});
 p.meter=100;game.start(p,viewer.key);viewer.idle=0;
}
// Appelée à chaque pas de l'entraînement. Vrai : le duel attend.
function viewerHolds(){
 if(!viewer.panel)return false;
 if(viewer.loop&&!viewer.paused&&!game.ps[0].act&&!game.ps[1].stun&&!game.ps[1].down&&!game.ps[1].tumble&&++viewer.idle>30)tryMove();
 if(!viewer.paused)return false;
 if(!viewer.step)return true;
 viewer.step=false;return false;
}
const viewerKeys={F8:()=>viewer.paused=!viewer.paused,F9:()=>{viewer.paused=viewer.step=true},F10:()=>tryMove(),F7:()=>toggleInfo(6)};
addEventListener('keydown',e=>{if(viewer.panel&&viewerKeys[e.key]){e.preventDefault();viewerKeys[e.key]();viewerRender()}});
// Le panneau suit l'état du jeu : il n'existe qu'en entraînement, si le banc d'essai est choisi.
function viewerSync(){
 const on=mode===2&&shown(7)&&['fight','pause'].includes(screenId);
 if(on===!!viewer.panel)return;
 if(!on){viewer.panel.remove();viewer.panel=null;viewer.paused=viewer.loop=false;return}
 const panel=viewer.panel=document.createElement('aside');panel.setAttribute('aria-label',tr('data.lab'));
 panel.style.cssText='position:fixed;top:0;right:0;width:290px;max-height:100vh;overflow:auto;background:#151520e6;color:#f6ead2;font:13px system-ui;padding:8px 10px;z-index:9;box-sizing:border-box';
 for(const t of ['keydown','keyup'])panel.addEventListener(t,e=>{if(!viewerKeys[e.key])e.stopPropagation()});
 // Rendre le clavier au jeu après chaque réglage.
 panel.addEventListener('change',()=>document.activeElement?.blur());panel.addEventListener('click',e=>{if(e.target.tagName==='BUTTON')e.target.blur()});
 document.body.append(panel);viewerRender();
}
function viewerRender(){
 const panel=viewer.panel;if(!panel)return;
 const id=game.ps[0].id,top=panel.scrollTop,open=new Set([...panel.querySelectorAll('details[open]')].map(d=>d.dataset.n)),first=!panel.firstChild;
 const save=()=>{setFeel(feelName);saveFeel()},done=viewerRender;
 const group=(name,build,was)=>{const d=document.createElement('details');d.dataset.n=name;d.open=first?was:open.has(name);d.innerHTML=`<summary style="color:#ffb56a;font-weight:600;cursor:pointer;margin-top:6px">${name}</summary>`;build(d);panel.append(d)};
 panel.innerHTML=`<b style="font-size:15px">${tr('data.lab')}</b><br>`;
 feelButton(panel,viewer.paused?'lab.resume':'lab.pause',viewerKeys.F8,viewer.paused,done);
 feelButton(panel,'lab.step',viewerKeys.F9,false,done);
 feelButton(panel,'lab.inputs',viewerKeys.F7,shown(6),done);
 panel.append(document.createElement('br'));
 for(const [n,speed] of [[0,100],[2,50],[4,25],[10,10]])feelButton(panel,percent(speed),()=>slow=n,slow===n,done);
 group(tr('lab.try'),d=>{
  const pick=document.createElement('select');pick.setAttribute('aria-label',tr('info.attack'));pick.style.width='100%';
  for(const [k,m] of Object.entries(books[id]))if(m.prep!=null&&!['dodge','rise','riseroll','tech','techroll','ball'].includes(k))pick.add(new Option(tr(m.name)+' · '+k,k,false,k===viewer.key));
  pick.onchange=()=>{viewer.key=pick.value;done()};d.append(pick);
  feelButton(d,'lab.go',tryMove,false,done);feelButton(d,'lab.loop',()=>viewer.loop=!viewer.loop,viewer.loop,done);
  feelSlider(d,'lab.distance',viewer.gap,null,.4,4,.1,x=>viewer.gap=x,()=>{},done);
 },true);
 // Un réglage passe sur le préréglage CUSTOM, comme dans l'éditeur de ressenti, et reste enregistré.
 const edit=set=>x=>{toCustom();set(x)};
 group(tr('lab.this_move',{name:tr(books[id][viewer.key]?.name||viewer.key)}),d=>{
  for(const [k,name,lo,hi,step,base] of hitEdits)feelSlider(d,name,editOf(id,viewer.key)?.[k]??base,base,lo,hi,step,edit(x=>((feelCustom.hits[id]??={})[viewer.key]??={})[k]=x),save,done);
  feelButton(d,'lab.reset_move',()=>{if(feelCustom.hits[id])delete feelCustom.hits[id][viewer.key];save()},false,done);
 },true);
 const fields=(name,titles)=>group(tr(name),d=>{
  for(const [title,...rows] of feelFields)if(titles.includes(title))for(const [k,name,,lo,hi,step] of rows)feelSlider(d,name,feel[k],feelPresets.ultimate.set[k]??null,lo,hi,step,edit(x=>feelCustom.set[k]=x),save,done);
 },false);
 fields('lab.inputs_smashes',['feel.controls','feel.buffer','feel.smash_charging','feel.smash_hitboxes']);
 fields('lab.all_moves',['feel.hitboxes','feel.hitboxes_by_type','feel.close_quarters']);
 fields('lab.knockdowns',['feel.knockdowns_get_ups','feel.teching']);
 const l=document.createElement('div');l.style.cssText='margin-top:8px;line-height:1.7';
 l.innerHTML=[['hit','zone.hit'],['multi','zone.multi'],['sweet','zone.sweet'],['grab','ask.grab'],['swept','zone.swept'],['hurt','zone.hurt'],['safe','zone.safe'],['push','zone.push'],['ground','zone.ground']].map(([k,n])=>`<span style="white-space:nowrap;margin-right:9px"><i style="display:inline-block;width:10px;height:10px;background:${tints[k]}"></i> ${tr(n)}</span>`).join(' ');
 panel.append(l);feelButton(panel,'lab.back_to_default',()=>{setFeel('ultimate');saveFeel()},false,done);panel.scrollTop=top;
}
