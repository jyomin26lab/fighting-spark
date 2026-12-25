# Bible artistique de FIGHTING SPARK

Toutes les images du jeu doivent paraître sorties de la même équipe, celle d’un jeu de console japonais de 2002 (GameCube, PlayStation 2, Dreamcast). Les textes anglais envoyés à Codex ImageGen sont dans `catalogue.json` (`styles` et `jamais`) ; cette page en donne les règles.

## Règles communes

| Sujet | Règle |
|---|---|
| Palette | crème `#F6E7C4`, mandarine `#FF8A2A`, vermillon `#E8482A`, or `#FFD23A`, rose cerisier `#F4A0CC`, vert feuille `#7CB83A`, vert profond `#3E7A3A`, aigue-marine `#2FB6C8`, ciel `#5AB4F0`, bleu des toits `#3F5AA0`, indigo `#2A2A5E` |
| Valeurs | trois par couleur : clair, moyen, ombre. Dégradé seulement dans un ciel |
| Ombres | lumière crème venue du haut à gauche ; l’ombre glisse vers le bleu-violet, jamais vers le gris ou le noir |
| Formes | grandes facettes franches, anguleuses ; une silhouette lisible en noir |
| Détail | lisible en 480 lignes. Un détail qui disparaît à la distance de jeu n’a pas à exister |
| Contraste | plus faible au loin qu’au premier plan : les combattants restent ce qu’il y a de plus net à l’image |
| Trait | aucun dans les décors ; indigo, plein et délié, dans les imprimés ; gras et tremblé dans les dessins d’enfant |
| Motif récurrent | l’étoile à quatre branches, le Spark |
| Mots et chiffres | jamais dans une image, sauf les noms propres des marques, ajoutés par l’atelier avec une vraie police |

## Six manières

- **peint** : ciels, horizons, fonds de terrain, végétation. Sans trait.
- **imprimé** : affiches, couvertures, publicités, écrans. Quatre à six encres.
- **crayon** : dessins d’enfant, papier jauni, cinq ou six couleurs.
- **science** : planches du docteur Kanda, plume technique et gouache, beaucoup de papier vide.
- **matière** : textures répétables, vues de face, éclairées partout pareil.
- **effet** : éclats de combat, trois gris sur noir ; le jeu leur donne la couleur de l’athlète. Silhouette asymétrique et reconnaissable en noir, pointes effilées, coup de pinceau, poussée vers la droite. Jamais de rond régulier, de flou ni de fumée réaliste.

## Tailles dans le jeu

Ciel 1024, fond de terrain et horizon 1536 à 2048, matière 128, petites images de 64 à 256 rassemblées sur une seule planche, effets 192 par case, formes d’effets 256 par case (`python assets/atelier.py formes`).

## Marques

VOLT (équipement), PULSE (vêtements), KICKOFF (football), HIKARI MART (supérette), HIKARI TRANSIT (transports), SPARK LEAGUE (compétition), SEICHŌ (académie), KANDA RESEARCH (laboratoire). Une marque se place là où elle vend, joue ou travaille ; jamais pour remplir un mur.

## Ajouter une image

1. Capturer le lieu et nommer sa faiblesse.
2. Ajouter une fiche dans `catalogue.json` : références, consigne, réglages `jeu`.
3. `python assets/atelier.py generer <id>` puis `python assets/atelier.py preparer`.
4. La poser dans la scène, capturer à la distance du joueur, avec et sans filtre cathodique, comparer, corriger.

`originaux/` garde les images de Codex, `jeu/` les versions allégées, `references/` ce qui a servi de modèle, `MANIFESTE.md` la liste complète.
