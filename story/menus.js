'use strict';
// HISTOIRE, LES ÉCRANS À LIRE. Sauvegardes, menu d'aventure et ses cartes, récompenses, boutique, fin de l'acte.
// Un écran est un objet {nav, draw, step, hover} : le récit lui prête la main (recit.ouvrir ou recit.over).
const menus=(()=>{
 const {sin,cos,PI,min,max,abs,floor,ceil,hypot,round}=Math,P=()=>recit.P,txt=(k,o)=>recit.txt(k,o);
 const NUIT='rgba(16,11,30,.9)',OR='#ffd23a',FEU='#ff6a3a',PALE='#cfc4e8';
 const mot=(s,x,y,size=28,col='#fdf6e6',align='left',w=1400)=>{recit.police(size);c.fillStyle=col;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y,w)};
 const texte=(s,x,y,w,size=27,col='#fdf6e6',pas=1.35)=>{const l=recit.lignes([...s],w,size);l.forEach((q,i)=>mot(q,x,y+i*size*pas,size,col));return l.length*size*pas};
 const cadre=(x,y,w,h,col=NUIT)=>poly([x+16,y,x+w+16,y,x+w-16,y+h,x-16,y+h],col);
 const heure=n=>{const m=floor(n/3600);return txt('duree',{h:floor(m/60),m:String(m%60).padStart(2,'0')})};
 // Une liste verticale : la ligne choisie prend la couleur, les zones touchables suivent.
 function liste(rows,i,x,y,w,h=56,o={}){rows.forEach((r,n)=>{const on=n===i,Y=y+n*h;if(on)poly([x+10,Y,x+w+10,Y,x+w-4,Y+h-8,x-4,Y+h-8],o.col||FEU);const [nom,val,off]=Array.isArray(r)?r:[r];mot(nom,x+22,Y+h/2-4,o.size||28,on?'#1a0f22':off?'#7a7090':'#fdf6e6','left',w-(val!=null?150:30));if(val!=null)mot(val,x+w-14,Y+h/2-4,(o.size||28)-3,on?'#1a0f22':PALE,'right',150);zones.push({x:x-6,y:Y-2,w:w+16,h:h-4,ligne:n,cmd:'ok'})})}

 // ── Les trois sauvegardes.
 const sauvegardes=(()=>{
  let i=0,sous=null,age=0,note='',noteAge=0,corps=[];
  const X=n=>150+n*450,lieu=p=>txt(acte1.nomLieu(p.lieu.id));
  function ouvrir(){sous=null;age=0;note='';for(const h of corps)if(h?.rig)world.remove(h.rig.root);corps=Partie.tout().map((p,n)=>p&&new monde.Habitant({look:p.fiche,sac:story.sacDe(p),x:(n-1)*3.06,z:0,dir:-PI/2,geste:'attente'}));const vif=Partie.tout().reduce((a,p,n)=>p&&(a<0||p.le>Partie.tout()[a].le)?n:a,-1);i=max(0,vif)}
  const dire=k=>{note=k;noteAge=0};
  function importer(){const f=document.createElement('input');f.type='file';f.accept='.json,application/json';const n=i;f.onchange=async()=>{const q=f.files[0]&&f.files[0].size<2e6?Partie.importer(await f.files[0].text()):null;if(!q){dire('save_illisible');return}if(!Partie.tout()[n]){Partie.poser(n,q);ouvrir();i=n;dire('save_importee')}};f.click()}
  function exporter(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([Partie.exporter(i)],{type:'application/json'}));a.download='fighting-spark-'+(i+1)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);dire('save_exportee')}
  function copier(){const n=Partie.tout().findIndex(p=>!p);if(n<0){dire('save_plein');return}Partie.poser(n,Partie.tout()[i]);const q=i;ouvrir();i=n;sous=null;dire(q===n?'':'save_copiee')}
  const actions=[['save_continuer',()=>story.commencer(i,Partie.tout()[i])],['save_copier',copier],['save_exporter',exporter],['save_supprimer',()=>{sous={rows:[['save_garder',()=>{sous=null}],['save_effacer',()=>{Partie.poser(i,null);const n=i;ouvrir();i=n;dire('save_effacee')}]],j:0,titre:txt('save_sur',{nom:Partie.tout()[i].nom})}}]];
  function nav(cmd){
   if(age<8)return;
   if(sous){if(cmd==='up'||cmd==='down'){sous.j=wrap(sous.j+(cmd==='up'?-1:1),sous.rows.length);sound('menu')}else if(cmd==='ok'){sound('go');const f=sous.rows[sous.j][1];f()}else if(cmd==='back'){sous=null;sound('menu')}return}
   if(cmd==='left'||cmd==='right'){i=wrap(i+(cmd==='left'?-1:1),3);sound('menu');corps[i]&&(corps[i].debut=age)}
   else if(cmd==='ok'){sound('go');if(Partie.tout()[i])sous={rows:actions,j:0};else story.commencer(i,Partie.neuve())}
   else if(cmd==='info'&&!Partie.tout()[i])importer();
   else if(cmd==='back')go('home',0);
  }
  function step(){age++;noteAge++}
  function draw(t){
   const L=Partie.tout();cine.debut();c=bg;printed();for(let n=0;n<3;n++){const on=n===i,k=settle((age-n*5)/18),y=178+60*(1-k);c.globalAlpha=k;const g=c.createLinearGradient(0,y,0,y+590);g.addColorStop(0,on?'rgba(255,106,58,.95)':'rgba(70,50,120,.7)');g.addColorStop(1,on?'rgba(110,30,90,.92)':'rgba(24,16,48,.85)');c.fillStyle=g;c.beginPath();c.roundRect(X(n),y,400,590,18);c.fill();c.lineWidth=on?6:3;c.strokeStyle=on?'#fff4d8':'rgba(255,255,255,.18)';c.stroke();c.globalAlpha=1}c=ctx;retro.backdrop=true;
   // Le personnage choisi salue, puis prend sa pose ; les autres attendent.
   corps.forEach((h,n)=>{if(!h)return;const a=age-(h.debut||0),p=L[n];h.geste=n!==i?'attente':a<100?'salut':POSES[p.pose];h.humeur=n===i?'content':'calme';h.dir=-PI/2+(n===i?.25*sin(t*.8):0);h.step(null);h.draw(t)});
   cine.vue([0,1.5,10],[0,1.07,0],34);cine.fin('matin');
   outlined(txt('titre'),800,96,86,paper,'center');
   for(let n=0;n<3;n++){const p=L[n],x=X(n),on=n===i;if(!p){star(x+200,400,34,on?OR:'#8a80b0',on?t*.6:0);poly([x+194,372,x+206,372,x+206,394,x+228,394,x+228,406,x+206,406,x+206,428,x+194,428,x+194,406,x+172,406,x+172,394,x+194,394],'#1a1030');for(const [j,s] of txt('save_nouvelle').split('\n').entries())outlined(s,x+200,500+j*44,38,on?paper:'#b8aed8','center',360)}
    else{outlined(p.nom,x+200,222,54,paper,'center',360);mot(txt('act_n',{n:p.acte}),x+200,266,22,'#ffe8b0','center');const y=626;cadre(x+22,y,356,122,'rgba(12,8,24,.82)');mot(txt('niveau',{n:p.niveau})+(p.style!=null?'  ·  '+tr(fighters[p.style].sport):''),x+200,y+28,25,'#fdf6e6','center',330);mot(lieu(p),x+200,y+62,23,PALE,'center',330);mot(heure(p.temps),x+200,y+94,23,PALE,'center',330)}
    zones.push({x,y:178,w:400,h:590,carte:n,cmd:'ok'})}
   if(sous){const x=X(i)+10,h=sous.rows.length*58+(sous.titre?76:24),y=760-h;zones=[];cadre(x+6,y,370,h,'rgba(10,7,22,.95)');if(sous.titre)texte(sous.titre,x+34,y+34,320,25,OR);liste(sous.rows.map(r=>txt(r[0])),sous.j,x+20,y+(sous.titre?76:14),336,58)}
   if(note&&noteAge<200){c.globalAlpha=min(1,(200-noteAge)/30);mot(txt(note),800,812,27,OR,'center');c.globalAlpha=1}
   directions([['Enter','A','menu.confirm'],...(!L[i]&&!sous?[['J','X','story.save_importer']]:[]),backHelp],150);
  }
  return {ouvrir,nav,step,draw,hover(z){if(z.carte!=null&&!sous&&z.carte!==i){i=z.carte;corps[i]&&(corps[i].debut=age)}if(z.ligne!=null&&sous)sous.j=z.ligne}};
 })();
 // Poses de victoire : la première est à tout le monde, les autres se gagnent.
 const POSES=['joie','poings','hanches','danse','jongle','etire'];

 // Les quartiers, du nord au sud. Les cartes elles-mêmes sont dans carte.js.
 const ORDRE=['academie','scolaire','parc','route','centre','residentiel','plage'];

 // ── Menu d'aventure. Ce qui sert tout le temps est en grand et en haut : où aller, quoi faire, ses pin's. Le reste tient en petit dessous.
 const GRANDES=['carte','objectifs','pins'],PAGES=[...GRANDES,'inventaire','profil','techniques','disciplines','relations','personnalisation','sauvegarde','options'],SAC={inventaire:0,personnalisation:2,pins:3};
 // Un dessin par page, dans un carré de 40 centré sur zéro. q : sa couleur, f : celle du fond.
 const DESSINS={
  carte:(q,f)=>{poly([-19,-12,-7,-17,-7,12,-19,17],q);poly([-5,-17,6,-12,6,17,-5,12],q);poly([8,-12,19,-17,19,12,8,17],q);star(1,-1,5,f)},
  objectifs:q=>{box(-14,-18,5,37,q,2);poly([-7,-17,18,-9,-7,2],q)},
  pins:(q,f)=>sac.GLYPHES.pins(q,f),
  inventaire:(q,f)=>{c.strokeStyle=q;c.lineWidth=4;c.beginPath();c.arc(0,-12,6,PI,0);c.stroke();box(-15,-12,30,31,q,8);box(-9,3,18,10,f,3)},
  profil:q=>{disk(0,-8,9,q);c.fillStyle=q;c.beginPath();c.arc(0,20,17,PI,0);c.fill()},
  techniques:q=>sac.GLYPHES.boosts(q),
  disciplines:(q,f)=>{disk(0,0,18,q);c.strokeStyle=f;c.lineWidth=3;c.beginPath();c.moveTo(-18,0);c.lineTo(18,0);c.moveTo(0,-18);c.lineTo(0,18);c.stroke();for(const s of [-1,1]){c.beginPath();c.arc(s*24,0,15,0,7);c.save();c.clip();c.beginPath();c.arc(s*24,0,14,0,7);c.stroke();c.restore()}},
  relations:q=>sac.GLYPHES.soins(q),
  personnalisation:q=>sac.GLYPHES.tenues(q),
  sauvegarde:(q,f)=>{poly([-17,-17,11,-17,17,-11,17,17,-17,17],q);box(-9,-17,16,11,f);box(-10,2,20,15,f);box(-6,6,12,3,q)},
  options:(q,f)=>{for(const [y,x] of [[-11,7],[1,-7],[13,4]]){box(-18,y-2,36,4,q,2);disk(x,y,6,q);disk(x,y,2.5,f)}}
 };
 // Où est chaque case : [gauche, haut, largeur, hauteur]. Trois grandes, puis deux colonnes.
 const case_=n=>n<3?[62,84+n*118,440,106]:[62+(n-3)%2*224,452+floor((n-3)/2)*78,216,68];
 function aventure(page='carte',entre=false){
  let i=PAGES.indexOf(page),dans=entre,j=0,age=0,fait=0;const map=cartes.page(),dir=recit.hero.dir;let sous=null;recit.hero.dir0=dir;
  // Le personnage se tourne vers nous, entre les cases et la page.
  {const h=recit.hero,w=monde.eye.yaw,a=w-PI/2,R=[cos(w),-sin(w)],y=h.y+1.02;h.dir=a;h.moved=0;h.elan=0;h.allure=null;recit.cut([h.x+sin(w)*4+R[0]*.42,y+.35,h.z+cos(w)*4-sin(w)*.42],[h.x+R[0]*.42,y,h.z-sin(w)*.42],34)}
  const fermer=()=>{recit.over=null;recit.rendre();recit.hero.dir=dir;recit.hero.geste='attente';recit.hero.humeur='calme';sound('menu')};
  map.fermer=()=>fermer();
  const vers=n=>{i=n;j=0;age=0;sound('menu')};
  // Haut, bas : une rangée. Gauche, droite : la case voisine ; à droite de la dernière, on entre dans la page.
  const bouge=cmd=>{const N=PAGES.length,petit=i>2,col=petit?(i-3)%2:0;
   if(cmd==='down')vers(i<2?i+1:i===2?3:i+2<N?i+2:0);else if(cmd==='up')vers(i===0?N-2:i<3?i-1:i<5?2:i-2);
   else if(cmd==='left'){if(col)vers(i-1)}else if(petit&&!col&&i+1<N)vers(i+1);else return false;return true};
  const lignes=()=>{const p=P();switch(PAGES[i]){
   case 'profil':return p.points?Partie.STATS:[];
   case 'objectifs':return quetes.journal(p);
   case 'techniques':return p.style==null?[]:[...Partie.GESTES,'tech_fiches'];
   case 'sauvegarde':return ['save_maintenant','save_quitter'];
   default:return []}};
  const entrer=ok=>{const id=PAGES[i];
   if(id==='carte'||lignes().length){dans=true;j=0;sound('go')}
   else if(!ok)return;
   else if(id==='options'){pausedOption=false;optionPage='';go('options')}
   else if(id in SAC){if(id==='pins'&&!P().drapeaux.sac_recu)return;fermer();sac.menu(SAC[id],()=>aventure(id))}};
  const pan={
   get etat(){return {page:PAGES[i],dans}},
   nav(cmd){
    const id=PAGES[i];
    if(sous&&cmd!=='pause'){if(sous.nav(cmd)==='fini')sous=null;return}
    if(cmd==='pause'||cmd==='back'&&!dans||cmd==='reset'&&id==='carte'){fermer();return}
    if(id==='carte'&&dans){if(!map.nav(cmd)&&cmd==='back'){dans=false;sound('menu')}return}
    if(!dans){if(cmd==='ok')entrer(true);else if(['up','down','left','right'].includes(cmd)&&!bouge(cmd)&&cmd==='right')entrer(false);return}
    const l=lignes();if(cmd==='up'||cmd==='down'){j=wrap(j+(cmd==='up'?-1:1),l.length);sound('menu')}else if(cmd==='back'||cmd==='left'){dans=false;sound('menu')}
    else if(cmd==='ok'){
     if(id==='profil'){if(Partie.placer(P(),l[j])){sound('upgrade');fait=age;recit.hero.geste='joie';recit.hero.humeur='content';story.garder();if(!P().points)dans=false}}
     else if(id==='objectifs'){const p=P(),q=l[j];if(q.etat==='faite')return;const o=quetes.lieu(p,q.id);sound('go');if(!o){if(p.suivie===q.id)delete p.suivie;else p.suivie=q.id;delete p.nav;story.garder()}else sous=cartes.choix({lieu:o.zone,x:o.x,z:o.z,X:o.x,Z:o.z,type:'quete',id:q.id},fermer)}
     // Une direction, un geste : le sien, ou l'un de ceux qu'un coach lui a appris pour cette direction.
     else if(id==='techniques'){const p=P();if(j===5){ids[0]=p.style;openTechniques(-1);ficheId=p.style}else{const s=connus(p,j),q=s[(s.indexOf(p.speciaux[j]??p.style)+1)%s.length];sound(s.length>1?'go':'menu');p.speciaux[j]=q;story.garder()}}
     else if(id==='sauvegarde'){if(j){fermer();story.versSauvegardes()}else{recit.garder();fait=age;note=story.garder()?'save_ok':'save_refus';sound('upgrade')}}}
   },
   step(){age++;map.step();const h=recit.hero;h.step(recit.L);const id=PAGES[i];if(id==='carte'&&age>30)guidage.apprendre('carte')},
   hover(z){if(sous){sous.hover(z);return}if(z.page!=null&&(!dans||z.page!==i)){dans=false;if(z.page!==i)vers(z.page)}else if(z.gare!=null||z.repere!=null||z.action!=null)map.hover(z);else if(z.ligne!=null&&!(!dans&&PAGES[i]==='carte')){dans=true;j=z.ligne}},
   draw(t){
    const id=PAGES[i],p=P(),x=770,y=96,w=740,h=690,k=settle(age/12);
    const g=c.createLinearGradient(0,0,640,0);g.addColorStop(0,'rgba(10,6,24,.94)');g.addColorStop(.7,'rgba(10,6,24,.72)');g.addColorStop(1,'rgba(10,6,24,0)');box(0,0,640,900,g);
    const cours=quetes.journal(p).filter(q=>q.etat==='cours').length,SOUS={carte:()=>txt(acte1.nomLieu(recit.L.id)),objectifs:()=>txt('menu_quetes',{n:cours}),pins:()=>txt('menu_pins',{n:p.epingles.filter(Boolean).length,m:Regles.emplacements(p.niveau)})};
    // Une étoile sur la case où quelque chose attend : un point à placer, un pin's à accrocher.
    const attend={profil:p.points>0,pins:p.epingles.slice(0,Regles.emplacements(p.niveau)).includes(null)&&Object.keys(p.pins).some(q=>!p.epingles.includes(q))};
    PAGES.forEach((s,n)=>{const [X,Y,l,H]=case_(n),on=n===i,gros=n<3,fond=on?dans?'#8a4a6a':FEU:gros?'rgba(48,34,86,.92)':'rgba(34,24,62,.9)',col=on?'#fff':'#e9dcf4';poly([X+12,Y,X+l+12,Y,X+l-12,Y+H,X-12,Y+H],fond);if(gros&&!on)poly([X+12,Y,X+20,Y,X-4,Y+H,X-12,Y+H],FEU);
     c.save();c.translate(X+(gros?60:32),Y+H/2);c.scale(gros?1.5:.82,gros?1.5:.82);DESSINS[s](col,on?dans?'#8a4a6a':FEU:'#2a1e4c');c.restore();
     if(gros){logoText(txt('page_'+s).toUpperCase(),X+116,Y+39,44,on?1:0);mot(SOUS[s](),X+112,Y+78,23,on?'#fff1e4':PALE,'left',l-130)}else outlined(txt('page_'+s),X+60,Y+H/2+1,27,col,'left',l-74);
     if(attend[s])star(X+l-8,Y+12,11+2*sin(t*5),OR,t);zones.push({x:X-10,y:Y,w:l+16,h:H,page:n,cmd:'ok'})});
    c.save();c.globalAlpha=k;c.translate(40*(1-k),0);
    if(id==='carte')map.draw(t);
    else if(!['options','personnalisation','inventaire'].includes(id)){cadre(x,y,w,h);
     if(id==='pins')mesPins(p,x,y,w,h);
     else if(id==='profil'){outlined(p.nom,x+40,y+54,58,paper,'left',420);mot(txt('niveau',{n:p.niveau}),x+w-50,y+42,32,OR,'right');mot(heure(p.temps),x+w-50,y+80,23,PALE,'right');mot((p.style!=null?tr(fighters[p.style].sport)+'  ·  ':'')+txt('ans',{n:p.fiche.age}),x+44,y+104,26,PALE);
      jauge(x+44,y+134,w-94,p.niveau>=Partie.TOP?1:p.xp/Partie.xpPour(p.niveau));progres.stats(p,x+44,y+166,dans?j:-1,w-94,58);progres.plaque(p,x+24,y+h-122,p.pv,p.pv,Regles.pvMax(p),t);if(p.points)mot(txt('points',{n:p.points}),x+w-44,y+h-62,26,OR,'right',250)}
     else if(id==='objectifs'){journal(p,x,y,w,h,dans?j:-1,t);if(sous){zones=[];box(x-16,y,w+32,h,'rgba(8,6,20,.45)');sous.draw(x+w-400,y+230,360)}}
     else if(id==='disciplines')fighters.slice(0,11).forEach((f,n)=>{const Y=y+52+n*60,m=Partie.palier(p,n),on=n===p.style;if(on)poly([x+24,Y-29,x+w-20,Y-29,x+w-28,Y+29,x+16,Y+29],'rgba(255,255,255,.1)');star(x+60,Y,15,cine.nues[n],on?t*.6:0);mot(tr(f.sport),x+98,Y,30,on?'#fff':'#c8bedc','left',284);for(let q=0;q<3;q++)star(x+w-150+q*44,Y,12,q<m?OR:'#3a3456');if(m<3){box(x+400,Y-4,150,8,'rgba(255,255,255,.14)',4);const a=Partie.PALIERS[m],b=Partie.PALIERS[m+1];box(x+400,Y-4,150*min(1,((p.maitrise[n]||0)-a)/(b-a)),8,cine.nues[n],4)}});
     else if(id==='techniques'){if(p.style==null)texte(txt('pas_encore'),x+44,y+70,w-100,28,PALE);else techniques(p,x,y,w,h,dans?j:-1,t)}
     else if(id==='relations'){const l=acte1.liens(p);if(!l.length)texte(txt('pas_encore'),x+44,y+70,w-100,28,PALE);l.slice(0,11).forEach((q,n)=>{const Y=y+52+n*58,v=p.relations[q]||0;disk(x+62,Y,17,distribution.gens[q].coul);mot(txt('nom_'+q)[0],x+62,Y+1,21,ink,'center');mot(txt('nom_'+q),x+98,Y,28);for(let s=0;s<5;s++)coeur(x+w-230+s*40,Y,v>=(s+1)*12?'#ff6a8a':'rgba(255,255,255,.16)')})}
     else if(id==='sauvegarde'){outlined(p.nom,x+40,y+60,50,paper);mot(txt('niveau',{n:p.niveau})+'  ·  '+heure(p.temps),x+44,y+112,26,PALE);mot(txt(acte1.nomLieu(p.lieu.id)),x+44,y+150,26,PALE);liste(lignes().map(s=>txt(s)),dans?j:-1,x+44,y+220,w-110,64);if(fait&&age-fait<160&&!j){c.globalAlpha=min(k,(160-age+fait)/30);star(x+66,y+400,13,OR,t);mot(txt(note),x+94,y+400,27,OR)}}
    }
    c.restore();const agir=dans?id==='carte'||lignes().length:id==='carte'||id==='options'||id in SAC&&(id!=='pins'||p.drapeaux.sac_recu)||lignes().length;directions([...(agir?[['Enter','A','menu.confirm']]:[]),backHelp],84);
   }};
  let note='save_ok';recit.over=pan;sound('go');return pan;
 }
 // Les disciplines connues pour un geste (0 à 3 les spéciaux, 4 l'Ultime) : la sienne d'abord.
 const connus=(p,n)=>[p.style,...Array(11).keys()].filter((i,k)=>(!k||i!==p.style)&&Partie.sait(p,i,n));
 function techniques(p,x,y,w,h,j,t){
  Partie.GESTES.forEach((s,n)=>{const q=p.speciaux[n]??p.style,Y=y+66+n*106,l=connus(p,n),on=n===j;poly([x+36,Y-42,x+w-36,Y-42,x+w-46,Y+50,x+26,Y+50],on?'rgba(255,255,255,.17)':'rgba(255,255,255,.07)');
   if(n<4)fleche(x+88,Y+4,n);else star(x+88,Y+4,24,OR,t);mot(tr(books[q][s].name),x+148,Y-12,31,'#fff','left',w-200);mot(tr(fighters[q].sport),x+148,Y+26,22,PALE,'left',250);
   // Une étoile par discipline connue pour ce geste ; la grande est en place.
   l.forEach((i,k)=>star(x+w-76-(l.length-1-k)*28,Y+26,i===q?16:8,cine.nues[i],i===q?t*.4:0));zones.push({x:x+20,y:Y-44,w:w-40,h:96,ligne:n,cmd:'ok'})});
  const Y=y+66+530,on=j===5;poly([x+36,Y-34,x+w-36,Y-34,x+w-44,Y+34,x+28,Y+34],on?FEU:'rgba(255,255,255,.07)');mot(txt('tech_fiches'),x+68,Y,27,'#fff','left',w-130);zones.push({x:x+20,y:Y-34,w:w-40,h:68,ligne:5,cmd:'ok'});
 }
 // Ses pin's : à quoi ils servent, puis un emplacement par ligne, avec ce qu'il fait.
 function mesPins(p,x,y,w,h){
  const n=Regles.emplacements(p.niveau);let Y=y+46;Y+=texte(txt('pins_aide'),x+44,Y,w-90,25,'#fdf6e6')+16;const H=(y+h-14-Y)/Regles.SEUILS.length;
  Regles.SEUILS.forEach((s,i)=>{const q=p.epingles[i],V=Y+i*H,m=V+H/2-4,ouvert=i<n;poly([x+34,V,x+w-20,V,x+w-28,V+H-8,x+26,V+H-8],ouvert?'rgba(255,255,255,.09)':'rgba(255,255,255,.03)');
   if(q){sac.dessine(q,x+82,m,H-14);mot(txt('pin_'+q),x+136,m-18,26,OR,'left',w-170);const l=recit.lignes([...txt('pin_effet_'+q)],w-176,20);l.slice(0,2).forEach((r,v)=>mot(r,x+136,m+(l.length>1?7:12)+v*23,20,PALE))}
   else if(ouvert){c.save();c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=3;c.setLineDash([7,6]);c.beginPath();c.arc(x+82,m,24,0,7);c.stroke();c.restore();mot(txt('pins_libre'),x+136,m,25,'#fdf6e6','left',w-170)}
   else{box(x+70,m-3,24,18,'#7a7090',3);c.strokeStyle='#7a7090';c.lineWidth=4;c.beginPath();c.arc(x+82,m-4,8,PI,0);c.stroke();mot(txt('niveau',{n:s}),x+136,m,25,'#8f86a8')}});
 }
 // Le journal : l'histoire en haut, les quêtes au milieu, et sous le curseur ce qu'il faut savoir de l'une d'elles.
 const SUIVI='#5ad0ff';
 function journal(p,x,y,w,h,j,t){
  const l=quetes.journal(p),n=8,de=clamp((j<0?0:j)-3,0,max(0,l.length-n)),q=l[j];star(x+56,y+52,14,FEU,t);texte(txt(acte1.objectif(p)),x+88,y+52,w-130,28,OR);
  l.slice(de,de+n).forEach((s,i)=>{const k=de+i,Y=y+146+i*39,on=k===j;if(on)poly([x+30,Y-18,x+w-24,Y-18,x+w-30,Y+18,x+24,Y+18],'rgba(255,255,255,.13)');
   if(s.etat==='faite')star(x+58,Y,10,'#8ae08a');else{c.strokeStyle=s.id===p.suivie?SUIVI:PALE;c.lineWidth=3;c.beginPath();c.arc(x+58,Y,8,0,7);c.stroke();if(s.etat==='cours')disk(x+58,Y,3.5,c.strokeStyle)}
   mot(txt('quete_'+s.id),x+84,Y,24,s.etat==='faite'?'#9a92b8':s.etat==='connue'?PALE:'#fdf6e6','left',w-190);if(s.id===p.suivie)star(x+w-52,Y,11,SUIVI,t);zones.push({x:x+20,y:Y-19,w:w-40,h:38,ligne:k,cmd:'ok'})});
  if(de)poly([x+w/2-12,y+122,x+w/2+12,y+122,x+w/2,y+112],PALE);if(de+n<l.length)poly([x+w/2-12,y+446,x+w/2+12,y+446,x+w/2,y+456],PALE);
  if(!q)return;box(x+30,y+h-222,w-60,2,'rgba(255,255,255,.18)');const Y=y+h-190,ou=quetes.lieu(p,q.id),A=quetes.ANCIENNES[q.id],qui=quetes.QUETES[q.id]?.qui||A?.[5]||(typeof A?.[3]==='string'?A[3]:null),nom=qui&&(paroles.noms.has(qui)||distribution.gens[qui])?txt('nom_'+qui):'',zone=ou?.zone||A?.[2]||(q.id==='observer'?'academie':null);
  mot([nom,zone&&txt('zone_'+zone)].filter(Boolean).join('  ·  '),x+44,Y,23,SUIVI,'left',w-90);const fait=q.etat==='faite',cle='q_'+q.id+'_'+(A||q.id==='observer'?1:quetes.pas(p,q.id));
  if(!fait)texte(q.etat==='connue'?txt('journal_connue',{qui:nom}):txt(cle),x+44,Y+40,w-90,25,'#fdf6e6');
  // Ce qu'on y gagne : connu une fois reçu, ou quand quelqu'un l'a promis.
  const g=quetes.gain(q.id),quoi=g&&[...(g.pin?[txt('pin_'+g.pin)]:[]),...(g.sac||[]).map(o=>txt('item_'+o)),...(g.garde?[txt('teinte_champion')]:[]),...(g.souvenir?[txt('journal_souvenir')]:[]),...(g.jetons?[txt('jetons',{n:g.jetons})]:[])].join(', ');if(quoi&&(fait||quetes.QUETES[q.id].promis))texte(txt(fait?'journal_gain':'journal_promis',{quoi}),x+44,Y+(fait?44:112),w-90,23,OR);
  if(!fait)mot(txt(p.suivie===q.id?'journal_lacher':'journal_suivre'),x+w-44,Y+148,24,OR,'right');
 }
 const coeur=(x,y,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(x,y+12);c.bezierCurveTo(x-20,y-4,x-10,y-17,x,y-7);c.bezierCurveTo(x+10,y-17,x+20,y-4,x,y+12);c.fill()};
 const fleche=(x,y,n)=>{disk(x,y,31,ink);disk(x,y,27,'#7a4ae0');if(!n)star(x,y,13,'#fff');else{const a=[0,0,-PI/2,PI/2][n];c.save();c.translate(x,y);c.rotate(a);poly([-13,-5,2,-5,2,-13,16,0,2,13,2,5,-13,5],'#fff');c.restore()}};
 const jauge=(x,y,w,k,col=OR)=>{box(x-3,y-3,w+6,20,ink,10);box(x,y,w,14,'rgba(255,255,255,.14)',7);if(k>0)box(x,y,max(14,w*k),14,col,7)};

 // ── Boutique : le personnage essaie devant nous, un jeton par pièce au moins. Un rayon par sorte : [prix de chaque pièce].
 const VITRINE={haut:{6:4,7:3,8:5,9:6,10:6},sac:{1:3,2:3,3:3,4:3,5:3,6:3,7:3,8:3,9:3},accessoire:{5:3,7:3,8:3},palette:{8:2,9:2,10:3,11:4}},RAYON=Object.entries(VITRINE).flatMap(([k,l])=>Object.entries(l).map(([v,prix])=>[k,+v,prix]));
 const cleHabit=(k,v)=>k+'_'+v,GAGNES={haut:[11,12],accessoire:[9,10],palette:[12,13,14,15,16,17,18,21]},possede=(k,v)=>!RAYON.some(r=>r[0]===k&&r[1]===v)&&!GAGNES[k]?.includes(v)||!!P().garde[cleHabit(k,v)];
 function boutique(){
  const p=P(),h=recit.hero,W=6,rangs=Object.keys(VITRINE).flatMap(k=>{const l=RAYON.filter(r=>r[0]===k);return Array.from({length:ceil(l.length/W)},(_,n)=>l.slice(n*W,n*W+W))});let i=0,j=0,age=0;
  const essai=()=>{const [k,v]=rangs[i][j];h.look={...p.fiche,[k]:v};h.sac=story.sacDe({...p,fiche:h.look});h.dir=k==='sac'?PI/2-.5:-PI/2;if(h.rig){world.remove(h.rig.root);h.rig=null}h.net=true},vise=(a,b)=>{i=a;j=min(b,rangs[a].length-1);essai()};essai();
  const pan={get etat(){return {choix:rangs[i][j]}},
   nav(cmd){
    if(cmd==='up'||cmd==='down'){vise(wrap(i+(cmd==='up'?-1:1),rangs.length),j);sound('menu')}
    else if(cmd==='left'||cmd==='right'){vise(i,wrap(j+(cmd==='left'?-1:1),rangs[i].length));sound('menu')}
    else if(cmd==='back'){story.habiller();pan.close(0)}
    else if(cmd==='ok'){const [k,v,prix]=rangs[i][j],n=p.objets.jetons||0;if(p.garde[cleHabit(k,v)]){p.fiche[k]=v;sound('go');h.geste='joie'}else if(n>=prix){if(n>prix)p.objets.jetons=n-prix;else delete p.objets.jetons;p.garde[cleHabit(k,v)]=true;p.fiche[k]=v;sound('upgrade');h.geste='joie';h.humeur='content'}else{sound('fizzle');h.geste='hausse'}}},
   step(){age++;if(age%200===0)h.geste='attente'},
   hover(z){if(z.piece&&(z.piece[0]!==i||z.piece[1]!==j))vise(...z.piece)},
   draw(t){
    const x=850,w=670,n=p.objets.jetons||0;let y=128;cadre(x,42,w,772);outlined(txt('boutique'),x+30,88,44,paper);star(x+w-128,86,17,OR);mot('×'+n,x+w-100,88,32,OR);
    rangs.forEach((l,a)=>{const k=l[0][0],vu=rangs[i][j];
     if(rangs[a-1]?.[0][0]!==k){mot(txt('champ_'+k),x+30,y+14,25,vu[0]===k?OR:PALE);if(vu[0]===k)mot(nomHabit(k,vu[1]),x+w-30,y+14,25,'#fdf6e6','right',400);y+=32}
     l.forEach(([,v,prix],b)=>{const X=x+30+b*103,on=a===i&&b===j,eu=p.garde[cleHabit(k,v)],porte=eu&&p.fiche[k]===v;box(X,y,96,100,on?FEU:'rgba(255,255,255,.1)',10);
      if(k==='palette')wardrobe.PALETTES[v].forEach((r,z)=>box(X+12+z*18,y+12,18,50,r));else{const im=creation.photo(p.fiche,k,v);if(im){c.save();c.beginPath();c.rect(X,y+3,96,97);c.clip();c.drawImage(im,X-4,y-2,104,104);c.restore()}else disk(X+48,y+40,5,'rgba(255,255,255,.4)')}
      if(porte)star(X+80,y+82,12,OR);else if(eu){c.strokeStyle=OR;c.lineWidth=5;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(X+70,y+82);c.lineTo(X+78,y+90);c.lineTo(X+90,y+74);c.stroke()}else{const cher=n<prix;box(X+50,y+70,46,28,cher?'rgba(20,12,36,.72)':ink,9);star(X+64,y+84,9,cher?'#8a80a4':OR);mot(prix,X+76,y+85,23,cher?'#a89ec0':'#fdf6e6')}
      zones.push({x:X-3,y,w:102,h:104,piece:[a,b],cmd:'ok'})});y+=108});
    directions([['Enter','A',p.garde[cleHabit(...rangs[i][j])]?'story.porter':'story.acheter'],backHelp],84)}};
  return pan;
 }
 const nomHabit=(k,v)=>k==='sac'?txt('sac_c'+v):k==='palette'?v===17?txt('teinte_champion'):v===18?txt('teinte_venus'):v===21?txt('teinte_alessia'):txt('teinte',{n:v+1}):txt(k==='haut'?'haut_'+wardrobe.TOPS[v]:k==='bas'?'bas_'+wardrobe.LOWS[v]:k==='chaussures'?'chauss_'+wardrobe.SHOES[v]:'acc_'+wardrobe.EXTRAS[v]);

 // ── Concours de jongle : vingt touches sans que le ballon tombe. Même ballon, mêmes règles que l'écran de chargement.
 function jongle(but=15){
  let s=newJuggle('foot',()=>.5),essais=3,age=0,fin=0,pied=0;
  return {nav(cmd){if(cmd==='ok'&&!fin){juggle(s);pied=10}else if(cmd==='back'&&!fin)this.close(s.best)},
   step(){age++;if(pied)pied--;stepJuggle(s);let tombe=false;for(const e of s.events){if(e.type==='touch')sound('juggle',0,e.power,'foot');if(e.type==='fall')tombe=true}s.events.length=0;recit.hero.geste=pied?'jongle':'attente';if(!fin&&(s.count>=but)){fin=1;sound('ready')}else if(!fin&&tombe){if(!--essais)fin=1;sound('juggle',0,1,'rate')}if(fin&&++fin>70)this.close(max(s.best,s.count))},
   draw(t){const X=800+s.x*90,Y=700-s.y*106;box(0,0,1600,900,'rgba(8,5,20,.35)');c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(X,716,46-4*s.y,9,0,0,7);c.fill();c.save();c.translate(X,Y-s.r*90);c.rotate(s.angle);disk(0,0,s.r*106+5,ink);disk(0,0,s.r*106,'#fff');for(let i=0;i<5;i++){const a=i*TAU5;disk(s.r*66*cos(a),s.r*66*sin(a),s.r*24,'#26304a')}disk(0,0,s.r*28,'#26304a');c.restore();outlined(String(s.count),800,170,150*(1+.02*pied),s.count>=but?OR:paper,'center');for(let i=0;i<3;i++)disk(750+i*50,270,11,i<essais?FEU:'rgba(255,255,255,.2)');directions([['Enter','A','story.jongler'],backHelp],150);zones.push({x:0,y:0,w:1600,h:820,cmd:'ok'})}};
 }
 const TAU5=PI*2/5;

 // ── Fin de l'acte : le silence, l'étincelle, le logo, puis trois chemins.
 function fin(){
  let i=0,age=0,films=null;const rows=['fin_continuer','fin_revoir','fin_menu'],pan={
   nav(cmd){if(age<330){if(cmd==='ok'&&age>60)age=330;return}const l=films||rows;if(cmd==='up'||cmd==='down'){i=wrap(i+(cmd==='up'?-1:1),l.length);sound('menu')}else if(cmd==='back'&&films){films=null;i=1}else if(cmd==='ok'){sound('go');if(films)pan.close(['revoir',films[i]]);else if(i===1){films=acte1.films(P());i=0}else pan.close([i?'menu':'continuer'])}},
   step(){age++;if(age===110)sound('hist',0,.8,'spark')},hover(z){if(z.ligne!=null&&age>=330)i=z.ligne},
   draw(t){
    box(0,0,1600,900,'#000');const a=clamp((age-100)/40,0,1),L=ease((age-170)/70);if(a>0&&L<1)ember(800,330,220*a*(1+3*L),1-L*.6);if(a>0&&L<1)star(800,330,(8+20*a)*(1+L*3),'#fff',t);
    if(L>0){c.globalAlpha=L;const g=c.createRadialGradient(800,300,20,800,300,760);g.addColorStop(0,'rgba(80,30,120,.6)');g.addColorStop(1,'rgba(0,0,0,0)');box(0,0,1600,900,g);drawLogo(800,300,.62);c.globalAlpha=1}
    const m=ease((age-250)/40);if(m>0){c.globalAlpha=m;outlined(txt('fin_titre'),800,560,54,OR,'center');mot(txt('fin_merci'),800,614,28,'#fdf6e6','center');mot(txt('fin_suite'),800,652,28,PALE,'center');c.globalAlpha=1}
    if(age>300){c.globalAlpha=ease((age-300)/30);if(films){box(480,60,640,760,'rgba(10,7,22,.96)',18);liste(films.map(q=>txt('film_'+q)),i,520,100,560,70)}else liste(rows.map(r=>txt(r)),i,600,700,400,56);c.globalAlpha=1}
   }};return pan;
 }
 const ease=k=>{k=clamp(k,0,1);return k*k*(3-2*k)};
 return {sauvegardes,aventure,boutique,jongle,fin,liste,cadre,mot,texte,jauge,possede,nomHabit,cleHabit,RAYON,GAGNES,POSES,PAGES,ORDRE,ease,heure};
})();
