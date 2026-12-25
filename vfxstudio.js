'use strict';
// VFX STUDIO (#vfxstudio, ou le menu de SPARK STUDIO) : un coup réel, joué dans un vrai duel, à regarder image par image et à régler.
// Le duel est rejoué depuis le début à chaque saut en arrière : l'image 23 est toujours exactement la même image 23.
const VfxStudio=(()=>{
 const {min,max,round,abs,floor}=Math,DEPART=12,CHOCS={ko:'ko',garde:'block',bris:'break',choc:'clash',chute:'slam',saut:'land'};
 const o={id:0,key:'heavy',foe:3,stage:0,charge:1,hp:40,zoom:14,vitesse:.25,joue:true,grille:0,crt:null,famille:'coup'};
 let g=null,n=0,acc=0,liste=[],fin=120,contact=-1,ouvert=false,r=choc.neutre(),dates=[];
 const cles=id=>['jab','jab2','jab3','side','up','down','dash','heavy','heavyU','heavyD','air','airF','airB','airU','airD','special','specialF','specialU','specialD','ult'].filter(k=>books[id][k]);
 // Place les deux corps là où le coup porte : la distance vient de la zone du coup.
 function neuf(){
  const {id,foe,key}=o;
  if(slots.includes(key)&&id!==BOSS)g=prepareDemo(id,foe,key,o.stage).g;else g=new Duel([id,foe],o.stage,0);
  const [a,b]=g.ps;for(const p of g.ps){p.meter=key==='ult'?100:0;p.vx=p.vy=0}b.hp=g.percent=o.hp;
  if(o.famille!=='coup'){a.x=-1.2;b.x=1.2}
  else if(!slots.includes(key)||id===BOSS){
   const z=books[id][key].zone,air=key.startsWith('air'),dos=key==='airB';a.x=-1;a.face=dos?-1:1;b.x=a.x+max(.75,min(2.4,abs(z.x)+(key==='dash'?1.4:.15)));b.face=-1;
   if(air){a.y=key==='airD'?1.5:.75;a.vy=.12;a.ground=false}if(z.y>2.3||key==='airD'&&z.y<.5){b.y=max(0,a.y+z.y-1.25);b.vy=.06;b.ground=b.y<=0;b.x=a.x+max(.3,z.x)}
   if(key==='airD')b.y=0;
  }
  n=0;liste=[];choc.memoire=0;pastFrames.length=0;
 }
 function commandes(i){
  if(o.famille!=='coup')return [neutral(),neutral()];
  const a=g.ps[0],k=o.key;
  if(slots.includes(k)&&o.id!==BOSS)return demoInputs(g,k,i);
  const u=neutral();if(i===0){g.start(a,k,o.charge>0&&k.startsWith('heavy'));if(a.act)a.act.src='smash'}
  if(a.act?.loadAt&&a.act.charge<o.charge*60)u.smash=true;return [u,neutral()];
 }
 // Un pas de duel. poser : placer les corps sans rien dessiner, pour que les traînées retrouvent leurs vraies positions.
 function pas(poser){
  g.tick(commandes(n-DEPART));n++;if(g.stop>18)g.stop=18;
  liste=liste.filter(e=>++e.age<=fxLife);for(const e of g.events)if(visualEvents.has(e.type))addEffect(e,0,liste);
  if(o.famille!=='coup'&&n===DEPART){const [a,b]=g.ps,t=CHOCS[o.famille],e={type:t,i:t==='land'||t==='slam'?1:1,id:o.id,source:o.id,power:t==='slam'?2:20,dir:1,x:t==='ko'?8:t==='block'?b.x-.4:0,y:t==='ko'?5:t==='land'||t==='slam'?0:1.25,fell:.6};if(t==='land'||t==='slam')e.x=b.x;addEffect(e,0,liste)}
  if(poser)for(const p of g.ps){if(p.reborn)continue;actor(p,g.clock/60,p.x,p.y,1,p.i===1&&o.id===o.foe);choc.retenir(g,p,vfx.limb)}
  remember(g);
 }
 function aller(k){k=clamp(round(k),0,fin);if(k<n||!g)neuf();while(n<k)pas(k-n<18)}
 // Durée utile : du premier geste à la dernière trace, mesurée une fois en jouant le coup à vide.
 function mesurer(){
  neuf();fin=400;contact=-1;let bout=60;dates=[];
  while(n<260){pas(false);for(const e of g.events)if(['hit','finish','combo'].includes(e.type)){if(contact<0)contact=n;dates.push(n);bout=n+36}if(g.ps[0].act||g.ps[0].hold||g.ps[0].ball||g.ps[0].wave)bout=max(bout,min(n+14,240));if(n>bout)break}
  if(o.famille!=='coup'){contact=DEPART;bout=DEPART+36}fin=bout;neuf();
 }
 const centre=()=>{const [a,b]=g.ps;return [o.famille==='ko'?3:(a.x+clamp(b.x,a.x-3,a.x+3))/2,o.famille==='ko'?3:1.9+.25*max(0,min(a.y,3))]};
 // Dessine la scène courante avec la caméra fixe du studio, dans le vrai rendu du jeu.
 function scene(t=0){
  game=g;fx=liste;const [x,y]=centre();cameraX=aimX=x;cameraY=aimY=y;span=o.zoom;trauma=0;
  retro.begin();try{c=ctx;ctx.clearRect(0,0,1600,900);bg.clearRect(0,0,1600,900);const V=g.map.view;g.map.view={left:-30,right:30,top:20,bottom:-9,min:o.zoom,max:o.zoom};fightScene(g,g.clock/60,0);g.map.view=V;effects(g)}finally{retro.end(t)}
 }
 // Quatre variantes du même coup, même caméra, même image. toile : un canevas 2D qui les reçoit.
 function quatre(toile,vues){
  const q=toile.getContext('2d'),w=toile.width/2,h=toile.height/2,garde=choc.moderne;
  vues.forEach((v,i)=>{
   choc.moderne=v.moderne??true;choc.essai={...r,...v.reglage,id:o.id};scene();
   const X=i%2*w,Y=(i>>1)*h;q.drawImage(surface,X,Y,w,h);q.drawImage(front,X,Y,w,h);
   if(v.nom){q.font='700 '+round(h*.045)+'px system-ui';q.fillStyle='#000a';q.fillRect(X,Y+h*.93,w,h*.07);q.fillStyle='#fff';q.fillText(v.nom,X+h*.03,Y+h*.98)}
  });
  q.fillStyle='#fff';q.fillRect(w-1,0,2,toile.height);q.fillRect(0,h-1,toile.width,2);choc.moderne=garde;choc.essai={...r,id:o.id};
 }
 const VUES={1:()=>{const nb=choc.RECETTES[o.id].length;return [0,1,2,3].map(v=>({nom:'ABCD'[v%nb]+(v<nb?'':' · '+tr('vfxstudio.no_ink')),reglage:{variante:v%nb,...(v<nb?{}:{sans:['encre']})}}))},2:()=>[{nom:tr('vfxstudio.old'),moderne:false},{nom:tr('vfxstudio.new')},{nom:tr('vfxstudio.no_ink'),reglage:{sans:['encre']}},{nom:tr('vfxstudio.shape_only'),reglage:{sans:['etincelles','residu','onde','trainee']}}]};

 // ── Interface.
 function ouvrir(){
  if(ouvert)return;ouvert=true;screenId='vfxstudio';document.title='VFX STUDIO';
  const toile=document.createElement('canvas');toile.width=1600;toile.height=900;toile.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#000';toile.hidden=true;document.querySelector('main').append(toile);
  const style=document.createElement('style');style.textContent=`main{width:min(calc(100vw - 300px),177.77778vh)!important;margin:0 auto 0 0}#vfxs{position:fixed;top:0;right:0;bottom:0;width:300px;overflow:auto;background:#12131cf2;color:#eee6d8;font:13px system-ui;padding:10px 12px;z-index:9;box-sizing:border-box}
#vfxs h2{font-size:12px;letter-spacing:.06em;margin:14px 0 6px;color:#ffb84a}#vfxs label{display:grid;grid-template-columns:104px 1fr 40px;gap:8px;align-items:center;margin:5px 0}#vfxs label.c{grid-template-columns:18px 1fr}
#vfxs select,#vfxs input,#vfxs button{font:inherit;min-width:0}#vfxs select{grid-column:2/4}#vfxs button{padding:6px 8px;background:#262838;color:inherit;border:1px solid #454860;border-radius:5px;cursor:pointer}#vfxs button[aria-pressed=true]{background:#ffb84a;color:#1a1208}#vfxs button:focus-visible,#vfxs input:focus-visible,#vfxs select:focus-visible{outline:2px solid #fff}
#vfxs .r{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}#vfxs .r>*{flex:1}#vfxs output{font-variant-numeric:tabular-nums;text-align:right}`;document.head.append(style);
  const box=document.createElement('aside');box.id='vfxs';box.setAttribute('aria-label','VFX STUDIO');document.body.append(box);
  for(const t of ['keydown','keyup'])box.addEventListener(t,e=>{if(e.target.matches('select,input'))e.stopPropagation()});
  const el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e},titre=k=>box.append(el('h2',{textContent:tr(k)}));
  const choix=(k,l,lire,ecrire)=>{const s=el('select');for(const [v,m] of l)s.append(el('option',{value:v,textContent:tr(m)}));s.value=lire();s.onchange=()=>{ecrire(s.value);s.blur()};box.append(el('label',{},tr(k),s));return s};
  const curseur=(k,lire,ecrire,lo,hi,p)=>{const i=el('input',{type:'range',min:lo,max:hi,step:p,value:lire()}),v=el('output',{textContent:formatLocalizedNumber(+lire())});i.oninput=()=>{ecrire(+i.value);v.textContent=formatLocalizedNumber(+i.value)};box.append(el('label',{},tr(k),i,v));return i};
  const bouton=(k,f,on)=>{const b=el('button',{type:'button',textContent:tr(k)});if(on)b.setAttribute('aria-pressed',on());b.onclick=()=>{f();if(on)b.setAttribute('aria-pressed',on())};return b};
  const rang=(...b)=>box.append(el('div',{className:'r'},...b));
  const charger=()=>{const k=choc.reglages;r=structuredClone(k[o.id+'/'+o.key]||k[o.id+'/*']||choc.neutre());choc.essai={...r,id:o.id}};
  const relancer=()=>{mesurer();charger();choc.essai={...r,id:o.id};aller(max(0,contact-6));batir()};
  let temps,compte;const vers=k=>{o.joue=false;aller(k);suivre()},suivre=()=>{if(!temps)return;temps.max=fin;temps.value=n;const d=contact>=0?n-contact:0;compte.textContent=(d>0?'+':'')+d};
  function batir(){
   const haut=box.scrollTop;box.replaceChildren();
   titre('vfxstudio.scene');
   choix('vfxstudio.family',['coup',...Object.keys(CHOCS)].map(k=>[k,'vfxstudio.family_'+k]),()=>o.famille,v=>{o.famille=v;relancer()});
   choix('vfxstudio.fighter',roster.map(f=>[f.id,f.name]),()=>o.id,v=>{o.id=+v;if(!books[o.id][o.key])o.key='heavy';relancer()});
   choix('vfxstudio.attack',cles(o.id).map(k=>[k,tr(books[o.id][k].name)+' ('+k+')']),()=>o.key,v=>{o.key=v;relancer()});
   choix('vfxstudio.opponent',roster.map(f=>[f.id,f.name]),()=>o.foe,v=>{o.foe=+v;relancer()});
   choix('vfxstudio.stage',maps.map((m,i)=>[i,m.name]).filter(([i])=>!stageDefs[i].recit&&!maps[i].camps),()=>o.stage,v=>{o.stage=+v;relancer()});
   if(o.key.startsWith('heavy'))curseur('vfxstudio.charge',()=>o.charge,v=>{o.charge=v;relancer()},0,1,.25);
   curseur('vfxstudio.damage',()=>o.hp,v=>{o.hp=v;relancer()},0,200,10);curseur('vfxstudio.framing',()=>o.zoom,v=>o.zoom=v,6,26,.5);
   titre('vfxstudio.time');
   temps=el('input',{type:'range',min:0,max:fin,step:1,value:n});temps.setAttribute('aria-label',tr('vfxstudio.time'));temps.oninput=()=>vers(+temps.value);compte=el('output');box.append(el('label',{},tr('vfxstudio.frame'),temps,compte));
   rang(bouton('vfxstudio.play',()=>o.joue=!o.joue,()=>o.joue),bouton('vfxstudio.previous',()=>vers(n-1)),bouton('vfxstudio.next',()=>vers(n+1)),bouton('vfxstudio.contact',()=>vers(contact)));
   choix('vfxstudio.speed',[.05,.1,.25,.5,1].map(v=>[v,formatLocalizedNumber(v)+' ×']),()=>o.vitesse,v=>o.vitesse=+v);
   titre('vfxstudio.compare');
   rang(...[[0,'vfxstudio.single'],[1,'vfxstudio.variants'],[2,'vfxstudio.versions']].map(([v,k])=>bouton(k,()=>{o.grille=v;batir()},()=>o.grille===v)));
   rang(bouton(choc.moderne?'vfxstudio.showing_new':'vfxstudio.showing_old',()=>{choc.moderne=!choc.moderne;batir()}),bouton('vfxstudio.crt',()=>{retro.S.crt=!retro.S.crt},()=>!!retro.S.crt));
   titre('vfxstudio.settings');const maj=()=>choc.essai={...r,id:o.id};
   choix('vfxstudio.variant',[[-1,'vfxstudio.original'],...choc.RECETTES[o.id].map((_,i)=>[i,'ABCD'[i]])],()=>r.variante,v=>{r.variante=+v;maj()});
   for(const [k,[lo,hi]] of Object.entries(choc.BORNES))curseur('vfxstudio.p_'+k,()=>r[k],v=>{r[k]=v;maj()},lo,hi,.05);
   const t=el('input',{type:'color',value:r.teinte||encre.teintes[o.id][2]});t.oninput=()=>{r.teinte=t.value;maj()};box.append(el('label',{},tr('vfxstudio.color'),t));
   titre('vfxstudio.layers');
   for(const k of choc.COUCHES){const i=el('input',{type:'checkbox',checked:!r.sans.includes(k)});i.onchange=()=>{r.sans=i.checked?r.sans.filter(x=>x!==k):[...r.sans,k];maj()};box.append(el('label',{className:'c'},i,tr('vfxstudio.layer_'+k)))}
   titre('vfxstudio.keep');
   rang(bouton('vfxstudio.save_attack',()=>choc.regler(o.id+'/'+o.key,structuredClone(r))),bouton('vfxstudio.save_fighter',()=>choc.regler(o.id+'/*',structuredClone(r))));
   rang(bouton('vfxstudio.restore',()=>{choc.regler(o.id+'/'+o.key);choc.regler(o.id+'/*');r=choc.neutre();maj();batir()}),bouton('vfxstudio.leave',()=>{location.hash='';location.reload()}));
   box.scrollTop=haut;suivre();
  }
  addEventListener('keydown',e=>{if(screenId!=='vfxstudio')return;const f={ArrowRight:()=>vers(n+1),ArrowLeft:()=>vers(n-1),Space:()=>{o.joue=!o.joue;batir()}}[e.code];if(f&&!e.target.matches?.('input,select,button')){e.preventDefault();f()}});
  window.tick=()=>{if(!o.joue)return;acc+=o.vitesse;while(acc>=1){acc--;if(n>=fin)aller(max(0,contact>=0?contact-16:0));else pas(true)}suivre()};
  window.draw=t=>{toile.hidden=!o.grille;if(o.grille)quatre(toile,VUES[o.grille]());else scene(t)};
  relancer();
 }
 addEventListener('load',()=>{if(location.hash==='#vfxstudio')ouvrir()});
 return {o,ouvrir,aller,mesurer,scene,quatre,cles,regler(v,s={}){Object.assign(o,v);r={...choc.neutre(),...s};choc.essai={...r,id:o.id};mesurer()},get image(){return n},get fin(){return fin},get contact(){return contact},get dates(){return dates},get duel(){return g},get liste(){return liste}};
})();
