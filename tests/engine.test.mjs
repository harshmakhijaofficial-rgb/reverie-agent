import test from 'node:test';
import assert from 'node:assert/strict';
import engine from '../web/engine.js';
import { createStory } from '../tools/generate.mjs';

test('agent output can be opened in the player for every theme, style and variant', () => {
  for (const theme of Object.keys(engine.themes))
    for (const style of ['scene', 'letter'])
      for (const variant of [0, 1]) {
        const input = {
          goal: 'Open a workshop',
          name: 'Ren',
          person: 'my friend',
          place: 'Paris',
          detail: 'A yellow pencil',
          theme,
          variant,
          style,
        };
        const s = engine.compose(input);
        assert.ok(['coast', 'room', 'dawn'].includes(engine.themes[theme].art));
        assert.ok(['wind', 'sea', 'city', 'rain', 'cafe'].includes(engine.themes[theme].sound));
        assert.deepEqual(engine.validateStory(s), s);
        for (const k of ['name', 'goal', 'person', 'place', 'detail'])
          assert.ok(s.text.includes(input[k]));
        assert.equal(s.text.startsWith('Dear'), style === 'letter');
        const { lines, seconds } = engine.segments(s.text);
        assert.equal(lines[0][0], 0);
        assert.ok(seconds > lines.at(-1)[0]);
        assert.ok(lines.slice(1).every(([at], i) => at > lines[i][0]));
      }
});
test('chooses a relevant theme for common goals and accepts an explicit override', () => {
  for (const [goal, theme] of Object.entries({
    'Teach my first class': 'teaching',
    'Launch my business': 'work',
    'Learn to sing': 'growth',
    'Earn extra income': 'money',
    'See my friends': 'connection',
    'Buy a house': 'home',
    'Sleep better': 'wellbeing',
    'Travel abroad': 'travel',
    'Make a change': 'open',
  })) {
    assert.equal(engine.normalise({ goal }).theme, theme, goal);
    assert.equal(engine.normalise({ goal, theme: 'open' }).theme, 'open');
  }
});
test('validates required fields, limits, unsupported arguments and imports', () => {
  for (const request of [
    null,
    [],
    {},
    { goal: '  ' },
    { goal: 1 },
    { goal: 'x'.repeat(301) },
    { goal: 'x', variant: 10 },
    { goal: 'x', style: 'xyz' },
    { goal: 'x', theme: 'constructor' },
    { goal: 'x', extra: 'unrelated' },
  ]) {
    assert.throws(() => engine.compose(request));
  }
  const valid = engine.compose({ goal: 'New dream' });
  assert.throws(() => engine.validateStory({ ...valid, question: '' }));
  assert.throws(() => engine.validateStory({ ...valid, text: 'x'.repeat(6001) }));
  assert.deepEqual(engine.validateStory({ ...valid, id: 'untrusted', audio: 'anything' }), valid);
});
test('daily practice counts local dates, allows gaps, ends at 21', () => {
  let days = engine.checkIn([], new Date(2027, 0, 1, 1));
  assert.deepEqual(days, ['2027-01-01']);
  assert.deepEqual(engine.checkIn(days, new Date(2027, 0, 1, 23)), days);
  for (let i = 3; i <= 28; i++) days = engine.checkIn(days, new Date(2027, 0, i));
  assert.equal(days.length, 21);
  assert.equal(days.at(-1), '2027-01-22');
  assert.equal(new Set(days.map((d, i) => engine.practiceDay(i + 1).question)).size, 21);
  for (const day of [-1, 0, 22, 2.5, '1']) assert.throws(() => engine.practiceDay(day));
});
test('offline mode makes no model request', async () => {
  const input = { goal: 'Write an article' };
  assert.deepEqual(
    await createStory(input, { model: '', request: () => assert.fail('unexpected fetch') }),
    engine.compose(input),
  );
});
test('Ollama uses a fixed local endpoint, declares a JSON schema and checks the reply', async () => {
  const input = { goal: 'Write an article' };
  const story = engine.compose(input);
  const request = async (url, options) => {
    assert.equal(url, 'http://127.0.0.1:11434/api/chat');
    assert.equal(options.redirect, 'error');
    const body = JSON.parse(options.body);
    assert.equal(body.model, 'fixture');
    assert.equal(body.stream, false);
    assert.equal(body.format.required.length, 5);
    assert.deepEqual(JSON.parse(body.messages[1].content), engine.normalise(input));
    return Response.json({ message: { content: JSON.stringify(story) } });
  };
  assert.deepEqual(await createStory(input, { model: 'fixture', request }), story);
  await assert.rejects(
    createStory(input, {
      model: 'fixture',
      request: async () => Response.json({ message: { content: '{}' } }),
    }),
    /incomplete/,
  );
  await assert.rejects(
    createStory(input, {
      model: 'fixture',
      request: async () => new Response(null, { status: 404 }),
    }),
    /404/,
  );
  await assert.rejects(
    createStory(input, {
      model: 'fixture',
      request: async () => {
        throw Error();
      },
    }),
    /reach Ollama/,
  );
});
