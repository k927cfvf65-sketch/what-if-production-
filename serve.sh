#!/usr/bin/env bash
# Serve the repo root so episode pages can load /engine/web/*.js. Usage: ./serve.sh  (port: WHATIF_PORT, default 8767)
cd "$(dirname "$0")" && exec python3 -m http.server "${WHATIF_PORT:-8767}" --bind 127.0.0.1
