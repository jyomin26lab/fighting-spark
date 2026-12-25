'use strict';
// VENUS, le corps. D'après assets/references/venus-fiche.jpg. Le squelette et les gestes communs restent ceux d'athletes.js : ce fichier taille
// ses pièces (piece), monte ce qui pend ou qu'elle tient (monter), et fait vivre la queue de cheval, l'étoffe et les bijoux (suivre).
// Tout ce qui est monté ici est dessiné seulement : ni les collisions, ni le contact au sol, ni le relevé des silhouettes ne le connaissent.
// Repères d'une pièce : la tête et le buste regardent +z, sa gauche est en +x ; un membre s'étire le long de +y ; main et pied pointent vers +x.
window.venusCorps=(()=>{
 const T=THREE,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),{sin,cos,PI,abs,max,min,sqrt,sign,hypot,round,atan2}=Math,TAU=PI*2;
 const OR=0xf4b62e,OR2=0xd08d1a,TURQUOISE=0x16c4bc,IVOIRE=0xfff2d6,FUCHSIA=0xd60070,ROSE=0xff95bd,CRAMOISI=0xd0103c,NOIR=0x160d18;
 // Tenue officielle, puis trois teintures : deux Venus ne se confondent jamais. etoffe : teinte du tissu, null pour la soie fuchsia d'origine.
 const TONS=[
  {skin:0xa25a34,hair:0x1d1529,meche:0x47296b,kit:0x4a1c4a,kit2:0x5b2a5d,pants:0x411741,pants2:0x54225a,gant:0x5a2466,semelle:0x351331,panneau:0x5a2a72,cuir:IVOIRE,etoffe:null},
  {skin:0xa25a34,hair:0x1d1529,meche:0x1f5a68,kit:0x0f4a52,kit2:0x166572,pants:0x0c3844,pants2:0x125060,gant:0x0f5a62,semelle:0x0c2a34,panneau:0x12707a,cuir:IVOIRE,etoffe:0xf08a1c},
  {skin:0xa25a34,hair:0x2a1420,meche:0x8a2a4a,kit:0xf0e2cc,kit2:0xfff2d6,pants:0xe4d0c0,pants2:0xf4e4d2,gant:0xd60070,semelle:0x8a1448,panneau:0xd6407a,cuir:IVOIRE,etoffe:0xc8102e},
  {skin:0xa25a34,hair:0x141a30,meche:0x2f56a8,kit:0x182456,kit2:0x22357a,pants:0x131c44,pants2:0x1d2c62,gant:0x243a8a,semelle:0x0c1230,panneau:0x3050b0,cuir:IVOIRE,etoffe:0x12b0a8}];
 const PIGMENTS=[0xd2143c,0x8a3cf0,0xf4b52e,0x16c4bc,0xff6fae];
 const tons=alt=>{const t=TONS[Number(alt)%TONS.length];return {...t,edge:OR}};
 // Or, pierres et rouge à lèvres accrochent la lumière ; la peau est satinée, le tissu mat.
 const surface=skin=>c=>c===OR||c===OR2?[.3,.75]:c===TURQUOISE||c===0x7df0e8?[.12,.15]:c===CRAMOISI||c===0xf0486c?[.16,0]:c===skin?[.62,0]:c===0xbfe2f4?[.08,.6]:[.8,0];

 // ── Visage : demi-profils [x,z] du devant vers l'arrière, à plusieurs hauteurs. Mâchoire fine, pommettes hautes.
 const PROFIL=[
  [-.232,[[0,.142],[.024,.136],[.036,.108],[.036,.07],[.024,.04],[0,.03]]],
  [-.205,[[0,.172],[.038,.16],[.062,.112],[.066,.052],[.048,0],[0,-.015]]],
  [-.15,[[0,.19],[.06,.172],[.112,.1],[.124,.018],[.092,-.07],[0,-.09]]],
  [-.095,[[0,.2],[.076,.182],[.15,.1],[.164,0],[.12,-.1],[0,-.135]]],
  [-.035,[[0,.2],[.09,.187],[.17,.112],[.192,0],[.15,-.13],[0,-.17]]],
  [.035,[[0,.208],[.09,.197],[.17,.12],[.198,0],[.16,-.14],[0,-.19]]],
  [.11,[[0,.2],[.088,.186],[.162,.11],[.192,0],[.155,-.14],[0,-.19]]],
  [.2,[[0,.13],[.05,.12],[.11,.07],[.13,0],[.1,-.09],[0,-.12]]]];
 const relief=(x,y)=>{ // profondeur du visage à cet endroit
  let j=1;while(j<PROFIL.length-1&&PROFIL[j][0]<y)j++;const [y0,a]=PROFIL[j-1],[y1,b]=PROFIL[j],k=min(1,max(0,(y-y0)/(y1-y0))),l=a.map((p,i)=>[p[0]+(b[i][0]-p[0])*k,p[1]+(b[i][1]-p[1])*k]);
  x=abs(x);let i=1;while(i<3&&l[i][0]<x)i++;const u=min(1.2,(x-l[i-1][0])/max(.001,l[i][0]-l[i-1][0]));return l[i-1][1]+(l[i][1]-l[i-1][1])*u;
 };
 // Maquillage peint sur la peau : une bande entre deux lignes, qui épouse les facettes. d : épaisseur au-dessus de la peau.
 const peintre=F=>{
  const P=(x,y,d)=>[x,y,relief(x,y)+d];
  const tri=(a,b,c,col,d,n=1)=>{
   if(n){const m=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2],ab=m(a,b),bc=m(b,c),ca=m(c,a);for(const t of [[a,ab,ca],[ab,b,bc],[ca,bc,c],[ab,bc,ca]])tri(...t,col,d,n-1);return}
   const A=P(...a,d),B=P(...b,d),C=P(...c,d);(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])>0?F(A,B,C,col):F(A,C,B,col);
  };
  const bande=(col,haut,bas,d,n=1)=>{for(let i=1;i<haut.length;i++){tri(haut[i-1],haut[i],bas[i],col,d,n);tri(haut[i-1],bas[i],bas[i-1],col,d,n)}};
  const rond=(col,x,y,rx,ry,d,n=6,s=0)=>{for(let i=0;i<n;i++){const p=k=>[x+rx*cos((i+k)*TAU/n+s),y+ry*sin((i+k)*TAU/n+s)];tri([x,y],p(0),p(1),col,d,0)}};
  return {P,tri,bande,rond,miroir:l=>l.map(([x,y])=>[-x,y])};
 };
 const OEIL={haut:[[.034,-.036],[.066,-.005],[.106,.003],[.15,-.011]],bas:[[.034,-.037],[.07,-.054],[.112,-.049],[.15,-.012]]};
 function lame(B,col,pts,w,t,{centre=[0,0,-.02],pointe=1,fil}={}){ // une grande mèche : section en losange, arête au milieu
  const A=pts.map(p=>V(...p)),C=V(...centre),n=A.length,rings=A.map((p,i)=>{
   const d=A[min(n-1,i+1)].clone().sub(A[max(0,i-1)]).normalize(),N=p.clone().sub(C);N.addScaledVector(d,-N.dot(d)).normalize();const S=d.clone().cross(N),k=i/(n-1),l=(typeof w==='function'?w(k):w*(pointe?sqrt(max(0,1-k**2.2)):1))||.002,e=t*(.35+.65*l/(typeof w==='number'?w:.1));
   return [p.clone().addScaledVector(N,e),p.clone().addScaledVector(S,l),p.clone().addScaledVector(N,-e*.5),p.clone().addScaledVector(S,-l)].map(v=>v.toArray())});
  B.hull(rings,(i,j)=>fil&&(i+j)%3===0?fil:col);
 }
 // Pétale d'or : un losange plié, visible des deux côtés.
 const petale=(B,base,pointe,l,creux,c1=OR,c2=OR2)=>{
  const a=V(...base),b=V(...pointe),d=b.clone().sub(a),n=V(...creux).normalize(),s=d.clone().cross(n).normalize().multiplyScalar(l),m=a.clone().addScaledVector(d,.48),o=m.clone().addScaledVector(n,l*.55).toArray(),q=m.clone().addScaledVector(n,-l*.3).toArray(),A=a.toArray(),Z=b.toArray(),G=m.clone().add(s).toArray(),D=m.clone().sub(s).toArray();
  B.tri(A,G,o,c1);B.tri(G,Z,o,c2);B.tri(Z,D,o,c1);B.tri(D,A,o,c2);B.tri(G,A,q,c2);B.tri(Z,G,q,c1);B.tri(D,Z,q,c2);B.tri(A,D,q,c1);
 };
 // Le lotus brodé ou moulé, à plat : (x,y,z) son cœur, N vers où il regarde, s sa taille.
 const lotus=(B,[x,y,z],N,s,c=OR,coeur=TURQUOISE)=>{
  const n=V(...N).normalize(),h=abs(n.y)>.9?V(0,0,-1):V(0,1,0);h.addScaledVector(n,-h.dot(n)).normalize();const r=h.clone().cross(n),o=V(x,y,z),at=(a,k,d=0)=>o.clone().addScaledVector(r,sin(a)*k*s).addScaledVector(h,(cos(a)*k-.25)*s).addScaledVector(n,d*s).toArray();
  for(const a of [-1.35,1.35,-.75,.75,0])petale(B,at(0,0,.05),at(a,1,a?.08:.16),s*(a?.2:.24),N,c,c===OR?OR2:c);
  if(coeur!=null){const g=[0,1,2,3].map(i=>o.clone().addScaledVector(r,sin(i*PI/2)*.17*s).addScaledVector(h,(cos(i*PI/2)*.17-.22)*s).addScaledVector(n,.14*s).toArray()),k=o.clone().addScaledVector(h,-.22*s).addScaledVector(n,.32*s).toArray();for(let i=0;i<4;i++)B.tri(g[(i+1)%4],g[i],k,i%2?0x7df0e8:coeur)}
 };
 // Bijou facetté enchâssé d'or.
 const gemme=(B,x,y,z,r,N=[0,0,1],col=TURQUOISE,clair=0x7df0e8)=>{
  const n=V(...N).normalize(),h=abs(n.y)>.9?V(0,0,-1):V(0,1,0);h.addScaledVector(n,-h.dot(n)).normalize();const s=h.clone().cross(n),o=V(x,y,z),p=(a,k,d)=>o.clone().addScaledVector(s,sin(a)*k*r).addScaledVector(h,cos(a)*k*r).addScaledVector(n,d*r).toArray(),c=p(0,0,.62);
  for(let i=0;i<8;i++){const a=i*PI/4,b=a+PI/4;B.tri(p(b,1.45,0),p(a,1.45,0),p(a,.98,.3),i%2?OR:OR2);B.tri(p(b,1.45,0),p(a,.98,.3),p(b,.98,.3),i%2?OR2:OR);B.tri(p(b,.98,.3),p(a,.98,.3),c,i%3?col:clair)}
 };

 const PIECES={
  visage:c=>(L,O,R,F)=>{
   const B=facettes(F),M=peintre(F);
   B.hull(PROFIL.map(([y,h])=>[...h.map(([x,z])=>[x,y,z]),...h.slice(1,-1).reverse().map(([x,z])=>[-x,y,z])]),c.skin);
   // Nez court et droit.
   const n0=[0,.008,.21],n1=[0,-.076,.247],n2=[0,-.094,.212];for(const s of [-1,1]){const w=[s*.026,-.09,.203],h=[s*.014,.005,.202];const q=s>0?(a,b,d)=>F(a,b,d,c.skin):(a,b,d)=>F(a,d,b,c.skin);q(n0,n1,h);q(h,n1,w);q(n1,n2,w)}
   for(const s of [-1,1]){
    const S=l=>s>0?l:M.miroir(l);
    O(c.skin,s*.2,-.03,-.012,.03,.056,.036);
    // Fard fuchsia fondu vers la tempe, puis le regard : blanc, iris, trait épais qui s'envole.
    M.bande(0xb80a62,S([[.024,.012],[.064,.036],[.112,.046],[.158,.044],[.19,.05]]),S([[.026,-.03],[.066,-.002],[.106,.006],[.15,-.004],[.176,.014]]),.004);
    M.bande(0xe83a92,S([[.05,.012],[.11,.026],[.162,.026]]),S([[.052,-.004],[.108,.008],[.152,.002]]),.0065);
    M.bande(0xfff8ee,S(OEIL.haut),S(OEIL.bas),.008);
    M.rond(0x4a1f14,s*.096,-.024,.027,.029,.0105,8,.4);M.rond(0x8a4524,s*.095,-.031,.017,.014,.0118,6);M.rond(NOIR,s*.096,-.022,.0125,.0145,.0128,6);M.rond(0xffffff,s*.106,-.011,.0075,.0075,.0142,4);
    M.bande(NOIR,S([[.024,-.044],[.062,.007],[.106,.017],[.152,.008],[.198,.036]]),S([[.033,-.037],[.066,-.009],[.106,-.003],[.15,-.015],[.164,-.004]]),.0125);
    M.bande(NOIR,S([[.036,-.038],[.07,-.053],[.112,-.048],[.154,-.012]]),S([[.034,-.041],[.07,-.059],[.114,-.054],[.158,-.012]]),.01);
    M.bande(NOIR,S([[.02,.052],[.074,.078],[.134,.086],[.184,.056]]),S([[.024,.034],[.076,.058],[.134,.07],[.184,.054]]),.012);
   }
   // Bouche fermée, un coin plus haut que l'autre : le sourire de quelqu'un qui sait.
   const ligne=[[-.054,-.137],[-.03,-.143],[0,-.146],[.03,-.142],[.062,-.128]];
   M.bande(0xb00d38,[[-.054,-.137],[-.03,-.127],[-.009,-.121],[.03,-.126],[.062,-.128]],ligne,.011);
   M.bande(CRAMOISI,ligne,[[-.054,-.137],[-.032,-.162],[0,-.172],[.034,-.161],[.062,-.128]],.014);
   M.bande(0x4a0818,[[-.056,-.135],[-.03,-.141],[0,-.144],[.03,-.14],[.066,-.125]],[[-.056,-.138],[-.03,-.1455],[0,-.149],[.03,-.1445],[.066,-.129]],.0165);
   M.bande(0xf0486c,[[-.016,-.153],[.016,-.152]],[[-.012,-.16],[.014,-.159]],.0165,0);
   M.rond(0x2a1210,.112,-.098,.0085,.0085,.004,5);
   // Chevelure tirée vers le haut. La ligne des cheveux descend sur les tempes, monte sur la nuque.
   const N=12,anneau=(f)=>Array.from({length:N},(_,i)=>{const a=i*TAU/N;return f(a,i)}),front=[.172,.15,.085,.0,-.07,-.12,-.135];
   B.hull([
    anneau((a,i)=>[.2*sin(a),front[min(i,N-i)],-.006+.2*cos(a)]),
    anneau((a,i)=>[.222*sin(a),[.21,.19,.14,.07,-.01,-.06,-.07][min(i,N-i)],-.01+.216*cos(a)]),
    anneau((a,i)=>[.196*sin(a),[.25,.24,.22,.18,.13,.09,.08][min(i,N-i)],-.022+.2*cos(a)]),
    anneau(a=>[.115*sin(a),.268,-.05+.12*cos(a)])],(i,j)=>(i*5+j*3)%7===0?c.meche:c.hair,{cap0:false});
   // Grandes mèches du devant : une raie à sa droite, une vague qui barre le front, deux pointes libres le long des joues.
   const m=(p,w,t,o)=>lame(B,c.hair,p,w,t,{fil:c.meche,...o});
   m([[-.03,.268,.03],[.03,.262,.14],[.11,.21,.2],[.182,.115,.178],[.222,.0,.12],[.232,-.11,.085],[.205,-.2,.09]],.07,.04);
   m([[-.045,.268,.05],[.0,.256,.165],[.05,.19,.22],[.108,.105,.224],[.15,.04,.2]],.056,.036);
   m([[-.055,.262,.05],[-.035,.245,.165],[-.01,.18,.214],[.028,.12,.222],[.045,.082,.22]],.034,.024);
   m([[-.055,.26,.03],[-.105,.235,.13],[-.155,.165,.155],[-.188,.075,.13],[-.198,.0,.112]],.05,.032);
   m([[-.1,.24,.0],[-.18,.17,.06],[-.212,.05,.075],[-.216,-.07,.075],[-.196,-.17,.09]],.034,.026);
   m([[.1,.24,-.02],[.19,.16,.03],[.222,.04,.04],[.226,-.08,.03]],.03,.024);
   // Le lotus d'or couronne la racine de la queue de cheval ; son plus grand pétale est devant (a = 0).
   const G=[0,.262,-.085],A=V(0,.86,-.5).normalize(),X=V(1,0,0),Z=X.clone().cross(A);
   const sur=(a,r,h)=>V(...G).addScaledVector(X,sin(a)*r).addScaledVector(Z,cos(a)*r).addScaledVector(A,h).toArray(),de=a=>X.clone().multiplyScalar(sin(a)).addScaledVector(Z,cos(a));
   B.hull([-.03,.012,.03].map((h,j)=>Array.from({length:10},(_,i)=>sur(i*TAU/10,[.098,.108,.094][j],h))),(i,j)=>i%2?OR:OR2,{cap0:false,cap1:false});
   for(let i=0;i<9;i++){const a=(i-4)*.6,l=.17-.018*abs(i-4);petale(B,sur(a,.088,0),sur(a,.19,l),.06,de(a).toArray())}
   for(let i=0;i<8;i++){const a=(i-3.5)*.62;petale(B,sur(a,.08,.01),sur(a,.125,.235-.022*abs(i-3.5)),.054,de(a).toArray(),OR2,OR)}
   gemme(B,...sur(0,.11,.012),.02,de(0).toArray());
  },
  veste:c=>(L,O,R,F)=>{
   const B=facettes(F),K=(i,j)=>(i*3+j)%4===0?c.kit2:c.kit,W=(i,j)=>(i*5+j*3)%4===0?c.pants2:c.pants;
   const tour=(y,rx,rz,cz=0,n=10)=>Array.from({length:n},(_,i)=>{const a=(i+.5)*TAU/n;return [rx*1.05*sin(a),y,cz+rz*1.05*cos(a)]});
   L(c.skin,[[.6,.1],[.83,.112,.112,0,.018]]);
   B.hull([tour(-.21,.15,.13),tour(-.11,.25,.2),tour(.0,.226,.18),tour(.05,.21,.17)],W);
   // Haut ajusté, taille marquée, col montant.
   B.hull([tour(.0,.232,.186),tour(.1,.208,.172),tour(.24,.23,.18,.004),tour(.4,.272,.215,.022),tour(.52,.3,.2,.012),tour(.615,.33,.18),tour(.69,.17,.145)],K);
   B.hull([tour(.67,.15,.14),tour(.72,.125,.124,.006),tour(.785,.132,.13,.01)],K);
   B.hull([tour(.775,.137,.135,.01),tour(.8,.139,.137,.01)],OR);B.hull([tour(.012,.24,.194),tour(.036,.236,.19)],OR);
   // Patte de boutonnage d'or qui descend du col, et le lotus brodé sur le cœur.
   const f=(pts,r=.0085)=>B.path(OR,pts,r);
   f([[-.0,.79,.152],[-.012,.7,.152],[-.06,.6,.205],[-.09,.46,.246],[-.1,.3,.21]]);f([[.055,.79,.14],[.05,.715,.142],[.14,.655,.135]]);f([[-.055,.79,.14],[-.055,.715,.142],[-.16,.655,.125]]);
   f([[-.14,.66,-.12],[0,.6,-.205],[.14,.66,-.12]]);
   lotus(B,[-.165,.5,.206],[-.35,.05,1],.062,OR,null);
   // Ceinture de maquilleuse : boucle, sacoches, rouges alignés, médaillon.
   B.hull([tour(-.075,.262,.208),tour(-.012,.252,.2)],(i,j)=>i%3?0x3a1230:0x4c1c40);B.hull([tour(-.014,.256,.204),tour(-.004,.254,.202)],OR2);
   const poche=(x,y,z,w,h,d,r)=>{const cr=cos(r),sr=sin(r),P=(a,b,e)=>[x+a*cr+e*sr,y+b,z-a*sr+e*cr],box=(w,h,d,oy,oz,col)=>{const q=(a,b)=>[P(-w,a,b),P(w,a,b)];const [A,Bb]=q(-h+oy,d+oz),[C,D]=q(h+oy,d+oz),[E,G]=q(-h+oy,-d+oz),[H,I]=q(h+oy,-d+oz);B.quad(A,Bb,D,C,col);B.quad(Bb,G,I,D,col);B.quad(E,A,C,H,col);B.quad(C,D,I,H,col);B.quad(G,Bb,A,E,col)};
    box(w,h,d,0,0,0x4e1c44);box(w*1.05,h*.36,d*1.12,h*.62,.004,0x6a2a56);const g=P(0,h*.2,d*1.2+.004);O(OR,...g,.014,.014,.012)};
   poche(.09,-.085,.205,.045,.052,.026,.35);poche(-.235,-.09,-.02,.05,.056,.03,-1.45);poche(.1,-.09,-.2,.05,.05,.026,2.7);
   for(let i=0;i<3;i++){const a=1.02+i*.17,x=.262*sin(a),z=.208*cos(a);R([CRAMOISI,FUCHSIA,0x8a3cf0][i],[x,-.05,z],[x,.022,z],.015,.012,5);R(OR,[x,-.105,z],[x,-.03,z],.02,.02,6);R(0x3a1230,[x,-.12,z],[x,-.075,z],.022,.022,6)}
   R(OR,[-.02,-.07,.214],[-.02,-.016,.206],.008);R(OR,[.036,-.07,.212],[.036,-.016,.205],.008);R(OR,[-.02,-.07,.214],[.036,-.07,.212],.008);R(OR,[-.02,-.016,.206],[.036,-.016,.205],.008);
  },
  bras:(c,s)=>(L,O,R,F)=>{
   const B=facettes(F);
   L(c.skin,[[-.2,.06],[-.07,.12],[.12,.135],[.3,.132],[.46,.112],[.654,.12],[.845,.094],[1.067,.086]]);
   // Manche courte bouffante, structurée, resserrée dans un brassard d'or.
   const tour=(y,r,j,n=8)=>Array.from({length:n},(_,i)=>{const a=(i+.5)*TAU/n,k=r*(1+.05*(i%2?1:-1)*j);return [k*sin(a),y,k*cos(a)]});
   B.hull([tour(-.27,.07,0),tour(-.2,.16,1),tour(-.06,.215,1),tour(.12,.226,1),tour(.26,.2,1),tour(.35,.165,0)],(i,j)=>(i+j*3)%5===0?c.kit2:c.kit);
   L(OR,[[.335,.168],[.36,.174]]);L(OR,[[.4,.138],[.42,.146],[.47,.144,.144,0,0,OR2],[.5,.132]],10);
  },
  'avant-bras':c=>(L,O,R,F)=>{
   L(c.skin,[[-.108,.07],[.093,.104],[.332,.112,.102],[.491,.094],[.72,.074],[1.02,.066]]);
   L(OR,[[.7,.09],[.72,.112],[.76,.1,.1,0,0,OR2],[.84,.108],[.93,.128,.128,0,0,OR],[.955,.118]],10);
  },
  main:(c,s)=>(L,O,R,F)=>{
   const B=facettes(F),pave=(col,x0,x1,hy,hz,fin,oy=0,oz=0)=>B.hull([[x0,1],[x1,fin]].map(([x,k])=>[[x,oy-hy*k,oz+hz*k],[x,oy-hy*k,oz-hz*k],[x,oy+hy*k,oz-hz*k],[x,oy+hy*k,oz+hz*k]].reverse()),col);
   pave(c.gant,-.06,.105,.09,.045,.98);pave(OR2,.095,.112,.09,.046,1);
   for(let i=0;i<4;i++){const y=.066-i*.044;pave(c.skin,.1,.205-abs(i-1.2)*.014,.02,.026,.78,y);pave(CRAMOISI,.196-abs(i-1.2)*.014,.232-abs(i-1.2)*.014,.013,.016,.35,y,.006)}
   pave(c.skin,.02,.12,.026,.026,.75,.112,.03);pave(CRAMOISI,.112,.142,.014,.015,.4,.112,.034);
   lotus(B,[.03,0,-s*-.046],[0,0,s],.042,OR,null);lotus(B,[.03,0,-s*.046],[0,0,-s],.042,OR,null);
  },
  cuisse:c=>(L,O,R,F)=>{
   const B=facettes(F),tour=(y,r,j=0,n=8)=>Array.from({length:n},(_,i)=>{const a=(i+.5)*TAU/n,k=r*(1+.06*(i%2?1:-1)*j);return [k*sin(a),y,k*cos(a)]});
   B.hull([tour(-.124,.14),tour(.08,.2,.5),tour(.34,.222,1),tour(.66,.228,1),tour(.96,.236,1),tour(1.1,.205)],(i,j)=>(i*3+j)%5===0?c.pants2:c.pants);
  },
  jambe:c=>(L,O,R,F)=>{
   const B=facettes(F),tour=(y,r,j=0,cx=0,n=8)=>Array.from({length:n},(_,i)=>{const a=(i+.5)*TAU/n,k=r*(1+.07*(i%2?1:-1)*j);return [cx+k*sin(a),y,k*cos(a)]});
   L(c.skin,[[.7,.074],[.86,.066],[1.02,.064]]);
   B.hull([tour(-.14,.2),tour(-.02,.236,1),tour(.24,.242,1,-.012),tour(.46,.232,1,-.02),tour(.64,.196,1,-.012),tour(.755,.128),tour(.79,.1)],(i,j)=>(i*3+j*2)%5===0?c.pants2:c.pants);
   L(c.kit2,[[.77,.108],[.8,.116],[.835,.1]]);
  },
  pied:(c,s)=>(L,O,R,F)=>{
   const B=facettes(F),cuir=0xf6ead2;
   // Basket montante : semelle épaisse, empiècements violets, lotus sur la languette.
   L(c.semelle,[[-.119,.19,.1,.074],[-.1,.212,.112,.074]],12);L(cuir,[[-.1,.214,.113,.074],[-.06,.214,.114,.07]],12);L(c.panneau,[[-.06,.206,.108,.07],[-.046,.204,.107,.066]],12);
   L(cuir,[[-.046,.2,.104,.066],[-.01,.188,.1,.056],[.035,.15,.096,.028],[.09,.112,.09,.004],[.15,.1,.09,-.006],[.175,.096,.088,-.008,0,c.panneau]],10);
   for(const k of [-1,1]){
    const z=k*.1,q=(a,b,d,e,col)=>k>0?B.quad(a,b,d,e,col):B.quad(e,d,b,a,col);
    q([-.12,-.04,z*1.08],[-.03,-.04,z*1.12],[-.05,.075,z*1.02],[-.115,.1,z*.94],c.panneau);q([.02,-.04,z*1.12],[.13,-.042,z*1.1],[.075,.02,z*1.08],[-.005,.03,z*1.08],c.panneau);
    q([.18,-.044,z*1.02],[.25,-.045,z*.5],[.22,-.012,z*.5],[.165,-.008,z*.98],c.panneau);
   }
   for(let i=0;i<4;i++)R(0xfffaf0,[.045+i*.036,.115-i*.034,-.07],[.05+i*.036,.115-i*.034,.07],.011);
   B.hull([[[.05,.1,.05],[.05,.1,-.05],[-.0,.1,-.05],[-.0,.1,.05]],[[.105,.235,.056],[.105,.235,-.056],[.06,.235,-.056],[.06,.235,.056]]].map(r=>r),c.panneau);
   lotus(B,[.093,.185,0],[1,.32,0],.05,OR,null);R(OR,[-.118,.02,0],[-.118,.13,0],.013);
  }
 };
 const piece=(nom,c)=>{const base=nom.replace(/-?1$/,''),s=nom.endsWith('-1')?-1:1;return PIECES[base]?.(c,s)||(()=>{})};

 // ── Accessoires. Un seul dessin par objet : la main, le terrain et les cinématiques prennent le même. Longs objets le long de +x.
 const tailler=(cle,f)=>{const m=sculpt('venus-'+cle,f,{facets:.7,contrast:1,surface:surface(-1)});m.name='accessoire-'+cle;return m};
 const disque=(B,col,y,r,n=12,haut=1,z=0)=>{for(let i=0;i<n;i++){const p=k=>[r*sin((i+k)*TAU/n),y,z+r*cos((i+k)*TAU/n)];haut>0?B.tri([0,y,z],p(0),p(1),typeof col==='function'?col(i):col):B.tri([0,y,z],p(1),p(0),typeof col==='function'?col(i):col)}};
 const boitier=(cle,fond)=>tailler(cle,(L,O,R,F)=>{const B=facettes(F);L(OR,[[-.035,.15],[-.02,.172],[.0,.176,.176,0,0,OR2],[.018,.168]],12);L(0x4a1638,[[-.048,.12],[-.034,.156]],12);fond(B,L,O,R)});
 const OBJETS={
  rouge:()=>tailler('rouge',(L,O,R)=>{R(0x4a1638,[-.13,0,0],[-.02,0,0],.036,.036,8);R(OR,[-.03,0,0],[.035,0,0],.032,.03,8);R(OR2,[-.13,0,0],[-.115,0,0],.039,.039,8);R(CRAMOISI,[.03,0,0],[.1,0,0],.024,.024,6);R(0xf0486c,[.1,0,0],[.145,.012,0],.024,.006,6)}),
  pinceau:()=>tailler('pinceau',(L,O,R)=>{R(OR,[-.24,0,0],[-.02,0,0],.012,.02,6);R(OR2,[-.02,0,0],[.05,0,0],.026,.034,6);R(0x8a1038,[.05,0,0],[.13,0,0],.034,.062,7);R(0xd8326e,[.13,0,0],[.2,0,0],.062,.04,7);R(ROSE,[.2,0,0],[.235,0,0],.04,.006,7)}),
  flacon:()=>tailler('flacon',(L,O,R,F)=>{const B=facettes(F);
   L(0xff6fb0,[[-.19,.09],[-.16,.14,.14,0,0,0xe83a92],[-.03,.17,.17,0,0,0xffa6cf],[.08,.12,.12,0,0,0xff7db8],[.12,.06]],8);
   L(OR,[[-.2,.1],[-.185,.12]],8);L(OR,[[.11,.07],[.14,.075],[.17,.045,.045,0,0,OR2],[.23,.045],[.25,.06]],8);R(OR,[.02,.215,0],[.1,.215,0],.018,.026,6);
   R(OR2,[-.03,.215,0],[-.11,.2,0],.014,.014);O(0xb80a62,-.17,.19,0,.07,.075,.07,8);R(FUCHSIA,[-.17,.12,0],[-.18,.0,0],.018,.034,6);
   lotus(B,[0,-.05,.165],[0,0,1],.085,OR);lotus(B,[0,-.05,-.165],[0,0,-1],.085,OR)}),
  houppe:()=>tailler('houppe',(L,O,R,F)=>{const B=facettes(F),g=new T.IcosahedronGeometry(1,2),v=g.attributes.position;
   for(let i=0;i<v.count;i+=3){const p=[0,1,2].map(k=>V().fromBufferAttribute(v,i+k)),c=p[0].clone().add(p[1]).add(p[2]).normalize();if(abs(c.y)<.2)continue;const h=c.clone().multiplyScalar(.5*(1.02+.07*sin(i*7.1))).toArray(),q=p.map(w=>w.multiplyScalar(.478).toArray()),k=i/3%3;for(let j=0;j<3;j++)F(q[j],q[(j+1)%3],h,k===0?0xffcbe0:k===1?0xffbcd6:0xffaccb)}g.dispose();
   L(0x9a0a52,[[-.125,.452],[-.105,.474,.474,0,0,FUCHSIA],[.105,.474,.474,0,0,0xe81a80],[.125,.452]],16);L(OR,[[-.128,.462],[-.108,.482]],16);L(OR,[[.108,.482],[.128,.462]],16);
   for(const s of [-1,1]){lotus(B,[0,0,s*.482],[0,0,s],.15,OR);lotus(B,[s*.482,0,0],[s,0,0],.12,OR)}}),
  poudrier:()=>{
   const g=new T.Group(),bas=boitier('poudrier-bas',(B,L)=>{disque(B,i=>i%4?0xf06aa0:0xff8dba,.028,.135);L(OR,[[.016,.135],[.026,.148]],12)}),haut=tailler('poudrier-haut',(L,O,R,F)=>{const B=facettes(F);
    // Charnière à l'origine, le couvercle s'étend vers -z quand il est ouvert à plat. Miroir dessous, lotus dessus.
    const q=(y,r)=>Array.from({length:12},(_,i)=>[r*sin((i+.5)*TAU/12),y,.172+r*cos((i+.5)*TAU/12)]);B.hull([q(0,.165),q(.02,.176),q(.035,.15)],(i,j)=>j===2?0x6a1444:i%2?OR:OR2,{cap0:false});
    disque(B,i=>i%5===0?0xffffff:0xbfe2f4,.004,.155,12,-1,.172);lotus(B,[0,.034,.172],[0,1,0],.1,OR)});
   haut.position.set(0,.02,-.172);g.add(bas,haut);g.name='accessoire-poudrier';g.ouvre=k=>{haut.rotation.x=-k};g.ouvre(0);return g},
  // Le même, miroir fêlé : la défaite.
  'poudrier-casse':()=>{const g=OBJETS.poudrier();g.children[1].add(tailler('felure',(L,O,R)=>{for(const l of [[[-.02,.19],[.05,.24],[.04,.29],[.09,.31]],[[-.02,.19],[-.09,.22],[-.12,.28]],[[-.02,.19],[-.05,.12],[-.02,.06],[-.06,.03]],[[-.02,.19],[.07,.15],[.13,.17]],[[.05,.24],[.12,.24]]])for(let i=1;i<l.length;i++)R(0x3a1030,[l[i-1][0],-.004,l[i-1][1]],[l[i][0],-.004,l[i][1]],.006,.004,4)}));return g},
  palette:()=>{
   const g=new T.Group(),bas=tailler('palette-bas',(L,O,R,F)=>{const B=facettes(F);B.box(OR,0,0,0,.62,.05,.24,.12);B.box(0x3a0f30,0,.018,0,.585,.03,.205,.1);
     PIGMENTS.forEach((c,i)=>{B.box(c,-.226+i*.113,.034,0,.096,.018,.165,.12);B.tri([-.262+i*.113,.0445,.07],[-.2+i*.113,.0445,.0],[-.262+i*.113,.0445,-.05],new T.Color(c).lerp(new T.Color(0xffffff),.35).getHex())});lotus(B,[0,0,.128],[0,0,1],.05,OR)}),
    haut=tailler('palette-haut',(L,O,R,F)=>{const B=facettes(F);B.box(OR,0,.012,.12,.62,.03,.24,.12);B.quad([-.285,-.005,.22],[.285,-.005,.22],[.285,-.005,.02],[-.285,-.005,.02],0xbfe2f4);B.quad([-.285,-.005,.02],[.285,-.005,.02],[.285,-.005,.22],[-.285,-.005,.22],0xbfe2f4);B.tri([-.2,-.007,.02],[-.05,-.007,.02],[-.2,-.007,.22],0xffffff);lotus(B,[0,.028,.12],[0,1,0],.08,OR);lotus(B,[0,.0,.245],[0,0,1],.05,OR)}),
    cadre=tailler('palette-cadre',(L,O,R)=>{for(const [a,b] of [[[-1,-1],[1,-1]],[[1,-1],[1,1]],[[1,1],[-1,1]],[[-1,1],[-1,-1]]])R(0xffffff,[a[0]*.053,.052,a[1]*.088],[b[0]*.053,.052,b[1]*.088],.0085)});
   haut.position.set(0,.03,-.12);g.add(bas,haut,cadre);g.name='accessoire-palette';g.ouvre=k=>{haut.rotation.x=-k};g.choix=i=>{cadre.position.x=-.226+i*.113};g.ouvre(0);g.choix(0);return g},
  telephone:()=>tailler('telephone',(L,O,R,F)=>{const B=facettes(F);B.box(OR,0,0,0,.17,.32,.03,.18);B.box(0x1a1030,0,0,.012,.15,.295,.02,.14);lotus(B,[0,.02,-.018],[0,0,-1],.06,OR)}),
  // Le Lotus Sentinelle : le poudrier au sol, sa fleur de cristal repliée dedans, trois pinceaux en orbite.
  sentinelle:()=>{
   const g=new T.Group(),bas=OBJETS.poudrier(),fleur=new T.Group(),P=[],pin=[];bas.scale.setScalar(2.1);bas.position.y=.1;
   const feuille=tailler('petale-cristal',(L,O,R,F)=>petale(facettes(F),[0,0,0],[0,.62,.12],.15,[0,.1,1],0x8a3cf0,0xc06aff)),coeur=tailler('coeur-cristal',(L,O,R,F)=>{L(0x7df0e8,[[0,.05],[.12,.12,.12,0,0,TURQUOISE],[.36,.02]],6)});
   for(let k=0;k<2;k++)for(let i=0;i<(k?5:8);i++){const a=(i+k*.5)*TAU/(k?5:8),axe=new T.Group(),f=feuille.clone();f.scale.setScalar(k?.78:1);axe.rotation.y=a;f.position.z=k?.05:.12;axe.add(f);fleur.add(axe);P.push([f,k])}
   fleur.add(coeur);fleur.position.y=.16;for(let i=0;i<3;i++){const o=OBJETS.pinceau();o.scale.setScalar(2.4);g.add(o);pin.push(o)}g.add(bas,fleur);g.name='accessoire-sentinelle';
   // ferme 0 : boîtier clos ; 1 : fleur épanouie. tour : angle des pinceaux, sortie : leur rayon.
   g.ouvre=(k,tour=0,sortie=0)=>{bas.ouvre(min(1,k*2)*1.9);fleur.visible=k>.05;fleur.scale.setScalar(max(.01,min(1,k*1.15)));fleur.rotation.y=tour*.3;for(const [f,i] of P)f.rotation.x=(i?.42:1.0)*k;pin.forEach((o,i)=>{o.visible=sortie>.02;const a=tour+i*TAU/3;o.position.set(cos(a)*sortie,.75+.12*sin(a*2),-sin(a)*sortie);o.rotation.set(0,a+PI/2,.55,'YXZ')})};g.ouvre(0);return g}
 };
 const objet=nom=>OBJETS[nom]();

 // ── Ce qui pend : une chaîne de points lestés, dans le monde. Chaque point est ramené vers sa place de repos, garde sa distance au précédent,
 // ne se plie pas au-delà d'un angle, et ne traverse ni le corps ni le sol. Sans horloge (portraits, fantômes) : la pose de repos.
 class Chaine{
  constructor(repos,{raideur,souplesse,frein,angle}){Object.assign(this,{repos:repos.map(p=>V(...p)),raideur,souplesse,frein,angle,p:null});const n=this.n=repos.length;this.long=this.repos.map((p,i)=>i?p.distanceTo(this.repos[i-1]):0);this.k=this.repos.map((_,i)=>raideur+(souplesse-raideur)*(i/(n-1))**.7);this.cible=repos.map(()=>V());this.base=V()}
  // base : l'attache dans le monde. f : côté, H : taille, tour : rotation du corps, vent : poussée vers l'arrière et le haut.
  viser(base,f,H,tour,lever){
   const c=this.cible;c[0].copy(base);const t=V();for(let i=1;i<this.n;i++){t.subVectors(this.repos[i],this.repos[i-1]);const u=i/(this.n-1),a=tour*(1-u*.85)-lever*(.35+.65*u);const x=t.x*cos(a)-t.y*sin(a),y=t.x*sin(a)+t.y*cos(a);c[i].set(c[i-1].x+f*x*H,c[i-1].y+y*H,c[i-1].z+t.z*H)}
   return c;
  }
  avancer(base,dt,H,sol,boules){
   const c=this.cible,saut=this.p&&this.base.distanceTo(base);
   if(!this.p||dt<0||dt>.25||saut>1.6*H){this.p=c.map(v=>v.clone());this.v=c.map(()=>V());this.base.copy(base);return this.p}
   if(dt<=0&&saut>.02){this.p=null;return this.avancer(base,dt,H,sol,boules)} // même instant, autre pose : l'image par image repart du repos
   if(dt<=0||dt<.0165&&saut===0)return this.p;
   const N=max(1,min(10,Math.ceil(dt*120))),h=dt/N,d=V(),r=V(),b0=this.base.clone(),dec=V();
   for(let s=1;s<=N;s++){
    const u=s/N;dec.lerpVectors(b0,base,u).sub(base); // les places de repos suivent l'attache, sous-pas par sous-pas
    this.p[0].copy(base).add(dec);
    for(let i=1;i<this.n;i++){
     const p=this.p[i],v=this.v[i],av=p.clone();v.multiplyScalar(Math.exp(-this.frein*h)).addScaledVector(d.copy(c[i]).add(dec).sub(p),this.k[i]*h);p.addScaledVector(v,h);
     const a=this.p[i-1];d.subVectors(p,a);r.subVectors(c[i],c[i-1]);const l=this.long[i]*H,e=d.angleTo(r),m=this.angle*(.3+.7*i/(this.n-1));
     if(e>m&&e>.001)d.normalize().lerp(r.normalize(),1-m/e);p.copy(a).addScaledVector(d.normalize(),l);
     for(const [o,R] of boules){d.subVectors(p,o);const q=d.length();if(q<R)p.copy(o).addScaledVector(d.divideScalar(q||1),R)}
     if(p.y<sol)p.y=sol;
     v.subVectors(p,av).divideScalar(h).clampLength(0,14*H);
    }
   }
   this.base.copy(base);return this.p;
  }
 }
 const QUEUE=[[0,0,0],[-.11,.115,.01],[-.27,.15,.02],[-.425,.07,.03],[-.52,-.09,.03],[-.53,-.29,.02],[-.49,-.49,.0],[-.51,-.69,.0],[-.62,-.87,.02],[-.79,-.98,.04],[-.95,-.95,.04]];
 const PAN_A=[[0,0,0],[-.05,-.13,.09],[-.1,-.27,.13],[-.15,-.41,.15],[-.21,-.55,.15],[-.28,-.68,.14],[-.36,-.8,.13],[-.46,-.9,.12],[-.57,-.97,.12]],PAN_B=[[0,0,0],[-.13,-.05,.03],[-.26,-.13,.02],[-.39,-.23,.0],[-.53,-.33,-.02],[-.66,-.44,-.03],[-.79,-.56,-.03],[-.91,-.69,-.02],[-1.02,-.82,0]];
 // Les mèches de la queue : décalage sur le côté et vers l'extérieur, largeur, début et fin sur la longueur.
 const MECHES=[[0,0,.165,.1,0,1],[.1,.03,.105,.075,.05,.88],[-.1,.02,.11,.075,.03,.8],[.03,.13,.095,.065,.08,.7],[-.02,-.13,.1,.065,.06,.93]];

 // Matière de la soie peinte. Une teinture remplace le fuchsia seul : l'or et l'aubergine des bordures restent.
 const soies=new Map();
 function soie(teinte){
  if(soies.has(teinte))return soies.get(teinte);
  const peint=typeof art==='object'&&art.D['venus-etoffe'],m=new T.MeshStandardMaterial({color:peint?0xffffff:FUCHSIA,map:peint?art.tex('venus-etoffe'):null,roughness:.62,side:T.DoubleSide,flatShading:true});
  if(teinte!=null)m.onBeforeCompile=function(s){T.Material.prototype.onBeforeCompile.call(this,s);s.uniforms.uSoie={value:new T.Color(teinte)};
   s.fragmentShader='uniform vec3 uSoie;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nfloat fuchsia=smoothstep(.03,.09,diffuseColor.b-diffuseColor.g);diffuseColor.rgb=mix(diffuseColor.rgb,uSoie*diffuseColor.r*1.5,fuchsia);')};
  m.customProgramCacheKey=()=>'soie'+teinte;soies.set(teinte,m);return m;
 }
 // Un maillage dont les sommets changent à chaque image : indexé, facettes calculées par la carte graphique.
 function souple(n,index,matiere,{uv,rgb,surf}={}){
  const g=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(n*3),3);pos.setUsage(T.DynamicDrawUsage);g.setAttribute('position',pos);g.setAttribute('normal',new T.BufferAttribute(new Float32Array(n*3).map((_,i)=>i%3===2?1:0),3));
  if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));if(rgb)g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));if(surf)g.setAttribute('surf',new T.Float32BufferAttribute(surf,2));
  g.setIndex(index);const m=new T.Mesh(g,matiere);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;return m;
 }

 // ── Montage, une fois par corps. rig : ce que makeAthlete vient de fabriquer.
 function monter(rig,c,M,mat){
  const {pivot,parts,root}=rig,tete=parts.visage,buste=parts.veste,H=M.height,mains=[parts['main-1'],parts.main1],pieds=[parts['pied-1'],parts.pied1];
  const ajoute=(o,nom)=>{o.name=nom;pivot.add(o);return o};
  // Queue de cheval : cinq lames autour d'une même chaîne.
  const RG=13,cotes=5,idx=[],rgb=[],sf=[],t1=new T.Color(c.hair),t2=new T.Color(c.meche);
  // Facettes franches et couleur par facette : les sommets ne sont pas partagés.
  let nv=0;for(let l=0;l<MECHES.length;l++)for(let j=0;j<RG-1;j++)for(let i=0;i<cotes;i++){const k=(i*2+j*3+l)%7===0?t2:t1,f=1+.1*sin((l*31+j*7+i)*3.1);for(let v=0;v<6;v++){idx.push(nv++);rgb.push(k.r*f,k.g*f,k.b*f);sf.push(.5,.04)}}
  const queue=ajoute(souple(nv,idx,mat,{rgb,surf:sf}),'accessoire-queue');
  // L'étoffe : un pan entre deux chaînes, brodé sur ses deux bords.
  const NL=PAN_A.length,NC=6,uv=[],ix=[];for(let j=0;j<NL;j++)for(let i=0;i<NC;i++){uv.push(j/(NL-1)*1.05+.1,i/(NC-1));if(i&&j){const a=j*NC+i,b=a-1,d=a-NC,e=d-1;ix.push(e,d,a,e,a,b)}}
  const pan=ajoute(souple(NL*NC,ix,soie(c.etoffe),{uv}),'accessoire-etoffe');
  echarpe(buste,c,M);
  // Boucle ronde qui retient l'étoffe sur la hanche ; sa pierre prend la couleur du pigment choisi.
  const pigment=new T.MeshStandardMaterial({color:PIGMENTS[0],emissive:PIGMENTS[0],emissiveIntensity:.35,roughness:.15,flatShading:true}),ici=V(-.165,-.035,.17);
  const agrafe=tailler('agrafe',(L,O,R,F)=>{const B=facettes(F);for(let i=0;i<8;i++){const a=i*TAU/8;petale(B,[.03*sin(a),.03*cos(a),.0],[.092*sin(a),.092*cos(a),.004],.028,[0,0,1])}for(let i=0;i<8;i++){const p=(k,r,z)=>[r*sin((i+k)*TAU/8),r*cos((i+k)*TAU/8),z];B.quad(p(1,.062,.012),p(0,.062,.012),p(0,.045,.034),p(1,.045,.034),i%2?OR:OR2)}});
  const cristal=new T.Mesh(new T.OctahedronGeometry(.046,1).scale(1,1,.7),pigment);cristal.position.z=.03;agrafe.add(cristal);buste.add(agrafe);agrafe.position.copy(ici).multiply(V(M.width*morphology.girth(M,-.03),1,1)).add(V(0,0,.03));agrafe.rotation.y=-.5;
  // Boucles d'oreilles et médaillon : trois petits pendules.
  const boucle=tailler('boucle',(L,O,R,F)=>{const B=facettes(F);R(OR,[0,0,0],[0,-.03,0],.005,.005);O(OR,0,-.034,0,.011);B.hull([[[0,-.045,0],[0,-.045,0],[0,-.045,0],[0,-.045,0]],[[0,-.085,.017],[.034,-.085,0],[0,-.085,-.017],[-.034,-.085,0]],[[0,-.14,0],[0,-.14,0],[0,-.14,0],[0,-.14,0]]],(i,j)=>OR);B.hull([[[0,-.058,.012],[.0,-.058,.012],[0,-.058,-.012],[0,-.058,-.012]],[[0,-.086,.024],[.022,-.086,.012],[0,-.086,-.024],[-.022,-.086,.012]],[[0,-.122,.01],[0,-.122,.01],[0,-.122,-.01],[0,-.122,-.01]]],(i,j)=>i%2?TURQUOISE:0x7df0e8)});
  const medaille=tailler('medaillon',(L,O,R,F)=>{const B=facettes(F);R(OR2,[0,0,0],[0,-.03,0],.006);for(const z of [-1,1]){for(let i=0;i<10;i++){const p=(k,r,d)=>[r*sin((i+k)*TAU/10),-.078+r*cos((i+k)*TAU/10),z*d];const q=(a,b,d,col)=>z>0?B.tri(a,d,b,col):B.tri(a,b,d,col);q([0,-.078,z*.018],p(0,.045,.014),p(1,.045,.014),OR2);q(p(0,.045,.014),p(0,.055,.004),p(1,.055,.004),OR);q(p(0,.045,.014),p(1,.055,.004),p(1,.045,.014),OR)}lotus(B,[0,-.07,z*.018],[0,0,z],.036,OR,null)}});
  const pendules=[[1,tete,V(.212,-.085,.0),.09],[-1,tete,V(-.212,-.085,.0),.09],[0,buste,V(.0,-.075,.225),.09]].map(([s,o,at,l])=>{const m=(s?boucle:medaille).clone();m.name='accessoire-pendule';o.add(m);m.position.copy(at).multiplyScalar(s?M.head:1);if(!s)m.position.x*=M.width;return {m,o,l,r:new locomotion.Ressort({raideur:150,amorti:5.5,air:.004,borne:.07})}});
  // Paupières, bouches et lueur : montrées par humeur().
  const masque=(cle,f)=>{const m=sculpt('venus-masque-'+cle,(L,O,R,F)=>f(peintre(F)),{surface:surface(-1),warp:([x,y,z])=>[x*M.head,y*M.head,z*M.head]});m.name='accessoire-'+cle;m.visible=false;m.castShadow=false;tete.add(m);return m};
  const paupiere=s=>P=>{const S=l=>s>0?l:P.miroir(l);P.bande(0xd01a74,S([[.028,-.03],[.066,.002],[.106,.01],[.156,.0]]),S([[.032,-.046],[.07,-.052],[.112,-.047],[.156,-.014]]),.0155);P.bande(NOIR,S([[.028,-.044],[.07,-.05],[.112,-.045],[.156,-.012],[.196,.012]]),S([[.026,-.052],[.07,-.064],[.114,-.058],[.16,-.022],[.172,-.012]]),.017)};
  const cache=(P,d)=>P.bande(c.skin,[[-.075,-.112],[-.03,-.112],[.03,-.112],[.075,-.112]],[[-.07,-.18],[-.03,-.186],[.03,-.186],[.07,-.18]],d);
  const visages={clinG:masque('clin-g',paupiere(1)),clinD:masque('clin-d',paupiere(-1)),
   baiser:masque('baiser',P=>{cache(P,.0172);P.rond(0xb00d38,0,-.136,.03,.02,.03,8);P.rond(CRAMOISI,0,-.158,.032,.019,.034,8);P.rond(0x4a0818,0,-.147,.012,.006,.038,6)}),
   rire:masque('rire',P=>{cache(P,.0172);const h=[[-.062,-.126],[-.03,-.122],[0,-.12],[.03,-.121],[.068,-.119]],b=[[-.062,-.13],[-.034,-.166],[0,-.178],[.036,-.164],[.068,-.124]];P.bande(CRAMOISI,h.map(([x,y])=>[x*1.12,y+.01]),b.map(([x,y])=>[x*1.12,y-.011]),.019);P.bande(0x4a0818,h,b,.021);P.bande(0xffffff,[[-.054,-.128],[-.03,-.1245],[0,-.123],[.03,-.1235],[.06,-.122]],[[-.046,-.14],[-.03,-.142],[0,-.143],[.03,-.141],[.05,-.135]],.0228)}),
   oh:masque('oh',P=>{cache(P,.0172);P.rond(CRAMOISI,0,-.147,.034,.038,.026,8);P.rond(0x4a0818,0,-.147,.02,.025,.03,8)})};
  Object.assign(rig,{venus:{chaines:[new Chaine(QUEUE,{raideur:340,souplesse:62,frein:9.5,angle:1.05}),new Chaine(PAN_A,{raideur:280,souplesse:62,frein:10,angle:.95}),new Chaine(PAN_B,{raideur:280,souplesse:58,frein:10,angle:.95})],queue,pan,pendules,pigment,visages,objets:{},H,M,mains,pieds,tete,buste,root,pivot,t:null}});
  rig.extras.push(...pivot.children.filter(o=>/^accessoire/.test(o.name)));
 }
 // L'écharpe cousue au buste : une bande de rayons part de l'intérieur du corps vers l'épaule gauche, fait le tour, et revient à la hanche droite par derrière.
 function echarpe(buste,c,M){
  const N=26,W=4,ray=new T.Raycaster(),pos=[],uv=[],ix=[],k=M.width*M.chest;buste.updateMatrixWorld();
  const chemin=[[-.17,-.0,0],[-.115,.12,0],[-.05,.25,0],[.03,.4,0],[.1,.53,0],[.155,.6,.35],[.165,.615,.75],[.16,.615,1.25],[.15,.6,1.7],[.09,.53,2],[.01,.4,2],[-.07,.25,2],[-.13,.12,2],[-.18,.0,2]];
  for(let j=0;j<=N;j++){
   const u=j/N*(chemin.length-1),i0=min(chemin.length-2,Math.floor(u)),q=u-i0,P=chemin[i0].map((v,n)=>v+(chemin[i0+1][n]-v)*q),a=P[2]*PI/2,D=V(0,sin(a),cos(a)); // de face, par-dessus l'épaule, de dos
   const sommet=sin(a),l=.088+.02*(1-sommet)*abs(j/N-.5)*2;
   for(let i=0;i<=W;i++){
    const e=(i/W-.5)*2*l,ex=e*(1-.1*sommet),ey=-e*.62*(1-sommet),o=V((P[0]+ex)*k*1.1,(P[1]+ey)*M.torso*(1-.0*sommet),0);if(sommet>.05)o.y=min(o.y,.56*M.torso);
    ray.set(o.clone().addScaledVector(D,1.2),D.clone().negate());const h=ray.intersectObject(buste,false)[0],p=h?h.point.addScaledVector(D,.012):o.addScaledVector(D,.16);
    pos.push(p.x,p.y,p.z);uv.push(j/N*2.6,1-i/W);if(i&&j){const A=j*(W+1)+i,Bb=A-1,C=A-W-1;ix.push(C-1,C,A,C-1,A,Bb)}
   }}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  const m=new T.Mesh(g,soie(c.etoffe));m.name='accessoire-echarpe';m.castShadow=m.receiveShadow=true;buste.add(m);
 }

 // ── À chaque image, une fois le corps posé : attaches, repos, objets tenus. suivre() y ajoute l'inertie quand le corps vit dans une partie.
 const tmp=V(),inv=new T.Matrix4(),R=[V(),V(),V(),V()];
 function poser(rig,p,t){
  const v=rig.venus,{pivot,root}=v;v.p=p;v.t=t;
  v.pigment.color.setHex(PIGMENTS[p.pigment||0]);v.pigment.emissive.setHex(PIGMENTS[p.pigment||0]);
  humeur(v,p,t);tenir(v,p,t);
  root.updateMatrixWorld(true);attaches(v,p);
  dessiner(v,v.chaines.map(c=>c.cible));
 }
 function attaches(v,p){
  const f=v.root.matrixWorld.determinant()*(p.face<0?-1:1)<0?-1:1,H=v.H*v.root.matrixWorld.getMaxScaleOnAxis(),tour=v.pivot.rotation.z*f,vite=min(1,hypot(p.vx||0,(p.vy||0)*.6)/.24),lever=p.anim==='run'?.55*vite:0;
  v.f=f;v.Hm=H;const m=v.M;
  R[0].set(0,.29,-.13).multiplyScalar(m.head).applyMatrix4(v.tete.matrixWorld);
  R[1].set(-.2*m.width*m.pelvis,-.05,.235).applyMatrix4(v.buste.matrixWorld);R[2].set(-.265*m.width*m.pelvis,.02,.08).applyMatrix4(v.buste.matrixWorld);
  const y=v.root.rotation.y,tete=v.tete.rotation.z*.6;
  v.chaines.forEach((c,i)=>{c.viser(R[i],f,H,i?tour:tour+tete*f,-lever*f*(i?.8:1));
   if(p.ground)for(const q of c.cible)q.y=Math.max(q.y,v.root.position.y+.05);
   if(y)for(const q of c.cible){const dx=q.x-R[i].x,dz=q.z-R[i].z;q.x=R[i].x+dx*cos(y)+dz*sin(y);q.z=R[i].z-dx*sin(y)+dz*cos(y)}});
 }
 function suivre(rig,t){
  const v=rig.venus,p=v.p;if(!p||!rig.body.visible)return;
  v.root.updateMatrixWorld(true);attaches(v,p);
  const H=v.Hm,dt=v.av==null?0:t-v.av;v.av=t;
  const sol=p.ground&&!v.pivot.rotation.z?v.root.position.y+.05:-1e3,m=v.M;
  const boule=(o,x,y,z,r)=>[V(x,y,z).applyMatrix4(o.matrixWorld),r*H],corps=[boule(v.buste,0,.42*m.torso,-.02,.24),boule(v.buste,0,.1,0,.2)],tete=boule(v.tete,0,-.02,-.02,.25);
  const P=v.chaines.map((c,i)=>c.avancer(R[i],dt,H,sol,i?[]:[tete,...corps]));
  // Les deux bords de l'étoffe ne s'écartent pas plus que le tissu ne le permet.
  const d=V();for(let i=1;i<P[1].length;i++){const l=PAN_A[i],q=PAN_B[i],w=(hypot(l[0]-q[0],l[1]-q[1],l[2]-q[2])+.12)*H*1.25;d.subVectors(P[2][i],P[1][i]);const e=d.length();if(e>w){d.multiplyScalar((e-w)/e/2);P[1][i].add(d);P[2][i].sub(d)}}
  dessiner(v,P);
  for(const q of v.pendules){tmp.setFromMatrixPosition(q.m.matrixWorld);tmp.y-=q.l*H;const e=q.r.suivre(tmp.x,tmp.y,tmp.z,t);d.set(e[0],e[1],e[2]).transformDirection(inv.copy(q.o.matrixWorld).invert()).multiplyScalar(hypot(...e)/(q.l*H));
   // La pierre pend à la verticale du monde, puis balance.
   const g=V(0,-1,0).transformDirection(inv);g.add(d).normalize();q.m.quaternion.setFromUnitVectors(V(0,-1,0),g)}
 }
 const courbe=(P,u,o)=>{const n=P.length-1,x=u*n,i=min(n-1,Math.floor(x)),k=x-i,a=P[max(0,i-1)],b=P[i],c=P[i+1],d=P[min(n,i+2)],h=(q)=>.5*(2*b[q]+(c[q]-a[q])*k+(2*a[q]-5*b[q]+4*c[q]-d[q])*k*k+(3*b[q]-a[q]-3*c[q]+d[q])*k**3);return o.set(h('x'),h('y'),h('z'))};
 function dessiner(v,P){
  inv.copy(v.pivot.matrixWorld).invert();const L=P.map(l=>l.map(q=>q.clone().applyMatrix4(inv)));
  // Queue : à chaque section, un repère porté par la courbe ; chaque lame y prend sa place.
  const RG=13,C=5,A=v.queue.geometry.attributes.position,a=A.array,p=V(),q=V(),d=V(),N=V(),S=V(),pts=[];let n=0;
  const largeur=u=>min(1,.5+u*3.2)*sqrt(max(0,1-max(0,(u-.42)/.58)**1.9));
  for(const [du,dv,w,e,de,fin] of MECHES){
   for(let j=0;j<RG;j++){
    const k=j/(RG-1),u=de+(fin-de)*k;courbe(L[0],u,p);courbe(L[0],min(1,u+.02),q);courbe(L[0],max(0,u-.02),d);d.subVectors(q,d).normalize();
    S.set(0,0,1).addScaledVector(d,-d.z).normalize();N.crossVectors(S,d);const g=largeur(u),z=g*sin(PI*min(1,.15+k*.9)),l=max(.003,w*g*(k>.98?.05:de?sin(PI*(.12+.86*k)):1)),ep=max(.003,e*g*(k>.98?.05:1));
    p.addScaledVector(S,du*z).addScaledVector(N,dv*z*1.2);
    pts[j]=Array.from({length:C},(_,i)=>{const r=(i+.25*(j%2))*TAU/C;return [p.x+N.x*cos(r)*l+S.x*sin(r)*ep,p.y+N.y*cos(r)*l+S.y*sin(r)*ep,p.z+N.z*cos(r)*l+S.z*sin(r)*ep]});
   }
   for(let j=0;j<RG-1;j++)for(let i=0;i<C;i++){const l=(i+1)%C,x=pts[j][i],y=pts[j][l],z=pts[j+1][i],w=pts[j+1][l];for(const r of [x,z,y,y,z,w]){a[n++]=r[0];a[n++]=r[1];a[n++]=r[2]}}
  }
  A.needsUpdate=true;
  const B=v.pan.geometry.attributes.position,b=B.array,NC=6;n=0;
  for(let j=0;j<L[1].length;j++)for(let i=0;i<NC;i++){const u=i/(NC-1),x=L[1][j],y=L[2][j],k=j/(L[1].length-1),pli=sin(u*PI*2.6+j*.5)*.055*sin(PI*min(1,.2+k))*(.4+k);b[n++]=x.x+(y.x-x.x)*u;b[n++]=x.y+(y.y-x.y)*u-.03*sin(PI*u)*k;b[n++]=x.z+(y.z-x.z)*u+pli}
  B.needsUpdate=true;
 }

 // ── Mimiques. Sans demande, elle cligne ; une cinématique peut écrire p.mine.
 function humeur(v,p,t){
  const a=p.anim,n=p.act?.t??0,M=v.visages,k=t%3.7,m=p.mine??(a==='heavy'&&p.act&&(p.act.charging||n<p.act.m.prep+6)?'baiser':a==='hurt'||a==='tumble'||a==='held'||a==='stagger'?'oh':a==='win'||a==='throw'&&p.hold?.key==='ult'?'rire':'');
  const ferme=m==='ferme'||a==='lying'||m!=='oh'&&k<.09;
  M.clinG.visible=ferme||m==='clin';M.clinD.visible=ferme;M.baiser.visible=m==='baiser'||m==='clin';M.rire.visible=m==='rire';M.oh.visible=m==='oh';
 }
 // ── Objets en main. Chaque geste dit ce qu'elle tient : [objet, taille, avance dans la main, rotation x,y,z dans la main, ouverture].
 function tenir(v,p,t){
  for(const o of Object.values(v.objets))o.visible=false;
  const T9=typeof venusGestes==='object'?venusGestes.tenue(p,t):null;if(!T9)return;
  T9.forEach((q,i)=>{
   if(!q)return;
   if(q.lieu){ // posé dans l'espace : sous les pieds, sous les paumes, autour d'elle
    const cle=q.nom+i,o=v.objets[cle]??=v.pivot.add(objet(q.nom)).children.at(-1),m=v.mains,e=q.ecrase||0;o.visible=true;o.scale.set(q.k*(1+e*.45),q.k*(1-e),q.k*(1+e*.45));o.rotation.set(q.rx||0,q.ry||0,q.rz||0,'YXZ');
    if(q.lieu==='mains'){o.position.addVectors(m[0].position,m[1].position).multiplyScalar(.5);const h=o.position.y+v.pivot.position.y;o.position.y+=q.k*(1-e)*min(1,max(0,(h-1.3)/.5))}else if(q.lieu==='pieds')o.position.addVectors(v.pieds[0].position,v.pieds[1].position).multiplyScalar(.5);else o.position.copy(v.buste.position);
    o.position.x+=q.x||0;o.position.y+=(q.y||0)-(q.lieu==='mains'||q.lieu==='pieds'?.5*q.k*(1-e):0);o.position.z+=q.z||0;if(q.sol)o.position.y=q.y-v.pivot.position.y;o.ouvre?.(q.ouvert??0);return}
   const [nom,k=1,x=.12,y=0,z=0,rx=0,ry=0,rz=0,ouvert]=q,cle=nom+i,o=v.objets[cle]??=v.pivot.add(objet(nom)).children.at(-1),m=v.mains[i];
   o.visible=true;o.scale.setScalar(k);o.quaternion.copy(m.quaternion).multiply(new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')));o.position.copy(m.position).add(tmp.set(x,y,z).applyQuaternion(m.quaternion));
   if(o.ouvre)o.ouvre(ouvert??1.9);o.choix?.(p.act?.choix??p.pigment??0);
  });
 }
 return {tons,TONS,PIGMENTS,surface,piece,monter,poser,suivre,tenir,objet,soie,OR,Chaine};
})();
