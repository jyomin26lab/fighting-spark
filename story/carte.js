'use strict';
// HISTOIRE, LES CARTES. La région et son réseau Hikari Transit, puis chaque quartier vu du ciel. Les images viennent du vrai décor (node cartes.mjs) : ce qu'on y voit existe, à sa place.
// Un lieu choisi se rejoint de quatre façons : le suivre, appeler le Spark Guide, courir jusque-là, ou s'y rendre tout de suite s'il est déjà connu.
const cartes=(()=>{
 const {hypot,sin,cos,min,max,abs,round,PI}=Math,P=()=>recit.P,txt=(k,o)=>recit.txt(k,o),mot=(...a)=>menus.mot(...a),OR='#ffd23a',FEU='#ff6a3a',CYAN='#4fe3f0',PALE='#cfc4e8',NUIT='rgba(14,16,36,.94)';
 const vu=id=>!!P().drapeaux['vu_'+id];

 // ── Le réseau. Où : place sur le dessin (0 à 1, le nord en haut). vise : ce que montre la vignette. Une gare s'ouvre quand on a découvert l'endroit.
 const GARES={
  academie:{ou:[0.53,0.155],vise:[0,14,150]},scolaire:{ou:[0.42,0.33],vise:[0,-104,120]},parc:{ou:[0.66,0.415],vise:[0,0,110]},route:{ou:[0.33,0.5],vise:[4,2,120]},
  centre:{ou:[0.6,0.575],vise:[0,-2,120]},residentiel:{ou:[0.41,0.745],droite:1,vise:[-62,108,84]},labo:{ou:[0.14,0.72],vise:[-104,-36,72],zone:'residentiel',lieu:'labo_accueil',nom:'lieu_labo'},plage:{ou:[0.64,0.885],vise:[34,82,130]}};
 const LIGNES=[['#ff8a2a',['plage','residentiel','centre','route','parc','scolaire','academie']],['#35c8f0',['labo','residentiel','centre']],['#ff5fa8',['plage','centre','parc','academie']]];
 const zoneDe=g=>GARES[g].zone||g,nomGare=g=>txt(GARES[g].nom||'zone_'+g),ouverte=g=>vu(GARES[g].lieu||g);
 // La gare où l'on se trouve, si l'on est tout près d'un arrêt.
 const gareIci=()=>{const h=recit.hero,L=recit.L;let best=null,low=60;for(const g in GARES){if(zoneDe(g)!==L.id)continue;const [x,z]=acte1.BUS[g],d=hypot(x-h.x,z-h.z);if(d<low||!best){low=d;best=g}}return best};

 // ── Images du ciel, déroulées à la demande.
 const imgs={},img=id=>{if(!imgs[id]){const i=imgs[id]=new Image();i.src=cartesVues[id].src}return imgs[id]};
 // Un point du monde sur l'image de son quartier. Le relief ne compte que si le quartier est chargé.
 function surImage(id,x,z){const V=cartesVues[id],Z=hikari.all[id],[x0,z0]=Z.def.bornes,y=Z.H?Z.sol(x,z):0;return [(x-x0)*V.s,((z-z0)*sin(V.inc)-y*cos(V.inc))*V.s+V.haut]}
 function vignette(g,x,y,r,allume){
  const {vise:[a,b,l]}=GARES[g],id=zoneDe(g),V=cartesVues[id],i=img(id),[u,v]=surImage(id,a,b),w=l*V.s;c.save();c.beginPath();c.arc(x,y,r,0,7);c.clip();box(x-r,y-r,r*2,r*2,'#6fa04c');if(i.complete&&i.naturalWidth)c.drawImage(i,max(0,min(V.w-w,u-w/2)),max(0,min(V.h-w,v-w/2)),w,w,x-r,y-r,r*2,r*2);if(!allume)box(x-r,y-r,r*2,r*2,'rgba(16,12,36,.86)');c.restore()}

 // ── La région : la mer en bas, les montagnes en haut, les lignes colorées et leurs gares. on : gare choisie ; choix : celles qu'on peut choisir.
 function region(x,y,w,h,t,on,choix,age){
  const X=g=>x+GARES[g].ou[0]*w,Y=g=>y+GARES[g].ou[1]*h,R=h*.066;c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
  const F=cartesVues.region,I=img('region');if(I.complete&&I.naturalWidth){const k=max(w/F.w,h/F.h);c.drawImage(I,x+(w-F.w*k)/2,y+(h-F.h*k)/2,F.w*k,F.h*k)}else box(x,y,w,h,'#7cb83a');
  // Les lignes : côte à côte quand elles partagent une rue.
  c.lineJoin=c.lineCap='round';LIGNES.forEach(([col,l],n)=>{const pts=l.map(q=>[X(q)+(n-1)*w*.011,Y(q)]);for(const [e,k] of [[w*.021,'rgba(20,14,40,.85)'],[w*.012,col]]){c.strokeStyle=k;c.lineWidth=e;c.beginPath();pts.forEach(([a,b],i)=>{if(!i){c.moveTo(a,b);return}const [A,B]=pts[i-1],m=(b+B)/2;c.bezierCurveTo(A,m,a,m,a,b)});c.stroke()}});
  const vo=navigation.voulu(),but=vo&&(acte1.DEHORS[vo.lieu]?{zone:acte1.DEHORS[vo.lieu].zone,g:/labo|essai/.test(vo.lieu)?'labo':null}:{zone:vo.lieu}),ici=acte1.DEHORS[recit.L.id]?.zone||recit.L.id;
  for(const q in GARES){const a=X(q),b=Y(q),ok=ouverte(q),sel=q===on,peut=!choix||choix.includes(q),r=R*(sel?1.16+.03*sin(t*4):1);
   disk(a,b,r+7,ink);disk(a,b,r+4,sel?OR:ok&&peut?'#fff6e0':'#5a5478');vignette(q,a,b,r,ok);
   const gauche=GARES[q].ou[0]<.5&&!GARES[q].droite,nom=ok?nomGare(q):'···';if(q==='labo')outlined(nom,a,b+r+24,sel?25:21,sel?OR:'#fff6e0','center',w*.26);else outlined(nom,a+(gauche?-1:1)*(r+16),b,sel?30:25,sel?OR:ok?'#fff6e0':'#a89ec8',gauche?'right':'left',w*(gauche?GARES[q].ou[0]:1-GARES[q].ou[0])-r-24);
   if(zoneDe(q)===ici&&q!=='labo'){const u=a+r*.8,v=b+r*.8;disk(u,v,11+2*sin(t*5),ink);disk(u,v,7.5,'#7affff')}
   if(but&&(but.g?q===but.g:q===but.zone))guidage.signe(vo.type==='libre'?'drapeau':vo.type,a-r*.8,b-r*.8,17+1.5*sin(t*3),t);
   if(!choix||peut)zones.push({x:a-r-8,y:b-r-8,w:2*r+16,h:2*r+16,gare:q,cmd:'ok'})}
  c.restore()}
 // La gare voisine dans la direction demandée.
 function vers(de,cmd,parmi){const [x,y]=GARES[de].ou,[dx,dy]={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[cmd];let best=null,low=1e9;for(const g of parmi){if(g===de)continue;const a=GARES[g].ou[0]-x,b=GARES[g].ou[1]-y,f=a*dx+b*dy,s=abs(a*dy-b*dx);if(f<=.02||s>f*(dx?1.2:4))continue;const k=f+s*(dx?1.5:.35);if(k<low){low=k;best=g}}return best||de}

 // ── Les lieux d'un quartier qu'on peut choisir : l'histoire et la quête suivie d'abord, puis tout ce qui a été découvert.
 const GENRE={lieu_foyer:'maison',lieu_labo:'labo',lieu_ecole:'ecole',lieu_cafe:'soin',lieu_superette:'soin'};
 function lieux(id){
  const p=P(),l=[],b=acte1.but(p),h=b&&acte1.cible(p),q=quetes.cible(p);if(h?.zone===id)l.push({lieu:b.lieu,x:b.x,z:b.z,type:'histoire',X:h.x,Z:h.z,nom:txt(acte1.objectif(p))});if(q?.zone===id)l.push({lieu:id,x:q.x,z:q.z,type:'quete',X:q.x,Z:q.z,nom:txt('quete_'+p.suivie)});
  for(const [x,z,k] of acte1.reperes(p,id))l.push({lieu:id,x,z,type:GENRE[k]||'libre',id:k,X:x,Z:z,nom:txt(k)});
  if(Partie.apres(p,'route'))for(const g in GARES)if(zoneDe(g)===id&&ouverte(g)){const [x,z]=acte1.BUS[g];l.push({lieu:id,x,z,type:'bus',id:'legende_bus',X:x,Z:z,nom:txt('legende_bus')})}
  return l}
 const suivi=d=>{const v=navigation.voulu();return !!v&&(d.type==='histoire'||d.type==='quete'?v.type===d.type&&(!d.id||v.id===d.id):v.lieu===d.lieu&&v.x===d.x&&v.z===d.z)};
 // Suivre l'histoire ou une quête, c'est oublier le lieu choisi à la main : il n'y a jamais qu'une destination.
 function suivre(d){const p=P();if(d.type==='histoire'){delete p.suivie;navigation.choisir(null)}else if(d.type==='quete'){p.suivie=d.id||p.suivie;navigation.choisir(null)}else navigation.choisir(d)}
 // Un voyage rapide : endroit déjà connu, aucune étape obligatoire sautée, personne pour retenir le joueur.
 const peutRejoindre=d=>{const z=acte1.DEHORS[d.lieu]?.zone||d.lieu;return acte1.voyage(P())&&vu(z)&&!navigation.ferme({lieu:z})&&!(z===recit.L.id&&hypot(d.X-recit.hero.x,d.Z-recit.hero.z)<25)};
 const actions=d=>[...(suivi(d)?d.type==='histoire'?[]:['nav_oublier']:['nav_suivre']),...(navigation.possible()?['nav_guide']:[]),'nav_courir',...(peutRejoindre(d)?['nav_rejoindre']:[])];
 // Rend vrai si le menu doit se fermer.
 function agir(a,d){
  if(a==='nav_oublier'){if(d.type==='quete')delete P().suivie;navigation.choisir(null);return false}
  suivre(d);if(a==='nav_suivre')return false;if(a==='nav_rejoindre')navigation.rejoindre(d);else navigation.demander(a==='nav_guide'?'guide':'course');return true}
 // Le petit choix qui s'ouvre sur un lieu ; le journal des quêtes s'en sert aussi.
 function choix(d,fermer){let j=0;const l=actions(d);return {d,get l(){return l},nav(cmd){if(cmd==='up'||cmd==='down'){j=wrap(j+(cmd==='up'?-1:1),l.length);sound('menu')}else if(cmd==='ok'){sound('go');const f=agir(l[j],d);if(f)fermer();return 'fini'}else if(cmd==='back'||cmd==='left'){sound('menu');return 'fini'}},hover(z){if(z.action!=null)j=z.action},
  draw(x,y,w){const h=l.length*50+20;menus.cadre(x,y,w,h,'rgba(8,6,20,.97)');l.forEach((s,n)=>{const Y=y+10+n*50,on=n===j;if(on)poly([x+12,Y,x+w+4,Y,x+w-8,Y+46,x,Y+46],FEU);mot(txt(s),x+28,Y+24,25,on?'#1a0f22':'#fdf6e6','left',w-50);zones.push({x,y:Y,w,h:48,action:n,cmd:'ok'})})}}}

 // ── La page « Carte » du menu d'aventure.
 function page(){
  const ici=()=>acte1.DEHORS[recit.L.id]?.zone||recit.L.id,tous=menus.ORDRE;let g=tous.includes(ici())?ici():'residentiel',locale=false,age=0,i=0,sous=null,L=[];
  const entrer=()=>{locale=true;age=0;i=0;L=lieux(g);const k=L.findIndex(suivi);if(k>0)i=k};
  const pan={
   nav(cmd){
    if(sous){if(sous.nav(cmd)==='fini'){sous=null;L=lieux(g);i=min(i,L.length-1)}return true}
    if(!locale){if(['up','down','left','right'].includes(cmd)){const n=vers(g,cmd,tous);if(n!==g){g=n;age=0;sound('menu')}else if(cmd==='left')return false;return true}
     if(cmd==='ok'){if(vu(g)){entrer();sound('go')}return true}return false}
    if(cmd==='up'||cmd==='down'){if(L.length)i=wrap(i+(cmd==='up'?-1:1),L.length);sound('menu')}
    else if(cmd==='ok'){if(L[i]){sous=choix(L[i],()=>pan.fermer());sound('go')}}
    else if(cmd==='back'||cmd==='left'){locale=false;age=0;sound('menu')}
    return true},
   step(){age++},
   hover(z){if(z.action!=null)sous?.hover(z);else if(z.gare&&!locale)g=z.gare;else if(z.repere!=null&&!sous)i=z.repere},
   draw(t,x=566,y=96,w=970,h=690){
    menus.cadre(x,y,w,h,NUIT);if(!locale){region(x+14,y+14,w*.72,h-28,t,g,tous,age);const X=x+w*.755,W=w*.22;let Y=y+64;outlined(vu(g)?txt('zone_'+g):'···',X,Y,30,OR,'left',W);Y+=44;Y+=menus.texte(vu(g)?txt('desc_'+g):txt('inconnue'),X,Y,W,24,PALE)+30;
     const v=navigation.voulu();if(v){box(X,Y-14,W,2,'rgba(255,255,255,.18)');guidage.signe(v.type==='libre'?'drapeau':v.type,X+14,Y+22,14,t);menus.texte(v.type==='histoire'?txt(acte1.objectif(P())):v.type==='quete'?txt('quete_'+v.id):txt(v.id||'nav_libre'),X+42,Y+22,W-44,23)}
     return}
    const V=cartesVues[g],I=img(g),S=min((h-108)/V.h,(w*.66)/V.w),W=V.w*S,H=V.h*S,X=x+30,Y=y+78+(h-108-H)/2,at=(a,b)=>{const [u,v]=surImage(g,a,b);return [X+u*S,Y+v*S]};
    outlined(txt('zone_'+g),X,y+44,40,paper);c.save();c.beginPath();c.roundRect(X,Y,W,H,10);c.clip();box(X,Y,W,H,'#6fa04c');if(I.complete&&I.naturalWidth)c.drawImage(I,X,Y,W,H);c.restore();border(X-2,Y-2,W+4,H+4,11,'#fff4d8',4);
    // Les passages vers les quartiers voisins.
    for(const s of hikari.plans(g).sorties){const [a,b]=at(s.x-s.nx*4,s.z-s.nz*4),k=8;poly(s.nz?[a-k,b-s.nz*k*.6,a+k,b-s.nz*k*.6,a,b+s.nz*k]:[a-s.nx*k*.6,b-k,a-s.nx*k*.6,b+k,a+s.nx*k,b],OR)}
    L.forEach((d,n)=>{const [a,b]=at(d.X,d.Z),on=n===i;if(on){disk(a,b,21+2*sin(t*5),'rgba(255,210,58,.4)');disk(a,b,17,ink)}else disk(a,b,12,'rgba(16,12,32,.8)');guidage.signe(d.type==='libre'?'drapeau':d.type,a,b,on?12:8,t)});
    if(ici()===g){const h_=recit.hero,D=acte1.DEHORS[recit.L.id]||h_,[a,b]=at(D.x,D.z),d=D===h_?h_.dir0??h_.dir:PI/2,q=(r,o)=>[a+r*cos(d+o),b-r*sin(d+o)];poly([...q(19,0),...q(14,2.5),...q(14,-2.5)],ink);poly([...q(13,0),...q(10,2.5),...q(10,-2.5)],'#7affff')}
    const lx=X+W+26,lw=x+w-lx-26,n=12,de=clamp(i-5,0,max(0,L.length-n));L.slice(de,de+n).forEach((d,q)=>{const k=de+q,on=k===i,Yy=y+92+q*47;if(on)poly([lx-6,Yy-21,lx+lw+6,Yy-21,lx+lw-4,Yy+21,lx-16,Yy+21],'rgba(255,106,58,.92)');guidage.signe(d.type==='libre'?'drapeau':d.type,lx+14,Yy,13,t);mot(d.nom,lx+40,Yy,22,on?'#1a0f22':'#fdf6e6','left',lw-62);if(suivi(d))star(lx+lw-8,Yy,9,OR,0);if(!sous)zones.push({x:lx-16,y:Yy-22,w:lw+20,h:44,repere:k,cmd:'ok'})});
    if(!L.length)menus.texte(txt('nav_rien'),lx,y+96,lw,23,PALE);
    if(sous){box(x,y,w,h,'rgba(8,6,20,.45)');sous.draw(lx-60,min(y+90+(i-de)*47,y+h-250),lw+70)}
   },get locale(){return locale},get choisi(){return locale?L[i]:g},get sous(){return sous},fermer(){}};
  return pan}

 // ── Le panneau d'un arrêt : le plan du réseau, en grand. Rend la gare choisie, ou null.
 function panneau(){
  const ici=gareIci(),ok=Object.keys(GARES).filter(g=>ouverte(g)&&g!==ici&&!navigation.ferme({lieu:zoneDe(g)}));let g=ici,age=0;{const v=navigation.voulu(),z=v&&(acte1.DEHORS[v.lieu]?.zone||v.lieu);if(z&&ok.includes(z))g=z}
  const pan={nav(cmd){if(age<8)return;if(['up','down','left','right'].includes(cmd)){const n=vers(g,cmd,Object.keys(GARES).filter(q=>ouverte(q)));if(n!==g){g=n;sound('menu')}}else if(cmd==='ok'){if(ok.includes(g)){sound('go');pan.close(g)}else sound('fizzle')}else if(cmd==='back'||cmd==='pause'){sound('menu');pan.close(null)}},
   step(){age++},hover(z){if(z.gare&&ouverte(z.gare))g=z.gare},
   draw(t){const k=menus.ease(age/14);box(0,0,1600,900,`rgba(8,6,20,${.72*k})`);c.save();c.globalAlpha=k;c.translate(0,30*(1-k));zones=[];
    // Un vrai panneau de quai : bandeau bleu nuit, liseré orange, les trois couleurs des lignes.
    poly([176,46,1424,46,1408,112,160,112],'#1c2450');poly([160,112,1408,112,1406,120,158,120],'#ff8a2a');outlined('HIKARI TRANSIT',206,80,46,'#fff6e0');LIGNES.forEach(([col],n)=>{disk(1240+n*56,79,20,'#fff6e0');disk(1240+n*56,79,15,col)});
    region(160,120,880,690,t,g,[ici,...ok],age);menus.cadre(1046,120,356,690,'rgba(28,36,80,.97)');const X=1080,W=290;vignette(g,1224,276,118,true);c.strokeStyle='#fff6e0';c.lineWidth=7;c.beginPath();c.arc(1224,276,118,0,7);c.stroke();outlined(nomGare(g),1224,440,34,OR,'center',W+20);
    LIGNES.filter(l=>l[1].includes(g)).forEach(([col],n,l)=>{const a=1224+(n-(l.length-1)/2)*46;disk(a,490,17,'#fff6e0');disk(a,490,12,col)});menus.texte(g===ici?txt('nav_ici'):txt(GARES[g].nom?'nav_labo':'desc_'+g),X,548,W,24,PALE);
    c.restore();directions([['Enter','A','menu.confirm'],backHelp],150)}};
  return pan}
 return {GARES,LIGNES,page,panneau,choix,lieux,actions,agir,region,vignette,surImage,img,gareIci,ouverte,zoneDe,suivi,peutRejoindre};
})();
