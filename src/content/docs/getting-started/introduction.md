---
title: What is Hierograph?
description: Hierograph makes the architecture of a JVM codebase visible, to you and to your AI agent.
---

Hierograph makes the architecture of a JVM codebase visible, to you and to your AI
agent:

- **One model.** Your Java or Kotlin project as a hierarchy of modules, packages,
  types and members.
- **Every dependency, at any level.** From a single method call up to module against
  module.
- **Cycles and layers.** Where the parts depend on each other in circles, and how they
  stack.
- **Your own grouping.** Look at the system by layer, bounded context or team, with a
  [view](/concepts/grouping-views/).
- **Restructuring before you touch the code.** Move packages virtually and see what
  would change, with a [restructuring view](/concepts/restructuring-views/).
- **Always current.** The model follows your build as you work.

## One server, two ways in

A Hierograph server holds one model of your codebase and offers it two ways:

- **For your agent: an MCP server.** Hierograph speaks
  [MCP](https://modelcontextprotocol.io), so any MCP-capable agent can use it, such as
  Claude, Cursor, Codex, or one you build yourself. The agent asks the questions and
  turns the answers into explanations and plans.
- **For you: a web UI.** The same server serves a [web UI](/web-ui/overview/) at
  `http://localhost:8765/ui/`. There you explore the dependencies yourself, at any
  level, down to the references in the code.

Both read the same graph, so they always agree. When a picture says more than an
answer in the terminal, your agent hands you a link into the UI, with the right
dependency already selected.

:::note[Runs on your machine]
The Hierograph server runs locally, on your own machine, next to your build. It reads
the compiled class files there and listens on `localhost` only. There's no account and
no cloud service, and Hierograph sends your code nowhere. Your agent's model sees only
the answers your agent asks for.
:::

## Who it's for

Hierograph is for engineers who work on large, long-lived JVM systems with Maven or
Gradle builds, and who need to reason about structure, coupling and layering, not
just trace one call chain.

## Next steps

- [Set up with your agent](/getting-started/setup/)
- [Learn how it works](/concepts/how-it-works/)
