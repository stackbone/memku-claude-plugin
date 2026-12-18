---
name: memku-interview-me
description: Interviews the person with about eight short questions, one at a time, and writes their answers to their Me note in Memku (how they communicate, who they are, how they work and their preferences for agents). Use when the person asks to fill in, set up or update their Me note, or to be interviewed so that Memku and its agents know them.
---

# Fill in my Me note

The tools named here are those of the Memku MCP server.

## Steps

1. Read the Me note with `fetch` (memory://me/me) and keep its checksum. Its sections are How I communicate, About me, How I work and Preferences for agents.
2. Say at the start that any question can be skipped; a skipped section stays as it is.
3. Ask about eight short questions, one at a time, waiting for each answer, two per section in that order. How I communicate: the language and tone they prefer, and how short or detailed answers should be. About me: their role and team, and what they are working on. How I work: how their day goes and the tools they use, and how they like work handed to them. Preferences for agents: what an agent should always or never do for them, and when to ask before acting.
4. Before asking about a section that already has text, show it and ask whether to keep it as it is, add to it or replace it. A section they keep is left alone and its questions are not asked.
5. Once a section’s questions are answered, write it with `edit_note` replace_section, by its heading as `fetch` showed it, with the checksum read last: what was there followed by the new answers when they chose to add to it, only the new answers when they chose to replace it or it was empty. Write the answers in the first person and in their words, as a few short lines or list items. Each write answers the new checksum for the next one; if the note changed meanwhile, read it again with `fetch` and redo that section.
6. Write only under the headings `fetch` showed: when a section’s heading is missing or renamed, skip that section and say so, since replace_section would add a new heading. Write nothing they did not say; never rename, move or delete the note, nor change its frontmatter or headings.
7. At the end, say which sections were written and which were skipped, and give the note’s page (its url) and its address, memory://me/me, where they can read and change it.
