import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { createApp } from '../services/api-gw/index.js';

const source = readFileSync(new URL('../services/api-gw/index.js', import.meta.url), 'utf8');
const manifest = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const lock = JSON.parse(readFileSync(new URL('../package-lock.json', import.meta.url), 'utf8'));
let app, origin;

before(async () => {
  app = await createApp();
  app.listen(0, '127.0.0.1');
  await once(app, 'listening');
  origin = 'http://127.0.0.1:' + app.address().port;
});
after(async () => {
  if (app?.listening) await new Promise((resolve) => app.close(resolve));
});

function post(body, contentType = 'application/json') {
  return fetch(origin + '/api/calc', {
    method: 'POST', headers: { 'content-type': contentType }, body,
  });
}
function route(waypoints) {
  return post(JSON.stringify({ waypoints }));
}

test('dependency-free manifest and deterministic lock', () => {
  assert.equal(manifest.name, 'co2-toll');
  assert.equal(manifest.type, 'module');
  assert.equal(manifest.dependencies, undefined);
  assert.deepEqual(Object.keys(lock.packages), ['']);
  assert.equal(lock.packages[''].engines.node, manifest.engines.node);
});

test('no database, credentials, outbound clients or public bind in HTTP module', () => {
  assert.doesNotMatch(source, /postgres(?:ql)?:\/\/|project-osrm|node-fetch|DATABASE_URL|\bfetch\s*\(/i);
  assert.match(source, /const HOST = '127\.0\.0\.1'/);
  assert.equal(app.address().address, '127.0.0.1');
});

test('actual HTTP request uses ordered waypoints, not a hard-coded corridor', async () => {
  const cases = [
    { waypoints: [[0, 0], [1, 0]], km: 111.195 },
    { waypoints: [[0, 0], [2, 0]], km: 222.39 },
    { waypoints: [[0, 0], [2, 0], [1, 0]], km: 333.585 },
    { waypoints: [[179, 0], [-179, 0]], km: 222.39 },
  ];
  for (const { waypoints, km } of cases) {
    const res = await route(waypoints);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('cache-control'), 'no-store');
    const data = await res.json();
    assert.equal(data.distanceKm, km);
    assert.equal(data.waypointCount, waypoints.length);
    assert.equal(data.distanceKind, 'great-circle-waypoint-sum');
    assert.equal(data.isDemoEstimate, true);
    assert.match(data.warning, /not road distance, toll, tariff, or a billing quote/);
    assert.equal(data.price, undefined);
    assert.equal(data.vin, undefined);
  }
});

test('legacy, malformed, out-of-range and unknown fields fail closed without echo', async () => {
  const invalid = [
    { vin: 'SYNTHETIC', route: 'not coordinates' },
    { waypoints: [[0, 0], [1, 0]], unexpected: true },
    { waypoints: [] },
    { waypoints: Array.from({ length: 65 }, () => [0, 0]) },
    { waypoints: [[0, 0], [181, 0]] },
    { waypoints: [[0, 0], [0, -91]] },
    { waypoints: [[0, 0], ['2', 0]] },
    { waypoints: [[0, 0], [0, 0, 0]] },
    null,
  ];
  for (const item of invalid) {
    const res = await post(JSON.stringify(item));
    assert.equal(res.status, 400);
    assert.deepEqual(await res.json(), { error: 'INVALID_WAYPOINTS' });
  }
  const bad = await post('{"waypoints":[');
  assert.equal(bad.status, 400);
  assert.deepEqual(await bad.json(), { error: 'INVALID_JSON' });
});

test('request size, content type and old endpoint stay bounded', async () => {
  const oversized = await post(' '.repeat(8_193));
  assert.equal(oversized.status, 413);
  assert.deepEqual(await oversized.json(), { error: 'REQUEST_TOO_LARGE' });
  const piece = Buffer.from(' '.repeat(4_097));
  const chunked = await fetch(origin + '/api/calc', {
    method: 'POST', headers: { 'content-type': 'application/json' },
    duplex: 'half', body: new ReadableStream({
      start(controller) { controller.enqueue(piece); controller.enqueue(piece); controller.close(); },
    }),
  });
  assert.equal(chunked.status, 413);
  assert.deepEqual(await chunked.json(), { error: 'REQUEST_TOO_LARGE' });
  assert.equal((await post('{}', 'text/plain')).status, 415);
  assert.equal((await fetch(origin + '/calc', { method: 'POST', body: '{}' })).status, 404);
});

test('served frontend submits same-origin contract and renders actual backend response', async () => {
  const page = await fetch(origin);
  assert.equal(page.status, 200);
  assert.match(page.headers.get('content-security-policy'), /connect-src 'self'/);
  const html = await page.text();
  let onSubmit, requests = 0;
  const elements = {
    form: { addEventListener(name, callback) { assert.equal(name, 'submit'); onSubmit = callback; } },
    waypoints: { value: '[[0,0],[1,0]]' },
    result: { textContent: '' },
  };
  const sandbox = {
    document: { getElementById: (id) => elements[id] },
    fetch(path, options) {
      requests++;
      assert.equal(path, '/api/calc');
      return fetch(origin + path, options);
    },
  };
  runInNewContext(html.match(/<script>([\s\S]+)<\/script>/)[1], sandbox);
  await onSubmit({ preventDefault() {} });
  assert.match(elements.result.textContent, /111\.195 km.*Nie je to mýto ani cena/);
  elements.waypoints.value = '[[';
  await onSubmit({ preventDefault() {} });
  assert.match(elements.result.textContent, /platný JSON/);
  assert.equal(requests, 1);
  elements.waypoints.value = '[]';
  await onSubmit({ preventDefault() {} });
  assert.match(elements.result.textContent, /2 až 64/);
  assert.equal(requests, 2);
});
