'use strict';
// HISTOIRE, L'EN-CAS. Se soigner sans ouvrir le sac. Un appui : il croque ce qui convient, sans s'arrêter de marcher.
// Maintenu : une étoile de Spark s'ouvre autour de lui, un aliment au bout de chaque branche. On vise, on relâche, il mange.
const encas=(()=>{
 const {sin,cos,atan2,hypot,min,max,abs,PI}=Math,P=()=>recit.P,H=()=>recit.hero,R=Regles,TAU=PI*2;
 // En pas de 1/60 s. tenu : au-delà, l'étoile s'ouvre ; bouchee : la main est à la bouche, la santé revient ; fin : il a tout mangé.
 const TENU=12,BOUCHEE=18,FIN=96;
 let tenu=0,roue=null,M=null,pluie=null;
 const poches=()=>R.soins.filter(q=>P().objets[q]);
 // Le geste en cours : les bras seuls, les jambes continuent. Interrompu avant la bouchée, l'aliment reste dans le sac.
 function mimer(geste,fin,lache=()=>{}){
  finir();const h=H(),m=M={h,geste,fin,lache,n:0,q:null};h.bras=()=>[gestes.G[geste](m.n/75),min(1,m.n/8,max(0,(fin-m.n)/12))];return m}
 function finir(){if(!M)return;M.lache();M.h.bras=null;M.h.eclat=0;M=null}
 function manger(q){const m=mimer(sac.PLATS.includes(q)?'baguettes':'croque',FIN,sac.tenir(H(),q,true));m.q=q;guidage.apprendre('encas')}
 // Rien à manger, ou rien à soigner : il hausse les épaules, et la jauge montre pourquoi.
 function refuser(){sound('fizzle');progres.montrer();mimer('hausse',44)}
 function avancer(){
  const h=M.h;if(++M.n>=M.fin){finir();return}if(!M.q)return;
  if(M.n===BOUCHEE){R.utiliser(P(),M.q);sound('ready');vibrate(0,10,60);h.teinte='#8affb0';pluie=0;story.garder()}
  if(M.n>=BOUCHEE)h.eclat=.4*max(0,1-(M.n-BOUCHEE)/26);if(M.n===BOUCHEE||M.n===BOUCHEE+71)sound('hist',0,.25,'passage')}
 // Appelé à chaque pas du joueur ; rend ses commandes, immobiles tant que l'étoile est ouverte.
 function pas(u){
  if(M)avancer();if(pluie!=null&&++pluie>50)pluie=null;
  if(u?.grab){
   if(tenu>=0)tenu++;
   if(tenu===1){if(M?.q&&M.n<BOUCHEE)tenu=-1;else if(!R.juste(P())){refuser();tenu=-1}}
   if(tenu===TENU){const l=poches();roue={l,i:l.indexOf(R.juste(P())),age:0,pousse:l.map(()=>0)};navigation.lacher();sound('hist',0,.4,'spark')}
  }else{const q=roue?roue.l[roue.i]:tenu>0&&R.juste(P());roue=null;tenu=0;if(q)manger(q)}
  if(!roue)return u;
  roue.age++;roue.pousse=roue.pousse.map((k,i)=>k+((i===roue.i)-k)*.25);
  if(hypot(u.x,u.y)>.5){const n=branches(),a=atan2(u.x,u.y),e=i=>abs(atan2(sin(a-i*TAU/n),cos(a-i*TAU/n)));let b=0;for(let i=1;i<roue.l.length;i++)if(e(i)<e(b)-1e-6)b=i;if(b!==roue.i&&e(b)<TAU/n*.75){roue.i=b;sound('menu')}}
  return {...u,x:0,y:0,sprint:false,jump:false,guard:false}}
 // Quatre branches comme le Spark ; une de plus pour chaque aliment au-delà.
 const branches=()=>max(4,roue.l.length);
 // Fermer sans manger. Le bouton encore tenu ne rouvre rien.
 const fermer=()=>{if(roue)sound('menu');roue=null;if(tenu)tenu=-1};
 const poser=()=>{finir();fermer()};

 function draw(t){
  const h=H(),K=h.K||.82;
  if(pluie!=null){const k=pluie/50;for(let i=0;i<6;i++){const s=monde.noise(i*3.7),[x,y,ok]=recit.outXY(h.x+.5*sin(i*2.4),h.y+K*(.7+.5*s),h.z+.5*cos(i*2.4));if(ok){c.globalAlpha=sin(PI*min(1,k*(1+.3*s)));star(x,y-90*k*(.6+s),5+6*s,i%2?'#ffd23a':'#8affb0',t+i)}}c.globalAlpha=1}
  if(!roue)return;
  const p=P(),{l,i:choisi,age,pousse}=roue,n=branches(),k=settle(age/14),[X,Y]=recit.outXY(h.x,h.y+.95*K,h.z),x=max(300,min(1300,X)),y=max(270,min(545,Y)),point=(a,r)=>[x+sin(a)*r,y-cos(a)*r];
  c.save();c.globalAlpha=.45*k;box(0,0,1600,900,'#100b1e');c.globalAlpha=k;
  // Au doigt, un peu plus petite : le bouton tenu ne cache aucun aliment.
  const z=lastDevice===touch.INDEX?.85:1;c.save();c.translate(x*(1-z),y*(1-z));c.scale(z,z);
  // Une étoile de Spark dont il est le cœur : deux facettes par branche, sombres, en feu pour celle qu'on vise.
  const D=PI/n,B=Array.from({length:n},(_,i)=>{const a=i*TAU/n-(1-k)*.9,v=pousse[i]||0;return {a,v,plein:i<l.length,r:((i<l.length?152:122)+24*v)*(.5+.5*k)}});
  for(const {a,r} of B)poly([...point(a-D-.06,80),...point(a,r+15),...point(a+D+.06,80),...point(a,54)],ink);
  for(const {a,v,r} of B){poly([...point(a-D,76),...point(a,r),...point(a,62)],v>.5?'#ffb03a':'#6a52a8');poly([...point(a+D,76),...point(a,r),...point(a,62)],v>.5?'#ff6a3a':'#44307a')}
  l.forEach((q,i)=>{const {a,v,r}=B[i],[fx,fy]=point(a,r+42),f=46+10*v,s=2*f;disk(fx,fy,f+5,v>.5?'#ffd23a':ink);disk(fx,fy,f,v>.5?'#3a2050':'#241a40');c.drawImage(sac.photo(q),fx-s/2,fy-s/2-3,s,s);if(p.objets[q]>1)outlined('×'+p.objets[q],fx+f*.9,fy+f*.74,27,paper,'center')});
  c.restore();
  // Ce qu'on vise : son nom, et la santé qu'il rendrait en pâle sur la jauge.
  const q=l[choisi],m=R.pvMax(p),g=R.gainDe(p,q),by=842;menus.cadre(590,by-46,420,92,'rgba(16,11,30,.94)');menus.mot(txt('item_'+q),800,by-20,30,'#fdf6e6','center',380);progres.icone('vitalite',622,by+20,15);progres.barre(650,by+11,220,18,p.pv/m,(p.pv+g)/m);menus.mot('+'+g,986,by+21,27,'#8ae08a','right',90);
  c.restore()}
 const txt=k=>recit.txt(k);
 return {pas,draw,poser,fermer,get ouvert(){return !!roue},get roue(){return roue},get mange(){return M?.q||null}};
})();
