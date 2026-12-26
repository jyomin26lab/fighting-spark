'use strict';
// HISTOIRE, SE PRÉSENTER. Le clavier du prénom et l'éditeur d'apparence. Tous deux sont des panneaux que le récit ouvre (recit.ouvrir).
const creation=(()=>{
 const {sin,cos,PI,max,min,abs,floor,ceil}=Math,{mix,ease}=monde,txt=(k,o)=>recit.txt(k,o),W=wardrobe;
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

 // ── Miniatures : le personnage lui-même, photographié avec chaque choix possible. Une photo par image au plus, gardée tant que rien d'autre ne change.
 // Pièce du corps visée, hauteur en plus, recul, angle.
 const CADRES={corps:['cuisse1',.08,6.6,.1],tete:['visage',.1,2.2,.25],sourcils:['visage',.06,1.4,.12],yeux:['visage',.0,1.35,.12],coiffure:['visage',.13,2.8,.45],haut:['veste',.32,2.5,.25],bas:['jambe1',.02,3,.25],chaussures:['pied1',.02,1.5,.75],accessoire:['visage',.12,2.7,.35]},TAILLE=112;
 const photos=new Map();let studio=null;
 const modele=(look,geste,t,dir,{x=0,K=1,humeur='calme'}={})=>{const r=W.person(look);r.pose({id:r.id,i:0,anim:'idle',ground:true,face:1,play:{v:gestes.G[geste](t),droit:true},ball:{},now:0},t);r.mood?.(humeur,false,false);r.root.traverse(o=>{if(/ballon|esprit/.test(o.name))o.visible=false});r.root.rotation.y=dir;r.root.position.x=x;r.root.scale.setScalar(K);r.root.updateMatrixWorld(true);r.suivre(t);return r};
 // Un tirage : de vrais modèles, un fond transparent, rendus hors de l'écran.
 function tirer(corps,l,h,oeil,vers){
  studio??=(()=>{const T=THREE,scene=new T.Scene(),cam=new T.PerspectiveCamera(24,1,.1,30),a=new T.DirectionalLight(0xfff2e0,2.9),b=new T.DirectionalLight(0x5ad8e8,1.5);a.position.set(-2,3,4);b.position.set(3,2,-2);scene.add(new T.HemisphereLight(0xe8f4ff,0x6a7a90,1.7),a,b);return {scene,cam,rt:new T.WebGLRenderTarget(l,h)}})();
  studio.image=frames;const {scene,cam,rt}=studio,px=new Uint8Array(l*h*4);rt.setSize(l,h);cam.aspect=l/h;cam.updateProjectionMatrix();cam.position.set(...oeil);cam.lookAt(...vers);cam.updateMatrixWorld();for(const r of corps)scene.add(r.root);
  const cible=renderer.getRenderTarget(),fond=renderer.getClearAlpha(),teinte=renderer.getClearColor(new THREE.Color()),auto=renderer.autoClear;renderer.autoClear=true;renderer.setClearColor(0,0);renderer.setRenderTarget(rt);renderer.render(scene,cam);renderer.readRenderTargetPixels(rt,0,0,l,h,px);renderer.setRenderTarget(cible);renderer.setClearColor(teinte,fond);renderer.autoClear=auto;for(const r of corps){scene.remove(r.root);r.root.traverse(o=>o.isMesh&&o.geometry.dispose())}
  const o=document.createElement('canvas');o.width=l;o.height=h;const g=o.getContext('2d'),im=g.createImageData(l,h);for(let j=0;j<h;j++)for(let i=0;i<l;i++){const s=((h-1-j)*l+i)*4,n=(j*l+i)*4;for(let c=0;c<3;c++)im.data[n+c]=255*Math.pow(px[s+c]/255,1/2.2);im.data[n+3]=px[s+3]}g.putImageData(im,0,0);return o;
 }
 // ── Les photos de famille : le paysage est peint, les gens sont les vrais modèles, l'enfant est celui du joueur. Elles prennent leur place dans la planche d'images.
 // [photo, personnages : [qui, geste, instant, x, taille, angle, humeur], œil, visée]
 const POSES=[['photo-parc',[['maman','attente',.4,-.42,1,.25,'joie'],['moi','joie',.5,.55,.62,-.2,'rire']],[0,1.5,5.4],[0,1.32,0]],
  ['photo-plage',[['moi','victoire',.6,-.35,.6,.15,'joie'],['maman','salut',.5,.75,1,-.25,'content']],[0,1.5,8.2],[.1,1.25,0]],
  ['photo-ecole',[['ecolier','salut',.5,.0,.66,.1,'timide']],[0,1,5.6],[0,.95,0]]];
 let album='';
 function souvenirs(fiche){
  const cle=JSON.stringify(fiche),D=art.D.planche;if(!D||cle===album)return;album=cle;const maman=distribution.gens.maman.look,petit={...fiche,taille:0,accessoire:0},QUI={maman,moi:{...petit,haut:0,bas:0},ecolier:{...petit,haut:W.TOPS.indexOf('uniforme'),bas:0}};
  art.image('planche').then(im=>{if(!im||cle!==album)return;const cible=art.tex('planche');
   const pose=(nom,peindre)=>{const [x,y,l,h]=D.z[nom],c=document.createElement('canvas');c.width=l;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,x,y,l,h,0,0,l,h);peindre(g,l,h);renderer.initTexture(cible);if(cible.image.width===D.w)renderer.copyTextureToTexture(new THREE.CanvasTexture(c),cible,null,new THREE.Vector2(x,D.h-y-h))};
   for(const [nom,gens,oeil,vers] of POSES)pose(nom,(g,l,h)=>{
    const o=tirer(gens.map(([q,geste,t,x,K,a,humeur])=>modele(QUI[q],geste,t,-PI/2+a,{x,K,humeur})),l,h,oeil,vers),B=5;g.save();g.beginPath();g.rect(B,B,l-2*B,h-2*B);g.clip();
    g.shadowColor='rgba(40,30,60,.45)';g.shadowBlur=5;g.shadowOffsetY=2;g.drawImage(o,0,0);g.restore();g.fillStyle='rgba(255,214,150,.16)';g.fillRect(0,0,l,h)});
   // Le dessin aux crayons gras : l'enfant vu de dos y prend les cheveux et la peau du joueur.
   pose('dessin-maman',(g,l,h)=>{const d=g.getImageData(0,0,l,h),rgb=c=>new THREE.Color(c).getRGB({},THREE.SRGBColorSpace),C=rgb(W.HAIRS[fiche.cheveux]),S=rgb(W.SKINS[fiche.peau]);
    for(let j=h*.35|0;j<h*.95;j++)for(let i=l*.43|0;i<l*.69;i++){const n=(j*l+i)*4,[r,v,b]=[d.data[n],d.data[n+1],d.data[n+2]],q=(r*.3+v*.59+b*.11)/255;let T;
     if(j<h*.68&&q<.5&&r>v*.95&&r<150)T=[C,1.35*q+.55];else if(j>h*.66&&r>215&&v>140&&v<205&&b>90&&b<170)T=[S,q+.28];if(T){const [c,k]=T;d.data[n]=min(255,c.r*255*k);d.data[n+1]=min(255,c.g*255*k);d.data[n+2]=min(255,c.b*255*k)}}g.putImageData(d,0,0)});
  });
 }
 // Ce qui se voit sur une photo : changer la voix ne refait pas les coiffures.
 const VOIT={corps:['peau','taille','jambes','epaules','haut','bas','palette','coiffure','cheveux','chaussures'],tete:['peau','cheveux','coiffure','yeux','iris','sourcils','accessoire'],coiffure:['peau','cheveux','tete','iris','yeux','sourcils'],yeux:['peau','iris','tete','sourcils','cheveux'],sourcils:['peau','iris','tete','yeux','cheveux'],haut:['palette','peau','corps'],bas:['palette','peau','corps'],chaussures:['palette','peau'],accessoire:['peau','cheveux','coiffure','palette','tete','yeux','iris']};
 function photo(fiche,k,v){
  const cle=k+v+'|'+VOIT[k].map(f=>fiche[f]).join();if(photos.has(cle))return photos.get(cle);if(studio&&frames-studio.image<3&&frames>=studio.image)return null;
  const d={...fiche,[k]:v};if(['tete','sourcils','yeux','coiffure'].includes(k))d.accessoire=0;
  const [ou,dy,z,q]=CADRES[k],r=modele(d,'attente',.4,-PI/2+q*.9);const y=new THREE.Vector3().setFromMatrixPosition(r.parts[ou].matrixWorld).y+dy,o=tirer([r],TAILLE,TAILLE,[0,y+.08,z],[0,y,0]);
  if(photos.size>140)photos.delete(photos.keys().next().value);photos.set(cle,o);return o;
 }
 // Glyphes des catégories : dessinés, pour qu'on les trouve sans lire.
 const GLYPHES={corps:q=>{disk(0,-13,7,q);poly([-12,-4,12,-4,8,18,-8,18],q)},visage:(q,f)=>{disk(0,0,17,q);disk(-6,-2,2.6,f);disk(6,-2,2.6,f);c.strokeStyle=f;c.lineWidth=3;c.beginPath();c.arc(0,3,7,.3,2.84);c.stroke()},cheveux:q=>{poly([-18,10,-17,-6,-22,-10,-10,-13,-8,-21,0,-14,9,-21,10,-12,21,-9,16,-3,18,10,10,0,3,3,-4,-2,-10,2],q)},
  yeux:(q,f)=>{c.fillStyle=q;c.beginPath();c.moveTo(-21,0);c.quadraticCurveTo(0,-20,21,0);c.quadraticCurveTo(0,20,-21,0);c.fill();disk(0,0,8,f);disk(-3,-3,2.4,q)},vetements:q=>poly([-8,-16,8,-16,21,-8,15,3,10,0,10,17,-10,17,-10,0,-15,3,-21,-8],q),accessoires:(q,f)=>{for(const s of [-1,1]){disk(s*10,1,9,q);disk(s*10,1,5,f)}box(-3,-2,6,3,q);poly([-19,-2,-24,-7,-22,-9,-16,-4],q);poly([19,-2,24,-7,22,-9,16,-4],q)},voix:q=>{for(let i=0;i<5;i++){const h=[10,22,34,18,12][i];box(-18+i*8,-h/2,5,h,q,2)}},fini:q=>{c.strokeStyle=q;c.lineWidth=7;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(-13,1);c.lineTo(-4,11);c.lineTo(15,-11);c.stroke()}};

 // ── Le scanner du laboratoire. p : la partie. habits : seulement les vêtements déjà possédés.
 const CATS=[['corps',['corps','taille','jambes','epaules']],['visage',['tete','sourcils','peau']],['cheveux',['coiffure','cheveux']],['yeux',['yeux','iris']],['vetements',['haut','bas','chaussures','palette']],['accessoires',['accessoire']],['voix',['voix']]];
 const COULEUR={peau:W.SKINS,cheveux:W.HAIRS,iris:W.EYES},REGLE=new Set(['taille','jambes','epaules']),PRES={visage:1,cheveux:1,yeux:1.12,accessoires:.8};
 const VUES=['attente','marche','course','saut','salut','joie'],MINES=['calme','content','rire','surprise','decide','timide'],PX=0,PZ=-1.4,PY=.25;
 function editeur(p,{habits=false}={}){
  const cats=habits?CATS.slice(4,6):CATS,avant={...p.fiche},libre=(k,v)=>menus.possede(k,v);
  let i=0,j=0,dans=false,age=0,page=0,a=.34,va=.34,vue=0,mine=0,zoom=0,bouge=0,corps=null,sale=1,labo=null,tete=1.55;
  const choixDe=k=>Array.from({length:W.FIELDS.find(f=>f[0]===k)[1]},(_,v)=>v).filter(v=>libre(k,v)),large=k=>CADRES[k]?5:k==='palette'?5:k==='voix'?2:COULEUR[k]?7:9;
  // Le nouveau corps se fabrique avant que l'ancien s'efface : le socle n'est jamais vide.
  const refaire=()=>{const old=corps;corps=new monde.Habitant({look:{...p.fiche},x:PX,z:PZ,y:PY,dir:-PI/2+a,sac:false});if(old){corps.v=old.v;corps.u=old.u;corps.seed=old.seed;if(old.rig)world.remove(old.rig.root)}sale=0};
  const pose=(k,v)=>{if(v===p.fiche[k])return;p.fiche[k]=v;sale=1;bouge=24;sound('menu');if(k==='voix')sound('syllabe',0,[1.12,1.28,1.45,1][v])};
  const fermer=v=>{if(corps?.rig)world.remove(corps.rig.root);corps=null;pan.close(v)},ouvre=n=>{if(n!==i){i=n;j=0;page=0}};
  const pan={
   // Pour les essais : où en est l'écran.
   get etat(){return {cat:i<cats.length?cats[i][0]:'fini',champ:cats[i]?.[1][j],dans,corps:!!corps?.rig?.root.visible}},
   nav(cmd){if(age<8)return;
    if(cmd==='info'){va+=PI/2;return}if(cmd==='reset'){vue=(vue+1)%VUES.length;mine=(mine+1)%MINES.length;sound('menu');return}
    if(cmd==='pause'){i=cats.length;dans=false;page=0;return}
    if(!dans){
     if(cmd==='up'||cmd==='down'){ouvre(wrap(i+(cmd==='up'?-1:1),cats.length+1));sound('menu')}
     else if(i===cats.length){if(cmd==='ok'){sound('go');fermer(true)}else if(cmd==='back'){if(habits){p.fiche=avant;fermer(false)}else ouvre(0)}}
     else if(cmd==='right'||cmd==='ok'){dans=true;sound('menu')}
     else if(cmd==='back'){if(habits){p.fiche=avant;fermer(false)}else ouvre(cats.length)}
     return}
    const F=cats[i][1],k=F[j],L=choixDe(k),n=max(0,L.indexOf(p.fiche[k])),w=large(k);
    if(cmd==='back'){dans=false;sound('menu')}
    else if(cmd==='left'){if(n%w===0){dans=false;sound('menu')}else pose(k,L[n-1])}
    else if(cmd==='right'){if(n<L.length-1)pose(k,L[n+1])}
    else if(cmd==='down'){if(!REGLE.has(k)&&floor(n/w)<floor((L.length-1)/w))pose(k,L[min(L.length-1,n+w)]);else if(j<F.length-1){j++;sound('menu')}}
    else if(cmd==='up'){if(!REGLE.has(k)&&n>=w)pose(k,L[n-w]);else if(j){j--;sound('menu')}}
    else if(cmd==='ok'){if(k==='voix')sound('syllabe',0,[1.12,1.28,1.45,1][p.fiche.voix]);dans=false;ouvre(i+1);sound('go')}},
   step(){age++;page++;if(sale)refaire();if(bouge)bouge--;const u=story.entree;va+=(u?.rx||0)*.055;a+=(va-a)*.14;zoom+=((i<cats.length&&PRES[cats[i][0]]||0)-zoom)*.09;
    const h=corps,g=VUES[vue],n=age%74;h.turn=h.dir=-PI/2+a;h.x=PX;h.z=PZ;h.y=PY;h.moved=g==='marche'?.055:g==='course'?.12:0;h.u+=g==='marche'?.021:g==='course'?.028:0;h.geste=g==='saut'?(n<14?'garde':n<44?'joie':'attente'):h.moved?'attente':g;h.haut=g==='saut'&&n>13&&n<45?1.1*sin((n-13)/32*PI):0;h.humeur=bouge?'content':MINES[mine]},
   hover(z){if(z.cat!=null&&!dans)ouvre(z.cat)},
   // Toucher ou cliquer : une catégorie s'ouvre, une vignette se pose.
   clic(z){if(z.cat!=null){dans=false;ouvre(z.cat);if(z.cat===cats.length){sound('go');fermer(true)}else sound('menu');return true}if(z.champ!=null){dans=true;j=z.champ;pose(cats[i][1][j],z.valeur);return true}},
   scene(t){
    labo??=(()=>{const L=monde.open('labo');L.load(0,0,0,true);return L})();
    const K=corps?.K||.82,e=ease(min(1,zoom)),H=PY+(tete+=((corps?.tete??tete)-tete)*.12),d=mix(5.5,2.5,e)-.5*max(0,zoom-1),y=mix(PY+.8*K,H,e),x=mix(1.12,.56,e);
    cine.piece(t,labo,'scanner',()=>{if(corps){corps.draw(t);corps.tete??=corps.point('visage').y-PY-corps.haut+.06}},[x+.25*sin(t*.22)*(1-e),y+mix(.42,.05,e),PZ+d],[x,y,PZ],mix(33,29,e),(q,s,M)=>{
     q(M.CIRCLE,PX,PY+.04,PZ,3.1,-1.4,1,(t*.35)%1,{alpha:.55});if(bouge){const u=1-bouge/24;q(M.RING,PX,PY+1.75*K*u,PZ,1.7,.42,7,u*.7,{alpha:1-u});q(M.GLOW,PX,PY+1.75*K*u,PZ-.3,2,.7,1,0,{alpha:.5*(1-u)})}
     for(let n=0;n<14;n++){const u=(t*.14+monde.noise(n))%1,w=n*2.4;q(M.STAR,PX+1.3*cos(w),PY+2.3*u,PZ+1.1*sin(w),.07,.07,n%3?1:7,0,{alpha:.7*sin(PI*u),rot:t+n})}})},
   draw(t){
    pan.scene(t);c=ctx;const k=settle(age/16),X=838,LX=752;c.save();c.globalAlpha=k;c.translate(60*(1-k),0);
    // Le rail des catégories.
    const pas=86,y0=450-pas*(cats.length+1)/2;
    for(let n=0;n<=cats.length;n++){const on=n===i,y=y0+n*pas+pas/2,fin=n===cats.length;poly([LX-30,y-36,LX+44,y-36,LX+34,y+36,LX-40,y+36],on?(dans?'#ffd23a':'#ff6a3a'):fin?'#1f8a86':'rgba(12,26,40,.82)');c.save();c.translate(LX+2,y);GLYPHES[fin?'fini':cats[n][0]](on?'#1a0f22':'#fdf6e6',on?(dans?'#ffd23a':'#ff6a3a'):'#0c1a28');c.restore();zones.push({x:LX-40,y:y-36,w:84,h:72,cat:n,cmd:'ok'})}
    if(i===cats.length){menus.mot(txt('valider'),X+6,y0+i*pas+pas/2,38,'#fdf6e6');c.restore();aide();return}
    // La page : un bloc par champ, titre et valeur choisie sur la même ligne.
    const [nom,F]=cats[i],q=settle(page/12);c.globalAlpha=k*q;c.translate(24*(1-q),0);const W0=640;
    const haut=F.map(f=>{const L=choixDe(f).length;return 38+(REGLE.has(f)?34:COULEUR[f]?ceil(L/7)*58:f==='palette'?ceil(L/5)*52:f==='voix'?ceil(L/2)*96:ceil(L/5)*(F.length>3?104:124))}),H=haut.reduce((a,b)=>a+b,0)+(F.length-1)*10+86;let Y=max(36,450-H/2);menus.cadre(X,Y,W0,H,'rgba(9,18,30,.84)');menus.mot(txt('cat_'+nom),X+30,Y+36,40,'#ffd23a');Y+=66;
    F.forEach((f,m)=>{const on=dans&&m===j,L=choixDe(f),v=p.fiche[f],w=large(f),x0=X+28,seul=F.length===1;
     if(!seul)menus.mot(txt('champ_'+f),x0,Y+16,25,on?'#ffd23a':'#cfe4ea');const val=['haut','bas','chaussures','accessoire'].includes(f)?menus.nomHabit(f,v):f==='corps'||f==='coiffure'?txt(f+'_'+v):f==='voix'?'':null;if(val)menus.mot(val,X+W0-34,Y+16,25,'#fdf6e6','right',320);
     const V=Y+34;L.forEach((n,o)=>{const sel=n===v,cx=o%w,cy=floor(o/w);let x,y,l,h;
      if(REGLE.has(f)){l=112;h=30;x=x0+cx*116;y=V;track(x+6,y+10,l-12,12,n<=v?(on?'#ff6a3a':'#4ae0e4'):'rgba(255,255,255,.16)');if(sel)star(x+l-10,y+15,on?19:15,'#fff')}
      else if(COULEUR[f]){l=h=54;x=x0+cx*82;y=V+cy*58;disk(x+34,y+27,sel?27:21,sel?(on?'#ff6a3a':'#fff'):'rgba(0,0,0,.45)');disk(x+34,y+27,sel?20:18,COULEUR[f][n]);l=78}
      else if(f==='palette'){l=112;h=46;x=x0+cx*116;y=V+cy*52;if(sel)track(x,y,l,h,on?'#ff6a3a':'#fff');W.PALETTES[n].forEach((r,z)=>track(x+8+z*24,y+7,24,h-14,r))}
      else if(f==='voix'){l=284;h=88;x=x0+cx*292;y=V+cy*96;track(x,y,l,h,sel?(on?'#ff6a3a':'#4ae0e4'):'rgba(255,255,255,.1)');for(let z=0;z<9;z++){const e=14+34*abs(sin(z*[.5,.9,1.7,.35][n]+n+(sel?t*5:0)));box(x+34+z*10,y+44-e/2,6,e,sel?'#1a0f22':'#fdf6e6',3)}menus.mot(txt('voix_'+n),x+142,y+45,30,sel?'#1a0f22':'#fdf6e6','left',120)}
      else{l=112;h=F.length>3?98:118;x=x0+cx*116;y=V+cy*(h+6);track(x,y,l,h,sel?(on?'#ff6a3a':'#4ae0e4'):'rgba(150,200,220,.16)');const im=photo(p.fiche,f,n);if(im){c.save();c.beginPath();c.rect(x-14,y+3,l+16,h-6);c.clip();const s=l;c.drawImage(im,x-6,y+h-s+2,s,s);c.restore()}else disk(x+l/2-8,y+h/2,5,'rgba(255,255,255,.4)')}
      zones.push({x,y,w:l,h,champ:m,valeur:n,cmd:'ok'})});Y+=haut[m]+10});
    c.restore();aide();
    function aide(){directions([['J','X','story.tourner'],['R','Y','story.animer'],...(dans||habits?[backHelp]:[])],84)}
   }};
  refaire();return pan;
 }
 return {prenom,editeur,souvenirs,tirer,modele,photo};
})();
