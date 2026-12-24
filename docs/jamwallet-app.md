# The JamWallet phone app

JamWallet as an Android app, in `mobile/`. It does what the [web page](jamwallet.md) does and shares its key, signing and chain code, so both sign exactly the same transactions.

It is new, has not been audited and is for test networks only. Don't put anything in it you would mind losing. It has not been built for iPhone.

## Run it in the simulator

You need a [running node](running-a-node.md), [Node.js](https://nodejs.org) 22.13 or newer, Java 21 and the Android SDK with its emulator. Set `ANDROID_HOME` to the SDK's folder. From the repository folder:

```sh
cd wallet && npm ci && npm run build && npm start
```

That passes the app's questions to your node on port 8080. In a second terminal, start an emulator, then:

```sh
cd mobile
npm ci
npx expo run:android
```

The first build takes several minutes. On Windows, keep the repository in a short path or [allow long paths](https://learn.microsoft.com/en-us/windows/win32/fileio/maximum-file-path-limitation), because the native build makes long file names.

In the simulator the app finds the computer at `10.0.2.2:8080`. Anywhere else, set the node under **Settings**, or build with `EXPO_PUBLIC_NODE_URL`.

## How it differs from the web page

- The encrypted 12 words are kept in the phone's own key storage, so they are locked by the phone as well as by your password.
- Screenshots are blocked while the 12 words show.
- The logo covers the app when you leave it, so balances don't show in the app switcher.
- Links that start with `jamwallet://` open a screen. They can never sign anything.

## Not there yet

- **Ask Jam** shows a fixed set of answers. No AI service is connected.
- **Profile pictures** can be a goods token you hold. The chain has no NFTs.
- Fingerprint unlock.

## Checks

```sh
cd wallet && npm ci
cd ../mobile && npm ci && npm run check
```

This checks types and bundles the app. It does not open it, so also try your change in the simulator.
