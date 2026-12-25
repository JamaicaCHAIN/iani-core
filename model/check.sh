#!/usr/bin/env bash
# Feeds the same random transactions to the Rust and the Haskell rules.
#
#     model/check.sh [first seed] [runs]
set -euo pipefail
cd "$(dirname "$0")/.."

mkdir -p target/model
ghc -v1 -O1 -Wall -Wno-name-shadowing -imodel -outputdir target/model -o target/model/check model/Main.hs
cargo run -q --locked -p iani-rules --example random_trace -- "$@" |
    target/model/check vectors/emission.csv
