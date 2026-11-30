const assert = require('node:assert/strict');
const { once } = require('node:events');
const { test } = require('node:test');
const app = require('./app');

test('app serves the home page, health check and metrics', async (t) => {
  const server = app.listen(0, '127.0.0.1');
  t.after(() => server.close());
  await once(server, 'listening');
  const url = 'http://127.0.0.1:' + server.address().port;

  const home = await fetch(url);
  assert.equal(home.status, 200);
  assert.equal(await home.text(), 'DevOps Final Project');

  const health = await fetch(url + '/health');
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { status: 'ok' });

  const metrics = await fetch(url + '/metrics');
  assert.equal(metrics.status, 200);
  assert.match(metrics.headers.get('content-type'), /^text\/plain/);
  const body = await metrics.text();
  assert.match(body, /process_resident_memory_bytes/);
  assert.match(body, /http_requests_total\{method="GET",route="\/health",status_code="200"\} 1/);
});
