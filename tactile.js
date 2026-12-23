'use strict';
// Icônes dessinées (cadre de 24) : une forme et une couleur par action. fill : plein ; line : trait épais ; cut : trait de la couleur du fond.
const fist='M4 10a2 2 0 0 1 4 0V8.500a2 2 0 0 1 4 0 2 2 0 0 1 4 0V10a2 2 0 0 1 4 0v4.500c0 4-3 7-7 7h-2c-4 0-7-3-7-7Z',fistCut='M8 9v4M12 8.500V13M16 9v4M5 15.500h8.500';
const icons={
 jump:{color:'#3ddc84',fill:'M12 1.500 20.500 11H15.500V17H8.500V11H3.500Z',line:'M6 21.500H18'},
 light:{color:'#ff5a3c',fill:fist,cut:fistCut},
 heavy:{color:'#ff9f1c',fill:'M12.0 -1.2L14.6 4.0L18.8 2.6L18.8 7.1L24.6 7.9L20.4 12.0L23.0 15.6L18.8 16.9L19.8 22.7L14.6 20.0L12.0 23.6L9.4 20.0L4.2 22.7L5.2 16.9L1.0 15.6L3.6 12.0L-0.6 7.9L5.2 7.1L5.2 2.6L9.4 4.0Z',inner:fist},
 special:{color:'#b06bff',fill:'M14.500 .500 3.500 14H10.500L8.500 23.500 20.500 9H13Z'},
 guard:{color:'#3fa9ff',fill:'M12 1 21.500 4.500V11C21.500 17 17.500 21 12 23.500 6.500 21 2.500 17 2.500 11V4.500Z',cut:'M12 5.500V18.500M7 11H17'},
 grab:{color:'#ff5fa8',fill:'M5.500 12H19.500V15c0 5-3 8.500-7 8.500-3 0-5-1.500-6.500-4L2.300 14C1.500 12 4 10.800 5.500 13Z',line:'M7.300 13V5.500M10.800 11V3M14.300 11V3.500M17.800 13V6.500'},
 ult:{color:'#ffe04a',fill:'M12-1C13 8 16 11 25 12 16 13 13 16 12 25 11 16 8 13-1 12 8 11 11 8 12-1Z'},
 pause:{color:'#f6ead2',fill:'M6 4H10.500V20H6ZM13.500 4H18V20H13.500Z'},
 ok:{color:'#3ddc84',line:'M4.500 13 10 18.500 19.500 6.500'},
 back:{color:'#ff5a3c',line:'M8.500 4.500 3.500 9.500 8.500 14.500M4 9.500H15A5 5 0 0 1 15 19.500H9'},
 info:{color:'#3fa9ff',fill:'M9.800 10H14.200V21.500H9.800ZM12 2.500a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5Z'},
 reset:{color:'#ff9f1c',line:'M19 13A7 7 0 1 1 16.500 7.200M17.500 2.500V7.500H12.500'},
 tap:{color:'#f6ead2',fill:'M8.500 3.500a2.200 2.200 0 0 1 4.400 0V10l5 1.200c1.600.400 2.600 1.700 2.400 3.300l-.800 5.500c-.300 2-1.700 3-3.500 3H11.500c-1.500 0-2.500-.600-3.500-2L3.800 15.200c-1.200-1.800 1-3.600 2.600-2.200l2.100 1.800Z'}
};
// Dans un texte du jeu, une icône est un caractère privé : label (ui.js) la dessine à sa place.
const iconNames=Object.keys(icons),iconChar=name=>String.fromCharCode(0xE000+iconNames.indexOf(name)),iconSplit=/([\uE000-\uE01F])/;
function drawIcon(g,name,x,y,r){
 const I=icons[name],k=r*1.25/24;g.save();g.fillStyle=I.color;g.beginPath();g.arc(x,y,r,0,7);g.fill();
 g.translate(x-12*k,y-12*k);g.scale(k,k);g.lineCap=g.lineJoin='round';g.fillStyle=g.strokeStyle='#151520';
 if(I.fill)g.fill(new Path2D(I.fill));if(I.line){g.lineWidth=3.2;g.stroke(new Path2D(I.line))}
 if(I.cut){g.lineWidth=1.5;g.strokeStyle=I.color;g.stroke(new Path2D(I.cut))}
 if(I.inner){g.translate(4.6,3.4);g.scale(.62,.62);g.fillStyle=I.color;g.fill(new Path2D(I.inner))}
 g.restore();
}
const iconSVG=name=>{const I=icons[name],p=(d,more)=>d?`<path d="${d}" ${more}/>`:'';return `<svg viewBox="-1 -1 26 26" fill="#151520" stroke-linecap="round" stroke-linejoin="round">`+p(I.fill,'')+p(I.line,'fill="none" stroke="#151520" stroke-width="3.2"')+p(I.cut,`fill="none" stroke="${I.color}" stroke-width="1.5"`)+p(I.inner,`fill="${I.color}" transform="translate(4.6 3.4) scale(.62)"`)+'</svg>'};
// Commandes au doigt : une manette de plus, dessinée par-dessus le jeu. Tout le reste (menus, duel, réglages) la lit comme une vraie.
// Elle naît au premier contact d'un doigt et s'efface dès qu'un clavier ou une autre manette sert.
const touch=(()=>{
 const INDEX=9,pad={index:INDEX,id:'tactile',connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:32},()=>({pressed:false,value:0}))};
 let box=null,shown=null;const faces=[],MENU={ok:0,back:1,info:2,reset:3};
 // Une action suit son bouton, même réattribué dans Options › Touches.
 const buttonOf=field=>cfg.binds[2][fields.indexOf(field)];
 const press=(i,on)=>{pad.buttons[i]={pressed:on,value:+on}};
 function build(){
  const style=document.createElement('style');
  // Écran couché : tout remonte au-dessus des dégâts et des vies.
  style.textContent=`@media(orientation:landscape){#tactile{--lift:calc(var(--u)*1.25)!important}}#tactile{position:fixed;inset:0;pointer-events:none;z-index:5;--u:min(13.5vmin,64px);--lift:0px}
   #tactile *{position:absolute;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
   #tactile button{pointer-events:auto;width:var(--u);height:var(--u);border-radius:50%;border:2.5px solid #151520;opacity:.86;padding:0;transform:translate(50%,50%)}
   #tactile button.on{opacity:1;box-shadow:0 0 0 4px #fff1d8;transform:translate(50%,50%) scale(.92)}#tactile button.s{width:calc(var(--u)*.84);height:calc(var(--u)*.84)}#tactile button.off{opacity:.38}
   #tactile svg{inset:14%;width:72%;height:72%;pointer-events:none}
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
  // [action en combat, commande dans les menus, droite, bas, petit] en unités de bouton, aux places d'une manette.
  for(const [field,menu,x,y,small] of [['jump','ok',2,.9],['special','back',1.05,1.85],['light','info',2.95,1.85],['heavy','reset',2,2.8],['guard','',4.1,.9,1],['grab','',4.1,2.05,1],['ult','',3.2,3.1,1],['pause','',.9,3.6,1]]){
   const b=document.createElement('button');b.tabIndex=-1;if(small)b.className='s';faces.push({b,field,menu});
   b.style.right=`calc(env(safe-area-inset-right) + var(--u)*${x})`;b.style.bottom=`calc(env(safe-area-inset-bottom) + var(--lift) + var(--u)*${y})`;
   let at=0,i=0;b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);at=performance.now();i=shown==='fight'?buttonOf(field):MENU[menu];press(i,true);b.classList.add('on')};
   // Un appui plus court qu'une image passerait inaperçu : il dure au moins 50 ms.
   b.onpointerup=b.onpointercancel=()=>{const down=at,k=i;b.classList.remove('on');setTimeout(()=>{if(at===down)press(k,false)},Math.max(0,50-(performance.now()-at)))};
   box.append(b);
  }
  // Le navigateur n'ouvre le son que dans le geste lui-même.
  box.addEventListener('pointerup',audioOn);box.addEventListener('contextmenu',e=>e.preventDefault());
 }
 addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')return;if(!box){build();extraPads.push(pad)}lastDevice=INDEX},true);
 return {get device(){return lastDevice===INDEX?INDEX:-1},
  // Boutons d'une manette → icône à écrire dans un texte ; sans doigt sur l'écran, rien ne change.
  glyph(k){const f=lastDevice===INDEX&&fields.find((f,i)=>icons[f]&&cfg.binds[2][i]===k);return f?iconChar(f):null},
  menu(k){const name=lastDevice===INDEX&&{A:'ok',B:'back',X:'info',Y:'reset'}[k];return name?iconChar(name):k},
  // En combat, toujours ; dans les menus, seulement si l'écran est debout : couché, les lignes se touchent directement.
  sync(){
   if(!box)return;const next=lastDevice!==INDEX||screenId==='intro'?'':screenId==='fight'?'fight':innerHeight>innerWidth?'menu':'';
   if(next!==shown){
    shown=next;box.style.display=next?'':'none';if(!next){pad.axes.fill(0);pad.buttons.forEach((_,i)=>press(i,false))}
    for(const {b,field,menu} of faces){const name=next==='fight'?field:menu;b.style.display=name?'':'none';if(name){b.innerHTML=iconSVG(name);b.style.background=icons[name].color;b.dataset.k=name;b.setAttribute('aria-label',next==='fight'?bindNames[fields.indexOf(field)]:{ok:'Valider',back:'Retour',info:'Fiche ou aide',reset:'Autre choix'}[menu])}}
   }
   // « Fiche » et « autre choix » n'apparaissent que sur les écrans qui s'en servent.
   if(shown==='menu')for(const {b,menu} of faces)if(menu==='info'||menu==='reset')b.style.display=zones.some(z=>z.cmd===menu)?'':'none';
   // L'ultime reste éteint tant que la jauge Spark n'est pas pleine, comme son étoile dans le HUD.
   if(shown==='fight')faces[6].b.classList.toggle('off',!(game?.ps[Math.max(0,devices.indexOf(INDEX))].meter>=100));
  }};
})();
