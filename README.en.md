# Ugoki Pro Skills

Claude skills for building animated web pages that read well in Japanese. Every design ships with working code, so Claude starts from a page that already runs instead of writing one from a description.

[日本語](README.md)

| | |
|---|---|
| ![koi-craft](docs/koi-craft.webp) | ![A goldfish exhibition page made from the same code](docs/kingyo.webp) |
| `koi-craft`, included | The same code, turned into a goldfish exhibition |

## Install

Claude Code:

```
/plugin marketplace add showhey0705/ugoki-pro-skills
/plugin install ugoki-pro@ugoki-pro
```

claude.ai: download a zip from [Releases](../../releases) and upload it on the Skills settings page.

Updates: auto-update is off at first. In Claude Code, open `/plugin` → Marketplaces → ugoki-pro and turn it on, or run `/plugin marketplace update ugoki-pro`. If you installed a zip, install the new one from Releases.

Other agents: copy the folders in `plugins/ugoki-pro/skills/` into your agent's skills folder.

## Skills

| Skill | What it does |
|---|---|
| `ugoki-pro-lp` | Picks one of three finished pages, copies its code, and turns it into a page for your business |
| `ugoki-pro-motion` | Adds one motion section to a site you already have (stacking cards, ink cursor trail, 3D balloon button, 19 text animations) |
| `ugoki-pro-nihongo` | Fixes Japanese line height, line breaks and spacing, and cuts Japanese web fonts down to the characters in use |

The skill instructions are in Japanese; Claude follows them in any language. Each work has `src/` (code and media), `design.md` (what you can change and what breaks if you do) and `prompt.md` (an English prompt that rebuilds it from nothing).

## The Ugoki Pro MCP (optional)

Installing the plugin in Claude Code also adds the Ugoki Pro MCP. Run `/mcp`, pick ugoki-pro and sign in to search the works on the site by business or motion, beyond the seven included here. On claude.ai, add the URL under connectors ([how to connect](https://ugoki.pro/en/mcp/)). Search and page plans are free; fetching code and prompts needs a membership, except for the free samples, which only need a sign-in.

## Licence

Skills and scripts: MIT. Works: free to use and change in your own and client websites, but not to resell or redistribute as a template or prompt collection. See [LICENSE](LICENSE) and [THIRD-PARTY.md](THIRD-PARTY.md).
