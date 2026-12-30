import { createServer } from 'node:http';
import { readFile, readdir } from 'node:fs/promises';
import { extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createStory, modelName } from './generate.mjs';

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
const paths = new Set(['index.html', 'engine.js', 'app.js', 'app.css']);
for (const folder of ['art', 'media', 'fonts']) {
  for (const file of await readdir(new URL(folder + '/', root))) {
    if (/^[a-z0-9-]+\.(mp3|svg|woff2|txt)$/i.test(file)) paths.add(folder + '/' + file);
  }
}

export function makeServer({ model = modelName(), request = globalThis.fetch } = {}) {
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
    const route = req.url.split('?')[0];
    if (route === '/api/story' && req.method === 'POST') {
      if (!/^application\/json(?:;|$)/i.test(req.headers['content-type'] || ''))
        return respond(415, 'Send JSON');
      let text = '';
      req.setEncoding('utf8');
      try {
        for await (const chunk of req) {
          text += chunk;
          if (text.length > 8192) return json(413, { error: 'Too much text.' });
        }
        const output = await createStory(JSON.parse(text), { model, request });
        return json(200, output);
      } catch (error) {
        return json(400, { error: error instanceof SyntaxError ? 'Invalid JSON' : error.message });
      }
    }
    if (!['GET', 'HEAD'].includes(req.method)) return respond(405, 'Method not allowed');
    if (route === '/api/status') return json(200, { ollama: !!model });
    const path = route === '/' ? 'index.html' : route.slice(1);
    if (!paths.has(path)) return respond(404, 'Not found');
    try {
      const body = await readFile(new URL(path, root));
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
  const server = makeServer();
  server.on('error', (err) => {
    console.error(
      err.code === 'EADDRINUSE' ? 'Port in use. Set PORT to another number.' : err.message,
    );
    process.exitCode = 1;
  });
  server.listen(port, '127.0.0.1', () =>
    console.log(
      'Open http://127.0.0.1:' +
        server.address().port +
        '  •  ' +
        (modelName() ? 'Ollama available by configuration' : 'Offline writer') +
        '  •  Ctrl+C to stop',
    ),
  );
}
