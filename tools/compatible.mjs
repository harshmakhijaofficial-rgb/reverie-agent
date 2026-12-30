import { instruction } from './generate.mjs';
import engine from '../web/engine.js';

// The desktop user supplies one API base, never a URL embedded in the story.
// Plain HTTP stays on loopback. Keep private keys out of URLs and redirects.
export function apiBase(raw) {
  let url;
  try {
    if (typeof raw !== 'string' || raw.length > 1024) throw Error();
    url = new URL(raw);
  } catch {
    throw Error('Enter the full server address, including http:// or https://.');
  }
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  if (url.protocol !== 'https:' && !(local && url.protocol === 'http:'))
    throw Error('Use HTTPS for a remote server or forward it to localhost over SSH.');
  if (url.username || url.password || url.search || url.hash || /[?#]/.test(raw))
    throw Error('Remove credentials, query parameters and fragments from the server address.');
  if (/\/(?:chat\/completions|models)\/?$/i.test(url.pathname))
    throw Error('Enter the API base URL, usually ending in /v1.');
  if (url.hostname === 'localhost') url.hostname = '127.0.0.1';
  return url.origin + (url.pathname.replace(/\/+$/, '') || '/v1');
}
const validModel = (name) =>
  typeof name === 'string' && name.trim() && name.length <= 240 && !/[\x00-\x1f]/.test(name);
export async function compatible(
  input,
  { base, key = '', model, request = globalThis.fetch, signal } = {},
) {
  const root = apiBase(base);
  if (typeof key !== 'string' || key.length > 2048 || /[^\x21-\x7e]/.test(key))
    throw Error('Check the API key for spaces or line breaks.');
  const listing = input === undefined;
  const headers = { Accept: 'application/json' };
  if (key) headers.Authorization = 'Bearer ' + key;
  const timer = AbortSignal.timeout(listing ? 12000 : 150000);
  const opts = {
    method: listing ? 'GET' : 'POST',
    headers,
    redirect: 'error',
    signal: signal ? AbortSignal.any([timer, signal]) : timer,
  };
  if (!listing) {
    if (!validModel(model)) throw Error('Enter a model ID or choose a model from the list.');
    headers['Content-Type'] = 'application/json';
    const details = engine.normalise(input);
    opts.body = JSON.stringify({
      model,
      stream: false,
      messages: [
        {
          role: 'system',
          content:
            instruction +
            ' Output only a JSON object. Required string fields are title, text, affirmation, question and step. Do not use tools.',
        },
        { role: 'user', content: JSON.stringify(details) },
      ],
    });
  }
  let response;
  try {
    response = await request(root + (listing ? '/models' : '/chat/completions'), opts);
  } catch {
    throw Error(
      'Could not reach the server. Check its URL, certificate and connection. Redirects are blocked.',
    );
  }
  if ([401, 403].includes(response.status))
    throw Error('The server rejected access. Check the API key and model permissions.');
  if (!response.ok)
    throw Error(
      'Server returned HTTP ' +
        response.status +
        '. ' +
        (listing ? 'You can enter a model ID manually.' : 'Check the model ID and API base URL.'),
    );
  try {
    const body = await response.json();
    if (listing) {
      const ids = body.data.map((item) => item?.id).filter(validModel);
      return { models: [...new Set(ids)].sort().slice(0, 250) };
    }
    const content = body.choices[0].message.content
      .trim()
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/, '');
    return engine.validateStory(JSON.parse(content));
  } catch {
    throw Error(
      listing
        ? 'No compatible model list. Enter a model ID manually.'
        : 'The model did not return a valid five-field story. Try an instruction-following model.',
    );
  }
}
