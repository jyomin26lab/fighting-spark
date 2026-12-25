# Venus Perera : où en est le travail

Note de reprise. Branche `claude/project-thread-mo73d4`, partie de `main` (d0c0ed6). **Ne pas publier sur `main` sans l'accord d'Alexandre.**
À supprimer avant la fusion, avec `venus/outils/`.

## Fait
- Modèle 3D, quatre tenues, physique de la queue-de-cheval et des étoffes, accessoires : `modele.js`.
- Gestes : déplacements, 13 attaques, 3 smashs, 4 spéciaux, saisies, attentes : `gestes.js`.
- Règles de combat (prisme, toupie, brume, lotus, cinq pigments, projections, ultime simple) : `combat.js`, appelé par `duel.js`.
- Images peintes : 16 formes d'effets, loge, étoffe, pin. Silhouettes et collisions régénérées.
- Impacts (`choc.js`) et effets des techniques (`effets.js`), branchés dans `vfx.js`, `camera.js`, `main.js` ; relecture des captures en cours.

## Reste à faire
1. Tests à accorder à dix athlètes : chimere, ko, sound (il leur manque `BOSS` ou `encre`), arcade (plan et anciennes sauvegardes à 8 rencontres), guide, langues, cinematiques. Relancer duel, smashs, ressenti, poses, collisions, equite, balance.
2. Caméra : suivre la toupie guidée. Pinceaux teintés par le pigment.
3. Relooking divin : cinématique en trois temps, maquillage temporaire sur chaque visage (`p.fard`), version courte. Entrée, victoires, défaite, provocations : `venus/cinema.js`, `cinematiques.js`, `decors.js`.
4. Poses des adversaires tenus par l'étoffe (`heldBy` 9) dans `athletes.js`.
5. Ordinateur : `ai/perception.js` (lire `g.things`), `coups.js`, `cerveau.js`, `deplacement.js`.
6. Tables : `techniques.js`, `screens.js` (emblème), `accueil/athletes-data.js`, `gestes-sport.js`, `voix/distribution.js`, `story/*` (coach, pin, quêtes), `arcade/regles.js`, écho de CHIMÈRE-09.
7. Volley et tennis : super Crystal Bloom.
8. Textes FR et EN (`locales/`), `sons/voix.json`, `sons/VOIX.md`, bruitages. La voix de Venus attend l'accord d'Alexandre avant toute génération.
9. Équilibrage, planches de comparaison, Firefox, `node build.mjs`, TECHNIQUES.md, README, CONCEPTION.

## Outils
- `bash venus/outils/v3.sh …` : captures d'une technique dans une vraie arène (Chrome, chemin en tête de `cap.mjs`).
- `node venus/outils/techniques.cjs` : vingt scénarios de règles, à transformer en `tests/venus.cjs`.
- Référence : `assets/references/venus-*.jpg`.
