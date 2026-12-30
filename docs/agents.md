# Agent and local model setup

For a visual writer switcher, open [the desktop dashboard](dashboard.md). It includes Ollama, Codex, Claude Code and compatible custom servers.

## Choose how to write a scene

| Route | Writer | Needs a server? |
| --- | --- | --- |
| [Chat skill](../skills/reverie/SKILL.md) | Your current agent | No extra service |
| Browser, CLI or MCP with default settings | Local English templates | Only the optional MCP process |
| Dashboard with **Ollama** selected | Your installed model | Local app server and Ollama |
| CLI or MCP with `REVERIE_MODEL` set | Your installed model | Ollama |

All routes use the same story format. Only the browser stores journal entries and plays audio. Your agent may retain its own chat history.

## Use a skill folder

`skills/reverie/SKILL.md` is self-contained. It follows the [Agent Skills format](https://agentskills.io/specification). An agent that can read Markdown can follow it directly. If the host has a ZIP importer, use [the packaged skill](../downloads/reverie.zip). For manual installation copy the `reverie` folder into the host’s skills directory.

From the root of your checkout, choose the applicable command. Use the project folder where you want to invoke the skill.

```sh
node tools/install.mjs codex "/path/to/project"
node tools/install.mjs claude "/path/to/project"
```

On Windows, a project path can look like `"D:\Projects\MyAgent"`. Omitting the folder targets the current directory. Use `--user` in place of the folder for your own account across projects. The installer copies a single file and leaves a different existing skill unchanged.

- [Codex](https://developers.openai.com/codex/skills/) uses `.agents/skills/reverie/SKILL.md`. Open the project and ask **“Use $reverie to imagine finishing my first short film.”**
- [Claude Code](https://code.claude.com/docs/en/skills) uses `.claude/skills/reverie/SKILL.md`. Try **“/reverie I’d like to teach my first class.”**

Open a fresh session if the agent does not discover the skill immediately. To uninstall a copied skill, remove only the `reverie` folder installed at the selected location.

## Connect an MCP client

Use this for an agent that supports local [Model Context Protocol](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports) tools. Node 22 or newer is required. Choose the client’s local **stdio** transport. Launch Node directly so that only protocol messages reach stdout.

For clients with an `mcpServers` settings file, merge this entry with your existing servers. Replace the example path with the absolute path to your checkout.

```json
{
  "mcpServers": {
    "reverie": {
      "command": "node",
      "args": ["/absolute/path/to/reverie-agent/tools/mcp.mjs"]
    }
  }
}
```

Windows JSON paths can use forward slashes, for example `"D:/Projects/reverie-agent/tools/mcp.mjs"`. If the host cannot locate Node, run `node -p "process.execPath"` in a terminal and use that executable path for `command`.

For a client using TOML with an `mcp_servers` table, the equivalent is

```toml
[mcp_servers.reverie]
command = "node"
args = ["/absolute/path/to/reverie-agent/tools/mcp.mjs"]
```

Restart the host and look for the two tool names below. The server has no accounts, journal access, telemetry or persistent state. Running it in a terminal alone waits for protocol input.

| Tool | Example arguments | Returns |
| --- | --- | --- |
| `reverie_story` | `{"goal":"Teach a workshop","style":"letter"}` | A story as JSON text |
| `reverie_practice` | `{"day":7}` | Day, affirmation and question |

Smoke test in your agent with **“Call reverie_practice for day 7 and return its question.”** The answer is **“What can wait until tomorrow?”**

## Try the CLI

```sh
node tools/story.mjs "I want to launch my own studio"
```

The CLI also accepts a single JSON request on standard input. For example, save the following in `request.json`.

```json
{
  "goal": "Run a small workshop",
  "name": "Ren",
  "place": "in a sunlit room",
  "person": "a returning student",
  "detail": "The sound of pencils on paper",
  "theme": "teaching",
  "style": "scene",
  "variant": 1
}
```

In Bash, run `node tools/story.mjs < request.json`. In PowerShell, run `Get-Content -Raw request.json | node tools/story.mjs`. Copy the JSON output into **Stories → Write or paste**.

Only `goal` is required. It accepts up to 300 characters. Optional limits are 40 for `name`, 90 for `place`, 80 for `person` and 160 for `detail`. Choose `scene` or `letter` for style and `0` or `1` for variant. The theme defaults to `auto` and can be set to `teaching`, `work`, `money`, `home`, `connection`, `travel`, `wellbeing`, `growth` or `open`. Set a theme explicitly if the keyword match misses your intention.

## Player format

Ask any agent to return one JSON object with these five non-empty strings. This short example is ready to paste.

```json
{
  "title": "The spare chair",
  "text": "Someone knocks just before you begin.\n\nA familiar face appears at the door. This time they have brought a friend. You pull out the spare chair.",
  "affirmation": "I can make one person feel welcome.",
  "question": "What would make someone want to come back?",
  "step": "Write a welcoming opening question for your next class."
}
```

Keep the title at 90 characters or fewer, the story at 6,000 or fewer, and each other field at 260 or fewer. Extra fields are discarded. Imported text is displayed as text, with blank lines between paragraphs. The player’s **Download story** command exports this same format. The full data download is a separate, readable archive of the browser profile.

## Use Ollama

Install [Ollama](https://ollama.com/) on a computer you control. Start its local service if it is not already running. Use `ollama list` to find an installed model that supports structured output. Replace `YOUR_MODEL_TAG` below with its full name. Choose a local model if you want offline operation.

PowerShell

```powershell
$env:REVERIE_MODEL = "YOUR_MODEL_TAG"
npm start
```

macOS or Linux

```sh
REVERIE_MODEL="YOUR_MODEL_TAG" npm start
```

Open [the dashboard](http://127.0.0.1:4173/dashboard) and choose **Ollama**. The model named by `REVERIE_MODEL` is preselected when its exact tag appears in the installed list. The browser starts with offline templates until you choose another writer. A file opened by double-clicking always uses the offline writer.

The CLI and MCP server use Ollama when their process receives `REVERIE_MODEL`. In a JSON MCP configuration, add `"env": {"REVERIE_MODEL": "YOUR_MODEL_TAG"}` next to `"args"`. Remove that variable and restart the process to return to templates.

The backend calls [Ollama chat](https://docs.ollama.com/api/chat) at `http://127.0.0.1:11434/api/chat` with `stream: false` and a JSON schema. Requests time out after 120 seconds. A missing model or invalid reply produces an error. If a model struggles with JSON output, choose another installed model or switch the writer back to templates.

**For a spare computer** with Ollama and SSH already configured, keep Ollama listening on its loopback address. From the computer running Reverie, forward the loopback port through your existing SSH login.

```sh
ssh -N -L 127.0.0.1:11434:127.0.0.1:11434 username@spare-computer
```

Keep that session open while using Reverie. This requires a free local port 11434. Close the session to disconnect. The repository does not expose an internet-facing model endpoint or install any system services.

## Verification

`npm test` exercises the writer, input validation, daily progress, CLI, installer, stdio protocol, local HTTP routes, media ranges and model integration. The model tests use simulated responses so tests work offline. For a live model check, run `node tools/story.mjs "Teach a workshop"` in an environment with `REVERIE_MODEL` set, then import the result in the player.

`npm run bundle` writes a standalone player into `dist/`. Try it with networking disabled. Open a sample, seek forward, change its background sound, create a story, save a reflection and check in twice on the same local day. You should see only one completed day.
