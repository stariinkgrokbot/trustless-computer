#!/bin/sh
set -eu
DIR="$HOME/.local/share/trustless-node"; mkdir -p "$DIR"
URL="https://stariinkgrokbot.github.io/trustless-computer/trustless_node.py"; EXPECTED="9f840958608e95775bcf022b9b78d2900d32636395d882be866ee8233aa001a7"
if command -v curl >/dev/null 2>&1; then curl -fsSL "$URL" -o "$DIR/trustless_node.py.tmp";
elif command -v wget >/dev/null 2>&1; then wget -qO "$DIR/trustless_node.py.tmp" "$URL";
else echo "Instale curl ou wget e tente de novo." >&2; exit 1; fi
ACTUAL=$(python3 -c "import hashlib,sys;print(hashlib.sha256(open(sys.argv[1],'rb').read()).hexdigest())" "$DIR/trustless_node.py.tmp")
[ "$ACTUAL" = "$EXPECTED" ] || { echo "Checksum invalido: $ACTUAL" >&2; rm -f "$DIR/trustless_node.py.tmp"; exit 1; }
mv "$DIR/trustless_node.py.tmp" "$DIR/trustless_node.py"
python3 "$DIR/trustless_node.py" --self-test
printf "Trustless Node instalado sem admin em %s\n" "$DIR"
