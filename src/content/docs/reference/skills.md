---
title: Skills
description: The SKILL.md instructions that set Hierograph up, plan extractions, and show results in the web UI.
---

The MCP tools answer questions; the skills turn them into results. Skills are plain
`SKILL.md` instructions that an agent follows, so you can also read them as
step-by-step guides. You don't call a skill by name: ask in plain words, and the agent
picks the matching one.

| Skill | Does |
|-------|------|
| `hierograph-bootstrap` | Sets a project up: starts the server, produces the build manifest, and registers the server with your agent. |
| `hierograph-extract` | Plans the extraction of a package or module as a restructuring view, and checks it for hidden dependencies. |
| `hierograph-web-ui` | Opens the web UI and shows a result in it, and reads links you paste from it. |

For a question about dependencies, cycles or layering, the agent needs no skill: it
queries the [MCP tools](/reference/mcp-tools/) directly.

## hierograph-bootstrap

Sets a Maven or Gradle project up, once:

- **Starts the server.** By default in Docker, with the project mounted read-only. For
  Maven, the container produces the build manifest itself, so the project stays
  untouched. For Gradle, the host writes the manifest and the container serves it.
  Alternatively, the server runs as a local Java process.
- **Registers the server.** In Claude Code it registers the server itself. For clients
  configured with JSON, such as Claude Desktop and Cursor, it gives you the entry to add.
- **Checks the result**, and reports the modules it found.
- **Optionally derives a view.** For a Maven build, it can group the modules by their
  aggregator POMs and save that as the project view `multi-modules`.

<code class="hg-prompt">Set up Hierograph for this project.</code>

## hierograph-extract

Plans an extraction before any code moves: splitting a module, moving a package into a
new module, carving out a library, or moving types between modules.

- **Defines the split as a restructuring view**, so the server projects the new
  module's dependencies and any cycle.
- **Checks for hidden dependencies**: which types must move along, confirmed against
  the source files.
- **Resolves cycles**, with a draft for each option and its projected effect.
- **Lists the downstream modules** whose builds need a dependency on the new one.
- **Writes a plan**: the move-set, the new module's dependencies, the downstream
  consumers, and how to verify the result. The final view is saved as a project view,
  so the server can check the code against the plan while you implement it.

<code class="hg-prompt">Extract the detail package of the store module into a new module.</code>

See [Restructuring views](/concepts/restructuring-views/).

## hierograph-web-ui

Brings the agent's results to the [web UI](/web-ui/overview/):

- **Hands you a link** into the Dependency explorer, with the selection, the pick and
  the filters already set, in the right view.
- **Shows it in the open UI.** If you have the UI open, the link loads in that tab. Your
  browser's Back button returns to what you were looking at.
- **Reads a link you paste.** Copy the URL of what you see, paste it into the chat, and
  the agent answers about exactly that.

<code class="hg-prompt">Show me in the web UI how the graph service uses the hierarchical graph model.</code>

## Install the skills

- **Claude Code:** install the plugin, which makes the skills available in every
  project:

  ```bash
  /plugin marketplace add code-kontor/hierograph
  /plugin install hierograph@code-kontor
  ```

  To update, run `/plugin marketplace update code-kontor`.

- **Other agents:** copy the folders from
  [`plugins/hierograph/skills`](https://github.com/code-kontor/hierograph/tree/main/plugins/hierograph/skills)
  to where your agent loads skills from.
