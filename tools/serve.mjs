import { createServer } from 'node:http';
import { readFile, readdir } from 'node:fs/promises';
import { extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes } from 'node:crypto';
import { spawn } from 'node:child_process';
import { createStory, modelName, ollamaOrigin } from './generate.mjs';
import { agentStory, installedModels, findAgent } from './providers.mjs';
import { compatible, apiBase } from './compatible.mjs';
import engine from '../web/engine.js';

const root = new URL('../web/', import.meta.url);
const types = {
  '.js': 'text/javascript; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.mp3': 'audio/mpeg',
};
const paths = new Set([
  'index.html',
  'engine.js',
  'app.js',
  'app.css',
  'dashboard.js',
  'dashboard.css',
]);
for (const folder of ['art', 'media', 'fonts']) {
  for (const file of await readdir(new URL(folder + '/', root))) {
    if (/^[a-z0-9-]+\.(mp3|svg|woff2|txt)$/i.test(file)) paths.add(folder + '/' + file);
  }
}

export function makeServer({
  model = modelName(),
  request = globalThis.fetch,
  desktop = false,
  container = false,
  lookup = findAgent,
  run,
  baseUrl = process.env.REVERIE_API_BASE || 'http://127.0.0.1:1234/v1',
} = {}) {
  const session = randomBytes(24).toString('hex');
  const base = apiBase(baseUrl);
  const cli = desktop && !container;
  const origin = ollamaOrigin(container);
  let busy = false;
  const scan = async (signal) => {
    const [ollama, codex, claude] = await Promise.all([
      installedModels(origin, request, signal),
      cli ? lookup('codex') : null,
      cli ? lookup('claude') : null,
    ]);
    return {
      session,
      cli,
      container,
      base,
      ollama: { ...ollama, preferred: ollama.models.includes(model) ? model : '' },
      codex: !!codex,
      claude: !!claude,
    };
  };

  return createServer(async (req, res) => {
    const respond = (code, data, headers = {}) => {
      res.writeHead(code, {
        'Content-Length': Buffer.byteLength(data),
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'no-store',
        'Content-Security-Policy':
          "default-src 'self'; img-src 'self' data:; media-src 'self' data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; object-src 'none'",
        'Referrer-Policy': 'no-referrer',
        ...headers,
      });
      res.end(req.method === 'HEAD' ? undefined : data);
    };
    const json = (code, payload) =>
      respond(code, JSON.stringify(payload), { 'Content-Type': 'application/json' });
    const port = req.socket.localPort;
    const host = req.headers.host;
    if (
      !['127.0.0.1:' + port, 'localhost:' + port].includes(host) ||
      (req.headers.origin && req.headers.origin !== 'http://' + host)
    )
      return respond(403, 'Local requests only');
    if (req.url.startsWith('/api/') && req.headers['sec-fetch-site'] === 'cross-site')
      return respond(403, 'Same origin required');
    const abort = new AbortController();
    res.on('close', () => {
      if (!res.writableEnded) abort.abort();
    });
    const { signal } = abort;
    const route = req.url.split('?')[0];
    if (['/api/story', '/api/write', '/api/models'].includes(route) && req.method === 'POST') {
      if (route !== '/api/story' && req.headers['x-reverie-session'] !== session)
        return json(403, { error: 'The dashboard was restarted. Refresh this page.' });
      if (!/^application\/json(?:;|$)/i.test(req.headers['content-type'] || ''))
        return respond(415, 'Send JSON');
      if (busy) return json(429, { error: 'A request is already running. Try again shortly.' });
      if (Number(req.headers['content-length']) > 16384)
        return json(413, { error: 'Too much text.' });
      let text = '';
      req.setEncoding('utf8');
      try {
        for await (const chunk of req) {
          text += chunk;
          if (text.length > (route === '/api/story' ? 8192 : 16384))
            return json(413, { error: 'Too much text.' });
        }
      } catch {
        return json(400, { error: 'The request was interrupted.' });
      }
      if (busy) return json(429, { error: 'A request is already running. Try again shortly.' });
      busy = true;
      try {
        const body = JSON.parse(text);
        if (!body || typeof body !== 'object' || Array.isArray(body))
          throw Error('Expected a JSON object.');
        const options = { request, signal, container };
        // Backwards-compatible endpoint deliberately has no agent or key handling.
        if (route === '/api/story')
          return json(200, await createStory(body, { ...options, model }));
        const remote = { request, signal, base: body.base, key: body.key, model: body.model };
        if (route === '/api/models') return json(200, await compatible(undefined, remote));
        const input = engine.normalise(body.story);
        switch (body.provider) {
          case 'offline':
            return json(200, engine.compose(input));
          case 'custom':
            return json(200, await compatible(input, remote));
          case 'ollama': {
            const { online, models } = await installedModels(origin, request, signal);
            if (!online) throw Error('Ollama is offline. Start it and refresh your dashboard.');
            if (!models.includes(body.model))
              throw Error('Pick an installed Ollama model. Refresh to see the current list.');
            return json(200, await createStory(input, { ...options, model: body.model }));
          }
          case 'codex':
          case 'claude': {
            if (!cli)
              return json(403, {
                error: 'CLI connections are off. Use npm run dashboard on your computer.',
              });
            const command = await lookup(body.provider);
            return json(
              200,
              await agentStory(input, { provider: body.provider, command, signal, run }),
            );
          }
          default:
            throw Error('Choose a supported writer.');
        }
      } catch (error) {
        if (!signal.aborted)
          return json(400, {
            error: error instanceof SyntaxError ? 'Invalid JSON' : error.message,
          });
      } finally {
        busy = false;
      }
      return;
    }
    if (!['GET', 'HEAD'].includes(req.method)) return respond(405, 'Method not allowed');
    if (route === '/api/status') return json(200, { ollama: !!model });
    if (route === '/api/dashboard') {
      try {
        return json(200, await scan(signal));
      } catch {
        return json(500, { error: 'Could not check the available writers.' });
      }
    }
    const path = route === '/' || route === '/dashboard' ? 'index.html' : route.slice(1);
    if (!paths.has(path)) return respond(404, 'Not found');
    try {
      let body = await readFile(new URL(path, root));
      if (path === 'index.html') {
        // Keep the file-only app entirely independent of hosting and accounts.
        body = Buffer.from(
          body
            .toString()
            .replace('</head>', '<link rel="stylesheet" href="dashboard.css"></head>')
            .replace(
              '<script src="app.js">',
              '<script src="dashboard.js"></script><script src="app.js">',
            ),
        );
      }
      const headers = { 'Content-Type': types[extname(path)] };
      if (path.endsWith('.mp3')) {
        headers['Accept-Ranges'] = 'bytes';
        const range = req.headers.range;
        if (range) {
          const match = /^bytes=(\d*)-(\d*)$/.exec(range);
          if (!match || (!match[1] && !match[2]))
            return respond(416, '', { 'Content-Range': 'bytes */' + body.length });
          const start = match[1] ? Number(match[1]) : Math.max(0, body.length - Number(match[2]));
          const end =
            match[1] && match[2] ? Math.min(Number(match[2]), body.length - 1) : body.length - 1;
          if (start > end) return respond(416, '', { 'Content-Range': 'bytes */' + body.length });
          return respond(206, body.subarray(start, end + 1), {
            ...headers,
            'Content-Range': `bytes ${start}-${end}/${body.length}`,
          });
        }
      }
      return respond(200, body, headers);
    } catch {
      return respond(404, 'Not found');
    }
  });
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 4173);
  if (!Number.isInteger(port) || port < 0 || port > 65535)
    throw new Error('Set PORT to a port from 0 to 65535.');
  const container = process.argv.includes('--container');
  const desktop = process.argv.includes('--desktop') && !container;
  const dashboard = desktop || container || process.argv.includes('--dashboard');
  const server = makeServer({ desktop, container });
  server.on('error', (err) => {
    console.error(
      err.code === 'EADDRINUSE'
        ? 'Port in use. Stop the other Reverie server or set PORT.'
        : err.message,
    );
    process.exitCode = 1;
  });
  server.listen(port, container ? '0.0.0.0' : '127.0.0.1', () => {
    const url = 'http://127.0.0.1:' + server.address().port + (dashboard ? '/dashboard' : '/');
    console.log(
      'Open ' +
        url +
        '  •  ' +
        (desktop ? 'Desktop writers enabled' : 'Local agents disabled') +
        '  •  Ctrl+C to stop',
    );
    if (!container && process.argv.includes('--open')) {
      const [app, ...args] =
        process.platform === 'win32'
          ? ['rundll32.exe', 'url.dll,FileProtocolHandler']
          : process.platform === 'darwin'
            ? ['open']
            : ['xdg-open'];
      const child = spawn(app, [...args, url], {
        stdio: 'ignore',
        shell: false,
        windowsHide: true,
      });
      child.on('error', () => console.log('Open the link above in your browser.'));
      child.unref();
    }
  });
}
