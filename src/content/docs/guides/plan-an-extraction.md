---
draft: true
title: Plan an extraction
description: Plan a module or package extraction as a restructuring view, and check it for hidden dependencies and cycles before you change any code.
---

Use the `hierograph-extract` skill to plan moving packages or types out of one module
into a new one. The skill models the split as a
[restructuring view](/concepts/restructuring-views/), so every tool answers as if the
split were already done.

## Why a plain cycle check isn't enough

A cycle check on the current graph says nothing about the proposed split. And a check
scoped to the package you move misses the cross-package dependencies that create the
cycle: the moved classes usually use helpers in sibling packages, and the code that
stays usually uses the moved classes. A restructuring view counts both directions over
the whole module, so it can't miss them.

## Ask for it

- *"Extract the `PACKAGE` package from `MODULE` into a new module."*
- *"What if we moved `PACKAGE` to a new module? Would that create a cycle?"*

## What the skill does

1. Lists the exact set of classes to move.
2. Defines the split as a restructuring view.
3. Reads the projected effect: the module dependencies the split adds and removes, and
   any module cycles it creates.
4. Names the exact types behind every cross-boundary dependency, and checks them
   against the source files.
5. If the split creates a cycle, presents the options with the projected numbers for
   each, and lets you decide:
   - **Expand the scope:** move the helpers along.
   - **Refactor the source:** break the import that causes the cycle.
   - **Narrow the move set:** move only interfaces and data carriers.
6. Lists the downstream consumers: the modules whose builds need a dependency on the
   new module.

## What you get

A plan in Markdown with the move set, what has to come along, the new module's
dependencies, the downstream consumers, the cycle resolution and verification steps.

The final view is saved as `.hierograph-views/<name>.json`. The server applies it to
every rebuilt graph, so you can check the code against the planned split while you
implement it. Committing the file is up to you.

No code changes until you make them.
