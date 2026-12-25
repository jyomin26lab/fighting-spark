# Depuis la racine : bash venus/outils/v3.sh nom "[['kiss',30,40]]" [pigment] [colonnes L H décor] -> captures/nom.png
O=venus/outils; mkdir -p captures
(cat $O/lib.js; echo "const NOM='$1',PIG=${3:-null},COLS=${4:-4},CW=${5:-430},CH=${6:-300},DECOR=${7:-2};"; sed "s/ARG/$2/" $O/v3.js) > captures/_$1.js; node $O/cap.mjs captures/_$1.js captures/ 1280 720
