'use strict';
// CONTRÔLE DE LA NAVIGATION. Outil de développement : #navigation l'ouvre dans le monde de l'histoire ; sans ce mot dans l'adresse, rien n'est créé.
// Au sol : vert ce qui se marche, rouge ses bords, bleu les passages et les portes, orange les raccourcis fermés, blanc le chemin, jaune la case visée, violet les endroits où la course a buté.
const navigationOutil=(()=>{
 if(!/navigation/.test(location.hash))return null;
 const T=THREE,{hypot,round,floor}=Math,MAX=9000,G=new T.Group(),m=new T.Matrix4(),q=new T.Quaternion(),s=new T.Vector3(),p=new T.Vector3(),coul=new T.Color();
 const dalles=new T.InstancedMesh(new T.PlaneGeometry(.8,.8).rotateX(-Math.PI/2),new T.MeshBasicMaterial({transparent:true,opacity:.5,depthWrite:false,fog:false,toneMapped:false}),MAX);dalles.instanceColor=new T.InstancedBufferAttribute(new Float32Array(MAX*3),3);dalles.frustumCulled=false;G.add(dalles);world.add(G);
 let essai=null,sol=true,murs=false;
 const boite=document.createElement('div');boite.style.cssText='position:fixed;left:8px;bottom:8px;z-index:99;background:rgba(14,16,30,.9);color:#e8f0ff;font:12px/1.5 Consolas,monospace;padding:8px 10px;white-space:pre;border-radius:4px;max-width:46vw';
 const texte=document.createElement('div'),ligne=document.createElement('div'),liste=document.createElement('select');boite.append(texte,ligne);document.body.append(boite);
 const bouton=(nom,fn)=>{const b=document.createElement('button');b.textContent=nom;b.onclick=()=>{fn();b.blur()};b.style.cssText='margin:4px 6px 0 0;font:inherit';ligne.append(b)};ligne.append(liste);
 const LIEUX=()=>[...Object.keys(hikari.all).map(id=>{const b=acte1.BUS[id];return [id,b[0],b[1]]}),...Object.entries(guidage.DONNE).map(([id])=>{const b=chemins.grille(id);return b&&[id,b.x0+b.w*b.q/2,b.z0+b.h*b.q/2]}).filter(Boolean)];
 const choisi=()=>{const [id,x,z]=JSON.parse(liste.value);return {lieu:id,x,z,type:'libre'}};
 bouton('Y aller',()=>{navigation.choisir(choisi());navigation.chemin();essai={n:0,de:recit.L.id,vers:choisi().lieu};navigation.lancerAuto()});bouton('Guide',()=>navigation.appeler());bouton('Oublier',()=>{navigation.choisir(null);essai=null});bouton('Sol',()=>sol=!sol);bouton('Collisions',()=>murs=!murs);
 function image(){
  const L=recit.L,h=recit.hero;G.visible=!!L&&screenId==='aventure';if(!G.visible)return;if(!liste.options.length)for(const l of LIEUX())liste.add(new Option(l[0],JSON.stringify(l)));
  const g=chemins.grille(L.id),C=navigation.champ;let n=0;const pose=(x,z,c,k=1,dy=.16)=>{if(n>=MAX)return;m.compose(p.set(x,L.ground(x,z,h.y+2)+dy,z),q,s.set(k,1,k));dalles.setMatrixAt(n,m);dalles.setColorAt(n++,coul.set(c))};
  if(g){
   if(sol){const R=round(34/g.q),X=round((h.x-g.x0)/g.q),Z=round((h.z-g.z0)/g.q);for(let j=Math.max(0,Z-R);j<=Math.min(g.h-1,Z+R);j++)for(let i=Math.max(0,X-R);i<=Math.min(g.w-1,X+R);i++){const c=j*g.w+i;if(!g.M[c])continue;const perdu=C?.pret&&C.D[c]===Infinity;pose(g.x0+i*g.q,g.z0+j*g.q,perdu?0x606060:g.M[c]===255?0x2fae5a:0xe04848,g.q)}}
   for(const [x,z,r] of chemins.FERMES[L.id]||[])pose(x,z,0xff9a2a,r*2,.3);
   for(const [x,z] of C?.suite(h.x,h.z,400)||[])pose(x,z,0xffffff,.6*g.q,.28);const v=C?.viser(h.x,h.z,6.5);if(v)pose(v[0],v[1],0xffe040,1.1*g.q,.34)}
  if(L.def.vaste)for(const o of hikari.plans(L.id).sorties)for(let k=-o.l;k<=o.l;k+=1)pose(o.nx?o.x:o.x+k,o.nx?o.z+k:o.z,0x4a8aff,1,.32);for(const o of L.spots)if(o.vers||o.porte)pose(o.x,o.z,0x4a8aff,o.r,.32);
  // Les collisions du moment, essayées autour du joueur avec le vrai corps.
  if(murs)for(let x=-9;x<=9;x+=.6)for(let z=-9;z<=9;z+=.6){const o={x:h.x+x,z:h.z+z,y:h.y};if(L.slide(o,.32))pose(h.x+x,h.z+z,0xff40c0,.5,1)}
  for(const [x,z,l] of navigation.bloques)if(l===L.id)pose(x,z,0xb050ff,1.4,.4);
  dalles.count=n;dalles.instanceMatrix.needsUpdate=true;dalles.instanceColor.needsUpdate=true;
  const b=navigation.but(),A=navigation.auto,r=navigation.reste();if(essai&&A)essai.n++;
  texte.textContent=`lieu ${L.id}  ${h.x.toFixed(1)} , ${h.z.toFixed(1)}\nbut ${b?b.lieu+' '+b.x.toFixed(0)+' , '+b.z.toFixed(0)+' ('+b.type+')':'—'}${navigation.voulu()&&b!==navigation.voulu()?'  fermé : on guide vers l’étape qui l’ouvre':''}\nd’ici : ${navigation.cap?navigation.cap.x.toFixed(0)+' , '+navigation.cap.z.toFixed(0)+(navigation.cap.zone?' vers '+navigation.cap.zone:''):'—'}   reste ${r==null?'—':r.toFixed(0)+' m'}\nguide ${navigation.guide?.etat||'dans le sac'}   course ${A?'oui, sans progrès '+A.vide+', échecs '+A.rate.toFixed(1):'non '+navigation.motif}\ncalculs ${navigation.calculs}   en mémoire ${chemins.champs.size}   butées ${navigation.bloques.length}${essai?`\nessai ${essai.de} → ${essai.vers} : ${(essai.n/60).toFixed(1)} s ${A?'':essai.n>5?recit.L.id===essai.vers?'arrivé':'interrompu : '+navigation.motif:''}`:''}`}
 return {image};
})();
