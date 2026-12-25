# The LIGNUM phone app

LIGNUM as an Android app, in `mobile/`. It does what the [web page](jamwallet.md) does and shares its key, signing and chain code, so both sign exactly the same transactions.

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

The first build takes several minutes.

On Windows that last command fails, because the build makes file names longer than Windows allows. Use this instead, from Git Bash:

```sh
cd mobile
npm ci
bash tools/build-windows.sh
```

In the simulator the app finds the computer at `10.0.2.2:8080`. Anywhere else, set the node under **Settings**, or build with `EXPO_PUBLIC_NODE_URL`.

## Use a Solana NFT as your picture

The app looks up the NFT through `npm start`, which needs an [Alchemy](https://dashboard.alchemy.com) key with Solana Mainnet switched on. Put `ALCHEMY_API_KEY=` and your key in a file outside this repository, then start with:

```sh
npm start -- --keys /path/to/that/file
```

The key stays on the computer. The app then fetches the picture from wherever the NFT keeps it, and saves it on the phone.

## Finding your way around

- **Home** has your balance, then IANI and each goods token you hold, with **Send** and **Receive** below. What you have just sent or bought shows there as on its way until a block holds it.
- **Explore** is a map of places near you. Each flower is a seller, and it is gold when you have something to pick up there. Tap one for what they sell, their website and directions. The list button shows the same places without the map.
- **Markets** is the other side of Explore and lists what sellers offer. Hot markets are the ones people have bought most from. Prices are in IANI, which has no outside price, so nothing is shown in dollars and no price moves.
- **Counter** is for selling: scan a customer's code, answer orders and list goods. It is on the bar once you have a shop or a listing. Before that it is behind the plus.
- **Activity** is what this phone has sent and what others have sent you. Tap an entry for its details. A phone that has been away reads back at most 200 blocks, so older money is in your balance but may not be listed.
- The plus button beside the bar reaches everything else.

The layout follows wallets people already know, such as Phantom.

## The map

- Every street in Jamaica and Haiti is inside the app, about 11 MB. No map server is used. Elsewhere the map shows countries but no streets, and places still appear.
- A place comes from a listing that says where to collect, which everyone sees, or from a shop card you scanned, which only you see.
- To put yourself on it, open **My shop** from the plus, choose the spot and save. Customers scan the code it shows. When you list something, **Show it on everyone's map** adds the place to the listing. That is public and can't be erased, so don't use your home.
- Your location is asked for when you tap the locate button. It is used only while the map is open, and never sent or saved. **Get directions** hands the shop's place, not yours, to your phone's own map app.
- Nobody checks names or places. **Hide this seller** removes one from your map.

`mobile/tools/make-map.py` makes the map and says how to add a country. The map data is © OpenStreetMap contributors, through Overture Maps, under the [Open Database License](https://opendatacommons.org/licenses/odbl/). Country outlines are from Natural Earth.

## The browser

**Open a link** goes straight to a shop's website or app, and tapping a place on the map opens the same browser. It opens secure (https) sites only. A page learns nothing from the wallet and can't ask for the camera, the microphone or your location. It can link to a LIGNUM screen, such as `jamwallet://open#/goods/3`, and paying still asks you first. Sites that live on a blockchain instead of a web address don't open yet.

## Selling

Turn on **Open for orders** at the Counter. The phone then stays awake and unlocked. Each new order, sale or payment brings a sound, a vibration and a large card, which opens the order when tapped. This works only while the app is on the screen. There is no alert when it is closed.

## Locking

- The app locks after five minutes without a touch, or five minutes in the background.
- **Fingerprint or face** can be turned on when you make a wallet, when you unlock, or in Settings. Every payment then needs it, and your password still works. The phone keeps a second copy of your key in its own key storage and gives it out only after a match. Adding a new fingerprint to the phone destroys that copy.
- An order code you are showing, and a Counter that is open for orders, stay on the screen past the five minutes. After that, nothing can be signed until you give your fingerprint or password.

## How it differs from the web page

- The encrypted 12 words are kept in the phone's own key storage, so they are locked by the phone as well as by your password.
- Screenshots are blocked while the 12 words show.
- The logo covers the app when you leave it, so balances don't show in the app switcher.
- Markets has a search, a list of sellers and favourites. Favourites stay on the phone.
- Links that start with `jamwallet://` open a screen. They can never sign anything.

## Not there yet

- **Ask Lignum** shows a fixed set of answers. No AI service is connected.
- **Profile pictures** can be a goods token you hold or an NFT you own on Solana. Only Metaplex Core NFTs work, you paste a link instead of picking from a list, and the app can't prove the wallet that owns it is yours. IANI has no NFTs.
- Collectibles, levels, Social and messages.
- Alerts while the app is closed.
- Tokens other than IANI and goods. The chain has no other kind.

## Checks

```sh
cd wallet && npm ci
cd ../mobile && npm ci && npm run check
```

This checks types and bundles the app. It does not open it, so also try your change in the simulator.
