'use strict';
// HISTOIRE, LES GRANDES ZONES. Une zone est décrite sur plan : un relief, des rues, des emprises et des objets posés dessus. Ce fichier en tire le terrain,
// les morceaux détaillés autour du joueur, leur silhouette simplifiée au loin, les endroits interdits et la carte. Il ne connaît aucun lieu précis : voir lieux/.
const hikari=(()=>{
 const T=THREE,{Moule,noise,shade,mix}=monde,{C,M}=mobilier,{sin,cos,PI,max,min,abs,floor,ceil,round,hypot,atan2}=Math,TAU=PI*2;
 const PAS=3,TUILE=42,MARGE=66,PRES=92,LOIN=150,doux=k=>{k=max(0,min(1,k));return k*k*(3-2*k)};
 const BITUME=[0x62687a,0x5a6072],TROTTOIR=[0xe6dccb,0xdcd0bc,0xeee4d2],TERRE=[0xd8b27a,0xcfa66c,0xe0bc88],PLANCHE=[0xc08a52,0xb07a44,0xcc9862];
 // Teintes du sol, en lumière linéaire pour se fondre l'une dans l'autre.
 const TEINTES=Object.fromEntries(Object.entries({herbe:0x7db648,ombre:0x4f9a4c,soleil:0xb4c956,terre:0xb59a5c,talus:0x8f9a50,roc:0x948ea0,sable:0xf6dca4,sable2:0xf0cf90,mouille:0xc09a68}).map(([k,c])=>[k,new T.Color(c).toArray()]));
 const all={};
 class Zone{
  constructor(id,def){
   Object.assign(this,{id,def});const [a,b,c,d]=def.bornes;this.X0=a-MARGE;this.Z0=b-MARGE;this.nx=ceil((c-a+2*MARGE)/PAS);this.nz=ceil((d-b+2*MARGE)/PAS);
   this.items=[];this.plats=[];this.rivieres=[];this.eaux=[];this.semis=[];this.gens=[];this.plan={routes:[],bati:[],places:[],eaux:[],sorties:[],terrains:[]};this.etat=0;
  }
  // ── Vocabulaire du plan. Tout est en coordonnées de la zone ; y vient du terrain.
  route(nom,larg,pts,type='dalle',o={}){
   const c=new T.CatmullRomCurve3(pts.map(([x,z])=>new T.Vector3(x,0,z)),false,'centripetal'),L=c.getLength(),n=max(2,round(L/1.4)),ax=[],q=new T.Vector3(),g=new T.Vector3();c.arcLengthDivisions=max(200,round(L));
   for(let i=0;i<=n;i++){c.getPointAt(i/n,q);c.getTangentAt(i/n,g);ax.push([q.x,q.z,g.x,g.z])}
   // route : grande chaussée à deux trottoirs ; rue : chaussée de quartier, trottoirs étroits ; les autres se marchent d'un bord à l'autre.
   const r={nom,larg,type,ax,L,trot:{route:2,rue:1.15}[type]||0,n:this.plan.routes.length,plate:o.plate!==false,secret:o.secret};this.plan.routes.push(r);return r;
  }
  // Emprise nivelée : [centre, largeur, profondeur, tour, hauteur voulue, fondu].
  plat(x,z,w,d,ry=0,h,m=5){this.plats.push({x,z,a:w/2,b:d/2,c:cos(ry),s:sin(ry),h,m})}
  pris(x,z,w,d,ry=0){(this.prises??=[]).push([x,z,w/2,d/2,cos(ry),sin(ry)])}
  // Un objet construit : fn(k,b) travaille autour de l'origine. masse : silhouette au loin [largeur, hauteur, profondeur, couleur, toit].
  pose(x,z,ry,fn,o={}){const it={x,z,ry,fn,...o};this.items.push(it);if(o.sol){const [w,d,dz=0]=o.sol,X=x+dz*sin(ry),Z=z+dz*cos(ry);if(o.niveler!==false)this.plat(X,Z,w,d,ry,o.h,o.fondu);this.pris(X,Z,w,d,ry);if(o.carte!==0)this.plan.bati.push([X,Z,w,d,ry,o.carte||''])}return it}
  // Ouvrage qui enjambe un creux : ses deux bouts sont mis au même niveau, et lui avec.
  enjambe(x,z,ry,L,l,fn,o={}){let h;const H=()=>h??=(this.relief(x+L/2*sin(ry),z+L/2*cos(ry))+this.relief(x-L/2*sin(ry),z-L/2*cos(ry)))/2;for(const s of [-1,1])this.plats.push({x:x+s*(L/2+2.4)*sin(ry),z:z+s*(L/2+2.4)*cos(ry),a:l/2+1.5,b:2.4,c:cos(ry),s:sin(ry),hf:H,m:7});this.pris(x,z,l+3,L+6,ry);this.plan.bati.push([x,z,l,L,ry,o.carte||'pont']);this.items.push({x,z,ry,fn,yf:()=>H()+.05})}
  met(nom,x,z,ry=0,s=1,tint){this.items.push({x,z,ry:0,prop:nom,a:ry,s,tint});this.pris(x,z,1.1,1.1);return this}
  // Dallage d'une place, coupé en carrés pour que chaque morceau porte le sien.
  place(x0,z0,x1,z1,o={}){this.plat((x0+x1)/2,(z0+z1)/2,x1-x0,z1-z0,0,o.h,o.fondu??5);if(o.libre!==1)this.pris((x0+x1)/2,(z0+z1)/2,x1-x0,z1-z0);this.plan.places.push([x0,z0,x1,z1,o.ton||0]);
   const nx=max(1,round((x1-x0)/20)),nz=max(1,round((z1-z0)/20));for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const a=mix(x0,x1,i/nx),b=mix(z0,z1,j/nz),c=mix(x0,x1,(i+1)/nx),d=mix(z0,z1,(j+1)/nz),X=(a+c)/2,Z=(b+d)/2;this.items.push({x:X,z:Z,ry:0,fn:(k,q)=>o.uni?q.rect(a-X,b-Z,c-X,d-Z,.045,o.uni):q.paves(a-X,b-Z,c-X,d-Z,.045,o.tons||C.dalle,o.size||1.7,i*7+j*13,o.joint||C.joint)})}}
  // Rivière : le lit est creusé dans le terrain, l'eau suit la ligne à hauteur donnée [x,z] ou [x,z,niveau].
  riviere(pts,larg,niveau,o={}){const c=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(p[0],p[2]??niveau,p[1])),false,'centripetal');c.arcLengthDivisions=400;const n=max(2,round(c.getLength()/3)),ax=[],q=new T.Vector3(),g=new T.Vector3();for(let i=0;i<=n;i++){c.getPointAt(i/n,q);c.getTangentAt(i/n,g);const l=hypot(g.x,g.z)||1;ax.push([q.x,q.z,g.x/l,g.z/l,q.y])}const r={ax,larg,fond:o.fond??1.5,berge:o.berge??4.5};this.rivieres.push(r);this.plan.eaux.push({ax,larg});return r}
  // Lac : une ellipse d'eau, au niveau donné ou juste sous le terrain de son centre.
  lac(x,z,rx,rz,niveau,fond=1.6){const e={x,z,rx,rz,niveau,fond};this.eaux.push(e);this.plan.eaux.push({x,z,rx,rz});return e}
  mer(z,niveau=-.42){this.bord={z,niveau};this.plan.mer=z}
  semer(quoi,[x0,z0,x1,z1],n,seed,o={}){this.semis.push({quoi,x0,z0,x1,z1,n,seed,...o})}
  // Passage vers une autre zone : on y entre en marchant dans la direction (nx,nz) ; largeur l.
  sortie(vers,x,z,l,nx,nz,entree){this.plan.sorties.push({vers,x,z,l,nx,nz,entree})}
  // Porte, objet à examiner, écriteau : connu dès l'arrivée, même loin du joueur.
  spot(o){(this.spots??=[]).push(o);return o}
  // Relief dessiné, plus les collines de la lisière, ouvertes devant chaque passage.
  relief(x,z){const [a,b,c,d]=this.def.bornes;let k=doux((max(a-x,x-c,b-z,z-d)+16)/38);if(this.bord&&z>this.bord.z-40)k*=max(0,(this.bord.z-z)/40);if(k)for(const s of this.plan.sorties)k*=doux(((s.nz?abs(x-s.x):abs(z-s.z))-s.l)/16);return this.def.relief(x,z)+k*(this.def.rebord??10)*(1+.22*sin(x*.11+z*.05)+.16*sin(z*.13-x*.04))}
  // Objets répétés le long d'une rue, des deux côtés ou d'un seul.
  bordure(r,noms,pas,ecart,cote=0,de=0){let s=de,n=0;const d=r.L/(r.ax.length-1);r.ax.forEach(([x,z,gx,gz],i)=>{if(i*d<s)return;s+=pas;n++;for(const q of cote?[cote]:[-1,1]){const w=(r.larg/2+ecart)*q,X=x-gz*w,Z=z+gx*w,[a,b,c,e]=this.def.bornes;if(X<a-30||X>c+30||Z<b-30||Z>e+30||this.croise(X,Z,r))continue;this.met([].concat(noms)[n%[].concat(noms).length],X,Z,0)}})}
  croise(x,z,sauf){return this.plan.routes.some(r=>r!==sauf&&r.ax.some(p=>hypot(p[0]-x,p[1]-z)<r.larg/2+1.6))||(this.prises||[]).some(([X,Z,a,b,c,s])=>{if(a<1)return false;const dx=x-X,dz=z-Z;return abs(dx*c-dz*s)<a+.6&&abs(dx*s+dz*c)<b+.6})}
  // Ligne d'obstacles qui suit le terrain (haie, muret, barrière, grillage), par tronçons courts.
  ligne(genre,pts,o={}){for(let i=1;i<pts.length;i++){const [a,b]=pts[i-1],[c,d]=pts[i],L=hypot(c-a,d-b),n=max(1,round(L/(o.pas||10)));for(let j=0;j<n;j++){const x0=mix(a,c,j/n),z0=mix(b,d,j/n),x1=mix(a,c,(j+1)/n),z1=mix(b,d,(j+1)/n),X=(x0+x1)/2,Z=(z0+z1)/2;
   this.items.push({x:X,z:Z,ry:0,bas:[[x0,z0],[x1,z1]],fn:(k,q)=>{const A=[x0-X,z0-Z],B=[x1-X,z1-Z];genre==='haie'?haie(k,...A,...B,o):M[genre](k,...A,...B,...(o.args||[]))}});this.pris(X,Z,L/n,.9,atan2(-(z1-z0),x1-x0))}}}
  // ── Du plan au terrain. Un générateur : chaque étape tient dans une image, pour préparer la zone voisine pendant qu'on marche.
  // Une préparation interrompue (le joueur change d'avis en route) reprend où elle en était : jamais deux à la fois sur la même zone.
  *preparer(){this.enCours??=this.etapes();while(!this.enCours.next().done)yield;this.enCours=null}
  *etapes(){
   if(this.etat===2)return;
   if(!this.etat){
    if(!this.trace)this.def.plan(this);this.trace=1;this.etat=1;{const [a,b,c,d]=this.def.bornes,q=this.def.foret||['foret','foret','sapin'],m=MARGE-4,D=(this.def.dense??1)*.011;for(const [x0,z0,x1,z1] of [[a-m,b-m,c+m,b+7],[a-m,d-7,c+m,d+m],[a-m,b,a+7,d],[c-7,b,c+m,d]])if(!(this.bord&&z0>this.bord.z-30))this.semer(q,[x0,z0,x1,min(z1,this.bord?this.bord.z-24:1e9)],round((x1-x0)*(z1-z0)*D),x0+z0*.7,{marge:3.4,s:1.15,pente:9})}
    const {nx,nz}=this;this.H=new Float32Array((nx+1)*(nz+1));this.occ=new Uint8Array((nx*PAS+1)*(nz*PAS+1));this.ow=nx*PAS+1;
    const hash=(l,add)=>{const g=new Map();for(const o of l)add(o,(x,z)=>{const k=floor(x/12)+','+floor(z/12);g.has(k)?g.get(k).push(o):g.set(k,[o])});return g};
    const near=(g,x,z)=>g.get(floor(x/12)+','+floor(z/12)),R=[];
    for(const r of this.plan.routes)if(r.plate){const hs=r.ax.map(([x,z])=>this.relief(x,z)),sm=hs.map((_,i)=>{let s=0,n=0;for(let j=max(0,i-4);j<=min(hs.length-1,i+4);j++){s+=hs[j];n++}return s/n});r.ax.forEach(([x,z],i)=>{if(i%2===0)R.push({x,z,h:sm[i],w:r.larg/2+(r.trot&&r.trot+.2)})})}
    const spread=(o,put,q)=>{for(let x=o.x-q;x<=o.x+q+11.9;x+=12)for(let z=o.z-q;z<=o.z+q+11.9;z+=12)put(min(x,o.x+q),min(z,o.z+q))};
    const uniq=(o,put,q)=>{const s=new Set();spread(o,(x,z)=>{const k=floor(x/12)+','+floor(z/12);if(!s.has(k)){s.add(k);put(x,z)}},q)};
    const gR=hash(R,(o,p)=>uniq(o,p,o.w+5)),gP=hash(this.plats.map((p,i)=>({...p,i})),(o,p)=>uniq(o,p,hypot(o.a,o.b)+o.m)),W=[];
    for(const r of this.rivieres)r.ax.forEach(([x,z,,,y])=>W.push({x,z,y,r}));const gW=hash(W,(o,p)=>uniq(o,p,o.r.larg/2+o.r.berge));yield;
    for(let j=0;j<=nz;j++){
     for(let i=0;i<=nx;i++){const x=this.X0+i*PAS,z=this.Z0+j*PAS;let h=this.relief(x,z);
      let d=1e9,b;for(const o of near(gR,x,z)||[]){const q=hypot(o.x-x,o.z-z)-o.w;if(q<d){d=q;b=o}}if(b&&d<5)h=mix(h,b.h,doux(1-max(0,d)/5));
      for(const p of near(gP,x,z)||[]){const dx=x-p.x,dz=z-p.z,u=abs(dx*p.c-dz*p.s)-p.a,v=abs(dx*p.s+dz*p.c)-p.b,q=hypot(max(0,u),max(0,v));if(q<p.m){p.h??=p.hf?.()??this.relief(p.x,p.z);h=mix(h,p.h,doux(1.25*(1-q/p.m)))}}
      for(const e of this.eaux){e.niveau??=this.relief(e.x,e.z)-.9;const q=hypot((x-e.x)/e.rx,(z-e.z)/e.rz);if(q<1.35)h=mix(h,e.niveau-e.fond*max(0,min(1,(1.05-q)*3)),doux((1.35-q)/.3))}
      let w=1e9,o;for(const c of near(gW,x,z)||[]){const q=hypot(c.x-x,c.z-z)-c.r.larg/2;if(q<w){w=q;o=c}}if(o&&w<o.r.berge)h=min(h,mix(h,o.y-o.r.fond,doux(1-max(0,w)/o.r.berge)));
      if(this.bord&&z>this.bord.z)h=min(h,this.bord.niveau+.5-(z-this.bord.z)*.085);
      this.H[j*(nx+1)+i]=h;
     }
     if(j%50===49)yield;
    }
    // Occupation du sol, au mètre : rien ne pousse sur une rue ni dans un mur.
    const mark=(x,z,v=1)=>{const i=round(x-this.X0),j=round(z-this.Z0);if(i>=0&&j>=0&&i<this.ow&&j<this.nz*PAS+1)this.occ[j*this.ow+i]=v};
    for(const [x,z,a,b,co,s] of this.prises||[])for(let u=-a-.6;u<=a+.6;u+=.8)for(let v=-b-.6;v<=b+.6;v+=.8)mark(x+u*co+v*s,z-u*s+v*co);
    for(const r of this.rivieres)for(const [x,z] of r.ax){const w=ceil(r.larg/2+1.5);for(let i=-w;i<=w;i++)for(let j=-w;j<=w;j++)if(i*i+j*j<=w*w)mark(x+i,z+j)}
    for(const r of this.plan.routes)for(const [x,z] of r.ax){const w=ceil(r.larg/2+(r.trot?r.trot+.4:.5));for(let i=-w;i<=w;i++)for(let j=-w;j<=w;j++)if(i*i+j*j<=w*w)mark(x+i,z+j,2)}
    yield;
    for(const s of this.semis)for(let i=0;i<s.n*(s.occupe===0?2.6:1.9);i++){const x=mix(s.x0,s.x1,noise(i*1.37+s.seed)),z=mix(s.z0,s.z1,noise(i*2.71+s.seed*3.1));if(!this.libre(x,z,s.marge??1)||this.noye(x,z)||s.occupe!==0&&this.eaux.some(e=>hypot((x-e.x)/e.rx,(z-e.z)/e.rz)<1.16)||s.si&&!s.si(x,z)||this.pente(x,z)>(s.pente??.9))continue;
     const q=s.quoi[floor(noise(i*5.3+s.seed)*s.quoi.length)];this.items.push({x,z,ry:0,prop:q,a:noise(i)*TAU,s:(s.s||1)*(.8+.42*noise(i*3.3+s.seed)),tint:s.tint});if(s.occupe!==0)mark(x,z)}
    // Berge et eau des rivières.
    for(const r of this.rivieres){const w=r.larg/2+2.2;for(let i=0;i<r.ax.length-1;i+=5){const l=r.ax.slice(i,i+6),[X,Z]=l[l.length>>1];this.items.push({x:X,z:Z,ry:0,abs:1,fn:(k)=>{const b=new Moule();for(let j=1;j<l.length;j++){const [a,e]=[l[j-1],l[j]],n=4,P=(p,u)=>[p[0]-p[3]*u*w,p[4],p[1]+p[2]*u*w];for(let m=0;m<n;m++){const u=-1+2*m/n,v=u+2/n;b.quad(P(a,v),P(e,v),P(e,u),P(a,u),[0x2f9ec4,0x38b0d0,0x2a90bc][floor(noise(i+j*3+m*7)*3)])}}
     const m=new T.Mesh(b.geo(),monde.eau);m.receiveShadow=true;k.root.add(m)}})}}
    for(const e of this.eaux)this.items.push({x:e.x,z:e.z,ry:0,abs:1,fn:k=>{const b=new Moule(),n=28,R=[0,.35,.7,1.12];for(let j=1;j<R.length;j++)for(let i=0;i<n;i++){const P=(r,i)=>[e.x+e.rx*r*cos(i/n*TAU),e.niveau,e.z+e.rz*r*sin(i/n*TAU)];b.quad(P(R[j-1],i),P(R[j-1],i+1),P(R[j],i+1),P(R[j],i),[0x2f9ec4,0x38b0d0,0x2a90bc][floor(noise(i+j*9)*3)])}const m=new T.Mesh(b.geo(),monde.eau);m.receiveShadow=true;k.root.add(m)}});
    yield;
    // Rangement par tuiles.
    const tiles=this.tiles=new Map(),tile=(x,z)=>{const i=floor((x-this.X0)/TUILE),j=floor((z-this.Z0)/TUILE),k=i+','+j;let q=tiles.get(k);if(!q){q={i,j,x:this.X0+(i+.5)*TUILE,z:this.Z0+(j+.5)*TUILE,r:TUILE*.7,items:[],rubans:[]};q.make=kit=>this.batir(kit,q);tiles.set(k,q)}return q};
    for(let j=0;j*TUILE<this.nz*PAS;j++)for(let i=0;i*TUILE<this.nx*PAS;i++)tile(this.X0+i*TUILE+1,this.Z0+j*TUILE+1);
    for(const it of this.items){const q=tile(it.x,it.z);q.items.push(it);if(it.phare)q.r=max(q.r,it.phare)}
    for(const r of this.plan.routes)for(let i=0;i<r.ax.length-1;i+=6){const [x,z]=r.ax[min(r.ax.length-1,i+3)];tile(x,z).rubans.push([r,i,min(r.ax.length-1,i+6)])}
    // Une tuile chargée se bâtit en plusieurs images, par paquets ; la tuile elle-même vient en dernier, c'est elle qui efface la silhouette du lointain.
    for(const q of tiles.values()){q.tous=q.items;let part=q,n=0;q.items=[];for(const it of q.tous){if(n>=5){part={x:q.x,z:q.z,r:q.r,items:[],rubans:[]};const p=part;p.make=kit=>this.batir(kit,p);this.def.morceaux.push(p);n=0}part.items.push(it);n+=it.masse?2.6:it.prop?.12:1}}
    this.def.morceaux.push(...tiles.values());this.items=null;yield;
   }
   const L=monde.open(this.id);if(!this.lieu){for(const s of this.spots||[])L.spots.push(s);for(const [name,x,z,r,k] of this.sons||[])L.sounds.push({name,x,z,r,k})}this.lieu=L;
   if(!this.sols){this.sols=new T.Group();L.root.add(this.sols);this.fini=0}
   const l=[...this.tiles.values()];while(this.fini<l.length){this.terrain(l[this.fini]);this.silhouettes(l[this.fini]);if(++this.fini%6===0)yield}
   if(this.bord&&!this.merMesh){const b=new Moule(),z=this.bord.z,[a,,c]=this.def.bornes;for(let i=0;i<46;i++)for(let j=0;j<18;j++){const x=(a+c)/2-460+i*20,Z=z-2+j*18;b.quad([x,0,Z+18],[x+20,0,Z+18],[x+20,0,Z],[x,0,Z],new T.Color(0x3cc0d2).lerp(new T.Color(0x1a92ba),min(1,j/9)).getHex())}this.merMesh=new T.Mesh(b.geo(),monde.eau);this.merMesh.position.y=this.bord.niveau;this.sols.add(this.merMesh)}
   this.etat=2;
  }
  // Rend tout ce que la zone occupe, sauf son plan : y revenir ne coûte que les maillages.
  vider(){const L=this.lieu;if(!L||!this.sols)return;for(const p of [...L.built])L.unbuild(p);if(this.sols){this.sols.traverse(o=>o.isMesh&&o.geometry.dispose());L.root.remove(this.sols);this.sols=null;this.merMesh=null}for(const t of this.tiles.values())t.loin=null;this.etat=min(this.etat,1)}
  // ── Lecture du terrain : exactement les triangles dessinés.
  sol(x,z){const n=this.nx+1,u=max(0,min(this.nx-.001,(x-this.X0)/PAS)),v=max(0,min(this.nz-.001,(z-this.Z0)/PAS)),i=floor(u),j=floor(v),f=u-i,g=v-j,H=this.H,q=j*n+i,G=H[q],F=H[q+1],A=H[q+n],E=H[q+n+1];return f+g<=1?G+(F-G)*f+(A-G)*g:E+(A-E)*(1-f)+(F-E)*(1-g)}
  pente(x,z){const e=1.2;return hypot(this.sol(x+e,z)-this.sol(x-e,z),this.sol(x,z+e)-this.sol(x,z-e))/(2*e)}
  libre(x,z,m=1){for(let a=0;a<8;a++){const i=round(x+m*cos(a*PI/4)-this.X0),j=round(z+m*sin(a*PI/4)-this.Z0);if(this.occ[j*this.ow+i])return false}return !this.occ[round(z-this.Z0)*this.ow+round(x-this.X0)]}
  // Niveau de l'eau au-dessus de ce point, si le sol y est trop bas pour marcher.
  noye(x,z,g=this.sol(x,z)){
   if(this.bord&&z>this.bord.z&&g<this.bord.niveau-.12)return true;for(const e of this.eaux)if(hypot((x-e.x)/e.rx,(z-e.z)/e.rz)<1.12&&g<e.niveau-.2)return true;
   for(const r of this.rivieres){const w=r.larg/2+r.berge;for(let i=0;i<r.ax.length;i+=1){const p=r.ax[i];if(abs(p[0]-x)<w&&abs(p[1]-z)<w&&hypot(p[0]-x,p[1]-z)<w&&g<p[4]-.25)return true}}return false}
  interdit(x,z,y,L){const [a,b,c,d]=this.def.bornes;if(x<a||x>c||z<b||z>d)return true;
   // Poches d'où l'on ne pourrait pas remonter.
   for(const [u,v,r] of this.def.clos||[])if(hypot(x-u,z-v)<r)return true;const s=this.sol(x,z);if(L.ground(x,z,y)>s+.02)return false;return this.pente(x,z)>1.25||this.noye(x,z,s)}
  // ── Construction d'une tuile.
  terrain(t){
   const b=new Moule(),n=this.nx+1,c=TUILE/PAS,H=this.H,{p,c:K,g:R}=b.solid,N=b.solid.n=[],rang=matieres.rang,taille=matieres.taille;
   // Couleur et normale se calculent au sommet, partagé entre facettes : la prairie roule sans damier. L'herbe jaunit au soleil, s'use au bord des chemins.
   const teinte=(i,j)=>{const x=this.X0+i*PAS,z=this.Z0+j*PAS,q=j*n+i,h=(a,b)=>H[max(0,min(this.nz,j+b))*n+max(0,min(this.nx,i+a))],gx=(h(1,0)-h(-1,0))/(2*PAS),gz=(h(0,1)-h(0,-1))/(2*PAS),raide=hypot(gx,gz),k=noise(i*2.3+j*5.9),l=hypot(gx,1,gz);
    let use=0,rue=0;for(const [a,b] of [[-2,0],[2,0],[0,2],[0,-2],[0,0]]){const o=round(z-this.Z0+b)*this.ow+round(x-this.X0+a);if(this.occ[o])use++;if(this.occ[o]===2)rue++}use=use&&use<5?.22+.08*use:0;
    const sable=this.bord&&z>this.bord.z-6||this.def.teinte?.(x,z,H[q],raide)===C.sable,u=.5+.5*sin(x*.052+2*sin(z*.031)),v=.5+.5*sin(z*.074+x*.02+1.7*sin(x*.017)),m=(a,b,k)=>a.map((q,i)=>q+(b[i]-q)*k);
    let c=sable?m(TEINTES.sable,TEINTES.sable2,k*.7+.3*v):m(m(TEINTES.ombre,TEINTES.herbe,.35+.65*u),TEINTES.soleil,.5*v*v+.12*k);if(!sable)c=m(c,TEINTES.terre,use);else if(this.bord)c=m(c,TEINTES.mouille,.75*doux((z-this.bord.z+7+1.6*sin(x*.11))/3));
    c=m(c,TEINTES.talus,doux((raide-.5)/.35));c=m(c,TEINTES.roc,doux((raide-.95)/.4));return [c.map(q=>q*(.93+.1*k)),[-gx/l,1/l,-gz/l],raide,sable,use,rue===5?.13:0]};
   const vus=new Map(),S=(i,j)=>{const k=j*n+i;let q=vus.get(k);if(!q)vus.set(k,q=teinte(i,j));return q};
   for(let j=t.j*c;j<min(this.nz,(t.j+1)*c);j++)for(let i=t.i*c;i<min(this.nx,(t.i+1)*c);i++){const a=[i,j+1],e=[i+1,j+1],f=[i+1,j],g=[i,j];
    for(const l of [[a,e,f],[a,f,g]]){const q=l.map(v=>S(...v)),d=(q[0][2]+q[1][2]+q[2][2])/3,m=d>.95?rang.roche:q.filter(v=>v[3]).length>1?rang.sable:d>.62||q[0][4]+q[1][4]+q[2][4]>1.6?rang.terre:rang.herbe,s=taille[m];
     l.forEach(([i,j],o)=>{const x=this.X0+i*PAS,y=H[j*n+i],z=this.Z0+j*PAS;p.push(x,y-q[o][5],z);K.push(...q[o][0]);N.push(...q[o][1]);R.push(x*s,d>.95?(y+z*.3)*s:-z*s,m)})}}
   const m=new T.Mesh(b.geo(),monde.terre);m.receiveShadow=true;m.matrixAutoUpdate=false;this.sols.add(m);
  }
  silhouettes(t){
   const b=new Moule();for(const it of t.tous){const y=this.sol(it.x,it.z);
    if(it.prop){const f=profils[it.prop];if(f)b.at(it.x,y,it.z,it.a,()=>f(b),it.s)}
    else if(it.masse){const [w,h,d,col,toit,dz=0]=it.masse;b.at(it.x,y,it.z,it.ry,()=>{b.box(0,-.5,dz,w,h+.5,d,col);if(toit)b.box(0,h,dz,w+1,min(3.4,d*.4),d+1,toit,{tx:.96,tz:.06})})}}
   if(b.empty)return;const g=new T.Group();b.mesh(g,monde.pierre,false);g.traverse(o=>{o.matrixAutoUpdate=false});g.visible=!this.lieu.built.has(t);t.loin=g;this.sols.add(g);
  }
  batir(k,t){
   const b=k.b;for(const it of t.items){
    if(it.abs){it.fn(k,b);continue}
    // Une clôture suit la pente : son bas est le plus haut de ses deux bouts, ses pieds descendent.
    const y=it.bas?mix(this.sol(...it.bas[0]),this.sol(...it.bas[1]),.5):it.yf?.()??it.y??this.sol(it.x,it.z);
    b.at(it.x,y,it.z,it.ry,()=>{if(it.prop)k.put(it.prop,0,0,it.a,it.s,it.tint);else it.fn(k,b)});
   }
   for(const [r,i,j] of t.rubans)this.ruban(k,r,i,j);
  }
  // Rue : des rangées en travers de la ligne, au ras du terrain.
  ruban(k,r,i0,i1){
   const b=k.b;
   const lift=.05+(r.trot?.03:.007*(r.n%6)),w=r.larg/2,H=(x,z,d=0)=>[x,this.sol(x,z)+lift+d,z],at=(i,u)=>{const p=r.ax[i];return [p[0]-p[3]*u,p[1]+p[2]*u]};
   const m=max(2,round(r.larg/1.35)),bout=i=>i===0||i===r.ax.length-1;
   for(let i=i0;i<i1;i++){
    if(r.trot){
     const q=(u,v,c,d,e=d,k=1)=>b.quad(H(...at(i,v),e),H(...at(i+1,v),e),H(...at(i+1,u),d),H(...at(i,u),d),c,k,1),T=w+r.trot,B=0xb0a8a0;
     b.en('asphalte',()=>{q(-w,0,BITUME[0],0);q(0,w,BITUME[0],0)});
     // Bordure en relief, caniveau sombre, dalles du trottoir ; de loin en loin, une plaque d'égout ou une reprise d'enrobé.
     for(const s of [-1,1]){const o=(u,v,...a)=>s>0?q(u,v,...a):q(-v,-u,...a);o(w-.34,w,0x4a5060,.004);b.en('beton',()=>{o(w,w+.22,B,.1);o(w-.01,w,0x8a8480,s>0?0:.1,s>0?.1:0)});b.en('dalle',()=>o(w+.22,T,TROTTOIR[(i*2+(s>0))%3],.09));o(T,T+.05,0x9a9288,s>0?.09:-.1,s>0?-.1:.09)}
     const n=noise(i*3.1+r.n*7),[X,Z]=at(i,w*(n>.5?.45:-.5)),Y=this.sol(X,Z)+lift+.012;if(n<.05)b.disc(X,Z,.42,Y,0x3e4452,10);else if(n>.95)b.en('asphalte',()=>b.disc(X,Z,.95,Y,0x4c5262,7,.6));else if(n<.09)for(let j=0;j<5;j++){const [x,z]=at(i,w-.22);b.rect(x-.26+j*.11,z-.16,x-.2+j*.11,z+.16,this.sol(x,z)+lift+.02,0x1e222c)}
     if(r.type==='route'?i%4<2:i%6<2)q(-.07,.07,0xf4ecd8,.012);continue}
    const brut=r.type==='terre',tons=brut?TERRE:r.type==='planches'?PLANCHE:C.dalle,joint=brut?0xc09a62:r.type==='planches'?0x7a5230:C.joint,node=(i,j)=>{const e=j===0||j===m,u=(j/m-.5)*r.larg+(brut&&e?(noise(i*3.1+j+r.n)-.5)*.5:e?0:(noise(i*3.3+j*7.1+r.n)-.5)*.6),v=bout(i)||r.type==='planches'?0:(noise(i*5.7+j*2.3+r.n)-.5)*.55,p=at(i,u);return [p[0]+r.ax[i][2]*v,p[1]+r.ax[i][3]*v]};
    if(r.type==='planches'){for(const q of [0,.5]){const l=(i,u,k)=>{const a=at(i,u),e=at(i+1,u);return [mix(a[0],e[0],k),mix(a[1],e[1],k)]};b.quad(H(...l(i,w,q+.04)),H(...l(i,w,q+.47)),H(...l(i,-w,q+.47)),H(...l(i,-w,q+.04)),tons[(i*2+q*2)%3])}continue}
    const A=[...Array(m+1)].map((_,j)=>node(i,j)),B=[...Array(m+1)].map((_,j)=>node(i+1,j));
    if(brut){b.en('terre',()=>{const O=(p,q,k)=>[mix(q[0],p[0],k),mix(q[1],p[1],k)];for(let j=0;j<m;j++)b.quad(H(...A[j]),H(...A[j+1]),H(...B[j+1]),H(...B[j]),tons[(j>0&&j<m-1)*1]);for(const [a,e,c,d] of [[A[0],A[1],B[0],B[1]],[A[m],A[m-1],B[m],B[m-1]]]){const u=O(a,e,1.22),v=O(c,d,1.22);a===A[0]?b.quad(H(...u,-.03),H(...a),H(...c),H(...v,-.03),0xa8a05a):b.quad(H(...a),H(...u,-.03),H(...v,-.03),H(...c),0xa8a05a)}});
     // Le chemin est bordé d'herbes et de cailloux que personne ne coupe.
     for(const p of [A[0],A[m]])if(noise(i*2.7+p[0])>.55)k.put(noise(i+p[1])>.7?'galet':'touffe',p[0]-0,p[1]-0,i,.7+.3*noise(i),undefined,this.sol(p[0],p[1]));continue}
    for(let j=0;j<m;j++)b.quad(H(...A[j]),H(...A[j+1]),H(...B[j+1]),H(...B[j]),joint);
    for(let j=0;j<m;j++){const Q=[A[j],A[j+1],B[j+1],B[j]],o=Q.reduce((s,p)=>[s[0]+p[0]/4,s[1]+p[1]/4],[0,0]),R=Q.map(p=>{const d=hypot(p[0]-o[0],p[1]-o[1])||1;return H(p[0]-(p[0]-o[0])/d*.05,p[1]-(p[1]-o[1])/d*.05,.014)});b.quad(...R,tons[floor(noise(i*3.7+j*9.1+r.n)*tons.length)])}
   }
  }
  // Une rangée de maisons le long d'une rue, façades tournées vers elle. quoi(i) rend les réglages de la maison, ou rien pour laisser un trou.
  rangee([x0,z0],[x1,z1],n,quoi){const a=atan2(-(z1-z0),x1-x0);for(let i=0;i<n;i++){const o=quoi(i);if(!o)continue;const u=(i+.5)/n;lots.maison(this,mix(x0,x1,u),mix(z0,z1,u),a,o)}}
 }
 // Haie taillée.
 const haie=(k,x0,z0,x1,z1,{h=1.1,e=.8}={})=>{const b=k.b,L=hypot(x1-x0,z1-z0),a=atan2(-(z1-z0),x1-x0),n=max(1,round(L/1.5));b.at((x0+x1)/2,0,(z0+z1)/2,a,()=>{for(let i=0;i<n;i++)b.blob(-L/2+L*(i+.5)/n,h*.42,0,L/n*.72,h*.68,e*.62,0,i+x0,.18,C.sombre);k.solid(0,0,L,e,h,0,{clear:1})})};
 // Silhouettes des objets répétés : quelques facettes.
 const boule=(h,r,c,c2)=>b=>{b.cyl(0,0,0,.24,.2,h*.6,3,0x6e3f24,{open:1});b.cyl(0,h*.55,0,r*.8,r,h*.3,5,c,{open:1});b.cyl(0,h*.85,0,r,0,h*.42,5,c2)};
 const profils={petit:b=>{b.box(0,0,0,.16,2,.16,0x8a6444);b.cyl(0,1.7,0,.7,.3,1.6,5,0x6aa844)},pommier:boule(2,1.4,0x3f7a34,0x6fa83c),arbre:boule(3.6,2,0x4a8c2a,0x7eb83a),arbre2:boule(4.6,2.6,0x4a8c2a,0x86bc36),chene:boule(3.4,2.1,0x326c32,0x549a3a),cerisier:boule(3.6,2.1,0xd47cbc,0xf4aadc),foret:boule(5,3.2,0x2a6030,0x3f7c36),sapin:b=>{b.cyl(0,.4,0,2,0,6.6,5,0x2a6048)},palmier:boule(5.4,1.8,0x4a9a3a,0x6cbc44),rocher:b=>b.cyl(0,-.2,0,1.1,.5,1.1,5,C.roc[1]),lampe:b=>b.box(0,0,0,.2,2.8,.2,C.fonte),poteau:b=>b.box(0,0,0,.28,9,.28,0x8a7c74)};
 const lots={
  maison(Z,x,z,ry,o={}){const {w=10,d=8,etages=1,tons=C.bleu,h=3}=o,W=o.jardin===0?w:w+4,H=o.style==='moderne'?5.6:etages*h*.97+.2;return Z.pose(x,z,ry,k=>{M.maison(k,0,0,{w,d,etages,tons,...o});o.plus?.(k,k.b)},{sol:[W,d+3,-d/2+1],carte:o.boutique?'commerce':'maison',masse:[w,H,d,o.style==='cottage'?0xc8b8a0:o.mur||C.mur,o.style==='moderne'?0:tons[0],-d/2]})}
 };
 const zone=(id,def)=>{def.morceaux=[];def.vaste=1;def.interdit=(x,z,y,L)=>all[id].interdit(x,z,y,L);def.sol=(x,z)=>all[id].sol(x,z);all[id]=new Zone(id,def);monde.lieu(id,def);return all[id]};
 // ── Horizon commun : montagnes, mer, ville, académie sur sa colline, à leur place par rapport à la zone. Il suit la caméra ; sa lumière est peinte dans la couleur.
 const horizons=new Map(),uTeinte=new T.Color();
 const peint=new T.MeshBasicMaterial({vertexColors:true,fog:false});
 function horizon(id,heure){
  const def=monde.fiche(id),key=id;if(!horizons.has(key)){const b=new Moule();def.horizon?.(b,paysage);
   // Ombre peinte : une facette tournée vers le nord-ouest est plus sombre.
   const g=b.geo(),P=g.attributes.position,Q=g.attributes.color,u=new T.Vector3(),v=new T.Vector3(),w=new T.Vector3();for(let i=0;i<P.count;i+=3){u.fromBufferAttribute(P,i);v.fromBufferAttribute(P,i+1).sub(u);w.fromBufferAttribute(P,i+2).sub(u);v.cross(w).normalize();const l=.74+.3*max(0,v.x*.5+v.y*.6+v.z*.5);for(let j=0;j<3;j++)Q.setXYZ(i+j,Q.getX(i+j)*l,Q.getY(i+j)*l,Q.getZ(i+j)*l)}
   const m=new T.Mesh(g,peint);m.frustumCulled=false;m.renderOrder=-3;m.visible=false;world.add(m);horizons.set(key,m)}
  peint.color.set({aube:0xffd8c4,matin:0xffffff,soir:0xe8a08c}[heure]||0xffffff);const m=horizons.get(key);m.visible=true;return m;
 }
 // Morceaux d'horizon, posés à l'angle a (0 : est, PI/2 : sud) et à la distance R. voile : part de brume bleue.
 const voile=(c,k)=>{const f=(s,q)=>round(mix(c>>s&255,q,k));return f(16,0xbc)<<16|f(8,0xe0)<<8|f(0,0xf4)};
 const paysage={
  plaine(b,c=0x8cbc58){for(let i=0;i<24;i++){const a=i/24*TAU,e=(i+1)/24*TAU,P=(r,w,y)=>[r*cos(w),y,r*sin(w)];b.quad(P(150,e,-7),P(150,a,-7),P(390,a,-5),P(390,e,-5),voile(c,.35))}},
  // Trois chaînes l'une derrière l'autre : forêt au pied, strates de roche, neige accrochée aux replats. Un sommet fendu en deux, la Fourche, se reconnaît de partout.
  monts(b,a0,a1,{h=80,k=.4,seed=1,fourche=.4}={}){
   const d1=(x,s)=>{const i=floor(x),f=x-i,u=f*f*(3-2*f);return mix(noise(i*1.7+s),noise(i*1.7+1.7+s),u)},crete=(x,s)=>1-abs(2*d1(x,s)-1);
   for(const [R,H,v,s,ech] of [[384,h*1.2,k+.3,seed,1],[350,h*.92,k+.12,seed+7,1.3],[316,h*.46,k-.02,seed+13,1.9]]){
    const n=round(abs(a1-a0)*24*ech),m=6,Y=[],base=u=>{const x=u*abs(a1-a0)*5*ech,b=doux(u*7)*doux((1-u)*7),f=(R===350)*(1.25*Math.exp(-(((u-fourche)*26)**2))+1.05*Math.exp(-(((u-fourche-.052)*34)**2)));return H*b*(.26+.44*crete(x,s)+.24*crete(x*2.3,s+3)+.14*crete(x*5.1,s+5))+H*.62*f};
    const P=(i,j)=>{const q=j/m,u=i/n,y=base(u),e=(noise(i*2.7+j*4.3+s)-.5),a=mix(a0,a1,u+(j<m?e*.5/n:0)),r=R-(1-q)*46+(d1(i*.55+j*.35,s+9)-.5)*30*sin(PI*q);return [r*cos(a),-9+y*(q**1.35)*(1+.1*e*(j<m)),r*sin(a)]};
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){const A=P(i,j),B=P(i+1,j),E=P(i+1,j+1),F=P(i,j+1);for(const [t,z] of [[[A,B,E],0],[[A,E,F],1]]){const y=(t[0][1]+t[1][1]+t[2][1])/3,o=noise(i*3.1+j*7.7+z+s),bas=y<H*(.2+.16*o),neige=y>H*(.78+.16*(o-.5))&&R>320&&(o>.24||y>H*1.02);
      const c=neige?0xf4f8ff:bas?(o>.5?0x5a9a58:0x4c8c56):[0x9a92b8,0x8488b4,0xb0a4bc][floor(y/11+o*.4)%3];b.tri(t[0],t[1],t[2],voile(c,neige?v*.55:v))}}
   }},
  collines(b,a0,a1,{R=270,h=26,n=14,c=0x4e8a48,k=.3,seed=3}={}){for(let i=0;i<n;i++){const a=mix(a0,a1,(i+.5)/n),H=h*(.6+.7*noise(i*2.3+seed));b.blob(R*cos(a),-8,R*sin(a),R*abs(a1-a0)/n*1.1,H,18,voile(c,k),i+seed,.16)}},
  mer(b,a0,a1,{R=170,k=.15}={}){const n=16;for(let i=0;i<n;i++){const a=mix(a0,a1,i/n),e=mix(a0,a1,(i+1)/n),P=(r,w,y)=>[r*cos(w),y,r*sin(w)];b.quad(P(R,e,-4.6),P(R,a,-4.6),P(392,a,-1.6),P(392,e,-1.6),voile(i%2?0x2aa8cc:0x34b2d4,k))}},
  ville(b,a,{R=280,L=90,h=26,n=16,k=.32,seed=5}={}){b.at(R*cos(a),-6,R*sin(a),-a-PI/2,()=>{for(let i=0;i<n;i++){const x=(i/(n-1)-.5)*L,H=h*(.35+.75*noise(i*3.7+seed))*(1-.5*abs(x/L)),w=L/n*(.8+.5*noise(i+seed)),c=voile([0xf0e2cc,0xe8d4c0,0xd8dce8,0xf4ecdc][i%4],k),Z=-10*noise(i*7+seed);b.box(x,0,Z,w,H,7,c);b.box(x,H,Z,w+.6,i%3?1:H*.2,7.6,voile([0x4a5ea0,0xe87a3a,0x6a7ab0][i%3],k),{tx:i%3?1:.1,tz:i%3?1:.1});for(let j=0;j<floor(H/3.4);j++)b.box(x,1.6+j*3.3,Z+3.6,w*.7,1.2,.2,voile(0x5a88b4,k))}})},
  // L'académie : sa colline, ses ailes et la tour de l'horloge.
  academie(b,a,{R=300,s=1,k=.24}={}){b.at(R*cos(a),-8,R*sin(a),-a-PI/2,()=>{b.blob(0,-4,-8,70,34,26,voile(0x5a9a48,k),3,.1);b.blob(-46,-6,-2,40,22,18,voile(0x4a8a44,k),5,.14);b.blob(48,-6,-2,42,20,18,voile(0x4a8a44,k),8,.14);const cr=voile(0xfaf0de,k*.7),bl=voile(0x4458a0,k*.8);b.box(0,24,4,58,13,10,cr);b.box(0,37,4,60,6,12,bl,{tx:.9,tz:.1});for(const x of [-34,34]){b.box(x,22,4,16,10,9,cr);b.box(x,32,4,17,5,10,bl,{tx:.7,tz:.1})}b.box(0,24,6,12,32,11,cr);b.box(0,56,6,14,1.6,13,cr);b.box(0,57.6,6,12,14,11,bl,{tx:.06,tz:.06});const P=(r,i)=>[r*sin(i/14*TAU),49+r*cos(i/14*TAU),12];for(let i=0;i<14;i++)b.tri([0,49,12.1],P(4,i+1),P(4,i),voile(0xfffdf0,.05));b.box(-.3,49,12.2,.7,3,.1,0x3a4468);b.box(0,48.7,12.2,2,.7,.1,0x3a4468);for(let i=0;i<9;i++)b.box(-24+i*6+(i>3?0:0),27,9.2,2.6,3,.2,voile(0x5a78b0,k));b.box(0,8,14,13,16,14,voile(0xf0e0c4,k),{tz:.2})},s)}
 };
 // Chargement et déchargement autour du joueur : un morceau par image. Pendant un plan de cinéma, on garde ce qui entoure le joueur.
 function suivre(L,x,z,n=1,garde){const m=L.def.morceaux;let made=0;for(;made<n;made++){let best,low=PRES;for(const p of m){if(L.built.has(p)||!p.items.length&&!p.rubans.length)continue;const d=hypot(p.x-x,p.z-z)-p.r;if(d<low){low=d;best=p}}if(!best)break;L.build(best)}
  if(!made&&!garde)for(const p of L.built)if(hypot(p.x-x,p.z-z)-p.r>LOIN){L.unbuild(p);break}return made}
 // Étapes pour arriver quelque part : le terrain, puis tout ce qui se voit d'emblée.
 function* arriver(id,x,z){const q=all[id];if(!q)return;yield* q.preparer();const L=q.lieu;for(;;){let best,low=62;for(const p of L.def.morceaux){if(L.built.has(p)||!p.items.length&&!p.rubans.length)continue;const d=hypot(p.x-x,p.z-z)-p.r;if(d<low){low=d;best=p}}if(!best)break;L.build(best);yield}}
 // Préparation d'une zone, image après image : zone voisine pendant la marche, destination sous le voile. Rend vrai quand tout est prêt.
 let cours=null;
 function avancer(id,ms,x,z){
  const cle=id+(x==null?'':'@'+round(x)+','+round(z));if(!all[id])return true;if(cours?.cle!==cle)cours={cle,g:x==null?all[id].preparer():arriver(id,x,z)};
  const t=performance.now();do if(cours.g.next().done){cours=null;return true}while(performance.now()-t<ms);return false}
 // Ne garder en mémoire que la zone où l'on est et celle d'où l'on vient.
 const recentes=[];
 function menage(id){const i=recentes.indexOf(id);if(i>=0)recentes.splice(i,1);recentes.unshift(id);while(recentes.length>2)all[recentes.pop()].vider()}
 const passage=(de,vers)=>all[de]&&plans(de).sorties.find(s=>s.vers===vers);
 // Le plan d'une zone, lisible sans la construire (carte, passages).
 const plans=id=>{const q=all[id];if(!q.etat&&!q.trace){q.def.plan(q);q.trace=1}return q.plan};
 return {all,zone,avancer,menage,passage,plans,Zone,lots,haie,profils,horizon,paysage,suivre,arriver,PAS,TUILE,BITUME,TROTTOIR};
})();
