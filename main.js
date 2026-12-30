'use strict';
let mode=1,screenId='home',ids=[0,1],arena=0,turn=0,cursor=0,info=false,game=null,bank=0,intro=0,outro=0,pausedOption=false;
const levels=['level.rookie','level.pro','level.expert'],durations=[2,3,5,8,0];
const yn=x=>tr(x?'menu.on':'menu.off'),percent=n=>tr('unit.percent',{n}),wrap=(v,n)=>(v+n)%n;
let suppressConfirm=false,resultStart=0,moveIndex=0,infoStart=0,pauseHeld=false,rules=false,helpFrom='home';
let ficheSeat=0,ficheId=0,ficheRival=1,ficheOrigin=null;
// slow : un pas de duel tous les n passages (0 : vitesse normale).
// Début de match : entrées des deux athlètes, puis READY, SET, GO! sur les derniers pas. Les commandes répondent dès le GO.
const countdown=110,calls={105:['count','ready'],62:['count','set'],30:['start','go']};
let score=[0,0],slow=0,slowTick=0,storedInput=null,drill=null;
const slows=[0,2,4,10],speedName=()=>percent(Math.round(100/(slow||1)));
// Page ouverte des options ('' : sommaire). Une ligne : [clé du nom, valeur, effet(sens)] ; sans valeur, elle ouvre quelque chose.
let optionPage='',infosFrom='options';
// La première configuration (configuration.js) montre ces mêmes lignes : un réglage n'est décrit qu'ici.
function optionsRows(at=optionPage){
 const ring=(k,n)=>s=>{cfg[k]=wrap(cfg[k]+s,n)},flip=k=>()=>{cfg[k]=!cfg[k]},span=(k,by,lo,hi)=>s=>{cfg[k]=clamp(cfg[k]+by*s,lo,hi)},page=p=>[p,null,()=>{optionPage=p;go('options')}];
 return [...{
  '':()=>['options.game','options.video','options.audio','options.controls','options.language','options.accessibility'].map(page),
  'options.game':()=>[...(arcade.on||story.on?[]:[['options.cpu_level',tr(levels[cfg.level]),ring('level',3)]]),['options.pad_guide_start',yn(cfg.guide),flip('guide')],['options.opening',yn(cfg.opening),flip('opening')],['options.films',yn(cfg.films),flip('films')],...(story.on?[['options.sante',yn(cfg.sante),flip('sante')],['options.nav',tr(['options.nav_0','options.nav_1','options.nav_2','options.nav_3','options.nav_4'][cfg.nav]),ring('nav',5)],['options.roll',tr(['options.roll_0','options.roll_1','options.roll_2'][cfg.roll]),ring('roll',3)]]:[]),
   ['options.ko_zoom',tr(ko.presetName()),s=>ko.set('preset',wrap((ko.S.preset>=ko.PRESETS.length?(s>0?-1:0):ko.S.preset)+s,ko.PRESETS.length))],
   ['options.feel',tr(feelPresets[feelName].name),s=>{const l=Object.keys(feelPresets);setFeel(l[wrap(l.indexOf(feelName)+s,l.length)]);saveFeel()}],
   ['options.juggle',tr(['juggle.short','juggle.streak_10','juggle.streak_20','juggle.until_start'][cfg.juggle]),ring('juggle',4)],
   ...(pausedOption||arcade.on||story.on?[]:[['options.setup',null,setup.open]])],
  'options.video':()=>[['options.hud',tr(hudLevels[cfg.hud]),ring('hud',4)],...(cfg.hud===3?[['options.data',null,()=>{infosFrom='options';go('infos')}]]:[]),
   ['options.trails',yn(cfg.trails),flip('trails')],['options.vfx',percent(cfg.vfx*10),span('vfx',1,3,10)],...(fullscreen.can?[['options.fullscreen',yn(cfg.full),()=>fullscreen.set(!cfg.full)]]:[]),['options.aim_help',tr(['aim.off','aim.discreet','aim.full'][cfg.aide]),ring('aide',3)],['options.point_films',tr(['point_film.off','point_film.reduced','point_film.full'][cfg.scene]),ring('scene',3)],['options.graphics',null,()=>go('graphics')],['options.crt',null,()=>go('crt')]],
  'options.audio':()=>[['options.master',percent(cfg.master*10),span('master',1,0,10)],['options.music',percent(cfg.music*10),span('music',1,0,10)],['options.effects',percent(cfg.fx*10),span('fx',1,0,10)],['options.speech',percent(cfg.speech*10),span('speech',1,0,10)],['options.announcer',percent(cfg.calls*10),span('calls',1,0,10)],['options.voice_language',voiceChoiceName(voiceChoice()),s=>setVoiceLanguage(voiceChoices[wrap(voiceChoices.indexOf(voiceChoice())+s,voiceChoices.length)])]],
  'options.controls':()=>[['options.pad_guide',null,boot.open],['options.bindings',null,()=>go('bind')],['options.right_stick',tr(cfg.cstick?'options.tilts':'options.smashes'),ring('cstick',2)],['options.stick_jump',yn(cfg.stickJump),flip('stickJump')],['options.dead_zone',percent(cfg.dead),span('dead',5,5,60)]],
  'options.language':()=>[['options.text_language',languages[language()].name,s=>setLanguage(after(language(),s))],['options.subtitles',yn(cfg.subs),flip('subs')],['options.subtitle_language',languages[subtitleLanguage()].name,s=>{cfg.subLang=after(subtitleLanguage(),s)}]],
  'options.accessibility':()=>[['options.reduced_flashes',yn(!cfg.flash),flip('flash')],['options.shake',yn(cfg.shake),flip('shake')],['options.calm',yn(cfg.calm),flip('calm')],...(story.on?[['options.camera',yn(cfg.camera),flip('camera')]]:[]),
   ['options.text_size',tr(['size.normal','size.large','size.huge'][cfg.text]),ring('text',3)],['options.color_aid',tr(['color.none','color.protan','color.deutan','color.tritan'][cfg.hue]),s=>{ring('hue',4)(s);dressColors()}],['options.rumble',yn(cfg.rumble),flip('rumble')]]
 }[at](),['menu.back']];
}
const after=(l,s)=>{const all=Object.keys(languages);return all[wrap(all.indexOf(l)+s,all.length)]};
const optionAt=name=>go('options',optionsRows().findIndex(r=>r[0]===name));
const infoRows=()=>[...infoNames.map((s,k)=>[s,yn(cfg.infos>>k&1)]),['menu.back']];
function bindRows(){return [['options.device',bank===2?tr('device.gamepads'):tr('device.keyboard',{n:bank+1})],...bindNames.map((s,i)=>[s,keyName(cfg.binds[bank][i])]),['options.reset'],['menu.back']]}
// Raccourci d'entraînement du premier joueur, entre parenthèses.
const shortcutOf=k=>{const code=trainingShortcut(devices[0],k);return code===null?'':'   ('+keyName(code)+')'};
function pauseRows(){
 const training=drill?[['training.retry'],['training.leave_drill']]:[
  ['training.dummy',tr(['dummy.stand','dummy.shield','dummy.jump','CPU'][game.dummy])],['training.dummy_damage',percent(game.ps[1].hp)],
  ['training.fill'],['training.reset',,,shortcutOf('resetTraining')],['options.data'],
  ['training.speed',speedName(),,shortcutOf('slowTraining')],['training.pivot']
 ];
 return [['battle.resume'],...(mode===2?training:[]),['menu.move_list'],['menu.guide'],['menu.options'],[arcade.on?'arcade.give_up':story.on?'story.abandon':'battle.change_fighter'],['menu.home']];
}
function go(s,i=0){
 if(s==='fight'){suppressConfirm=true;lockMenuButtons();storedInput=null}
 if(s==='results')resultStart=performance.now()/1000;
 if(screenId==='results'||s==='home')doublage.hush();
 const from=screenId;cursor=i;screenId=s;screenAt=performance.now()/1000;if(s==='home'){homeAt=screenAt;homeFrom='';if(arcade.on)arcade.leave();if(story.on)story.leave()}info=false;capture=null;rules=false;sound('go');
 if(s==='select'&&(from==='home'||!arcade.on))sound('announce',0,.1,arcade.on?'arcade':'choix');else if(s==='arena'&&from==='select')sound('announce',0,.1+doublage.left(),'terrain');
 if(s==='select')doublage.prepare(null);
}
function choose(){ids=ids.map((id,i)=>cast()[id]?id:i);if(arena>=stagesOpen())arena=0;turn=0;score=[0,0];drill=null;go('select')}
function setupMatch(){
 ids.forEach(fitBody);
 const trial=!arcade.on&&!story.on&&window.bossTrial?.(),rules=arcade.on?ArcadeEncounter.rules(arcade.run):story.on?story.rules():trial;
 game=rules?new Duel(ids,arena,rules.mode??mode,rules.level,rules):new Duel(ids,arena,mode,cfg.level,{...sportRules(cfg,arena),...(ids.includes(BOSS)?{mods:ids.map(id=>id===BOSS?{size:.85}:{})}:{}),seed:32181+(score[0]+score[1])*127});
 resetCamera();ko.reset();film.stop();courtView.film.stop();tape=new InstantReplay();// La revanche va droit au compte à rebours.
 intro=game.mode===2?0:countdown+(story.on?0:trial?trial.film&&film.length(BOSS,film.entrances):rules?arcade.overture(game):score[0]+score[1]?0:film.opening(game));outro=0;slow=0;drill=null;
 doublage.filmed=intro>countdown;doublage.prepare(ids);
}
// Préparation d'un match en petites étapes [nom, fonction, à attendre]. Une revanche n'a plus rien à préparer.
const prepared=new Set();
const matchKey=()=>[...ids,arena,cfg.films,!retro.target(),casting?.map(q=>q?.key),JSON.stringify(game.map.size===4&&arenaCustom[arena])].join();
function matchJobs(){
 const off=fn=>()=>retro.hidden(fn);
 return [
  ...ids.flatMap((id,i)=>[['COMBATTANTS',()=>getPortrait(id,i)],['COMBATTANTS',()=>getCloseUp(id,i)]]),
  ...ids.flatMap((id,i)=>[0,1,2,3].map(k=>['ANIMATIONS',()=>ghostModel(k,i,id)])),
  ...ids.map((id,i)=>['RENAISSANCE',()=>{rebirthView.seat(i).root.visible=false;if(id===7||id===BOSS&&game.match?.camps)getShark(i)}]),
  ['LUMIÈRE',()=>{lighting.prepare('studio');lighting.prepare(lookOf(game.stage))}],
  ['ARÈNE',off(()=>{clearWorld();positionCamera(0,2.5,24);stageFor(game.stage,0,game);
   // Le requin translucide du volley et du tennis a sa propre matière, sous la lumière du lieu.
   const swim=game.match?.camps?[...sharks.values()]:[];for(const o of swim){courtView.spectral(o,.5);o.root.visible=true}present(world,cam);for(const o of swim)o.root.visible=false})],
  ['SONS ET MUSIQUE',()=>Promise.all([soundsReady,doublage.prepare(ids)]),true],['IMAGES',()=>art.pret(),true],['EFFETS SPÉCIAUX',()=>Promise.all([compileShaders(),compileFilms()]),true],
  ...film.warm(game).map(fn=>['CINÉMATIQUES',off(fn)]),
  // Histoire : le corps du joueur dans chaque discipline dont il a appris un geste, sinon son premier emprunt saccade.
  ...[...new Set(game.emprunts?.gestes.filter(Boolean))].map(o=>['ANIMATIONS',off(()=>{const p=game.ps[0];[0,1,2,3].forEach(k=>ghostModel(k,0,o.id));if(o.id===7)getShark(0);if(o===game.emprunts.gestes[4])getCloseUp(o.id,0);Object.assign(p,o);fightScene(game,0,1);Object.assign(p,game.emprunts.sien)})]),
  ['ENTRÉE EN SCÈNE',off(()=>{fightScene(game,0,1);resetCamera()})]
 ];
}
// Départ immédiat : revanche, entraînement déjà préparé, outils de réglage.
function startGame(){
 setupMatch();const key=matchKey();
 if(!prepared.has(key))for(const [,fn,later] of matchJobs())if(!later)fn();
 prepared.add(key);go('fight');
}
// Depuis le choix de l'arène : l'écran de chargement prépare le match, puis le lance.
function launch(){
 setupMatch();const key=matchKey();
 if(prepared.has(key)&&(cfg.juggle<3||arcade.on)){begin();return}
 loading.init(prepared.has(key)?[]:matchJobs(),()=>{prepared.add(key);begin()});go('loading');
}
// Match prêt : l'Arcade passe par sa présentation.
const begin=()=>arcade.on?arcade.enter():go('fight');
function pauseGame(){if(screenId==='fight')go('pause')}
function openTechniques(d){
 ficheOrigin=[screenId,cursor];
 ficheSeat=screenId==='select'?turn:screenId==='pause'&&mode===0&&d===devices[1]?1:0;
 const pair=screenId==='pause'?game.ids:ids;
 ficheId=pair[ficheSeat];ficheRival=pair[1-ficheSeat];
 go('techniques');info=true;moveIndex=0;infoStart=performance.now()/1000;
}
function openGuide(){helpFrom=screenId;go('guide')}
// Règles de l'arène choisie : seules les lignes qui ont un effet sur ce terrain apparaissent.
const targets=[1,3,5,10];
function ruleRows(){
 const m=stageDefs[arena],camps=m.match?.half,rows=[['rules.size',tr(arenaSizes[cfg.size].name),'size']];
 if(camps&&cfg.sport)rows.pop();  // le terrain de match a ses propres dimensions
 if(camps)rows.unshift(['rules.mode',tr(cfg.sport?sports[m.match.kind].title:'rules.fight'),'sport']);
 else if(m.match)rows.unshift(['rules.ball',yn(cfg.ballon),'ballon']);
 if(sportOn(cfg,arena)&&camps){
  rows.push(['rules.target',matchFormats[cfg.format]||tr('rules.custom'),'format']);
  if(cfg.format===matchFormats.length)rows.push(['rules.points',cfg.points,'points']);
  return [...rows,['rules.win_by_two',yn(cfg.two),'two'],['rules.back']];
 }
 const ball=sportOn(cfg,arena),goal=ball||m.goals||m.hoops||m.ropes||m.net?.spike,win=ball||cfg.win;
 if(goal&&!ball)rows.push(['rules.win',tr(cfg.win?'rules.by_points':'rules.by_stocks'),'win']);
 rows.push(goal&&win?['rules.target',cfg.target===1?tr('rules.golden_goal'):cfg.target,'target']:['rules.stocks',cfg.stocks,'stocks']);
 rows.push(['rules.time',cfg.minutes?tr('rules.minutes',{n:cfg.minutes}):tr('rules.no_limit'),'minutes']);
 if(m.walls?.hp)rows.push(['rules.walls',tr(['walls.stay','walls.timed','walls.each_ko'][cfg.walls]),'walls']);
 if(m.ropes)rows.push(['rules.ropes',tr(['ropes.bounce','ropes.ring_out','ropes.breakable'][cfg.ropes]),'ropes']);
 rows.push(['rules.back']);
 return rows;
}
function cycleRule(step){
 const key=ruleRows()[cursor]?.[2];
 if(key==='size')cfg.size=wrap(cfg.size+step,arenaSizes.length);
 if(['win','sport','ballon','two'].includes(key))cfg[key]=1-cfg[key];
 if(key==='format')cfg.format=wrap(cfg.format+step,matchFormats.length+1);
 if(key==='points')cfg.points=1+wrap(cfg.points-1+step,30);
 if(key==='target')cfg.target=targets[wrap(targets.indexOf(cfg.target)+step,targets.length)];
 if(key==='stocks')cfg.stocks=1+wrap(cfg.stocks-1+step,5);
 if(key==='minutes')cfg.minutes=durations[wrap(durations.indexOf(cfg.minutes)+step,durations.length)];
 if(key==='walls'||key==='ropes')cfg[key]=wrap(cfg[key]+step,3);
 save();sound('menu');
}
function practice(){
 if(!drill)drill={saved:game,slow,tries:0,wins:0};
 slow=0;drill.tick=-74;drill.dodge=undefined;drill.result='';drill.tries++;
 game=new Duel([1,0],0,2);
 Object.assign(game.ps[0],{x:-2.65,face:1});
 Object.assign(game.ps[1],{x:1.75,hp:126,face:-1});
 resetCamera();go('fight');
}
function runDrill(inputs){
 const i=drill.tick++;
 if(drill.result){if(i>drill.again)practice();return false}
 if(i<0)return false;
 if(inputs[0].guard&&inputs[0].y<0&&drill.dodge===undefined)drill.dodge=i;
 // Naël suit la course du duel d'ouverture. Aya reste entièrement pilotée par J1.
 // Sa course s'arrête à un endroit, pas à une date : le défi garde sa fenêtre quel que soit le ressenti choisi.
 inputs[1]={x:i>books[0].special.prep+5&&game.ps[1].x>-1.1?-1:0,y:0,special:i===0};
 return true;
}
function judgeDrill(){
 const [aya]=game.ps;
 const success=game.events.some(e=>e.type==='ko'&&e.i===1)&&game.feedback?.name===books[1].special.name&&game.feedback.i===0;
 if(success||aya.hp||drill.tick>=152||game.events.some(e=>e.type==='ko')){
  if(success)drill.wins++;
  drill.result=success?'drill.success':aya.hp?(drill.dodge<books[0].special.prep+5?'drill.too_early':'drill.dodge_on_bounce'):'drill.stay_close';
  drill.again=drill.tick+76;
 }
}
function nav(cmd,d=lastDevice){
 if(capture||screenId==='fight'||screenId==='end')return;
 if(screenId==='setup'){setup.nav(cmd);return}
 if(arcade.handles(screenId)){arcade.nav(cmd);return}
 if(story.handles(screenId)){story.nav(cmd,d);return}
 if(screenId==='replay'){replayInput(cmd);return}
 const vertical=cmd==='up'||cmd==='down',horizontal=cmd==='left'||cmd==='right',step=cmd==='up'||cmd==='left'?-1:1,ok=cmd==='ok',back=cmd==='back';
 if(screenId==='techniques'){
  if(back||ok||cmd==='info'){go(...ficheOrigin);demo=null;return}
  if(horizontal)ficheId=wrap(ficheId+step,cast().length);
  else if(vertical)moveIndex=wrap(moveIndex+step,sheetLength());
  else if(cmd.startsWith('move'))moveIndex=Number(cmd.slice(4));
  else return;
  infoStart=performance.now()/1000;sound('menu');return;
 }
 if(screenId==='guide'){
  if(back||ok||cmd==='info')go(helpFrom);
  else if(vertical||horizontal)cursor=1-cursor;
  return;
 }
 if(screenId==='arena'&&rules){
  const n=ruleRows().length;
  if(back||cmd==='info'||(ok&&cursor===n-1)){rules=false;cursor=arena}
  else if(vertical)cursor=wrap(cursor+step,n);
  else if(horizontal||ok)cycleRule(step);
  if(cmd==='reset'){Object.assign(cfg,{stocks:3,minutes:5,size:2,win:0,target:5,walls:0,ropes:0,sport:1,ballon:0,format:1,points:7,two:0});save()}
  return;
 }
 const len={home:modes.length,options:optionsRows().length,infos:infoNames.length+1,graphics:screenId==='graphics'?gfxRows().length:0,crt:screenId==='crt'?gfxRows().length:0,bind:15,arena:stagesOpen(),pause:screenId==='pause'?pauseRows().length:0,results:4}[screenId];
 if((vertical||horizontal&&['arena','home','results'].includes(screenId))&&len){cursor=wrap(cursor+step,len);sound('menu');return}
 if(screenId==='home'){
  if(cmd==='info')openGuide();
  if(ok){
   if(!cursor)story.open(d);
   else if(cursor===1)arcade.open(d);
   else if(cursor===6){pausedOption=false;optionPage='';go('options')}
   else if(cursor===5)openTechniques(d);
   else{mode=cursor-2;assign(mode,d);choose()}
  }
 }else if(screenId==='select'){
  if(mode===0&&turn===1&&devices[1]<0&&d>=0&&d!==devices[0])devices[1]=d;
  if(mode===0&&turn===1&&d<0&&ok&&devices[1]>=0)devices[1]=devices[0]>=0?-1:-2;
  if(mode===0&&d>=0&&devices[turn]!==d&&!back)return;
  if(mode===0&&d<0&&devices[turn]>=0&&!back&&cmd!=='info')return;
  if(cmd==='info'){openTechniques(d);return}
  if(vertical||horizontal){ids[turn]=vertical?gridStep(ids[turn],step):wrap(ids[turn]+step,cast().length);sound('menu')}
  if(cmd==='reset'&&mode===1&&!arcade.on){cfg.level=wrap(cfg.level+1,3);save();sound('menu')}
  if(ok){doublage.alone(turn,ids[turn],'choix');if(arcade.on)arcade.dial();else if(turn)go('arena',arena);else {turn=1;sound('go')}}
  if(back){if(turn)turn=0;else go('home',arcade.on?1:mode+2)}
 }else if(screenId==='arena'){
  if(cmd==='info'&&(mode!==2||stageDefs[cursor].match)){arena=cursor;rules=true;cursor=0}
  if(ok){arena=cursor;launch()}
  if(back)go('select');
 }else if(screenId==='results'){
  if(back||ok&&cursor===3)go('home',mode+2);
  else if(cmd==='info'||ok&&cursor===1)watch();
  else if(ok){if(cursor===0)startGame();else choose()}
 }else if(screenId==='pause'){
  const n=pauseRows().length;
  if(back||cmd==='pause'||ok&&!cursor){if(!missing){if(!arcade.on&&!story.on)game.level=cfg.level;go('fight')}return}
  if(cmd==='info'){openTechniques(d);return}
  if(ok&&cursor>=n-5){
   if(cursor===n-5)openTechniques(d);
   else if(cursor===n-4)openGuide();
   else if(cursor===n-3){pausedOption=true;optionPage='';go('options')}
   else if(cursor===n-2)arcade.on?arcade.abandon():story.on?story.abandon():choose();else go('home',arcade.on?1:story.on?0:mode+2);
  }else if(drill&&ok){
   if(cursor===1)practice();
   else if(cursor===2){game=drill.saved;slow=drill.slow;drill=null;resetCamera();go('fight')}
  }else if(mode===2&&!drill&&(ok||horizontal)){
   if(cursor===1)game.dummy=wrap(game.dummy+step,4);
   if(cursor===2)game.ps[1].hp=game.percent=clamp(game.ps[1].hp+step*10,0,999);
   if(cursor===3&&ok)for(const p of game.ps)p.meter=100;
   if(cursor===4&&ok){game.reset();resetCamera()}
   if(cursor===5&&ok){infosFrom='pause';go('infos')}
   if(cursor===6)slow=slows[wrap(slows.indexOf(slow)+(step||1),4)];
   if(cursor===7&&ok)practice();
  }
 }else if(screenId==='options'){
  const rows=optionsRows(),row=rows[cursor];
  if(back||ok&&cursor===rows.length-1){
   if(optionPage){const was=optionPage;optionPage='';optionAt(was)}
   else if(pausedOption)go('pause',pauseRows().length-3);else if(story.on)story.retour();else go('home',6);
  }else if(row[1]==null){if(ok)row[2]()}
  else if(ok||horizontal){row[2](step);save();sound('menu')}
 }else if(screenId==='infos'){
  if(back||ok&&cursor===infoNames.length){if(infosFrom==='pause')go('pause',5);else optionAt('options.data')}
  else if(ok||horizontal){toggleInfo(cursor);sound('menu')}
 }else if(screenId==='graphics'||screenId==='crt'){
  const rows=gfxRows(),n=rows.length,row=rows[cursor];
  if(back||ok&&cursor===n-1){optionAt(screenId==='graphics'?'options.graphics':'options.crt');return}
  if(ok&&cursor===n-2){retro.reset();sound('menu');return}
  if((ok||horizontal)&&row.key){
   // Chaque changement est appliqué tout de suite et enregistré ; toucher un réglage passe en CUSTOM.
   const S=retro.S,f=retro.FIELDS.find(f=>f[0]===row.key);
   if(row.key==='preset')retro.set('preset',wrap((S.preset>=retro.PRESETS.length?(step>0?-1:0):S.preset)+step,retro.PRESETS.length));
   else if(typeof f[3][0]==='string')retro.set(row.key,wrap(S[row.key]+step,f[3].length));
   else retro.set(row.key,clamp(S[row.key]+step*f[3][2],f[3][0],f[3][1]));
   sound('menu');
  }
 }else if(screenId==='bind'){
  if(back||ok&&cursor===14){if(setup.on)setup.back();else optionAt('options.bindings')}
  else if(!cursor&&(ok||horizontal))bank=wrap(bank+step,3);
  else if(ok&&cursor===13)resetBindings(bank);
  else if(ok)capture={bank,index:cursor-1};
 }
}
// Avec le CRT sur l'interface, l'image est bombée : le clic est ramené à la position d'origine.
function pointAt(e){const r=front.getBoundingClientRect(),[u,v]=retro.unwarp((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);return [u*1600,v*900]}
function pointer(e){
 const [x,y]=pointAt(e);
 return zones.find(z=>x>=z.x&&x<=z.x+z.w&&y>=z.y&&y<z.y+z.h);
}
// Caméra de l'Histoire à la souris ou au doigt : la prise en cours. Un glissé n'est pas un clic.
let prise=null;
front.onpointermove=e=>{
 if(screenId==='setup'){setup.pointer('move',...pointAt(e),e);return}
 if(prise&&e.buttons){
  if(e.pointerId!==prise.id)return;const [x,y]=pointAt(e);prise.loin||=Math.hypot(x-prise.x0,y-prise.y0)>10;
  if(prise.loin)story.tourner(x-prise.x,y-prise.y);prise.x=x;prise.y=y;return}
 const z=pointer(e);front.style.cursor=z?'pointer':story.promene?'grab':'default';
 if(e.buttons)arcade.drag(...pointAt(e));
 if(z&&z.i!=null&&screenId!=='select'&&!capture&&!arcade.busy)cursor=z.i;
 if(z&&story.handles(screenId))story.hover(z);
};
front.onpointerup=front.onpointercancel=e=>{if(prise?.id===e.pointerId)prise.tenue=false;if(screenId==='setup')setup.pointer('up',...pointAt(e),e)};
front.onpointerdown=e=>{if(screenId==='setup'){if(!e.button)setup.pointer('down',...pointAt(e),e)}else if(screenId==='loading'&&!e.button)loading.click();else if(story.promene){if(!e.button&&!prise?.tenue){const [x,y]=pointAt(e);prise={id:e.pointerId,x,y,x0:x,y0:y,tenue:true};front.setPointerCapture(e.pointerId)}}else if(!e.button&&arcade.drag(...pointAt(e),true))front.setPointerCapture(e.pointerId)};
front.onclick=e=>{
 audioOn();if(screenId==='boot'){boot.press();return}if(screenId==='intro'){opening.press();return}if(screenId==='setup'){setup.pointer('click',...pointAt(e),e);return}
 if(prise?.loin){prise=null;return}
 const z=pointer(e);if(!z||capture)return;
 if(story.handles(screenId)){story.hover(z);if(recit.over?.clic?.(z))return}
 if(z.i!=null&&!z.cmd){
  if(screenId==='select'){ids[turn]=z.i}
  // Au doigt, rien ne survole une carte : le premier appui la montre, le second la prend.
  else if(touch.device>=0&&cursor!==z.i&&['rivals','reward'].includes(screenId)){if(!arcade.busy){cursor=z.i;sound('menu')}return}
  else if(!arcade.busy)cursor=z.i;
 }
 const [x]=pointAt(e);
 nav(z.cmd||(z.adjustable&&x<z.mid?'left':'ok'),touch.device);
};
const visualEvents=new Set(['ready','bille','bond','tache','fresque','vague','coupole','griffes','ruban','pierre','effrite','bras','ancre','prisme','rayon','toupie','parfum','bris','brume','palette','touche','pigment','poudrier','lotus','eclos','fane','couronne','houppe','retouche','sudden','cast','rebirth','charge','full','release','fizzle','warp','reflect','quake','slam','seal','detonate','rhythm','hit','finish','combo','conjure','coreopen','corehit','rupture','breach','overload','assimilate','block','break','ko','catch','bounce','clash','turn','land','jump','dodge','grip','ult','volley','bolt','swap','surge','shatter','gain','barrage','splash','geyser','stroke','flag','pot','plunge','pass','bubble','trap','pop','touch','bank','ballbounce','dive','slide','arm','super','net','point','goal','dunk','ringout','spike','wallbreak','splat','wallhit','post','rim','board','rope','ropebreak']);
function playCue(g,e){
 if(e.type==='cue'){sparkMods.cue(e.cue,e.i);return}
 const who=e.source??(['hit','finish','combo'].includes(e.type)?g.ids[1-e.i]:e.id);
 doublage.event(g,e);
 sound(e.type,who,e.power,e.key,e.intensite==null&&e.type!=='touch'&&e.type!=='call'&&e.type!=='pigment'&&!g.match?.camps?null:e);
}
// Identité de chaque famille de coup : secousse, vibration [durée ms, force].
const feelings={leger:[.25,40,.2],lourd:[1,110,.8],special:[.7,80,.6],critique:[1.2,160,1]};
function addEffect(e,age=0,list=fx){list.push({...e,age,size:clamp(e.power*.08,.42,2.4)})}
function fightStep(inputs){
 if(mode===2&&viewerHolds())return false;
 const veiled=loading.curtain();
 if(intro>0){
  if(intro>countdown){intro=film.enter(!veiled&&inputs.some(u=>u&&actions.some(k=>u.pressed?.[k])));return false}
  const call=calls[--intro];if(call)sound(call[0],0,1,call[1]);if(intro===30)doublage.open(game);
  if(intro>=30)return false;
 }
 // Cinématique d'ultime : la prise s'achève hors champ, puis le duel attend ; le coup final est joué à la dernière image.
 const reel=film.step();
 if(reel==='wait')return false;
 if(reel&&reel!=='run'){showEvents(reel);return true}
 // Zoom de KO : pendant le gel, le duel attend (son propre arrêt sur l'impact s'écoule d'abord), la présentation continue.
 // La direction choisie par la cible reste celle du premier pas de gel : le gel n'offre aucun temps de réaction en plus.
 const held=ko.step(game),s=ko.seq;
 if(s&&inputs[s.i]&&game.ps[s.i].flung===2){if(held&&game.stop<=1&&!s.u)s.u=[inputs[s.i].x,inputs[s.i].y];if(s.u)Object.assign(inputs[s.i],{x:s.u[0],y:s.u[1]})}
 // shortcut: une touche pressée pendant le gel est perdue (pas de mémoire tampon), ajouter un tampon si des joueurs s'en plaignent.
 if(held&&game.stop<=1)return true;
 if(mode===2){
  if(inputs[0].resetTraining){
   if(drill)practice();else{game.reset();resetCamera();storedInput=null;sound('go')}
   return false;
  }
  if(inputs[0].slowTraining){slow=slow?0:2;sound('menu')}
  // Au ralenti, une touche tapée entre deux pas compte au pas suivant.
  if(storedInput){
   for(const k of [...actions,'flick','x','y','rx','ry'])inputs[0][k]||=storedInput[k];
   inputs[0].pressed={...storedInput.pressed,...inputs[0].pressed};storedInput=null;
  }
  if(slow&&(slowTick=(slowTick+1)%slow)){storedInput=inputs[0];return false}
  if(drill&&!runDrill(inputs))return false;
 }
 // Le point marqué se savoure : ralenti et cadres du point aux sports à filet (terrain-vue.js), une demi-seconde au demi-ralenti ailleurs.
 if(game.match?.camps?courtView.film.hold(game):game.match?.wait>75&&(slowTick=(slowTick+1)%2))return false;
 suppressConfirm=false;
 const old=game.ps.map(p=>p.meter);
 if(story.on)story.avant(inputs);game.boxes=shown(3)||shown(4);game.tick(inputs);tallyCombo(game);if(story.on)story.apres();
 if(drill)judgeDrill();
 for(const p of game.ps)if(old[p.i]<100&&p.meter>=100)game.emit('ready',p);
 if(!film.take(game))showEvents(game.events);
 // La manette gronde avec la charge, puis bat doucement une fois pleine.
 for(const {i,act:a} of game.ps)if(a?.charging&&a.loadAt&&a.held%(a.charge<60?6:20)===0)vibrate(i,1+9*a.charge/60,100);
 tape.record(game);
 if(game.winner!==-1){
  score[game.winner]++;screenId='end';outro=game.boss?.fallen?1:50;
  // Le dernier K.-O. filmé (ko.js) et les matchs de ballon (sport.js) ont déjà leur annonce.
  const said=game.boss?.fallen||game.match||ko.said()?'':game.tech==='tech.time'?'temps':game.rules.win===1?'game':'ko';if(said)sound('announce',0,said==='game'?.9:.15,said);
 }
 return true;
}
// Tout ce qu'un pas de duel donne à voir, à entendre et à sentir.
function showEvents(events){
 for(const e of events){
  ko.event(game,e);courtView.film.start(game,e);
  playCue(game,e);
  if(visualEvents.has(e.type))addEffect(e);
  if(e.type==='hit'){const [shake,ms,force]=feelings[e.famille],k=e.intensite;trauma=Math.max(trauma,.3*shake*k*k);vibrate(e.i,22*force*k,ms*(.5+k))}
  else if(e.type==='release'){trauma=Math.max(trauma,.03+.09*e.power);vibrate(e.i,5+17*e.power,60+70*e.power)}
  else if(e.type==='touch'){trauma=Math.max(trauma,.16*e.force**2+(e.smash?.12:0));vibrate(e.i,4+18*e.force,40+90*e.force)}
  else if(e.type==='point'){trauma=Math.max(trauma,.3);vibrate(1-e.by,18,200)}
  else if(e.type==='bank'){trauma=Math.max(trauma,.16*e.power**2);if(e.i>=0)vibrate(game.match.ball.player,3+12*e.power,30+60*e.power)}
  else if(e.type==='super'){trauma=Math.max(trauma,e.step==='go'?.24:.08);vibrate(e.i,e.step==='go'?22:9,e.step==='go'?200:320)}
  else if(e.type==='slide')vibrate(e.i,5,90);
  else if(e.type==='full')vibrate(e.i,16,130);
  else if(e.type==='slam'){trauma=Math.max(trauma,[.05,.13,.26][e.power]);vibrate(e.i,6+8*e.power)}
  else if(e.power>1||e.type==='ko'||e.type==='goal'||e.type==='spike'||e.type==='wallbreak'){
   trauma=Math.max(trauma,e.type==='finish'||e.type==='ko'||e.type==='goal'||e.type==='dunk'||e.type==='spike'||e.type==='wallbreak'?.34:e.type==='quake'||e.type==='detonate'||e.type==='barrage'||e.type==='geyser'||e.type==='pot'?.24:Math.min(.18,e.power*.009));vibrate(e.i,e.type==='ko'?25:e.power);
  }
 }
}
function tick(){
 viewerSync();touch.sync();
 // Espace et Entrée valident tous les deux dans les menus : le jongle les distingue avant que la lecture ne les efface.
 const typed=['loading','boot','intro','setup'].includes(screenId)?[...taps]:[];
 const {inputs,nav:commands}=sample(),pause=inputs.some(u=>u?.pause);
 let age=true;
 if(screenId==='fight'){
  if(missing||pause&&!pauseHeld)pauseGame();
  else age=fightStep(inputs);
 }else if(screenId==='loading'){
  const pressed=k=>pads().some(p=>oldPads.get(p.index)?.buttons[k]);
  if(typed.includes('Space')||pressed(0))loading.key();
  if(typed.some(k=>k==='Enter'||k==='NumpadEnter')||pressed(9))loading.join();
  loading.step();
 }else if(screenId==='boot')boot.step(typed);
 // Un stick tenu répète ses commandes de menu : seul un nouvel appui compte ici.
 else if(screenId==='intro'){if(typed.length||pads().some(p=>oldPads.get(p.index)?.buttons.some(Boolean)))opening.press();
 }else if(screenId==='end'){ko.step(game);if(!--outro){if(arcade.on)arcade.ended();else if(story.on)story.ended();else{go('results');sound('win');if(!game.boss?.fallen){const said=mode?'vainqueur':'joueur'+(game.winner+1),long=k=>soundBank.get(k)?.duration||0;sound('announce',game.ids[game.winner],.8,said);doublage.finish(game,1.15+long('annonce_'+said)+(mode?long(getLocalizedVoice(game.ids[game.winner],'name')):0))}}}}
 else {
  for(const [cmd,d] of commands){
   const before=screenId,first=turn,open=info;
   nav(cmd,d);if(screenId!==before||turn!==first||info!==open)break;
  }
  if(screenId==='setup')setup.step(inputs[0],typed);
  if(arcade.handles(screenId))arcade.step();
  // On joue seul : clavier, manette ou doigt, le dernier touché tient le personnage.
  if(story.handles(screenId)){if(devices[0]!==lastDevice)assign(1,lastDevice);loading.curtain();story.step(inputs[0])}
  if(screenId==='replay'&&tape.step()){
   restoreFx();
   for(const e of tape.at().events)if(e.type!=='dribble')playCue(game,e);
  }
 }
 // Les effets lancés vieillissent au ralenti pendant le gel du zoom de KO.
 if(age&&['fight','end'].includes(screenId))for(fxClock+=ko.rate();fxClock>=1;fxClock--)fx=fx.filter(e=>++e.age<=fxLife);
 pauseHeld=pause;
}
// La séquence de lancement et l'ouverture précèdent le menu, sauf avec un outil de réglage (#…) dans l'adresse.
// Les matières du combat se compilent au menu : pendant le film, Firefox figerait l'image plusieurs secondes.
dressPage();
if(location.hash)compileShaders();else boot.begin()
let lastTime=performance.now(),accum=0,frames=0,fxClock=0;
function loop(now){
 const dt=Math.max(0,Math.min(150,now-lastTime));lastTime=now;accum+=dt;
 let steps=0;while(accum>=1000/60){stale=steps>1;tick();accum-=1000/60;steps++}
 music();draw(now/1000,steps);frames++;requestAnimationFrame(loop);
}
// Des fichiers suivent celui-ci : une image tombée avant leur chargement arrêtait la boucle pour de bon.
addEventListener('DOMContentLoaded',()=>requestAnimationFrame(loop));
