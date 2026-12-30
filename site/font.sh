#!/bin/sh
# Cuts the display fonts down to the characters in the headings: font.sh <WDXLLubrifontSC-Regular.ttf> <WDXLLubrifontJPN-Regular.ttf> <DoHyeon-Regular.ttf>
# Needs uv and the full fonts, https://github.com/google/fonts/tree/main/ofl/wdxllubrifontsc and …/wdxllubrifontjpn and …/dohyeon
# (SIL Open Font License, assets/OFL.txt and OFL.ko.txt)
set -e
sc=$(realpath "$1") jpn=$(realpath "$2") kr=$(realpath "$3")
cd "$(dirname "$0")"
bun build.ts --glyphs
cut() { uv run --no-project --with fonttools --with brotli pyftsubset "$1" --text-file="assets/$2.txt" --flavor=woff2 --layout-features='*' --output-file="assets/$2.woff2"; }
cut "$sc" display
cut "$jpn" display.ja
cut "$kr" display.ko
