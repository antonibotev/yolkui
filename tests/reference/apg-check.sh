#!/bin/sh
# Compares tests/reference/apg/ with the W3C's latest pattern pages
# (github.com/w3c/aria-practices, main). Prints which pages changed.
#   sh tests/reference/apg-check.sh           report only
#   sh tests/reference/apg-check.sh --update  take the new pages, then run
#                                               tests/apg-coverage.test.ts: it lists
#                                               every line that changed or is new
set -e
cd "$(dirname "$0")/../.."
T=$(mktemp -d)
trap 'rm -rf "$T"' EXIT
git clone -q --depth 1 --filter=blob:none --sparse https://github.com/w3c/aria-practices.git "$T/apg"
git -C "$T/apg" sparse-checkout set content/patterns
mkdir "$T/new"
cp "$T"/apg/content/patterns/*/*-pattern.html "$T/new/"
echo "W3C main: $(git -C "$T/apg" log -1 --format='%h %cs')"
if diff -rq tests/reference/apg "$T/new" >"$T/diff"; then
  echo "No pattern page changed."
  exit 0
fi
sed -e "s|$T/new|W3C|" "$T/diff"
if [ "$1" = "--update" ]; then
  rm -rf tests/reference/apg && cp -R "$T/new" tests/reference/apg
  echo "Pages updated. Update the apg row in tests/reference/README.md, then:"
  npx vitest run tests/apg-coverage.test.ts || true
fi
