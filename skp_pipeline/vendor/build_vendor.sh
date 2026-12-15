#!/bin/sh
# Bundle three.js r170 and the add-ons the pages use into three-bundle.min.js.
# Needs node; installs three@0.170.0 and esbuild into a temporary folder.
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
TMP=$(mktemp -d)
cd "$TMP"
npm init -y >/dev/null
npm i --no-save three@0.170.0 esbuild@0.24 >/dev/null
cp "$HERE/vendor_entry.js" .
npx esbuild vendor_entry.js --bundle --minify --format=iife --legal-comments=inline --target=es2020 \
  --alias:three/addons=three/examples/jsm --outfile="$HERE/three-bundle.min.js"
rm -rf "$TMP"
