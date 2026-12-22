# FIGHTING SPARK · Bilan de la deuxième version

[Jeu autonome](../dist/FIGHTING-SPARK.html) · [Guide](../README.md) · [Aperçu du jeu](apercu.jpg) · [Nouveautés en images](nouveautes.jpg) · [Reproduire les tests](../CONCEPTION.md)

## Essayer les changements

1. Appuie sur **J** à l’accueil pour lire le guide. À la sélection, la même touche ouvre les cinq démonstrations de l’athlète. Les flèches changent le geste. Le jeu rejoue les commandes dans un duel indépendant, avec les deux personnages choisis.
2. Sur un terrain en duel libre ou contre le CPU, **J** donne accès aux vies et au temps. Pendant l’entraînement, **Échap** ouvre les réglages et le défi du pivot.
3. Après un duel, appuie sur **J** pour revoir les quatre dernières secondes disponibles. Mets la lecture en pause avec Entrée et parcours les images avec les flèches. Quitte avec Échap pour lancer une revanche.

## Résultats de combat

Le [test du duel](../tests/duel.cjs) place Naël à droite et Aya à gauche. Sans esquive, le rebond inflige 8 points à Aya. Avec une esquive basse et un pivot au bon moment, elle garde 0 %. Si Naël s’arrête trop tôt, la prise échoue.

| Dégâts de Naël au départ | Après le pivot | Position horizontale minimale | Résultat |
|---:|---:|---:|---|
| 10 % | 22 % | −7,17 | Naël reste sur le terrain |
| 126 % | 138 % | −15,08 | Aya gagne par sortie à gauche |

Les contrôles couvrent les 24 spéciaux, les ultimes, les puissantes à plusieurs charges, la garde et les saisies, les contacts simultanés, les retours des six athlètes sur les deux bords, les traversées de plateformes, la limite supérieure, les jauges et les règles. Les essais incluent le rebond de Naël, le contre d’Aya, la reprise de Téo, l’armure de Malo et les relances de Yara et Lin.

### Duels entre CPU

Le [script de comparaison](../tests/balance.cjs) joue chaque paire dans les deux sens, avec des graines reproductibles et une arène par paire. Les 18 rencontres entre athlètes identiques sont comprises dans les durées. Sur **108 duels**, aucune vie perdue à 0 % et aucune fin au temps. [Données détaillées](balance.json)

| Niveau | Duels | Durée moyenne simulée | Extrêmes |
|---|---:|---:|---:|
| Découverte | 36 | 82,72 s | 56,75 à 115,53 s |
| Sportif | 36 | 64,74 s | 28,88 à 90,52 s |
| Expert | 36 | 53,19 s | 38,02 à 75,57 s |

Sur 30 rencontres par athlète face aux autres disciplines, Aya en gagne 20, Yara 17, Malo 16, Lin 13, Naël et Téo 12 chacun. Ces résultats dépendent des choix du CPU, du terrain et des positions de départ. Le plaquage de Malo a été réduit lors de l’ajustement. Les rencontres entre joueurs restent à évaluer.

Le test de **144 ultimes** place l’attaquant au centre du Toit et la cible à une unité. La cible reçoit le coup puis tente de revenir. Nombre de sorties sur 36 combinaisons par pourcentage initial, dans ce scénario uniquement.

| Départ | 0 % | 30 % | 65 % | 126 % |
|---|---:|---:|---:|---:|
| Sorties | 0 | 19 | 32 | 36 |

## Contrôles techniques

- [Poses](../tests/poses.cjs) — 38 594 poses, 3 152 contacts géométriques et quatre rebonds synchronisés. Les deux tenues et les deux orientations sont couvertes.
- [Commandes](../tests/input.cjs) — 12 scénarios couvrent le clavier, les impulsions brèves, la navigation, la réaffectation, les contrôleurs simulés, la perte de focus et les déconnexions.
- [Ralenti](../tests/replay.cjs) — 515 pas pour contrôler le remplacement des anciennes images dans le tampon de 240, la pause, le déplacement et la reprise.
- [Audio](../tests/sound.cjs) — 25 types d’événements, changement de musique, limite de voix, pause et masquage de la page. Chrome a synthétisé 31 extraits isolés à 48 kHz, avec un pic maximal d’environ 0,31 sur 1. Le mixage en partie reste à évaluer à l’écoute.
- [Navigateur](../tests/browser.mjs) — trois manches abrégées et deux revanches par résolution, avec pause, pivot et ralenti. Un test raccourcit le chronomètre, un autre rejoue la séquence du pivot et le dernier approche le perdant de la limite. Aucun échec JavaScript relevé sur ces parcours.
- En 720p, le test ouvre aussi le guide, vérifie les 30 démonstrations dont 27 infligent des dégâts, modifie les règles, rétablit les valeurs par défaut, reconnecte une manette simulée, contrôle les préférences après rechargement, réussit le défi et restaure la session libre.

## Rendu local

Chrome sans fenêtre sous Windows, NVIDIA GeForce RTX 4060 Ti, ANGLE Direct3D 11. Le comptage sur environ 3,1 s en combat mesure les appels de rendu dans la page et les pas de simulation. Une image de revanche demande 39 appels WebGL et 17 448 triangles, hors interface 2D. Les mesures portent sur une seule configuration.

| Fichier | Résolution | Rendus/s | Pas/s | Relevé |
|---|---|---:|---:|---|
| Autonome | 1280 × 720 | 144,05 | 59,94 | [JSON](720p-tests.json) |
| Sources | 1600 × 900 | 144,01 | 59,92 | [JSON](900p-tests.json) |
| Autonome | 1920 × 1080 | 144,04 | 59,94 | [JSON](1080p-tests.json) |

[Guide](720p-guide.png) · [Techniques](720p-coups.png) · [Règles](720p-regles.png) · [Cour](720p-cour.png) · [Entraînement](720p-entrainement.png) · [Défi](720p-defi.png) · [Pivot réussi](720p-pivot.png) · [Ralenti](1080p-ralenti.png)

[Rebond](720p-action-10.jpg) · [Esquive](720p-action-30.jpg) · [Prise](720p-action-64.jpg) · [Impact](720p-action-75.jpg) · [Éjection](720p-action-99.jpg) · [Sortie du cadre](720p-action-113.jpg)

### Appréciation visuelle interne sur 3

Les notes servent à suivre la production. Elles reflètent une inspection interne des captures et des contrôles disponibles.

| Critère | Départ | Version 2 | Observation |
|---|---:|---:|---|
| Direction artistique | 2,5 | 2,5 | Palette chaude et typographie conservées |
| Athlètes | 2,5 | 2,75 | Appuis, dribbles et contacts retravaillés |
| Adversaire et contraintes | 2 | 2,5 | Meilleurs retours aux bords et indicateurs de ressources |
| Interactions | 2 | 2,75 | Démonstrations jouées et exercice guidé |
| Monde | 2,5 | 2,5 | Deux environnements urbains animés |
| Matières | 2 | 2 | Vêtements en aplats facettés |
| Lumière | 2 | 2 | Éclairage chaud et ombres de contact |
| Effets et gestes | 2 | 2,5 | Traînées, gestes différenciés et zoom final |
| Interface | 2,5 | 2,75 | Guide, nouvelles fiches et contrôle du ralenti |
| Mesures | 2 | 2,5 | Trois résolutions et davantage de scénarios de régression |

## Limites

Il reste à tester des manettes physiques, leurs vibrations, le ressenti en duel humain et le mixage à l’écoute. Des intersections de membres peuvent subsister dans les saisies. Les réglages dépendent du stockage local autorisé par le navigateur. Les essais de rendu ont été faits dans Chrome sur PC. Seules deux références visuelles locales étaient disponibles pour la création initiale, les autres disciplines ont été interprétées à partir des descriptions.
