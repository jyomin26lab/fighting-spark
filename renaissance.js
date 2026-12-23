'use strict';
// SPARK REBIRTH : réapparition après une vie perdue. Le duel appelle ces fonctions ; elles n'existent que si feel.rebirth vaut 1.
// p.reborn {t, wait, vx, l, r, x0, low, fall} porte toute l'attente : t avance d'un pas de simulation à la fois (la pause l'arrête),
// wait ne compte que les pas où le joueur aurait pu partir, fall est le corps perdu (jamais modifié ensuite, le rendu le brise).
// p.protect est la protection qui suit : elle garde p.inv levé, même pendant une attaque, puis s'éteint seule.
// Étapes à durée fixe, dans l'ordre. La suspension commence quand elles sont toutes écoulées.
const rebirthSteps=[['DISINTEGRATION','breakTime'],['RESPAWN_DELAY','orbWait'],['SPARK_FORMATION','orbTime'],['BODY_RECONSTRUCTION','buildTime']];
// Étape en cours et avancée k (0 à 1) : le moteur, le son, les effets et les tests lisent la même.
function rebirthPhase(p){
 let t=p.reborn.t;
 for(const [name,key] of rebirthSteps){if(t<feel[key])return {name,k:t/feel[key]};t-=feel[key]}
 return {name:'REBIRTH_HOVER',k:Math.min(1,p.reborn.wait/feel.hoverMax)};
}
const respawnState=p=>!p.lives?'ELIMINATED':p.reborn?rebirthPhase(p).name:p.kod?'KO_DETECTED':p.protect?p.protect===p.protectMax?'REBIRTH_RELEASE':'RESPAWN_PROTECTION':'ALIVE';
// Au-dessus du sol principal, d'après l'arène en cours : zone centrée, réduite devant tout obstacle à cette hauteur, relevée au-dessus
// des plateformes, et toujours sous la limite haute. Un filet la ramène dans le camp du joueur.
function rebirthSpot(g,p){
 const m=g.map,E=g.env,tall=2.1,camp=m.net?m.edge/2*(p.i?1:-1):0;
 let range=m.edge*feel.hoverRange,y=feel.spawnHeight*tall;
 if(camp)range=Math.min(range,Math.abs(camp)-1.2);
 const ceiling=m.blast.top-tall-2;y=Math.min(y,ceiling);
 for(const [l,r,h] of floorsOf(m).sort((a,b)=>a[2]-b[2]))if(l<camp+range+1&&r>camp-range-1&&h>y-1.2&&h<y+tall+.3)y=h+1.2;
 y=Math.min(y,ceiling);
 const things=[...E.walls.filter(w=>!w.broken&&!w.net&&w.bottom<y+tall&&w.top>y).map(w=>w.x),...E.posts.filter(o=>o.y>y-.6&&o.y<y+tall+.6).map(o=>o.x),...E.goals.filter(z=>z.height>y).map(z=>z.s*z.mouth)];
 for(const x of things)range=Math.min(range,Math.max(0,Math.abs(x-camp)-1.2));
 return {x:camp,y,l:camp-range,r:camp+range};
}
// Remplace le corps perdu. together : les deux tombent au même pas, chacun naît de son côté.
function startRebirth(g,p,r,together){
 const s=rebirthSpot(g,p),q=g.ps[1-p.i],half=(s.r-s.l)*.3;
 if(!g.map.net&&(together||q.reborn))s.x=(together||!q.x?p.i?1:-1:-Math.sign(q.x))*half;
 // Les commandes tenues avant la chute restent « tenues » : elles ne comptent pas comme de nouvelles pressions.
 Object.assign(r,{x:s.x,y:s.y,lastX:s.x,lastY:s.y,ground:false,inv:2,prev:p.prev,meter:p.meter*.5*modOf(p,'keep'),hp:g.mode===2&&p.i?g.percent:0,face:together?(p.i?-1:1):Math.sign(q.x-s.x)||p.face,
  reborn:{t:0,wait:0,vx:0,l:s.l,r:s.r,low:false,fall:p}});
 r.cmd.flick=p.cmd.flick;
 g.emit('rebirth',r,1,p.x,p.y+1,{key:'break',vx:p.vx,vy:p.vy});
}
const protectionFor=wait=>Math.round(feel.protectMax-Math.min(1,wait/feel.hoverMax)*(feel.protectMax-feel.protectMin));
// Un pas de renaissance. Renvoie vrai quand le joueur vient de partir : le duel lui rend alors la main dans le même pas,
// et la commande qui l'a libéré (attaque, spécial, esquive) suit le chemin habituel.
function rebirthTick(g,p){
 const s=p.reborn,u=p.u,b=p.buf,from=rebirthPhase(p).name;
 p.vx=p.vy=0;p.inv=2;
 if(u.y>-.3)s.low=true;
 if(from!=='REBIRTH_HOVER'){
  s.t++;p.buf={};const now=rebirthPhase(p).name;
  if(now!==from&&now!=='RESPAWN_DELAY')g.emit('rebirth',p,1,p.x,p.y+1.1,{key:{SPARK_FORMATION:'form',BODY_RECONSTRUCTION:'build',REBIRTH_HOVER:'ready'}[now]});
  return false;
 }
 const q=g.ps[1-p.i],attack=attacks.concat('grab').some(k=>b[k]);
 if(Math.abs(q.x-p.x)>.6)p.face=Math.sign(q.x-p.x);
 if(feel.hoverMove){
  s.vx=toward(s.vx,(Math.abs(u.x)>.3?u.x:0)*feel.hoverSpeed,feel.hoverSpeed*.09);p.x+=s.vx;
  if(p.x<=s.l||p.x>=s.r){p.x=clamp(p.x,s.l,s.r);s.vx=0}
 }
 // Le mannequin immobile n'attend pas : l'entraînement reprend tout de suite.
 const idle=g.mode===2&&p.i&&g.dummy!==3,out=idle?'auto':b.jump&&feel.outJump?'jump':b.guard?'dodge':attack&&feel.outAttack?'attack':(b.special||b.ult)&&feel.outSpecial?'special':s.low&&u.y<-.5?'drop':s.wait>=feel.hoverMax&&feel.outAuto?'auto':'';
 if(!out){s.wait++;p.buf={};return false}
 p.reborn=null;p.vx=s.vx;p.protect=p.protectMax=p.inv=protectionFor(s.wait);
 g.emit('rebirth',p,s.wait,p.x,p.y+1.1,{key:'release',out});
 // Impulsion modérée, sans toucher au double saut.
 if(out==='jump'){p.buf={};p.vy=bodyOf(p).double*.8}
 return true;
}
// ORDINATEUR. En suspension, il se place loin de l'adversaire et part quand la voie est libre, d'autant mieux que son niveau est haut.
function rebirthCpu(g,p,q){
 const s=p.reborn,L=g.level;if(rebirthPhase(p).name!=='REBIRTH_HOVER')return neutral();
 if(!L)return s.wait>40&&g.rand()<.02?{x:0,y:-1}:neutral();
 const home=p.i?1:-1,dx=q.x-p.x,near=Math.abs(dx)<2.6,open=q.stun||q.down||q.reborn||q.act&&q.act.t>q.act.m.prep+q.act.m.active&&!q.act.charging;
 // Juste au-dessus d'une récupération ratée : plonger en frappant. Sinon descendre à distance, avant que la protection ne s'use.
 if(L>=2&&open&&!q.reborn&&Math.abs(dx)<1&&s.wait>6)return {x:0,y:-1,light:!p.prev.light};
 if(s.wait>14&&(!near||open)||s.wait>byLevel([150,110,70,50],L))return {x:near?-Math.sign(dx)||home:Math.sign(dx),y:-1};
 return {x:near?(p.x<=s.l+.2?1:p.x>=s.r-.2?-1:-Math.sign(dx)||home):0,y:0};
}
// Face à une cible intouchable : cesser d'attaquer, sortir de dessous et l'attendre à portée. Au niveau Découverte, seule la renaissance se respecte.
function rebirthRespect(g,p,q){
 if(!(q.reborn||g.level&&q.protect>10)||p.act||p.stun)return null;
 const edge=g.map.edge-1.6,side=Math.sign(p.x-q.x)||(p.i?1:-1),room=q.x+side*3.4,spot=Math.abs(room)>edge?q.x-side*3.4:room,dx=clamp(spot,-edge,edge)-p.x;
 if(q.protect&&p.ground&&q.act&&Math.abs(q.x-p.x)<2.4&&p.shield>24)return {x:0,y:0,guard:true};
 return {x:Math.abs(dx)>.5?Math.sign(dx):0,y:0,jump:!p.ground&&p.jumping&&p.vy>0};
}
