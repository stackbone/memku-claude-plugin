# memku-extras

A second Claude Code marketplace in this repository, for the Memku plugins that are not part of
the listing in Anthropic's plugin directory:

| Plugin                | What it is                                                                                           |
| --------------------- | ---------------------------------------------------------------------------------------------------- |
| `memku-self-hosted`   | The connection to a Memku installation you run yourself (asks its address), the skills and the hooks |
| `memku-session-notes` | The Claude Code hooks (session notes) for Memku Cloud, beside the `memku` plugin                     |

Add it by the URL of its marketplace file, then install a plugin:

```bash
claude plugin marketplace add https://raw.githubusercontent.com/stackbone/memku-claude-plugin/main/extras/.claude-plugin/marketplace.json
claude plugin install memku-session-notes@memku-extras
claude plugin install memku-self-hosted@memku-extras --config memku_url=https://memku.example.com
```

Claude Code reads only `marketplace.json` from that URL; each plugin is fetched from this
repository's `extras/plugins/` on `main` (a `git-subdir` source). The Memku Cloud plugin, `memku`,
is in the repository's root marketplace. See the [full guide](../docs/guide.md).
