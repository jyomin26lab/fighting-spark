# Depuis la racine : bash venus/outils/v3.sh nom "[['kiss',30,40]]" [pigment] [colonnes L H décor] -> /tmp/cap/nom.png
O=venus/outils; D=/tmp/cap; mkdir -p $D
(cat $O/lib.js; echo "const NOM='$1',PIG=${3:-null},COLS=${4:-4},CW=${5:-430},CH=${6:-300},DECOR=${7:-2};"; sed "s/ARG/$2/" $O/v3.js) > $D/_$1.js; node $O/cap.mjs $D/_$1.js $D/ 1280 720
