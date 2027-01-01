#!/bin/bash
# r.sh name scene tile var width samples
B=/Applications/Blender.app/Contents/MacOS/Blender; O=${OUT:-/private/tmp/claude-501/s/848996379910/scratchpad/r}
$B -b --factory-startup --python-exit-code 1 -P "$(dirname "$0")/escenas.py" -- --scene $2 --tile $3 --var "$4" --out $O/$1.png --width $5 --samples $6 2>&1 | grep -E "Error|Traceback|File \"|Saved|beads" | sed "s/^/$1 /"
