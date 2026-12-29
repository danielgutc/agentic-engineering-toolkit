# Agentic Engineering Toolkit

Reusable Codex and GitHub Copilot agents with task-oriented skills for software engineering work.

The toolkit separates three concerns:

- Agents define who performs work, including role boundaries and permissions.
- Skills define how a repeatable engineering task is performed.
- Project repositories define what must be built and which local rules apply.

## Completion evidence

Plan applicable mandatory skill checks before work and report results against the same revision. Failed or Unverified items block the affected handoff. Explicit project-owner exemptions are scoped and recorded. See the [standalone file validator](.agents/skills/integration-e2e-testing/references/obligations.md). A project that designates an enforcement service keeps results there. UI changes require both functional and rendered visual evidence.

## Repository layout

```text
AGENTS.md            Repository-specific maintenance instructions
.codex/AGENTS.md     Global Codex agent-routing instructions (copied to ~/.codex/AGENTS.md)
.github/copilot-instructions.md  Global Copilot routing instructions (copied to ~/.copilot/copilot-instructions.md)
.codex/agents/       Native Codex custom-agent definitions
.github/agents/      Generated GitHub Copilot custom-agent profiles
.agents/skills/      Portable, progressively loaded skills
scripts/install/     Unified user-level copy management
scripts/tests/       Dependency-free structural validation
scripts/maintenance/ Agent synchronization tooling
CONTRIBUTING.md      Toolkit maintenance rules
```

## Agents

| Agent | Model | Primary responsibility | Default access |
| --- | --- | --- | --- |
| `product_owner` | `gpt-6.2-sol` (high) | Product outcomes, MVP scope, UX intent, and testable requirements | Workspace write |
| `ui_designer` | `gpt-6.2-sol` (high) | Screen flows, layout, navigation, and interaction states within agreed product scope | Workspace write |
| `ui_engineer` (pilot) | `gpt-6.2-sol` (medium) | UI implementation and migration, client state, accessibility, developer tests and rendered browser checks | Workspace write |
| `solutions_architect` | `gpt-6.2-sol` (xhigh) | System boundaries, domain architecture, C4 context and containers, and solution tradeoffs | Workspace write |
| `technical_architect` | `gpt-6.2-sol` (high) | Container internals, components, interfaces, skeletons, test strategy, and engineering toolsets | Workspace write |
| `software_engineer` | `gpt-6.1-terra` (high) | TDD implementation of approved behavior and developer-level tests | Workspace write |
| `infrastructure_engineer` | `gpt-6.2-sol` (medium) | DevOps, build, delivery, environments, observability, and infrastructure as code | Workspace write |
| `test_engineer` | `gpt-6.1-terra` (high) | Independent integration, contract, end-to-end, acceptance, and regression verification | Workspace write |

Agent model requirements use official OpenAI identifiers without the `chatgpt-` gateway alias prefix. An OpenAI-compatible gateway such as LiteLLM must expose the identifiers listed above; agents inherit the configured provider.

The default ownership flow is `product_owner -> solutions_architect -> technical_architect -> software_engineer/infrastructure_engineer -> test_engineer`. Each role stays at its assigned abstraction level, follows project approval gates, and returns consequential changes to the appropriate owner rather than silently widening scope.

`ui_designer` is a conditional specialist for screen and interaction decisions that need review before implementation. It hands off an annotated screen flow and explicitly uses `$enterprise-ui-design` for enterprise consoles. Routine changes that follow an established design do not need a separate handoff.

The **UI engineering pilot** is an alternative implementation owner, not a new phase. To try it once, ask: "Use `ui_engineer` to implement the approved results screen and verify the keyboard journey on desktop and phone." In Copilot use `ui-engineer`. To enable automatic routing for a project, add "Enable the UI engineering pilot for UI implementation" to its coordinator instructions. Installation alone does not change the default route.

During the pilot, UI-heavy work goes directly to the UI engineer. It uses `$enterprise-ui-design` for enterprise interfaces, checks visual references separately from required capabilities, and inspects rendered screenshots before handoff. The software engineer retains business logic, APIs and persistence. Small related edits stay with the current owner; the test engineer still supplies independent acceptance.

Before the first draft, `$enterprise-ui-design` checks the brief and project evidence. It asks only about unresolved choices that would change the design. When choosing a layout, it sketches what the operator needs to see before and after the main decision: annotate the approved reference for a port, or compare two arrangements for a new UI. A clear brief needs no questionnaire.

For UI migrations, name the approved visual target and any newer requirements. A request to start over does not change the agreed component kit or reopen deferred scope. `$enterprise-ui-design` distinguishes target, inspiration and pre-change evidence, and maps existing tasks even without legacy screenshots. Its [reference port handoff](.agents/skills/enterprise-ui-design/references/verification.md#reference-port-handoff) compares the first populated screen with the target and reports task completion separately from visual fidelity before release. Keep approved, sanitized references beside the owning feature or shell; keep run captures and diffs out of the reference set. The [composition catalog](.agents/skills/enterprise-ui-design/references/compositions.md) also supports work without a target.

For new screens and substantial changes, [independent visual review](.agents/skills/enterprise-ui-design/references/verification.md#independent-visual-review) keeps the first runnable draft separate from fixes. The builder and authorized reviewer use the same [visual contract](.agents/skills/enterprise-ui-design/references/verification.md#measure-the-visual-contract): the expected appearance, its source and how to check it. Each measures rendered controls independently. A passing workflow or screenshot alone cannot verify exact CSS values. Report missing measurements as unverified.

The root [`AGENTS.md`](AGENTS.md) contains repository-specific maintenance instructions. The reusable [`Codex routing instructions`](.codex/AGENTS.md) and [`Copilot routing instructions`](.github/copilot-instructions.md) ask their respective coordinators to infer the appropriate custom agent from an engineering request, so the user does not need to tag an agent. The installer copies them into `~/.codex/AGENTS.md` and `~/.copilot/copilot-instructions.md`; each coordinator remains responsible for approvals between lifecycle phases. Project-specific root `AGENTS.md` files can add local constraints. Toolkit maintenance conventions are also documented in [`CONTRIBUTING.md`](CONTRIBUTING.md).

Agents keep disposable test runs and diagnostics in temporary storage and clean up their own resources even after failures. Before handoff, the coordinator checks the workspace against its starting state and reports any remaining temporary resources. Required evidence stays in the project's designated location.

Coordinator routing, role ownership, and user approval gates are always active. The optional [`role-collaboration`](.agents/skills/role-collaboration/SKILL.md) module adds the structured handoff protocol and, independently, a context-minimization policy. Its module-local `config.json` enables both by default; set `enabled` to `false` to use the generic fallback, or set only `context_minimization` to `false` to retain the protocol without isolated-context guidance. Invalid or missing configuration safely uses the fallback.

The handoff protocol prefers completion notifications and uses a 60-second wait when progress depends on a specialist's result. This is coordinator guidance, not a change to the host's default timeout.

Custom agents contain reusable engineering lifecycle rules but no project-specific architecture. They inherit applicable project instructions and route repeatable work to relevant skills.

Codex TOML files are canonical for shared role instructions. Run `./scripts/maintenance/sync-copilot-agents.ps1` after changing them; the generated Copilot profiles preserve those instructions and reasoning effort, inherit the Copilot host's model selection, and record the canonical Codex model as metadata. Copilot role-to-model routing for newly launched agents is documented separately in `.github/copilot-instructions.md`.

## Execution and collaboration

For substantial coding changes, coordinators identify the critical path and smallest complete behavior, keep one ownership map, and give each task stable inputs, completion evidence, and an integration or review checkpoint. Implementation proves risky assumptions against approved real dependencies early, with supporting technical-design documentation proportional to unresolved decisions. These practices apply across services, libraries, infrastructure code, and user interfaces.

Implementation owners run relevant integration checks before handoff; browser smoke checks apply to UI changes. The test engineer supplies the later independent verdict. Completion criteria, focused verification, and lightweight attention to handoff delays and rework keep work moving within existing approval gates.

## MVP rationale ownership

The product owner records why the MVP is the smallest useful release, its users, scope, quality outcomes, and acceptance intent. The solutions architect justifies the chosen architecture against those inputs and known next capabilities. The technical architect records how components, contracts, dependencies, and test seams realize the approved direction.

Those decisions and their evidence belong in consuming project artifacts. Global Codex/Copilot coordinator instructions provide routing and approval behavior; implementation, delivery, and verification roles follow approved project contracts. The toolkit does not impose a universal MVP version label or architectural policy.

## Skills

Skills are independent capabilities rather than agent personas. A skill may be used by multiple agents; for example, both the solutions architect and infrastructure engineer may use `architecture-decision`.

| Lifecycle area | Skills |
| --- | --- |
| Collaboration | `role-collaboration` |
| Orientation and workspace layout | `repository-assessment`, `implementation-workspace-layout` |
| Product and specification | `product-discovery`, `requirements-specification` |
| Enterprise interface design | [`enterprise-ui-design`](.agents/skills/enterprise-ui-design/SKILL.md) |
| Domain and solution | `domain-modeling`, `solution-architecture`, `architecture-decision`, `c4-modeling` |
| Technical design and implementation | `technical-design`, `test-driven-development`, `code-review` |
| C# and .NET | [`dotnet-project-structure`](.agents/skills/dotnet-project-structure/SKILL.md), [`csharp-implementation`](.agents/skills/csharp-implementation/SKILL.md), [`dotnet-implementation`](.agents/skills/dotnet-implementation/SKILL.md), [`dotnet-testing`](.agents/skills/dotnet-testing/SKILL.md) |
| Integrated verification | `integration-e2e-testing` |
| Delivery and operations | `infrastructure-as-code`, `ci-cd-design` |

For reported UI defects, `enterprise-ui-design` guides inspection of the affected control and the surrounding screen during the user's interaction. `integration-e2e-testing` turns the reproducing transition into a regression check and records the build and device coverage.

When a reported issue illustrates a reusable visual lesson not already covered, the agent can [offer an Avoid / Prefer example](.agents/skills/enterprise-ui-design/references/verification.md#turn-a-reported-issue-into-an-example). It explains the proposed comparison and destination, then waits for your approval before creating it. The fix and routine verification can proceed independently.

Skill entrypoints stay focused. Conditional detail, such as strategic versus tactical domain-driven design, is loaded from references only when the task needs it.

For C# production code and tests, `csharp-implementation` favors explicit types, including `List<Order> orders = new();`. Reserve `var` for types that cannot be named, such as anonymous LINQ projections. Keep straightforward LINQ and make it clear when a query runs. The [language guide](.agents/skills/csharp-implementation/references/language-choices.md) explains when to use records, patterns, nullable references and async disposal. Existing project conventions take precedence.

To opt into explicit typing warnings, merge the [C# settings](.agents/skills/csharp-implementation/assets/editorconfig.fragment) into the workspace's `.editorconfig`. Check `EnforceCodeStyleInBuild` if you want build diagnostics too. Installing the skills does not change application files or CI policy.

Use `dotnet-implementation` for hosting, service lifetimes, configuration and logging. Use `dotnet-testing` with the project's existing test runner to confirm the intended tests actually ran. Neither requires changing the solution layout; `dotnet-project-structure` remains specific to scaffolding and migration.

Use `$enterprise-ui-design` for table-first consoles with collapsible icon-led navigation and multiple paths through related records. Preview from the row, navigate through record links rather than extra buttons, and reserve checkboxes for batch actions. Match the heights of single-line inputs and adjacent actions. Where the workflow needs a workspace shell, use an explicit context picker, independently resizable panes with matching toggles, and narrow-screen overlays instead of forced splits. Keep long sidebars in one scroll area and add secondary location text to distinguish similar destinations. For a new enterprise UI, the default is React, TypeScript, and Cloudscape unless an explicit project decision or user choice selects another stack. A backend stack alone does not establish an existing UI. Existing UIs retain their established stack unless migration is approved. The implementation handoff records evidence of the actual stack and applied theme for independent verification.

Every table, including an empty or single-page table inside a tab, must show **Rows per page** above the column headers, at the right after any page buttons. At every nesting level, leave visible space between a bordered section and its parent. The [nested table comparison](.agents/skills/enterprise-ui-design/references/visual-examples/nested-tables.svg) illustrates both rules.

When a brief includes positive and negative visual examples, the skill asks the reviewer to check the distinguishing relationship on both examples and on the rendered candidate. The [toolbar visual regression](scripts/tests/README.md#toolbar-visual-regression) demonstrates this without a backend.

The [enterprise UI skill](.agents/skills/enterprise-ui-design/SKILL.md#default-visual-theme) ships an opt-in Cloudscape theme module and a companion stylesheet for app-owned surfaces. Installing the skill does not style an application. Use the preset only where the approved target and project theme leave choices open.

Example screenshots are optional. Inspect the rendered interface during a representative task unless the change is small and localized or the user waives inspection. Each product owns its approved visual regression baselines.

For user-visible changes, inspect the first usable development deployment, verify the deployed release candidate before promotion, and smoke-test the journey on the target after rollout. Record which build and environment each screenshot shows and what the user could see and do there.

When shared UI styles change, trace their use in the target application and inspect a representative route for each distinct affected layout, including entry screens absent from the reference design.

Skills scale their work to the question. Repository assessment can return a focused impact analysis, architecture decisions can use qualitative priorities, and product discovery preserves a chosen direction while examining its assumptions.

An implementation workspace is an approved unit's owned build, test, documentation, toolchain, and generated-output boundary. It can contain several language projects or packages. Repositories may have one workspace or several independent sibling workspaces, including non-code units such as customized images or database schemas. The workspace skill does not create architecture boundaries; technology-specific skills, such as `dotnet-project-structure`, refine the structure inside an already known workspace.

Follow explicit repository instructions and preserve established layouts unless migration is requested. Otherwise, a single implementation unit uses the repository root as its workspace, with production source in `src/`, developer tests in `tests/`, and generated output in ignored `artifacts/` where those names fit the ecosystem. No `code/` wrapper is needed. Several independent units use `code/<unit>/`, each with its technology-native layout. Keep unit-local developer tests distinct from repository-level tests of the assembled system.

For a new full-stack application with separate backend and frontend sources and one release, [implementation-workspace-layout](.agents/skills/implementation-workspace-layout/SKILL.md) prefers `src/backend/` and `src/frontend/` in one workspace. Follow explicit project choices and framework conventions. Keep existing layouts unless a migration is requested. Use lowercase `poc/` at repository level for retained experiments and exclude them from production packages.

Codex discovers user-level skills under `~/.agents/skills` and user-level custom agents under `~/.codex/agents`.

## Install

Run the installer from PowerShell:

```powershell
./scripts/install/copy.ps1
```

The installer copies `.codex/AGENTS.md` into `~/.codex/AGENTS.md`, `.github/copilot-instructions.md` into `~/.copilot/copilot-instructions.md`, Codex agent TOML files into `~/.codex/agents`, Copilot agent profiles into `~/.copilot/agents`, and complete skill directories into `~/.agents/skills`. One copy workflow is used for every managed artifact. The script is idempotent and refuses to replace a differing destination unless `-Force` is supplied explicitly. Start a new Codex or Copilot CLI session after installation to load the user-level routing instructions.

The scripts normally resolve the current Windows profile automatically. Automation running under another account can select the intended profile explicitly:

```powershell
./scripts/install/copy.ps1 -UserHome C:\Users\danig
```

Inspect installation state without changing it:

```powershell
./scripts/install/status.ps1 -UserHome C:\Users\danig
```

Remove only unchanged copies managed by this checkout:

```powershell
./scripts/install/unlink.ps1 -UserHome C:\Users\danig
```

Disable the optional collaboration framework in an installed toolkit by editing `~/.agents/skills/role-collaboration/config.json` (or edit the source `.agents/skills/role-collaboration/config.json` before a future install):

```json
{ "enabled": false, "context_minimization": false }
```

Remove only its unchanged installed copy with explicit feature selection:

```powershell
./scripts/install/unlink.ps1 -UserHome C:\Users\danig -Feature role-collaboration
```

Use `unlink.ps1 ... -Feature role-collaboration -Force` only for a modified or source-orphaned installed copy. Deleting the source module does not remove its installed copy; it is reported as orphaned until targeted removal. In contrast, `copy.ps1 -Force` refreshes from the source and can reset locally edited `config.json` settings. Do not run install scripts against a real profile merely to test them. Changing flags or deleting the module affects future requests; it cannot unload instructions already present in an active conversation, so start a fresh Codex or Copilot session after installation, removal, or when shedding loaded context.

## Validate

```powershell
./scripts/tests/run.ps1
```

The checks validate agent fields, skill metadata and local reference targets, and the installation manifest without requiring third-party modules. Representative routing and behavior checks are described in [the skill scenarios](scripts/tests/skill-scenarios.md); they require a separate model evaluation.

## Delegation guidance

Multi-agent execution is useful for independent work, context isolation, and role-specific verification. It is not a default optimization for total token usage because each agent receives its own context.

- Keep sequential decisions in one thread.
- Delegate only bounded work with a clear return contract.
- Reuse evidence gathered by another agent instead of repeating repository scans.
- Prefer one specialist over several overlapping specialists.
- Ask agents to return concise conclusions, evidence, and unresolved decisions.
