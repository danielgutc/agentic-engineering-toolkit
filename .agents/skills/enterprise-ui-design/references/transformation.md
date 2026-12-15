# Reference and transformation decisions

## Identify authority by question

Look for references supplied with the request and beside the affected feature or shared shell. Establish their scope (whole page, region or state). A crop does not specify the rest of the page.

| Question | Evidence | Do not assume |
| --- | --- | --- |
| What must still work? | Current approved requirements, including changes since the prototype. Recover remaining tasks from existing behavior, tests and source. | A missing control means a retired capability, or every legacy quirk is required. |
| What should it look like? | Named target for the covered states. Inspect the rendered reference and its reusable layout components, tokens and breakpoints when available. | A target's sample data, permissions or persistence are production contracts. |
| What can vary? | Inspiration suggests qualities. A pre-change baseline protects unaffected behavior and appearance. A defect capture identifies what to fix. | Every supplied image is a target, or the latest build is approved. |
| What fills gaps? | Established project theme and closest approved sibling, then the [applicable preset](../SKILL.md#default-visual-theme) and supported kit patterns. | Unconfigured kit defaults override the preset or a new feature justifies a new visual language. |

Use the stated purpose, not file age, to resolve competing references. Ask a focused question only if ambiguity materially changes the result. Without old screenshots, trace entry points, state transitions and return paths in code, tests or a running build. Mark inferred or unverified behavior. With no visual target, use the [composition catalog](compositions.md) and existing project conventions.

## Map the work before choosing widgets

For a substantial port, keep a short mapping in the existing plan or response: **task and source -> decision and destination -> observable check**. Include what must be visible together, what changes on interaction and what survives return. For small changes, reason through just the affected task.

- **Match** an approved region when it serves the same task. Reuse its layout where compatible rather than approximating each gap independently.
- **Adapt** a presentation when volume, space or input method changes. **Extend** the closest group for a later requirement; keep its scope obvious.
- **Preserve** specialized interactions the kit does not cover. **Replace** a mechanism only if the operator can still achieve the same outcome with comparable context and precision. **Retire** only with explicit authorization.

Prefer supported compositions. Where the kit cannot preserve a task, explain the concrete gap and seek approval for a departure. Do not silently flatten a spatial or temporal comparison into a list, or copy a legacy screen wholesale. Resolve genuine conflicts with the user, not by quietly dropping either constraint.

## Build from the target inward

1. Compare target and baseline in the same task state. Identify which outer layout owns navigation, region widths, typography and theme. Check parent layouts and global styles, not just the named component. Scope shell changes to the requested flow when other routes are outside the brief.

   For example, suppose a legacy single column contains a heading, a canvas and selected details. The target has a navigation rail, a summary above the canvas and a side inspector. First compose the full frame using the kit's layout slots: navigation beside main, heading and summary above work, selected details in the conditional inspector. Move the existing canvas and details into those slots with one shared selection. Check the inspector opens beside the canvas on desktop and returns focus on dismissal. Do not start by converting individual labels, tabs or counts inside the legacy column. A vertical stack of metrics in a heading's actions slot can push the task down even if every widget is native.
2. Start the new view with the target layout and component hierarchy. Bind existing queries, state, actions and authorization through its regions. Never import demonstration data, mock responses or static screenshots as application content. Keep an existing custom surface only where needed for behavior and integrate its styling and controls.
3. Exercise a populated route and its selected state before expanding. Compare with the target side by side: which region dominates, what remains visible on selection, where actions live, and how the work reflows. [Measure the same visual contract](verification.md#measure-the-visual-contract) on the destination, including embedded controls. Fix accidental inheritance and missing regions. Record intentional adaptations and the requirement behind each.
4. Verify the dependency manifest, lockfile, theme entry point and build path. A package that happens to be installed locally is not a reproducible migration. Run existing checks without weakening assertions, then test the mapped journeys. Report partial delivery when a required region or task remains absent.

## Example: moving a planning board

An approved prototype shows a weekly grid. The existing planner lets users compare simultaneous bookings; a later requirement adds maintenance closures. Match the grid and its date controls. Extend the grid with labeled unavailable intervals, not a separate list that forces mental alignment. Preserve keyboard access to each overlapping booking and the visible week on return. Check a week containing both overlaps and closures. If the kit calendar merges overlaps without a way to inspect them, that substitution fails even if the empty calendar matches perfectly.
