(() => {
  'use strict';
  const E = window.Reverie;
  const files = {
    coast: 'media/coast.mp3',
    room: 'media/room.mp3',
    sea: 'media/sea.mp3',
    rain: 'media/rain.mp3',
    wind: 'media/wind.mp3',
    city: 'media/city.mp3',
    cafe: 'media/cafe.mp3',
  };
  const sounds = { off: 'Off', sea: 'Sea', rain: 'Rain', wind: 'Wind', city: 'City', cafe: 'Café' };
  const samples = [
    {
      id: 'coast',
      title: 'A morning by the sea',
      art: 'coast',
      audio: 'coast',
      sound: 'sea',
      seconds: 60,
      lines: [
        [0, 'Let your shoulders settle. Take a slow breath in.'],
        [7.1, 'And let it go.'],
        [11.1, 'You wake to a thin line of sunlight crossing the floor.'],
        [17.7, 'The balcony doors are open. Beyond them, you can see the sea.'],
        [24.4, 'Your coffee is still too hot, so you hold it in both hands.'],
        [30.9, 'You reach for your phone, and remember. This morning is yours.'],
        [38.3, 'You put it back down. A little boat moves across the bay.'],
        [44.9, 'You stay there long enough to watch it disappear.'],
        [51.2, 'What could you leave out of tomorrow, to make a little space for this?'],
      ],
      affirmation: 'I can choose how I spend the first few minutes of my day.',
      question: 'What would you like to leave out of tomorrow morning?',
      step: 'Choose a place to leave your phone while you have breakfast.',
    },
    {
      id: 'room',
      title: 'Your first full room',
      art: 'room',
      audio: 'room',
      sound: 'cafe',
      seconds: 60,
      lines: [
        [0, 'Take a breath. Picture a room just before the doors open.'],
        [6.2, 'You lay the last notebook on a chair, and test the microphone.'],
        [13.4, 'A year ago, this was a note on your phone.'],
        [18.3, 'Today, every seat has a name on it.'],
        [24.7, 'The first person through the door smiles at you. You know that face.'],
        [31.8, 'They were there for the very first session, when it was just the two of you.'],
        [39.2, 'For a moment you stand together, watching the room fill up.'],
        [45.5, 'Then you put your notes down.'],
        [50, 'You know how to begin.'],
        [53.7, 'You look at that familiar face, and say, “Welcome back.”'],
      ],
      affirmation: 'I can give the first person the same care as a full room.',
      question: 'Who would you love to welcome back?',
      step: 'Write one invitation to a person who might enjoy your next session.',
    },
  ].map((s) => ({ ...s, text: s.lines.map((row) => row[1]).join('\n\n') }));
  const paths = {
    dashboard: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    machine: 'M3 4h18v12H3zM8 20h8M12 16v4',
    terminal: 'M3 4h18v16H3zM7 9l3 3-3 3m6 0h4',
    rays: 'M12 2v20M2 12h20M5 5l14 14M5 19 19 5M8 3l8 18M3 16l18-8M3 8l18 8M8 21l8-18',
    network: 'M3 3h18v7H3zM3 14h18v7H3zM7 6.5h1m-1 11h1',
    home: 'M3 10 12 3 21 10v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
    stories: 'M3 5q4-2 9 1 5-3 9-1v14q-4-2-9 1-5-3-9-1V5m9 1v14',
    practice: 'M12 20c-6-4-5-11 0-17 5 6 6 13 0 17Zm0 0Q2 20 2 9l6 3m4 8q10 0 10-11l-6 3',
    journal: 'M16 4H5q-2 0-2 2v14h14q2 0 2-2v-7M8 15l1-4 10-9 3 3-10 9-4 1Z',
    heart: 'M12 21 4 13C-3 6 5 0 10 5l2 2 2-2c5-5 13 1 6 8Z',
    settings:
      'M4 7h6m4 0h6M4 17h2m4 0h10M14 7a2.3 2.3 0 1 1-4.6 0A2.3 2.3 0 1 1 14 7ZM10 17a2.3 2.3 0 1 1-4.6 0A2.3 2.3 0 1 1 10 17Z',
    arrow: 'M4 12h16m-7-7 7 7-7 7',
    back: 'M20 12H4m7 7-7-7 7-7',
    next: 'm10 6 6 6-6 6',
    spark: 'M10 4q1 9 8 9-7 1-8 9-1-8-8-9 7 0 8-9ZM19 2v6m-3-3h6',
    play: 'M7 4v16l12-8Z',
    pause: 'M6 4h4v16H6zM14 4h4v16h-4z',
    close: 'M6 6l12 12M6 18 18 6',
    plus: 'M12 4v16M4 12h16',
    work: 'M3 7h18v13H3ZM8 7V4h8v3M3 11q9 4 18 0M12 12v3',
    rest: 'M12 3v2M4 6l2 2m12 0 2-2M2 15h20M5 19h14M7 15a5 5 0 0 1 10 0',
    restart: 'M3 11a9 9 0 1 1 1.5 6M3 4v7h7',
    skip: 'M21 11a9 9 0 1 0-1.5 6M21 4v7h-7',
    sound: 'M3 9h4l5-5v16l-5-5H3Zm13-1q4 4 0 8m3-11q6 7 0 14',
    trash: 'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
  };
  const $ = (id) => document.getElementById(id);
  const esc = (t) =>
    String(t ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  const icon = (key, fill = false) =>
    `<svg aria-hidden="true" class="${fill ? 'fill' : ''}" viewBox="0 0 24 24"><path d="${paths[key]}"/></svg>`;
  const button = (action, label, cn = 'secondary', id = '') =>
    `<button type="button" class="${cn}" data-do="${action}" data-id="${esc(id)}">${label}</button>`;
  const ib = (action, label, symbol, id = '', fill = false, cn = '') =>
    `<button type="button" class="iconbtn ${cn}" data-do="${action}" data-id="${esc(id)}" aria-label="${esc(label)}" title="${esc(label)}">${icon(symbol, fill)}</button>`;
  const opts = (list, choice) =>
    Object.entries(list)
      .map(
        ([k, v]) =>
          `<option value="${esc(k)}" ${k === choice ? 'selected' : ''}>${esc(v)}</option>`,
      )
      .join('');
  const orbit =
    '<div class="orbit" aria-hidden="true"><span class="pearl"></span><i>✦</i><i>✦</i><i>✦</i><i>✦</i></div>';
  const key = 'reverie.local.v1';
  const fresh = () => ({
    name: '',
    stories: [],
    likes: [],
    notes: [],
    days: [],
    level: 22,
    voice: true,
  });
  let data = fresh(),
    storeOK = true;
  try {
    const value = JSON.parse(localStorage.getItem(key) || 'null');
    if (value) {
      if (['stories', 'likes', 'notes', 'days'].some((k) => !Array.isArray(value[k])))
        throw Error();
      data = { ...data, ...value };
    }
  } catch {
    storeOK = false;
    $('notice').hidden = false;
  }
  function save() {
    if (!storeOK) return;
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch {
      storeOK = false;
      $('notice').hidden = false;
    }
  }
  const uid = () =>
    crypto.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2);
  let page = 'home',
    filter = 'All',
    notesFilter = 'All',
    current,
    returnPage = 'home',
    toastTimer;
  const modal = $('modal');
  const main = $('main');
  const desk = window.reverieDesk?.({
    esc,
    icon,
    button,
    toast,
    writer,
    paste,
    render: () => draw(),
  });
  if (desk && location.pathname === '/dashboard') page = 'dashboard';
  const all = () => [...data.stories, ...samples];
  const liked = (id) => data.likes.includes(id);
  const cardDuration = (s) => s.seconds || E.segments(s.text).seconds;
  const clock = (t) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  const plural = (n) => (n === 1 ? 'day' : 'days');
  function toast(msg) {
    clearTimeout(toastTimer);
    $('toast').textContent = msg;
    $('toast').hidden = false;
    toastTimer = setTimeout(() => ($('toast').hidden = true), 3400);
  }
  function dialog(title, content) {
    modal.innerHTML = `<div class="row"><h2 id="dialog-title">${esc(title)}</h2>${ib('close', 'Close', 'close')}</div>${content}`;
    if (!modal.open) modal.showModal();
    modal.scrollTop = 0;
  }
  function form(id, html, submit) {
    return `<form class="stack" id="${id}">${html}<p class="error" role="alert"></p><button class="primary" type="submit">${submit}</button></form>`;
  }
  function tabs(list, chosen, action) {
    return `<div class="choice">${list.map((t) => `<button data-do="${action}" data-id="${esc(t)}" aria-pressed="${chosen === t}">${esc(t)}</button>`).join('')}</div>`;
  }
  function heart(s) {
    return ib(
      'like',
      (liked(s.id) ? 'Unsave ' : 'Save ') + s.title,
      'heart',
      s.id,
      liked(s.id),
      'heart' + (liked(s.id) ? ' active' : ''),
    );
  }
  function tile(s) {
    const time = clock(cardDuration(s));
    return `<article class="tile ${esc(s.art)}">${heart(s)}
   <button class="listen" data-do="listen" data-id="${esc(s.id)}"><span class="title">${esc(s.title)}</span>
   <span class="meta"><span class="playdot">${icon('play', true)}</span>${s.audio ? time : '~' + time} · ${s.audio ? 'Narrated' : 'My story'}</span></button></article>`;
  }
  const cards = (arr) => `<div class="grid">${arr.map(tile).join('')}</div>`;
  const suggestions = [
    ['work', 'Career', 'I want to build a business I am proud of.'],
    ['heart', 'Love', 'I want to feel at home with someone I love.'],
    ['rest', 'Inner peace', 'I want to wake up feeling calm.'],
  ];
  function home() {
    return `<div class="hero">${orbit}
   <h1>${data.name ? esc(data.name) + ', what' : 'What'} do you want to <em>manifest?</em></h1>
   <form class="dream" id="dream">
   <input id="goal" name="goal" maxlength="300" autocomplete="off" aria-label="Your goal" placeholder="Describe your dream…">
   <button type="submit" class="circle" aria-label="Create a story">${icon('arrow')}</button></form>
   <div class="chips">${suggestions.map(([k, t], i) => button('suggest', icon(k) + t, '', i)).join('')}</div>
   </div>
   <section class="collection"><div class="row"><h2>For you</h2>${button('stories', 'All stories ' + icon('next'), 'link')}</div>
   ${cards(data.stories.length ? [data.stories[0], samples[0]] : samples)}</section>`;
  }
  function library() {
    const arr = all().filter(
      (s) =>
        filter === 'All' ||
        (filter === 'Saved' ? liked(s.id) : filter === 'My stories' ? !s.audio : s.audio),
    );
    return `<section class="page"><div class="row"><h1>Stories</h1><div class="right">${button('paste', icon('journal') + 'Write or paste')}${button('create', icon('plus') + 'New story', 'primary')}</div></div>
   ${tabs(['All', 'My stories', 'Narrated', 'Saved'], filter, 'filter')}
   ${arr.length ? cards(arr) : `<div class="empty"><h3>${filter === 'Saved' ? 'Your saved stories will appear here.' : 'Make a story your own.'}</h3>${button(filter === 'Saved' ? 'stories' : 'create', filter === 'Saved' ? 'Browse stories' : 'Create a story', 'primary')}</div>`}
   </section>`;
  }
  function draw(top = false) {
    $('nav').innerHTML = Object.entries({
      home: 'Home',
      stories: 'Stories',
      practice: 'Practice',
      journal: 'Journal',
      ...(desk ? { dashboard: 'Dashboard' } : {}),
    })
      .map(
        ([id, t]) =>
          `<button data-do="${id}" ${id === (page === 'player' ? 'stories' : page) ? 'aria-current="page"' : ''}>${icon(id)}${t}</button>`,
      )
      .join('');
    $('actions').innerHTML =
      ib('saved', 'Saved stories', 'heart', '', page === 'stories' && filter === 'Saved') +
      ib('settings', 'Settings', 'settings');
    main.innerHTML = { home, stories: library, practice, journal, player, dashboard: desk?.view }[
      page
    ]();
    if (page === 'dashboard') desk.mount();
    if (top) {
      main.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }
  function go(view) {
    if (modal.open) modal.close();
    stop();
    page = view;
    draw(true);
  }

  function writer(prefill = '', draft) {
    dialog(
      'Create your story',
      form(
        'write',
        `<label>What do you want to manifest?<textarea name="goal" rows="3" placeholder="My dream is…" autofocus maxlength="300" required>${esc(prefill)}</textarea></label>
  <div class="pair"><label>Story style<select name="style">${opts({ scene: 'Guided scene', letter: 'Future letter' })}</select></label>
  <label>Theme<select name="theme">${opts({ auto: 'Choose for me', ...Object.fromEntries(Object.entries(E.themes).map(([key, v]) => [key, v.label])) })}</select></label></div>
  <details><summary>Add a personal detail</summary><div class="stack">
   <label>First name<input name="name" maxlength="40" value="${esc(data.name)}" placeholder="Optional"></label>
   <label>Where are you?<input name="place" maxlength="90" placeholder="On my balcony"></label>
   <label>Who’s with you?<input name="person" maxlength="80" placeholder="My best friend"></label>
   <label>What do you notice?<input name="detail" maxlength="160" placeholder="The smell of the first rain"></label>
   <label>Version<select name="variant">${opts({ 0: 'First scene', 1: 'Another angle' })}</select></label>
   </div></details>
   ${desk ? desk.writerChoice() : '<p class="help">Uses built-in story templates. To bring a story from your AI agent, choose Write or paste in Stories.</p>'}`,
        icon('spark') + 'Create story',
      ),
    );
    if (draft) {
      for (const [key, value] of Object.entries(draft)) {
        const field = $('write').elements.namedItem(key);
        if (field) field.value = value;
      }
    }
    if (desk && !desk.canUse()) $('write').querySelector('[type=submit]').disabled = true;
  }
  function addStory(value, theme = 'open', id) {
    const story = {
      ...E.validateStory(value),
      id: id || uid(),
      art: E.themes[theme].art,
      sound: E.themes[theme].sound,
    };
    if (id) {
      const index = data.stories.findIndex((item) => item.id === id);
      if (index === -1) throw Error('This story is no longer available.');
      data.stories[index] = {
        ...story,
        art: data.stories[index].art,
        sound: data.stories[index].sound,
      };
    } else {
      data.stories.unshift(story);
    }
    save();
    openStory(story.id, false);
  }
  function paste() {
    dialog(
      'Write or paste',
      form(
        'import',
        `<p class="help">Paste your agent’s five-field JSON response or write a story in plain text.</p>
   <label>Story or JSON<textarea name="content" rows="8" required maxlength="16000" placeholder="Paste here…" autofocus></textarea></label>
   <details><summary>Prompt for your agent</summary><p class="help">Write a 120-word guided scene about my goal. Return raw JSON with five string fields named title, text, affirmation, question and step. Keep the title under 90 characters and the last three fields under 260 each.</p></details>`,
        'Review story',
      ),
    );
  }
  function edit(value, id = '') {
    dialog(
      id ? 'Edit story' : 'Review story',
      form(
        'review',
        `<input type="hidden" name="id" value="${esc(id)}">${Object.entries({
          title: 'Title',
          text: 'Story',
          affirmation: 'Affirmation',
          question: 'Journal question',
          step: 'Next step',
        })
          .map(
            ([field, label]) =>
              `<label>${label}<textarea name="${field}" maxlength="${E.outputFields[field]}" rows="${field === 'text' ? 6 : field === 'title' ? 1 : 2}" required>${esc(value[field])}</textarea></label>`,
          )
          .join('')}`,
        'Save story',
      ),
    );
  }
  function settings() {
    dialog(
      'Settings',
      form(
        'prefs',
        `<label>First name<input name="name" value="${esc(data.name)}" maxlength="40" placeholder="Optional"></label>
   <label>My stories<select name="voice">${opts({ local: 'Use a local voice when available', text: 'Timed text only' }, data.voice ? 'local' : 'text')}</select></label>
   <label>Background volume<input type="range" name="level" value="${data.level}" min="0" max="100"></label>
   <p class="help">${storeOK ? 'Stories, notes and check-ins stay in this browser profile. Anyone using it can read them. Clearing browser data can erase them.' : 'Local storage is unavailable. Download a copy before you close this page.'}</p>
   <p class="help">Built-in stories have recorded narration. Your stories use an installed voice when the browser offers one. Timed text works without a voice.</p>`,
        'Save preferences',
      ) +
        `<div class="row section">${button('backup', 'Download my data', 'link')}${button('reset', 'Clear local data', 'link')}</div>`,
    );
  }
  function download(filename, value) {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(value, null, 2)], { type: 'application/json' }),
    );
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }
  function practice() {
    const n = data.days.length,
      checked = E.checkIn(data.days).length === n;
    const daily = E.practiceDay(Math.min(21, n + (checked ? 0 : 1)));
    const label =
      n === 21 ? 'Practice complete' : checked ? 'Checked in today' : `Day ${daily.day} of 21`;
    return `<section class="page narrow"><h1>Daily <em>practice</em></h1>
   <article class="surface stack"><span class="eyebrow">${label}</span><p class="quote">${esc(daily.affirmation)}</p><p>${esc(daily.question)}</p>
   <div class="row">${button('reflect', icon('journal') + 'Reflect', 'secondary', 'practice')}${checked ? '' : button('check', 'Check in today', 'primary')}</div></article>
   <section class="surface"><div class="row"><h3>My progress</h3><span class="help">${n} / 21 ${plural(n)}</span></div>
   <div class="track">${Array.from({ length: 21 }, (_, i) => `<span class="${i < n ? 'done' : i === n ? 'next' : ''}" title="${esc(data.days[i] || 'Day ' + (i + 1))}">${i + 1}</span>`).join('')}</div>
   <p class="help">${n === 21 ? 'You’ve completed 21 days. Your journal stays with you when you start again.' : 'One check-in per local day. Missed days won’t reset your progress.'}</p>${n === 21 ? button('again', 'Start another 21 days', 'link') : ''}</section></section>`;
  }
  function journal() {
    const list = data.notes.filter(
      (s) => notesFilter === 'All' || (notesFilter === 'My wins') === s.win,
    );
    return `<section class="page narrow"><div class="row"><h1>Journal</h1>${button('note', icon('plus') + 'New entry', 'primary')}</div>
   ${tabs(['All', 'Reflections', 'My wins'], notesFilter, 'notes')}
   ${
     list.length
       ? list
           .map(
             (
               s,
             ) => `<article class="surface stack"><div class="row"><span class="eyebrow">${s.win ? 'A win' : 'Reflection'} · ${esc(new Date(s.created).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }))}</span><div class="right">${ib('edit-note', 'Edit entry', 'journal', s.id)}${ib('drop-note', 'Delete entry', 'trash', s.id)}</div></div>
   ${s.prompt ? `<h3>${esc(s.prompt)}</h3>` : ''}<p class="note" dir="auto">${esc(s.text)}</p></article>`,
           )
           .join('')
       : `<div class="empty"><h3>${notesFilter === 'My wins' ? 'What went well today?' : 'What do you want to remember?'}</h3>${button('note', 'Write an entry', 'secondary')}</div>`
   }</section>`;
  }
  function note(prompt = '', s = {}) {
    dialog(
      s.id ? 'Edit entry' : 'New entry',
      form(
        'entry',
        `<input type="hidden" name="id" value="${esc(s.id)}"><label>Save as<select name="type">${opts({ reflection: 'Reflection', win: 'My win' }, (s.win ?? notesFilter === 'My wins') ? 'win' : 'reflection')}</select></label>
   <label>${esc(s.prompt || prompt || 'What do you want to remember?')}<textarea rows="6" autofocus name="text" required maxlength="4000" dir="auto">${esc(s.text)}</textarea></label>
   <input name="prompt" type="hidden" value="${esc(s.prompt || prompt)}">`,
        'Save entry',
      ),
    );
  }
  function confirmAction(title, description, action, id = '') {
    dialog(
      title,
      `<div class="stack"><p>${esc(description)}</p><div class="right">${button('close', 'Cancel')}${button(action, 'Confirm', 'primary', id)}</div></div>`,
    );
  }

  // Recorded stories follow the media clock. Custom stories use one utterance
  // per line, with a timed reader if this browser has no on-device speech.
  const voiceTrack = new Audio(),
    bed = new Audio(),
    synth = window.speechSynthesis;
  bed.loop = true;
  const localVoice = () =>
    synth?.getVoices().find((v) => v.localService && /^en(-|_|$)/i.test(v.lang));
  localVoice();
  let position = 0,
    playing = false,
    mode = 'text',
    sound = 'off',
    ticker,
    offset = 0,
    voiceToken = 0,
    lastLine = -1;
  function openStory(id, play) {
    const s = all().find((s) => s.id === id);
    if (!s) return;
    if (page !== 'player') returnPage = page;
    stop();
    current = s.audio ? s : { ...s, ...E.segments(s.text) };
    if (s.audio) voiceTrack.src = files[s.audio];
    mode = s.audio ? 'recorded' : data.voice && localVoice() ? 'voice' : 'text';
    sound = s.sound;
    position = 0;
    lastLine = -1;
    bed.volume = data.level / 100;
    if (sound !== 'off') bed.src = files[sound];
    if (modal.open) modal.close();
    page = 'player';
    draw(true);
    update();
    if (play) start();
  }
  function player() {
    return `<section class="page narrow">
    <div class="row">${button('back', icon('back') + 'Back', 'link')}<div class="right">${current.audio ? '' : ib('edit', 'Edit story', 'journal') + ib('drop-story', 'Delete story', 'trash')}${heart(current)}</div></div>
    <h2 dir="auto">${esc(current.title)}</h2>
    <div class="stage ${esc(current.art)}"><p class="quote" id="caption" dir="auto"></p></div>
    <div class="playhead"><span id="elapsed">0:00</span><input type="range" min="0" max="${current.seconds}" step=".1" value="0" aria-label="Seek in story" id="seek"><span>${clock(current.seconds)}</span></div>
    <div class="toolrow">${ib('rewind', 'Back 10 seconds', 'restart')}<button class="circle" id="play" aria-label="Play" data-do="toggle">${icon('play', true)}</button>${ib('skip', 'Forward 10 seconds', 'skip')}</div>
    <p class="help" style="text-align:center;margin-top:10px" id="mode"></p>
    <div class="surface stack"><div class="row"><strong>Background</strong><div class="mixer">${icon('sound')}<input type="range" id="level" value="${data.level}" min="0" max="100" aria-label="Background volume"></div></div>
    <div id="sounds">${tabs(Object.values(sounds), sounds[sound], 'sound')}</div></div>
    <details class="surface"><summary>Full story</summary><div class="story" dir="auto">${esc(current.text)}</div></details>
    <div class="surface stack"><span class="eyebrow">Affirmation</span><p class="quote">${esc(current.affirmation)}</p><span class="eyebrow">Try this today</span><p>${esc(current.step)}</p>
     <h3>${esc(current.question)}</h3><div class="row">${button('reflect', icon('journal') + 'Reflect', 'primary', 'story')}${button('export', 'Download story', 'link')}</div></div>
    </section>`;
  }
  function update() {
    if (page !== 'player') return;
    const idx = Math.max(
      0,
      current.lines.findLastIndex(([at]) => at <= position),
    );
    if (idx !== lastLine) {
      $('caption').textContent = current.lines[idx][1];
      lastLine = idx;
    }
    $('elapsed').textContent = clock(position);
    $('seek').value = position;
    const label = playing ? 'Pause' : position >= current.seconds ? 'Replay' : 'Play';
    if ($('play').getAttribute('aria-label') !== label) {
      $('play').innerHTML = icon(playing ? 'pause' : 'play', true);
      $('play').setAttribute('aria-label', label);
    }
    const description = {
      recorded: 'Recorded narration',
      voice: 'Local device voice · approximate time',
      text: 'Timed text · no narration',
    }[mode];
    if ($('mode').textContent !== description) $('mode').textContent = description;
  }
  function stop() {
    playing = false;
    voiceToken++;
    clearInterval(ticker);
    bed.pause();
    voiceTrack.pause();
    if (mode === 'voice') synth?.cancel();
  }
  function pause() {
    stop();
    update();
  }
  function finish() {
    position = current.seconds;
    pause();
  }
  function bedPlay() {
    if (sound !== 'off' && playing)
      void bed.play().catch((err) => {
        if (err.name !== 'AbortError') toast('Background sound unavailable.');
      });
  }
  function silent() {
    voiceToken++;
    mode = 'text';
    offset = performance.now() - position * 1000;
    update();
    toast('Audio unavailable. Continuing with timed text.');
  }
  function say(index) {
    if (!playing || mode !== 'voice') return;
    const local = localVoice();
    if (!local || !window.SpeechSynthesisUtterance) return silent();
    const token = ++voiceToken;
    const utterance = new SpeechSynthesisUtterance(current.lines[index][1]);
    utterance.voice = local;
    utterance.lang = local.lang;
    utterance.rate = 0.93;
    position = current.lines[index][0];
    offset = performance.now() - position * 1000;
    update();
    utterance.onend = () => {
      if (token !== voiceToken) return;
      if (index + 1 < current.lines.length) say(index + 1);
      else finish();
    };
    utterance.onerror = () => {
      if (token === voiceToken) silent();
    };
    try {
      synth.speak(utterance);
    } catch {
      silent();
    }
  }
  function start() {
    if (playing) return;
    if (position >= current.seconds) position = 0;
    if (!current.audio && data.voice && localVoice()) mode = 'voice';
    playing = true;
    offset = performance.now() - position * 1000;
    update();
    bedPlay();
    if (mode === 'recorded') {
      voiceTrack.currentTime = position;
      const token = voiceToken;
      void voiceTrack.play().catch(() => {
        if (token === voiceToken && playing) silent();
      });
    } else if (mode === 'voice') say(lastLine);
    ticker = setInterval(() => {
      if (!playing) return;
      const time = (performance.now() - offset) / 1000;
      if (mode === 'recorded') position = Math.min(current.seconds, voiceTrack.currentTime);
      else if (mode === 'voice')
        position = Math.min(time, (current.lines[lastLine + 1]?.[0] ?? current.seconds) - 0.03);
      else position = Math.min(time, current.seconds);
      if (position >= current.seconds) finish();
      else update();
    }, 100);
  }
  voiceTrack.addEventListener('ended', () => {
    if (playing && mode === 'recorded') finish();
  });
  function seek(point) {
    const resume = playing;
    pause();
    position = Math.min(Math.max(0, point), current.seconds);
    update();
    if (resume && position < current.seconds) start();
  }
  function setSound(label) {
    const choice = Object.keys(sounds).find((k) => sounds[k] === label);
    if (!choice || sound === choice) return;
    bed.pause();
    sound = choice;
    if (sound !== 'off') {
      bed.src = files[sound];
      bedPlay();
    }
    $('sounds').innerHTML = tabs(Object.values(sounds), sounds[sound], 'sound');
  }

  document.addEventListener('click', (event) => {
    const b = event.target.closest('button[data-do]');
    if (!b) return;
    const { do: action, id } = b.dataset;
    switch (action) {
      case 'change-writer':
        if (desk) {
          desk.hold(Object.fromEntries(new FormData($('write'))));
          go('dashboard');
        }
        break;
      case 'dashboard':
        if (desk) go('dashboard');
        break;
      case 'home':
      case 'journal':
      case 'practice':
      case 'stories':
        filter = 'All';
        notesFilter = 'All';
        go(action);
        break;
      case 'saved':
        filter = 'Saved';
        go('stories');
        break;
      case 'back':
        go(returnPage);
        break;
      case 'close':
        modal.close();
        break;
      case 'settings':
        if (playing) pause();
        settings();
        break;
      case 'backup':
        download('reverie-backup.json', data);
        break;
      case 'reset':
        confirmAction(
          'Clear local data?',
          'This deletes your stories, settings, notes and check-ins in this browser.',
          'clear',
        );
        break;
      case 'clear':
        try {
          localStorage.removeItem(key);
          storeOK = true;
          $('notice').hidden = true;
        } catch {}
        desk?.reset();
        data = fresh();
        go('home');
        toast('Session cleared.');
        break;
      case 'filter':
        filter = id;
        draw();
        break;
      case 'notes':
        notesFilter = id;
        draw();
        break;
      case 'suggest':
        writer(suggestions[Number(id)][2]);
        break;
      case 'create':
        writer();
        break;
      case 'paste':
        paste();
        break;
      case 'listen':
        openStory(id, true);
        break;
      case 'toggle':
        if (playing) pause();
        else start();
        break;
      case 'skip':
        seek(position + 10);
        break;
      case 'rewind':
        seek(position - 10);
        break;
      case 'sound':
        setSound(id);
        break;
      case 'like': {
        const s = all().find((item) => item.id === id);
        data.likes = liked(id) ? data.likes.filter((t) => t !== id) : [...data.likes, id];
        save();
        if (page === 'stories' && filter === 'Saved') draw();
        else b.outerHTML = heart(s);
        toast(liked(id) ? 'Saved to your favourites.' : 'Removed from favourites.');
        break;
      }
      case 'edit':
        pause();
        edit(current, current.id);
        break;
      case 'drop-story':
        pause();
        confirmAction(
          'Delete this story?',
          'Your journal entries will stay in place.',
          'remove-story',
          current.id,
        );
        break;
      case 'remove-story':
        data.stories = data.stories.filter((s) => s.id !== id);
        data.likes = data.likes.filter((k) => k !== id);
        save();
        go('stories');
        break;
      case 'export':
        download('reverie-story.json', E.validateStory(current));
        break;
      case 'check':
        data.days = E.checkIn(data.days);
        save();
        draw();
        toast('Checked in for today.');
        break;
      case 'again':
        confirmAction(
          'Begin again?',
          'This clears your 21 check-ins. Your journal will stay in place.',
          'reset-days',
        );
        break;
      case 'reset-days':
        data.days = [];
        save();
        go('practice');
        break;
      case 'reflect':
        if (id === 'story') {
          pause();
          note(current.question);
        } else {
          const n = E.checkIn(data.days).length;
          note(E.practiceDay(n).question);
        }
        break;
      case 'note':
        note();
        break;
      case 'edit-note':
        note(
          '',
          data.notes.find((s) => s.id === id),
        );
        break;
      case 'drop-note':
        confirmAction(
          'Delete entry?',
          'The entry will be removed from this browser.',
          'remove-note',
          id,
        );
        break;
      case 'remove-note':
        data.notes = data.notes.filter((s) => s.id !== id);
        save();
        modal.close();
        draw();
        break;
    }
  });
  document.addEventListener('input', (e) => {
    if (e.target.id === 'level') {
      data.level = Number(e.target.value);
      bed.volume = data.level / 100;
      save();
    }
  });
  document.addEventListener('change', (e) => {
    if (e.target.id === 'seek') seek(Number(e.target.value));
  });
  let writing;
  modal.addEventListener('close', () => {
    if (!modal.open) {
      writing?.abort();
      writing = undefined;
      modal.replaceChildren();
    }
  });
  document.addEventListener('submit', async (event) => {
    event.preventDefault();
    const f = event.target;
    const v = Object.fromEntries(new FormData(f));
    try {
      switch (f.getAttribute('id')) {
        case 'dream':
          writer(v.goal.trim());
          break;
        case 'write': {
          const d = E.normalise({ ...v, variant: Number(v.variant) });
          if (!desk) {
            addStory(E.compose(d), d.theme);
            break;
          }
          const btn = f.querySelector('button[type=submit]');
          if (btn.disabled) break;
          const original = btn.innerHTML;
          btn.disabled = true;
          btn.textContent = 'Writing…';
          const action = f.querySelector('[data-do=change-writer]');
          if (action) action.disabled = true;
          const task = new AbortController();
          writing = task;
          try {
            const story = await desk.generate(d, task.signal);
            if (f.isConnected && modal.open && !task.signal.aborted) addStory(story, d.theme);
          } finally {
            if (writing === task) writing = undefined;
            btn.disabled = false;
            btn.innerHTML = original;
            if (action) action.disabled = false;
          }
          break;
        }
        case 'import': {
          const raw = v.content
            .trim()
            .replace(/^```(?:json)?\s*/i, '')
            .replace(/\s*```$/, '')
            .trim();
          if (!raw) throw Error('Please enter a story.');
          if (raw[0] === '{') {
            let value;
            try {
              value = JSON.parse(raw);
            } catch {
              throw Error(
                'Check your JSON. Include the opening and closing braces, with no extra commentary.',
              );
            }
            edit(E.validateStory(value));
          } else {
            if (raw.length > 6000) throw Error('Keep the story below 6,001 characters.');
            edit({ ...E.compose({ goal: 'A day in my future' }), title: 'My story', text: raw });
          }
          break;
        }
        case 'review':
          addStory(v, 'open', v.id);
          break;
        case 'prefs': {
          data.name = v.name.trim();
          data.voice = v.voice === 'local';
          data.level = Number(v.level);
          bed.volume = data.level / 100;
          save();
          modal.close();
          if (page === 'player') {
            if (!current.audio) mode = data.voice && localVoice() ? 'voice' : 'text';
            $('level').value = data.level;
            update();
          } else draw();
          break;
        }
        case 'entry': {
          const text = v.text.trim();
          if (!text) throw Error('Write a few words before saving.');
          const fields = { text, prompt: v.prompt, win: v.type === 'win' };
          if (v.id)
            Object.assign(
              data.notes.find((s) => s.id === v.id),
              fields,
            );
          else data.notes.unshift({ ...fields, id: uid(), created: Date.now() });
          save();
          modal.close();
          if (page === 'journal') {
            notesFilter = 'All';
            draw();
          }
          toast('Entry added to your journal.');
          break;
        }
      }
    } catch (err) {
      if (err.name !== 'AbortError') f.querySelector('.error').textContent = err.message;
    }
  });
  window.addEventListener('pagehide', () => {
    if (playing) pause();
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && page === 'practice' && !modal.open) draw();
  });
  draw();
  desk?.scan();
})();
