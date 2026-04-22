# test-ai-key-gui

A tiny self-contained web GUI for testing API keys against an
OpenAI-compatible `/v1/chat/completions` endpoint
(default upstream: `https://ai.semutssh.com`).

The included Node.js server serves `index.html` **and** proxies
`/api/chat` to the upstream API — this avoids browser CORS errors.

## Features
- Zero dependencies (only Node.js built-ins)
- Local proxy to bypass CORS
- API key never leaves your machine (stored only in browser `localStorage`)
- Multi-turn conversation history
- Per-response elapsed-time display
- Shows which model actually produced each response
- Dark-mode UI

## Requirements
- [Node.js](https://nodejs.org/) 18 or newer (uses only built-in `http`/`https`, no npm install needed)

## Run it

```powershell
node server.js
```

Then open <http://localhost:3000> in your browser.

Or via npm script:

```powershell
npm start
```

## Usage
1. Paste your API key into the **API Key** field (it's saved in `localStorage`).
2. Pick a model.
3. Type a message and press **Send** (or `Ctrl+Enter`).

## Files
- `index.html` — the frontend UI
- `server.js` — static file server + API proxy (zero dependencies)
- `package.json` — `npm start` shortcut

## Stopping the server
Press `Ctrl+C` in the terminal running `node server.js`.

## Security notes
- **No secrets are committed to this repo.** Do not hardcode API keys into
  `index.html`, `server.js`, or any committed file.
- Your API key is stored only in your browser's `localStorage` and is sent
  per-request to the local proxy, which forwards it to the upstream API.
- The server binds to `localhost` only — do NOT expose it publicly as-is,
  because the proxy will forward any `Authorization` header it receives.
- `.gitignore` excludes `.env`, `*.key`, `*.pem`, `node_modules/`, and common
  credential files.

## License
[MIT](LICENSE)
