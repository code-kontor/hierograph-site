---
title: Gradle plugin
description: The Hierograph Gradle settings plugin and its hierographManifest task.
---

:::tip[Just ask your agent]{icon="rocket"}
To get started, you don't have to run the plugin's task yourself: with the
[Hierograph skills](/reference/skills/#install-the-skills) installed, the
`hierograph-bootstrap` skill writes the build manifest when it sets the project up, for
example:

<code class="hg-prompt">Set up Hierograph for this project.</code>
:::

The Hierograph Gradle plugin, `io.hierograph`, is a settings plugin. It writes the
build manifest, `.hierograph/manifest.json`, with the `hierographManifest` task. It
needs Gradle 8.11 or later.

The task compiles nothing, runs no other build task, and writes only the manifest.
It isn't wired into your normal build, so your builds don't pay for it.

## Use it without changing the project

Save this init script, for example as `.hierograph/hierograph.init.gradle`. Replace
`VERSION`:

```groovy
initscript {
    repositories { mavenCentral() }
    dependencies { classpath "io.hierograph:hierograph-gradle-plugin:VERSION" }
}
beforeSettings { settings ->
    settings.pluginManager.apply(io.hierograph.gradle.plugin.HierographSettingsPlugin)
}
```

Then run:

```bash
./gradlew -q --init-script .hierograph/hierograph.init.gradle hierographManifest
```

## Apply it in the settings script

In `settings.gradle.kts`:

```kotlin
pluginManagement {
    repositories { mavenCentral(); gradlePluginPortal() }
}
plugins {
    id("io.hierograph") version "VERSION"
}
```

Then run `./gradlew hierographManifest`.

The plugin is published to Maven Central, not to the Gradle Plugin Portal, so
`pluginManagement` must list `mavenCentral()`.

## Properties

| Property | Default | Meaning |
|----------|---------|---------|
| `hierograph.manifestDir` | `.hierograph` in the root project directory | The directory the manifest is written to. |
| `hierograph.skip` | `false` | Skip the task. |

Set them as Gradle properties (`-Phierograph.manifestDir=…`) or system properties
(`-Dhierograph.manifestDir=…`).

## Regeneration

The manifest records the command that wrote it, including the init script. A server
started with `--hierograph.graph.watch.build-files=regenerate` reruns that command
when you edit a build file.

## Limitations

- Android and Kotlin Multiplatform projects are skipped. Only projects with the
  `java` plugin appear.
- The task isn't compatible with the configuration cache. Gradle disables the cache
  for an invocation that runs the task; normal builds aren't affected.
