<p align="center">
  <img src="../../assets/banner.png" alt="Memku" width="100%">
</p>

# Memku (self-hosted)

Connects Claude Code to your Memku installation and teaches Claude Memku's note format. Memku is
open source company memory for people and AI agents: Markdown notes with observations and
relations, search, and a remote MCP server.

At install the plugin asks for the address of your installation, such as
`https://memku.example.com`, and reaches its MCP server at `<address>/api/mcp`. You then sign in
with your Memku account from `/mcp` and choose what the connection may do. For a connection
without a sign-in, enter an API key created in Memku when asked: it is kept in your system's
secure storage and sent in the `x-api-key` header to that address only. The plugin also brings
the `memku-notes` skill, the same text Memku publishes.

```bash
claude plugin marketplace add stackbone/memku-claude-plugin
claude plugin install memku-self-hosted@memku
```

For Memku Cloud, the hosted Memku at `memku.io`, install `memku@memku` instead. This plugin was
called `memku` up to version 0.2.0; the full guide says how to move an install of that version.

Install, configuration, signing in and troubleshooting are described in the
[full guide](https://github.com/stackbone/memku-claude-plugin/blob/main/docs/guide.md).
