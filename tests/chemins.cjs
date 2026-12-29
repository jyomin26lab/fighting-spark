'use strict'
// node tests/chemins.cjs — la recherche de chemin sur les vrais relevés : on arrive, sans mur traversé, par les rues, vite.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const lire=f=>fs.readFileSync(path.join(__dirname,'..','story',f),'utf8')
const ch=vm.runInNewContext(lire('chemins-data.js')+lire('chemins.js')+';chemins',{atob})
const p={drapeaux:{}},V8=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]]
// [lieu, départ, arrivée, longueur la plus grande admise]
const TRAJETS=[['foyer',[0,1],[2.6,-1.8],8],['residentiel',[-62,113],[-104,-27.9],260],['residentiel',[-62,113],[169,-78],420],['centre',[-159,150],[-159,-150],720],['centre',[-159,150],[-66,-11],380],
 ['route',[149,262],[149,-300],960],['parc',[-193,114],[-193,2],185],['parc',[-193,114],[0,-40],460],['scolaire',[149,98],[0,-167],480],['academie',[0,185],[0,14],200],['plage',[0,-89],[40,118],240],['ecole',[0,3],[28,-2.6],45]]
for(const [id,a,b,m] of TRAJETS){
 const C=ch.vers(id,...b,p);assert(C,id+' : pas de but');const t=performance.now();C.avancer();const ms=performance.now()-t,l=C.suite(...a),G=C.G
 assert(l.length>2,`${id} ${a} → ${b} : aucun chemin`);const fin=l.at(-1);assert(Math.hypot(fin[0]-b[0],fin[1]-b[1])<9,id+' : arrive ailleurs')
 for(let i=1;i<l.length;i++){const c=ch.pres(G,...l[i-1],.1),k=V8.findIndex(q=>Math.abs(l[i][0]-l[i-1][0]-q[0]*G.q)<.01&&Math.abs(l[i][1]-l[i-1][1]-q[1]*G.q)<.01);assert(k>=0&&G.M[c]>>k&1,id+' : un pas traverse un mur')}
 const L=C.metres(...a);assert(L<m,`${id} ${a} → ${b} : ${L|0} m, détour`);assert(ms<400,id+' : '+ms+' ms')
 console.log(id.padEnd(12),a+' → '+b,(L|0)+' m',ms.toFixed(1)+' ms')}
// Un raccourci fermé n'est jamais proposé ; ouvert, il l'est.
const B=[-60,93],A=[-80,99],long=ch.vers('route',...B,p);long.avancer();const court=ch.vers('route',...B,{drapeaux:{raccourci_foret:true}});court.avancer()
assert(court.metres(...A)<long.metres(...A)-2,'portillon ignoré : '+court.metres(...A)+' / '+long.metres(...A))
assert.equal(ch.vers('lieu_inconnu',0,0,p),null);for(let i=0;i<20;i++)ch.vers('parc',i*3,60,p);assert(ch.champs.size<=8,'champs jamais rendus')
console.log('Chemins OK')
