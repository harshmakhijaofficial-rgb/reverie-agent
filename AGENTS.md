# Working with Reverie

When someone asks to try Reverie or shares a goal for a story, read [the self-contained skill](skills/reverie/SKILL.md) and run the session in their chat. If the goal is missing, ask for one moment they would like to experience. No shell, server, paid API or model install is needed for this route.

When asked to set up the app or agent tools, pick the relevant route in [the README](README.md). If the agent cannot use files or tools, give the user the story in chat. Offer raw player JSON on request. Never claim an install or playback without verifying it.

## Desktop dashboard

When asked for the local dashboard, run `npm run dashboard` in this checkout with Node 22 or newer, then share the printed loopback URL. Keep the server running while the user is testing. Use `npm run ollama` when the user wants self-hosted models without launching local CLIs. The [dashboard guide](docs/dashboard.md) covers Windows, Docker Compose, custom servers, Codex and Claude Code.

Let the user choose their writer. Check executable discovery separately from sign-in and live generation. Never paste credentials into chat, commit them or forward a private goal as part of an automatic connection check.

## Development

- Keep user goals, exports, journal entries and credentials out of Git. Use fictional examples for testing.
- `skills/reverie/SKILL.md` is the canonical transferable skill. After changing it or the licence, rebuild `downloads/reverie.zip` with `python tools/package-skill.py`.
- Keep `web/engine.js` usable as both a plain browser script and a CommonJS module. Browser, CLI and MCP must agree on the five story fields.
- Node 22 or newer runs the optional tools without installing dependencies. Run `npm test` and `npm run bundle` after edits. Open `dist/Reverie.html` to check playback, story imports and check-ins.
- The default writer must work offline. Keep the Ollama option explicit and never send notes or the user's journal to it. Only browser-local storage holds journal data.
- Do not add third-party app assets, paywalls or telemetry. Keep attribution and bundled font licences intact.
