// Generate a self-contained file that can be opened without a web server.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');
const mime = { '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
async function inline(source) {
  const paths = new Set(source.match(/(?:art|media|fonts)\/[a-z-]+\.(?:svg|mp3|woff2)/g));
  for (const path of paths) {
    const bytes = await readFile(new URL('web/' + path, root));
    source = source.replaceAll(
      path,
      `data:${mime[extname(path)]};base64,${bytes.toString('base64')}`,
    );
  }
  return source;
}
const html = await read('web/index.html');
const css = await inline(await read('web/app.css'));
const js = await inline(await read('web/app.js'));
const engine = await read('web/engine.js');
const licences = await Promise.all(
  ['LICENSE', 'web/fonts/DM-Sans-OFL.txt', 'web/fonts/Instrument-Serif-OFL.txt'].map(read),
);
let bundle = html;
for (const [pattern, tag, content] of [
  [/<link\s+rel="stylesheet"\s+href="app.css"\s*\/?>/, 'style', css],
  [/<script src="engine.js"><\/script>/, 'script', engine],
  [/<script src="app.js"><\/script>/, 'script', js],
]) {
  if (!pattern.test(bundle)) throw new Error('Missing tag for ' + pattern);
  bundle = bundle.replace(pattern, () => '<' + tag + '>\n' + content + '\n</' + tag + '>');
}
bundle += '\n<!--\n' + licences.join('\n').replaceAll('--', '—') + '\n-->\n';
const out = new URL('dist/Reverie.html', root);
await mkdir(new URL('.', out), { recursive: true });
await writeFile(out, bundle);
console.log(fileURLToPath(out));
