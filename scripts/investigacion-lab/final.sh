#!/bin/bash
# final.sh 1|2 : two queues, never more than two Blender processes (the GPU runs out of memory at three)
export OUT=/private/tmp/claude-501/s/848996379910/scratchpad/f; cd "$(dirname "$0")"
if [ "$1" = 1 ]; then
  for t in 0 1 2 3 4 5; do ./r.sh w$t wall $t "" 1600 72; done
  for v in sun 0 1 2; do ./r.sh tres-$v tres -1 $v 2100 72; done
else
  for s in celulas membrana acople tripeptido enlace; do ./r.sh $s $s -1 "" 1700 56; done
  for t in 0 1 2 3 4 5; do ./r.sh v$t visita $t "" 1900 64; done
fi
