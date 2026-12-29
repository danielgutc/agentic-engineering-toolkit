# Toolkit validation

Run all dependency-free structural checks from the repository root:

```powershell
./scripts/tests/run.ps1
```

The suite parses PowerShell, validates canonical agents and generated Copilot profiles, checks skill metadata and installation coverage, and verifies paths in the full-stack layout example alongside workspace-scoped .NET artifact and C# explicit typing settings. It does not install user-level copies, invoke custom agents, verify provider model availability, or mutate consuming repositories. For agent-definition, routing, model-identifier, or synchronization changes, run the live invocation smoke described in the repository's `AGENTS.md` before pushing.

Skill validation checks required metadata and local inline Markdown link targets in skill entrypoints and references. The dependency-free metadata reader supports single-line plain scalars for `name` and `description`; it does not parse optional YAML fields. Link checks resolve paths relative to the document and skip external URLs and fragment-only links. They check target existence, not fragment validity, reference-style links, or whether a skill makes good decisions.

`validate-skills-regression.ps1` exercises valid and invalid temporary skill fixtures. For routing and task behavior, use the separate manual evaluations in [skill-scenarios.md](skill-scenarios.md).

## Toolbar visual regression

Run `node scripts/tests/toolbar-visual.cjs` from the repository root with Node.js, a resolvable `playwright` package and its Chromium browser available. To reuse an existing installation, point `NODE_PATH` at its `node_modules` directory. For an installed Microsoft Edge browser, set `BROWSER_CHANNEL=msedge`. This optional browser check is separate from the dependency-free `run.ps1` suite.

The runner renders the skill's [avoid/prefer illustration](../../.agents/skills/enterprise-ui-design/references/visual-examples/toolbar.svg), then an [independent HTML toolbar](fixtures/toolbar.html). The same three checks distinguish control gaps, input/action alignment and separation before the results. A calibration mismatch or failing candidate exits nonzero. To check a different single-row desktop fixture, pass its local HTML path as the first argument. Give the visible control boxes the IDs `search`, `date` and `apply`, and the visible results surface the ID `results`. This checks layout, not filter behavior, exact theme fidelity or mobile reflow.

At the fixture's 1280 by 800 viewport and 1x scale, a visible gap is at least one CSS pixel; input and button edges can differ by at most half a CSS pixel for rounding. Those are measurement thresholds, not design tokens. A project with an approved gutter size should also assert that size in its own UI tests.
