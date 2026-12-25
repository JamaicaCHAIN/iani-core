# Link trial

Pairs a phone with a computer and sends text both ways, without an account and without a server that can read it. It uses [iroh](https://github.com/n0-computer/iroh). It is not part of LIGNUM or the node. Send test messages only, never keys or passwords.

```sh
cd trials/link
cargo test --release            # pairing, wrong codes, removal, restarts, relay only
cargo run --release             # the computer's side: shows a code, then type to send
```

On the phone, install the app, scan the code with the phone's camera, copy the text it finds, paste it into the app and tap Pair. `phone/build-apk.sh` builds the app. GitHub builds it and the Windows program for each change here: open the latest "Link trial" run under Actions and download `link-trial-apk` and `link-trial-windows`.

## How it works

- Each device makes its own key. It is not a wallet key.
- The computer's code holds its public key, its addresses and a one-time secret. It works once, for five minutes. After that, each side only talks to the key it paired with.
- Devices connect directly when they can. Otherwise a relay passes on encrypted data, and `/route` shows which is in use. The relay sees which two devices are talking, when and how much.
- Nothing received is ever run. Control characters are removed before text is shown.

## Limits of the trial

- It uses iroh's free public relays, which are for testing. A real version needs its own relays. Anyone can run one, including on your own computer, and they are not part of an IANI node.
- The phone finds the computer by the addresses in the code. If the computer moves to another network and another relay, pair again.
- The device key is a plain file on the computer. A real version seals it with the operating system.
- Text only, 64 KiB a message, while both programs are open. No files, and nothing is kept for a device that is offline.
