# LIGNUM and the counter

A web page for buying, giving and redeeming goods tokens, and for selling them. Buyers and sellers use the same page; sellers open the **Counter** tab.

It is new, has not been audited and is for test networks only. Don't put anything in it you would mind losing.

## Start it

You need a [running node](running-a-node.md) and [Node.js](https://nodejs.org) 22.12 or newer. From the repository folder:

```sh
cd wallet
npm ci
npm run build
npm start
```

Open http://127.0.0.1:8080. `npm start` serves the page and passes its questions to the node on the same computer, so the node's own port can stay closed. It forwards only the nine methods the wallet needs.

## Use it from a phone

**With Tailscale (recommended).** If the phone and the computer share a [Tailscale](https://tailscale.com) network, leave `npm start` running and, in a second terminal, run:

```sh
tailscale serve --bg 8080
```

Open the `https://` address it prints. The phone's camera can then scan codes live. Only devices on your Tailscale network can reach it.

**On the same Wi-Fi.** Run `npm start -- --host 0.0.0.0` and open `http://COMPUTER_IP:8080` on the phone. Browsers block live scanning on pages without https, so take a photo of the code or use the phone's camera app. Anyone on that Wi-Fi can open the page, and someone who controls the Wi-Fi could change it, so use this only on a network you trust.

## Get some test IANI

Mine to the wallet's address, found under **Receive**, or send it some from a node that mines:

```sh
iani-node wallet --key-file miner.key pay WALLET_ADDRESS 1
```

Sellers need a little IANI too, because each step costs a small fee. Letting a seller pay the customer's fee comes later.

## A sale

1. **Seller:** Counter, *List something new*. Then open the listing to show its code.
2. **Buyer:** scan the code and buy.
3. **Buyer, at the counter:** *Use at the counter*. A code appears once a miner includes the order.
4. **Seller:** scan the buyer's code. Green means the phone holds the key that placed the order. Hand over the food, then confirm.

On a network with one-scan orders, steps 3 and 4 are quicker:

3. **Buyer, at the counter:** *Use at the counter*, then *Show my code*. It appears at once, costs nothing and is good for 10 blocks.
4. **Seller:** scan it and tap *Take this order*. When it says *Hand it over now*, hand over the food. Nobody waits for a block, and the fee comes out of the locked IANI.

The first test network started before one-scan orders, so there the wallet uses the longer way. The longer way also stays for large orders, because it locks the token before any food is handed over.

In the longer way, the code changes every 30 seconds and stops working after two minutes, so a photo of it is soon useless.

## How keys are kept

- The wallet makes 12 words on the device. They are the only backup.
- The words are stored in that browser, encrypted with your password (scrypt, then XChaCha20-Poly1305). Clearing the browser's data deletes them. Safari can also clear a site's data after some days without a visit.
- The wallet locks when the page reloads and after five minutes without a touch.
- The same words give the same account in `iani-node key inspect --scheme ed25519`. The command-line wallet uses sr25519, so there the same words are a **different** account.

## What it trusts

The node you connect to tells the wallet about listings, prices and balances. A dishonest node cannot sign for you, but it can show you something false. Use your own node, or one run by someone you trust.

## Checks

```sh
npm test                          # amounts, keys, codes, and byte-for-byte agreement with the runtime
npx playwright install chromium   # once
npm run test:e2e                  # a full sale between two phone-sized browsers on a real mining node
```

The last one needs `cargo build --release -p iani-node` and `npm run build` first, and takes several minutes because it waits for real blocks. Its screenshots go to `target/wallet-shots`.
