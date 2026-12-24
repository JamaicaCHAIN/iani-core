# AGENTS.md for the phone app

The rules in the [repository's AGENTS.md](../AGENTS.md) apply here too. The app is React Native with Expo.

- Keys, signing, chain reading and the wording of every approval live in `../wallet/src` and are shared with the web page. Don't copy them here. Change them there, and run both sets of checks.
- Screens are in `src/app`, one file each, using Expo Router. What depends on the device is in `src/device`.
- `android/` and `ios/` are generated. Change `app.json` instead of editing them.
- Expo changes with every version. Read `https://docs.expo.dev/versions/v58.0.0/` before using an API, and add packages with `npx expo install`.
- The wallet was called JamWallet. `jamwallet` stays in stored data names, the Android package and links, because changing it would lose wallets people already have.
- Never put the 12 words, a password or a key in a log, a link or a screen that allows screenshots.
