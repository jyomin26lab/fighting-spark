'use strict';
const paper='#fff1d8',ink='#171821',fire='#f4511e',red='#ca2535',cyan='#79e5ee',colors=['#fa5530','#51cbd7'];
const hero=new Image();hero.src='nael.png';
let c=ctx,zones=[];
function box(x,y,w,h,color,r=0){
 c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();
}
function poly(points,color){
 c.fillStyle=color;c.beginPath();for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);c.closePath();c.fill();
}
function label(s,x,y,size,color=paper,align='left',max=1500,font='bold'){
 c.fillStyle=color;c.font=font==='big'?size+'px Impact, Haettenschweiler, sans-serif':font+' '+size+'px "Bahnschrift", Arial';
 c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y,max);
}
function title(s,x,y,w,h,color=paper,skew=-.065){
 c.save();c.translate(x,y);c.transform(1,0,skew,1,0,0);c.font='200px Impact, Haettenschweiler, sans-serif';
 c.textAlign='left';c.textBaseline='alphabetic';const m=c.measureText(s);
 c.scale(w/m.width,h/(m.actualBoundingBoxAscent||158));c.fillStyle=color;c.fillText(s,0,m.actualBoundingBoxAscent);c.restore();
}
function disk(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
function border(x,y,w,h,line,col,r=0){c.strokeStyle=col;c.lineWidth=line;c.beginPath();c.roundRect(x,y,w,h,r);c.stroke()}
function track(x,y,w,h,col){
 c.save();c.translate(x,y);c.transform(1,0,-.25,1,0,0);box(0,0,w,h,col);c.restore()
}
function badge(x,y,size,col){
 for(let j=0;j<3;j++)poly([x+j*size*.4,y,x+j*size*.4+size*.26,y,x+j*size*.4-size*.05,y+size*.53,x+j*size*.4-size*.31,y+size*.53],col)
}
function directions(list){
 let x=74;
 for(const [kb,pad,what] of list){
  const k=lastDevice>=0?pad:kb,w=Math.max(34,k.length*12+19);
  box(x,838,w,33,paper,8);label(k,x+w/2,856,19,ink,'center',w-6);
  label(what,x+w+12,856,21,paper);
  const size=w+12+c.measureText(what).width;
  const cmd={Entrée:'ok',Échap:'back',J:'info',R:'reset','← →':'right','↑ ↓':'down',Flèches:'right'}[kb];
  if(cmd)zones.push({x,y:825,w:size,h:58,cmd});
  x+=size+30;
 }
}
const navHelp=[['↑ ↓','✚','Choisir'],['Entrée','A','Valider'],['Échap','B','Retour']];
const modes=['Duel local','Contre le CPU','Entraînement','Liste des coups','Options'];
const grain=document.createElement('canvas');grain.width=grain.height=240;
{const g=grain.getContext('2d');for(let i=0;i<14000;i++){g.fillStyle=i%2?'#ffffff13':'#43110314';g.fillRect(Math.random()*240,Math.random()*240,1.3,1.3)}}
function printed(){
 const grad=c.createLinearGradient(0,0,1360,1120);grad.addColorStop(0,'#ff6926');grad.addColorStop(.52,fire);grad.addColorStop(1,'#e93421');
 box(0,0,1600,900,grad);
 c.fillStyle=c.createPattern(grain,'repeat');c.fillRect(0,0,1600,900);
}
function menuItem(text,i,x,y,w,h,small=false){
 const on=cursor===i;
 if(on){
  track(x+5,y+5,w,h,red);track(x,y,w,h,screenId==='arena'?fire:ink);
  badge(x+w-56,y+h/2-9,33,paper);
 }
 label(text.toUpperCase(),x+(on?21:8),y+h*.54,small?30:42,on||screenId==='arena'?paper:ink,'left',w-90,'big');
 zones.push({x,y,w,h,i});
}
function home(t){
 printed();
 c.save();c.translate(1100,430);c.rotate(-.53);
 for(const r of [318,355,393,431,468,508,549]){
  c.lineWidth=r===431?68:2;c.strokeStyle='#c4282877';c.beginPath();c.ellipse(0,0,r*1.35,r,0,0,7);c.stroke()
 }
 c.restore();
 border(51,48,1498,752,15,paper,51);
 badge(129,91,42,ink);label('DUEL SUR PLATEFORMES',198,104,21,ink);
 for(const [word,x,y,w,h] of [['FIGHTING',144,139,640,171],['SPARK',130,319,680,173]]){
  title(word,x+8,y+8,w,h,red);title(word,x,y,w,h);
 }
 const h=[836,873,852,869,891][cursor]+Math.sin(t*1.9)*5,w=h*.816;
 const x=1110-w*.5+cursor*10,y=442-h*.49+Math.sin(t*1.9)*4;
 if(hero.naturalWidth){
  c.drawImage(hero,x,y,w,h);
  c.save();c.beginPath();c.rect(704,315,120,190);c.clip();title('SPARK',130,319,680,173);c.restore();
 }
 for(let i=0;i<modes.length;i++)menuItem(modes[i],i,126,518+i*53,511,50);
 c.save();c.translate(1504,738);c.rotate(-Math.PI/2);label('01   /   NAËL     •     BASKET',0,0,20,paper);c.restore();
 directions([...navHelp.slice(0,2),['J','X','Guide']]);label('F11   Plein écran',1520,855,20,paper,'right');
}
function portrait(id,x,y,w,flip=false){
 c.save();c.translate(x+(flip?w:0),y);if(flip)c.scale(-1,1);c.drawImage(getPortrait(id),0,0,w,w);c.restore();
}
// Trois colonnes : la grille accueille douze athlètes sans changer de taille.
// Une dernière ligne incomplète est centrée : monter ou descendre vise la case la plus proche.
const gridCols=3,gridRows=Math.ceil(roster.length/gridCols),gridRow=i=>Math.floor(i/gridCols);
const gridX=i=>i%gridCols+(gridRow(i)===gridRows-1?(gridCols*gridRows-roster.length)/2:0);
function gridStep(i,step){
 const row=(gridRow(i)+step+gridRows)%gridRows,far=f=>Math.abs(gridX(f.id)-gridX(i));
 return roster.filter(f=>gridRow(f.id)===row).reduce((a,b)=>far(b)<far(a)?b:a).id;
}
function selectView(t){
 c=bg;printed();retro.backdrop=true;
 if(info){
  box(0,819,1600,81,ink);
  previewMove(t);c=ctx;moveSheet(ficheId);return;
 }
 poly([934,0,1600,0,1600,900,689,900],red);
 for(let i=0;i<2;i++){
  const f=roster[ids[i]],x=i?1080:50;
  title(f.name.toUpperCase(),x+32,89,421,152,'#fff1d868');
 }
 box(0,819,1600,81,ink);
 for(const f of roster)getPortrait(f.id);
 displayAthletes(ids,t);
 c=ctx;
 title('SÉLECTION',638,44,345,66);
 for(let i=0;i<2;i++){
  const f=roster[ids[i]],x=i?1050:55,who=i&&mode!==0?(mode===1?'CPU':'MANNEQUIN'):'J'+(i+1);
  track(x+15,647,479,75,ink);
  label(who,x+39,686,27,colors[i],'left',120,'big');label(f.name.toUpperCase(),x+171,685,48,paper,'left',153,'big');
  label(f.sport,x+453,686,24,paper,'right',122);
  track(x-4,729,481,55,paper);label(f.tip,x+228,759,22,ink,'center',462);
 }
 const sel=ids[turn];
 for(const f of roster){
  const i=f.id,x=630+gridX(i)*118,y=402-gridRows*63+gridRow(i)*126,on=i===sel;
  box(x,y,106,110,on?paper:'#26202c',8);portrait(i,x+1,y+1,104);
  if(on){border(x-3,y-3,112,116,5,ink,10);border(x-8,y-8,122,126,4,paper,13)}
  for(let j=0;j<2;j++)if(ids[j]===i){box(x+68*j,y+82,38,28,colors[j],4);label('J'+(j+1),x+19+68*j,y+97,18,ink,'center')}
  zones.push({x,y,w:106,h:110,i});
 }
 track(641,687,335,54,ink);label(turn?(mode===0?'JOUEUR 2':mode===1?'ADVERSAIRE':'MANNEQUIN'):'JOUEUR 1',800,716,31,paper,'center',310,'big');
 if(mode===0)label(deviceLabel(devices[turn]),800,778,23,paper,'center');
 if(mode===1)label('CPU   ‹  '+levels[cfg.level]+'  ›',800,778,23,paper,'center');
 directions([['Flèches','✚','Athlète'],...navHelp.slice(1),['J','X','Liste des coups'],...(mode===1?[['R','Y','Difficulté']]:[])]);

}
function arenaView(t){
 clearWorld();positionCamera(0,2.4,26);{const id=rules?arena:cursor;stageFor(id,t,null,sportOn(cfg,id)?makeMap(id,2,true):maps[id])};present(world,cam);
 if(rules){
  panel('RÈGLES',ruleRows());
  return;
 }
 box(0,0,1600,138,ink);title('ARÈNE',75,28,246,73);
 label(roster[ids[0]].name+'    /    '+roster[ids[1]].name,1520,74,34,paper,'right',730,'big');
 label(mode===2&&!sportOn(cfg,cursor)?'Session libre':ruleSummary(),1520,116,22,paper,'right',730);
 // Ce que le terrain change au combat, sous l'aperçu.
 const m=stageDefs[cursor];box(60,560,1480,48,'#141421d0',8);label(arenaPitch(m),800,585,24,paper,'center',1440);
 box(0,618,1600,282,ink);
 // 17 arènes : trois rangées de six.
 maps.forEach((m,i)=>menuItem(m.name,i,24+259*(i%6),630+Math.floor(i/6)*62,248,52,true));
 directions([['← →','✚','Arène'],['Entrée','A','Combattre'],...(mode===2&&!stageDefs[cursor].match?[]:[['J','X','Règles']]),navHelp[2]]);
}
function hud(g,t){
 if(typeof areneDebug!=='undefined'&&areneDebug&&g.env)areneOverlay(g);
 if(typeof feelDebug!=='undefined'&&feelDebug)feelOverlay(g);
 if(g.boxes||typeof areneDebug!=='undefined'&&areneDebug&&g.match)matchOverlay(g);
 if(g.boxes&&screenId==='fight')viewerOverlay(g);
 for(const p of g.ps){
  const phase=p.reborn&&rebirthPhase(p),[x,y]=project(p.x,p.y+(phase?3.55:2.94)),col=colors[p.i];
  const other=g.ps[1-p.i],nearby=Math.abs(p.x-other.x)<1.02&&Math.abs(p.y-other.y)<.62;
  const offset=nearby?(p.x===other.x?(p.i?1:-1):Math.sign(p.x-other.x))*34:p.hold?-p.face*65:0;
  const sx=clamp(x+offset,53,1547),sy=clamp(y,45,696);
  const departed=phase?.name==='DISINTEGRATION'||(g.exit&&g.winner!==p.i||drill?.result==='Pivot réussi !'&&p.i===1)&&screenId!=='replay';
  if(!departed&&!g.cine){
  box(sx-28,sy-19,56,31,ink,6);label('J'+(p.i+1),sx,sy-2,21,col,'center');
  poly([sx-8,sy+11,sx+8,sy+11,clamp(x,sx-20,sx+20),sy+(y<35?-32:22)],ink);
  if(y>710||y<0||x<0||x>1600){
   const a=Math.atan2(y-sy,x-sx);
   c.save();c.translate(sx,sy);c.rotate(a);poly([34,-9,50,0,34,9],col);c.restore();
  }
  if(p.inv)border(sx-29,sy-20,58,33,3,paper,6);
  if(p.bonus){disk(sx+39,sy-3,10,ink);label('↔',sx+39,sy-3,16,paper,'center')}
  if(!p.ground&&!p.ledge&&!p.held&&!phase){
   const left=sx-20;
   for(let j=0;j<2;j++)box(left+j*22,sy+22,18,5,(j===0?p.jumps:!p.upUsed)?paper:'#17182172',2);
  }
  if(p.guard||p.act?.charging){
   box(sx-45,sy-33,90,8,ink);box(sx-45,sy-33,90*(p.guard?p.shield/100:p.act.charge/60),8,col);
  }
  // Spark Rebirth : suspension restante, puis protection restante. Le joueur voit ce que coûte l'attente.
  if(phase?.name==='REBIRTH_HOVER'||p.protect){
   const col2=phase?col:paper;box(sx-45,sy-33,90,8,ink);box(sx-45,sy-33,90*(phase?1-phase.k:p.protect/p.protectMax),8,col2);
   if(phase&&(g.mode!==1||!p.i)&&screenId==='fight'){const [hx,hy]=project(p.x,p.y-.75);track(hx-112,hy,226,50,ink);label('← →  BOUGE     ↓  REVIENS',hx,hy+16,18,paper,'center',204);label('PROTECTION '+(protectionFor(p.reborn.wait)/60).toFixed(1).replace('.',',')+' S',hx,hy+37,17,col,'center',204)}
  }
  if(p.bubbled){
   // Le temps qui reste dans la bulle fond plus vite quand on martèle.
   const mx=clamp(sx,90,1510),my=sy<77?sy+54:sy-47;
   track(mx-76,my-15,160,31,ink);label('MARTÈLE !',mx,my+1,19,'#ffd0c8','center',140,'big');box(mx-72,my+15,144*Math.min(1,p.bubbled/60),4,'#ff8f80');
  }else if(p.mark||p.rhythm){
   const mx=clamp(sx,70,1530),my=sy<77?sy+54:sy-47;
   const shade=p.mark?'#dca5ff':(p.beatLinks?.length||0)>1?'#8fd8ff':'#ffb56a';
   track(mx-56,my-15,120,31,ink);
   label(p.mark?'SCEAU × '+p.seals:'RELANCE',mx,my+1,19,shade,'center',100,'big');
   box(mx-52,my+15,104*(p.mark?p.mark/240:p.rhythm/20),4,shade);
  }
  if(p.ball){
   const b=p.ball,[bx,by]=project(b.x,b.y);
   if(!b.returning&&b.vy<0&&Math.abs(b.x)<g.map.edge){
    const landing=g.map.shelves.find(([l,r,y])=>b.x>=l&&b.x<=r&&b.y>=y+.2);
    const [,floor]=project(b.x,landing?.[2]||0);
    box(bx-19,floor-3,38,5,ink,3);box(bx-14,floor-2,28,3,paper,2)
   }
   if(g.ids[0]===g.ids[1]){disk(bx,by-32,15,ink);label('J'+(p.i+1),bx,by-31,15,col,'center')}
  }
  if(g.boxes){
   if(p.ball&&!p.ball.returning&&!p.ball.hit){
    const [bx,by]=project(p.ball.x,p.ball.y),size=.44*1600/viewSpan;
    border(bx-size/2,by-size/2,size,size,3,'#ff1231');
   }
   const w=p.wave,f=p.quake;
   const blade=w,floor=f&&!f.hit&&{x:f.x,y:f.y+.475,w:f.r*2,h:.95};
   const trap=p.bubble&&{...p.bubble,w:1.35,h:1.35},burst=p.bolt?.m&&p.bolt.age>=0&&!p.bolt.hit&&{...p.bolt,y:p.bolt.y+p.bolt.h/2};
   drawVolumes(g,p);
   for(const z of [blade,floor,trap,burst].filter(Boolean)){
    const [a,b]=project(z.x-z.w/2,z.y+z.h/2),[d,e]=project(z.x+z.w/2,z.y-z.h/2);
    border(a,b,d-a,e-b,3,'#ff1231');
   }
   // Attaque à plusieurs impacts : numéro de l'impact, étourdissement et gel de la cible, point visé par la liaison.
   const m=p.act?.m,o=g.ps[1-p.i];
   if(m?.impacts&&p.showZone){
    const [zx,zy]=project(p.showZone.x,p.showZone.y+p.showZone.h/2),i=impactAt(p.act);
    label((i<0?'—':i+1)+' / '+m.impacts.length+(i>=0&&m.impacts[i].fin?' FIN':'')+'  · '+(p.act.got?.length||0)+' touché(s)',zx,zy-8,15,'#ff1231','center');
   }
   if(p.linkTo&&g.clock<=p.linkTo.until){const [lx,ly]=project(p.linkTo.x,p.linkTo.y);disk(lx,ly,6,'#ffd400')}
   if(o.stun||o.hitlag){const [ox,oy]=project(o.x,o.y-.35);label('étourdi '+o.stun+(g.stop?' · gel '+g.stop:''),ox,oy,14,cyan,'center')}
  }
  }
  if(screenId==='replay')continue;
  const pos=p.i?1012:92;
  track(pos+22,739,477,113,ink);track(pos+8,747,107,105,col);
  portrait(p.id,pos+2,744,108,!!p.i);
  label(roster[p.id].name.toUpperCase(),pos+137,772,32,paper,'left',133,'big');
  label(mode===1&&p.i?'CPU':'J'+(p.i+1),pos+269,775,21,col,'right');
  if(g.match?.camps)label(g.points[p.i],pos+453,787,71,paper,'right',163,'big');
  else label(p.hp+'%',pos+453,787,71,p.hp>=100?'#ff7754':paper,'right',163,'big');
  // Aux points : le score remplace les vies, qui ne se perdent pas.
  if(g.match?.camps)matchTouches(g,p,pos+140,808);
  else if(g.mode!==2&&g.rules?.win===1)label(g.points[p.i]+' / '+g.rules.target+' PTS',pos+145,808,22,col,'left',160,'big');
  else if(g.mode!==2)for(let i=0;i<(g.sudden?1:g.stocks);i++)disk(pos+145+i*24,808,8,i<p.lives?col:'#474653');
  else label('∞',pos+161,808,34,paper,'center');
  track(pos+132,829,316,10,'#44444b');if(p.meter)track(pos+132,829,3.16*p.meter,10,p.meter>=100?paper:col);
  // Ressource propre à l'athlète, puis nom de la dernière technique lancée.
  const stock=[p.ball?p.bonus?3:2:p.bonus?3:1,p.flow,p.ball?.level||0,p.rocks,p.rhythm?(p.beatLinks?.length||0)+1:p.act?.links?.length||0,g.ps[1-p.i].mark?g.ps[1-p.i].seals:0,p.arms,p.air,p.hole?.n||0][p.id];
  const glow=vfx.palettes[p.id][2];
  track(pos+206,697,102,40,ink);
  for(let i=0;i<3;i++){const on=i<stock,cx=pos+224+i*29;poly([cx,704,cx+11,716,cx,728,cx-11,716],on?glow:'#4a4854');if(on)poly([cx,709,cx+6,716,cx,723,cx-6,716],'#ffffff')}
  const call=p.callout,since=call?g.clock-call.at:99;
  if(since<52&&g.mode!==2){
   const name=call.name.toUpperCase(),slide=since<6?(6-since)*26*(p.i?1:-1):0,w=46+name.length*17;
   c.save();c.globalAlpha*=clamp((52-since)/10,0,1);
   track(pos+29+slide,641,w,42,ink);track(pos+29+slide,641,9,42,glow);label(name,pos+50+slide,664,28,paper,'left',w-34,'big');c.restore();
  }
  if(g.feedback?.i===p.i&&g.clock-g.feedback.at<36&&g.feedback.count>=2){
   track(pos+29,691,172,46,ink);label(g.feedback.count+' COUPS',pos+108,717,26,paper,'center',148,'big')
  }
  if(p.meter>=100){track(pos+313,695,169,44,col);label('★  ULTIME',pos+390,718,24,ink,'center',145,'big')}
 }
 if(screenId==='replay'){replayBar();return}
 if(g.match)matchCalls(g);
 if(g.mode===2)trainingHud(g);
 if(g.match?.camps)matchBoard(g);
 else if(g.mode!==2){
  const secs=Math.max(0,Math.ceil(g.time/60));
  track(705,22,209,66,secs<=10&&g.limit&&!g.sudden?red:ink);
  label(g.sudden?'DUEL FINAL':!g.limit?'∞':timeLabel(secs),800,58,46,paper,'center',171,'big');
 }
 if(intro>0){
  const [word,k,col]=intro>105?['',0]:intro>62?['READY',105-intro,paper]:intro>30?['SET',62-intro,'#ffd23f']:['GO!',30-intro,fire],go=intro<=30;
  if(word){
   const s=(go?1.1+k*.008:1)*(1+.7*Math.max(0,1-k/7)**2),w=go?430:word.length*92+130;
   c.save();c.translate(800,218);c.rotate(-.05);c.scale(s,s);c.globalAlpha=Math.min(1,(k+1)/3,go?intro/9:1);
   track(-w/2+20,-74,w,150,ink);track(-w/2+4,82,w,10,col);
   label(word,7,9,150,'#000000','center',700,'big');label(word,0,2,150,col,'center',700,'big');c.restore();
  }
 }
 // Échange de tennis en cours : sa longueur, donc la vitesse des projections.
 if(g.rally>1&&g.clock-g.rallyAt<180)label('ÉCHANGE ×'+g.rally+'  •  +'+Math.round(8*Math.min(g.rally,6))+' %',800,150,30,colors[g.rallyBy]||paper,'center',600,'big');
 // Bannière d'objectif : BUT, DUNK ou sortie du ring, aux couleurs de celui qui marque.
 const goal=g.goalBanner;
 if(goal&&g.clock-goal.at<80){
  const k=g.clock-goal.at,s=1+Math.max(0,1-k/8)*.6,col=goal.by>=0?colors[goal.by]:paper;
  c.save();c.translate(800,300);c.scale(s,s);c.rotate(-.06);
  track(-330,-70,660,130,ink);label(goal.text,6,6,96,'#000000','center',600,'big');label(goal.text,0,0,96,col,'center',600,'big');
  if(goal.points)label('+'+goal.points,250,-58,40,paper,'center',120,'big');
  c.restore();
 }
 if(g.exit&&['left','right','top','bottom'].includes(g.exit.side)){
  const [px,py]=g.exit.screen??=project(g.exit.x,g.exit.y+1);
  const gap=clamp((50-outro)*.12,.15,1);
  const x=g.exit.side==='left'?16:g.exit.side==='right'?1584:clamp(px,24,1576),y=g.exit.side==='top'?16:g.exit.side==='bottom'?884:clamp(py,25,875);
  c.save();c.beginPath();c.rect(0,0,1600,900);
  if(['left','right'].includes(g.exit.side))c.rect(x-20,y-72*gap,40,144*gap);
  else c.rect(x-72*gap,y-20,144*gap,40);
  c.clip('evenodd');border(16,16,1568,868,13,paper,18);c.restore();
  c.save();c.translate(x,y);c.rotate({left:0,right:Math.PI,bottom:-Math.PI/2,top:Math.PI/2}[g.exit.side]);
  for(let i=-5;i<=5;i++){
   const h=i*19*gap,d=(1+Math.cos(i*33.1))*(50-outro)*2.4;
   poly([d-20,h*1.6,d+42+26*Math.sin(i),h*2,d-9,h*1.6+17],i%3?paper:ink);
  }
  c.restore();
 }
}
function panel(name,rows){
 box(0,0,1600,900,'#141421e9');title(name,130,103,Math.min(990,name.length*79),93);
 const h=Math.min(77,540/rows.length);
 rows.forEach(([s,v],i)=>{
  const y=242+i*h;
  if(i===cursor)track(129,y,1348,h-3,fire);
  label(s,157,y+h/2,Math.min(32,h*.65),paper,'left',830);
  if(v!=null)label('‹    '+v+'    ›',1430,y+h/2,Math.min(29,h*.57),paper,'right',490);
  zones.push({x:125,y,w:1340,h,i,adjustable:v!=null&&screenId!=='bind'});
 });
 directions([...navHelp.slice(0,1),['← →','✚','Modifier'],...navHelp.slice(1),...(rules?[['R','Y','Par défaut']]:screenId==='pause'?[['J','X','Liste des coups']]:[])]);
 if(missing&&screenId==='pause')label('Manette déconnectée • Rebranchez-la pour reprendre.',1510,150,25,paper,'right',763);
 if(capture){box(300,335,1000,220,ink,16);label(capture.error||(capture.bank===2?'Appuyez sur un bouton':'Appuyez sur une touche'),800,421,48,paper,'center');label(capture.bank===2?'Échap pour annuler':'Échap ou Menu pour annuler',800,492,23,paper,'center')}
}
// Réglages graphiques : la scène reste visible à droite du panneau pour juger chaque changement en direct.
function gfxRows(){
 const S=retro.S,list=retro.FIELDS.filter(f=>f[2]===(screenId==='crt'?'c':'g')).map(([key,name,,range,unit])=>({key,name,
  value:typeof range[0]==='string'?range[S[key]]:S[key]+(unit?' '+unit:'')}));
 if(screenId==='graphics')list.unshift({key:'preset',name:'Préréglage',value:retro.PRESETS[S.preset]?.[0]??'CUSTOM'});
 return [...list,{name:'Valeurs par défaut'},{name:'Retour'}];
}
function gfxPanel(){
 const rows=gfxRows(),h=Math.min(44,640/rows.length);
 box(0,0,760,900,'#141421ee');title(screenId==='crt'?'FILTRE CRT':'GRAPHISMES',60,70,screenId==='crt'?560:600,80);
 rows.forEach(({name,value},i)=>{
  const y=190+i*h;
  if(i===cursor)track(52,y,676,h-3,fire);
  label(name,72,y+h/2,Math.min(24,h*.62),paper,'left',400);
  if(value!=null)label('‹  '+value+'  ›',712,y+h/2,Math.min(22,h*.58),paper,'right',260);
  zones.push({x:50,y,w:680,h,i,adjustable:value!=null});
 });
 label('Aperçu en direct · '+(retro.PRESETS[retro.S.preset]?.[0]??'CUSTOM'),1560,860,22,paper,'right',700);
 directions([...navHelp.slice(0,1),['← →','✚','Modifier'],...navHelp.slice(1)]);
}
function previewScene(t){
 clearWorld();positionCamera(.9,2.1,11);stageFor(arena,t);
 ids.forEach((id,i)=>{const p=player(id,i);p.anim='idle';p.face=i?-1:1;actor(p,t,i?2.6:-.8,0,1,i===1&&ids[0]===id)});
 present(world,cam);
}
function draw(t,advance){
 retro.begin();
 try{drawScreen(t,advance)}finally{retro.end(t)}
}
function drawScreen(t,advance){
 zones=[];c=ctx;c.clearRect(0,0,1600,900);bg.clearRect(0,0,1600,900);
 surface.style.visibility=['home','options','bind','guide'].includes(screenId)?'hidden':'visible';
 if(screenId==='home')home(t);
 if(screenId==='guide')guide();
 if(screenId==='select'||screenId==='techniques')selectView(t);
 if(screenId==='arena')arenaView(t);
 if(screenId==='loading')loading.draw(t);
 if(['fight','pause','end','replay'].includes(screenId)){
  const g=screenId==='replay'?tape.at():game;
  const reel=film.on&&(screenId==='fight'||screenId==='pause');
  if(reel)film.draw();else fightScene(g,(g.clock-Math.max(0,intro-30))/60,screenId==='pause'?0:advance);
  // Pendant le fond du zoom de KO, l'affichage s'efface : seuls les combattants et l'impact restent.
  if(!reel){effects(g);if(screenId==='replay'||ko.veil()<.5)hud(g,t);if(screenId!=='replay')ko.overlay()}
  if(screenId==='pause')panel('PAUSE',pauseRows());
 }
 if(screenId==='results')scoreboard(t);
 if(screenId==='options'||screenId==='bind'){printed();panel(screenId==='options'?'OPTIONS':'COMMANDES',screenId==='options'?optionsRows():bindRows())}
 if(screenId==='graphics'||screenId==='crt'){
  if(pausedOption&&game)fightScene(game,game.clock/60,0);else previewScene(t);
  gfxPanel();
 }
 if(screenId==='fight')loading.overlay();
}
