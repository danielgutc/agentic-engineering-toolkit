---
name: integration-e2e-testing
description: Design, implement, run, and diagnose integration, contract, end-to-end, acceptance, and regression tests across real boundaries. Use for developer integration checks or independent assembled-system verification. Do not use for isolated unit-level TDD or to change production behavior to satisfy tests.
---

# Integration and End-to-End Testing

Produce evidence that approved behavior works across component, process, data, and user-facing boundaries. Establish whether the task is an implementation owner's integration check or independent verification; the former supports handoff, while the latter provides a separate acceptance verdict.

## Mandatory checks

Carry each applicable mandatory rule from the agreed scope and skill versions into the existing test plan with its expected evidence and reviewer. Compare results with that plan before handoff. Missing, stale or unavailable evidence is Unverified. Failed or Unverified obligations block affected completion. Require an explicit owner decision with scope, revision and reason for each exemption. A developer pass leaves independent review pending.

Use the [file obligation check](references/obligations.md) for a file-based handoff or an equivalent existing check. An explicitly designated service can enforce the same rule for its activity. Never infer service activation. Keep one authoritative record.

For enterprise UI changes use the enterprise-ui-design visual contract. Run positive visibility and interaction assertions against the actual populated screen, including non-table views. Demonstrate that hiding the primary work fails the check. Measure the agreed layout and inspect the rendered states independently. Return distinct functional and visual verdicts.

## Workflow

1. Map requirement identifiers, acceptance intent, interfaces, and risks to observable integrated scenarios.
   For implementation checks, start with the smallest complete behavior and riskiest approved real dependency before broader parallel work. Include browser smoke checks only when the behavior has a UI; report unavailable dependencies as coverage gaps rather than treating mocks as real-boundary evidence.
2. Choose the lowest test level that exercises the real risk: integration, contract, end-to-end, or acceptance.
3. Define environment, identity, service, data, fixture, isolation, cleanup, and observability needs before automating. Place unit-owned tests with their implementation workspace and keep tests spanning several workspaces or the assembled system at the established repository level.
   Track the temporary paths, processes, containers, and databases created by this run. Use an isolated OS temporary directory for disposable files. Register teardown as resources are acquired so partial setup, failure, and cancellation release only this run's resources. Copy required, sanitized evidence to the designated location before cleanup. Verify teardown and report any leftovers at handoff.
   For shared UI changes, map affected layouts to representative routes and entry states, including screens used as setup for another test. For example, open a standalone login page signed out in a fresh browser context, inspect the settled form, then exercise its validation feedback with a test account. For theme changes, inspect the affected modes and check text and control contrast against their rendered surfaces. Record the route, state, theme and inspected capture with the deployment evidence. Group screens that share the same affected layout and controls.
4. Implement deterministic scenarios with explicit preconditions, actions, outcomes, and diagnostic evidence.
   For an interaction regression, exercise the transition that exposed it. For example, start with a known applied filter, edit it, move focus, and inspect the pending state before submitting. Verify what the results and caption represent on both sides of submission. For a geometry defect, check the affected control, its visible focus indicator, and its clearance from adjacent content. Page-level overflow alone cannot establish that clearance. Keep the smallest reproducing check in the application's regression suite.
   For an explicit-apply form, assert the visible feedback after a meaningful edit and its removal or update after submission. A permanently visible Apply button can be present in both states. If nothing tells the user that edits are pending or which values still govern the results, report the missing feedback even if filtering passes. Capture the literal cue you relied on.
5. Use Robot Framework or a comparable project-approved tool when it improves readable cross-system or user-journey automation.
6. Run the narrow scenario first, then the relevant regression set, preserving logs and evidence needed to reproduce failures.
   For a user-visible change, exercise the affected journey on the first usable development deployment. Before promotion, verify the release candidate on its deployed URL using its actual routing, authentication and service connections. After rollout, repeat a short, safe version on the target deployment. At each checkpoint inspect the rendered result against the expected user outcome. Reuse an existing check when it covered the same deployed build, environment and state.
7. Classify failures as product, contract, test, data, environment, or intermittent; route them to the owning role without guessing.
8. Report coverage, evidence, environmental limitations, defects, and residual risk against the traced requirements.
   For visual checks, identify the build, browser, device or emulation, and interaction states actually inspected. Label automated assertions, human or agent inspection of captures, and deployed checks according to the evidence collected.
   Attach the inspected screenshots or reference their access-controlled location. Record the deployment, build, journey, expected and observed result, and any substituted data or service. Mask private values in retained evidence. If access prevents inspection, mark that deployment's visual check as unverified and identify the missing access. Local renders and health checks can be reported separately.
   Stop when completion criteria and required checks pass. Repeat verification only after relevant changes, failures, or unresolved concerns, and label developer evidence separately from an independent verdict.

## Boundaries

- Do not duplicate domain logic in test keywords or expected-value calculations.
- Do not mask flakiness with retries until the source and retry semantics are understood.
- Do not use full end-to-end tests when a stable contract or integration test gives better feedback.
- Do not mutate production systems or shared environments without explicit authorization.
- Use $implementation-workspace-layout only when verification work must create or change test-placement boundaries; otherwise preserve the established layout.
