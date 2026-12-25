# Orchard trial

A private payment built with Zcash's Orchard library, on its corrected Ironwood rules. It measures what private payments would cost IANI. It is not part of the node, and not for real money.

```sh
cd trials/orchard
cargo test --release --workspace                         # pay, receive, double spend, altered copies
cargo build --release
RAYON_NUM_THREADS=1 target/release/orchard-trial prove 1 # time and memory to make a payment
target/release/orchard-trial prepare /tmp/p85.bin 85
target/release/orchard-trial verify /tmp/p85.bin         # time to check payments, and to scan them
```

## On a phone

`phone/` is a small Android app that times a payment and shows the result. It asks for no permissions and sends nothing. `phone/build-apk.sh` builds it. GitHub also builds it for each change here and tries it on an emulator: open the latest "Orchard trial" run under Actions and download `orchard-trial-apk`.
