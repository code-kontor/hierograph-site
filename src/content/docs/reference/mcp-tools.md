---
title: MCP tools
description: The tools the Hierograph MCP server offers, grouped by what they answer.
---

The Hierograph server offers its tools at `http://localhost:8765/mcp`. Your agent
picks them on its own. This page helps you understand what it can ask.

:::tip[Just ask your agent]{icon="rocket"}
You never call these tools yourself. Ask your question in plain words, and your agent
picks the tools, for example:

<code class="hg-prompt">Why does the graph service depend on the hierarchical graph model?</code>
:::

## Orientation and navigation

| Tool | Answers |
|------|---------|
| `graph_overview` | What's in the graph, and what do the kinds and relationships mean? |
| `find_node` | Which node has this name? |
| `list_children` | What's directly inside this node? |
| `list_descendants` | What's anywhere inside this node? |

## Dependencies

| Tool | Answers |
|------|---------|
| `aggregated_dependencies` | How strongly does each source depend on each target? |
| `pairwise_dependencies` | How are these nodes coupled to each other, and are they layered? |
| `levelized_structure` | How are this node's children layered, where are their cycles, and which dependencies untangle them? |
| `outgoing_dependencies` | What does this node depend on, type by type or reference by reference? |
| `incoming_dependencies` | What depends on this node? |

## Reachability

| Tool | Answers |
|------|---------|
| `affected_by` | What's transitively affected by, or needed by, this node? |
| `find_dependency_path` | Is there a dependency chain from here to there, and what does it look like? |

## Entity detail

| Tool | Answers |
|------|---------|
| `type_details` | What is this type's declaration? |
| `method_details` | What is this method's signature? |
| `field_details` | What is this field, and which methods use it? |

## Views

| Tool | Answers |
|------|---------|
| `define_view` | Stores and applies a view document as a short-lived runtime view. |
| `list_views` | Which views are there, and do they apply cleanly? |
| `get_view` | What does this view define, and what did applying it report? |
| `delete_view` | Removes a view defined at runtime. |

## Web UI

| Tool | Answers |
|------|---------|
| `dependency_view_link` | A link to the web UI's Dependency explorer, to hand to you. |

## Maintenance

| Tool | Answers |
|------|---------|
| `reload_graph` | Rebuilds the graph from its source now. |
| `server_info` | Which workspace does this server serve, which build is it, and what has it loaded? |

## Conventions

- **Views.** Every tool that reads the graph takes an optional `view` parameter and
  then answers in that [view](/concepts/views/).
- **Paging.** Large results are paged with a `next_cursor`. Every page stays within a
  fixed response budget, so a large codebase doesn't flood your agent's context.
- **Names.** Parameters are camelCase, such as `nodeId` and `kindFilter`. Response
  fields are snake_case, such as `qualified_name` and `next_cursor`.
- **Errors.** An invalid value returns an error that lists the valid values and how
  to recover, so the agent can correct itself without another lookup.

For every parameter and guarantee, see the
[MCP tools specification](https://github.com/code-kontor/hierograph/blob/main/hierograph-server/io.hierograph.server/spec/hierograph-mcp-tools.md).
