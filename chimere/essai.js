'use strict';
// ACCÈS DE TEST (#boss) : le combat final sans jouer le parcours. Tout réglage se lit à la relance ; coup répété, ordinateur et zones agissent sur le champ.
// Outil de développement : ses mots n'apparaissent jamais dans une partie.
if(location.hash==='#boss')addEventListener('load',()=>{
 const S={phase:1,intensity:5,hp:100,only:'',idle:false,film:false,who:0};
 // Lu par setupMatch (main.js) : mêmes règles que l'Arcade, avec ces réglages en plus.
 window.bossTrial=()=>ids[1]!==BOSS?null:Object.assign(ArcadeEncounter.rules({currentEncounter:ArcadeEncounter.bosses[0]({currentIntensity:S.intensity}),upgrades:[],seed:32181,step:0,continuesUsed:0}),
  {boss:{intensity:S.intensity,phase:S.phase,hp:Math.min(S.hp/100,S.phase===2?.5:1),only:S.only,idle:S.idle},film:S.film});
 const box=document.createElement('aside');box.setAttribute('aria-label','Essai du boss');
 box.style.cssText='position:fixed;top:0;right:0;width:250px;background:#151520e6;color:#f6ead2;font:13px system-ui;padding:8px 10px;z-index:9;box-sizing:border-box';
 for(const t of ['keydown','keyup'])box.addEventListener(t,e=>e.stopPropagation());
 const start=()=>{ids=[S.who,BOSS];arena=stageDefs.findIndex(d=>d.look==='omega');mode=1;score=[0,0];startGame()};
 const row=(name,html,read,again)=>{const l=document.createElement('label');l.style.cssText='display:flex;justify-content:space-between;gap:8px;margin:4px 0';l.innerHTML=name+html;const el=l.lastElementChild;el.style.width='130px';
  el.onchange=()=>{read(el);const b=game.boss;if(again||!b)start();else Object.assign(b,{only:S.only,idle:S.idle});el.blur()};box.append(l)};
 const pick=list=>`<select>${list.map(([v,n])=>`<option value="${v}">${n}</option>`).join('')}</select>`,num=(v,lo,hi,step)=>`<input type="number" value="${v}" min="${lo}" max="${hi}" step="${step}">`,check=v=>`<input type="checkbox" ${v?'checked':''}>`;
 const moves=Object.entries(books[BOSS]).filter(([k,m])=>m?.name&&!/^(dodge|throw|glitch|kneel|jab2|jab3|ball.|rise.*|tech.*)$/.test(k)).map(([k,m])=>[k,tr(m.name)+(k.startsWith('air')?' (air)':'')]);
 row('Athlète',pick(roster.map(f=>[f.id,f.name])),e=>S.who=+e.value,true);
 row('Phase',pick([[1,'1'],[2,'2']]),e=>S.phase=+e.value,true);
 row('Intensité',num(5,0,10,.5),e=>S.intensity=clamp(+e.value||0,0,10),true);
 row('Points de vie %',num(100,1,100,1),e=>S.hp=clamp(+e.value||1,1,100),true);
 row('Attaque répétée',pick([['','toutes'],...moves]),e=>S.only=e.value);
 row('Ordinateur',check(true),e=>S.idle=!e.checked);
 row('Collisions',check(false),e=>zonesOn=e.checked);
 row('Entrée filmée',check(false),e=>S.film=e.checked,true);
 const b=document.createElement('button');b.textContent='Relancer';b.style.cssText='width:100%;padding:6px;margin-top:4px';b.onclick=()=>{b.blur();start()};box.append(b);
 document.body.append(box);start();
});
