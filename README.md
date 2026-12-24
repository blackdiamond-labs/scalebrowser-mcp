<a href="https://scalebrowser.net">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/blackdiamond-labs/scalebrowser-mcp/main/.github/logo-white.svg">
    <img src="https://raw.githubusercontent.com/blackdiamond-labs/scalebrowser-mcp/main/.github/logo-ink.svg" alt="Scalebrowser" width="320">
  </picture>
</a>

# Scalebrowser MCP

**Browser automation, built for the agentic era.** Scalebrowser gives your AI agents real browser profiles they can drive, workflows they build and run on their own, and logins they use without ever seeing a password. Everything runs in the Scalebrowser app on your own machine instead of a vendor's cloud, and you can take over any profile whenever you want.

This repository connects those profiles to your agent over MCP: copy-paste configurations for every client the documentation covers, a small stdio bridge, and runnable SDK examples.

**Before you start**

- **Windows 10 or 11, 64-bit, with a real GPU.** Scalebrowser is a desktop app that runs on your machine. There is no hosted mode.
- **A Scalebrowser account.** The Free plan runs one browser at a time with three profiles and three workflows, and needs no card. [Plans and prices](https://scalebrowser.net/pricing)

**Free, no account needed:** [scalebrowser.net/check](https://scalebrowser.net/check) measures how your current browser looks from the outside, and [scalebrowser.net/ai-agent-check](https://scalebrowser.net/ai-agent-check) measures what your automation tool does with it. Point your agent at the second one and see what a website can tell.

## Try it in five minutes

1. Download the installer from [scalebrowser.net/download](https://scalebrowser.net/download) and run it. It installs for the current user and asks for no administrator rights. SmartScreen warns on first run: choose **More info**, then **Run anyway**.
2. Start the app, press **Sign in** and sign in on the page that opens in your browser. The app then downloads and verifies the browser engine, which has to finish before any profile can start.
3. Copy your API token from **Settings, Agents, Connect an agent**.
4. Connect your agent. For Claude Code it is one command:

   ```bash
   claude mcp add --transport http scalebrowser http://127.0.0.1:8787/v1/mcp \
     --header "Authorization: Bearer $SCALEBROWSER_TOKEN"
   ```

5. Ask it something:

   > Open news.ycombinator.com in a Scalebrowser profile, read the front page, and tell me the three stories with the most comments.

The agent takes a lease, which opens a browser for it, opens the page, reads a text map of it and answers. Unless you name a profile, that browser is an incognito one: fresh, without logins, and gone when the agent releases it. For a task that needs an account, tell the agent which profile holds it.

## Connect your client

Each file below is the configuration from the [official documentation](https://scalebrowser.net/docs/agents/mcp-clients), ready to copy. Replace `<token>` with your API token and `<you>` with your Windows user name. Where each file goes, and the two spellings that fail without an error, is in [clients/README.md](clients/README.md).

| Client | Configuration |
| --- | --- |
| Claude Code | [claude-code.mcp.json](clients/claude-code.mcp.json), the command above, or the [plugin](#as-a-claude-code-plugin) |
| Claude desktop app | [claude-desktop.json](clients/claude-desktop.json) |
| Cursor, now Grok Build | [cursor.mcp.json](clients/cursor.mcp.json) |
| Codex | [codex.config.toml](clients/codex.config.toml) |
| GitHub Copilot in VS Code | [github-copilot.mcp.json](clients/github-copilot.mcp.json) |
| Antigravity | [antigravity.mcp_config.json](clients/antigravity.mcp_config.json) |
| Claude Code inside WSL | [wsl-claude-code.json](clients/wsl-claude-code.json) |
| Claude on the web, Grok, ChatGPT and other cloud chat services | No file: they reach your machine through [remote access](https://scalebrowser.net/docs/agents/remote) |

## What your agent gets

The agent works from a text map of the page and addresses elements by reference. It looks at the page once, then only at what moved. Over 75 steps on Hacker News, that costs $18.77 in model tokens at list price, against $182.19 with Playwright MCP ([how we measured](https://scalebrowser.net/blog/playwright-mcp-tokens)).

- **Signing in:** `credential_fill` signs in with a login stored in the profile, and `credential_new` signs up with a password Scalebrowser draws and stores. The agent never sees the value.
- **Confirmation codes:** `read_inbox` reads the codes sent to the address bound to the profile, and `inbox_open_link` opens a link from a message.
- **Challenges:** `press_and_hold` and `click` work through verification challenges with the same human input, and the **Captcha helpers** group adds four measuring tools. The [measured status per challenge type](https://scalebrowser.net/docs/agents/verification) says what passes and what does not.
- **Workflows:** with the **Workflows** group on, the agent builds, runs and reads [workflows](https://scalebrowser.net/docs/workflows) that later run without it.
- **Proof of the work:** every tool call becomes a step in the run's trail, and with the **Video** group on, `record` and `video` turn a run into a film.

**Most tools start switched off**, because every tool in the list costs tokens on every request. Leasing, operating and reading the page, logins and the inbox are always on. The other groups are one switch each in the app, under **Settings, Agents, Agent tools**.

The full list is in the [tool reference](https://scalebrowser.net/docs/agents/tools). What an agent may do is decided by the app, not by the client.

## The bridge

[bridge/scalebrowser-mcp.mjs](bridge/scalebrowser-mcp.mjs) is a stdio MCP server with no dependencies. With the Scalebrowser app running on the same Windows machine, it relays every message to the app's own MCP endpoint, using the address and token the app keeps in `%LOCALAPPDATA%\Scalebrowser`. Without the app, it answers with the tool list and install instructions. That second mode is what MCP directories see when they build this repository.

Clients that speak HTTP do not need it: use the configurations above. For a client that only starts servers over stdio, run it from npm:

```bash
npx -y @scalebrowser/mcp
```

or from a clone of this repository:

```bash
node bridge/scalebrowser-mcp.mjs
```

It needs Node 22 or newer. `--data-dir` points it at another data directory, and `SCALEBROWSER_TOKEN` overrides the token file.

### In VS Code or Grok Build, with one click

[<img src="https://img.shields.io/badge/VS_Code-VS_Code?style=flat-square&label=Install%20Server&color=0098FF" alt="Install in VS Code">](https://insiders.vscode.dev/redirect?url=vscode%3Amcp%2Finstall%3F%257B%2522name%2522%253A%2522scalebrowser%2522%252C%2522command%2522%253A%2522npx%2522%252C%2522args%2522%253A%255B%2522-y%2522%252C%2522%2540scalebrowser%252Fmcp%2522%255D%257D)
[<img src="https://cursor.com/deeplink/mcp-install-dark.svg" alt="Add to Cursor, now Grok Build" height="20">](https://cursor.com/en/install-mcp?name=scalebrowser&config=eyJjb21tYW5kIjoibnB4IiwiYXJncyI6WyIteSIsIkBzY2FsZWJyb3dzZXIvbWNwIl19)

Each button opens the program on a page that shows this server. Press **Install** there. It then starts the bridge through `npx`, so it needs Node 22 or newer on the Windows machine the app runs on, and no token in any file. The second button still carries the old name: Cursor is Grok Build now, and you have to be signed in there before you press it.

### As a Claude desktop extension

Each [release](https://github.com/blackdiamond-labs/scalebrowser-mcp/releases) carries the bridge as an MCP Bundle, `scalebrowser-<version>.mcpb`. Download it on the Windows machine the app runs on and open it with the Claude desktop app, or choose **Settings, Extensions, Install Extension** there. It needs no configuration: it finds the app and its token by itself.

The bridge is also listed in the [MCP Registry](https://registry.modelcontextprotocol.io/v0.1/servers?search=net.scalebrowser) as `net.scalebrowser/mcp`.

### As a Claude Code plugin

This repository is also a Claude Code plugin. In Claude Code on the Windows machine the app runs on:

```text
/plugin marketplace add blackdiamond-labs/scalebrowser-mcp
/plugin install scalebrowser@scalebrowser
```

The plugin starts the bridge, so it needs Node 22 or newer and no token in any file. It also adds a skill that teaches the agent the lease, read, act, release loop, to look before it repeats a failed action, and to sign in with stored logins instead of asking for a password.

## SDK examples

The same small task in both SDKs: open Hacker News in a profile and print the three top stories. Run them on the Windows machine the app runs on, with your token in `SCALEBROWSER_TOKEN`.

```bash
cd examples/node
npm ci
node top-stories.mjs
```

```bash
cd examples/python
pip install --require-hashes -r requirements.txt
python top_stories.py
```

Both use the published SDKs, [@scalebrowser/sdk](https://www.npmjs.com/package/@scalebrowser/sdk) on npm and [scalebrowser](https://pypi.org/project/scalebrowser/) on PyPI. The [SDK documentation](https://scalebrowser.net/docs/sdks) covers the full surface.

## Privacy Policy

The bridge collects nothing, stores nothing and sends nothing to us or to anyone else.

- **What it reads:** the address and API token the Scalebrowser app keeps in its data directory on your machine, `%LOCALAPPDATA%\Scalebrowser` unless you pass `--data-dir`.
- **Where messages go:** only to the Scalebrowser app on the same machine. It refuses any address that is not this machine's own loopback address, so the token and your agent's messages never leave the computer through the bridge.
- **What it keeps:** nothing. It holds the session with the app in memory and ends it when your client disconnects. It writes no files and no logs besides the status lines it prints to standard error.
- **Third parties:** none. The bridge has no dependencies, no telemetry and no network access of its own beyond the loopback connection to the app.

The Scalebrowser app itself, the account and the website are covered by the [Scalebrowser privacy policy](https://scalebrowser.net/legal/privacy). Questions about privacy go to support@scalebrowser.net.

## Questions and support

Write to support@scalebrowser.net. Issues are switched off in this repository; [CONTRIBUTING.md](CONTRIBUTING.md) says why.

## Links

- [Website](https://scalebrowser.net)
- [Documentation](https://scalebrowser.net/docs) and [Quickstart](https://scalebrowser.net/docs/quickstart)
- [Pricing](https://scalebrowser.net/pricing)

## License

Everything in this repository is MIT-licensed. The Scalebrowser app and its browser engine are a separate, licensed product.
