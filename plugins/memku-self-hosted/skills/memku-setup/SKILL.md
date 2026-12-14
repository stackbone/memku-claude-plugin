---
name: memku-setup
description: Sets Memku up with the person in this conversation. It makes sure Memku is connected, reads Memku's setup instructions (get_setup_guide), written for their role, language and progress, and follows them one step at a time. Use when the person asks to set up, configure or start using Memku, or pastes Memku's instructions to set it up.
---

# Set up Memku

The tools named here are those of the Memku MCP server.

## Steps

1. Make sure Memku is connected: its tools, `get_setup_guide` among them, are among yours and answer. If they are not, or a call answers that the person must sign in, ask them to connect Memku in this assistant or sign in to it (in Claude Code: run /mcp and choose Memku), and wait until they have. If they are the one setting up the organization, they choose administration when Memku asks which access to give.
2. Call `get_setup_guide` (part setup; leave the language out so it comes in theirs) and follow its instructions with the person, one step at a time. Read part examples or routines only when they say so, and call it again when they say to, or after the person connects Memku again.
3. The instructions come from Memku and change with the person’s role and progress: follow them as they are, and do not carry on from memory of an earlier setup.
4. If Memku has no `get_setup_guide` tool, say that this installation cannot be set up from the assistant yet and that its own setup screen, in Memku in the browser, does the same. Meanwhile, offer what works from here: `whoami` and `list_spaces` to show who they are and the spaces they reach, and filling in their Me note (memory://me/me).
