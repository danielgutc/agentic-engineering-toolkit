# C# language choices

Use the simplest construct that preserves behavior. Prefer the defaults below. Use conditional features when their benefit is clear at the call site. Reserve specialized techniques for an actual constraint, not a shorter implementation.

## Types and construction

- Prefer classes for identity and behavior. Use explicit constructors and `readonly` fields for injected dependencies. Reserve class primary constructors for cases where capture, initialization and lifetime remain clear. Use partial types mainly for generated or framework-owned boundaries.
- Prefer auto-properties with the narrowest setter needed. Use get-only or `init` for values fixed at construction, and `required` for mandatory initialization when compatible with callers. Validate invariants separately: `required` does not validate the supplied value.
- Use records for data whose equality should depend on its members. A short positional record can clarify a message or value object. Prefer named properties over long positional lists. Check member equality and mutability: copying a record can still share mutable collections. Do not turn an entity into a record just to remove boilerplate.
- Use generic collections with visible element types. Use collection expressions when the target type and construction cost are clear. Keep tuples, deconstruction and anonymous objects small and local. Give durable contracts meaningful names. Discard a result with `_` only when ignoring it is intentional and safe.
- Use named arguments to explain booleans or easily transposed values. Reserve optional parameters for stable, unsurprising defaults.

## Decisions and nulls

- Prefer guard clauses and ordinary `if` or `switch` statements for branching or side effects. Simple type patterns such as `payment is CardPayment card` avoid a second cast. Break nested property patterns into named checks, preserving null and short-circuit behavior.
- Use switch expressions for simple value mappings and a single ternary for an obvious choice. Avoid nested ternaries. Use expression bodies for simple properties and trivial methods; use blocks for validation, multiple steps or side effects. Keep local functions small and closely tied to their caller.
- Prefer nullable reference types in new code where supported. Express absence as `Customer?` rather than a misleading non-null contract. Use `is null`, `is not null`, `?.` and `??` when the fallback matches the business rule. Use `??=` only for clear initialization. Do not silently substitute a default for a required value.
- Prefer a guard or a correct annotation to the null-forgiving `!`. Reserve suppression for an established invariant the compiler cannot see; it adds no runtime check. Use `nameof` for symbol references. Validate inputs at boundaries, follow the existing error contract and use `throw;` when rethrowing the current exception.

## Queries and iteration

- Keep readable LINQ, in query or method syntax. Split nested lambdas or long pipelines at meaningful decisions, not arbitrary line counts. A named predicate can help in memory, but an ordinary method may not translate through a remote provider. Do not force client-side execution to simplify the syntax.
- Keep anonymous projections local, for example `var summaries = orders.Select(order => new { order.Id, order.Total });`. Use a named result when it crosses a contract. Verify when a deferred sequence runs, how many times it runs and whether its source will still be alive. Use `yield return` only when lazy iteration is intentional.
- Prefer `foreach` for visible effects, early exits or per-item error handling. Use extension methods for cohesive, discoverable operations, not to disguise I/O or create a chain of unrelated functions.

## Asynchrony and disposal

- Prefer `async`/`await` and `Task` or `Task<T>` for asynchronous operations. Pass the caller's `CancellationToken` through cancellable calls. Avoid `.Result`, `.Wait()` and fire-and-forget tasks. Reserve `async void` for required event handlers with a deliberate failure path.
- Use `Task.WhenAll` for independent work only when concurrency is safe for the shared dependencies and workload. Use `ValueTask<T>` for an existing API requirement or a measured benefit, not by default.
- Prefer a `using` block when a resource must be released before later work. Use a declaration when disposal at the end of the enclosing scope is intended. Use `await using` for asynchronous disposal. Await dependent work before leaving the scope; do not return a pending task or deferred sequence that still needs a disposed resource.

## File conventions and specialized features

- Prefer file-scoped namespaces where supported and string interpolation for ordinary text. Keep structured log templates stable. Use raw strings for clearer multiline content. Limit implicit or global usings to established shared imports and top-level statements to simple entry points.
- Reserve operator overloads for unsurprising semantics. Use reflection, expression trees, source generators and advanced generic constraints only for demonstrated requirements. Prefer ordinary collections unless an API or measured cost justifies `Span<T>` or `Memory<T>`.
- Avoid introducing `dynamic`, unsafe code or preview features in ordinary application work. Isolate an approved interop or low-level exception behind a typed boundary and test it.
