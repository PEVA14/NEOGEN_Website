#!/bin/bash
# Enciende lo que haga falta del centro de revisión y dice dónde está.
#   bash revision/abrir.sh
# No recompila, no publica y no apaga nada que ya esté encendido.
aqui="$(cd "$(dirname "$0")/.." && pwd)"
arboles="$(dirname "$aqui")"
bitacora="${TMPDIR:-/tmp}/neogen-revision"
mkdir -p "$bitacora"

vivo() { curl -s -o /dev/null -m 3 "http://localhost:$1"; }
sitio() { # puerto, carpeta, nombre
  if vivo "$1"; then echo "$3: ya estaba encendido, http://localhost:$1"; return; fi
  [ -d "$arboles/$2/.next" ] || { echo "$3: falta compilar en $arboles/$2 (npm run build)"; return; }
  (cd "$arboles/$2" && exec nohup npx next start -p "$1") > "$bitacora/$1.log" 2>&1 < /dev/null &
  echo "$3: http://localhost:$1"
}

sitio 3120 noche "Propuesta"
sitio 3110 evolucion-interactiva "Punto de partida"
sitio 3111 explora-direcciones "Direcciones anteriores"
if vivo 3100; then
  echo "Centro de revisión: ya estaba encendido, http://localhost:3100"
else
  (cd "$aqui" && exec nohup node revision/server.mjs) > "$bitacora/3100.log" 2>&1 < /dev/null &
  sleep 2
  echo "Centro de revisión: http://localhost:3100"
fi
