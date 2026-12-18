<p align="center">
  <img src="../../assets/banner.png" alt="Memku" width="100%">
</p>

# Memku

Connects Claude Code to Memku Cloud, the hosted Memku at `memku.io`, and teaches Claude Memku's
note format. Memku is open source company memory for people and AI agents: Markdown notes with
observations and relations, search, and a remote MCP server.

The plugin asks nothing at install: it reaches `https://mcp.memku.io/mcp`. You then sign in with
your Memku account from `/mcp` and, on the consent screen, choose the organization the
connection reaches and what it may do. One connection reaches one organization. Sign-in is the
only way in: Memku Cloud refuses API keys at this address, so the plugin offers none. The plugin
also brings Memku's skills (`memku-notes`, the Me note interview, checkpoints, notes about a
repository and more), the same text Memku publishes.

```bash
claude plugin marketplace add stackbone/memku-claude-plugin
claude plugin install memku@memku
```

The same directory holds a portable package of this plugin (`plugin.json` and `mcp.json`, in the
[Agent Plugins](https://agent-plugins.org) format) for Cursor, Grok Build and other agents that read
it; it shares the skills.

Install, signing in, more than one organization and troubleshooting are described in the
[full guide](https://github.com/stackbone/memku-claude-plugin/blob/main/docs/guide.md). Up to
version 1.1.0 this plugin also carried Claude Code hooks; the guide says where they are now.
