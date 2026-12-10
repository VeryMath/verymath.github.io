#!/bin/sh
# Rebuild the third-party files served from assets/lib and assets/fonts.
# Versions are pinned below and documented in assets/lib/README.md.
# Requirements: node/npm, curl, python3 with fonttools==4.55.3 and brotli.
set -eu

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
WORK="$ROOT/.vm-work/vendor"
THREE_VERSION="0.187.0"
ESBUILD_VERSION="0.28.2"
FONT_COMMIT="1179807583d55291a13604e30b6affd988d08bb4"
FONT_URL="https://raw.githubusercontent.com/google/fonts/$FONT_COMMIT/ofl/notoserifsc"

mkdir -p "$WORK" "$ROOT/assets/lib/three" "$ROOT/assets/fonts"

npm install --prefix "$WORK" --no-save --silent "three@$THREE_VERSION" "esbuild@$ESBUILD_VERSION"
NODE_PATH="$WORK/node_modules" "$WORK/node_modules/.bin/esbuild" "$ROOT/tools/three-entry.js" \
  --bundle --format=esm --minify --target=es2020 --legal-comments=none \
  --banner:js="/* three.js $THREE_VERSION (MIT License, https://github.com/mrdoob/three.js). Tree-shaken subset built by tools/build-vendor-assets.sh. */" \
  --outfile="$ROOT/assets/lib/three/three-vm.min.js"
cp "$WORK/node_modules/three/LICENSE" "$ROOT/assets/lib/three/LICENSE"

if [ ! -f "$WORK/NotoSerifSC.ttf" ]; then
  curl -fsSL -o "$WORK/NotoSerifSC.ttf" "$FONT_URL/NotoSerifSC%5Bwght%5D.ttf"
fi
curl -fsSL -o "$ROOT/assets/fonts/OFL.txt" "$FONT_URL/OFL.txt"
python3 "$ROOT/tools/subset_heading_font.py" "$WORK/NotoSerifSC.ttf" "$ROOT/assets/fonts/noto-serif-sc-vm-600.woff2"

LATIN_URL="https://raw.githubusercontent.com/google/fonts/$FONT_COMMIT/ofl/sourceserif4"
if [ ! -f "$WORK/SourceSerif4.ttf" ]; then
  curl -fsSL -o "$WORK/SourceSerif4.ttf" "$LATIN_URL/SourceSerif4%5Bopsz,wght%5D.ttf"
fi
curl -fsSL -o "$ROOT/assets/fonts/OFL-SourceSerif4.txt" "$LATIN_URL/OFL.txt"
python3 "$ROOT/tools/subset_heading_font.py" --latin "$WORK/SourceSerif4.ttf" "$ROOT/assets/fonts/source-serif-4-vm-600.woff2"

ls -l "$ROOT/assets/lib/three/three-vm.min.js" "$ROOT/assets/fonts/"*.woff2
