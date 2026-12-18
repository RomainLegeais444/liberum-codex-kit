#!/bin/zsh
# Double-clic : installe tout le kit Liberum, puis copie le rapport pour Claude.
cd "$(dirname "$0")"
export PATH="$HOME/.local/node/bin:$HOME/.npm-global/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v node >/dev/null 2>&1; then
  echo "Node.js manque. Retourne dans Claude et ecris : installe Node.js, puis je relance."
  exit 1
fi
node tout-installer.mjs
