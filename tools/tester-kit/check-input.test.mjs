import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cleanAddress, cleanPeer } from './check-input.mjs';

const ALICE = '5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY';

test('accepts an address with stray spaces around it', () => {
  assert.equal(cleanAddress(`  ${ALICE}\r\n`).address, ALICE);
});

test('refuses secret words and never repeats them', () => {
  const { address, problem } = cleanAddress('abandon abandon ability');
  assert.equal(address, undefined);
  assert.match(problem, /never paste them/);
  assert.doesNotMatch(problem, /abandon/);
});

test('refuses anything else', () => {
  for (const text of ['', 'hello', ALICE.slice(1), `${ALICE}--mine`]) {
    assert.equal(cleanAddress(text).address, undefined, text);
  }
});

test('finds the other computer among the notes in network.txt', () => {
  const peer = '/ip4/100.64.1.2/tcp/30333/ws/p2p/12D3KooWExample';
  assert.equal(cleanPeer(`# Paste it below\r\n${peer}\r\n`), peer);
  assert.equal(cleanPeer('# nothing yet\n'), undefined);
  assert.equal(cleanPeer('--rpc-external'), undefined);
});

test('finds the join code inside a pasted message', () => {
  const peer = '/ip4/100.64.1.2/tcp/30333/ws/p2p/12D3KooWExample';
  assert.equal(cleanPeer(`here you go: ${peer} thanks`), peer);
  assert.equal(cleanPeer(peer.slice(0, -20)), undefined);
});
