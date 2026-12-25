'use strict'
const fs=require('node:fs')
const assert=require('node:assert/strict')
const code=['moves','silhouettes-data','collisions','chutes','renaissance','duel',...require('./ia-fichiers.cjs'),'replay'].map(file=>fs.readFileSync(__dirname+'/../'+file+'.js','utf8')).join('\n')
const {Duel,InstantReplay,maps,books}=new Function(code+';return {Duel,InstantReplay,maps,books}')()
const tape=new InstantReplay()
const game=new Duel([0,2],0,0)
for(let i=0;i<515;i++){
 game.tick([{x:0,y:0,special:i===490}]);tape.record(game)
}
assert.equal(tape.count,240)
assert.equal(tape.at().frame,276)
assert.equal(tape.at(239).frame,515)
// Dernier pas de la passe : le ballon vient de partir. La mémoire commence au pas 275.
const shot=490+books[0].special.prep+4-275
assert.equal(tape.at(shot).act,undefined)
assert.equal(tape.at(shot).ps[0].act.key,'special')
const ball=tape.at(shot).ps[0].ball
assert(ball);assert.notEqual(ball.x,tape.at(238).ps[0].ball.x)
const state=JSON.stringify(game)
tape.seek(90);assert.equal(tape.step(),false)
assert.equal(tape.index,90);tape.play()
assert(!tape.step());assert(tape.step())
assert.equal(tape.at().frame,367)
for(let i=0;i<500;i++)tape.step()
assert(tape.paused&&tape.index===239);tape.play()
assert.equal(tape.index,0);assert.equal(JSON.stringify(game),state)
const training=new Duel([1,0],0,2);tape.record(training)
assert.equal(tape.total,515)
// Chaque arène s'enregistre, y compris l'eau (une valeur, pas une liste) et la houle des plateformes flottantes.
{const all=new InstantReplay();for(let s=0;s<maps.length;s++){const g=new Duel([1,0],s,0);g.tick([]);all.record(g)}assert.equal(all.total,maps.length)}
console.log('Ralenti OK • tampon circulaire, 515 pas, arrêt, pas à pas, reprise, indépendance du duel, 17 arènes')
