#!/bin/sh
# Stamp a new version into the app before each push.
v=$(date -u +%Y%m%d-%H%M%S)
sed -i "s/const VER='[^']*'/const VER='$v'/" index.html
sed -i "s/writing\.js?v=[^\"]*/writing.js?v=$v/" index.html
sed -i "s/writing\/places\.js?v=[^\"]*/writing\/places.js?v=$v/" index.html
echo "$v" > version.txt
