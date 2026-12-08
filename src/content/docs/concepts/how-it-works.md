---
title: How it works
description: How Hierograph turns your build output into a hierarchical dependency model that your agent can query.
---

Hierograph reads the class files your build compiles, builds a hierarchical model
from them in memory, and serves that model to your agent over MCP.

![Your build (IDE, Maven or Gradle) compiles class files. The Hierograph server reads them, read-only: its bytecode scanner reads them with ASM, the hierarchical model is held in memory, backed by a detail snapshot, and incremental rescans watch the build and rescan only what changed. Your AI agent, with the Hierograph skills, talks to the server over MCP, over HTTP on localhost.](<../../../assets/how-it-works/How Hierograph works@1x.png>)

## Bytecode, not text

Hierograph reads compiled class files with its own scanner, built on ASM. A syntactic
parser sees `foo.bar()` and records a call to *some* `bar`. The scanner knows *which*
`bar` it is, on which resolved type, reached through which inheritance path, across
library dependencies and generics. The dependencies are resolved facts, not textual
guesses.

Hierograph never compiles anything. Your build does.

## The build manifest

Some facts only the build knows: the modules, their output directories, and their
resolved classpaths. These come from a small manifest, `.hierograph/manifest.json`,
which the [Maven plugin](/reference/maven-plugin/) or the
[Gradle plugin](/reference/gradle-plugin/) writes. For a Maven project, the Docker
image generates the manifest inside the container, so the project needs no change.

## In memory

The hierarchy and every type-level dependency stay in memory, so aggregation, impact
and reachability queries answer at any level without a database round trip.
Member-level detail is kept in a Parquet snapshot beside it.

There's no graph database to run, and nothing leaves your machine: the server
listens on `localhost` only.

## Skills

The MCP tools answer questions; the [skills](/reference/skills/) turn those answers
into results, such as a checked extraction plan or a link into the web UI. Skills are plain
`SKILL.md` instructions that an agent follows.
