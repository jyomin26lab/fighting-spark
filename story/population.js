'use strict';
// HISTOIRE, LA POPULATION. Qui l'on croise en plus des personnages de habitants.js : où, tourné vers quoi, occupé à quoi, habillé comment.
// Ajouter quelqu'un : une ligne ici, une voix dans paroles.js, ses textes dans locales/. Une quête : une ligne dans quetes.js.
//   [id, x, z, direction, geste, 'silhouette', {options}]
//   silhouette : mots de VETEMENTS dans n'importe quel ordre, un âge pour un enfant, c7 cheveux, p3 peau, t1 tête, y2 yeux, i4 iris, puis les teintes haut, accent, bas, chaussures.
//   options : si (condition), jour (rentre chez lui le soir), nuit (dehors même quand l'histoire vide les rues), et tout ce qu'accepte un habitant (extra, outil, path…).
const population=(()=>{
 const {jouet,spark,eclair}=distribution,{PI,sin,cos,floor,abs,min,max}=Math,S=-PI/2,N=PI/2,E=0,O=PI,TAU=PI*2,noise=monde.noise,shade=monde.shade;
 const q=k=>recit.P.drapeaux['q_'+k]||0;
 const MOTS={corps:['fin','moyen','costaud','rond','elance'],coiffure:['court','epis','ebouriffe','carre','long','queue','couettes','afro','boucle','tresses','chignon','rase','meche'],
  haut:['tee','capuche','sport','chemise','debardeur','raye','bombers','uniforme','kimono','technique','teddy','basket','rugby','blouse','tablier'],bas:['short','pantalon','jogging','jupe','bermuda'],
  chaussures:['basses','montantes','bottines','course','sandales'],accessoire:['lunettes','rondes','casquette','bandeau','casque','barrettes','echarpe','bonnet','visiere','nageur']};
 const LETTRES={c:'cheveux',p:'peau',t:'tete',y:'yeux',i:'iris'};
 const fiche=(id,texte)=>{const o={},l=[];for(const m of texte.split(' ')){if(m[0]==='#')l.push(m);else if(/^\d+$/.test(m))o.age=+m;else if(m==='barbe'||m==='cils')o[m]=1;else if(/^[a-z]\d+$/.test(m))o[LETTRES[m[0]]]=+m.slice(1);else o[Object.keys(MOTS).find(k=>MOTS[k].includes(m))]=m}
  if(l.length)o.teintes=Object.fromEntries(['haut','accent','bas','chaussures'].map((k,i)=>[k,l[i]]).filter(q=>q[1]));
  return distribution.passant([...id].reduce((s,c)=>(s*31+c.charCodeAt(0))%997,7),{adulte:!o.age,accessoire:0,palette:0,...o})};

 // ── Ce qu'ils tiennent, ce qui flotte autour d'eux.
 const BOIS=0x9a6a3a,objets={
  canne(h,t){const o=jouet(h,'canne',b=>{b.bar([.45,.55,.3],[2.1,1.75,.3],.035,BOIS,.015);b.bar([2.1,1.75,.3],[2.12,-1.6,.3],.008,0xf4f4f4)}),f=jouet(h,'flotteur',b=>b.blob(0,0,0,.07,.07,.07,0xe8402a,1,0));o.rotation.z=.02*sin(t*1.3);f.position.set(2.12,-1.62+.04*sin(t*2),.3)},
  nuage(h,t){const o=jouet(h,'nuage',b=>{for(const [x,y,z,r] of [[0,0,0,.42],[-.35,-.04,.1,.3],[.36,-.03,-.06,.32],[.05,.16,.1,.3]])b.blob(x,y,z,r*1.15,r*.7,r,0xdfe6f2,x*9+3,.12)});o.position.set(0,3.15+.06*sin(t*1.4),0);
   for(let i=0;i<7;i++){const g=jouet(h,'goutte'+i,b=>b.bar([0,0,0],[0,.16,0],.022,0x6ab8ea)),u=(t*1.5+i*.37)%1;g.position.set(.42*sin(i*2.4),2.95-2.9*u,.34*cos(i*2.4))}},
  echecs(h){jouet(h,'echecs',b=>{b.cyl(.95,0,0,.2,.07,.6,6,0x4a4a5a);b.box(.95,.6,0,.86,.07,.86,BOIS);for(let i=0;i<6;i++)for(let j=0;j<6;j++)if((i+j)%2)b.box(.63+i*.128,.672,-.32+j*.128,.128,.006,.128,0x3a2a20);for(const [i,j,c,H] of [[0,1,1,.16],[0,4,1,.2],[1,2,1,.12],[2,3,1,.12],[5,1,0,.2],[5,3,0,.16],[4,2,0,.12],[3,4,0,.12]])b.cyl(.63+i*.128,.675,-.32+j*.128,.045,.025,H,6,c?0xfff4e0:0x26202e)})},
  chaussettes(h,t){for(const s of [0,1]){const o=jouet(h,'chaussette'+s,b=>{b.box(0,0,0,.1,.24,.09,s?0xff7a5a:0xff8a5a);b.box(.06,0,0,.2,.09,.09,0xfff0d8);b.box(0,.2,0,.11,.05,.1,0x3a6ad8)}),a=t*1.1+s*PI;o.position.set(.55*cos(a),1.7+.08*sin(t*2+s),.55*sin(a));o.rotation.set(0,-a,.2*sin(t*3+s))}},
  dragon(h,t){const o=jouet(h,'dragon',b=>{b.blob(0,0,0,.17,.12,.11,0xe8502a,3,.06);b.blob(.2,.1,0,.1,.09,.09,0xff7a3a,5,.05);for(const s of [-1,1]){b.tri([.18,.17,s*.04],[.22,.17,s*.05],[.17,.29,s*.06],0xffd23a);b.box(.28,.12,s*.04,.02,.035,.025,0x20242e)}b.bar([-.14,0,0],[-.36,.1,0],.07,0xe8502a,.02)}),d=jouet(h,'ailes',b=>{for(const s of [-1,1]){b.tri([.05,0,s*.05],[-.12,0,s*.05],[-.05,.05,s*.34],0xffb03a);b.tri([-.12,0,s*.05],[.05,0,s*.05],[-.05,.05,s*.34],0xffb03a)}});
   o.position.set(.5,1.62+.05*sin(t*5),.42);d.position.copy(o.position);d.position.y+=.07;d.scale.y=1+5*sin(t*17);o.rotation.y=d.rotation.y=.4*sin(t*.8);const f=jouet(h,'feu',b=>b.lum(()=>{b.tri([0,-.05,0],[0,.05,0],[.26,0,0],0xffc23a);b.tri([0,.05,0],[0,-.05,0],[.26,0,0],0xff8a2a)}));f.position.set(.84,1.7,.42);f.visible=t%5<.4;f.scale.setScalar(.6+.6*noise(floor(t*12)))},
  pate(h,t){const u=(t%5)/3,o=jouet(h,'pate',b=>b.blob(0,.16,0,.24,.17,.2,0xf6dca8,4,.08)),p=jouet(h,'plat',b=>b.cyl(0,0,0,.34,.3,.04,10,0xb8c0cc));p.position.set(.62,1.06,0);o.position.set(.62,1.08,0);const k=u<1?.35+1.15*u*u*(3-2*u):1.5*(1-min(1,(t%5-3)*2))+.35*min(1,(t%5-3)*2);o.scale.set(k,k*1.1,k)},
  bouquet(h,t){jouet(h,'bouquet',b=>{b.cyl(.5,1,.05,.1,.16,.24,8,0xf4f0e0);for(let i=0;i<7;i++){const a=i*2.4,r=.06+.02*i;b.bar([.5,1.2,.05],[.5+r*cos(a),1.5+.03*(i%3),.05+r*sin(a)],.02,0x4a9a3a);b.blob(.5+r*cos(a),1.54+.03*(i%3),.05+r*sin(a),.075,.07,.075,[0xff7aa8,0xffd23a,0xffffff,0xc87aff][i%4],i,.12)}}).rotation.z=.015*sin(t*2)},
  notes(h,t){for(let i=0;i<4;i++){const o=jouet(h,'note'+i,b=>b.lum(()=>{const c=[0xffb03a,0x6ae0ff,0xff7ab8,0xa8f07a][i];b.blob(0,0,0,.075,.055,.03,c,i,0);b.box(.06,0,0,.025,.27,.025,c);b.bar([.07,.27,0],[.18,.19,0],.03,c)})),u=(t*.24+i/4)%1;o.position.set(.55+.18*sin(t*1.7+i*2),1.2+1.7*u,.35*cos(i*2.1+t*.6));o.scale.setScalar(sin(PI*u)*1.2+.01)}},
  trepied(h){jouet(h,'trepied',b=>{for(let i=0;i<3;i++)b.bar([1.7,1.2,0],[1.7+.36*cos(i*TAU/3),0,.36*sin(i*TAU/3)],.035,0x30344a);b.box(1.7,1.16,0,.04,.32,.18,0x20242e);b.lum(()=>b.box(1.675,1.18,0,.01,.27,.14,0x8ae0ff));b.lum(()=>b.at(1.7,1.62,0,-PI/2,()=>b.cyl(0,-.03,0,.16,.16,.05,12,0xfff4d0)))})},
  socle(h){jouet(h,'socle',b=>{b.box(0,-.62,0,1.5,.16,1.5,0x8f8c96);b.box(0,-.46,0,1.15,.46,1.15,0xa8a4b0);b.box(0,-.1,0,1.3,.1,1.3,0x9a96a2)})},
  carte(h,t){const o=jouet(h,'carte',b=>{b.box(0,0,0,.03,.52,.8,0xf4ecd0);for(let i=0;i<5;i++)b.bar([-.02,.1+.07*i,-.34],[-.02,.16+.05*((i*3)%4),.32],.02,[0xd86a4a,0x4a9ad8,0x6ab04a][i%3]);b.box(-.022,.3,.1,.01,.07,.07,0xe8402a)});o.position.set(.6,1.12,0);o.rotation.z=.22+.02*sin(t*1.3)},
  ventilateur(h,t){jouet(h,'pied',b=>{b.cyl(.9,0,0,.24,.18,.06,8,0x4a5a8a);b.box(.9,.06,0,.06,.6,.06,0x4a5a8a)});const o=jouet(h,'pales',b=>{for(let i=0;i<3;i++){const a=i*TAU/3;b.tri([0,.05*cos(a),.05*sin(a)],[.03,.32*cos(a),.32*sin(a)],[-.03,.28*cos(a+.6),.28*sin(a+.6)],0xe8f0ff);b.tri([-.03,.28*cos(a+.6),.28*sin(a+.6)],[.03,.32*cos(a),.32*sin(a)],[0,.05*cos(a),.05*sin(a)],0xe8f0ff)}});o.position.set(.95,.72,0);o.rotation.x=t*17},
  lampe(h,t){const o=jouet(h,'lampe',b=>b.lum(()=>b.blob(0,0,0,.13,.13,.13,0xfff0a0,2,0)));o.position.set(.55,1.5,.3);o.scale.setScalar(sin(t*1.7)>.3?1.3:.35)},
  lueur(h,t){const o=jouet(h,'lueur',b=>b.lum(()=>{b.blob(0,0,0,.1,.1,.1,0xffe88a,2,0);for(let i=0;i<6;i++){const a=i*TAU/6;b.tri([.14*cos(a),.14*sin(a),0],[.22*cos(a+.1),.22*sin(a+.1),0],[.22*cos(a-.1),.22*sin(a-.1),0],0xffd23a)}}));o.position.set(.45,1.25+.05*sin(t*2),.1);o.rotation.x=t;o.scale.setScalar(.8+.25*sin(t*2.6))},
  champignons(h){jouet(h,'champis',b=>{for(let i=0;i<9;i++){const a=i*1.1+.4,r=.75+.35*noise(i),s=.7+.7*noise(i+4),x=r*cos(a),z=r*sin(a);b.cyl(x,0,z,.05*s,.04*s,.16*s,6,0xf6ecd8);b.blob(x,.19*s,z,.13*s,.08*s,.13*s,[0xe8402a,0xc88a4a,0xf0c23a][i%3],i,.05)}})},
  cactus(h){jouet(h,'cactus',b=>{b.cyl(.62,0,-.3,.12,.16,.2,7,0xc8623a);b.cyl(.62,.18,-.3,.1,.09,.34,8,0x4a9a4a);b.bar([.7,.3,-.3],[.82,.42,-.3],.07,0x4a9a4a);if(q('pousse')===99)b.blob(.62,.55,-.3,.06,.05,.06,0xff7ab8,2,.1)})},
  // Swann : une aiguille et trois fils qui tournent autour de ses mains. À la démonstration, deux cents fils et une barre de trois cents kilos.
  fils(h,t){for(let i=0;i<3;i++){const o=jouet(h,'fil'+i,b=>b.lum(()=>{for(let j=0;j<14;j++){const a=j*.32,c=(j+1)*.32,r=.34+.05*i;b.bar([r*cos(a),.05*sin(a*3),r*sin(a)],[r*cos(c),.05*sin(c*3),r*sin(c)],.012,[0xff6ab0,0x5ad0ff,0xffd23a][i])}}));o.position.set(.42,1.25+.16*i,0);o.rotation.set(.3*sin(t+i),t*(1.4+.4*i),.2*cos(t*1.3+i))}
   const B=jouet(h,'barre',b=>{b.cyl(0,0,0,.05,.05,.01,6,0xb8c0cc);b.bar([0,0,-1.5],[0,0,1.5],.05,0xb8c0cc);for(const s of [-1,1])for(let i=0;i<3;i++)b.at(0,0,s*(1+.17*i),0,()=>b.blob(0,0,0,.44-.05*i,.44-.05*i,.08,[0x26304a,0xe8402a,0x26304a][i],i,0))}),L=jouet(h,'trame',b=>b.lum(()=>{for(let i=0;i<26;i++){const u=(i-12.5)/12.5;b.bar([.5,1.35,.22*Math.sign(u)],[2.4,2.05+.06*sin(i*2.4),u*.95],.011,[0xff6ab0,0x5ad0ff,0xffd23a,0xffffff][i%4])}}));
   B.visible=!!h.barre;L.visible=h.barre>1;const v=h.leve=(h.leve||0)+((L.visible?1:0)-(h.leve||0))*.05;B.position.set(2.4,.45+1.6*v+.02*sin(t*3)*v,0);L.scale.set(1,.55+.45*v,1)},
  // Maud : une grue de papier qui bat des ailes au-dessus de sa main.
  grue(h,t){const o=jouet(h,'grue',b=>{b.tri([-.2,0,0],[.12,.02,.05],[.12,.02,-.05],0xfffaf0);b.tri([.1,0,.02],[.1,0,-.02],[.3,.2,0],0xfffaf0);b.tri([.3,.2,0],[.27,.15,.01],[.38,.15,0],0xff2fa6);b.tri([-.16,0,.02],[-.16,0,-.02],[-.4,.14,0],0xfffaf0)}),A=jouet(h,'ailes',b=>{for(const s of [-1,1]){b.tri([.09,0,s*.03],[-.12,0,s*.03],[-.03,.06,s*.42],0xf4ecff);b.tri([-.12,0,s*.03],[.09,0,s*.03],[-.03,.06,s*.42],0x1fd8cf)}});
   o.position.set(.62+.12*sin(t*.9),1.95+.1*sin(t*1.7),.1);o.rotation.y=A.rotation.y=.6*sin(t*.5);A.position.copy(o.position);A.scale.y=1+4*sin(t*9)},
  biscuits(h){jouet(h,'stand',b=>{b.box(.95,0,0,.6,.86,1.5,0x3a8a5a);b.box(.95,.86,0,.7,.05,1.6,0xfff4e0);for(let i=0;i<9;i++)b.cyl(.82+.13*(i%3),.91,-.3+.16*floor(i/3),.06,.06,.03,7,0xc88a4a);b.bar([.9,.91,.55],[.98,1.6,.55],.03,0xb8c0cc);b.bar([.98,1.6,.55],[.98,1.6,.4],.05,0x8a94a8)})},
  spectacle(h,t){spark.etincelles(h,t);for(let i=0;i<5;i++){const o=jouet(h,'carton'+i,b=>b.etoile(0,0,0,.13,[0xffd23a,0xff8a5a,0x8ad0ff][i%3],.03)),a=t*.9+i*TAU/5;o.position.set(.95*cos(a),1.5+.35*sin(t*1.6+i*2),.95*sin(a));o.rotation.y=-a}}
 };
 // ── Choses posées dans le décor, pour ceux dont l'histoire se voit de loin. haut : hauteur exacte ; sinon le sol.
 const chose=(id,x,z,make,anim=()=>{},o={})=>habitants.bete(id,x,z,(h,g)=>habitants.bloc(g,make),(h,t)=>{if(o.haut!=null)h.o.position.y=o.haut;anim(h,t)},{dir:0,loin:70,...o});
 const BALLON=b=>{b.blob(0,.2,0,.2,.2,.2,0xffffff,3,.02);for(let i=0;i<5;i++)b.blob(.15*cos(i*2.4),.2+.12*sin(i*1.9),.15*sin(i*2.4),.06,.06,.06,0xe8402a,i,.05)};
 const TOIT=b=>{const W=2.7,D=2.1,h=2.35,r=1.15,A=[-W,h,D],B=[W,h,D],C=[W*.75,h+r,0],Q=[-W*.75,h+r,0],F=[W,h,-D],G=[-W,h,-D];for(let i=0;i<6;i++){const u=i/6,v=(i+1)/6,m=(a,b,k)=>a.map((x,j)=>x+(b[j]-x)*k),c=i%2?0xe8502a:0xd8421f;b.quad(m(A,Q,u),m(B,C,u),m(B,C,v),m(A,Q,v),c);b.quad(m(F,C,u),m(G,Q,u),m(G,Q,v),m(F,C,v),c);b.quad(m(A,Q,v),m(B,C,v),m(B,C,u),m(A,Q,u),0x8a4a2a);b.quad(m(F,C,v),m(G,Q,v),m(G,Q,u),m(F,C,u),0x8a4a2a)}
  b.tri(B,F,C,0xf4e6cc);b.tri(G,A,Q,0xf4e6cc);b.tri(F,B,C,0xe0ceb0);b.tri(A,G,Q,0xe0ceb0);b.box(1.2,h+.5,.7,.5,1.2,.5,0xb8623a);for(const [x,z] of [[-2.3,-1.7],[2.3,-1.7],[-2.3,1.7],[2.3,1.7]])b.bar([x,0,z],[x,h+.1,z],.16,0x7a4a28);b.at(0,h-.62,D+.05,0,()=>{b.box(0,0,0,1.5,.5,.06,0xfff4e0);b.blob(0,.25,.05,.34,.13,.05,0xd89a4e,3,.05)})};
 const FOURGON=b=>{b.box(0,.35,0,4.4,1.75,1.9,0x181a24,{tx:.98,tz:.94});b.box(1.75,1.1,0,1,.75,1.72,0x2c3a52);b.box(0,.35,.955,3.6,.05,.02,0x3a3e4e);for(const x of [-1.35,1.35])for(const z of [-.9,.9])b.at(x,.36,z,0,()=>b.cyl(0,-.36,0,.01,.01,.01,4,0x111111)),b.blob(x,.36,z,.36,.36,.14,0x0e0f16,2,0);b.box(2.21,.6,.6,.03,.18,.3,0x9aa4b8);b.box(2.21,.6,-.6,.03,.18,.3,0x9aa4b8)};
 // Le cheval de Mirabelle : du crayon, cinq pattes, aucune certitude.
 const CHEVAL=(x,z)=>habitants.bete('gribouille',x,z,(h,g)=>{const L=[0x3a2a7a,0x4a3a9a,0x2a4ab8],t=(b,p,e=.05)=>{for(let i=1;i<p.length;i++)b.bar(p[i-1],p[i],e,L[i%3])};
   h.trait=habitants.bloc(g,b=>{for(const z of [-.06,.06])t(b,[[-.7,1.05,z],[-.55,1.4,z],[0,1.3,z],[.5,1.45,z],[.8,2,z],[1.2,2.05,z],[1.25,1.8,z],[.9,1.7,z],[.75,1.05,z],[0,.88,z],[-.7,1.05,z]]);t(b,[[-.68,1.3,0],[-1,1.5,0],[-1.05,1,0],[-1.2,1.15,0]],.045);for(let i=0;i<5;i++)b.bar([.5+.1*i,1.5+.14*i,0],[.36+.1*i,1.72+.13*i,.05*(i%2?1:-1)],.04,0xff7a5a);for(const s of [-.09,.09])b.blob(1.02,1.94,s,.055,.07,.03,0xffffff,1,0),b.blob(1.04,1.93,s*1.3,.025,.03,.02,0x111122,1,0);b.bar([.86,2.02,0],[.84,2.24,0],.05,L[0])});
   h.pattes=[-.55,-.3,.05,.42,.66].map((x,i)=>{const p=habitants.bloc(g,b=>t(b,[[0,0,0],[.05*(i%2?1:-1),-.5,0],[0,-.98-.05*(i===2),0],[.14,-1,0]],.055));p.position.set(x,1,i%2?.08:-.08);return p})},
  (h,t)=>{h.trait.position.y=.03*sin(t*5);h.trait.rotation.z=.02*sin(t*3.1);h.pattes.forEach((p,i)=>p.rotation.z=i===2?.5*sin(t*2.2):.06*sin(t*2+i))},{dir:-.5,bete:true,bulle:2.6,nuit:1});

 // ── Les gens. Ceux des rues d'abord : ils marchent, et sont les mêmes d'un quartier à l'autre.
 const AMES={haru:'e1 ca1 q1 w1 t1 g1 co1',sana:'e2 ca2 q2 w2 t2 g2 co2',kimi:'e3 ca3 q3 t3 g3',armand:'v1 b1',lucette:'v2 b2 r2 w4 t4',prosper:'v3 r3 w5 t5',joggeur:'j1 b5 r1 q4 w3 g5',boris:'b3',agathe:'b4'},ame={};for(const [k,l] of Object.entries(AMES))for(const id of l.split(' '))ame[id]=k;
 const GENS={
  residentiel:p=>[
   ['fumi',24.1,10,O,'assis','rond chignon c8 p1 cils chemise jupe sandales echarpe #7a5aa8 #ffe0b0 #4a4468 #6a4a3a',{nuit:1}],
   ['odette',30,62.4,N,'hausse','moyen carre c7 p2 cils bombers pantalon basses lunettes #3a9a8a #fff0d0 #4a4a5a #ffffff',{nuit:1}],
   ['soren',9.5,34,O,'telephone','15 elance meche c5 p0 capuche jogging montantes #5a6ad8 #ffffff #2a2a3a #ff7a3a',{outil:'telephone'}],
   ['parent',-72,9.2,.6,'nuque','moyen court c0 p4 barbe chemise pantalon basses #f0ece0 #c86a3a #3a4a6a #5a3a2a',{jour:1}],
   ['petite',-70.7,8.6,O,'joie','11 fin couettes c0 p4 y4 raye jupe basses barrettes #8ae05a #ffffff #ff7a5a #ffffff',{taille:.7,jour:1}],
   ['impatient1',-98,3.2,S,'dos','12 costaud epis c6 p1 rugby short montantes #ffc23a #26346a #26346a #ffffff',{jour:1}],
   ['impatient2',-96.5,3.6,O,'enthousiaste','12 fin boucle c2 p5 cils capuche bermuda course #ff6a8a #fff4e0 #3a3a5a #8ae0ff',{jour:1}],
   ['decu',-116,-12.85,S,'assis','11 fin carre c3 p1 y1 chemise short basses rondes #a8c8e8 #ffffff #5a6a8a #ffffff',{jour:1}],
   ['ancien',-92,-12.85,S,'assis','costaud court c1 p3 barbe teddy pantalon basses #26346a #ff8a2a #6a5a4a #fff4e0',{}],
   ['premier',-84.4,-31,O,'explique','rond boucle c8 p0 cils tee jupe sandales lunettes #ffd84a #c84a2a #8a5a7a #6a4a3a',{jour:1}],
   ['labo_porteur',-104,-19,E,'porte','elance ebouriffe c3 p2 blouse pantalon basses lunettes #fbfaf4 #1fa89a #3a3a4a #2a2a34',{extra:spark.charge,pace:.03,path:[[-104,-20,'porte',80,S],[-84,2,'porte',160,O]],jour:1}],
   ['tomi',27.5,113.6,N,'montre_haut','11 fin epis c1 p2 sport short course #e8402a #ffffff #26304a #ffffff',{jour:1,...(q('ballon')>1?{geste:'jongle',extra:spark.ballonpied}:{extra:null})}],
   ['theo',-92,50,S,'hausse','11 fin court c6 p1 raye bermuda basses rondes #ff8a5a #fff0d8 #3a6ad8 #ffffff',{extra:objets.chaussettes,jour:1}],
   ['leon',-88.6,50.4,S,'hanches','14 elance epis c6 p1 bombers pantalon montantes #b82a2a #ffc23a #26202e #ffc23a',{extra:objets.dragon,jour:1}],
   ['wifi',58,117.9,S,'montre_haut','14 fin ebouriffe c0 p3 capuche jogging basses casque #26304a #6ae0ff #4a4a5a #ffffff',{outil:'telephone'}]],
  centre:p=>[
   ['boulanger',134,3,.7,'explique','rond court c3 p1 barbe tablier pantalon basses bonnet #fff8ec #e8a04a #4a5a7a #3a2a20',{extra:objets.pate,nuit:1}],
   ['rosa',-148,-10.4,S,'montre_objet','moyen tresses c1 p5 cils tablier jupe bottines #4a9a5a #ffe0f0 #c84a7a #5a3a2a',{geste:'hanches',extra:objets.bouquet}],
   ['otis',-132,-10.4,S,'danse','elance afro c0 p6 barbe raye pantalon bottines lunettes #ff8a2a #3a2a5a #3a2a5a #ffffff',{extra:objets.notes}],
   ['bo',48,3,.7,'jongle','costaud rase c0 p2 tablier pantalon basses bandeau #26304a #e8402a #26202e #ffffff',{geste:'explique',nuit:1}],
   ['milan',101,2.5,1,'attente','16 elance meche c12 p1 technique pantalon montantes lunettes #c8d0e8 #7a5aff #26203a #7af0ff',{geste:'pense'}],
   ['tao',-24,27,S,'danse','15 fin queue c11 p0 cils debardeur jogging montantes visiere #ffffff #ff4a8a #1e1c2a #ff4a8a',{extra:objets.trepied}],
   ['momoe',-20,18,E,'explique','moyen carre c0 p1 cils raye pantalon basses bonnet #ffffff #1e1c2a #1e1c2a #ffffff',{geste:'salut'}],
   ['nuage',20,-30,S,'hausse','elance ebouriffe c9 p1 capuche bermuda bottines #f0d02a #ffffff #4a5a7a #f0d02a',{extra:objets.nuage}],
   ['gontran',-124.4,-106.4,E,'victoire','costaud court barbe kimono pantalon basses #a8a4b0 #9a96a2 #a29eaa #96929e',{haut:.62,sur:3,extra:objets.socle,pierre:1,nuit:1}],
   ['ottoline',55.54,-4.82,S,'assis','fin chignon c4 p0 cils uniforme jupe bottines rondes #6a4a9a #ffd23a #3a2a5a #20242e',{jour:1}],
   ['yann',-9.1,-6.8,-.4,'assis','moyen court c2 p4 blouse pantalon course #f4fbff #e8402a #26346a #ffffff',{nuit:1}],
   ['brune',4.5,72,S,'dos','costaud queue c1 p3 cils uniforme pantalon bottines casquette #26346a #c8d8ff #1e2438 #14161e',{nuit:1}],
   ['maud',18.6,11.4,S,'montre_objet','17 elance long c0 p1 cils chemise jupe basses rondes #f4ecff #1fd8cf #5a22b8 #ffffff',{geste:'recoit',extra:objets.grue,jour:1}],
   ['ludivine',26.4,10.6,S,'telephone','moyen boucle c4 p2 cils chemise pantalon bottines lunettes #e8dcc8 #3a6ad8 #26304a #3a2a20',{outil:'telephone'}],
   ['couple_a',10.4,10,S,'montre','elance long c5 p0 cils tee short sandales casquette #ff9a5a #ffffff #e8d8b0 #8a5a3a',{jour:1}],
   ['couple_b',12,10.4,S,'telephone','rond court c4 p0 barbe chemise bermuda sandales lunettes #4ab4a0 #fff0c0 #c8b890 #6a4a3a',{outil:'telephone',jour:1}]],
  plage:p=>[
   ['noa',-20,38,S,'hanches','elance tresses c0 p6 cils debardeur short sandales visiere #e8402a #ffffff #e8402a #ffffff',{jour:1}],
   ['baigneur',8,50.5,S,'dos','rond court c7 p0 debardeur short nageur #2a6ad8 #ffd23a #2a6ad8 #f0c8a0',{}],
   ['dormeur',-37,-27.68,S,'assis','moyen ebouriffe c3 p2 capuche bermuda sandales casquette #5ab0a0 #ffffff #c8a870 #6a4a3a',{humeur:'dort',nuit:1}],
   ['marin',38.6,82,S,'explique','costaud court c8 p3 barbe raye pantalon bottines bonnet #ffffff #26346a #26304a #20242e',{geste:'hanches',nuit:1}],
   ['perdu2',60,8,N,'tablette','moyen court c4 p1 barbe chemise bermuda montantes lunettes #c8a05a #fff4e0 #5a6a4a #8a5a34',{extra:objets.carte,sac:{forme:'dos',teinte:0xc8623a},si:()=>q('perdu')>1}]],
  route:p=>[
   ['perdu',8.6,268,S,'tablette','moyen court c4 p1 barbe chemise bermuda montantes lunettes #c8a05a #fff4e0 #5a6a4a #8a5a34',{extra:objets.carte,sac:{forme:'dos',teinte:0xc8623a},si:()=>q('perdu')<2}],
   ['retard',29.5,230,S,'dos','14 fin ebouriffe c6 p1 cils uniforme jupe basses echarpe #f4f6ff #ff8a2a #26346a #ffffff',{geste:'hausse',jour:1}],
   ['routier',0,305.6,O,'telephone','costaud rase c1 p2 barbe bombers pantalon bottines casquette #5a6a3a #ffb02a #3a3a44 #2a2420',{outil:'telephone',nuit:1}],
   ['lise',-9.6,235,S,'rit','elance tresses c4 p2 cils tee short montantes #ffb03a #3a8a5a #3a6a5a #8a5a34',{geste:'explique'}],
   ['omar',-12,234.4,S,'assis_sol','moyen boucle c0 p5 barbe capuche jogging basses #4a7ab8 #fff4e0 #5a5a4a #fff4e0',{}],
   ['cartographe',-6,38,S,'peint','fin chignon c0 p3 cils technique pantalon montantes casquette #6a8a4a #ffe08a #4a4a3a #8a5a34',{outil:'crayon',extra:spark.toile,jour:1}],
   ['philippa',-60,84,S,'genou','rond long c11 p1 cils kimono pantalon bottines #8a5a9a #ffe0a0 #4a5a3a #5a3a2a',{geste:'jardine',extra:objets.champignons}],
   ['champion_route',56,128,S,'hanches','costaud meche c7 p4 kimono pantalon sandales bandeau #f4ecd8 #b82a2a #f4ecd8 #6a4a3a',{sac:{forme:'dos',teinte:0x4a3a5a}}]],
  parc:p=>[
   ['achiko',13.1,18.4,N,'assis','15 fin carre c0 p1 cils uniforme pantalon basses rondes #26346a #ffffff #3a3a4a #ffffff',{geste:'assis',dir:.95,extra:objets.echecs}],
   ['mirabelle',-19.4,33.4,S,'peint','12 fin couettes c3 p1 y4 cils blouse jupe sandales bonnet #fff4d8 #ff7a5a #5a7ad8 #c86a4a',{outil:'crayon',extra:spark.toile,jour:1}],
   ['momo',36,66,O,'montre','11 rond afro c1 p6 y4 bombers short montantes casquette #ffc23a #e8402a #3a5ad8 #ffffff',{geste:'enthousiaste',jour:1}],
   ['tanaka',-.1,21.8,N,'assis','rond chignon c8 p1 cils kimono jupe sandales lunettes #b83a4a #ffe8c0 #5a3a4a #6a4a3a',{nuit:1}],
   ['bram',-93,-58,S,'hanches','costaud rase c0 p6 barbe rugby short montantes #3a8a4a #ffffff #1e2438 #1e1c2a',{geste:'poings'}],
   ['sol',-52,150,S,'garde','16 elance epis c5 p4 debardeur short montantes bandeau #ff5a6a #ffe04a #ff5a6a #ffffff',{}],
   ['iris',82.2,-38.2,S,'danse','elance afro c12 p5 cils debardeur pantalon sandales #fff4e0 #3ab88a #3ab88a #c8a05a',{}],
   ['zed',40,-103.6,S,'enthousiaste','elance meche c0 p2 teddy pantalon bottines lunettes #7a3ad8 #ffd23a #26202e #ffd23a',{haut:q('prodige')===99?0:.34,geste:q('prodige')===99?'salut':'victoire',extra:objets.spectacle,jour:1}],
   ['pia',37.4,-119,N,'genou','13 fin boucle c1 p4 cils tee short basses #4a9a4a #ffffff #3a5a8a #ffffff',{extra:objets.ventilateur,jour:1,...(q('prodige')===99?{x:42.8,z:-103,dir:S,geste:'salut'}:{})}],
   ['nour',52,-107,O,'telephone','13 elance queue c0 p3 cils capuche jogging basses casque #26304a #ffe88a #26304a #ffffff',{extra:objets.lampe,jour:1,...(q('prodige')===99?{x:45.2,z:-103.4,dir:S,geste:'incline'}:{})}],
   ['temoin_van',146,122,S,'montre','rond court c7 p0 barbe chemise pantalon basses casquette #a88a5a #fff4e0 #4a4a4a #3a2a20',{geste:'pense',nuit:1}],
   ['titouan',-31,152,S,'assis_sol','15 moyen carre c3 p1 raye bermuda basses casquette #4a4a6a #ff8a5a #c8a870 #ffffff',{}],
   ['axel',109,49,S,'swing','18 elance meche c5 p1 sport short course bandeau #ffffff #1256e8 #1256e8 #3fe4ff',{jour:1,humeur:'joie'}],
   ['honore',q('grandsperes')===99?24:-22,q('grandsperes')===99?58:56,S,'explique','moyen court c8 p1 barbe chemise pantalon basses echarpe #fffaf0 #9c1426 #5a5a6a #3a2a20',{geste:'hanches',jour:1,humeur:'calme'}],
   ['raymond',26.2,58,S,'garde','costaud rase c8 p5 barbe teddy pantalon montantes bonnet #1c1720 #f07a12 #4a4a3a #3a2a20',{geste:'dos',jour:1,humeur:'calme'}],
   ['finaliste',-120,-66,E,'etire','14 elance court c5 p2 debardeur short course bandeau #ffffff #e8402a #e8402a #ffe04a',{jour:1}]],
  scolaire:p=>[
   ['six',18.4,-41.6,E,'balance','14 elance court c0 p5 basket short montantes bandeau #6a4ae8 #ffd23a #6a4ae8 #ffffff',{jour:1}],
   ['sept',20.4,-41.6,O,'balance','14 rond boucle c2 p2 teddy bermuda montantes #e8402a #fff4e0 #26346a #ffffff',{jour:1}],
   ['tibo',70,-7.2,N,'mur','14 fin ebouriffe c4 p1 uniforme short course #f4f6ff #ff8a2a #26346a #e8402a',{jour:1}],
   ['nox',29.5,-33.5,E,'dos','17 elance long c0 p0 capuche pantalon bottines #26202e #8a5aff #1a1622 #26202e',{nuit:1}],
   ['satomi',-12,34,E,'main_visage','moyen long c0 p1 cils chemise jupe basses echarpe #f0d8c8 #ffd23a #5a5a7a #6a4a3a',{geste:q('disparue')===99?'attente':'main_visage',humeur:q('disparue')===99?'content':'inquiet',jour:1,si:()=>Partie.apres(p,'pont')}],
   ['emi',87.6,-24.6,N,'genou','10 fin couettes c0 p1 y4 cils raye jupe basses barrettes #ffd23a #ffffff #5a7ad8 #ffffff',{taille:.7,extra:objets.lueur,nuit:1,si:()=>q('disparue')===2||q('disparue')===99,...(q('disparue')===99?{x:-10.6,z:34.6,dir:O,geste:'joie',humeur:'joie'}:{humeur:'peur'})}],
   ['ines',-11.5,8,E,'explique','14 fin boucle c1 p3 cils uniforme jupe bottines rondes #26346a #ffd23a #26346a #6a3a2a',{outil:'tablette',geste:'lit'}],
   ['chats_dame',-50.5,101.4,S,'genou','fin chignon c12 p1 cils tee jupe sandales echarpe #c86aa0 #ffe8b0 #4a3a6a #6a4a3a',{geste:'attente',nuit:1}],
   ['papetier',-17.7,47.2,E,'attente','fin carre c4 p0 cils tablier pantalon basses rondes #3a6ad8 #fff4e0 #4a4a5a #3a2a20',{geste:'hanches'}],
   ['marches',4.4,-96,S,'essouffle','rond boucle c2 p5 cils chemise pantalon sandales #ffb03a #ffffff #6a4a5a #8a5a3a',{sac:{forme:'dos',teinte:0x5a8a6a},jour:1}]],
  academie:p=>[
   ['hina',28,-6,S,'triste','11 fin queue c3 p1 y1 cils uniforme jupe basses barrettes #f4f6ff #ff8a2a #26346a #ffffff',{extra:spark.pousse,jour:1,...(q('pousse')===99?{x:36,z:-60,dir:S,geste:'jardine',outil:'arrosoir'}:{})}],
   ['goro',66,36,S,'dos','14 costaud rase c1 p2 uniforme pantalon montantes #26346a #ff8a2a #26346a #1e1c2a',{geste:'poings',extra:objets.cactus,jour:1,...(q('pousse')===99?{x:38.4,z:-60.4,dir:S,geste:'jardine'}:{})}],
   ['takumi',7.7,73.7,S,'assis','15 elance epis c0 p3 sport short course bandeau #ff7a2a #ffffff #26346a #ffffff',{jour:1,dir:-1.1}],
   ['lila',-18.4,84.4,-.4,'assis','13 fin tresses c0 p6 cils uniforme jupe basses lunettes #f4f6ff #ff8a2a #26346a #ffffff',{outil:'livre',jour:1}],
   ['secheur',-181,-117,S,'assis_sol','15 moyen meche c2 p2 uniforme bermuda basses casquette #26346a #ff8a2a #26346a #ffc23a',{jour:1}],
   ['fan',-30,84,E,'enthousiaste','13 rond couettes c11 p1 y4 cils tee jupe montantes bandeau #ff6ab0 #ffe04a #7a4ae8 #ffffff',{jour:1}],
   ['club',98,-116,S,'salut','14 fin court c5 p0 chemise bermuda basses visiere #8ae08a #ffffff #f0e8d0 #ffffff',{extra:objets.biscuits,jour:1}],
   ['prof_sport',-108,-94,S,'dos','costaud queue c7 p2 cils sport jogging course visiere #e8402a #ffffff #26304a #ffffff',{jour:1}],
   ['jardinier',42,-62,O,'hanches','moyen court c7 p4 barbe tablier pantalon bottines casquette #6a8a3a #fff0c8 #5a4a3a #3a2a20',{outil:'arrosoir',geste:'arrose'}],
   // Les délégués, un par famille, sous leurs drapeaux.
   ['del_voie',-119.4,31.4,S,'dos','16 elance chignon c0 p1 kimono pantalon sandales #fffaf0 #9c1426 #9c1426 #3a2a20',{jour:1,humeur:'calme'}],
   ['del_ring',151,-29.4,S,'hanches','16 costaud court c2 p4 debardeur short montantes bandeau #1c1720 #f07a12 #1c1720 #ffffff',{jour:1,humeur:'joie'}],
   ['del_stade',-101,-90.4,S,'attente','15 elance queue c4 p1 cils technique jupe course visiere #1256e8 #3fe4ff #ffffff #ffffff',{geste:'swing',jour:1,humeur:'calme'}],
   ['del_atelier',80,34,S,'montre','15 fin carre c12 p5 cils surchemise pantalon bottines lunettes #5a22b8 #ff2fa6 #26203a #1fd8cf',{geste:'telephone',outil:'telephone',jour:1,humeur:'content'}],
   // Le ring et le jeune couturier. Le père de Cassius n'est là que le jour où il faut lui parler.
   ['swann',137.4,-19.6,S,'tape','13 fin meche c6 p1 cils surchemise pantalon basses rondes #fff4e0 #ff2fa6 #5a22b8 #ffffff',{extra:objets.fils,jour:1}],
   ['cassius',160.6,-29.6,S,'garde','16 costaud rase c0 p6 debardeur short montantes #f07a12 #1c1720 #1c1720 #ffffff',{jour:1,humeur:'decide'}],
   ['dylan',163,-28.8,O,'rit','15 moyen epis c11 p1 debardeur jogging montantes casquette #1c1720 #f07a12 #4a4a5a #ffffff',{jour:1,humeur:'content'}],
   ['marceau',158.4,-28,E,'dos','costaud court c7 p6 barbe chemise pantalon bottines #3a2a30 #f07a12 #26202e #1e1a22',{jour:1,humeur:'calme',si:()=>q('pere')>1}],
   // Le club du jeudi.
   ['romy',-70,-53.6,S,'enthousiaste','14 rond couettes c10 p2 cils teddy jupe montantes #9c1426 #ff2fa6 #26203a #ffffff',{jour:1,humeur:'joie'}],
   ['ousmane',-72.4,-52.6,.3,'pense','14 elance afro c0 p6 capuche jogging basses casque #1256e8 #1fd8cf #2a2a3a #ffffff',{jour:1,humeur:'calme'}],
   ['judith',-67.4,-52.4,O,'katas','13 fin queue c3 p0 cils kimono pantalon sandales echarpe #fffaf0 #5a22b8 #fffaf0 #3a2a20',{jour:1,humeur:'calme'}]]
 };
 // Le portail repeint de Mme Moreau, et l'enfant repeint avec.
 const PHOTO=b=>{b.box(0,-.2,0,.5,.4,.04,0xa8662f);b.box(0,-.17,.022,.44,.34,.01,0xbfe0f0);b.box(0,-.17,.03,.44,.1,.01,0x8ac05a);for(let i=0;i<7;i++)b.box(-.17+i*.045,-.13,.036,.03,.2,.01,0x3aa04a);b.box(-.04,-.02,.04,.3,.02,.01,0x2a8a3a);b.blob(.14,-.03,.05,.035,.04,.015,0x5ac85a,2,0);b.box(.14,-.15,.045,.06,.09,.012,0x4ab84a);b.box(.18,-.1,.05,.012,.08,.012,0xc8a060)};
 const FILET=b=>{for(const s of [-1,1]){b.cyl(0,0,s*1.9,.16,.12,.06,8,0x4a4a5a);b.box(0,.06,s*1.9,.06,1.5,.06,0xf4f4f4)}for(let i=0;i<7;i++)b.box(0,1+.08*i,0,.015,.015,3.8,0xffffff);for(let i=0;i<20;i++)b.box(0,1,-1.85+i*.195,.012,.5,.012,0xe0e4ee);b.box(0,1.5,0,.03,.06,3.8,0x1256e8);for(const [x,z] of [[.7,.4],[-.5,-1.1],[1,1.2]]){b.cyl(x,0,z,.035,.09,.16,8,0xffffff);b.blob(x,.02,z,.045,.04,.045,0xff2fa6,1,0)}};
 const DECOR={
  chambre:()=>q('cadeau')===99?[chose('photo_portail',1.05,-3.9,PHOTO,()=>{},{haut:1.6})]:[],
  residentiel:()=>q('ballon')<2?[chose('ballon_toit',26.4,106.7,BALLON,()=>{},{haut:2.95})]:[],
  route:()=>[chose('toit_envole',-10.8,233.2,TOIT)],
  // La salle du deuxième étage, une fois partagée : un filet, et des volants dans les pots de peinture.
  etage:()=>q('salle')===99?[chose('filet',-1,-5.6,FILET)]:[],
  parc:()=>[q('dessin')>1?CHEVAL(-12,31):CHEVAL(74,-72),chose('fourgon',160,132,FOURGON,()=>{},{loin:120})]
 };
 // Quelques anciens ont maintenant une tête à eux.
 const RETOUCHES={pagayeur:'costaud court c8 p2 barbe capuche pantalon bottines casquette #6a8a5a #fff4e0 #4a4a3a #3a2a20',grandpere:'fin court c8 p1 barbe chemise pantalon basses lunettes #b8a890 #7a3a2a #5a5a6a #3a2a20',pecheur:'rond court c7 p1 barbe raye pantalon bottines bonnet #e8f0f4 #2a6ad8 #4a5a6a #3a4a5a',
  banc_1:'fin court c8 p2 barbe tablier pantalon basses casquette #5a8a4a #fff4e0 #6a5a4a #5a3a2a',balai:'moyen chignon c7 p0 cils tablier jupe sandales #c85a5a #fff4e0 #4a4a6a #6a4a3a'};

 // Le soir de l'histoire, les rues se vident. Une fois l'acte fini, la soirée est à tout le monde, sauf aux plus jeunes.
 const la=(p,o)=>!Partie.sombre(p)||o.nuit||(p.etape==='libre'&&!o.jour);
 const cache=new Map(),PIERRE=['#a8a4b0','#a29eaa'];
 const personne=([id,x,z,dir,geste,mots,{si,jour,nuit,pierre,...o}])=>{let look=cache.get(id);if(!look){look=fiche(id,mots);if(pierre)Object.assign(look.teintes,{peau:PIERRE[0],cheveux:PIERRE[1],iris:PIERRE[1]});cache.set(id,look)}
  // Rien à la main, rien autour : un figurant suffit, il ne coûte qu'un dessin.
  const vif=o.extra||o.outil||o.path||o.sac||o.haut||o.humeur;return {id,x,z,dir,geste,look,...(look.adulte?{}:{timbre:1.25+.25*noise(x)}),...(vif?{}:{foule:true}),...o}};
 const dans=(zone,p)=>[...(GENS[zone]?.(p)||[]).filter(g=>{const o=g[6];return (!o.si||o.si())&&la(p,o)}).map(personne),...(DECOR[zone]?.(p)||[])];
 // Ceux d'avant : une âme pour chaque passant, et ce qui a changé pour eux.
 const accueillir=(zone,l,p)=>{for(const s of l){if(ame[s.id])s.nom=ame[s.id];if(RETOUCHES[s.id])s.look=cache.get(s.id)||cache.set(s.id,fiche(s.id,RETOUCHES[s.id])).get(s.id);
   if(s.id==='w1'&&Partie.sombre(p))s.nom='armand';
   if(s.id==='pecheur'){if(q('poisson')===99)Object.assign(s,{geste:'explique',extra:null});else s.extra=objets.canne}
   if(/^chat_/.test(s.id))Object.assign(s,{bete:true,bulle:1.1});if(/^chien_/.test(s.id))Object.assign(s,{bete:true,bulle:1.4})}
  return [...l,...dans(zone,p)]};
 return {accueillir,dans,GENS,objets,fiche,AMES,MOTS};
})();
