---
name: memku-record-decision
description: Records a decision in Memku as one observation on the note it belongs in. Use when the person asks to record, log or save a decision in Memku.
---

# Record a decision

The tools named here are those of the Memku MCP server.

## What it needs

- The decision: what was decided, as the person stated it, and why if they said. If it is not clear which decision they mean, ask.
- Where it belongs, if the person named it: a note’s address or title, or a space. Do not ask for it up front.

## Steps

1. Use `remember` with category decision and the decision as its content, on one line.
2. When where it belongs was given, save it there (`list_spaces` gives a space’s id). Otherwise find the note it belongs in first with `brief` or `search`; if none fits, name a new note after its subject in the space the decision concerns, and ask when that space is unclear.
3. Put why it was decided, if that was said, as its context.
4. Then answer with the note’s address.
