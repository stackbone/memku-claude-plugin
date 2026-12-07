---
name: memku-notes
description: How to write a Memku note (Markdown with frontmatter, observations, relations and links) and which tool to use to record or change one. Read it before writing or changing a note in Memku.
---

# Writing Memku notes

## When

- When the person opens a topic the organization may know about, look in Memku (`brief`, or `search`) before answering from memory.
- At the start of a conversation, or when how to address the person matters, read their Me note (memory://me/me) if they have one.
- Without being asked, save only in the person's personal space (`me`), with `remember`: one thing they will want again (a decision, a preference, a fact about their work), never the conversation. Tell them in one line what was saved and where. In any other space, write only when the person asks.

## Which tool

- To keep one decision, fact, idea, risk or question: `remember`. It adds the observation to the note it names (by address, id, or title or path with spaceId), at the end, and makes the note when there is none. It needs no checksum.
- To add a paragraph, a list or a section: `edit_note` with append (at the end) or prepend (after the frontmatter). No checksum needed: it lands on the note as it is now.
- To change part of a note: `edit_note` with find_replace or replace_section, passing the checksum `fetch` gave you (metadata.checksum).
- To start a note, or to replace one whole: `write_note`; replacing needs the checksum read.
- To keep a meeting's transcript: `send_transcript`, with the whole text, one meeting per call, and the notetaker's id for the meeting as externalId. Memku keeps the text as the original of a new meeting note and writes its summary; the same externalId again changes nothing. Never paste a transcript into a note with `write_note`.
- To keep an email thread or a chat channel's messages of a day: `send_email_thread` (one thread per call) or `send_chat_day` (one channel and day per call), always into the personal space. A later call adds only the messages the note does not hold, told by their ids, so sending one again is safe. These notes are written only by Memku: never edit them, and never paste messages into a note with `write_note`. If an edit of one is refused as kept by Memku, do not retry it: tell the person that Memku keeps that note and updates it from what their routine sends.
- Before making a note, look for the one it belongs in with `brief` or `search`: one note per subject, with its decisions as observations, is easier to find than many small ones.
- If a change is refused because the note changed, fetch it again and redo the change on that version.

## Links

- Before writing, look with `brief` or `search` for the notes it relates to, and link the note you write to them: a relation line such as `- implements [[Sales strategy]]`, or a [[link]] in the sentence that mentions one.
- Name the people, projects, teams, products and topics that have a note with a link to that note, such as [[Ana García]]: the knowledge index then connects what every note says about them.
- `write_note`, `remember` and `edit_note` may answer toLink: notes of the same space the note may relate to and does not link yet, each with why. They are candidates, not relations: add the ones that fit with `edit_note` append, which needs no checksum, before you move on.
- `fetch` and `build_context` show relations the model suggested (suggested). They are the model's, not written in any note: if you agree, write the relation yourself with `edit_note`.

## The format

A note is Markdown with a little structure. Optional YAML frontmatter comes first:
---
title: Pricing 2027
type: decision
tags: [pricing, sales]
---
Without a title the file name is the title; a permalink key sets the address. Then:
- An observation is a list item starting with a [category]: `- [decision] Annual plans get two months free #pricing (board meeting)`. #tags and a trailing (context) are optional.
- Dates go right after the category: `- [risk] @due:2026-12-01 The new tier needs legal review`; a range: `- [fact] @effective[2027-01-01,) Prices are in euros`; a bare date means valid then: `- [fact] @2026-07 Churn peaked`. Kinds: effective, valid, occurred, due, mentioned.
- A relation is a list item with a type and a [[target]]: `- implements [[Sales strategy]]`. The target is a title, permalink or path in the same space and may not exist yet. A note of another space only by its address: `- depends_on [[memory://finance/budget-2027]]`.
- Any other [[link]] in the text relates as links_to: `The plan follows [[Customer interviews]].`
- Headings split the note into sections. Code blocks and inline code are never parsed.

## Addresses

A note is addressed as memory://{space}/{permalink, title or path}, where {space} is a space slug from list_spaces or me for your personal space. A relation's [[target]] is a title, permalink or path in the same space; another space's note only by its address.
