---
name: memku-brief
description: Briefs the person on what their organization’s Memku notes say about a topic (what is known, what was decided and what is still open), citing each note. Use when the person asks for a brief, a summary or what the organization knows or decided about a topic in Memku.
---

# Brief me on a topic

The tools named here are those of the Memku MCP server.

## What it needs

- The topic: what the person asked to be briefed on, in their words. If they named none, ask for it.

## Steps

1. Call `brief` with the topic as its query.
2. From the notes it answers, say what is known, what was decided and what is still open, citing each note relied on by its url. Fetch a note only when its observations are not enough.
3. Say plainly what the notes do not cover.
