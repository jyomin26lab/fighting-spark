# Audit du game feel (2026-12-22)

**État : refonte faite le 2026-12-22.** Les résultats sont à la fin. Les deux premières parties décrivent le jeu d’avant, conservé dans le préréglage ORIGINAL.

## Mesures d’origine

Relevé fait avant toute modification.

| Mesure | Arun | Naël | Yara | Lin |
|---|---|---|---|---|
| Saut complet : sommet / durée en l'air (pas à 60 Hz) / hauteur | 20 / 40 / 3,83 | 23 / 46 / 4,58 | 25 / 50 / 5,20 | 22 / 44 / 4,39 |
| Petit saut : durée / hauteur | 23 / 1,35 | 25 / 1,46 | 27 / 1,55 | 25 / 1,44 |
| Double saut : durée / hauteur | 68 / 7,66 | 78 / 9,15 | 83 / 9,90 | 75 / 8,79 |
| Chute rapide : durée du saut | 36 | 39 | 40 | 38 |
| Distance d'un saut en avançant | 3,38 | 4,99 | 5,78 | 4,34 |

Sol (Arun) : course 10,7 u/s, vitesse maxi atteinte en 8 pas, freinage 0,34 u en 5 pas, demi-tour en 5 pas, chute maxi 0,57 u/pas.
Smash d'Arun sur Aya : gel 7 à 13 pas, étourdissement 35 à 50 pas.
Durées moyennes (démarrage / actif / récupération) : jab 3,7/3,7/10 · tilt 5,3/5,7/12,7 · course 7,2/7,6/16,4 · aérien 6/7,3/14,8 · smash 12/7,3/25,2 · spécial 5,4/9,3/16,6.

## Causes trouvées dans duel.js
- Pas de bug de temps : simulation fixe à 60 Hz (accumulateur dans main.js), gravité appliquée une seule fois par pas.
- Un seul chiffre, `weight`, règle à la fois la gravité (`.018*weight`), l'impulsion de saut (`.415/√weight`) et l'éjection : impossible de séparer poids et légèreté.
- Pendant une attaque aérienne, la vitesse horizontale est ramenée vers 0,143 (`toward(p.vx,u.x*.143,.007)`) : l'élan est perdu dès qu'on attaque en l'air.
- Au sol, toute attaque multiplie la vitesse par 0,79 à chaque pas : l'élan de course disparaît en quelques pas.
- Accélération au sol de 0,042 par pas : vitesse maxi en 8 pas, d'où les départs brusques.
- Chute rapide = vitesse imposée à 0,42, plus lente que la chute maxi (0,57) : elle sert peu.
- Démarrages des tilts (4–6 pas), aériens (4–9) et smashs (11–14) sous les fourchettes demandées.

## Plan (réalisé)
1. Objet `feel` + préréglages (Original identique à aujourd'hui, Rapide, Équilibré, Flottant, Ultimate par défaut, Perso) dans moves.js.
2. Temps vertical étiré (τ ≈ 0,83) : même hauteur de saut, montée 20 % plus longue, sans toucher aux ~30 impulsions verticales ; gravité de montée, de chute et au sommet (suspension bornée, jamais en étourdissement).
3. Contrôle aérien progressif (accélération, frottement, inversion séparés), élan gardé pendant les aériens, frottement d'attaque au sol réduit.
4. Durées par famille de coups (tilt ×1,4, aérien ×1,3, smash ×1,35…), gel ×1,1, éjection plus lente et plus longue à distance égale.
5. Profils par discipline (capoeira plus légère, bajiquan plus lourd, basket suspendu…), caméra plus douce, buffer 6 pas.
6. Panneau `#feel` (curseurs, préréglages, sauvegarde, comparaison) et test de mesures avant/après.

## Résultats, ORIGINAL → ULTIMATE FEEL

Tableau complet des neuf athlètes : `node tests/mesure-feel.cjs`.

| Mesure | Naël | Malo (lourd) | Yara (légère) | Lin |
|---|---|---|---|---|
| Saut : temps en l’air (pas) | 46 → 59 | 34 → 44 | 50 → 65 | 44 → 51 |
| Saut : sommet (pas) | 23 → 29 | 17 → 22 | 25 → 31 | 22 → 26 |
| Saut : hauteur | 4,58 → 5,03 | 3,03 → 3,59 | 5,20 → 5,29 | 4,39 → 4,28 |
| Chute rapide : temps en l’air | 33 → 41 | 25 → 31 | 37 → 44 | 32 → 36 |
| Traversée de 16 unités (pas) | 81 → 91 | 105 → 118 | 83 → 93 | 88 → 99 |
| Demi-tour (pas) | 8 → 8 | 7 → 6 | 8 → 8 | 8 → 6 |
| Puissante sur Aya à 60 % : distance | 18,5 → 17,0 | 19,3 → 20,5 | 18,3 → 14,0 | choc court |
| Retour au terrain (pas) | 57 → 67 | 69 → 77 | 82 → 101 | 57 → 62 |

| Durées moyennes (démarrage / actif / retour) | Origine | ULTIMATE FEEL |
|---|---|---|
| Jab | 3,7 / 3,7 / 10 | 3,7 / 3,7 / 11,2 |
| Directionnel | 5,3 / 5,7 / 12,7 | 8,2 / 6,6 / 14,6 |
| En course | 7,2 / 7,6 / 16,4 | 9,7 / 7,7 / 18,2 |
| Puissante | 12 / 7,3 / 25,2 | 17,6 / 8,4 / 29,2 |
| Aérien | 6 / 7,3 / 14,8 | 8,7 / 9,4 / 16,6 |
| Spécial | 5,2 / 10 / 16,8 | 6,1 / 10 / 17,7 |

Enchaîner une montante et un coup aérien (Yara, cible à 60 %) : 0 rythme possible avant, 16 maintenant. Quel que soit le préréglage, aucun athlète ne tient plus de 201 pas sans toucher le sol.

## Équilibre des neuf athlètes (ULTIMATE FEEL)
Duels entre ordinateurs, niveaux Sportif et Expert, 15 terrains, chaque paire des deux côtés. Marge d’environ ±5 points.

| Victoires | Naël | Aya | Téo | Malo | Yara | Lin | Arun | Mako | Ewan |
|---|---|---|---|---|---|---|---|---|---|
| Avant (2 160 duels) | 64 % | 52 % | 53 % | 43 % | 71 % | 29 % | 38 % | 48 % | 53 % |
| Après (1 944 nouveaux duels) | 48 % | 51 % | 55 % | 50 % | 49 % | 46 % | 50 % | 51 % | 51 % |
| Force d’éjection | ×0,9 | ×1 | ×1 | ×1,08 | ×0,84 | ×1,07 | ×1,1 | ×1,04 | ×0,96 |

L’armé de Lin passe aussi de ×1,12 à ×0,95 : ses frappes arrivaient trop tard. Ces valeurs sont dans `feelProfiles` (`power`, `prep`) et se règlent dans l’éditeur `#feel`. ORIGINAL n’est pas touché.

Au niveau Découverte, Malo gagne environ 75 % des duels entre ordinateurs (80 % dans le jeu d’origine) : ses adversaires n’y exploitent pas leur mécanique et ne dévient pas leur vol.

## Collisions (version 17)

Cause des coups manqués : un seul rectangle par coup et un rectangle identique pour les neuf corps, sans lien avec le geste affiché. Lin, bas sur ses appuis, et Naël, très grand, avaient la même zone.

| | Naël | Aya | Téo | Malo | Yara | Lin | Arun | Mako | Ewan |
|---|---|---|---|---|---|---|---|---|---|
| Contacts visibles ratés, avant | 25 % | 17 % | 30 % | 21 % | 19 % | 17 % | 14 % | 16 % | 20 % |
| après | 0 % | 0 % | 0 % | 0 % | 0 % | 0 % | 0 % | 0 % | 0 % |
| Touches sans contact strict, avant | 25 % | 26 % | 13 % | 25 % | 18 % | 30 % | 24 % | 28 % | 22 % |
| après (c’est la tolérance voulue) | 25 % | 32 % | 23 % | 29 % | 24 % | 36 % | 31 % | 32 % | 26 % |
| Surface couverte | ×1,32 | ×1,31 | ×1,61 | ×1,33 | ×1,34 | ×1,31 | ×1,28 | ×1,27 | ×1,33 |

Avant et après, mêmes scènes : captures/collisions-avant-apres.png. Un jab touche maintenant une cible à 2,4 unités, distance où l’ancien moteur le ratait pour les neuf athlètes.

Équilibre après cette refonte (1 080 nouveaux duels, trois niveaux, 15 terrains, marge ±6 points) :

| | Naël | Aya | Téo | Malo | Yara | Lin | Arun | Mako | Ewan |
|---|---|---|---|---|---|---|---|---|---|
| Victoires | 44 % | 45 % | 47 % | 53 % | 49 % | 52 % | 57 % | 54 % | 49 % |
| Force d’éjection | ×1 | ×1,01 | ×0,92 | ×1 | ×0,89 | ×0,97 | ×1,1 | ×1,13 | ×0,95 |

## Commandes et smashs (version 18)

Cause du smash impossible au stick gauche : le jeu ne lisait que la position du stick, jamais son mouvement. Direction + attaque donnait toujours un coup directionnel. Seuls le bouton Puissante et le stick droit appelaient le smash. Les commandes données pendant un geste partageaient aussi une seule mémoire courte.

- **Vraies touches dans le navigateur** — 32 smashs demandés, 32 obtenus, dès la première image jouable, dans quatre arènes.
- **Smash pressé avec l’impulsion** — Il part au pas même de la pression. L’impulsion reste valable quatre pas.
- **Image en retard** — Un ralentissement de l’ordinateur entre la direction et l’attaque faisait perdre le smash. Le temps rattrapé ne compte plus.
- **Contacts visibles ratés par les smashs** — Jusqu’à 30 % sur certains, 0 à 1 % maintenant sur les athlètes mesurés un par un (Aya, Téo, Lin, Arun, Mako). Contrepartie : jusqu’à 24 points de touches généreuses en plus.
- **Fluidité** — 131 images par seconde avec deux charges pleines à l’écran.

Équilibre après cette refonte (2 160 nouveaux duels entre ordinateurs, trois niveaux, 15 terrains, marge ±4,5 points) :

| | Naël | Aya | Téo | Malo | Yara | Lin | Arun | Mako | Ewan |
|---|---|---|---|---|---|---|---|---|---|
| Victoires | 52 % | 50 % | 46 % | 50 % | 47 % | 51 % | 51 % | 50 % | 52 % |
| Force d’éjection | ×1,03 | ×1,06 | ×0,92 | ×1 | ×0,89 | ×0,97 | ×1,1 | ×1,09 | ×0,95 |

## Limites connues
- Quelques coups sortent volontairement des fourchettes : troisième jab, balayages complets et rotations gardent leur longue phase active ou leur retour.
- Contre un joueur immobile hors du ring, l’ordinateur peut rester bloqué au bord (Grand Fighting Ring surtout). C’était déjà le cas avant.
- Une touche pressée pendant le gel du zoom de KO est toujours perdue.
