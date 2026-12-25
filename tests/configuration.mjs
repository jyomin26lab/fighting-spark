// node tests/configuration.mjs [firefox] [dist] — première configuration, dans un vrai navigateur au profil vide.
// Premier lancement, sauvegarde existante, fermeture en route, langue, niveau d'image, manette simulée, doigt, redémarrage, passage au film, retour depuis les options, stockage refusé.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import fs from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const wait=ms=>new Promise(r=>setTimeout(r,ms)),fox=process.argv.includes('firefox'),W=1280,H=720
const url=new URL(process.argv.includes('dist')?'../dist/FIGHTING-SPARK.html':'../index.html',import.meta.url).href
const dir=fs.mkdtempSync(join(tmpdir(),'hc-'))
if(fox)fs.writeFileSync(join(dir,'user.js'),'user_pref("dom.w3c_touch_events.enabled",1);user_pref("media.autoplay.default",0);user_pref("browser.shell.checkDefaultBrowser",false);user_pref("datareporting.policy.dataSubmissionEnabled",false);user_pref("app.update.enabled",false);')
const proc=fox?spawn(process.env.FIREFOX||'C:/Program Files/Mozilla Firefox/firefox.exe',['--headless','--no-remote','--remote-debugging-port=0','--profile',dir,'about:blank'],{windowsHide:true,env:{...process.env,MOZ_HEADLESS_WIDTH:W,MOZ_HEADLESS_HEIGHT:H}})
 :spawn(process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--remote-debugging-port=0','--user-data-dir='+dir,'--no-first-run','--disable-background-networking','--enable-unsafe-swiftshader','--disable-extensions','about:blank'],{windowsHide:true})
const timeout=setTimeout(()=>{console.log('trop long');proc.kill();process.exit(2)},fox?290000:170000)
let failed=1
try{
 const end=await new Promise((ok,no)=>{proc.on('exit',c=>no(Error('navigateur fermé '+c)));proc.on('error',no);proc.stderr.on('data',d=>{const m=String(d).match(/ws:\/\/[^\s]+/);if(m)ok(m[0])})})
 const ws=new WebSocket(fox?end.replace(/\/$/,'')+'/session':end);await once(ws,'open')
 const pending=new Map(),errors=[];let seq=0,sessionId,context
 ws.onmessage=({data})=>{const r=JSON.parse(data);if(r.method==='Runtime.exceptionThrown')errors.push(r.params.exceptionDetails.exception?.description);if(r.method==='log.entryAdded'&&r.params.type==='javascript'&&r.params.level==='error')errors.push(r.params.text);if(pending.has(r.id)){pending.get(r.id)(r);pending.delete(r.id)}}
 const send=(method,params={})=>new Promise((ok,no)=>{const id=++seq;pending.set(id,r=>r.error?no(Error(method+' '+(r.error.message||r.message))):ok(r.result));ws.send(JSON.stringify({id,method,params,...(sessionId?{sessionId}:{})}))})
 // Deux navigateurs, les mêmes gestes : run, key, tap (doigt), click, before (avant la page), open.
 let run,down,up,click,tap,before,open
 if(fox){
  await send('session.new',{capabilities:{}});context=(await send('browsingContext.getTree')).contexts[0].context;await send('session.subscribe',{events:['log.entryAdded']});await send('browsingContext.setViewport',{context,viewport:{width:W,height:H}})
  run=async e=>{const r=await send('script.evaluate',{expression:`Promise.resolve((0,eval)(${JSON.stringify(e)})).then(v=>JSON.stringify(v))`,target:{context},awaitPromise:true});if(r.type==='exception')throw Error(r.exceptionDetails.text+' '+e.slice(0,120));return r.result.value===undefined?undefined:JSON.parse(r.result.value)}
  const K={Enter:'\uE007',Escape:'\uE00C',ArrowUp:'\uE013',ArrowDown:'\uE015',ArrowLeft:'\uE012',ArrowRight:'\uE014',Tab:'\uE004',KeyD:'d',KeyJ:'j',Space:' ',ShiftLeft:'\uE008'},act=(...a)=>send('input.performActions',{context,actions:a})
  down=k=>act({type:'key',id:'k',actions:[{type:'keyDown',value:K[k]}]});up=k=>act({type:'key',id:'k',actions:[{type:'keyUp',value:K[k]}]})
  const at=(id,kind)=>(x,y)=>act({type:'pointer',id,parameters:{pointerType:kind},actions:[{type:'pointerMove',x:Math.round(x*W/1600),y:Math.round(y*H/900)},{type:'pointerDown',button:0},{type:'pause',duration:50},{type:'pointerUp',button:0}]});click=at('m','mouse');tap=at('t','touch')
  before=s=>send('script.addPreloadScript',{functionDeclaration:`()=>{${s}}`});open=()=>send('browsingContext.navigate',{context,url,wait:'complete'})
 }else{
  const t=(await send('Target.getTargets')).targetInfos.find(t=>t.type==='page');sessionId=(await send('Target.attachToTarget',{targetId:t.targetId,flatten:true})).sessionId
  await send('Runtime.enable');await send('Page.enable');await send('Emulation.setDeviceMetricsOverride',{width:W,height:H,mobile:false,deviceScaleFactor:1})
  run=async e=>{const r=await send('Runtime.evaluate',{expression:e,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception.description+' '+e.slice(0,120));return r.result.value}
  down=k=>send('Input.dispatchKeyEvent',{type:'keyDown',code:k,key:k});up=k=>send('Input.dispatchKeyEvent',{type:'keyUp',code:k,key:k})
  click=async(x,y)=>{for(const type of ['mouseMoved','mousePressed','mouseReleased'])await send('Input.dispatchMouseEvent',{type,x:x*W/1600,y:y*H/900,button:type==='mouseMoved'?'none':'left',clickCount:1})}
  tap=async(x,y)=>{await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x*W/1600,y:y*H/900}]});await wait(50);await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})}
  before=s=>send('Page.addScriptToEvaluateOnNewDocument',{source:s});open=()=>send('Page.navigate',{url})
 }
 const key=async k=>{await down(k);await wait(70);await up(k);await wait(90)}
 const until=async(test,what=test,ms=fox?60000:25000)=>{for(let i=0;i<ms/40;i++){if(await run(test).catch(()=>false))return;await wait(40)}throw Error('jamais : '+what+' '+JSON.stringify(await run('[screenId,typeof setup==="undefined"||setup.state.page]')))}
 const on=async p=>{await until(`screenId==='setup'&&setup.state.page==='${p}'&&!setup.state.swap&&!setup.state.bench`,'page '+p);await wait(120)}
 const start=async()=>{await open();await until('typeof setup!=="undefined"')},store=()=>run("JSON.parse(localStorage.getItem('hc-game-v1'))"),say=(...a)=>console.log('OK',...a)
 const wipe=async(seed={})=>{await run(`localStorage.clear();const o=${JSON.stringify(seed)};for(const k in o)localStorage.setItem(k,JSON.stringify(o[k]));1`).catch(()=>{});await start()}
 // Zones de la page au centre desquelles cliquer ou poser le doigt.
 const spot=async(i,k)=>run(`(()=>{const z=zones.find(z=>z.i===${i}&&(${k}===undefined||z.k===${k})&&z.cmd===undefined);return [z.x+z.w/2,z.y+z.h/2]})()`),last=()=>run('Math.max(...zones.map(z=>z.i??-1))')
 await before('window.fake=[];navigator.getGamepads=()=>window.fake')
 // 1. Stockage vide.
 await start();await on('lang');assert.deepEqual(await run('[cfg.setup,setup.state.first,setup.state.stored,languages[language()].name===(navigator.language.startsWith("fr")?"Français":"English")]'),[0,true,true,true]);assert.equal(await run('voiceChoice()'),'vo');say('premier lancement, stockage vide, voix d’origine')
 // 4. Langue : tout de suite, puis gardée. Les voix et les sous-titres restent libres.
 await key(await run('language()')==='fr'?'ArrowRight':'ArrowLeft');const lang=await run('language()');await key('ArrowDown');for(const v of ['fr','en','vo']){await key('ArrowRight');assert.equal((await store()).voice,v)}await key('ArrowDown');await key('ArrowRight');
 assert.notEqual(await run('subtitleLanguage()'),lang);assert.equal(await run("subtitle('line.nael_1')===locales[subtitleLanguage()]['line.nael_1']&&tr('setup.next')===locales[language()]['setup.next']"),true);
 await key('ArrowUp');await key('ArrowUp');await key('Enter');assert.deepEqual([(await store()).lang,(await store()).setup],[lang,1]);say('langue',lang)
 // 5. Niveau d'image : appliqué et enregistré, la vitesse du combat ne bouge pas. L'essai de l'appareil a choisi.
 await on('image');const best=await run('setup.state.best');assert(best>=0&&await run('retro.S.quality')===best,'conseil');
 // Les pas de jeu par seconde viennent d'une horloge, pas des images.
 const pace=()=>run("new Promise(r=>{const step=setup.step;let n=0;setup.step=(...a)=>{n++;step(...a)};const t=performance.now();setTimeout(()=>{setup.step=step;r(n/(performance.now()-t)*1000)},1500)})"),speeds=[];
 for(let i=0;i<4;i++){await click(...await spot(0,(best+1+i)%4));await wait(900);assert.equal(await run("retro.S.quality"),(best+1+i)%4);speeds.push(await pace())}
 assert(speeds.every(v=>v>56&&v<64),'la vitesse du jeu suit le niveau d’image : '+speeds);const chosen=(best+3)%4;await click(...await spot(0,chosen));await wait(120);assert.equal(await run("JSON.parse(localStorage.getItem('hors-cadre-gfx')).quality"),chosen);say('image, conseillé',await run(`setup.IMAGES[${best}][0]`),'• pas par seconde',speeds.map(v=>v.toFixed(1)).join(' '))
 await key('Enter');await on('look');await key('ArrowRight');assert.equal(await run('retro.S.preset!==undefined&&retro.S.crt'),1);await key('ArrowRight');assert.equal(await run('retro.S.crt'),0);await key('ArrowLeft');await key('Enter')
 // Son : la jauge agit sur le vrai canal, à la touche et à la souris.
 await on('audio');for(let i=0;i<5;i++)await key('ArrowUp');await key('ArrowLeft');assert.equal(await run('cfg.master'),9);const z=await run("(()=>{const z=zones.find(z=>z.row&&z.i===1);return [z.x0+(z.x1-z.x0)*.8,z.y+z.h/2]})()");await click(...z);await wait(100);assert.equal((await store()).music,8);say('écran et son')
 // 3. Fermée en route : la page suivante reprend là, réglages compris.
 await start();await on('audio');assert.deepEqual(await run('[cfg.master,cfg.music,language(),retro.S.quality]'),[9,8,lang,chosen]);say('fermeture en route, reprise à la même étape')
 // 6. Manette.
 const pad=b=>run(`(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));window.fake=[{index:0,id:'DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c)',mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}];const g=fake[0];await w(60);g.buttons[${b}]={pressed:true,value:1};await w(90);g.buttons[${b}]={pressed:false,value:0};await w(120);return lastDevice})()`)
 await pad(1);await on('look');await pad(0);await on('audio');await run("setup.nav('down');1");for(let i=0;i<8&&await run("setup.state.at")!==await last();i++)await pad(13);await pad(0);await on('pad');
 assert.equal(await run('boot.familyOf(boot.active())'),'ps');await pad(14);await pad(14);assert.equal(await run('setup.state.at'),0);await pad(0);await until('!!setup.state.test');
 await run("fake[0].axes[0]=1;1");await wait(300);await run("fake[0].axes[0]=0;1");for(const b of await run('[4,5,8].map(i=>cfg.binds[2][i])'))await pad(b);assert.deepEqual((await run('Object.keys(setup.state.test.done)')).sort(),['guard','jump','light','move']);await pad(9);await until('!setup.state.test');
 // Réattribuer une touche mène à l'écran habituel, qui ramène ici.
 await run("setup.nav('left');1");for(let i=0;i<3&&await run('setup.state.at')!==1;i++)await pad(15);await pad(0);assert.equal(await run('screenId'),'bind');await pad(1);await on('pad');say('manette : navigation, essai des quatre gestes, personnalisation');
 await run('window.fake=[];1');await start();await on('pad')
 // 7. Au doigt, sur les zones affichées, jusqu'au bout.
 await tap(...await spot(await last()));await on('access');await tap(...await spot(0));assert.equal((await store()).subs,false);await tap(...await spot(0));await tap(...await spot(5));assert.equal(await run('textScale()>1'),true);await tap(...await spot(6));assert.match(await run("document.querySelector('main').style.filter"),/aide/);for(let i=0;i<3;i++)await tap(...await spot(6));assert.equal(await run("document.querySelector('main').style.filter"),'');
 await tap(...await spot(await last()));await on('ready');say('doigt')
 // 9. Vers le film : l'étincelle reste au centre, le film part seul, une seule fois.
 const geometries=await run('renderer.info.memory.geometries');await tap(800,690);assert.equal(await run('setup.leaving'),true);await until("screenId==='intro'",'film',6000);const t0=Date.now();await until('opening.t>.3','film lancé',4000);say('film après',Date.now()-t0,'ms');assert.equal(await run("setup.on||!!setup.state.G"),false);
 await key('Enter');await until("screenId==='home'")
 // 8. Redémarrage : plus de configuration, réglages intacts.
 await start();await until("screenId==='boot'&&boot.stage==='pad'");assert.deepEqual(await run('[cfg.setup,cfg.master,cfg.music,cfg.text,language(),retro.S.quality,cfg.voice]'),[9,9,8,1,lang,chosen,'vo']);say('redémarrage, réglages gardés')
 // 10. Depuis les options : retour au même endroit, sans film ; quitter dès la première page aussi.
 await run("go('options');optionPage='options.game';cursor=0;1");const row=await run("optionsRows().findIndex(r=>r[0]==='options.setup')"),shapes=await run('renderer.info.memory.geometries');for(let i=0;i<row;i++)await key('ArrowDown');await key('Enter');await on('lang');await key('Escape');assert.deepEqual(await run('[screenId,optionPage,cursor]'),['options','options.game',row]);
 await key('Enter');await on('lang');await key('Tab');await on('ready');await key('Enter');await until("screenId==='options'",'retour aux options',6000);assert.deepEqual(await run('[optionPage,cursor,cfg.setup,cfg.master,retro.S.quality]'),['options.game',row,9,9,chosen]);say('depuis les options ; géométries',shapes,'→',await run('renderer.info.memory.geometries'))
 // 2. Joueurs d'avant cette version : rien ne leur est demandé, rien ne change.
 await wipe({'hc-game-v1':{fx:3,music:6,lang:'en',shake:false}});await until("screenId==='boot'&&boot.stage==='pad'");assert.deepEqual(await run('[cfg.setup,cfg.fx,cfg.speech,cfg.calls,cfg.music,cfg.shake,cfg.lang,cfg.calm,cfg.voice]'),[9,3,3,3,6,false,'en',false,'']);
 await wipe({'hors-cadre-gfx':{preset:2}});await until("screenId==='boot'&&boot.stage==='pad'");say('sauvegarde existante')
 // Les réglages conseillés, d'une touche.
 await wipe();await on('lang');await key('Tab');await on('ready');assert(await run('setup.state.best')>=0);await key('Enter');await until("screenId==='intro'");assert.equal((await store()).setup,9);say('réglages conseillés en deux touches')
 // Stockage refusé : la configuration se joue quand même, et le dit.
 await run('window.name="refus";1');await before("if(window.name==='refus')Object.defineProperty(window,'localStorage',{get(){throw new DOMException('refus','SecurityError')}})");await start();await on('lang');await key('Tab');await on('ready');assert.equal(await run('setup.state.stored'),false);await key('Enter');await until("screenId==='intro'");say('stockage refusé')
 assert.deepEqual(errors,[]);failed=0;console.log('Première configuration OK • '+(fox?'Firefox':'Chrome'))
}catch(e){console.log('ÉCHEC',e.message,e.stack.split('\n').find(l=>/configuration\.mjs/.test(l)))}finally{clearTimeout(timeout);proc.kill();await wait(600);try{fs.rmSync(dir,{recursive:true,force:true})}catch{}process.exit(failed)}
