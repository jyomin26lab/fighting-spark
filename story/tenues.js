'use strict';
// HISTOIRE, LES HABITANTS PEINTS. Leur corps et leurs traits, lus dans la fiche, et les vêtements que le joueur ne porte pas. Tout le reste est la garde-robe commune (story/heros.js), dessinée pour le corps du héros :
// une carrure l'élargit, l'allonge ou l'arrondit, un crâne d'adulte remplace celui de l'enfant.
const tenues=(()=>{
 const T=THREE,{sin,cos,PI,abs,max,min}=Math,TAU=PI*2;
 const {vers,tissu:clair,chair,autour,morceau,sat,mix,V}=peint,{rect,trait,ETOILE,uni}=window.peinture,{HAUTS,BAS,PIEDS,CRANE}=heros,{point,colonnes,nom}=corps;
 const {tissu,LONG,FACES,partout,bandes,deux,cou,buste,ceinture,encolure,montant,col,boutons,ouverte,pan,tuyau,NU,jambes,poche,rond,tige,cheville,lacets,tour,CUISSE,MOLLET}=heros.outils;

 // ── Le corps. épaules : écart des bras ; taille : largeur du buste [x, z] ; membres : épaisseur ; ventre : ce qui s'arrondit devant ; jambes : longueur en plus.
 const CORPS={fin:{epaules:.94,taille:[.92,.92],membres:.92,ventre:0,jambes:0},moyen:{epaules:1,taille:[1,1],membres:1,ventre:0,jambes:0},costaud:{epaules:1.17,taille:[1.1,1.08],membres:1.14,ventre:.03,jambes:0},
  rond:{epaules:1.06,taille:[1.08,1.06],membres:1.08,ventre:.26,jambes:-.02},elance:{epaules:.97,taille:[.93,.93],membres:.92,ventre:0,jambes:.05}};
 // La mâchoire : ce qui élargit les quatre premiers étages du crâne, du menton aux pommettes. Rond, ovale, carré, pointu.
 const MACHOIRES=[[1.1,1.05,1.02,1.01],[1,.97,.97,.985],[1.8,1.17,1.06,1.01],[.75,.87,.94,.975]];
 // Le crâne d'un adulte est plus étroit et son menton plus fort que celui d'un enfant.
 const ADULTE=[1.35,1,.92,.935,.945,.965,.92,.94];
 // Les yeux : [largeur, hauteur, sévérité]. Ronds, amande, tombants, tirés, grands. Les sourcils : demi-épaisseur.
 const YEUX=[[1,1,0],[1.05,.86,.05],[1,.86,-.3],[1.05,.76,.3],[1.03,1.12,0]],SOURCILS=[.0135,.0185,.0095,.0225];
 const crane=d=>CRANE.map(([y,h],j)=>[y,h.map(([x,z])=>[x*(MACHOIRES[d.tete||0][j]??1)*(d.adulte?ADULTE[j]:1)*(d.cils&&j<4?.95:1),z+(d.adulte&&j===0&&z>.15?.006:0)])]);
 // La barbe, d'un seul côté : peinte dans les facettes, du favori au menton, puis la moustache.
 const BARBE=[[[.168,.06],[.26,.06],[.26,-.08],[.142,-.075]],[[.142,-.075],[.26,-.08],[.22,-.19],[.098,-.15]],[[.098,-.15],[.22,-.19],[.12,-.28],[.052,-.194]],[[0,-.19],[.052,-.194],[.12,-.28],[0,-.28]],
  [[0,-.104],[.036,-.106],[.034,-.122],[0,-.12]],[[.036,-.106],[.074,-.132],[.034,-.122]]];
 function silhouette(d){
  const c=CORPS[nom(['fin','moyen','costaud','rond','elance'],d.corps??'moyen')],a=!!d.adulte,k=a?1:((d.age??12)-11)/3,taille=1+((d.taille??2)-2)*.022,[ow,oh,sev]=YEUX[d.yeux||0];
  const epaules=(a?d.cils?.62:.67:mix(.56,.61,k))*c.epaules,torse=a?1:mix(.88,.97,k),membres=c.membres*(a?1:mix(.94,1,k)),L=(a?.98:mix(.84,.97,k))+c.jambes;
  const proportions={height:(a?1.05:mix(.94,1.01,k))*taille,head:a?.88:mix(1.17,1.04,k),neck:a?.84:.96,neckW:.7,torso:torse,shoulders:epaules,chest:.6,waist:.6,pelvis:a?.82:.84,depth:.8,upper:a?.82:.8,fore:.8,thigh:L,calf:L*1.07};
  // Le vêtement suit les épaules en haut, la taille en bas ; à l'encolure il retrouve la mesure du cou.
  const large=epaules/.6,haut=torse/.94,lisse=v=>(v=sat(v))*v*(3-2*v),C=a&&!d.cils?1.06:.98,bosse=y=>Math.exp(-(((y-.12)/.17)**2));
  const veste=([x,y,z])=>{const q=lisse((y-.1)/.3),n=lisse((y-.5)/.12),b=bosse(y)*c.ventre,t=d.cils&&a?-.1*Math.exp(-(((y-.2)/.12)**2)):0;return [x*mix(mix(c.taille[0],large,q),C,n)*(1+b*.45+t),y*haut,z*mix(mix(c.taille[1],(large+1)/2,q),C,n)*(1+(z>0?b*1.25:b*.3)+t*.6)]};
  const autourOs=k=>([x,y,z])=>[x*k,y,z*k],membre=autourOs(membres);
  return {profil:crane(d),oreille:a?.86:1,nez:a?d.cils?.86:1.12:.85,proportions,membres,carrure:{veste,bras:membre,'avant-bras':membre,cuisse:membre,jambe:membre},
   traits:{oeil:[(a?.88:1)*ow,(a?.74:1)*oh],ecart:a?.089:.098,haut:a?-.014:-.02,levres:a?-.15:-.137,sourcil:SOURCILS[d.sourcils||0]*(d.cils?.8:.95),severe:sev-.24,cils:!!d.cils},
   // Les joues marquées des anciens.
   fard:P=>[...(d.rides?[[[-1,1].flatMap(s=>[...trait([[s*.046,-.088],[s*.066,-.12]],.0032),...trait([[s*.166,-.02],[s*.186,-.035]],.0028)]),P.rose]]:[]),...(d.barbe?[[[-1,1].flatMap(s=>BARBE.map(f=>f.map(([x,y])=>[s*x,y]))),P.cheveu]]:[])]};
 }

 // ── Sur le visage.
 // Le masque de NULL : une plaque à pans, de tempe à tempe, sans autre trait que les fentes du regard.
 function masque(A,P,S,fentes=[[[.03,-.035],[.15,.012],[.155,.03],[.035,-.012]]]){
  const N=8,Y=[-.222,-.16,-.07,.02,.1,.165],p=(i,j,g=.032)=>{const a=(i-N/2)*.36;return autour(S,Y[j],a,g+(i===N/2?.012+(j===1||j===2?.014:0):0))},uv=q=>[q[0],q[1]];
  const F=(a,b,c,ao=0,tag='')=>A.tri(a,b,c,P.pierre,{ao,tag,uv:tag?[a,b,c].map(uv):null});
  for(let j=1;j<Y.length;j++)for(let i=0;i<N;i++){const [a,b,c,d]=[p(i,j-1),p(i+1,j-1),p(i,j),p(i+1,j)],ao=(i*3+j*5)%4*.06;if((i<N/2)===(j%2===0)){F(a,b,c,ao,'masque');F(c,b,d,ao,'masque')}else{F(a,b,d,ao,'masque');F(a,d,c,ao,'masque')}}
  for(let i=0;i<N;i++)for(const [j,s] of [[0,-1],[Y.length-1,1]]){const [a,b,c,d]=[p(i,j),p(i+1,j),p(i,j,-.02),p(i+1,j,-.02)];s>0?(F(a,b,c),F(c,b,d)):(F(b,a,c),F(b,c,d))}
  for(let j=1;j<Y.length;j++)for(const [i,s] of [[0,-1],[N,1]]){const [a,b,c,d]=[p(i,j-1),p(i,j),p(i,j-1,-.02),p(i,j,-.02)];s<0?(F(a,b,c),F(c,b,d)):(F(b,a,c),F(b,c,d))}
  A.lisser();for(const s of [-1,1])A.decouper('masque',fentes.map(f=>f.map(([x,y])=>[s*x,y])),P.lueur);
 }
 // ── Les hauts.
 const DEVANT=(A,l,p,o)=>A.decouper('devant',l,p,o),seul=p=>({seul:[p]});
 // Un éclat de pierre ou une pointe de tissu : une pyramide mince, de la base à la pointe.
 const eclat=(A,base,pointe,l,pal,plat=.35,o={})=>A.tube([base,base.map((v,i)=>mix(v,pointe[i],.55)),pointe],[l,l*.72,l*.04],4,pal,{plat,...o});
 // Une veste ou une blouse ouverte sur la chemise ; le bas est une nappe qui prolonge la coque.
 const OUVERTE=[[.04,.228,.2,.2],[.18,.222,.2,.196],[.32,.21,.186,.182],[.43,.198,.172,.168],[.51,.176,.142,.148],[.567,.126,.11,.116]];
 const chemisette=(A,pal,clairs)=>{buste(A,pal,{bas:-.05,large:.21,k:.93});boutons(A,clairs,0,[.4,.29,.18,.07],.0085);col(A,clairs,.02)};
 const reversLongs=(A,pal,large=.12)=>DEVANT(A,deux(s=>[[[s*.05,.62],[s*(.07+large),.5],[s*(.06+large*.7),.44],[s*.1,.14],[s*.07,.14]]]),pal,seul(A.dessus));
 const cravate=(A,pal,y=.24)=>{DEVANT(A,[[[-.02,.565],[.02,.565],[.013,.5],[-.013,.5]]],pal,{ao:.35});DEVANT(A,[[[-.013,.5],[.013,.5],[.029,y+.09],[0,y],[-.029,y+.09]]],pal)};
 Object.assign(HAUTS,{
  tablier:{manche:'retroussee',veste(A,P){
   buste(A,P.haut,{bas:-.05,large:.246,dessous:P.creux});DEVANT(A,[[[-.036,.62],[.036,.62],[0,.5]]],P.peau);
   DEVANT(A,[[[-.21,-.2],[.21,-.2],[.2,.06],[-.2,.06]],[[-.2,.06],[.2,.06],[.135,.16],[-.135,.16]],[[-.135,.16],[.135,.16],[.12,.385],[-.12,.385]]],P.accent);DEVANT(A,[rect(-.12,.12,.36,.386)],P.accentSombre,seul(P.accent));for(const t of ['devant','dos'])A.decouper(t,deux(s=>trait([[s*.105,.38],[s*(t==='dos'?-.02:.09),.62]],.0165)),P.accent,seul(P.haut));
   DEVANT(A,[rect(-.085,.085,.05,.17)],P.accent,{ao:.2});DEVANT(A,[...trait([[-.085,.17],[.085,.17]],.0045),...trait([[0,.05],[0,.17]],.003)],P.accentSombre,seul(P.accent));col(A,P.hautClair,.02);
   A.hull([[-.02,.22,.185],[-.02,.256,.216],[.028,.251,.212],[.03,.21,.18]].map(([y,x,z])=>A.ring(y,x,z,0,.002,12)),P.accentSombre,{bas:false,haut:false});
   for(const s of [-1,1]){A.ruban([[0,.005,-.215],[s*.06,.045,-.25],[s*.1,.0,-.235]],[.012,.034,.014],.012,[0,0,1],P.accentSombre);A.ruban([[0,.0,-.22],[s*.035,-.1,-.25],[s*.05,-.19,-.255]],[.012,.02,.024],.008,[0,0,1],P.accentSombre)}},
   nappes:P=>[pan(etoffes.pan({y:-.005,z:.222,bas:-.4,larg:k=>.18+.035*k,n:7,rangs:4,avance:.05}),P.accent,P.accentSombre,(i,j)=>j===4?.22:i%3===1?.12:0)]},
  blouse:{manche:'droite',poignet:'haut',veste(A,P){
   chemisette(A,P.accent,P.craie);ouverte(A,OUVERTE,.5,P.haut,P.creux);A.dessus=P.haut;reversLongs(A,P.hautClair,.1);DEVANT(A,[rect(.125,.19,.26,.35)],P.haut,{ao:.24});DEVANT(A,[rect(.125,.19,.338,.35)],P.creux,seul(P.haut));
   for(const [x,c] of [[.145,0x2a6fd8],[.168,0xe8483a]])A.tube([[x,.33,.185],[x+.002,.4,.18]],[.0085,.0085],4,tissu(c));A.decouper('dos',trait([[-.3,.12],[.3,.12]],.011),P.creux,seul(P.haut))},
   nappes:P=>[pan(etoffes.manteau({haut:OUVERTE[0],ouvre:.5,ouvreBas:.62,bas:-.5,ample:1.3,n:13,rangs:6,fente:2,tenue:.03}),P.haut,P.creux)]},
  // L'imperméable de quelqu'un qui préfère passer inaperçu : col relevé, ceinture serrée.
  impermeable:{manche:'droite',poignet:'hautSombre',veste(A,P){
   chemisette(A,P.accent,P.craie);cravate(A,P.nuit);ouverte(A,OUVERTE,.42,P.haut,P.creux);A.dessus=P.haut;reversLongs(A,P.hautClair,.12);DEVANT(A,deux(s=>[[[s*.24,.44],[s*.14,.4],[s*.12,.5],[s*.24,.56]]]),P.haut,{ao:.2,...seul(P.haut)});
   A.hull([[.07,.2,.17],[.075,.236,.211],[.135,.232,.21],[.14,.2,.17]].map(([y,x,z])=>A.ring(y,x,z,0,0,12)),P.hautSombre,{bas:false,haut:false});A.tube([[-.04,.105,.206],[.03,.105,.212]],[.034,.034],4,P.cuir,{plat:.5});A.ruban([[.0,.1,.222],[.035,.02,.24],[.04,-.08,.25]],[.02,.022,.024],.008,[0,0,1],P.hautSombre)},
   nappes:P=>[pan(etoffes.manteau({haut:OUVERTE[0],ouvre:.42,ouvreBas:.5,bas:-.58,ample:1.32,n:13,rangs:6,fente:2,tenue:.03}),P.haut,P.creux)]},
  // Le costume sombre de Genji : une seule couleur d'or, la cravate et la pochette.
  costume:{manche:'droite',poignet:'craie',veste(A,P){
   buste(A,P.haut,{bas:-.11,large:.254,dessous:P.creux});DEVANT(A,[[[-.075,.63],[.075,.63],[0,.2]]],P.craie);DEVANT(A,[[[-.075,.44],[.075,.44],[0,.15]]],P.hautSombre,seul(P.craie));cravate(A,P.accent,.28);
   DEVANT(A,deux(s=>[[[s*.068,.63],[s*.15,.545],[s*.128,.5],[s*.145,.475],[s*.003,.17]]]),P.hautClair,seul(P.haut));DEVANT(A,trait([[0,.17],[.02,-.14]],.004),P.creux);DEVANT(A,deux(s=>[rect(s>0?.08:-.17,s>0?.17:-.08,.02,.036)]),P.hautClair,seul(P.haut));DEVANT(A,[[[-.16,.395],[-.105,.395],[-.115,.43],[-.135,.42],[-.15,.436]]],P.accent);boutons(A,P.accent,.024,[.13,.03],.0115);A.decouper('dos',trait([[0,.2],[0,-.12]],.0035),P.creux);col(A,P.craie,.0)}},
  // La veste de la directrice : un châle clair, une étoile d'or, la taille marquée.
  tailleur:{manche:'droite',poignet:'accent',veste(A,P){
   buste(A,P.haut,{bas:-.09,large:.25,k:.98,dessous:P.creux});DEVANT(A,[[[-.07,.63],[.07,.63],[0,.33]]],P.craie);DEVANT(A,deux(s=>[[[s*.062,.63],[s*.125,.57],[s*.12,.44],[s*.004,.29]]]),P.hautClair,seul(P.haut));DEVANT(A,deux(s=>trait([[s*.128,.575],[s*.123,.44],[s*.002,.285]],.005)),P.accent);
   DEVANT(A,trait([[0,.29],[.012,-.12]],.004),P.creux);boutons(A,P.accent,.03,[.22,.13,-.02],.0125);DEVANT(A,ETOILE(-.15,.4,.05,.04,.012),P.accent);partout(A,bandes([[.045,.07]]),P.hautSombre,seul(P.haut));partout(A,bandes([[-.092,-.076]]),P.accent);
   A.hull([cou(.57,.098,.0),cou(.615,.1,.02),cou(.655,.092,.02),cou(.655,.078,.02)],P.craie,{bas:false,haut:false});A.tube([[-.02,.6,.098],[0,.592,.112],[.02,.6,.098]],[.012,.022,.012],5,P.accent)}},
  cardigan:{manche:'longue',poignet:'hautSombre',veste(A,P){
   buste(A,P.accent,{bas:-.03,large:.215,k:.93});encolure(A,P.accent);ouverte(A,[[-.08,.246,.212,.212],[-.035,.254,.22,.22],[.14,.238,.208,.204],[.3,.22,.194,.188],[.43,.198,.17,.166],[.52,.168,.136,.14],[.572,.122,.106,.112]],.34,P.haut,P.creux);
   partout(A,bandes([[-.12,-.036]]),P.hautSombre,seul(P.haut));DEVANT(A,deux(s=>[[[s*.05,.62],[s*.11,.6],[s*.115,.34],[s*.1,-.1],[s*.05,-.1]]]),P.hautSombre,seul(P.haut));boutons(A,P.craie,-.086,[.3,.18,.06],.01)}},
 });

 // ── NULL. Leur Spark a été arraché : une pierre noire, un tissu déchiré, la lueur violette qui passe par les fentes.
 // Une cape ou un tabard de pierre dont le dernier rang luit.
 const lambeau=(coupe,P,n)=>pan(coupe,(i,j)=>j===n?P.lueur:P.pierre,(i,j)=>j===n?P.lueur:P.accentSombre,(i,j)=>(i+j)%2?.16:0);
 const JAMBES_FINES=[[-.18,.05],[-.08,.092],[.05,.106],[.35,.106],[.65,.088],[1.04,.076]];
 Object.assign(HAUTS,{
  // La sprinteuse : tout pointe vers l'arrière, comme si elle courait déjà.
  null1:{gant:'pierre',veste(A,P){
   buste(A,P.haut,{bas:-.03,large:.222,k:.95,dessous:P.pierre});partout(A,deux(s=>[rect(s>0?.14:-.3,s>0?.3:-.14,-.2,.5)]),P.pierre);
   // Le vide au cœur : un losange ouvert d'où partent les fêlures.
   DEVANT(A,[[[0,.5],[.064,.4],[0,.27],[-.064,.4]]],P.pierre);DEVANT(A,[[[0,.47],[.04,.4],[0,.31],[-.04,.4]]],P.lueur);DEVANT(A,[...trait([[.03,.36],[.09,.26],[.065,.17],[.13,.03]],.0065),...trait([[-.035,.37],[-.11,.31],[-.1,.2]],.0055),...trait([[.04,.44],[.13,.52]],.005)],P.lueur);
   A.hull([[-.0,.2,.17],[.0,.234,.2],[.06,.228,.196],[.065,.19,.16]].map(([y,x,z])=>A.ring(y,x,z,0,0,12)),P.pierre,{bas:false,haut:false});A.ruban([[-.05,.03,.206],[.05,.03,.206]],[.012,.012],.008,[0,0,1],P.lueur);
   // Un col d'éclats, de plus en plus hauts vers l'arrière.
   for(let i=0;i<9;i++){const a=.75+i*(TAU-1.5)/8,k=(1-cos(a))/2;eclat(A,[.12*sin(a),.55,.115*cos(a)],[(.2+.1*k)*sin(a),.66+.1*k+.1*k*k+(i%2?.04:0),(.18+.13*k)*cos(a)],.052,i%2?P.accentSombre:P.pierre,.4)}},
   bras(A,P,s){tuyau(A,[[-.24,.045],[-.17,.086],[-.02,.106],[.3,.1],[.7,.09],[1.1,.08],[1.2,.05]],P.haut,s);A.lisser();A.decouper('tissu',[rect(-.02,.02,.1,1.2)],P.lueur);if(s<0)for(let k=0;k<3;k++)eclat(A,[0,-.12+k*.13,-s*.06],[.04,-.2+k*.15,-s*(.28-.03*k)],.085,k%2?P.accentSombre:P.pierre,.5)},
   avant(A,P,s){tuyau(A,[[-.2,.05],[-.1,.084],[.1,.09],[.55,.076],[.9,.062],[1.04,.058]],P.haut,s);tuyau(A,[[.12,.07],[.14,.1],[.5,.094],[.86,.078],[.88,.05]],P.pierre,s,{bas:false,haut:false});A.lisser();A.decouper('tissu',bandes([[.78,.82]]),P.lueur,seul(P.pierre));eclat(A,[.05,.3,0],[.17,-.06,0],.05,P.pierre,.4)},
   tete(A,P,S){masque(A,P,S,[[[.026,-.052],[.158,.024],[.166,.046],[.03,-.026]]]);for(const s of [-1,1]){eclat(A,autour(S,.03,s*1.45,.01),[s*.31,.19,-.3],.06,P.pierre,.35);eclat(A,autour(S,-.09,s*1.45,.01),[s*.28,-.06,-.27],.045,P.accentSombre,.35)}},
   // Le pan déchiré : cousu de l'épaule droite au milieu du dos, il s'effiloche en pointes inégales.
   nappes:P=>{const n=9,rangs=6;return [lambeau({grille:Array.from({length:rangs+1},(_,j)=>Array.from({length:n},(_,i)=>{const k=j/rangs,u=i/(n-1),L=.86+(i%2?.2:-.08)+.14*sin(i*2.3),a=mix(PI*.66,PI*1.5,u);return [mix(.2,.34,k)*sin(a),.53-L*k-.03*abs(u-.45),mix(.19,.36,k)*cos(a)]})),tenue:.006,air:1.25,ep:.014},P,rangs)]}},
  // Le gardien : une forteresse. Épaulières, plastron, poings blindés, un seul œil.
  null2:{gant:'pierre',veste(A,P){
   buste(A,P.haut,{bas:-.05,large:.25,k:1.06,dessous:P.pierre});for(const t of ['devant','dos']){const m=t==='dos'?-1:1;A.decouper(t,deux(s=>[[[s*.022,.55],[s*.15,.57],[s*.215,.44],[s*.185,.3],[s*.022,.26]],[[s*.03,.235],[s*.18,.28],[s*.16,.13],[s*.03,.1]]]),P.pierre,{ao:.02});A.decouper(t,trait([[0,.6],[0,.08]],.008),P.lueur);if(m>0)A.decouper(t,[[[0,.5],[.055,.41],[0,.32],[-.055,.41]]],P.lueur)}
   A.hull([[-.07,.22,.19],[-.066,.262,.224],[.04,.255,.218],[.045,.21,.18]].map(([y,x,z])=>A.ring(y,x,z,0,.002,12)),P.pierre,{bas:false,haut:false,ao:(i,j)=>i%3?.1:0});A.tube([[-.055,-.012,.226],[.055,-.012,.226]],[.05,.05],4,P.accentSombre,{plat:.5,tour:0});A.ruban([[-.026,-.012,.256],[.026,-.012,.256]],[.017,.017],.006,[0,0,1],P.lueur);
   // Le gorgerin : trois plaques hautes, ouvert devant.
   ouverte(A,[[.52,.17,.13,.15],[.62,.185,.15,.175],[.7,.165,.14,.17]],.5,P.pierre,P.accentSombre)},
   bras(A,P,s){tuyau(A,[[-.24,.045],[-.17,.1],[-.02,.124],[.3,.124],[.7,.12,.02],[1.1,.1],[1.2,.05]],P.haut,s);
    // Épaulière carrée, débordante, fendue d'une lueur.
    tuyau(A,[[-.3,.08],[-.26,.16],[-.1,.2],[.12,.196],[.2,.172],[.205,.12]],P.pierre,s,{ao:(i,j)=>(i*3+j)%4*.08});A.lisser();A.decouper('tissu',bandes([[.02,.06]]),P.lueur,seul(P.pierre));tuyau(A,[[.18,.12],[.2,.158],[.38,.154],[.4,.12]],P.pierre,s,{ao:(i,j)=>(i+j)%2*.14});for(const x of [-.07,.07])eclat(A,[x,-.2,-s*.1],[x*1.5,-.36,-s*.2],.055,P.pierre,.7)},
   avant(A,P,s){tuyau(A,NU.avant.map(([y,r])=>[y,r*1.15]),P.haut,s);tuyau(A,[[.04,.1],[.08,.128],[.4,.144],[.8,.138],[.94,.118],[.95,.08]],P.pierre,s,{ao:(i,j)=>(i+j)%4*.07});A.lisser();A.decouper('tissu',[...bandes([[.45,.5]]),rect(-.012,.012,.5,.86)],P.lueur,seul(P.pierre))},
   tete(A,P,S){masque(A,P,S,[[[0,-.03],[.09,-.024],[.09,0],[0,-.006]],[[.09,-.024],[.142,0],[.142,.014],[.09,0]]]);const z=autour(S,-.015,0,.05);A.tube([[0,-.018,z[2]-.01],[0,-.018,z[2]+.022]],[.044,.036],8,P.accentSombre);A.tube([[0,-.018,z[2]+.02],[0,-.018,z[2]+.028]],[.022,.019],8,P.lueur);
    // Le heaume : arcade lourde, crête basse, protège-nuque.
    const N=14,an=(y,g,f=()=>0)=>Array.from({length:N},(_,i)=>{const a=(i-.5)*TAU/N;return autour(S,y+f(a),a,g)}),front=k=>a=>k*sat((cos(a)-.25)/.25);
    A.hull([an(-.19,.02,front(.25)),an(-.185,.05,front(.255)),an(.03,.058,front(.06)),an(.16,.05),...[[.275,.19],[.325,.11]].map(([y,r])=>Array.from({length:N},(_,i)=>{const a=(i-.5)*TAU/N;return [r*sin(a),y,r*1.1*cos(a)-.012]}))],P.pierre,{bas:false,ao:(i,j)=>(i*3+j*2)%4*.07});
    A.ruban([[0,.2,.235],[0,.33,.12],[0,.35,-.06],[0,.24,-.25]],[.05,.06,.06,.04],.022,[1,0,0],P.accentSombre);for(const s of [-1,1])eclat(A,[s*.2,.09,.0],[s*.3,.36,-.05],.06,P.pierre,.5)},
   nappes:P=>[1,-1].map(s=>lambeau(etoffes.pan({s,y:-.03,z:.232,bas:-.72,larg:k=>.125-.015*k,n:5,rangs:7,avance:.07,tenue:.008,ep:.016}),P,7))},
  // Ohm : une capuche relevée, bordée d'une lueur, sur un masque lisse.
  cagoule:{gant:'main',manche:'longue',poignet:'hautSombre',veste(A,P){HAUTS.sport.veste(A,{...P,accent:P.hautSombre,craie:P.lueur});for(const s of [-1,1])A.tube([[s*.05,.55,.13],[s*.055,.44,.2],[s*.052,.33,.215]],[.008,.009,.011],4,P.lueur)},
   tete(A,P,S){const N=14,an=(y,g,av,f=1)=>Array.from({length:N},(_,i)=>{const a=(i-.5)*TAU/N,q=autour(S,min(y,.26),a,g);return [q[0]*f,y,q[2]*f+av]});
    // Le capuchon : une coque ouverte sur le visage, du cou au sommet, plus profonde derrière.
    const R=[[-.3,.05,-.01],[-.2,.075,-.012],[-.05,.082,-.02],[.06,.08,-.02],[.14,.078,-.02],[.285,.1,-.02,.8],[.34,.07,-.03,.45]].map(r=>an(...r));const O=1;
    for(let j=1;j<R.length;j++)for(let i=0;i<N;i++){const l=(i+1)%N,ouvert=j<5&&(i<=O||i>=N-O+0||i===N-1);if(ouvert)continue;const [a,b,c,d]=[R[j-1][i],R[j-1][l],R[j][i],R[j][l]],ao=(i+j)%3===0?.16:0;A.tri(a,b,c,P.haut,{ao});A.tri(c,b,d,P.haut,{ao});A.tri(b,a,c,P.hautSombre,{ao:.4});A.tri(b,c,d,P.hautSombre,{ao:.4})}
    const top=R.at(-1),m=top.reduce((s,p)=>s.map((v,k)=>v+p[k]/N),[0,.012,0]);top.forEach((p,i)=>A.tri(m,p,top[(i+1)%N],P.haut));
    // Le bord : un liseré qui luit, d'une joue à l'autre en passant par le front.
    const g=R.slice(0,5).map(r=>r[O+1]),d=R.slice(0,5).map(r=>r[N-O-0]);A.tube([...g,...[0,1].map(i=>R[4][1-i]),...d.reverse()],Array(g.length*2+2).fill(.013),4,P.lueur)}}
 });
 // ── Alessia, l'artiste, d'après ses planches (dossier du projet : alessia/reference) : gilet vert à col d'or, manches bouffantes rayées, foulard rouge, pantalon évasé, de la peinture partout.
 const ROUGE=tissu(0xd8432f),CREME=tissu(0xfbe6cc),PLIS=tissu(0x14a573),TACHES=[0x2a5ae0,0xf02a9a,0x1fc8a4,0xffd23a,0x8a48b8].map(tissu);
 // Une éclaboussure : un cœur et des giclures. t : l'étiquette à tacher.
 const tache=(A,t,x,y,r,i,o)=>A.decouper(t,[rond(x,y,r*.8,r*.6,6,i),...[0,1].flatMap(k=>{const a=i*1.7+k*2.3,l=r*1.5;return trait([[x,y],[x+l*cos(a),y+l*sin(a)]],r*.24)})],TACHES[i%5],o);
 Object.assign(HAUTS,{
  artiste:{veste(A,P){
   A.hull([[-.055,.214,.178],[.0,.2,.166],[.09,.176,.148],[.19,.166,.146,.004],[.3,.182,.166,.01],[.4,.19,.164,.008],[.5,.166,.13],[.56,.118,.1]].map(([y,x,z,c=0],j)=>A.ring(y,x,z,0,c,12)),P.haut,{bas:false,haut:false,...FACES,ao:(i,j)=>j>1&&i%4===1?.12:0});A.lisser();const g=seul(P.haut);
   DEVANT(A,[[[-.085,.62],[.085,.62],[.05,.36],[-.05,.36]],[[-.05,.36],[.05,.36],[0,.25]]],P.peau);DEVANT(A,deux(s=>trait([[s*.09,.62],[s*.053,.36],[0,.24]],.009)),P.accent);
   DEVANT(A,[[[0,.17],[.045,-.1],[-.045,-.1]]],CREME);DEVANT(A,deux(s=>trait([[0,.17],[s*.047,-.1]],.007)),P.accent);A.decouper('dos',[rond(0,.32,.13,.17,10)],CREME,g);A.decouper('dos',[[[-.05,.12],[.05,.12],[.03,.2],[-.03,.2]],[[-.03,.02],[.03,.02],[.05,.13],[-.05,.13]]],CREME,g);
   // Le soleil de son dos.
   A.decouper('dos',Array.from({length:8},(_,i)=>{const a=i*TAU/8,p=(r,b)=>[r*cos(a+b),.33+r*sin(a+b)];return [p(.045,-.22),p(.085,-.16),p(.118,.1),p(.045,.22)]}),ROUGE);A.decouper('dos',[rond(0,.33,.034,.034,8)],P.accent);
   tache(A,'devant',-.12,.0,.03,4,g);tache(A,'devant',.13,.03,.026,2,g);
   // La broche, le col dressé, le foulard noué à sa droite.
   A.tube([[0,.225,.15],[0,.225,.185]],[.036,.024],7,ROUGE);for(const [a,l] of [[.35,.09],[-.35,.09],[PI-.35,.09],[PI+.35,.09]])A.tube([[.025*cos(a),.225+.03*sin(a),.158],[l*cos(a),.225+l*sin(a)*.8,.15]],[.015,.01],4,P.accent);
   const c=(y,r,h,o)=>colonnes(11,o).map((a,i)=>[r*sin(a),y+h*(1-abs(i-5)/5*.35),r*.94*cos(a)]),R=[c(.5,.125,.03,.8),c(.56,.14,.06,.86),c(.6,.19,.1,.95)];for(let j=1;j<3;j++)for(let i=0;i<10;i++){const [a,b,d,e]=[R[j-1][i],R[j-1][i+1],R[j][i],R[j][i+1]];A.tri(a,b,d,P.haut);A.tri(d,b,e,P.haut);A.tri(b,a,d,P.haut,{ao:.3});A.tri(b,d,e,P.haut,{ao:.3})}A.tube([R[0][0],R[1][0],...R[2],R[1][10],R[0][10]],Array(15).fill(.011),4,P.accent);
   A.hull([[-.075,.2,.17],[-.07,.232,.196],[-.0,.214,.182],[.005,.18,.15]].map(([y,x,z],j)=>A.ring(y,x,z,0,0,12,.02,j)),ROUGE,{bas:false,haut:false,ao:(i,j)=>i%3===1?.2:0});A.tube([[-.2,-.075,.09],[-.235,-.03,.1],[-.22,.02,.085]],[.034,.055,.03],6,ROUGE,{ao:(k,j)=>k%2*.2})},
   bras(A,P,s){tuyau(A,NU.bras,P.peau,s);tuyau(A,[[-.22,.045],[-.15,.1],[.0,.142],[.25,.168],[.5,.17],[.68,.135],[.74,.1]],CREME,s,{ao:(i,j)=>i%2?.14:0});A.lisser();A.decouper('tissu',[-.115,-.04,.04,.115].map(x=>rect(x-.011,x+.011,-.3,.8)),ROUGE);tache(A,'tissu',s*.03,.3,.05,s>0?0:1);tache(A,'tissu',-s*.07,.52,.04,s>0?1:4);
    tuyau(A,[[.68,.1],[.7,.118],[.86,.12],[.88,.1]],P.haut,s,{ao:(i)=>i%2*.12});for(let i=0;i<4;i++){const a=i*PI/2+.4;A.tube([[.118*cos(a),.745,.112*sin(a)],[.122*cos(a),.82,.116*sin(a)]],[.02,.012],4,P.accent)}},
   avant(A,P,s){tuyau(A,NU.avant,P.peau,s);tuyau(A,[[.4,.06],[.42,.079],[.62,.072],[.84,.064],[.86,.045]],P.craie,s,{ao:(i,j)=>.12+(i%2)*.1});for(const [y,r] of [[.42,.08],[.56,.076],[.7,.071],[.84,.066]])tuyau(A,[[y-.02,r-.01],[y-.012,r+.004],[y+.012,r+.004],[y+.02,r-.01]],P.accent,s,{bas:false,haut:false})},
   fard:P=>[[[rond(-.125,-.075,.022,.016,6),...trait([[-.15,-.06],[-.1,-.092]],.006),...trait([[-.13,-.1],[-.118,-.05]],.005)],TACHES[2]]],
   // Les pinceaux plantés dans le chignon, la longue mèche ondulée à sa gauche.
   tete(A,P,S){A.hull([[-.12,.06],[-.07,.15],[.02,.185],[.1,.16],[.155,.07]].map(([y,r],j)=>A.ring(y,r*1.12,r*.8,0,-.245,9,.03,j)),P.cheveu,{ao:(i,j)=>(i+j)%3===1?.14:0});for(const [x,y,z] of [[-.33,.31,-.25],[-.39,.16,-.28]]){const b=[-.1,.06,-.27],q=(k)=>b.map((v,i)=>mix(v,[x,y,z][i],k));A.tube([q(0),q(.45)],[.011,.013],5,P.soulier);A.tube([q(.45),q(.78)],[.015,.015],5,P.accent);A.tube([q(.76),q(.9),q(1.08)],[.014,.026,.002],5,PLIS)}
    morceau(A,[[.06,.27,.12],[.17,.2,.16],[.215,.06,.13],[.225,-.08,.12],[.27,-.17,.13],[.235,-.26,.14],[.27,-.34,.13],[.25,-.42,.12]],.05,.034,P.cheveu,{forme:[.6,1,.95,.85,.8,.7,.5,.05],libre:.5});morceau(A,[[.02,.29,.1],[-.1,.25,.2],[-.19,.12,.17],[-.215,-.02,.12]],.062,.036,P.cheveu,{forme:[.6,1,.9,.5,.05],libre:.25});morceau(A,[[-.02,.31,.02],[.08,.31,.13],[.15,.23,.17],[.17,.14,.17]],.07,.04,P.cheveu,{forme:[.5,1,.9,.4],libre:.1})},
   nappes:()=>[[-.205,.1,-.5,.052],[-.23,.02,-.34,.045]].map(([x,z,bas,l])=>pan(etoffes.pan({x,y:-.04,z,bas,larg:k=>l*(1+.5*sin(k*PI*.8)-.75*k*k),n:4,rangs:5,avance:.03,biais:-.04,tenue:.01,ep:.012,sorti:[-.9,.4]}),ROUGE,ROUGE,(i,j)=>i%2?.22:0))}
 });
 BAS.evase={cuisse(A,P,s){jambes(A,[[-.13,.05],[-.05,.092],[.08,.118],[.35,.122],[.7,.112],[1.04,.108],[1.12,.07]],P.bas,s,{ao:(i,j)=>i%3===1?.12:0});A.lisser();tache(A,'tissu',.02,.42,.07,s>0?0:1);tache(A,'tissu',-.05,.7,.045,s>0?2:4)},
  // Un soufflet vert plissé s'ouvre du genou à l'ourlet, sur le côté.
  jambe(A,P,s){jambes(A,[[.8,.066],[1.04,.07]],P.soulier,s,{ao:.3});const d=dehors(s);A.hull([[-.16,.05],[-.08,.094],[.05,.108],[.3,.116],[.6,.136],[.94,.176],[.945,.14]].map(([y,r],j)=>A.ring(y,r*1.04,r,0,0,16).map(([x,h,z],i)=>{const k=sat((y-.1)/.85),a=(i-.5)*TAU/16,o=max(0,-s*cos(a))**2*k*.35;return [x*(1+o*.6),h,z*(1+o)]})),(i,j)=>j>2&&plis(i,s)?PLIS:P.bas,{haut:false,...LONG,ao:(i,j)=>j===6?.6:plis(i,s)?(i%2?.3:0):i%5===2?.12:0});A.lisser();tache(A,'tissu',.05,.55,.045,3,seul(P.bas));tache(A,'tissu',-.06,.78,.04,1,seul(P.bas));const z=-s*.12;A.tube([[0,.06,z*.98],[0,.13,z*1.12],[0,.19,z*1.1]],[.004,.022,.01],5,P.accent)}};
 const dehors=s=>s>0?8:0,plis=(i,s)=>{const q=abs(i-dehors(s));return min(q,16-q)<=2};
 // Jambières et tibias de pierre.
 Object.assign(BAS,{
  sprint:{cuisse(A,P,s){jambes(A,[[-.13,.05],[-.05,.086],[.08,.112],[.4,.112],[.75,.096],[1.04,.09],[1.12,.06]],P.bas,s,{ao:(i,j)=>j>3?.16:0});A.lisser();A.decouper('tissu',[[[-.2,.3],[.2,.55],[.2,.66],[-.2,.44]]],P.basSombre)},jambe(A,P,s){jambes(A,JAMBES_FINES,P.bas,s);jambes(A,[[-.16,.07,0],[-.15,.108,0],[.1,.12,0],[.5,.104,0],[.9,.092,0],[.91,.06,0]],P.pierre,s,{bas:false,haut:false,ao:(i,j)=>(i+j)%4*.07});A.lisser();A.decouper('tissu',trait([[.0,-.05],[.03,.4],[-.01,.8]],.009),P.lueur,seul(P.pierre));eclat(A,[-.06,.16,0],[-.24,-.06,0],.05,P.pierre,.5)}},
  armure:{cuisse(A,P,s){jambes(A,[[-.13,.05],[-.05,.09],[.08,.12],[.32,.136],[.66,.13],[1.04,.12],[1.12,.08]],P.bas,s,{ao:(i,j)=>i%3===1?.18:0});A.gaine([[.1,.05],[.16,.085],[.6,.085],[.72,.05]].map(([y,w])=>[[.112,-w],[.15,-w*.7],[.15,w*.7],[.112,w]].map(([x,z])=>V(x,y,z))),P.pierre)},
   jambe(A,P,s){jambes(A,JAMBES_FINES.map(([y,r])=>[y,r*1.1]),P.bas,s);jambes(A,[[.06,.1,0],[.1,.134,0],[.3,.142,0],[.7,.13,0],[.98,.124,0],[1,.09,0]],P.pierre,s,{ao:(i,j)=>(i*3+j)%4*.07});A.lisser();A.decouper('tissu',trait([[0,.2],[0,.78]],.011),P.lueur,seul(P.pierre));A.gaine([[-.18,.04],[-.12,.08],[.06,.08],[.12,.04]].map(([y,w])=>[[.1,-w],[.15,-w*.6],[.15,w*.6],[.1,w]].map(([x,z])=>V(x,y,z))),P.pierre)}}
 });

 // ── Les bas et les souliers des adultes.
 Object.assign(BAS,{
  droit:{cuisse(A,P,s){jambes(A,[[-.13,.05],[-.05,.086],[.08,.114],[.32,.126],[.66,.12],[.92,.115,.015],[1.04,.11],[1.12,.08]],P.bas,s,{ao:(i,j)=>j===5&&i%3===1?.22:0})},
   jambe(A,P,s,nu){jambes(A,[[.8,.066],[1.04,.066]],nu?P.peau:P.nuit,s,{ao:.3});jambes(A,[[-.18,.05],[-.08,.094],[.05,.11],[.35,.113],[.62,.112,.015],[.8,.124,.03],[.885,.122,.02],[.89,.09]],P.bas,s,{haut:false,ao:(i,j)=>j===7?.6:j===5&&i%3===1?.26:j===2&&i%4===1?.16:0})}},
  longue:{cuisse(A,P,s){jambes(A,[[-.13,.05],[-.05,.09],[.1,.108],[.6,.096],[1.02,.082],[1.1,.05]],P.bas,s,{ao:.2})},jambe(A,P,s,nu){jambes(A,MOLLET,P.peau,s);if(!nu){jambes(A,[[.6,.06,0],[.596,.084,0],...MOLLET.slice(5).map(([y,r])=>[y,r+.007,0])],P.basSombre,s,{bas:false})}},
   nappes:P=>[pan(etoffes.jupe({y:.02,w:.212,av:.182,bas:-.56,ample:1.42,n:16,rangs:6,tenue:.03}),P.bas,P.basSombre,(i,j)=>(i%2?.2:-.04)+(j===6?.1:0))]}
 });
 // Un soulier de ville : semelle mince, tige lisse, un bout rapporté.
 PIEDS.ville=(A,P)=>{
  const sol=()=>-.078;A.hull([tour(-.119,.95),tour(-.112,1.01),tour(-.082,1.01),tour(sol,.95)],P.soulierSombre,{haut:false,ao:(i,j)=>j===1?.2:0});tige(A,sol,P.soulier);A.decouper('cote',[...trait([[.15,-.08],[.17,.06]],.0045),...trait([[-.07,-.08],[-.02,.08]],.0045)],P.soulierSombre);
  cheville(A,[[.08,.088,.084],[.125,.08,.077],[.14,.082,.079],[.141,.062,.06]],P.soulier,P.soulierSombre);A.tube([[.15,.01,0],[.1,.08,0],[.086,.15,0]],[.044,.05,.044],4,P.soulier);lacets(A,P.soulierSombre,3,.17,.026,.03,.03,.044)};
 return {silhouette,masque};
})();
