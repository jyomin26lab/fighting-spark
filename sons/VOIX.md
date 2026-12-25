# Direction vocale

Une fiche par personnage. Tout nouveau personnage a la sienne avant sa première prise. Les répliques, elles, sont dans `voix.json` : texte français et anglais, ce qui est vraiment joué, durée cible, durée réelle, fichier et statut.

Chaque combattant a deux interprètes : sa voix d’origine, qui parle la langue de son pays, et celle des doublages français et anglais. Les deux sont dans `voix/distribution.js`, avec la langue, l’accent et les réglages. Aucune n’imite une personne réelle.

## Voix d’origine

| Personnage | Origine | Langue | Voix | À jouer |
|---|---|---|---|---|
| Naël | Brooklyn, New York | Anglais américain | Carter | Détendu, provocateur, l’énergie du basket de rue |
| Aya | Kyoto | Japonais poli, « おおきに » pour seule touche locale | Honoka | Douce et maîtrisée ; cris courts, précis |
| Téo | Buenos Aires | Espagnol rioplatense, vos | Agus | Un peu arrogant ; célèbre comme au stade |
| Malo | Toulouse | Français du Sud-Ouest (« boudu », « té », « hé ») | Remy | Grave, chaleureux ; le rire vient facilement |
| Yara | Salvador de Bahia | Portugais du Brésil (« oxe », « vixe ») | Raquel | Solaire, malicieuse, en rythme |
| Lin | Cangzhou, Hebei | Mandarin | Haoran | Posé, autoritaire ; quatre caractères suffisent |
| Arun | Bangkok | Thaï | Dara | Grave, calme ; explose sur les coups puissants |
| Mako | Sydney | Anglais australien | Kailey | Lumineuse, joueuse ; jamais de folklore |
| Ewan | St Andrews | Anglais d’Écosse (« aye », « wee ») | Ewan | Sarcastique et poli ; phrases courtes |
| Chimère-09 | Inconnue | Celle du doublage | Les neuf voix | Chuchote dans les langues de ceux qu’elle a absorbés |

Limites connues : la bibliothèque ElevenLabs n’a ni voix de Toulouse ni voix de Bahia. Remy a l’accent méridional, Raquel un brésilien plus neutre ; leurs tournures portent la région.

Une version d’origine n’est pas une traduction : même intention, même longueur, dans les mots qu’un natif choisirait. Deux expressions locales au plus dans une phrase.

## Caractères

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

Aucune de ces voix n’est enregistrée, sauf celles des coachs. Ces fiches servent au jeu des textes aujourd’hui, à la distribution demain. Ren, Mei et Kaï ont de 12 à 14 ans : des voix jeunes, naturelles, jamais minaudées.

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

1. Dans `voix.json`, change `fr`, `en`, `vo` (langue d’origine), ou `joue` si la voix doit lire autre chose que le sous-titre (`[ton]` entre crochets, points de suspension pour ralentir).
2. `python sons/generer.py` avec la variable ELEVENLABS_API_KEY : seule la prise dont le texte a changé est refaite, et son statut repasse à « à écouter ».
3. Écoute-la, puis écris « validé » dans `statut`.
4. Pour les cris, supprime la prise dans `sons/originaux/cris/` : elle est refaite puis coupée aux silences.
5. `node tests/langues.cjs` vérifie le fichier, la durée et l’événement qui la déclenche.

Une réplique trop longue se reformule ; on n’accélère pas la voix.
