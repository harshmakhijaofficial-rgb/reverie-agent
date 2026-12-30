/* Shared by the browser, MCP server and command line. No storage or network. */
(function (host) {
  'use strict';
  const topics = {
    teaching: [
      'Teaching',
      /teach|school|student|classroom|academy|training|tutor|education|course|workshop/i,
      'The message after class',
      'The last chairs scrape back. You are rubbing a diagram off the board when your phone lights up.',
      'A former student has sent you a picture of their first day at work. Below it are six words. “I used what you taught me.” You sit down to read them again.',
      'From the doorway, you watch a student explain your lesson to a friend. The example is their own. It is so good that you write it down.',
      'I can help someone see a familiar problem differently.',
      'Who could use a lesson you already know how to teach?',
      'Write the first question for a ten-minute lesson.',
      'room',
      'cafe',
    ],
    work: [
      'Work & business',
      /client|career|business|job|compan|startup|brand|sell|studio|founder|promot|sales|launch|office|project|team|app\b|interview/i,
      'The invitation',
      'The meeting is almost over. A pencil rolls across the table. You catch it just before it falls.',
      '“When can we do this again?” someone asks. You look up to check you heard right. A calendar is already open on the table. You turn it round and circle a date.',
      'You fold the last sheet of notes. At the door, a person you met today is describing your work to someone else. They have found exactly the words you were looking for.',
      'My work gets clearer every time I share it.',
      'What could you show one person this week?',
      'Write a two-sentence invitation for one potential collaborator.',
      'room',
      'city',
    ],
    money: [
      'Money',
      /rupee|money|rich|salary|£|[$€₹]|million|wealth|financ|\bearn|debt|invest|income|savings/i,
      'Room to choose',
      'Your favourite mug is warming your hands. You set it down by a notebook, leaving a small wet ring.',
      'An envelope lies on the table. You open it while the kettle boils and make a note of the amount. You have planned for this. You can still keep the weekend you circled on your calendar.',
      'The little line in the notebook reaches a mark you drew last winter. The washing machine is still turning and the toast is almost ready. You put the date next to that mark.',
      'I can look at the numbers and make one clear choice.',
      'What would a little more breathing room make possible?',
      'Set aside ten minutes to list one upcoming expense.',
      'room',
      'rain',
    ],
    home: [
      'Home',
      /apartment|home|house|\bflat\b|villa|mansion|moving/i,
      'Keys in your hand',
      'The key catches for a moment. Then the door swings open into a room full of light.',
      'You set the keys in a little blue dish. You have always wanted a place for that dish. On your way to the kitchen, a floorboard creaks. Soon you will know exactly which one it is.',
      'There is a strip of sunlight on the floor just wide enough for a chair. You pull one over and sit down. A few boxes are still taped shut. They can wait.',
      'I can make a corner of my life feel like home today.',
      'Which detail would you bring into the space you live in now?',
      'Choose one small surface and arrange it the way you want.',
      'dawn',
      'rain',
    ],
    connection: [
      'Connection',
      /marry|wedding|love|friend|family|partner|date|connect|soulmate|relationship/i,
      'An easy Sunday',
      'Two cups sit side by side on a wooden table. One has a tiny chip on the rim.',
      'You begin a story, stop in the middle and laugh because you both remember the ending. The quiet that follows feels easy. You take a breath and say something you have been wanting to share.',
      'There is a paper map between you. You take turns circling places for a day you both have free. Then someone asks a good question and the map is forgotten.',
      'I can ask for what I need and listen to the answer.',
      'What would you like someone to know?',
      'Draft one honest sentence in your own words.',
      'dawn',
      'cafe',
    ],
    travel: [
      'Travel',
      /trip|travel|visit|holiday|explore|adventure|abroad|vacation|flight|journey/i,
      'Somewhere new',
      'The train slows. Through the window you can just make out the first boats in the bay.',
      'You step down onto the platform. There are the blue shutters from the photograph. You put your phone back in your pocket. There is time to take the long route.',
      'The baker waves as you walk past. She remembers your order from yesterday. For a moment, a place you once circled on a map feels like home.',
      'I can make a plan for a place I have only imagined.',
      'Which detail of this trip would you enjoy planning first?',
      'Pick a neighbourhood and mark one place to visit.',
      'coast',
      'sea',
    ],
    wellbeing: [
      'Rest & wellbeing',
      /wellbeing|health|exercis|gym|sleep|\brun|\bfit|peace|calm|\brest\b|body|strong|healing|weight/i,
      'Time to breathe',
      'You lace your shoes slowly. Outside, the air is cool enough to wake you up.',
      'A tree on the path has started to flower. Yesterday you hurried past. Today you stop and count the petals of a single blossom, then carry on at a pace that feels right.',
      'You sit outside with a glass of water. The first patch of sun moves across your sleeve. You finish the whole glass before thinking about your messages.',
      'I can make space for a small kindness to myself.',
      'What kind of rest would help you today?',
      'Make space for a quiet five-minute break.',
      'coast',
      'wind',
    ],
    growth: [
      'Growth',
      /confiden|brave|fear|grow|courage|bold|speak|learn|study|exam|graduate|skill|stage/i,
      'One brave moment',
      'The room goes quiet. Your chance to speak comes sooner than you expected.',
      'You feel both feet on the floor. The first sentence comes slowly. Someone nods. The next sentence is easier. Afterwards a voice says, “I was hoping somebody would say that.”',
      'The notes in your hand are folded into a small square. You put them in your pocket and answer the first question in your own words.',
      'I can begin while I am still finding the words.',
      'Where could you try a small version of this?',
      'Practise your opening line once aloud.',
      'dawn',
      'wind',
    ],
    open: [
      'Your own vision',
      /(?:)/,
      'A day in my future',
      'Imagine an ordinary afternoon after this change. Look down at your hands. What are you doing differently?',
      'Someone asks how your day has been. You start to say “ordinary” and then you smile. What feels ordinary today was once the thing you hoped for.',
      'You reach for your phone to tell someone. For a few seconds you hold the news to yourself, taking in the colour of the light and the sounds around you.',
      'I can make one choice today that supports this goal.',
      'What is the smallest sign of progress you would notice?',
      'Write a first step that fits into ten minutes.',
      'dawn',
      'rain',
    ],
  };

  const practice = [
    ['I can give my best idea ten minutes today.', 'Which idea keeps returning?'],
    ['My first attempt can look like a first attempt.', 'What would be worth doing imperfectly?'],
    ['I can enjoy today while I plan for tomorrow.', 'Which small moment would you like to keep?'],
    ['I can choose how I speak to myself.', 'What would you tell a friend in the same position?'],
    ['I have time to listen before I answer.', 'What question would you like to ask?'],
    ['I can keep one small promise to myself.', 'Which promise fits into today?'],
    ['I can finish one thing and let the rest wait.', 'What can wait until tomorrow?'],
    ['I can ask for help with something I care about.', 'Who might see this differently?'],
    ['I can notice progress I once wished for.', 'What is easier than it was last month?'],
    ['I can try again with what I have learned.', 'What would you change on a second attempt?'],
    ['There is room for rest in a life I am proud of.', 'What would a restful evening look like?'],
    ['I notice the people who show up for me.', 'Who made this week easier?'],
    ['I can share work while it is still taking shape.', 'Whose feedback would help you?'],
    ['I can say what I mean with warmth.', 'Which conversation deserves a little time?'],
    ['What I practise can become familiar.', 'What took less effort than you expected?'],
    ['I can be curious about what happens next.', 'What is one thing you would like to find out?'],
    ['I have something to teach and more to learn.', 'What did another person teach you recently?'],
    [
      'I can take a compliment without explaining it away.',
      'What did someone appreciate about you?',
    ],
    ['I can feel nervous and still ask the question.', 'Which question have you held back?'],
    ['I get to decide what enough looks like today.', 'How will you know when to stop?'],
    ['I remember how far I have come.', 'Which change would you like to carry forward?'],
  ];

  const limits = { goal: 300, name: 40, place: 90, person: 80, detail: 160 };
  const schema = {
    type: 'object',
    required: ['goal'],
    additionalProperties: false,
    properties: {
      ...Object.fromEntries(
        Object.entries(limits).map(([key, maxLength]) => [
          key,
          { type: 'string', maxLength, ...(key === 'goal' ? { minLength: 1 } : {}) },
        ]),
      ),
      style: { type: 'string', enum: ['scene', 'letter'] },
      theme: { type: 'string', enum: ['auto', ...Object.keys(topics)] },
      variant: { type: 'integer', minimum: 0, maximum: 1 },
    },
  };
  const outputFields = { title: 90, text: 6000, affirmation: 260, question: 260, step: 260 };
  const object = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
  function string(x, k, n, required = false) {
    if (typeof x !== 'string' || x.length > n || (required && !x.trim()))
      throw new Error('Check ' + k + ' (maximum ' + n + ' characters).');
    return x.trim();
  }
  function normalise(input) {
    if (!object(input) || Object.keys(input).some((k) => !Object.hasOwn(schema.properties, k)))
      throw new Error('Expected a story request with a goal and optional details.');
    const clean = {};
    for (const [k, max] of Object.entries(limits))
      clean[k] = string(input[k] === undefined ? '' : input[k], k, max, k === 'goal').replace(
        /\s+/g,
        ' ',
      );
    const { style = 'scene', theme = 'auto', variant = 0 } = input;
    if (
      !schema.properties.style.enum.includes(style) ||
      !schema.properties.theme.enum.includes(theme) ||
      ![0, 1].includes(variant)
    )
      throw new Error('Unknown story style, theme or variant.');
    clean.theme =
      theme === 'auto' ? Object.keys(topics).find((k) => topics[k][1].test(clean.goal)) : theme;
    return { ...clean, style, variant };
  }
  function validateStory(value) {
    if (!object(value)) throw new Error('Enter a story object.');
    return Object.fromEntries(
      Object.entries(outputFields).map(([k, n]) => [k, string(value[k], k, n, true)]),
    );
  }
  function compose(input) {
    const d = normalise(input);
    const [, , title, setting, first, second, affirmation, question, step] = topics[d.theme];
    const who = d.name ? d.name + ', take' : 'Take';
    const letter = d.style === 'letter';
    const lines = [
      letter
        ? 'Dear ' + (d.name || 'me') + ','
        : who + ' a slow breath. Imagine a day when the change you want has happened.',
      letter
        ? 'I found the page where we wrote these words.'
        : 'An old notebook falls open at a page you recognise.',
      '“' + d.goal + '”',
      letter
        ? 'I wish you could spend ten minutes here. Picture it with me.'
        : 'Let the page fall closed. Look around you.',
      d.place
        ? 'There you are, ' +
          (/^(in |at |on |by |near )/i.test(d.place) ? '' : 'in ') +
          d.place.replace(/[.!]+$/, '') +
          '.'
        : '',
      setting,
      d.variant ? second : first,
      d.person
        ? 'You turn to ' +
          d.person.replace(/[.!]+$/, '') +
          '. You have been waiting to share this part.'
        : '',
      d.detail ? 'One detail stays with you. “' + d.detail + '”' : '',
      letter
        ? 'I hope you give yourself a moment to enjoy this. I remember how much that first step asked of you.'
        : 'Stay there for another breath. Pick one detail to carry into today.',
      question,
      letter ? 'With love, your future self.' : '',
    ];
    return {
      title: letter ? 'A letter from my future' : d.variant ? 'The day it changed' : title,
      text: lines.filter(Boolean).join('\n\n'),
      affirmation,
      question,
      step,
    };
  }
  function practiceDay(day) {
    if (!Number.isInteger(day) || day < 1 || day > 21)
      throw new Error('Choose a day from 1 to 21.');
    const [affirmation, question] = practice[day - 1];
    return { day, affirmation, question };
  }
  function checkIn(days, date = new Date()) {
    const key = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, '0'),
      String(date.getDate()).padStart(2, '0'),
    ].join('-');
    return days.includes(key) || days.length >= 21 ? days : [...days, key];
  }
  function segments(text) {
    const rows = [];
    for (let p of text
      .split(/\n+/)
      .map((t) => t.trim())
      .filter(Boolean)) {
      while (p.length > 140) {
        let cut = p.lastIndexOf(' ', 140);
        if (cut < 45) cut = 140;
        rows.push(p.slice(0, cut));
        p = p.slice(cut).trim();
      }
      if (p) rows.push(p);
    }
    let seconds = 0;
    const lines = rows.map((t) => {
      const start = seconds;
      seconds += Math.max(4, Math.round(t.split(/\s+/).length * 0.53 + 1.3));
      return [start, t];
    });
    return { lines, seconds };
  }
  const themes = Object.fromEntries(
    Object.entries(topics).map(([k, t]) => [k, { label: t[0], art: t[9], sound: t[10] }]),
  );
  const api = {
    themes,
    schema,
    normalise,
    validateStory,
    outputFields,
    compose,
    practiceDay,
    checkIn,
    segments,
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else host.Reverie = api;
})(globalThis);
