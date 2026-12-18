<p align="center">
  <img src="assets/banner.png" alt="Memku" width="100%">
</p>

# Memku for Claude

[Memku](https://github.com/stackbone/memku) is open source company memory for people and AI
agents. This plugin connects Claude to it, so you can ask Claude to:

- **Find what your company knows**: "What did we decide about pricing?"
- **Remember things**: "Save that we are moving the launch to March."
- **Catch up**: "What came out of last week's meetings?"
- **Keep notes in order**: write, edit and organize notes for you.

In Claude Code, the optional `memku-session-notes` plugin adds hooks (Memku 0.10.0 or later,
Node 22): run `/memku-session-notes:setup` in a repository, and each session starts with who you
are and what is open in the repository's Memku space, and is kept as one note of your personal
space (on by default; `<private>…</private>` text is left out). Searching Memku with every prompt
is an option, off by default.

Claude sees only what you can see in Memku.

## Install

This repository holds two Claude marketplaces. `memku`, at the root, is the one in Anthropic's
plugin directory: one plugin for Memku Cloud, with the connection and the skills. `memku-extras`,
under [`extras/`](extras), is added by hand: the self-hosted plugin and the session-notes hooks.

### Memku Cloud

From Anthropic's plugin directory in Claude Code (`/plugin`), once Memku is listed there, or:

```bash
claude plugin marketplace add stackbone/memku-claude-plugin
claude plugin install memku@memku
```

Then start Claude Code, run `/mcp`, pick Memku and sign in.

For the hooks (session notes), add the `memku-extras` marketplace and install them too:

```bash
claude plugin marketplace add https://raw.githubusercontent.com/stackbone/memku-claude-plugin/main/extras/.claude-plugin/marketplace.json
claude plugin install memku-session-notes@memku-extras
```

Then run `/memku-session-notes:setup` in a repository.

### Self-hosted Memku

Use the address you open Memku at in your browser:

```bash
claude plugin marketplace add https://raw.githubusercontent.com/stackbone/memku-claude-plugin/main/extras/.claude-plugin/marketplace.json
claude plugin install memku-self-hosted@memku-extras --config memku_url=https://memku.example.com
```

Then start Claude Code, run `/mcp`, pick Memku and sign in.

### Installed before `memku` 2.0.0?

The hooks and the self-hosted plugin moved to `memku-extras`. The
[guide](docs/guide.md#moving-to-the-new-marketplaces) has the commands to move over.

### claude.ai and Claude Desktop

Open **Settings > Connectors > Add custom connector** and paste `https://mcp.memku.io/mcp`
(self-hosted: `https://memku.example.com/api/mcp`).
Then paste the [Project instructions](docs/guide.md#project-instructions) into a Project so
Claude looks in Memku and saves to it in every chat.

### Grok, ChatGPT, Cursor and Codex

Add Memku as a custom connector or MCP server with the same address, and sign in. The
[full guide](docs/guide.md#other-assistants) has the steps for Grok Bot, grok.com and ChatGPT,
and the plugin for Cursor and Codex.

## More

The [full guide](docs/guide.md) covers API keys, several organizations, the list of tools, the
skills, the hooks and their privacy, updating, removing and troubleshooting.

To contribute, see [AGENTS.md](AGENTS.md). Memku itself lives at
[stackbone/memku](https://github.com/stackbone/memku).

## License

[Apache-2.0](LICENSE), the same as Memku.
