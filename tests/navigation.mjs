// node tests/navigation.mjs [trajets|retours|cas] — dans le vrai jeu : la course automatique relie les lieux de l'acte sans jamais traverser un mur ni se téléporter, et rend la main dès qu'il le faut.
import {spawn} from 'node:child_process'
import fs from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
const parts=process.argv[2]?[process.argv[2]]:['trajets','retours','cas'],proc=spawn(process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--remote-debugging-port=0','--user-data-dir='+fs.mkdtempSync(join(tmpdir(),'fs-')),'--no-first-run','--enable-unsafe-swiftshader','--disable-extensions','--mute-audio','about:blank'],{windowsHide:true})
let rate=0
try{
const end=await new Promise((ok,no)=>{proc.on('error',no);proc.on('exit',c=>no(Error('Chrome '+c)));proc.stderr.on('data',d=>{const m=String(d).match(/ws:\/\/[^\s]+/);if(m)ok(m[0])})})
const ws=new WebSocket(end),pending=new Map(),errors=[];let seq=0,sessionId;await new Promise((ok,no)=>{ws.onopen=ok;ws.onerror=no})
ws.onmessage=({data})=>{const r=JSON.parse(data);if(r.method==='Runtime.exceptionThrown')errors.push(r.params.exceptionDetails.exception?.description);pending.get(r.id)?.(r);pending.delete(r.id)}
const send=(method,params={})=>new Promise((ok,no)=>{const id=++seq;pending.set(id,r=>r.error?no(Error(r.error.message)):ok(r.result));ws.send(JSON.stringify({id,method,params,sessionId}))})
sessionId=(await send('Target.attachToTarget',{targetId:(await send('Target.getTargets')).targetInfos.find(t=>t.type==='page').targetId,flatten:true})).sessionId
await send('Runtime.enable');await send('Page.enable');await send('Page.addScriptToEvaluateOnNewDocument',{source:'navigator.getGamepads=()=>[]'});await send('Page.navigate',{url:new URL('../index.html',import.meta.url).href+'#menu'})
const run=async e=>{const r=await send('Runtime.evaluate',{expression:'(async()=>{'+e+'})()',returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description);return r.result.value}
for(let i=0;i<150&&!await run('return typeof story!=="undefined"&&typeof frames!=="undefined"&&frames>3').catch(()=>0);i++)await new Promise(r=>setTimeout(r,200))
await run(fs.readFileSync(new URL('pilote.js',import.meta.url),'utf8').replace(/;1\s*$/,''))
await run(`window.z0={x:0,y:0,rx:0,ry:0};window.VUS=Object.fromEntries(menus.ORDRE.map(z=>['vu_'+z,true]));
 window.partie=async(o={})=>{PIL.nouvelle({etape:'libre',style:2,niveau:Partie.TOP,...o,drapeaux:{sac_recu:true,kanda_seul:true,...VUS,...o.drapeaux}});await PIL.libre();for(const d of guidage.LECONS)recit.P.drapeaux['appris_'+d.id]=true};
 window.poser=async(l,x,z)=>{await PIL.libre();navigation.lacher();recit.lancer(function*(){yield* recit.aller(l,x,z,-1.57)});await PIL.libre()};
 window.pas=u=>PIL.pas({...z0,...u});
 // Pas à pas jusqu'à l'arrivée ; relève tout saut anormal du personnage.
 window.courir=async(d,max=30000)=>{navigation.choisir(d);navigation.chemin();for(let i=0;i<90&&!navigation.champ;i++)pas();if(!navigation.lancerAuto())return {fail:'pas de chemin'};let n=0,saut=0,l=recit.L.id,x=recit.hero.x,z=recit.hero.z,t=performance.now(),long=0;const lieux=[l];
  for(;n<max&&navigation.auto;n++){const a=performance.now();pas();long=Math.max(long,recit.scene?0:performance.now()-a);const h=recit.hero;if(recit.L.id!==l){l=recit.L.id;lieux.push(l)}else if(!recit.scene)saut=Math.max(saut,Math.hypot(h.x-x,h.z-z));x=h.x;z=h.z;if(performance.now()-t>40){await new Promise(r=>setTimeout(r));t=performance.now()}}
  return {s:+(n/60).toFixed(1),L:recit.L.id,x:+x.toFixed(1),z:+z.toFixed(1),saut:+saut.toFixed(2),lieux,long:Math.round(long),butees:navigation.bloques.length,reste:Math.round(Math.hypot(x-d.x,z-d.z)),motif:navigation.motif,arrive:recit.L.id===d.lieu&&Math.hypot(x-d.x,z-d.z)<4}}`)
const dire=(ok,nom,r)=>{if(!ok)rate++;console.log(ok?'ok  ':'RATÉ',nom.padEnd(34),typeof r==='string'?r:JSON.stringify(r))}
// ── Trajets : [nom, départ, arrivée].
if(parts.includes('trajets')||parts.includes('retours')){
 await run('await partie()')
 const M=['residentiel',-62,113],K=['labo',2.6,2],PC=['parc',0,60],AC=['academie',0,40],CE=['centre',0,20],PL=['plage',6,-60]
 for(const [nom,a,b,lot] of [['maison → laboratoire',M,K],['laboratoire → parc',K,PC],['parc → académie',PC,AC]].map(x=>[...x,'trajets']).concat([['académie → maison',AC,['chambre',0,0]],['centre → plage',CE,PL],['café → librairie',['cafe',0,0],['librairie',0,0]],['plage → supérette (soins)',PL,['superette',0,0]],['école → toit',['ecole',0,0],['toit',0,0]],['gymnase → dojo',['gymnase',0,0],['dojo',0,0]]].map(x=>[...x,'retours']))){if(!parts.includes(lot))continue;
  const r=await run(`await poser(...${JSON.stringify(a)});navigation.bloques.length=0;return courir({lieu:'${b[0]}',x:${b[1]},z:${b[2]}})`);dire(r.arrive&&r.saut<.4,nom,r)}
}
// ── Cas particuliers.
if(parts.includes('cas')){
 const cas=async(nom,code)=>{const r=await run(code).catch(e=>'erreur '+e.message);dire(r===true||r?.ok,nom,r===true?'':r)}
 await run('await partie()')
 await cas('vers un habitant',`await poser('parc',0,60);const h=recit.gens.find(g=>g.parler&&!g.suit&&!g.bete&&Math.hypot(g.x,g.z-60)>25);const r=await courir({lieu:'parc',x:h.x,z:h.z});return {ok:r.arrive,...r}`)
 await cas('quête secondaire suivie',`await poser('centre',0,20);delete recit.P.nav;const p=recit.P;for(const q in quetes.QUETES){p.suivie=q;const c=quetes.cible(p);if(c)break}const c=quetes.cible(p);if(!c)return {ok:true,note:'aucune quête en cours : but = histoire',b:navigation.but()};return {ok:navigation.but().type==='quete'&&navigation.but().lieu===c.zone,c}`)
 await cas('changer de but en route',`await poser('parc',0,60);delete recit.P.suivie;navigation.choisir({lieu:'parc',x:0,z:-150});navigation.chemin();for(let i=0;i<60;i++)pas();navigation.lancerAuto();for(let i=0;i<200;i++)pas();const z1=recit.hero.z;navigation.choisir({lieu:'parc',x:0,z:120});for(let i=0;i<500;i++)pas();return {ok:z1<50&&recit.hero.z>z1+25&&!!navigation.auto,z1,z2:recit.hero.z}`)
 for(const [n,u] of [['stick','{x:.6}'],['saut','{jump:true}'],['garde','{guard:true}'],['pause','{pause:true}']])await cas('arrêt immédiat : '+n,`await poser('parc',0,60);navigation.choisir({lieu:'parc',x:0,z:-150});navigation.chemin();for(let i=0;i<60;i++)pas();navigation.lancerAuto();for(let i=0;i<60;i++)pas();const a=!!navigation.auto;pas(${u});return a&&!navigation.auto`)
 await cas('arrêt : menu ouvert',`await poser('parc',0,60);navigation.choisir({lieu:'parc',x:0,z:-150});navigation.chemin();for(let i=0;i<60;i++)pas();navigation.lancerAuto();for(let i=0;i<30;i++)pas();recit.nav('pause',-1);const o=!!recit.over;for(let i=0;i<5;i++)pas();const stop=!navigation.auto;recit.nav('pause',-1);await PIL.libre();return o&&stop`)
 await cas('arrêt : dialogue',`navigation.lancerAuto();for(let i=0;i<30;i++)pas();recit.lancer(function*(){yield* recit.say('hero','avant_kai',{})});for(let i=0;i<10;i++)story.step({...z0});const s=!navigation.auto;await PIL.libre();return s`)
 await cas('arrêt : combat',`await poser('parc',0,60);for(let i=0;i<60;i++)pas();navigation.lancerAuto();for(let i=0;i<30;i++)pas();const h=recit.gens.find(g=>g.bagarre);recit.lancer(h.parler,h);let v=false;for(let i=0;i<4000&&!v;i++){await PIL.un();v=screenId==='fight'}const s=!navigation.auto;await PIL.libre();return {ok:v&&s,v,s}`)
 await cas('sauvegarde reprise',`navigation.choisir({lieu:'cafe',x:0,z:0,type:'soin'});const q=Partie.lire(JSON.parse(JSON.stringify(recit.P)));return q.nav.lieu==='cafe'&&q.nav.type==='soin'`)
 await cas('ancienne sauvegarde sans but',`const d=JSON.parse(JSON.stringify(recit.P));delete d.nav;d.nav=undefined;return !!Partie.lire(d)&&!Partie.lire(d).nav&&!Partie.lire({...d,nav:{lieu:'<b>',x:1,z:2}}).nav`)
 await cas('obstacle qui bouge',`await poser('parc',0,60);const g=recit.gens.find(g=>!g.suit&&!g.bete)||recit.gens[0];let pire=9;navigation.choisir({lieu:'parc',x:0,z:-40});navigation.chemin();for(let i=0;i<60;i++)pas();navigation.lancerAuto();for(let i=0;i<900&&navigation.auto;i++){const h=recit.hero;if(i<500){g.path=null;g.x=h.x+Math.cos(h.dir)*2.4*(i%200<150?1:3);g.z=h.z-Math.sin(h.dir)*2.4*(i%200<150?1:3)}pas()}return {ok:recit.hero.z<30,z:recit.hero.z,rate:navigation.auto?.rate}`)
 await cas('emmuré : la main est rendue',`await poser('parc',0,60);navigation.choisir({lieu:'parc',x:0,z:-150});navigation.chemin();for(let i=0;i<60;i++)pas();navigation.lancerAuto();const x=recit.hero.x,z=recit.hero.z;let n=0;for(;n<3000&&navigation.auto;n++){pas();recit.hero.x=x;recit.hero.z=z}return {ok:!navigation.auto&&n<900,s:n/60}`)
 await run(`await partie({etape:'sortir'})`)
 await cas('lieu fermé : guide vers l’étape',`await poser('residentiel',-62,113);navigation.choisir({lieu:'academie',x:0,z:20});const b=navigation.but();return {ok:navigation.voulu().lieu==='academie'&&b.type==='histoire'&&b.lieu==='labo',b}`)
 await cas('avant le sac : pas de guide',`recit.P.drapeaux.sac_recu=false;for(let i=0;i<8;i++)pas({ult:true});for(let i=0;i<5;i++)pas();const r=!navigation.guide;recit.P.drapeaux.sac_recu=true;return r`)
 await cas('guide : appel, puis renvoi',`await poser('residentiel',-62,113);const tape=()=>{for(let i=0;i<8;i++)pas({ult:true});for(let i=0;i<5;i++)pas()};tape();const a=navigation.guide?.etat;for(let i=0;i<120;i++)pas();const m=navigation.guide?.etat;tape();for(let i=0;i<100;i++)pas();return {ok:a==='sort'&&/mene|attend/.test(m)&&!navigation.guide,a,m}`)
 await cas('guide : le joueur s’égare',`await poser('residentiel',-62,113);navigation.choisir({lieu:'labo_accueil',x:0,z:3});navigation.appeler();for(let i=0;i<100;i++)pas();let vu=false;const b=chemins.vers('residentiel',10,-150,recit.P);b.avancer();for(const [x,z] of b.suite(recit.hero.x,recit.hero.z).filter((_,i)=>i%6===5).slice(0,30))for(let i=0;i<120&&Math.hypot(recit.hero.x-x,recit.hero.z-z)>3;i++){const h=recit.hero,dx=x-h.x,dz=z-h.z,d=Math.hypot(dx,dz),w=monde.eye.yaw;pas({x:(Math.cos(w)*dx-Math.sin(w)*dz)/d,y:(-Math.sin(w)*dx-Math.cos(w)*dz)/d});vu||=navigation.guide?.etat==='perdu'}for(let i=0;i<400;i++)pas();return {ok:vu&&!navigation.guide,vu,g:navigation.guide?.etat,x:recit.hero.x}`)
}
if(errors.length){rate++;console.log(errors.slice(0,4))}
}finally{proc.kill()}
console.log(rate?rate+' raté(s)':'Navigation OK');process.exit(rate?1:0)
