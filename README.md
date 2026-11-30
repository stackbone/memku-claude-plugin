<p align="center">
  <img src="assets/banner.png" alt="Memku" width="100%">
</p>

# Memku for Claude

[Memku](https://github.com/stackbone/memku) is open source company memory for people and AI agents:
Markdown notes with observations and relations, search, and a remote MCP server. This repository
is the Claude plugin for it. Installing the plugin gives Claude:

- **The connection to your Memku installation**, asked for once at install. No manual
  `claude mcp add`.
- **The `memku-notes` skill**, which teaches Claude Memku's note format (frontmatter,
  observations, relations, links) and which tool to use to record or change a note.

The plugin is for a Memku installation you or your company run (self-hosted). You need its
address, the one you open Memku at in a browser, such as `https://memku.example.com`.

## Install in Claude Code

Add this repository as a marketplace, then install the plugin. From your shell:

```bash
claude plugin marketplace add stackbone/memku-claude-plugin
claude plugin install memku@memku
```

Or inside a session: `/plugin marketplace add stackbone/memku-claude-plugin`, then
`/plugin install memku@memku`.

Claude Code then asks two questions:

| Question          | What to enter                                                                                                              |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------- |
| **Memku address** | The address of your installation, such as `https://memku.example.com`. Required.                                           |
| **Memku API key** | Leave it empty to sign in with your Memku account. Or a key created in Memku, starting with `memku_`; the input is masked. |

Installing from the shell does not ask: pass the address with
`claude plugin install memku@memku --config memku_url=https://memku.example.com`, or answer
later with `/plugin configure memku@memku` in a session. The same command changes your answers
afterwards.

### Sign in

With the key left empty, start a session, run `/mcp`, pick the Memku server
(`plugin:memku:memku`) and authenticate. Your browser opens Memku, where you sign in and choose
what this connection may do (see [Tools](#tools)). Claude Code keeps the token and renews it.
From a shell, `claude mcp login plugin:memku:memku` does the same.

Claude acts as you: it reaches only the spaces you can read, and gets "not found" for the rest.

### With an API key instead

For a machine with no browser, or a connection that should not depend on a person's sign-in,
create an API key in Memku and enter it as the **Memku API key**. Claude Code then connects with
the key and there is nothing to sign in to. The key decides what Claude may reach and do.

The key is stored in your system's secure storage, not in `settings.json`, and is sent in the
`x-api-key` header only to the address you entered. Because it is a secret, enter it in the
dialog (`/plugin configure memku@memku`) rather than on a command line, where it would stay in
your shell history. To go back to signing in, clear the key in the same dialog.

### Why the key goes in `x-api-key`

Claude Code decides how to authenticate a server from its configuration: when an
`Authorization` header is configured it uses that header and never falls back to the OAuth
sign-in, and it sends the header even when the value behind it is empty. An optional key in
`Authorization` would therefore break the sign-in for everyone who leaves it empty. Memku also
reads a key from `x-api-key`, a header Claude Code does not treat as authentication, so the
plugin always sends that one: an empty `x-api-key` counts as no key, the server asks for a
sign-in, and `/mcp` offers it. This was tested with Claude Code 2.1.326.

Earlier versions of this marketplace had a second plugin, `memku-api-key`, for the key. It is
gone: if you installed it, run `claude plugin uninstall memku-api-key@memku`, then install
`memku` and enter the key there.

### The address

Enter the origin only: scheme and host, plus the port if there is one. The plugin appends
`/api/mcp` to whatever you enter, and nothing rewrites it:

| You enter                           | Claude Code connects to                     | Result                                           |
| ----------------------------------- | ------------------------------------------- | ------------------------------------------------ |
| `https://memku.example.com`         | `https://memku.example.com/api/mcp`         | Right                                            |
| `https://memku.example.com/`        | `https://memku.example.com//api/mcp`        | Works: the doubled slash is sent as one          |
| `https://memku.example.com/api/mcp` | `https://memku.example.com/api/mcp/api/mcp` | Fails: remove `/api/mcp`                         |
| `memku.example.com`                 | (nothing)                                   | Fails: "URL is unset or invalid", add the scheme |

The trailing slash row is what Claude Code 2.1.326 did when tested; it is not documented
behaviour, so prefer the first form. An installation on your own machine works too
(`http://localhost:57200`). Fix a wrong address with `/plugin configure`.

## claude.ai and Claude Desktop

The plugin's connection is for Claude Code: the terminal, the IDE extensions and the desktop
app's Code tab. In claude.ai chat and Cowork a plugin's MCP server is
not loaded when its URL comes from a value asked at install, as this one does, so connect Memku
there as a custom connector:

1. Open **Settings > Connectors > Add custom connector**.
2. Paste your installation's MCP address, this time **with** the path:
   `https://memku.example.com/api/mcp`.
3. Sign in to Memku when asked and choose what the connection may do.

Anthropic's servers make those requests, so the installation must be public, on HTTPS with a valid
certificate, and reach `/api/mcp`, `/api/auth/*` and `/.well-known/oauth-*` with no extra
authentication in front. `localhost` does not work there. Memku's server also publishes the
`memku-notes` skill to its clients as the resource `skill://memku-notes/SKILL.md`, so a
connector gets the same guidance without the plugin.

## What the plugin gives

### Tools

The tools come from your installation, so the list follows its version. A connection lists only
the tools it was allowed: you choose at sign-in (or when creating the key) between reading,
reading and writing (the default), and administration on top of writing.

| The connection allows    | Tools                                                                                                                                                                                                                                                |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Read (`mcp:read`)        | `whoami`, `list_spaces`, `search`, `brief`, `fetch`, `build_context`, `list_notes`, `list_recent_activity`, `list_note_revisions`, `read_note_revision`, `list_statements`, `statement_history`, `list_tasks`, `list_files`, `get_file_download_url` |
| Write (`mcp:write`)      | `write_note`, `edit_note`, `remember`, `move_note`, `delete_note`, `upload_file`                                                                                                                                                                     |
| Administer (`mcp:admin`) | `create_space`, `update_space`, `delete_space`, `list_space_grants`, `grant_space`, `revoke_space_grant`, `rename_file`, `delete_file`                                                                                                               |

Every tool names the space it acts on, and every call is checked again on the server. In Claude
Code a tool's full name is `mcp__plugin_memku_memku__<tool>`; use that form in permission rules.

### The skill

`memku-notes` (`/memku:memku-notes`) says how to write a Memku note and which tool to use for
what: `remember` for one decision or fact, `edit_note` to add or change part of a note,
`write_note` to start or replace one. Claude loads it on its own before writing a note. Its text
is the one Memku itself publishes, copied here unchanged.

## Update

```bash
claude plugin marketplace update memku
claude plugin update memku@memku
```

Restart Claude Code to apply it. The answers you gave at install are kept.

## Remove

```bash
claude plugin uninstall memku@memku
claude plugin marketplace remove memku
```

Removing the marketplace also uninstalls its plugins. To end the sign-in itself, use **Clear
authentication** on the server in `/mcp` before uninstalling, and revoke the connection (or
delete the API key) in Memku.

## Troubleshooting

- **The server needs authentication**: with no API key, run `/mcp` and sign in. With a key, the
  server refused it (mistyped, revoked or expired), and signing in does not help while the key is
  sent: enter a valid key, or clear it, with `/plugin configure memku@memku`.
- **"URL is unset or invalid"**: the address is empty or has no `https://`.
- **The connection fails although the address opens in a browser**: it probably carries a path;
  see [The address](#the-address).
- **The server is missing from `/mcp`**: the address is still empty (Claude Code does not load
  the server until it is set), or the old `memku-api-key` plugin is installed too with the same
  address. Run `/plugin configure memku@memku`, or uninstall `memku-api-key@memku`.

## Contributing

See [AGENTS.md](AGENTS.md) for this repository's rules. The skill is generated from the Memku
source and is never edited here. Memku itself, issues about its tools included, lives at
[stackbone/memku](https://github.com/stackbone/memku).

## License

[Apache-2.0](LICENSE), the same as Memku.
