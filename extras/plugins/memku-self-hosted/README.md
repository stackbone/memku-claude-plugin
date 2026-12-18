<p align="center">
  <img src="../../../assets/banner.png" alt="Memku" width="100%">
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
Memku's skills (`memku-notes`, the Me note interview, checkpoints, notes about a repository and
more), the same text Memku publishes.

In Claude Code it also carries hooks, for Memku 0.10.0 or later, which run the Memku CLI it
bundles (Node 22 or later). After `/memku-self-hosted:setup` signs them in (or with the API key
you entered) and you choose the repository's space, each session starts with who you are and
what is open in that space, and each coding session is kept as one note of your personal space
(on by default, off with the `session_notes` option). The `auto_search` option, off by default,
searches the space with every prompt; its secret filter is best effort.

It is in the `memku-extras` marketplace, which you add by its URL:

```bash
claude plugin marketplace add https://raw.githubusercontent.com/stackbone/memku-claude-plugin/main/extras/.claude-plugin/marketplace.json
claude plugin install memku-self-hosted@memku-extras --config memku_url=https://memku.example.com
```

For Memku Cloud, the hosted Memku at `memku.io`, install `memku@memku` instead. Up to version 1.1.0
this plugin was in the `memku` marketplace (`memku-self-hosted@memku`), and up to version 0.2.0 it
was called `memku`; the full guide says how to move an install of either.

Install, configuration, signing in and troubleshooting are described in the
[full guide](https://github.com/stackbone/memku-claude-plugin/blob/main/docs/guide.md).
