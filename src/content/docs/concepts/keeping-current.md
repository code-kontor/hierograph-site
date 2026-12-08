---
title: Keeping the graph current
description: How Hierograph follows code and build changes without a rescan step.
---

Hierograph doesn't take a snapshot and go stale. There is no rescan step.

## Code changes

Any compile, whether from Maven, Gradle or your IDE, rewrites the compiled classes.
The server rescans the changed modules within a second or two.

## Build file changes

When you add a module or change dependencies, the manifest has to be written again:

- **Maven in Docker:** the container regenerates the manifest itself.
- **Local Java process with `build-files=regenerate`:** the server reruns the
  manifest command on your machine.
- **Gradle in Docker, or without `regenerate`:** the server reports
  `build_state: "stale"` until you rerun the manifest command. It then applies the
  new manifest by itself.

## Changes the watcher can't see

A profile activated in `settings.xml`, an updated `SNAPSHOT` dependency, or a new
file in `buildSrc` doesn't reach the server on its own. Rebuild, then ask your agent
to call the `reload_graph` tool.

## After a restart

- **Docker:** run `docker start hierograph-mcp`. The state volume keeps the manifest
  and snapshot.
- **Local process:** start the server again. It reads its port from
  `.hierograph/server.properties`.
