---
title: Limitations
description: What Hierograph can't see, and what it doesn't support.
---

## What bytecode can't show

Hierograph reads compiled class files, so it sees what the compiler resolved. Some
things leave no trace in the bytecode:

- **Compile-time constants.** The compiler copies a `static final` constant into the
  class that uses it, so using the constant leaves no reference behind.
- **Reflection and string-based wiring.** A class loaded by name, or a bean wired by
  a string in configuration, doesn't appear as a dependency.

## Builds

- Maven 3.9 or later, and Gradle 8.11 or later.
- Android and Kotlin Multiplatform projects aren't supported. Only their plain JVM
  projects appear.

## Languages

Hierograph goes deep on the JVM rather than wide across many languages. Its core
doesn't depend on the scanner: the model is built from resolved structural facts,
which the bytecode scanner provides for the JVM. Other languages could plug in
through scanners of their own.
