'use strict';
// HISTOIRE, LES COIFFURES. Une calotte qui épouse le crâne, puis des mèches : de longues feuilles à facettes, larges au milieu, pointues au bout, couchées sur la tête.
// Deux façons de bouger. Une mèche courte a du retard sur la tête, d'autant plus que son point est libre (p.libre). Une longueur (queue, couettes, tresses, cheveux longs)
// pend au bout d'un brin : une chaîne de points qui pèse, traîne et se pose sur le crâne, les épaules et le dos (Chevelure, plus bas).
const coiffures=(()=>{
 const T=THREE,{sin,cos,acos,asin,PI,min,max,abs,sign,hypot,sqrt,ceil,exp}=Math,TAU=PI*2,mix=(a,b,k)=>a+(b-a)*k,sat=k=>max(0,min(1,k));
 const plus=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],moins=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],norme=a=>{const l=hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l]},croix=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 // Valeur d'une courbe donnée par quelques points également espacés.
 const lire=(l,k)=>{if(!Array.isArray(l))return l;const x=sat(k)*(l.length-1),i=min(l.length-2,x|0);return mix(l[i],l[i+1],x-i)};
 // Ce qui couvre le dessus de la tête : la coiffure y garde ses côtés et ses longueurs, rien ne perce le tissu.
 const COUVRE=new Set(['casquette','bonnet','nageur']),SERRE=new Set(['bandeau','visiere']);
 // Un bandeau aplatit les cheveux ; sur ces volumes-là, il ne se voit que sur le front et disparaît dessous.
 const DESSUS=new Set(['afro','boucle','carre','long']);

 // S : le crâne ; around(S,y,a,g) : son point à la hauteur y, vers l'angle a (0 devant, PI derrière), écarté de g. col, ombre, clair, lien : couleurs.
 function tailler(style,accessoire,{S,around,F,col,ombre,clair,lien}){
  const chapeau=COUVRE.has(accessoire);if(chapeau&&style==='afro')style='boucle';
  const ceint=SERRE.has(accessoire),serre=ceint&&!DESSUS.has(style),masque=accessoire==='masque',PLAFOND=.085,BOMBE=chapeau?0:.024,tons=[col,clair,col,ombre];
  const phi=y=>acos(max(-1,min(1,(y-.045)/.228)));
  const pince=y=>serre?sat((.2-y)/.03)*sat((y-.04)/.03):0;
  // Un point de la tête : phi 0 au sommet, plus d'un quart de tour sous les tempes. Sous les pommettes, les cheveux tombent droit au lieu de suivre la mâchoire.
  const tete=(a,f,g=0)=>{
   let y=.045+.228*cos(f);if(serre)g=mix(g,min(g,.02),pince(y));
   const k=min(1,sin(f)/.34),[x,,z]=around(S,max(y,-.03),a,g*max(.35,sin(min(f,PI/2))));return [x*k,y+(g+BOMBE*max(0,cos(f)))*max(0,cos(f)),z*k-(1-k)*.01];
  };
  const dehors=p=>norme([p[0],max(0,p[1]-.1),p[2]+.01]);
  // Une mèche le long de pts. larg, ep : demi-largeur et épaisseur. libre : ce que la pointe a de liberté. brin : la chaîne qui la porte, à partir du point de.
  function meche(pts,{larg=.05,ep=.022,forme=[.55,1,.92,.6,0],c=col,sous=ombre,libre=.3,brin=null,de=0,fixe=false,vers=null,franc=false}={}){
   // fixe : toute la mèche tient au même nœud. franc : le bout est coupé droit au lieu de finir en pointe.
   const n=pts.length-1,rangs=pts.map((p,i)=>{
    const k=i/n,t=norme(moins(pts[min(n,i+1)],pts[max(0,i-1)])),o=vers||dehors(p),s=norme(croix(o,t)),h=norme(croix(t,s)),w=larg*lire(forme,k),e=ep*lire([.8,1,1,.75,franc?.6:0],k)*(1-.6*pince(p[1]));
    const r=i===n&&!franc?[p.slice()]:[plus(p,s,w),plus(p,h,e),plus(p,s,-w),plus(p,h,-e*.6)];
    for(const q of r){if(brin&&i>=de)q.brin=[brin,fixe?-de:min(i-de,brin.pts.length-1)];else q.libre=libre*k*k}return r;
   });
   for(let i=0;i<n;i++){const [A,B]=[rangs[i],rangs[i+1]];for(let j=0;j<4;j++){const l=(j+1)%4,q=j<2?c:sous;if(B.length===1)F(A[j],A[l],B[0],q);else{F(A[j],A[l],B[j],q);F(B[j],A[l],B[l],q)}}}
   if(franc){const [a,b,d,e]=rangs[n];F(a,b,d,sous);F(a,d,e,sous)}
  }
  // Une mèche couchée sur la tête, de (a0,f0) à (a1,f1) ; sa pointe se relève de leve.
  const couche=(a0,f0,a1,f1,{g=.03,leve=.012,n=4,...o}={})=>meche(Array.from({length:n+1},(_,i)=>{const k=i/n;return tete(mix(a0,a1,k**1.3),mix(f0,f1,k),g+leve*k*k)}),o);
  // La calotte : mêmes anneaux et mêmes angles que le crâne, donc jamais un bout de peau au travers. ligne(angle) : hauteur de la naissance des cheveux.
  function calotte(ligne,g=.02,c=()=>ombre){
   if(chapeau||serre)g=min(g,.016);const N=14,H=[-.19,-.12,-.03,.07,.16,.235,.272],A=i=>(i+.5)*TAU/N,L=Array.from({length:N},(_,i)=>{const a=A(i);return ligne(a>PI?TAU-a:a)});
   const bord=L.map((y,i)=>around(S,y,A(i),-.012)),R=H.map(h=>L.map((y,i)=>{const p=around(S,max(h,y),A(i),g);p[1]+=(g+BOMBE*.7)*sat((p[1]-.1)/.17);return p})),pole=[0,.276+g+BOMBE,-.004];
   const plan=(p,q,r,t,k)=>{F(p,q,r,k);F(r,q,t,k)};
   for(let i=0;i<N;i++){const l=(i+1)%N;plan(bord[i],bord[l],R[0][i],R[0][l],c(i,0));for(let j=1;j<H.length;j++)if(H[j]>min(L[i],L[l]))plan(R[j-1][i],R[j-1][l],R[j][i],R[j][l],c(i,j));F(R.at(-1)[i],R.at(-1)[l],pole,c(i,7))}
  }
  // Naissance des cheveux : front, tempe, nuque.
  const ligne=(front,tempe,nuque,oreille=.95)=>a=>a<oreille?front:a<1.9?mix(front,tempe,min(1,(a-oreille)/.35)):mix(tempe,nuque,(a-1.9)/1.24);
  // La frange : [racine x, pointe x, pointe y, largeur]. Elle part du haut du front et s'arrête au-dessus des yeux.
  const angle=x=>sign(x)*asin(min(1,(abs(x)/.212)**(1/.86)));
  const frange=(l,o={})=>l.forEach(([x0,x1,y1,w=.05],i)=>couche(angle(x0),chapeau?phi(.1):o.f0??.45,angle(x1),phi(y1),{g:chapeau?.012:masque?.05:.034+.006*(i%2),leve:chapeau?.03:.01,larg:w,ep:chapeau?.012:.024,libre:.24,forme:[.7,1,.95,.62,0],c:tons[i%3],...o}));
  // Une rangée de mèches autour de la tête, de l'angle d à l'autre côté, par l'arrière. Une rangée du dessus disparaît sous un chapeau.
  const tour=(n,d,f0,f1,{vrille=0,decale=0,...o}={})=>{if(chapeau)f0=max(f0,phi(PLAFOND));
   for(let i=0;i<n;i++){const a=d+(TAU-2*d)*(n>1?i/(n-1):.5),b=a>PI?a-TAU:a;const v=typeof f1==='function'?f1(b,i):f1+.09*sin(i*2.7+decale);if(chapeau&&v<1.5)continue;couche(b-vrille*sign(b||1),f0,b,v,{c:tons[(i+decale)%4],...o,...(chapeau?{g:.012,leve:max(.02,o.leve??.02)}:{})})}};
  const pattes=(y=-.07,w=.03)=>{for(const s of [-1,1])couche(s*1.12,phi(chapeau?PLAFOND:.12),s*1.24,phi(y),{g:.02,leve:.004,larg:w,ep:.016,libre:.12,n:3})};
  // Deux mèches fines qui s'échappent et encadrent le visage.
  const favoris=()=>{for(const s of [-1,1])couche(s*.95,phi(chapeau?PLAFOND:.13),s*1.2,phi(-.16),{g:.022,leve:.03,larg:.03,ep:.016,libre:.5,n:5})};
  const brin=(pts,o)=>({pts:pts.map(p=>p.slice()),...o});
  // Une longueur nouée : un cœur en tube, des mèches autour qui finissent à des hauteurs différentes, une seule chaîne.
  function queue(pts,rayon,{brins=5,raide,serrage=null,vers=[0,0,-1],c=col}={}){
   const b=brin(pts,{raide}),n=pts.length-1,cadre=pts.map((p,i)=>{const t=norme(moins(pts[min(n,i+1)],pts[max(0,i-1)])),s=norme(croix(vers,t));return [s,norme(croix(t,s))]});
   for(let j=0;j<brins;j++){const a=j*TAU/brins+.3,m=j%2?n:n-1,l=pts.slice(0,m+1).map((p,i)=>{const r=.5*lire(rayon,i/n),[s,h]=cadre[i];return plus(plus(p,s,r*cos(a)*(1-.35*(i===m))),h,r*sin(a)*(1-.35*(i===m)))});
    const [s,h]=cadre[1],o=norme(plus([s[0]*cos(a),s[1]*cos(a),s[2]*cos(a)],h,sin(a)));meche(l,{larg:max(...rayon)*.86,ep:max(...rayon)*.6,forme:rayon.map(r=>r/max(...rayon)).concat(0),c:tons[j%4],sous:j%2?ombre:c,brin:b,vers:o})}
  }
  // Un élastique : un anneau de facettes dans l'axe donné.
  function elastique(p,axe,r=.045,e=.022,noeud=null){
   const t=norme(axe),s=norme(croix(abs(t[1])>.9?[1,0,0]:[0,1,0],t)),h=croix(t,s),N=7,P=(i,k,q)=>Object.assign(plus(plus(plus(p,s,q*cos(i*TAU/N)),h,q*sin(i*TAU/N)),t,k),{brin:noeud});
   for(let i=0;i<N;i++){const a=P(i,-e,r),b=P(i+1,-e,r),d=P(i,e,r),f=P(i+1,e,r);F(a,b,d,lien);F(d,b,f,lien);F(P(0,-e,0),b,a,lien);F(P(0,e,0),d,f,lien)}
  }
  // Une boucle : une petite boule de facettes, tournée au hasard, un peu aplatie contre la tête.
  function pompon(p,r,n,c){
   const o=dehors(p),s=norme(croix([sin(n*3.1),1,cos(n*1.7)],o)),h=croix(o,s),R=[[-.75,.62],[.05,1],[.72,.7]].map(([y,q],j)=>Array.from({length:6},(_,i)=>{const a=(i+.5*j)*TAU/6+n;const v=plus(plus(plus(p,s,r*q*cos(a)),h,r*q*sin(a)),o,r*.86*y);v.libre=.24;return v})),t=plus(p,o,r*.95);t.libre=.24;
   for(let i=0;i<6;i++){const l=(i+1)%6;for(let j=0;j<2;j++){const [A,B]=[R[j],R[j+1]];F(A[i],A[l],B[i],j?c:ombre);F(B[i],A[l],B[l],c)}F(R[2][i],R[2][l],t,c)}
  }
  // Un volume rond : la même surface pour l'afro et le cœur des boucles, qui gonfle dès la naissance des cheveux.
  function boule(bord,v,bosse,c){
   const N=16,Q=chapeau?[0,.12,.3,.46]:[0,.08,.24,.42,.6,.78,.92],P=Q.map((q,j)=>Array.from({length:N},(_,i)=>{const a=(i+.5*(j%2)+.25)*TAU/N,b=a>PI?a-TAU:a,f0=phi(bord(abs(b))),f=chapeau?mix(f0,min(f0,phi(PLAFOND)),q/.46):mix(f0,0,q),k=chapeau?sin(PI*q/.46)*sat((f0-phi(PLAFOND))/.7):sqrt(sat(q/.5)*(2-sat(q/.5))),p=tete(b,f,j?v*k*(1+bosse*sin(i*5.1+j*3.7)):-.012);p.libre=j?.16*k:0;return p}));
   for(let j=1;j<Q.length;j++)for(let i=0;i<N;i++){const l=(i+1)%N,o=j%2?0:1,[A,B]=[P[j-1],P[j]];if(o){F(A[i],A[l],B[l],c(i,j));F(A[i],B[l],B[i],c(i+1,j))}else{F(A[i],A[l],B[i],c(i,j));F(B[i],A[l],B[l],c(i+1,j))}}
   if(!chapeau){const p=tete(0,0,v*1.02);p.libre=.16;for(let i=0;i<N;i++)F(P.at(-1)[i],P.at(-1)[(i+1)%N],p,c(i,9))}
  }

  // ── Les coiffures.
  const COUPES={
   // Court et net : couronne de mèches vers l'avant, tempes et nuque dégagées.
   court(){calotte(ligne(.13,.0,-.12),.02);tour(9,1.3,.95,b=>phi(-.045-.075*sat((abs(b)-1.5)/1.2)),{larg:.066,g:.024,leve:.01,libre:.14});tour(9,.75,.12,1.12,{vrille:.35,decale:1,larg:.085,g:.036,leve:.014,libre:.16});
    pattes(-.06);frange([[-.02,-.17,.085,.05],[.02,-.105,.062,.056],[.05,-.03,.07,.056],[.08,.05,.056,.054],[.11,.125,.075,.05]])},
   // Hérissé : de grandes pointes tirées vers l'arrière, une frange en dents.
   epis(){calotte(ligne(.12,0,-.13),.022);tour(8,1.3,1.0,b=>phi(-.085-.05*sin(b*3)),{larg:.066,g:.028,leve:.07,libre:.3});
    // [angle, latitude, longueur, montée] : trois couronnes de pointes, de plus en plus couchées vers la nuque.
    if(!chapeau)[[.25,.42,.2,.62],[-.5,.5,.21,.55],[1,.72,.2,.32],[-1.1,.74,.21,.3],[1.65,.8,.23,.22],[-1.7,.82,.23,.24],[2.35,.78,.25,.2],[-2.4,.8,.25,.18],[3.05,.72,.27,.26],[1.5,.32,.2,.6],[-1.6,.34,.21,.62],[3.1,.28,.24,.5],[1.95,1.2,.2,-.08],[-1.95,1.2,.2,-.06],[2.75,1.22,.2,-.1],[-2.75,1.22,.2,-.08]].forEach(([a,f,l,h],i)=>{
     const p=tete(a,f,-.02),q=tete(a,f,.045),d=norme([sin(a)*sin(f)*1.1,h,cos(a)*sin(f)-.34]),v=norme(plus(d,[0,.5,-.18]));meche([p,q,plus(q,d,l*.42),plus(plus(q,d,l*.5),v,l*.42)],{larg:.086,ep:.056,forme:[1,1,.55,0],libre:.34,c:tons[i%4]})});
    pattes(-.08,.034);frange([[-.06,-.18,.03,.05],[-.03,-.1,.06,.054],[.015,-.02,.035,.056],[.06,.07,.065,.054],[.1,.165,.035,.05]],{leve:.03})},
   // Ébouriffé : des mèches épaisses qui se recourbent dans tous les sens, un épi rebelle au sommet.
   ebouriffe(){calotte(ligne(.12,-.03,-.16),.026);tour(10,1.18,.95,(b,i)=>phi(-.12-.035*sin(i*2.3)),{larg:.07,ep:.03,g:.034,leve:.045,libre:.3});tour(9,.7,.35,(b,i)=>1.32+.12*sin(i*4.1),{vrille:-.4,decale:1,larg:.084,ep:.034,g:.05,leve:.05,libre:.3});
    if(!chapeau){tour(6,.35,.05,.95,{vrille:.9,decale:2,larg:.085,ep:.034,g:.062,leve:.045,libre:.32});const p=tete(.3,.1,.02);meche([p,plus(p,[-.01,.06,-.03]),plus(p,[.03,.105,-.035]),plus(p,[.095,.1,-.01])],{larg:.05,ep:.03,forme:[1,1,.7,0],libre:.6})}
    frange([[-.03,-.185,.025,.052],[-.05,-.125,.05,.05],[.01,-.055,.028,.056],[.03,.025,.052,.054],[.07,.1,.026,.054],[.1,.18,.03,.05]],{leve:.026,ep:.03})},
   // Carré : tout descend du sommet jusqu'à la mâchoire et rentre au bout.
   carre(){nappe(-.235,{rentre:.86});frange([[-.05,-.165,.03,.05],[-.055,-.105,.038,.048],[-.02,-.045,.03,.048],[.015,.015,.036,.048],[.05,.075,.03,.048],[.06,.135,.038,.048],[.05,.18,.028,.044]],{f0:.25,ep:.02})},
   // Long : le même dessus, et sept longueurs qui descendent dans le dos et devant les épaules.
   long(){nappe(-.2,{longues:true});frange([[.0,-.17,.02,.052],[.005,-.115,.05,.052],[.012,-.05,.072,.05],[.028,.03,.074,.048],[.035,.09,.05,.052],[.04,.165,.02,.052]],{f0:.3,ep:.022})},
   // Sous un chapeau, les liens descendent sous le bord.
   queue(){const y=chapeau?-.17:0,n=[0,.2+y,-.22];tire(n);elastique([0,.203+y,-.236],[0,.3,-1],.05,.022);
    queue([[0,.2+y,-.235],[0,.275+y*.95,-.33],[0,.205+y*.9,-.425],[0,.04+y*.75,-.46],[0,-.14+y*.5,-.445],[0,-.33,-.4]],[.045,.085,.095,.085,.055],{brins:5,vers:[0,.2,-1],raide:[0,.5,.22,.1,.06,.04]});
    favoris();frange([[.03,-.17,.03,.05],[.035,-.1,.055,.054],[.05,-.02,.07,.05],[.06,.12,.055,.05],[.07,.175,.02,.046]],{f0:.5})},
   couettes(){const y=chapeau?-.09:0;raie([.2,.1+y,-.09]);for(const s of [-1,1]){elastique([s*.222,.115+y,-.1],[s,.18,-.25],.042,.02);
     queue([[s*.225,.118+y,-.1],[s*.31,.14+y,-.125],[s*.385,.05+y,-.135],[s*.4,-.09+y*.6,-.12],[s*.385,-.24+y*.3,-.095],[s*.36,-.37,-.07]],[.035,.07,.082,.074,.046],{brins:5,vers:[s,.1,-.2],raide:[0,.5,.22,.1,.06,.04]})}
    frange([[-.04,-.17,.025,.048],[-.045,-.115,.045,.05],[-.012,-.05,.03,.052],[.02,.02,.046,.052],[.05,.09,.03,.052],[.05,.165,.04,.048]],{f0:.35})},
   tresses(){raie([.2,-.03,-.09]);for(const s of [-1,1]){
     const P=[[s*.215,-.04,-.075],[s*.252,-.13,-.035],[s*.258,-.215,.025],[s*.25,-.3,.085],[s*.236,-.388,.125],[s*.222,-.475,.145],[s*.21,-.57,.15]],b=brin(P,{raide:[0,.3,.16,.1,.07,.05,.04]});
     // Deux files de maillons en goutte qui se chevauchent, penchés l'un vers l'autre.
     for(let i=0;i<10;i++){const u=i*.5,j=u|0,k=i%2?1:-1,r=.062-.0028*i,p=[0,1,2].map(q=>mix(P[j][q],P[j+1][q],u-j));
      const f=[[k*r*.95,.05,0],[k*r*.2,.0,0],[-k*r*.62,-.075,0]].map(o=>plus(p,o));meche(f,{larg:r*.98,ep:r*.8,forme:[.45,1,.12],vers:[0,0,1],brin:b,de:-j,fixe:true,c:tons[i%4],sous:i%2?col:clair})}
     elastique(plus(P[5],[0,.0,0]),[0,1,0],.034,.018,[b,5]);
     for(let j=0;j<3;j++){const o=[cos(j*2.1),0,sin(j*2.1)];meche([plus(P[5],o,.014),plus(P[6],o,.034),plus(P[6],[o[0]*.02,-.06,o[2]*.02])],{larg:.042,ep:.03,forme:[.7,1,0],brin:b,de:-5,vers:o,c:tons[j]})}}
    frange([[-.02,-.17,.055,.046],[-.012,-.1,.092,.046],[.012,.1,.092,.046],[.02,.17,.055,.046]],{f0:.55})},
   // Relevé : tout monte vers un chignon enroulé, deux mèches s'échappent devant les oreilles.
   chignon(){tire([0,.3,-.13]);if(!chapeau){elastique([0,.292,-.125],[0,.8,-.45],.075,.018);enroule([0,.365,-.165],[0,.8,-.45])}
    favoris();
    frange([[.05,-.16,.045,.052],[.055,-.08,.085,.05],[.06,.165,.05,.052]],{f0:.42})},
   // Deux macarons hauts, une frange droite, de longues mèches pointues devant les oreilles, un ruban noué sous chaque macaron.
   macarons(){const y=chapeau?-.12:0;raie([.19,.16+y,-.13]);
    // La nuque descend en pointe sur le cou.
    for(let i=0;i<7;i++){const a=1.95+i*(TAU-3.9)/6,b=a>PI?a-TAU:a,k=sat((abs(b)-1.95)/1.19),p=(y,g,q=1)=>{const r=around(S,y,b,g);return [r[0]*q,y,r[2]*q]},l=-.15-.1*k;meche([p(.07,.02),p(-.02,.034),p(-.09,.05),[p(-.09,.05)[0]*.86,mix(-.09,l,.6),p(-.09,.05)[2]*.9],[p(-.09,.05)[0]*.62,l,p(-.09,.05)[2]*.8]],{larg:.066,ep:.026,forme:[.7,1,1,.7,0],c:tons[i%4],libre:.2})}
    for(const s of [-1,1]){const o=chapeau?[s*.27,.0,-.17]:[s*.285,.25,-.17],k=chapeau?.85:1.32;macaron(o,k,s);
     if(!chapeau)for(const [d,q] of [[[-.35,1,.1],[.55,.35,.1]],[[.95,.25,.2],[.25,.75,.1]],[[.8,-.55,.3],[.6,.35,.2]]]){const u=norme([s*d[0],d[1],d[2]]),v=[s*q[0],q[1],q[2]],p=plus(o,u,.115);meche([p,plus(p,u,.045),plus(plus(p,u,.075),v,.045),plus(plus(p,u,.07),v,.095)],{larg:.021,ep:.014,forme:[1,1,.7,0],libre:.5})}
     noeud([s*.245,.115+y,-.1],s);
     for(const [a,Y,L,w,x] of [[.98,.16,.42,.044,.0],[1.22,.1,.33,.036,.03]]){const A=tete(s*a,phi(chapeau?min(Y,PLAFOND):Y),.02),B=tete(s*a*1.02,phi(-.03),.034),l=[A,B,...[.33,.67,1].map(k=>[B[0]*(1+.06*k)+s*x*k,B[1]-L*.7*k,B[2]*(1-.12*k)])],b=brin(l,{raide:[0,.5,.22,.12,.08]});meche(l,{larg:w,ep:.02,forme:[.6,1,.95,.6,0],brin:b,c:tons[x?1:0]})}}
    frange([[-.04,-.128,.112,.042],[-.025,-.08,.092,.042],[-.008,-.028,.1,.042],[.008,.026,.09,.042],[.025,.078,.097,.042],[.04,.126,.112,.042]],{f0:.3,ep:.02,leve:.006,forme:[.5,.95,1,.98,.92],franc:true});
    if(!chapeau)for(const [a,q] of [[-.25,.5],[.2,-.45]]){const p=tete(a,.32,.03);meche([p,plus(p,[q*.03,.035,.02]),plus(p,[q*.1,.055,.04]),plus(p,[q*.17,.035,.05])],{larg:.022,ep:.014,forme:[1,1,.7,0],libre:.5})}},
   // Afro : un seul volume rond, dégagé du front et des yeux.
   afro(){const l=a=>a<.75?.15:a<1.5?mix(.15,-.06,(a-.75)/.75):mix(-.06,-.15,(a-1.5)/1.6);calotte(l,.014);boule(l,.17,.09,(i,j)=>tons[(i*3+j*5)%4])},
   // Bouclé : des boucles en virgule, serrées, plus libres sur le bord.
   boucle(){calotte(ligne(.13,-.05,-.17,1),.022);
    [[1.0,10,1.98,.066],[.98,9,1.55,.078],[.2,13,1.12,.084],[.3,9,.68,.086],[0,4,.26,.088]].forEach(([d,n,f,r],j)=>{if(chapeau&&j>1)return;for(let i=0;i<n;i++){
     const a0=j===4?i*TAU/4+.5:d+(TAU-2*d)*i/(n-1),a=a0>PI?a0-TAU:a0,q=1+.16*sin(i*5.3+j*2.9),y=f+.09*sin(i*2.7+j),p=tete(a,y,chapeau?.0:.042);if(ceint&&abs(a)<1&&y>.85)continue;pompon(p,r*q*(chapeau?.8:1),i+j,tons[(i*3+j)%4])}});
    if(!chapeau&&!ceint)for(const [x,y,r] of [[-.15,.115,.062],[-.055,.135,.066],[.05,.125,.07],[.145,.11,.058]])pompon(tete(angle(x),phi(y),.045),r,x*40,x>0?clair:col)},
   // Rasé : la peau du crâne prend la couleur des cheveux, plus sombre sur les côtés.
   rase(){calotte(ligne(.15,.03,-.1),.009,(i,j)=>j<4?ombre:col)},
   // Mèche : les côtés tondus, tout le dessus rabattu d'un seul côté.
   meche(){calotte(ligne(.13,.03,-.09),.012);if(chapeau){frange([[.06,-.02,.05,.05],[.1,.07,.04,.05],[.14,.15,.02,.05]]);return}
    // La raie est au-dessus de l'œil gauche ; les mèches s'y enracinent et retombent de l'autre côté, de plus en plus longues vers l'avant.
    for(let i=0;i<6;i++){const k=i/5,z=mix(.11,-.17,k),r=[-.095,.262-.035*k*k,z],b=mix(.62,2.5,k),f=mix(1.5,1.2,k);const p=tete(b,f,.045),m=tete(b*.8,.6,.085);meche([r,plus([-.03,.325-.03*k,z*.95],[0,0,0]),m,tete(b*.95,f*.78,.075),p],{larg:.075,ep:.036,forme:[.6,1,1,.8,0],c:tons[i%4],libre:.26})}
    for(let i=0;i<3;i++)couche(-1.0-i*.55,.5,-1.15-i*.62,1.2,{g:.03,leve:.01,larg:.07,ep:.026,c:tons[i],libre:.12});
    // La grande mèche passe devant le front et frôle l'œil.
    meche([[-.1,.255,.1],[-.06,.3,.19],[.03,.225,.262],[.1,.1,.262],[.142,-.02,.226]],{larg:.066,ep:.034,forme:[.6,1,1,.72,0],c:clair,libre:.36});meche([[-.09,.25,.12],[-.085,.265,.2],[-.02,.18,.25],[.035,.085,.245],[.06,.035,.232]],{larg:.052,ep:.03,forme:[.6,1,.95,.6,0],c:col,libre:.3});
    meche([[-.1,.25,.1],[-.13,.235,.175],[-.14,.17,.205],[-.155,.09,.19]],{larg:.045,ep:.024,forme:[.7,1,.8,0],c:col,libre:.2})}
  };
  // Tout le tour, du sommet à la hauteur y ; longues : la suite pend dans le dos.
  function nappe(y,{rentre=1,longues=false}={}){
   calotte(ligne(.12,-.05,-.2,1.1),.026);const n=9,d=1.2,chaines=[];
   // r : la couche du dessous, décalée d'une demi-mèche ; elle pend aux mêmes brins que celle du dessus.
   for(const [m,r] of [[n,0],[n-1,1]])for(let i=0;i<m;i++){
    const a=d+(TAU-2*d)*(i+(m<n?.5:0))/(n-1),b=a>PI?a-TAU:a,dos=sat((abs(b)-1.2)/.9),g=r?.03:.056,f0=chapeau?phi(PLAFOND):r?.7:.12,haut=[0,.34,.7,1].map((k,j)=>tete(b,mix(f0,phi(-.05),k),chapeau?mix(.01,g,k):g+(j===2?.012:0)));
    if(!longues){const e=haut[3],q=.03*sin(i*2.6);meche([...haut,[e[0]*1.03,mix(-.05,y,.55),e[2]*1.03],[e[0]*rentre,y+q,e[2]*rentre]],{larg:.088,ep:.03,forme:[.35,.8,1,1,.95,.35],c:r?ombre:tons[i%4],libre:.42});continue}
    // Devant l'épaule, une mèche courte ; derrière, de plus en plus longue vers le milieu du dos.
    const e=haut[3],L=mix(.3,.62,dos)-(r?.06:0)+.03*sin(i*2.6),P=[0,.25,.5,.75,1].map(k=>[e[0]*(1+.05*sin(PI*k)-.12*dos*k),-.05-L*k,e[2]*(1+.06*sin(PI*k))+(1-dos)*.02*k]);
    meche([...haut.slice(0,3),...P],{larg:.09,ep:.032,forme:[.35,.8,1,1,.98,.9,.68,0],c:r?ombre:tons[i%4],brin:r?chaines[i+(i>=n/2-1)]:chaines[i]=brin(P,{raide:[0,.24,.12,.07,.05]}),de:3});
   }
  }
  // Un chignon enroulé autour de o, dans l'axe ax : six mèches en spirale sur un cœur plein. k : sa taille.
  function enroule(o,ax,k=1){
   ax=norme(ax);const s=norme(croix([0,0,1],ax)),h=croix(ax,s),P=(a,r,e)=>plus(plus(plus(o,s,k*r*cos(a)),h,k*r*sin(a)),ax,k*e);
   for(let j=0;j<6;j++){const a=j*TAU/6;meche([P(a-.2,.04,-.075),P(a+.25,.105,-.03),P(a+.85,.1,.04),P(a+1.6,.02,.08)],{larg:.07*k,ep:.035*k,forme:[.8,1,.9,.3],vers:norme(moins(P(a+.3,.12,0),o)),c:tons[j%4],libre:.1})}
   for(let i=0;i<7;i++){const a=i*TAU/7,b=a+TAU/7;F(P(a,.088,-.05),P(b,.088,-.05),P(b,.088,.045),ombre);F(P(a,.088,-.05),P(b,.088,.045),P(a,.088,.045),ombre);F(P(a,.088,.045),P(b,.088,.045),P(0,0,.075),col)}
  }
  // Un macaron : une boule serrée à grandes facettes, parcourue de trois torons. k : sa taille, s : son côté.
  function macaron(o,k,s){
   const r=.105*k,R=[-.8,-.35,.15,.6,.9].map((y,j)=>Array.from({length:9},(_,i)=>{const a=(i+.5*(j%2))*TAU/9,q=sqrt(1-y*y)*r;return [o[0]+q*cos(a),o[1]+y*r,o[2]+q*sin(a)]})),plan=(a,b,d,c)=>F(a,d,b,c);
   for(let j=1;j<5;j++)for(let i=0;i<9;i++){const l=(i+1)%9,[A,B]=[R[j-1],R[j]],c=tons[(i+j*2)%4];if(j%2){plan(A[i],A[l],B[i],c);plan(B[i],A[l],B[l],c)}else{plan(A[i],A[l],B[l],c);plan(A[i],B[l],B[i],c)}}
   for(let i=0;i<9;i++){plan(R[4][i],R[4][(i+1)%9],[o[0],o[1]+r,o[2]],col);plan(R[0][(i+1)%9],R[0][i],[o[0],o[1]-r,o[2]],ombre)}
   for(const [a,b] of [[-.5,.6],[.75,-.5],[2.4,.5]])meche([-1.1,-.5,.1,.7,1.25].map(t=>{const y=sin(t),q=cos(t),w=a+b*t;return [o[0]+s*r*1.02*q*cos(w),o[1]+r*1.02*y,o[2]+r*1.02*q*sin(w)]}),{larg:.036*k,ep:.012*k,forme:[.2,.9,1,.9,.2],vers:null,c:clair,libre:0});
  }
  // Un ruban noué : deux boucles et deux pans qui pendent, dans la couleur du lien.
  function noeud(p,s){
   for(const [x,y,z] of [[.095,.035,.03],[-.05,.03,.075]])meche([p,plus(p,[s*x*.55,y*1.5,z*.6]),plus(p,[s*x,y*.4,z]),plus(p,[s*x*.62,-y*.9,z*.8]),plus(p,[0,-.006,.012])],{larg:.022,ep:.007,forme:[.6,1,1,1,.6],franc:true,vers:norme([s*.55,.1,.8]),c:lien,sous:lien,libre:.25});
   for(const [x,y,z] of [[.055,-.3,.0],[-.015,-.27,.05]]){const l=[0,.25,.5,.75,1].map(k=>plus(p,[s*(x*k+.014*sin(PI*k)),y*k,.012+z*k])),b=brin(l,{raide:[0,.12,.07,.05,.04]});meche(l,{larg:.024,ep:.006,forme:[.5,.85,1,1.05,1.15],franc:true,vers:norme([s*.5,.1,.6]),c:lien,sous:lien,brin:b})}
   elastique(p,[s,.2,.2],.02,.016);
  }
  // Le chemin d'un point à l'autre, sans quitter la surface de la tête.
  const contour=(A,B,g)=>[.33,.7].map(k=>{const d=[0,1,2].map(i=>mix(A[i],B[i],k)-[0,.045,-.005][i]),l=hypot(...d)||1;return tete(Math.atan2(d[0],d[2]),acos(max(-1,min(1,d[1]/l))),g)});
  // Tirés en arrière : chaque mèche part de la naissance des cheveux et rejoint le lien.
  function tire(B){
   calotte(ligne(.125,-.02,-.15),.02);if(chapeau&&B[1]>PLAFOND)B=[B[0],PLAFOND,B[2]];
   for(let i=0;i<13;i++){const a=(i+.5)*TAU/13,b=a>PI?a-TAU:a,q=ligne(.14,.0,-.14)(abs(b)),A=tete(b,phi(chapeau?min(q,PLAFOND):q),.012),m=contour(A,B,chapeau?.014:.036);if(chapeau&&m.some(p=>p[1]>.1))continue;
    meche([A,...m,plus(B,dehors(B),.004)],{larg:.07,ep:.02,forme:[.8,1,.8,.34],c:tons[i%4],libre:0})}
  }
  // Une raie au milieu, du front à la nuque ; de chaque côté, les mèches descendent vers leur lien.
  function raie([X,Y,Z]){
   calotte(ligne(.125,-.02,-.15),.02,i=>tons[i%4]);
   for(const s of [-1,1])for(let i=0;i<8;i++){const f=mix(-phi(.15),phi(-.13),i/7),A=tete(f<0?s*.09:s*(PI-.09),abs(f),.016),B=[s*X,Y,Z],m=contour(A,B,chapeau?.014:.034);if(chapeau&&[A,...m].some(p=>p[1]>.1))continue;
    meche([A,...m,plus(B,dehors(B),.004)],{larg:.064,ep:.02,forme:[.75,1,.85,.4],c:tons[(i+(s>0))%4],libre:0})}
  }
  COUPES[style]();
 }

 // ── La longueur en mouvement. Chaque brin garde sa forme de repos tant que la tête est droite ; dès qu'elle penche, tourne ou part, il pèse et traîne.
 const PAS=1/120,G=16,AIR=2.4,AMORTI=12,PLI=.5,BAS=new T.Vector3(),inv=new T.Matrix4(),tinv=new T.Matrix4(),tour0=new T.Quaternion(),u=new T.Vector3(),w=new T.Vector3(),d0=new T.Vector3(),d1=new T.Vector3();
 // Le buste vu par les cheveux, avant morphologie : hauteur, demi-largeur (épaules comprises), demi-profondeur.
 const BUSTE=[[-.4,.27,.2],[.1,.26,.19],[.36,.34,.22],[.5,.46,.225],[.63,.44,.2],[.72,.2,.17],[.84,.12,.12]];
 class Chevelure{
  constructor(rig,tete,souples){
   this.rig=rig;this.tete=tete;this.t=null;const haut=rig.morph.look.haut;this.capuche=haut==='capuche'||haut===wardrobe.TOPS.indexOf('capuche');const vus=new Map(),k=rig.morph.head;
   this.souples=souples.map(s=>{if(!s[2])return s;const [b,n]=s[2];if(!vus.has(b))vus.set(b,{repos:b.pts.map(p=>new T.Vector3(...p).multiplyScalar(k)),raide:b.raide,p:null,a:null,q:b.pts.map(()=>new T.Quaternion()),l:b.pts.map(()=>new T.Vector3())});return [s[0],1,[vus.get(b),n]]});
   this.brins=[...vus.values()];this.graine=rig.morph.look?.cheveux||0;
   // Au repos, une longueur peut toucher la tête : on ne l'en écarte pas plus que son dessin.
   for(const b of this.brins)b.dos=b.repos.at(-1).z<.01*k,b.pres=b.repos.map(p=>min(1,hypot(p.x/(.262*k),(p.y/k-.02)/.3,p.z/(.24*k))));
  }
  // Rend vrai si quelque chose a bougé.
  pas(t){
   const o=this.tete,M=o.matrixWorld,dt=this.t==null?0:t-this.t,E=M.elements,taille=hypot(E[0],E[1],E[2]),ici=u.setFromMatrixPosition(M).clone(),neuf=!this.ici||dt<0||dt>.3||ici.distanceTo(this.ici)>1.5;
   if(!neuf&&dt===0)return false;this.t=t;
   const cible=this.brins.map(b=>b.repos.map(p=>p.clone().applyMatrix4(M)));
   if(neuf){this.brins.forEach((b,i)=>{b.p=cible[i].map(p=>p.clone());b.a=cible[i].map(p=>p.clone())});this.ici=ici;this.cible=cible;this.reste=0;for(let i=0;i<24;i++)this.avance(cible,1,taille,t,1e9)}
   else{this.reste=min(.1,this.reste+dt);const n=(this.reste+1e-6)/PAS|0;for(let i=1;i<=n;i++)this.avance(cible,i/n,taille,t,n);this.reste-=n*PAS;if(n){this.cible=cible;this.ici=ici}else return false}
   // Retour dans le repère de la tête : la place de chaque nœud et la rotation de sa section.
   inv.copy(M).invert();
   for(const b of this.brins){b.p.forEach((p,i)=>b.l[i].copy(p).applyMatrix4(inv));b.p.forEach((p,i)=>{const n=b.p.length-1,x=max(0,i-1),y=min(n,i+1);if(!i){b.q[0].identity();return}d0.subVectors(b.repos[y],b.repos[x]).normalize();d1.subVectors(b.l[y],b.l[x]).normalize();b.q[i].setFromUnitVectors(d0,d1)})}
   return true;
  }
  avance(cible,k,taille,t,pas){
   const M=this.tete.matrixWorld,E=M.elements,h2=PAS*PAS,frein=exp(-AIR*PAS),suit=exp(-AMORTI*PAS),H=this.rig.morph.head,buste=this.rig.parts.veste,m=this.rig.morph,sac=!!this.rig.pack;
   // Pesanteur : seulement ce que la tête penchée change à la verticale, pour que la coiffure debout reste celle qui a été dessinée.
   BAS.set(E[4],E[5],E[6]).multiplyScalar(1/taille);const gx=BAS.x*G,gy=(BAS.y-1)*G,gz=BAS.z*G,sol=BAS.y<.45?E[13]-.2*taille*H:-1e9,souffle=.5*sin(t*1.7+this.graine+E[12]*.4)+.3*sin(t*2.9+E[14]*.5);
   tinv.copy(buste.matrixWorld).invert();inv.copy(M).invert();
   this.brins.forEach((b,j)=>{
    const C0=this.cible[j],C1=cible[j],n=b.p.length;tour0.identity();for(let i=0;i<n;i++){
     const p=b.p[i],a=b.a[i];w.lerpVectors(C0[i],C1[i],k);if(!i){a.copy(p);p.copy(w);continue}
     // L'élan se perd par rapport à la tête, un peu aussi par rapport à l'air : en courant, la longueur traîne derrière.
     d0.subVectors(C1[i],C0[i]).divideScalar(pas);d1.subVectors(p,a).sub(d0).multiplyScalar(suit).add(d0).multiplyScalar(frein);a.copy(p);p.add(d1);p.x+=(gx+souffle*.5)*h2;p.y+=gy*h2;p.z+=(gz+souffle*.35)*h2;
     // Raideur : le brin cherche à repartir comme il est dessiné, depuis le nœud qui le porte.
     u.lerpVectors(C0[i-1],C1[i-1],k);d0.subVectors(w,u);const L=d0.length();d0.divideScalar(L);p.lerp(u.copy(d0).multiplyScalar(L).add(b.p[i-1]),b.raide[i]*.22);
     this.pousse(p,a,b,i,H,m,sac);if(p.y<sol)p.y=sol;
     // Une mèche ne se casse pas : d'un nœud au suivant, elle ne plie que de PLI.
     d1.subVectors(p,b.p[i-1]).normalize();u.copy(d0).applyQuaternion(tour0);const c=u.angleTo(d1);if(c>PLI)d1.lerpVectors(u,d1,sin(PLI)/(sin(PLI)+sin(max(.02,min(PI-.02,c)-PLI)))).normalize();
     tour0.setFromUnitVectors(d0,d1);p.copy(d1).multiplyScalar(L).add(b.p[i-1]);
    }
   });
  }
  // Ni dans le crâne, ni dans le buste, ni dans le sac à dos.
  pousse(p,a,b,i,H,m,sac){
   const vers=(M,k)=>{u.applyMatrix4(M).sub(p).multiplyScalar(k);p.add(u);a.add(u)};
   u.copy(p).applyMatrix4(inv);const r=hypot(u.x/(.262*H),(u.y/H-.02)/.3,u.z/(.24*H)),mini=b.pres[i]*.98;if(r<mini&&r>1e-4){const k=mini/r;u.set(u.x*k,.02*H+(u.y-.02*H)*k,u.z*k);vers(this.tete.matrixWorld,.5)}
   u.copy(p).applyMatrix4(tinv);const Y=u.y<=.62*m.torso?u.y/m.torso:.62+(u.y-.62*m.torso)/m.neck;if(Y>=.84)return;let n=1;while(n<BUSTE.length-1&&BUSTE[n][0]<Y)n++;const A=BUSTE[n-1],B=BUSTE[n],k=sat((Y-A[0])/(B[0]-A[0])),l=mix(A[1],B[1],k)*morphology.girth(m,min(Y,.62))*m.width*1.06,c=u.x/l;if(abs(c)>=1)return;
   // Devant ou derrière l'épaule : du côté où la mèche a été dessinée.
   const dos=b.dos;let e=mix(A[2],B[2],k)*m.depth*1.06+.03;if(dos&&this.capuche&&Y>.46&&Y<.8)e=max(e,.36);if(dos&&sac&&Y<.55&&abs(u.x)<.24)e=.5;
   const bord=e*sqrt(1-c*c*c*c);if(dos?u.z>-bord:u.z<bord){u.z=dos?-bord:bord;vers(this.rig.parts.veste.matrixWorld,.3)}
  }
  // Place d'un sommet : sa section, tournée, sur son nœud.
  place([b,i],x,y,z,sortie){const r=b.repos[i];sortie.set(x-r.x,y-r.y,z-r.z).applyQuaternion(b.q[i]).add(b.l[i]);return sortie}
 }
 return {tailler,DESSUS,Chevelure};
})();
