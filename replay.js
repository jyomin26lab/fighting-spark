'use strict';
// Quatre secondes de poses et d'événements en mémoire, sans vidéo et sans rejouer les commandes.
class InstantReplay {
 constructor(capacity=240){
  this.capacity=capacity;
  this.frames=Array(capacity);
  this.total=0;
  this.index=0;
  this.paused=false;
  this.speed=.5;
 }
 get count(){return Math.min(this.capacity,this.total)}
 record(g){
  if(g.mode===2)return;
  // Les fiches de mouvement sont immuables. Les valeurs d'animation, elles, évoluent à chaque pas.
  this.frames[this.total++%this.capacity]={
   map:g.map,stage:g.stage,ids:g.ids,mode:g.mode,frame:g.frame,clock:g.clock,
   time:g.time,limit:g.limit,stocks:g.stocks,sudden:g.sudden,exit:g.exit&&{...g.exit},cine:g.cine&&{...g.cine},stop:g.stop,winner:g.winner,
   events:g.events.slice(),feedback:g.feedback,rules:g.rules,points:g.points.slice(),goalBanner:g.goalBanner,boss:g.boss&&{...g.boss},things:g.things.map(o=>({...o})),match:g.match&&{...g.match,ball:{...g.match.ball},marks:g.match.marks.slice()},
   // État des murs, cordes, filets et cercles à cet instant : quelques objets, copiés pour le ralenti.
   env:Object.fromEntries(Object.entries(g.env).map(([k,v])=>[k,Array.isArray(v)?v.map(o=>({...o,...(Array.isArray(o.s)?{s:o.s.slice()}:{})})):v])),ps:g.ps.map(p=>({
    ...p,act:p.act&&{...p.act},hold:p.hold&&{...p.hold},down:p.down&&{...p.down},reborn:p.reborn&&{...p.reborn},ball:p.ball&&{...p.ball},
    wave:p.wave&&{...p.wave},quake:p.quake&&{...p.quake},bolt:p.bolt&&{...p.bolt},
    chimera:p.chimera&&{...p.chimera},mind:p.mind&&{echo:p.mind.echo&&{...p.mind.echo}},
    deep:p.deep&&{...p.deep},bubble:p.bubble&&{...p.bubble},hole:p.hole&&{...p.hole},
    buf:undefined,u:undefined,prev:undefined,ai:undefined
   }))
  };
 }
 at(n=this.index){
  const first=this.total-this.count;
  return this.frames[(first+clamp(Math.floor(n),0,this.count-1))%this.capacity];
 }
 seek(n){this.index=clamp(n,0,this.count-1);this.paused=true}
 play(){if(this.index>=this.count-1)this.index=0;this.paused=false}
 step(){
  const old=Math.floor(this.index);
  if(!this.paused)this.index+=this.speed;
  if(this.index>=this.count-1)this.seek(this.count-1);
  return old!==Math.floor(this.index);
 }
}
let tape=new InstantReplay();
function watch(){
 if(!tape.count)return;
 tape.speed=.5;tape.index=0;tape.play();
 go('replay');resetCamera();restoreFx();
}
function restoreFx(){
 fx=[];
 for(let i=0;i<=fxLife&&i<=tape.index;i++){
  for(const e of tape.at(tape.index-i).events)if(visualEvents.has(e.type))addEffect(e,i);
 }
}
function replayInput(cmd){
 if(cmd==='back'){go('results',1);resultStart-=1;return}
 if(cmd==='ok'||cmd==='pause'){if(tape.paused)tape.play();else tape.paused=true}
 if(cmd==='left'||cmd==='right')tape.seek(tape.index+(cmd==='left'?-1:1)*(tape.paused?1:30));
 if(cmd==='reset'){tape.index=0;tape.play()}
 if(cmd==='info')tape.speed=tape.speed===.5?1:tape.speed===1?.25:.5;
 restoreFx();
}
