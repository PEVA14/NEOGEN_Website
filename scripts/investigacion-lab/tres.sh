#!/bin/bash
# the three receptors, four lights, one at a time
export OUT=/private/tmp/claude-501/s/848996379910/scratchpad/f; cd "$(dirname "$0")"
for v in sun 0 1 2; do ./r.sh tres-$v tres -1 $v 2300 64; done
cd ../.. && node scripts/investigacion-lab/export.mjs $OUT | grep tres
