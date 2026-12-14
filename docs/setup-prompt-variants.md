# The setup prompt for other assistants

Memku's Connect dialog and entry screen show a short text to paste into an assistant ("Set up
Memku with me": connect Memku, then call `get_setup_guide` and follow it). Today it is written for
Claude. This note proposes how it should change for ChatGPT, Codex, Cursor and Grok, from each
one's public documentation as read on 2026-12-12. Nothing here is in the app yet: a later change
adds these variants to `apps/web/src/i18n/locales/*/connect.json`, picked by the assistant the
person chose on the setup screen. The long instructions stay in Memku (`get_setup_guide`); only
step 1 and the line on what it needs change.

The text today (English):

> Set up Memku with me.
>
> 1. If Memku is not connected yet, add a remote MCP server (a custom connector) named Memku at
>    this address: {{address}}. When it asks me to sign in, wait until I have. If I am the one
>    setting up the organization, I choose administration when Memku asks which access to give.
> 2. Then call the Memku get_setup_guide tool and follow its instructions with me, one step at a
>    time.

## How they differ

| Assistant       | Who adds Memku                                          | How                                                                                                                                                             | Scheduled tasks for the routines                                                                                                                                  |
| --------------- | ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Claude (today)  | The person (claude.ai, Desktop) or Claude (Claude Code) | Settings → Connectors → Add custom connector; `claude mcp add`, or the plugin                                                                                   | Yes (paid plans), with connectors                                                                                                                                 |
| ChatGPT         | The person: the chat cannot add a server                | chatgpt.com/plugins → **+** → **Add custom MCP server**; web only, not the mobile apps. Writing needs Business, Enterprise or Edu                               | ChatGPT has scheduled tasks (Scheduled, at most once an hour, limits by plan); not confirmed that a task can call a custom MCP server                             |
| Codex           | The agent, then the person signs in                     | `codex mcp add memku --url {{address}}`, then `codex mcp login memku`; or the plugin (`codex plugin add memku@memku`, Memku Cloud only). A new session loads it | Automations in the Codex app (cron, the app must be running); they use Codex's plugins and skills, not confirmed for MCP servers or for mail and chat sources     |
| Cursor          | The agent, then the person signs in                     | `mcpServers.memku.url` in `~/.cursor/mcp.json`; the person signs in from Settings → MCP; or the plugin from Cursor's marketplace                                | Automations (cloud agents on a cron schedule, with MCP servers; billed as cloud-agent use). A server that refuses the run's credentials is skipped without notice |
| Grok (grok.com) | The person                                              | grok.com/connectors → **New Connector** → **Custom**                                                                                                            | Automations at grok.com/automations (scheduled for everyone); not confirmed that they can call a custom connector                                                 |
| Grok Bot        | The person                                              | **Connect apps** → **Add a custom connector** → **Remote HTTPS**                                                                                                | Not documented                                                                                                                                                    |

Two consequences for the text:

- **Who acts in step 1.** Where only the person can add a server (ChatGPT, grok.com, Grok Bot,
  claude.ai), the text should tell the person what to click before pasting, not ask the assistant
  to do it. Where the agent can (Codex, Cursor, Claude Code), it can stay addressed to the agent,
  with the exact command or file.
- **The routines.** `get_setup_guide` part routines asks the assistant to create scheduled tasks.
  Until a test shows that an assistant's scheduled runs reach Memku and the person's notetaker,
  mail and chat, its text says that routines may not be possible there; the guide already falls
  back to interviewing the person when no routine was created.

## Proposed variants (English; Spanish follows the same changes)

Only step 1 and the "needs" line change; step 2 stays as it is.

**ChatGPT**

> Before pasting: in ChatGPT on the web, open chatgpt.com/plugins, select **+** and **Add custom
> MCP server**, enter {{address}} and sign in to Memku. If you are setting up the organization,
> choose administration when Memku asks which access to give. Then paste:
>
> Set up Memku with me. Call the Memku get_setup_guide tool and follow its instructions with me,
> one step at a time.

Needs: a ChatGPT Business, Enterprise or Edu plan to write to Memku (Pro reads only). Routines
that bring meetings, email and chat in on their own may not run in ChatGPT yet.

**Codex**

> Set up Memku with me.
>
> 1. If Memku is not among your MCP servers, run `codex mcp add memku --url {{address}}` and then
>    `codex mcp login memku`, and wait until I have signed in. If I am the one setting up the
>    organization, I choose administration when Memku asks which access to give. Tell me if I need
>    to start a new session for Memku's tools to appear.
> 2. Then call the Memku get_setup_guide tool and follow its instructions with me, one step at a
>    time.

Needs: the Codex app for routines (Automations), running while they run, and MCP servers for the
notetaker, mail and chat sources.

**Cursor**

> Set up Memku with me.
>
> 1. If Memku is not among your MCP servers, add it to `~/.cursor/mcp.json` as
>    `"memku": { "url": "{{address}}" }` under `mcpServers`, then ask me to sign in to Memku from
>    Cursor's MCP settings, and wait until I have. If I am the one setting up the organization, I
>    choose administration when Memku asks which access to give.
> 2. Then call the Memku get_setup_guide tool and follow its instructions with me, one step at a
>    time.

Needs: routines run as Cursor Automations (cloud agents, billed as such), with Memku and the
sources' MCP servers added to them.

**Grok**

> Before pasting: open grok.com/connectors, select **New Connector** and **Custom**, enter
> {{address}} and sign in to Memku (in Grok Bot: **Connect apps** → **Add a custom connector** →
> **Remote HTTPS**). If you are setting up the organization, choose administration when Memku asks
> which access to give. Then paste:
>
> Set up Memku with me. Call the Memku get_setup_guide tool and follow its instructions with me,
> one step at a time.

Needs: routines that bring meetings, email and chat in on their own may not run in Grok yet.

**Other** keeps today's text, which does not name a product.

## To test before showing a variant

The plan launches with Claude and adds each assistant once tested. For each one:

1. The short text connects Memku and the assistant calls `get_setup_guide` without being told
   twice.
2. It follows the guide's steps, including `create_space` and `invite_coworkers` on an
   administration connection.
3. Whether a scheduled run (ChatGPT task, Codex or Cursor automation, Grok automation) can call
   Memku and the sources, and keeps the sign-in.
4. The guide's one Claude-specific line, how to connect again with administration ("remove the
   Memku connector and add it again"), says the right thing there; if not, `get_setup_guide`
   should take the assistant as an input.

## Sources

- [ChatGPT developer mode and MCP connectors](https://help.openai.com/en/articles/12584461-developer-mode-and-mcp-connectors),
  [Scheduled tasks in ChatGPT](https://help.openai.com/en/articles/10291617-scheduled-tasks-in-chatgpt)
- [Codex: Model Context Protocol](https://developers.openai.com/codex/mcp),
  [Codex app: Automations](https://developers.openai.com/codex/app/automations)
- [Cursor: MCP](https://cursor.com/docs/mcp),
  [Cursor: Automations](https://cursor.com/docs/cloud-agent/automations)
- [Grok: Connectors](https://docs.x.ai/grok/connectors),
  [Grok automations](https://x.ai/news/grok-automations)
