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
| Saut au stick | Stick Jump | `options.stick_jump` | |
| Commandes | Controls | `options.controls` | |
| Touches | Button Mapping | `options.bindings` | |
| Revanche | Rematch | `battle.rematch` | |
| Terrain, arène | Stage | | |
| Athlète, combattant | Fighter | | |

## Univers

| Français | English | Clé | Emploi |
|---|---|---|---|
| Glamour divin | Divine Glamour | `moves.venus.element` | Le Spark de Venus |
| Pigment (cramoisi, violet, or, turquoise, rose) | Pigment (Crimson, Purple, Gold, Turquoise, Pink) | | Les cinq fards de Venus ; « fard » en français courant |
| Lotus de Venus | Venus's Lotus | `story.pin_venus` | Le pin de son défi |
| Fresque vivante | Living Paint | `moves.alessia.element` | Le Spark d'Alessia |
| Fresque vivante | Living Fresco | `move.living_fresco` | Son spécial bas : le mur d'où sort un bras |
| Le Chef-d’œuvre | The Masterpiece | `move.masterpiece` | Son ultime |
| Crystal Bloom | Crystal Bloom | `super.crystal_bloom` | Super de Venus au volley et au tennis |
| Affresco Volante | Affresco Volante | `super.affresco_volante` | Super d'Alessia au volley et au tennis ; italien, « fresque volante », identique dans les deux langues |
| Projet Chimera | Project Chimera | `sport.chimera` | |
| Chimère-09 | Chimera-09 | `fighter.chimera` | |
| Laboratoire Omega | Omega Laboratory | `stage.laboratory` | |
| Le Divergent | The Divergent | | Jamais écrit dans l’Acte 1 : c’est le secret du joueur |
| L'étincelle qui ne devait pas exister | The Spark That Shouldn't Exist | `story.titre_1` | Titre de l’Acte 1 |
| la Voie (les Martiaux) | the Way (Martial Artists) | | Les quatre familles : le surnom d’abord, le nom officiel à la télé et sur les affiches |
| le Ring (les Pugilistes) | the Ring (Combat Athletes) | | |
| le Stade (les Athlètes) | the Stadium (Athletes) | | |
| l’Atelier (les Créatifs) | the Studio (Creatives) | | Rien à voir avec SPARK STUDIO : toujours « the » |
| une famille | a family | | Jamais « class » ni « house » |
| un Héritier | an Heir | | Les enfants de champions, dans les quatre familles |
| « Quatre familles. Quatre cases. Une seule prison. » | “Four families. Four boxes. One prison.” | | Sans signature dans l’Acte 1 |
| l'Éveil | the Awakening | | L’événement du premier Spark, il y a trente ans ; ne jamais le nommer autrement |
| HISTOIRE | STORY MODE | `story.titre` | |
| Quartier résidentiel | Residential District | `story.zone_residentiel` | |
| Centre-ville | Downtown | `story.zone_centre` | |
| Parc des Disciplines | Disciplines Park | `story.zone_parc` | |
| Quartier scolaire | School District | `story.zone_scolaire` | |
| Vitalité | Vitality | `story.stat_vitalite` | Les six statistiques de l’Histoire |
| Agilité | Agility | `story.stat_agilite` | |
| Spark Pins | Spark Pins | `story.sac_pins` | Jamais traduit ; « pin’s » en français courant |
| Étoile du foyer | Home Star | `story.pin_foyer` | |
| Fragment noir | Black Fragment | `story.pin_null` | L’Acte 1 ne nomme pas NULL |
| Petite pousse | Little Sprout | `story.pin_pousse` | Quête « Le petit tyran » |
| Roi du banc | King of the Bench | `story.pin_banc` | La revanche du banc |
| À mon nom | My Name's On It | `story.pin_prenom` | Devinette de Momoe |
| Livraison express | Express Delivery | `story.pin_express` | Livraison dans les temps |
| Interprète des mers | Sea Interpreter | `story.pin_poisson` | Le pêcheur trop empathique |
| Chaussette retrouvée | Found Sock | `story.pin_chaussette` | Trois chaussettes seules |
| Chat qui dort | Sleeping Cat | `story.pin_chat` | Le collectionneur |
| Étoile en carton | Cardboard Star | `story.pin_carton` | Le faux prodige |
| Lueur d'Emi | Emi's Glow | `story.pin_lanterne` | La disparition |
| Hibou des énigmes | Riddle Owl | `story.pin_hibou` | Toutes les devinettes |
| Chapiteau | Big Top | `story.pin_festival` | Le tournoi du festival, gagné ou perdu |
| Trente-troisième main | Thirty-Third Hand | `story.pin_fresque` | La fresque du festival |
| les Spark Olympiques, les Jeux | the Spark Olympics, the Games | | Tous les ans ; jamais « JO » |
| Festival des Passions | Festival of Passions | `story.zone_festival` | |
| « Chaque être humain possède une passion qui le définit. » | “Every human being has one passion that defines them.” | | La grande phrase de l’acte, toujours mot pour mot |
| Spark Roll | Spark Roll | `options.roll` | Jamais traduit ; le dé à vingt faces de l’Histoire |
| DÉSASTRE ! | DISASTER! | `story.roll_issue_1` | Résultat du Spark Roll |
| RATÉ ! | MISSED! | `story.roll_issue_2` | Résultat du Spark Roll |
| PRESQUE ! | SO CLOSE! | `story.roll_issue_3` | Résultat du Spark Roll |
| RÉUSSI ! | SUCCESS! | `story.roll_issue_4` | Résultat du Spark Roll |
| EXPLOIT ! | AWESOME! | `story.roll_issue_5` | Résultat du Spark Roll |
| CRITIQUE ! | CRITICAL! | `story.roll_issue_6` | Résultat du Spark Roll |
| Spark artificiel | Artificial Spark | | Pas encore dans le jeu |
| Surcharge | Overload | | |
| Le noyau | The Core | | |

Ne se traduisent pas : Hikari, Seichō Academy, Route 01, NULL (jamais prononcé dans l’Acte 1) ; Kanda, Ren, Fiona (Mei jusqu’en décembre 2026 ; `mei` reste son nom dans le code), Kaï, Naoki, Genji Tendo ; FIGHTING SPARK, Spark, Spark Rebirth, Spark Studio, Spark Arcade, Overspark, Spark Assimilation, Spark Singularity ; Naël, Aya, Téo, Malo, Yara, Lin, Arun, Mako, Ewan, Venus, accents compris.

Disciplines : Basketball, Judo, Soccer (Football en britannique), Rugby, Capoeira, Bajiquan, Muay Thai, Swimming, Golf, Cosmetic Magic.

## Noms d’attaques

Ils sont dans les fichiers de langue sous `move.*`. Un nom anglais tient en un à trois mots, se crie, et évoque le geste ou l’élément de l’athlète. On adapte au lieu de traduire (Casse-chevilles → Ankle Breaker, Contre-courant → Riptide), on emploie le mot du sport quand il existe (Flip Turn, Lob Shot, Hole in One), et on garde les noms culturels (Negativa, Roda, Asura, Elastico).
