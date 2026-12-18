---
description: Show where Memku's hooks are signed in, this repository's space and what a session sends; or turn session notes or automatic search on or off
argument-hint: '[session-notes on|off] [auto-search on|off] [project clear]'
allowed-tools: Bash(node:*), Bash(env:*)
---

Memku's hooks run the Memku CLI that this plugin carries (Node 22 or later). Run it with Bash,
from the session's working folder:

```
env CLAUDE_PLUGIN_OPTION_AUTO_SEARCH="${user_config.auto_search}" CLAUDE_PLUGIN_OPTION_SESSION_NOTES="${user_config.session_notes}" node "${CLAUDE_PLUGIN_ROOT}/agent/memku-agent.mjs" <command>
```

The two settings before `node` are this plugin's options, which the hooks receive too, so the CLI
answers as the hooks would.

The arguments given: `$ARGUMENTS`.

- With no arguments, run `status` and show the person what it answers, word for word.
- With `session-notes on` or `session-notes off`, `auto-search on` or `auto-search off`, or
  `project clear`, run that command, show its answer word for word, then run `status`. The
  plugin's own options (`/plugin configure memku-session-notes@memku-extras`) can turn session notes off or automatic
  search on too; for session notes, an off from either wins.
- With anything else, run nothing and list the arguments above.

If `node` is missing or below version 22, say that the hooks need Node 22 or later. If the answer
says no space is chosen or nobody is signed in, point to `/memku-session-notes:setup`.
