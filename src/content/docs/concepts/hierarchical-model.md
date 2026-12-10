---
title: The hierarchical model
description: Nodes, the hierarchy, and how Hierograph rolls type-level dependencies up to packages and modules.
---

Hierograph models your system as a tree, and attaches weighted dependencies to it.

![A tree: the root hierograph with the packages scanner and model. scanner holds BytecodeScanner and ClassVisitor, model holds TypeNode and HierarchyModel. Two dotted class-to-class dependencies, ClassVisitor to TypeNode and BytecodeScanner to HierarchyModel, roll up into one red aggregated dependency from scanner to model, labeled 2.](../../../assets/the-hierarchical-model/hierograph-dependencies.svg)

## The hierarchy

Every node in the model has a **kind** and sits below exactly one parent:

| Level | Kinds |
|-------|-------|
| Group | `view.group`: a named group from a [view](/concepts/grouping-views/); groups can nest |
| Module | `java.module`: one build module, or one scanned jar |
| Package | `java.package`: contains sub-packages and types |
| Type | `java.class`, `java.interface`, `java.enum`, `java.record`, `java.annotation` |
| Member | `java.method` (constructors included), `java.field` |

Types your code uses but doesn't contain, such as JDK and library classes, appear as
`external.type` nodes below a module named *External Types*.

Groups exist only in a view. The scanned hierarchy starts at the modules; a view
inserts groups into it, for example above the modules, without changing a single
dependency.

A module's compiled tests are a module of their own, named `<module> (test)`, so you
can include or exclude them from any question.

## Two levels of dependency

**Type level.** A type-level dependency is one weighted edge from one type to another.
Its **weight** is the number of references from the source type and its members to
the target. Three calls and one field of type `Money` give `Invoice → Money` a weight
of 4. Each edge also carries flags: `is_extends`, `is_implements`,
`is_annotated_by` and `is_depends_on_other`.

**Detail level.** A detail-level dependency is one concrete reference between members,
with a relationship and a source line. For example, `Invoice.total()` *invokes*
`Money.plus(Money)` at line 42. It answers *how* one type uses another.

You can ask your agent at either level, for example:

| Level | Ask |
|-------|-----|
| Type | *"Which classes of the billing module use the customer module?"* |
| Type | *"How strongly does `Invoice` depend on `Money`?"* |
| Detail | *"How exactly does `Invoice` use `Money`? Show me the calls."* |
| Detail | *"Where in the code does the scanner touch the model?"* |

## Rolling up

Rolled up the tree, type-level edges become **aggregated dependencies** between
packages and modules. Their weight is the sum of the underlying weights, broken down
by kind: calls, inheritance, field types, annotations and more.

That's what makes questions at any level cheap: *how coupled are these two modules*
is a lookup, and *why* is a drill-down to the type pairs and source lines behind the
edge.
