# fall.sh "<name> <set>" ...: drive 0's fall begun again, each version
i=0; for x in "$@"; do set -- $x; ( o=$(bash beg.sh fall_$1 ${PACE:-0.9} 344,700 "$2" 284,-3.9,27,0,0); echo "$1 $2: $(echo "$o" | cut -c1-150)" ) & done; wait
