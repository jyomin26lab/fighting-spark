'use strict'

// Vérifie le carnet des techniques et le régénère depuis les données du jeu.
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const assert = require('node:assert/strict')
const root = path.join(__dirname, '..')
const source = ['langue', 'locales/fr', 'locales/en', 'moves', 'techniques', 'input']
  .map(name => fs.readFileSync(path.join(root, name + '.js'), 'utf8')).join('\n')
const { roster, slots, books, moveGuide, keys, tr, cfg } = vm.runInNewContext(
  source + '\n;({roster, slots, books, moveGuide, tr, cfg, keys:defaults().binds.map(row=>row.map(keyName))})',
  { addEventListener() {}, navigator: { language: 'fr-FR' }, Intl }
)

// Neuf athlètes, plus Chimère-09 (fiche en jeu seulement : le carnet présente l'effectif)
assert.equal(moveGuide.length, roster.length + 1)
// Rôles, éléments, mécaniques et types de coups restent distincts dans chaque langue
for (cfg.lang of ['en', 'fr']) {
  for (const part of ['role', 'element', 'mechanic']) assert.equal(new Set(moveGuide.map(g => tr(g[part]))).size, moveGuide.length, cfg.lang + ' ' + part)
  assert.equal(new Set(moveGuide.flatMap(g => g.moves.map(m => tr(m.kind)))).size, moveGuide.length * slots.length, cfg.lang)
  const names = roster.flatMap(f => slots.map(key => tr(books[f.id][key].name)))
  assert.equal(names.filter((n, i) => names.indexOf(n) !== i).join(), '', cfg.lang)
}
const lines = [
  '# FIGHTING SPARK · Les techniques',
  '',
  '[Jouer hors ligne](dist/FIGHTING-SPARK.html) · [Guide du duel](README.md)',
  '',
  'Pendant la sélection, appuie sur **J** ou **X** pour voir les démonstrations. ' +
  'Parcours les coups avec **↑ ↓** et les athlètes avec **← →**. Les fiches du jeu affichent tes touches personnalisées.',
  '',
  '## Commandes par défaut',
  '',
  '| Geste | AZERTY | Clavier 2 | Manette type Xbox |',
  '|---|---|---|---|'
]
const actions = ['Spécial seul', 'Côté', 'Haut', 'Bas', 'Ultime']
function commands(b) {
  return [b[6], '(' + b[0] + ' ou ' + b[1] + ') + ' + b[6], b[2] + ' + ' + b[6], b[3] + ' + ' + b[6], b[10]]
}
const inputs = keys.map(commands)
assert.equal(actions.length, slots.length)
actions.forEach((action, i) => lines.push('| ' + [action, ...inputs.map(row => row[i])].join(' | ') + ' |'))
lines.push(
  '',
  'Pour le spécial seul, relâche les directions. Pour les autres, appuie sur la direction et le spécial ensemble. ' +
  'À la manette, utilise le stick gauche ou la croix. L’ultime consomme les 100 points de la jauge pleine.',
  '',
  'Le spécial haut permet une remontée par séquence aérienne. Garde-le pour revenir si tu risques de tomber.'
)
const names = new Set()
for (const f of roster) {
  const g = moveGuide[f.id]
  assert(g.role && g.element && g.color && g.mechanic && g.style, f.name)
  assert.equal(g.moves.length, slots.length)
  lines.push(
    '',
    '## ' + f.name + ' · ' + tr(g.role),
    '',
    '**' + tr(f.sport) + ' / ' + tr(g.element) + '**',
    '',
    '**Mécanique · ' + tr(g.mechanic) + '** — ' + tr(g.style),
    '',
    '| Geste | Technique | Type | Effet | À essayer |',
    '|---|---|---|---|---|'
  )
  slots.forEach((key, i) => {
    const m = { name: tr(books[f.id][key].name) }, [kind, effect, tip] = ['kind', 'effect', 'tip'].map(k => tr(g.moves[i][k]))
    assert.equal(books[f.id][key].name, f.names[i])
    assert(m.name && !names.has(m.name), 'Nom de technique en double ' + m.name)
    assert(kind && effect && tip && !/[|\n]/.test(kind + effect + tip), m.name)
    names.add(m.name)
    lines.push('| ' + [actions[i], '**' + m.name + '**', kind, effect, tip].join(' | ') + ' |')
  })
}
fs.writeFileSync(path.join(root, 'TECHNIQUES.md'), lines.join('\n') + '\n')
console.log('TECHNIQUES.md •', roster.length, 'archétypes,', names.size, 'techniques, trois profils de commandes')
