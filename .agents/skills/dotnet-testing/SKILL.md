---
name: dotnet-testing
description: Develop and verify .NET tests with the existing runner, deterministic isolation, and evidence of actual test discovery and execution.
---

# .NET Testing

Use this skill for .NET tests; use $csharp-implementation for C# tests, $test-driven-development for authorized behavior changes, and $integration-e2e-testing for real-boundary checks. For other .NET languages, follow their existing language conventions. Preserve the existing test projects, framework, runner, SDK, and approved dependencies.

## Workflow

1. Inspect requirements, contracts, adjacent tests, target frameworks, runner configuration, and standard local and CI commands. Identify the observable behavior, test level, and the expected tests to discover before editing.
2. For an authorized behavior change, start with a focused failing unit or component test and use the red-green-refactor workflow. For a test-only request or independent verification, assess the existing behavior without requiring an initial failure; report defects to the implementation owner instead of changing production code unless authorized.
3. Use existing language and test conventions, descriptive names, clear arrange-act-assert structure, and direct assertions. Prefer unit tests for isolated decisions; add integration checks when behavior crosses an approved real boundary, using the existing harness and authorized dependencies. Cover relevant asynchronous behavior, cancellation, and failures; await asynchronous work rather than blocking or using arbitrary delays.
4. Isolate test data and resources so tests are deterministic and can run independently. Use unique resources where needed, control time or external inputs through established seams, and clean up resources owned by the test even on failure. Do not mutate shared or production systems without authorization.
5. Run the narrowest applicable command using the repository's configured runner, then required broader checks. Check discovery and execution output: confirm the expected tests were found and passed, and report test counts, failures, skips, and commands. A successful process with zero discovered or executed tests is not passing evidence; investigate runner, filters, and target framework or report the gap.

## Runner and async checks

- Identify the SDK, test framework, adapters, and selected runner from the workspace configuration and CI commands. VSTest and Microsoft.Testing.Platform can expose different discovery, command-line options, and filter syntax. Check the actual runner's help and project configuration before choosing commands; do not assume VSTest's `--filter` syntax works with every Microsoft.Testing.Platform setup.
- For a VSTest-based project, `dotnet test --list-tests` can inspect discovery and `dotnet test --filter "FullyQualifiedName~Namespace.TestClass"` can run a focused selection. For Microsoft.Testing.Platform, use its configured invocation and supported discovery and filter options; confirm the selected tests in its output.
- In C# tests, return `Task` and await asynchronous assertions. For cancellation, use a deterministically canceled token. In xUnit, `await Assert.ThrowsAnyAsync<OperationCanceledException>(() => service.RunAsync(canceledToken));` accepts derived exceptions such as `TaskCanceledException`. Use `ThrowsAsync` only when the exact exception type is part of the contract.

## Boundaries

- Do not introduce a new test framework, dependency, project, or test seam without approval; escalate contract or testability issues to the technical architect.
- Developer checks provide implementation evidence, not an independent acceptance verdict. Report unavailable environments and unverified real dependencies explicitly.
