---
name: memku-index-repository
description: Reads the code repository the agent is working in and writes a few linked Memku notes about it (what it is, how it is laid out, how to run and test it, its conventions and its open areas) to the space the person names. Use when the person asks to index, document or describe this repository in Memku.
---

# Write notes about this repository

The tools named here are those of the Memku MCP server.

## What it needs

- The space to write to, as the person named it. If they named none, ask for it, and offer their personal space (me).

## Steps

1. This needs the repository open where you work, with its files to read; if there is none, say so and stop.
2. Find the space with `list_spaces`.
3. Read what explains the repository: its README and contributing guide, its agent instructions (such as AGENTS.md or CLAUDE.md), its docs, its package manifests and scripts, its CI, and the top of its source folders.
4. Never read or copy secrets: no environment files (.env and the like), keys, credentials or tokens, nor their values from anywhere else. Leave out what git already keeps well: no file listings, no commit history, no changelog.
5. Look in that space with `search` for notes about this repository already there, to update rather than write again.
6. Then, before writing anything, tell the person which notes you will write and which existing ones you will change, with a line on what each will say. When it is not the personal space, write only once they agree.
7. Write at most five short notes with `write_note`, in a folder named after the repository, one for each of these the repository has something to say about, and change the existing ones with `fetch` then `edit_note`: what it is (its purpose, who uses it, its main parts); how it is laid out (its parts and how they depend on each other, not its files); how to run and test it (the commands); its conventions (the rules a newcomer must follow); and its open areas (what is unfinished, fragile or undecided).
8. Link the notes to each other, the one on what it is to each of the others, and to the notes `search` finds in that space about the same product, team or people.
9. Then list what was written, each note with its address, and say what was left out.
