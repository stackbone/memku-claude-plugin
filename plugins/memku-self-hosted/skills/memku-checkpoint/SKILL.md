---
name: memku-checkpoint
description: Saves where the current piece of work stands to one Memku note, to pick it up later or hand it on (what was decided, what is in progress, what comes next and the open questions). Use when the person asks for a checkpoint, or to save where the work stands before they stop or hand it over.
---

# Checkpoint this work

The tools named here are those of the Memku MCP server.

## What it needs

- Which work it is, if the person named it; otherwise the work of this conversation. Do not ask for it up front.
- Where to save it, if the person named a note or a space; otherwise their personal space. Do not ask for it up front.

## Steps

1. Write down where the work stands: what was decided, what is in progress, what comes next and the open questions, as short items someone without this conversation can act on, naming the files, notes and people each concerns.
2. Leave out anything secret (keys, passwords, tokens, what environment files hold) and what is only about this conversation.
3. Save it where it was asked to go; when nowhere was named, in the personal space (me), never in another space unasked (`list_spaces` gives a space’s id). Look there with `search` for this work’s checkpoint note; when there is none, start one with `write_note`, titled after the work, such as Pricing page redesign checkpoint.
4. When there is one, read it with `fetch` and go through the open questions its earlier checkpoints left: one still open goes into this checkpoint’s open questions again; one since answered has its line rewritten where it stands as a fact observation that states the answer, with `edit_note` find_replace and the checksum `fetch` gave, so it no longer reads as open. Then add this checkpoint at the note’s end with `edit_note` append, under a heading that names it a checkpoint, with today’s date only when your environment gives it (the note’s revisions date each checkpoint regardless).
5. Put the items under the headings Decided, In progress, Next and Open questions: decisions as decision observations and open questions as question observations, and link the notes the work concerns.
6. Then answer with the note’s address, and say that asking to read that checkpoint picks the work up again.
