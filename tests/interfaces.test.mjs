import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createInterface } from 'node:readline';
import { spawn, spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { makeServer } from '../tools/serve.mjs';
import engine from '../web/engine.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const run = (args, input) =>
  spawnSync(process.execPath, args, {
    cwd: root,
    env: { ...process.env, REVERIE_MODEL: '' },
    encoding: 'utf8',
    input,
    timeout: 8000,
  });
test('command line reads stdin or a goal, writes just a valid story, and fails clearly', () => {
  const goal = 'Begin a collection';
  for (const proc of [
    run(['tools/story.mjs', goal]),
    run(['tools/story.mjs'], JSON.stringify({ goal })),
  ]) {
    assert.equal(proc.status, 0);
    assert.equal(proc.stderr, '');
    assert.deepEqual(JSON.parse(proc.stdout), engine.compose({ goal }));
  }
  for (const input of ['{', '{}']) {
    const proc = run(['tools/story.mjs'], input);
    assert.equal(proc.status, 1);
    assert.equal(proc.stdout, '');
    assert.ok(proc.stderr);
  }
});
test('skill installer works in paths with spaces, is idempotent and preserves changes', (t) => {
  const project = mkdtempSync(join(tmpdir(), 'skill project '));
  t.after(() => rmSync(project, { recursive: true, force: true }));
  for (const [agent, folder] of [
    ['codex', '.agents'],
    ['claude', '.claude'],
  ]) {
    const args = ['tools/install.mjs', agent, project];
    assert.equal(run(args).status, 0);
    assert.equal(run(args).status, 0);
    const path = join(project, folder, 'skills/reverie/SKILL.md');
    assert.equal(
      readFileSync(path, 'utf8'),
      readFileSync(join(root, 'skills/reverie/SKILL.md'), 'utf8'),
    );
    writeFileSync(path, 'custom');
    assert.equal(run(args).status, 1);
    assert.equal(readFileSync(path, 'utf8'), 'custom');
  }
});
test(
  'stdio client initializes, lists tools and handles invalid calls without losing the session',
  { timeout: 9000 },
  async (t) => {
    const proc = spawn(process.execPath, ['tools/mcp.mjs'], {
      cwd: root,
      env: { ...process.env, REVERIE_MODEL: '' },
    });
    t.after(() => proc.kill());
    const lines = createInterface({ input: proc.stdout })[Symbol.asyncIterator]();
    const write = (packet) =>
      proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', ...packet }) + '\n');
    const read = async () => JSON.parse((await lines.next()).value);
    let id = 0;
    const call = async (method, params = {}) => {
      write({ method, params, id: ++id });
      const answer = await read();
      assert.equal(answer.id, id);
      return answer;
    };
    proc.stdin.write('invalid\n');
    assert.equal((await read()).error.code, -32700);
    const init = await call('initialize', {
      protocolVersion: '2025-06-18',
      clientInfo: { name: 'test', version: '1' },
      capabilities: {},
    });
    assert.equal(init.result.protocolVersion, '2025-06-18');
    write({ method: 'notifications/initialized' });
    assert.deepEqual((await call('ping')).result, {});
    assert.deepEqual(
      (await call('tools/list')).result.tools.map((tool) => tool.name),
      ['reverie_story', 'reverie_practice'],
    );
    assert.equal((await call('tools/call', { name: 'other', arguments: {} })).error.code, -32602);
    assert.equal(
      (await call('tools/call', { name: 'reverie_story', arguments: {} })).result.isError,
      true,
    );
    const args = { goal: 'Teach a class', name: 'Ren' };
    const s = await call('tools/call', { name: 'reverie_story', arguments: args });
    assert.deepEqual(JSON.parse(s.result.content[0].text), engine.compose(args));
    const d = await call('tools/call', { name: 'reverie_practice', arguments: { day: 21 } });
    assert.deepEqual(JSON.parse(d.result.content[0].text), engine.practiceDay(21));
    proc.stdin.end();
  },
);
async function local(t, options) {
  const server = makeServer(options);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  return 'http://127.0.0.1:' + server.address().port;
}
test('local server restricts files, rejects cross-origin writes and streams audio ranges', async (t) => {
  const url = await local(t, { model: '' });
  assert.deepEqual(await (await fetch(url + '/api/status')).json(), { ollama: false });
  for (const path of ['/', '/art/dawn.svg', '/app.js', '/fonts/sans.woff2', '/media/room.mp3']) {
    assert.equal((await fetch(url + path, { method: 'HEAD' })).status, 200, path);
  }
  for (const path of ['/README.md', '/tools/mcp.mjs', '/.git/config', '/web/engine.js']) {
    assert.equal((await fetch(url + path)).status, 404);
  }
  const part = await fetch(url + '/media/coast.mp3', { headers: { range: 'bytes=20-45' } });
  assert.equal(part.status, 206);
  assert.equal((await part.arrayBuffer()).byteLength, 26);
  assert.equal(
    (await fetch(url + '/media/coast.mp3', { headers: { range: 'bytes=99999999-' } })).status,
    416,
  );
  const story = (body, origin = url, type = 'application/json') =>
    fetch(url + '/api/story', { method: 'POST', headers: { origin, 'content-type': type }, body });
  assert.equal((await story('{}', 'https://example.org')).status, 403);
  assert.equal((await story('{}', url, 'text/plain')).status, 415);
  assert.equal((await story('x'.repeat(9000))).status, 413);
  assert.equal((await story('{')).status, 400);
  assert.equal((await story('{}')).status, 400);
  const input = { goal: 'Share a lesson' };
  assert.deepEqual(await (await story(JSON.stringify(input))).json(), engine.compose(input));
});
test('configured model is optional and receives only the current request', async (t) => {
  const example = { goal: 'Set up a studio' };
  const output = engine.compose(example);
  const requests = [];
  const url = await local(t, {
    model: 'fixture',
    request: async (url, opts) => {
      requests.push(JSON.parse(JSON.parse(opts.body).messages.at(-1).content));
      return Response.json({ message: { content: JSON.stringify(output) } });
    },
  });
  assert.deepEqual(await (await fetch(url + '/api/status')).json(), { ollama: true });
  assert.equal(requests.length, 0);
  const reply = await fetch(url + '/api/story', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(example),
  });
  assert.deepEqual(await reply.json(), output);
  assert.deepEqual(requests, [engine.normalise(example)]);
});
