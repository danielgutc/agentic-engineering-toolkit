---
name: dotnet-implementation
description: Implement .NET application behavior within approved contracts using established hosting, dependency injection, configuration, logging, and cancellation conventions.
---

# .NET Implementation

Use this skill for .NET framework integration and $test-driven-development for authorized behavior changes. For C# code, also use $csharp-implementation; for other .NET languages, follow their existing language conventions. Preserve the approved workspace, component boundaries, public contracts, and existing stack.

## Workflow

1. Inspect applicable requirements, design, interfaces, tests, SDK and target frameworks, existing host setup, registrations, configuration, and validation commands. Identify the smallest complete behavior and its real dependencies before editing.
2. For behavior changes, express observable behavior in a failing test, then implement the smallest passing slice. Follow the established host setup and register dependencies where the application is assembled. Keep domain logic independent of hosting and infrastructure. Add packages only when approved and needed.
3. Register services at the composition root with lifetimes compatible with their dependencies and use. Avoid capturing scoped services in singletons, creating additional service providers, or disposing container-owned services manually. Dispose resources according to their ownership and use asynchronous disposal when appropriate.
4. Bind configuration using existing conventions. Validate required options and constraints at the appropriate boundary, preferably at startup when supported; report actionable failures without exposing secrets. Preserve existing configuration sources and precedence.
5. Use structured logging with stable message templates and safe, useful context; do not log secrets or sensitive payloads. Propagate cancellation tokens through asynchronous calls and distinguish requested cancellation from failures. Handle expected failures at the appropriate boundary without swallowing exceptions or changing the contract.
6. Verify the smallest complete behavior with focused tests and an authorized real-dependency check where relevant; use $integration-e2e-testing for boundary evidence. Run required project checks and report commands, results, unavailable dependencies, and residual risks.

## .NET examples

Adapt these C# examples to the existing host and contracts; they are not required abstractions for other .NET languages.

- A singleton hosted worker can inject `IServiceScopeFactory`, create one scope per operation, and resolve scoped work inside it. Concurrent operations need separate scopes; the worker's shared mutable state and singleton dependencies must be thread-safe.

```csharp
await using AsyncServiceScope scope = scopeFactory.CreateAsyncScope();
IJobProcessor processor = scope.ServiceProvider.GetRequiredService<IJobProcessor>();
await processor.ProcessAsync(stoppingToken);
```

- For an existing `Worker` configuration section bound to `WorkerOptions`, validate a positive batch size at startup using the project's options infrastructure:

```csharp
services.AddOptions<WorkerOptions>()
    .Bind(configuration.GetSection("Worker"))
    .Validate(options => options.BatchSize > 0, "BatchSize must be positive.")
    .ValidateOnStart();
```

- Log a non-sensitive identifier as a structured property, not interpolated text or a complete request payload:

```csharp
logger.LogInformation("Processed job {JobId}", jobId);
```

## Boundaries

- Do not redesign hosting, introduce services or new ownership boundaries, or change public interfaces without approval.
- Escalate ambiguous contracts, dependency direction, or missing test seams to the technical architect; route environment failures to the infrastructure owner.
