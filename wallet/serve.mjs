// Serves the built wallet and passes its questions to your node, so a phone
// needs one address and the node's own port stays closed.
//
//   node serve.mjs [--host 127.0.0.1] [--port 8080] [--node http://127.0.0.1:9944]
//                  [--keys ../keys.env]
//
// The keys file is optional. Its ALCHEMY_API_KEY lets the app look up a Solana
// NFT for a profile picture. The key stays here and is never sent to the app.

import { createReadStream, readFileSync } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs, parseEnv } from 'node:util';

const { values: options } = parseArgs({
  options: {
    host: { type: 'string', default: '127.0.0.1' },
    port: { type: 'string', default: '8080' },
    node: { type: 'string', default: 'http://127.0.0.1:9944' },
    keys: { type: 'string' },
  },
});
const key = options.keys && parseEnv(readFileSync(options.keys, 'utf8')).ALCHEMY_API_KEY;
const solana = key ? `https://solana-mainnet.g.alchemy.com/v2/${key}` : null;
const root = fileURLToPath(new URL('./dist/', import.meta.url));

// A node trusts requests from its own computer with methods that change its
// settings and keys. Only what the wallet needs gets through.
const ALLOWED = new Set([
  'author_submitExtrinsic',
  'chain_getBlock',
  'chain_getBlockHash',
  'chain_getHeader',
  'payment_queryInfo',
  'state_getKeysPaged',
  'state_getRuntimeVersion',
  'state_queryStorageAt',
  'system_accountNextIndex',
]);
const SOLANA_ALLOWED = new Set(['getAccountInfo']);
const MAX_BODY = 256 * 1024;
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webmanifest': 'application/manifest+json',
};

function refuse(response, status, message) {
  response.writeHead(status, { 'content-type': 'application/json', connection: 'close' });
  response.end(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32600, message } }));
}

async function relay(request, response, target, allowed) {
  // Browsers ask permission before another site can send this type.
  if (request.method !== 'POST' || request.headers['content-type'] !== 'application/json') {
    return refuse(response, 415, 'send JSON with POST');
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > MAX_BODY) return refuse(response, 413, 'too large');
    chunks.push(chunk);
  }
  let question;
  try {
    question = JSON.parse(Buffer.concat(chunks).toString());
  } catch {
    return refuse(response, 400, 'not JSON');
  }
  if (!allowed.has(question?.method)) return refuse(response, 403, 'method not allowed');
  if (!target) return refuse(response, 503, 'not set up');
  try {
    const answer = await fetch(target, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      // Written out again, so the other side sees exactly what was checked.
      body: JSON.stringify(question),
      signal: AbortSignal.timeout(15_000),
    });
    const body = Buffer.from(await answer.arrayBuffer());
    response.writeHead(answer.status, { 'content-type': 'application/json' });
    response.end(body);
  } catch {
    refuse(response, 502, 'no answer');
  }
}

async function file(request, response, path) {
  const name = normalize(join(root, path === '/' ? 'index.html' : path));
  const found = name.startsWith(root.endsWith(sep) ? root : root + sep) && (await stat(name).catch(() => null));
  if (!found || !found.isFile()) {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, {
    'content-type': TYPES[extname(name)] ?? 'application/octet-stream',
    'content-length': found.size,
    'cache-control': path.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache',
    // No other site may show the wallet inside its own page.
    'content-security-policy': "frame-ancestors 'none'",
    'referrer-policy': 'no-referrer',
    'x-content-type-options': 'nosniff',
  });
  if (request.method === 'HEAD') response.end();
  else createReadStream(name).pipe(response);
}

createServer((request, response) => {
  let path;
  try {
    path = decodeURIComponent(new URL(request.url, 'http://wallet').pathname);
  } catch {
    return refuse(response, 400, 'bad address');
  }
  const work =
    path === '/rpc'
      ? relay(request, response, options.node, ALLOWED)
      : path === '/solana'
        ? relay(request, response, solana, SOLANA_ALLOWED)
        : file(request, response, path);
  work.catch(() => response.destroy());
}).listen(Number(options.port), options.host, () => {
  console.log(`LIGNUM: http://${options.host}:${options.port} using the node at ${options.node}`);
});
