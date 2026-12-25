# Images d'un film : bash venus/outils/film.sh nom "[[false,9,0,20],…]" [colonnes largeur] -> /tmp/cap/nom.png ([entrée ?, attaquant, rival, pas])
D=/tmp/cap; mkdir -p $D; sed "s/__L__/$2/;s/__C__/${3:-3}/;s/__W__/${4:-560}/;s/'film'/'$1'/" venus/outils/film.js > $D/_$1.js; node venus/outils/cap.mjs $D/_$1.js $D/ 1280 720
