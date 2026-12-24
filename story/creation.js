'use strict';
// HISTOIRE, SE PRÉSENTER. Le clavier du prénom et l'éditeur d'apparence. Tous deux sont des panneaux que le récit ouvre (recit.ouvrir).
const creation=(()=>{
 const {sin,cos,PI,max,min,floor}=Math,txt=(k,o)=>recit.txt(k,o),W=wardrobe;
 // ── Prénom : clavier à l'écran pour la manette et le doigt, vrai clavier pour les autres. Entrée valide, Retour arrière efface.
 function prenom(depart=''){
  const RANGS=['ABCDEFGHI','JKLMNOPQR','STUVWXYZ-','ÀÂÇÈÉÊËÎÏ',"ÔÖÙÛÜŒÑ' "],BAS=['maj','effacer','ok'];let nom=depart,x=0,y=0,bas=0,age=0,secoue=0;
  const grand=()=>bas===1||bas===0&&(!nom||/[ '-]$/.test(nom)),pose=ch=>{const n=Partie.nom(nom+(grand()?ch.toLocaleUpperCase():ch.toLocaleLowerCase()));if(n.length>nom.length){nom=n;sound('menu')}else secoue=10;if(bas===1)bas=0},ote=()=>{nom=[...nom].slice(0,-1).join('');sound('menu')},
   valide=()=>{const n=Partie.nom(nom).trim();if(!n){secoue=14;return}sound('go');fermer(n)};
  // Les lettres tapées vont au prénom et nulle part ailleurs ; les flèches et Entrée restent utiles.
  const frappe=e=>{if(recit.over!==pan||e.ctrlKey||e.altKey||e.metaKey)return;if(e.key==='Backspace')ote();else if(e.key==='Enter')valide();else if([...e.key].length===1&&/[\p{L}\p{N} '’-]/u.test(e.key)){const n=Partie.nom(nom+(e.shiftKey||nom?e.key:e.key.toLocaleUpperCase()));if(n.length>nom.length){nom=n;sound('menu')}else secoue=10}else return;e.preventDefault();e.stopImmediatePropagation()};
  addEventListener('keydown',frappe,true);
  const fermer=n=>{removeEventListener('keydown',frappe,true);pan.close(n)};
  const pan={
   nav(cmd){if(age<8)return;const w=y<5?9:3;if(cmd==='left'||cmd==='right'){x=wrap(x+(cmd==='left'?-1:1),w);sound('menu')}else if(cmd==='up'||cmd==='down'){const was=y;y=wrap(y+(cmd==='up'?-1:1),6);if(was<5&&y===5)x=floor(x/3);else if(was===5&&y<5)x=x*3+1;sound('menu')}
    else if(cmd==='ok'){if(y<5)pose([...RANGS[y]][x]);else [()=>{bas=bas===1?0:1;sound('menu')},ote,valide][x]()}else if(cmd==='back')ote();else if(cmd==='pause')valide()},
   step(){age++;if(secoue)secoue--},hover(z){if(z.touche){[x,y]=z.touche}},
   draw(t){
    const k=settle(age/16),X=470,Y=330,c0=74;box(0,0,1600,900,`rgba(8,5,20,${.55*k})`);c.save();c.globalAlpha=k;c.translate(secoue?6*sin(secoue*2):0,40*(1-k));
    menus.cadre(X-40,150,740,650);const l=[...nom];for(let i=0;i<10;i++){const u=X+24+i*62;box(u,262,48,5,i<l.length?'#ffd23a':i===l.length&&t%1<.6?'#fff':'rgba(255,255,255,.25)');if(l[i])menus.mot(l[i],u+24,226,54,'#fff','center')}
    RANGS.forEach((r,j)=>[...r].forEach((ch,i)=>{const u=X+i*c0,v=Y+j*70,on=i===x&&j===y;if(on)poly([u+6,v,u+68,v,u+62,v+62,u,v+62],'#ff6a3a');menus.mot(ch===' '?'␣':grand()?ch:ch.toLocaleLowerCase(),u+33,v+32,37,on?'#1a0f22':'#fdf6e6','center');zones.push({x:u,y:v,w:c0,h:68,touche:[i,j],cmd:'ok'})}));
    BAS.forEach((b,i)=>{const u=X+i*222,v=Y+5*70+16,on=y===5&&i===x;poly([u+8,v,u+214,v,u+206,v+68,u,v+68],on?'#ff6a3a':b==='ok'?'#7a4ae0':'rgba(255,255,255,.12)');menus.mot(b==='maj'?(grand()?'ABC':'abc'):b==='effacer'?'⌫':txt('valider'),u+107,v+35,33,on?'#1a0f22':'#fff','center');zones.push({x:u,y:v,w:216,h:72,touche:[i,5],cmd:'ok'})});c.restore();
   }};
  return pan;
 }

 // ── Éditeur. p : la partie. champs : tout, ou seulement les vêtements déjà possédés.
 const TOUS=['corps','tete','peau','coiffure','cheveux','yeux','iris','sourcils','taille','jambes','epaules','haut','bas','chaussures','accessoire','palette','voix'],HABITS=['haut','bas','chaussures','accessoire','palette'];
 const FACE=new Set(['tete','peau','coiffure','cheveux','yeux','iris','sourcils','accessoire','voix']),COULEUR={peau:W.SKINS,cheveux:W.HAIRS,iris:W.EYES};
 const VUES=['attente','marche','course','saut','salut','joie'],MINES=['calme','content','rire','surprise','decide','timide'];
 function editeur(p,{habits=false,fond=true}={}){
  const champs=habits?HABITS:TOUS,avant={...p.fiche},libre=(k,v)=>menus.possede(k,v);let i=0,age=0,a=0,va=0,vue=0,mine=0,zoom=0,bouge=0,corps=null,sale=1,glisse=null;
  const N=k=>W.FIELDS.find(f=>f[0]===k)[1];
  const refaire=()=>{if(corps?.rig)world.remove(corps.rig.root);corps=new monde.Habitant({look:{...p.fiche},x:-1.05,z:0,dir:-PI/2,sac:false});sale=0};
  const change=s=>{const k=champs[i];let v=p.fiche[k];do v=wrap(v+s,N(k));while(!libre(k,v));p.fiche[k]=v;sale=1;bouge=8;sound('menu');if(k==='voix')sound('syllabe',0,[1.12,1.28,1.45,1][v])};
  const hasard=()=>{for(const k of champs){let v;do v=floor(Math.random()*N(k));while(!libre(k,v));p.fiche[k]=v}sale=1;sound('go')};
  const fermer=v=>{if(corps?.rig)world.remove(corps.rig.root);corps=null;pan.close(v)};
  const pan={
   nav(cmd){if(age<8)return;const n=champs.length+1;if(cmd==='up'||cmd==='down'){i=wrap(i+(cmd==='up'?-1:1),n);sound('menu')}else if((cmd==='left'||cmd==='right')&&i<n-1)change(cmd==='left'?-1:1);else if(cmd==='ok'){if(i===n-1){sound('go');fermer(true)}else change(1)}
    else if(cmd==='info')va+=PI/2;else if(cmd==='reset'){vue=(vue+1)%VUES.length;mine=(mine+1)%MINES.length;sound('menu')}else if(cmd==='pause'){i=n-1}else if(cmd==='back'){if(habits){p.fiche=avant;fermer(false)}else i=n-1}},
   step(){age++;if(sale)refaire();if(bouge)bouge--;const u=story.entree;va+=(u?.rx||0)*.055;a+=(va-a)*.14;zoom+=((FACE.has(champs[i])?1:0)-zoom)*.1;
    const h=corps,g=VUES[vue],n=age%74;h.turn=h.dir=-PI/2+a;h.x=-1.05;h.moved=g==='marche'?.055:g==='course'?.12:0;h.u+=g==='marche'?.021:g==='course'?.028:0;h.geste=g==='saut'?(n<14?'garde':n<44?'joie':'attente'):h.moved?'attente':g;h.haut=g==='saut'&&n>13&&n<45?1.1*sin((n-13)/32*PI):0;h.humeur=bouge?'content':MINES[mine]},
   hover(z){if(z.ligne!=null)i=z.ligne;if(z.hasard){}},
   scene(t){
    cine.debut();cine.fond('#2a1a5a','#ff9a6a','#fff0c0a0',560,470,620);cine.plateau('estrade',root=>({g:cine.bloc(root,b=>{b.cyl(0,-.34,0,1.7,1.85,.3,28,0xf4ead6);b.ring(0,0,1.45,1.6,-.03,0xff8a2a,32);b.disc(0,0,1.44,-.035,0xfff8ea,28)})})).g.position.set(-1.05,0,0);
    if(corps)corps.draw(t);const K=corps?.K||.82,y=.98-.1+zoom*(1.72*K-.62*K);cine.vue([.18-zoom*.5,y+.12,6.1-3.1*zoom],[.18-zoom*.5,y-.02+.12*(1-zoom),0],31);
    vfx.film(t,(q,s,M)=>{for(let j=0;j<12;j++){const u=(t*.16+monde.noise(j))%1;q(M.STAR,-3.4+5*monde.noise(j+4),.2+2.6*u,-1.2,.13,.13,j%9,0,{alpha:.7*sin(PI*u),rot:t+j})}});cine.fin('matin')},
   draw(t){
    if(fond)pan.scene(t);c=ctx;const k=settle(age/16),x=940,h=habits?74:min(44,690/(champs.length+1)),y=habits?170:62;c.save();c.globalAlpha=k;c.translate(60*(1-k),0);menus.cadre(x-26,y-26,620,h*(champs.length+1)+52);
    champs.forEach((f,n)=>{const Y=y+n*h,on=n===i,v=p.fiche[f],s=habits?28:25;if(on)poly([x-8,Y,x+578,Y,x+570,Y+h-4,x-16,Y+h-4],'#ff6a3a');const col=on?'#1a0f22':'#fdf6e6';menus.mot(txt('champ_'+f),x+10,Y+h/2-2,s,col);
     if(COULEUR[f])for(let q=0,m=COULEUR[f].length,w=min(30,300/m);q<m;q++){const u=x+548-(m-1-q)*w;disk(u,Y+h/2-2,q===v?w*.52:w*.36,q===v?'#fff':'rgba(0,0,0,.4)');disk(u,Y+h/2-2,q===v?w*.4:w*.3,COULEUR[f][q])}
     else if(f==='palette'){W.PALETTES[v].forEach((q,m)=>{box(x+400+m*36,Y+h/2-14,32,24,'#fff',5);box(x+402+m*36,Y+h/2-12,28,20,q,4)})}
     else if(['taille','jambes','epaules'].includes(f)){for(let q=0;q<5;q++)disk(x+430+q*30,Y+h/2-2,q===v?10:5,on?'#1a0f22':q===v?'#ffd23a':'#8a80a8')}
     else menus.mot(['haut','bas','chaussures','accessoire'].includes(f)?menus.nomHabit(f,v):f==='corps'||f==='coiffure'?txt(f+'_'+v):f==='voix'?txt('voix_'+v):String(v+1),x+510,Y+h/2-2,s-1,col,'right',270);
     if(!COULEUR[f]&&f!=='palette'){poly([x+548,Y+h/2-10,x+548,Y+h/2+7,x+559,Y+h/2-1],col)}zones.push({x:x-16,y:Y,w:594,h:h-2,ligne:n,adjustable:true,mid:x+330})});
    const Y=y+champs.length*h+8,on=i===champs.length;poly([x+100,Y,x+490,Y,x+480,Y+h-4,x+90,Y+h-4],on?'#ff6a3a':'#7a4ae0');menus.mot(txt('valider'),x+290,Y+h/2-2,28,on?'#1a0f22':'#fff','center');zones.push({x:x+90,y:Y-2,w:400,h:h,ligne:champs.length,cmd:'ok'});c.restore();
    directions([['J','X','story.tourner'],['R','Y','story.animer'],...(habits?[backHelp]:[])],84);
   }};
  refaire();return pan;
 }
 return {prenom,editeur};
})();
