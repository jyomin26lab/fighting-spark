// Les onze défis des coachs, joués par un robot qui fait ce que demande la consigne, avec les onze disciplines. node tests/defis.cjs [coach]
// Chaque défi doit se réussir avec chaque discipline, ne jamais se réussir tout seul, et finir par la victoire.
const fs=require('fs'),assert=require('assert');
const read=f=>fs.readFileSync(__dirname+'/../'+f+'.js','utf8'),COACHS=['nael','aya','teo','malo','yara','lin','arun','mako','ewan','venus','alessia'],LIEUX=['basket','dojo','foot','cour','roda','cour','ring','piscine','cour','cour','cour'];
const w=new Function(['moves','chimere/fiche','silhouettes-data','chimere/silhouette','collisions','chutes','renaissance','courts','sport','duel',...require('./ia-fichiers.cjs'),'chimere/combat'].map(read).join('\n')+`
;setFeel("ultimate");
var game=null,screenId='fight',ids=[0,1],arena=0,mode=1,score=[0,0],casting=null,sons=0,fin=null;
{const sound=()=>{},vibrate=()=>{},film={stop(){}},ko={reset(){}},go=()=>{},tr=k=>k,bakeBody=id=>silhouettes[id],makeAthlete=()=>0,wardrobe={morphOf:()=>0},Partie={mods:()=>({})};
const recit={P:{style:0,speciaux:[],fiche:{},nom:'',temps:1},veil:{},txt:k=>k};
const setupMatch=()=>{const r=combat.regles;game=new Duel(ids,arena,r.mode,r.level,r)};
${read('story/defis')}${read('story/combat')}
return {defis,combat,books,strikeContact,active,get game(){return game},partie(style,i,lieu){recit.P.style=style;for(const _ of combat.preparer({qui:null,style:i,arene:lieu,mission:['nael','aya','teo','malo','yara','lin','arun','mako','ewan','venus','alessia'][i],vies:2}));}}}`)();
const {abs,sign}=Math,rien=()=>({x:0,y:0});
// Un joueur moyen : il voit, il réagit avec du retard, il ne lit rien que l'écran ne montre pas.
const vers=(p,q,v=1)=>sign(q.x-p.x)*v,libre=p=>!p.act&&!p.stun&&!p.down&&!p.tumble;
const revenir=(g,p)=>{const u={x:-sign(p.x),y:0};if(p.ledge)return {x:-sign(p.x),y:1};if(p.vy<-.02&&p.jumps>0)u.jump=g.frame%6<2;else if(p.vy<-.02&&!p.upUsed&&g.frame%6<2){u.y=1;u.x*=.6;u.special=true}else if(p.act?.key==='specialU'){u.y=.7;u.special=true}return u};
const JEU={
 nael(g,p,q){const d=abs(q.x-p.x);if(p.ground)return {x:d>.8?vers(p,q):0,y:0,jump:d<2.6&&!q.ground&&q.vy>0&&g.frame%6<2};return {x:vers(p,q),y:0,light:d<1.5&&abs(p.y-q.y)<1.6&&!p.act&&g.frame%8<2}},
 aya(g,p,q,m){if(p.tumble||p.stun){const v=p.vy<0&&p.y<.3+m.k*.2&&!m.g;if(v)m.g=1;return {x:0,y:0,guard:v}}m.g=0;return {x:0,y:0}},
 teo(g,p,q){const d=abs(q.x-p.x);return {x:d>.9?vers(p,q):vers(p,q,.2),y:0,grab:d<1.35&&abs(p.y-q.y)<.8&&!p.act&&g.frame%16<2}},
 malo(g,p,q){const d=abs(q.x-p.x);return p.ground||abs(p.x)<g.map.edge?{x:d>1.3?vers(p,q):vers(p,q,.3),y:0,heavy:d<1.6&&!p.act&&g.frame%20<2}:revenir(g,p)},
 yara(g,p,q,m){const d=abs(q.x-p.x);if(d>1.3)return {x:vers(p,q),y:0};const k=Math.floor(g.frame/70)%7,t=g.frame%70;if(t>1)return {x:0,y:0};return [{light:true},{light:true,x:vers(p,q)},{light:true,y:1},{light:true,y:-1},{heavy:true},{heavy:true,y:1},{special:true}].map(u=>({x:0,y:0,...u}))[k]},
 lin(g,p,q,m){const d=abs(q.x-p.x);if(q.act&&!m.a)m.a=g.frame;if(!q.act)m.a=0;if(m.a&&g.frame-m.a>26&&d>1.2)return {x:vers(p,q),y:0};if(m.a&&g.frame-m.a>26&&libre(p))return {x:0,y:0,light:g.frame%4<2};return {x:d<2?-vers(p,q,.6):d>2.4?vers(p,q,.6):0,y:0}},
 arun(g,p,q,m){if(q.act&&q.act!==m.a){m.a=q.act;m.t=g.frame}return {x:0,y:q.act&&g.frame-m.t>=m.r&&g.frame-m.t<m.r+4?-1:0,guard:q.act&&g.frame-m.t>=m.r&&g.frame-m.t<m.r+4}},
 mako:(g,p)=>abs(p.x)>g.map.edge-.4||p.y<-.3?revenir(g,p):rien(),
 ewan(g,p,q){const d=abs(q.x-p.x);if(p.act?.charging||p.act?.key.startsWith('heavy'))return {x:0,y:0,heavy:p.act.charge<60||d>1.6};return d>1.25?{x:vers(p,q),y:0}:{x:vers(p,q,.3),y:0,heavy:libre(p)}},
 venus(g,p,q,m){const o=q.act?.key==='special'&&q.act;if(o&&o!==m.a){m.a=o;m.t=g.frame}const n=g.frame-(m.t??-99);return {x:0,y:0,guard:n>=m.r&&n<m.r+7}},
 // Attendre qu'elle peigne, sauter par-dessus, la toucher dans le dos.
 alessia(g,p,q){const d=(p.x-q.x)*q.face,v=q.face;if(d<-.6&&p.ground)return -d>1.3?{x:v,y:0}:{x:v*.2,y:0,light:libre(p)&&g.frame%10<2};if(p.ground)return {x:-v,y:0,jump:d<3.2&&g.frame%6<2};return {x:-v,y:0,jump:p.vy<0&&d>0&&g.frame%6<2}}
};
const LIMITE=60*90;
function joue(i,style,robot){
 w.partie(style,i,LIEUX[i]);const g=w.game,m={k:0,r:0};let n=0;
 for(;n<LIMITE&&!w.combat.fini;n++){const inputs=[robot?robot(g,g.ps[0],g.ps[1],m):rien()];w.combat.avant(inputs);g.tick(inputs);w.combat.apres();for(const p of g.ps)assert(Number.isFinite(p.x+p.y+p.hp),COACHS[i]+' : position perdue')}
 return w.combat.fini?.gagne?n/60:null;
}
module.exports={w,JEU,joue,COACHS};
if(require.main===module){
 const seul=process.argv[2],rates=[];
 COACHS.forEach((id,i)=>{if(seul&&seul!==id)return;
  if(joue(i,(i+3)%11,null)!=null)rates.push(id+' se réussit sans rien faire');
  const T=COACHS.map((_,s)=>{let best=null;for(const k of id==='arun'||id==='venus'?[4,8,12,16,20,24,30]:id==='aya'?[0,1,2,3,5]:[0]){const r=(()=>{w.partie(s,i,LIEUX[i]);const m0=JEU[id];return joue(i,s,(g,p,q,m)=>{m.k=m.r=k;return m0(g,p,q,m)})})();if(r!=null&&(best==null||r<best))best=r}if(best==null)rates.push(id+' impossible avec '+COACHS[s]);return best});
  console.log(id.padEnd(6),T.map(t=>t==null?'  —':t.toFixed(0).padStart(3)).join(' '),'s');
 });
 assert.deepEqual(rates,[]);
 console.log('Défis OK • onze coachs, onze disciplines, aucun ne se gagne sans jouer');
}
