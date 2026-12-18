# AGENTS.md — Memku Claude plugin

The Claude plugins for [Memku](https://github.com/stackbone/memku), in two marketplaces. The root
marketplace (`memku`, `.claude-plugin/marketplace.json`) is the one submitted to Anthropic's plugin
directory: one plugin, `memku`, with the connection to Memku Cloud's single address and Memku's
skills. The `memku-extras` marketplace (`extras/`), added by hand from its URL, holds the
self-hosted plugin and the Claude Code hooks. This repository is **public**.

## Rules

- **Nothing confidential**: no prices, customer names, credentials, internal hostnames, or
  anything about infrastructure that is not already public in `stackbone/memku`. Examples use
  `memku.example.com`.
- **English** for everything: files, comments, commit messages.
- **The listed marketplace has one fixed address and no hooks.** Anthropic's directory accepts a
  listing only when everyone reaches one server address (owner decision of 2026-12-18, after the
  review sent the listing back). So `.claude-plugin/marketplace.json` lists only plugins under
  `plugins/`, and each of them reaches a fixed public address, asks nothing at install, and carries
  no hooks, commands or `userConfig`; nothing in it (skills, README) asks for or points at another
  server address. Anything that needs an address per customer or per installation, including the
  hooks (whose `setup` signs in at each organization's own address), goes in `extras/`.
  `scripts/check-portable.mjs` checks this.
- **Never invent an address.** A plugin either asks for the installation's address
  (`userConfig`) or carries one that already exists and is public.
- **The skills are generated.** `plugins/*/skills/` and `extras/plugins/*/skills/` are rendered from the Memku source
  (`packages/mcp/src/skills.ts`) and must stay byte-identical to it: never edit those files.
  Change the text in the product, then regenerate here (see Commands). Every plugin with an MCP
  connection carries the same copy; `memku-session-notes` (hooks only) carries none.
- **The hooks' program is generated too.** `extras/plugins/*/agent/memku-agent.mjs` and its
  `memku-agent.licenses.txt` are the Memku CLI's person-only bundle, built from a released product
  version by `scripts/sync-agent.mjs` into every plugin that declares hooks, and byte-identical
  to that build: never edit them. The
  hooks hold no logic of their own; `agent/hooks.json` only runs `memku hook <event> --harness
claude` from that bundle, and the `setup` and `status` commands only run its commands. A new
  product release is synced by running the script with its tag.
- **Never configure an `Authorization` header.** Claude Code never falls back to the OAuth
  sign-in once a server configures one, and it sends it even when the value behind it is empty.
  The optional API key goes in `x-api-key`, which Memku reads and Claude Code does not treat as
  authentication: empty, it counts as no key and the sign-in is offered.
- **Names are permanent.** The marketplace name (`memku`), the plugin names and the `userConfig`
  keys are what people's installs and saved values are recorded under. Change `displayName`,
  never `name`. The one exception was taken on 2026-11-30, while almost nobody had installed
  anything: the plugin then called `memku` (self-hosted, 0.2.0) became `memku-self-hosted`, and
  `memku` became the Memku Cloud plugin (1.0.0). The guide (`docs/guide.md`) tells those who installed the old
  `memku` how to move. Do not repeat it: a new variant gets a new name. On 2026-12-18 no name
  changed, but `memku-self-hosted` moved to the `memku-extras` marketplace (its installs are now
  `memku-self-hosted@memku-extras`) and the hooks left `memku` (2.0.0) for a new plugin,
  `memku-session-notes`; the guide's "Moving to the new marketplaces" says how installs move.
- **Bump `version`** in a plugin's `plugin.json` in every change that should reach people who
  installed it; with the version unchanged, `claude plugin update` keeps their old copy.
- **One portable package, for the other assistants.** `plugins/memku` also carries an
  [Agent Plugins](https://agent-plugins.org) package (`plugin.json` and `mcp.json` at its root,
  the format Cursor, Grok Build and OpenAI's plugin directory read) that shares the Claude
  plugin's `skills/`. It says what the Claude manifest beside it says: same `name`, same
  `version` (bump both), same MCP address. It declares no hooks and no headers (OpenAI's
  directory refuses both), and only the format's own fields; anything vendor-specific goes under
  `extensions` (OpenAI's listing and review fields will go in `extensions["com.openai"]`). The
  self-hosted plugin has no portable package: it needs an address asked at install.
  `.cursor-plugin/marketplace.json` lists the portable packages for grok.com's and Cursor's
  marketplace.
- **Only what Claude needs**: the MCP connection, the skills, and (in `extras/` only) the hooks
  with their `setup` and `status` commands. Everything the hooks need lives in
  `extras/plugins/<name>/agent/`, declared by the manifest's `hooks` and `commands` fields. No agents, other commands or `bin/` unless asked for (a
  top-level `bin/` also stops claude.ai and Cowork from installing a plugin, and a `hooks/`
  directory at a plugin's root would be picked up without the manifest).
- **Images**: every image or illustration this project needs (new pictures, or bringing an
  existing picture or photo to the house style) is generated with the memku-art skill, which
  calls Codex image generation (`codex` CLI signed in). Do not use another image model or service
  and do not draw illustrations by hand in SVG or CSS. The skill is in the Memku project folder at
  `../shared/skills/memku-art` (this repository is cloned inside it); read its SKILL.md first.
- Every commit is signed off (`git commit -s`). Never `git push`; commit only when asked.
- Check plugin behaviour against the current documentation at
  <https://code.claude.com/docs/en/plugins/manifest-reference.md>, not from memory, and with the
  commands below.

## Layout

```
.claude-plugin/marketplace.json   The listed marketplace (memku): plugins under plugins/, by relative path
plugins/memku/                    Memku Cloud: fixed address https://mcp.memku.io/mcp, OAuth sign-in only, skills, no hooks
plugins/memku/plugin.json         The portable package of the same plugin (Agent Plugins 1.0.0), with mcp.json
.cursor-plugin/marketplace.json   The marketplace Cursor and Grok Build read: the portable packages only
extras/.claude-plugin/marketplace.json  The memku-extras marketplace, added by URL; git-subdir sources into extras/plugins/
extras/plugins/memku-self-hosted/       Self-hosted: asks for the address and an optional API key; skills and hooks
extras/plugins/memku-session-notes/     Memku Cloud's hooks only: no MCP server, no skills
extras/plugins/<name>/agent/      The hooks (hooks.json), the setup and status commands, and the generated CLI bundle
plugins/<name>/skills/, extras/plugins/<name>/skills/  Generated, see above
scripts/sync-skill.mjs            Renders the skills from a Memku checkout, or checks them
scripts/sync-agent.mjs            Builds the CLI bundle from a Memku release tag into every plugin with hooks, or checks it
scripts/check-portable.mjs        Checks the portable packages, .cursor-plugin/marketplace.json and the listed marketplace
docs/grok-marketplace-submission.md  What to paste in grok.com's plugin submission form
docs/setup-prompt-variants.md        How the setup prompt should vary for ChatGPT, Codex, Cursor and Grok
```

A new variant with another fixed address is a new directory under `plugins/` with its own
`plugin.json`, plus an entry in the root `marketplace.json`. A variant that needs an address per
customer or hooks goes under `extras/plugins/`, with an entry in `extras/.claude-plugin/marketplace.json`
whose source is a `git-subdir` object (`url` this repository, `path` the plugin's directory, `ref`
`main`): the marketplace is added by the URL of its file, so Claude Code cannot resolve relative
paths from it. Nothing existing moves. The skill script writes the skills into every plugin
directory that has a portable manifest or an MCP server in its Claude manifest, once per directory.

## Commands

| Command                                                      | What it does                                                           |
| ------------------------------------------------------------ | ---------------------------------------------------------------------- |
| `claude plugin validate --strict .`                          | Validates the listed marketplace and its plugin's manifest             |
| `claude plugin validate --strict ./extras`                   | Validates the memku-extras marketplace                                 |
| `claude plugin validate --strict ./plugins/<name>`           | Validates one plugin, with the directory's checks listed               |
| `node scripts/sync-skill.mjs <memku checkout>`               | Regenerates the skills from the product                                |
| `node scripts/sync-skill.mjs <memku checkout> --check`       | Fails when a skill here differs from the product                       |
| `node scripts/sync-agent.mjs <memku checkout> <tag>`         | Builds the CLI bundle of a release (`v0.10.0`) into every hook plugin  |
| `node scripts/sync-agent.mjs <memku checkout> <tag> --check` | Fails when a bundle here differs from that release's build             |
| `node scripts/check-portable.mjs`                            | Checks the portable packages against the format and Claude's manifests |

Both sync scripts follow one released product version: render the skills from a checkout of the
same tag the bundle is built from, and say in `docs/guide.md` which Memku version the plugin
needs. The skill script needs Node 22.18 or later and only reads the checkout. The bundle script
needs git and pnpm (the version the product names), clones the tag from the checkout into a
temporary directory and builds there, so the checkout is only read too; the build is
reproducible. Run both checks, both validations and the portable check before every commit.

To try a change without touching your own Claude Code settings, use a throwaway configuration
directory:

```bash
export CLAUDE_CONFIG_DIR="$(mktemp -d)"
claude plugin marketplace add ./
claude plugin install memku@memku
claude plugin marketplace add ./extras
claude plugin install memku-session-notes@memku-extras
claude plugin install memku-self-hosted@memku-extras --config memku_url=https://memku.example.com
claude plugin configure memku-self-hosted@memku-extras
claude mcp list
```

`memku-extras` fetches its plugins from `main` on GitHub even when added from `./extras`, so a
change to a plugin under `extras/plugins/` is tried by installing that directory on its own
(`claude --plugin-dir ./extras/plugins/<name>`) until it is merged.

The hooks keep their sign-in and settings in the Memku CLI's folder; point `XDG_CONFIG_HOME` at a
throwaway directory too (Linux) to try them without touching yours, and look at `hook.log` there
for what each hook did.
