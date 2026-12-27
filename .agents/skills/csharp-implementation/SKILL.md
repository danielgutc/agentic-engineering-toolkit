---
name: csharp-implementation
description: Write or refactor readable C# production code, skeletons and tests. Use for explicit typing, LINQ, nullable contracts, control flow, async work and resource lifetimes, not solution scaffolding.
---

# C# Implementation

Make types, decisions and side effects clear to someone reading the source without an IDE. Apply these defaults to new and changed code, including tests. Explicit project instructions and established conventions take precedence; do not restyle unrelated code or edit generated files.

## Workflow

1. Check the project's effective C# version, nullable context, analyzers, `.editorconfig` and neighboring code. Stay within the supported language version and approved contracts. Do not upgrade the toolchain or enable preview features to shorten an expression.
2. Use $test-driven-development for authorized behavior changes. Use $dotnet-implementation for .NET hosting or framework integration and $dotnet-testing for .NET test execution. Keep pure language changes independent of those facilities.
3. Write explicit types for locals, including built-ins, `foreach` variables, `out` declarations and named stages of a query. Use `var` only when the type cannot be named, such as a projection containing an anonymous type. A long type, an obvious constructor or a descriptive method name is not an exception. Prefer `new()` when the concrete type is visible in the declaration; spell it out when the reader would need to look up a parameter or return type.
4. Prefer straightforward LINQ for selection, projection, ordering and aggregation. Use descriptive lambda parameters. Keep mutation and branching in ordinary statements. Preserve the static type, overload selection, nullability, query provider and point of enumeration when refactoring. Do not switch to `object`, `dynamic`, a broader interface or an eager collection just to remove `var`.
5. Use explicit constructors for services, guard clauses for failure paths, nullable annotations for optional references, and awaited tasks for asynchronous work. Consult the [language choices](references/language-choices.md) for conditional features, tradeoffs and exceptions.
6. Build and run the relevant checks in the owning workspace. Review the changed code for hidden execution, altered equality, lost cancellation and disposal timing. Report behavior, checks, any justified departures and unverified assumptions. During review, distinguish readability preferences from defects.

## LINQ without hidden work

For `IEnumerable<Order> orders`, name the deferred query and make the point where a list is needed explicit:

```csharp
IOrderedEnumerable<Order> pendingOrders = orders
    .Where(order => order.Status == OrderStatus.Pending)
    .OrderBy(order => order.CreatedAt);

List<int> pendingIds = pendingOrders.Select(order => order.Id).ToList();
```

For provider-backed queries, keep provider operations on `IQueryable<T>` until the intended execution boundary. For an empty list that will be populated later, write `List<int> pendingIds = new();` rather than `var pendingIds = new List<int>();`.

## Optional enforcement

Only when configuring style is in scope, merge the [explicit typing fragment](assets/editorconfig.fragment) into the applicable C# section of the workspace's `.editorconfig`. Respect nested overrides, generated-code exclusions and existing severities. Installing the skill does not change application settings.

For SDK build checks, inspect [EnforceCodeStyleInBuild](https://learn.microsoft.com/dotnet/core/project-sdk/msbuild-props#enforcecodestyleinbuild). Enabling it can run other rules too; do not change CI policy implicitly. Verify [IDE0008](https://learn.microsoft.com/dotnet/fundamentals/code-analysis/style-rules/ide0007-ide0008) warns for `var count = 0;`, accepts `int count = 0;` and leaves anonymous projections alone. The analyzer cannot judge whether a query or method is readable.
