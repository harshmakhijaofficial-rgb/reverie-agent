# Run Reverie on your computer

Use a local browser dashboard to choose between a template, Ollama, Codex, Claude Code and a compatible server. You can use any one independently. The desktop version runs on your own computer. There is no central Reverie service.

![Example dashboard showing the five writer choices and a local Ollama model](dashboard.jpg)

*Example with simulated connections. Your installed models and available CLIs determine what you see.*

## 1. Open the dashboard

Download and extract [the repository ZIP](https://github.com/harshmakhijaofficial-rgb/reverie-agent/archive/refs/heads/main.zip), or clone the repository. Install [Node.js 22 or newer](https://nodejs.org/) for the desktop version. There are no Node packages to install.

**Windows** — Double-click `Start-Reverie.cmd` inside the extracted folder. Keep the terminal window open. You can also run `node tools/serve.mjs --desktop --open` from PowerShell.

**macOS, Linux or Windows terminal** — From the project folder, run

```sh
npm run dashboard
```

Open [127.0.0.1:4173/dashboard](http://127.0.0.1:4173/dashboard). Use `npm run dashboard:open` to launch your default browser automatically. Stop the server with **Ctrl+C**.

If you use Codex or Claude Code as your computer assistant, give it this instruction.

> Open the reverie-agent project. Check for Node 22 or newer. Start the local dashboard with npm run dashboard, leave the server running, and give me its local URL. Let me select the writer. Do not sign me in or send a story automatically.

Running `npm run ollama` opens the self-hosted dashboard with local Codex and Claude execution disabled. Running `npm start` opens the regular home screen with the same restrictions. The Dashboard tab is still available. A downloaded standalone HTML file or `web/index.html` opened directly has no server connections.

## 2. Choose a writer

The dashboard starts on **Offline**. Choose another writer and press **Create a story**. Enter the goal, choose a scene or letter, and review the selected writer before submitting. Use **Change writer** to carry the draft to a different provider. Selecting a provider does not generate a story. When a request fails, you can retry or choose a different writer yourself.

### Offline

English templates run in your browser. Try a goal such as “I want to teach a room full of students.” Pick an explicit theme if the automatic choice misses the point.

### Ollama

1. Install [Ollama](https://ollama.com/download) on your computer. Start the service if it is not running.
2. Run `ollama list`. If you need a model, an example download is `ollama pull qwen2.5:3b`. This needs internet access and disk space. Use any suitable local instruction-following model you already have.
3. Choose **Ollama → Refresh**, then pick an installed model. Try a story to check that the model can write the required JSON.

Reverie checks `/api/tags` and sends stories through `/api/chat`. It filters known remote tags and does not pull models automatically. For strictly local inference, configure [Ollama’s local-only mode](https://docs.ollama.com/faq#how-do-i-disable-ollamas-cloud-features) on the machine running Ollama. Use [the SSH instructions](agents.md#use-ollama) to keep a model on a spare computer.

### Codex

Install the [Codex CLI](https://developers.openai.com/codex/cli/) and sign in through the terminal. The launcher checks for the CLI on your PATH. A graphical desktop installation alone might not supply a terminal command.

```sh
codex login
codex login status
```

Start or restart `npm run dashboard` from the same environment. Choose **Codex** and write a story. The adapter uses [non-interactive Codex](https://developers.openai.com/codex/noninteractive/) with a read-only sandbox, disabled shell tools, a temporary working directory and a JSON output schema. It ignores user configuration for the run and uses the CLI’s own authentication. Use a current CLI that supports these flags. Your OpenAI account’s usage limits or charges apply.

### Claude Code

Install [Claude Code](https://code.claude.com/docs/en/quickstart) and launch `claude` in a terminal to sign in. Check with `claude auth status`. Start or restart `npm run dashboard` in that environment. Choose **Claude Code** and write a story.

Reverie runs [Claude Code in print mode](https://code.claude.com/docs/en/headless) using [safe mode and tool restrictions](https://code.claude.com/docs/en/cli-reference), with a schema for structured output. It uses the CLI’s authentication and configured provider. Access, pricing and limits depend on that setup.

For either CLI, **CLI detected** means the executable was found. Only a completed request confirms authentication, sandbox support and model access. CLI flags vary by version. On Windows, run the dashboard in the same environment as the CLI, for example both in Windows or both in WSL. If your agent is available only in a chat, select **Copy chat prompt**, paste it into that chat, and bring the result back with **Paste a story**.

### Custom server

Use a self-hosted server that implements the OpenAI-compatible Chat Completions format. Examples include [LM Studio](https://lmstudio.ai/docs/developer/openai-compat) and [vLLM](https://docs.vllm.ai/en/latest/serving/openai_compatible_server/).

1. Enter an **API base URL**, such as `http://127.0.0.1:1234/v1` or `https://models.example.org/v1`. Leave off `/models` and `/chat/completions`.
2. If needed, enter the server’s **API key**. The dashboard sends it as a bearer token to that address through the local Reverie process. Use a key for the selected server only.
3. Click **Find models**, which requests `GET /models` at the base URL. Choose a result or enter the exact model ID manually if listing is unavailable.
4. Select **Create a story**. The server must accept `POST /chat/completions` with `stream: false` and return the story JSON in `choices[0].message.content`. A successful model list confirms discovery only.

A key by itself cannot identify an arbitrary server. To prefill the address for a specific installation, set `REVERIE_API_BASE` before starting Reverie. For example, in PowerShell

```powershell
$env:REVERIE_API_BASE = "https://models.example.org/v1"
npm run dashboard
```

Use HTTPS for remote addresses. Plain HTTP works only on loopback. If the model runs on a second machine without HTTPS, use a local SSH forward, for example `ssh -N -L 127.0.0.1:1234:127.0.0.1:1234 username@spare-computer`. The custom server option expects Chat Completions. Servers offering only the Anthropic Messages API, the OpenAI Responses API, or a proprietary endpoint need an adapter.

## Docker Compose with Ollama

For a dedicated spare computer with Docker Compose, use the project root on that machine. Docker runs the app and an Ollama CPU service with a persistent model volume. No host Node installation is required. These commands download the container images and an example model.

```sh
docker compose up -d --build
docker compose exec ollama ollama pull qwen2.5:3b
docker compose ps
```

Open [the dashboard](http://127.0.0.1:4173/dashboard) on that computer and press **Refresh**. Choose **Ollama** and the model you pulled. The app connects to Ollama inside the Compose network. Ollama has cloud features disabled. Its API port is not published. The desktop CLIs and their login files are not mounted in Docker.

If you want the browser on a different computer and already have SSH access, run this on the computer with the browser, leaving port 4173 free.

```sh
ssh -N -L 127.0.0.1:4173:127.0.0.1:4173 username@spare-computer
```

Open the same loopback dashboard address in that browser. With this setup, the spare computer hosts the model and app. The browser stores the stories and journal. Stop the containers with `docker compose down`. The named model volume is retained.

## Privacy and local operation

- The desktop server listens on loopback. The Compose configuration publishes the web port only on loopback. This dashboard is intended for a single trusted user. Keep it off the public internet. Do not expose the CLI launcher to a shared network.
- A model request includes your current goal and story details, including any name entered. The writing tools receive no journal history. Online agents and remote servers process the submitted details under their own terms.
- Reverie holds the custom API key in page memory. It does not write it to a file, URL, local storage or backup. Changing the server address, **Clear connection**, or reloading clears the key. Your browser’s password manager and third-party services have their own storage behaviour.
- The dashboard can check local model availability without a story. It does not verify CLI sign-in or call an online model on startup. Agent requests may consume usage or incur charges.
- If port 4173 is in use, stop the other server or set `PORT` for native Node. A different port creates a different browser storage origin.

## Checks

`npm test` exercises the HTTP routes, local-only defaults, model selection, custom-server requests, CLI arguments, JSON validation and the existing player engine. These tests use local fixtures and never need an AI account. For a live smoke test, choose your provider and submit a fictional goal. Confirm that the player displays a scene, affirmation, reflection question and next step.
