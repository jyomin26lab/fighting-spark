// node hdri/generer.mjs : peint les .hdr manquants d'après hdri.js, puis les range tous dans hdri-data.js pour le jeu hors ligne.
// node hdri/generer.mjs tout : repeint aussi ceux qui existent. Un .hdr venu d'ailleurs (photo équirectangulaire) se dépose ici sous
// le nom d'un environnement de hdri.js ; 512 × 256 suffit, au-delà le jeu grossit pour rien.
import {readFileSync,writeFileSync,existsSync,readdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const {hdriSpecs,paintHdri}=new Function(readFileSync('../hdri.js','utf8')+';return {hdriSpecs,paintHdri}')()
const W=512,H=256
// Format Radiance RGBE, lignes compressées par canal.
function encode(spec){
 const px=new Uint8Array(W*H*4)
 paintHdri(spec,W,H,(i,[r,g,b])=>{
  const v=Math.max(r,g,b);if(v<1e-32)return
  const e=Math.ceil(Math.log2(v)+1e-9),k=256/2**e;px.set([r*k,g*k,b*k].map(c=>Math.min(255,Math.floor(c))),i*4);px[i*4+3]=e+128
 })
 const out=[...Buffer.from(`#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y ${H} +X ${W}\n`)]
 for(let y=0;y<H;y++){
  out.push(2,2,W>>8,W&255)
  for(let c=0;c<4;c++){
   const row=Array.from({length:W},(_,x)=>px[(y*W+x)*4+c]);let x=0
   while(x<W){
    let n=1;while(n<127&&x+n<W&&row[x+n]===row[x])n++
    if(n>3){out.push(128+n,row[x]);x+=n;continue}
    const from=x;while(x<W&&x-from<128&&!(x+3<W&&row[x]===row[x+1]&&row[x]===row[x+2]&&row[x]===row[x+3]))x++
    out.push(x-from,...row.slice(from,x))
   }
  }
 }
 return Buffer.from(out)
}
for(const name in hdriSpecs)if(process.argv[2]==='tout'||!existsSync(name+'.hdr'))writeFileSync(name+'.hdr',encode(hdriSpecs[name]))
const all=readdirSync('.').filter(f=>f.endsWith('.hdr')).map(f=>[f.slice(0,-4),readFileSync(f).toString('base64')])
writeFileSync('../hdri-data.js','// Fait par hdri/generer.mjs : les fichiers .hdr, lus hors ligne.\nconst hdriData='+JSON.stringify(Object.fromEntries(all),null,1)+';\n')
console.log(all.length+' environnements, '+Math.round(all.reduce((n,[,d])=>n+d.length,0)/1024)+' Ko')
