// Runs an IANI test node and the LIGNUM page for someone who doesn't use a
// terminal. It only ever asks for a join code and an address, never for the secret words.
//
//   node start.mjs [--address ADDRESS] [--no-browser]

import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, openSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { cleanAddress, cleanPeer } from './check-input.mjs';

const { values: options } = parseArgs({
  options: { address: { type: 'string' }, 'no-browser': { type: 'boolean', default: false } },
});
const here = fileURLToPath(new URL('.', import.meta.url));
const top = join(here, '..');
const data = join(top, 'data');
const saved = join(data, 'address.txt');
const savedPeer = join(data, 'join-code.txt');
const windows = process.platform === 'win32';
const PAGE = 'http://127.0.0.1:8080';

mkdirSync(data, { recursive: true });
const log = openSync(join(data, 'node.log'), 'a');
const read = (path) => (existsSync(path) ? readFileSync(path, 'utf8') : '');

let peer = cleanPeer(read(join(top, 'network.txt'))) ?? cleanPeer(read(savedPeer));
let address = cleanAddress(options.address ?? read(saved)).address;
let node;
let stopping = false;

function startNode() {
  const flags = ['--base-path', join(data, 'chain'), '--allow-private-ip', '--no-telemetry'];
  if (peer) flags.push('--bootnodes', peer);
  if (address) flags.push('--mine', address);
  const child = spawn(join(here, windows ? 'iani-node.exe' : 'iani-node'), flags, {
    stdio: ['ignore', log, log],
  });
  const failed = (why) => {
    if (stopping || child !== node) return;
    console.log(`\nThe node stopped (${why}). Close this window and start again.`);
    console.log('If it keeps happening, send the file data/node.log to whoever gave you this.');
  };
  child.on('error', (error) => failed(error.message));
  child.on('exit', (code) => failed(`code ${code}`));
  node = child;
}

async function restartNode() {
  const old = node;
  node = undefined;
  const gone = new Promise((done) => old.once('exit', done));
  if (old.exitCode === null) {
    old.kill();
    await gone;
  }
  startNode();
}

async function ask(method) {
  try {
    const answer = await fetch('http://127.0.0.1:9944', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params: [] }),
      signal: AbortSignal.timeout(5000),
    });
    return (await answer.json()).result;
  } catch {
    return undefined;
  }
}

function openPage() {
  spawn(windows ? 'explorer.exe' : 'open', [PAGE], { stdio: 'ignore' }).on('error', () => {});
}

function stop() {
  stopping = true;
  node?.kill();
  page.kill();
  process.exit(0);
}

console.log('IANI test node. These coins are for testing and are worth nothing.\n');
if (!peer && process.stdin.isTTY) {
  const prompt = createInterface({ input: process.stdin, output: process.stdout });
  prompt.on('SIGINT', () => process.exit(0));
  console.log('You were sent a JOIN CODE. It starts with /ip4/ or /dns/.');
  for (;;) {
    const typed = await prompt.question('Paste it here, or press Enter to skip: ');
    if (!typed.trim()) break;
    peer = cleanPeer(typed);
    if (peer) {
      writeFileSync(savedPeer, peer);
      console.log('Saved.\n');
      break;
    }
    console.log('That is not a join code. Copy the whole line you were sent.');
  }
  prompt.close();
}
if (!peer) console.log('Without a join code, this node only finds others on your home network.\n');
startNode();
const page = spawn(process.execPath, [join(here, 'wallet', 'serve.mjs')], {
  stdio: ['ignore', log, log],
});
// SIGHUP is what closing the window sends.
for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(signal, stop);

while ((await ask('system_health')) === undefined) await sleep(1000);
console.log(`Your wallet is at ${PAGE}`);
console.log('Keep this window open. Closing it stops the node.\n');
if (!options['no-browser']) openPage();

if (!address && process.stdin.isTTY) {
  const prompt = createInterface({ input: process.stdin, output: process.stdout });
  prompt.on('SIGINT', stop);
  console.log('To earn test IANI, make a wallet on that page, tap Receive and copy the address.');
  for (;;) {
    const typed = await prompt.question('Paste the ADDRESS here, or press Enter to skip: ');
    if (!typed.trim()) break;
    const checked = cleanAddress(typed);
    if (checked.address) {
      address = checked.address;
      writeFileSync(saved, address);
      console.log('Saved. Your computer now helps make blocks, and its rewards go there.\n');
      await restartNode();
      break;
    }
    console.log(checked.problem);
  }
  prompt.close();
}

let last = '';
for (;;) {
  const [health, header] = await Promise.all([ask('system_health'), ask('chain_getHeader')]);
  if (health && header) {
    const others = health.peers === 0
      ? 'not connected to another computer yet'
      : `connected to ${health.peers} other computer${health.peers === 1 ? '' : 's'}`;
    const line = `Block ${Number.parseInt(header.number, 16)}, ${others}`
      + (health.isSyncing ? ', catching up' : '');
    if (line !== last) console.log(`${new Date().toLocaleTimeString()}  ${line}`);
    last = line;
  }
  await sleep(10_000);
}
