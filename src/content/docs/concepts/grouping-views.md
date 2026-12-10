---
title: Grouping views
description: Look at your system through your own grouping, such as layers, bounded contexts, teams or a target architecture.
---

:::tip[Just ask your agent]{icon="rocket"}
Describe the grouping you want, and your agent writes the view, for example:

<code class="hg-prompt">Group the modules by their Maven aggregator and leave out the test modules. Save it as a project view.</code>
:::

A **view** looks at the system through a grouping of your own: by layer, bounded
context, team or target architecture. Every tool that reads the graph takes an
optional `view` parameter, so *is it layered?* becomes a question about *your*
layers.

## What a view does

**Conceptually**, a view is a way to structure your system: the layers, bounded
contexts or teams you think in, laid over the modules, packages and types the build
produces. A view:

- **Groups** modules, packages or types into named groups, which can be nested.
  Grouping inserts levels into the hierarchy. It never changes a dependency, but it
  changes which cycles exist between the groups.
- **Excludes** nodes, optionally. An excluded node leaves the view with everything
  inside it and every dependency to and from it. Use this to read the graph without
  tests or generated code.

Each node is in at most one group of a view. To look at overlapping groupings, such as
layers and teams over the same modules, define separate views.

**Technically**, a view is a JSON document. It names the groups and lists their members
with selectors, such as `io.hierograph:io.hierograph.server:**` for a module and
everything in it. You keep it as a file in your repository, or your agent defines it
at runtime. See [Where views live](#where-views-live), and the
[view document reference](/reference/view-documents/) for every field.

## An example

The view `multi-modules-no-test` groups Hierograph's own modules by their Maven
aggregator, and leaves out the test artifacts. Here are the modules without a view,
and in this view:

![Two views of Hierograph's modules. Left, the built-in default view: 26 modules side by side, 13 of them test modules. Right, the project view multi-modules-no-test: the 13 main modules in 4 groups (hierograph-build-support, hierograph-server, hierograph-graphstore and hierograph-hierarchicalgraph), with the test modules excluded. Both end with External Types.](../../../assets/views/views-comparison.png)

The view is the project's file `.hierograph-views/multi-modules-no-test.json`:

```json
{
  "name": "multi-modules-no-test",
  "description": "The Maven aggregators of the reactor, without the test artifacts",
  "exclude": [
    "**:test"
  ],
  "groups": [
    {
      "name": "hierograph-hierarchicalgraph",
      "members": [
        "io.hierograph:io.hierograph.hierarchicalgraph.model:**",
        "io.hierograph:io.hierograph.hierarchicalgraph.algorithms:**"
      ]
    },
    {
      "name": "hierograph-server",
      "members": [
        "io.hierograph:io.hierograph.server.mapping:**",
        "io.hierograph:io.hierograph.server.views:**",
        "io.hierograph:io.hierograph.server.graphservice:**",
        "io.hierograph:io.hierograph.server:**",
        "io.hierograph:io.hierograph.server.graphql:**"
      ]
    },
    {
      "name": "hierograph-graphstore",
      "members": [
        "io.hierograph:io.hierograph.graphstore.jvm.archive:**",
        "io.hierograph:io.hierograph.graphstore.jvm.facts:**",
        "io.hierograph:io.hierograph.graphstore.jvm.store:**",
        "io.hierograph:io.hierograph.graphstore.jvm.scanner:**"
      ]
    },
    {
      "name": "hierograph-build-support",
      "members": [
        "io.hierograph:io.hierograph.manifest:**",
        "io.hierograph:hierograph-maven-plugin:**"
      ]
    }
  ]
}
```

The order of the groups in the file doesn't matter. The hierarchy always lists
siblings in dependency order, so the groups appear in the picture in another order.

## Where views live

| Kind | Location | Use for |
|------|----------|---------|
| Project view | `.hierograph-views/<name>.json` in your repository | Views you keep: versioned, reviewed and shared with the code. |
| Runtime view | Defined by an agent with the `define_view` tool | Short-lived drafts, such as the iterations of a restructuring plan. The server deletes them when it restarts. |

The server picks up a changed file in `.hierograph-views/` with the next request.

## Next steps

- Move code around virtually with a [restructuring view](/concepts/restructuring-views/).
- Look up every field and selector in the [view document reference](/reference/view-documents/).
