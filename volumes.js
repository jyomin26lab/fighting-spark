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
const reactions=['—','tressaillement','déséquilibre','recul lourd','culbute','au sol'];
const poses={idle:'garde de combat',run:'course',jump:'saut',fall:'chute',crouch:'accroupi',guard:'garde',ledge:'au rebord',held:'saisi',throw:'saisit'};
const wakeNames={rise:'se relève',riseroll:'roulade de relevée',getup:'attaque de relevée',tech:'rattrapage sur place',techroll:'rattrapage roulé'};
function stateName(p){
 if(p.down)return (p.down.side==='supine'?'sur le dos':'sur le ventre')+(p.down.missed?' · rattrapage manqué':'');
 if(p.act)return wakeNames[p.act.key]||(p.act.key==='dodge'?'esquive':'attaque');
 if(p.tumble)return 'culbute'+(p.bounced?' · rebond '+p.bounced:'');
 if(p.stun)return p.reaction?reactions[p.hitLevel]:'étourdi · '+reactions[p.hitLevel];
 return poses[animOf(p)]||poses[p.anim]||p.anim;
}
function inspect(g,p,x,y){
 const a=p.act,m=a?.m,i=m?.impacts?impactAt(a):0,phase=!a?'':a.charging?'charge '+a.charge:a.t<m.prep?'prépa '+a.t+'/'+m.prep:active(a)?'ACTIF '+(a.t-m.prep+1)+'/'+m.active:'retour '+(a.t-m.prep-m.active+1)+'/'+m.recovery;
 const rows=[
  ['État',stateName(p)+(isSafe(p)?' · intouchable':'')],['Image',g.frame],
  ['Attaque',a?(m.name||a.key)+' · '+movementOf(a.key):'—'],['Phase',phase+(m?.impacts?' · impact '+(i<0?'—':i+1)+'/'+m.impacts.length:'')||'—'],
  ['Dégâts',m?.damage??'—'],['Recul reçu',(p.knock||0).toFixed(2)+' · niveau '+(p.hitLevel||0)],
  ['Étourdi / arrêt',p.stun+' / '+(g.stop+(p.hitlag||0))],['Vitesse x / y',p.vx.toFixed(2)+' / '+p.vy.toFixed(2)],
  ['Rattrapage',p.techWin?'ouvert '+p.techWin:p.techLock?'bloqué '+p.techLock:'prêt'],['Relevée',wakeOptions(p)||'—']];
 c.save();c.globalAlpha=.82;box(x,y,330,34+rows.length*21,ink,8);c.globalAlpha=1;
 label('J'+(p.i+1)+'  '+fighters[p.id].name.toUpperCase(),x+12,y+18,19,colors[p.i],'left',300);
 rows.forEach(([k,v],n)=>{label(k,x+12,y+42+n*21,14,'#a9a8b8','left',100);label(String(v),x+112,y+42+n*21,14,paper,'left',208)});
 c.restore();
}
// COMMANDES : ce que la manette (ou le clavier) envoie, ce que le jeu en comprend, et pourquoi il refuse.
const askNames={jump:'saut',light:'attaque',tilt:'directionnel',smash:'smash',heavy:'coup lourd',stick:'stick droit',special:'spécial',ult:'ultime',guard:'garde',grab:'saisie'};
const wayName=(x,y)=>Math.abs(y)>=Math.abs(x)&&y?y>0?'haut':'bas':x?x>0?'droite':'gauche':'neutre';
function commandLines(g,p,d){
 const f=readLog(d),l=inputLogs.get(d),a=p.act,smash=a?.key.startsWith('heavy'),n=v=>(v<0?'':' ')+v.toFixed(2),list=o=>logButtons.filter(k=>f?.[o][k]).map(k=>askNames[k]).join(', ')||'—';
 if(!f)return [];
 const left=l.flick?feel.smashWindow-(f.frame-l.flick.at):0,buffered=Object.entries(p.buf).filter(([,b])=>b).map(([k,b])=>askNames[k]+' '+b.ttl);
 const rows=[['Axes x / y',n(f.x)+' / '+n(f.y)],['Amplitude / angle',n(f.mag)+' / '+Math.round(f.angle*180/Math.PI)+'°'],['Vitesse du stick',n(f.speed)+' par pas'],
  ['Dernière impulsion',l.flick?{right:'droite',left:'gauche',up:'haut',down:'bas'}[l.flick.name]||wayName(l.flick.x,l.flick.y):'—'],['Encore valide',left>0?left+' pas'+(p.cmd.flick===l.flick.id?' · utilisée':''):'non'],
  ['Pressés',list('pressed')],['Maintenus',list('held')],['Relâchés',list('released')],['En mémoire',buffered.join(', ')||'—'],
  ['Action choisie',a?a.m.name||a.key:'—'],['Dernier refus',p.cmd.lost&&g.clock-p.cmd.at<180?askNames[p.cmd.lost]+' : '+p.cmd.why:'—']];
 const last=smash?a:viewer.smash;
 if(smash)viewer.smash=a;
 if(last){
  const k=last.charge/60,m=last.m,z=smash&&p.showHits?.at(-1),shown=smash?smashState(a):'terminé';
  rows.push(['SMASH',{heavy:'avant '+(p.face>0?'→':'←'),heavyU:'haut ↑',heavyD:'bas ↓'}[last.key]+' · '+shown],['Charge',last.charge+' pas · '+Math.round(k*100)+' % · tenu '+last.held],['Dégâts ×',(1+.4*k).toFixed(2)+' → '+Math.round(m.damage*(1+.4*k))+' (pointe '+Math.round(m.damage*feel.tipDamage*(1+.4*k))+')'],
   ['Recul de base',(m.base*(1+.25*k)).toFixed(3)+' + '+(m.growth*(1+.25*k)).toFixed(4)+' par %'],['Image du geste',last.t+' / '+(m.prep+m.active+m.recovery)],['Prépa / actif / retour',m.prep+' / '+m.active+' / '+m.recovery],
   ['Première image libre',String(freeAt(last))],['Volumes actifs',z?z.length+' · '+[...new Set(z.map(v=>v.tag))].join(', '):'—']);
 }
 return rows;
}
function drawCommands(g,p,x,y){
 const d=devices[p.i],rows=commandLines(g,p,d),f=readLog(d);if(!f)return;
 const w=318,r=52,cx=x+w-r-14,cy=y+r+34;
 c.save();c.globalAlpha=.82;box(x,y,w,150+rows.length*19,ink,8);c.globalAlpha=1;label('COMMANDES J'+(p.i+1),x+12,y+18,19,colors[p.i],'left',180);
 // Le stick : zone morte, seuil des directionnels, seuil du smash, et le trajet des 30 derniers pas.
 const ring=(k,col)=>{c.beginPath();c.arc(cx,cy,r*k,0,7);c.strokeStyle=col;c.lineWidth=1.5;c.stroke()};
 ring(1,'#a9a8b8');ring(cfg.dead/100,'#666478');ring(feel.tiltAt,tints.push);ring(feel.smashAt,tints.hit);
 c.beginPath();for(let i=logSize-1;i>=0;i--){const q=readLog(d,i);if(q)c.lineTo(cx+q.x*r,cy-q.y*r)}c.strokeStyle=tints.sweet;c.lineWidth=2;c.stroke();disk(cx+f.x*r,cy-f.y*r,6,paper);
 // Historique : une colonne par pas, du plus ancien au plus récent. Plein : maintenu ; blanc : enfoncé ; trait bas : relâché.
 logButtons.forEach((k,j)=>{label(askNames[k],x+12,y+40+j*15,11,'#a9a8b8','left',56);for(let i=0;i<logSize;i++){const q=readLog(d,logSize-1-i);if(q)box(x+70+i*3.6,y+35+j*15,2.8,q.pressed[k]?11:q.held[k]?9:q.released[k]?3:1,q.pressed[k]?'#ffffff':q.held[k]?tints.hurt:q.released[k]?tints.multi:'#454357')}});
 rows.forEach(([k,v],n)=>{label(k,x+12,y+146+n*19,13,k==='SMASH'?tints.sweet:'#a9a8b8','left',126);label(String(v),x+142,y+146+n*19,13,paper,'left',w-150)});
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
 const panel=viewer.panel=document.createElement('aside');panel.setAttribute('aria-label','Vue des collisions');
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
 panel.innerHTML='<b style="font-size:15px">Collisions</b><br>';
 feelButton(panel,viewer.paused?'▶ Reprendre (F8)':'❚❚ Pause (F8)',viewerKeys.F8,viewer.paused,done);
 feelButton(panel,'+1 image (F9)',viewerKeys.F9,false,done);
 feelButton(panel,'Commandes (F7)',viewerKeys.F7,shown(6),done);
 panel.append(document.createElement('br'));
 for(const [n,name] of [[0,'100 %'],[2,'50 %'],[4,'25 %'],[10,'10 %']])feelButton(panel,name,()=>slow=n,slow===n,done);
 group('Essayer une attaque',d=>{
  const pick=document.createElement('select');pick.setAttribute('aria-label','Attaque');pick.style.width='100%';
  for(const [k,m] of Object.entries(books[id]))if(m.prep!=null&&!['dodge','rise','riseroll','tech','techroll','ball'].includes(k))pick.add(new Option(m.name+' · '+k,k,false,k===viewer.key));
  pick.onchange=()=>{viewer.key=pick.value;done()};d.append(pick);
  feelButton(d,'Lancer (F10)',tryMove,false,done);feelButton(d,'En boucle',()=>viewer.loop=!viewer.loop,viewer.loop,done);
  feelSlider(d,'Distance',viewer.gap,null,.4,4,.1,x=>viewer.gap=x,()=>{},done);
 },true);
 // Un réglage passe sur le préréglage CUSTOM, comme dans l'éditeur de ressenti, et reste enregistré.
 const edit=set=>x=>{toCustom();set(x)};
 group('Ce coup : '+(books[id][viewer.key]?.name||viewer.key),d=>{
  for(const [k,name,lo,hi,step,base] of hitEdits)feelSlider(d,name,editOf(id,viewer.key)?.[k]??base,base,lo,hi,step,edit(x=>((feelCustom.hits[id]??={})[viewer.key]??={})[k]=x),save,done);
  feelButton(d,'Rétablir ce coup',()=>{if(feelCustom.hits[id])delete feelCustom.hits[id][viewer.key];save()},false,done);
 },true);
 const fields=(name,titles)=>group(name,d=>{
  for(const [title,...rows] of feelFields)if(titles.includes(title))for(const [k,name,,lo,hi,step] of rows)feelSlider(d,name,feel[k],feelPresets.ultimate.set[k]??null,lo,hi,step,edit(x=>feelCustom.set[k]=x),save,done);
 },false);
 fields('Commandes et smashs',['Commandes','Mémoire des commandes (pas)','Charge des smashs','Zones d’un smash']);
 fields('Tous les coups et les corps',['Zones de coup','Zones par famille','Corps à corps']);
 fields('Chutes, relevées, rattrapage',['Chutes et relevées','Rattrapage']);
 const l=document.createElement('div');l.style.cssText='margin-top:8px;line-height:1.7';
 l.innerHTML=[['hit','coup'],['multi','impact intermédiaire'],['sweet','pointe'],['grab','saisie'],['swept','trajet entre 2 images'],['hurt','corps touchable'],['safe','corps intouchable'],['push','poussée'],['ground','terrain']].map(([k,n])=>`<span style="white-space:nowrap;margin-right:9px"><i style="display:inline-block;width:10px;height:10px;background:${tints[k]}"></i> ${n}</span>`).join(' ');
 panel.append(l);feelButton(panel,'Enregistré automatiquement · revenir à ULTIMATE FEEL',()=>{setFeel('ultimate');saveFeel()},false,done);panel.scrollTop=top;
}
