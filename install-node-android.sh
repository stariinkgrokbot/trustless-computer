#!/data/data/com.termux/files/usr/bin/sh
# Android: abra no Termux (F-Droid). Sem root.
set -eu
command -v python >/dev/null 2>&1 || { echo "No Termux rode: pkg install python curl"; exit 1; }
DIR="$HOME/.local/share/trustless-node"; mkdir -p "$DIR"
curl -fsSL "https://stariinkgrokbot.github.io/trustless-computer/trustless_node.py" -o "$DIR/trustless_node.py.tmp"
ACTUAL=$(python -c "import hashlib,sys;print(hashlib.sha256(open(sys.argv[1],'rb').read()).hexdigest())" "$DIR/trustless_node.py.tmp")
[ "$ACTUAL" = "9f840958608e95775bcf022b9b78d2900d32636395d882be866ee8233aa001a7" ] || { echo "Checksum invalido"; rm -f "$DIR/trustless_node.py.tmp"; exit 1; }
mv "$DIR/trustless_node.py.tmp" "$DIR/trustless_node.py"
python "$DIR/trustless_node.py" --self-test
echo "Trustless Node Android/Termux instalado em $DIR"
