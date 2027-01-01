#!/bin/sh
# Refait public/planete-3d.html à partir de planete.js (three et esbuild sont pris dans un dossier à part).
set -e
ici=$(cd "$(dirname "$0")" && pwd); T=${ATELIER:-$(mktemp -d)}
[ -d "$T/node_modules/three" ] || npm i --prefix "$T" three@0.188.0 esbuild
cp "$ici/planete.js" "$T/planete.js"
"$T/node_modules/.bin/esbuild" "$T/planete.js" --bundle --minify --outfile="$T/planete.min.js" --log-level=warning
{ cat "$ici/debut.html"; printf '<script>'; sed 's#</script#<\\/script#g' "$T/planete.min.js"; printf '</script>'; } > "$ici/../../public/planete-3d.html"
