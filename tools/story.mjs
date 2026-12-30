import { createStory } from './generate.mjs';
import { readFileSync } from 'node:fs';

const args = process.argv.slice(2);
if (args[0] === '--help' || (!args.length && process.stdin.isTTY)) {
  console.log('node tools/story.mjs "Your goal"  or  node tools/story.mjs < request.json');
} else {
  try {
    const input = args.length
      ? { goal: args.join(' ') }
      : JSON.parse(readFileSync(0, 'utf8').replace(/^\uFEFF/, ''));
    console.log(JSON.stringify(await createStory(input), null, 2));
  } catch (error) {
    console.error(
      error instanceof SyntaxError
        ? 'Please provide a JSON object on standard input.'
        : error.message,
    );
    process.exitCode = 1;
  }
}
