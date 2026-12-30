import { homedir } from 'node:os';
import { resolve, join } from 'node:path';
import { readFile, mkdir, writeFile } from 'node:fs/promises';

const [agent, target, ...extra] = process.argv.slice(2);
if (!['codex', 'claude'].includes(agent) || extra.length) {
  console.error('Usage: node tools/install.mjs codex|claude [project-folder|--user]');
  process.exitCode = 1;
} else {
  const root = target === '--user' ? homedir() : resolve(target || '.');
  const dest = join(root, agent === 'codex' ? '.agents' : '.claude', 'skills', 'reverie');
  const path = join(dest, 'SKILL.md');
  const source = await readFile(new URL('../skills/reverie/SKILL.md', import.meta.url), 'utf8');
  await mkdir(dest, { recursive: true });
  try {
    await writeFile(path, source, { flag: 'wx' });
    console.log('Installed ' + path);
  } catch (err) {
    if (err.code !== 'EEXIST') throw err;
    if ((await readFile(path, 'utf8')) === source) console.log('Already installed at ' + path);
    else {
      console.error(
        'Kept the different skill already present at ' +
          path +
          '. Compare the two files before replacing it.',
      );
      process.exitCode = 1;
    }
  }
}
