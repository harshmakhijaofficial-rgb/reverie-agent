import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { readFile, access } from 'node:fs/promises';
import { makeServer } from '../tools/serve.mjs';
import { apiBase, compatible } from '../tools/compatible.mjs';
import { agentStory, installedModels, findAgent } from '../tools/providers.mjs';
import engine from '../web/engine.js';

const story = { goal: 'Teach a class', place: 'In a studio' };
const sample = engine.compose(story);
const key = 'fixture-secret';
async function listen(t, server) {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  return 'http://127.0.0.1:' + server.address().port;
}
async function session(t, overrides = {}) {
  const base = await listen(
    t,
    makeServer({ request: async () => Response.json({ models: [] }), ...overrides }),
  );
  const info = await (await fetch(base + '/api/dashboard')).json();
  const post = (name, body, headers = {}) =>
    fetch(base + '/api/' + name, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        origin: base,
        'X-Reverie-Session': info.session,
        ...headers,
      },
      body: JSON.stringify(body),
    });
  return { base, info, post };
}

test('dashboard resources are served locally, session checks guard new routes and CLI is opt-in', async (t) => {
  const { base, info, post } = await session(t);
  assert.equal(info.cli, false);
  assert.equal(info.claude, false);
  const page = await (await fetch(base + '/dashboard')).text();
  assert.match(page, /dashboard.js/);
  assert.match(page, /dashboard.css/);
  for (const path of ['dashboard.js', 'dashboard.css'])
    assert.equal((await fetch(base + '/' + path)).status, 200);
  const payload = { provider: 'codex', story };
  assert.equal((await post('write', payload)).status, 403);
  assert.equal((await post('models', {}, { 'X-Reverie-Session': 'other' })).status, 403);
  assert.equal((await post('write', payload, { origin: 'https://unrelated.invalid' })).status, 403);
  assert.equal((await post('write', { provider: 'other', story })).status, 400);
  assert.equal(
    (await post('write', { provider: 'offline', story: { ...story, token: key } })).status,
    400,
  );
  assert.deepEqual(await (await post('write', { provider: 'offline', story })).json(), sample);
});

test('Ollama excludes remote tags, chooses installed models only and never forwards a custom key', async (t) => {
  const calls = [];
  const request = async (url, init) => {
    calls.push({ url, init });
    if (url.endsWith('/api/tags'))
      return Response.json({
        models: [
          { name: 'small:1b' },
          { name: 'small:1b' },
          { name: 'large:cloud' },
          { name: 'large:4b-cloud' },
          { name: 'remote', remote_host: 'https://example.invalid' },
          { name: 'remote2', remote_model: 'other' },
        ],
      });
    return Response.json({ message: { content: JSON.stringify(sample) } });
  };
  const { info, post } = await session(t, {
    request,
    model: 'small:1b',
    desktop: true,
    container: true,
    lookup: async () => assert.fail('must not search host paths'),
  });
  assert.equal(info.cli, false);
  assert.deepEqual(info.ollama, { online: true, models: ['small:1b'], preferred: 'small:1b' });
  assert.equal((await post('write', { provider: 'ollama', story, model: 'invalid' })).status, 400);
  const res = await post('write', {
    provider: 'ollama',
    story,
    model: 'small:1b',
    key,
    base: 'https://example.invalid',
  });
  assert.deepEqual(await res.json(), sample);
  assert.equal(calls.at(-1).url, 'http://ollama:11434/api/chat');
  assert.equal(JSON.stringify(calls).includes(key), false);
  assert.equal(calls.filter((v) => v.url.endsWith('/api/chat')).length, 1);
  assert.deepEqual(
    await installedModels('http://127.0.0.1:11434', async () => {
      throw Error();
    }),
    { online: false, models: [] },
  );
});

test('a real loopback HTTP server receives only the selected custom request and bearer header', async (t) => {
  const records = [];
  const mock = createServer(async (req, res) => {
    let data = '';
    for await (const chunk of req) data += chunk;
    records.push({ path: req.url, header: req.headers.authorization, body: data });
    const obj =
      req.url === '/v1/models'
        ? { data: [{ id: 'a' }, { id: 'b' }, { id: 'a' }] }
        : { choices: [{ message: { content: '```json\n' + JSON.stringify(sample) + '\n```' } }] };
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(obj));
  });
  const base = await listen(t, mock);
  const { info, post } = await session(t, {
    request: async (url, opts) =>
      url.endsWith('/api/tags') ? Response.json({ models: [] }) : fetch(url, opts),
    baseUrl: base,
  });
  assert.equal(info.base, base + '/v1');
  assert.deepEqual(await (await post('models', { base, key })).json(), { models: ['a', 'b'] });
  const result = await post('write', {
    provider: 'custom',
    base: base + '/v1/',
    key,
    model: 'b',
    story,
  });
  assert.deepEqual(await result.json(), sample);
  assert.deepEqual(
    records.map((x) => x.path),
    ['/v1/models', '/v1/chat/completions'],
  );
  assert.equal(records[0].body, '');
  assert.ok(records.every((r) => r.header === 'Bearer ' + key && !r.body.includes(key)));
  const body = JSON.parse(records[1].body);
  assert.equal(body.model, 'b');
  assert.equal(body.stream, false);
  assert.deepEqual(JSON.parse(body.messages[1].content), engine.normalise(story));
});

test('custom server validates addresses, blocks redirects and never repeats error bodies', async (t) => {
  const base = await listen(
    t,
    createServer((req, res) => {
      res.writeHead(302, { Location: '/redirected' });
      res.end();
    }),
  );
  for (const url of [
    'http://server.local/v1',
    'http://example.com',
    'https://person:key@example.com/v1',
    'file:///local',
    'http://127.0.0.1:1234/v1?x=secret',
    'https://example.com/v1/models',
    'https://example.com/v1/chat/completions',
  ])
    assert.throws(() => apiBase(url));
  assert.equal(
    apiBase('https://models.example.com/base/v1/'),
    'https://models.example.com/base/v1',
  );
  assert.equal(apiBase('http://localhost:1234'), 'http://127.0.0.1:1234/v1');
  await assert.rejects(compatible(undefined, { base, key }), /Redirects/);
  await assert.rejects(
    compatible(story, {
      base,
      key,
      model: 'a',
      request: async () => new Response(key, { status: 403 }),
    }),
    (error) => !error.message.includes(key) && /API key/.test(error.message),
  );
  await assert.rejects(
    compatible(story, {
      base,
      key,
      model: 'a',
      request: async () => Response.json({ invalid: key }),
    }),
    /valid five-field/,
  );
  await assert.rejects(compatible(story, { base, key: 'a\nb', model: 'a' }), /API key/);
});

test('CLI discovery, stdin separation, schema parsing and temporary workspace cleanup', async (t) => {
  assert.equal(await findAgent('untrusted'), null);
  assert.equal(await findAgent('codex', ''), null);
  const seen = [];
  const { info, post } = await session(t, {
    desktop: true,
    lookup: async (name) => [name],
    run: async (args) => {
      const { cwd, label, prompt, command } = args;
      seen.push(args);
      if (label === 'Codex') {
        const schema = JSON.parse(await readFile(cwd + '/story.schema.json', 'utf8'));
        assert.deepEqual(schema.required, Object.keys(sample));
      }
      assert.equal(command[0], label === 'Codex' ? 'codex' : 'claude');
      assert.deepEqual(JSON.parse(prompt.split('\n').at(-1)), engine.normalise(story));
      return JSON.stringify(label === 'Codex' ? sample : { structured_output: sample });
    },
  });
  assert.equal(info.codex, true);
  assert.equal(info.claude, true);
  for (const provider of ['codex', 'claude']) {
    const result = await post('write', { provider, story, command: 'other', key, model: 'test' });
    assert.deepEqual(await result.json(), sample);
  }
  assert.equal(seen.length, 2);
  assert.ok(seen[0].args.includes('read-only') && seen[0].args.includes('--ephemeral'));
  assert.ok(seen[1].args.includes('--safe-mode') && seen[1].args.includes('--strict-mcp-config'));
  for (const data of seen) {
    assert.equal(data.prompt.includes(key), false);
    assert.equal(data.args.join(' ').includes(story.goal), false);
    await assert.rejects(access(data.cwd));
  }
  await assert.rejects(
    agentStory(story, { provider: 'codex', command: ['codex'], run: async () => key }),
    /incomplete story/,
  );
});

test('real subprocess receives JSON via stdin without command-line interpolation', async () => {
  const code = `const s=require("node:fs").readFileSync(0,"utf8");
 const input=JSON.parse(s.split("\\n").at(-1));
 const story={title:input.goal,text:"A story",affirmation:"I can.",question:"Why?",step:"Start."};
 console.log(JSON.stringify(process.argv.includes("-p")?{structured_output:story}:story));`;
  for (const provider of ['codex', 'claude']) {
    const goal = 'Teach a workshop & write a book';
    const result = await agentStory(
      { goal },
      { provider, command: [process.execPath, '-e', code, '--'] },
    );
    assert.equal(result.title, goal);
  }
});
