'use strict';
// HISTOIRE, LE HÉROS PEINT, d'après les planches d'Alexandre (dossier du projet : heros/reference). Même squelette et mêmes gestes que les habitants ; pièces, matière et visage à lui.
// Les couleurs viennent de la fiche du joueur : chaque teinte est déclinée en ombre, moyen, clair et éclat (tons). Les outils de peinture sont ceux de Naël (nael/modele.js).
// shortcut: essai. Quel que soit le vêtement choisi, il porte la tenue de la planche, dans ses couleurs ; redessiner les autres vêtements si ce corps est retenu.
const heros=(()=>{
 const T=THREE,{sin,cos,PI,abs,max,min,hypot,sign}=Math,TAU=PI*2,V=(...a)=>new T.Vector3(...a),mix=(a,b,k)=>a+(b-a)*k,sat=x=>max(0,min(1,x));
 const {atelier,matiere,trait,ETOILE,uni}=window.peinture;

 // ── Couleurs.
 const vers=(c,o,k,l=1)=>new T.Color(c).multiplyScalar(l).lerp(new T.Color(o),k).getHex();
 // L'ombre d'un tissu clair vire au lavande, celle d'un tissu foncé garde sa teinte.
 const tissu=c=>{const l=new T.Color(c).getHSL({},T.SRGBColorSpace).l;return [vers(c,l>.7?0x9a86d8:0x4a4a9c,l>.7?.34:.25,l>.7?.7:.6),vers(c,l>.7?0xc9a4d8:0x5a5cb0,.16,l>.7?.9:.84),c,vers(c,0xfff2e0,l>.7?.35:.07)]},chair=c=>[vers(c,0xa03a4a,.3,.62),vers(c,0xc8483a,.18,.84),c,vers(c,0xffd9a8,.28)],poil=c=>[vers(c,0x2c1a4a,.35,.55),vers(c,0x3a2050,.15,.82),c,vers(c,0xff9a5a,.2)];
 function palette(d){
  const C=wardrobe.tones(d);
  return {peau:chair(C.skin),rose:chair(vers(C.skin,0xf4604a,.26)),oreille:chair(vers(C.skin,0xf06a4a,.42,.86)),cheveu:poil(C.hair),sweat:tissu(C.top),tee:tissu(C.edge),jean:tissu(C.low),fond:tissu(vers(C.low,0x2a2468,.24,.8)),creme:tissu(C.shoe),creux:uni(vers(C.top,0x6a4a8a,.45,.5)),
   or:[0xe08a34,0xf5ab3c,0xffc24a,0xffd98a],jaune:[0xd99440,0xf2b54e,0xfdcf59,0xffe08c],bande:[0xd8c4dc,0xf6ece8,0xfffaf2,0xffffff],
   blanc:[0xd8c2d0,0xf6eae2,0xfdf5ec,0xfdf5ec],iris:uni(vers(C.iris,0x1a0e14,.35)),noir:uni(0x20121c),trait:uni(0x2a1620),sourcil:uni(vers(C.hair,0x140a18,.35,.7)),bouche:uni(vers(C.skin,0x5a1a24,.6,.6)),gorge:uni(0x5a1a28),langue:uni(0xe8706a),reflet:uni(0xffffff),lien:tissu(C.edge)};
 }

 // ── Proportions de la planche : un peu moins de cinq têtes, cou fin, épaules étroites, longues jambes.
 const AMPLE=[.94,1,1.1,1.16,.92];
 function forme(d){
  const grand=(d.age-11)/3,jambes=((d.jambes??2)-2)*.03+(d.corps===4?.05:0);
  return {...morphology.BASE,look:d,belt:0,facets:.76,contrast:.7,parts:{},height:mix(.97,1.03,grand)*(1+((d.taille??2)-2)*.022),head:mix(1.1,1.03,grand),neck:.97,neckW:.7,torso:.94,
   shoulders:.6*(1+((d.epaules??2)-2)*.055),chest:.6,waist:.6,pelvis:.84,depth:.8,upper:.8,fore:.8,thigh:.95+jambes,calf:1.02+jambes,colors:{}};
 }

 // ── Tête : demi-profils [x, z] du devant vers l'arrière, du menton au sommet. Le menton est pointu, le front haut, la nuque ronde.
 const PROFIL=[[-.235,[[0,.168],[.016,.165],[.028,.155],[.03,.14],[.022,.128],[.012,.122],[0,.122]]],[-.19,[[0,.2],[.046,.19],[.088,.148],[.092,.105],[.064,.082],[.03,.078],[0,.078]]],
  [-.13,[[0,.21],[.062,.198],[.134,.142],[.162,.055],[.136,-.025],[.06,-.075],[0,-.085]]],[-.055,[[0,.212],[.072,.203],[.164,.146],[.2,.035],[.186,-.1],[.09,-.18],[0,-.196]]],
  [.03,[[0,.209],[.076,.2],[.174,.142],[.213,.028],[.2,-.12],[.1,-.214],[0,-.235]]],[.11,[[0,.206],[.076,.197],[.174,.137],[.216,.018],[.2,-.125],[.1,-.222],[0,-.243]]],
  [.185,[[0,.178],[.07,.17],[.155,.112],[.2,.008],[.18,-.12],[.09,-.198],[0,-.214]]],[.272,[[0,.06],[.035,.058],[.07,.035],[.082,-.02],[.07,-.065],[.035,-.09],[0,-.095]]]];
 const MACHOIRE=[1,.94,1.1,.87];
 const crane=d=>PROFIL.map(([y,h],j)=>[y,h.map(([x,z])=>[x*(j<4?mix(MACHOIRE[d.tete||0],1,max(0,j-2)/2):1)*(j<4&&d.corps===3?1.05:1),z])]);
 const boucle=([y,h])=>[...h.map(([x,z])=>[x,y,z]),...h.slice(1,-1).reverse().map(([x,z])=>[-x,y,z])];
 // Le même crâne dans la forme attendue par coiffures.js et les accessoires : [hauteur, demi-largeur, avant, arrière]. Un rien plus large : son tour est moins rond que celui des habitants, il percerait les coupes rases.
 const anneaux=d=>crane(d).map(([y,h])=>[y,h[3][0]+.012,h[0][1],h[6][1]-.014]);
 const xy=p=>[p[0],p[1]],face=(i,j)=>i<3||i>8?'face':'';
 const deuxCotes=(A,pal)=>(l,p,o)=>{for(const s of [-1,1])A.decouper('face',l.map(f=>f.map(([x,y])=>[s*x,y])),pal[p],o)};

 // Regards : [ouverture, sévérité (le haut de l'œil et le sourcil plongent vers le nez, négative : ils remontent), hauteur des sourcils, décalage de l'iris x, y].
 const REGARDS={calme:[.92,.32,0],decide:[.84,.66,-.007],colere:[.74,1.05,-.014],surprise:[1.22,-.35,.032,0,0,.8],triste:[.8,-.85,.012],inquiet:[1,-.7,.016],doux:[.88,-.02,.007],malin:[.72,.45,.006],plisse:[.5,.35,-.009],cote:[.92,.2,.002,.024],bas:[.62,-.05,0,0,-.016],
  joie:['arc',-.1,.016],rire:['arc',-.2,.024],ferme:['trait',.1,-.004]};
 const YEUX=[[1,1],[1.1,.86],[1,.92],[1.06,.78],[1.06,1.16]],SOURCILS=[.0135,.0185,.009,.0165];
 // Le haut du visage : le regard y est découpé dans les facettes, rien n'est posé dessus.
 function regard(d,P,etat,g=0,mi=0,haut=0){
  const A=atelier(),D=deuxCotes(A,P);let [o,sev,dy,ix=0,iy=0,ki=1]=REGARDS[etat];if(mi&&typeof o==='number')o*=.42;if(haut){dy+=.012;iy+=.012}
  A.hull(crane(d).slice(3).map(boucle),(i,j)=>P.peau,{bas:false,uv:xy,tag:face});A.lisser();
  const [kw,kh]=YEUX[d.yeux||0],X=.098,Y=-.002,W=.06*kw,H=.043*kh,m=(x,y)=>[X+x*W,Y+y];
  if(typeof o==='string'){
   const l=[-1,-.5,0,.5,1].map(u=>m(u,o==='arc'?H*(.75-1.05*u*u):-H*(.45-.5*u*u)));D(trait(l,.0068),'trait');if(o==='trait')D(trait([m(1,H*.05),m(1.25,H*.25)],.004),'trait');
  }else{
   // L'œil : coin intérieur bas, paupière haute qui monte vers la tempe, bord du bas presque plat.
   const h=u=>H*o*(u<-.4?mix(.1,.92,(u+1)/.6):u<.45?mix(.92,1,(u+.4)/.85):mix(1,.3,(u-.45)/.55))-sev*H*.4*max(0,.35-u)*(u>-1?1:0),b=u=>-H*(.72-.5*u*u)*(o<.6?.8:1);
   const oeil=[m(-1,-H*.12),m(-.45,b(-.45)),m(.4,b(.4)),m(1,H*.12),m(.5,max(h(.45),b(.4)+.006)),m(-.4,max(h(-.4),b(-.45)+.006))];D([oeil],'blanc');
   for(const s of [-1,1]){
    const cx=s*(X-.004)+ix*(ix?1:0)+g*.02,cy=Y-.001+iy,ov=(rx,ry,n=10,dx=0,dy=0)=>[Array.from({length:n},(_,i)=>[cx+dx+rx*cos((i+.5)*TAU/n),cy+dy+ry*sin((i+.5)*TAU/n)])];
    A.decouper('face',ov(.031*ki,.041*ki*kh),P.iris,{seul:[P.blanc]});A.decouper('face',ov(.0165*ki,.024*ki*kh,8,0,.004),P.noir,{seul:[P.iris]});A.decouper('face',ov(.0075,.009,6,-.011,.016),P.reflet,{seul:[P.iris,P.noir]});
   }
   // Trait de paupière épais, qui file vers la tempe.
   const l=[m(-1.06,-H*.16),m(-.42,max(h(-.4),b(-.45)+.006)),m(.5,max(h(.45),b(.4)+.006)),m(1.04,H*.1)],e=[.004,.0135,.0145,.008],c=l.map(([x,y],i)=>[x+(i===3?.014:0),y+e[i]+(i===3?.006:0)]);
   D(l.slice(1).map((q,i)=>[l[i],q,c[i+1],c[i]]),'trait');if(d.cils)D([[m(1,H*.1),m(1.42,H*.62),m(.8,H*.5)]],'trait');
  }
  // Sourcil : une barre franche, épaisse vers le nez, cassée puis effilée vers la tempe.
  const e=SOURCILS[d.sourcils||0],y0=Y+H+.024+dy,n=[[.036,y0-sev*.024],[X+.024,y0+.026],[X+.078,y0-.002]];
  D([[[n[0][0],n[0][1]-e*.75],[n[1][0],n[1][1]-e],[n[1][0]-.004,n[1][1]+e],[n[0][0]+.002,n[0][1]+e*1.05]],[[n[1][0],n[1][1]-e],[n[2][0],n[2][1]],[n[1][0]-.004,n[1][1]+e]]],'sourcil');
  return fini(A,1);
 }
 // Le bas du visage, avec la bouche.
 function machoire(d,P,etat){
  const A=atelier(),U=(l,p,o)=>A.decouper('face',l,P[p],o),Y=-.137,ligne=(l,e=.0036)=>U(trait(l.map(([x,y])=>[x,Y+y]),e),'bouche'),bol=(w,h,k=1)=>[[-w,Y+.012],[0,Y+.005],[w,Y+.012],[w*.8,Y-h*.6],[w*.36,Y-h],[-w*.36,Y-h],[-w*.8,Y-h*.6]].map(([x,y])=>[x*k,y]);
  A.hull(crane(d).slice(0,4).map(boucle),(i,j)=>P.peau,{haut:false,uv:xy,tag:face,ao:(i,j)=>j===1?.18:0});A.lisser();
  deuxCotes(A,P)([[[.11,-.078],[.13,-.062],[.158,-.062],[.17,-.078],[.15,-.092],[.125,-.092]]],'rose');
  if(etat==='neutre')ligne([[-.03,0],[0,-.0025],[.03,0]]);else if(etat==='coin')ligne([[-.032,-.004],[.012,-.004],[.044,.012]]);else if(etat==='petit')ligne([[-.015,0],[.015,0]]);
  else if(etat==='sourire')ligne([[-.05,.013],[-.024,-.004],[.024,-.004],[.05,.013]],.0042);else if(etat==='malin')ligne([[-.03,-.004],[.01,-.005],[.05,.017]],.0042);else if(etat==='moue')ligne([[-.03,-.01],[0,.003],[.03,-.01]],.004);
  else if(etat==='o')U([Array.from({length:8},(_,i)=>[.019*cos((i+.5)*TAU/8),Y-.006+.025*sin((i+.5)*TAU/8)])],'gorge');
  else if(etat==='dents'){U([[[-.044,Y+.014],[.044,Y+.014],[.05,Y-.004],[.036,Y-.022],[-.036,Y-.022],[-.05,Y-.004]]],'gorge');U([[[-.038,Y+.009],[.038,Y+.009],[.04,Y-.003],[-.04,Y-.003]],[[-.036,Y-.007],[.036,Y-.007],[.03,Y-.017],[-.03,Y-.017]]],'blanc')}
  else{const g=etat==='cri',w=g?.054:.034,h=g?.05:.026;U([bol(w,h)],'gorge');U([[[-w*.8,Y+.009],[0,Y+.003],[w*.8,Y+.009],[w*.72,Y-.003],[-w*.72,Y-.003]]],'blanc');if(g)U([[[-.026,Y-.036],[.026,Y-.036],[.016,Y-.049],[-.016,Y-.049]]],'langue')}
  return fini(A,1);
 }

 // ── Cheveux de la planche : une calotte, puis de grands morceaux à facettes qui rebiquent, une mèche au milieu du front et un épi.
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
 function coupe(A,d,P){
  const S=crane(d),pal=P.cheveu,at=(a,y,g)=>autour(S,y,a,g);
  // Le bord de la calotte passe au-dessus de l'oreille, puis descend derrière elle jusqu'à la nuque.
  const N=16,bord=a=>{a=abs(a>PI?a-TAU:a);return a<.8?.13:a<1.3?mix(.13,.05,(a-.8)/.5):mix(.05,-.17,sat((a-1.95)/.6))},R=[[0,-.004],[.02,.03],[.35,.055],[.75,.062]].map(([k,g])=>Array.from({length:N},(_,i)=>{const a=(i-.5)*TAU/N;return at(a,mix(bord(a),.2,k),g)})),dome=(y,r)=>Array.from({length:N},(_,i)=>{const a=(i-.5)*TAU/N;return [r*sin(a),y,r*1.08*cos(a)-.016]});
  A.hull([...R,dome(.262,.205),dome(.312,.13),dome(.335,.05)],pal,{bas:false,ao:(i,j)=>j<3?.4:j>4?0:.1});
  // De grands morceaux couchés vers l'arrière, du front à la nuque, qui laissent l'oreille libre ; seule leur pointe quitte la tête. [trois points sur la tête (angle, hauteur), pointe (angle, hauteur, rayon), demi-largeur]
  for(const [l,[a,y,r],w] of [[[[2.0,.0],[2.32,-.07],[2.5,-.13]],[2.55,-.205,.27],.07],[[[2.5,.0],[2.8,-.08],[2.95,-.14]],[2.98,-.215,.27],.08],[[[1.75,.13],[2.2,.04],[2.55,-.03]],[2.72,-.1,.4],.1],[[[1.05,.17],[1.5,.12],[1.95,.075]],[2.2,-.01,.41],.075],
   [[[1.5,.26],[2.2,.17],[2.7,.09]],[2.92,.03,.43],.115],[[[.6,.27],[1.15,.215],[1.6,.165]],[1.88,.085,.41],.09],[[[1.2,.3],[1.85,.25],[2.35,.19]],[2.6,.16,.41],.1]])for(const s of [-1,1]){
   const p=l.map(([a,y],i)=>at(s*a,y,[.03,.066,.07][i])),q=[r*sin(s*a),y,r*cos(a)],u=p[2],m=[mix(u[0],q[0],.45),mix(u[1],q[1],.62),mix(u[2],q[2],.45)];
   morceau(A,[...p,m,q],w,.05,pal,{forme:[.35,1,1,.7,.03],libre:.28,ao:y<-.15?.3:0})}
  // La frange part d'une raie un peu à droite du milieu, tombe des deux côtés et laisse le front ouvert.
  const f=(l,w,o)=>morceau(A,l,w,.034,pal,{forme:[.8,1,.95,.62,.04],libre:.3,...o}),x0=-.03;
  f([[x0,.29,.1],[x0+.035,.235,.215],[.05,.13,.262],[.055,.02,.25]],.056,{ao:-.08});
  f([[x0+.03,.292,.08],[.09,.232,.2],[.15,.13,.215],[.19,.0,.165]],.07);f([[x0+.05,.285,.04],[.15,.225,.13],[.215,.12,.12],[.243,-.03,.07]],.07,{ao:.1});
  f([[x0-.01,.292,.09],[-.085,.235,.205],[-.14,.14,.215],[-.175,.03,.18]],.062,{ao:.04});f([[x0-.03,.285,.05],[-.145,.225,.14],[-.212,.12,.125],[-.243,-.03,.07]],.072);
  // L'épi rebelle.
  morceau(A,[[0,.27,.02],[-.024,.335,.04],[-.024,.4,.04],[.011,.455,.008],[.06,.475,-.035],[.12,.445,-.088]],.052,.045,pal,{forme:[.42,.75,1,.95,.6,.02],libre:1,ao:-.05,volute:[.66,0,.75]});
 }
 // Les autres coiffures gardent leur coupe (coiffures.js), peinte et posée sur ce crâne.
 const coiffe=(A,d,P)=>{
  const nom=wardrobe.STYLES[d.coiffure],extra=wardrobe.EXTRAS[d.accessoire||0],couvre=['casquette','bonnet','nageur','bandeau','visiere'].includes(extra);
  if(nom==='ebouriffe'&&!couvre)return coupe(A,d,P);
  const c={col:P.cheveu,ombre:poil(vers(wardrobe.tones(d).hair,0x000000,.12)),clair:poil(vers(wardrobe.tones(d).hair,0xff9a5a,.07)),lien:P.lien};
  coiffures.tailler(nom,extra,{S:anneaux(d),around:wardrobe.around,F:(a,b,e,pal)=>A.tri(a,b,e,pal,{mou:p=>p.brin?1:p.libre??0}),...c});
 };

 // ── Les pièces. Buste en vraie grandeur, hanches à y 0, face à +z ; membres de l'articulation (0) à la suivante (1), +x devant la jambe et derrière le bras.
 const PIECES={
  visage(A,P,s,d){
   for(const c of [-1,1]){ // oreilles grandes et décollées, un creux plus rouge
    const or=(k,e)=>[[.05,.03],[.072,-.005],[.062,-.05],[.01,-.066],[-.055,-.045],[-.072,-.008],[-.04,.028]].map(([y,z])=>V(c*(.196+e*(1+z*-5)*.5),-.035+y*k*1.22,-.035+z*k*1.2));
    A.gaine([or(.7,-.02),or(1.06,.07),or(.92,.1)],P.oreille);A.gaine([or(.66,.098),or(.5,.104)],P.oreille,{ao:.55})}
   const n=(a,b,c,ao=0)=>A.tri(a,b,c,P.rose,{ao}),h=[0,-.028,.207],b=[0,-.079,.249],u=[0,-.1,.208];for(const c of [-1,1]){const w=[c*.025,-.09,.203],o=[c*.014,-.045,.206];c>0?(n(h,o,b,.12),n(o,w,b,.12),n(b,w,u,.55)):(n(h,b,o),n(o,b,w),n(b,u,w,.55))}
   coiffe(A,d,P);
  },
  veste(A,P){
   A.hull([[.47,.11,.09],[.56,.076,.076],[.64,.066,.068],[.74,.07,.072],[.82,.06,.062]].map(([y,x,z],j)=>A.ring(y,x,z,0,-.006+min(j,3)*.006,9)),P.peau,{ao:(i,j)=>j>=2?.4:.1});
   A.hull([[-.23,.09,.1],[-.15,.185,.148],[-.05,.212,.165],[.03,.2,.155]].map(([y,x,z],j)=>A.ring(y,x,z,0,0,10,.02,j)),P.jean,{ao:(i,j)=>j===3?.4:0});
   A.hull([[-.03,.2,.16],[-.066,.222,.18],[-.074,.234,.192],[.05,.226,.184]].map(([y,x,z],j)=>A.ring(y,x,z,0,0,10,j>1?.02:0,3)),P.tee,{bas:false,haut:false,ao:(i,j)=>j===1?.5:j===3?.12:0});
   // Le sweat : large, il blouse sur les hanches et tombe droit des épaules.
   const B=[[.05,.19,.15,0,0],[.018,.22,.18,0,0],[.045,.238,.2,0,.02],[.15,.246,.208,.004,.03],[.27,.222,.192,.008,.02],[.38,.194,.168,.006,.02],[.47,.182,.15,0,.01],[.535,.15,.122,-.008,0],[.59,.09,.09,-.012,0]];
   A.hull(B.map(([y,x,z,c,p],j)=>A.ring(y,x,z,0,c,12,p,j*.7)),(i,j)=>j===1?P.creux:P.sweat,{bas:false,haut:false,uv:xy,tag:i=>i<3||i>9?'devant':'dos',ao:(i,j)=>j===2?.22:j===3&&i%3===1?.26:0});A.lisser();
   A.decouper('devant',ETOILE(-.085,.4,.066,.05,.0145),P.or);
   A.decouper('devant',[[[.02,.1],[.13,.13],[.17,.2]],[[-.16,.06],[-.05,.1],[-.17,.17]]],P.sweat,{ao:.42});A.decouper('dos',[[[.14,.08],[.02,.12],[.17,.22]],[[-.15,.3],[-.03,.36],[-.17,.4]]],P.sweat,{ao:.42});
   // La capuche tombée : un bourrelet autour du cou, ouvert en pointe devant, un sac de tissu derrière.
   const tour=(fy,fx,fv,fr)=>Array.from({length:12},(_,i)=>{const a=(i-.5)*TAU/12,c=cos(a),k=sat(-c);return [fx*sin(a),fy(c,k),c>0?fv*c:fr*c]});
   A.hull([tour((c,k)=>c>0?.475-.02*c:.475-.13*k*k,.135,.13,.135),tour((c,k)=>c>0?.555-.055*c*c:.545-.07*k*k,.188,.158,.205),tour((c,k)=>c>0?.625-.085*c*c:.63,.158,.128,.175),tour((c,k)=>c>0?.585-.085*c*c:.57,.1,.098,.09)],(i,j)=>j===3?P.creux:P.sweat,{bas:false,haut:false,ao:(i,j)=>j===1?.3:j===2&&i%3===1?.18:0});
  },
  bras(A,P,s){A.hull([[-.24,.045],[-.17,.092],[-.02,.118],[.3,.12],[.7,.128],[.95,.124],[1.1,.1],[1.2,.05]].map(([y,r],j)=>A.ring(y,r,r*.95,j>3&&j<6?.01:0,0,8,j===4?.05:.012,j+(s>0?2:0))),P.sweat,{ao:(i,j)=>j===5&&i%2?.34:j===4&&i%4===1?.24:0})},
  'avant-bras'(A,P,s){
   // La manche bouffe et retombe sur le poignet.
   A.hull([[-.2,.05],[-.1,.108],[.1,.126],[.42,.14],[.68,.164],[.8,.142],[.86,.082]].map(([y,r],j)=>A.ring(y,r,r*.95,j>2&&j<6?.008:0,0,8,j===4?.05:.015,j+(s>0?3:0))),P.sweat,{haut:false,ao:(i,j)=>j===6?.42:j===5?.22:j===3&&i%4===2?.28:0});
   A.hull([[.85,.074],[.87,.086],[1.0,.082],[1.01,.06]].map(([y,r])=>A.ring(y,r,r*.95,0,0,8)),P.sweat,{bas:false,ao:(i,j)=>j===3?.6:.05});
   A.hull([[.9,.045],[1.08,.046]].map(([y,r])=>A.ring(y,r,r,0,0,7)),P.peau,{ao:.35});
  },
  main(A,P,s){
   // Grandes mains simples, doigts à peine pliés ; bande blanche sur deux doigts de la main droite.
   const z=-s,o=(x,hy,hz,cy=0)=>[[1,.55],[.55,1],[-.55,1],[-1,.55],[-1,-.55],[-.55,-1],[.55,-1],[1,-.55]].map(([a,b])=>[x,cy+a*hy,b*hz]);
   A.hull([o(-.03,.046,.038),o(.03,.058,.044),o(.085,.076,.042),o(.128,.074,.034)],P.peau);
   for(let i=0;i<4;i++){const y=.056-i*.0375,l=[.118,.138,.13,.1][i],e=1+[.28,.1,.12,.34][i];A.tube([[.112,y,0],[.125+l*.35,mix(y,y*e,.4),z*.004],[.125+l*.66,y*e,z*.02],[.125+l,y*e,z*.042]],[.0215,.0225,.0205,.0145],5,(k,j)=>s>0&&(i===1||i===2)&&j===2?P.bande:P.peau,{ao:i%2?.12:0})}
   A.tube([[.0,.04,z*.01],[.05,.088,z*.026],[.1,.112,z*.04],[.142,.118,z*.052]],[.028,.0275,.0235,.0155],5,P.peau);
  },
  cuisse(A,P,s){A.hull([[-.13,.05],[-.05,.09],[.08,.122],[.32,.142],[.66,.152],[.92,.158],[1.04,.152],[1.12,.1]].map(([y,r],j)=>A.ring(y,r*1.04,r*.94,j>3&&j<6?.01:0,0,8,j===5?.035:.012,j+(s>0?2:0))),P.jean,{ao:(i,j)=>j===5&&i%3===1?.32:j===6?.25:0})},
  jambe(A,P,s){
   // Le pantalon s'élargit, se casse au-dessus de la cheville, bouffe une dernière fois et se resserre sur la chaussure.
   A.hull([[.72,.074],[1.04,.07]].map(([y,r])=>A.ring(y,r,r,0,0,7)),P.creme,{ao:.4});
   A.hull([[-.18,.06],[-.08,.11],[.05,.144],[.3,.186],[.45,.158],[.62,.206],[.74,.196],[.815,.13],[.85,.122],[.855,.08]].map(([y,r],j)=>A.ring(y,r*1.04,r*.94,j===3?.014:0,0,8,j===3||j===5||j===6?.055:.015,j*1.3+(s>0?3:0))),(i,j)=>j>8?P.fond:P.jean,{ao:(i,j)=>j===4?(i%3?.42:.2):j===7?.36:j===6&&i%3===1?.25:0});
  },
  pied(A,P){
   const S=[[0,.112],[.1,.126],[.2,.124],[.268,.09],[.29,0],[.268,-.082],[.2,-.116],[.1,-.118],[0,-.106],[-.105,-.094],[-.152,0],[-.105,.098]],an=(y,k)=>S.map(([x,z])=>[(x-.07)*k+.07,typeof y==='function'?y(x):y,z*k]);
   // Semelle crantée : plus haute au talon et à la pointe.
   const sol=x=>x>.18||x<-.09?-.038:-.058;
   A.hull([an(-.119,.95),an(-.11,1.02),an(sol,1.05),an(x=>sol(x)+.004,.97)],P.jaune,{haut:false,ao:(i,j)=>j===1?.3:0});
   A.hull([an(sol,.965),an(x=>.006-max(0,x-.1)*.1,.965),S.map(([x,z])=>[min(x,.235)*.9,.066-max(0,x-.08)*.36,z*.84]),S.map(([x,z])=>[min(x,.13)*.76-.004,.1-max(0,x-.05)*.2,z*.8]),S.map(([x,z])=>[min(x,.08)*.8-.006,.128,z*.72])],(i,j)=>P.creme,{bas:false,uv:xy,tag:(i,j)=>j<4?'cote':'',ao:(i,j)=>j===3?.1:0});A.lisser();
   A.decouper('cote',[[[-.092,.034],[-.012,.07],[.12,.012],[.098,-.04]],[[.14,.024],[.24,-.004],[.2,-.012],[.15,-.004]]],P.tee);
   // Montant et grande languette, bien au-dessus de la cheville.
   A.hull([[.09,.086,.083],[.15,.082,.08],[.185,.088,.084],[.186,.066,.064]].map(([y,x,z])=>A.ring(y,x,z,-.012,0,8)),P.creme,{bas:false,ao:(i,j)=>j===4?.6:0});
   A.tube([[.165,.01,0],[.1,.09,0],[.092,.2,0]],[.05,.054,.046],4,P.creme);
  }
 };
 // Le sac porté en travers : sangle de l'épaule gauche à la hanche droite, un cylindre à bouts corail dans le dos.
 function besace(d,teinte){
  const A=atelier(),B=atelier(),toile=tissu(vers(teinte,0x7f94d8,.34)),bout=[0xc8566a,0xee7466,0xfb8779,0xffa890];
  const l=[[.125,.565,-.03],[.13,.55,.07],[.1,.48,.165],[.03,.36,.196],[-.06,.235,.212],[-.15,.13,.196],[-.222,.06,.1],[-.232,.03,0],[-.2,.03,-.13]],m=[[.125,.565,-.03],[.12,.5,-.16],[.09,.42,-.21],[.02,.3,-.208],[-.05,.18,-.21],[-.09,.09,-.215]];
  for(const pts of [l,m]){const p=pts.map(q=>V(...q));A.gaine(p.map((q,i)=>{const t=p[min(p.length-1,i+1)].clone().sub(p[max(0,i-1)]).normalize(),n=V(q.x,i<2?.35:0,q.z);n.addScaledVector(t,-n.dot(t)).normalize();const w=t.clone().cross(n);return [[1,0],[.8,1],[-.8,1],[-1,0]].map(([a,b])=>q.clone().addScaledVector(w,a*.032).addScaledVector(n,b*.014))}),toile,{ao:.1})}
  // Le cylindre, couché, dans le repère du sac.
  const c=[-.12,.02,-.29],ax=V(-1,-.16,.12).normalize(),h=V(0,1,0).addScaledVector(ax,-ax.y).normalize(),p=ax.clone().cross(h),an=(k,r)=>Array.from({length:8},(_,i)=>V(...c).addScaledVector(ax,k).addScaledVector(h,r*cos((i+.5)*TAU/8)).addScaledVector(p,r*.86*sin((i+.5)*TAU/8)));
  B.gaine([an(-.165,.07),an(-.15,.108),an(-.04,.122),an(.07,.126),an(.085,.126),an(.15,.108),an(.168,.066)],(k,j)=>j>4?bout:toile,{ao:(k,j)=>j===4?.2:0});
  B.tube([[-.02,-.06,-.36],[-.025,-.2,-.375],[-.01,-.34,-.37]],[.02,.024,.026],4,toile,{mou:([,y])=>0});
  return [A.geometrie(),B.geometrie()];
 }
 const commune=matiere(),cache=new Map();
 // Dernière étape : l'ampleur (corpulence) et la taille de la tête s'appliquent aux points.
 function fini(A,k,kz=k,ky=1){
  const g=A.geometrie();if(k!==1||ky!==1){const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i)*k,p.getY(i)*ky,p.getZ(i)*kz)}
  // Le ton propre à chaque facette reste discret : ce sont les plis et la lumière qui dessinent.
  const q=g.attributes.aQ;for(let i=0;i<q.count;i++)q.setX(i,.5+.4*(q.getX(i)-.5));
  if(g.userData.mou.length)g.userData.souples=g.userData.mou;return g;
 }
 const garde=(cle,fn)=>{if(!cache.has(cle)){if(cache.size>260)cache.clear();cache.set(cle,fn())}return cache.get(cle)};
 const VOIT=['peau','cheveux','coiffure','accessoire','iris','yeux','sourcils','tete','palette','teintes','corps'],cleDe=d=>JSON.stringify(VOIT.map(k=>d[k]??0));
 // Ce que makeAthlete demande : une pièce, ou rien si elle n'est pas du corps (ballon, club).
 function piece(nom,M){
  const base=nom.replace(/-?1$/,''),s=nom.endsWith('-1')?-1:1,f=PIECES[base],d=M.look;if(!f)return null;
  const g=garde(nom+cleDe(d)+M.head,()=>{const A=atelier();f(A,palette(d),s,d);const k=base==='visage'?M.head:base==='main'||base==='pied'?1:AMPLE[d.corps??1];return fini(A,k,k,base==='visage'?M.head:1)});
  const o=new T.Mesh(g,commune);o.name=nom;o.castShadow=true;return o;
 }
 // Une fois le corps monté : sa propre matière, son visage mobile, ses zones de touche.
 const boite=(x,y0,y1,z0,z1)=>new T.Box3(V(-x,y0,z0),V(x,y1,z1));
 function habille(rig,M){
  const d=M.look,P=palette(d),k=M.head,m=matiere(),tete=rig.parts.visage,c=cleDe(d)+k;
  rig.root.traverse(o=>{if(o.material===commune)o.material=m});
  // Le corps sous les vêtements : c'est lui qu'on touche, pas l'ampleur du tissu.
  tete.userData.corps=boite(.23*k,-.235*k,.29*k,-.235*k,.215*k);rig.parts.veste.userData.corps=boite(.2,-.18,.6,-.165,.17);
  for(const [n,x] of [['bras',.1],['avant-bras',.09],['cuisse',.13],['jambe',.115]])for(const s of ['1','-1'])rig.parts[n+s].userData.corps=boite(x,0,1,-x,x);
  const pose=(cle,fn)=>garde(cle+c,()=>{const g=fn();g.scale(k,k,k);return g}),ajoute=(nom,g)=>{const o=new T.Mesh(g,m);o.name=nom;o.castShadow=true;o.onBeforeRender=tete.onBeforeRender;tete.add(o);return o};
  const yeux=ajoute('regard',pose('calme/0/0/0',()=>regard(d,P,'calme'))),levres=ajoute('bouche',pose('b-neutre',()=>machoire(d,P,'neutre')));
  // Même langage que les habitants : une humeur, une syllabe, un clignement, un coup d'œil de côté.
  rig.mood=(h='calme',parle=false,cligne=false,g=0,haut=0,coin=false)=>{
   const [e,b]=wardrobe.MOODS[h]||wardrobe.MOODS.calme,fixe=['joie','rire','ferme'].includes(e),E=(cligne===true||cligne===2)&&!fixe?'ferme':e,mi=cligne===1&&!fixe?1:0,B=parle?(b==='cri'||h==='colere'?(parle==='petit'?'dents':'cri'):parle===true?'ouvert':parle):coin&&(b==='sourire'||b==='neutre')?'coin':b,K=fixe||E==='ferme'?E+'/0/0/0':[E,g,mi,haut].join('/');
   if(rig.eyes!==K){rig.eyes=K;yeux.geometry=pose(K,()=>regard(d,P,E,...(fixe||E==='ferme'?[]:[g,mi,haut])))}if(rig.lips!==B){rig.lips=B;levres.geometry=pose('b-'+B,()=>machoire(d,P,B))}};
  // En duel, personne ne lui dicte son humeur : elle suit ce qui lui arrive.
  const corps=rig.pose;rig.pose=(p,t)=>{corps(p,t);if(!p.play)rig.mood(/^(hurt|held|tumble|flinch|stagger)/.test(p.anim)||p.stun>0?'effort':/^(lying|ko)/.test(p.anim)?'dort':p.anim==='win'?'rire':p.act?.m?'colere':'decide')};
  rig.glow=(coul,f)=>{m.U.uForce.value=f;if(f)m.U.uTeinte.value.set(coul)};rig.skin=m;
  // Ce qu'il porte ne se lit pas dans la fiche mais dans la partie : voir dress.sac (monde.js).
  rig.sac=teinte=>{const [sangle,sac]=garde('sac'+teinte,()=>besace(d,teinte)),pack=new T.Group(),cadre=new T.Group(),a=AMPLE[d.corps??1];
   // Les pin's sont placés pour un sac à dos (sac.js) : le cadre les amène, plus petits, sur le cylindre.
   const s=.62;cadre.scale.setScalar(s);cadre.position.set(-.1,.02-.27*s,-.402+.4*s);const o=new T.Mesh(sac,m);o.castShadow=true;o.scale.setScalar(1/s);o.position.copy(cadre.position).multiplyScalar(-1/s);pack.add(o);cadre.add(pack);
   const l=new T.Mesh(sangle,m);l.castShadow=true;const tout=new T.Group();tout.scale.set(a,1,a);tout.add(l,cadre);rig.parts.veste.add(tout);return pack};
  return rig;
 }
 return {forme,anneaux,piece,habille};
})();
