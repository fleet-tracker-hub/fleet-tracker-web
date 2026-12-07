#!/bin/sh
# Dev container entrypoint: make sure node_modules matches package-lock.json,
# then run the command (Vite dev servers by default).
#
# In Compose, node_modules is a named volume (Linux binaries must not mix with
# the macOS ones in your checkout). The volume is seeded from the image on first
# use; after you change package-lock.json it would go stale, so reinstall then.
set -eu

stamp=node_modules/.package-lock.sha256
want=$(sha256sum package-lock.json | cut -d' ' -f1)

if [ ! -x node_modules/.bin/nx ] || [ "$(cat "$stamp" 2>/dev/null || true)" != "$want" ]; then
  echo "[web] node_modules is missing or out of date with package-lock.json; running npm ci..."
  npm ci --no-audit --no-fund
  echo "$want" > "$stamp"
fi

exec "$@"
