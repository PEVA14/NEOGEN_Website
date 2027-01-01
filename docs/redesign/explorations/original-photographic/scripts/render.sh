#!/bin/bash
# The collection at review size. One job at a time (one GPU); a picture that exists is skipped.
#   render.sh <raw folder>
cd "$(dirname "$0")/../../../../.." || exit 1
OUT=${1:?raw folder}; mkdir -p "$OUT"
shot() { # name width samples shot [options]
  local n=$1 w=$2 s=$3 k=$4; shift 4; local x=png; [[ "$*" == *--pass* ]] && x=exr
  [ -f "$OUT/$n.$x" ] && return; local t=$SECONDS
  /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --python-exit-code 1 -P docs/redesign/explorations/original-photographic/scripts/studio.py -- \
    --shot "$k" --out "$OUT/.$n.$x" --width "$w" --samples "$s" "$@" > "$OUT/$n.log" 2>&1 && mv "$OUT/.$n.$x" "$OUT/$n.$x" && echo "$n $((SECONDS-t))s" || echo "$n FAILED"
}
for p in white black uv; do shot shelf-$p 960 112 shelf --pass $p; shot reta-$p 1500 112 world_reta --pass $p; done
shot hero-wall 2560 80 hero_wall --layer wall;      shot hero-vial 2560 128 hero_wall --layer vial
shot hero-mobile-wall 1170 96 hero_mobile --layer wall; shot hero-mobile-vial 1170 128 hero_mobile --layer vial
shot six 2800 96 six;            shot panorama 2520 96 panorama
shot world-reta 1800 112 world_reta; shot world-glow 1800 112 world_glow --label glow--70-mg; shot world-ghk 1800 112 world_ghk --label ghk-cu--50-mg
shot row 2400 96 row;            shot grid 2400 96 grid
shot frost 1280 112 frost;       shot packaging 1280 112 packaging
shot macro-seal 1500 112 macro_seal; shot macro-base 1500 112 macro_base; shot macro-label 1280 112 macro_label
shot hero-float 1200 128 hero_float
