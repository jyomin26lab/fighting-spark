'use strict';
// HISTOIRE, LES COMBATS. Du monde au duel et retour : face à face, choc des Sparks, préparation du match, puis récompenses.
// Le duel est celui du jeu (duel.js) avec d'autres corps, d'autres noms, et les petits écarts de la progression.
const combat=(()=>{
 const {sin,cos,PI,max,min,abs,hypot,atan2,floor}=Math,TAU=PI*2,txt=(k,o)=>recit.txt(k,o);
 let regles=null,fini=null,cours=null,avantIds=null;
 // Arènes par genre de lieu.
 const ARENES={essai:18,parc:19,marche:20,riviere:21,basket:4,foot:3,volley:7,tennis:8,cour:1,dojo:12,ring:6,roda:13,piscine:14,toit:0};
 // Qui se bat comment : rang (ai/profils.js) et façon d'être. Ce que le joueur ressent d'eux dans l'histoire doit se voir dans leur jeu.
 const JEU={
  holo:['debutant'],nino:['debutant',{aerialPreference:.8,mobility:.95,projectilePreference:1}],ren:['eleve',{aggression:.75,aerialPreference:.95,riskTolerance:.9}],
  saki:['eleve',{patience:.95,grabPreference:1,aggression:.2}],dario:['avance',{projectilePreference:.85,mobility:.9}],isao:['avance',{mobility:1,riskTolerance:.75}],
  kai:['rival',{patience:.6,comboPreference:.95}]
 };
 // Un adversaire déjà rencontré se souvient des habitudes du joueur et a travaillé entre-temps, surtout s'il a perdu.
 function manieres(o){
  const [rang,temper]=JEU[o.qui]||[o.rang||'eleve'],r=recit.P.rivaux?.[o.qui];
  return {rang,temper,memoire:r?.h,forme:r?Math.min(.5,.05*r.n+.1*r.g):0};
 }
 // Après le combat : ce qu'il a appris de cette partie-ci seulement. Un match de ballon ou une leçon n'apprend rien.
 function retenir(o,r){
  if(!o.qui||!JEU[o.qui]||o.tuto||o.mission!=null||o.regles?.sport||!game||game.frame<600)return;
  const l=recit.P.rivaux??={},a=l[o.qui]||{n:0,g:0};l[o.qui]={n:a.n+1,g:a.g+(r.gagne?1:0),h:mindOf(game,game.ps[1]).long};recit.P.rivaux=Partie.souvenirs(l);
 }
 // Un mannequin de lumière : la discipline du joueur, tout en cyan.
 const HOLO={age:14,corps:'moyen',tete:1,peau:1,coiffure:'rase',cheveux:0,yeux:2,haut:'sport',bas:'jogging',chaussures:'course',teintes:{peau:'#6fe0f0',cheveux:'#2a8ab0',iris:'#ffffff',haut:'#38b8d8',accent:'#d8fbff',bas:'#2a8ab0',chaussures:'#d8fbff'}};

 // ── Le tutoriel : une consigne à la fois. demo montre le geste, vu le reconnaît chez le joueur.
 const cle=p=>p.act?.key||'',a=(n,o)=>f=>f===n?o:null;
 const PAS=[
  {id:'bouge',touches:['stick'],demo:f=>({x:f%120<30?-1:f%120>60&&f%120<90?1:0}),vu:(g,s)=>(s.d=(s.d||0)+abs(g.ps[0].x-(s.x??g.ps[0].x)),s.x=g.ps[0].x,s.d>5)},
  {id:'saut',touches:['jump'],demo:f=>f%90===10?{jump:true}:null,vu:(g,s,e)=>e.some(q=>q.type==='jump'&&q.i===0)},
  {id:'frappe',touches:['light'],demo:f=>[10,26,42].includes(f%110)?{light:true}:null,vu:g=>/^jab/.test(cle(g.ps[0]))},
  {id:'dirige',touches:['stick','light'],demo:f=>f%130<3?null:f%130===20?{light:true,x:-1}:f%130===70?{light:true,y:1}:null,vu:g=>['side','up','down'].includes(cle(g.ps[0]))},
  {id:'aerien',touches:['jump','light'],demo:f=>f%110===10?{jump:true}:f%110===26?{light:true}:null,vu:g=>/^air/.test(cle(g.ps[0]))},
  {id:'special',touches:['special'],demo:f=>f%150===20?{special:true}:null,vu:g=>/^special/.test(cle(g.ps[0]))},
  {id:'bouclier',touches:['guard'],demo:f=>f%110>20&&f%110<80?{guard:true}:null,vu:(g,s)=>(s.n=g.ps[0].guard?(s.n||0)+1:s.n||0)>25},
  {id:'esquive',touches:['guard','stick'],demo:f=>f%120>18&&f%120<30?{guard:true,x:f%240<120?1:-1}:null,vu:g=>/dodge|roll/.test(cle(g.ps[0]))},
  {id:'smash',touches:['heavy'],tenir:1,demo:f=>f%170>20&&f%170<80?{heavy:true}:null,vu:(g,s,e)=>e.some(q=>q.type==='release'&&q.i===0&&q.power>=.3)},
  {id:'retour',touches:['jump','jump'],demo:()=>null,entree:g=>dehors(g),vu:(g,s)=>{const p=g.ps[0];if(p.y<-7||abs(p.x)>g.map.edge+7){dehors(g);s.n=0}s.n=p.ground&&abs(p.x)<g.map.edge-.2&&p.y>-.2?(s.n||0)+1:0;return s.n>14}}
 ];
 // Placé dans le vide, tourné vers le terrain : il ne reste qu'à revenir.
 function dehors(g){Object.assign(g.ps[0],{x:-g.map.edge-2.6,y:2.2,vx:0,vy:.16,ground:false,jumps:1,act:null,stun:0,hp:0,face:1})}
 // Première mécanique de chaque discipline : [événement, combien, touches], une ligne d'aide par étape.
 const MISSIONS=[
  {but:[['warp',3,['special','bas','special']]]},
  {but:[['gain',3,['guard']],['surge',1,['grab']]],pilote:'attaque'},
  {but:[['volley',3,['special','jump','light']]]},
  {but:[['gain',3,['special'],1],['quake',1,['bas','special']]],pilote:'attaque'},
  {but:[['rhythm',3,['special','stick','special']]]},
  {but:[['seal',3,['special']],['detonate',1,['stick','special']]]},
  {but:[['gain',3,['special']],['barrage',1,['stick','special']]]},
  {but:[['geyser',3,['special'],1]]},
  {but:[['flag',1,['bas','special']],['pot',1,['special']]]},
  {but:[['lotus',1,['bas','special']],['eclos',1,['special']]]},
  {but:[['bond',2,['special']],['bras',1,['bas','special']]]}
 ];
 // Une leçon compte des événements du joueur ; un défi (defis.js) a sa propre règle. Les deux donnent la même chose au match : des étapes et un pilote.
 const etapes=m=>typeof m==='string'?[defis[m]]:MISSIONS[m].but.map(([type,n,touches,tenir])=>({n,touches,tenir,vu:g=>g.events.some(e=>e.type===type&&e.i===0)}));
 // Le partenaire attaque lentement, de près, et s'arrête : de quoi garder, esquiver ou encaisser.
 function attaque(g,f){const p=g.ps[0],q=g.ps[1],d=p.x-q.x;if(abs(d)>1.7)return {x:Math.sign(d)*.7};if(q.act||f%(p.act?.charging?24:95))return {};q.face=Math.sign(d)||1;return {light:true}}
 // Le gardien ne quitte pas sa cage : il suit la balle du regard, saute et la repousse.
 function gardien(g){const p=g.ps[1],b=g.match?.ball,but=g.env.goals.find(z=>z.s>0);if(!b||!but)return vide();const tout=b.x>but.mouth-7,x=but.mouth-(tout?2.2:1.4)-p.x,pres=hypot(b.x-p.x,b.y-1.2-p.y)<2.1,relache=g.clock%14<7;return {x:abs(x)>.35?Math.sign(x)*.8:tout?-.3:0,y:0,jump:tout&&b.y>p.y+2.4&&b.x>but.mouth-4&&p.ground&&relache,light:pres&&!p.act&&relache}}
 const pilotes={attaque},vide=()=>({x:0,y:0});

 // ── Pendant le match.
 function avant(inputs){
  const o=cours;if(!o)return;if(o.gardien)inputs[1]=gardien(game);if(!o.pas)return;const g=game,s=o.pas[o.i];o.f++;
  if(!s){inputs[1]=vide();return}
  if(o.but)inputs[1]={...vide(),...o.pilote?.(g,o.f,o.memoire)};
  else inputs[1]={...vide(),...(s.demo(o.f)||{})};
  // Le modèle reste à sa place, face au joueur, et ne prend pas de coups perdus.
  const q=g.ps[1];if(!o.but&&!q.act&&q.ground&&s.id!=='bouge'){q.x+=(5-q.x)*.2;q.face=-1}if(o.but)q.hp=min(q.hp,s.usure??60);g.ps[0].hp=min(g.ps[0].hp,40);
  if(o.but&&o.style===6)g.ps[0].meter=max(g.ps[0].meter,0);
 }
 function apres(){
  const o=cours;if(!o)return;const g=game;
  if(o.perce&&!g.accord.cuirasse&&!fini){if(++o.f>50)terminer(true);return}
  if(!o.pas)return;if(o.repos>0){if(!--o.repos){o.i++;o.f=0;o.etat={};o.pas[o.i]?.entree?.(g);if(!o.pas[o.i])terminer(true)}return}
  const s=o.pas[o.i];if(!s)return;let ok;
  if(o.but){if(s.vu(g,o.etat)){o.etat.n=(o.etat.n||0)+1;if(o.etat.n<s.n)s.place?.(g,o.etat.n)}ok=(o.etat.n||0)>=s.n}else ok=s.vu(g,o.etat,g.events);
  if(ok){o.repos=46;sound('ready');vibrate(0,8,90)}
 }
 function terminer(gagne,abandon=false){if(fini)return;fini={gagne,abandon,subi:game?.stats[1].damage||0};film.stop();ko.reset();recit.veil.k=recit.veil.to=1;recit.veil.c='#fff';go('aventure')}

 // ── Consigne : le bouton, le geste, et rien d'autre.
 const nomTouche=f=>keyName(cfg.binds[bindingBank(devices[0])][fields.indexOf(f)]),large=f=>f==='stick'||f==='bas'?76:(k=>iconSplit.test(k)?76:max(76,k.length*21+42))(nomTouche(f));
 function touche(x,y,f,t,tenir){
  if(f==='stick'||f==='bas'){const u=f==='bas'?0:sin(t*4)*13,v=f==='bas'?13*max(0,sin(t*5)):0;disk(x,y,34,ink);disk(x,y,30,'#4a4070');disk(x+u,y+v,19,paper);return}
  const k=nomTouche(f),p=tenir?1:.5+.5*Math.sign(sin(t*5)),w=iconSplit.test(k)?60:max(60,k.length*21+26);
  box(x-w/2-4,y-30,w+8,66,ink,14);box(x-w/2,y-26+4*p,w,54-2*p,paper,11);iconSplit.test(k)?label(k,x,y+3*p,46,paper,'center'):label(k,x,y+2+3*p,32,ink,'center',w-10);if(tenir)box(x-w/2+6,y+20,(w-12)*((t*.8)%1),6,'#ff6a3a',3)
 }
 function draw(t){
  const o=cours;if(!o?.pas||screenId!=='fight')return;const s=o.pas[min(o.i,o.pas.length-1)],n=s.touches.reduce((w,f)=>w+large(f)+14,0),mots=txt(o.but?'mission_'+o.style+'_'+o.i:'tuto_'+s.id),k=settle(min(1,o.f/14)),y=112;
  recit.police(30);const lw=c.measureText(mots).width,W=n+lw+78,x=800-W/2;c.save();c.globalAlpha=k;poly([x+14,y-48,x+W+14,y-48,x+W-14,y+48,x-14,y+48],'rgba(16,11,30,.82)');
  let u=x+32;for(const f of s.touches){const w=large(f);touche(u+w/2,y,f,t,s.tenir);u+=w+14}menus.mot(mots,u+8,y,30);
  if(o.but)for(let i=0;i<s.n;i++)star(800+(i-(s.n-1)/2)*46,y+78,13,i<(o.etat.n||0)?'#ffd23a':'#3a3456',i<(o.etat.n||0)?t:0);
  else for(let i=0;i<o.pas.length;i++)disk(800+(i-(o.pas.length-1)/2)*24,y+70,i===o.i?6:4,i<o.i?'#ffd23a':i===o.i?'#fff':'rgba(255,255,255,.35)');
  c.restore();if(o.repos){const q=1-o.repos/46;c.globalAlpha=min(1,o.repos/14);star(800,300,90*settle(min(1,q*3)),'#ffd23a',q*1.2);c.globalAlpha=1}
 }

 // ── Du monde au duel.
 const HK=n=>'joueur:'+JSON.stringify(recit.P.fiche)+n;
 function corps(key,id,look){if(!silhouettes[key])silhouettes[key]=bakeBody(id,makeAthlete(id,false,wardrobe.morphOf(look)))}
 // Le duel est décidé : qui, où, avec quelles règles. Rendu par étapes pour que l'image ne s'arrête pas.
 function* preparer(o){
  const P=recit.P,sien=o.joueur??P.style,k0=HK(sien),look1=o.look||null,k1=look1?'pnj:'+(o.qui||o.id||'x')+JSON.stringify(look1):null;
  casting=[{key:k0,look:P.fiche,name:P.nom},look1?{key:k1,look:look1,name:tr(o.nom)}:null];corps(k0,sien,P.fiche);yield;if(look1){corps(k1,o.style,look1);yield}
  avantIds??=[ids.slice(),arena,mode];ids=[sien,o.style];arena=ARENES[o.arene]??o.arene;mode=1;score=[0,0];
  const pas=o.tuto?PAS:o.mission!=null?etapes(o.mission):null;
  regles={level:o.niveau??.5,minutes:o.minutes??3,stocks:o.vies??2,seed:7+floor(P.temps)%9973,mode:pas?2:1,mods:[Partie.mods(P),o.mods||{}],bodies:[k0,k1],styles:[null,manieres(o)],...o.regles};
  if(pas)regles.minutes=0;cours={pas,gardien:o.gardien,but:o.mission!=null,style:o.mission,pilote:defis[o.mission]?.pilote||pilotes[MISSIONS[o.mission]?.pilote],memoire:{},i:0,f:0,etat:{},repos:0};fini=null;
  // La seconde discipline a son propre corps, bâti avant le premier coup.
  if(o.accord){const k2=HK(o.accord.autre);corps(k2,o.accord.autre,P.fiche);regles.accord={sien:{id:sien,body:k0},autre:{id:o.accord.autre,body:k2},libre:!!o.accord.libre,cuirasse:o.accord.cuirasse||0};cours.perce=!!o.accord.cuirasse;yield}
  // Les gestes appris chez les coachs, là où le joueur les a placés (menu Techniques). Une leçon, un sport ou un brouilleur imposent leurs propres règles.
  else if(o.joueur==null&&!o.tuto&&!o.regles?.sport&&P.speciaux.some(i=>i!=null&&i!==sien)){const L={};for(const i of new Set(P.speciaux))if(i!=null&&i!==sien){L[i]={id:i,body:HK(i)};corps(L[i].body,i,P.fiche);yield}regles.emprunts={sien:{id:sien,body:k0},gestes:P.speciaux.map(i=>L[i]||null)}}
  setupMatch();if(pas){game.ps[0].x=-2.4;game.ps[1].x=pas===PAS?5:1.6;pas[0].place?.(game,0)}yield;
 }
 // Corps, portraits et reflets de l'adversaire rendus après le combat : les rencontres ne s'accumulent pas en mémoire.
 function vider(){
  const k=casting?.[1]?.key;if(k){for(const [n,m] of models)if(n.includes('/'+k)){world.remove(m.root);m.root.traverse(q=>q.isMesh&&q.geometry.dispose());models.delete(n)}for(const l of [portraits,closeUps])for(const n of Object.keys(l))if(n.endsWith('/'+k))delete l[n];delete silhouettes[k];prepared.clear()}
  casting=null;cours=null;regles=null;fx=[];if(avantIds){[ids,arena,mode]=avantIds;avantIds=null}
 }
 // Choc des deux Sparks, de profil : deux couleurs, une ligne, une étincelle au milieu.
 function choc(A,B,ca,cb,n0){
  const G=A&&{x:A.x,y:A.y,z:A.z,dir:A.dir,turn:A.turn};
  return t=>{const n=n0(),u=min(1,n/44),S=1-(1-u)**3;cine.debut();const c0=c;c=bg;retro.backdrop=true;box(0,0,1600,900,cine.nues[ca]);poly([800+120,0,1600,0,1600,900,800-120,900],cine.nues[cb]);for(let i=0;i<26;i++){const y=900*monde.noise(i),w=200+400*monde.noise(i+3),x=(monde.noise(i+7)*1900+n*(i%2?34:-34))%1900-200;box(x,y,w,5+9*monde.noise(i+5),i%2?'rgba(255,255,255,.35)':'rgba(10,6,24,.35)')}c=c0;
   for(const [h,s] of [[A,-1],[B,1]]){if(!h)continue;const w=[h.x,h.y,h.z,h.dir,h.turn,h.geste];Object.assign(h,{x:s*(2.5-.95*S),y:0,z:0,dir:s<0?0:PI,turn:s<0?0:PI,geste:u<.55?'garde':'poings',moved:0});h.draw(t);[h.x,h.y,h.z,h.dir,h.turn,h.geste]=w}
   cine.vue([.5*sin(u*2),1.2,6.4-1.5*S],[0,1.05,0],36,.03*sin(n*.9)*u);
   vfx.film(t,(q,s,M)=>{for(const [k,sg] of [[ca,-1],[cb,1]]){q(M.AURA,sg*(2.5-.95*S),1.05,-.4,2.6,3.4,k,0,{seed:sg+2,alpha:.9});for(let i=0;i<14;i++){const a=(monde.noise(i+n*.01)+n*.05)%1;q(M.STREAK,sg*(3.2-3.1*a),1.1+(monde.noise(i+4)-.5)*1.7*(1-a),.5,1.5,.12,k,.2,{seed:i})}}const w=.4+3.2*S;q(M.GLOW,0,1.1,.4,2.4*w,2.4*w,7,0);q(M.STAR,0,1.1,.9,w,w,7,0,{rot:n*.08});if(u>.35)q(M.RING,0,1.1,.7,7*(u-.35)*1.5,7*(u-.35)*1.5,7,min(.99,(u-.35)*1.5));for(let i=0;i<5;i++){const f=floor(n/3)+i*7,a=TAU*monde.noise(f);cine.eclair(q,M,[0,1.1,.8],[2.2*cos(a),1.1+1.6*sin(a),.8],.05,i%2?ca:cb,f)}});cine.fin('matin')}
 }
 // Éclats qui referment l'image vers le blanc.
 function eclats(k){for(let i=0;i<16;i++){const a=i*TAU/16+.2,r=1100*(1-k),w=.26;poly([800+r*cos(a),450+r*sin(a),800+1300*cos(a-w),450+1300*sin(a-w),800+1300*cos(a+w),450+1300*sin(a+w)],i%2?'#fff':'#ffe9c0')}if(k>.9)box(0,0,1600,900,'#fff')}

 const duel=function*(o){
  const hero=recit.hero,L=recit.L,h=o.qui?recit.who(o.qui):null,P=recit.P,sien=o.joueur??P.style,retour=[hero.x,hero.z,hero.dir];
  if(h){
   recit.ample=true;
   // 1–4. Face à face, garde, Sparks allumés, la caméra tourne.
   const d=hypot(hero.x-h.x,hero.z-h.z)||1,ux=(hero.x-h.x)/d,uz=(hero.z-h.z)/d,to={x:h.x+ux*3.1,z:h.z+uz*3.1,y:hero.y};L.slide(to,.34,hero.x,hero.z);if(abs(L.ground(to.x,to.z,hero.y+.5)-hero.y)<.8&&hypot(to.x-h.x,to.z-h.z)>1.6)yield* recit.va('hero',[to.x,to.z],{pace:.07});
   recit.tourne('hero',h.id);recit.tourne(h.id,'hero');recit.joue('hero','garde','decide');recit.joue(h.id,'garde','decide');hero.teinte=cine.nues[sien];h.teinte=cine.nues[o.style];sound('hist',0,.7,'spark');
   const haut=max(0,2*((h.K||h.size)-hero.size)),mx=(hero.x+h.x)/2,mz=(hero.z+h.z)/2,my=max(hero.y,h.y)+1+.4*haut,bouche=q=>{let n=0;for(let i=1;i<9;i++)if(L.inside(mx+cos(q)*i*.6,my+.5,mz+sin(q)*i*.6))n++;return n};let a0=0,low=99;for(let i=0;i<12;i++){const q=i*TAU/12,n=bouche(q)+bouche(q+.7)+bouche(q+1.4);if(n<low){low=n;a0=q}}
   // Les compagnons s'écartent du champ : au changement de plan, ils regardent depuis l'autre côté.
   const libres=[.3,-.3,.75,-.75,1.2,-1.2].map(k=>a0+.72+PI+k).map(q=>[mx+3.6*cos(q),mz+3.6*sin(q)]).filter(q=>vie.libre(L,mx,mz,...q));
   for(const g of recit.suite.filter(g=>g!==h)){const q=libres.shift();if(!q)break;g.suit=null;recit.place(g.id,...q,atan2(q[1]-mz,mx-q[0]));recit.joue(g.id,'poings','content')}
   for(let i=0;i<78&&!recit.skip;i++){const k=i/78,q=a0+1.45*k,r=5.2+1.6*haut-1.1*k;recit.cut([mx+cos(q)*r,my+.75-.5*k,mz+sin(q)*r],[mx,my-.05,mz],38);hero.eclat=h.eclat=.18+.55*k*(.7+.3*sin(i*.8));yield}
   hero.eclat=h.eclat=0;
  }
  // 5–6. Les énergies se percutent, l'image éclate. D'ici au combat, plus rien ne se passe : sauter ferait perdre sans jouer.
  recit.tenir();let n=0;const B=h||(o.look?new monde.Habitant({look:o.look,x:0,z:0}):null);sound('hist',0,.9,'choc');recit.decor=choc(hero,B,sien,o.style,()=>n);for(;n<44;n++)yield;
  const film0=recit.decor;let k=0;recit.decor=t=>{film0(t);c=ctx;eclats(k)};for(let i=0;i<9;i++){k=i/8;yield}
  // 7. Préparation du match sous le blanc ; si elle dure, le jongle prend le relais.
  recit.decor=t=>{cine.debut();cine.fond('#ffffff','#ffffff');cine.fin('matin');star(800,450,40+10*sin(t*6),cine.nues[sien],t*2)};yield;
  yield* preparer(o);const jobs=matchJobs(),t0=performance.now();let i=0;
  for(;i<jobs.length&&performance.now()-t0<1100;i++){const [,fn,later]=jobs[i];if(later){let ok=false;Promise.resolve(fn()).then(()=>ok=true,()=>ok=true);while(!ok&&performance.now()-t0<1100)yield;if(!ok)break}else fn();yield}
  if(!h&&B?.rig)world.remove(B.rig.root);recit.decor=null;
  if(i<jobs.length){loading.init(jobs.slice(i),()=>go('fight'),true);go('loading')}else go('fight');yield;
  // Ici, le combat a eu lieu.
  const r=fini||{gagne:false,abandon:true};retenir(o,r);vider();recit.ample=false;for(const g of recit.suite){g.suit=hero;recit.joue(g.id,'attente','calme')}
  // L'entraînement, l'hologramme et les sports ne blessent pas ; un duel du récit laisse toujours debout. À zéro, repos.epuise prend la suite.
  if(!(o.tuto||o.mission!=null||o.sansGain||o.regles?.sport||o.qui==='holo'))r.sante=Regles.apresDuel(P,{...r,plancher:o.recit?1:0});recit.tenir(false);recit.decor=null;hero.net=true;[hero.x,hero.z,hero.dir]=retour;hero.turn=hero.dir;hero.y=L.ground(hero.x,hero.z,hero.y+1);if(h){h.net=true;recit.tourne('hero',h.id);hero.turn=hero.dir;recit.tourne(h.id,'hero')}
  recit.joue('hero',r.gagne?menus.POSES[P.pose]:'essouffle',r.gagne?'content':'decide');if(h){recit.joue(h.id,r.gagne?'essouffle':'joie','content');recit.shoot('hero'===o.camera?h:hero,h,'deux')}recit.veil.c='#fff';recit.veil.k=recit.veil.to=1;yield* recit.fade(0,18,'#fff');
  if(r.sante)progres.montrer();if(!r.abandon&&!o.sansGain)yield* gains(o,r.gagne);recit.joue('hero','attente','calme');if(h)recit.joue(h.id,'attente','calme');return r;
 };
 // Récompenses : une défaite amicale apprend aussi, un peu moins.
 const gains=function*(o,gagne=true){
  const P=recit.P,avant={niveau:P.niveau,xp:P.xp},xp=Regles.xp(P,(o.xp||0)*(gagne?1:.4)),st=o.maitrise?.[0]??P.style,mp=Math.round((o.maitrise?.[1]??(o.qui||o.mission!=null?14:0))*(gagne?1:.5)),jetons=gagne?o.jetons||0:0;
  Partie.gagner(P,xp);if(st!=null&&mp)P.maitrise[st]=min(999,(P.maitrise[st]||0)+mp);if(jetons)P.objets.jetons=min(99,(P.objets.jetons||0)+jetons);for(const k of o.garde||[])if(gagne)P.garde[k]=true;
  yield* recit.ouvrir(progres.recompense({avant,xp,jetons,maitrise:mp&&st!=null?[st,mp]:null,objets:gagne?o.objets:[]}));recit.garder();
 };
 return {ARENES,PAS,choc,MISSIONS,HOLO,duel,gains,avant,apres,draw,vider,preparer,fin:terminer,get regles(){return regles},get cours(){return cours},get fini(){return fini}};
})();
