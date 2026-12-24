'use strict';
// node tests/input.cjs — clavier physique, profils, manettes et raccourcis sans DOM
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=['langue','locales/fr','locales/en','moves','input'].map(f=>fs.readFileSync(__dirname+'/../'+f+'.js','utf8')).join('\n');
const makePad=index=>({index,buttons:Array.from({length:17},()=>({pressed:false})),axes:[0,0,0,0]});
function setup(saved=null){
 const handlers={},all=[];
 const add=(name,cb)=>handlers[name]=cb;
 const store={value:saved,getItem(){return this.value},setItem(_,v){this.value=v}};
 const nav={getGamepads:()=>all,language:'fr-FR'};
 const controls=new Function('localStorage','addEventListener','navigator',`
  let screenId='home',mode=1;
  function pauseGame(){screenId='pause'}
  function audioOn(){} function sound(){}
  ${source}
  return {
   cfg,assign,readSettings,save,resetBindings,sample,lockMenuButtons,trainingShortcut,vibrate,deviceLabel,bindingBank,keyName,
   fight(m,d){screenId='fight';mode=m;assign(m,d)},
   set screen(v){screenId=v},get screen(){return screenId},
   get devices(){return devices},get missing(){return missing},
   capture(b,i){capture={bank:b,index:i}},get capturing(){return capture}
  }
 `)(store,add,nav);
 const fire=(name,event={})=>handlers[name](event);
 const down=(code,more={})=>fire('keydown',{code,preventDefault(){},...more});
 const up=code=>fire('keyup',{code});
 const tap=k=>{down(k);up(k)};
 return {controls,all,nav,store,fire,down,up,tap,sample:controls.sample};
}
let count=0;
function test(name,fn){fn(setup());count++;console.log('OK',name)}
test('Clavier AZERTY, maintien et brèves impulsions',({controls:c,down,up,tap,sample})=>{
 c.fight(1,-1);down('KeyA');down('KeyW');tap('KeyJ');
 let a=sample().inputs[0];assert.equal(a.x,-1);assert.equal(a.y,1);assert(a.light&&a.pressed.light);
 assert(!sample().inputs[0].light);
 up('KeyW');up('KeyA');down('Space');assert(sample().inputs[0].pressed.jump);
 assert(!sample().inputs[0].pressed.jump);
 up('Space');down('Space');assert(sample().inputs[0].pressed.jump);
});
test('Claviers indépendants et garde sur Ctrl droit',({controls:c,down,sample})=>{
 c.fight(0,-1);down('KeyA');down('ArrowRight');down('ControlRight',{ctrlKey:true});down('KeyJ',{ctrlKey:true});
 const [a,b]=sample().inputs;
 assert.equal(a.x,-1);assert.equal(b.x,1);assert(!a.guard&&b.guard);assert(a.light&&!b.light);
});
test('Touches partagées permutées, rappel de profil et flèches solo',({controls:c,tap,sample,store})=>{
 c.capture(0,4);tap('ArrowLeft');assert(!c.capturing);
 assert.equal(c.cfg.binds[0][4],'ArrowLeft');assert.equal(c.cfg.binds[1][0],'Space');
 c.fight(1,-1);tap('ArrowLeft');let a=sample().inputs[0];assert(a.jump);assert.equal(a.x,0);
 c.fight(0,-1);tap('Space');const inputs=sample().inputs;assert(!inputs[0].jump);assert.equal(inputs[1].x,-1);
 assert.deepEqual(setup(store.value).controls.cfg,c.cfg);
 c.resetBindings(1);assert.equal(c.cfg.binds[0][4],'Space');
 assert.equal(new Set(c.cfg.binds.slice(0,2).flat()).size,24);
});
test('Défaillances de stockage et préférences endommagées',()=>{
 for(const raw of ['{','null','{"binds":[]}','{"level":-1,"dead":0,"stocks":1.5,"minutes":66,"binds":[null,{}]}']){
  const {controls:c,sample}=setup(raw);assert.equal(c.cfg.level,1);assert.equal(c.cfg.dead,15);
  assert.equal(c.cfg.stocks,3);assert.equal(c.cfg.minutes,5);assert(!sample().inputs[0].pause);
 }
 const {controls:c,store}=setup(JSON.stringify({minutes:0,stocks:5,trails:false}));
 assert.equal(c.cfg.minutes,0);assert.equal(c.cfg.stocks,5);assert(!c.cfg.trails);
 store.getItem=store.setItem=()=>{throw Error('refusé')};c.save();assert.equal(c.readSettings().binds.length,3);
});
test('Perte de focus et déconnexion d’une manette inactive',({controls:c,fire,down,sample})=>{
 c.fight(1,-1);down('KeyD');fire('gamepaddisconnected',{gamepad:{index:4}});assert.equal(c.screen,'fight');
 fire('blur');assert.equal(c.screen,'pause');assert.equal(sample().inputs[0].x,0);
});
test('Répétition des directions seule, sans fuite au menu suivant',({controls:c,down,sample})=>{
 down('ArrowDown');assert.deepEqual(sample().nav,[['down',-2]]);
 for(let i=1;i<24;i++)assert.deepEqual(sample().nav,[]);
 assert.deepEqual(sample().nav,[['down',-2]]);
 c.screen='select';for(let i=0;i<60;i++)assert.deepEqual(sample().nav,[]);
 down('Enter');assert.deepEqual(sample().nav,[['ok',-1]]);
 for(let i=0;i<45;i++)assert.deepEqual(sample().nav,[]);
});
test('Deux manettes et navigation par croix et stick',({controls:c,all,sample})=>{
 const pad=makePad(3),other=makePad(5);all.push(null,pad,other);
 c.fight(0,5);assert.deepEqual(c.devices,[5,3]);
 pad.buttons[2].pressed=true;other.axes[1]=-.88;
 let {inputs:[a,b]}=sample();assert.equal(a.y,.88);assert.equal(b.y,0);assert(!a.light&&b.light);
 pad.buttons[2].pressed=false;pad.buttons[14].pressed=true;
 assert.equal(sample().inputs[1].x,-1);
 other.axes[1]=0;pad.buttons[14].pressed=false;sample();
 other.axes[0]=-.92;assert.deepEqual(sample().nav,[['left',5]]);
 other.axes[0]=-.51;sample();other.axes[0]=-.61;assert.equal(sample().nav.length,0);
});
test('Stick droit, zone morte et relâchement',({controls:c,all,sample})=>{
 const pad=makePad(0);all.push(pad);c.fight(1,0);pad.axes=[.13,.14,.38,0];
 let a=sample().inputs[0];assert.equal(a.x,0);assert.equal(a.y,0);assert(!a.stick);
 pad.axes[2]=.87;assert(sample().inputs[0].stick);pad.axes[2]=.46;assert(sample().inputs[0].stick);
 pad.axes[2]=.28;assert(!sample().inputs[0].stick);
 c.cfg.dead=50;pad.axes[2]=.49;assert(!sample().inputs[0].stick);
});
test('Déconnexion, changement de créneau et reprise indépendante',({controls:c,all,fire,sample})=>{
 const p=makePad(0),q=makePad(2),r=makePad(4);all.push(p,q,r);
 c.fight(0,0);sample();all.splice(1,1);fire('gamepaddisconnected',{gamepad:q});sample();
 assert(c.missing&&c.screen==='pause');assert.deepEqual(c.devices,[0,2]);
 r.buttons[0].pressed=true;assert.equal(sample().nav.length,0);assert(!c.missing);assert.deepEqual(c.devices,[0,4]);
 r.buttons[0].pressed=false;sample();r.buttons[0].pressed=true;assert.deepEqual(sample().nav,[['ok',4]]);
});
test('Configuration mixte et validation maintenue remappée',({controls:c,all,sample,down,up})=>{
 const p=makePad(2);all.push(p);c.fight(0,2);c.screen='bind';
 c.capture(2,6);p.buttons[0].pressed=true;sample();
 assert.equal(c.cfg.binds[2][6],0);assert.equal(c.cfg.binds[2][4],1);
 p.buttons[0].pressed=false;sample();c.screen='pause';down('Space');p.buttons[0].pressed=true;
 sample();c.lockMenuButtons();c.screen='fight';
 let [a,b]=sample().inputs;assert(!a.special&&!b.jump);
 p.buttons[0].pressed=false;up('Space');sample();down('Space');p.buttons[0].pressed=true;
 [a,b]=sample().inputs;assert(a.special&&b.jump&&!a.jump&&!b.special);
});
test('Raccourcis entraînement sans conflit ni répétition',({controls:c,down,up,tap,sample,all})=>{
 c.fight(2,-1);down('KeyR');assert(sample().inputs[0].resetTraining);assert(!sample().inputs[0].resetTraining);
 up('KeyR');tap('KeyT');assert(sample().inputs[0].slowTraining);
 c.capture(0,10);tap('KeyR');tap('KeyR');const a=sample().inputs[0];assert(!a.resetTraining&&a.ult);
 const p=makePad(0);all.push(p);c.fight(2,0);
 p.buttons[4].pressed=true;p.buttons[8].pressed=true;const b=sample().inputs[0];
 assert(b.resetTraining&&b.slowTraining);assert(!sample().inputs[0].resetTraining);
});
test('Absence de pilote, API interdite ou vibration non prise en charge',({controls:c,sample,nav,all})=>{
 const p=makePad(0);all.push(p);c.fight(1,0);
 p.vibrationActuator={playEffect(){throw Error('Non disponible')}};c.vibrate(0,10);
 nav.getGamepads=()=>{throw Error('Accès refusé')};sample();assert(c.missing);
 c.fight(1,-1);sample();assert(!c.missing);
});
console.log(count+' scénarios réussis');
