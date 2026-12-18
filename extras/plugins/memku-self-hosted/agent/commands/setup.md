---
description: Connect Memku's hooks for this repository - sign in to your installation and choose the repository's space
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

The installation's address is the one entered when the plugin was installed:
`${user_config.memku_url}`. If it is empty, tell the person to enter it with
`/plugin configure memku-self-hosted@memku-extras` and stop.

Steps, stopping at the first one that fails and saying why:

1. Run `node --version`. Without Node, or below 22, tell the person to install Node 22 or later
   and stop: every hook needs it.
2. Run the CLI's `status` and read it: where it is signed in, and this repository's space.
3. If it is not signed in to that address yet, sign in: tell the person their browser will open
   to sign in and choose what the hooks may do, then run
   `login ${user_config.memku_url} --scopes write` with a Bash timeout of 6 minutes (the CLI
   waits 5 minutes for the browser). When this machine cannot open a browser, add `--no-browser`
   and give the person the address it prints. A person who would rather use an API key runs
   `login ${user_config.memku_url} --api-key` themselves, in a terminal of their own, where the
   key is typed and never shown; give them the full command, with the path above.
4. Run `whoami --url ${user_config.memku_url}` to list the spaces the person reads. Ask the
   person which space this repository's notes belong to, listing those spaces; `me` (their
   personal space) is one of them. Never choose for them.
5. Run `project set <space slug> --url ${user_config.memku_url}` and show the person what it
   answers, word for word: it says which space the repository now uses and, while session notes
   are on, what a session note sends and where.
6. Run `status` again and tell the person, in a few lines: the next session in this repository
   starts with who they are and what is open in that space; each coding session is kept as one
   note of their personal space unless they turn session notes off (the plugin's `session_notes`
   option, or `/memku-self-hosted:status session-notes off`); the installation's own chat model
   summarises each part; automatic search on every prompt is off, and the plugin's `auto_search`
   option turns it on (its secret filter is best effort).

Never print or ask for a token or an API key in this conversation.
