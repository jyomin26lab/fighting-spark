'use strict';
// HISTOIRE, LES PROGRÈS. La jauge de santé qui passe et s'efface, puis l'écran de récompense et de montée de niveau : le héros en vrai volume devant une étoile de Spark, dans le lieu où il se trouve.
const progres=(()=>{
 const T=THREE,{sin,cos,PI,min,max,abs,floor}=Math,P=()=>recit.P,txt=(k,o)=>recit.txt(k,o),R=Regles,mix=monde.mix,ease=menus.ease,mot=menus.mot;
 // ── Icônes des six statistiques, dessinées dans un carré de 40 centré sur zéro.
 const COULEURS={vitalite:'#ff5a72',puissance:'#ff8a2a',defense:'#5a9af0',vitesse:'#5ae0d0',agilite:'#8ae06a',spark:'#ffd23a'},forme=l=>{c.beginPath();for(const [x,y] of l)c.lineTo(x,y);c.closePath()};
 const DESSINS={
  // Un cœur taillé à facettes.
  vitalite:()=>{forme([[0,18],[-18,-1],[-18,-10],[-10,-17],[-4,-16],[0,-10],[4,-16],[10,-17],[18,-10],[18,-1]]);c.fill();c.stroke();c.fillStyle='rgba(255,255,255,.55)';forme([[-13,-9],[-8,-12],[-5,-8],[-11,-2]]);c.fill()},
  // Un poing de face, lancé.
  puissance:()=>{forme([[-15,-10],[-9,-16],[13,-14],[18,-6],[17,9],[9,17],[-9,16],[-17,7]]);c.fill();c.stroke();c.lineWidth=2.6;c.beginPath();for(const x of [-7,1,9]){c.moveTo(x,-14);c.lineTo(x,-2)}c.moveTo(-16,0);c.lineTo(8,1);c.lineTo(10,8);c.lineTo(-6,9);c.stroke()},
  // Un écu fendu d'un éclat.
  defense:()=>{forme([[-15,-15],[0,-19],[15,-15],[14,4],[0,19],[-14,4]]);c.fill();c.stroke();c.fillStyle='rgba(255,255,255,.5)';forme([[-9,-10],[0,-13],[0,11],[-9,2]]);c.fill()},
  // Une basket ailée.
  vitesse:()=>{forme([[-17,-8],[-4,-13],[0,-4],[15,2],[18,10],[16,14],[-17,14]]);c.fill();c.stroke();c.fillStyle='#fff';forme([[-6,-1],[-20,-18],[-3,-15],[4,-4]]);c.fill();c.lineWidth=2.4;c.stroke();c.beginPath();c.moveTo(-16,9);c.lineTo(17,9);c.stroke()},
  // Une plume qui monte.
  agilite:()=>{forme([[-14,18],[-13,2],[-3,-12],[14,-19],[15,-4],[6,7],[-6,10]]);c.fill();c.stroke();c.lineWidth=2.6;c.beginPath();c.moveTo(-14,18);c.lineTo(8,-10);c.moveTo(-6,7);c.lineTo(3,5);c.moveTo(-3,1);c.lineTo(-4,-7);c.stroke()},
  spark:()=>{c.save();c.scale(19,19);c.lineWidth/=19;c.fill(starPath);c.stroke(starPath);c.restore();c.fillStyle='#fff';c.beginPath();c.arc(0,0,3.6,0,7);c.fill()}
 };
 function icone(s,x,y,r){c.save();c.translate(x,y);c.scale(r/20,r/20);c.fillStyle=COULEURS[s];c.strokeStyle=ink;c.lineWidth=4;c.lineJoin='round';DESSINS[s]();c.restore()}

 // ── Barre penchée : ce qui reste, ce qui vient de partir (clair), ce qu'un soin rendrait (pâle).
 const ton=k=>k<=R.SANTE.bas?'#ff4a4a':k<=R.SANTE.moyen?'#ffa82a':'#5ad86a';
 function barre(x,y,w,h,k,avec=k,trace=k,col=ton(k)){const p=(a,b,q)=>{if(b-a>.002)poly([x+w*a+h*.4,y,x+w*b+h*.4,y,x+w*b,y+h,x+w*a,y+h],q)},m=4;poly([x-m+h*.4,y-m,x+w+m+h*.4+2,y-m,x+w+m,y+h+m,x-m-2,y+h+m],ink);p(0,1,'rgba(255,255,255,.16)');p(0,max(trace,k),'#fff1d8');p(0,avec,'#bff5c6');p(0,k,col);if(k>.02)poly([x+h*.4+2,y+2,x+w*k+h*.4-2,y+2,x+w*k+h*.27,y+h*.34,x+h*.27,y+h*.34],'rgba(255,255,255,.35)')}

 // ── Jauge d'exploration. Elle retient ce qu'elle a montré : au moindre changement elle glisse en place, compte, puis repart.
 const TENUE=170,H={de:null,pv:0,trace:0,xp:0,niveau:1,vu:0,k:0};let photo=null,cle='';
 // Le vrai personnage, photographié avec l'humeur de son état.
 function portrait(p){const e=R.etat(p),q=JSON.stringify(p.fiche)+e;if(q!==cle){cle=q;const m={haut:['attente','content'],moyen:['attente','fatigue'],bas:['essouffle','fatigue']}[e],r=creation.modele(p.fiche,m[0],.4,-PI/2+.32,{humeur:m[1]}),v=new T.Vector3().setFromMatrixPosition(r.parts.visage.matrixWorld);photo=creation.tirer([r],150,150,[v.x,v.y+.1,2.9],[v.x,v.y+.02,0])}return photo}
 const montrer=(n=TENUE)=>{H.vu=max(H.vu,n)};
 function sante(t){
  const p=P(),m=R.pvMax(p);if(!p?.drapeaux.prologue)return;
  if(H.de!==p){Object.assign(H,{de:p,pv:p.pv,trace:p.pv,xp:p.xp,niveau:p.niveau,vu:0,k:0,m});return}
  // Au rythme du jeu, quel que soit celui de l'écran.
  const n=max(0,min(6,Math.round((t-H.t)*60)));if(n||!(t>=H.t))H.t=t;if(abs(H.pv-p.pv)>.4||H.m!==m){H.vu=max(H.vu,TENUE);H.m=m}
  const cache=recit.decor||recit.veil.k>.85||recit.dial||recit.over&&!recit.over.jauge,v=!cache&&(H.vu||cfg.sante&&!recit.scene)?1:0;for(let i=0;i<n;i++){if(H.vu)H.vu--;H.k+=(v-H.k)*.16;if(H.k>.4){const d=p.pv-H.pv;H.pv+=abs(d)<.5?d:Math.sign(d)*max(.35,abs(d)*.055);H.trace=max(H.pv,H.trace-.35)}}
  if(H.k<.01)return;H.xp=p.xp;H.niveau=p.niveau;plaque(p,34-420*(1-ease(H.k)),30+54*recit.bandes,H.pv,H.trace,m,t);
 }
 function plaque(p,x,y,pv,trace,m,t){
  const k=pv/m,bas=k<=R.SANTE.bas,b=bas?.5+.5*sin(t*5):0;c.save();
  poly([x+78,y+14,x+398,y+14,x+376,y+100,x+56,y+100],'rgba(16,11,30,.9)');poly([x+398,y+14,x+406,y+14,x+384,y+100,x+376,y+100],bas?'#ff4a4a':'#ff6a3a');
  // Le médaillon : une étoile de Spark couchée derrière la tête.
  c.save();c.translate(x+58,y+58);star(0,0,72,ink,PI/4);star(0,0,64,bas?`rgb(255,${74+60*b|0},74)`:'#ff6a3a',PI/4);disk(0,0,45,ink);disk(0,0,41,bas?'#5a2036':'#3a2a68');c.beginPath();c.arc(0,0,41,0,7);c.clip();c.drawImage(portrait(p),-50,-46,100,100);c.restore();
  outlined(txt('niv',{n:p.niveau}),x+122,y+38,27,'#ffd23a');outlined(floor(pv+.5)+' / '+m,x+366,y+38,29,paper,'right');barre(x+112,y+57,244,17,k,k,trace/m);
  const q=p.niveau>=Partie.TOP?1:p.xp/Partie.xpPour(p.niveau);poly([x+110,y+84,x+352,y+84,x+350,y+89,x+108,y+89],'rgba(255,255,255,.16)');if(q>.005)poly([x+110,y+84,x+110+242*q,y+84,x+108+242*q,y+89,x+108,y+89],'#ffd23a');c.restore();
 }

 // ── Le fond de fête : le vrai décor assombri, une grande étoile de Spark et le héros devant. Tout est dans la scène, entre le décor et lui.
 let fond=null;
 const VOILE=`varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
 function toile(){
  if(fond)return fond;const opt=o=>({transparent:false,depthFunc:T.AlwaysDepth,depthWrite:true,toneMapped:false,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,side:T.DoubleSide,...o});
  const ombre=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial(opt({uniforms:{K:{value:0}},vertexShader:VOILE,fragmentShader:'varying vec2 u;uniform float K;void main(){float d=length((u-vec2(.33,.5))*vec2(1.5,1.));gl_FragColor=vec4(mix(vec3(.16,.05,.24),vec3(.02,.01,.05),smoothstep(.1,.75,d)),K*mix(.5,.74,smoothstep(0.,.7,d)));}'})));
  // Quatre branches, biseautées : deux tons par branche, un liseré sombre.
  const etoile=(r,biais,cols)=>{const g=new T.BufferGeometry(),p=[],q=[],col=new T.Color();for(let i=0;i<8;i++){const a=i*PI/4,b=a+PI/4,A=i%2?biais:1,B=i%2?1:biais;p.push(0,0,0,r*A*sin(a),r*A*cos(a),0,r*B*sin(b),r*B*cos(b),0);col.set(cols[i%2]);for(let n=0;n<3;n++)q.push(col.r,col.g,col.b)}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(q,3));return new T.Mesh(g,new T.MeshBasicMaterial(opt({vertexColors:true,fog:false,opacity:1})))};
  const g=new T.Group(),bord=etoile(1.1,.44,['#1a1026','#1a1026']),grande=etoile(1,.4,['#ff7a2a','#e8342e']),coeur=etoile(.62,.42,['#ffe06a','#ffb02a']);
  const petites=Array.from({length:16},(_,i)=>etoile(1,.36,i%3?['#ffd23a','#ff9a2a']:['#fff6dc','#ffd8a0']));
  g.add(ombre,bord,grande,coeur,...petites);g.children.forEach((o,i)=>{o.renderOrder=50+i*.1;o.frustumCulled=false});g.visible=false;world.add(g);return fond={g,ombre,bord,grande,coeur,petites};
 }
 const devant=h=>{h.rig?.root.traverse(o=>{if(o.isMesh&&o.userData.rang==null){o.userData.rang=o.renderOrder;o.renderOrder+=60}})},derriere=h=>{h.rig?.root.traverse(o=>{if(o.userData.rang!=null){o.renderOrder=o.userData.rang;delete o.userData.rang}})};
 // k : présence ; pop : l'étoile qui jaillit ; choc : 1 au moment d'une récompense, puis s'éteint.
 function scene(t,k,pop,choc){
  const F=toile(),h=recit.hero,p1=P().style??0,L=monde.lens,v=new T.Vector3(),u=new T.Vector3(1,0,0).applyQuaternion(L.quaternion),w=new T.Vector3(0,1,0).applyQuaternion(L.quaternion);if(k<=0||!h.rig){F.g.visible=false;return}devant(h);
  L.getWorldDirection(v);const K=h.K||.82,c0=new T.Vector3(h.x,h.y+1.12*K,h.z),d=v.dot(c0.clone().sub(L.position))+.95,H0=2*d*Math.tan(L.fov*PI/360);F.g.visible=true;F.g.position.copy(L.position).addScaledVector(v,d);F.g.quaternion.copy(L.quaternion);
  F.ombre.scale.set(H0*1.9,H0*1.06,1);F.ombre.material.uniforms.K.value=k;const a=c0.clone().sub(F.g.position),x=a.dot(u)*1.12,y=a.dot(w)*1.12+.05,r=1.72*K*pop*(1+.1*choc+.012*sin(t*3)),tour=-.16+.04*sin(t*.8)+(1-min(1,pop))*2.4;
  F.bord.position.set(x+.05,y-.05,.01);F.grande.position.set(x,y,.02);F.coeur.position.set(x,y,.03);for(const o of [F.bord,F.grande,F.coeur]){o.scale.setScalar(max(.001,r));o.rotation.z=tour}F.coeur.rotation.z=tour+PI/4;
  // De petites étoiles montent en diagonale derrière lui.
  F.petites.forEach((o,i)=>{const s=monde.noise(i*3.1),q=(t*(.05+.05*s)+monde.noise(i*7.7))%1,A=(monde.noise(i*5.3)-.5)*H0*1.8+(q-.5)*H0*.35,B=(q-.5)*H0*1.2;o.position.set(A,B,.004+.0002*i);o.rotation.z=t*(.4+s)*(i%2?1:-1);o.scale.setScalar(max(.001,(.05+.07*s)*k*sin(PI*q)))});
  if(pop>.05)vfx.film(t,(q,s,M)=>{const z=[h.x,h.y+1.1*K,h.z];for(let i=0;i<12;i++){const A=i*2.4+t*.7,B=(t*.35+monde.noise(i))%1,e=1.1+.5*B;q(M.SHARD,z[0]+u.x*e*cos(A),z[1]-1+2.6*B,z[2]+u.z*e*cos(A),.07,.12,i%2?p1:7,0,{rot:t*2+i,alpha:sin(PI*B)*pop})}if(choc>.3)q(M.RING,z[0]-v.x*.4,z[1]+.1,z[2]-v.z*.4,4.4*(1.3-choc),4.4*(1.3-choc),p1,1-choc)});
 }
 const ranger=()=>{if(fond)fond.g.visible=false;derriere(recit.hero)};
 // Bandes d'étoiles en haut et en bas : elles défilent en sens contraire.
 function bandes(t,k){const h=58;for(const s of [0,1]){const y=s?900-h*k:h*k-h,u=(t*46*(s?-1:1))%116;box(0,y,1600,h,'#ff6a3a');box(0,s?y:y+h-6,1600,6,ink);for(let i=-2;i<16;i++){const x=i*116+u;poly([x+16,y,x+58,y,x+42,y+h,x,y+h],'#ffd23a');star(x+87,y+h/2,20,ink,t*.5*(s?-1:1));star(x+87,y+h/2,15,'#fff1d8',t*.5*(s?-1:1))}box(0,s?y:y+h-6,1600,6,ink)}}

 // ── Après une victoire, une quête, une trouvaille. o : {gagne, avant:{niveau,xp}, xp, jetons, maitrise:[discipline,points], objets:[clés de texte]}
 // La partie a déjà reçu ses points : l'écran raconte ce qui vient de se passer. Un niveau : la jauge se remplit, le Spark s'allume, l'étoile surgit, il danse, les chiffres montent, on choisit.
 function recompense(o){
  const p=P(),h=recit.hero,S=R.STATS;let niv=o.avant.niveau,xp=o.avant.xp,reste=o.xp,age=0,fete=0,j=0,stop=0,choisi=0,choc=0,avant=null,neuf=null,sort=0,cadree=false,K=0;const dir=h.dir;
  // Les six valeurs d'un niveau donné, sans pin's ni effets : ce qui grandit vraiment.
  const valeurs=(n,stats=p.stats)=>S.map(s=>R.valeur({...p,niveau:n,stats},s)),places=()=>p.niveau-1-p.points;
  const cadrer=()=>{cadree=true;const w=monde.eye.yaw,X=cos(w),Z=-sin(w),q=h.K||.82,y=h.y+1.02*q;h.path=null;h.dir=w-PI/2+.12;h.lx=h.lz=null;h.moved=0;const d=5.1*q,b=1.36*q;recit.cut([h.x+sin(w)*d+X*b,y+.42,h.z+cos(w)*d+Z*b],[h.x+X*b,y+.36*q,h.z+Z*b],38)};
  const verser=n=>{while(n>0&&!fete){const m=niv>=Partie.TOP?n:min(n,Partie.xpPour(niv)-xp);xp+=m;n-=m;reste-=m;if(niv<Partie.TOP&&xp>=Partie.xpPour(niv)-.01){xp=0;fete=1;avant=valeurs(niv);niv++;neuf=valeurs(niv);choisi=0;j=0}}if(niv>=Partie.TOP)xp=0;if(reste<.01)reste=0};
  const prendre=()=>{const s=S[j];if(p.points&&!Partie.placer(p,s))return;choisi=1;choc=1;const n=valeurs(niv);avant=neuf;neuf=n;sound('upgrade');vibrate(0,16,160);h.teinte=COULEURS[s];h.geste=menus.POSES[p.pose];h.humeur='joie'};
  const pan={gains:true,jauge:false,
   get etat(){return {niv,xp,reste,fete,choisi,points:p.points}},
   nav(cmd){
    if(sort)return;
    if(fete){if(choisi||fete<62){if(cmd==='ok'&&!choisi&&fete>18)fete=max(fete,120);return}if(cmd==='up'||cmd==='down'||cmd==='left'||cmd==='right'){const v=cmd==='up'||cmd==='left'?-1:1;j=wrap(j+v,S.length);sound('menu')}else if(cmd==='ok')prendre();return}
    if(cmd==='ok'||cmd==='back'){if(reste>0)verser(reste);else if(age>20)sort=1}},
   step(){
    age++;choc*=.93;K+=((fete?1:0)-K)*.12;
    if(sort){if(++sort>10){ranger();if(cadree){h.dir=dir;h.geste='attente';h.humeur='content';h.eclat=0;recit.rendre()}pan.close()}return}
    if(fete){fete++;
     if(fete===2){cadrer();sound('hist',0,.8,'spark');h.geste='poings';h.humeur='decide';h.teinte=cine.nues[p.style??0]}
     if(fete<30)h.eclat=.7*sin(fete/30*PI/2);else h.eclat=max(0,.22+.5*choc);
     if(fete===20){sound('ready');choc=1;h.geste='joie';h.humeur='joie'}if(fete===58){h.geste=menus.POSES[p.pose];h.humeur='content'}
     if(fete>64&&fete<116&&fete%9===2)sound('count');
     if(choisi&&++choisi>70){fete=0;choisi=0;h.eclat=0;stop=6}return}
    if(stop){stop--;return}if(reste>0&&age>22){verser(min(reste,max(1,o.xp/50)));if(age%5===0)sound('count')}},
   hover(z){if(z.ligne!=null&&fete>=62&&!choisi)j=z.ligne},
   monde(t){if(K>.01||fete)scene(t,K,fete>18||!fete?(fete?settle((fete-18)/16):K):0,choc);else if(fond)fond.g.visible=false},
   draw(t){
    const e=settle(age/14)*(1-sort/11);if(K>.02){bandes(t,ease(K));}
    if(fete){niveau(t);return}if(K>.3)return;
    // Le gain : une seule plaque basse, l'expérience qui coule, ce qu'on rapporte.
    c.save();c.globalAlpha=e*(1-K);c.translate(0,40*(1-e));const L=[...(o.jetons?[['jetons',{n:o.jetons}]]:[]),...(o.maitrise?.[1]?[['maitrise_plus',{sport:tr(fighters[o.maitrise[0]].sport)}]]:[]),...(o.objets||[]).map(q=>[q])],x=500,w=600,H=112+L.length*46,y=812-H;
    poly([x+16,y,x+w+16,y,x+w-16,y+H,x-16,y+H],'rgba(16,11,30,.92)');poly([x+8,y,x+18,y,x-14,y+H,x-24,y+H],'#ff6a3a');star(x+64,y+56,40,ink);star(x+64,y+56,34,'#ffd23a',t*.4);outlined(String(niv),x+64,y+58,34,paper,'center');if(o.xp)outlined('+'+o.xp+' XP',x+w-24,y+34,30,paper,'right');barre(x+122,y+58,w-160,18,niv>=Partie.TOP?1:xp/Partie.xpPour(niv),0,0,'#ffd23a');
    L.forEach(([q,v],n)=>{const Y=y+114+n*46,k=ease((age-12-n*6)/12);c.globalAlpha=e*k;star(x+62,Y,9,n?'#8ae08a':'#ffd23a',t);mot(txt(q,v),x+92,Y,27,'#fdf6e6','left',w-140)});c.globalAlpha=e;if(reste<=0)star(x+w-16,y+H-20+3*sin(t*6),11,'#ffd23a');c.restore();zones.push({x:0,y:0,w:1600,h:900,cmd:'ok'});
   }};
  // Le nouveau niveau : le titre qui claque au-dessus de l'étoile, la colonne des six forces à droite.
  function niveau(t){
   const a=settle((fete-24)/14),[X]=recit.outXY(recit.hero.x,recit.hero.y+1,recit.hero.z),x0=min(560,max(430,X));if(fete>22){
    c.save();c.translate(x0,176);c.rotate(-.05);const s=(1+1.3*(1-min(1,a)))*(1+.05*choc);c.scale(s,s);c.globalAlpha=min(1,a*1.4);const T0=txt('niveau_sup');c.font='100px '+typeface('Impact, Haettenschweiler, sans-serif');logoText(T0,-min(300,c.measureText(T0).width/2),0,100,1);c.restore();c.globalAlpha=1;
    outlined(p.nom,x0-6,94,36,paper,'center',420);
    const q=settle((fete-40)/12);if(fete>40){c.save();c.translate(x0-262,318);c.rotate(-.1);c.scale(q*(1+.12*choc),q*(1+.12*choc));star(0,0,96,ink,PI/4);star(0,0,86,'#ffd23a',PI/4);disk(0,0,56,ink);mot(txt('niv_court'),0,-30,20,'#ffd23a','center');outlined(String(niv),0,10,68,paper,'center');c.restore()}}
   const x=930,w=560,h1=94,y0=138;S.forEach((s,n)=>{const u=ease((fete-58-n*5)/12);if(u<=0)return;const Y=y0+n*h1,on=n===j&&fete>=62&&!choisi,pris=choisi&&n===j,m=ease((fete-68-n*5)/26),v=choisi?mix(avant[n],neuf[n],ease(choisi/24)):mix(avant[n],neuf[n],m),d=neuf[n]-avant[n],X=x+70*(1-u)-(on||pris?22:0);
    c.globalAlpha=u*(choisi&&!pris?.5:1);poly([X+22,Y,X+w+22,Y,X+w-6,Y+h1-12,X-6,Y+h1-12],on||pris?'#ff6a3a':'rgba(16,11,30,.88)');poly([X+22,Y,X+30,Y,X+2,Y+h1-12,X-6,Y+h1-12],COULEURS[s]);const b=pris?1+.5*choc:on?1.08+.05*sin(t*6):1;icone(s,X+68,Y+41,27*b);outlined(txt('stat_'+s),X+112,Y+42,35,paper,'left',250);
    if(d&&!choisi)mot(String(avant[n]),X+w-162,Y+43,27,on?'#5a1a08':'#a89cc8','right');outlined(String(Math.round(v)),X+w-66,Y+43,50*(1+(pris?.35*choc:0)),paper,'right');if(d)mot('+'+d,X+w+2,Y+34,27,on||pris?'#fff1a8':'#8ae08a','right');
    zones.push({x:X-10,y:Y,w:w+40,h:h1-8,ligne:n,cmd:'ok'})});c.globalAlpha=1;
   // La flèche qui propose le point : elle pousse la ligne choisie.
   if(fete>=62&&!choisi){const s=S[j],Y=y0+j*h1+41,X=x-58+9*sin(t*7);star(X-20,Y,34,ink,t*.8);star(X-20,Y,27,'#ffd23a',t*.8);poly([X-4,Y-19,X+27,Y,X-4,Y+19],ink);poly([X,Y-12,X+20,Y,X,Y+12],paper);
    const q=R.valeur({...p,niveau:niv,stats:{...p.stats,[s]:p.stats[s]+1}},s)-neuf[j];outlined('+'+q,X-26,Y+2,25,ink,'center');c.globalAlpha=ease((fete-90)/20);menus.texte(txt('effet_'+s),x+4,742,w,26,paper);c.globalAlpha=1}
  }
  return pan;
 }

 // ── Page du profil : les six forces, sans tableau. sel : la ligne choisie quand il reste un point.
 function stats(p,x,y,sel,w,h=62){R.STATS.forEach((s,n)=>{const Y=y+n*h,on=n===sel,v=R.valeur(p,s),pin=s==='vitalite'?R.pvMax(p)-v:0;if(on)poly([x,Y,x+w+6,Y,x+w-8,Y+h-8,x-14,Y+h-8],'#ff6a3a');icone(s,x+22,Y+h/2-4,18*(on?1.12:1));mot(txt('stat_'+s),x+56,Y+h/2-4,28,on?'#fff':'#e0d6f0','left',230);outlined(String(v),x+w-(sel>=0?90:14)-(pin?62:0),Y+h/2-4,34,paper,'right');if(pin)mot('+'+pin,x+w-(sel>=0?90:14),Y+h/2-3,25,'#8ae08a','right');if(on)star(x+w-34,Y+h/2-4,14,'#ffd23a',frames*.02);zones.push({x:x-14,y:Y,w:w+20,h:h-6,ligne:n,cmd:'ok'})});if(sel>=0)menus.texte(txt('effet_'+R.STATS[sel]),x,y+6*h+14,w,23,'#cfc4e8')}
 return {icone,barre,sante,plaque,montrer,recompense,stats,scene,COULEURS,get jauge(){return H}};
})();
