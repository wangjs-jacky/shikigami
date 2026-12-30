#!/bin/sh
# Draws the pictures of the app again in four languages, from its own views with made-up data. No window opens. Needs Go and cwebp.
set -e
cd "$(dirname "$0")"
out=$(mktemp -d)
trap 'rm -rf "$out"' EXIT
(cd ../app && SITE_SHOTS="$out" go test ./view -run TestSiteShots -count=1)
for f in "$out"/*.png; do
  cwebp -quiet -q 82 -m 6 -sharp_yuv "$f" -o "assets/$(basename "$f" .png).webp"
done
