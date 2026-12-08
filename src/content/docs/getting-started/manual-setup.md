---
title: Set up manually
description: Run the Hierograph MCP server for a Maven or Gradle project, in Docker or as a local Java process.
---

This page shows you how to start a Hierograph server for one project yourself. You can run
the server in a Docker container, which is the default, or as a local Java process.

:::tip[Just ask your agent]{icon="rocket"}
If you installed the Hierograph skills in
[Set up with your agent](/getting-started/setup/), the `hierograph-bootstrap`
skill does every step on this page for you: it checks the
project, starts the server and registers it with your agent. For example:

<code class="hg-prompt">Set up Hierograph for this project.</code>
:::

## Before you begin

- A Maven (3.9 or later) or Gradle (8.11 or later) project that builds.
- Docker, or Java 21 or later to run the server as a local process.
- An MCP-capable agent.

Android and Kotlin Multiplatform projects aren't supported. In such a build, only the
plain JVM projects appear.

Build your project once before you start. Hierograph reads the compiled classes; it
never compiles anything itself. Modules that aren't compiled yet are watched and
scanned once their output appears.

## Maven project in Docker

The container needs no change to your project. On its first start it generates the
build manifest itself, without compiling and without writing into the project.

Start the container from your project's root directory:

```bash
docker run -d --name hierograph-mcp -p 127.0.0.1:8765:8765 \
  -e HIEROGRAPH_URL=http://localhost:8765/mcp \
  -e HIEROGRAPH_WORKSPACE=PROJECT_DIR \
  -v PROJECT_DIR:/workspace:ro \
  -v HOME_DIR/.m2:/m2:ro \
  -v hierograph-PROJECT_NAME:/hierograph \
  ghcr.io/code-kontor/hierograph-mcp-server:VERSION
```

Replace the following:

- `PROJECT_DIR`: the absolute path of the directory that holds the root `pom.xml`.
- `HOME_DIR`: your home directory, so the container can use your local Maven
  repository.
- `PROJECT_NAME`: a name for the volume that keeps the server's state across restarts.
- `VERSION`: the latest Hierograph release.

If your build needs Maven profiles to include all modules, add
`-e HIEROGRAPH_MAVEN_ARGS=-PPROFILES`.

:::caution[Keep the server local]
The server serves your code base without authentication. Always publish the port as
`127.0.0.1:8765:8765`. A plain `-p 8765:8765` listens on every network interface of
your machine.
:::

## Gradle project in Docker

For a Gradle build, your machine writes the manifest, and the container reads it.

1. Create `.hierograph/hierograph.init.gradle` in your build root. Replace `VERSION`:

   ```groovy
   initscript {
       repositories { mavenCentral() }
       dependencies { classpath "io.hierograph:hierograph-gradle-plugin:VERSION" }
   }
   beforeSettings { settings ->
       settings.pluginManager.apply(io.hierograph.gradle.plugin.HierographSettingsPlugin)
   }
   ```

2. Write the manifest. The task compiles nothing and writes only
   `.hierograph/manifest.json`:

   ```bash
   ./gradlew -q --init-script .hierograph/hierograph.init.gradle hierographManifest
   ```

3. Start the container:

   ```bash
   docker run -d --name hierograph-mcp -p 127.0.0.1:8765:8765 \
     -e HIEROGRAPH_URL=http://localhost:8765/mcp \
     -e HIEROGRAPH_WORKSPACE=PROJECT_DIR \
     -v PROJECT_DIR:/workspace:ro \
     -v hierograph-PROJECT_NAME:/hierograph \
     ghcr.io/code-kontor/hierograph-mcp-server:VERSION
   ```

   If the build root also holds a `pom.xml`, add `-e HIEROGRAPH_BUILD_TOOL=gradle`.

To apply the plugin in your settings script instead of using an init script, see the
[Gradle plugin reference](/reference/gradle-plugin/).

## As a local Java process

1. Write the manifest from your build root.

   - **Maven:**

     ```bash
     mvn -B io.hierograph:hierograph-maven-plugin:VERSION:manifest
     ```

   - **Gradle:** follow steps 1 and 2 of
     [Gradle project in Docker](#gradle-project-in-docker).

2. Download the server into the project's `.hierograph/` directory:

   ```bash
   curl -fL --create-dirs -o .hierograph/server/io.hierograph.server-VERSION-exec.jar \
     https://repo1.maven.org/maven2/io/hierograph/io.hierograph.server/VERSION/io.hierograph.server-VERSION-exec.jar
   ```

3. Start the server from your build root:

   ```bash
   java -Xmx2g -jar .hierograph/server/io.hierograph.server-VERSION-exec.jar \
     --hierograph.graph.watch.build-files=regenerate \
     --hierograph.graph.watch.mode=native
   ```

   With `build-files=regenerate`, the server reruns the manifest command after you
   edit a build file. A heap of 2 GB is enough for a reactor of about 150 modules;
   raise `-Xmx` for a larger one.

4. Add `.hierograph/` to your `.gitignore`. It holds the manifest, the snapshot, logs
   and the server jar. Don't ignore `.hierograph-views/`: that's where your
   [project views](/concepts/views/) live.

## Check that the server is ready

- **Docker:** run `docker logs hierograph-mcp` and look for a line that starts with
  `Hierograph MCP ready`.
- **Local process:** the server writes `.hierograph/server.json` once it's ready.

## Register the server with your agent

- **Claude Code:** run

  ```bash
  claude mcp add hierograph --transport http http://localhost:8765/mcp
  ```

  Then start a new session, or reconnect with `/mcp`. The tools aren't available in
  the session that registered the server.

- **Other agents:** most clients, such as Claude Desktop and Cursor, take a JSON entry
  like this:

  ```json
  {
    "mcpServers": {
      "hierograph": { "type": "http", "url": "http://localhost:8765/mcp" }
    }
  }
  ```

If you started the server on another port, use that port in the URL.

## Next steps

- [Ask your first questions](/getting-started/first-questions/).
- Install the [Hierograph skills](/reference/skills/#install-the-skills), which turn
  tool answers into results.
