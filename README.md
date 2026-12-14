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

In Claude Code the plugin also brings hooks (Memku 0.10.0 or later, Node 22): run `/memku:setup`
in a repository, and each session starts with who you are and what is open in the repository's
Memku space, and is kept as one note of your personal space (on by default; `<private>…</private>`
text is left out). Searching Memku with every prompt is an option, off by default.

Claude sees only what you can see in Memku.

## Install

### Memku Cloud

```bash
claude plugin marketplace add stackbone/memku-claude-plugin
claude plugin install memku@memku
```

Then start Claude Code, run `/mcp`, pick Memku and sign in.

### Self-hosted Memku

Use the address you open Memku at in your browser:

```bash
claude plugin marketplace add stackbone/memku-claude-plugin
claude plugin install memku-self-hosted@memku --config memku_url=https://memku.example.com
```

Then start Claude Code, run `/mcp`, pick Memku and sign in.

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
