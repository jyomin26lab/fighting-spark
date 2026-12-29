'use strict';
// HISTOIRE, LES PERSONNAGES PEINTS : ce qu'ont en commun ceux qu'Alexandre a dessinés (story/modeles/). Le squelette, les gestes et les humeurs restent ceux des habitants ; les pièces, la matière et le visage changent.
// Une fiche qui porte modele:'kanda' prend son corps dans modeles.kanda, construit ici par peint.modele. Les outils de peinture sont ceux de Naël (window.peinture).
const modeles={};
const peint=(()=>{
 const T=THREE,{sin,cos,PI,abs,max,min}=Math,TAU=PI*2,V=(...a)=>new T.Vector3(...a),mix=(a,b,k)=>a+(b-a)*k,sat=x=>max(0,min(1,x));
 const {atelier,matiere,trait,uni}=window.peinture;

 // ── Couleurs. Une teinte devient quatre tons : ombre, moyen, clair, éclat.
 const vers=(c,o,k,l=1)=>new T.Color(c).multiplyScalar(l).lerp(new T.Color(o),k).getHex();
 // L'ombre d'un tissu clair vire au lavande, celle d'un tissu foncé garde sa teinte.
 const tissu=c=>{const l=new T.Color(c).getHSL({},T.SRGBColorSpace).l;return [vers(c,l>.7?0x9a86d8:0x4a4a9c,l>.7?.34:.25,l>.7?.7:.6),vers(c,l>.7?0xc9a4d8:0x5a5cb0,.16,l>.7?.9:.84),c,vers(c,0xfff2e0,l>.7?.35:.07)]},chair=c=>[vers(c,0xa03a4a,.3,.62),vers(c,0xc8483a,.18,.84),c,vers(c,0xffd9a8,.28)],poil=c=>[vers(c,0x2c1a4a,.35,.55),vers(c,0x3a2050,.15,.82),c,vers(c,0xff9a5a,.2)];

 // ── Le crâne : huit demi-profils [hauteur, sept points [x, z] du devant vers l'arrière], du menton au sommet. Le regard se découpe à partir du quatrième, la bouche au-dessous.
 const boucle=([y,h])=>[...h.map(([x,z])=>[x,y,z]),...h.slice(1,-1).reverse().map(([x,z])=>[-x,y,z])];
 const xy=p=>[p[0],p[1]],face=(i,j)=>i<3||i>8?'face':'';
 const deuxCotes=(A,pal)=>(l,p,o)=>{for(const s of [-1,1])A.decouper('face',l.map(f=>f.map(([x,y])=>[s*x,y])),pal[p],o)};

 // Regards : [ouverture, sévérité (le haut de l'œil et le sourcil plongent vers le nez, négative : ils remontent), hauteur des sourcils, décalage de l'iris x, y].
 const REGARDS={calme:[.92,.32,0],decide:[.84,.66,-.007],colere:[.74,1.05,-.014],surprise:[1.22,-.35,.032,0,0,.8],triste:[.8,-.85,.012],inquiet:[1,-.7,.016],doux:[.88,-.02,.007],malin:[.72,.45,.006],plisse:[.5,.35,-.009],cote:[.92,.2,.002,.024],bas:[.62,-.05,0,0,-.016],
  joie:['arc',-.1,.016],rire:['arc',-.2,.024],ferme:['trait',.1,-.004]};
 // Le haut du visage : le regard y est découpé dans les facettes, rien n'est posé dessus.
 // S : le crâne ; traits : oeil [largeur, hauteur] en part de l'œil commun, forme [arrondi (négatif : en amande), inclinaison (positive : vers la tempe), paupière lourde, joue qui remonte], pupille : taille de l'iris, ecart et haut : sa place,
 // sourcil : demi-épaisseur, arcade [cambrure, chute vers la tempe], cils : 1 un trait à la tempe, 2 de longs cils, severe : ce qui s'ajoute à la sévérité du regard, levres : hauteur de la bouche, repos : son tracé au repos, fard : le maquillage, liste de [polygones, tons, options de decouper].
 function regard(S,P,{oeil:[kw,kh]=[1,1],forme:[rond,incline,lourd,joue]=[0,0,0,0],pupille=1,sourcil:e=.0135,arcade:[arc,chute]=[0,0],cils=0,ecart:X=.098,haut:Y=-.002,severe=0,fard=[]},etat,g=0,mi=0,haut=0){
  const A=atelier(),D=deuxCotes(A,P);let [o,sev,dy,ix=0,iy=0,ki=1]=REGARDS[etat];sev=min(1.05,sev+severe);ki*=pupille;if(mi&&typeof o==='number')o*=.42;if(haut){dy+=.012;iy+=.012}
  A.hull(S.slice(3).map(boucle),(i,j)=>P.peau,{bas:false,uv:xy,tag:face});A.lisser();
  const W=.06*kw,H=.043*kh,m=(x,y)=>[X+x*W,Y+y+incline*x*W];
  if(typeof o==='string'){
   const l=[-1,-.5,0,.5,1].map(u=>m(u,o==='arc'?H*(.75-1.05*u*u):-H*(.45-.5*u*u)));D(trait(l,.0068),'trait');if(o==='trait')D(trait([m(1,H*.05),m(1.25,H*.25)],.004),'trait');
  }else{
   // L'œil : coin intérieur bas, paupière haute qui monte vers la tempe, bord du bas presque plat.
   const h=(u,k=1-lourd)=>H*o*k*(u<-.4?mix(.1,.92,(u+1)/.6):u<.45?mix(.92,1,(u+.4)/.85):mix(1,.3,(u-.45)/.55))-sev*H*.4*max(0,.35-u)*(u>-1?1:0),b=u=>-H*(.72-.5*u*u)*(o<.6?.8:1)*(1-joue),q=.3*rond;
   // La paupière du haut, du coin intérieur à la tempe : le bord de l'œil, puis, si elle est lourde, son pli au-dessus.
   const haute=k=>{const l=[m(-.4-q,max(h(-.4,k),b(-.45)+.006)),m(.5+q,max(h(.45,k),b(.4)+.006))];if(rond>0)l.splice(1,0,m(.05,max(h(.05,k),b(0)+.006)+H*.2*rond));return l},bord=haute();
   D([[m(-1,-H*.12),m(-.45-q,b(-.45)),m(.4+q,b(.4)),m(1,H*.12),...bord.slice().reverse()]],'blanc');
   for(const s of [-1,1]){
    const cx=s*(X-.004)+ix*(ix?1:0)+g*.02,cy=Y-.001+iy,ov=(rx,ry,n=10,dx=0,dy=0)=>[Array.from({length:n},(_,i)=>[cx+dx+rx*cos((i+.5)*TAU/n),cy+dy+ry*sin((i+.5)*TAU/n)])];
    A.decouper('face',ov(.031*ki,.041*ki*kh),P.iris,{seul:[P.blanc]});A.decouper('face',ov(.0165*ki,.024*ki*kh,8,0,.004),P.noir,{seul:[P.iris]});A.decouper('face',ov(.0075,.009,6,-.011,.016),P.reflet,{seul:[P.iris,P.noir]});
   }
   // Trait de paupière épais, qui file vers la tempe.
   const l=[m(-1.06,-H*.16),...bord,m(1.04,H*.1)],n=l.length-1,c=l.map(([x,y],i)=>[x+(i===n?.014:0),y+(i===0?.004:i===n?.014:mix(.0135,.0145,(i-1)/(n-2)))]);
   if(lourd){const p=haute(1.1);D([[l[0],...bord,l[n],...p.reverse()]],'rose',{ao:.12,seul:[P.peau]})}
   D(l.slice(1).map((q,i)=>[l[i],q,c[i+1],c[i]]),'trait');
   if(cils)D([[m(1,H*.1),m(1.42,H*.62),m(.8,H*.5)]],'trait');if(cils>1){const [x,y]=bord.at(-1);D([[[x,y+.004],[x+W*.72,y+.026],[x-W*.34,y+.012]],[m(.94,H*.02),m(1.3,-H*.22),m(.8,-H*.16)]],'trait')}
  }
  // Sourcil : une barre franche, épaisse vers le nez, cassée puis effilée vers la tempe.
  const y0=Y+H+.024+dy,n=[[.036,y0-sev*.024],[X+.024,y0+.026+arc],[X+.078,y0-.002-chute]];
  D([[[n[0][0],n[0][1]-e*.75],[n[1][0],n[1][1]-e],[n[1][0]-.004,n[1][1]+e],[n[0][0]+.002,n[0][1]+e*1.05]],[[n[1][0],n[1][1]-e],[n[2][0],n[2][1]],[n[1][0]-.004,n[1][1]+e]]],'sourcil');
  for(const [f,p,o] of fard)A.decouper('face',f,p,o);return fini(A);
 }
 // Le bas du visage, avec la bouche.
 function machoire(S,P,{levres:Y=-.137,repos=[[-.03,0],[0,-.0025],[.03,0]],fard=[]},etat){
  const A=atelier(),U=(l,p,o)=>A.decouper('face',l,P[p],o),ligne=(l,e=.0036)=>U(trait(l.map(([x,y])=>[x,Y+y]),e),'bouche'),bol=(w,h,k=1)=>[[-w,Y+.012],[0,Y+.005],[w,Y+.012],[w*.8,Y-h*.6],[w*.36,Y-h],[-w*.36,Y-h],[-w*.8,Y-h*.6]].map(([x,y])=>[x*k,y]);
  A.hull(S.slice(0,4).map(boucle),(i,j)=>P.peau,{haut:false,uv:xy,tag:face,ao:(i,j)=>j===1?.18:0});A.lisser();
  deuxCotes(A,P)([[[.11,-.078],[.13,-.062],[.158,-.062],[.17,-.078],[.15,-.092],[.125,-.092]]],'rose');
  if(etat==='neutre')ligne(repos);else if(etat==='coin')ligne([[-.032,-.004],[.012,-.004],[.044,.012]]);else if(etat==='petit')ligne([[-.015,0],[.015,0]]);
  else if(etat==='sourire')ligne([[-.05,.013],[-.024,-.004],[.024,-.004],[.05,.013]],.0042);else if(etat==='malin')ligne([[-.03,-.004],[.01,-.005],[.05,.017]],.0042);else if(etat==='moue')ligne([[-.03,-.01],[0,.003],[.03,-.01]],.004);
  else if(etat==='o')U([Array.from({length:8},(_,i)=>[.019*cos((i+.5)*TAU/8),Y-.006+.025*sin((i+.5)*TAU/8)])],'gorge');
  else if(etat==='dents'){U([[[-.044,Y+.014],[.044,Y+.014],[.05,Y-.004],[.036,Y-.022],[-.036,Y-.022],[-.05,Y-.004]]],'gorge');U([[[-.038,Y+.009],[.038,Y+.009],[.04,Y-.003],[-.04,Y-.003]],[[-.036,Y-.007],[.036,Y-.007],[.03,Y-.017],[-.03,Y-.017]]],'blanc')}
  else{const g=etat==='cri',w=g?.054:.034,h=g?.05:.026;U([bol(w,h)],'gorge');U([[[-w*.8,Y+.009],[0,Y+.003],[w*.8,Y+.009],[w*.72,Y-.003],[-w*.72,Y-.003]]],'blanc');if(g)U([[[-.026,Y-.036],[.026,Y-.036],[.016,Y-.049],[-.016,Y-.049]]],'langue')}
  for(const [f,p,o] of fard)A.decouper('face',f,p,o);return fini(A);
 }

 // ── Cheveux.
 // Point au-dessus du crâne, vers l'angle a (0 devant), à la hauteur y, écarté de g.
 function autour(S,y,a,g=0){
  let j=0;while(j<S.length-2&&S[j+1][0]<y)j++;const k=sat((y-S[j][0])/(S[j+1][0]-S[j][0])),R=[S[j],S[j+1]].map(boucle),n=R[0].length,X=sin(a),Z=cos(a);
  for(let i=0;i<n;i++){const p=[0,2].map(c=>mix(R[0][i][c],R[1][i][c],k)),q=[0,2].map(c=>mix(R[0][(i+1)%n][c],R[1][(i+1)%n][c],k)),e=[q[0]-p[0],q[1]-p[1]],D=X*e[1]-Z*e[0];if(abs(D)<1e-9)continue;
   const r=(p[0]*e[1]-p[1]*e[0])/D,u=(p[0]*Z-p[1]*X)/D;if(r>0&&u>=-1e-6&&u<=1+1e-6)return [(r+g)*X,y,(r+g)*Z]}
  return [g*X,y,g*Z];
 }
 // Une mèche : section en losange, large dans le plan de la tête, mince vers l'extérieur.
 function morceau(A,pts,larg,ep,pal,{forme=[.75,1,.9,.6,.04],libre=.35,ao=0,volute=null}={}){
  const l=pts.map(p=>V(...p)),n=l.length-1,at=k=>{const x=k*(forme.length-1),i=min(forme.length-2,x|0);return mix(forme[i],forme[i+1],x-i)};
  // Elle est couchée sur la tête et sa largeur garde la même direction : une pointe qui rebique ne se vrille pas. volute : la mèche s'enroule dans un plan, dont voici la normale.
  const o=l[0].clone().setY(l[0].y-.03),c=l[n>>1],W=V(c.x,0,c.z).cross(l[n].clone().sub(l[0])).normalize();
  A.gaine(l.map((p,i)=>{const t=l[min(n,i+1)].clone().sub(l[max(0,i-1)]).normalize(),w=volute?V(...volute).cross(t).normalize():W.clone().addScaledVector(t,-W.dot(t)).normalize(),h=w.clone().cross(t),f=at(i/n);return [[1,0],[.15,1],[-1,0],[-.1,-.7]].map(([a,b])=>p.clone().addScaledVector(w,a*larg*f).addScaledVector(h,b*ep*f))}),pal,{ao:(k,j)=>ao+(k>1?.45:0)+(j%2?.08:0),mou:p=>libre*sat(o.distanceTo(V(...p))/.36)**2});
 }

 // ── Le tissu qui pend. Le patron habille une coupe d'etoffes.js, dont il reprend la grille, l'ouverture et la fente. pal, ao : valeur ou fonction (colonne i, rang j).
 function patron({grille,ferme=false,fente=null},pal,{ao=0,doublure=pal,ourlet=pal}={}){
  const A=atelier(),f=x=>typeof x==='function'?x:()=>x,at=f(pal),om=f(ao),dos=f(doublure),bord=f(ourlet),m=grille.length,n=grille[0].length,N=ferme?n:n-1,d=p=>[p[0],p[1],-1];
  const maille=(i,j)=>j>0&&j<m&&(ferme||i>=0&&i<N)&&!(fente&&i===fente[0]&&j>fente[1]);
  for(let j=1;j<m;j++)for(let i=0;i<N;i++){if(!maille(i,j))continue;const h=[i,j-1,0],H=[i+1,j-1,0],b=[i,j,0],B=[i+1,j,0],o={ao:om(i,j)},r={ao:.12+.1*(i%2)},p=at(i,j),q=dos(i,j),e=bord(i,j),F=(a,b,c,pl,o={})=>A.tri(a,b,c,pl,o);
   F(b,B,h,p,o);F(h,B,H,p,o);F(d(B),d(b),d(h),q,r);F(d(B),d(h),d(H),q,r);
   if(!maille(i,j+1)){F(d(b),d(B),b,e);F(b,d(B),B,e)}if(!maille(ferme?(i+n-1)%n:i-1,j)){F(d(b),b,d(h),e);F(d(h),b,h,e)}if(!maille(ferme?(i+1)%n:i+1,j)){F(B,d(B),H,e);F(H,d(B),d(H),e)}}
  A.lisser();return A.geometrie();
 }

 // ── Montage.
 const commune=matiere(),boite=(x,y0,y1,z0,z1)=>new T.Box3(V(-x,y0,z0),V(x,y1,z1));
 // Dernière étape : la taille de la tête ou la carrure (forme : point => point) s'applique aux sommets.
 function fini(A,forme){
  const g=A.geometrie();if(forme){const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setXYZ(i,...forme([p.getX(i),p.getY(i),p.getZ(i)]))}
  // Le ton propre à chaque facette reste discret : ce sont les plis et la lumière qui dessinent.
  const q=g.attributes.aQ;for(let i=0;i<q.count;i++)q.setX(i,.5+.4*(q.getX(i)-.5));
  if(g.userData.mou.length)g.userData.souples=g.userData.mou;return g;
 }
 // proportions : ce qui change de morphology.BASE. profil : le crâne. palette : les tons ; le visage lit peau, rose, blanc, iris, noir, reflet, trait, sourcil, bouche, gorge et langue. traits : voir regard.
 // pieces : visage, veste, bras, 'avant-bras', main, cuisse, jambe, pied, chacune (atelier, palette, côté 1 ou -1). Buste en vraie grandeur, hanches à y 0, face à +z ; membres de l'articulation (0) à la suivante (1), +x devant la jambe et derrière le bras.
 // tissus : liste de {coupe, patron} (coupe d'etoffes.js, patron ci-dessus), cousus au buste. rayons : épaisseur des jambes pour le tissu. apres(rig, matière, palette) : ce qui reste à accrocher. carrure : {pièce: point => point}, ce qui élargit ou allonge les pièces dessinées pour un autre corps.
 function batir({proportions,profil:S,palette:P,traits={},pieces,tissus=[],rayons,apres,carrure={}}){
  const cache=new Map(),garde=(cle,fn)=>{if(!cache.has(cle))cache.set(cle,fn());return cache.get(cle)};
  const forme=d=>({...morphology.BASE,look:d,belt:0,facets:.76,contrast:.7,parts:{},colors:{},...proportions});
  // Ce que makeAthlete demande : une pièce, ou rien si elle n'est pas du corps (ballon, club).
  function piece(quoi,M){
   const base=quoi.replace(/-?1$/,''),f=pieces[base];if(!f)return null;
   const g=garde(quoi,()=>{const A=atelier();f(A,P,quoi.endsWith('-1')?-1:1);const k=M.head;return fini(A,base==='visage'?p=>p.map(v=>v*k):carrure[base])}),o=new T.Mesh(g,commune);o.name=quoi;o.castShadow=true;return o;
  }
  // Une fois le corps monté : sa propre matière, son visage mobile, ses zones de touche, son tissu.
  function habille(rig,M){
   const k=M.head,m=matiere(),tete=rig.parts.visage;rig.root.traverse(o=>{if(o.material===commune)o.material=m});
   // Le corps sous les vêtements : c'est lui qu'on touche, pas l'ampleur du tissu.
   tete.userData.corps=boite(.23*k,-.235*k,.29*k,-.235*k,.215*k);rig.parts.veste.userData.corps=boite(.2,-.18,.6,-.165,.17);
   for(const [n,x] of [['bras',.1],['avant-bras',.09],['cuisse',.13],['jambe',.115]])for(const s of ['1','-1'])rig.parts[n+s].userData.corps=boite(x,0,1,-x,x);
   const pose=(cle,fn)=>garde(cle,()=>{const g=fn();g.scale(k,k,k);return g}),ajoute=(nom,g)=>{const o=new T.Mesh(g,m);o.name=nom;o.castShadow=true;o.onBeforeRender=tete.onBeforeRender;tete.add(o);return o};
   const yeux=ajoute('regard',pose('calme/0/0/0',()=>regard(S,P,traits,'calme'))),levres=ajoute('bouche',pose('b-neutre',()=>machoire(S,P,traits,'neutre')));
   // Même langage que les habitants : une humeur, une syllabe, un clignement, un coup d'œil de côté.
   rig.mood=(h='calme',parle=false,cligne=false,g=0,haut=0,coin=false)=>{
    const [e,b]=wardrobe.MOODS[h]||wardrobe.MOODS.calme,fixe=['joie','rire','ferme'].includes(e),E=(cligne===true||cligne===2)&&!fixe?'ferme':e,mi=cligne===1&&!fixe?1:0,B=parle?(b==='cri'||h==='colere'?(parle==='petit'?'dents':'cri'):parle===true?'ouvert':parle):coin&&(b==='sourire'||b==='neutre')?'coin':b,K=fixe||E==='ferme'?E+'/0/0/0':[E,g,mi,haut].join('/');
    if(rig.eyes!==K){rig.eyes=K;yeux.geometry=pose(K,()=>regard(S,P,traits,E,...(fixe||E==='ferme'?[]:[g,mi,haut])))}if(rig.lips!==B){rig.lips=B;levres.geometry=pose('b-'+B,()=>machoire(S,P,traits,B))}};
   // En duel, personne ne lui dicte son humeur : elle suit ce qui lui arrive.
   const corps=rig.pose;rig.pose=(p,t)=>{corps(p,t);if(!p.play)rig.mood(/^(hurt|held|tumble|flinch|stagger)/.test(p.anim)||p.stun>0?'effort':/^(lying|ko)/.test(p.anim)?'dort':p.anim==='win'?'rire':p.act?.m?'colere':'decide')};
   rig.glow=(coul,f)=>{m.U.uForce.value=f;if(f)m.U.uTeinte.value.set(coul)};rig.skin=m;
   if(tissus.length){
    const nappes=tissus.map(({coupe,patron:p},i)=>new etoffes.Toile(rig.parts.veste,coupe,garde('tissu'+i,p),m,tete));
    // Un vêtement ample est poussé vers l'extérieur, comme les manteaux des habitants, et se pose sur le siège.
    for(const n of nappes)n.pousse=etoffes.Etoffe.prototype.pousse;
    const vit=etoffes.vivre(rig,nappes,rayons),suivre=rig.suivre;rig.suivre=function(t){suivre.call(this,t);vit(t)};
   }
   apres?.(rig,m,P);return rig;
  }
  return {forme,piece,habille};
 }
 const modele=(nom,o)=>modeles[nom]=batir(o);
 return {batir,modele,patron,vers,tissu,chair,poil,autour,morceau,fini,sat,mix,V};
})();
