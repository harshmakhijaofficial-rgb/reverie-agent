import { createInterface } from 'node:readline';
import { createStory, modelName } from './generate.mjs';
import engine from '../web/engine.js';

// MCP over stdin/stdout. Only implement the tools capability advertised below.
const protocols = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];
const tools = [
  {
    name: 'reverie_story',
    description:
      'Write a guided scene or letter with an affirmation, question and next step. ' +
      (modelName()
        ? 'Uses the configured local Ollama service.'
        : 'Uses built-in offline templates.'),
    inputSchema: engine.schema,
  },
  {
    name: 'reverie_practice',
    description:
      'Get the affirmation and reflection question for one day of a 21-day practice. This does not record progress.',
    inputSchema: {
      type: 'object',
      properties: { day: { type: 'integer', minimum: 1, maximum: 21 } },
      required: ['day'],
      additionalProperties: false,
    },
  },
];
const send = (packet) => process.stdout.write(JSON.stringify({ jsonrpc: '2.0', ...packet }) + '\n');
const fail = (id, code, message) => send({ id, error: { code, message } });
const record = (value) => value && typeof value === 'object' && !Array.isArray(value);
const inFlight = new Set();
let ready = false;
async function processRequest(line) {
  let message;
  try {
    message = JSON.parse(line);
  } catch {
    return fail(null, -32700, 'Parse error');
  }
  if (!record(message) || message.jsonrpc !== '2.0' || typeof message.method !== 'string')
    return fail(null, -32600, 'Invalid Request');
  const { method, id, params = {} } = message;
  if (id === undefined) {
    if (method === 'notifications/cancelled') inFlight.delete(params?.requestId);
    return;
  }
  if (!(typeof id === 'string' || Number.isInteger(id)))
    return fail(null, -32600, 'Invalid request id');
  if (!record(params)) return fail(id, -32602, 'Expected parameters object');
  const respond = (result) => send({ id, result });
  if (method === 'ping') return respond({});
  if (method === 'initialize') {
    if (typeof params.protocolVersion !== 'string')
      return fail(id, -32602, 'Expected protocolVersion');
    ready = true;
    return respond({
      protocolVersion: protocols.includes(params.protocolVersion)
        ? params.protocolVersion
        : protocols[0],
      capabilities: { tools: {} },
      serverInfo: { name: 'reverie-agent', version: '1.1.0' },
    });
  }
  if (!ready) return fail(id, -32002, 'Initialize first');
  if (method === 'tools/list') return respond({ tools });
  if (method !== 'tools/call') return fail(id, -32601, 'Method not found');
  if (!tools.some((t) => t.name === params.name) || !record(params.arguments))
    return fail(id, -32602, 'Unknown tool or missing arguments');
  if (inFlight.has(id)) return fail(id, -32600, 'Request id already in use');
  inFlight.add(id);
  try {
    const args = params.arguments;
    let output;
    if (params.name === 'reverie_story') output = await createStory(args);
    else {
      if (Object.keys(args).length !== 1) throw new Error('Supply only a day.');
      output = engine.practiceDay(args.day);
    }
    if (inFlight.has(id)) respond({ content: [{ type: 'text', text: JSON.stringify(output) }] });
  } catch (error) {
    if (inFlight.has(id))
      respond({ isError: true, content: [{ type: 'text', text: error.message }] });
  } finally {
    inFlight.delete(id);
  }
}

const lines = createInterface({ input: process.stdin, crlfDelay: Infinity });
lines.on('line', (line) => {
  if (line.trim()) void processRequest(line);
});
