# Memku for Claude: full guide

Everything the [README](../README.md) leaves out: every install option, signing in, API keys,
several organizations, [other assistants](#other-assistants) (Grok Bot, grok.com, ChatGPT,
Cursor and Codex), the tool list, the skills, the hooks and troubleshooting.

[Memku](https://github.com/stackbone/memku) is open source company memory for people and AI agents:
Markdown notes with observations and relations, search, and a remote MCP server. This repository
holds the Claude plugins for it, in two marketplaces:

- **`memku`**, the repository's own marketplace (`.claude-plugin/marketplace.json`), the one
  listed in Anthropic's plugin directory. It holds one plugin, `memku`, for Memku Cloud: the
  connection to `https://mcp.memku.io/mcp` and Memku's skills. Nothing is asked at install.
- **`memku-extras`**, a second marketplace in the same repository (`extras/`), which you add by
  hand from its URL. It holds `memku-self-hosted`, for an installation you run yourself, and
  `memku-session-notes`, the Claude Code hooks for Memku Cloud. Neither is part of the directory
  listing.

Between them, the plugins give Claude:

- **The connection to Memku**. No manual `claude mcp add`.
- **Memku's skills**: `memku-notes`, which teaches Claude Memku's note format (frontmatter,
  observations, relations, links) and which tool to use to record or change a note, and the
  skills for setting Memku up, a brief, a decision, a checkpoint, a session's learnings, the Me
  note interview and notes about a repository (see [The skills](#the-skills)).
- **Hooks for Claude Code** (with Memku 0.10.0 or later): a session starts with who you are and
  what is open in the repository's space, each coding session is kept as one note of your
  personal space, and, if you turn it on, each prompt searches the repository's space. See
  [Hooks](#hooks).

The hooks need **Memku 0.10.0 or later**: they are taken from that release. The skills are those
of Memku 0.16.0; `memku-setup` follows Memku's setup instructions from that version and says so
when an earlier installation has none. The connection and the `memku-notes` skill also work with
earlier versions; the hooks are not supported there.

Install the plugins for where your Memku is:

| Your Memku                                       | Plugin                | Marketplace    | Brings                                                | At install                                        |
| ------------------------------------------------ | --------------------- | -------------- | ----------------------------------------------------- | ------------------------------------------------- |
| **Memku Cloud**, at `memku.io`                   | `memku`               | `memku`        | Connection to `https://mcp.memku.io/mcp`, skills      | Nothing to enter: you sign in                     |
| **Memku Cloud**, hooks in Claude Code (optional) | `memku-session-notes` | `memku-extras` | Hooks, with their `setup` and `status` commands       | Nothing; `setup` asks your organization's address |
| **An installation you or your company run**      | `memku-self-hosted`   | `memku-extras` | Connection to `<your address>/api/mcp`, skills, hooks | Its address, and an optional API key              |

`memku` and `memku-self-hosted` can be installed side by side; see
[Both plugins together](#both-plugins-together). If you installed from this repository before
`memku` 2.0.0, see [Moving to the new marketplaces](#moving-to-the-new-marketplaces).

### Add the `memku-extras` marketplace

Claude Code adds a marketplace from the URL of its `marketplace.json`, then fetches each of its
plugins from this repository:

```bash
claude plugin marketplace add https://raw.githubusercontent.com/stackbone/memku-claude-plugin/main/extras/.claude-plugin/marketplace.json
```

Or inside a session, `/plugin marketplace add` with the same URL. The marketplace is called
`memku-extras`, so its plugins are installed as `<plugin>@memku-extras`.

## Memku Cloud

### Install in Claude Code

Once Memku is listed in Anthropic's plugin directory, install it from there (`/plugin`, then
**Discover**). Until then, or from your shell, add this repository as a marketplace and install
the plugin:

```bash
claude plugin marketplace add stackbone/memku-claude-plugin
claude plugin install memku@memku
```

Or inside a session: `/plugin marketplace add stackbone/memku-claude-plugin`, then
`/plugin install memku@memku`. Claude Code asks nothing: the address is part of the
plugin. For the hooks, install [`memku-session-notes`](#hooks) too.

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
claude plugin marketplace add https://raw.githubusercontent.com/stackbone/memku-claude-plugin/main/extras/.claude-plugin/marketplace.json
claude plugin install memku-self-hosted@memku-extras --config memku_url=https://memku.example.com
claude plugin uninstall memku@memku   # unless you also use Memku Cloud
```

Then sign in again from `/mcp` (the server is now `plugin:memku-self-hosted:memku`), or enter
your API key again with `/plugin configure memku-self-hosted@memku-extras`. Permission rules written for
`mcp__plugin_memku_memku__<tool>` now apply to Memku Cloud's tools: rename them to
`mcp__plugin_memku-self-hosted_memku__<tool>`. This was tested with Claude Code 2.1.326.

### Install in Claude Code

Add the [`memku-extras` marketplace](#add-the-memku-extras-marketplace), then install the plugin.
From your shell:

```bash
claude plugin marketplace add https://raw.githubusercontent.com/stackbone/memku-claude-plugin/main/extras/.claude-plugin/marketplace.json
claude plugin install memku-self-hosted@memku-extras
```

Or inside a session: `/plugin marketplace add` with the same URL, then
`/plugin install memku-self-hosted@memku-extras`.

Claude Code then asks two questions:

| Question          | What to enter                                                                                                              |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------- |
| **Memku address** | The address of your installation, such as `https://memku.example.com`. Required.                                           |
| **Memku API key** | Leave it empty to sign in with your Memku account. Or a key created in Memku, starting with `memku_`; the input is masked. |

Installing from the shell does not ask: pass the address with
`claude plugin install memku-self-hosted@memku-extras --config memku_url=https://memku.example.com`, or answer
later with `/plugin configure memku-self-hosted@memku-extras` in a session. The same command changes your answers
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
dialog (`/plugin configure memku-self-hosted@memku-extras`) rather than on a command line, where it would stay in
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

## Other assistants

Memku is reached the same way from any assistant that connects to a remote MCP server: by its
address, with a Memku sign-in. Which address depends on where your Memku is:

| Your Memku                                   | Address to enter                                   |
| -------------------------------------------- | -------------------------------------------------- |
| **Memku Cloud**                              | `https://mcp.memku.io/mcp`                         |
| **Self-hosted**, such as `memku.example.com` | `https://memku.example.com/api/mcp`, with the path |

A self-hosted installation is always connected by its own address, as a custom connector or
server: the listings below are for Memku Cloud. The assistant's servers make the requests, so the
installation must be public on HTTPS, as for [claude.ai](#claudeai-and-claude-desktop-1);
`localhost` and private addresses do not work.

When you sign in, choose the organization (Memku Cloud) and what the connection may do, as in
Claude: the assistant then acts as you and reaches only the spaces you can read. A custom
connector brings Memku's tools only; the `memku-notes` skill comes with a plugin, where the
assistant installs one (see [Cursor, Grok Build and Codex](#cursor-grok-build-and-codex)).

### Grok Bot

Grok Bot (xAI's bot, in its own app, Slack and Microsoft Teams) connects Memku as a custom
connector:

1. In Grok Bot, open **Connect apps > Add a custom connector**.
2. Choose **Remote HTTPS** and enter the address from the table above. Leave the HTTP headers and
   the OAuth client ID and secret empty: Grok Bot registers itself with Memku.
3. Select **Add plugin**, then sign in to Memku when asked.

A connected app is account-wide: every Bot you run uses your connection.

Memku is not listed yet in the marketplace at grok.com, which serves Grok Bot and Cursor; once it
is, install it from there instead, and the `memku-notes` skill comes with it. Grok Bot's computers
run in the United States, so notes a Bot reads are processed there.

#### On a team

- **The team marketplace.** A team admin chooses which plugins and MCP servers members may use, on
  the **Plugins & MCPs** page of the team dashboard (Enterprise teams also have an MCP allow-list).
  Add Memku there, from the marketplace once it is listed, or by importing this repository:
  **Team marketplaces > New marketplace > Import from a repository**,
  `https://github.com/stackbone/memku-claude-plugin`. Grok Bot cannot push a connector to members,
  so each member then adds Memku and signs in.
- **Connect each person, not a shared login.** A team Bot can let everyone use an app through one
  account ("Allow Shared Logins", off by default). With Memku that account is a person: everyone in
  the channel would read that person's personal space and every space that person may read, and
  Memku cannot tell who in the channel asked. Leave shared logins off for Memku, so the Bot acts as
  whoever asks, with their own connection.
- **A shared Bot, only with an API key chosen for it.** If a channel's Bot must reach Memku with one
  identity, give it an API key of a member chosen so that the key's spaces are the ones that channel
  may see, created with the least it needs (read only if it does not write). Add the connector with
  the address and an HTTP header `x-api-key` set to the key. With Memku Cloud the key is used at
  your organization's own address, the one you open Memku at, followed by `/api/mcp`: the shared
  address `https://mcp.memku.io/mcp` refuses API keys. Revoke the key in Memku when the channel no longer
  needs it.

Grok Bot does not show an MCP server's prompts, so Memku's prompts are not offered there.

### grok.com

The Grok chat app at grok.com connects Memku as a custom connector, on any Grok account:

1. Open **grok.com/connectors** and select **New Connector > Custom**.
2. Enter the address from the table above.
3. Sign in to Memku when asked.

Grok then lists Memku's tools beside its other connectors. On Grok Business and Enterprise, a team
admin adds the connector first: in **console.x.ai**, the team, **Grok Business > Connectors >
\+ Add Connector > Other**, with the same address (this needs the Team Read-Write permission). Each
member then connects it on grok.com/connectors and signs in as themselves.

Grok's marketplace lists Grok itself as "coming soon"; until then grok.com uses the custom
connector.

### ChatGPT

ChatGPT connects Memku as a custom MCP server:

1. Open **chatgpt.com/plugins**, select **+**, then **Add custom MCP server** (developer mode is not
   needed).
2. Enter the address from the table above.
3. Sign in to Memku when asked. By default ChatGPT asks you to confirm each call of a tool that
   writes.

Which plans can, according to OpenAI's help:

| Plan                      | With a custom MCP server |
| ------------------------- | ------------------------ |
| Business, Enterprise, Edu | Read and write           |
| Pro                       | Read and fetch only      |
| Plus, Go, Free            | Not listed by OpenAI     |

Custom MCP servers work on ChatGPT on the web, not in the mobile apps. Company knowledge and deep
research use Memku's `search` and `fetch` tools, which answer in the shape they expect.

On Business, admins and owners can publish Memku to the workspace as a plugin (on Enterprise and
Edu, members with the "Create plugins with MCPs" permission). Keep **Use dynamic tools** on for it: each
person's connection then lists the tools that person allowed at sign-in. With a shared snapshot,
everyone sees the tools of the connection that made it, and a member who chose read only would be
offered write tools that Memku refuses; a tool renamed in a new Memku version also fails until an
admin refreshes the plugin.

ChatGPT does not take API keys for custom servers: every person signs in. Memku is not in OpenAI's
plugin directory yet.

### Cursor, Grok Build and Codex

These coding agents install plugins, and `plugins/memku` also carries a portable package for them
(an [Agent Plugins](https://agent-plugins.org) `plugin.json` and `mcp.json` beside the Claude
manifest, with the same skills). It brings the connection and the skills, not the hooks, which
are for Claude Code only. It connects to Memku Cloud only; a self-hosted installation is
added as an MCP server by its own address, in the agent's MCP settings. In Codex, for example:

```bash
codex plugin marketplace add stackbone/memku-claude-plugin
codex plugin add memku@memku
```

Codex reads this repository's Claude marketplace, which lists `memku` only, and installs it from
there. Cursor and Grok Build read `.cursor-plugin/marketplace.json`, which lists `memku` only
too.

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

### The skills

Every skill's text is the one Memku itself publishes (its MCP prompts and the `memku-notes`
resource), copied here unchanged, and `memku` and `memku-self-hosted` carry the same copies
(`memku-session-notes` carries none: install `memku` beside it). Claude loads each one
on its own when the request fits; you can also call it by name, as `/memku:<skill>` or
`/memku-self-hosted:<skill>`.

| Skill                    | What it does                                                                                                                                        |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `memku-notes`            | How to write a Memku note and which tool to use for what; Claude reads it before writing a note                                                     |
| `memku-setup`            | Sets Memku up with you: makes sure it is connected and follows Memku's setup instructions (`get_setup_guide`), one step at a time                   |
| `memku-interview-me`     | Interviews you with about eight short questions, one at a time, and writes your answers to your Me note (`memory://me/me`)                          |
| `memku-checkpoint`       | Saves where the current piece of work stands (decided, in progress, next, open questions) to one note, by default in your personal space            |
| `memku-index-repository` | Reads the repository Claude is working in and writes a few linked notes about it (what it is, layout, how to run and test it) to the space you name |
| `memku-brief`            | Briefs you on what the organization's notes say about a topic, citing each note                                                                     |
| `memku-record-decision`  | Records a decision as one observation on the note it belongs in                                                                                     |
| `memku-close-session`    | Saves the decisions, facts, open questions and follow-ups of the conversation worth keeping                                                         |

`interview-me`, `checkpoint` and `index-repository` come with Memku 0.10.0; the Me note the
interview fills exists from that version too.

`memku-notes` says how to write a Memku note and which tool to use for what: `remember` for one
decision or fact, `edit_note` to add or change part of a note, `write_note` to start or replace
one, `send_transcript` to keep a meeting's transcript, `send_email_thread` and `send_chat_day` to
keep an email thread or a chat channel's day. It also tells Claude when to look in Memku, to read
your Me note, to save unasked only to your personal space, to link the note it writes to the notes
it found, and to add the `toLink` candidates and the suggested relations it agrees with.

## Hooks

The hooks come in two plugins of the [`memku-extras` marketplace](#add-the-memku-extras-marketplace):
`memku-session-notes` for Memku Cloud, installed beside `memku`, and `memku-self-hosted`, which
carries them with its connection. The `memku` plugin itself has no hooks from version 2.0.0. For
Memku Cloud:

```bash
claude plugin marketplace add https://raw.githubusercontent.com/stackbone/memku-claude-plugin/main/extras/.claude-plugin/marketplace.json
claude plugin install memku-session-notes@memku-extras
```

The hooks need **Memku 0.10.0 or later** and **Node 22 or later** on your `PATH`: every hook runs the Memku CLI's commands for
people, which the plugin carries as one file (`agent/memku-agent.mjs`, built from the Memku
release named in its first line, Apache-2.0, with the licenses of what it holds in
`agent/memku-agent.licenses.txt`). The hooks run in Claude Code only (the terminal, the IDE
extensions and the desktop app's Code tab).

Every hook fails open: without a space chosen for the repository, without a sign-in, in a
subagent, on any error or past its deadline it prints nothing and Claude Code goes on. Why a hook
did nothing is kept in `hook.log` in the Memku CLI's settings folder, and
`/memku-session-notes:status` (or `/memku-self-hosted:status`) shows the last run of each.

### Set up

Run `/memku-session-notes:setup` (or `/memku-self-hosted:setup`) in a session in the repository. It:

1. Checks Node.
2. Signs the hooks in with the Memku CLI's browser sign-in, once per machine: your browser opens
   your Memku, where you sign in and allow reading and writing. With Memku Cloud the hooks sign
   in at **your organization's own address**, the one your browser shows when you open Memku,
   not at `https://mcp.memku.io/mcp`: `/memku-session-notes:setup` asks for it. With the self-hosted plugin they
   use the address you entered at install. The sign-in is kept in the CLI's `credentials.json`
   (mode 600) in `~/.config/memku` on Linux, `~/Library/Application Support/memku` on macOS or
   `%APPDATA%\memku` on Windows, and is shared by every repository on the machine. It is separate
   from the MCP connection's sign-in in `/mcp`.
3. Asks which of your spaces the repository belongs to and keeps your answer in the same folder
   (`projects.json`), keyed by the repository's remote, so other clones and worktrees of it find
   it. Nothing is written to the repository, and a repository never chooses its own space.

With the self-hosted plugin and an **API key** entered at install, the hooks use that key, sent
only to the address entered with it, and need no sign-in; `/memku-self-hosted:setup` still asks
for the space (it signs in to read your spaces, or tells you how to store the key for the CLI
yourself).

`/memku-session-notes:status` (or `/memku-self-hosted:status`) shows where the hooks are signed
in, the repository's space, the person, whether session notes and automatic search are on and
why, and the last session start, prompt search and session capture. `status session-notes off`,
`auto-search on` and the like change the CLI's own switches; `project clear` forgets the
repository's space.

### What each hook does

| Claude Code event       | What happens                                                                                                                                                                                                                                                               |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Session start           | Adds, as reference data, who you are (name, organization, the start of your Me note) and what is open in the repository's space: current decisions, action items by due date and open questions, with their addresses, at most 6,000 characters. A line tells you its size |
| Prompt (off by default) | With automatic search on, searches the repository's space with the words of your prompt and adds at most 5 notes (3,000 characters), each once per session. A line tells you how many and their size                                                                       |
| Compaction, session end | Hands the session's new turns to a background upload that adds them as a part of the session's note. Prints nothing                                                                                                                                                        |

### Session notes

**On by default** wherever the repository has a space chosen and you are signed in. Each coding
session is kept as **one note of your personal space**, under `Sessions/<repository>/`
(`type: session`), which only you read; it grows by a part at each compaction and when the session
ends, and each part of at least 2,000 characters gets its own summary. Sharing it with a team is
a separate step of yours.

- **What is sent:** your prompts, Claude's answers, and the names of the tools it used with the
  files they touched. Never a tool's output, thinking, images, system reminders, slash commands
  or subagents' work. A first part with fewer than 3 prompts keeps nothing.
- **`<private>…</private>`:** text you write inside such a block is dropped by the installation
  before anything is stored, indexed, sent to a model or logged. A block left open runs to the end
  of its part.
- **Secrets:** what looks like a secret (keys, tokens, passwords in URLs, values assigned to a
  name that says secret, password, token or key) is redacted before upload, best effort: a secret
  of no known shape written as ordinary words is not caught.
- **Not captured:** subagents, headless and unattended runs (`claude -p`, the SDKs, GitHub
  Actions).
- **Cost:** your installation's chat model summarises each part; in Memku Cloud each part's
  summary uses your organization's credits.
- **Off:** set the plugin's **Keep coding sessions as notes** option (`session_notes`) to off
  with `/plugin configure memku-session-notes@memku-extras` (or `memku-self-hosted@memku-extras`),
  or run `/memku-session-notes:status session-notes off`. An off from either wins. Turns of a session captured while it is off are skipped, never sent later.

### Automatic search

**Off by default.** Turn it on with the plugin's **Search Memku with every prompt** option
(`auto_search`), with `/plugin configure memku-session-notes@memku-extras`, or with
`/memku-session-notes:status auto-search on`.
On, the words of each prompt you send go to your Memku installation as a search of the
repository's space. Text inside `<private>…</private>` is never searched.

Its secret filter is **best effort, not a guarantee**: it skips a prompt that names a secret
(password, token, API key, credentials, seed phrase and the like) and leaves out words that look
like one (anything with digits, assignments, paths, long or mixed-case strings, code blocks), but
it cannot recognise every secret: a passphrase or seed words are ordinary words. Leave it off if
your prompts may carry secrets that look like plain words.

### Options

| Option          | Title in `/plugin configure`   | Default | Effect                                              |
| --------------- | ------------------------------ | ------- | --------------------------------------------------- |
| `auto_search`   | Search Memku with every prompt | off     | Searches the repository's space with every prompt   |
| `session_notes` | Keep coding sessions as notes  | on      | Off stops session notes, whatever the CLI's setting |

## Both plugins together

`memku` and `memku-self-hosted` can be installed at the same time, for someone who uses Memku Cloud and
a self-hosted installation. Each plugin has its own server (`plugin:memku:memku` and
`plugin:memku-self-hosted:memku`) at its own address, each with its own sign-in, so neither hides the other:
Claude Code only merges servers that share an address. Each also carries a copy of the
`memku-notes` skill (`/memku:memku-notes` and `/memku-self-hosted:memku-notes`); the two copies are
identical, as are the other skills.

`memku-self-hosted` carries the [hooks](#hooks), and so does `memku-session-notes`. With both
installed, Claude Code runs each plugin's hooks and a session starts with Memku's context twice.
The hooks share one set of CLI settings (the sign-ins, the repository's space and the capture
state), so a session is still kept as one note, but you may prefer to keep only one of the two
enabled per machine (`claude plugin disable memku-session-notes@memku-extras`).

## Moving to the new marketplaces

Up to `memku` 1.1.0 the `memku` marketplace held both plugins, each with the hooks. From `memku`
2.0.0 the `memku` marketplace holds only the Memku Cloud plugin, without hooks, and the hooks and
the self-hosted plugin are in `memku-extras`. The hooks' sign-in and the spaces chosen for your
repositories are kept by the Memku CLI, not by the plugin, so nothing has to be set up again.

**Memku Cloud, keeping the hooks.** Update `memku`, then add `memku-extras` and install the hooks:

```bash
claude plugin marketplace update memku
claude plugin update memku@memku
claude plugin marketplace add https://raw.githubusercontent.com/stackbone/memku-claude-plugin/main/extras/.claude-plugin/marketplace.json
claude plugin install memku-session-notes@memku-extras
```

The commands are now `/memku-session-notes:setup` and `/memku-session-notes:status`. If you had
changed the `auto_search` or `session_notes` option, set it again with
`/plugin configure memku-session-notes@memku-extras`: options are kept per plugin. Without
`memku-session-notes`, updating `memku` simply ends the hooks.

**Self-hosted.** `memku-self-hosted@memku` gets no more updates. Install it again from
`memku-extras`, with the same address:

```bash
claude plugin uninstall memku-self-hosted@memku
claude plugin marketplace add https://raw.githubusercontent.com/stackbone/memku-claude-plugin/main/extras/.claude-plugin/marketplace.json
claude plugin install memku-self-hosted@memku-extras --config memku_url=https://memku.example.com
```

The server keeps its name (`plugin:memku-self-hosted:memku`), so permission rules still apply.
Sign in again from `/mcp` if asked, or enter your API key again with
`/plugin configure memku-self-hosted@memku-extras`. When you no longer use Memku Cloud either,
remove the old marketplace: `claude plugin marketplace remove memku`.

## Update

```bash
claude plugin marketplace update memku
claude plugin update memku@memku
claude plugin marketplace update memku-extras
claude plugin update memku-session-notes@memku-extras   # or memku-self-hosted@memku-extras
```

Restart Claude Code to apply it. The answers you gave at install are kept.

## Remove

```bash
claude plugin uninstall memku@memku
claude plugin marketplace remove memku
claude plugin uninstall memku-session-notes@memku-extras   # or memku-self-hosted@memku-extras
claude plugin marketplace remove memku-extras
```

Removing the marketplace also uninstalls its plugins. To end the sign-in itself, use **Clear
authentication** on the server in `/mcp` before uninstalling, and revoke the connection (or
delete the API key) in Memku.

The hooks' own sign-in and the spaces chosen for your repositories stay in the Memku CLI's
settings folder (see [Set up](#set-up)) after uninstalling: revoke that connection in Memku, and
delete `credentials.json` and `projects.json` there.

## Troubleshooting

- **No Memku line when a session starts**: run `/memku-session-notes:status` (or
  `/memku-self-hosted:status`); without either plugin there are no hooks. It says whether the repository
  has a space, whether the hooks are signed in and why the last session start printed nothing.
  The installation must run Memku 0.10.0 or later, and `node --version` must be 22 or later.
- **The hooks' sign-in expired or was revoked**: the `status` command says to sign in again; run
  `/memku-session-notes:setup` (or `/memku-self-hosted:setup`).
- **`/memku:setup` or `/memku:status` is gone**: from `memku` 2.0.0 the hooks are in
  `memku-session-notes`; see [Moving to the new marketplaces](#moving-to-the-new-marketplaces).
- **Session notes are missing**: a first part with fewer than 3 prompts keeps nothing, and
  headless runs and subagents are never captured. The `status` command shows the last capture.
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
  sent: enter a valid key, or clear it, with `/plugin configure memku-self-hosted@memku-extras`.
- **"URL is unset or invalid"**: the address is empty or has no `https://`.
- **The connection fails although the address opens in a browser**: it probably carries a path;
  see [The address](#the-address).
- **The self-hosted server is missing from `/mcp`**: the address is still empty (Claude Code does not load
  the server until it is set), or the old `memku-api-key` plugin is installed too with the same
  address. Run `/plugin configure memku-self-hosted@memku-extras`, or uninstall `memku-api-key@memku`.
