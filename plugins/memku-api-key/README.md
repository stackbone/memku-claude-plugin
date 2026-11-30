<p align="center">
  <img src="../../assets/banner.png" alt="Memku" width="100%">
</p>

# Memku (API key)

Connects Claude Code to your Memku installation with an API key instead of a sign-in, and teaches
Claude Memku's note format. Memku is open source company memory for people and AI agents:
Markdown notes with observations and relations, search, and a remote MCP server.

At install the plugin asks for the address of your installation, such as
`https://memku.example.com`, and for an API key created in Memku. The key is kept in your system's
secure storage and sent as `Authorization: Bearer <key>` to `<address>/api/mcp` only. To sign in
with your Memku account instead, install the `memku` plugin of the same marketplace, not both. The
plugin also brings the `memku-notes` skill, the same text Memku publishes.

```bash
claude plugin marketplace add stackbone/memku-claude-plugin
claude plugin install memku-api-key@memku
```

Install, configuration, signing in and troubleshooting are described in the
[repository's README](https://github.com/stackbone/memku-claude-plugin#readme).
