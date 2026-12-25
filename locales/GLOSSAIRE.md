# Glossaire de FIGHTING SPARK

Un terme, une seule traduction dans tout le jeu. Avant d’écrire un texte, cherche-le ici ; s’il manque, ajoute la ligne. `node tests/langues.cjs` vérifie que chaque clé citée dit bien ce que dit le tableau.

L’anglais est américain, court et oral. Les différences britanniques (Football, Colour, Centre) sont dans `en-GB.js` et s’appliquent seules quand le navigateur est réglé sur en-GB.

## Combat

| Français | English | Clé | Emploi |
|---|---|---|---|
| Attaque neutre | Neutral Attack | | Coup de base sans direction ; « jab » entre joueurs |
| Spécial | Special | `bind.special` | Neutral, Side, Up, Down Special selon la direction |
| Puissante | Smash | `bind.smash` | Forward, Up, Down Smash |
| Aérien | Aerial | `feel.aerial` | Neutral Air, Forward Air, Back Air, Up Air, Down Air |
| Attaque en course | Dash Attack | | |
| Ultime | Ultimate | `bind.ultimate` | |
| Garde | Shield | `bind.shield` | Jamais « guard », sauf dans un nom de coup (Iron Guard) |
| Esquive | Dodge | `move.dodge` | En l’air : air dodge ; au sol avec une direction : roll |
| Saisie | Grab | `bind.grab` | |
| Projection | Throw | `move.throw` | Up, Down, Forward, Back Throw |
| Contre | Counter | | |
| Provocation | Taunt | | |
| Dégâts | Damage | `info.damage` | |
| Recul | Knockback | | Puissance d’éjection ; sa croissance : knockback growth |
| Éjecter | Launch | | |
| Remontée | Recovery | | Retour sur le terrain |
| Reprise | Recovery | | Fin d’un coup, dans les données (startup, active, recovery). Le contexte sépare les deux sens |
| Mise au sol | Knockdown | | |
| Relevée | Get-up | `move.get_up` | |
| Rattrapage | Tech | | Se rattraper au sol ou au mur |
| Rebord | Ledge | | |
| Interception hors terrain | Edgeguarding | | |
| Chute rapide | Fast fall | | |
| Double saut | Double jump | | |
| Jauge | Meter | | La jauge Spark : Spark Meter |
| Zones de coup | Hitboxes | `data.hitboxes` | |
| Zones du corps | Hurtboxes | `data.hurtboxes` | |

## Volley et tennis

| Français | Anglais | Clé | Note |
|---|---|---|---|
| Super Shot | Super Shot | `court.super` | Jamais traduit, comme le nom de chaque Super Shot |
| Réception parfaite | Perfect Return | `court.perfect` | |
| Plongeon | Dive | `court.dive` | |
| Grande fente | Lunge | `court.lunge` | |
| Manchette | Bump | `court.bump` | |
| Flèche de visée | Aim arrow | | |
| Cinématiques de point | Point Cinematics | `options.point_films` | |

## Match et menus

| Français | English | Clé | Emploi |
|---|---|---|---|
| Vies par joueur | Stocks | `rules.stocks` | |
| Mort subite | Sudden Death | | |
| Durée | Time Limit | `rules.time` | Temps qui reste : time left |
| Entraînement | Training | `menu.training` | |
| Mannequin | Training Dummy | `training.dummy` | |
| Zone morte | Dead Zone | `options.dead_zone` | |
| Commandes | Controls | `options.controls` | |
| Touches | Button Mapping | `options.bindings` | |
| Revanche | Rematch | `battle.rematch` | |
| Terrain, arène | Stage | | |
| Athlète, combattant | Fighter | | |

## Univers

| Français | English | Clé | Emploi |
|---|---|---|---|
| Projet Chimera | Project Chimera | `sport.chimera` | |
| Chimère-09 | Chimera-09 | `fighter.chimera` | |
| Laboratoire Omega | Omega Laboratory | `stage.laboratory` | |
| Le Divergent | The Divergent | | Jamais écrit dans l’Acte 1 : c’est le secret du joueur |
| L'Éveil | The Awakening | `story.titre_1` | Titre de l’Acte 1 ; l’événement n’est pas nommé autrement |
| HISTOIRE | STORY MODE | `story.titre` | |
| Quartier résidentiel | Residential District | `story.zone_residentiel` | |
| Centre-ville | Downtown | `story.zone_centre` | |
| Parc des Disciplines | Disciplines Park | `story.zone_parc` | |
| Quartier scolaire | School District | `story.zone_scolaire` | |
| Maîtrise | Mastery | `story.stat_maitrise` | |
| Énergie Spark | Spark Energy | `story.stat_energie` | |
| Spark artificiel | Artificial Spark | | Pas encore dans le jeu |
| Surcharge | Overload | | |
| Le noyau | The Core | | |

Ne se traduisent pas : Hikari, Seichō Academy, Route 01, NULL (jamais prononcé dans l’Acte 1) ; Kanda, Ren, Mei, Kaï ; FIGHTING SPARK, Spark, Spark Rebirth, Spark Studio, Spark Arcade, Overspark, Spark Assimilation, Spark Singularity ; Naël, Aya, Téo, Malo, Yara, Lin, Arun, Mako, Ewan, accents compris.

Disciplines : Basketball, Judo, Soccer (Football en britannique), Rugby, Capoeira, Bajiquan, Muay Thai, Swimming, Golf.

## Noms d’attaques

Ils sont dans les fichiers de langue sous `move.*`. Un nom anglais tient en un à trois mots, se crie, et évoque le geste ou l’élément de l’athlète. On adapte au lieu de traduire (Casse-chevilles → Ankle Breaker, Contre-courant → Riptide), on emploie le mot du sport quand il existe (Flip Turn, Lob Shot, Hole in One), et on garde les noms culturels (Negativa, Roda, Asura, Elastico).
