'use strict';
// Commandes au doigt : une manette de plus, dessinée par-dessus le jeu. Tout le reste (menus, duel, réglages) la lit comme une vraie.
// Elle naît au premier contact d'un doigt et s'efface dès qu'un clavier ou une autre manette sert.
const touch=(()=>{
 const INDEX=9,pad={index:INDEX,id:'tactile',connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
 let box=null,shownNow=null;
 const press=(i,on)=>{pad.buttons[i]={pressed:on,value:+on}};
 function build(){
  const style=document.createElement('style');
  // Écran couché : tout remonte au-dessus des dégâts et des vies.
  style.textContent=`@media(orientation:landscape){#tactile{--lift:calc(var(--u)*1.25)!important}}#tactile{position:fixed;inset:0;pointer-events:none;z-index:5;--u:min(13.5vmin,64px);--lift:0px;font:calc(var(--u)*.42) Impact,sans-serif}
   #tactile *{position:absolute;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
   #tactile button{pointer-events:auto;width:var(--u);height:var(--u);border-radius:50%;border:2px solid #f6ead2aa;background:#15152088;color:#f6ead2;padding:0;font:inherit;transform:translate(50%,50%)}
   #tactile button.on{background:#ff5a24;color:#151520}#tactile button.s{font-size:calc(var(--u)*.32)}
   #tactile .zone{pointer-events:auto;left:0;bottom:0;width:45%;height:min(75%,340px)}
   #tactile .base{width:calc(var(--u)*2.1);height:calc(var(--u)*2.1);border-radius:50%;border:2px solid #f6ead288;background:#15152055;transform:translate(-50%,-50%);pointer-events:none}
   #tactile .knob{left:50%;top:50%;width:var(--u);height:var(--u);border-radius:50%;background:#f6ead2aa;margin:calc(var(--u)*-.5)}`;
  box=document.createElement('div');box.id='tactile';document.head.append(style);document.body.append(box);
  const zone=document.createElement('div'),base=document.createElement('div'),knob=document.createElement('div');zone.className='zone';base.className='base';knob.className='knob';
  base.append(knob);zone.append(base);box.append(zone);
  // Le stick se pose sous le doigt, où qu'il tombe dans le coin gauche.
  const rest=()=>{base.style.left='calc(env(safe-area-inset-left) + var(--u)*1.7)';base.style.top='calc(100% - var(--u)*1.7 - var(--lift))';knob.style.transform='';pad.axes[0]=pad.axes[1]=0};
  let finger=null,ox=0,oy=0;
  zone.onpointerdown=e=>{if(finger!==null)return;finger=e.pointerId;zone.setPointerCapture(finger);ox=e.clientX;oy=e.clientY;const r=zone.getBoundingClientRect();base.style.left=ox-r.left+'px';base.style.top=oy-r.top+'px'};
  zone.onpointermove=e=>{
   if(e.pointerId!==finger)return;const R=base.offsetWidth/2,x=(e.clientX-ox)/R,y=(e.clientY-oy)/R,k=1/Math.max(1,Math.hypot(x,y));
   pad.axes[0]=x*k;pad.axes[1]=y*k;knob.style.transform=`translate(${x*k*R}px,${y*k*R}px)`;
  };
  zone.onpointerup=zone.onpointercancel=e=>{if(e.pointerId===finger){finger=null;rest()}};rest();
  // [bouton, nom, droite, bas, petit] en unités de bouton, aux places d'une manette.
  for(const [i,name,x,y,small] of [[0,'A',2,.9],[1,'B',1.05,1.85],[2,'X',2.95,1.85],[3,'Y',2,2.8],[7,'RT',4.1,.9,1],[6,'LT',4.1,2.05,1],[5,'RB',3.2,3.1,1],[9,'II',.9,3.6,1]]){
   const b=document.createElement('button');b.textContent=name;b.tabIndex=-1;if(small)b.className='s';
   b.style.right=`calc(env(safe-area-inset-right) + var(--u)*${x})`;b.style.bottom=`calc(env(safe-area-inset-bottom) + var(--lift) + var(--u)*${y})`;
   let at=0;b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);at=performance.now();press(i,true);b.classList.add('on')};
   // Un appui plus court qu'une image passerait inaperçu : il dure au moins 50 ms.
   b.onpointerup=b.onpointercancel=()=>{const down=at;b.classList.remove('on');setTimeout(()=>{if(at===down)press(i,false)},Math.max(0,50-(performance.now()-at)))};
   box.append(b);
  }
  // Le navigateur n'ouvre le son que dans le geste lui-même.
  box.addEventListener('pointerup',audioOn);box.addEventListener('contextmenu',e=>e.preventDefault());
 }
 addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')return;if(!box){build();extraPads.push(pad)}lastDevice=INDEX},true);
 return {get device(){return lastDevice===INDEX?INDEX:-1},
  // En combat, toujours ; dans les menus, seulement si l'écran est debout : couché, les lignes se touchent directement.
  sync(){const on=lastDevice===INDEX&&screenId!=='intro'&&(screenId==='fight'||innerHeight>innerWidth);if(box&&on!==shownNow){shownNow=on;box.style.display=on?'':'none';if(!on){pad.axes.fill(0);pad.buttons.forEach((_,i)=>press(i,false))}}}};
})();
