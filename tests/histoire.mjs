// node tests/histoire.mjs [discipline 0-8] [réponse 0-2] [perd] [saute] [dist] — joue l'Acte 1 du début à la fin dans Chrome, avec le stick et les boutons.
// À chaque étape la partie est rangée, relue et comparée. « perd » : le duel contre Kaï est perdu ; « saute » : toutes les scènes sont passées.
import {spawn} from 'node:child_process'
import fs from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const args=process.argv.slice(2),has=k=>args.includes(k),[style=2,reponse=0]=args.filter(a=>/^\d$/.test(a)).map(Number),vainqueur=!has('perd'),SAUTE=has('saute')
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const proc=spawn(process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--remote-debugging-port=0','--user-data-dir='+fs.mkdtempSync(join(tmpdir(),'fs-')),'--no-first-run','--disable-background-networking','--enable-unsafe-swiftshader','--disable-extensions','about:blank'],{windowsHide:true})
const limit=setTimeout(()=>{console.log('trop long');proc.kill();process.exit(2)},170000)
try{
const end=await new Promise((ok,no)=>{proc.on('exit',c=>no(Error('Chrome '+c)));proc.on('error',no);proc.stderr.on('data',d=>{const m=String(d).match(/ws:\/\/[^\s]+/);if(m)ok(m[0])})})
const ws=new WebSocket(end),pending=new Map(),errors=[];let seq=0,sessionId;await new Promise((ok,no)=>{ws.onopen=ok;ws.onerror=no})
ws.onmessage=({data})=>{const r=JSON.parse(data);if(r.method==='Runtime.exceptionThrown')errors.push(r.params.exceptionDetails.exception?.description);if(r.method==='Runtime.consoleAPICalled'&&r.params.type==='error')errors.push(r.params.args.map(a=>a.value||a.description).join(' ').slice(0,200));pending.get(r.id)?.(r);pending.delete(r.id)}
const send=(method,params={})=>new Promise((ok,no)=>{const id=++seq;pending.set(id,r=>r.error?no(Error(r.error.message)):ok(r.result));ws.send(JSON.stringify({id,method,params,sessionId}))})
sessionId=(await send('Target.attachToTarget',{targetId:(await send('Target.getTargets')).targetInfos.find(t=>t.type==='page').targetId,flatten:true})).sessionId
await send('Runtime.enable');await send('Page.enable');await send('Emulation.setDeviceMetricsOverride',{width:1280,height:720,mobile:false,deviceScaleFactor:1})
// Une vraie manette branchée sur le PC jouerait à la place du robot.
await send('Page.addScriptToEvaluateOnNewDocument',{source:'navigator.getGamepads=()=>[]'})
await send('Page.navigate',{url:new URL(has('dist')?'../dist/FIGHTING-SPARK.html':'../index.html',import.meta.url).href+'#menu'})
const run=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description);return r.result.value}
const R=async f=>JSON.parse(await run('(async()=>JSON.stringify(await (async()=>{'+f+'})())??"null")()'))
for(let i=0;i<120&&!await run('typeof story!=="undefined"&&typeof frames!=="undefined"&&frames>3').catch(()=>0);i++)await wait(200)
await run(fs.readFileSync(new URL('pilote.js',import.meta.url),'utf8'))
// Une scène qui ne rend jamais la main laisse le joueur devant un écran noir : l'essai s'arrête là, au lieu de recharger la partie et de continuer.
await run(`PIL.libre=async()=>{if(await PIL.jusque(()=>screenId==='aventure'&&!recit.scene&&recit.veil.k<.3,12000))return true;throw Error('une scène ne finit jamais, étape '+recit.P.etape)};1`)
// Ce qu'il faut faire à chaque étape, et par où passer.
await run(`PIL.vic=${vainqueur};PIL.fl=20;PIL.HIST=[];
{const v0=PIL.jusque;let der='';
 // Réponses : toujours la même rangée, sauf pour ne pas tourner en rond.
 let nb={};const nav0=recit.nav;window.REPS=${reponse};
 PIL.panneau=o=>{const k=o.nPIL=(o.nPIL||0)+1;
  // Le scanner : dans chaque catégorie, on entre, on change une option, on valide ; « fini » referme.
  if(o.etat&&'corps' in o.etat){if(k>9&&k%4===0){o.rPIL=o.etat.dans&&!o.rPIL;recit.nav(o.rPIL?'right':'ok',-1)}return}
  if(recit.P.etape==='reveil'){const g={10:'ok',12:'right',14:'ok',16:'down',18:'ok',40:'pause'}[k];if(g)recit.nav(g,-1);return}if(o.decor&&recit.P.etape==="choix"&&!o.vuPIL&&k>30){o.vuPIL=1;for(let i=0;i<${style};i++)recit.nav('right',-1);return}if(k%50===49){PIL.vus.push('[panneau]');recit.nav('ok',-1)}};
 const s0=story.step;story.step=u=>{const a=recit.ask;if(a&&a.age===9){const k=a.list.join('|'),n=nb[k]=(nb[k]||0)+1;let r=Math.min(window.REPS,a.list.length-1);if(n>1)r=(r+n-1)%a.list.length;PIL.reps=[r]}
  ${SAUTE?"if(recit.scene&&screenId==='aventure'&&!recit.ask&&!recit.over)u={x:0,y:0,rx:0,ry:0,pause:true};":''}
  s0(u);
  // Personne dans l'anneau de la machine pendant le test.
  const gene=recit.scene&&recit.L?.id==='labo'&&!recit.decor&&[recit.hero,...recit.gens].find(h=>h.visible&&Math.abs(h.x)<2.1&&Math.abs(h.z+1.4)<.65)?.id;if(gene&&!PIL.errs.includes(gene+' traverse la machine'))PIL.errs.push(gene+' traverse la machine');
  const e=recit.P&&recit.P.etape;if(e!==der){der=e;PIL.HIST.push([e,PIL.n])}};}
window.PORTE=async v=>{const s=recit.L.spots.find(s=>s.vers&&s.vers[0]===v);if(!s)return {fail:'pas de porte '+v+' dans '+recit.L.id};const r=await PIL.va(s.x,s.z,.5,{fin:[s.x,s.z]});await PIL.libre();return r};
window.SORTIE=async v=>{const s=hikari.plans(recit.L.id).sorties.find(s=>s.vers===v||s.vers&&s.vers[0]===v);if(!s)return {fail:'pas de sortie '+v+' dans '+recit.L.id};const r=await PIL.va(s.x,s.z,2.5,{fin:[s.x+(s.nx||0)*7,s.z+(s.nz||0)*7]});await PIL.libre();return r};
window.RUE=['residentiel','centre','route','parc','scolaire','academie'];
window.DEDANS={chambre:'palier',palier:'foyer',foyer:'residentiel',labo:'labo_accueil',labo_accueil:'residentiel',essai:'labo',ecole:'academie'};
window.ALLER=async z=>{for(let i=0;i<9&&recit.L.id!==z;i++){const l=recit.L.id;let r;if(DEDANS[l]&&!(z==='labo'&&l==='labo_accueil'))r=await PORTE(DEDANS[l]);else if(z==='labo')r=l==='residentiel'?await PORTE('labo_accueil'):l==='labo_accueil'?await PORTE('labo'):await SORTIE('residentiel');else if(z==='ecole'&&l==='academie')r=await PORTE('ecole');else{const a=RUE.indexOf(l),b=RUE.indexOf(z==='ecole'?'academie':z);r=await SORTIE(RUE[a+Math.sign(b-a)])}if(r&&r.fail)return r;await PIL.libre();if(recit.P.etape!==ALLER.e)return {stop:recit.P.etape}}return {}};
window.JEU={reveil:()=>PIL.jusque(()=>recit.P.etape!=='reveil',20000),maman:async()=>{await ALLER('foyer');return PIL.voir('maman')},sortir:async()=>ALLER('residentiel').then(r=>r.fail?r:ALLER('labo')),labo:async()=>{await ALLER('labo');return PIL.voir('kanda')},
 choix:async()=>{await ALLER('labo');const r=await PIL.va(0,.6,.3);return r},tuto:async()=>{await ALLER('labo');return PIL.voir('kanda')},
 route:async()=>{const r=await ALLER('parc');return r.fail||r.stop?r:PIL.va(0,150)},ren:async()=>{await ALLER('parc');const b=acte1.cible(recit.P);return PIL.va(b.x,b.z,1)},mei:async()=>{await ALLER('parc');return PIL.va(0,-34)},
 kai:async()=>{const r=await ALLER('scolaire');return r.fail||r.stop?r:PIL.va(0,-46)},pont:()=>ALLER('academie'),academie:async()=>{const r=await ALLER('ecole');return r.fail||r.stop?r:PIL.voir('accueil')},
 coach:async()=>{await ALLER('academie');if(Math.abs(recit.hero.x)<9)await PIL.va(0,44);return PIL.voir(distribution.COACHS[recit.P.style])},journee:async()=>{await ALLER('ecole');return PIL.voir('ren')},soir:async()=>{const r=await ALLER('scolaire');return r.fail||r.stop?r:PIL.va(0,-26)},alarme:async()=>{await ALLER('scolaire');return PIL.va(88,-6)},fin:()=>PIL.jusque(()=>recit.P.etape==='libre',4000)};1`);
await run('story.open(-1);cine.passage.passer();story.commencer(2,Partie.neuve());1');
// Rangée, relue : tout ce que le joueur a construit doit revenir à l'identique.
const relire=()=>R("const vu=()=>{const {temps,le,lieu,...p}=recit.P;return JSON.stringify({...p,ou:lieu.id})};story.garder();const avant=vu();Partie.oublier();const p=Partie.tout()[2];story.versSauvegardes();story.commencer(2,JSON.parse(JSON.stringify(p)));await PIL.libre();return [avant,vu(),JSON.stringify(recit.hero.look)===JSON.stringify(recit.P.fiche)]")
let der='',meme=0;const vues=[]
for(;;){
 await R('return await PIL.libre()');const e=await run('recit.P.etape');if(e==='libre')break
 if(e===der)assert(++meme<10,'bloqué à l’étape '+e);else{meme=0;vues.push(der=e);if(e!=='reveil'){const [a,b,look]=await relire();assert.equal(b,a,'la sauvegarde change la partie à l’étape '+e);assert(look,'le personnage relu n’a plus la même apparence')}}
 // La boussole montre un point où l'on peut marcher, et l'objectif a son texte.
 if(e!=='reveil'){const [q,ok]=await R('const q=guidage.cap(acte1.but(recit.P));return [q,!!q&&!!PIL.chemin(q.x,q.z,3.5)]');assert(ok,`étape ${e} : la boussole mène à ${JSON.stringify(q)}, hors d'atteinte`)}
 const r=await R(`ALLER.e=recit.P.etape;return await JEU['${e}']()`);if(r?.fail){console.log(e,r.fail);assert(++meme<4,e+' : '+r.fail)}
 await R('return await PIL.jusque(()=>!recit.scene&&screenId==="aventure",6000)')
}
// Son tour de Spark fini, Ren ne garde pas le ballon.
assert(await R("const h=recit.who('ren');h.extra=distribution.spark.levite;h.draw(0);const l=Object.values(h.jouets);h.extra=null;h.draw(0);return l.length===2&&l.every(o=>!o.parent)"),'Ren garde son ballon');
const p=await R('return recit.P'),ordre=await R('return Partie.ETAPES')
assert.deepEqual(vues,ordre.filter(e=>vues.includes(e)),'étapes dans le désordre');assert(ordre.length-1-vues.length<4,'étapes jamais vues : '+ordre.filter(e=>!vues.includes(e)))
const jets=Object.keys(p.drapeaux).filter(k=>k.startsWith('issue_'));assert(jets.length===8,'Spark Roll vécus : '+jets);assert(!Object.keys(p.drapeaux).some(k=>k.startsWith('jet_')),'un dé jeté sans issue');
assert.equal(p.style,style);assert(p.nom&&p.drapeaux.demo_terminee&&p.drapeaux.sac_recu);assert(p.niveau>1&&p.points===0,'niveau gagné sans choix de statistique');assert.equal(p.drapeaux.duel_kai,vainqueur?2:1)
// Kaï, Ren et Fiona croisés en suivant simplement la boussole, avant et après les présentations.
for(const k of ['kai_aube','ren_passe','kai_route','kai_demain'])assert(p.drapeaux[k],'rencontre manquée : '+k)
assert.deepEqual(await R('return PIL.errs'),[]);assert.deepEqual(errors,[])
console.log(`Acte 1 OK • discipline ${style}, réponse ${reponse}${vainqueur?'':', Kaï gagne'}${SAUTE?', scènes passées':''} • niveau ${p.niveau} • ${jets.map(k=>k.slice(6)+' '+p.drapeaux[k]).join(', ')}`)
clearTimeout(limit);proc.kill();process.exit(0)
}catch(e){console.log('ÉCHEC',e.message);proc.kill();process.exit(1)}
