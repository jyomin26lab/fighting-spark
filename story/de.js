'use strict';
// HISTOIRE, SPARK ROLL : LES RÈGLES DU DÉ. Des nombres seuls, ni image ni son : le tirage, les bonus, les six issues, et ce que la partie en garde.
// Le dé est tiré une seule fois, choix confirmé, avant la première frappe. Rien de ce que fait le joueur ensuite n'entre ici : la séquence ne reçoit que le résultat.
const De=(()=>{
 const {min,max,floor}=Math;
 // Un entier de 1 à 20, chacun exactement aussi probable : le reste de la division serait un peu plus fréquent sur les petits nombres, on relance ces cas-là.
 const mot=()=>crypto.getRandomValues(new Uint32Array(1))[0],BORD=4294967280;
 function tirer(source=mot){let v;do v=source()>>>0;while(v>=BORD);return v%20+1}

 // ── Les sept forces d'un jet. Quatre sont celles de la fiche ; trois se lisent dans ce que le joueur a vécu, sans jauge de plus.
 const STATS=['puissance','agilite','vitesse','spark','charisme','intuition','creativite'],PLAFOND=5;
 const borne=n=>max(0,min(PLAFOND,floor(n))),compte=(o,f)=>Object.entries(o||{}).filter(f).length;
 const VECUES={
  charisme:p=>Object.values(p.relations||{}).reduce((a,b)=>a+b,0)/18,
  intuition:p=>compte(p.drapeaux,([k,v])=>v&&/^(indice|secret|vu)_/.test(k))/3,
  creativite:p=>compte(p.pins,([,v])=>v)/3+(p.maitrise||[]).filter(n=>n>0).length/2};
 const force=(p,s)=>borne(VECUES[s]?VECUES[s](p):(Regles.valeur(p,s)-10)/2);

 // ── Une épreuve : {id, choix:[{cle, icone, stat, diff, si:p=>…, plus:p=>[[clé, n]…]}]}. Sans stat, le choix réussit d'office.
 // Une condition non remplie ne se montre pas : aucune ligne grisée ne trahit ce que l'histoire n'a pas encore dit.
 const ouverts=(p,ev)=>ev.choix.map((c,i)=>i).filter(i=>!ev.choix[i].si||ev.choix[i].si(p));
 const bonus=(p,c)=>[['stat',c.stat,force(p,c.stat)],...(c.plus?.(p)||[]).map(([k,n])=>['plus',k,max(-3,min(3,n))])].filter(b=>b[2]);

 // ── Les issues, de la pire à la meilleure. Le 1 et le 20 naturels passent avant le calcul.
 const DESASTRE=1,ECHEC=2,PRESQUE=3,REUSSI=4,EXPLOIT=5,CRITIQUE=6,SUR=7;
 function juger(d,total,diff){return d===1?DESASTRE:d===20?CRITIQUE:total>=diff+5?EXPLOIT:total>=diff?REUSSI:total>=diff-4?PRESQUE:ECHEC}
 function lire(p,ev,c,d){const q=ev.choix[c];if(!q.stat)return {c,niveau:SUR,gagne:true};const l=bonus(p,q),total=d+l.reduce((a,b)=>a+b[2],0),niveau=juger(d,total,q.diff);return {c,d,bonus:l,total,diff:q.diff,niveau,gagne:niveau>=REUSSI}}

 // ── Mémoire, dans les drapeaux de la partie. jet_<id> : le dé est tombé (choix × 100 + dé). issue_<id> : c'est vécu (niveau × 10 + choix).
 // Recharger entre les deux retrouve le même dé ; après, l'épreuve ne se rejoue plus et ses suites ne se comptent pas deux fois.
 const attente=(p,ev)=>{const v=p.drapeaux['jet_'+ev.id],c=floor(v/100),d=v%100;return Number.isInteger(v)&&ev.choix[c]?.stat&&d>=1&&d<=20?{c,d}:null};
 const issue=(p,ev)=>{const v=p.drapeaux['issue_'+(ev.id||ev)];return Number.isInteger(v)?{niveau:floor(v/10),c:v%10,gagne:v>=REUSSI*10}:null};
 function jeter(p,ev,c,source){const deja=attente(p,ev);if(deja)return lire(p,ev,deja.c,deja.d);if(!ev.choix[c].stat)return lire(p,ev,c);const d=tirer(source);p.drapeaux['jet_'+ev.id]=c*100+d;return lire(p,ev,c,d)}
 // effets : ce que le résultat change dans la partie. Écrit en même temps que l'issue, une seule fois.
 function conclure(p,ev,r,effets){if(issue(p,ev))return false;delete p.drapeaux['jet_'+ev.id];p.drapeaux['issue_'+ev.id]=r.niveau*10+r.c;effets?.(r);return true}
 return {tirer,STATS,PLAFOND,force,ouverts,bonus,juger,lire,attente,issue,jeter,conclure,DESASTRE,ECHEC,PRESQUE,REUSSI,EXPLOIT,CRITIQUE,SUR};
})();
