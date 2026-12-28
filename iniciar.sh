#!/usr/bin/env bash
cd "$(dirname "$0")"
if command -v python3 >/dev/null 2>&1; then
  python3 server.py
elif command -v python >/dev/null 2>&1; then
  python server.py
else
  echo "Python não encontrado. Abrindo index.html diretamente..."
  if command -v open >/dev/null 2>&1; then
    open index.html
  elif command -v xdg-open >/dev/null 2>&1; then
    xdg-open index.html
  fi
fi