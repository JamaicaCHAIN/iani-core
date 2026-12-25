// Unzips the finished kit and runs it as a tester would, next to a second node
// that mines. Fails unless the kit joins that node, follows its chain, serves
// the wallet and stops cleanly.

import { execFileSync, spawn } from 'node:child_process';
import { appendFileSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

const ALICE = '5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY';
const BOB = '5FHneW46xGXgs5mUiveU4sbTyGBzmstUspZC92UhjJM694ty';
const folder = mkdtempSync(join(tmpdir(), 'iani-kit-'));
const windows = process.platform === 'win32';
if (windows) {
  // Windows has its own tar, which reads zips. Git's, which comes first here, doesn't.
  execFileSync('C:\\Windows\\System32\\tar.exe', ['-xf', process.argv[2], '-C', folder]);
} else {
  execFileSync('ditto', ['-x', '-k', process.argv[2], folder]);
}
const kit = join(folder, 'IANI');

// On Windows, ending a program leaves the ones it started running.
const end = (child) => {
  if (!windows) child.kill('SIGHUP');
  else if (child.exitCode === null) {
    try {
      execFileSync('taskkill', ['/pid', child.pid, '/t', '/f']);
    } catch {}
  }
};

const running = [];
function run(name, command, args) {
  const child = spawn(command, args, { stdio: ['ignore', 'pipe', 'pipe'] });
  child.text = '';
  for (const stream of [child.stdout, child.stderr]) {
    stream.on('data', (data) => {
      child.text += data;
      process.stdout.write(`${data}`.replace(/^(?=.)/gm, `[${name}] `));
    });
  }
  running.push(child);
  return child;
}

async function until(what, minutes, test) {
  const end = Date.now() + minutes * 60_000;
  while (Date.now() < end) {
    const found = await test();
    if (found) return found;
    await sleep(2000);
  }
  throw new Error(`waited ${minutes} minutes for: ${what}`);
}

const get = (url, options) => fetch(url, { ...options, signal: AbortSignal.timeout(5000) }).catch(() => null);
const ask = async (port, method) => {
  const body = JSON.stringify({ jsonrpc: '2.0', id: 1, method, params: [] });
  const headers = { 'content-type': 'application/json' };
  const answer = await get(`http://127.0.0.1:${port}`, { method: 'POST', headers, body });
  return answer && (await answer.json()).result;
};

try {
  // No local discovery, so the two can only meet through network.txt.
  run('other', join(kit, 'app', windows ? 'iani-node.exe' : 'iani-node'), [
    '--tmp', '--no-mdns', '--no-telemetry', '--allow-private-ip',
    '--port', '30444', '--rpc-port', '9955', '--mine', ALICE,
  ]);
  const id = await until('the other node', 3, () => ask(9955, 'system_localPeerId'));
  appendFileSync(join(kit, 'network.txt'), `/ip4/127.0.0.1/tcp/30444/ws/p2p/${id}\n`);

  const flags = ['--no-browser', '--address', BOB];
  const tester = windows
    ? run('kit', 'cmd.exe', ['/d', '/c', join(kit, 'Start IANI.cmd'), ...flags])
    : run('kit', join(kit, 'app', 'node'), [join(kit, 'app', 'start.mjs'), ...flags]);
  await until('the kit to connect', 5, () => tester.text.includes('connected to 1 other computer'));
  await until('blocks in the kit', 15, () => /Block ([3-9]|\d\d)/.test(tester.text));
  const page = await get('http://127.0.0.1:8080');
  if (!page?.ok || !(await page.text()).includes('LIGNUM')) throw new Error('no wallet page');

  const hash = async (port) => {
    const body = JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'chain_getBlockHash', params: [2] });
    const headers = { 'content-type': 'application/json' };
    return (await (await get(`http://127.0.0.1:${port}`, { method: 'POST', headers, body })).json()).result;
  };
  await until('both nodes to agree on block 2', 5, async () => (await hash(9944)) === (await hash(9955)));

  end(tester);
  await until('the kit to stop', 1, async () => (await ask(9944, 'system_health')) === null);
  console.log('The kit joined, followed the chain, served the wallet and stopped.');
} catch (error) {
  console.log(error.message);
  try {
    console.log(readFileSync(join(kit, 'data', 'node.log'), 'utf8').slice(-6000));
  } catch {}
  process.exitCode = 1;
} finally {
  for (const child of running) end(child);
}
