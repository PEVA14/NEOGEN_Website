#!/bin/bash
# Enciende lo que haga falta de la revisión de bolsa y pago, y dice dónde está.
#   bash revision-compra/abrir.sh
# No recompila, no publica y no apaga nada que ya esté encendido. Los dos sitios
# corren con proveedores SIMULADOS: no sale ninguna petición de esta computadora.
aqui="$(cd "$(dirname "$0")/.." && pwd)"
arboles="$(dirname "$aqui")"
bitacora="${TMPDIR:-/tmp}/neogen-compra"
mkdir -p "$bitacora"
source "$aqui/revision-compra/entorno.sh"

vivo() { curl -s -o /dev/null -m 3 "http://localhost:$1"; }
sitio() { # puerto, carpeta, nombre
  if vivo "$1"; then echo "$3: ya estaba encendido"; return; fi
  hecho="$arboles/$2/.next/BUILD_ID"
  if [ ! -f "$hecho" ] || [ -n "$(cd "$arboles/$2" && find src public -type f -newer "$hecho" -print -quit)" ]; then
    echo "$3: compilando (un minuto)"
    (cd "$arboles/$2" && npx next build) > "$bitacora/$1-build.log" 2>&1 || { echo "$3: no compiló, ver $bitacora/$1-build.log"; return; }
  fi
  (cd "$arboles/$2" && NODE_OPTIONS='--import "'"$aqui"'/revision-compra/simulador.mjs"' \
    exec nohup node node_modules/next/dist/bin/next start -H 127.0.0.1 -p "$1") > "$bitacora/$1.log" 2>&1 < /dev/null &
  echo "$3: encendiendo"
}

sitio 3150 compra-actual "Experiencia actual (http://localhost:3151)"
sitio 3140 compra "Propuesta (http://localhost:3141)"
if vivo 3160; then
  echo "Centro de revisión: ya estaba encendido"
else
  (cd "$aqui" && exec nohup node revision-compra/server.mjs) > "$bitacora/3160.log" 2>&1 < /dev/null &
fi
sleep 2
echo
echo "Centro de revisión: http://localhost:3160"
