// Décors des arènes sportives. Chaque terrain est construit d'après sa description (moves.js : stageDefs) :
// cages, paniers, murs et cordes sont placés là où le moteur les fait agir, et réagissent à son état (env).
// Peinture basse définition, volumes à couleurs par sommet, public instancié : le décor reste derrière les combattants.
(() => {
  const T = THREE, PI = Math.PI
  const looks = {
    finale:{sky:['#120f3a','#0b0a24'],fog:0x4a3a8a,crowd:false},
    stade:{sky:['#07122e','#0a1a12'],fog:0x1c3360,crowd:['#e8edf5','#2f6fd8','#f2c230','#d8402f','#1d2438']},
    salle:{sky:['#1a0d2c','#12081e'],fog:0x3a1d4a,crowd:['#ff8a2a','#8a4fd8','#f4e2c4','#2a1a3a','#e0533a']},
    chantier:{sky:['#c98f4e','#4a3a30'],fog:0xb88a5a,crowd:false},
    ring:{sky:['#07070e','#05050a'],fog:0x1a1428,crowd:['#d82f3a','#2f5fd8','#f2f2f2','#1a1a22','#f2c230']},
    plage:{sky:['#5a90c8','#c8a868'],fog:0x9ab8c8,flashs:false,crowd:['#f25a2a','#f2c230','#2fb8d8','#f4f0e4','#d84a8a']},
    tennis:{sky:['#8ac8f0','#2a4a3a'],fog:0x9ac8e0,crowd:['#f4f4ee','#2f6fd8','#f2c230','#3a7a4a','#d8402f']},
    skate:{sky:['#c84a8a','#3a2a6a'],fog:0xb85a7a,crowd:false},
    glace:{sky:['#0e1a36','#0a1226'],fog:0x2a4470,crowd:['#d82f3a','#2f5fd8','#f4f4f4','#1d2438','#f2c230']},
    octogone:{sky:['#0a0a10','#050508'],fog:0x1a1420,crowd:['#d82f3a','#f2f2f2','#2a2a34','#f2c230','#8a8a94']},
    tatami:{sky:['#5a3a22','#2a1a10'],fog:0x6a4a2a,crowd:false},
    roda:{sky:['#1a2a4a','#0a1228'],fog:0x2a3a5a,crowd:['#f2c230','#2fa84a','#f4f0e4','#d8402f','#2a2a34']},
    piscine:{sky:['#8ab0c8','#4a7898'],fog:0x7aa0b8,crowd:['#f25a2a','#2f6fd8','#f4f4f4','#2fb8a8','#f2c230']},
    parkour:{sky:['#e86a6a','#1a1a3a'],fog:0x6a4a7a,crowd:false},
    trampo:{sky:['#b89a78','#7a6248'],fog:0xa88a68,crowd:['#f25a2a','#2f6fd8','#f2c230','#2fa84a','#f4f4f4']}}

  function mesher(){
    const xyz=[],rgb=[],c=new T.Color()
    function face(col,a,b,d,e){c.set(col);for(const v of [a,b,d,d,e,a]){xyz.push(...v);rgb.push(c.r,c.g,c.b)}}
    // Pavé vu de face : dessus à y, devant à z, profondeur d vers le fond.
    function block(col,x,y,z,w,h,d,top=col,side=col){
      const a=x-w/2,b=x+w/2,j=y-h,k=z-d
      face(col,[a,y,z],[b,y,z],[b,j,z],[a,j,z])
      face(top,[a,y,k],[b,y,k],[b,y,z],[a,y,z])
      face(side,[a,y,k],[a,y,z],[a,j,z],[a,j,k])
      face(side,[b,y,k],[b,y,z],[b,j,z],[b,j,k])
    }
    function mesh(name,opts={}){
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
      geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
      const m=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false,...opts}))
      m.name=name;return m
    }
    return {face,block,mesh}
  }
  // Segments dynamiques (filets, cordes fines, fissures) : un seul tampon par objet, réécrit sur place.
  function lines(n,color,opacity=1){
    const geo=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(n*6),3)
    pos.setUsage(T.DynamicDrawUsage);geo.setAttribute('position',pos)
    const m=new T.LineSegments(geo,new T.LineBasicMaterial({color,transparent:opacity<1,opacity,toneMapped:false,depthWrite:opacity>=1}))
    m.frustumCulled=false;return {m,pos,n:0,seg(a,b,c,d,e,f){pos.setXYZ(this.n*2,a,b,c);pos.setXYZ(this.n*2+1,d,e,f);this.n++},done(){geo.setDrawRange(0,this.n*2);pos.needsUpdate=true;this.n=0}}
  }

  // Panoramas : 64 × 40 mètres peints en 480 × 300 texels.
  function panorama(look){
    const haze=looks[look].sky[1]
    return paintSheet(480,300,64,40,0,4,({g,rng,rect,circle,poly,line,fade})=>{
      const W=32,stars=n=>{for(let i=0;i<n;i++)rect(rng()<.2?'#fff6d0':'#c8c8ff99',rng()*64-W,6+rng()*18,.06,.06)}
      const tiers=(cols,y0,y1,dark)=>{
        // Gradins : rangées de spectateurs en points de couleur, plus sombres vers le haut.
        for(let y=y0;y<y1;y+=.38){rect(dark,-W,y,64,.38);for(let x=-W;x<W;x+=.3)if(rng()<.82)rect(cols[Math.floor(rng()*cols.length)]+'40',x+rng()*.08,y+.08,.18,.22)}
      }
      if(look==='finale'){
        rect(fade(-4,24,'#f59a6a','#c25a8a','#6a3aa0','#2a1f6a','#120f3a'),-W,-16,64,40)
        stars(160)
        circle('#ffd8b866',9,9,5.4);circle('#ffe8c8',9,9,3.2);circle('#f2b8a0',10,9.6,2.6)
        for(let i=0;i<14;i++){const x=rng()*64-W,y=4+rng()*12,w=3+rng()*7;poly(['#ff9ab855','#b77ad855','#ffd0a055'][i%3],x,y,x+w*.3,y+.5+rng()*.6,x+w*.7,y+.3,x+w,y,x+w*.6,y-.25)}
        for(let i=0;i<3;i++){let r=[-W,-6];for(let x=-W;x<=W;x+=1.6)r.push(x,(1.6-i*1.2)+((x*7+i*13)%5+5)%5*.35+Math.sin(x*.21+i)*1.4);poly(['#5a3a8a','#3e2c72','#2a2058'][i],...r,W,-6)}
        // Architecture suspendue : piliers brisés et anneaux de lumière, loin derrière.
        for(const [x,y,s] of [[-20,7,1],[-12,10,.6],[14,6,.8],[22,11,.5]]){
          poly('#30285e',x-1.2*s,y,x+1.2*s,y,x+.8*s,y-4*s,x-.8*s,y-4*s);rect('#7af0ff99',x-1.2*s,y,2.4*s,.12)
          poly('#30285e',x-1.6*s,y+.6*s,x+1.6*s,y+.6*s,x+1.2*s,y+.1*s,x-1.2*s,y+.1*s)
        }
        rect(fade(1,-10,'#7a4fb000','#1a1240'),-W,-16,64,17)
      }else if(look==='stade'){
        rect(fade(4,24,'#1c3366','#0b1838','#07122e'),-W,-16,64,40);stars(60)
        // Cuvette du stade : trois anneaux de gradins, toit sombre et projecteurs.
        tiers(looks.stade.crowd,-2,3.2,'#162238');rect('#0e1626',-W,3.2,64,.5);tiers(looks.stade.crowd,3.7,7.6,'#121d32');rect('#0a1120',-W,7.6,64,1.4)
        for(const s of [-1,1])for(const x of [16,27]){
          const X=s*x;rect('#1a2236',X-.15,7.6,.3,8);rect('#2a3450',X-1.6,15.4,3.2,1.3)
          for(let i=0;i<4;i++)for(let j=0;j<2;j++)circle('#fffbe6',X-1.2+i*.8,15.75+j*.6,.22)
          const glow=g.createRadialGradient(X,16,.4,X,16,7);glow.addColorStop(0,'#fff8d870');glow.addColorStop(1,'#fff8d800');rect(glow,X-7,9,14,14)
        }
        for(let x=-W;x<W;x+=5.3)rect(['#d8402f','#2f6fd8','#f2c230','#e8edf5'][Math.floor(rng()*4)]+'aa',x,-2.6,5,.6)
      }else if(look==='salle'){
        rect(fade(-2,22,'#3a1d52','#22113a','#12081e'),-W,-16,64,40)
        tiers(looks.salle.crowd,-2,4.6,'#2a1640');rect('#ff8a2a',-W,4.6,64,.12);tiers(looks.salle.crowd,4.8,8.6,'#22113a')
        // Charpente et rampes de lumière orange et violettes.
        for(let x=-W;x<W;x+=4)line('#3a2456',.12,x,12,x+2,14.5,x+4,12)
        rect('#3a2456',-W,11.9,64,.2);rect('#3a2456',-W,14.4,64,.2)
        for(let i=0;i<9;i++){const x=-28+i*7,c=i%2?'#ff8a2a':'#a86af0';rect(c,x-.6,13,1.2,.4);const glow=g.createRadialGradient(x,13,.2,x,13,4);glow.addColorStop(0,c+'66');glow.addColorStop(1,c+'00');rect(glow,x-4,9,8,8)}
        for(const x of [-18,-6,6,18]){poly(x%12?'#7a3fc0':'#e0682a',x-1.1,11.6,x+1.1,11.6,x+1.1,9,x,8.4,x-1.1,9);rect('#f4e2c4',x-.7,10.2,1.4,.12)}
      }else if(look==='chantier'){
        rect(fade(-2,22,'#f2c27a','#d9a35a','#a86a44','#6a4a3a'),-W,-16,64,40)
        const sun=g.createRadialGradient(-8,9,.5,-8,9,10);sun.addColorStop(0,'#fff0c0aa');sun.addColorStop(1,'#fff0c000');rect(sun,-20,-2,24,22)
        // Grues, échafaudages et silos du chantier.
        for(const [x,h,arm] of [[-22,16,9],[15,18,-11]]){
          rect('#4a3a30',x-.3,-2,.6,h);for(let y=-2;y<h-2;y+=1.2)line('#4a3a30',.08,x-.3,y,x+.3,y+1.2)
          rect('#4a3a30',x-2,h-2.4,arm+2*Math.sign(arm)+(arm<0?4:0),.5);line('#4a3a30',.06,x+arm,h-2,x+arm,h-7)
          rect('#f2b630',x-.5,h-2.9,1,.7)
        }
        for(let i=0;i<5;i++){const x=-14+i*7.5,h=4+rng()*5;rect('#6a5446',x,-2,5,h);for(let y=-1;y<h-2;y+=1.3)for(let k=0;k<4;k++)rect('#3a2e2a88',x+.4+k*1.2,y,.7,.8)}
        for(let x=-W;x<W;x+=1.4)rect(Math.floor((x+W)/1.4)%2?'#f2b630':'#2a2420',x,-2.6,1.4,.5)
        rect(fade(4,-4,'#e8b87a00','#c8905a99'),-W,-6,64,10)
      }else if(look==='plage'){
        rect(fade(-3,24,'#e8c89a','#b8c8d8','#7aa8d0','#3a70b0'),-W,-16,64,40)
        circle('#fff6d8',-14,12,1.6)
        for(let i=0;i<6;i++){const x=rng()*64-W,y=9+rng()*9;poly('#fff8f0cc',x,y,x+3,y+.8,x+6,y,x+3,y-.4)}
        rect('#2a8ab8',-W,-3.2,64,3.4);for(let i=0;i<120;i++)rect('#9ad8ecaa',rng()*64-W,-3+rng()*3,.6+rng(),.06)
        rect('#f0d49a',-W,-16,64,12.9)
        for(const [x,h,s] of [[-25,9,1],[-17,7,-1],[20,8.5,-1],[27,6.5,1]]){
          line('#5a3a22',.35,x,-3,x+s*.8,h*.5-3,x+s*.4,h-3)
          for(let k=0;k<6;k++){const a=k/6*PI*2;poly('#2a6a3a',x+s*.4,h-3,x+s*.4+Math.cos(a)*2.6,h-3+Math.sin(a)*1.2-.6,x+s*.4+Math.cos(a+.3)*1.8,h-3+Math.sin(a+.3)*.8)}
        }
        for(const [x,c] of [[-8,'#f25a2a'],[9,'#2fb8d8'],[14,'#f2c230']]){line('#f4f0e4',.12,x,-3,x,-.4);poly(c,x-1.6,-.4,x+1.6,-.4,x,.6)}
      }else if(look==='tennis'){
        rect(fade(2,24,'#cfe8f8','#8ac8f0','#4a90d8'),-W,-16,64,40)
        tiers(looks.tennis.crowd,0,6.4,'#24343a');rect('#1a2a26',-W,6.4,64,.6)
        rect('#1e5a3a',-W,-2.8,64,2.8);for(let x=-W;x<W;x+=8)rect('#f4f4ee55',x+1,-2,5,.7)
        for(const x of [-20,20]){rect('#2a3a3a',x-.15,6.4,.3,8);rect('#f4f4ee',x-1.4,14,2.8,1)}
      }else if(look==='skate'){
        rect(fade(-2,24,'#ffb07a','#e86a8a','#6a3a8a','#2a1f5a'),-W,-16,64,40)
        circle('#ffd8a066',6,3,5)
        for(let i=0;i<3;i++){let r=[-W,-2];for(let x=-W;x<=W;x+=2.2)r.push(x,1+i*1.5+((x*13+i*7)%7+7)%7*.6);poly(['#4a2a5a','#3a2050','#2a1840'][i],...r,W,-2)}
        rect('#5a5a66',-W,-6,64,6.4);for(let i=0;i<26;i++){const x=rng()*62-W,y=-5+rng()*4,c=['#f25a2a','#2fd8c8','#f2c230','#d84ab8','#7af04a'][i%5];poly(c+'cc',x,y,x+1.5+rng()*2,y+rng()*1.6,x+2.5+rng()*2,y-.4,x+1,y-1.2)}
        for(let x=-W;x<W;x+=.8)line('#2a2a3266',.05,x,.4,x+.8,1.2,x+1.6,.4)
      }else if(look==='glace'){
        rect(fade(4,24,'#1a2e5a','#0e1a36','#0a1226'),-W,-16,64,40)
        tiers(looks.glace.crowd,-1,4.4,'#14203a');rect('#2f5fd8',-W,4.4,64,.2);tiers(looks.glace.crowd,4.6,8.4,'#101a30')
        for(const [x,c] of [[-21,'#d82f3a'],[-7,'#2f5fd8'],[7,'#d82f3a'],[21,'#2f5fd8']]){rect(c,x-1.3,9.6,2.6,4);rect('#f4f4f4',x-1.3,11.2,2.6,.3)}
        rect('#cfe8f866',-W,-2.4,64,1.6)
      }else if(look==='octogone'){
        rect(fade(-2,22,'#16101e','#0a0a10','#050508'),-W,-16,64,40)
        tiers(looks.octogone.crowd,-2.4,7,'#0e0c14')
        for(const x of [-14,0,14]){g.save();g.globalAlpha=.14;poly('#fff4e0',x-.4,17,x+.4,17,x+4,-2,x-4,-2);g.restore()}
        for(const [x,c] of [[-22,'#d82f3a'],[22,'#d82f3a']]){rect(c,x-2,8,4,6);rect('#0a0a10',x-1.4,10,2.8,.4)}
        rect('#050508',-W,14,64,8)
      }else if(look==='tatami'){
        rect(fade(-6,20,'#a87a4a','#7a5432','#4a321e'),-W,-16,64,40)
        for(let x=-W;x<W;x+=1.1)rect(Math.floor((x+W)/1.1)%2?'#8a6440':'#94704a',x,-6,1.1,16)
        rect('#3a2414',-W,9.6,64,1.2);rect('#3a2414',-W,-3,64,.8)
        for(const x of [-18,-6,6,18]){rect('#c8b896',x-.8,2,1.6,5);rect('#5a3a22',x-1,7,2,.25);for(let k=0;k<3;k++)line('#3a2a1a',.16,x-.2+rng()*.4,6.2-k*1.3,x+rng()*.3-.15,5.6-k*1.3)}
        for(const x of [-12,0,12]){circle('#d8402fcc',x,12,1);rect('#2a1a10',x-.1,13,.2,2)}
      }else if(look==='roda'){
        rect(fade(-2,22,'#2a3a6a','#16224a','#0a1228'),-W,-16,64,40);stars(50)
        for(let i=0;i<8;i++){const x=-W+i*8,h=6+rng()*4,c=['#e8c890','#d8907a','#8ab8c8','#e8e0a8'][i%4];rect(c+'88',x,-3,7.6,h);for(let y=-1;y<h-3;y+=2.2)for(let k=0;k<3;k++)rect(rng()<.5?'#ffd88a88':'#1a223a99',x+1+k*2.3,y,1.2,1.5)}
        line('#3a2a22',.06,-W,10,-16,8.6,0,9.6,16,8.6,W,10);for(let x=-W;x<W;x+=1.6)circle('#ffe8a0',x,9.4+Math.sin(x*.4)*.5,.18)
        for(const x of [-26,24]){rect('#2a1e1a',x-.3,-3,.6,7);circle('#1e3a2a',x,5,3.2)}
      }else if(look==='piscine'){
        rect(fade(-2,22,'#9ab8cc','#7a9cb4','#5a7c98'),-W,-16,64,40)
        for(let x=-W;x<W;x+=5.4){rect('#b8d0de',x+.4,2,4.6,9);line('#8ab0c8',.1,x+.4,6.5,x+5,6.5);line('#8ab0c8',.1,x+2.7,2,x+2.7,11)}
        for(let x=-W;x<W;x+=1.2)poly(['#f25a2a','#2f6fd8','#f2c230','#2fa84a'][Math.floor((x+W)/1.2)%4],x,13,x+1.2,13,x+.6,12)
        line('#4a6a80',.05,-W,13,W,13)
        tiers(looks.piscine.crowd,-2.6,1.6,'#5a7a90')
      }else if(look==='parkour'){
        rect(fade(-4,24,'#ffb070','#f08070','#a04a7a','#3a2a5a','#1a1a3a'),-W,-16,64,40)
        circle('#ffe0a0aa',-4,2,3.4)
        for(let i=0;i<3;i++)for(let x=-W;x<W;){const w=2+rng()*4,h=4+rng()*10-i*2.6,c=['#4a2a5a','#3a2250','#24183a'][i];rect(c,x,-6,w,h+6);for(let y=-5;y<h-1;y+=1.4)for(let k=.4;k<w-.4;k+=1)if(rng()<.3)rect('#ffd88a'+(i===2?'aa':'55'),x+k,y,.4,.6);x+=w+.3}
        for(const x of [-18,10]){rect('#1a1430',x-1,8,2,2.4);poly('#1a1430',x-1.2,10.4,x+1.2,10.4,x,11.6);rect('#1a1430',x-.6,6,.2,2);rect('#1a1430',x+.4,6,.2,2)}
      }else if(look==='trampo'){
        rect(fade(-2,22,'#c8a882','#b0906c','#8a6c50'),-W,-16,64,40)
        for(let x=-W;x<W;x+=3.2)rect(['#f25a2a','#2f6fd8','#f2c230','#2fa84a'][Math.floor((x+W)/3.2)%4]+'cc',x,-4,3.2,3.4)
        rect('#c8b090',-W,-.6,64,.4);for(let i=0;i<40;i++)circle(['#f25a2a','#2f6fd8','#f2c230'][i%3],-30+rng()*20,2+rng()*9,.25)
        rect('#8a6a4a',-W,13,64,.5);for(let x=-28;x<28;x+=7)rect('#fff8e8',x,13.5,3,4)
        tiers(looks.trampo.crowd,-2.4,-.6,'#a89070')
      }else{
        rect(fade(-2,22,'#14101e','#0a0a14','#05050a'),-W,-16,64,40)
        tiers(looks.ring.crowd,-2.4,6.4,'#100e18')
        // Cônes de projecteurs sur la foule, bannières rouges et bleues.
        for(const [x,c] of [[-18,'#d82f3a'],[-6,'#2f5fd8'],[6,'#d82f3a'],[18,'#2f5fd8']]){poly(c,x-1.4,13,x+1.4,13,x+1.4,8.2,x,7.4,x-1.4,8.2);rect('#f2f2f2',x-1,10.4,2,.14)}
        for(const x of [-12,0,12]){g.save();g.globalAlpha=.16;poly('#fffbe8',x-.4,16,x+.4,16,x+3.5,-2,x-3.5,-2);g.restore()}
        rect('#05050a',-W,14,64,8)
      }
      // Sous le terrain, il n'y a que le vide : les sols peints au loin se fondent dans la brume, sinon on croit pouvoir s'y poser.
      if(look!=='finale')rect(fade(-1.4,-4.2,haze+'00',haze+'e8',haze),-W,-16,64,14.6)
    })
  }

  // Public instancié : une boîte par spectateur, qui bondit aux grands moments et lance des flashs.
  function crowd(root,cols,rows,dark,size=[.24,.36,.2]){
    const n=rows.reduce((s,r)=>s+r.count,0),geo=new T.BoxGeometry(...size)
    const mesh=new T.InstancedMesh(geo,new T.MeshBasicMaterial({toneMapped:false}),n),base=[],m=new T.Matrix4(),c=new T.Color()
    let k=0,seed=91;const rng=()=>(seed=Math.imul(1664525,seed)+1013904223|0,(seed>>>0)/4294967296)
    for(const r of rows)for(let i=0;i<r.count;i++){
      const x=r.x0+(r.x1-r.x0)*rng(),y=r.y+Math.floor(rng()*r.levels)*.5,z=(r.z0??r.z)+((r.z1??r.z)-(r.z0??r.z))*rng()-(y-r.y)*1.1
      base.push([x,y,z,rng()*6.3]);c.set(cols[Math.floor(rng()*cols.length)]).lerp(dark,.62+rng()*.12)
      mesh.setColorAt(k,c);m.makeTranslation(x,y,z);mesh.setMatrixAt(k++,m)
    }
    mesh.name='Public';root.add(mesh)
    const colors=Float32Array.from(mesh.instanceColor.array)
    let excite=0
    return {cheer(v){excite=Math.max(excite,v)},update(t){
      excite*=.985
      for(let i=0;i<n;i++){const [x,y,z,p]=base[i];m.makeTranslation(x,y+Math.max(0,Math.sin(t*(6+excite*6)+p))*(.04+.32*excite),z);mesh.setMatrixAt(i,m)}
      mesh.instanceMatrix.needsUpdate=true
      // Flashs d'appareils photo : quelques spectateurs blanchissent un instant, plus souvent dans la liesse.
      const arr=mesh.instanceColor.array;arr.set(colors)
      const flashes=Math.floor(2+excite*24)
      for(let i=0;i<flashes;i++){const j=Math.floor((Math.sin(t*13.7+i*91.3)*.5+.5)*n)%n;if(Math.sin(t*41+i*7)>.6)arr.fill(1.2,j*3,j*3+3)}
      mesh.instanceColor.needsUpdate=true
    }}
  }

  // Écran géant : score de la partie (points ou vies) et chrono, redessiné quand il change.
  function screen(root,x,y,z,w,accent){
    const can=document.createElement('canvas');can.width=160;can.height=64
    const ctx=can.getContext('2d'),tex=new T.CanvasTexture(can);tex.colorSpace=T.SRGBColorSpace;tex.minFilter=tex.magFilter=T.NearestFilter
    const plane=new T.Mesh(new T.PlaneGeometry(w,w*.4),new T.MeshBasicMaterial({map:tex,toneMapped:false}))
    plane.position.set(x,y,z);plane.name='Écran géant';root.add(plane)
    const frame=mesher();frame.block('#14141c',x,y+w*.22,z-.05,w+.5,w*.44+.5,.4);root.add(frame.mesh('Cadre écran'))
    let last=''
    return {update(g,flash){
      const pts=g?.rules?.win===1,left=g?(pts?g.points[0]:g.ps[0].lives):0,right=g?(pts?g.points[1]:g.ps[1].lives):0
      const time=g&&g.limit?Math.max(0,Math.ceil(g.time/60)):-1,key=[left,right,time,flash>0?Math.floor(flash/8)%2:2].join()
      if(key===last)return;last=key
      ctx.fillStyle='#0a0a12';ctx.fillRect(0,0,160,64)
      ctx.font='bold 30px monospace';ctx.textAlign='center';ctx.textBaseline='middle'
      if(flash>0&&Math.floor(flash/8)%2){ctx.fillStyle=accent;ctx.fillRect(0,0,160,64);ctx.fillStyle='#0a0a12';ctx.fillText(flash.label,80,33);tex.needsUpdate=true;return}
      ctx.fillStyle='#fa5530';ctx.fillText(left,40,30);ctx.fillStyle='#51cbd7';ctx.fillText(right,120,30)
      ctx.fillStyle='#f2f2f2';ctx.fillText(pts?'-':'♥',80,30)
      ctx.font='bold 14px monospace';ctx.fillStyle=accent
      ctx.fillText(time<0?'∞':Math.floor(time/60)+':'+String(time%60).padStart(2,'0'),80,54)
      tex.needsUpdate=true
    }}
  }

  // Sol peint vu de dessus : largeur w, profondeur 5, comme les deux arènes d'origine.
  function floorPaint(look,w,map){
    return paintSheet(Math.round(w*12),64,w,5,0,0,({g,rng,rect,line,circle,poly})=>{
      const h=w/2
      if(look==='finale'){
        rect('#2a2458',-h,-2.5,w,5);for(let x=-h;x<h;x+=1.2)rect(Math.floor((x+h)/1.2)%2?'#322a68':'#2a2458',x,-2.5,1.2,5)
        line('#7af0ff',.07,-h+.3,2.2,h-.3,2.2,h-.3,-2.2,-h+.3,-2.2,-h+.3,2.2);circle('#7af0ff22',0,0,1.6);line('#7af0ff88',.05,0,-2.5,0,2.5)
      }else if(look==='stade'){
        for(let x=-h;x<h;x+=1.5)rect(Math.floor((x+h)/1.5)%2?'#3f8a3a':'#4a9a42',x,-2.5,1.5,5)
        const wl='#f2f6ee';const gx=map.goals.mouth;line(wl,.09,-gx,-2.2,gx,-2.2,gx,2.2,-gx,2.2,-gx,-2.2);line(wl,.09,0,-2.2,0,2.2)
        g.beginPath();g.arc(0,0,1.8,0,2*PI);g.lineWidth=.09;g.strokeStyle=wl;g.stroke();circle(wl,0,0,.12)
        for(const s of [-1,1]){line(wl,.09,s*gx,-1.7,s*(gx-3.4),-1.7,s*(gx-3.4),1.7,s*gx,1.7);circle(wl,s*(gx-2.3),0,.1)}
        for(let i=0;i<3000;i++)rect('#2a6a2a55',rng()*w-h,rng()*5-2.5,.03,.08)
      }else if(look==='salle'){
        for(let x=-h;x<h;x+=.5)for(let y=-2.5;y<2.5;y+=1.25)rect(rng()<.5?'#d8a060':'#e0aa6a',x,y+(Math.floor(x*2)%2)*.6,.48,1.24)
        for(const s of [-1,1]){rect('#e0682acc',s*h,-1.4,-s*3.2,2.8);g.beginPath();g.arc(s*(h-.6),0,5.6,s>0?PI*.5:-PI*.5,s>0?PI*1.5:PI*.5);g.lineWidth=.08;g.strokeStyle='#f4f0e4';g.stroke()}
        g.beginPath();g.arc(0,0,1.7,0,2*PI);g.lineWidth=.08;g.strokeStyle='#f4f0e4';g.stroke();circle('#7a3fc0',0,0,.9)
        line('#f4f0e4',.08,0,-2.5,0,2.5);line('#f4f0e4',.1,-h+.2,-2.3,h-.2,-2.3,h-.2,2.3,-h+.2,2.3,-h+.2,-2.3)
      }else if(look==='chantier'){
        rect('#8a8680',-h,-2.5,w,5);for(let x=-h;x<h;x+=3)for(let y=-2.5;y<2.5;y+=2.5){rect(rng()<.5?'#928e86':'#848078',x+.03,y+.03,2.94,2.44)}
        for(let i=0;i<40;i++){let x=rng()*w-h,y=rng()*5-2.5;const p=[x,y];for(let k=0;k<4;k++)p.push(x+=rng()*.8-.4,y+=rng()*.6-.3);line('#5a564e',.03,...p)}
        for(let x=-h;x<h;x+=.8)rect(Math.floor((x+h)/.8)%2?'#f2b630':'#2a2420',x,2.1,.8,.3)
      }else if(look==='plage'){
        rect('#e8cc8a',-h,-2.5,w,5);for(let i=0;i<2500;i++)rect(rng()<.5?'#d8b876':'#f4dca0',rng()*w-h,rng()*5-2.5,.05,.05)
        const q=map.match?.half||9;line('#2f6fd8',.14,-q,-2.1,q,-2.1,q,2.1,-q,2.1,-q,-2.1);line('#2f6fd8',.12,0,-2.1,0,2.1)
      }else if(look==='tennis'){
        const q=map.match?.half||11,v=q*6/11;rect('#3a7a4a',-h,-2.5,w,5);rect('#2a5a9a',-q,-2.2,2*q,4.4)
        const wl='#f4f4ee';line(wl,.08,-q,-2.2,q,-2.2,q,2.2,-q,2.2,-q,-2.2);line(wl,.08,-q,-1.6,q,-1.6);line(wl,.08,-q,1.6,q,1.6)
        line(wl,.08,-v,-1.6,-v,1.6);line(wl,.08,v,-1.6,v,1.6);line(wl,.08,-v,0,v,0)
      }else if(look==='skate'){
        rect('#9a9aa0',-h,-2.5,w,5);for(let x=-h;x<h;x+=2.5)line('#7a7a82',.04,x,-2.5,x,2.5)
        for(let i=0;i<30;i++){let x=rng()*w-h,y=rng()*5-2.5;const p=[x,y];for(let k=0;k<3;k++)p.push(x+=rng()*.8-.4,y+=rng()*.6-.3);line('#6a6a72',.03,...p)}
        circle('#f25a2a55',-3,.4,1.2);circle('#2fd8c855',2.6,-.6,.9)
      }else if(look==='glace'){
        rect('#e8f2f8',-h,-2.5,w,5);for(let i=0;i<300;i++)rect('#c8dce8',rng()*w-h,rng()*5-2.5,.6,.03)
        rect('#d82f3a',-.12,-2.5,.24,5);for(const s of [-1,1]){rect('#2f5fd8',s*5-.15,-2.5,.3,5);rect('#d82f3a',s*9.6-.05,-2.5,.1,5)}
        g.beginPath();g.arc(0,0,1.6,0,2*PI);g.lineWidth=.08;g.strokeStyle='#2f5fd8';g.stroke()
      }else if(look==='octogone'){
        rect('#d8d4cc',-h,-2.5,w,5);g.beginPath();for(let k=0;k<=8;k++){const a=k/8*2*PI+PI/8;g.lineTo(Math.cos(a)*2.4,Math.sin(a)*2.2)}g.fillStyle='#b8302a';g.fill()
        circle('#d8d4cc',0,0,1.3);rect('#14141c',-.8,-.25,1.6,.5);for(let i=0;i<600;i++)rect('#00000014',rng()*w-h,rng()*5-2.5,.08,.08)
      }else if(look==='tatami'){
        for(let x=-h;x<h;x+=2)for(let y=-2.5;y<2.5;y+=1){const red=Math.abs(x+1)>8;rect(red?'#b8402a':'#b8b070',x+.03,y+.03,1.94,.94);for(let k=0;k<8;k++)rect(red?'#a8382488':'#a8a06088',x+.1,y+.1+k*.1,1.8,.03)}
      }else if(look==='roda'){
        rect('#7a6a5a',-h,-2.5,w,5);for(let x=-h;x<h;x+=.5)for(let y=-2.5;y<2.5;y+=.45)rect(['#857464','#6e5f50','#7f6e5e'][Math.floor(rng()*3)],x+.03+(Math.floor(y*2.2)%2)*.25,y+.03,.44,.39)
        g.beginPath();g.arc(0,0,2.3,0,2*PI);g.lineWidth=.1;g.strokeStyle='#f2c23088';g.stroke()
      }else if(look==='piscine'){
        rect('#eef2f6',-h,-2.5,w,5);for(let x=-h;x<h;x+=.5)line('#c8d4de',.02,x,-2.5,x,2.5);for(let y=-2.5;y<2.5;y+=.5)line('#c8d4de',.02,-h,y,h,y)
        rect('#2f6fd8',-h,-2.5,w,.3);rect('#2f6fd8',-h,2.2,w,.3)
      }else if(look==='parkour'){
        rect('#5a5a62',-h,-2.5,w,5);for(let i=0;i<2000;i++)rect(rng()<.5?'#4a4a52':'#6a6a72',rng()*w-h,rng()*5-2.5,.06,.06)
        rect('#3a3a44',-4,-1.8,1.6,1.2);rect('#3a3a44',2.4,.4,2,1.4);line('#f2c230',.08,-h,2.3,h,2.3)
      }else if(look==='trampo'){
        rect('#1f4fb8',-h,-2.5,w,5);rect('#1a1a22',-h+.5,-2,w-1,4);for(let x=-h+.5;x<h-.5;x+=.3)line('#26262e',.02,x,-2,x,2)
        line('#d82f3a',.12,-1,0,1,0);line('#d82f3a',.12,0,-1,0,1)
      }else{
        rect('#2a2a3a',-h,-2.5,w,5);rect('#1f4fb8',-10,-2.2,20,4.4);rect('#d82f3a',-10,-2.2,1.2,4.4);rect('#2f5fd8',8.8,-2.2,1.2,4.4)
        circle('#f2f2f2',0,0,1.3);circle('#1f4fb8',0,0,1.1);poly('#f2c230',-.5,-.5,.5,-.5,.7,.5,-.7,.5)
        for(let i=0;i<2000;i++)rect('#00000022',rng()*20-10,rng()*4.4-2.2,.04,.04)
      }
    })
  }

  // Public peint sur la toile : ses appareils photo crépitent, plus fort aux grands moments.
  function flashs(pano){
    const eclair=new T.CircleGeometry(.2,8),at=eclair.attributes.position;for(let i=2;i<=8;i+=2)at.setXY(i,at.getX(i)*.28,at.getY(i)*.28) // une étoile à quatre branches
    const n=26,mesh=new T.InstancedMesh(eclair,new T.MeshBasicMaterial({color:'#fffbe8',toneMapped:false}),n),m=new T.Matrix4();mesh.position.z=.1;pano.add(mesh);let excite=0
    return {cheer(v){excite=Math.max(excite,v)},update(t){
      excite*=.985
      for(let i=0;i<n;i++){const u=t*(1.6+excite*2)+i*.37,k=Math.floor(u),r=q=>{const v=Math.sin(k*12.9+i*78.2+q)*43758.5;return v-Math.floor(v)},on=r(0)<.08+.8*excite&&u-k<.16,s=on?.6+r(1)*.8:0;m.makeScale(s,s,s).setPosition(r(2)*30-15,1+r(3)*4.5,0);mesh.setMatrixAt(i,m)}
      mesh.instanceMatrix.needsUpdate=true
    }}
  }

  window.arenaKit={mesher,lines}
  window.makeArena = function(id,map){
    // Description neuve : le moteur ajoute ses propres plateformes (toits de but, bouées) à celle du duel en cours.
    map=makeMap(id,map.size,!!map.match)
    const look=map.look,L=looks[look],root=new T.Group(),M=mesher(),edge=map.edge,env=arenaParts({...map,shelves:[...map.shelves]})
    root.name=map.name
    // La toile peinte (assets/) ; sans elle, le panorama et le public dessinés par le code.
    const peint=art.a('fond-'+look),pano=peint?art.toile('fond-'+look,27,{sol:.03,y:look==='finale'?-4.5:-.9,haut:{finale:'ciel-nuit',stade:'ciel-nuit',chantier:'ciel-orage',roda:'ciel-nuit',plage:'ciel-soleil',tennis:'ciel-soleil',skate:'ciel-couchant',parkour:'ciel-couchant'}[look]||'charpente'}):new T.Mesh(new T.PlaneGeometry(64,40),new T.MeshBasicMaterial({map:panorama(look),toneMapped:false}))
    if(!peint)pano.position.set(0,4-16*Math.tan(PI/20),-16);root.add(pano)
    function mural(tex,w,d,z){const p=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:tex,toneMapped:false}));p.rotation.x=-PI/2;p.position.set(0,0,z);root.add(p);return p}
    const tex=floorPaint(look,2*edge,map);tex.anisotropy=4
    const parts={},crowdRows=[]
    let ring=null,walls=null,goals=null,hoops=null,debris=null,spots=null
    if(look==='finale'){
      mural(tex,2*edge,5,-1.05)
      // Plateforme flottante : bord lumineux, dessous en pointe facettée.
      M.block('#1a163e',0,0,1.45,2*edge,.9,5,'#2a2458','#14112e');M.block('#7af0ff',0,-.12,1.46,2*edge-.2,.08,.02)
      for(const s of [-1,1])M.block('#7af0ff',s*(edge-.06),0,1.47,.12,.9,.02)
      const tip=[0,-5.6,-1.05]
      for(const [a,b] of [[[-edge,-.9,1.45],[edge,-.9,1.45]],[[edge,-.9,1.45],[edge,-.9,-3.55]],[[edge,-.9,-3.55],[-edge,-.9,-3.55]],[[-edge,-.9,-3.55],[-edge,-.9,1.45]]])
        M.face('#14112e',a,b,tip,tip)
      M.face('#221c4e',[-edge*.55,-.9,1.45],[edge*.55,-.9,1.45],[edge*.2,-3.2,.2],[-edge*.2,-3.2,.2])
      // Éclats flottants loin derrière le plan de jeu.
      const shards=[];for(const [x,y,z,s] of [[-14,6,-7,.9],[-9,9.5,-9,.6],[12,7,-8,.8],[17,11,-10,.5],[4,13,-11,.7]]){
        const o=new T.Mesh(new T.OctahedronGeometry(s,0),new T.MeshBasicMaterial({color:'#3a2f7a',toneMapped:false}));o.position.set(x,y,z);root.add(o);shards.push(o)
        const e=new T.Mesh(new T.OctahedronGeometry(s*.35,0),new T.MeshBasicMaterial({color:'#7af0ff',toneMapped:false}));o.add(e)
      }
      parts.shards=shards
    }else{
      mural(tex,2*edge,5,-1.05)
      const front={stade:'#2a5a26',salle:'#3a1d52',chantier:'#5a5650',ring:'#14141c',plage:'#c8a868',tennis:'#2a4a3a',skate:'#6a6a70',glace:'#c8d8e4',octogone:'#1a1a22',tatami:'#5a3a22',roda:'#4a3a2e',piscine:'#c8d4de',parkour:'#3a3446',trampo:'#1f4fb8'}[look]
      const top={stade:'#3f8a3a',salle:'#d8a060',chantier:'#8a8680',ring:'#2a2a3a',plage:'#e8cc8a',tennis:'#3a7a4a',skate:'#9a9aa0',glace:'#e8f2f8',octogone:'#d8d4cc',tatami:'#b8b070',roda:'#7a6a5a',piscine:'#eef2f6',parkour:'#5a5a62',trampo:'#1a1a22'}[look]
      if(look==='ring'){
        // Ring surélevé : tablier jusqu'au sol extérieur, tapis bleu dans les cordes.
        const [reach,low]=map.apron
        M.block('#1a1a24',0,0,2.2,2*edge,-low,4.4,top,'#101018');M.block('#d82f3a',0,-.1,2.21,2*edge,.12,.02);M.block('#f2f2f2',0,-.24,2.21,2*edge,.05,.02)
        for(let x=-edge+1;x<edge;x+=2.2)M.block('#24243a',x,-.6,2.22,1.6,1.6,.02)
        M.block('#0c0c14',0,low,6,2*reach,4,14,'#1a1a26','#0c0c14')
        for(const s of [-1,1]){M.block('#f2c230',s*(reach-.1),low+.02,6.01,.2,.04,14);M.block('#2a2a3a',s*(reach+1),low+.9,-5,2,7,2)}
        crowdRows.push({x0:-24,x1:24,y:low+.4,z:-6.5,levels:6,count:260},{x0:-24,x1:-reach-.6,y:low+.3,z:4.8,levels:1,count:14},{x0:reach+.6,x1:24,y:low+.3,z:4.8,levels:1,count:14})
      }else{
        M.block(front,0,0,1.45,2*edge,1.2,5,top,front)
        // Immeuble sous le toit principal, fenêtres éclairées au hasard.
        if(look==='parkour')building(0,2*edge,-1.2)
        // Le reste du bloc est plein lui aussi : une teinte sombre du terrain, pas un vide noir.
        else{const deep='#'+new T.Color(front).multiplyScalar(.3).getHexString();M.block(deep,0,-1.2,1.44,2*edge,60,4.98,deep,deep)}
        if(['stade','salle','tennis','glace'].includes(look)||map.match?.half){
          // Panneaux publicitaires : les marques de Hikari Town (art.js).
          if(art.a('planche')){const t=art.bandeau();t.repeat.x=(2*edge+6)/17;const board=new T.Mesh(new T.PlaneGeometry(2*edge+6,.8),new T.MeshBasicMaterial({map:t,color:'#b8b8b8',toneMapped:false}));board.position.set(0,.4,-3.8);root.add(board);parts.ads=t}
          crowdRows.push({x0:-edge-10,x1:edge+10,y:.9,z:-7.5,levels:8,count:look==='plage'?420:300})
          // La plage n'a pas de tribunes en fond : gradins de bois pour le match.
          if(look==='plage'&&!peint)for(let l=0;l<8;l++)M.block(l%2?'#8a5f3a':'#7a5230',0,.72+.5*l,-7.2-.55*l,2*edge+22,l?.5:3,.6,'#a87848')
        }
        if(look==='octogone')crowdRows.push({x0:-edge-12,x1:edge+12,y:-.6,z:-6,levels:7,count:280})
        if(look==='plage'&&!map.match)crowdRows.push({x0:-edge-8,x1:edge+8,y:-.4,z:-6.5,levels:2,count:60})
        if(look==='piscine')crowdRows.push({x0:-24,x1:24,y:1.2,z:-8,levels:5,count:160})
        if(look==='trampo')crowdRows.push({x0:-edge-8,x1:edge+8,y:.4,z:-6,levels:3,count:110})
      }
    }
    function building(x,w,top){
      M.block('#2a2436',x,top,1.3,w,30,4.6,'#2a2436','#1e1a2a')
      for(let y=top-.8;y>top-18;y-=1.6)for(let k=-w/2+.6;k<w/2-.6;k+=1.4)M.block(((x*7+y*13+k*5)%5+5)%5<1.4?'#ffd88a':'#14101e',x+k+.4,y,1.31,.6,.8,.02)
    }
    // Plateformes : toits voisins, plongeoirs, trampolines, ou planche simple.
    for(const [l,r,h,solid,spring] of map.shelves){
      const x=(l+r)/2,w=r-l
      if(look==='ring')continue
      if(solid){M.block('#5a5a62',x,h,1.45,w,.3,5);building(x,w,h-.3)}
      else if(look==='piscine'){M.block('#f4f4f4',x,h,.7,w,.12,1.4,'#2f6fd8');M.block('#c8c8c8',x-Math.sign(x)*(w/2-.3),h-.12,.4,.3,h-.12,.4)}
      else if(spring){M.block('#1f4fb8',x,h,1.5,w,.22,3.4,'#1a1a22');for(const k of [l+.3,r-.3])M.block('#2a2a34',k,h-.22,1.2,.14,h-.22,.14);for(const k of [l+.3,r-.3])M.block('#2a2a34',k,h-.22,-1.6,.14,h-.22,.14)}
      else{M.block(look==='tatami'?'#6a4426':'#7a7a84',x,h,1.2,w,.34,2.6,look==='tatami'?'#8a5a32':'#9a9aa4');for(const k of [l+.4,r-.4])M.block(look==='tatami'?'#4a2e18':'#5a5a62',k,h-.34,.2,.3,h-.34,.3)}
    }
    // Planches cassables : bois et bande de danger, plus sombres à chaque choc, absentes une fois brisées.
    const planks=env.planks.map(k=>{
      const [l,r,h]=k.s,x=(l+r)/2,m=mesher();m.block('#a8743e',x,h,1.2,r-l,.3,2.6,'#c8935a')
      for(let i=0;i<Math.round((r-l)/.6);i++)m.block(i%2?'#f2b630':'#2a2420',l+.3+i*.6,h-.04,1.21,.58,.12,.02)
      const o=m.mesh('Planche cassable');root.add(o);return {k,o}
    })
    // Filet central (volley, tennis) : poteaux, mailles et bande blanche.
    if(map.net){
      const H=map.net.height,net=lines(60,'#f4f4ee',.55);root.add(net.m)
      for(const z of [2.1,-2.1])M.block('#d8d8d4',0,H+.3,z+.06,.12,H+.3,.12)
      for(let y=.15;y<=H;y+=.25)net.seg(0,y,-2.1,0,y,2.1)
      for(let z=-2.1;z<=2.1;z+=.3)net.seg(0,.05,z,0,H,z)
      net.done();M.block('#f8f8f4',0,H+.06,2.1,.1,.14,4.2)
    }
    // Match : filet plus épais (il se voit par la tranche), poteaux rembourrés, chaise d'arbitre, et la salle : murs et plafond se tiennent là où la balle rebondit.
    let court=null
    if(map.match?.half){
      const H=map.match.net,net=lines(180,'#f4f4ee',.8),pad=look==='tennis'?'#2a4a3a':'#2f6fd8';root.add(net.m);halle(map.match.roof,look==='tennis')
      for(const z of [2.1,-2.1]){M.block(pad,0,H+.12,z+.12,.24,H+.12,.24,'#f8f8f4');M.block('#d8402f',0,.35,z+.13,.34,.35,.3)}
      for(const s of [-1,1]){
        // Bancs des équipes, derrière les lignes.
        M.block(s<0?'#fa5530':'#51cbd7',s*(map.match.half*.62),.55,-3,3.4,.16,.5);for(const k of [-1.4,1.4])M.block('#3a3a48',s*map.match.half*.62+k,.4,-3.1,.14,.4,.3)
      }
      M.block('#e8e4d8',-.05,H+1.5,-3,1,.16,.8);M.block('#e8e4d8',-.05,H+2.5,-3.6,1,1,.14);for(const k of [-.45,.35])M.block('#b8b4a8',k,H+1.4,-3.05,.12,H+1.4,.12);for(let y=.5;y<H+1;y+=.6)M.block('#b8b4a8',-.05,y,-3.04,.8,.08,.06)
      M.block('#2a2a3a',-.05,H+2.3,-3.1,.55,.8,.4);M.block('#e0b088',-.05,H+2.75,-3.1,.36,.4,.34)
      court={H,net}
    }
    // La halle, bâtie autour du court. Plage : mâts rouge et blanc du phare et toit de toile solaire tendue. Tennis : serre de fonte verte,
    // colliers de laiton, comme le pavillon. La face intérieure des murs est à x = ±edge, celle du plafond à y = R.
    function halle(R,serre){
      const steel=serre?'#2f6a4c':'#f6f1e2',dark=serre?'#1f4a36':'#c9c2ae',mark=serre?'#d9b45c':'#e0483a',z0=1.5,z1=-3.7,depth=z0-z1
      const glass=mesher(),pane='#dff4ff',shine='#ffffff'
      for(const s of [-1,1]){
        const x=s*(edge+.21)
        for(const z of [z0,z1+.42]){
          M.block(steel,x,R+.55,z,.42,R+.55,.42,steel,dark)
          for(let y=serre?2.4:1.9;y<R;y+=serre?2.7:1.9)M.block(mark,x,y,z+.02,serre?.52:.44,serre?.16:.95,serre?.5:.46)
        }
        // Bas du mur : le tapis de rebond. Plus haut, les lisses tiennent le vitrage.
        M.block(serre?'#3f8a5e':'#2f8fc8',s*(edge+.11),1.5,1.08,.22,1.5,depth-.84,'#f8f8f4',serre?'#347650':'#277bb0')
        for(let y=1.5+(R-1.5)/3;y<R-.5;y+=(R-1.5)/3)M.block(steel,s*(edge+.14),y,1.08,.2,.14,depth-.84,steel,dark)
        const g=s*(edge+.03),q=(a,b,c,d,col)=>glass.face(col,[g,a,c],[g,b,c],[g,b,d],[g,a,d])
        q(1.5,R,1.08,z1+.42,pane)
        glass.face(shine,[g-s*.01,2.6,.6],[g-s*.01,5.2,.6],[g-s*.01,6.4,-.5],[g-s*.01,3.8,-.5])
      }
      // Fermes du toit : deux membrures et leurs diagonales, devant et derrière, puis les pannes qui les relient.
      const wide=2*edge+.84,n=serre?12:10,step=2*edge/n
      for(const z of [z0,z1+.42]){
        M.block(steel,0,R+.22,z,wide,.22,.3,steel,dark);M.block(steel,0,R+1.02,z,wide,.16,.24,steel,dark)
        for(let i=0;i<n;i++){const a=-edge+i*step,b=a+step,up=i%2,y=k=>k?R+.9:R+.2,w=.09
          M.face(dark,[a-w,y(up),z-.02],[a+w,y(up),z-.02],[b+w,y(1-up),z-.02],[b-w,y(1-up),z-.02])}
      }
      for(let i=0;i<=n;i+=2){const x=-edge+i*step;M.block(steel,x,R+.2,z0-.3,.16,.18,depth-.5,steel,dark)
        // Une lampe sous une panne sur deux, au fond : elle éclaire le court sans barrer la balle.
        if(i%4===2)M.block('#fff3c0',x,R+.03,-2.2,1.3,.1,.5,'#fff3c0')}
      // Le toit lui-même : verrière au tennis, toile solaire à larges bandes sur la plage.
      for(let i=0;i<n;i++){const a=-edge+i*step,b=a+step;glass.face(serre?(i%2?pane:'#c4e8dc'):(i%2?'#fff6dc':'#8fdcf0'),[a,R+.04,z0-.3],[b,R+.04,z0-.3],[b,R+.04,z1+.4],[a,R+.04,z1+.4])}
      // Deux montants légers au fond portent le milieu de la portée.
      for(const s of [-1,1])M.block(steel,s*edge*.5,R+.2,z1+.3,.16,R+.2,.16,steel,dark)
      const vitre=glass.mesh('Verrière',{transparent:true,opacity:serre?.24:.5,depthWrite:false});vitre.renderOrder=1;root.add(vitre)
    }
    // Rampes en quart de lune : surface courbe, flanc, mur arrière et barre de coping.
    if(map.ramps)for(const s of [-1,1]){
      const {width:wd,height:H}=map.ramps,a=edge-wd,N=12;let px=a,py=0
      for(let i=1;i<=N;i++){const d=a+wd*i/N,y=H*(i/N)**2
        M.face(i%2?'#b8b8c4':'#aeaeba',[s*px,py,1.45],[s*d,y,1.45],[s*d,y,-3.55],[s*px,py,-3.55])
        M.face('#6a6a76',[s*px,py,1.45],[s*d,y,1.45],[s*d,-1.2,1.45],[s*px,-1.2,1.45]);px=d;py=y}
      M.block('#5a5a66',s*(edge+.15),H,1.45,.3,H+1.2,5);M.block('#f4f4f8',s*(edge-.04),H+.06,1.47,.12,.12,5.02)
    }
    // Bandes de patinoire : bois blanc, plinthe jaune, vitre.
    if(map.boards)for(const s of [-1,1]){
      M.block('#f4f4f4',s*(edge+.1),map.boards,1.45,.2,map.boards+.2,5);M.block('#f2c230',s*(edge+.1),.3,1.46,.21,.3,.02)
      const glass=new T.Mesh(new T.PlaneGeometry(5,2.4),new T.MeshBasicMaterial({color:'#cfe8ff',transparent:true,opacity:.14,side:T.DoubleSide,depthWrite:false,toneMapped:false}))
      glass.rotation.y=PI/2;glass.position.set(s*(edge+.1),map.boards+1.2,-1.05);root.add(glass)
    }
    // Cage de l'octogone : poteaux rembourrés, grillage (devant presque transparent).
    if(look==='octogone'){
      const H=map.walls.height,back=lines(260,'#4a4a56',.9),ghost=lines(60,'#4a4a56',.16);root.add(back.m,ghost.m)
      for(const s of [-1,1]){
        for(const z of [1.7,-1.7])M.block('#14141c',s*edge,H+.1,z+.12,.24,H+.1,.24)
        for(let y=0;y<=H;y+=.45)back.seg(s*edge,y,1.7,s*edge,y,-1.7)
        for(let z=-1.7;z<=1.7;z+=.45)back.seg(s*edge,0,z,s*edge,H,z)
      }
      for(let y=0;y<=H;y+=.45){back.seg(-edge,y,-1.7,edge,y,-1.7);ghost.seg(-edge,y,1.7,edge,y,1.7)}
      for(let x=-edge;x<=edge;x+=.45)back.seg(x,0,-1.7,x,H,-1.7)
      back.done();ghost.done();M.block('#14141c',0,H+.12,-1.58,2*edge,.2,.24)
    }
    // Roda : le cercle de joueurs et de musiciens, en vraies silhouettes.
    let roda=null
    if(look==='roda'){
      const rows=[{x0:edge+.25,x1:edge+.9,y:.85,z0:1.4,z1:-2.6,levels:1,count:9},{x0:-edge-.9,x1:-edge-.25,y:.85,z0:1.4,z1:-2.6,levels:1,count:9},{x0:-edge,x1:edge,y:.85,z0:-3,z1:-3.6,levels:1,count:16}]
      const bodies=crowd(root,L.crowd,rows.map(r=>({...r,y:.6})),new T.Color(L.sky[1]),[.5,1.2,.4]),heads=crowd(root,['#8a5a3a','#c8946a','#5a3a2a','#e0b088'],rows.map(r=>({...r,y:1.45})),new T.Color(L.sky[1]),[.34,.34,.34])
      if(art.zone('ronde-berimbau')){
        // La ronde peinte : musiciens au fond, le reste frappe dans les mains sur les côtés.
        root.remove(...root.children.filter(o=>o.name==='Public'))
        const N=['bras','berimbau','femme','chant','atabaque','pandeiro','ancien','enfant'],ronde=[...Array(12)].map((_,i)=>{const n=N[(i*3+(i>7))%8],m=art.decoupe('ronde-'+n,n==='enfant'?1.35:1.95+.12*(i%3),{miroir:i%2});m.position.set((i-5.5)*(2*edge/12.4),-.05,-3.1-.35*(i%2));m.material.color.setScalar(.8);root.add(m);return m});let vie=0
        roda={cheer(v){vie=Math.max(vie,v)},update(t){vie*=.985;ronde.forEach((m,i)=>{const u=t*(5+vie*4)+i*.9;m.position.y=-.05+Math.abs(Math.sin(u))*(.05+.3*vie);m.rotation.z=Math.sin(u)*.035})}}
      }else roda={cheer(v){bodies.cheer(v);heads.cheer(v)},update(t){bodies.update(t);heads.update(t)}}
      if(!art.zone('ronde-berimbau'))for(const x of [-2.4,0,2.4]){M.block('#5a3a22',x,2.6,-2.9,.06,2,.06);M.block('#c89a5a',x+.12,1.1,-2.9,.3,.3,.3)}
    }
    // Piscine : plan d'eau des deux côtés du bord, face avant plus sombre, bouées flottantes.
    if(map.water!=null){
      const w=map.water,mat=o=>new T.MeshBasicMaterial({color:o.c,transparent:true,opacity:o.a,depthWrite:false,side:T.DoubleSide,toneMapped:false})
      const top=new T.Mesh(new T.PlaneGeometry(120,6),mat({c:'#3aaee8',a:.55}));top.rotation.x=-PI/2;top.position.set(0,w,-1);root.add(top)
      const face=new T.Mesh(new T.PlaneGeometry(120,8),mat({c:'#1a6aa8',a:.5}));face.position.set(0,w-4,2);root.add(face)
      parts.water=top
      parts.floats=env.floats.map(f=>{const m=mesher();m.block('#f25a2a',0,0,1,f.s[1]-f.s[0],.4,2.6,'#f4f4f4','#d84a1a');const b=m.mesh('Plateforme flottante');b.position.x=(f.s[0]+f.s[1])/2;root.add(b);return b})
    }
    // Cages de but : poteaux, barre, toit et filet, ouverts vers le centre.
    if(env.goals.length){
      const pc=look==='glace'?'#d82f3a':'#f8f8f4'
      goals=env.goals.map(z=>{
        const s=z.s,x0=s*z.mouth,x1=s*(z.mouth+z.depth),H=z.height
        // Ouverture : le grand but occupe presque toute la profondeur du terrain (de z=1,35 à z=-3,45).
        const w=map.goals.wide,front=w?1.35:1.2,back=w?1.35-2*w:-1.2,b=w?.24:.14
        for(const zz of [front,back]){M.block(pc,x0,H+b/2,zz+b/2,b,H+b/2,b);M.block('#d8d8d4',x1,H,zz+.05,.1,H,.1)}
        M.block(pc,x0,H+b/2,front+b/2,b,b,front-back+b);for(const zz of [front,back])M.block('#d8d8d4',(x0+x1)/2,H,zz+.05,Math.abs(x1-x0),.08,.1)
        const net=lines(420,'#f4f4ee',.75),side=lines(120,'#f4f4ee',.28);root.add(net.m,side.m)
        return {z,net,side,x0,x1,H,front,back}
      })
    }
    // Paniers : poteau, bras, panneau transparent, cercle et filet qui tremble.
    if(env.hoops.length){
      hoops=env.hoops.map(h=>{
        // h.x porte déjà le côté (±) : le panneau est au-delà du cercle, vers le bord.
        const s=h.s,bx=s*(Math.abs(h.x)+h.r+.2)+s*.06
        const {up,low}=map.hoops,tall=up+low
        M.block('#2a2a34',s*(edge-.5),h.y+up+.4,-2.4,.4,h.y+up+.4,.4);M.block('#2a2a34',(s*(edge-.5)+bx)/2,h.y+up-.4,-2.2,Math.abs(s*(edge-.5)-bx),.3,.3)
        // Vu par la tranche, le panneau devient la barre « │ » du schéma : un liseré blanc et orange bien lisible.
        M.block('#f4f0e4',bx,h.y+up,1.4,.3,tall,3.6,'#f4f0e4','#d8d4c8');M.block('#e0682a',bx,h.y+up,1.41,.1,tall,.02)
        const glass=new T.Mesh(new T.PlaneGeometry(3.6,tall),new T.MeshBasicMaterial({color:'#cfe8ff',transparent:true,opacity:.22,side:T.DoubleSide,depthWrite:false,toneMapped:false}))
        glass.rotation.y=PI/2;glass.position.set(bx,h.y+(up-low)/2,-.4);root.add(glass)
        const rim=new T.Mesh(new T.TorusGeometry(h.r,.12,5,18),new T.MeshBasicMaterial({color:'#ff6a1a',toneMapped:false}));rim.rotation.x=PI/2;rim.position.set(h.x,h.y,0);root.add(rim)
        M.block('#ff6a1a',s*(Math.abs(h.x)+h.r+.12),h.y+.05,.08,.3,.1,.16)
        const net=lines(100,'#f4f4ee',.8);root.add(net.m)
        return {h,net,rim}
      })
    }
    // Murs cassables : béton, bande de danger, fissures par niveau, éclats à la rupture.
    if(env.walls.some(w=>w.hp!=null)){
      walls=env.walls.filter(w=>w.hp!=null).map(w=>{
        const m=mesher(),s=-w.n,x=w.x+s*.4,paper=look==='tatami'
        if(paper){
          // Shoji : cadre de bois, papier de riz, croisillons.
          m.block('#efe6d0',x,w.top,1.5,.5,w.top+.1,4.5,'#6a4a2a','#5a3a1a')
          for(let y=.6;y<w.top;y+=.8)m.block('#6a4a2a',x,y,1.51,.52,.06,.02)
          for(let k=-.15;k<=.15;k+=.15)m.block('#6a4a2a',x+k,w.top,1.51,.05,w.top,.02)
        }else{
        m.block('#9a958c',x,w.top,1.5,.8,w.top+1.2,4.5,'#aaa59c','#7a766e')
        for(let y=.2;y<w.top;y+=1.6)m.block('#8a857c',x,y+.06,1.51,.8,.06,.02)
        for(let i=0;i<6;i++)m.block(i%2?'#f2b630':'#2a2420',x,.9-i*.15+.15,1.52,.82,.15,.02)
        }
        const body=m.mesh('Mur');root.add(body)
        const cracks=[1,2,3].map(()=>lines(30,'#2a2420'));let seed=w.x*13|0
        const rng=()=>(seed=Math.imul(1664525,seed)+1013904223|0,(seed>>>0)/4294967296)
        cracks.forEach((c,lv)=>{for(let k=0;k<3+lv*3;k++){let px=x-.3+rng()*.6,py=.5+rng()*(w.top-1);for(let j=0;j<4;j++){const nx=clamp(px+rng()*.5-.25,x-.38,x+.38),ny=py+rng()*1.4-.7;c.seg(px,py,1.53,nx,ny,1.53);px=nx;py=ny}}c.done();c.m.visible=false;root.add(c.m)})
        return {w,body,cracks,x,was:false}
      })
      // Éclats : tétraèdres instanciés, lancés dans l'élan du corps qui traverse.
      const geo=new T.TetrahedronGeometry(.32,0),mesh=new T.InstancedMesh(geo,new T.MeshBasicMaterial({color:look==='tatami'?'#efe6d0':'#8a857c',toneMapped:false}),60)
      mesh.count=0;mesh.frustumCulled=false;root.add(mesh);debris={mesh,bits:[],m:new T.Matrix4(),q:new T.Quaternion(),e:new T.Euler(),v:new T.Vector3(),one:new T.Vector3(1,1,1)}
    }
    // Ring : poteaux de coin, protections, cordes (celles de devant restent transparentes) et câbles déformables.
    if(env.ropes.length){
      const R=map.ropes,heights=[.6,1.15,R.height-.05]
      for(const s of [-1,1])for(const z of [1.6,-1.6]){
        M.block('#2a2a34',s*R.x,R.height+.35,z+.08,.16,R.height+.35,.16);M.block(s<0?'#d82f3a':'#2f5fd8',s*R.x,R.height+.2,z+.14,.26,.5,.28)
        for(const h of heights)M.block('#f2f2f2',s*R.x,h+.07,z+.12,.2,.14,.2)
      }
      const solid=lines(12,'#f4f4f4'),ghost=lines(6,'#f4f4f4',.22);root.add(solid.m,ghost.m)
      for(const h of heights){ghost.seg(-R.x,h,1.6,R.x,h,1.6);solid.seg(-R.x,h,-1.6,R.x,h,-1.6)}
      ghost.done()
      const side=lines(12,'#ffffff');root.add(side.m)
      ring={R,heights,solid,side}
      // Deux faisceaux de projecteurs qui balaient le ring.
      spots=[0,1].map(i=>{const g=new T.ConeGeometry(1.8,22,8,1,true);g.translate(0,-11,0);const m=new T.Mesh(g,new T.MeshBasicMaterial({color:'#fffbe8',transparent:true,opacity:.03,depthWrite:false,side:T.DoubleSide,toneMapped:false,blending:T.AdditiveBlending}));m.position.set(i?7:-7,20,-2);root.add(m);return m})
    }
    const deck=M.mesh('Terrain');root.add(deck)
    const people=L.crowd&&crowdRows.length&&!(peint&&L.flashs===false)?peint?flashs(pano):crowd(root,L.crowd,crowdRows,new T.Color(L.sky[1])):null
    const board=L.crowd&&look!=='roda'&&!map.match?.half?screen(root,0,look==='ring'?14:12.5,-12,9,{stade:'#f2c230',salle:'#ff8a2a',ring:'#d82f3a',glace:'#2f5fd8',octogone:'#d82f3a',plage:'#2fb8d8'}[look]||'#f2c230'):null
    let flash=0,flashLabel=''
    const cheers={point:1,goal:1,dunk:1,ringout:.9,wallbreak:.8,ko:.8,finish:.6,splat:.4,ropebreak:.7,spike:1,rally:.4,roda:.6,ramp:.3,splash:.25,spring:.12}
    function update(t,g){
      const E=g?.env&&g.map.look===look?g.env:env
      if(g)for(const e of g.events){
        if(e.type==='call'&&e.call!=='service'){flash=96;flashLabel=e.call==='match'?'MATCH PT':tr(callText[e.call]||e.call.toUpperCase()).replace(/ ?!$/,'')}
        if(cheers[e.type]){people?.cheer(e.grade!=null?.45+.18*e.grade:cheers[e.type]);roda?.cheer(cheers[e.type]);if(['goal','dunk','ringout','spike'].includes(e.type)){flash=96;flashLabel=tr({goal:'GOAL',dunk:'DUNK',ringout:'board.ring_out',spike:'board.spike'}[e.type])}}
        if(e.type==='wallbreak'&&debris)for(let i=0;i<20;i++)debris.bits.push({x:e.x+Math.random()*.6-.3,y:e.y+Math.random()*3-1.5,z:Math.random()*2-.5,vx:Math.sign(e.x)*(.05+Math.random()*.2),vy:Math.random()*.25,vz:Math.random()*.1-.02,r:Math.random()*6,life:110})
      }
      if(flash>0)flash--
      people?.update(t);roda?.update(t)
      if(parts.water)parts.water.position.y=map.water+Math.sin(t*1.3)*.03
      if(parts.floats)parts.floats.forEach((b,i)=>b.position.y=(E.floats[i]||env.floats[i]).s[2])
      if(board){const f=flash>0?Object.assign(new Number(flash),{label:flashLabel}):0;board.update(g,f)}
      if(parts.shards)parts.shards.forEach((o,i)=>{o.rotation.y=t*.4+i;o.position.y+=Math.sin(t*.7+i)*.004})
      if(parts.ads)parts.ads.offset.x=(t*.03)%1
      if(court){
        // Filet central : la toile ondule quand le ballon la touche.
        const {H,net}=court,k=g?.match?.shake||0,wave=(y,z)=>Math.sin(t*22+y*2+z)*.3*k*Math.sin(Math.min(1,y/H)*PI*.8),n=Math.round(H/.28)
        for(const x of [-.07,.07]){
          for(let i=1;i<=n;i++)net.seg(x+wave(H*i/n,2),H*i/n,2,x+wave(H*i/n,-2),H*i/n,-2)
          for(let z=-2;z<=2;z+=.5)for(let i=0;i<4;i++)net.seg(x+wave(H*i/4,z),H*i/4,z,x+wave(H*(i+1)/4,z),H*(i+1)/4,z)
        }
        net.done()
      }
      if(goals)goals.forEach(({z,net,side,x0,x1,H,front,back},i)=>{
        // Filet : poche creusée là où le corps est entré, qui se résorbe.
        const live=E.goals[i]||z,b=live.bulge||0,at=live.at||1,s=z.s
        const R=Math.max(2,H*.42),zm=map.goals.wide?0:(front+back)/2,span=(front-back)/2+.2
        const push=(y,zz)=>s*b*1.1*Math.max(0,1-Math.abs(y-at)/R)**1.3*Math.max(0,1-Math.abs(zz-zm)/(span+Math.abs(zm-(front+back)/2)))
        // Mailles régulières : leur nombre suit la taille de la cage.
        const rows=Math.max(8,Math.round(H/.6)),cols=Math.max(8,Math.round((front-back)/.55)),zs=k=>back+(front-back)*k/cols
        for(let k=0;k<=rows;k++){const y=H*k/rows;for(let j=0;j<cols;j++)net.seg(x1+push(y,zs(j)),y,zs(j),x1+push(y,zs(j+1)),y,zs(j+1))}
        for(let k=0;k<=cols;k++)for(let j=0;j<rows;j++){const y=H*j/rows,y2=H*(j+1)/rows;net.seg(x1+push(y,zs(k)),y,zs(k),x1+push(y2,zs(k)),y2,zs(k))}
        const deep=Math.max(6,Math.round(Math.abs(x1-x0)/.6)),tall=Math.max(4,Math.round(H/.8))
        for(let k=0;k<=deep;k++){const x=x0+(x1-x0)*k/deep;net.seg(x,H,back,x,H,front);side.seg(x,0,back,x,H,back)}
        for(let k=0;k<=tall;k++){const y=H*k/tall;for(const zz of [front,back])side.seg(x0,y,zz,x1+push(y,zz),y,zz)}
        net.done();side.done()
      })
      if(hoops)hoops.forEach(({h,net,rim},i)=>{
        const live=E.hoops[i]||h,k=live.shake||0,sw=Math.sin(t*30)*.25*k
        // Le cercle plie vers le bas et vers le terrain, puis revient en vibrant.
        rim.position.y=h.y-k*.32;rim.rotation.y=-h.s*k*.16*Math.cos(t*26)
        // Mailles en losange sur trois anneaux ; le filet s'allonge et se gonfle au passage du corps.
        const at=(j,ring)=>{const a=(j+(ring%2)/2)/16*2*PI,u=ring/3,w=h.r*(1-.42*u+k*.18*Math.sin(u*PI));return [h.x+Math.cos(a)*w+sw*u,rim.position.y-u*(map.hoops.net+k*.7),Math.sin(a)*w]}
        for(let ring=0;ring<3;ring++)for(let j=0;j<16;j++){net.seg(...at(j,ring),...at(j,ring+1));net.seg(...at(j+(ring%2?1:0),ring),...at(j-(ring%2?0:1),ring+1))}
        net.done()
      })
      if(walls)walls.forEach((v,i)=>{
        const w=E.walls.filter(w=>w.hp!=null)[i]||v.w,lv=w.broken?4:w.level||0
        v.body.visible=!w.broken;v.cracks.forEach((c,k)=>{c.m.visible=!w.broken&&lv>k;c.m.material.color.set(lv>=3&&Math.sin(t*12)>0?'#ff4020':'#2a2420')})
        // Vibration du mur critique.
        v.body.position.x=lv===3?Math.sin(t*50)*.02:0
      })
      planks.forEach(({k,o},i)=>{const live=E.planks?.[i]||k;o.visible=!live.s[5];o.material.color.setScalar(1-.17*live.level)})
      if(debris){
        const d=debris;d.bits=d.bits.filter(b=>b.life-->0);d.mesh.count=Math.min(60,d.bits.length)
        d.bits.slice(0,60).forEach((b,i)=>{b.vy-=.012;b.x+=b.vx;b.y=Math.max(-.2,b.y+b.vy);b.z+=b.vz;b.r+=.2;d.e.set(b.r,b.r*.7,0);d.q.setFromEuler(d.e);d.v.set(b.x,b.y,b.z);d.m.compose(d.v,d.q,d.one);d.mesh.setMatrixAt(i,d.m)})
        d.mesh.instanceMatrix.needsUpdate=true
      }
      if(ring){
        const {R,heights,solid,side}=ring
        for(const h of heights)solid.seg(-R.x,h,-1.6,R.x,h,-1.6)
        E.ropes.forEach((c,i)=>{if(c.broken)return;const pull=c.pull||0;for(const h of heights){const mid=c.x-c.n*pull*Math.max(0,1-Math.abs(h-(c.at||1))/1.6);side.seg(c.x,h,1.6,mid,h,0);side.seg(mid,h,0,c.x,h,-1.6)}})
        solid.done();side.done()
        if(spots)spots.forEach((m,i)=>{m.rotation.z=Math.sin(t*.5+i*2)*.35;m.rotation.x=Math.cos(t*.37+i)*.12})
      }
    }
    const avant=peint&&{tatami:'avant-erable',finale:'avant-cerisier'}[look],pres=avant&&art.branches(avant);if(pres)root.add(pres)
    return {root,update,pano,avant:pres,toiles:peint&&[pano],fog:L.fog,sky:L.sky}
  }
})()
