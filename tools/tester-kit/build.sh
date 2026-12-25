#!/bin/bash
# Puts the node, the wallet page and the instructions in one zip, for the kind
# of computer it runs on: a Mac, or Windows with Git Bash. Build iani-node and
# wallet/dist first. The zip includes this computer's own Node.js.
set -euo pipefail
cd "$(dirname "$0")/../.."
case "$(uname -s)" in
    Darwin) system=Mac exe='' start='Start IANI.command' ;;
    MINGW* | MSYS*) system=Windows exe=.exe start='Start IANI.cmd' ;;
    *) echo "Run this on a Mac or on Windows." && exit 1 ;;
esac
out=target/tester-kit
kit=$out/IANI
zip=$out/IANI-for-$system.zip
rm -rf "$out" && mkdir -p "$kit/app/wallet"

node=$(node -p 'process.execPath')
if [ "$system" = Windows ]; then
    node=$(cygpath "$node")
    licence=$(dirname "$node")/LICENSE
else
    licence=$(dirname "$node")/../LICENSE
fi
cp "$node" "$kit/app/node$exe"
cp "target/release/iani-node$exe" "$kit/app/"
cp tools/tester-kit/{start,check-input}.mjs "$kit/app/"
cp -R wallet/serve.mjs wallet/dist "$kit/app/wallet/"
cp "tools/tester-kit/$start" tools/tester-kit/network.txt "$kit/"
cp "tools/tester-kit/READ ME FIRST ($system).txt" "$kit/READ ME FIRST.txt"
{
    echo "IANI is under the MIT licence. This folder also contains Node.js, under the licence below."
    echo
    cat "$licence"
} > "$kit/app/LICENSES.txt"

if [ "$system" = Mac ]; then
    for program in iani-node node; do
        echo "$program needs macOS $(otool -l "$kit/app/$program" | awk '/minos|LC_VERSION_MIN_MACOSX/{f=1} /minos/{print $2; exit} f&&/version/{print $2; exit}') on $(lipo -archs "$kit/app/$program")"
    done
    # ditto keeps the files runnable, which a plain upload does not.
    ditto -c -k --keepParent "$kit" "$zip"
else
    # A tester's computer may not have Microsoft's C++ libraries.
    if grep -a -q -i -E 'vcruntime140|msvcp140' "$kit/app/iani-node.exe"; then
        echo "iani-node.exe needs a library that Windows doesn't come with. Build it with crt-static."
        exit 1
    fi
    sed -i 's/\r*$/\r/' "$kit"/*.cmd "$kit"/*.txt
    powershell -NoProfile -Command "Compress-Archive -Path '$(cygpath -w "$kit")' -DestinationPath '$(cygpath -w "$zip")'"
fi
ls -l "$zip"
