# Reverie

Turn a goal into a one-minute story, then choose something you can do today. Use your own AI agent to write the scene or open the free offline player. Offline mode needs no account or key. Connect your own models and agents when you want them.

**[Desktop dashboard](docs/dashboard.md)** · [Download the skill](https://raw.githubusercontent.com/harshmakhijaofficial-rgb/reverie-agent/main/downloads/reverie.zip) · [Read the prompt](skills/reverie/SKILL.md) · [Get the full project](https://github.com/harshmakhijaofficial-rgb/reverie-agent/archive/refs/heads/main.zip) · [MCP and Ollama setup](docs/agents.md)

## Open the desktop dashboard

**Windows** — [Download and extract the project](https://github.com/harshmakhijaofficial-rgb/reverie-agent/archive/refs/heads/main.zip), install [Node.js 22 or newer](https://nodejs.org/) and double-click `Start-Reverie.cmd`.

**Any desktop** — From a terminal in the extracted project, run `npm run dashboard` and open [127.0.0.1:4173/dashboard](http://127.0.0.1:4173/dashboard). No `npm install` is needed.

![The desktop writer selection screen with an example Ollama connection](docs/dashboard.jpg)

*Example dashboard with simulated providers. The available connections depend on your computer.*

| Choose | What you need |
| --- | --- |
| Offline | Built-in templates. Everything runs in the browser. |
| Ollama | A local Ollama service with an installed model. Pick a model from the list. |
| Codex | The Codex CLI signed in on your computer. |
| Claude Code | The Claude Code CLI signed in on your computer. |
| Custom server | An OpenAI-compatible Chat Completions base URL, a model ID and any required API key. Use **Find models** to look up IDs. |

The dashboard starts offline. You decide which provider receives a story. Online providers may have usage limits or charges. Run `npm run ollama` for a dashboard with local agent commands disabled. For a spare computer, use the [Docker Compose setup](docs/dashboard.md#docker-compose-with-ollama).

<p align="center">
  <img src="docs/home.jpg" alt="Reverie home with a goal field and two narrated stories" width="30%">
  <img src="docs/player.jpg" alt="The sea story playing with synchronised captions and sound controls" width="30%">
  <img src="docs/practice.jpg" alt="Day one of the 21-day practice, with an affirmation and check-in" width="30%">
</p>

## Try it in your AI chat

If your agent reads GitHub links, paste this message and change the goal.

> Read https://raw.githubusercontent.com/harshmakhijaofficial-rgb/reverie-agent/main/skills/reverie/SKILL.md and run Reverie here in chat. My goal is to teach my first workshop. Write a one-minute scene, an affirmation, a question and one step I can take today.

If the chat cannot open links, attach [SKILL.md](skills/reverie/SKILL.md) or paste its contents and give it a goal. If your agent accepts ZIP skills, import [reverie.zip](downloads/reverie.zip) and try **“Reverie, write me a letter from my future self.”**

Your chat provider handles anything you share there. Accounts, usage limits, file support and read-aloud features depend on the host.

## Play a story

1. [Download the full project](https://github.com/harshmakhijaofficial-rgb/reverie-agent/archive/refs/heads/main.zip), extract it, and open **`web/index.html`** in your browser. Keep the files together.
2. Press **A morning by the sea** or **Your first full room** to hear a one-minute narration. Choose sea, rain, wind, city, café or silence.
3. For a personal story, enter a goal and choose a guided scene or a letter. The offline writer uses built-in English templates. It works without an AI service.
4. To use your agent’s writing, ask **“Give me this story as Reverie player JSON.”** Choose **Stories → Write or paste**, paste the result, review the fields and save. Plain text works too.

The two examples have recorded voices. Your own stories use a local English voice if your browser offers one, with timed text as a fallback. Use **Settings** to choose text only.

Heart a story to find it under **Saved**. **Practice** offers 21 daily affirmations with one check-in per date. A missed day costs nothing. **Journal** keeps reflections and wins.

## Install in a project

For a coding agent with terminal access, use this prompt.

> Clone https://github.com/harshmakhijaofficial-rgb/reverie-agent.git into a new folder. Read AGENTS.md and skills/reverie/SKILL.md. Run the skill in this chat and ask me for my goal. If Node 22 or newer is available, run the tests and build the standalone player. Leave external services off.

Or run the following with Git and Node.js 22 or newer. The Node tools have no package dependencies.

```sh
git clone https://github.com/harshmakhijaofficial-rgb/reverie-agent.git
cd reverie-agent
npm test
npm run bundle
```

Open **`dist/Reverie.html`** for a single portable file with the recordings, fonts and artwork embedded. To serve the app locally, run `npm start` and open [127.0.0.1:4173](http://127.0.0.1:4173).

| Your setup | Quick start |
| --- | --- |
| Codex | `node tools/install.mjs codex "/path/to/project"` |
| Claude Code | `node tools/install.mjs claude "/path/to/project"` |
| Another skill host | Copy `skills/reverie/` into its supported skills directory. |
| MCP client | Use `node` and the absolute path to `tools/mcp.mjs`. [See configuration](docs/agents.md#connect-an-mcp-client). |
| Command line | `node tools/story.mjs "Launch my first workshop"` |
| Ollama | Set `REVERIE_MODEL` to an installed model. [See setup](docs/agents.md#use-ollama). |

## Data and limits

The browser keeps stories, favourites, check-ins and journal entries in local storage when available. Data is unencrypted and limited to the current browser profile and origin. Changing browsers, ports or file locations can give you a different library. Private browsing and some file viewers may discard changes. **Settings → Download my data** saves a readable JSON copy. **Clear local data** removes this profile’s Reverie data. You can re-import individual story files through **Write or paste**.

The app includes no analytics, ads, cloud sync or remote fonts. The selected writer receives only the current story request. Custom keys are kept in tab memory and excluded from exports. The MCP tools cannot read the journal. A visualisation is an imagined possibility. It makes no prediction about what will happen.

## Development and credits

See [AGENTS.md](AGENTS.md) for the code layout and checks. [The integration guide](docs/agents.md) covers tool inputs, the story format, local models and troubleshooting.

Code, prompts, illustrations and bundled audio are provided under [MIT](LICENSE). The two original scripts, generated narrations and five ambient recordings are included for this project. Audio was generated with OpenAI Sound. DM Sans and Instrument Serif are bundled locally under their [respective](web/fonts/DM-Sans-OFL.txt) [SIL Open Font Licences](web/fonts/Instrument-Serif-OFL.txt). Any model you install separately has its own terms.
