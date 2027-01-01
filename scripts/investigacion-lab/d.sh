#!/bin/bash
# d.sh scene width samples out-folder blank-label.png : the two pictures of the mix
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --python-exit-code 1 -P "$(dirname "$0")/escenas.py" -- --scene $1 --sheet "$5" --out "$4/$1.png" --width $2 --samples $3 2>&1 | grep -E "Error|Traceback|File \"|Saved|Time:.*Saving" | sed "s/^/$1 /"
