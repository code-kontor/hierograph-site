---
title: View documents
description: The JSON format of Hierograph views and restructuring views, and the member selectors.
---

:::tip[Just ask your agent]{icon="rocket"}
You rarely need to write a view by hand. Describe it, and your agent writes the JSON,
for example:

<code class="hg-prompt">Group the modules by their Maven aggregator and leave out the test modules. Save it as a project view.</code>
:::

A view is a JSON document. Keep the ones you want to use as
`.hierograph-views/<name>.json` in your repository. See [Grouping views](/concepts/grouping-views/) for
what a view does.

## The document

```json
{
  "name": "multi-modules",
  "description": "The Maven aggregators of the reactor",
  "groups": [
    {
      "name": "hierograph-server",
      "members": [
        "io.hierograph:io.hierograph.server:*",
        "io.hierograph:io.hierograph.server.*:*"
      ]
    },
    {
      "name": "core",
      "description": "Everything the server builds on",
      "groups": [
        { "name": "hierograph-graphstore",
          "members": ["io.hierograph:io.hierograph.graphstore.*:*"] },
        { "name": "hierograph-hierarchicalgraph",
          "members": [{ "match": "io.hierograph:io.hierograph.hierarchicalgraph.*:*", "kind": "java.module" }] }
      ]
    }
  ]
}
```

| Field | Type | Rule |
|-------|------|------|
| `name` | string, required | The view's name: `[a-z0-9][a-z0-9._-]*`. |
| `description` | string, optional | Free text. |
| `exclude` | array of selectors, optional | The nodes the view leaves out, with everything inside them. |
| `groups` | array, optional | The top-level groups. |
| `groups[].name` | string, required | Not blank, no `/`, unique among its siblings. |
| `groups[].description` | string, optional | Free text. |
| `groups[].members` | array of selectors, optional | The nodes in the group. |
| `groups[].groups` | array, optional | Nested groups. |
| `restructure` | boolean, optional | `true` for a restructuring view. Required for `modules` and `moves`. |
| `modules` | array, optional | Virtual modules, each with a `name` and an optional `description`. |
| `moves` | array, optional | Moves, applied in order. Each has a `select` (a selector) and a `to` (a target). |

All members of a group, and all groups nested in it, must share one parent in the
hierarchy. A document with a parse error isn't applied at all, and the error names
every problem and its location.

## Member selectors

A selector is a name pattern, or an object:

```json
{
  "match": "io.hierograph.graphstore.jvm.archive",
  "kind": "java.package",
  "within": "io.hierograph:io.hierograph.graphstore.jvm.archive:*"
}
```

| Field | Meaning |
|-------|---------|
| `match` | Required. A name pattern, matched against qualified names. |
| `kind` | Optional. Restricts the match to one kind, or to an alias: `types`, `packages` or `members`. |
| `within` | Optional. A name pattern. Restricts the match to the descendants of the nodes it matches. |

Selectors match the qualified names the tools show: a module's Maven coordinates
(`group:artifact:version`, with a trailing `:test` for a test artifact), a scanned
jar's file name, or a package's or type's fully qualified name.

Use `within` when the same package name exists in several modules, for example in a
module's main and test artifact.

## Name patterns

A pattern matches the **whole** qualified name.

| Form | Matches |
|------|---------|
| `*` | Any run of characters except `:`. |
| `**` | Any run of characters, including `:`. |
| `{a,b}` | One of the alternatives. An alternative can be empty. |
| Anything else | Itself. |

`*` stops at `:`, so one `*` covers one coordinate:
`io.hierograph:io.hierograph.server:*` matches the main artifact, but not
`io.hierograph:io.hierograph.server:0.4.0:test`.

:::caution
`*` does **not** stop at `.`. The pattern `org.example.io.*Resource` also matches
`org.example.io.support.EncodedResource`. Use alternatives instead:
`org.example.io.{,ClassPath,FileSystem}Resource`.
:::

## Move targets

The `to` of a move is one of the following:

- An existing module.
- A virtual module declared in `modules`.
- `<module>/<package>`, to move into a specific package of a module.

For the complete rules, see the
[views specification](https://github.com/code-kontor/hierograph/blob/main/hierograph-server/io.hierograph.server.views/spec/hierograph-views.md).
