// Refaire un geste chez un coach : garder la direction appuyée ne compte pas une faute, se tromper en compte une, et l'appui qui ferme le dialogue ne saute pas la démonstration.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const U={x:0,y:0},corps={face(){}},recit={hero:corps,P:{temps:7},who:()=>corps,joue(){}},T={recit,monde:{shot:{p:{x:0,z:0}}},story:{entree:U},sound(){},sac:{manier:()=>()=>{}},THREE:{Vector3:class{}}};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../story/jeux.js'),'utf8')+';globalThis.jeux=jeux',T);
const DIR={up:[0,1],down:[0,-1],left:[-1,0],right:[1,0]},pousser=d=>{[U.x,U.y]=d?DIR[d]:[0,0]};
const ouvrir=()=>{let r;const p=T.jeux.mimer({qui:'nael'});p.close=v=>r=v;return {p,get r(){return r},avance(n){for(let i=0;i<n&&r===undefined;i++)p.step()},attend(){for(let i=0;i<3000&&!p.attendu;i++)p.step();assert(p.attendu)}}};
{const a=ouvrir();a.avance(10);a.p.nav('ok');a.avance(5);assert(!a.p.attendu);let n=0;for(;!a.p.attendu;n++)a.avance(1);assert(n>300,'la démonstration a été sautée')}
// Chaque pose est tenue longtemps, avec la répétition des menus : aucune faute.
{const a=ouvrir();while(a.r===undefined){a.attend();while(a.p.attendu&&a.r===undefined){const d=a.p.attendu;pousser(d);a.p.nav(d);for(let k=0;k<4;k++){a.avance(6);a.p.nav(d)}pousser(null);a.avance(1)}a.avance(60)}assert.equal(a.r,0)}
// Une direction encore tenue quand vient son tour ne joue pas à sa place ; relâchée puis repoussée, si.
{const a=ouvrir();a.attend();const d=a.p.attendu,faux=Object.keys(DIR).find(k=>k!==d);pousser(faux);a.p.nav(faux);assert.equal(a.p.attendu,null);while(!a.p.attendu){a.avance(6);a.p.nav(faux)}a.p.nav(faux);assert.equal(a.p.attendu,d);pousser(d);a.p.nav(d);assert.notEqual(a.p.attendu,d);
 for(let k=0;k<3;k++){a.attend();const f=Object.keys(DIR).find(k=>k!==a.p.attendu);pousser(null);a.avance(1);a.p.nav(f);a.avance(50)}assert.equal(a.r,4)}
console.log('mimer : ok');
