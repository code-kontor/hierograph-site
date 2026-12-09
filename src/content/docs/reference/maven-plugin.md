---
title: Maven plugin
description: The goals and properties of the Hierograph Maven plugin, which writes the build manifest.
---

:::tip[Just ask your agent]{icon="rocket"}
To get started, you don't have to run the plugin yourself: with the
[Hierograph skills](/reference/skills/#install-the-skills) installed, the
`hierograph-bootstrap` skill writes the build manifest when it sets the project up, for
example:

<code class="hg-prompt">Set up Hierograph for this project.</code>
:::

The Hierograph Maven plugin, `io.hierograph:hierograph-maven-plugin`, records what
only the build knows: the modules, their output directories and their resolved
classpaths. The server reads the result, `.hierograph/manifest.json`.

You don't need the plugin when you run the server in Docker for a Maven project: the
container generates the manifest itself.

## Write the manifest without changing the POM

Run the `manifest` goal from your build root:

```bash
mvn -B io.hierograph:hierograph-maven-plugin:VERSION:manifest
```

The goal needs no lifecycle phase, compiles nothing, and writes only the manifest.
The manifest records this command, so a server started with
`--hierograph.graph.watch.build-files=regenerate` can rerun it after you edit a POM.

## Keep the manifest current with every build

To have every build update the manifest, bind `create-descriptor` in the POM that
every module inherits from, usually the root POM:

```xml
<plugin>
  <groupId>io.hierograph</groupId>
  <artifactId>hierograph-maven-plugin</artifactId>
  <version>VERSION</version>
  <executions>
    <execution>
      <goals>
        <goal>create-descriptor</goal>
      </goals>
    </execution>
  </executions>
</plugin>
```

Every build that reaches `process-classes` then writes the manifest. A module that
doesn't inherit the binding is missing from the graph.

## Goals

| Goal | Scope | Default phase | Output |
|------|-------|---------------|--------|
| `manifest` | Aggregator | None | `manifest.json`, without compiling or writing into the project. |
| `create-descriptor` | Per module | `process-classes` | A per-module descriptor, merged into `manifest.json`. |
| `merge-descriptors` | Aggregator | `verify` | A merged `manifest.json`. |
| `scan` | Per module | `package` | A `.hierograph` archive of the module's scanned classes, attached to the build. |
| `collect` | Aggregator | `verify` | One combined archive of every module's archive. |

## Properties

| Property | Goals | Default | Purpose |
|----------|-------|---------|---------|
| `hierograph.skip` | All | `false` | Skip the goal. |
| `hierograph.manifestDir` | `create-descriptor`, `merge-descriptors`, `manifest` | `.hierograph` in the execution root | The manifest's directory. |
| `hierograph.archiveDir` | `scan` | `target/hierograph` | The archive staging directory. |
| `hierograph.attach` | `scan`, `collect` | `true` | Attach and deploy the produced artifact. |
| `hierograph.includeTestClasses` | `scan` | `false` | Also scan the test output. |
| `hierograph.threads` | `scan` | Available processors | The scanner's parallelism. |
| `hierograph.collectDir` | `collect` | `target/hierograph-collect` in the top-level project | The directory for assembling the combined archive. |

## Profiles

If your build activates profiles that add modules, pass them to every command, for
example `-Pextra-modules`. Otherwise those modules are missing from the graph.
