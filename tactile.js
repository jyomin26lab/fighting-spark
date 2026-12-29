'use strict';
// Icônes de commande : une forme et une couleur par action, dans l'ordre de la planche (accueil/icones-data.js). tap, le doigt, velo et encas, l'onigiri, sont tracés ici.
const iconNames=['jump','light','heavy','special','guard','grab','ult','pause','ok','back','info','reset','tap','velo','encas'],iconSheet=new Image();iconSheet.src=iconImage;
const finger='M8.500 3.500a2.200 2.200 0 0 1 4.400 0V10l5 1.200c1.600.400 2.600 1.700 2.400 3.300l-.800 5.500c-.300 2-1.700 3-3.500 3H11.500c-1.500 0-2.500-.600-3.500-2L3.800 15.200c-1.200-1.800 1-3.600 2.600-2.200l2.100 1.800Z';
const bike='M10 15.500a4 4 0 1 1-8 0a4 4 0 1 1 8 0M22 15.500a4 4 0 1 1-8 0a4 4 0 1 1 8 0M6 15.500L9.500 9H15.500L18 15.500M8.500 7H10.500M9 7.500L12 15.500L15.500 9L14.500 6H17.500';
const rice='M9.500 4Q12 1 14.500 4L21.500 15.500Q23 20.500 18.500 21H5.500Q1 20.500 2.500 15.500ZM11 5.300L4.300 16.300Q3.600 19 6 19.200H18Q20.400 19 19.700 16.300L13 5.300Q12 4.200 11 5.300ZM8.500 19.200V13H15.500V19.200Z';
// Dans un texte du jeu, une icône est un caractère privé : label (ui.js) la dessine à sa place.
const iconChar=name=>String.fromCharCode(0xE000+iconNames.indexOf(name)),iconSplit=/([\uE000-\uE01F])/;
function drawIcon(g,name,x,y,r){
 if(!['tap','velo','encas'].includes(name)){const S=iconSheet.naturalHeight;if(S)g.drawImage(iconSheet,iconNames.indexOf(name)*S,0,S,S,x-r,y-r,2*r,2*r);return}
 const k=r*1.25/24;g.save();g.fillStyle='#f6ead2';g.beginPath();g.arc(x,y,r,0,7);g.fill();g.translate(x-12*k,y-12*k);g.scale(k,k);g.fillStyle=g.strokeStyle='#151520';if(name!=='velo')g.fill(new Path2D(name==='tap'?finger:rice),'evenodd');else{g.lineWidth=1.7;g.lineCap=g.lineJoin='round';g.stroke(new Path2D(bike))}g.restore();
}
// Commandes au doigt : une manette de plus, dessinée par-dessus le jeu. Tout le reste (menus, duel, réglages) la lit comme une vraie.
// Elle naît au premier contact d'un doigt et s'efface dès qu'un clavier ou une autre manette sert.
const touch=(()=>{
 const INDEX=9,pad={index:INDEX,id:'tactile',connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:32},()=>({pressed:false,value:0}))};
 let box=null,shown=null;const faces=[],MENU={ok:0,back:1,info:2,velo:2,reset:3};
 // [action en combat, commande dans les menus, droite, bas, petit] en unités de bouton, aux places d'une manette.
 const layout=[['jump','ok',2,.9],['special','back',1.05,1.85],['light','info',2.95,1.85],['heavy','reset',2,2.8],['guard','',4.1,.9,1],['grab','',4.1,2.05,1],['ult','',3.2,3.1,1],['pause','',.9,3.6,1]];
 // Mode Histoire. En promenade : agir, sprinter, le vélo, manger, la carte, le menu. Pendant une scène ou un panneau, on touche l'image ; il reste un bouton, tenu pour passer ou touché pour revenir.
 const PLACES={route:{jump:'ok',special:'special',light:'velo',heavy:'reset',grab:'encas',ult:'ult',pause:'pause'},scene:{pause:'pause'},retour:{pause:'back'}};
 const nameOf=(mode,field,menu)=>mode==='fight'?field:mode==='menu'?menu:PLACES[mode]?.[field]||'';
 const context=()=>{
  if(lastDevice!==INDEX||['boot','intro'].includes(screenId))return '';if(screenId==='fight'||screenId==='setup'&&setup.trying)return 'fight';
  if(screenId==='aventure'&&recit.over?.combat)return 'fight';
  // Une question du Spark Roll se touche directement, et ne se quitte pas.
  if(screenId==='aventure'&&recit.over?.choisir)return '';
  if(screenId==='aventure'&&!recit.over)return recit.scene?'scene':'route';
  return innerHeight>innerWidth?'menu':story.handles(screenId)?'retour':''};
 const face=trait=>`center/100% url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-3 -3 30 30"><circle cx="12" cy="12" r="15" fill="#f6ead2"/>${trait}</svg>`)}")`,FACES={velo:face(`<path d="${bike}" fill="none" stroke="#151520" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`),encas:face(`<path d="${rice}" fill="#151520" fill-rule="evenodd"/>`)};
 // Une action suit son bouton, même réattribué dans Options › Touches.
 const buttonOf=field=>cfg.binds[2][fields.indexOf(field)];
 const press=(i,on)=>{pad.buttons[i]={pressed:on,value:+on}};
 function build(){
  const style=document.createElement('style');
  // Écran couché : tout remonte au-dessus des dégâts et des vies.
  style.textContent=`@media(orientation:landscape){#tactile{--lift:calc(var(--u)*1.25)!important}}#tactile{position:fixed;inset:0;pointer-events:none;z-index:5;--u:min(13.5vmin,64px);--lift:0px}
   #tactile *{position:absolute;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
   #tactile button{pointer-events:auto;width:var(--u);height:var(--u);border-radius:50%;border:0;background:url(${iconImage}) 0 0/1200% 100%;opacity:.9;padding:0;transform:translate(50%,50%)}
   #tactile button.on{opacity:1;box-shadow:0 0 0 4px #fff1d8;transform:translate(50%,50%) scale(.92)}#tactile.court button:not(.on):not(.off){opacity:.6}#tactile button.s{width:calc(var(--u)*.84);height:calc(var(--u)*.84)}#tactile button.off{opacity:.38}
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
  for(const [field,menu,x,y,small] of layout){
   const b=document.createElement('button');b.tabIndex=-1;if(small)b.className='s';faces.push({b,field,menu});
   b.style.right=`calc(env(safe-area-inset-right) + var(--u)*${x})`;b.style.bottom=`calc(env(safe-area-inset-bottom) + var(--lift) + var(--u)*${y})`;
   let at=0,i=0;b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);at=performance.now();i=MENU[b.dataset.k]??buttonOf(b.dataset.k==='encas'?'grab':b.dataset.k);press(i,true);b.classList.add('on')};
   // Un appui plus court qu'une image passerait inaperçu : il dure au moins 50 ms.
   b.onpointerup=b.onpointercancel=()=>{const down=at,k=i;b.classList.remove('on');setTimeout(()=>{if(at===down)press(k,false)},Math.max(0,50-(performance.now()-at)))};
   box.append(b);
  }
  // Le navigateur n'ouvre le son que dans le geste lui-même.
  box.addEventListener('pointerup',audioOn);box.addEventListener('contextmenu',e=>e.preventDefault());
 }
 addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')return;if(!box){build();extraPads.push(pad)}lastDevice=INDEX},true);
 return {INDEX,layout,get device(){return lastDevice===INDEX?INDEX:-1},
  // Boutons d'une manette → icône à écrire dans un texte ; sans doigt sur l'écran, rien ne change.
  glyph(k){const f=lastDevice===INDEX&&fields.find((f,i)=>iconNames.includes(f)&&cfg.binds[2][i]===k);return f?iconChar(f):null},
  menu(k){const name=lastDevice===INDEX&&{A:'ok',B:'back',X:'info',Y:'reset'}[k];return name?iconChar(name):k},
  // En combat, toujours ; dans les menus, seulement si l'écran est debout : couché, les lignes se touchent directement.
  sync(){
   if(!box)return;const next=context();
   if(next!==shown){
    shown=next;box.style.display=next?'':'none';box.firstChild.style.display=PLACES[next]&&next!=='route'?'none':'';if(!next||PLACES[next]){pad.axes.fill(0);pad.buttons.forEach((_,i)=>press(i,false))}
    for(const {b,field,menu} of faces){const name=nameOf(next,field,menu);b.style.display=name?'':'none';if(name){b.style.background=FACES[name]||'';if(!FACES[name])b.style.backgroundPositionX=iconNames.indexOf(name)/11*100+'%';b.dataset.k=name;b.setAttribute('aria-label',tr({ok:'menu.confirm',back:'menu.back',info:'touch.info',velo:'story.lecon_appel',encas:'story.lecon_encas',reset:next==='route'?'story.page_carte':'touch.other'}[name]||bindNames[fields.indexOf(name)]))}}
   }
   // « Fiche » et « autre choix » n'apparaissent que sur les écrans qui s'en servent.
   if(shown==='menu')for(const {b,menu} of faces)if(menu==='info'||menu==='reset')b.style.display=zones.some(z=>z.cmd===menu)?'':'none';
   // Le vélo s'éteint là où il ne peut pas venir.
   if(shown==='route')for(const {b,field} of faces)if(field==='light')b.classList.toggle('off',!velo.possible());
   // L'ultime reste éteint tant que la jauge Spark n'est pas pleine, comme son étoile dans le HUD.
   // Au volley et au tennis, l'adversaire joue derrière les boutons : ils s'éclaircissent.
   box.classList.toggle('court',shown==='fight'&&!!game?.match?.camps);
   if(shown==='fight')faces[6].b.classList.toggle('off',screenId==='fight'&&!(game?.ps[Math.max(0,devices.indexOf(INDEX))].meter>=100));
  }};
})();
