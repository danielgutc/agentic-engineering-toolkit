# Toolkit Maintenance

## Mandatory rule changes

Identify the observable result, scope and evidence needed for each mandatory rule. Include positive and negative examples. Run the normal validation suite with Python 3 available. Preserve the same handoff outcomes with and without optional coordination. A browser checker fixture validates the checker itself. Verify each product with its own rendered browser tests.

## Purpose

- Maintain this repository as a reusable, project-neutral Codex and GitHub Copilot toolkit.
- Keep agent roles separate from task-oriented skills.
- Encode reusable blueprint principles while keeping project-specific lifecycle rules and architecture in each consuming repository.

## Repository model

- Store native Codex agents in `.codex/agents/`.
- Store reusable Codex agent-routing instructions in `.codex/AGENTS.md`.
- Store reusable Copilot CLI agent-routing instructions in `.github/copilot-instructions.md`.
- Store repository-specific maintenance instructions in the root `AGENTS.md`.
- Store generated GitHub Copilot agent clones in `.github/agents/`.
- Store portable skills in `.agents/skills/<skill-name>/SKILL.md`.
- Store user-level copy management in `scripts/install/`.
- Store structural validation in `scripts/tests/`.
- Store repository maintenance tooling in `scripts/maintenance/`.

## Agent rules

- Give each agent one standard engineering role with explicit boundaries.
- Treat `.codex/agents/*.toml` as the canonical agent definitions and `.github/agents/*.agent.md` as generated Copilot clones.
- Keep Copilot-only model overrides in Copilot synchronization tooling; do not add Copilot settings to canonical Codex agent definitions.
- Keep every Codex and Copilot agent synchronized. After changing a canonical agent, run `./scripts/maintenance/sync-copilot-agents.ps1` and commit both formats together.
- Never edit a generated Copilot agent directly; update its canonical Codex TOML and regenerate it.
- Maintain the canonical flow from product owner to solutions architect, technical architect, software and infrastructure engineers, and test engineer.
- Use the UI designer conditionally for unresolved screen and interaction decisions within agreed product scope, not as a required phase or a substitute for product, architecture, implementation, or verification ownership.
- Keep the UI engineer an opt-in implementation owner, not a mandatory design or review phase. Keep enablement and mixed-work routing consistent across coordinators. Route implementation handoffs and defects to the assigned owner. Keep reusable visual rules in `enterprise-ui-design`, not in the agent profile.
- Preserve abstraction levels and artifact ownership; return scope changes to the role that owns the affected decision.
- Use `gpt-6.2-sol` for product, UI design, the UI engineering pilot (medium), architecture, and infrastructure work, and `gpt-6.1-terra` for general software engineering and integrated-system verification. Keep model identifiers aligned with official OpenAI names and provider-exposed IDs, without the `chatgpt-` gateway alias prefix; preserve each role's reasoning effort unless intentionally changing it.
- Apply specification-driven development, C4, DDD, TDD, DevOps, and evolutive architecture only in the roles and lifecycle stages where they belong.
- Keep agent instructions concise and independent of a specific repository or technology stack.
- Keep MVP rationale with product, solution architecture, and technical architecture ownership and their project artifacts. Coordinators route and enforce approvals; downstream roles follow approved contracts. Do not repeat a blanket MVP release or architecture policy across global instructions, roles, and skills.
- Grant workspace write access only because each canonical role owns enduring artifacts, implementation, infrastructure, or tests; instructions must still constrain what it may change.
- Route agents only to skills that exist in this repository.
- Require concise handoffs containing conclusions, evidence, validation, and unresolved risks.
- Keep the shared `role-collaboration` handoff contract synchronized with both coordinator routing files; handoffs must carry approved scope, requirement IDs, decisions, open questions, deliverable, next owner, and separate requested/reported model fields.
- Keep shared execution guidance consistent across both coordinators: early evidence, stable task inputs, owned artifacts, completion criteria, and integration or review checkpoints. Use existing task records for ownership and delay tracking rather than adding mandatory ceremony.

## Skill rules

- Model a skill as a reusable procedure, not a persona.
- Give each skill a narrow trigger description and a self-contained workflow.
- Describe when a skill applies in natural language; no fixed trigger or exclusion phrases are required.
- Align skills with lifecycle outcomes and abstraction levels rather than duplicating an agent's full role.
- Keep shared entrypoints compact and load strategic, tactical, or technology-specific references only when needed.
- Scale procedures to the task and evidence. Make optional analysis conditional and preserve the user's chosen direction and scope.
- Put optional detail in `references/`, reusable output material in `assets/`, and automation in `scripts/`.
- Keep C# language conventions in `csharp-implementation`, .NET runtime integration in `dotnet-implementation`, runner guidance in `dotnet-testing`, and scaffolding in `dotnet-project-structure`. Keep analyzer settings opt-in. When changing the typing fragment, check it with a disposable SDK project as described in [the skill scenarios](scripts/tests/skill-scenarios.md#explicit-typing-diagnostics).
- Do not duplicate project templates or project-specific instructions in global skills.
- Generalize coding lessons across services, libraries, infrastructure code, and user interfaces, with supporting technical design and collaboration. Keep browser-specific checks conditional on UI work and distinguish implementation-owned integration evidence from an independent acceptance verdict.

## Installation rules

- Install agents, skills, and routing instructions as regular files and directories copied into their user-level locations.
- Copy `.codex/AGENTS.md` to `~/.codex/AGENTS.md`; keep repository maintenance guidance in the root `AGENTS.md` and out of the user-level installation.
- Copy `.github/copilot-instructions.md` to `~/.copilot/copilot-instructions.md` for user-level Copilot CLI routing; keep repository maintenance guidance out of it.
- Never replace a differing managed copy unless the caller explicitly uses `-Force`.
- Never replace or delete an unrelated target.
- Keep personal instruction files outside this repository.
- Mark independently removable feature entries in `scripts/install/links.json` with `optional: true` and a safe `feature` identifier. Missing optional sources may be skipped, but required sources remain failures; an installed optional copy whose source is gone is reported and preserved until explicit scoped removal.
- Keep optional-module validation inside the module where practical and let `scripts/tests/validate-optional-modules.ps1` dispatch it only while the source exists. Base role agents and routing files must retain the generic coordinator fallback without module-specific statuses or context policy.

## Verification

- Run `./scripts/tests/run.ps1` after changing agents, skills, synchronization tooling, or the installation manifest.
- Before pushing changes to agent definitions, routing, model identifiers, or synchronization tooling, use the live Codex runtime to invoke each affected custom agent with a minimal smoke task. Confirm a successful response and compare the configured model and reasoning effort with the canonical TOML. If one model identifier is shared, invoke every role that uses it. Record the results in the PR description and do not push if an invocation fails.
- Treat live invocation as a separate end-to-end check; structural validation in `./scripts/tests/run.ps1` does not verify provider model availability or agent startup.
- Keep validation dependency-free and compatible with PowerShell 7.
- Check skill metadata and local reference targets structurally. Use the representative requests in `scripts/tests/skill-scenarios.md` to evaluate routing and observable behavior when relevant skills change; metadata checks alone do not establish those outcomes.
- Extend `scripts/tests/validate-handoff-contract.ps1` when changing shared handoff or coordinator-routing requirements.
