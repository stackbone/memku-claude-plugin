# Memku for Claude: full guide

Everything the [README](../README.md) leaves out: every install option, signing in, API keys,
several organizations, the tool list and troubleshooting.

[Memku](https://github.com/stackbone/memku) is open source company memory for people and AI agents:
Markdown notes with observations and relations, search, and a remote MCP server. This repository
is the Claude marketplace for it. Installing one of its plugins gives Claude:

- **The connection to Memku**. No manual `claude mcp add`.
- **The `memku-notes` skill**, which teaches Claude Memku's note format (frontmatter,
  observations, relations, links) and which tool to use to record or change a note.

There are two plugins. Install the one for where your Memku is:

| Your Memku                                                | Plugin              | Connects to                | At install                           |
| --------------------------------------------------------- | ------------------- | -------------------------- | ------------------------------------ |
| **Memku Cloud**, at `memku.io`                            | `memku`             | `https://mcp.memku.io/mcp` | Nothing to enter: you sign in        |
| **An installation you or your company run** (self-hosted) | `memku-self-hosted` | `<your address>/api/mcp`   | Its address, and an optional API key |

Both can be installed side by side; see [Both plugins together](#both-plugins-together).

## Memku Cloud

### Install in Claude Code

Add this repository as a marketplace, then install the plugin. From your shell:

```bash
claude plugin marketplace add stackbone/memku-claude-plugin
claude plugin install memku@memku
```

Or inside a session: `/plugin marketplace add stackbone/memku-claude-plugin`, then
`/plugin install memku@memku`. Claude Code asks nothing: the address is part of the
plugin.

### Sign in

Start a session, run `/mcp`, pick the Memku Cloud server (`plugin:memku:memku`) and
authenticate. Your browser opens Memku, where you sign in and, on the consent screen, choose the
organization this connection reaches and what it may do: read only, read and write, or with
administration (see [Tools](#tools)). Claude Code keeps the token and renews it. From a shell,
`claude mcp login plugin:memku:memku` does the same.

Claude acts as you: it reaches only the spaces you can read in that organization, and gets "not
found" for the rest.

Memku Cloud takes no API key at this address: a key is refused with "API keys are used at the
organization's own address, not at this one." The plugin therefore offers none.

### More than one organization

One connection reaches one organization, the one chosen at sign-in. To change it, use **Clear
authentication** on the server in `/mcp` and sign in again.

To reach a second organization at the same time, add a second connection in Claude Code with a
name of your own, then sign in to it from `/mcp` and choose the other organization:

```bash
claude mcp add --transport http memku-acme https://mcp.memku.io/mcp
```

Claude Code counts a server you add yourself as the same server as a plugin's when both have the
same address, and keeps only yours: once you add one, the plugin's connection
(`plugin:memku:memku`) no longer appears in `/mcp`. So add one connection per
organization, the first one included (for example `memku-acme` and `memku-globex`); connections
you add yourself are kept side by side. The plugin still brings the skill. Removing your
connections (`claude mcp remove <name>`) brings the plugin's back. This was tested with Claude
Code 2.1.326.

### claude.ai and Claude Desktop

In claude.ai chat, Claude Desktop and Cowork, connect Memku Cloud as a custom connector until the
plugin is in Anthropic's directory:

1. Open **Settings > Connectors > Add custom connector**.
2. Paste `https://mcp.memku.io/mcp`.
3. Sign in to Memku when asked, and choose the organization and what the connection may do.

Memku's server also publishes the `memku-notes` skill to its clients as the resource
`skill://memku-notes/SKILL.md`, so a connector gets the same guidance without the plugin.

#### Project instructions

The plugin's skill does not run in these chats, so whether Claude looks in Memku or saves to it
is up to Claude. To make it the habit, create a **Project** in claude.ai (Claude Desktop shows
the same Projects) and paste this into its **Project instructions**; every chat in the Project
follows it. To apply it to all your chats instead, paste it into your personal instructions for
Claude in **Settings**.

```text
Memku, connected here as a connector, is my organization's shared memory. In every chat:

- At the start, read my Me note (memory://me/me) with fetch, if there is one, and follow it.
- When I bring up a topic the organization may know about (a project, a customer, a person,
  a decision, a meeting), call brief or search in Memku before answering from memory.
- When an answer uses a note, cite it by the url Memku gives for it.
- When I say something I will want again (a decision, a preference, a fact about my work),
  save it without being asked to my personal space (me) with remember, and say in one line
  what you saved and where. Never save the conversation itself.
- Write to any other space only when I ask.
- When you write a note, link it to the related notes brief or search found, and to the notes
  of the people, projects and topics it names.
```

## Self-hosted Memku

The `memku-self-hosted` plugin is for a Memku installation you or your company run. You need its address, the
one you open Memku at in a browser, such as `https://memku.example.com`.

### If you installed `memku` for your own installation

Up to version 0.2.0, the plugin called `memku` was this one, for a self-hosted installation. From
version 1.0.0, `memku` is the Memku Cloud plugin and this one is called `memku-self-hosted`. When
you update (`claude plugin marketplace update memku`, then `claude plugin update memku@memku`),
your `memku@memku` becomes the Memku Cloud plugin: its server keeps the name
`plugin:memku:memku` but now connects to `https://mcp.memku.io/mcp` and asks you to sign in to
Memku Cloud. The address you entered is no longer used: it stays saved under `memku@memku`, and
nothing reads it. To keep reaching your installation:

```bash
claude plugin install memku-self-hosted@memku --config memku_url=https://memku.example.com
claude plugin uninstall memku@memku   # unless you also use Memku Cloud
```

Then sign in again from `/mcp` (the server is now `plugin:memku-self-hosted:memku`), or enter
your API key again with `/plugin configure memku-self-hosted@memku`. Permission rules written for
`mcp__plugin_memku_memku__<tool>` now apply to Memku Cloud's tools: rename them to
`mcp__plugin_memku-self-hosted_memku__<tool>`. This was tested with Claude Code 2.1.326.

### Install in Claude Code

Add this repository as a marketplace, then install the plugin. From your shell:

```bash
claude plugin marketplace add stackbone/memku-claude-plugin
claude plugin install memku-self-hosted@memku
```

Or inside a session: `/plugin marketplace add stackbone/memku-claude-plugin`, then
`/plugin install memku-self-hosted@memku`.

Claude Code then asks two questions:

| Question          | What to enter                                                                                                              |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------- |
| **Memku address** | The address of your installation, such as `https://memku.example.com`. Required.                                           |
| **Memku API key** | Leave it empty to sign in with your Memku account. Or a key created in Memku, starting with `memku_`; the input is masked. |

Installing from the shell does not ask: pass the address with
`claude plugin install memku-self-hosted@memku --config memku_url=https://memku.example.com`, or answer
later with `/plugin configure memku-self-hosted@memku` in a session. The same command changes your answers
afterwards.

#### Sign in

With the key left empty, start a session, run `/mcp`, pick the Memku server
(`plugin:memku-self-hosted:memku`) and authenticate. Your browser opens Memku, where you sign in and choose
what this connection may do (see [Tools](#tools)). Claude Code keeps the token and renews it.
From a shell, `claude mcp login plugin:memku-self-hosted:memku` does the same.

Claude acts as you: it reaches only the spaces you can read, and gets "not found" for the rest.

#### With an API key instead

For a machine with no browser, or a connection that should not depend on a person's sign-in,
create an API key in Memku and enter it as the **Memku API key**. Claude Code then connects with
the key and there is nothing to sign in to. The key decides what Claude may reach and do.

The key is stored in your system's secure storage, not in `settings.json`, and is sent in the
`x-api-key` header only to the address you entered. Because it is a secret, enter it in the
dialog (`/plugin configure memku-self-hosted@memku`) rather than on a command line, where it would stay in
your shell history. To go back to signing in, clear the key in the same dialog.

#### Why the key goes in `x-api-key`

Claude Code decides how to authenticate a server from its configuration: when an
`Authorization` header is configured it uses that header and never falls back to the OAuth
sign-in, and it sends the header even when the value behind it is empty. An optional key in
`Authorization` would therefore break the sign-in for everyone who leaves it empty. Memku also
reads a key from `x-api-key`, a header Claude Code does not treat as authentication, so the
plugin always sends that one: an empty `x-api-key` counts as no key, the server asks for a
sign-in, and `/mcp` offers it. This was tested with Claude Code 2.1.326.

Earlier versions of this marketplace had a second plugin, `memku-api-key`, for the key. It is
gone: if you installed it, run `claude plugin uninstall memku-api-key@memku`, then install
`memku-self-hosted` and enter the key there.

#### The address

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

### claude.ai and Claude Desktop

The plugin's connection is for Claude Code: the terminal, the IDE extensions and the desktop
app's Code tab. In claude.ai chat and Cowork a plugin's MCP server is
not loaded when its URL comes from a value asked at install, as this one does, so connect your
installation there as a custom connector:

1. Open **Settings > Connectors > Add custom connector**.
2. Paste your installation's MCP address, this time **with** the path:
   `https://memku.example.com/api/mcp`.
3. Sign in to Memku when asked and choose what the connection may do.

Anthropic's servers make those requests, so the installation must be public, on HTTPS with a valid
certificate, and reach `/api/mcp`, `/api/auth/*` and `/.well-known/oauth-*` with no extra
authentication in front. `localhost` does not work there. Memku's server also publishes the
`memku-notes` skill to its clients as the resource `skill://memku-notes/SKILL.md`, so a
connector gets the same guidance without the plugin.

To have Claude look in Memku and save to it in every chat, paste the
[Project instructions](#project-instructions) into a Project, as for Memku Cloud.

## What the plugins give

### Tools

The tools come from the server, so the list follows its version; Memku Cloud and a self-hosted
installation of the same version have the same tools. A connection lists only
the tools it was allowed: you choose at sign-in (or when creating the key) between reading,
reading and writing (the default), and administration on top of writing.

| The connection allows    | Tools                                                                                                                                                                                                                                                |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Read (`mcp:read`)        | `whoami`, `list_spaces`, `search`, `brief`, `fetch`, `build_context`, `list_notes`, `list_recent_activity`, `list_note_revisions`, `read_note_revision`, `list_statements`, `statement_history`, `list_tasks`, `list_files`, `get_file_download_url` |
| Write (`mcp:write`)      | `write_note`, `edit_note`, `remember`, `move_note`, `delete_note`, `upload_file`, `send_transcript`, `send_email_thread`, `send_chat_day`                                                                                                            |
| Administer (`mcp:admin`) | `create_space`, `update_space`, `delete_space`, `list_space_grants`, `grant_space`, `revoke_space_grant`, `rename_file`, `delete_file`                                                                                                               |

`send_transcript` keeps a meeting's transcript: it takes the whole text, one meeting per call,
with the notetaker's id for the meeting as externalId, and Memku keeps the text as the original of
a new meeting note and writes its summary. A self-hosted installation has it from Memku 0.5.1.

`send_email_thread` and `send_chat_day` keep what people wrote to each other, for a routine or
when the person asks to keep an email thread or a day of a chat channel. `send_email_thread` takes
one thread per call: its mailbox, the mail service's threadId, the subject, the participants and
the messages. `send_chat_day` takes one channel's messages of one day per call: the service, the
workspace's and the channel's stable ids, the day and its time zone, the participants and the
messages (a direct or group conversation counts as a channel). Each message is its id at the
service, when it was sent, the sender's display name and its text as plain text, without
attachments, quoted earlier messages or signatures; messages from bots are left out. They take no
space: the note always goes to the person's personal space. A thread is one note, and a channel's
day is one note; a later call for the same thread or day adds only the messages the note does not
hold yet, told by their ids, so sending one again is safe. A call that is too long is refused:
send the same messages over several calls, oldest first. Memku writes the note's summary, and the
messages, kept as its original, are found by `search`. Never write emails or chat messages into a
note with `write_note`. A self-hosted installation has both from Memku 0.10.0.

These notes are kept by Memku: `write_note`, `edit_note`, `remember` and `move_note` are refused
on them (`NOTE_LOCKED`), and only `delete_note` works. When a change is refused this way, Claude
should not retry it, and should tell the person the note is kept by Memku from the messages sent
to it; it changes when more of them are sent.

`write_note`, `remember` and `edit_note` answer `toLink` when they changed the note: at most five
notes of its space it may relate to and does not link yet, each with why. They are candidates,
not relations. `fetch` and `build_context` also show the relations the model suggested
(`suggested`), where a chat model is configured; they are not written in any note until someone
writes them. A self-hosted installation has both from Memku 0.6.0.

Every tool names the space it acts on, and every call is checked again on the server. In Claude
Code a tool's full name is `mcp__plugin_memku_memku__<tool>` with Memku Cloud and
`mcp__plugin_memku-self-hosted_memku__<tool>` with the self-hosted plugin; use that form in permission rules.

### The skill

`memku-notes` (`/memku:memku-notes` or `/memku-self-hosted:memku-notes`) says how to write a Memku note and which tool to use for
what: `remember` for one decision or fact, `edit_note` to add or change part of a note,
`write_note` to start or replace one, `send_transcript` to keep a meeting's transcript,
`send_email_thread` and `send_chat_day` to keep an email thread or a chat channel's day. It also
tells Claude to link the note it writes to the notes it found, to name people, projects and
topics that have a note with a link to it, and to add the `toLink` candidates and the suggested
relations it agrees with. Claude loads it on its own before writing a note. Its text is the one Memku itself publishes, copied here
unchanged.

## Both plugins together

`memku` and `memku-self-hosted` can be installed at the same time, for someone who uses Memku Cloud and
a self-hosted installation. Each plugin has its own server (`plugin:memku:memku` and
`plugin:memku-self-hosted:memku`) at its own address, each with its own sign-in, so neither hides the other:
Claude Code only merges servers that share an address. Each also carries a copy of the
`memku-notes` skill (`/memku:memku-notes` and `/memku-self-hosted:memku-notes`); the two copies are
identical.

## Update

```bash
claude plugin marketplace update memku
claude plugin update memku@memku   # or memku-self-hosted@memku
```

Restart Claude Code to apply it. The answers you gave at install are kept.

## Remove

```bash
claude plugin uninstall memku@memku   # or memku-self-hosted@memku
claude plugin marketplace remove memku
```

Removing the marketplace also uninstalls its plugins. To end the sign-in itself, use **Clear
authentication** on the server in `/mcp` before uninstalling, and revoke the connection (or
delete the API key) in Memku.

## Troubleshooting

- **`memku@memku` now asks to sign in to Memku Cloud instead of reaching your installation**:
  `memku` is the Memku Cloud plugin from version 1.0.0; see
  [If you installed `memku` for your own installation](#if-you-installed-memku-for-your-own-installation).
- **Memku Cloud needs authentication**: run `/mcp` and sign in. An API key does not work at
  `https://mcp.memku.io/mcp`.
- **The Memku Cloud server is missing from `/mcp`**: a server you added yourself has the same
  address, `https://mcp.memku.io/mcp`, and Claude Code keeps that one instead; see
  [More than one organization](#more-than-one-organization). `claude mcp list` shows it.
- **The self-hosted server needs authentication**: with no API key, run `/mcp` and sign in. With a key, the
  server refused it (mistyped, revoked or expired), and signing in does not help while the key is
  sent: enter a valid key, or clear it, with `/plugin configure memku-self-hosted@memku`.
- **"URL is unset or invalid"**: the address is empty or has no `https://`.
- **The connection fails although the address opens in a browser**: it probably carries a path;
  see [The address](#the-address).
- **The self-hosted server is missing from `/mcp`**: the address is still empty (Claude Code does not load
  the server until it is set), or the old `memku-api-key` plugin is installed too with the same
  address. Run `/plugin configure memku-self-hosted@memku`, or uninstall `memku-api-key@memku`.
