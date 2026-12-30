// Loaded only by the desktop server. Connection details live in this tab,
// outside saved stories and journal exports.
window.reverieDesk = function ({ esc, icon, button, toast, writer, paste, render }) {
  const $ = (id) => document.getElementById(id);
  const kinds = {
    offline: ['Offline', 'Built-in templates', 'spark'],
    ollama: ['Ollama', 'Self-hosted', 'machine'],
    codex: ['Codex', 'OpenAI', 'terminal'],
    claude: ['Claude Code', 'Anthropic', 'rays'],
    custom: ['Custom server', 'Compatible API', 'network'],
  };
  let selected = 'offline',
    status = null,
    checking = false,
    localModel = '',
    base = '',
    token = '',
    customModel = '',
    models = [],
    message = '',
    pending = false;
  let checkId = 0,
    customId = 0;
  const name = () => kinds[selected][0];
  const local = () => status?.ollama?.models || [];
  const ready = () =>
    selected === 'offline' ||
    (!!status &&
      (selected === 'ollama'
        ? local().includes(localModel)
        : selected === 'custom'
          ? !!(base.trim() && customModel.trim() && !pending)
          : Boolean(status[selected])));
  const note = () =>
    ({
      offline: 'Built-in templates run in your browser.',
      ollama: 'Your story details go to the selected Ollama model.',
      codex:
        'The Codex CLI sends these story details to OpenAI using your account. Usage limits or charges may apply.',
      claude:
        'Claude Code uses your configured account and provider. Usage limits or charges may apply.',
      custom: 'The server you choose receives your story details and optional key.',
    })[selected];
  function details(id) {
    if (id === 'offline') return 'Ready without a connection';
    if (id === 'custom') return customModel ? 'Model selected' : 'Enter a server address';
    if (!status) return checking ? 'Checking…' : 'Check connection';
    if (id === 'ollama')
      return !status.ollama.online
        ? 'Service offline'
        : local().length
          ? local().length + ' local model' + (local().length === 1 ? '' : 's')
          : 'No models installed';
    return status[id] ? 'CLI detected' : !status.cli ? 'Desktop only' : 'CLI not found';
  }
  function modelsHtml(items, choice) {
    return items
      .map((m) => `<option value="${esc(m)}" ${m === choice ? 'selected' : ''}>${esc(m)}</option>`)
      .join('');
  }
  function options() {
    if (selected === 'offline')
      return `<p class="desk-lead">Use a built-in scene or a letter from your future self. Pick a theme and add the details that make it yours.</p>
    <div class="desk-facts"><span>9 themes</span><span>2 writing styles</span><span>No sign-in</span></div>`;
    if (!status && selected !== 'custom')
      return `<p>${checking ? 'Checking this computer…' : 'The dashboard could not connect. Restart the local server and refresh.'}</p>`;
    if (selected === 'ollama') {
      const command = status.container
        ? 'docker compose exec ollama ollama pull qwen2.5:3b'
        : 'ollama pull qwen2.5:3b';
      if (!status.ollama.online)
        return `<p>${status.container ? 'Start your Ollama container, then refresh.' : 'Open Ollama on this computer, then refresh. If you installed its CLI, you can start the service in a terminal.'}</p><code>${status.container ? 'docker compose up -d ollama' : 'ollama serve'}</code>`;
      if (!local().length)
        return `<p>Ollama is running. Download a local model in your terminal, then refresh this list.</p><code>${command}</code>`;
      return `<label>Installed model<select id="local-model">${modelsHtml(local(), localModel)}</select></label>
     <p class="help">Only local model tags are shown. Turn off cloud features in Ollama for offline operation.</p>`;
    }
    if (selected === 'custom')
      return `<label>API base URL<input id="api-base" type="url" autocomplete="off" spellcheck="false" placeholder="http://127.0.0.1:1234/v1" maxlength="1024" value="${esc(base)}"></label>
    <div class="server-key"><label>API key · optional<input id="api-key" type="password" placeholder="Only if required" autocomplete="off" maxlength="2048"></label>
    ${button('discover', pending ? 'Checking…' : 'Find models', 'secondary')}</div>
    <div id="model-list">${modelList()}</div>
    <p class="help" id="connect-note" role="status">${esc(message || 'Use an OpenAI-compatible API. Choose HTTPS for a remote server. Reverie forgets the key when you clear it or reload.')}</p>
    <div class="row"><span class="help">${status?.container ? 'Inside Docker, localhost means the app container.' : 'For example, LM Studio or vLLM.'}</span>${button('forget', 'Clear connection', 'link')}</div>`;
    const cli = selected === 'codex' ? 'codex' : 'claude';
    const label = name();
    if (!status.cli)
      return `<p>Run the desktop dashboard on the computer where you use ${label}. CLI access is disabled in the Ollama-only version.</p><code>npm run dashboard</code>`;
    if (!status[selected])
      return `<p>Install the <a href="${cli === 'codex' ? 'https://developers.openai.com/codex/cli/' : 'https://code.claude.com/docs/en/quickstart'}" rel="noreferrer" target="_blank">${label} CLI</a> on this computer. Sign in from a terminal, then restart the dashboard.</p><code>${cli === 'codex' ? 'codex login' : 'claude'}</code>`;
    return `<p class="desk-lead">Reverie found ${label} on this computer. Your terminal handles sign-in. Your first story will confirm that the account works.</p><p class="help">To check your sign-in, run this in a terminal.</p><code>${cli === 'codex' ? 'codex login status' : 'claude auth status'}</code>`;
  }
  function modelList() {
    return `<label>Model ID<input id="custom-model" list="model-options" autocomplete="off" maxlength="240" placeholder="Choose or enter a model ID" value="${esc(customModel)}"></label>
    <datalist id="model-options">${modelsHtml(models, customModel)}</datalist>
    ${models.length ? `<select id="choose-model" aria-label="Available models"><option value="">Choose a discovered model</option>${modelsHtml(models, customModel)}</select>` : ''}`;
  }
  function view() {
    return `<section class="desk">
   <div class="row desk-head"><div><h1>Choose your <em>writer</em></h1><p>Pick a writer for your next story. You can switch at any time.</p></div>
    ${button('check-writers', icon('restart') + (checking ? 'Checking…' : 'Refresh'), 'secondary')}</div>
   <div class="desk-layout">
   <div class="sources" role="group" aria-label="Story writers">
    ${Object.entries(kinds)
      .map(
        ([
          id,
          [label, , symbol],
        ]) => `<button class="source ${id}" aria-pressed="${id === selected}" data-do="switch-writer" data-id="${id}">
     <span class="desk-icon">${icon(symbol)}</span><span><strong>${label}</strong><small>${esc(details(id))}</small></span><i></i></button>`,
      )
      .join('')}
   </div>
   <article class="writer-panel">
    <div class="scene ${selected === 'offline' ? 'coast' : selected === 'custom' ? 'room' : 'dawn'}"><span>${kinds[selected][1]}</span><h2>${name()}</h2></div>
    <div class="panel-inside stack">
      ${options()}
      <div class="desk-start">
       <p class="help">${esc(note())}</p>
       <button id="desk-create" data-do="new-draft" class="primary" ${ready() ? '' : 'disabled'}>Create a story ${icon('arrow')}</button>
      </div>
      ${['codex', 'claude'].includes(selected) ? `<div class="row agent-paste">${button('prompt', 'Copy chat prompt', 'link')}${button('bring', 'Paste a story', 'link')}</div>` : ''}
    </div>
   </article></div>
   <p class="desk-foot">Your journal stays in this browser. Switching writers keeps your stories here.</p>
   </section>`;
  }
  function mount() {
    if ($('api-key')) $('api-key').value = token;
    if ($('desk-create')) $('desk-create').disabled = !ready();
  }
  function refresh() {
    if ($('desk-create')) render();
  }
  async function scan() {
    const id = ++checkId;
    checking = true;
    refresh();
    try {
      const r = await fetch('/api/dashboard', { cache: 'no-store' });
      if (!r.ok) throw Error();
      const value = await r.json();
      if (id !== checkId) return;
      status = value;
      if (!base) base = value.base;
      if (!local().includes(localModel)) localModel = value.ollama.preferred || local()[0] || '';
    } catch {
      if (id === checkId) {
        status = null;
        toast('Could not refresh writers. Check the local server.');
      }
    } finally {
      if (id === checkId) {
        checking = false;
        refresh();
      }
    }
  }
  async function post(endpoint, payload, signal) {
    if (!status?.session) throw Error('Refresh your dashboard to reconnect.');
    let res;
    try {
      res = await fetch('/api/' + endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Reverie-Session': status.session },
        body: JSON.stringify(payload),
        signal,
      });
    } catch (e) {
      if (e.name === 'AbortError') throw e;
      throw Error('The local dashboard is offline. Start it again and refresh.');
    }
    const reply = await res.json();
    if (!res.ok) throw Error(reply.error || 'The request failed.');
    return reply;
  }
  async function discover() {
    if (pending || !base.trim()) return;
    const id = ++customId;
    message = 'Looking for models…';
    pending = true;
    refresh();
    try {
      const response = await post('models', { base: base.trim(), key: token });
      if (id !== customId) return;
      models = response.models;
      if (models.length && !models.includes(customModel)) customModel = models[0];
      message = models.length
        ? 'Found ' +
          models.length +
          ' model' +
          (models.length === 1 ? '' : 's') +
          '. You can also enter a model ID.'
        : 'The server did not list any models. Enter a model ID manually.';
    } catch (e) {
      if (id === customId) message = e.message;
    } finally {
      if (id === customId) {
        pending = false;
        refresh();
      }
    }
  }
  function forget() {
    customId++;
    base = status?.base || '';
    token = '';
    models = [];
    customModel = '';
    message = '';
    pending = false;
  }
  function changed() {
    customId++;
    models = [];
    message = '';
    pending = false;
    $('model-list').innerHTML = modelList();
    $('connect-note').textContent = 'Choose Find models or enter a model ID.';
    document.querySelector('[data-do=discover]').textContent = 'Find models';
  }
  document.addEventListener('input', (e) => {
    const { id, value } = e.target;
    if (id === 'api-base') {
      base = value;
      token = '';
      $('api-key').value = '';
      customModel = '';
      changed();
    } else if (id === 'api-key') {
      token = value.trim();
      changed();
    } else if (id === 'custom-model') customModel = value;
    else return;
    $('desk-create').disabled = !ready();
  });
  document.addEventListener('change', (e) => {
    const { id, value } = e.target;
    if (id === 'local-model') localModel = value;
    if (id === 'choose-model' && value) {
      customModel = value;
      $('custom-model').value = value;
      $('desk-create').disabled = !ready();
    }
  });
  let draft;
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-do]');
    if (!b) return;
    const { do: action, id } = b.dataset;
    switch (action) {
      case 'switch-writer':
        if (Object.hasOwn(kinds, id)) {
          selected = id;
          refresh();
        }
        break;
      case 'check-writers':
        if (!checking) await scan();
        break;
      case 'forget':
        forget();
        refresh();
        break;
      case 'discover':
        await discover();
        break;
      case 'new-draft':
        if (ready()) {
          writer(draft?.goal || '', draft);
          draft = undefined;
        }
        break;
      case 'bring':
        paste();
        break;
      case 'prompt': {
        const prompt =
          'Use https://raw.githubusercontent.com/harshmakhijaofficial-rgb/reverie-agent/main/skills/reverie/SKILL.md to ask me about my goal. Then give me a Reverie story as raw JSON with five strings named title, text, affirmation, question and step.';
        try {
          await navigator.clipboard.writeText(prompt);
          toast('Prompt copied. Paste it in your chat.');
        } catch {
          window.prompt('Copy this into your chat', prompt);
        }
        break;
      }
    }
  });
  const description = () =>
    name() +
    (selected === 'ollama' && localModel
      ? ' · ' + localModel
      : selected === 'custom' && customModel
        ? ' · ' + customModel
        : '');
  function writerChoice() {
    return `<div class="writer-choice"><div class="row"><strong>${esc(description())}</strong>${button('change-writer', 'Change writer', 'link')}</div><p class="help">${esc(ready() ? note() : 'Choose an available writer in the dashboard.')}</p></div>`;
  }
  async function generate(story, signal) {
    if (!ready()) throw Error('Choose an available writer in the dashboard.');
    if (selected === 'offline') return window.Reverie.compose(story);
    const extra =
      selected === 'custom'
        ? { base: base.trim(), model: customModel.trim(), key: token }
        : selected === 'ollama'
          ? { model: localModel }
          : {};
    return post('write', { story, provider: selected, ...extra }, signal);
  }
  return {
    view,
    mount,
    scan,
    description,
    writerChoice,
    generate,
    canUse: ready,
    hold: (fields) => {
      draft = fields;
    },
    reset() {
      forget();
      draft = undefined;
      selected = 'offline';
    },
  };
};
