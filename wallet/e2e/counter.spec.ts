// The jerk chicken story on two phone-sized browsers and a real mining node.
// Needs a release build of iani-node and a built wallet (npm run build).

import { execFileSync, spawn, type ChildProcess } from 'node:child_process';
import { mkdirSync, mkdtempSync, openSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { devices, expect, test, type Browser, type Locator, type Page } from '@playwright/test';

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));
const NODE = process.env.IANI_NODE ?? here('../../target/release/iani-node');
const SHOTS = here('../../target/wallet-shots');
const RPC = 'http://127.0.0.1:19944';
const WALLET = 'http://127.0.0.1:18080/';
const PASSWORD = 'one good plate';

const files = mkdtempSync(join(tmpdir(), 'jamwallet-'));
const running: ChildProcess[] = [];
mkdirSync(SHOTS, { recursive: true });

function start(name: string, command: string, args: string[]) {
  const log = openSync(join(files, `${name}.log`), 'w');
  running.push(spawn(command, args, { stdio: ['ignore', log, log] }));
}

const startNode = (folder: string, miner: string, ...more: string[]) =>
  start(folder, NODE, [
    ...['--base-path', join(files, folder), '--mine', miner, ...more],
    ...['--rpc-port', '19944', '--port', '31333', '--no-mdns', '--reserved-only'],
    ...['--no-telemetry', '--no-prometheus'],
  ]);

const cli = (...args: string[]) => execFileSync(NODE, args, { encoding: 'utf8', timeout: 300_000 });

test.beforeAll(() => start('wallet', 'node', [here('../serve.mjs'), '--port', '18080', '--node', RPC]));
test.afterAll(() => running.forEach((child) => child.kill()));

async function phone(browser: Browser, device: string): Promise<Page> {
  const { defaultBrowserType: _, ...screen } = devices[device]!;
  const context = await browser.newContext(screen);
  const page = await context.newPage();
  page.on('pageerror', (error) => {
    throw error;
  });
  await expect(async () => void (await page.goto(WALLET))).toPass({ timeout: 15_000 });
  return page;
}

/** Makes a wallet the way a person would, and returns its address. */
async function makeWallet(page: Page): Promise<string> {
  await page.getByRole('button', { name: 'Make a new wallet' }).click();
  const words = await page.locator('.words li').allTextContents();
  expect(words).toHaveLength(12);
  await page.getByRole('button', { name: 'I wrote them on paper' }).click();
  for (const field of await page.locator('.field').all()) {
    const n = Number(/\d+/.exec((await field.textContent())!)![0]);
    await field.locator('input').fill(words[n - 1]!);
  }
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('Password', { exact: false }).first().fill(PASSWORD);
  await page.getByLabel('Same password again').fill(PASSWORD);
  await page.getByRole('button', { name: 'Open my wallet' }).click();
  await expect(page.getByRole('navigation').last()).toBeVisible();
  return page.evaluate(() => JSON.parse(localStorage.getItem('jamwallet.vault')!).address);
}

const tab = (page: Page, name: string) => page.locator('.tabs').getByText(name).click();
const shot = (page: Page, name: string) => page.screenshot({ path: join(SHOTS, `${name}.png`) });

/** Reads the approval sheet, then signs. */
const approve = (page: Page, button: string, ...shows: string[]) =>
  sign(page, button, ...shows, 'Fee, paid by you', 'IANI Lab (test)');

async function sign(page: Page, button: string, ...shows: string[]) {
  const sheet = page.getByRole('dialog');
  for (const text of shows) {
    await expect(sheet).toContainText(text);
  }
  await sheet.getByRole('button', { name: button }).click();
  await expect(sheet).toBeHidden();
}

/** Photographs the code on one screen and scans the picture on another. */
async function scan(from: Locator, to: Page) {
  const picture = join(files, `${Date.now()}.png`);
  await from.screenshot({ path: picture });
  await to.goto(`${WALLET}#/scan`);
  await to.locator('input[type=file]').setInputFiles(picture);
}

const balance = async (page: Page) =>
  Number(/[\d.]+/.exec((await page.getByTestId('balance').textContent())!)![0]);

test('a buyer and a seller complete a sale from two phones', async ({ browser }) => {
  const buyer = await phone(browser, 'iPhone 13');
  const seller = await phone(browser, 'Pixel 7');
  // Chromium stands in for both. Safari is not covered here.
  const [buyerAddress, sellerAddress] = [await makeWallet(buyer), await makeWallet(seller)];
  await expect(buyer.getByRole('alert')).toContainText('node');

  const outsider = join(files, 'outsider.key');
  writeFileSync(outsider, cli('key', 'generate'));
  const outsiderAddress = /SS58 Address:\s+(\S+)/.exec(cli('key', 'inspect', phraseIn(outsider)))![1]!;

  // Same first block as the shared lab network, so keep this node to itself.
  startNode('chain', buyerAddress);

  await test.step('the buyer mines, then pays the seller', async () => {
    await expect(async () => expect(await balance(buyer)).toBeGreaterThan(0.12)).toPass({
      timeout: 8 * 60_000,
    });
    for (const address of [sellerAddress, outsiderAddress]) {
      await buyer.goto(`${WALLET}#/pay/${address}`);
      await buyer.getByLabel('Amount in IANI').fill('0.02');
      await buyer.getByRole('button', { name: 'Review' }).click();
      await approve(buyer, 'Pay 0.02 IANI', address);
    }
    await expect(seller.getByTestId('balance')).toHaveText('0.02 IANI');
  });

  await test.step('the seller lists jerk chicken', async () => {
    await tab(seller, 'Counter');
    await seller.getByRole('link', { name: 'List something new' }).click();
    await seller.getByLabel('Short name').fill('jerk');
    await seller.getByLabel('What one gets you').fill('One quarter jerk chicken with festival');
    await seller.getByLabel('Price in IANI').fill('0.02');
    await shot(seller, 'seller-new-listing');
    await seller.getByRole('button', { name: 'Review' }).click();
    await approve(seller, 'Put it on sale', '0.005 IANI', '0.015 IANI');
    await seller.locator('.ticket-link').click();
    await expect(seller.locator('.qr')).toBeVisible();
  });

  await test.step('the buyer scans the counter code and buys two', async () => {
    await scan(seller.locator('.qr'), buyer);
    await expect(buyer.getByRole('heading', { name: 'JERK' })).toBeVisible();
    await buyer.getByLabel('How many').fill('2');
    await shot(buyer, 'buyer-goods');
    await buyer.getByRole('button', { name: 'Buy for 0.04 IANI' }).click();
    await expect(buyer.getByRole('dialog')).toContainText('0.03 IANI');
    await expect(buyer.getByRole('dialog').getByRole('button').first()).toBeEnabled();
    await expect(buyer.getByRole('dialog').getByRole('heading')).toBeInViewport();
    await shot(buyer, 'buyer-approve');
    await approve(buyer, 'Pay 0.04 IANI', 'One quarter jerk chicken with festival');
    await expect(buyer.locator('.ticket .units')).toHaveText('× 2');
    await shot(buyer, 'buyer-home');
  });

  // Listed from the command line by someone else, to expire during this test.
  cli('wallet', '--rpc', RPC, '--key-file', outsider, 'list', 'APPLE', 'One bag of apples', '0.01', '--units', '5', '--blocks', '14');
  await test.step('the buyer buys something that will expire', async () => {
    await tab(buyer, 'Shop');
    await buyer.locator('.ticket-link', { hasText: 'APPLE' }).click();
    await buyer.getByRole('button', { name: 'Buy for 0.01 IANI' }).click();
    await approve(buyer, 'Pay 0.01 IANI', 'One bag of apples');
    await expect(buyer.locator('.ticket', { hasText: 'APPLE' })).toBeVisible();
  });

  const order = async () => {
    await tab(buyer, 'Wallet');
    const ticket = buyer.locator('.ticket', { hasText: 'JERK' });
    await ticket.getByRole('link', { name: 'Use at the counter' }).click();
    await buyer.getByLabel('How many').fill('1');
    await buyer.getByRole('button', { name: 'Place the order' }).click();
    await approve(buyer, "I'm at the counter", '1 JERK');
    await expect(buyer.locator('.qr')).toBeVisible();
    return Number(/\d+$/.exec(buyer.url())![0]);
  };

  await test.step('the buyer orders, the seller checks the code and hands over', async () => {
    const id = await order();
    await shot(buyer, 'buyer-order');

    // Knowing the order number is not enough.
    await seller.goto(`${WALLET}#/check/${id}`);
    await expect(seller.locator('.verdict')).toContainText('not checked');
    // Nor is a code made for another order.
    const link = (await buyer.locator('.qr').getAttribute('data-link'))!;
    const [, time, signature] = /check\/\d+\/(\d+)\/(.+)$/.exec(link)!;
    await seller.goto(`${WALLET}#/check/${id}/${Number(time) + 1}/${signature}`);
    await expect(seller.locator('.verdict')).toContainText('Do not hand anything over');
    await expect(seller.getByRole('button', { name: /hand/i })).toHaveCount(0);

    await scan(buyer.locator('.qr'), seller);
    await expect(seller.locator('.verdict')).toContainText('right customer');
    await shot(seller, 'seller-check');
    await seller.getByRole('button', { name: 'Food handed over' }).click();
    await approve(seller, 'Yes, they have it', '0.015 IANI');
    await expect(buyer.getByText('Handed over')).toBeVisible();
    await shot(buyer, 'buyer-done');
    await expect(seller.locator('.record')).toContainText('1handed over');
    await shot(seller, 'seller-counter');
  });

  await test.step('the seller declines the next order and the token comes back', async () => {
    const id = await order();
    await seller.goto(`${WALLET}#/check/${id}`);
    await seller.getByRole('button', { name: "I can't serve this order" }).click();
    await approve(seller, 'Give it back');
    await expect(buyer.getByText('back in your wallet')).toBeVisible();
  });

  await test.step('the expired token is swapped for its locked IANI', async () => {
    await tab(buyer, 'Wallet');
    const apples = buyer.locator('.ticket', { hasText: 'APPLE' });
    await apples.getByRole('button', { name: 'Take back locked IANI' }).click();
    await approve(buyer, 'Take back my IANI', '0.01 IANI');
    await expect(apples).toBeHidden();
  });

  await test.step('a reload locks the wallet, and only the password opens it', async () => {
    await expect(buyer.locator('.activity .confirmed').first()).toBeVisible();
    await expect(buyer.locator('.activity .bad')).toHaveCount(0);
    await buyer.reload();
    await buyer.getByLabel('Password').fill('a wrong guess');
    await buyer.getByRole('button', { name: 'Unlock' }).click();
    await expect(buyer.getByText('Wrong password')).toBeVisible();
    await buyer.getByLabel('Password').fill(PASSWORD);
    await buyer.getByRole('button', { name: 'Unlock' }).click();
    await expect(buyer.locator('.ticket', { hasText: 'JERK' })).toBeVisible();
  });
});

const phraseIn = (path: string) =>
  /Secret phrase:\s+(.+)/.exec(readFileSync(path, 'utf8'))![1]!.trim();

test('one scan at the counter', async ({ browser }) => {
  // The shared test network started before one-scan orders, so make a new one.
  running.splice(1).forEach((child) => child.kill());
  const [buyer, seller] = [await phone(browser, 'iPhone 13'), await phone(browser, 'Pixel 7')];
  const [buyerAddress, sellerAddress] = [await makeWallet(buyer), await makeWallet(seller)];
  await expect(async () => {
    await expect(fetch(RPC)).rejects.toThrow();
  }).toPass({ timeout: 30_000 });
  startNode('new-chain', buyerAddress, '--chain', 'lab-from-source');

  await expect(async () => expect(await balance(buyer)).toBeGreaterThan(0.12)).toPass({
    timeout: 8 * 60_000,
  });
  await buyer.goto(`${WALLET}#/pay/${sellerAddress}`);
  await buyer.getByLabel('Amount in IANI').fill('0.02');
  await buyer.getByRole('button', { name: 'Review' }).click();
  await sign(buyer, 'Pay 0.02 IANI', sellerAddress, 'Fee, paid by you');
  await expect(seller.getByTestId('balance')).toHaveText('0.02 IANI');

  await seller.goto(`${WALLET}#/list`);
  await seller.getByLabel('Short name').fill('jerk');
  await seller.getByLabel('What one gets you').fill('One quarter jerk chicken with festival');
  await seller.getByLabel('Price in IANI').fill('0.02');
  await seller.getByRole('button', { name: 'Review' }).click();
  await sign(seller, 'Put it on sale', 'Fee, paid by you');
  await buyer.goto(`${WALLET}#/shop`);
  await buyer.locator('.ticket-link', { hasText: 'JERK' }).click();
  await buyer.getByLabel('How many').fill('2');
  await buyer.getByRole('button', { name: 'Buy for 0.04 IANI' }).click();
  await sign(buyer, 'Pay 0.04 IANI', 'Fee, paid by you');
  const ticket = buyer.locator('.ticket', { hasText: 'JERK' });
  await expect(ticket.locator('.units')).toHaveText('× 2');

  await ticket.getByRole('link', { name: 'Use at the counter' }).click();
  await buyer.getByLabel('How many').fill('1');
  await buyer.getByRole('button', { name: 'Show my code' }).click();
  await sign(buyer, 'Show my code', 'Comes out of the IANI locked');
  await expect(buyer.locator('.qr')).toBeVisible();
  const link = (await buyer.locator('.qr').getAttribute('data-link'))!;
  await shot(buyer, 'one-scan-buyer');

  await scan(buyer.locator('.qr'), seller);
  await seller.getByRole('button', { name: 'Take this order' }).click();
  await expect(seller.locator('.verdict')).toContainText('Hand it over now');
  await shot(seller, 'one-scan-seller');
  await expect(buyer.getByText('Handed over')).toBeVisible();
  await tab(seller, 'Counter');
  await expect(seller.locator('.record')).toContainText('1handed over');

  // The same code again would burn the second one. The chain says no.
  const again = await phone(browser, 'Pixel 7');
  await again.evaluate(
    (vault) => localStorage.setItem('jamwallet.vault', vault),
    await seller.evaluate(() => localStorage.getItem('jamwallet.vault')!),
  );
  await again.reload();
  await again.getByLabel('Password').fill(PASSWORD);
  await again.getByRole('button', { name: 'Unlock' }).click();
  await again.goto(`${WALLET}${link.slice(link.indexOf('#'))}`);
  await again.getByRole('button', { name: 'Take this order' }).click();
  await expect(again.getByRole('alert')).toContainText('already used');
  await tab(buyer, 'Wallet');
  await expect(ticket.locator('.units')).toHaveText('× 1');
});

test('the wallet server passes on only what the wallet needs', async ({ request }) => {
  const ask = (method: string, type = 'application/json') =>
    request.post(`${WALLET}rpc`, {
      headers: { 'content-type': type },
      data: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params: [] }),
    });
  expect((await ask('author_rotateKeys')).status()).toBe(403);
  expect((await ask('system_addReservedPeer')).status()).toBe(403);
  expect((await ask('chain_getHeader', 'text/plain')).status()).toBe(415);
  const solana = (method: string) =>
    request.post(`${WALLET}solana`, { data: { jsonrpc: '2.0', id: 1, method, params: [] } });
  expect((await solana('sendTransaction')).status()).toBe(403);
  expect((await solana('getAccountInfo')).status(), 'no key was given').toBe(503);
  const outside = await request.get(`${WALLET}%2e%2e/package.json`);
  expect(outside.status()).toBe(404);
});
