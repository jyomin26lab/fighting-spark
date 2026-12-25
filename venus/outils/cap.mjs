// node cap.mjs script.js outprefix [W H] : charge le jeu, exécute le script (async, renvoie [[nom,dataURL]…] ou objet), enregistre.
import {spawn} from 'node:child_process';import {once} from 'node:events';import fs from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';
const [,,script,out,W=1280,H=720,page='index.html']=process.argv,wait=ms=>new Promise(r=>setTimeout(r,ms));
const dir=fs.mkdtempSync(join(tmpdir(),'hcv-'));
const proc=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--remote-debugging-port=0','--user-data-dir='+dir,'--disable-crash-reporter','--no-first-run','--disable-background-networking','--enable-unsafe-swiftshader','--allow-file-access-from-files','--disable-extensions','--autoplay-policy=no-user-gesture-required','--mute-audio','about:blank'],{windowsHide:true});
const kill=setTimeout(()=>{console.log('délai');proc.kill();process.exit(2)},150000);
const ep=await new Promise(ok=>proc.stderr.on('data',d=>{const m=String(d).match(/ws:\/\/[^\s]+/);if(m)ok(m[0])}));
const ws=new WebSocket(ep);await once(ws,'open');const pend=new Map();let seq=0,sid;
ws.onmessage=({data})=>{const r=JSON.parse(data);if(r.method==='Runtime.exceptionThrown')console.log('ERR',r.params.exceptionDetails.exception?.description?.slice(0,600));if(r.method==='Runtime.consoleAPICalled'&&['error','warning'].includes(r.params.type))console.log(r.params.type,r.params.args.map(a=>a.value||a.description).join(' ').slice(0,700));if(pend.has(r.id)){pend.get(r.id)(r);pend.delete(r.id)}};
const send=(method,params={})=>new Promise((res,rej)=>{const id=++seq;pend.set(id,r=>r.error?rej(Error(r.error.message)):res(r.result));ws.send(JSON.stringify({id,method,params,sessionId:sid}))});
const t=(await send('Target.getTargets')).targetInfos.find(t=>t.type==='page');sid=(await send('Target.attachToTarget',{targetId:t.targetId,flatten:true})).sessionId;
await send('Runtime.enable');await send('Page.enable');await send('Emulation.setDeviceMetricsOverride',{width:+W,height:+H,mobile:false,deviceScaleFactor:1});
const run=async e=>{const r=await send('Runtime.evaluate',{expression:e,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value};
await send('Page.addScriptToEvaluateOnNewDocument',{source:'navigator.getGamepads=()=>[];try{localStorage["hc-game-v1"]??="{}"}catch{}'});
await send('Page.navigate',{url:'file:///'+process.cwd().replace(/\\/g,'/').replace(/ /g,'%20')+'/'+page+'#menu'});await wait(700);
for(let i=0;i<150&&!await run('typeof screenId!=="undefined"');i++)await wait(100);
try{const r=await run('(async()=>{'+fs.readFileSync(script,'utf8')+'\n})()');
 if(Array.isArray(r)&&r[0]?.[1]?.startsWith?.('data:'))for(const [n,u] of r)fs.writeFileSync(out+n+'.png',Buffer.from(u.split(',')[1],'base64'));else console.log(JSON.stringify(r,null,1)?.slice(0,6000));
}catch(e){console.log('ÉCHEC',String(e).slice(0,1500))}
clearTimeout(kill);proc.kill();await wait(300);try{fs.rmSync(dir,{recursive:true,force:true})}catch{}process.exit(0);
