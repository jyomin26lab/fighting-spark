# Direction vocale

Une fiche par personnage. Tout nouveau personnage a la sienne avant sa première prise. Les répliques, elles, sont dans `voix.json` : texte français et anglais, ce qui est vraiment joué, durée cible, durée réelle, fichier et statut.

Chacun garde la même voix ElevenLabs dans toutes les langues ; l’identifiant est dans `voix.json`.

| Personnage | Caractère | Débit et ton | En anglais |
|---|---|---|---|
| Naël | Décontracté, sûr de lui, charmeur | Souple, un sourire dans la voix | Phrases courtes, argot de terrain léger |
| Aya | Calme, précise, déterminée | Posé, silences tenus | Aucune contraction inutile, jamais d’exclamation |
| Téo | Joueur, spectaculaire, provocateur | Vif, rebondit à la fin | Taquin, contractions partout |
| Malo | Puissant, chaleureux, direct | Grave, simple | Mots courts, sincère même quand il casse un mur |
| Yara | Expressive, libre | Chantant, en rythme | Phrases qui balancent, parfois sans verbe |
| Lin | Maîtrisé, sobre, intimidant | Froid, presque à voix basse | Le moins de mots possible |
| Arun | Intense, honorable | Grave, le respect avant la menace | Verbes d’action, phrases en deux temps |
| Mako | Insaisissable, joueuse, inquiétante | Doux, trop proche | Remarques calmes qui mettent mal à l’aise |
| Ewan | Élégant, calculateur, pince-sans-rire | Lent, poli | Politesse britannique, jamais un mot plus haut |
| Chimère-09 | Froide, artificielle, une émotion perce | Les neuf voix superposées, celle d’Arun plus grave mène | Constats sans contraction (« I have »), sauf quand l’émotion perce (« why can’t I ») |
| Annonceur | Puissant, théâtral, arcade des années 2000 | Lancé, chaque mot net | Majuscules, une seule idée par annonce |

L’annonceur ne parle qu’aux moments importants : choix du combattant et du terrain, départ, écran VS, fin, résultat, moments d’un match de ballon. Une annonce coupe la précédente.

### Mode Histoire

Aucune de ces voix n’est enregistrée. Ces fiches servent au jeu des textes aujourd’hui, à la distribution demain. Ren, Mei et Kaï ont de 12 à 14 ans : des voix jeunes, naturelles, jamais minaudées.

| Personnage | Caractère | Débit et ton | En anglais |
|---|---|---|---|
| Dr Sora Kanda, 45 ans | Bienveillant, passionné, un peu maladroit | S’emballe, se reprend, rit de lui-même | Phrases qui bifurquent, « well », « right, right » |
| Maman | Enjouée, plus impatiente que son enfant | Rapide, tendre dessous | Chaleureuse, taquine, contractions |
| Ren, 13 ans | Enthousiaste, bavard, maladroit | Vif, s’essouffle, finit trop haut | Familier, exclamations, jamais d’argot daté |
| Mei, 12 ans | Calme, observatrice, déterminée | Posé, une pause avant ce qui compte | Phrases complètes, peu de contractions |
| Kaï, 14 ans | Fier, discipliné, un peu arrogant | Sec, bref, ne hausse jamais le ton | Constats courts ; le respect s’entend, il ne se dit pas |
| Mme Hoshi (accueil) | Efficace, souriante | Net, enchaîne les renseignements | Formules d’accueil simples |
| Agents masqués | Professionnels, sans colère | Bas, plat, légèrement filtré par le masque | Vocabulaire technique, aucune menace criée |
| Léo, l’élève de la ruelle | Effrayé | Court, voix qui casse | « Help! », rien de plus long |
| Habitants | Un trait chacun, tiré de son Spark | Conversation de tous les jours | Une réplique, deux au plus |

Les coachs gardent leur voix et leur fiche ci-dessus ; à l’académie, ils parlent plus bas qu’en combat.

## Prononciation

Les noms des athlètes et SERVICE, SMASH, GOAL, READY… sont des prises communes aux deux langues. Si un nom revient dans une phrase, écris-le ainsi dans `joue` :

| Nom | À entendre |
|---|---|
| Naël | na-èl, deux syllabes |
| Téo | té-o |
| Yara | ya-ra |
| Arun | a-roune |
| Mako | ma-ko |
| Seichō | sé-i-tcho, le o tenu |
| Hikari | hi-ka-ri |
| Kaï | ka-i en français, « kye » en anglais |
| Ewan | é-ouane en français, you-un en anglais |
| Bajiquan | ba-dji-tchuan |
| K.-O. | « Kaho » en français, « K.O. » en anglais |

## Refaire ou ajouter une réplique

1. Dans `voix.json`, change `fr`, `en`, ou `joue` si la voix doit lire autre chose que le sous-titre (`[ton]` entre crochets, points de suspension pour ralentir).
2. `python sons/generer.py` avec la variable ELEVENLABS_API_KEY : seule la prise dont le texte a changé est refaite, et son statut repasse à « à écouter ».
3. Écoute-la, puis écris « validé » dans `statut`.
4. `node tests/langues.cjs` vérifie le fichier, la durée et l’événement qui la déclenche.

Une réplique trop longue se reformule ; on n’accélère pas la voix.
