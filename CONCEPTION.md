# Développer FIGHTING SPARK

Ouvre index.html pour essayer les modifications. Depuis ce dossier, avec Node 26 et Chrome pour les contrôles du rendu, sans installer de paquet supplémentaire, exécute les commandes suivantes.

```powershell
node tests/duel.cjs
node tests/histoire.cjs
node tests/habitants.cjs
node tests/bagarreurs.cjs
node tests/histoire.mjs 2 0
node tests/cinematiques.cjs
node tests/collisions.cjs
node tests/equite.cjs
node tests/input.cjs
node tests/commandes.cjs
node tests/smashs.cjs
node tests/poses.cjs
node tests/attaques.cjs
node tests/sauts.cjs
node tests/gardes.cjs
node tests/lisibilite.cjs
node tests/club.cjs
node tests/replay.cjs
node tests/balance.cjs --json
node tests/guide.cjs
node tests/renaissance.cjs
node tests/sound.cjs --browser
node tests/lumiere.cjs
node tests/interface.cjs
node tests/ultime.cjs
node tests/langues.cjs
node tests/doublage.cjs
node tests/coiffures.cjs
node tests/etoffes.cjs
node build.mjs
node tests/browser.mjs 720 dist
node tests/browser.mjs 1080 dist
node tests/browser.mjs 900
```

Le test du navigateur utilise un profil temporaire et le protocole de débogage local de Chrome. La variable CHROME peut désigner un exécutable différent. Le fichier autonome est produit automatiquement à partir de la même base. Modifie uniquement les sources avant de relancer la construction.

tests/equite.cjs rejoue chaque affiche en échangeant les joueurs. Dans duel.js, toute étape où un athlète peut modifier l’autre passe par both : les deux partent du même instant, puis leurs effets se cumulent.

## Interface : montrer, ne pas expliquer

Règle permanente, valable pour toute fonctionnalité à venir :

- **Une mécanique n’apporte pas son texte.** Ajouter une mécanique n’ajoute ni texte, ni bandeau, ni notification, ni jauge. Elle peut très bien n’avoir aucun élément d’interface.
- **Jamais de texte pour prouver qu’une fonctionnalité existe.**
- **Dans l’ordre** : le corps de l’athlète, le terrain, le son, la caméra, une icône dans un élément déjà présent, et le mot en dernier recours. L’effet reste proportionné à l’importance de l’action.
- **Avant d’écrire un mot**, se demander s’il est indispensable, si l’image, le son ou l’animation le disent déjà, si une icône suffit, si sa place est dans la fiche (`moveSheet`), le guide ou l’entraînement. L’espace vide est voulu.
- **Mots gardés** : READY, SET, GO!, GAME!, TIME!, SUDDEN DEATH, VICTOIRE, PAUSE, les buts, et les fautes que l’image ne montre pas. Ils passent par `moment` (ui.js), courts, animés, avec leur son.
- **Hiérarchie du HUD** : dégâts, portrait, vies, ressource et jauge Spark, nom, joueur. Texte cerné d’encre (`outlined`), pas de cadre ni de fond derrière. Les têtes des vies sont découpées avec le portrait (`headIcons`, camera.js) : un nouvel athlète les a sans rien ajouter, si sa tête s’appelle `visage`. L’événement `ready` part quand une jauge se remplit (main.js) : son et éclat en découlent.
- **Niveaux** (`cfg.hud`) : 0 MINIMAL, 1 STANDARD (défaut), 2 DÉTAILLÉ, 3 ENTRAÎNEMENT. Un texte de combat qui aide à comprendre passe par `rich()`. Une donnée technique s’ajoute à `infoNames` et passe par `shown(k)`.
- **Accessibilité** : sous-titres, flashs réduits, secousses, vibrations et rappels de touches utiles restent.
- **Contrôle** : `node tests/interface.cjs` joue trente duels et refuse tout texte hors liste en MINIMAL et en STANDARD. S’il échoue après un ajout, c’est l’ajout qu’il faut revoir, pas la liste.
- **Vignettes des arènes** : après un nouveau terrain, ouvrir le jeu avec `#vignettes` et remplacer vignettes-data.js.

## Direction artistique : chaque détail est choisi

Règle permanente, valable pour tout décor et tout personnage à venir. On doit pouvoir reconnaître le jeu sur une capture, sans son logo.

- **Tout nouveau lieu possède** : une identité artistique, une palette cohérente, une architecture reconnaissable, une logique de construction, une histoire racontée par le décor, une composition visuelle, des détails qui n’existent que là, une silhouette intéressante, une raison d’exister dans cet univers.
- **Tout nouveau personnage possède** : une silhouette reconnaissable, une personnalité, une posture, des gestes distinctifs, des expressions travaillées, une manière à lui d’aborder les autres.
- **Rien de générique pour remplir.** Un objet est là parce que quelqu’un l’a posé. Avant de construire, écrire en une phrase qui vit ici et ce qui vient de s’y passer ; cette phrase reste en tête de la fonction du lieu.
- **Trois plans** : un premier plan qui encadre, un plan principal, un arrière-plan avec un repère. On compose depuis la vraie caméra du joueur, pas depuis une vue d’ensemble.
- **Matière** : textures dessinées de 64 à 256 pixels (`matieres.js`), couleurs par sommet, jamais de photo ni de grande surface unie.
- **Lumière** : un profil par lieu dans lumiere.js. Un vêtement blanc garde ses plis. L’image tient avec le filtre cathodique et sans lui.
- **Mise en scène** : aucune tête coupée, aucun visage sous le dialogue, rien qui traverse l’objectif. La caméra change pour une émotion ou une action, pas à chaque phrase. Un geste de scène avance avec la scène (`yield`), jamais avec l’affichage.
- **Images peintes** : toute nouvelle image suit la bible `assets/BIBLE.md` et passe par `assets/atelier.py`. Une image n’est finie que vue en jeu, à la vraie distance, avec et sans filtre cathodique.
- **Méthode** : une zone à la fois. Capture avant, intention, travail, capture après, comparaison, corrections. Une zone finie vaut mieux que sept ébauches.

## Langues : tout existe en français et en anglais

Règle permanente, valable pour toute fonctionnalité à venir :

- **Aucun texte vu par le joueur n’est écrit dans le code.** On ajoute une clé dans `locales/fr.js` et `locales/en.js`, puis on l’affiche avec `tr('clé')`. Les tables du jeu (coups, arènes, options) ne gardent que la clé.
- **Tout nouveau texte arrive en français et en anglais, dans la même modification.** Si le britannique diffère, une ligne dans `locales/en-GB.js`.
- **Toute nouvelle réplique a son script français et anglais, et celui de sa langue d’origine pour un combattant,** dans `sons/voix.json`, avec sa durée cible et son événement. Tout nouveau personnage a sa fiche dans `sons/VOIX.md`.
- **Les termes et les noms d’attaques suivent `locales/GLOSSAIRE.md`.**
- **Traduire n’ajoute rien à l’écran** : ni bandeau, ni description. Une traduction trop longue se reformule ; on ne réduit pas la police.
- **Le duel ne connaît pas la langue.** Il ne lit et ne compare que des identifiants et des clés, jamais un texte. Les sauvegardes non plus.
- **Contrôle** : `node tests/langues.cjs` refuse une clé manquante, vide ou inconnue, des variables différentes, du français resté dans l’anglais ou écrit dans le code, une voix absente, trop longue ou sans événement, et un glossaire qui contredit le jeu.

`tr('rules.stocks_n',{n:2})` remplace `{n}`, écrit le nombre comme dans la langue et choisit entre `.one` et `.other`. Une valeur que le duel doit nommer s’écrit `'move.implosion_n|3'`. Écris la phrase entière dans la clé ; ne colle jamais deux morceaux traduits. `formatLocalizedNumber` et `formatLocalizedTime` servent aux nombres et aux durées, `getLocalizedVoice(personnage, 'name' ou 'intro')` donne la prise d’un personnage.

La langue des textes (`cfg.lang`), celle des voix (`cfg.voice`) et les sous-titres (`cfg.subs`) sont indépendants. Tant que le joueur n’a rien choisi, le navigateur décide : français pour les francophones, anglais pour tous les autres. Seules les voix de la langue choisie sont décodées.

**Voix des combattants.** `cfg.voice` vaut `vo` (original), `fr`, `en`, ou `''` pour un joueur d’avant ce réglage : il garde ce qu’il entendait. `castLanguage()` donne la langue des combattants, `voiceLanguage()` celle du doublage général (annonceur, narration, Chimère-09), qui suit les textes en original. Un écran de réglage n’a besoin que de `voiceChoices`, `voiceChoice()`, `voiceChoiceName(v)` et `setVoiceLanguage(v)`.

- `voix/distribution.js` : une fiche par combattant (origine, langue, accent, voix, réglages, voix de repli, rival). Ajouter un combattant : une fiche, ses répliques dans `sons/voix.json`, puis `python sons/generer.py`.
- `doublage.js` décide qui parle. Un rang par événement : une voix n’en coupe une autre du même combattant que si elle compte davantage, et les petits cris s’effacent pendant une réplique. Une technique sur trois se dit, sept secondes au moins entre deux ; jamais deux fois la même prise de suite.
- Une prise d’origine absente laisse la place au doublage. Seules les voix des deux combattants du match sont décodées.
- Sous-titres : début de match, victoire, défaite, films et dialogues. Jamais pour un cri ni une attaque.
- Le hasard des voix n’appartient pas au duel : un duel rejoué reste identique. Contrôle : `node tests/doublage.cjs`.

**Ajouter une langue** : une ligne dans `languages` (langue.js), avec `font` si les polices du jeu n’ont pas ses caractères et `dir:'rtl'` pour l’arabe ; un fichier `locales/xx.js` ; `xx` dans LANGS (sons/generer.py) si elle est doublée, sinon elle garde les voix anglaises ; les `<script>` dans index.html. Limite connue : en lecture de droite à gauche, les phrases s’écrivent dans le bon sens, mais les écrans ne se retournent pas encore en miroir.

Les panneaux de réglage ouverts par une adresse (`#feel`, `#ko`, `#lighting`, `#arene`, `#atelier`, `#morpho`, `#boss`, `#aidebug`) sont des outils de développement et restent en partie en français.

## Lancement

index.html montre d'abord le logo et une barre pendant que la page charge (`attente`), avant tout le reste du jeu. Tout fichier de plus d'un mégaoctet y passe par `lourd(poids en Mo, fichier, suivant)`, qui le demande à son tour et annonce le suivant : la barre avance quand un fichier est arrivé, jamais avant. Un nouveau fichier lourd s'ajoute de la même façon, et `POIDS` est la somme ; tests/chargement.cjs vérifie les deux. Un fichier manquant ou coupé arrête tout et propose de recharger ; ses deux textes sont dans index.html, car les langues ne sont pas encore là.

demarrage.js (`boot`) précède le film : message de développement, manette 3D et schéma, puis l’étoile de la manette devient l’étincelle du film (`ember`, ui.js), au centre exact de l’image, là où naît le Spark.

- **DEVELOPMENT_BUILD**, en haut du fichier, est le seul interrupteur du message. `cfg.guide` retire la manette, `cfg.opening` le film ; les trois sont indépendants.
- **Le schéma ne contient aucune commande.** `calls` lit `cfg.binds` et `cfg.cstick` : chaque nom d’action va au bouton où il est réglé. `ROWS` donne une hauteur fixe à chaque bouton du modèle. Sans manette branchée, la touche du clavier est rappelée à côté.
- **Type de manette** : `familyOf` lit le nom donné par le navigateur ; `NAMES` suit la position (0 : bouton du bas), donc B sur une Nintendo et ✕ sur une PlayStation. Inconnue ou sans agencement standard : boutons sans lettre.
- **Entrées** : seuls les nouveaux appuis comptent (`step`), et rien de ce qui est pressé là ne part dans les menus. Une touche tenue ne passe pas deux écrans.
- **Téléphone** : le même schéma, sur un écran dont les boutons viennent de `touch.layout` (tactile.js).
- **Préparation** : les étapes de `opening.warm` se font pendant que le message est immobile. S’il en reste à la fin, le message attend.

## Première configuration

configuration.js (`setup`, écran `setup`) s’intercale entre le message de développement et le film, à la place du guide de la manette.

- **Mémoire** : `cfg.setup` est la prochaine étape, `setupDone` (9) quand tout est fini. `readSettings` met 9 dès qu’une clé du jeu existe : un ancien joueur ne la voit jamais. Aucune autre clé.
- **Réglages** : les lignes viennent de `optionsRows(page)` et de `retro.apply`. Un nouveau choix de langue des voix ajouté aux options y apparaît donc seul.
- **Essai de l’appareil** (`measured`) : du plus beau niveau au plus léger, sur la scène affichée, sans rien enregistrer. Sans compilation parallèle (Firefox), il part d’ENHANCED.
- **Aperçu** : un `Duel` isolé dans le parc, piloté par des commandes de joueur. `close3d` rend sa mémoire.
- **Sortie** : `farewell` finit sur la même étincelle que la première image du film.
- **Volumes** : `voiceBus` (sound.js) envoie `voix_*`, `annonce_*` et `ko_annonce` à l’annonceur, `dit_*` aux voix.
- **Essai** : `node tests/configuration.mjs [firefox] [dist]`.

## Ouverture

ouverture.js calcule tout le film dans le moteur, en 3D, à partir du seul temps `t` : aucune image ne dépend de la précédente. ouverture-monde.js contient le tracé des continents, les villes et les régions colorées ; logo-data.js, les contours du logo officiel (blanc, rose, rouge, cyan), partagés par le film et le menu (`drawLogo`).

- **Minutage** : `AT` (ouverture.js) et les listes de sons/ouverture.py portent les mêmes instants. Changer l’un oblige à changer l’autre, puis à lancer `python sons/ouverture.py`, qui réécrit ouverture-son.js. L’image suit l’horloge du son.
- **PRESS A BUTTON** : l’attente n’est pas décorative. Les navigateurs coupent le son avant le premier geste. Elle n’apparaît que si la séquence de lancement s’est déroulée sans aucun geste. Sans son après ce geste, le film part muet.
- **L’accueil prolonge le film** : `opening.after` garde sa dernière image le temps du fondu vers le ciel peint, `homeMenu` (ui.js) pose le logo puis les lignes une à une. À droite, les athlètes **dessinés** défilent un par un (defile.js) : glissade, souffle, élan, geste, sortie. Le fond reste calme : ni planète ni décor derrière les menus. Un nouvel athlète demande ses deux dessins, attente et geste, dans accueil/athletes-data.js.
- **Images dessinées** (accueil/) : le ciel des menus, les athlètes du défilé et la planche d’icônes, faits avec Codex. Elles sont intégrées en texte dans des fichiers `-data.js` : lue comme un fichier, une image est refusée par WebGL hors d’un serveur.
- **Voir un instant** : `opening.still(11.6)` dans la console, pendant l’ouverture. Une adresse avec `#…` (par exemple `#menu`) saute le film.
- **Préparation** : `jobs` fait une tâche par image pendant le noir (scène, matières, portraits, menu). Les matières du combat s’y compilent en dernier, et la carte graphique doit répondre avant que le son parte : le film ne commence jamais figé.
- **Fin** : `after()` libère toute la mémoire du film une fois le fondu fini. Toute nouvelle géométrie passe par `add`, toute matière par `shader`.
- **Contrôle** : la partie « Ouverture » de tests/browser.mjs (1080) vérifie la séquence de lancement (touche tenue, manette simulée, schéma après réattribution, enchaînement sans geste), le départ au premier geste, l’accord du son et de l’image, l’arrivée au menu, la mémoire rendue, le passage et l’option.

## Organisation

- moves.js définit le registre des athlètes, les attaques et les données de collision des arènes.
- input.js normalise les deux claviers logiques et les manettes. Les directions positives sont droite et haut.
- tactile.js dessine une manette à l’écran et l’ajoute à `extraPads` : menus et duel la lisent par `pads()`, comme une vraie. Elle s’efface quand un clavier ou une manette sert. Ses icônes (`iconNames`, dans l’ordre de la planche accueil/icones-data.js ; une forme et une couleur par action) s’écrivent aussi dans les textes, par `iconChar`.
- duel.js traite les commandes, les pas de simulation, les collisions, les projectiles, les événements et les décisions du CPU. Les coordonnées sont en unités du monde par pas. Le rendu peut tourner à sa propre cadence.
- athletes.js articule les volumes. arenas.js dessine les deux environnements et anime les détails de fond. camera.js projette les coordonnées et mémorise les modèles et les portraits. Dans la sélection, previewMove pilote un duel indépendant avec des entrées prédéfinies à 40 pas par seconde.
- ui.js et screens.js composent les écrans. vfx.js place les effets dans la scène, déduits de l’âge des événements ; encre.js les dessine et choc.js met en scène les coups (voir « Effets de combat »). effects.js ajoute les traits d’encre, les onomatopées et le gros plan d’ultime, sans aucun mot. replay.js conserve un tampon circulaire de 240 instantanés et les relit indépendamment de la simulation. sound.js mélange les bruitages de sounds-data.js et les thèmes de music-data.js. main.js gère les modes, l’horloge et la distribution des événements.

## Collisions, réactions et chutes

Actifs avec `feel.volumes`, `feel.steady` et `feel.knockdown` ; ORIGINAL les met à 0 et garde ses rectangles.

- **silhouettes-data.js** — Quinze points du corps par pose et par athlète, relevés sur les vrais modèles. Après tout changement de pose, de morphologie ou de fiche de coup : `node silhouettes.cjs` (moins d’une seconde). tests/collisions.cjs échoue si le relevé est périmé. Un athlète modifié dans `#morpho` est relevé de nouveau au début du duel (`fitBody`).
- **collisions.js** — `hurtVolumes` (corps), `hitVolumes` (coup : cœur, membres, pointe), `sweptVolumes` (trajet entre deux pas), `strikeContact` (contact retenu), `solidBody` et `pushApart` (poussée). Tout se passe dans le plan X/Y : la profondeur ne fait jamais rater un coup. Le registre `a.got` garantit un seul impact par phase, quel que soit le nombre de volumes.
- **chutes.js** — `react` choisit le niveau 1 à 4, `groundImpact` lit la vitesse perpendiculaire au sol (amorti, chute, rebond, extrême), puis relevées et rattrapages. `traits` (moves.js) porte les propriétés par coup : trip, tumble, bounce, noTech, downed, grounded, airborne.
- **Déplacement des coups** — `movementModes` et `movementOf` (moves.js).
- **volumes.js** — Vue des collisions de l’entraînement et ses réglages.
- **Tolérance** — `hitPad`, `hitReach`, `contactMargin` et un multiplicateur par famille (`jabZ`, `tiltZ`, `airZ`…), en unités du monde, dans `feelFields`.

## Terrains, plateformes et matchs de ballon

- **Surfaces** — `arenaParts` (duel.js) construit les surfaces : `blocks` (pleines : dessus, flancs, dessous), `shelves` (traversables), `planks` (cassables). Le reste n’est que décor. L’atterrissage est calculé à l’endroit où le corps franchit la surface, pas à l’arrivée, et le sol est vérifié en dernier, après murs et poteaux.
- **Terrain et règles séparés** — moves.js (`stageDefs`, champ `match`) donne les dimensions. sport.js donne les règles. `sportRules(cfg,stage)` décide ; sans règle de sport, `g.match` n’existe pas et le combat est inchangé.
- **sport.js** — `sports` (physique de chaque balle), `shotTable` (angle, vitesse, effet par coup), `styles` (jeu de chaque athlète, dans l’ordre du registre ; un athlète sans fiche joue avec le tableau), `moveBall`, `playBall`, `matchTick`, `ballPath` (trajectoire prévue), `sportCpu` et `openCpu` (ordinateur). Il lit la même trajectoire et presse les mêmes boutons qu’un joueur.
- **match.js** — Affichage seul : ballon, ombre, point de chute, traînée, tableau, annonces, vue de contrôle.
- **Salles fermées** — `half` et `roof` (moves.js) donnent les limites, `wall` et `roof` (`sports`) les rebonds. `moveBall` découpe chaque pas : la balle ne traverse rien, même à `maxSpeed`. Murs et plafond ne terminent jamais un point.
- **courts.js** — Gestes de terrain en valeurs : `strokes` (frappes), `saves` (plongeon, fente), `supers` (un Super Shot par athlète, dans l’ordre du registre). `courtMove` les substitue aux coups pendant un match à deux camps seulement ; les duels ne les voient jamais.
- **gestes-sport.js, terrain-vue.js** — Poses et raquettes ; décor des salles, flèche, aide à la trajectoire, effets et cinématiques de point.
- **Une seule trajectoire** — `ballPath` sert à la flèche, à l’aide et à l’ordinateur. Un nouveau Super Shot ne range que des valeurs simples sur le ballon, sinon la prévision et le jeu divergent.
- **Nouvel athlète** — Il lui faut une ligne dans `supers`, `stretch` (allonge mesurée sur le modèle) et `styles`.
- **Contrôle** — `node --test tests/sport.cjs tests/terrains.cjs`. Équilibre mesuré entre ordinateurs, niveau Expert : 40 à 64 % des points au volley, 38 à 61 % au tennis.
- **Rythme et zone de frappe** — `time` ralentit la balle sans changer sa trajectoire ; `pace` et `paceMax` l’accélèrent au fil de l’échange. `reach` est la marge où l’on peut frapper autour du ballon : le filet, le sol et le dessin gardent `radius`. L’ordinateur court et réagit au même rythme, sinon les échanges ne finissent plus.
- **Limite** — Le moteur n’accepte que deux combattants : pas de 2 contre 2.

## Spark Rebirth

Actif avec `feel.rebirth` ; ORIGINAL le met à 0. Réglages : groupes « Spark Rebirth » de `feelFields`.

- **renaissance.js** — Règles. `startRebirth` crée le joueur neuf à son point de retour et garde l’ancien, figé, dans `p.reborn.fall`. `rebirthPhase(p)` déduit l’étape de `p.reborn.t`, `respawnState(p)` donne son nom complet. `p.protect` compte la protection et tient `p.inv`. `rebirthCpu` et `rebirthRespect` pilotent l’ordinateur.
- **renaissance-vue.js** — Image. `broken` remplace la matière du corps pendant la brisure et la reconstruction : le nuanceur déplace chaque fragment dans le monde, puis `whole` rend la matière d’origine avant chaque dessin. Les géométries reçoivent deux attributs (`shard`, `rank`), leurs sommets ne changent pas. `seat(i)` garde un noyau par joueur, réutilisé. `draw` porte la signature de chaque discipline.
- **Caméra** — `focus` glisse de l’adversaire au Spark ; les fragments ne comptent jamais.
- **Contrôle** — tests/renaissance.cjs (phases, protection, frappes, prises, 17 arènes, neuf athlètes, retours simultanés) et tests/browser.mjs (pause, matières rendues, aucun objet accumulé).

## Chargement et Spark Juggle

- **chargement.js** — En haut, la simulation pure : `newJuggle`, `juggle` (une pression), `stepJuggle` (un pas de 60 Hz), réglages dans `juggleKinds` et `juggleRules`. En dessous, le module `loading` : `init`, `step`, `draw`, `press`, `join`, `dispose`, puis `overlay` et `curtain` pour les éclats sur les premières images du match.
- **Étapes** — `matchJobs` (main.js) rend la liste `[nom, fonction, à attendre]`. `loading` en fait autant qu’il en tient dans 8 ms par image. Le pourcentage compte les étapes finies. Une étape en panne est passée ; une attente s’arrête après 30 secondes.
- **launch et startGame** — `launch` passe par l’écran de chargement. `startGame` prépare tout d’un coup : revanche, outils de réglage, tests. `prepared` retient les matchs déjà prêts.
- **Matières** — `compileShaders` (vfx.js) compile en arrière-plan pendant l’ouverture, pour la cible du rendu rétro ; `compileFilms` prépare les décors de cinématique pendant le chargement du match. Ces décors ont leur propre matière (`vfx.sky`) : fondus dans celle des effets, ils bloquaient Firefox sept secondes. Une matière refusée ne lève pas d’erreur, elle disparaît : browser.mjs le vérifie ; `fightReady` dit quand c’est fini. Pour cacher la brume, appeler `retro.fog()` sans couleur : mettre `world.fog` à null ferait tout recompiler. Three.js fabrique une version par cible : compiler sans cible ne servait à rien et gelait le premier match. Une étape qui dessine passe par `retro.hidden`, pour la même raison.
- **Nouvel objet** — Une ligne dans `juggleKinds`, une forme dans `forms`, une prise dans `juggles` (sound.js). `rare` le range parmi les objets absurdes.
- **Contrôle** — `node tests/chargement.cjs` (12 objets, quatre fréquences d’affichage, étapes en panne ou bloquées, limites de temps) ; tests/browser.mjs joue l’écran au clavier et à la manette simulée.

## Éclairage

Le décor peint et la lumière sont indépendants : la peinture reste devant la caméra, une image HDR invisible éclaire les volumes (diffus, reflets, teinte des ombres). Rien ici ne lit ni ne change les règles du duel.

- **hdri.js** — `hdriSpecs` décrit les 18 environnements (ciel, horizon, sol, lampes `[azimut, hauteur, largeur, hauteur, force, couleur]`). `node hdri/generer.mjs` les peint en vrais fichiers `.hdr` dans hdri/ et les range dans hdri-data.js, car un jeu ouvert par double-clic ne peut pas lire de fichier voisin. Si un fichier manque ou est abîmé, `paintHdri` repeint la même image au chargement.
- **lumiere.js** — Module `lighting`. `PROFILES` : un profil par terrain (`look` dans moves.js), écrit en écarts à `BASE`. `stage` prépare un terrain pendant l’écran de chargement et garde son environnement filtré ; aucun calcul d’environnement en combat. Le nombre de lumières est constant, sinon Three.js recompile les matières en plein match.
- **Matières** — `surface(col)` dans athletes.js donne rugosité et métal à chaque pièce : peau, tissu, chaussure, ballon, métal. Sol, plateformes et décor passent par `dress`. Les effets gardent leurs shaders.
- **Lisibilité** — `body` compense la moitié de la teinte des lumières sur les combattants : une peau reste une peau sous un néon rose. Les ombres au sol de camera.js restent visibles en l’air, elles montrent le point de chute.
- **Club d’Ewan** — Le manche passe au creux du poing et la main arrière se pose dessus. Une pose donne une main et une direction (`club`) ; `contourner` (athletes.js) écarte ensuite le club du corps du plus petit angle, surtout en profondeur, pour que le dessin vu de côté reste celui de la pose. Une main écrite à l’intérieur du corps ne se rattrape pas : la déplacer. Contrôle : `node tests/club.cjs`.
- **retro.js** — Occlusion, lueurs, exposition, tone mapping et étalonnage, une seule fois, avant la palette et le CRT. L’interface est dessinée après et n’est pas touchée. `quality` : 0 RETRO (image d’avant), 1 CLASSIC, 2 ENHANCED, 3 ULTRA.
- **Éditeur** — Ajoute `#lighting` à l’adresse du jeu. Tous les réglages en direct, avant/après, HDRI coupé, préréglages nommés, export et import JSON, copie vers un autre terrain. Pour en faire le réglage du jeu, reporte le JSON exporté dans `PROFILES`.
- **Nouveau terrain** — Une ligne dans `hdriSpecs`, une dans `PROFILES`, puis `node hdri/generer.mjs`. Sans ligne dans `PROFILES`, il prend `BASE`.
- **Contrôle** — `node tests/lumiere.cjs` : profils, fidélité des `.hdr`, fichiers importés douteux, nombre de lumières, niveau RETRO à l’identique.

## Départ et portée d’un ultime

`feel.ultInv` (moves.js) donne le nombre de pas intouchables après l’annonce ; il vaut 0 dans ORIGINAL, qui reste le jeu de départ. `ultReach` (moves.js) donne les bornes dessinées au sol : distance entre l’athlète et le centre de l’adversaire, derrière puis devant. Après un changement de zone, d’élan ou d’attraction d’un ultime, ou de corps d’un athlète, lance `node tests/ultime.cjs`, qui compare ces bornes aux vrais contacts.

## Cinématiques d’ultime

- **cinematiques.js** — Module `film`. `reels[id]` décrit chaque film : plans `[durée, fonction]` et sons `[pas, prise, volume]`. `take(g)` retient le coup final pendant le film, `step()` le rend à `showEvents` (main.js). Le duel n’est jamais modifié.
- **Entrées** — `entrances[id]` s’écrit comme `reels` : quatre à six plans `[durée, fonction, sons]`, sons datés depuis le début du plan, le dernier porte le nom et la discipline (`plate`). `cam` fait passer la caméra par des clés (pas, angle, rayon, hauteur, cible, focale, roulis), `act` enchaîne les gestes décrits par `stand`, `say` sous-titre la réplique `dit_*`. Leur place se déduit de `intro` (main.js), qui décompte les entrées puis `countdown`, le temps de READY, SET, GO! ; `intro=0` saute tout.
- **decors.js** — Les neuf décors en GLSL, dessinés par `vfx.sky`.
- **Contrôle** — `node tests/cinematiques.cjs` : même duel avec et sans film, coup final joué une fois, prise rompue.

## Commandes et smashs

Actifs avec `feel.flick`, `feel.chargeHold` et `feel.smashEdit` ; ORIGINAL les met à 0.

- **input.js** — `sample()` lit le périphérique à chaque pas. `recordInput` garde 30 images par périphérique (`readLog(d, recul)`) et y reconnaît l’impulsion : `flick` porte sa direction, son âge et un numéro, et ne sert qu’une fois. `stale` empêche une image en retard de faire expirer l’impulsion.
- **Saut au stick** — `stickJump` (input.js, `cfg.stickJump`) change une poussée vive du stick en saut, avant le duel, qui n’en sait rien. Il attend `stickJumpWait` pas : un bouton pressé avec la poussée l’annule.
- **duel.js** — Chaque action a sa mémoire et sa durée. `blocker(p)` dit pourquoi un athlète ne peut pas agir, `freeAt(a)` donne la première image libre d’un geste, `smashState(a)` l’état du smash. Un jab de moins de trois pas devient un smash si l’impulsion arrive juste après.
- **Charge** — `a.charge` (0 à 60) règle tout : dégâts, effets, son, vibration, gel, secousse. `a.held` compte aussi le maintien. Événements : `charge`, `full`, `release`, et `fizzle` si elle est interrompue.
- **Attaques** — attaques.js. Un coup est une suite de poses clés écrites à la main : l’armé `a`, le contact `c` (une liste si le coup touche plusieurs fois), la suite `s`. `P` décrit une pose, en tête du fichier. Le moteur, commun à tous, relie les poses par des courbes de Bézier : l’armé s’enfonce encore pendant qu’il est tenu, le bassin part avant la main, la main et le pied tournent en arc autour de l’épaule et de la hanche, l’impact se prolonge, puis les pieds se reposent l’un après l’autre. C’est là qu’on règle le style de tout le jeu ; la discipline se règle dans les poses. Un corps qui fait un tour l’écrit avec `v`, qui emmène aussi le bassin et les jambes ; l’orientation du buste ne sert qu’à vriller les épaules. Au sol, le pied d’appui reste près de l’axe pour ne pas glisser.
- **Ce qui fait une bonne pose** — Une ligne claire du pied arrière au poing : fente profonde, jambe arrière tendue, bras libre loin derrière, buste vrillé. Regarde-la de côté, en ombre. Un coup garde la portée qu’il avait : une fente plus longue déplace aussi la zone touchée, donc l’équilibre.
- **Hors d’attaques.js** — Les techniques qui dépendent de l’état du duel (roue de Yara, plongées de Mako, contres, prisme de Venus) restent calculées dans athletes.js et venus/gestes.js. CHIMÈRE-09 a ses propres poses dans chimere/gestes.js, avec les mêmes courbes ; ses pieds changent d’appui un par un (`chimeraSteps`).
- **Doubles sauts** — sauts.js, dans le repère de pose des attaques : un geste par athlète, des poses clés `[instant, pose]` de 0 à 1. Comme pour les attaques, `v` fait tourner tout le corps sur son axe. En plus, `b` dit quelle main tient le ballon de Naël, `ball` place celui de Téo. La durée est dans `doubleJump` (moves.js), en pas ; `p.double` les compte (duel.js), et un coup, une chute rapide, un choc ou le sol interrompt le geste pour de bon. Hauteur, vitesse et commandes ne changent pas, mais le corps touchable suit la pose. Une main qui passe de derrière à devant le buste fait claquer le bras : garde-la d’un côté. CHIMÈRE-09 : `chimeraKeys.double`. Un nouvel athlète a besoin du sien. Contrôle : `node tests/sauts.cjs`.
- **Gardes** — gardes.js, mêmes poses et mêmes courbes que les doubles sauts : `tenue` est une boucle jouée tant que la garde est levée, `choc` la pose prise d’un coup quand elle encaisse. `DUREE` donne la boucle en pas, `p.garde` les compte (duel.js), `p.block` dit s’il reste du choc. Les pieds restent posés, sauf si lever le pied est le geste. Le corps touchable est celui de la première pose, fixe : la boucle ne doit pas s’en éloigner. Une main ne croise pas le buste. CHIMÈRE-09 : `chimeraGarde`. Le grand cercle (`choc.garde`, forme `CERCLE` d’encre.js) est le même pour tous, pour qu’une garde se reconnaisse au premier coup d’œil ; seul l’élément dessiné derrière le corps change. Son trait s’éteint par le haut quand la garde s’use, et tout bat en rouge sous 30 % (rouge fixe si les flashs sont réduits). Un nouvel athlète a besoin de sa garde et de son élément. Contrôle : `node tests/gardes.cjs`.
- **Armés chargés** — `chargePoses[id][coup]` dans athletes.js : la pose tenue des smashs, et l’armé de tout coup sans `a`. `part` nomme la pièce qui porte l’étoile.
- **Lisibilité** — Un coup s’annonce par une pose d’armé reconnaissable en ombre chinoise : loin de la garde, loin des autres coups du même athlète. La pose est tenue puis lâchée d’un coup, sans changer la durée du geste.
- **Effets** — `choc.charge` : trois paliers, les grandes formes derrière le corps, le détail devant.
- **Zones** — `smashEdits` (moves.js) règle chaque smash à part. `smashZone` (collisions.js) rend une seule zone par impact.
- **Contrôle** — tests/commandes.cjs part d’une manette ou d’un clavier simulés, à 30, 60 et 144 images par seconde. tests/smashs.cjs essaie les 27 smashs contre des cibles collées, lointaines, en l’air, accroupies ou personnalisées.

## Ressenti

Tout est dans `feelFields`, à la fin de moves.js : une ligne par réglage, avec sa valeur d’origine. `feelPresets` ne contient que les écarts, `feelProfiles` l’identité de chaque athlète, `feelAerials` celle de ses coups aériens. `applyFeel()` recalcule les corps et les durées depuis les fiches d’origine, jamais depuis le réglage précédent.

- **Hauteur et durée séparées** — Le moteur garde ses impulsions et étire le temps vertical (`bodies[id].rise` et `fall`) : un saut, un ressort ou une remontée atteint la même hauteur, plus lentement. `weight` ne sert plus qu’aux coups reçus.
- **Projections** — `launchPace` ralentit ensemble déplacement, gravité, recul et étourdissement. Le chemin et la distance ne changent pas.
- **Animations** — `shown` étire l’image dans chaque phase, sans déplacer le contact. `gesture` ramène la progression à celle du geste d’origine : une pose à repères fixes (roue, swing) reste calée sur l’impact.
- **Contrôle** — `node tests/ressenti.cjs` rejoue 137 700 pas avec ORIGINAL et exige l’ancien résultat au pas près, puis mesure quinze situations avant et après. Un changement volontaire des règles du duel modifie cette empreinte : remplace-la alors dans le test. `node tests/mesure-feel.cjs floaty` affiche le tableau d’un autre préréglage.

## Effets de combat

Règle permanente, valable pour tout effet à venir. Cinq formes bien dessinées et synchronisées valent mieux que cinquante particules au hasard.

- **encre.js, le dessin** — Une planche de 64 formes peintes (`formes`, assets/), deux maillages : les formes et les rubans. Chaque teinte a cinq valeurs : encre, fond, corps, lumière, cœur. `forme`, `aiguille`, `goutte`, `ruban`, `eclair`, `noyau`.
- **choc.js, la mise en scène** — `RECETTES[id]` : une liste de couches par athlète, avec plusieurs variantes. `CHOIX[id]` dit quelle variante joue pour quel coup. Un nouvel athlète a ses propres formes ; changer la couleur d’un autre ne suffit pas.
- **Puissance** — `niveau(e)` : 1 petit coup, 2 coup normal, 3 coup fort, 4 smash chargé, 5 critique, 6 ultime et K.-O. Un petit coup garde deux à quatre couches. Dans une rafale, tous les contacts sauf le dernier restent au niveau 1 (2 pour un smash en deux ou trois temps).
- **Rythme**, en images : 0 contact, 1-2 éclat, 2-5 expansion, 4-9 étincelles, 6-12 onde, 10-20 usure, 15-30 derniers traits. Rien ne dure plus de 30 images.
- **Le corps d’abord** — L’encre, l’onde et l’élément passent derrière les athlètes ; l’étoile ne reste devant que quatre images.
- **Rien au hasard** — Un effet se déduit de l’âge de l’événement : pause, ralenti et revoir montrent la même image. Seules les traînées retiennent la vraie position des mains et des pieds.
- **Hors du combat** — Un effet ne change ni dégâts, ni zone, ni durée. `hit()` décrit le contact (`fin`, `contre`, `pied`), le dessin et le son le lisent.
- **Confort** — Flashs réduits et mode calme retirent l’image d’impact ; la quantité suit la qualité d’image et `cfg.vfx`.
- **VFX STUDIO** — vfxstudio.js, `#vfxstudio`. Les réglages passent par `propre()` avant d’être lus ; clé `hors-cadre-vfx`.
- **Anciens effets** — Gardés jusqu’à validation : `localStorage['hors-cadre-vfx-ancien']='1'`, ou le bouton de comparaison du studio. Une fois les nouveaux validés, retirer `choc.moderne` et les branches qui en dépendent.
- **Contrôle** — `node tests/vfx.cjs`, puis une vérification à l’œil : contact, plein effet et disparition, sur un décor clair et un décor sombre, avec et sans CRT.

## Bruitages et musiques

**Impacts en couches** — `impactMix` (sound.js) empile une attaque sèche, un corps (poing ou pied, léger ou lourd), un grave, l’élément et une queue. Un petit coup n’en a que deux. Un seul grave à la fois, et `takeOf` alterne les prises : une rafale reste nette et les voix audibles.

`python sons/generer.py` enregistre les prises manquantes avec ElevenLabs (variable ELEVENLABS_API_KEY), les rogne, les égalise et réécrit sounds-data.js et les fichiers voix/*-data.js (`fr`, `en`, `vo` pour les langues d’origine, `cris` pour les efforts des doublages). Les répliques et l’annonceur ont leur manifeste, `sons/voix.json` ; la marche à suivre est dans `sons/VOIX.md`. Supprime un fichier de sons/originaux pour le refaire. La table de mixage est dans mixFor (sound.js).

`python sons/musique.py` fait de même pour les huit thèmes : il cherche les deux endroits les plus ressemblants du morceau, fond la couture et écrit music-data.js avec les points de boucle. LOUDNESS règle leur force face aux coups.

## Exemple d’ajout à partir de Lin

1. Dans roster, ajoute une ligne après Venus avec un identifiant stable par position. Fournis le nom, la discipline, la vitesse, le poids, la portée et les cinq noms de techniques. Son ressenti se règle dans feelProfiles et feelAerials ; sans ligne, il prend les valeurs communes.
2. Dans specials, copie la ligne de Lin. L’ordre est neutre, côté, haut, bas, ultime. Chaque entrée reçoit le nom, la préparation, les pas actifs, la récupération, les dégâts, l’angle en degrés, la force de base, sa croissance par point de dégâts, le centre local X et Y du rectangle, sa largeur, sa hauteur et le type de comportement. Le coude de Lin commence après deux pas, frappe pendant quatre et récupère en dix. Les événements de pose découlent de ces durées. Ajuste aussi le multiplicateur de dégâts de movesFor.
3. Dans Duel.action, complète les valeurs de vitesse latérale et d’impulsion verticale. Isole la nouvelle mécanique avec son identifiant. Le pas de Lin illustre un impact dont la force décroît dans connect. Sa seconde pression passe par control puis follow. Une prise se résout dans carry, une balle dans projectile.
4. Ajoute la silhouette, les appuis et les poses dans makeAthlete. Contrôle les deux tenues, le cadrage des portraits et le regard dégagé (`facePose`, camera.js). Ajoute l’archétype, la mécanique et les cinq fiches dans moveGuide (techniques.js), sa palette dans vfx.js (avant la flamme bleue et la poussière), sa teinte dans ghostTint (camera.js), son emblème dans techniqueEmblem (screens.js), sa ressource dans fighterPanel (ui.js, trois losanges au plus), ses sons dans sons/generer.py, et vérifie la distance de départ des démonstrations dans prepareDemo. La grille de selectView tient douze athlètes ; au-delà, réduis ses cases.
5. Étends les essais de contact, de charge, de retour et d’esquive. Vérifie les deux bords et les collisions en miroir avant de rendre le nouvel athlète sélectionnable.

## Ordre proposé pour les prochaines disciplines

Ces pistes de conception restent hors des menus.

| Rang | Discipline | Mécanique à essayer | Réponse adverse |
|---|---|---|---|
| 1 | Boxe anglaise | Direct après esquive de tête | Retarder le second coup |
| 2 | Karaté | Contre au premier pas adverse | Feinter l’entrée puis saisir |
| 3 | Taekwondo | Deuxième coup de pied en suspension | Passer sous la première jambe |
| 4 | Lutte | Changement de niveau vers une saisie | Saut court et attaque basse |
| 5 | Savate | Chassé à distance de chaussure | Entrer pendant le réarmement |
| 6 | Tennis | Renvoi d’un projectile en rythme | Varier la hauteur du rebond |
| 7 | Volley | Passe verticale puis smash | Occuper le point de chute |
| 8 | Sepak takraw | Retourné qui redirige une balle haute | Punir la réception |
| 9 | Gouren | Déséquilibre suivi d’une projection de veste | Changer de côté avant le verrouillage |
| 10 | Pencak silat | Balayage depuis une garde basse | Rester hors de portée puis plonger |
| 11 | Dambe | Main avant qui prépare le poing arrière | Déborder le côté exposé |
| 12 | Kalaripayattu | Bond à trajectoire choisie au départ | Attendre au point d’arrivée |

## Locomotion

Un seul moteur (`locomotion.js`) fait marcher et courir tout le monde : héros, amis, habitants, passants, combattants. CHIMÈRE-09 garde sa course à elle (`chimere/gestes.js`), avec la même règle d’appui. Il ne connaît ni Three.js ni le jeu : on lui donne une vitesse et une distance, il rend une pose.

1. **La vitesse appartient au jeu, la foulée la suit.** On ne change jamais une vitesse pour arranger une animation. La phase avance de la distance vraiment parcourue : contre un mur, les jambes s’arrêtent.
2. **Une course décolle.** Contact, amortissement, passage, propulsion, **suspension**, réception opposée. Marche : toujours un pied au sol. Course et sprint : plus de la moitié du cycle en l’air.
3. **Un pied posé ne glisse pas.** `Allure` retient où il s’est posé, et trouve sous lui la vraie hauteur du sol. Un escalier déclare ses marches (`marche:` dans `k.floor`), sinon le pied s’y enfonce.
4. **Un personnage est un profil.** Nouveau venu : une ligne dans `PROFILS`, avec seulement ce qui le distingue. Sans profil, un passant reçoit une variante tirée de sa silhouette.
5. **Le poids réagit.** Départ court et poussé, freinage selon l’élan, demi-tour tassé, buste vers l’intérieur du virage. Sac, cheveux et capuche suivent par `Ressort`, identique à toutes les cadences d’écran.
6. **Un pas a une matière.** `hikari.matiere` choisit le bruit et la couleur de la poussière. Celle-ci ne se lève qu’au départ lancé, au freinage et au demi-tour, jamais en traînée.
7. **Les zones de coups suivent le corps.** Après tout changement de course d’un combattant : `node silhouettes.cjs`.
8. **On juge en mouvement.** `#locomotion` (développement seulement) : personnage, allure, sol, vues, ralenti, image par image, squelette, trajectoire des pieds, centre de gravité, phases, ancienne foulée à côté, image de référence en transparence, réglages en direct. Puis `node tests/locomotion.cjs`.

## Mode Arcade

- `arcade/regles.js` : tout le parcours, sans affichage. Intensité, tirages, rencontres, améliorations, score, sauvegarde. Une même graine redonne le même parcours.
- `arcade/vue.js` : les écrans et leur enchaînement. `arcade/icones-data.js` : les icônes, dans l’ordre d’`arcadeUpgrades`.
- Une amélioration est une ligne d’`arcadeUpgrades`. Ses effets passent par `modOf(p, …)` dans le moteur ; les fiches des athlètes ne changent jamais.
- Un nouvel athlète entre dans le parcours sans rien ajouter, sauf son terrain dans `arcadeHomes`.
- Une nouvelle épreuve s’ajoute dans `ArcadeMinigames` ; un boss, dans `ArcadeEncounter.bosses`. Il prend la suite du dernier adversaire.
- L’intensité règle le comportement de l’ordinateur (`ai/`, voir « Adversaires »). Elle ne touche ni aux dégâts, ni aux ressources, ni aux protections.
- Le nom des paliers et des rencontres spéciales n’est jamais affiché : la couleur, la taille et le mouvement suffisent. En combat, l’affichage reste celui des autres modes.

## Adversaires (`ai/`)

L’ordinateur appuie sur les mêmes boutons que le joueur. Il ne lit jamais ses commandes et ne voit un coup qu’après son temps de réaction : `tests/ia.cjs` le vérifie.

- **profils.js** — Réglages par niveau (`aiSkill`), personnalité de chaque athlète (`tempers`), rangs de l’Histoire (`ranks` : débutant, élève, avancé, rival, coach, NULL). `forms` égalise la difficulté entre athlètes.
- **perception.js** — Photos retardées de l’adversaire, prolongées par la physique ; habitudes retenues par situation, qui s’effacent quand le joueur change de jeu.
- **coups.js** — Portée, dégâts, éjection et suites de chaque coup, lus dans les vraies données du moteur. Aucun enchaînement n’est écrit à la main.
- **deplacement.js** — Retour sur le terrain essayé sur une copie du duel ; chemins par les plateformes.
- **cerveau.js** — Chaque intention reçoit une note : gain, KO, position, suite, moins le risque et la répétition. Il choisit parmi les meilleures.
- **Répit** — Après quelques coups d’affilée (`string`), ou dès que sa cible se libère, l’ordinateur recule et la laisse souffler (`rest`), à tous les niveaux et de la même façon pour tous les athlètes. Il continue de se défendre ; attaquer pendant ce temps peut relancer l’échange, surtout en Expert. CHIMÈRE-09 a son propre rythme.
- **Nouvel athlète** — Il fonctionne sans rien ajouter. Lui donner une ligne dans `tempers`, puis régler `forms` avec `node tests/ia-banc.cjs`.
- **Histoire** — `JEU` (story/combat.js) donne à chaque adversaire son rang et sa façon d’être. Ce qu’il a retenu du joueur reste dans la sauvegarde (`rivaux`), propre à chaque partie.
- **Sports** — sport.js. Au volley et au basket, il essaie plusieurs frappes sur une copie du match et vise l’espace libre.
- **La rue** — `story/vie.js` : passants qui se contournent, bavardent, s’assoient, entrent dans les boutiques ; regards des habitants ; distances des compagnons.
- **Voir penser l’ordinateur** — `#aidebug` (développement seulement) : deux ordinateurs, niveaux, rangs, personnalités, arène, vitesse, séries de combats.
- **Contrôle** — `node tests/ia.cjs`, puis `node tests/balance.cjs`. `node tests/ia-banc.cjs neuf vieux 2` compare à l’ancienne version, gardée dans `tests/ancienne-ia.js`.

## Mode Histoire

`story/` ne change rien aux autres modes : main.js et ui.js n’en connaissent que l’objet `story` (mode.js). Un duel de l’histoire est un duel ordinaire, lancé par combat.js avec `rules` et une distribution (`casting`).

- `sauvegarde.js` (`Partie`) : la partie, des données seules. `lire()` contrôle chaque champ d’un stockage ou d’un fichier importé. Un champ nouveau s’ajoute dans `neuve()` et `lire()` avec sa valeur de départ. `V` ne monte que si une ancienne partie doit être convertie.
- `acte1.js` : l’acte, une machine à états. `ETAPES` donne l’ordre ; chaque scène est une fonction génératrice, reprise à chaque pas. Les drapeaux et l’étape sont posés à la fin d’une scène, même passée. L’Acte 2 ajoute ses étapes avant « libre » et son propre fichier.
- `chapitres/` : un fichier par chapitre ou par paire (`rentree` et sa cérémonie des quatre familles, `voie`, `journee`, `gymnase`, `festival`, `naoki`, `enquete`, `devenir`), branché dans `CH` (acte1.js) avec ses buts, ses gens et ses déclencheurs. L’histoire elle-même, les personnages et les cinq actes sont dans `BIBLE-NARRATIVE.md`.
- `jeux.js` : les gestes courts des scènes (course, filature, mimer, viser, carnet, tableau, photo). Chacun rend un résultat, aucun n’a d’écran de défaite. `mimer` tourne les deux corps vers la caméra ; chaque coach a ses quatre poses (`haut@nael`…, table `POSES` de gestes.js), que le joueur reprend. Elles partent du côté de leur flèche, gauche et droite étant celles de l’image : une pose vers la caméra ne se lit pas. `sac.manier` met le club d’Ewan ou le pinceau d’Alessia dans les mains le temps de l’exercice.
- **Calendrier** — `P.jour`, `P.heure` (`aube` à `nuit`) et `P.album`. Le temps n’avance qu’avec `Partie.demain()` ou une scène ; rien ne se périme. L’heure change la lumière, les gens, les commerces et les répliques.
- **Liens avec les coachs** — `Partie.nouer(p,id,n)` : 1 rencontre, 2 apprentissage, 3 moment partagé, 4 confidence, 5 (actes 3 et 4). La confidence demande de revenir un autre jour (`Partie.confie`) et donne le pin’s. À la fin des cours, ils se retrouvent entre eux (`DUOS`, habitants.js).
- **Apprendre chez les coachs** — `apprendre.js` : la demande, le lien entre les deux Sparks (`app_<coach>_l<discipline>`), l’accord selon le caractère (`PLAIT`), le Spark Roll (`ROLL`, une fois) ou le défi, la leçon, et celui qui regarde (`eux`). Un geste par jour et par coach, `Partie.AFFINITE` pour les suivants, l’Ultime après un vrai duel gagné. Contrôle : `node tests/apprendre.cjs`.
- **Défis des coachs** — `defis.js` : une règle par coach, sans défaite possible, réussie avec les onze disciplines. Contrôle : `node tests/defis.cjs [coach]`.
- **Techniques empruntées** — `P.speciaux` : une discipline par geste (`Partie.GESTES`, quatre spéciaux puis l’Ultime), choisie dans le menu Techniques. `combat.preparer` en fait `rules.emprunts`, et `Duel.emprunter` prend la discipline le temps du geste. Ce que le geste laisse sur le terrain garde sa discipline (`o.de`) : il continue de vivre quand le joueur a repris la sienne. Réservé à l’histoire, hors leçons et sports. Contrôle : `node tests/accord.cjs`.
- `recit.js` : ce que les scènes savent faire (dire, demander, marcher, cadrer, fondre, changer de lieu), le moteur de dialogue et l’exploration. `cine.js` : les images du test et du passage depuis le menu. `montage.js` : les souvenirs du prologue, de vrais petits lieux filmés.
- `monde.js` : décor, collisions, caméra, habitants. `hikari.js` : les zones, leur terrain, leurs rues, leur chargement par morceaux. `matieres.js` : les textures. `architecture.js`, `batiments.js` (commerces par métier, immeubles, fresques), `nature.js`, `objets.js`, `lieux/` : les décors. Dans `lieux/`, `scenes.js` garde les petites scènes de vie du dehors et `salles.js` ce que les gens ont laissé dans chaque pièce ; les autres fichiers bâtissent les murs et placent le tout. `habitants.js` : qui est où, et ce qu’il fait.
- **Ajouter un coach** — Dans l’ordre des athlètes partout : `COACHS` et `gens` (distribution.js), sa place et son décor (`lieux/academie.js`), `GESTES`, `TON` et `ARENES` (chapitres/voie.js), `POSES` (gestes.js), les tables d’`apprendre.js`, `MISSIONS` (combat.js), `defis.js`, `PINS` (regles.js), `CONFIDENCES` (habitants.js), `formes` et `nues` (cine.js), `FACONS` (sparkroll.js), les tables d’`epreuves.js`, puis ses textes `coach_`, `voie_`, `app_`, `defi_`, `conf_`, `mission_`, `style_`.
- `apparence.js`, `creation.js` : la fiche d’un personnage et l’écran qui la règle. Une fiche (`P.fiche` pour le joueur, `look` pour un habitant) l’habille partout : exploration, scènes, duels, sauvegardes. Tout le monde est peint : `wardrobe.peinte` choisit entre un modèle de `story/modeles/` et la garde-robe commune (`heros.js`).
- `coiffures.js` : les 14 coiffures. Une calotte qui épouse le crâne, des mèches par-dessus, et pour les longueurs des brins qui pèsent (`Chevelure`, réglages en tête de la classe). Contrôle : `node tests/coiffures.cjs`.
- `corps.js` : les listes de vêtements et les anneaux dont on taille une coque ou une étoffe. Un membre roule toujours son +x vers le pli (`tourner`, athletes.js), donc une couture reste à sa place. `droit`, dans une pose, tient les hanches de face au lieu de la garde de trois quarts.
- `etoffes.js` : le tissu qui pend (manteaux, jupes, tabliers, bouts de ceinture). Une grille de points cousue au buste par son premier rang ; les jambes sont des murs qui la poussent vers l’extérieur. Il n’a aucun effet sur les zones de touche. Contrôle : `node tests/etoffes.cjs`.
- `regles.js` (`Regles`) : santé, statistiques, objets, pin’s. Des nombres seuls, tous réglables en tête de fichier. Trois couches jamais mélangées : ce que le joueur a construit (`stats`), ce qu’il porte (`epingles`), ce qui passe (`effets`). Rien n’est stocké d’un bonus : `mods()` recalcule tout, dans des bornes, et seul un duel de l’histoire le reçoit.
- `guide.js` (`guidage`) : la boussole, l’objectif rappelé, les leçons, les « ! ». Il ne décide de rien : le but vient de `acte1.but()`, les quêtes de `quetes.offre()`. `cap()` cherche la prochaine porte ou le prochain quartier entre deux lieux.
- Ajouter une étape à l’histoire : son point dans `BUTS` (acte1.js) et son texte `obj_*`. Un nouvel intérieur : ce sur quoi il donne, dans `DONNE` (guide.js). Une leçon : une ligne dans `LECONS` (le moment, la touche, ce qui montre que c’est compris) et `lecon_*` ; elle ne se donne qu’une fois (drapeau `appris_*`).
- `progres.js` : la jauge qui passe et s’efface, l’écran de niveau. `sac.js` : objets et pin’s en volume, trouvailles, écran du sac, étals. `repos.js` : maman, lit, infirmerie, cantine, épuisement.
- Ajouter un objet : `OBJETS`, sa forme dans `FORMES` (sac.js), `item_*` et `item_effet_*`. Un pin’s : `PINS`, son image `pin-*` dans la planche, `pin_*` et `pin_effet_*`, puis une source, `sac.recevoir(id)`. Une trouvaille : une ligne dans `CACHES` ; elle ne revient jamais (`pris_*`). Vérifier qu’on peut marcher jusqu’à elle.
- Tout objet reçu se dit : `sac.lever(id)` le montre dans les mains et affiche sa plaque (image, nom, effet) ; `sac.annoncer(id)` affiche la plaque seule, quand la scène montre déjà l’objet. Dans les mains, `sac.tenir(h,id,mange)` tourne la paume, referme les doigts et rend la fonction qui lâche : une main pour ce qui se croque ou se boit, deux pour ce qui est large, bol et baguettes pour un plat. Demandé par Alexandre le 29 décembre 2026. La plaque s’efface seule et ne retient jamais le joueur.
- Un duel que le récit impose porte `recit:true` : il laisse au moins 1 PV et n’envoie jamais au lit.
- Le pin’s « Fragment noir » vient de NULL ; l’Acte 1 n’en écrit pas le nom.
- Textes : `story.*` dans les trois fichiers de langue. Une réplique enregistrée s’appelle `rec_<personnage>_<clé>` dans `sons/voix.json` ; le texte prend alors sa durée. Les neuf coachs sont enregistrés ; pour les autres, le texte murmure.
- Le joueur est un Divergent. **Aucun texte de l’Acte 1 ne le dit**, ni ne l’explique : une machine qui s’affole, une remarque de Fiona, un scanner. Les quatre spéciaux (`P.speciaux`) sont déjà indépendants pour la suite.
- Exceptions à la règle d’interface, demandées par Alexandre le 26 décembre 2026 pour l’exploration de ce mode : la boussole reste affichée, une touche et un ou deux mots passent la première fois qu’elle sert, un « ! » marque ceux qui ont une quête, un duel ou un jeu à proposer. Une leçon n’explique jamais ce que l’image dit déjà (le « ! », l’étoile) : Alexandre a trouvé cela trop assisté. Rien de tout cela pendant une scène ou un panneau ; ni leçon ni « ! » dans les moments graves (`acte1.grave`). Toujours pas de nom au-dessus des têtes. Le journal (Objectifs) ne montre que ce que le joueur a appris, et il choisit lui-même la quête à suivre.

### Spark Roll

Un choix, un D20 que le héros frappe avec ses vrais coups, une scène différente selon le résultat. Rare par principe : neuf fois dans l’Acte 1, jamais pour une conversation ordinaire.

- `de.js` (`De`) : les nombres seuls. Un tirage équitable de 1 à 20 (`crypto`), les bonus, les niveaux (1 désastre, 2 raté, 3 presque, 4 réussi, 5 exploit, 6 critique, 7 choix sans dé). **Le résultat est tiré et sauvegardé avant la première image du dé.** Rien ne remonte des frappes, de l’appareil ou des tirages passés. Un 1 et un 20 naturels priment sur les bonus.
- `sparkroll.js` : ce qu’on voit. `jouer(ev,o)` depuis une scène ouvre le choix, tire, enregistre, montre le dé, puis applique `ev.effets` une seule fois. Partie quittée en plein jet : le drapeau `jet_<id>` rend le même dé. Épreuve finie : `issue_<id>`, et rien ne se relance. `FACONS` donne la façon de chaque discipline ; une discipline nouvelle y ajoute sa ligne.
- `epreuves.js` (`EP`) : les neuf événements. En ajouter un : l’objet `{id, choix, effets}`, sa scène, ses textes `roll_<id>` et `roll_<id>_<clé>` en deux langues, et l’endroit qui le lance dans `acte1.js`. Garder une solution sans dé, et une scène pour chaque niveau : l’échec doit donner envie d’être vu, pas d’être effacé.
- Ni mise, ni relance, ni récompense en argent réel. Aucune jauge ajoutée : les bonus ne se lisent que le temps du résultat.
- Contrôle : `node tests/sparkroll.cjs` (équité, sauvegarde, face montrée) et `node tests/histoire.mjs` (les neuf événements croisés dans une vraie partie).

### Les habitants

Des données, pas du moteur. Ajouter quelqu’un ne touche aucun fichier de code commun.

| Fichier | Ce qu’on y écrit |
| --- | --- |
| `population.js` | Une ligne par personne : place, direction, activité, silhouette en quelques mots, jour ou soir. Les accessoires et les décors de quête. |
| `paroles.js` | Une voix par personne : des blocs `[condition, …répliques]`. |
| `quetes.js` | Une ligne par quête (qui, où à chaque étape, gain) et par devinette, plus les moments écrits pour une seule quête. |
| `familles.js` | La famille, la discipline, les liens et l’avis de chacun (`FICHES`), le compte discret `fam_*`, les drapeaux et les emblèmes. |
| `causeries.js` | Le choix du bloc, les mots des conditions (`TESTS`), donner, proposer, conclure. |
| `locales/`, `sons/VOIX.md` | Les textes et la fiche de voix. |

- Un bloc se joue une fois. Quand tout a été dit, les phrases `encore` tournent. Les blocs entendus sont comptés par leur rang : **une voix publiée ne s’allonge que par la fin**.
- Un bloc qui commence par `urgent` passe avant tout ce que la personne avait à dire : l’étape d’une quête en cours, jamais un simple bavardage. Dans `QUETES`, `apres` nomme la quête à finir avant.
- **Les quatre familles** — Une étiquette de société, jamais une règle : `combat/` et les statistiques ne lisent pas `familles.js`. Le compte `fam_*` ne baisse pas et ne s’affiche pas ; on l’entend dans les saluts (`famille:`, `melange:`), le défi et l’écusson des délégués. Ajouter quelqu’un : une ligne dans `FICHES`, et sa réplique d’avis. Ce que chaque famille raconte est dans `BIBLE-NARRATIVE.md`, § 5 bis.
- Une récompense passe par un drapeau posé avant le don. Un refus laisse la quête au journal, une erreur à une devinette ne coûte rien, la deuxième donne un indice.
- Quelqu’un qui ne tient rien reste un figurant (un seul dessin) et ne reçoit un vrai corps que le temps de parler. Il reprend ensuite son activité.
- Personne ne sait ce qu’il ne peut pas savoir. Une rumeur se dit comme une rumeur. Les traces du groupe masqué restent rares ; NULL n’est pas nommé.
- Une place se choisit hors des portes, des escaliers et des zones de scène, à portée de marche. Humour : la phrase doit rester drôle sans la référence.
- Une fois l’acte fini, dormir alterne matin et soir. `nuit` : dehors même le soir de l’histoire ; `jour` : jamais le soir.
- Contrôle : `node tests/habitants.cjs` (textes, gestes, conditions, quêtes, devinettes, récompenses uniques, sauvegardes).

### Les bagarreurs

`compagnons.js` : ce que Ren et Fiona se disent pendant que le joueur marche (`BAVARDAGES`, une seule fois chacun, suspendus par une scène ou une poursuite et repris à la même réplique), ce qu’ils répondent quand on leur parle (`PROPOS`), où se trouve Kaï selon l’étape et l’heure (`ou`), et sa revanche. Ajouter un bavardage : une ligne et ses textes. Leurs scènes sont dans `acte1.js`. Qui ils sont : `sons/VOIX.md`. Fil à tenir : Kaï n’appelle le protagoniste par son prénom qu’au portail, le soir ; Fiona ne dit jamais ce qu’elle voit chez lui. Contrôle : `node tests/compagnons.cjs`.

`bagarreurs.js` : ceux qui poursuivent le joueur pour se battre, présents une fois la route ouverte, absents pendant la fin de l’acte. Ajouter quelqu’un : une ligne dans `GENS` et quatre répliques `b_<id>_*` ; une place à découvert, d’où il voit loin.

- Rien ne s’écrit à l’écran. Le Spark qui s’allume, le doigt tendu et le son disent qu’il a vu ; les deux bandes noires se resserrent avec la distance ; `recit.ample` les élargit pour l’entrée en combat, dans tous les duels du récit.
- Sa vitesse reste entre `RUN` et `SPRINT` (monde.js) : courir ne suffit pas, sprinter le sème. Un seul poursuivant à la fois, quatre secondes de calme après une scène, personne n’attaque un joueur en santé basse.
- Battu ou vainqueur, il reprend son souffle cinq minutes de jeu (`REPOS`, compté sur `P.temps`). Drapeaux : `bagarre_<id>` (1 perdu, 2 gagné), `repos_<id>`.
- Contrôle : `node tests/bagarreurs.cjs`.

### La navigation

Le joueur choisit à tout moment entre regarder autour de lui, être guidé, ou laisser courir. Rien ne s’impose, rien ne reste affiché.

| Fichier | Rôle |
| --- | --- |
| `chemins.js`, `chemins-data.js` | Le calcul du chemin sur le sol praticable relevé d’avance. |
| `navigation.js` | La destination (`voulu`, `but`), le Spark Guide, la course automatique, la vue qui montre la route (`montrer`). |
| `guide.js` | La boussole, les leçons, le passage d’un lieu à l’autre. |
| `carte.js`, `cartes-data.js` | La région, les quartiers vus du ciel, Hikari Transit. |
| `meneur.js` | Un compagnon qui ouvre la marche. |
| `rencontres.js` | Les scènes de rue. |
| `velo.js` | Le vélo, appelé d’un bouton (`appeler`) partout où `possible` le permet. Un autre engin : une ligne dans `ENGINS`. |
| `encas.js` | Manger d’un bouton (`grab`) : un appui prend `Regles.juste`, maintenu il ouvre l’étoile. Les bras seuls jouent le geste (`h.bras`), les jambes continuent. Une scène ou un menu avant la bouchée rend l’aliment. |
| `lieux/reperes.js` | Les repères de quartier et les panneaux de carrefour. |

- **Le décor d’abord.** Une nouvelle zone doit se traverser sans boussole : un repère visible dès l’entrée, une rue principale plus large et sans trou de pavage, un panneau dessiné à chaque vrai carrefour (`reperes.panneau`, le nord en haut, un dessin par branche, aucun mot).
- **Un repère a deux silhouettes** : `fn` de près, `loin` à distance. Le dessin lointain garde la couleur et la forme qui le font reconnaître.
- **Un seul but.** Boussole, carte, étincelle, course et compagnon lisent `navigation.but()`. Personne ne calcule le sien.
- **Le guide n’agit jamais** : ni porte ouverte, ni dialogue, ni combat à la place du joueur. Le moindre geste du joueur arrête la course.
- **Pas de voyage immédiat** vers l’inconnu, ni pendant une étape grave (`acte1`, `guidage.grave`).
- **Une scène de rue ne retient personne.** Elle commence loin, se comprend sans s’arrêter et se termine seule. Une à la fois, plus d’une minute de calme entre deux. En ajouter une : une entrée dans `LISTE` et ses textes.
- **Caméra tournée par le joueur** — `monde.tourner` est la seule entrée (stick droit dans `recit.bouger`, souris et doigt par `story.tourner`). Elle ajoute `eye.orbit` et `eye.tilt` au cadre du lieu ; à zéro, le cadre d’origine ne change pas. Dehors, un mur derrière l’objectif la rapproche. Dedans, elle reste sous le plafond et entre les murs donnés par `salle()` (`lieu.murs`). Un décor se regarde donc de tous les côtés. Contrôle : `node tests/navigation.mjs cas caméra`.
- **Aucun mouvement de caméra obligatoire.** Une pression l’abrège, l’option « Caméra qui accompagne » l’enlève.
- **Après tout changement de décor, de rue ou de collision** : `node chemins.mjs <lieu>`, et `node cartes.mjs <quartier>` si son allure change. Un mur oublié ferait courir le héros dedans.
- `#navigation` (développement) dessine le sol praticable, le chemin, les raccourcis fermés et les endroits où la course a buté.
- Contrôle : `node tests/chemins.cjs`, `node tests/rencontres.cjs`, `node tests/navigation.mjs [routes|trajets|retours|cas] [nom]`. `routes` vérifie qu’aucun mur, banc ou distributeur ne se trouve au milieu d’un chemin : à lancer après tout changement de décor.

### L’échelle du monde

Le monde n’est pas une maquette. Un quartier est une zone à part, assez grande pour qu’on ne voie pas l’autre bout. Repères en courant, mesurés avec de vrais déplacements (WALK, RUN et SPRINT dans monde.js) :

| Trajet | Visé | Mesuré |
| --- | --- | --- |
| Maison → laboratoire | 20–40 s | 21 s |
| Traversée du centre-ville | 45–75 s | 54 s |
| Route 01 de bout en bout | 1–2 min | 64 s |
| Parc par le grand cerisier, puis quartier scolaire | 45–90 s | 80 s |
| Toute la région | 5–8 min | environ 5 min, passages compris |

- **On ne traverse pas la région en ligne droite.** Le chemin de l’histoire zigzague comme les gares de la carte : le quartier résidentiel s’ouvre à l’est, le centre à l’ouest, la Route 01 à l’est, le parc à l’ouest, puis l’escalier monte au nord. Deux quartiers voisins se touchent par des côtés opposés (`nx`), pour garder le cap au passage.
- On n’allonge pas un trajet en ralentissant le personnage, ni en ajoutant un chargement. Le passage d’une zone à l’autre garde le pas et la direction ; la zone voisine se prépare à l’approche.
- Première visite d’une zone : trois secondes de vue d’ensemble (`vue`) et son nom. Ensuite, le passage est immédiat.
- Un morceau de décor proche est détaillé, un morceau lointain n’est qu’une silhouette. Tout ce qui se répète est instancié. Un passant ne coûte qu’un dessin.
- Aucun endroit accessible ne doit retenir le joueur. L’eau et les falaises arrêtent (`interdit`) ; un creux sans issue se ferme avec `clos`.
- Une nouvelle zone : un appel à `zone()` dans `lieux/`, ses `sorties`, sa ligne dans `ORDRE` (menus.js), son nom dans les trois langues, son arrêt de bus dans `BUS`, sa gare dans `GARES` (carte.js), puis `node chemins.mjs` et `node cartes.mjs`.

Correspondance avec le plan `Plan-Hikari.json` : l’ordre du sud au nord, les repères (maison, laboratoire, place, cerisier, terrains, pont, ruelle, portail) et leurs drapeaux sont repris. Les distances ne le sont pas : le plan tenait en 276 unités, la région en fait environ 2 700. La plage, les intérieurs, la Route 01 et les chemins de traverse s’y ajoutent.

Contrôle : `node tests/histoire.cjs` (sauvegardes, import, progression), puis `node tests/histoire.mjs [discipline] [réponse] [perd] [saute] [dist]`, qui joue l’acte entier et compare la sauvegarde à chaque étape.

Limites : pas de doublage ; les habitants ne se déplacent pas d’une zone à l’autre ; l’heure ne change qu’avec l’histoire, puis en dormant une fois l’acte fini.

### La stabilité de l’image

Un décor ne doit jamais clignoter. Ces dix règles valent pour toute nouvelle zone et pour toute image générée (ImageGen).

1. **Aucune face en double.** Une boîte posée contre une autre s’arrête à elle ; une face cachée ne se construit pas.
2. **Aucune face superposée sans couche.** Ce qui se pose sur autre chose passe par `b.sur('DECAL', …)` ou par une fonction de `surfaces.js`. `SURFACE_LAYERS` donne l’ordre, pas une hauteur. Ne coupez jamais `depthTest` ou `depthWrite` pour cacher un conflit.
3. **Une seule hauteur du sol.** `surfaces.getSurfaceHeight` pour les pas, `surfaces.sampleTerrainHeight` pour le terrain nu. Pas de hauteur écrite à la main dans un lieu.
4. **Les rues se croisent, elles ne s’empilent pas.** `createRoadSurface` découpe les emprises, ouvre le terrain dessous et pose les passages piétons.
5. **Un repère de matière cohérent.** Un pavé, une planche, une façade gardent leur sens (`b.fil`) ; un joint se dessine avec `b.joint`, qui le fond dans la couleur moyenne au loin.
6. **Le bon filtrage.** De loin, toujours les tailles réduites de l’image (mipmaps) ; de près, le grain rétro. Les toiles dessinées en direct et les textures de données gardent leur réglage.
7. **Des transparences simples.** Plantes et images détourées : `alphaTest`, jamais `transparent`. La vraie transparence est réservée à l’eau, au verre et aux effets.
8. **Un détail qui arrive en fondu.** Silhouette et détail d’une tuile ne sont jamais entiers en même temps ; on charge à `PRES`, on rend à `LOIN`.
9. **Un terrain continu.** Ce qui épouse le relief est découpé sur sa grille (`draper`), sinon une fente s’ouvre.
10. **Une validation en mouvement.** Une capture fixe ne montre pas un clignotement. Marchez, tournez, passez derrière un arbre, puis ouvrez `#renderdebug` et cherchez les faces suspectes.

Images générées : elles entrent par `assets/atelier.py`, qui les range avec 16 pixels de marge et prolonge leurs bords. Ne posez jamais une image directement dans la planche.

`#renderdebug` (développement seulement) montre fil de fer, normales, profondeur, repères, matières, couches, transparences, morceaux, silhouettes, instances et ombres, et coupe chaque effet séparément. Son relevé ne supprime rien : il donne des endroits à regarder.

## Naël peint

- `nael/modele.js` taille ses pièces par-dessus le corps d’`athletes.js` : squelette, gestes et longueurs sont communs, seules les formes et la matière changent. `TENUE1` et `TENUE2` donnent quatre tons par couleur : ombre, moyen, clair, éclat.
- Yeux, étoile, numéro et bandes sont découpés dans les facettes (`decouper`), jamais posés dessus : rien ne peut clignoter.
- Les zones de touche suivent le corps sous le vêtement (`userData.corps`), pas l’ampleur du pantalon.
- Un autre athlète dans ce style : mêmes outils, ses propres pièces.

## Aya peinte

- `aya/modele.js` : mêmes outils que Naël (`window.peinture`). Le squelette change aussi (`MORPHS[1]`) : articulations et largeurs viennent des planches, un pixel de planche valant `U`. Ses vagues sont relevées point par point sur la planche.
- Tissus : manches, bas de pantalon, basques, bouts de ceinture et rubans sont des nappes de `story/etoffes.js` (`Toile`), habillées d’un patron peint. Celles d’un membre le suivent de près pendant un coup, trop rapide pour elles, et flottent le reste du temps.
- Le tibia est affiné sous le pantalon : à la course, il ne traverse pas le tissu.
- Course : `DESSINEES[1]` dans `locomotion.js`, relevée sur sa planche de quatre poses (contact, amorti, poussée, vol). Elle prend le relais de la foulée commune quand Aya court vraiment ; plus lente, elle trotte comme les autres. Une autre planche de course s’ajoute de la même façon. Pendant la course, poings fermés, et la ceinture suit sa forme en vol (`ceintureEnVol`).
- Sans navigateur, le corps suffit : silhouettes et zones de touche suivent `CORPS`, le corps nu de la planche.

## Téo peint

- `teo/modele.js` : mêmes outils que Naël (`window.peinture`). Ici le squelette change aussi (`MORPHS[2]`) : articulations et largeurs viennent des planches, un pixel de planche valant `U`.
- Tissus : culotte large, basques de la veste, bouts de ceinture et pans du bandeau sont des nappes de `story/etoffes.js` (`Toile`), habillées d’un patron peint dont chaque sommet désigne une place dans la nappe. Les manches et les mèches suivent un ressort. Sans navigateur, le corps suffit : silhouettes et zones de touche n’en dépendent pas.
- Deux filets sur les manches, jamais trois : trois bandes parallèles évoquent une marque.

## Ewan peint

- `ewan/modele.js` suit la même recette, avec les outils de Naël (`window.peinture`). La planche habillée d’Alexandre donne la construction ; ses longueurs d’os, relevées sur les pivots, sont dans `MORPHS[8]`. 1 pixel de la planche vaut .004023 dans le jeu.
- Les zones de touche suivent le corps gris de la planche (`CORPS`, posé dans `userData.corps`), pas l’ampleur du pantalon ni la cape.
- **Cape** : une nappe d’`etoffes.Etoffe`, cousue sous le col. Elle retombe sur les épaules et les bras, s’ouvre en l’air, traîne en course et se replace au demi-tour. Pantalon, béret et sacoche pèsent sur des ressorts. Rien de tout cela ne touche aux règles du duel.
- **Club** : la main gauche, gantée, le tient par le bout. `serrer` aligne le poing sur le manche. Dans une pose, `j:1` fait rejoindre le manche par la main droite.
- **Attitude** : épée longue et sang-froid. Au repos, la pose de l’illustration d’Alexandre : cambré, le club couché en travers des épaules, un doigt au bord du béret, qui penche alors de l’autre côté (`incline`). Il s’y installe en .38 seconde depuis sa garde basse, qui reste le départ de ses autres poses ; toutes les 5,6 secondes, le doigt tapote le béret. À cet instant, le club passe derrière la nuque : `contourner` ignore le buste et la tête, `node tests/club.cjs` vérifie qu’il ne les touche pas. Coups légers en taille et en estoc, course club traînant derrière, garde en parade. Les coups puissants restent des swings : la balle en a besoin.
- Limite : comme pour Naël, `#morpho` ne règle que les longueurs et la taille de ses pièces.

## Malo peint

- `malo/modele.js` : mêmes outils que Naël (`window.peinture`). Le squelette change aussi (`MORPHS[3]`) : articulations et largeurs viennent des planches, un pixel de planche valant `U`.
- Tissus : basque du gilet, bouts de ceinture, corde et mousqueton sont des toiles (`story/toile.js`) : une nappe de `story/etoffes.js` habillée d’un patron peint, dont chaque sommet désigne une place dans la nappe. La capuche suit un ressort et s’écarte des bras. Sans navigateur, le corps suffit : silhouettes et zones de touche n’en dépendent pas.
- Au repos, le ballon tient dans la main basse, comme sur l’illustration. Les rugbymen du mode Histoire partagent cette pose.

## Lin peint

- `lin/modele.js` : mêmes outils que Naël (`window.peinture`). Le squelette change aussi (`MORPHS[5]`) : un pixel de planche vaut `U`. Plus grand, il a aussi les bras plus longs : son allonge (`roster`) passe de .92 à 1, sans quoi ses coups s’arrêteraient avant ses poings.
- La planche est écrite telle quelle, vue de face, puis retournée par `COTE` : l’épaulière est du côté de l’adversaire, la cape courte et les pans plissés du côté de la caméra. Tourné vers la gauche, il est l’illustration ; vers la droite, son miroir.
- Cape et pans plissés sont des toiles (`story/toile.js`). Chaque étage de pans est cousu sur une charnière à la hanche qui suit la cuisse : empilés debout, ouverts en éventail dès que la jambe se lève.
- Au repos et à l’affiche (`ouvert` dans `athletes.js`), il tient le cavalier de l’illustration, les deux pieds vers l’extérieur. Le héros de l’Histoire qui apprend le bajiquan prend la même garde.
- La main s’ouvre pour les gestes de paume (`PAUME`), sinon c’est un poing.

## Yara peinte

- `yara/modele.js` : mêmes outils que Naël (`window.peinture`). Le squelette change aussi (`MORPHS[4]`) : un pixel de planche vaut `U`, bras courts et longues jambes compris.
- La tenue n’est pas symétrique : jambe nue, protège-bras vert, nœud et créole du côté 1 ; épaule découverte et jambe jaune à lacets du côté −1. Tournée vers la droite, elle est l’illustration.
- La coiffure est faite de mottes à facettes posées une par une (`MOTTES`), avec un ressort commun. Les plus proches du sol s’écrasent quand elle passe sur les mains.
- Le pan vert et les deux bouts de corde sont des toiles (`story/toile.js`).
- L’affiche (`poster`) tient la pose de l’illustration. La main haute y reste derrière l’oreille : plus en avant, elle cache le visage.
- Le repos est la ginga relevée sur la planche de 48 images d’Alexandre : table `GINGA` d’`athletes.js`, treize poses pour l’aller, le retour les relit à l’envers. Un aller-retour dure 1,6 s ; `collisions.js` lit la même horloge. Les attaques partent de cette pose et y reviennent.

## Mako peinte

- `mako/modele.js` : mêmes outils que Naël (`window.peinture`). Le squelette change aussi (`MORPHS[7]`) : un pixel de planche vaut `U`. Plus grande, épaules moins larges, bras plus courts, jambes longues.
- Sa planche est asymétrique : bras nu, nœud et bouts de ceinture côté caméra, manche côté adversaire. Tournée vers la droite, elle est l’illustration.
- La queue de cheval et les deux bouts de ceinture sont des toiles (`story/toile.js`). Deux formes rappelées : `REPOS`, celle de la planche, et `ELAN`, étirée derrière la course ; une onde les parcourt. `porte` déplace 80 % du tissu avec le corps : sans elle, un coup de deux images le fait fouetter devant le visage.
- La main est une griffe ouverte, ou une étrave aux doigts serrés quand elle nage, saute ou court (`NAGE`).
- Au repos et à l’affiche, elle tient la fente de l’illustration. Son portrait prend la même pose.

## Arun peint

- `arun/modele.js` : mêmes outils que Naël (`window.peinture`). Le squelette change aussi (`MORPHS[6]`) : un pixel de planche vaut `U`. Plus grand, tête petite, bras et jambes longs.
- La chemise ouverte est rigide jusqu'à la taille, puis en tissu (`basque`). Les feuilles sont peintes sur la chemise dépliée à plat (`deplie`), sinon elles s'étirent sur les flancs. Le tigre du dos (`TIGRE`) est relevé point par point sur la planche.
- Cinq toiles (`story/toile.js`) : le bas de la chemise, deux pans du krama, deux du mongkhon. `porte` leur fait suivre une part du mouvement du buste, rotation comprise : sans elle, un coup rapide retourne la chemise et découvre la taille.
- Krama côté caméra quand il regarde à droite : c'est l'illustration. À gauche, son miroir.
- Au repos et en victoire, il suit sa planche de poses clés à 24 images/s (`arun` dans `gardes.js`). Repos : garde haute à deux appuis, et le genou avant monte puis redescend toutes les deux secondes environ. Victoire : bras croisés, puis les six bras s'ouvrent. À l'affiche, il garde le genou levé de l'illustration.
- Coup de pied circulaire (`heavy`) : mêmes poses que la planche, mais les durées du jeu (17 images de préparation, 6 actives, 31 de retour, à 60 images/s), pour ne pas toucher à l'équilibre.
- Le poing de garde reste à moins de 70 % d'allonge pendant le coup de pied : au-delà, `athletes.js` le prend pour un bras qui frappe et le tend.
- Poing fermé par défaut, main ouverte pour les saisies et le rebord (`PAUME`).
- Bras d'esprit : `eveil` (0 à 3) dit combien de paires sont sorties. La même ouverture sert à la victoire, à l'affiche et au début de l'ultime.

## Le héros peint de l'Histoire

- `story/heros.js`, d'après les planches d'Alexandre : deux silhouettes (`SILHOUETTES`), choisies au début dans le scanner et modifiables au miroir. `P.fiche.heros` vaut 1 ou 2.
- Fixes, propres à chaque silhouette : crâne, visage, yeux, sourcils, proportions. Au joueur (`wardrobe.FIELDS`) : peau, coiffure, vêtements, accessoire, couleurs, voix, sac.
- `wardrobe.ALLURES` : la tenue de chaque planche. Changer de silhouette remplace seulement ce que le joueur n'a pas touché.
- Chaque habit est dessiné une seule fois, pour les deux corps (`HAUTS`, `BAS`, `PIEDS`). Les habitants portent les mêmes, à leur carrure.
- Sacs : `wardrobe.SACS`, une forme (besace, sac à dos, sac à cordon : `FORMES`) et une couleur. Le premier est celui de maman. L'ordre des listes est enregistré dans les sauvegardes : ajouter à la fin seulement.
- Boutique : prix dans `VITRINE` (`story/menus.js`). Ce qui n'y figure pas est offert, sauf les récompenses (`GAGNES`).
- Une partie d'avant les silhouettes garde cheveux, peau et habits, sur la silhouette 1.
- Ses zones de touche (`userData.corps`) suivent le corps, pas l'ampleur du tissu. Contrôle : `node tests/heros.cjs`.

## Les habitants peints de l'Histoire

- `story/tenues.js` : ce que la fiche d'un habitant change au corps peint du héros. `silhouette(d)` en tire carrure, mâchoire, yeux, sourcils et proportions, enfant ou adulte (`corps`, `tete`, `yeux`, `sourcils`, `age`, `taille`, `cils`, `rides`, `barbe`).
- Les habits taillés pour le héros suivent chaque carrure par une déformation (`carrure`), étoffes comprises : un vêtement ne se dessine qu'une fois.
- Un adulte porte la coupe longue des mêmes vêtements (`GRANDS`, heros.js). Seul le héros a la semelle jaune et les bandes blanches aux doigts.
- Les habits de métier et ceux d'un seul personnage (tablier, blouse, costume, NULL, Ohm) s'ajoutent à `HAUTS`, `BAS` et `PIEDS` dans ce fichier ; leur nom va dans `haut`, `bas` ou `chaussures` de la fiche. Leurs options : `tete`, `bras`, `avant`, `fard`, `gant`, `nappes`.
- Les visages se composent de listes, dans `tenues.js` : `VISAGES` (`tete`, 9 formes de crâne et de menton), `YEUX` (`yeux`, 9 types), `SOURCILS` (`sourcils`, 6), `NEZ` (`nez`, 5), et la couleur dans `EYES` d'`apparence.js` (`iris`, 14). Un passant ou un élève les tire au hasard, toujours les mêmes pour son numéro (`passant`, distribution.js). Le dessin de l'œil est dans `regard` (`peint.js`) : `forme` règle l'ouverture, `pupille` et `cils` le reste.
- Barbe et rides sont découpées dans les facettes du visage (`fard`), pas posées dessus.
- La foule est fondue en une seule pièce par personne (`monde.figure`), avec toutes les données de la peinture.
- Contrôle : `node tests/etoffes.cjs` et `node tests/coiffures.cjs`.

## Les personnages peints de l'Histoire

- `story/peint.js` : ce qu'ils ont en commun (tons peints, regard et bouche découpés dans le visage, mèches, tissu, montage). Un fichier par personnage dans `story/modeles/`, d'après les planches d'Alexandre.
- `story/modeles/kai.js` : Kaï. Corps mesuré sur la planche habillée, tête sur son gros plan ; les listes de points sont en pixels de ces planches, ce qui permet de les corriger en les comparant à l'image. Le manteau est une coque jusqu'à la taille, puis un tissu fendu dans le dos ; la sacoche se balance sur un ressort. `severe` (traits) garde son regard dur en toute humeur.
- Pour en ajouter un : `peint.modele('nom',{proportions,profil,palette,traits,pieces,tissus})`, puis `modele:'nom'` dans sa fiche (`story/distribution.js`) et son fichier dans `index.html`. `wardrobe.peinte` fait l'aiguillage.
- Ce qui pend est une toile (`story/toile.js`) habillée par `peint.patron`, avec les coupes d'`etoffes`. Contrôle : `node tests/etoffes.cjs`.
- Docteur Kanda : `story/modeles/kanda.js`. Le gant, le cadran et le brassard sont à sa droite, les fioles et la sacoche à sa gauche. Avec sa tablette, il porte la sacoche sur la hanche : devant, elle la traverserait. Ses bras sont courts et sa coiffure large : il a ses propres gestes (`geste@kanda` dans `story/gestes.js`), contrôlés par `tests/etoffes.cjs`. Debout, la main qui tient une tablette ne suit aucun geste (`joue`, `story/monde.js`).

### Alessia (`story/modeles/alessia.js`)

- Copie de l'apparence de la combattante (`alessia/modele.js`) : ici, aucun de ses coups. Une retouche de l'une ne change pas l'autre.
- Sa tête est petite pour le visage commun : elle est dessinée agrandie, `TETE` la ramène à sa taille et le cou compense. Le grand pinceau est porté dans le dos ; le lion, assis à côté d’elle, tourne la tête et remue la queue (`rig.suivre`).
- Onzième coach. En duel, elle retrouve le corps et les coups de la combattante. Son lieu est `murPeint` (`lieux/academie.js`) : un mur en plein air, face au sud, avec le lion `alessia-lion` coupé là où sa journée de plâtre s’arrête (`monde.peinture`). Garder le sol libre au sud : ses scènes s’y jouent.

### Fiona (`story/modeles/fiona.js`, identifiant interne `mei`)

- Un pixel de planche vaut `U`. Le béret est un disque penché (`HAUT`, `COTE`, `FACE`, `BORD`) ; les cheveux s'arrêtent sous son bord (`sousBeret`), sinon ils le percent.
- Le pantalon plissé : bassin et cuisses rigides, puis une cloche de tissu par jambe, du genou à la cheville, cousue sur un repère jumeau du mollet (`apres`). `jambe` ferme le haut de la cloche, visible quand elle est assise.
- Le sac à dos fait partie du buste ; seule l'étoile du porte-clés se balance. La main gauche se ferme quand elle est près de la bretelle (`PRISE`), place que lui donnent ses gestes `attente@mei` et `parle@mei`.
- `traits.douceur` (`peint.js`) retire de la sévérité à tous ses regards.

## Venus Perera

- Combattante n° 9 de `roster`.
- `venus/combat.js` : règles. Le duel appelle `venus.*` ; tout ce qu’elle pose ou lance vit dans `g.things`, et change de camp quand un miroir le renvoie. `p.pigment` (0 à 4) survit aux coups, pas à une vie perdue.
- `modele.js` : corps, tenues, objets tenus. `gestes.js` : poses, victoires, défaite, provocations. `effets.js` : images des techniques, version corrompue de CHIMÈRE-09, Crystal Bloom. `fard.js` : maquillage posé sur n’importe quel visage. `cinema.js` : entrée et Relooking divin.
- Dans `athletes.js`, `V9` désigne son propre corps et `G9` ses gestes sur un autre corps (le héros de l’Histoire qui apprend sa discipline).
- Palettes d’encre 39 à 43 : ses pigments. 44 : le lotus noir de CHIMÈRE-09.
- Ses dessins de l’accueil sont découpés dans sa fiche officielle.
- Contrôle : `node tests/venus.cjs`.

## Alessia

- Combattante n° 10 de `roster`. CHIMÈRE-09 passe au n° 11 : écris `BOSS`, jamais un chiffre.
- `alessia/combat.js` : règles. Comme pour Venus, ce qu’elle pose vit dans `g.things` (`bille`, `fresque`). Le mur (`MUR`) encaisse 15 points de dégâts venus de devant ; les prises et les ultimes passent.
- `modele.js` : corps, tenues, pinceau, lion ; `compagnie` donne un pinceau et un lion au héros de l’Histoire quand il choisit la fresque. `gestes.js` : poses ; sa garde au repos est de dos, donc tout ce qui part du sol passe par `face()`. `effets.js` : la peinture. `cinema.js` et `colosse.js` : entrée, Le Chef-d’œuvre, lion géant.
- Palette d’encre : une palette par numéro d’athlète, donc 10. 46 et 47 : sa seconde couleur et ses smashs. Style de ruban `R.PEINTURE`.
- Ordinateur : `tempers` et `forms` (`ai/profils.js`), bille et mur (`ai/cerveau.js`, `menaceAlessia`).
- Ses dessins de l’accueil sont découpés dans son guide de combat.
- Contrôle : `node tests/alessia.cjs`.

## Boss final : Chimère-09

- Combattant n° 11 de `fighters`, jamais de `roster` : aucune liste des athlètes ne le contient par accident. `cast()` l’ajoute au Versus une fois `arcade.boss` vrai.
- `chimere/fiche.js` : coups et corps. `modele.js`, `gestes.js` : modèle, squelette, poses. `combat.js` : réserve de vie, phases, noyau, assimilation, ordinateur, objets lancés. `effets.js`, `labo.js`, `cinema.js` : effets, laboratoire, scènes. `essai.js` : l’accès `#boss`.
- `game.boss` n’existe que dans un duel lancé avec la règle `boss:{intensity}`. Sans elle (Versus), c’est un combattant ordinaire, avec pourcentage et vies.
- L’ordinateur du boss ne lit jamais les touches du joueur : seulement ce qu’il a déjà vu. L’intensité allonge ou raccourcit ses préparations et ses pauses, jamais ses dégâts.
- Une attaque du boss a toujours une préparation visible, une récupération et une réponse. Aucun texte n’annonce un coup, une phase ou un point faible.
- Contrôle : `node tests/chimere.cjs` (dix athlètes, trois intensités, chaque coup, noyau, rupture, tous les terrains).
- Limites : il n’est pas éditable dans SPARK STUDIO ; il n’a pas de musique à lui, il prend celle du dernier adversaire.

## SPARK STUDIO

Le studio ajoute une couche au-dessus des gestes écrits en code ; il ne les remplace jamais.

- `studio/squelette.js` : lit la pose d’un athlète, la repose, IK, FK, courbes, miroir, transfert. Un geste d’origine est « relevé » en poses clés (`bake`) quand on l’ouvre.
- `studio/moteur.js` (`sparkMods`) : pose les animations appliquées sur le moteur. `use([])` rend les fiches d’origine à l’identique. Une fiche modifiée porte `exact` : le ressenti ne la réécrit pas, l’image dessinée est l’image jouée. Les volumes de collision sont relevés sur la nouvelle animation.
- `studio/creations-data.js` : créations livrées avec le jeu, exportées par le studio. Vide au départ.
- Fenêtre : `noyau` (état, annulation, poses), `vue` (3D, poignées), `temps` (ligne de temps), `panneaux`, `combat`, `modele`, `biblio`, `projets` (sauvegarde, échanges), `essai` (TEST), `studio` (barres, raccourcis, démarrage). Ces fichiers ne font rien tant que l’adresse ne finit pas par `#studio`.
- Format d’animation : `version: 1`, contrôlé par `cleanAnim` à chaque lecture. Un champ nouveau s’ajoute là, avec une valeur par défaut, pour que les anciens fichiers restent lisibles.
- Limites : les entrées et les cinématiques ne sont pas des postures, elles ne s’éditent pas ; le moteur ne connaît que des sphères et des capsules ; un projectile garde ses propres dégâts ; un personnage dupliqué est une variante enregistrée, pas une dixième place dans la sélection.
- Contrôle : `node tests/studio.cjs`. Il vérifie notamment qu’un coup ouvert sans modification garde sa portée, son instant et ses dégâts.
