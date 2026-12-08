---
draft: true
title: Dependency structure matrix
description: Read a DSM of your modules or packages, and find the dependencies that break the layering.
---

A **dependency structure matrix** (DSM) shows every dependency among a set of modules
or packages in one table, in dependency order.

## Ask for one

- *"Show me a DSM of the modules."*
- *"Show me a DSM of the packages in `MODULE`."*
- *"Show me a DSM of the groups in the `layers` view."*

The `hierograph-structure` skill fetches the dependencies with
`pairwise_dependencies` and renders the matrix in the order the server computed.

## How to read it

- Each row is a source, the module that depends. Each column is a target, the module
  it depends on.
- A cell holds the weight of the dependency: the number of references. `·` means no
  dependency.
- Base modules are at the top, consumers at the bottom.

In a cleanly layered system, every number sits **below the diagonal**. A number above
the diagonal is a dependency against the layering. In a cycle, Hierograph chooses the
order that puts the least possible weight above the diagonal, and names those
dependencies as the ones to cut.

## Example

The DSM of Hierograph's own 13 main modules. Every entry is below the diagonal, so the
modules have no cycles:

| # | Module | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `graphstore.jvm.facts` | ■ | · | · | · | · | · | · | · | · | · | · | · | · |
| 2 | `manifest` | · | ■ | · | · | · | · | · | · | · | · | · | · | · |
| 3 | `hierarchicalgraph.model` | · | · | ■ | · | · | · | · | · | · | · | · | · | · |
| 4 | `graphstore.jvm.archive` | 125 | · | · | ■ | · | · | · | · | · | · | · | · | · |
| 5 | `graphstore.jvm.scanner` | 87 | · | · | 14 | ■ | · | · | · | · | · | · | · | · |
| 6 | `maven-plugin` | 12 | 33 | · | 6 | 9 | ■ | · | · | · | · | · | · | · |
| 7 | `graphstore.jvm.store` | 125 | · | · | 70 | · | · | ■ | · | · | · | · | · | · |
| 8 | `hierarchicalgraph.algorithms` | · | · | 204 | · | · | · | · | ■ | · | · | · | · | · |
| 9 | `server.mapping` | 7 | · | 48 | · | · | · | 26 | · | ■ | · | · | · | · |
| 10 | `server.views` | 36 | · | 370 | · | · | · | · | · | · | ■ | · | · | · |
| 11 | `server.graphservice` | 163 | · | 169 | 24 | 51 | · | 68 | 6 | 19 | 52 | ■ | · | · |
| 12 | `server.graphql` | 27 | · | 380 | · | · | · | · | 26 | 8 | · | 62 | ■ | · |
| 13 | `server` | 375 | · | 729 | 12 | · | · | 95 | 46 | 44 | 62 | 364 | 6 | ■ |

Module names are shortened: `server` stands for `io.hierograph.server`, and so on.

## When to use something else

- To see the levels at a glance, use the [layered dependency graph](/guides/layered-graph/).
- To see the structure inside modules, down to packages, use the
  [levelized structure map](/guides/structure-map/).
