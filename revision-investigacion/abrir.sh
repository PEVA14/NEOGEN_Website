#!/bin/bash
# Starts whatever the Research review hub still needs. Publishes nothing and stops nothing.
#   bash revision-investigacion/abrir.sh
aqui="$(cd "$(dirname "$0")/.." && pwd)"; log="${TMPDIR:-/tmp}/neogen-investigacion"; mkdir -p "$log"
vivo() { curl -s -o /dev/null -m 3 "http://localhost:$1"; }
if ! vivo 3130; then
  [ -f "$aqui/.next/BUILD_ID" ] || { echo "Building first, this takes a minute or two."; (cd "$aqui" && npm run build > "$log/build.log" 2>&1) || { echo "The build failed: $log/build.log"; exit 1; }; }
  (cd "$aqui" && exec nohup npx next start -p 3130) > "$log/3130.log" 2>&1 < /dev/null &
fi
mio() { curl -s -m 3 http://localhost:3142 | grep -q "NEOGEN Research, the mix"; }
if vivo 3142 && ! mio; then echo "Port 3142 is in use by something else. Nothing was stopped."; exit 1; fi
mio || { (cd "$aqui" && exec nohup node revision-investigacion/server.mjs) > "$log/3142.log" 2>&1 < /dev/null & }
for _ in 1 2 3 4 5 6 7 8 9 10; do vivo 3130 && mio && break; sleep 1; done
echo "Research review hub: http://localhost:3142"
