'use strict';
const bindNames=['bind.left','bind.right','bind.up','bind.down','bind.jump','bind.attack','bind.special','bind.smash','bind.shield','bind.grab','bind.ultimate','bind.pause'];
const fields=['left','right','up','down','jump','light','special','heavy','guard','grab','ult','pause'];
const defaults=()=>({
 music:4,fx:7,shake:true,rumble:true,flash:true,trails:true,films:true,opening:true,guide:true,subs:true,sante:false,nav:1,camera:true,roll:0,lang:'',voice:'vo',subLang:'',master:10,speech:7,calls:7,calm:false,vfx:10,text:0,hue:0,full:false,setup:0,dead:15,cstick:0,stickJump:false,juggle:2,hud:1,infos:7,level:1,stocks:3,minutes:5,size:2,win:0,target:5,walls:0,ropes:0,sport:1,ballon:0,format:1,points:7,two:0,aide:1,scene:2,
 binds:[['KeyA','KeyD','KeyW','KeyS','Space','KeyJ','KeyK','KeyL','ShiftLeft','KeyU','KeyI','Escape'],
 ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Numpad0','Numpad1','Numpad2','Numpad3','ControlRight','Numpad4','Numpad5','Enter'],
 [14,15,12,13,0,2,1,3,7,6,5,9]]});

const settingsKey='hc-game-v1';
// cfg.setup : prochaine étape de la première configuration (configuration.js), setupDone quand elle est finie.
const setupDone=9;
function usableKey(k){
 return typeof k==='string' && /^[a-zA-Z][a-zA-Z0-9]{0,30}$/.test(k) &&
  !/^(Meta|Alt|Unidentified|Fn)/.test(k) && !['F5','F11','F12','PrintScreen'].includes(k);
}
// Les deux joueurs se partagent un clavier. Échanger les affectations évite
// qu'une seule touche déclenche deux coups, même en changeant de profil.
function setBinding(binds,bank,index,key){
 const old=binds[bank][index];
 for(const row of bank===2?[binds[2]]:[binds[0],binds[1]]){
  const pos=row.indexOf(key);
  if(pos!==-1)row[pos]=old;
 }
 binds[bank][index]=key;
}
function readSettings(){
 const out=defaults();
 let stored;
 try{
  // La moindre trace d'une partie passée : ce joueur a déjà ses réglages, la première configuration ne lui est jamais imposée.
  if(Object.keys(localStorage).some(k=>/^(hc-|hors-cadre-|fighting-spark-)/.test(k)))out.setup=setupDone;
  stored=JSON.parse(localStorage.getItem(settingsKey));
 }catch{return out}
 if(!stored||typeof stored!=='object')return out;
 for(const [name,lo,hi] of [['music',0,10],['fx',0,10],['dead',5,60],['level',0,2],['stocks',1,5],['size',0,4],['win',0,1],['walls',0,2],['ropes',0,2],['cstick',0,1],['juggle',0,3],['roll',0,2],['nav',0,4],['hud',0,3],['infos',0,255],['sport',0,1],['ballon',0,1],['format',0,3],['points',1,30],['two',0,1],['aide',0,2],['scene',0,2],['master',0,10],['speech',0,10],['calls',0,10],['vfx',3,10],['text',0,2],['hue',0,3],['setup',0,setupDone]]){
  const n=stored[name];
  if(Number.isInteger(n)&&n>=lo&&n<=hi)out[name]=n;
 }
 // Avant leurs propres réglages, les voix suivaient les effets.
 for(const name of ['speech','calls'])if(stored[name]===undefined)out[name]=out.fx;
 // Ancienne zone morte par défaut, trop large pour lire une impulsion.
 if(stored.cstick===undefined&&out.dead===20)out.dead=15;
 for(const name of ['flash','rumble','shake','trails','films','opening','guide','subs','sante','camera','calm','full','stickJump'])if(typeof stored[name]==='boolean')out[name]=stored[name];
 for(const name of ['lang','subLang'])if(Object.hasOwn(languages,stored[name]))out[name]=stored[name];
 // Un joueur d'avant les voix d'origine garde ce qu'il entendait : sa langue choisie, ou celle de ses textes ('').
 out.voice=voiceChoices.includes(stored.voice)?stored.voice:'';
 if([2,3,5,8,0].includes(stored.minutes))out.minutes=stored.minutes;
 if([1,3,5,10].includes(stored.target))out.target=stored.target;
 const taken=new Set();
 for(let b=0;b<3;b++){
  const row=stored.binds?.[b];
  if(!Array.isArray(row)||row.length!==fields.length)continue;
  row.forEach((key,i)=>{
   const valid=b===2?Number.isInteger(key)&&key>=0&&key<32:usableKey(key);
   if(!valid||taken.has(key))return;
   taken.add(key);setBinding(out.binds,b,i,key);
  });
 }
 return out;
}
let cfg=readSettings();
// Rend faux quand le navigateur refuse d'enregistrer.
function save(){try{localStorage.setItem(settingsKey,JSON.stringify(cfg));return true}catch{return false}}
function resetBindings(bank){
 defaults().binds[bank].forEach((key,i)=>setBinding(cfg.binds,bank,i,key));
 save();
}
// Les lettres suivent le clavier, pas la langue du jeu : la région décide au départ, puis la première lettre pressée fait foi.
let azerty=/^fr(?!-CA)/i.test(region);
const azertyNames={KeyA:'Q',KeyW:'Z',KeyQ:'A',KeyZ:'W',KeyM:',',Semicolon:'M',Comma:';',Period:':',Slash:'!'};
const keyboardNames={
 Semicolon:';',Comma:',',Period:'.',Slash:'/',
 Space:'key.space',ShiftLeft:'key.shift_left',ShiftRight:'key.shift_right',ControlLeft:'key.ctrl_left',ControlRight:'key.ctrl_right',
 ArrowLeft:'←',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓',Escape:'key.escape',Enter:'key.enter',
 NumpadEnter:'key.numpad_enter',Backspace:'key.backspace',CapsLock:'key.caps_lock',Delete:'key.delete',Tab:'Tab'
};
const padNames=['A','B','X','Y','LB','RB','LT','RT','pad.view','Menu','L3','R3','↑','↓','←','→'];
function keyName(k){
 if(typeof k==='number')return typeof touch!=='undefined'&&touch.glyph(k)||tr(padNames[k]||'B'+k);
 return azerty&&azertyNames[k]||tr(keyboardNames[k]||'')||String(k).replace('Key','').replace('Numpad','Num ').replace('Digit','');
}

const bindingBank=d=>d>=0&&d!==null?2:d===-2?1:0;
const deviceLabel=d=>d===null?'CPU':d>=0?tr('device.gamepad',{n:d+1}):tr('device.keyboard',{n:-d});
function trainingShortcut(d,name){
 const b=bindingBank(d),reset=name==='resetTraining';
 const k=b===2?(reset?4:8):(reset?'KeyR':'KeyT');
 return cfg.binds[b].includes(k)?null:k;
}
const extraPads=[]; // Manette tactile (tactile.js).
const keys=new Set(),taps=new Set(),oldPads=new Map(),menuLocks=new Map();
let lastDevice=-1,devices=[-1,-2],capture=null,missing=false;
function rebind(k){
 const {bank,index}=capture;
 if(bank===2?k>=32:!usableKey(k)){capture.error='options.key_unavailable';return}
 setBinding(cfg.binds,bank,index,k);capture=null;save();sound('menu');
}
function pressedKey(k){return keys.has(k)||taps.has(k)}
addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||!usableKey(e.code))return;
 // Conserver les raccourcis du navigateur si Ctrl ne sert pas au combat.
 const ctrl=e.code.startsWith('Control'),ctrlUsed=devices.some(d=>
  d!==null&&d<0&&cfg.binds[bindingBank(d)].some(k=>k.startsWith('Control')&&(k===e.code||keys.has(k))));
 if(e.ctrlKey&&!capture&&(!ctrlUsed||screenId!=='fight'))return;
 if(/^Key[AQWZ]$/.test(e.code)&&/^[aqwz]$/i.test(e.key))azerty='Key'+e.key.toUpperCase()!==e.code;
 e.preventDefault();
 if(e.repeat||keys.has(e.code))return;
 audioOn();
 if(capture){
  if(e.code==='Escape')capture=null;
  else if(capture.bank!==2)rebind(e.code);
  return;
 }
 if(ctrl&&!ctrlUsed)return;
 lastDevice=-1;keys.add(e.code);taps.add(e.code);
});
addEventListener('keyup',e=>keys.delete(e.code));
function loseFocus(){
 keys.clear();taps.clear();
 if(screenId==='fight')pauseGame();
}
addEventListener('blur',loseFocus);
addEventListener('gamepaddisconnected',e=>{
 const i=e.gamepad?.index;
 oldPads.delete(i);menuLocks.delete(i);
 if(devices.includes(i)&&screenId==='fight')pauseGame();
});
function pads(){
 try{return Array.from(navigator.getGamepads?.()||[]).filter(p=>p&&p.connected!==false).concat(extraPads)}
 catch{return [...extraPads]} // Contrôleurs bloqués dans certaines prévisualisations intégrées.
}
function assign(mode,device){
 const ids=pads().map(p=>p.index);
 devices[0]=device>=0?device:-1;
 devices[1]=mode===0?ids.find(i=>i!==device)??(device>=0?-1:-2):null;
 missing=false;
}
const keyCommands={
 KeyW:'up',ArrowUp:'up',KeyS:'down',ArrowDown:'down',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',
 Enter:'ok',NumpadEnter:'ok',Space:'ok',Escape:'back',Backspace:'back',KeyJ:'info',KeyR:'reset',Numpad0:'ok'
};
const padCommands=['ok','back','info','reset',null,null,null,null,null,'pause',null,null,'up','down','left','right'];
const arrowKeys=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'];
function lockMenuButtons(){
 // Une validation remappée (par exemple A = spéciale) ne doit pas agir
 // à la reprise. La prochaine pression redevient active dès le relâchement.
 menuLocks.clear();
 for(const d of devices){
  if(d===null)continue;
  const held=d<0?[...keys].filter(k=>['ok','back'].includes(keyCommands[k])):
   [0,1,9].filter(k=>oldPads.get(d)?.down[k]);
  if(held.length)menuLocks.set(d,new Set(held));
 }
}
function readPad(pad){
 const prev=oldPads.get(pad.index);
 const down=Array.from(pad.buttons||[],b=>!!b?.pressed);
 const buttons=down.map((v,i)=>v&&!prev?.down[i]);
 const axis=n=>{
  const v=pad.axes?.[n];
  return Number.isFinite(v)&&Math.abs(v)>cfg.dead/100?Math.max(-1,Math.min(1,v)):0;
 };
 const x=axis(0),y=-axis(1),rx=axis(2),ry=-axis(3);
 const mag=Math.max(Math.abs(x),Math.abs(y));
 const direction=mag<(prev?.direction?.36:.57)?null:Math.abs(x)>Math.abs(y)?(x>0?'right':'left'):(y>0?'up':'down');
 // Un léger retour au centre du stick droit ne doit pas réarmer une attaque.
 const stick=Math.max(Math.abs(rx),Math.abs(ry))>=(prev?.stick?.32:.54);
 const state={down,buttons,x,y,rx,ry,stick,direction};
 oldPads.set(pad.index,state);
 if(buttons.some(Boolean)||(direction&&direction!==prev?.direction)||(stick&&!prev?.stick)){
  lastDevice=pad.index;audioOn();
 }
 const pressed=buttons.indexOf(true);
 if(capture){
  if(pressed!==-1){
   if(capture.bank===2)rebind(pressed);
   else if(pressed===1||pressed===9)capture=null;
  }
 }else{
  const fresh=buttons.findIndex((v,i)=>v&&padCommands[i]);
  state.command=padCommands[fresh]||(direction!==prev?.direction?direction:null);
 }
 return state;
}


// Répéter uniquement les déplacements, jamais les validations. Le compteur
// avance au pas fixe et repart du neutre à chaque changement d'écran.
const repeaters=new Map();
function navigate(nav,d,cmd,held){
 const prev=repeaters.get(d);
 if(cmd){
  nav.push([cmd,d]);
  repeaters.set(d,{screen:screenId,cmd,age:0});
 }else if(!held||prev?.screen!==screenId||held!==prev?.cmd)repeaters.delete(d);
 else if(++prev.age>=24&&(prev.age-24)%6===0)nav.push([held,d]);
}
// HISTORIQUE DES COMMANDES : les trente derniers pas de chaque appareil, relevés à 60 Hz quel que soit l'affichage.
// C'est ici qu'une impulsion (stick poussé vite et fort) se distingue d'une direction tenue. Le duel ne reçoit que le résultat.
const logSize=30,inputLogs=new Map(),logButtons=['light','heavy','special','jump','guard','grab'];
const sides=[['haut','y',1],['bas','y',-1],['droite','x',1],['gauche','x',-1]];
let flicks=0;
function readLog(d,back=0){const l=inputLogs.get(d);return l&&back<Math.min(l.n,logSize)?l.ring[(l.n-1-back)%logSize]:null}
// Image en retard : la boucle rattrape plusieurs pas avec la même lecture du stick. Au-delà du deuxième, ces pas ne vieillissent pas une impulsion.
let stale=false;
function recordInput(d,u){
 let l=inputLogs.get(d);if(!l)inputLogs.set(d,l={n:0,ring:[],armed:{},flick:null});
 const last=readLog(d),{x,y}=u,px=last?.x??0,py=last?.y??0,f={frame:l.n,time:performance.now(),x,y,px,py,mag:Math.min(1,Math.hypot(x,y)),angle:Math.atan2(y,x),
  dx:x-px,dy:y-py,speed:Math.hypot(x-px,y-py),rx:u.rx,ry:u.ry,held:{},pressed:{},released:{}};
 for(const k of logButtons){f.held[k]=!!u[k];f.pressed[k]=!!u[k]&&(!last?.held[k]||!!u.pressed[k]);f.released[k]=!u[k]&&!!last?.held[k]}
 // Une direction se réarme quand le stick en revient : la tenir ne crée jamais de seconde impulsion.
 for(const [k,axis,s] of sides)if(s*f[axis]<=feel.stickReset)l.armed[k]=true;
 if(f.mag>=feel.smashAt){
  let best=null,top=0;
  for(const [k,axis,s] of sides){
   const v=s*f[axis];let low=v;for(let i=0;i<feel.flickFrames;i++)low=Math.min(low,s*(readLog(d,i)?.[axis]??0));
   // La direction qui a le plus progressé l'emporte ; en diagonale, le secteur horizontal est un peu plus large.
   const rise=(v-low)*(axis==='x'&&Math.abs(x)!==Math.abs(y)?Math.tan(feel.sector*Math.PI/180):1);
   if(l.armed[k]&&v>=feel.smashAt*.7&&low<=feel.flickFrom&&rise>top){best=[k,axis,s];top=rise}
  }
  if(best){l.armed[best[0]]=false;l.flick={id:++flicks,name:best[0],x:best[1]==='x'?best[2]:0,y:best[1]==='y'?best[2]:0,at:l.n}}
 }
 if(stale&&l.flick)l.flick.at++;
 l.ring[l.n++%logSize]=f;
 return l.flick&&f.frame-l.flick.at<feel.smashWindow?l.flick:null;
}
// SAUT AU STICK (option) : le stick poussé vite vers le haut saute, le garder en haut fait un grand saut. Une inclinaison douce ne saute pas.
// Le saut attend quelques pas : un bouton pressé avec la même poussée garde son geste (smash haut, spécial haut, esquive) sans dépenser de saut.
const stickJumpWait=3;
function stickJump(d,y,u){
 const l=inputLogs.get(d),pressed=i=>logButtons.some(k=>readLog(d,i)?.pressed[k]);
 if(!l.jump){
  let low=1,busy=false;for(let i=1;i<=feel.flickFrames;i++)low=Math.min(low,readLog(d,i)?.y??0);
  if(y<feel.smashAt*.7||readLog(d).mag<feel.smashAt||low>feel.flickFrom)return;
  for(let i=0;i<=feel.preSmash;i++)busy||=pressed(i);
  l.jump={wait:stickJumpWait,busy,up:true};return;
 }
 const j=l.jump;if(y<=feel.stickReset)j.up=false;
 if(j.wait){
  j.busy||=pressed(0);if(stale||--j.wait)return;
  if(!j.busy)u.jump=u.pressed.jump=true;
 }else if(!j.busy&&j.up)u.jump=true;
 if(!j.up)l.jump=null;
}
function readDevice(d){
 if(d===null)return null;
 const pad=oldPads.get(d),bank=bindingBank(d),binds=cfg.binds[bank];
 const natural=k=>d<0?pressedKey(k):!!pad?.down[k];
 const edge=k=>d<0?taps.has(k):!!pad?.buttons[k];
 const lock=menuLocks.get(d);
 if(lock)for(const k of lock)if(!natural(k)||edge(k))lock.delete(k);
 const u={pressed:{}};
 for(let i=0;i<binds.length;i++){
  const k=binds[i],name=fields[i];
  u[name]=natural(k)&&!lock?.has(k);
  if(u[name]&&edge(k))u.pressed[name]=true;
 }
 // Les flèches sont un second jeu de directions en solo, sauf si elles
 // ont reçu une fonction explicite ou sont réservées au clavier de J2.
 if(d===-1&&!devices.includes(-2)){
  arrowKeys.forEach((k,i)=>{if(!binds.includes(k))u[fields[i]]||=pressedKey(k)});
 }
 u.x=u.left||u.right?+u.right- +u.left:pad?.x||0;
 u.y=u.up||u.down?+u.up- +u.down:pad?.y||0;
 u.rx=pad?.rx||0;u.ry=pad?.ry||0;u[cfg.cstick?'tilt':'stick']=!!pad?.stick;
 u.flick=recordInput(d,u);
 if(cfg.stickJump&&pad)stickJump(d,pad.y,u);
 if(screenId==='fight'&&mode===2){
  for(const name of ['resetTraining','slowTraining']){
   const key=trainingShortcut(d,name);
   u[name]=key!==null&&edge(key);
  }
 }
 return u;
}
function sample(){
 const all=pads(),nav=[],capturing=!!capture;
 const ids=all.map(p=>p.index);
 for(const id of oldPads.keys())if(!ids.includes(id)){
  oldPads.delete(id);repeaters.delete(id);menuLocks.delete(id);
 }
 let held=null;
 const keyboardId=k=>k.startsWith('Arrow')||k.startsWith('Numpad')?-2:-1;
 if(!capturing){
  for(const k of keys)if(['up','down','left','right'].includes(keyCommands[k]))held=k;
  for(const k of taps){
   const cmd=keyCommands[k];
   if(cmd)navigate(nav,keyboardId(k),cmd);
  }
  if(!taps.size){
   for(const d of [-1,-2])navigate(nav,d,null,held&&keyboardId(held)===d?keyCommands[held]:null);
  }
 }
 for(const pad of all){
  const state=readPad(pad);
  if(capturing)continue;
  const digital=state.down.findIndex((v,i)=>v&&i>=12&&i<=15);
  navigate(nav,pad.index,state.command,padCommands[digital]||state.direction);
 }
 if(capturing)repeaters.clear();
 // Ne jamais donner un joueur à une manette disponible mais inactive.
 // Un bouton sur une autre manette permet de remplacer celle qui manque.
 const lost=devices.findIndex(d=>d!==null&&d>=0&&!ids.includes(d));
 if(lost!==-1&&screenId!=='fight'){
  const replacement=ids.find(i=>!devices.includes(i)&&oldPads.get(i).buttons.some(Boolean));
  if(replacement!==undefined){
   devices[lost]=replacement;
   // La pression qui reprend la place ne doit pas valider une autre option.
   const n=nav.findIndex(([,d])=>d===replacement);
   if(n>=0)nav.splice(n,1);
  }
 }
 missing=devices.some(d=>d!==null&&d>=0&&!ids.includes(d));
 const inputs=devices.map(readDevice);
 taps.clear();
 return {nav,inputs};
}
function vibrate(i,power,duration=75){
 if(!cfg.rumble||devices[i]===null||devices[i]<0)return;
 const v=pads().find(p=>p.index===devices[i])?.vibrationActuator;
 try{
  v?.playEffect?.('dual-rumble',{duration,strongMagnitude:Math.min(1,power/22),weakMagnitude:.45})?.catch?.(()=>{});
 }catch{} // Vibrations indisponibles sur certains pilotes.
}
