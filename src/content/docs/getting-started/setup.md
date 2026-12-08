---
title: Set up with your agent
description: Install the Hierograph skills, and let your agent start the server and register it, in Claude Code, Cursor, Claude Desktop or another MCP client.
---

Hierograph speaks MCP over HTTP at `http://localhost:8765/mcp`. Install the skills
that turn tool answers into results, and register the server with your agent.

With the skills installed, the `hierograph-bootstrap` skill also starts the server for
you. Without skills, or to run the server yourself, see
[Set up manually](/getting-started/manual-setup/).

## Claude Code

1. Install the Hierograph plugin, which brings the skills. Start Claude Code with
   `claude`, and type these commands at its prompt:

   ```text
   /plugin marketplace add code-kontor/hierograph
   /plugin install hierograph@code-kontor
   ```

   To install from your shell instead, without starting Claude Code, run:

   ```bash
   claude plugin marketplace add code-kontor/hierograph
   claude plugin install hierograph@code-kontor
   ```

2. In Claude Code, in the project you want to analyze, run
   `/hierograph:hierograph-bootstrap` at the prompt. The skill starts the server and
   registers it for you.

3. Start a new session, or reconnect with `/mcp`. The tools aren't available in the
   session that registered the server.

## Other agents

If your agent supports `SKILL.md` skills, copy the skill folders from
[`plugins/hierograph/skills`](https://github.com/code-kontor/hierograph/tree/main/plugins/hierograph/skills)
to where your agent loads skills from. Then ask it to set up Hierograph for your
project. The skill starts the server; for clients configured with JSON, such as Claude
Desktop and Cursor, it gives you the entry to add.

## Next steps

- [Ask your first questions](/getting-started/first-questions/).
- To run the server yourself, see [Set up manually](/getting-started/manual-setup/).
