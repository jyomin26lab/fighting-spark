'use strict';
// CE QUE VENUS LAISSE SUR UN RIVAL : le maquillage, la mine ahurie, l'étoffe enroulée. Tout se pose sur le vrai corps, quel qu'il soit :
// chaque pièce est projetée sur la surface de la tête (ou mesurée sur le buste), donc visages, morphologies et habitants compris.
// En duel, p.fard compte les pas qui restent. En film, p.maquille règle chaque pièce de 0 à 1.
const venusFard=(()=>{
 const T=THREE,{sin,cos,PI,min,max,abs}=Math,TAU=PI*2,NOIR=0x1c0d1e,ROSE=0xff3f96,LEVRE=0xd2103f,OR=0xffc83a,V=(...a)=>new T.Vector3(...a);
 const rond=(x,y,r,s=r,n=12,a0=0)=>Array.from({length:n},(_,i)=>[x+r*sin(a0+i*TAU/n),y+s*cos(a0+i*TAU/n)]);
 const etoile=(x,y,r,n=5,k=.45)=>Array.from({length:n*2},(_,i)=>{const q=i%2?r*k:r;return [x+q*sin(i*PI/n),y+q*cos(i*PI/n)]});
 const miroir=l=>l.map(([x,y])=>[-x,y]).reverse();
 // Une pièce : une liste de [couleur, contour dans le sens des aiguilles d'une montre vu de face, décollement].
 const deux=(c,l,z)=>[[c,l,z],[c,miroir(l),z]],bouche=[[-.078,-.132],[-.03,-.106],[0,-.116],[.03,-.106],[.078,-.132],[.034,-.172],[-.034,-.172]];
 const HUMAIN={
  joue0:[[0xff86b8,rond(-.137,-.1,.052,.044),.011],[ROSE,rond(-.139,-.1,.034,.029),.014]],
  joue1:[[0xff86b8,rond(.137,-.1,.052,.044),.011],[ROSE,rond(.139,-.1,.034,.029),.014]],
  yeux:[...deux(ROSE,[[.022,-.012],[.05,.018],[.11,.028],[.168,.03],[.196,.036],[.166,-.006],[.112,-.004],[.06,-.008]],.026),...deux(0xffb0d6,[[.05,.018],[.11,.028],[.168,.03],[.11,.013]],.029)],
  liner:deux(NOIR,[[.028,-.024],[.06,-.004],[.112,.001],[.16,-.002],[.206,.03],[.17,-.022],[.114,-.013],[.062,-.018]],.031),
  levres:[[LEVRE,bouche,.02],[0x7c0626,[[-.066,-.135],[0,-.131],[.066,-.135],[0,-.142]],.024],[0xffa9c0,[[-.03,-.15],[.012,-.148],[.008,-.158],[-.026,-.159]],.026]],
  etoile:[[OR,etoile(.128,-.052,.04),.03],[0xfff2b0,etoile(.126,-.05,.021),.033]],
  paillettes:[[-.172,-.045,.013],[-.1,-.15,.01],[.176,-.09,.011],[.09,-.142,.01],[-.05,.075,.012],[.06,.085,.01]].map(([x,y,r],i)=>[i%2?0xffffff:OR,etoile(x,y,r,4,.32),.022]),
  // Deux globes et une bouche en O, posés à plat devant le relief : la mine d'un dessin animé.
  ronds:[-1,1].flatMap(c=>{const r=rond(c*.088,-.03,.066,.069);return [[NOIR,r,.012,r],[0xffffff,rond(c*.088,-.03,.055,.058),.016,r],[NOIR,rond(c*.08,-.036,.017,.02,8),.02,r]]}),
  bouche:(r=>[[NOIR,r,.012,r],[0x8a1236,rond(0,-.157,.044,.033),.016,r],[0xffffff,[[-.035,-.125],[.035,-.125],[.028,-.138],[-.028,-.138]],.02,r]])(rond(0,-.15,.056,.045))};
 // CHIMÈRE-09 n'a qu'un œil et un rictus : grands cils sur l'œil rouge, rouge à lèvres par-dessus les dents, l'autre paupière dessinée au liner.
 const CHIMERE={
  joue0:[[0xff86b8,rond(-.12,-.06,.046,.04),.012],[ROSE,rond(-.12,-.06,.03,.026),.015]],joue1:[[0xff86b8,rond(.145,-.05,.034,.036),.012]],
  yeux:[[ROSE,[[.02,.09],[.05,.135],[.11,.155],[.165,.14],[.176,.105],[.13,.108],[.07,.1]],.02],[ROSE,[[-.16,.07],[-.1,.08],[-.03,.062],[-.04,.036],[-.1,.03],[-.15,.042]],.022]],
  liner:[...[0,1,2,3,4].map(i=>{const x=.045+i*.03,y=.1+.012*sin(i);return [NOIR,[[x-.007,y],[x+.012+.007*i,y+.062],[x+.009,y]],.034]}),[NOIR,[[-.17,.052],[-.1,.034],[-.02,.044],[-.1,.02]],.026]],
  levres:[[LEVRE,[[-.105,-.1],[-.04,-.078],[.0,-.09],[.04,-.072],[.15,-.03],[.07,-.125],[-.03,-.15],[-.08,-.135]],.05],[0xffa9c0,[[-.04,-.118],[.03,-.108],[.024,-.12],[-.034,-.13]],.056]],
  etoile:[[OR,etoile(-.125,-.005,.036),.03],[0xfff2b0,etoile(-.125,-.004,.019),.033]],paillettes:[[-.06,.14,.013],[-.13,.13,.01],[.1,-.09,.01]].map(([x,y,r],i)=>[i%2?0xffffff:OR,etoile(x,y,r,4,.32),.03]),ronds:[],bouche:[]};
 const PIECES=Object.keys(HUMAIN);
 function poserSur(tete,k,formes){
  const ray=new T.Raycaster(),D=V(0,0,-1),pos=[],rgb=[],c=new T.Color(),inv=new T.Matrix4().copy(tete.matrixWorld).invert(),mat=new T.Matrix4();
  // La projection se fait dans le repère de la tête : on la détache le temps du calcul.
  const seule=new T.Mesh(tete.geometry,new T.MeshBasicMaterial());
  const relief=(x,y)=>{for(let q=1;q>.4;q-=.06){ray.set(V(x*q*k,y*k,2),D);const h=ray.intersectObject(seule,false)[0];if(h)return h.point.z}return .1};
  for(const [col,l,z,plan] of formes){const fond=plan&&max(...plan.map(([x,y])=>relief(x,y)));
   const cx=l.reduce((s,p)=>s+p[0],0)/l.length,cy=l.reduce((s,p)=>s+p[1],0)/l.length,pt=([x,y])=>[x*k,y*k,(fond??relief(x,y))+z*k],m=pt([cx,cy]);c.set(col);
   l.forEach((p,i)=>{const q=l[(i+1)%l.length];pos.push(...m,...pt(q),...pt(p));for(let j=0;j<3;j++)rgb.push(c.r,c.g,c.b)});
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.computeVertexNormals();return g;
 }
 // Trois tours et demi de soie, mesurés sur le buste ; les bras sont pris dedans.
 function enrouler(buste,matiere){
  const b=new T.Box3().setFromBufferAttribute(buste.geometry.attributes.position),h=b.max.y-b.min.y,rx=max(b.max.x,-b.min.x)*1.28+.02,rz=max(b.max.z,-b.min.z)*1.34,N=112,W=3,pos=[],uv=[],ix=[],large=h*.2;
  for(let j=0;j<=N;j++){const u=j/N,a=u*TAU*3.5+PI*.25,y=b.min.y+h*(.02+.6*u),e=1-.1*sin(u*PI*2)*.5;
   for(let i=0;i<=W;i++){const q=i/W-.5;pos.push(sin(a)*rx*e*(1+.03*cos(q*PI)),y+q*large+.03*h*sin(a+.6),cos(a)*rz*e*(1+.05*cos(q*PI)));uv.push(u*4.2,i/W);if(i&&j){const A=j*(W+1)+i,C=A-W-1;ix.push(C-1,C,A,C-1,A,A-1)}}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  const m=new T.Mesh(g,matiere);m.name='accessoire-lien';m.castShadow=m.receiveShadow=true;m.userData.pas=W*6;m.userData.n=N;buste.add(m);return m;
 }
 // À chaque image, pour tout corps dessiné (camera.js). lien : part de l'étoffe déjà enroulée.
 function poser(rig,p){
  const f=p.maquille||(p.fard>0?{fin:min(1,p.fard/60)}:null),lien=p.lien??(p.held&&p.heldBy===9?p.heldKey==='ult'?1:min(1,.45+(p.heldPhase||0)*3):0);
  if(f&&!rig.fard){
   const chimere=rig.id===BOSS,L=chimere?CHIMERE:HUMAIN,k=chimere?1:rig.morph.head,tete=rig.root.getObjectByName('visage'),m=new T.MeshBasicMaterial({vertexColors:true,color:0xe4dcdc,side:T.DoubleSide,transparent:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
   rig.fard={m,pieces:PIECES.map(nom=>{const o=new T.Mesh(poserSur(tete,k,L[nom]),m);o.name='accessoire-fard';tete.add(o);return [nom,o]})};
  }
  if(rig.fard){rig.fard.m.opacity=f?.fin??1;for(const [nom,o] of rig.fard.pieces)o.visible=!!f&&(p.maquille?(f[nom]||0)>.5:nom!=='ronds'&&nom!=='bouche')}
  if(lien&&!rig.lien)rig.lien=enrouler(rig.root.getObjectByName('veste'),venusCorps.soie(null));
  if(rig.lien){rig.lien.visible=lien>0;rig.lien.geometry.setDrawRange(0,Math.floor(lien*rig.lien.userData.n)*rig.lien.userData.pas)}
 }
 return {poser};
})();
