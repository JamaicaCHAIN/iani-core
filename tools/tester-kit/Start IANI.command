#!/bin/bash
# Double-click to run an IANI test node and wallet.
cd "$(dirname "$0")" || exit 1
if [ ! -x app/iani-node ]; then
    echo "The app folder is missing. Keep all the files together in one folder, then try again."
    exit 1
fi
# macOS blocks each downloaded program that Apple hasn't checked. You allowed
# this file, so allow the two programs it needs, and nothing else.
xattr -d com.apple.quarantine app/iani-node app/node 2>/dev/null
# caffeinate keeps the Mac awake while the node runs.
exec caffeinate -i app/node app/start.mjs
