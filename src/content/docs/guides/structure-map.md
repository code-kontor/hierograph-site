---
draft: true
title: Levelized structure map
description: Modules and packages as nested boxes in rows by level, with package tangles and the dependencies that break them.
---

A **levelized structure map** draws the containment hierarchy as nested boxes:
modules holding packages holding sub-packages. Inside every box, the children are
arranged in **rows by level**: a box depends only on boxes in rows below it.

The map draws no ordinary dependency, because position already shows the layering.
**A clean map is all boxes and no arrows. Every arrow on it is a finding.**

## Ask for one

- *"Are there package cycles in `MODULE`? Show me a levelized structure map."*
- *"Show me a levelized structure map of the whole system, down to packages."*

## How to read it

- **Rows are levels.** Each container is levelized on its own children. Row 0 is at
  the bottom. The order within a row means nothing.
- **Tangles.** Siblings that form a cycle share a row inside a red box.
- **Feedback dependencies.** Inside a tangle, the dependencies that run against the
  order are drawn as dashed red arrows and listed in a table under the map. They are
  the cheapest set of dependencies whose removal would untangle the box, so they are
  your refactoring candidates.

## When to use something else

For layering at the module level, the [layered dependency graph](/guides/layered-graph/)
shows more. To compare many pairs of modules, use the [DSM](/guides/dsm/).
