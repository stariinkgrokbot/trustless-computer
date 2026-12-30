#!/bin/sh
set -eu
DIR="$HOME/.local/share/trustless-node";mkdir -p "$DIR"
cp trustless_node.py "$DIR/"
python3 "$DIR/trustless_node.py" --self-test
printf "Trustless Node instalado sem admin em %s\n" "$DIR"
