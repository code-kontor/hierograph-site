---
title: Restructuring views
description: Move packages and types into other or new modules virtually, and see the resulting dependencies and cycles before touching code.
---

:::tip[Just ask your agent]{icon="rocket"}
Describe the move, and your agent defines the restructuring view and reports its
effect, for example:

<code class="hg-prompt">Move the detail package out of the store module into its own module. Any new cycles?</code>
:::

A **restructuring view** goes further than grouping. It moves packages and types into
other or new modules, virtually. Hierograph projects the result: the new modules'
dependencies and every cycle the move would create, before any code changes.

Restructuring views are meant for refactoring sessions: when you plan to extract a
module, split one up, or untangle a system whose modules or packages depend on each
other in cycles. Each move is a cheap experiment instead of a branch you throw away.
For a stable look at your architecture, use a plain [view](/concepts/grouping-views/).

## An example: extract a package

Suppose you want to move the package `io.hierograph.graphstore.jvm.detail` out of the
module `io.hierograph.graphstore.jvm.store`, into a module of its own in the same group.
In the web UI, the result looks like this:

![Two hierarchy trees. Left, the view multi-modules-no-test: the module io.hierograph.graphstore.jvm.store holds the package detail. Right, the restructuring view extract-detail: detail is gone from the store module and sits in the new module io.hierograph.graphstore.jvm.detail, in the same group.](../../../assets/restructuring-views/restructuring-comparison.png)

This view does it. It builds on [`multi-modules-no-test`](/concepts/grouping-views/#an-example):
it keeps its groups and leaves out the tests. It declares a virtual module, moves the
package there, and adds the new module to the group `hierograph-graphstore`:

```json
{
  "name": "extract-detail",
  "description": "multi-modules-no-test, with the detail package moved out of the store module into a module of its own",
  "restructure": true,
  "exclude": [
    "**:test"
  ],
  "modules": [
    {
      "name": "io.hierograph.graphstore.jvm.detail"
    }
  ],
  "moves": [
    {
      "select": {
        "match": "io.hierograph.graphstore.jvm.detail",
        "kind": "java.package",
        "within": "io.hierograph:io.hierograph.graphstore.jvm.store:*"
      },
      "to": "io.hierograph.graphstore.jvm.detail"
    }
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
        "io.hierograph:io.hierograph.graphstore.jvm.scanner:**",
        "io.hierograph.graphstore.jvm.detail"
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

When the agent defines the view, Hierograph reports the effect:

| Effect | Weight |
|--------|--------|
| added `jvm.detail → jvm.facts` | 53 |
| added `jvm.detail → jvm.archive` | 12 |
| added `jvm.detail → jvm.store` | 5 |
| added `jvm.detail → External Types` | 100 |
| added `server → jvm.detail` | 14 |
| changed `jvm.store → jvm.facts` | 125 → 72 |
| changed `server → jvm.store` | 95 → 81 |
| new cycles | none |

The new module depends on the store module, but not the other way round, so the move
creates no cycle. The report also lists every module that now needs a dependency on
the new one, here `io.hierograph.server`. That list is your shopping list for the real
refactoring. Had the move created a cycle, `outgoing_dependencies` in the view would
name the types behind it, and a second draft could move them along.

## The workflow

1. Draft a restructuring view.
2. Read the effect: added and removed dependencies, and new cycles.
3. Adjust the moves, and define the view again. The new draft replaces the old one.
4. When the plan holds, make the change in code.

The `hierograph-extract` skill runs this loop for you.
