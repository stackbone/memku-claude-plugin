<p align="center">
  <img src="../../../assets/banner.png" alt="Memku" width="100%">
</p>

# Memku session notes

Claude Code hooks for Memku Cloud, the hosted Memku at `memku.io`. Memku is open source company
memory for people and AI agents: Markdown notes with observations and relations, search, and a
remote MCP server.

The hooks need Memku 0.10.0 or later and run the Memku CLI this plugin bundles (Node 22 or later).
After `/memku-session-notes:setup` signs them in at your organization's own address (the one your
browser shows when you open Memku) and you choose the repository's space, each session starts
with who you are and what is open in that space, and each coding session is kept as one note of
your personal space (on by default, off with the `session_notes` option). The `auto_search`
option, off by default, searches the space with every prompt; its secret filter is best effort.
`/memku-session-notes:status` shows what the hooks do and turns either on or off.

This plugin has no MCP connection and no skills: install `memku@memku` beside it for those. For a
Memku installation you run yourself, install `memku-self-hosted@memku-extras` instead, which
carries the same hooks.

It is in the `memku-extras` marketplace, which you add by its URL:

```bash
claude plugin marketplace add https://raw.githubusercontent.com/stackbone/memku-claude-plugin/main/extras/.claude-plugin/marketplace.json
claude plugin install memku-session-notes@memku-extras
```

Up to version 1.1.0 these hooks were part of the `memku` plugin, with the commands `/memku:setup`
and `/memku:status`. The
[full guide](https://github.com/stackbone/memku-claude-plugin/blob/main/docs/guide.md#hooks)
describes the hooks, their privacy, and how to move over.
