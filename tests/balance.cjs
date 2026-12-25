'use strict'

// Exécution locale avec Node, sans WebGL. Option --json pour comparer deux réglages.
const fs = require('node:fs')
const assert = require('node:assert/strict')
const source = ['moves','silhouettes-data','collisions','chutes','renaissance','duel',...require('./ia-fichiers.cjs')].map(name =>
  fs.readFileSync(__dirname + '/../' + name + '.js', 'utf8')
).join('\n')
const { Duel, cpu, roster, books, neutral } =
  new Function(source + '\nreturn { Duel, cpu, roster, books, neutral }')()

const levels = ['Découverte', 'Sportif', 'Expert']
const athletes = roster.map(({ name }) => ({
  nom: name, horsMiroir: 0, victoires: 0, coups: 0, degats: 0, gardes: 0,
  viesPerdues: 0, haut: 0, bas: 0, gauche: 0, droite: 0, zero: 0,
}))
const sides = { top: 'haut', bottom: 'bas', left: 'gauche', right: 'droite' }
const rounds = levels.map(nom => ({
  nom, matchs: 0, auTemps: 0, secondes: 0, plusCourt: Infinity, plusLong: 0,
}))
const causes = {}
const zero = []

// Chaque paire est jouée dans les deux sens. Les miroirs comptent pour les
// événements et la durée, mais ne permettent pas de départager les disciplines.
function play(left, right, level) {
  const stage = (left + right) % 2
  const seed = (left + right * 32) * 8787
  const game = new Duel([left, right], stage, 0, level, { seed })
  const label = [left, right, level, stage, seed].join('/')
  while (game.winner < 0 && game.frame < 21600) {
    // Garder les références d'avant le remplacement automatique à la réapparition.
    const players = [...game.ps]
    game.tick(players.map((p, i) => cpu(game, p, players[1 - i])))
    for (const p of players) {
      assert(Number.isFinite(p.x + p.y + p.vx + p.vy + p.hp), label)
      assert(p.meter >= 0 && p.meter <= 100 && p.lives >= 0, label)
      if (!game.out(p)) continue
      const row = athletes[p.id]
      const side = sides[game.out(p)]
      const move = game.clock - p.lastFrame < 150 && p.last || 'Sans coup récent'
      row.viesPerdues++
      row[side]++
      causes[move] = (causes[move] || 0) + 1
      if (!p.hp) {
        row.zero++
        zero.push({ left, right, level, stage, seed, joueur: p.i, pas: game.frame, side, pose: p.anim })
      }
    }
  }
  assert(game.winner === 0 || game.winner === 1, 'Match bloqué ' + label)
  const round = rounds[level]
  round.matchs++
  round.auTemps += Number(game.tech === 'tech.time')
  round.secondes += game.frame / 60
  round.plusCourt = Math.min(round.plusCourt, game.frame / 60)
  round.plusLong = Math.max(round.plusLong, game.frame / 60)
  game.ids.forEach((id, i) => {
    const row = athletes[id]
    const stats = game.stats[i]
    row.coups += stats.hits
    row.degats += stats.damage
    row.gardes += stats.blocks
    if (left !== right) {
      row.horsMiroir++
      row.victoires += Number(i === game.winner)
    }
  })
}

// Un seul ultime à x=0, cible à x=1. La cible accepte le coup puis oriente
// l'éjection vers le centre et vers le haut. Le CPU gère le retour dès la fin
// de l'étourdissement. Arrêter au premier atterrissage contrôlé ou au KO.
function ultimate(attacker, target, percent) {
  const game = new Duel([attacker, target], 0, 0, 1)
  const [a, b] = game.ps
  Object.assign(a, { x: 0, meter: 100 })
  Object.assign(b, { x: 1, hp: percent })
  const label = roster[attacker].name + ' contre ' + roster[target].name + ' à ' + percent + ' %'
  game.tick([{ ...neutral(), ult: true }, neutral()])
  assert.equal(a.meter, 0, 'Coût de l’ultime ' + label)
  // Accroché au bord, l'ordinateur prend maintenant le temps d'attendre une ouverture.
  for (let i = 0; i < 600; i++) {
    let response = neutral()
    if (b.hp > percent) {
      assert.equal(b.hp, percent + books[attacker].ult.damage, 'Dégâts ' + label)
      if (b.lives < 3) return 1
      if (b.ground && !b.stun) return 0
      response = b.stun ? { x: -Math.sign(b.x), y: 1 } : cpu(game, b, a)
    }
    game.tick([neutral(), response])
  }
  assert.fail('Cible non touchée ou sans résolution ' + label)
}

// Neuf processus, trois par niveau : moins d'attente, mêmes duels.
const part = process.argv.find(a => a.startsWith('--niveau='))
if (part) {
  const [level, third] = part.slice(9).split('.').map(Number)
  for (const a of roster) if (a.id % 3 === third) for (const b of roster) play(a.id, b.id, level)
  process.stdout.write(JSON.stringify({ athletes, round: rounds[level], causes, zero }))
  return
}
const run = require('node:util').promisify(require('node:child_process').execFile)
Promise.all(levels.flatMap((_, i) => [0, 1, 2].map(k => run(process.execPath, [__filename, '--niveau=' + i + '.' + k], { maxBuffer: 1e8 })))).then(parts => {
parts.map(p => JSON.parse(p.stdout)).forEach((p, i) => {
  const r = rounds[Math.floor(i / 3)]
  for (const k of ['matchs', 'auTemps', 'secondes']) r[k] += p.round[k]
  r.plusCourt = Math.min(r.plusCourt, p.round.plusCourt ?? Infinity)
  r.plusLong = Math.max(r.plusLong, p.round.plusLong)
  p.athletes.forEach((row, id) => { for (const k in row) if (k !== 'nom') athletes[id][k] += row[k] })
  for (const k in p.causes) causes[k] = (causes[k] || 0) + p.causes[k]
  zero.push(...p.zero)
})
for (const row of rounds) {
  row.moyenne = +(row.secondes / row.matchs).toFixed(2)
  row.plusCourt = +row.plusCourt.toFixed(2)
  row.plusLong = +row.plusLong.toFixed(2)
  delete row.secondes
}
const ultimes = roster.map(({ id, name }) => {
  const row = { nom: name }
  for (const percent of [0, 30, 65, 126]) {
    row[percent + '%'] = roster.reduce((n, target) => n + ultimate(id, target.id, percent), 0)
  }
  return row
})
if (process.argv.includes('--json')) {
  console.log(JSON.stringify({ rounds, athletes, causes, zero, ultimes }, null, 2))
} else {
  console.log('Duels CPU et durées en secondes')
  console.table(rounds)
  console.log('Victoires hors miroirs et statistiques cumulées, miroirs inclus')
  console.table(athletes)
  console.log('Dernier coup récent avant chaque KO')
  console.table(Object.fromEntries(Object.entries(causes).sort((a, b) => b[1] - a[1])))
  console.log('KO par ultime à chaque pourcentage initial, sur ' + roster.length + ' cibles')
  console.table(ultimes)
}
assert.deepEqual(zero, [], 'Perte de vie sans dégâts')
// Aucun athlète dominant ni laissé pour compte. 48 duels chacun : ±14 points de hasard, d'où la marge.
for (const { nom, victoires, horsMiroir } of athletes) {
  assert(Math.abs(victoires / horsMiroir - .5) <= .2, nom + ' déséquilibré : ' + victoires + ' victoires sur ' + horsMiroir)
}
for (const row of ultimes) {
  assert.equal(row['0%'], 0, row.nom + ' élimine une cible à 0 % malgré sa défense')
  assert(row['126%'] > row['0%'], row.nom + ' sans effet de progression')
}
})
