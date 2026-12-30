# Direction vocale

Une fiche par personnage. Tout nouveau personnage a la sienne avant sa première prise. Les répliques, elles, sont dans `voix.json` : texte français et anglais, ce qui est vraiment joué, durée cible, durée réelle, fichier et statut.

Chaque combattant a deux interprètes : sa voix d’origine, qui parle la langue de son pays, et celle des doublages français et anglais. Les deux sont dans `voix/distribution.js`, avec la langue, l’accent et les réglages. Aucune n’imite une personne réelle.

## Voix d’origine

| Personnage | Origine | Langue | Voix | À jouer |
|---|---|---|---|---|
| Naël | Brooklyn, New York | Anglais américain | Carter | Détendu, provocateur, l’énergie du basket de rue |
| Aya | Kyoto | Japonais poli, « おおきに » pour seule touche locale | Honoka | Douce et maîtrisée ; cris courts, précis |
| Téo | Buenos Aires | Espagnol rioplatense, vos | Agus | Un peu arrogant ; célèbre comme au stade |
| Malo | Toulouse | Français du Sud-Ouest (« boudu », « té », « hé ») | Bass, aussi pour le doublage français | Très grave, sérieux ; la chaleur est en dessous |
| Yara | Salvador de Bahia | Portugais du Brésil (« oxe », « vixe ») | Raquel | Solaire, malicieuse, en rythme |
| Lin | Cangzhou, Hebei | Mandarin | Haoran | Posé, autoritaire ; quatre caractères suffisent |
| Arun | Bangkok | Thaï | Dara | Grave, calme ; explose sur les coups puissants |
| Mako | Sydney | Anglais australien | Kailey | Lumineuse, joueuse ; jamais de folklore |
| Ewan | St Andrews | Anglais d’Écosse (« aye », « wee ») | Ewan | Sarcastique et poli ; phrases courtes |
| Venus | Colombo, Sri Lanka | Anglais sri-lankais, « Aiyo » pour seule touche locale | Venus (voix créée pour elle, essai 3 choisi par Alexandre) | Élégante, amusée, jamais pressée ; la même interprète double le français et l’anglais |
| Alessia | Florence | Italien | Francesca | Chaleureuse, sûre d’elle, l’œil de l’artiste ; la même interprète double le français et l’anglais |
| Chimère-09 | Inconnue | Celle du doublage | Les neuf voix | Chuchote dans les langues de ceux qu’elle a absorbés |

Limites connues : la bibliothèque ElevenLabs n’a ni voix de Toulouse ni voix de Bahia. Bass a un français sans accent marqué, Raquel un brésilien plus neutre ; leurs tournures portent la région.

Une version d’origine n’est pas une traduction : même intention, même longueur, dans les mots qu’un natif choisirait. Deux expressions locales au plus dans une phrase.

## Caractères

| Personnage | Caractère | Débit et ton | En anglais |
|---|---|---|---|
| Naël | Décontracté, sûr de lui, charmeur | Souple, un sourire dans la voix | Phrases courtes, argot de terrain léger |
| Aya | Calme, précise, déterminée | Posé, silences tenus | Aucune contraction inutile, jamais d’exclamation |
| Téo | Joueur, spectaculaire, provocateur | Vif, rebondit à la fin | Taquin, contractions partout |
| Malo | Puissant, chaleureux, direct | Très grave, sérieux, simple | Mots courts, sincère même quand il casse un mur |
| Yara | Expressive, libre | Chantant, en rythme | Phrases qui balancent, parfois sans verbe |
| Lin | Maîtrisé, sobre, intimidant | Froid, presque à voix basse | Le moins de mots possible |
| Arun | Intense, honorable | Grave, le respect avant la menace | Verbes d’action, phrases en deux temps |
| Mako | Insaisissable, joueuse, inquiétante | Doux, trop proche | Remarques calmes qui mettent mal à l’aise |
| Ewan | Élégant, calculateur, pince-sans-rire | Lent, poli | Politesse britannique, jamais un mot plus haut |
| Venus | Élégante, taquine, sûre de son goût | Posé, souriant ; elle ne crie que son ultime | Phrases courtes et polies, l’ironie sans méchanceté |
| Alessia | Patiente, fière de son travail ; regarde l’adversaire comme un modèle | Posé, chantant, un éclat de rire quand le mur est fini | Phrases courtes, un mot d’italien de temps en temps |
| Chimère-09 | Froide, artificielle, une émotion perce | Les neuf voix superposées, celle d’Arun plus grave mène | Constats sans contraction (« I have »), sauf quand l’émotion perce (« why can’t I ») |
| Annonceur | Puissant, théâtral, arcade des années 2000 | Lancé, chaque mot net | Majuscules, une seule idée par annonce |

L’annonceur ne parle qu’aux moments importants : choix du combattant et du terrain, départ, écran VS, fin, résultat, moments d’un match de ballon. Une annonce coupe la précédente.

### Mode Histoire

Aucune de ces voix n’est enregistrée, sauf celles des coachs. Ces fiches servent au jeu des textes aujourd’hui, à la distribution demain. Ren, Fiona et Kaï ont de 12 à 14 ans : des voix jeunes, naturelles, jamais minaudées.

| Personnage | Caractère | Débit et ton | En anglais |
|---|---|---|---|
| Dr Sora Kanda, 45 ans | Bienveillant, passionné, un peu maladroit ; explique tout simplement et avec plaisir | Chaleureux, s’emballe, rit de lui-même quand il a trop parlé | Phrases qui bifurquent, « well », « right, right » |
| Maman | Enjouée, plus impatiente que son enfant | Rapide, tendre dessous | Chaleureuse, taquine, contractions |
| Ren, 13 ans | Enthousiaste, bavard, maladroit. Parle davantage quand il a peur ; recalé l’an dernier, revenu quand même ; son ballon a ses humeurs | Vif, s’essouffle, finit trop haut ; l’aveu passe en vitesse, comme une blague | Familier, exclamations, jamais d’argot daté |
| Fiona, 12 ans | Curieuse, attentive, taquine avec Ren. Voit la couleur des Sparks et remarque ce que les autres ratent (« T’as remarqué ça ? ») | Décontracté, comme avec des amis ; plus bas quand quelque chose l’inquiète | Familier, contractions, « you guys », jamais d’argot daté |
| Kaï, 14 ans | Fier, discipliné, un peu arrogant. Compte tout ; a attendu quatre ans son étincelle ; dit « toi » jusqu’au soir où il prononce le prénom | Sec, bref, ne hausse jamais le ton ; sur le toit, plus bas encore, presque pour lui | Constats courts ; le respect s’entend, il ne se dit pas |
| Mme Hoshi (accueil) | Efficace, souriante | Net, enchaîne les renseignements | Formules d’accueil simples |
| Mme Aoki (Ms. Aoki), directrice, 60 ans | Ancienne arbitre. Discours très courts ; a déjà vu tous les tours | Grave, posée, une pause au lieu d’un point d’exclamation | Phrases de cinq mots |
| Genji Tendo, 46 ans | Exigeant, maladroit ; croit que se taire, c’est faire confiance | Bas, lent, s’arrête avant la phrase qui compte | Aucune contraction |
| Naoki, 12 ans | Dormant, court chaque matin, donne l’heure exacte de tout | Précis, un peu essoufflé ; se tait quand on parle de Spark | Chiffres et faits, puis une phrase nue |
| Alessia Moretti, artiste, invitée du festival | Grande voix, grands gestes, fait peindre ceux qui « ne savent pas » | Rit avant la fin de ses phrases ; se pose net devant le mur fini | Chaleureuse, léger chant italien, jamais caricatural |
| Le visiteur | Le plus poli de la ville ; pose des questions et écoute vraiment | Doux, égal ; ce n’est jamais une menace | Vouvoiement rendu par des formules soignées |
| L’agent au brouilleur (???) | Vingt ans, génie, veut voir ce que ça fait | Vif, ravi, tête ailleurs ; pas méchant | Coupe ses phrases |
| Solène (Solene), Basile, élèves du club de course | Elle lit le règlement et le regrette ; lui sprinte et s’écroule | Elle nette, puis basse ; lui à bout de souffle | Dry ; breathless |
| Agents masqués | Professionnels, sans colère | Bas, plat, légèrement filtré par le masque | Vocabulaire technique, aucune menace criée |
| Léo (Leo), l’élève de la ruelle, 11 ans | Effrayé d’abord, puis reconnaissant et fier d’avoir tenu bon | Court, voix qui casse ; le souffle revient quand on l’aide | « Help! », puis des phrases d’enfant, simples |
| Le chauffeur du bus scolaire (Bus Driver) | Bonhomme, a tout vu, attend rarement et ne le regrette jamais | Grave, chantant, par-dessus le moteur | « Hop in, hop in! », rond et tranquille |
| Habitants | Un trait chacun, tiré de son Spark ; fiches ci-dessous | Conversation de tous les jours | Une à quatre phrases courtes |

#### Les habitants de Hikari Town

Une ligne par habitant, ou par duo quand l’un répond à l’autre. L’humour se joue au premier degré : personne ne sait qu’il est drôle. Entre parenthèses, le prénom anglais quand il change. Colonne « Anglais » : ce qui remplace un effet français qui ne passe pas.

| Personnage | Voix et jeu | En anglais |
|---|---|---|
| **Résidentiel** | | |
| Mme Moreau (Mrs. Moreau) | La cinquantaine, chaude, rit de ses propres histoires | Voisine de toujours, « well, now » |
| Kenzo | Livreur jeune, essoufflé, serviable | Contractions, débit haché |
| Tomi | 10 ans, dramatise tout, ballon au pied | Grands mots, petite voix |
| Théo (Theo) | 9 ans, sérieux comme un savant, gêné par son Spark | Vocabulaire précis, trop pour son âge |
| Léon (Leon) | 15 ans, fier de son dragon, jamais du feu qu’il met | Faux détachement |
| Eliott | 14 ans, chuchote, cherche du réseau comme de l’eau | Très sérieux, aucun second degré |
| Fumi | 78 ans, lente, malicieuse, se souvient d’avant l’Éveil | Phrases simples, jamais plaintive |
| Odette | La soixantaine, parle à son chien plus qu’aux gens | Ton de confidence |
| Hubert | Jardinier retraité, bougon tendre | Bref, marmonné |
| Sören (Soren), Samir, Yuna | L’ami qui attend, au téléphone ; le père calme ; la fille de 8 ans qui a peur et le cache | Yuna : questions courtes |
| Hugo, Jo | 11 ans, se coupent la parole, impatients | Même débit, deux hauteurs |
| Nils | 10 ans, déçu de son test, voix basse | Aucune larme, des silences |
| Matteo | Ancien de la Seichō, 24 ans, posé, sans nostalgie appuyée | Conseils courts |
| Ginette | 70 ans, raconte son premier test comme une aventure | Conteuse, s’arrête au bon moment |
| Edgar | Scientifique derrière ses caisses, étouffé, poli | Voix couverte, « pardon me » |
| Lili, Oscar | 7 et 8 ans, règles inventées en cours de jeu | Débit de cour de récré |
| **Centre-ville** | | |
| Haru, Sana, Kimi | Élèves : l’anxieux en avance ; celle qui retient tout, sèche ; celle qui répète son exposé | Sana : constat, jamais méchante |
| Armand, Lucette, Prosper | Marcheurs du soir : digne ; distraite, douce ; compte ses pas à mi-voix | Prosper : « shh » très poli |
| Rick | Joggeur qu’on croise partout, essoufflé, ravi | Phrases coupées par le souffle |
| Kei | Livreuse, ultra-rapide, sympathique | Débit double, articulation parfaite |
| Anselme | Boulanger, grave, farine et fierté | Lourd, chaleureux |
| Rosa | Fleuriste, vive, directe | Franche, rieuse |
| Bo | Restaurateur, nourrit d’abord, parle ensuite | Ordre gentil : « Eat. » |
| Otis | Disquaire, grave, tout est musique | Rythme swingué |
| Milan | Vendeur high-tech, murmure des secrets industriels | Jargon assumé |
| Tao | Vidéaste, 16 ans, parle à son téléphone | Énergie de vidéo, puis voix normale hors caméra |
| Momoe | Mime qui finit toujours par parler | Pause, puis très vite |
| Pluvio (Drizzle) | 13 ans, un nuage à lui, résigné et doux | Le nom porte la blague |
| Gontran | Fausse statue, parle sans bouger les lèvres | Dents serrées |
| Ottoline | Énigmatique, précise, ravie qu’on se trompe | Diction impeccable |
| Yann | En pause déjeuner, épuisé, gentil | Soupirs, pas de plainte |
| Brune | Police municipale, neutre, voit les mensonges | Calme, une pause avant de conclure |
| Greta, Lars | Touristes, accent léger, jamais caricaturé | Accent nordique très léger |
| Bettina, Joris | Elle parle, il ne finit pas ses phrases | Elle enchaîne sur ses mots |
| Salomé (Salome) | Inquiète pour sa sœur, baisse la voix | Aucune théorie, des faits |
| Edwige, Fausto, Ilyes, Amparo | Clients : piquante ; expert en pastèques ; attend depuis l’hiver ; compte ses légumes | Une humeur chacun |
| Boris, Agathe | En retard avec assurance ; bavarde juridique | Agathe : énumérations |
| Colette, Raoul, Ondine | Voyante de comptoir ; mari patient ; romancière sèche | Ondine : ironie basse |
| Noé (Noe), Gisèle (Gisele) | Lecteur absorbé ; cliente bavarde | Noé chuchote |
| **Rencontrés en chemin** | | |
| Tim | 8 ans, court après son ballon, essoufflé, poli quand il y pense | Petite voix, phrases courtes |
| Livreur | La trentaine, trop de colis, garde le moral | Essoufflé, bonne humeur têtue |
| Aki, Sora | Deux rivaux de trottoir : elle provoque, il compte les points | Se répondent du tac au tac |
| Monsieur Paul (Mr. Paul) | La soixantaine, gourmand, prend les gobelets très au sérieux | Digne, un peu forain |
| Luna | 9 ans, rêveuse, son cerf-volant d’abord | Douce, vite émerveillée |
| Zoé (Zoe), Basile (Basil) | Elle filme et dirige ; il recommence sans se plaindre | Zoé : énergie de tournage |
| **Plage de Hikari** | | |
| Barnabé (Barnabe) | Pêcheur au grand cœur, s’excuse auprès des poissons, puis s’ouvre | Tendre, grave, fragile au début |
| Noa | Sauveteuse, franche, ironique | Phrases courtes, pro |
| Fernand | Baigneur en hiver comme en été, joyeux, claque des dents | Dents qui claquent, sans gag |
| Morgan | Dort en parlant | Bâillements, lent |
| Ismaël (Ismael) | Vieux marin du phare, conteur | Rocailleux, aucune imitation de pirate |
| Enzo, Cléa (Clea) | Il s’entraîne et rate ; elle commente | Cléa : commentatrice sportive |
| Hélène (Helene), Anatole | Vieux couple, désaccord sur l’horizon | Répliques sèches, tendres |
| Suzie | 6 ans, architecte de château | Autorité totale |
| **Route 01** | | |
| Walter | Perdu avec sa carte, toujours optimiste | Politesse sans fin |
| Lise, Omar | Randonneurs ; elle raconte, il confirme | Omar : un mot à la fois |
| Astrid | Cartographe, méthodique, étonnée | Précise, puis émerveillée |
| Igor | Chauffeur routier, a vu quelque chose | Bas, regarde ailleurs |
| Philippa | Parle aux champignons, douce, étrange | Lent, amical |
| Anouk | En retard, court sur place | Tout sur un souffle |
| Ulysse (Ulysses) | Combattant de 70 ans, courtois | Chaque mot pesé |
| Blaise, Titus, Marius, Jordan | Pagayeur bourru ; joueurs, un ami, un trait | Conversation de bord de terrain |
| Sven, Paloma | Il compte mal, elle a mal partout | Elle : épuisée, pince-sans-rire |
| **Parc des Disciplines** | | |
| Mamie Tanaka (Granny Tanaka) | 81 ans, minuscule, connaît tous les coups | Douceur, puis une seconde d’acier |
| Bram, Sol, Iris | Le roc poli ; la survoltée ; la danseuse moqueuse | Trois rythmes : lent, haché, glissé |
| Zed | Faux prodige, voix de scène, puis vraie voix | Changer de voix à l’aveu |
| Pia, Nour | Témoins : technicienne curieuse ; discrète | Nour : presque inaudible |
| Mirabelle | 12 ans, artiste, s’emballe | Superlatifs sincères |
| Gribouille (Scribble) | Cheval dessiné : pas de voix, un bruit de crayon | |
| Achiko | Joueuse d’échecs, froide, bonne perdante | Net, sans émotion apparente |
| Momo | Collectionneur, 9 ans, négocie comme un adulte | Vocabulaire de vendeur |
| Titouan | 8 ans, secrets de cachettes | Chuchoté |
| Célestin (Celestin) | Promeneur âgé, a noté l’heure du fourgon | Doute de lui, pas de ce qu’il a vu |
| Léopold (Leopold) | Deuxième de la course, s’en remet mal | Digne, blessé |
| Basil, Kofi, Bilal, Ada, Milo | Joueurs du parc : décalé d’un jour ; parle à son ombre ; prudent ; lucide ; saute d’abord | Un trait, jamais deux |
| Rin, Gaël (Gael), Dai | Trio d’élèves de Lin : droite, milieu, gauche | Se répondent sans pause |
| Clarisse, Pio, Achille | Pique-nique ; Pio a 6 ans et croit tout | Pio : émerveillé |
| **Quartier scolaire** | | |
| Léandre (Leander), Joachim | Jumeaux d’humour, enchaînent sans se regarder | Leur rythme fait la blague |
| Tibo | Persuadé que le mur a un passage, technique | Vocabulaire de speedrunner |
| Nox | Mystérieux pour rien, grave forcé | Voix qui retombe à la fin |
| Satomi, Emi | La mère, contrôlée jusqu’aux retrouvailles ; la fille de 8 ans, courageuse | Rien de larmoyant |
| Inès (Ines) | Journal du collège, vive, protège ses sources | Débit de reporter |
| Perpetua | La dame aux chats, tendre, théâtrale | Parle aux chats en premier |
| Célestine (Celestine) | Papetière, amoureuse des timbres | Précise |
| Dolores | Compte les marches, essoufflée, têtue | Chiffres en apnée |
| Cléo (Cleo), Bastien, Pola, Timothé (Timothe) | Camarades : sérieuse ; désinvolte ; observatrice ; s’étire trop | Ton de fin de cours |
| **Seichō Academy** | | |
| Hina | 11 ans, douce, se reprend vite | Jamais plaintive |
| Goro | 14 ans, gros bras, voix qui casse à l’aveu | Dur, puis embarrassé |
| Takumi | Remplaçant éternel, résigné, puis heureux | Sourire dans la voix |
| Lila | Révise à voix haute, pédagogue | Fiches de révision |
| Vasco | Sèche les cours, complice | Chuchote, regarde autour |
| Zélie (Zelie) | Supportrice, crie en murmurant | Aigu contenu |
| Augustin | Vend les biscuits du club, trop honnête | Mauvais vendeur, bon garçon |
| Mme Durand (Ms. Durand) | Professeure de sport, voix de stade | Projette, sans agressivité |
| M. Loïc (Mr. Loic) | Jardinier, lent, observe tout | Peu de mots |
| Rémi (Remi), Tess, Corentin | Concours d’immobilité : l’un parle, l’autre s’entraîne, le dernier marmonne | Corentin : lèvres fermées |
| Rosalie, Balthazar, Maëlle (Maelle) | Rumeurs : elle amplifie, il brode, la troisième tranche | Chaque version plus grosse |
| Noam, Lucine, Octave | Années mélangées ; Lucine cache une peur | Lucine : légère, puis un blanc |
| Lazare, Bertille, Ivo, Prune | Sportifs dans l’allée : épuisé, distraite, appliqué, fonceuse | Souffle court |
| Clovis, Mahé (Mahe), Yaël (Yael) | Footballeurs : tireur, gardien oublié, casseuse de vitres | Mahé : reconnaissant qu’on lui parle |
| Elio, Manon, Sacha, Abel, Fleur | Judokas d’Aya, chuchotent pour ne pas se faire voir | Chuchoté |
| Ruben, Sidonie, Barnabas | Club de théâtre, tout est déclamé | Shakespeare de cour d’école |
| Aubin, Capucine, Wassim, Dune | En classe, à voix basse | Curieux, 12 ans |
| Melchior, Apolline, Edmond, Jeanne | Table des Sparks inutiles, autodérision heureuse | Fierté de club |
| Marin | Cherche sa salle depuis des mois, philosophe | Las et serein |
| Issa, Loan, Ambre, Teiki | Gymnase et dojo : l’écho, le panier qui penche, le kata, la posture | Dojo : à voix basse |
| Côme (Cosmo), Solal | Footballeurs, parlent en courant | Appels de balle |
| Elouan | Fait visiter, voix de guide | Guide touristique |
| Virgile (Virgil), Hedwige, Tancrède (Tancred) | Coureurs de piste : persuadé de gagner, amusée, dernier et fier | Essoufflés, chacun son débit |
| **Les quatre familles** | | |
| Shion, délégué de la Voie | 16 ans, très poli, drôle sans le chercher | Phrases entières, presque aucune contraction |
| Maxence, délégué du Ring | 16 ans, parle comme on appelle quelqu’un de l’autre côté de la rue | Fort et tendre |
| Clémence (Clemence), déléguée du Stade | 15 ans, franche, un peu lasse qu’on la croie riche | Dry, puis un vrai sourire |
| Noémie (Naomi), déléguée de l’Atelier | 15 ans, trois idées par phrase, s’excuse vite | Rapide, se coupe elle-même |
| Swann | 13 ans, doux et précis, s’anime dès qu’on parle de fil | Léger, jamais plaintif |
| Cassius | 16 ans, frime devant les autres, voix plus basse quand il dit la vérité | Deux voix : la bande, puis seul |
| Dylan | 15 ans, suit la blague, puis la regrette | Traînant, puis gêné |
| M. Marceau (Mr. Marceau) | Ancien champion, lent, cherche ses mots avec son fils | Grave, une émotion retenue |
| Honoré (Honore) et Raymond | Vieux amis qui se disputent : l’un solennel, l’autre bourru | Bickering, jamais méchant |
| Romy, Ousmane, Judith | 13 et 14 ans : elle s’emballe, il répond à plat, elle hésite puis ose | Trois débits bien différents |
| Maud | 17 ans, timide, rit d’elle-même | Doux, s’essouffle quand elle est heureuse |
| Axel | 18 ans, star bon perdant, grand rire | Easygoing, généreux |
| Ludivine | Journaliste, marche en parlant | Débit de radio |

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
| Venus | vé-nusse en français, « vee-nus » en anglais |
| Alessia | a-lé-ssia, accent sur le « lé », dans les deux langues |
| Bajiquan | ba-dji-tchuan |
| K.-O. | « Kaho » en français, « K.O. » en anglais |

## Refaire ou ajouter une réplique

1. Dans `voix.json`, change `fr`, `en`, `vo` (langue d’origine), ou `joue` si la voix doit lire autre chose que le sous-titre (`[ton]` entre crochets, points de suspension pour ralentir).
2. `python sons/generer.py` avec la variable ELEVENLABS_API_KEY : seule la prise dont le texte a changé est refaite, et son statut repasse à « à écouter ».
3. Écoute-la, puis écris « validé » dans `statut`.
4. Pour les cris, supprime la prise dans `sons/originaux/cris/` : elle est refaite puis coupée aux silences.
5. `node tests/langues.cjs` vérifie le fichier, la durée et l’événement qui la déclenche.

Une réplique trop longue se reformule ; on n’accélère pas la voix.
