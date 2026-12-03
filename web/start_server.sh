#!/bin/sh
# Serves the repository root, because the game reads ../skins, ../data, etc.
cd "$(dirname "$0")/.." && echo "Open http://localhost:8080/web/" && python3 -m http.server 8080 --bind 127.0.0.1
