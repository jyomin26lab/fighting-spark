'use strict';
// LE COLOSSE : le lion ailé de la fresque, quand il sort du mur (« Le Chef-d'œuvre »). Même peinture que le petit lion, en grand : crinière jade, plâtre, gueule ouverte.
// Repère : l'avant vers +z, le haut vers +y, l'origine à la base du cou. Unité : une tête mesure environ 1.
window.alessiaColosse=(()=>{
 const T=THREE,{sin,cos,PI,abs,max,min}=Math,TAU=PI*2,V=(...a)=>new T.Vector3(...a),mix=(a,b,k)=>a+(b-a)*k,{atelier,matiere,uni}=window.peinture;
 const JADE=[0x05634a,0x0b8f69,0x17bd8d,0x6fe6c4],SOMBRE=[0x033b2e,0x06634b,0x0a8564,0x23b98f],CLAIR=[0x0b8f69,0x22c597,0x5fe0bb,0xb5f7e2],MECHES=[JADE,SOMBRE,JADE,CLAIR,SOMBRE],PLATRE=[0xb08a5c,0xe0c08c,0xf8e6c0,0xfffaec],OMBRE=[0x7c5b3c,0xa9835a,0xcaa678,0xdcbd92],NEZ=uni(0x5a3a30),GUEULE=[0x4a0f1c,0x7c1f2b,0xa8353a,0xc65148],DENT=[0xe6d5b4,0xfff6e2,0xffffff,0xffffff],OEIL=uni(0x0d6b50),LUEUR=uni(0xeafff6);
 const or=(cx,cy,cz,rx,ry,n=8,ph=.5)=>Array.from({length:n},(_,i)=>{const a=(i+ph)*TAU/n;return V(cx+rx*cos(a),cy+ry*sin(a),cz)});
 const P={
  // Le crâne et le haut du museau. La mâchoire est à part : elle s'ouvre autour de l'oreille.
  crane(){
   const A=atelier();
   A.gaine([or(0,.0,-.12,.4,.4),or(0,.06,.12,.43,.4),or(0,.09,.36,.37,.32),or(0,.05,.5,.29,.24),or(0,.0,.72,.235,.175),or(0,-.02,.86,.18,.13)],PLATRE,{ao:(k,j)=>(k+j)%3?0:.14});
   // Les babines, retroussées : deux coussins et un pli.
   for(const s of [-1,1]){A.gaine([or(s*.12,-.13,.5,.11,.08,6),or(s*.13,-.14,.7,.14,.105,6),or(s*.1,-.11,.88,.095,.08,6)],PLATRE,{ao:(k,j)=>k%2?.12:0});
    A.tube([[s*.05,.2,.6],[s*.17,.3,.5],[s*.33,.29,.36],[s*.43,.32,.18]],[.03,.05,.05,.01],5,PLATRE);                         // l'arcade, froncée
    A.tube([[s*.08,.13,.5],[s*.2,.2,.53],[s*.33,.23,.38]],[.03,.075,.02],6,uni(0x2c1a14),{plat:.7});A.tube([[s*.11,.145,.55],[s*.2,.195,.58],[s*.3,.225,.45]],[.02,.05,.012],6,LUEUR,{plat:.7});A.gaine([or(s*.19,.185,.6,.034,.04,6),or(s*.188,.183,.645,.026,.03,6)],OEIL);
    A.gaine([[0,.15],[.14,.13],[.25,.02]].map(([h,r])=>or(s*(.4+h*.7),.36+h,.12,r,r*.55,6)),PLATRE);A.gaine([[.03,.085],[.16,.05]].map(([h,r])=>or(s*(.4+h*.7),.35+h,.2,r,r*.7,5)),OMBRE);
    A.gaine([or(s*.13,-.18,.76,.045,.04,5),or(s*.135,-.32,.79,.024,.022,5),or(s*.13,-.42,.8,.003,.003,5)],DENT);
    for(let i=0;i<3;i++)A.gaine([or(s*(.17+.012*i),-.17,.66-i*.085,.026,.024,4),or(s*(.17+.012*i),-.25,.66-i*.085,.004,.004,4)],DENT);
   }
   A.gaine([or(0,.045,.84,.1,.06,6),or(0,.03,.93,.085,.05,6),or(0,.0,.945,.03,.02,6)],NEZ);
   A.gaine([or(0,-.13,.3,.2,.06,6),or(0,-.14,.78,.13,.05,6)],GUEULE);
   for(const x of [-.05,.05])A.gaine([or(x,-.17,.85,.024,.025,4),or(x,-.23,.86,.006,.006,4)],DENT);
   return A.geometrie();
  },
  machoire(){
   const A=atelier();A.gaine([or(0,-.02,.02,.27,.12),or(0,-.05,.3,.24,.11),or(0,-.055,.55,.18,.1),or(0,-.04,.72,.1,.07)],PLATRE,{ao:(k,j)=>(k+j)%3?0:.14});
   A.gaine([or(0,.045,.1,.2,.05,6),or(0,.045,.42,.17,.05,6),or(0,.04,.64,.11,.035,6)],GUEULE);A.gaine([or(0,.09,.16,.1,.035,6),or(0,.12,.42,.11,.032,6),or(0,.1,.66,.075,.022,6),or(0,.075,.74,.03,.012,6)],[0xb8434a,0xdc6a66,0xf09186,0xf9b4a6]);
   for(const s of [-1,1]){A.gaine([or(s*.115,.05,.62,.036,.034,5),or(s*.12,.16,.65,.02,.02,5),or(s*.115,.24,.66,.003,.003,5)],DENT);for(let i=0;i<3;i++)A.gaine([or(s*(.15+.018*i),.05,.52-i*.1,.024,.024,4),or(s*(.15+.018*i),.12,.52-i*.1,.004,.004,4)],DENT)}
   for(const x of [-.045,0,.045])A.gaine([or(x,.04,.7,.02,.02,4),or(x,.085,.705,.005,.005,4)],DENT);
   // La barbiche, en flammes de peinture.
   for(let i=0;i<5;i++){const x=(i-2)*.085;A.tube([[x,-.09,.5-abs(x)],[x*1.3,-.25,.52-abs(x)],[x*1.7,-.4,.44-abs(x)],[x*1.5,-.52-.05*(i%2),.52-abs(x)]],[.07,.085,.055,.004],5,JADE,{tour:i,ao:(k,j)=>k%2?.16:0})}
   return A.geometrie();
  },
  // La crinière : trois couronnes de flammes couchées vers l'arrière, les plus grandes derrière.
  criniere(){
   const A=atelier();A.gaine([or(0,.02,-.75,.42,.45,9),or(0,.02,-.35,.62,.64,9),or(0,.03,.02,.5,.5,9)],JADE,{ao:(k,j)=>k%2?.2:.06});
   [[13,.5,.16,.4,.17],[15,.6,-.08,.58,.2],[13,.62,-.42,.7,.22]].forEach(([n,r,z,l,e],c)=>{for(let i=0;i<n;i++){
    const a=(i+c*.5)*TAU/n,q=.82+.3*abs(sin(i*2.7+c)),x=cos(a),y=sin(a),w=.28*sin(i*1.9+c),t=(d,b,dz)=>{const A=a+b*w;return [cos(A)*(r+d*q),.03+sin(A)*(r+d*q)-(y<0?.12*d:0),z+dz]};
    A.tube([t(-.1,0,.05),t(l*.3,.3,.02),t(l*.62,1.1,-.1),t(l*.86,1.6,-.16),t(l*1.06,1.1,-.05)],[e*.7,e,e*.78,e*.42,.004],5,MECHES[(i*3+c)%5],{plat:.55,tour:a,ao:(k,j)=>k%2?.18:c*.05})}});
   return A.geometrie();
  },
  // Le poitrail et le corps, de la crinière à la croupe.
  corps(){const A=atelier();A.gaine([or(0,-.35,.0,.5,.6,9),or(0,-.45,-.5,.68,.78,9),or(0,-.4,-1.3,.62,.66,9),or(0,-.34,-2.1,.52,.55,9),or(0,-.4,-2.8,.56,.62,9),or(0,-.42,-3.25,.3,.36,9)],PLATRE,{ao:(k,j)=>(k+j)%3?0:.12});
   for(let i=0;i<7;i++){const x=(i-3)*.14;A.tube([[x,-.3,.2],[x*1.2,-.65,.3],[x*1.3,-1,.18],[x,-1.25-.08*(i%2),.26]],[.12,.15,.1,.005],5,MECHES[i%5],{plat:.6,tour:i,ao:(k,j)=>k%2?.16:0})}return A.geometrie()},
  // Une patte tendue vers l'avant (+z), l'épaule à l'origine : gros doigts, coussinets dessous.
  patte(){
   const A=atelier();A.gaine([or(0,0,-.2,.24,.28),or(0,-.02,.25,.23,.25),or(0,-.02,.75,.17,.18),or(0,0,1.15,.19,.19),or(0,.02,1.35,.27,.24),or(0,.02,1.55,.25,.22)],PLATRE,{ao:(k,j)=>(k+j)%3?0:.14});
   for(let i=0;i<4;i++){const x=(i-1.5)*.135,y=.05-abs(i-1.5)*.03;A.gaine([or(x,y,1.45,.085,.13,6),or(x,y-.01,1.66,.088,.125,6),or(x,y-.05,1.79,.05,.07,6)],PLATRE,{ao:(k,j)=>k%2?.12:0});A.gaine([or(x,y-.06,1.76,.028,.028,4),or(x,y-.12,1.9,.004,.004,4)],[0x3a2a22,0x5c4436,0x7a5c48,0x9c7a60]);A.gaine([or(x,y-.1,1.62,.05,.05,5),or(x,y-.11,1.74,.045,.04,5)],OMBRE)}
   A.gaine([or(0,-.15,1.36,.14,.07,6),or(0,-.17,1.5,.15,.07,6)],OMBRE);return A.geometrie()},
  // Une aile ouverte vers +x : trois rangs de plumes sur un bras.
  aile(){
   const A=atelier(),bras=k=>[mix(0,1.5,k),.95*sin(k*PI*.62),-.1*k];
   [[11,2.0,.17,0],[9,1.15,.16,.07],[7,.66,.15,.14]].forEach(([n,l,e,z],c)=>{for(let i=0;i<n;i++){const k=(i+.3)/n,b=bras(k),a=mix(-1.75,.42,k**1.15),L=l*(.72+.42*sin(PI*min(1,k*.8+.2))),p=q=>[b[0]+cos(a+.18*q)*L*q,b[1]+sin(a+.18*q)*L*q,b[2]+z-.006*i-.12*q*q];A.ruban([p(0),p(.35),p(.8),p(1)],[e*.6,e,e*.92,.01],.022,[0,0,1],c===2&&i%2?JADE:PLATRE,{ao:(i%2)*.14+c*.02})}});
   A.tube([0,.25,.5,.75,1].map(k=>{const b=bras(k);return [b[0],b[1],b[2]+.16]}),[.2,.19,.16,.12,.05],6,PLATRE,{ao:(k,j)=>k%2?.1:0});return A.geometrie()},
  queue(){const A=atelier();A.tube([[0,0,0],[0,.15,-.6],[.1,.55,-1.1],[.15,1.1,-1.25]],[.13,.1,.08,.07],6,PLATRE);for(let i=0;i<7;i++){const a=i*TAU/7;A.tube([[.15,1.05,-1.25],[.15+.2*cos(a),1.35,-1.25+.2*sin(a)],[.15+.24*cos(a+.5),1.7,-1.2+.24*sin(a+.5)],[.2+.05*cos(a),2.05,-1.1]],[.09,.13,.1,.005],5,JADE,{tour:i,ao:(k,j)=>k%2?.16:0})}return A.geometrie()},
  // Un éclat de plâtre, peint d'un côté.
  eclat(){const A=atelier(),q=[[-.5,-.3],[-.1,-.52],[.46,-.28],[.55,.2],[.05,.5],[-.46,.24]];A.gaine([q.map(([x,y])=>V(x,y,-.1)),q.map(([x,y])=>V(x*.94,y*.94,.1))],(k,j)=>j===1&&k===1||j===1&&k===3?JADE:PLATRE,{ao:(k,j)=>k%2?.16:0});return A.geometrie()}
 };
 const cache={};let pate;const piece=nom=>{const m=new T.Mesh(cache[nom]??=P[nom](),pate??=matiere());m.castShadow=true;return m};
 // Le corps entier. gueule 0..1, ailes (battement), cou [x, y] ; av : les deux pattes avant, ar : les deux arrière, en rotation x.
 function lion(){
  const g=new T.Group(),tete=new T.Group(),o={g,tete};g.add(piece('corps'),tete);const face=new T.Group();face.scale.setScalar(1.34);face.add(piece('crane'));tete.add(face,piece('criniere'));tete.position.set(0,.18,.35);o.root=g;
  o.m=piece('machoire');o.m.position.set(0,-.13,.1);face.add(o.m);
  o.pattes=[[-.42,-.55,-.1],[.42,-.55,-.1],[-.4,-.6,-2.7],[.4,-.6,-2.7]].map((p,i)=>{const m=piece('patte');m.position.set(...p);m.scale.set(...(i>1?[1.3,1.3,.88]:[1.45,1.45,1.05]));g.add(m);return m});
  o.ailes=[1,-1].map(s=>{const m=piece('aile'),h=new T.Group();m.scale.x=s;h.add(m);h.position.set(s*.35,.05,-.75);g.add(h);return h});o.q=piece('queue');o.q.position.set(0,-.2,-3.1);g.add(o.q);
  o.pose=({gueule=0,ailes=0,cou=[0,0,0],pattes=[0,0,1.4,1.4],ecarte=0})=>{o.m.rotation.x=.72*gueule;tete.rotation.set(...cou);o.pattes.forEach((m,i)=>m.rotation.set(pattes[i],(i%2?1:-1)*ecarte,0));o.ailes.forEach((h,i)=>h.rotation.set(0,(i?1:-1)*(.35-ailes*.5),(i?-1:1)*ailes))};o.pose({});return o;
 }
 return {lion,piece};
})();
