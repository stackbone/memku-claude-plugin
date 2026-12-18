# Submission to grok.com's marketplace

What to enter in the form at <https://grok.com/marketplace/submit-a-plugin>, which lists plugins
for Grok Bot and Cursor (and Grok, marked "coming soon"). The form was read on 2026-12-04; it
states no character limits. Submitting it accepts Cursor's
[Publisher Terms](https://cursor.com/marketplace-publisher-terms): read them first.

Before submitting, the branch that adds `.cursor-plugin/marketplace.json` and the portable package
(`plugins/memku/plugin.json`, `plugins/memku/mcp.json`) must be merged to `main`: the reviewers read
the repository as it is there.

## 01 You and your organization

| Field               | Value                                                                    |
| ------------------- | ------------------------------------------------------------------------ |
| First name          | The submitter's                                                          |
| Last name           | The submitter's                                                          |
| Work email          | The submitter's work address                                             |
| Organization        | Stackbone                                                                |
| Organization handle | `stackbone` (the form asks for one that is unique, lowercase, no spaces) |

## 02 The plugin

**MCP server URL or public GitHub repository**

```text
https://github.com/stackbone/memku-claude-plugin
```

The repository rather than the bare address, so the listing carries the skills as well as the
connection. Its `.cursor-plugin/marketplace.json` lists one plugin, `memku`, at `plugins/memku`:
an Agent Plugins package whose `mcp.json` points at `https://mcp.memku.io/mcp` and whose `skills/`
holds `memku-notes`. The self-hosted plugin and the hooks of the same repository (under `extras/`) are not listed. If the reviewers
ask for an address instead, it is `https://mcp.memku.io/mcp`.

**Logo URL**

```text
https://raw.githubusercontent.com/stackbone/memku-claude-plugin/main/plugins/memku/.claude-plugin/icon.png
```

The form takes a URL, not an upload. That file is the plugin's icon: a 1024 × 1024 PNG, the dark
green Memku flower on an opaque white square, which matches the form's "A square SVG or PNG on a
background plate". It is on `main` already. The repository has no SVG logo.

**Website** (optional)

```text
https://memku.io
```

**What it does**: the form's preview asks for "a line or two"; use the short text, and the long one
if the field takes more.

Short:

> Company memory for your agents: search, read and write your organization's Markdown notes in
> Memku Cloud, with each person's own permissions.

Long:

> Memku is open source company memory for people and AI agents: Markdown notes with observations
> and relations, organized in spaces, with search and a knowledge graph. This plugin connects the
> agent to Memku Cloud at `https://mcp.memku.io/mcp`. The person signs in with their Memku account
> and chooses the organization and what the connection may do (read only, read and write, or with
> administration); the agent then acts as that person and reaches only the spaces they can read.
>
> The agent can find what the organization knows (`search`, `brief`, `fetch`), list decisions,
> action items and other statements across notes, record a decision or fact (`remember`), write
> and edit notes, and keep a meeting's transcript as a meeting note. The plugin also carries the
> `memku-notes` skill, which teaches the agent Memku's note format and which tool to use to record
> or change a note. Memku's code is Apache-2.0 at https://github.com/stackbone/memku.

**Where should it be listed?**: **Grok Bot** and **Cursor**. Tick **Grok** too if the form lets it
be ticked; it is marked "coming soon".

## 03 Review

**How to test it**

The reviewers need a Memku Cloud account in an organization with some notes: a demo organization
holding the sample notes of a fictional company (Corvane, an appointment booking app), which the
steps below ask about. Before submitting, replace the bracketed parts with the reviewer account and
the organization's name. Do not put the password in this repository.

> 1. Install Memku from the listing (in Cursor, or in Grok Bot), or add it as a custom connector:
>    Remote HTTPS, `https://mcp.memku.io/mcp`, no headers, no OAuth client ID.
> 2. When asked to sign in, use the reviewer account [email and password]. On Memku's consent
>    screen choose the organization [name] and "Read and write".
> 3. Ask: "Which Memku spaces can I reach?" The agent calls `whoami` and `list_spaces` and lists
>    the spaces, including the personal space ("me").
> 4. Ask: "What does Memku know about the 2027 pricing change?" The agent calls `brief` or
>    `search`, then `fetch`, and answers from the notes, with links to them: prices move to 12 EUR
>    per seat a month, annual plans get two months free, and existing customers keep their price
>    until 1 July 2027, with the open questions and the action items due in December.
> 5. Ask: "Remember in my personal Memku space that the marketplace review ran today." The agent
>    calls `remember` and answers the note it wrote. Open https://memku.io, sign in with the same
>    account and find the note in the personal space.
> 6. Ask: "Read that note back." The agent calls `fetch` and quotes it.
> 7. Negative checks: before signing in, the tools are not available and the server answers 401
>    with its OAuth metadata. A connection made with "Read only" lists no write tools, so the agent
>    cannot remember anything through it.
>
> Every call acts as the signed-in person: a space that person cannot read answers "not found".

**"I've tested it locally and in the app, and it works as expected."**: tick it only after the
steps above have been run in Grok Bot and in Cursor, from this repository.
