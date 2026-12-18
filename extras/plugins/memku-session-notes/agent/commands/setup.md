---
description: Connect Memku's hooks for this repository - sign in at your organization's own address and choose the repository's space
argument-hint: '[organization address]'
allowed-tools: Bash(node:*), Bash(env:*)
---

Set up Memku's hooks for the repository this session works in. They run the Memku CLI that this
plugin carries, which needs Node 22 or later. Run every command below with Bash, exactly as
written, from the session's working folder:

```
env CLAUDE_PLUGIN_OPTION_AUTO_SEARCH="${user_config.auto_search}" CLAUDE_PLUGIN_OPTION_SESSION_NOTES="${user_config.session_notes}" node "${CLAUDE_PLUGIN_ROOT}/agent/memku-agent.mjs" <command>
```

The two settings before `node` are this plugin's options, which the hooks receive too, so the CLI
answers as the hooks would.

Steps, stopping at the first one that fails and saying why:

1. Run `node --version`. Without Node, or below 22, tell the person to install Node 22 or later
   and stop: every hook needs it.
2. Run the CLI's `status` and read it: where it is signed in, and this repository's space.
3. If it is not signed in to the person's organization yet, sign in. The hooks sign in at the
   organization's own address, the one the person's browser shows when they open Memku; never
   at `https://mcp.memku.io`. Use the address given as an argument (`$ARGUMENTS`) when there is
   one; otherwise ask the person for it. Never guess it. Then tell the person their browser will
   open to sign in and choose what the hooks may do, and run
   `login <address> --scopes write` with a Bash timeout of 6 minutes (the CLI waits 5 minutes
   for the browser). When this machine cannot open a browser, add `--no-browser` and give the
   person the address it prints.
4. Run `whoami` to list the spaces the person reads. Ask the person which space this repository's
   notes belong to, listing those spaces; `me` (their personal space) is one of them. Never choose
   for them.
5. Run `project set <space slug>` and show the person what it answers, word for word: it says
   which space the repository now uses and, while session notes are on, what a session note sends
   and where.
6. Run `status` again and tell the person, in a few lines: the next session in this repository
   starts with who they are and what is open in that space; each coding session is kept as one
   note of their personal space unless they turn session notes off (the plugin's `session_notes`
   option, or `/memku-session-notes:status session-notes off`); in Memku Cloud each part's summary uses the
   organization's credits; automatic search on every prompt is off, and the plugin's
   `auto_search` option turns it on (its secret filter is best effort).

Never print or ask for a token or an API key in this conversation.
