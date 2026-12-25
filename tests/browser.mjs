import {spawn} from 'node:child_process'
import {once} from 'node:events'
import fs from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const dir=fs.mkdtempSync(join(tmpdir(),'hc-'))
const proc=spawn(process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--remote-debugging-port=0','--user-data-dir='+dir,'--disable-crash-reporter','--no-first-run','--disable-background-networking','--enable-unsafe-swiftshader','--disable-extensions','about:blank'],{windowsHide:true})
const height=+process.argv[2]||720,width=height*16/9;
const path='artifacts/'+height+'p-'
const logs=[]
const log=console.log.bind(console)
console.log=(...args)=>{log(...args);logs.push(args)}
let ws
const timeout=setTimeout(()=>{proc.kill();process.exit(2)},170000)
try{
const endpoint=await new Promise((ok,no)=>{proc.on('exit',code=>no(Error('Chrome '+code)));proc.on('error',no);proc.stderr.on('data',data=>{const endpoint=String(data).match(/ws:\/\/[^\s]+/);if(endpoint)ok(endpoint[0])})})
ws=new WebSocket(endpoint);await once(ws,'open')
const pending=new Map(),errors=[];let seq=0,sessionId
ws.onmessage=({data})=>{
 const r=JSON.parse(data);if(r.method==='Runtime.exceptionThrown'){errors.push(r.params.exceptionDetails.exception?.description);console.log(errors.at(-1))}
 if(pending.has(r.id)){pending.get(r.id)(r);pending.delete(r.id)}
}
function send(method,params={}){return new Promise((res,rej)=>{const id=++seq;pending.set(id,r=>r.error?rej(Error(r.error.message)):res(r.result));ws.send(JSON.stringify({id,method,params,sessionId}))})}
const target=(await send('Target.getTargets')).targetInfos.find(t=>t.type==='page')
sessionId=(await send('Target.attachToTarget',{targetId:target.targetId,flatten:true})).sessionId
await send('Runtime.enable');await send('Page.enable')
await send('Emulation.setDeviceMetricsOverride',{width,height,mobile:false,deviceScaleFactor:1})
async function run(expression){const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception.description);return r.result.value}
const url=new URL(process.argv[3]==='dist'?'../dist/FIGHTING-SPARK.html':'../index.html',import.meta.url).href
// Isoler la page de test des périphériques physiques éventuellement utilisés en parallèle.
await send('Page.addScriptToEvaluateOnNewDocument',{source:'navigator.getGamepads=()=>[];try{localStorage["hc-game-v1"]??="{}"}catch{}'}) // un joueur déjà configuré : tests/configuration.mjs teste le tout premier lancement
const boot=async()=>{await wait(850);for(let i=0;i<80&&!await run('typeof screenId!=="undefined"');i++)await wait(100)}
await send('Page.navigate',{url:height===1080?url:url+'#menu'});await boot()
async function snap(key){
 await wait(180)
 const buf=Buffer.from((await send('Page.captureScreenshot',{format:'png'})).data,'base64')
 fs.writeFileSync(path+key+'.png',buf)
 console.log(key,buf.length,await run('[screenId,frames,document.querySelector("#error").textContent]'))
}
async function key(code){for(const type of ['keyDown','keyUp'])await send('Input.dispatchKeyEvent',{type,code,key:code});await wait(235)}
// Écran de chargement : la préparation avance vraiment, le jongle répond, START ou Entrée n'agissent qu'une fois le match prêt.
async function prepare(join=()=>key('Enter')){
 for(let i=0;i<900;i++){
  const [screen,ready]=await run('[screenId,loading.state?.ready||0]')
  if(screen==='fight')return
  assert.equal(screen,'loading');if(ready)await join();else await wait(60)
 }
 throw Error('chargement sans fin')
}
// ARCADE : les premiers écrans aux touches et à la souris, une reprise après rechargement, puis un parcours complet par athlète, chaque écran dessiné.
async function arcadeRun(){
 const until=async(test,ms)=>{for(let i=0;i<ms/60;i++){if(await run(test))return true;await wait(60)}return false}
 await run("localStorage.removeItem(ArcadeSave.key);1");await send('Page.reload');await boot();
 await key('ArrowDown');await key('Enter');assert.deepEqual(await run('[screenId,arcade.on]'),['select',true]);await key('Enter');assert.equal(await run('screenId'),'intensity');
 await key('ArrowRight');assert.equal(await run('arcade.state.D.v'),3.1);await key('ArrowLeft');await key('ArrowLeft');assert.equal(await run('arcade.state.D.v'),2.9);
 // Maintenue, la flèche accélère ; la jauge s'attrape aussi à la souris.
 await send('Input.dispatchKeyEvent',{type:'keyDown',code:'ArrowRight',key:'ArrowRight'});await wait(1500);await send('Input.dispatchKeyEvent',{type:'keyUp',code:'ArrowRight',key:'ArrowRight'});assert(await run('arcade.state.D.v')>5,'la jauge n’accélère pas');
 const at=v=>({x:width*(330+94*v)/1600,y:height*786/900});for(const [type,v] of [['mousePressed',5],['mouseMoved',8],['mouseMoved',10],['mouseReleased',10]])await send('Input.dispatchMouseEvent',{type,...at(v),button:'left',buttons:type==='mouseReleased'?0:1,clickCount:1});
 assert(await run('arcade.state.D.v')>9.8,'la jauge ne suit pas la souris : '+await run('arcade.state.D.v'));await key('ArrowRight');await wait(1300);await snap('overspark');
 await key('Enter');assert.equal(await run('screenId'),'rivals');await wait(500);await snap('adversaires');const wanted=await run('arcade.state.S.offers[cursor].id');await key('Enter');
 assert(await until("screenId==='loading'||screenId==='versus'",3000));while(await run('screenId')==='loading'){if(await run('loading.state?.ready'))await key('Enter');else await wait(60)}
 await until("screenId==='versus'",2000);await wait(500);await snap('versus');assert(await until("screenId==='fight'",6000));assert.deepEqual(await run('[game.ids[1],game.rules.clever??game.clever,game.ps[0].lives]'),[wanted,true,3]);
 // Quitter en plein combat, recharger la page : le parcours reprend au même adversaire.
 await key('Escape');await snap('pause-arcade');await run("go('home');1");await send('Page.reload');await boot();await key('ArrowDown');await key('Enter');assert.equal(await run('screenId'),'arcade');await wait(400);await snap('reprise');await key('Enter');
 assert.equal(await run('arcade.run.currentEncounter.id'),wanted);assert(await until("['loading','versus'].includes(screenId)",3000));
 const told=await run(`(()=>{
  const loopTick=tick,said=[];tick=()=>{};loading.dispose();let ready=null;loading.init=(jobs,done)=>{ready=done};cfg.films=false;
  const steps=(n,each=8)=>{for(let i=0;i<n;i++){const s=screenId;if(screenId==='loading')return;loopTick();if(screenId!=='loading'&&(i%each===0||s!==screenId))draw(performance.now()/1000,1)}};
  try{for(const f of roster){
   go('home');arcade.state.data.run=null;ids[0]=f.id;nav('down');nav('ok');nav('ok');steps(4);arcade.state.D.v=[0,3,6,9,10][f.id%5];steps(20);nav('ok');
   const seen=new Set();let lost=false,guard=0;
   while(screenId!=='ranking'){
    if(++guard>200)throw Error('parcours sans fin : '+screenId);seen.add(screenId);const s=screenId;
    if(s==='rivals'){steps(40);nav(guard%2?'left':'right');nav('ok');steps(36)}
    else if(s==='reward'){steps(50);nav('right');nav('ok');steps(32)}
    else if(s==='loading')ready();
    else if(s==='versus')steps(200,12);
    else if(s==='continue'){steps(30);nav('ok');steps(42)}
    else if(s==='fight'){
     seen.add(arcade.run.currentEncounter.type);if(game.level!==ArcadeEncounter.rules(arcade.run).level||game.ps[0].id!==f.id)throw Error('mauvais combat');
     intro=0;steps(30,6);game.winner=!lost&&arcade.run.step>3&&!game.match?(lost=true,1):0;screenId='end';outro=1;steps(1);
    }else throw Error('écran inattendu '+s);
   }
   steps(80);const r=arcade.run,rec=arcade.record(f.id);if(!r.won||r.remainingOpponents.length||r.defeatedOpponents.length!==roster.length-1||r.continuesUsed!==1||rec.runs!==1)throw Error(f.name+' '+JSON.stringify(r));
   said.push([...seen].sort().join());
  }}finally{tick=loopTick}
  go('home');return [said.length,said.every(s=>['volley','tennis','final','continue'].every(k=>s.includes(k))),arcade.on]
 })()`);
 assert.deepEqual(told,[10,true,false]);
 // Hors Arcade, rien ne reste du parcours : règles, ordinateur et fiches d'origine.
 await run("mode=1;ids=[0,1];arena=0;startGame();1");assert(await run("game.level===cfg.level&&!game.clever&&game.ps.every(p=>modOf(p,'damage')===1&&bodyOf(p)===bodies[p.id])"),'une amélioration a survécu au parcours');
 await run("loading.dispose();go('home');1");console.log('Arcade : dix parcours complets OK')
}
if(height===1080){
 // Ouverture : PRESS A BUTTON attend ; le premier geste lance le film avec le son, qui suit son horloge et finit seul au menu ; un geste la passe ; l'option la retire.
 const reach=t=>run(`new Promise((ok,no)=>{const end=performance.now()+30000;(function f(){if(opening.t>=${t}||!['boot','intro'].includes(screenId))ok(1);else if(performance.now()>end)no(Error('ouverture bloquée à '+opening.t));else setTimeout(f,5)})()})`)
 const memory=()=>run('renderer.info.memory.geometries'),tap=async()=>{for(const type of ['keyDown','keyUp'])await send('Input.dispatchKeyEvent',{type,code:'Enter',key:'Enter'})}
 // Séquence de lancement. Une touche tenue passe le message, jamais la manette ; les boutons essayés n'agissent nulle part ailleurs ; Start enchaîne sur le film.
 const stageIs=async(test,ms=9000)=>{for(let i=0;i<ms/50;i++){if(await run(test))return true;await wait(50)}return false}
 assert.deepEqual(await run('[screenId,boot.stage]'),['boot','dev']);await wait(1200);await snap('message');await send('Input.dispatchKeyEvent',{type:'keyDown',code:'KeyJ',key:'j'});
 assert(await stageIs("boot.stage==='pad'"),'le message ne se passe pas');await wait(1500);assert.deepEqual(await run('[boot.stage,boot.waking,boot.state.press[2]>.9]'),['pad',false,true],'une touche tenue a passé deux écrans');await send('Input.dispatchKeyEvent',{type:'keyUp',code:'KeyJ',key:'j'});
 await run(`window.fake=[{index:0,id:'DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c)',mapping:'standard',axes:[.9,0,0,-.9],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}];navigator.getGamepads=()=>fake;for(const b of [0,1,7])fake[0].buttons[b]={pressed:true,value:1};1`);await wait(500);
 assert.deepEqual(await run("[boot.stage,boot.waking,...[0,1,7].map(b=>boot.state.press[b]>.9),boot.state.press[2]<.1,boot.state.tilt.left[0]>.7,boot.state.tilt.right[1]>.7,boot.calls().filter(l=>l.lit).map(l=>l.key).join()]"),['pad',false,true,true,true,true,true,true,'boot.move,bind.jump,bind.special,boot.shield,boot.smash'],'la manette 3D ne suit pas');await snap('manette')
 // Le schéma dit la vérité, même après une réattribution : chaque action est au bout de son vrai bouton.
 assert.deepEqual(await run("(()=>{const keep=structuredClone(cfg.binds);setBinding(cfg.binds,2,4,4);setBinding(cfg.binds,2,5,12);const l=boot.calls(),of=k=>l.find(x=>x.key===k).to.join();cfg.binds=keep;const d=boot.calls();return [of('bind.jump'),of('bind.attack'),of('bind.up'),d.length,...['Xbox 360 Controller (XInput STANDARD GAMEPAD)','Xbox Wireless Controller (Vendor: 045e)','Wireless Controller (Vendor: 054c)','Pro Controller (Vendor: 057e)','USB Gamepad'].map(id=>boot.familyOf({id,mapping:'standard'})),boot.familyOf({id:'Xbox',mapping:''})]})()"),['4','12','2',9,'xbox','xbox','ps','nintendo','generic','generic'])
 await run("for(const b of fake[0].buttons)b.pressed=false;fake[0].axes.fill(0);1");await wait(120);await run("fake[0].buttons[9].pressed=true;1");assert(await stageIs('boot.waking',500));await wait(100);await run("fake[0].buttons[9].pressed=false;navigator.getGamepads=()=>[];1");await reach(1);await reach(3);const busy=await memory()
 assert.deepEqual(await run('[screenId,ac.state,reelSound.parts.length]'),['intro','running',2],'film sans son')
 const gap=await run('Math.abs(reelSound.until-16.6+opening.t-ac.currentTime)');assert(gap<.12,'image et son décalés de '+gap)
 await reach(11.8);await snap('ouverture');await reach(99);assert.deepEqual(await run('[screenId,opening.on]'),['home',false])
 // Accueil : le film rend toute sa mémoire après le fondu, et les dix athlètes dessinés passent un par un, deux en mémoire au plus.
 await wait(1800);await snap('accueil');const rest=await memory();assert(rest<busy-30,'mémoire gardée : '+[busy,rest])
 assert.equal(await run("(async()=>{const seen=[];for(let i=0;i<10;i++){const s=i*parade.TIME.end;for(let k=0;k<500&&parade.ready(i)<2;k++){parade.draw(s+1);await new Promise(r=>setTimeout(r,20))}for(const u of [.1,1,2.2,2.35,3,4.6])if(parade.draw(s+u)!==i)return 'mauvais athlète';seen.push(parade.ready(i))}return seen.join('')})()"),'2222222222')
 await send('Page.reload');await boot();
 // Sans aucun geste, tout s'enchaîne seul jusqu'à l'étincelle, qui attend sous PRESS A BUTTON : le navigateur n'ouvre pas le son avant.
 await reach(0);assert.equal(await run('screenId'),'intro');await wait(600);assert.equal(await run('opening.t'),0,'le film n’attend pas');await snap('bouton');await tap();await reach(1.5);await tap();await wait(150);assert.equal(await run('screenId'),'home','le film ne se passe pas')
 await run('cfg.opening=cfg.guide=false;save();1');await send('Page.reload');await boot();await stageIs('frames>60');await tap();assert(await stageIs("screenId==='home'",2500),'options ignorées')
 await run('cfg.opening=cfg.guide=true;save();location.hash="menu";1');await send('Page.reload');await boot();assert.equal(await run('screenId'),'home')
 console.log('Ouverture OK')
}
await snap('accueil')
if(height===720){
 await key('KeyJ');await snap('guide');await key('ArrowRight');await snap('commandes');await key('Escape')
}
await key('ArrowDown');await key('ArrowDown');await key('ArrowDown');await key('Enter');await snap('selection')
if(height===720){
 await key('KeyJ');await key('ArrowDown');await snap('coups')
 const previews=await run(`(()=>{
  if(!info||moveIndex!==1)throw Error('Fiche fermée')
  const hero=ficheId,foe=ficheRival,choice=moveIndex;
  let shown=0,contacts=0
  for(const f of roster)for(const [i,key] of slots.entries()){
   ficheId=f.id;ficheRival=(f.id+1)%roster.length;moveIndex=i;c=bg
   for(const frame of [12,25,48,81]){
    previewMove(infoStart+(frame+.1)/40)
    if(frame===12&&demo.g.ps[0].act?.key!==key)throw Error(f.name+' '+key)
    if(demo.g.ps.some(p=>!Number.isFinite(p.x+p.y)))throw Error('Coordonnées')
   }
   if(demo.g.ps.some(p=>p.lives!==3))throw Error('Sortie de la démo '+f.name+' '+key)
   if(demo.g.ps[1].hp>0)contacts++
   shown++
  }
  ficheId=hero;ficheRival=foe;moveIndex=choice;c=ctx;demo=null
  return [shown,contacts]
 })()`)
 assert.deepEqual(previews,[50,48]);console.log('Fiches et contacts',previews)
 await key('Escape')
}
// Dans la grille, chaque case s'atteint aux flèches et la dernière ligne aussi.
assert.deepEqual(await run('roster.map((_,i)=>[gridStep(i,-1),gridStep(i,1)])'),[[9,3],[9,4],[9,5],[0,6],[1,7],[2,8],[3,9],[4,9],[5,9],[7,1]])
await key('ArrowUp');assert.equal(await run('ids[0]'),9);await snap('selection-venus')
await key('ArrowUp');assert.equal(await run('ids[0]'),7);await snap('selection-mako')
await key('ArrowRight');assert.equal(await run('ids[0]'),8);await snap('selection-ewan')
await key('ArrowRight');assert.equal(await run('ids[0]'),9)
await key('ArrowRight');assert.equal(await run('ids[0]'),0)
await key('Enter');await key('Enter');await snap('arene')
if(height===720){
 // Lignes du Toit : taille, vies, durée, retour.
 await key('KeyJ');await key('ArrowRight');await key('ArrowDown');await key('ArrowRight');await key('ArrowDown');await key('ArrowLeft');await snap('regles')
 assert.deepEqual(await run('[rules,cfg.size,cfg.stocks,cfg.minutes,ruleRows().map(r=>r[2]).join()]'),[true,3,4,3,'size,stocks,minutes,'])
 await key('KeyR');await key('Escape')
}
await key('Enter')
assert.equal(await run('screenId'),'loading')
await key('Space');assert.equal(await run('loading.state.juggle.best'),1);assert.equal(await run('localStorage["hors-cadre-jongle"]'),'1')
await key('Enter');assert.equal(await run('screenId'),'loading','Entrée ne lance pas un match non préparé')
await snap('chargement');await prepare()
assert(await run('game.frame===0&&game.ps.every(p=>!p.act&&!p.hp)'),'le duel a commencé pendant le chargement')
await wait(350)
// Entrées : deux pressions les passent, puis READY, SET, GO! mène au duel.
assert(await run('film.on&&intro>countdown'));await snap('entree');await key('KeyJ');await key('KeyJ')
assert(await run('!film.on&&intro>0&&intro<=countdown'),'entrées non passées');await snap('ready')
await run('intro=0')
await send('Input.dispatchKeyEvent',{type:'keyDown',key:'d',code:'KeyD'})
await wait(250);await send('Input.dispatchKeyEvent',{type:'keyUp',key:'d',code:'KeyD'})
await key('KeyK');await snap('combat')
const pre=await run('[performance.now(),frames,game.frame]')
await wait(3100)
const post=await run('[performance.now(),frames,game.frame]')
console.log('fps, simulation/s, ms',...(post.slice(1).map((v,i)=>1000*(v-pre[i+1])/(post[0]-pre[0]))),post[0]-pre[0])
await key('Escape');assert.equal(await run('screenId'),'pause');await snap('pause');await key('Escape')
await run('game.time=35;game.ps[0].hp=150;game.ps[1].hp=0')
await wait(2100);await snap('victoire');assert.equal(await run('screenId'),'results')
await key('Enter');assert.equal(await run('screenId'),'fight')
console.log('Revanche',await run('[game.ps.map(p=>[p.lives,p.hp,p.meter,p.ball]),ac?.state]'))
console.log('Render',await run('(()=>{let gl=renderer.getContext();return [gl.getParameter(gl.getExtension("WEBGL_debug_renderer_info").UNMASKED_RENDERER_WEBGL),renderer.info.render]})()'))
// Reproduire les entrées du scénario avec la simulation normale.
// Entrées rejouées pas à pas : le zoom de KO, qui fait attendre le duel, décalerait le scénario.
await run(`ko.set('preset',0);mode=0;game.mode=0;intro=0;suppressConfirm=false;devices=[-1,-2];Object.assign(game.ps[0],{face:-1,x:1.75,hp:126,lives:1});Object.assign(game.ps[1],{face:1,x:-2.04});
window.realSample=sample;window.k=0;
sample=()=>{const i=k++,u=(x=0,y=0,key)=>({x,y,[key]:true});
 return {inputs:[!i?u(0,0,'special'):i>books[0].special.prep+5&&game.ps[0].x>-1.1?u(-1):u(),i===books[0].special.prep+18?u(0,-1,'guard'):i===54?u(0,0,'special'):u()],nav:[]}}
`)
for(const i of [10,30,64,75,99,113]){
 await run('new Promise(ok=>{function poll(){if(k>='+i+')ok(1);else requestAnimationFrame(poll)}poll()})')
 if(height===720)fs.writeFileSync(path+'action-'+i+'.jpg',Buffer.from((await send('Page.captureScreenshot',{format:'jpeg',quality:92})).data,'base64'))
}
await run('sample=window.realSample;1');await wait(1300)
console.log('Manche 2',await run('[screenId,game.tech,game.winner]'));await run("ko.set('preset',3);1")
assert.equal(await run('game.tech'),'move.pivot_throw')
await key('KeyJ');assert.equal(await run('screenId'),'replay')
await key('Enter');assert(await run('tape.paused'))
const index=await run('tape.index')
await key('ArrowRight');assert.equal(await run('tape.index'),index+1)
await run('tape.seek(66);restoreFx();1')
await snap('ralenti');await key('KeyJ');assert.equal(await run('tape.speed'),1)
await key('Escape');await key('ArrowUp')
assert.deepEqual(await run('[screenId,cursor,game.winner]'),['results',0,1])
await key('Enter')
assert.equal(await run('game.ps.every(p=>!p.hp&&!p.ball&&!p.meter&&p.lives===3)'),true)
await run('intro=0;game.ps[1].lives=1;game.ps[1].x=14.9;game.ps[1].vx=.45;game.ps[1].stun=9')
await wait(1280);assert.equal(await run('screenId'),'results');assert.equal(await run('game.winner'),0)
console.log('3 manches, 2 revanches OK')
if(height===720){
 await key('Escape');for(let i=0;i<3;i++)await key('ArrowUp');await key('Enter')
 assert.equal(await run('screenId'),'options');await snap('options')
 // Sommaire, page Son, deuxième ligne (musique) ; Échap remonte au sommaire puis à l'accueil.
 await key('ArrowDown');await key('ArrowDown');await key('Enter');await key('ArrowDown');await key('ArrowRight')
 assert.deepEqual(await run('[optionPage,cfg.music]'),['options.audio',5]);await key('Escape');assert.deepEqual(await run('[screenId,optionPage,cursor]'),['options','',2])
 await key('Escape');assert.deepEqual(await run('[screenId,cursor]'),['home',6])
 await send('Page.reload');await boot();assert.equal(await run('cfg.music'),5)
 // Langue : textes et voix se choisissent séparément, l'effet est immédiat et survit au rechargement.
 await run("go('options');optionPage='options.language';cursor=0;1");const word=()=>run("[language(),voiceLanguage(),tr('menu.training'),document.documentElement.lang]"),[from]=await word();
 await key('ArrowRight');const swapped=await word();assert.notEqual(swapped[0],from);assert.equal(swapped[3],swapped[0]);assert.equal(swapped[2],swapped[0]==='en'?'Training':'Entraînement');await snap('langue');
 // La langue des voix est dans la page Son : original, français, anglais ; la narration suit les textes en original.
 await run("optionPage='options.audio';cursor=5;setVoiceLanguage('vo');1");assert.equal((await word())[1],swapped[0]);assert.equal(await run('castLanguage()'),'vo');
 await key('ArrowRight');await key('ArrowRight');const mixed=await word();assert.equal(mixed[0],swapped[0]);assert.equal(mixed[1],'en');assert.equal(await run('castLanguage()'),'en');
 await send('Page.reload');await boot();assert.deepEqual(await word(),mixed);await run("cfg.voice='';setLanguage('');1");await send('Page.reload');await boot();assert.equal((await word())[0],from);
 // Pilotes simulés, sans toucher au système.
 await run(`window.fake=[0,1].map(index=>({index,axes:[0,0,0,0],buttons:Array.from({length:16},()=>({pressed:false}))}));navigator.getGamepads=()=>fake;1`)
 async function tap(i,b){await run('fake['+i+'].buttons['+b+'].pressed=true');await wait(95);await run('fake['+i+'].buttons['+b+'].pressed=false');await wait(120)}
 await tap(0,13);await tap(0,13);await tap(0,0);await tap(0,0);await tap(1,0);await tap(0,15);await tap(0,0)
 assert.equal(await run('screenId'),'loading');await tap(0,0);assert(await run('loading.state.juggle.best')>0);await prepare(()=>tap(0,9))
 assert.deepEqual(await run('[screenId,devices,arena]'),['fight',[0,1],1])
 await run('intro=0;window.stashed=fake.pop();1');await wait(180)
 assert.deepEqual(await run('[screenId,missing]'),['pause',true])
 await run('fake.push(stashed)');await tap(0,0)
 assert.deepEqual(await run('[screenId,missing]'),['fight',false])
 await tap(1,0);assert(await run('game.ps[1].y>0&&game.ps[0].y===0'))
 await snap('cour')
 console.log('Options, deux manettes simulées, reconnexion OK')
 await run('go("home",4);1');await key('Enter');await key('Enter');await key('Enter');await key('Enter');await prepare()
 await key('Escape');await key('ArrowDown');await key('ArrowDown');await key('ArrowRight');await key('ArrowDown');await key('Enter')
 assert.deepEqual(await run('[screenId,game.mode,game.ps[1].hp,game.ps[0].meter]'),['pause',2,10,100])
 console.log('Entraînement OK')
 // Zones de coup et du corps, choisies une par une dans « Données affichées ».
 await key('ArrowDown');await key('ArrowDown');await key('Enter');assert.equal(await run('screenId'),'infos')
 for(let j=0;j<3;j++)await key('ArrowDown');await key('Enter');await key('ArrowDown');await key('Enter');await snap('donnees');await key('Escape')
 assert.deepEqual(await run('[screenId,cursor]'),['pause',5]);await key('Escape')
 assert(await run('game.boxes&&screenId==="fight"'))
 await snap('entrainement')
 await key('KeyT');assert(await run('slow'));await key('KeyT')
 await key('KeyR');assert.deepEqual(await run('[game.ps[1].hp,game.ps[0].meter]'),[10,0])
 await key('Escape');await snap('pause-libre');for(let j=0;j<6;j++)await key('ArrowUp');await key('Enter')
 assert(await run('drill!==null'));await snap('defi')
 await run(`window.storedSample=sample;practice();drill.tick=0;
 sample=()=>{const i=drill.tick;return {nav:[],inputs:[i===26?{x:0,y:-1,guard:true}:i===54?{x:0,y:0,special:true}:{x:0,y:0},null]}}`)
 await wait(3000);assert(await run('drill.wins===1'))
 await snap('pivot');await run('sample=window.storedSample;1')
 await key('Escape');await key('ArrowDown');await key('ArrowDown');await key('Enter')
 assert(await run('!drill&&game.boxes&&game.ps[1].hp===10'))
 console.log('Défi et restauration OK')
 await run('optionPage="options.controls";go("options");1')
 // Revoir le guide depuis les options, en sortir, puis régler les touches.
 await key('Enter');await wait(700);assert.equal(await run('screenId'),'boot');await key('KeyK');await wait(200);assert.equal(await run('screenId'),'boot');await key('Enter');await wait(600);assert.deepEqual(await run('[screenId,cursor]'),['options',0]);await key('ArrowDown');
 await key('Enter');await key('ArrowDown');await snap('touches');await key('Enter');await key('KeyF')
 assert.equal(await run('cfg.binds[0][0]'),'KeyF')
 await send('Page.reload');await boot()
 assert.equal(await run('cfg.binds[0][0]'),'KeyF')
 console.log('Réaffectation persistante OK')
 // Zoom de KO forcé dans le vrai rendu : gel, libération, retour au jeu sans erreur.
 await run(`go('fight');ids=[6,1];mode=2;startGame();Object.assign(game.ps[0],{x:-.5,face:1});Object.assign(game.ps[1],{x:.65});ko.arm();
 window.keepSample=sample;window.k=0;sample=()=>({inputs:[k++===0?{x:0,y:0,heavy:true}:{x:0,y:0},null],nav:[]});1`)
 const until=(test,ms)=>run(`new Promise(ok=>{const end=performance.now()+${ms};(function poll(){if(${test})ok(true);else if(performance.now()>end)ok(false);else requestAnimationFrame(poll)})()})`)
 assert(await until('ko.phase()==="DRAMATIC_FREEZE"',3000),'le coup forcé n’a pas lancé la séquence')
 await snap('ko-gel');assert(await run('ko.veil()===1&&!stages.some?.(s=>s?.root.visible)'))
 assert(await until('ko.phase()==="IDLE"',8000),'la séquence ne rend pas la main')
 await run('sample=window.keepSample;1');assert(await run('ko.rate()===1&&cam.userData.lookX!==undefined'))
 console.log('Zoom de KO OK')
 // Spark Rebirth dans le vrai rendu : la pause fige la suspension, la matière d'origine revient, rien ne s'accumule d'une vie à l'autre.
 await run(`go('fight');ids=[2,0];mode=2;startGame();intro=0;window.keepSample=sample;window.push={x:0,y:0};sample=()=>({inputs:[push,null],nav:[]});
 window.fall=()=>{const p=game.ps[0];p.lives=3;p.inv=0;p.x=0;p.y=game.map.blast.bottom-.1};1`)
 const counts=[]
 for(let j=0;j<3;j++){
  await run('push={x:0,y:0};fall();1')
  assert(await until('game.ps[0].reborn&&rebirthPhase(game.ps[0]).name==="BODY_RECONSTRUCTION"',3000),'pas de reconstruction')
  assert(await until('rebirthPhase(game.ps[0]).name==="REBIRTH_HOVER"',3000),'pas de suspension')
  if(!j){
   await snap('renaissance');await run('go("pause");1');const held=await run('game.ps[0].reborn.wait');await wait(300)
   assert.equal(await run('game.ps[0].reborn.wait'),held,'la pause ne fige pas la suspension');await run('go("fight");1')
  }
  await run('push={x:0,y:-1};1');assert(await until('!game.ps[0].reborn&&game.ps[0].protect>0',1500),'pas de départ')
  // Protection entière une fois, écourtée ensuite : seul le ménage compte aux tours suivants.
  await run('push={x:0,y:0};'+(j?'game.ps[0].protect=6;':'')+'1');assert(await until('!game.ps[0].protect&&!game.ps[0].inv',4000),'protection sans fin');await wait(400)
  assert(await run(`[...models.values()].every(o=>{let ok=true;o.root.traverse(m=>{if(m.material?.userData?.U)ok=false});return ok})&&![0,1].some(i=>rebirthView.seat(i).root.visible)`),'matière ou noyau restés en place')
  counts.push(await run('[renderer.info.memory.geometries,renderer.info.memory.textures,renderer.info.programs.length].join()'))
 }
 assert.equal(counts[1],counts[2],'des objets s’accumulent : '+counts.join(' / '))
 await run('sample=window.keepSample;1')
 console.log('Spark Rebirth OK')
 await arcadeRun();
 // Au doigt : la manette tactile naît au premier contact, pilote le combat, puis s'efface devant le clavier.
 const finger=async(x,y,ms=60)=>{await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await wait(ms);await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})}
 await send('Emulation.setTouchEmulationEnabled',{enabled:true});await run("go('home');1");await finger(width/2,20);await wait(150)
 assert.equal(await run("document.querySelector('#tactile').style.display"),'none','écran couché, la manette tactile couvre le menu');
 await run("mode=2;startGame();intro=0;1");await wait(150);assert(await run("[...document.querySelectorAll('#tactile button')].every(b=>b.style.backgroundPositionX&&b.getAttribute('aria-label'))&&iconSheet.naturalWidth===12*iconSheet.naturalHeight&&keyName(cfg.binds[2][4])===iconChar('jump')"),'un bouton tactile sans icône')
 await run('devices[0]=9;1');const [ax,ay]=await run("(()=>{const r=[...document.querySelectorAll('#tactile button')].find(b=>b.dataset.k==='jump').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()")
 await finger(ax,ay,5);assert(await until('game.ps[0].y>0',1500),'le bouton de saut tactile ne fait pas sauter');await snap('tactile')
 await key('KeyJ');assert.equal(await run("document.querySelector('#tactile').style.display"),'none');await send('Emulation.setTouchEmulationEnabled',{enabled:false})
 console.log('Commandes au doigt OK')
}
if(height===1080){
 // Chaque terrain joué et dessiné entre deux ordinateurs, ballon compris, puis chaque annonce de match : le décor et l'affichage les lisent aussi.
 const calls=await run(`(()=>{
  const said=new Set(),loopTick=tick;tick=()=>{};Object.assign(cfg,{sport:1,ballon:1,films:false});
  try{for(let s=0;s<maps.length;s++){
   mode=1;ids=[s%10,(s+4)%10];arena=s;startGame();intro=0;screenId='fight';
   const camps=game.match?.camps,show=()=>{showEvents(game.events);fx=fx.filter(e=>++e.age<=fxLife);draw(game.clock/60,1)};
   for(let i=0;i<(camps?900:120)&&game.winner<0;i++){game.tick([cpu(game,game.ps[0],game.ps[1]),cpu(game,game.ps[1],game.ps[0])]);for(const e of game.events)if(e.type==='call')said.add(e.call);if(i%3===0||game.events.some(e=>e.type==='call'))show()}
   if(camps)for(const k of ['service','match','perfect','smash','block','out','point','game','fault']){game.events.length=0;announce(game,k,0,'Filet');show();said.add(k)}
  }}finally{tick=loopTick}
  return [...said].sort().join()
 })()`)
 assert.equal(calls,'block,fault,game,match,out,perfect,point,service,smash');console.log('17 terrains joués et dessinés OK')
 // Une matière refusée par la carte graphique ne lève aucune erreur : elle manque à l'image. Les cinématiques sont dessinées ici aussi.
 assert.equal(await run("film.warm(game).forEach(f=>retro.hidden(f));renderer.info.programs.filter(p=>!renderer.getContext().getProgramParameter(p.program,35714)).length+' '+!!vfx.sky.parent"),'0 true')
}
assert.equal(await run('document.querySelector("#error").textContent'),'');assert.deepEqual(errors,[])
fs.writeFileSync(path+'tests.json',JSON.stringify(logs,null,2))
} finally{ws?.close();proc.kill();clearTimeout(timeout)}
