#!/bin/bash
# Puts the node, the wallet page and the instructions in one zip for a Mac.
# Run on a Mac, after building iani-node and wallet/dist. Uses this Mac's Node.js.
set -euo pipefail
cd "$(dirname "$0")/../.."
kit=target/tester-kit/IANI
rm -rf target/tester-kit && mkdir -p "$kit/app/wallet"
cp target/release/iani-node "$kit/app/"
cp "$(node -p process.execPath)" "$kit/app/node"
cp tools/tester-kit/{start,check-input}.mjs "$kit/app/"
cp -R wallet/serve.mjs wallet/dist "$kit/app/wallet/"
cp tools/tester-kit/{"Start IANI.command","READ ME FIRST.txt",network.txt} "$kit/"
{
    echo "IANI is under the MIT licence. This folder also contains Node.js, under the licence below."
    echo
    cat "$(dirname "$(node -p process.execPath)")/../LICENSE"
} > "$kit/app/LICENSES.txt"
for program in iani-node node; do
    echo "$program needs macOS $(otool -l "$kit/app/$program" | awk '/minos|LC_VERSION_MIN_MACOSX/{f=1} /minos/{print $2; exit} f&&/version/{print $2; exit}') on $(lipo -archs "$kit/app/$program")"
done
# ditto keeps the files runnable, which a plain upload does not.
ditto -c -k --keepParent "$kit" target/tester-kit/IANI-for-Mac.zip
ls -l target/tester-kit/IANI-for-Mac.zip
