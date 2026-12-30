// Assemblage hors ligne sans transpilation. Les sources restent dans ce dossier.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const read=f=>readFileSync(f,'utf8')
const doc=read('index.html').replace(/<link rel="preload".*\n/,'').replace(/<script>lourd\((\d+),'([^']+)'[^)]*\)<\/script>/g,'<script>lourd($1)</script><script src="$2"></script>').replace(/<script src="([^"]+)"><\/script>/g,(_,src)=>
 '<script>\n'+read(src).replace(/<\/script/gi,'<\\/script')+'\n</script>')
mkdirSync('dist',{recursive:true})
writeFileSync('dist/FIGHTING-SPARK.html','<!-- Three.js r169\n'+read('vendor/three.LICENSE')+'-->\n'+doc)
console.log('dist/FIGHTING-SPARK.html')
