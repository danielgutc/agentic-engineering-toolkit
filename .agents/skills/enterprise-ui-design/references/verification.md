# Whole-screen verification

Use the smallest representative journey that exercises the design risk. Check the initial populated screen and a demanding state (long labels, dense data, wrapped filters, open inspection or conflicting edits). Use the affected widths and densities. Check loading, empty, partial and failure states where the change affects them.

1. **Composition.** Inspect the entire viewport before zooming into details. Can the operator identify the subject, scope, primary work and next action? Look for unrelated sections touching, drifting column edges, buttons aligned to labels, orphaned actions and excessive empty chrome. Check actual rendered gaps against equivalent sibling groups and the design scale, not component names. Intentional shared borders are not missing whitespace.
2. **Target fidelity.** Compare the same state side by side at matched viewport, theme, density and representative data when possible. Check region order, relative widths, vertical rhythm, typography and visible work. Measure the visual contract even when there is no reference screenshot. If inputs differ, compare organization rather than claiming pixel parity.
3. **Task retention.** Exercise the mapped task by pointer and keyboard, including a capability absent from the mock if applicable. Confirm the exact item, state change, return context and focus. Verify narrow reflow does not hide essential context or controls. A still image cannot prove this.

Correct unintended deviations at the shared layout or component boundary, rerender the failed state and inspect an affected sibling before propagating the pattern. Do not compensate for broken grouping with scattered margins. Report observed results, deliberate departures and unverified checks separately. If only designing, provide these as acceptance checks, not passing results.

## Executable browser contract

Use the existing project runner and browser setup. When a table is in scope, adapt [ui-contract.mjs](../assets/ui-contract.mjs) and its [passing and failing fixtures](../assets/ui-contract.check.mjs) into the project's browser tests, or extend an equivalent local check. Keep the tests runnable from a clean checkout without the skill directory. Do not overwrite a local adaptation. With Playwright and Node, run `node --test ui-contract.check.mjs` from the copied directory (set `UI_BROWSER_CHANNEL` for an installed channel). This tests the checker, **not the application**. For Robot Framework or another existing stack, implement the same assertions in its native keywords or fixtures; do not install a second framework solely for this check.

### Project adapter

Keep selectors, expected names, translated labels, spacing tokens, authorized exceptions and data setup outside the checker. Use stable kit selectors or test hooks, not generated class hashes. Example inside an existing Playwright journey, after sign-in and fixture setup:

```js
import { auditUi } from "./ui-contract.mjs";

const kit = {
  collection: "[data-collection]",
  toolbar: "[data-paging]",
  navigation: "[data-pages]",
  size: "[data-page-size]",
};

await page.getByRole("tab", { name: "Orders" }).click();
await page.getByRole("table", { name: "Orders" }).waitFor();
const result = await auditUi(page, {
  state: "Customer details / Orders / desktop",
  expectedTables: ["Orders", "Returns"],
  selectors: kit,
  pageSizeLabel: "Rows per page",
  maxEndInset: 24,
});
console.log(result);
```

- Wait for every expected collection and its data, empty or error state to settle before calling. The audit checks the current document, not unopened tabs, other frames, shadow roots or unvisited routes. Visit each affected state explicitly. Use a frame or equivalent local helper where needed. A view with no tables needs its own positive assertions, not a passing empty table scan.
- The default scan includes visible native tables and ARIA tables, grids and treegrids. Keep this discovery independent of toolbar presence. `expectedTables` is a minimum inventory, not an allowlist; repeat a name for two instances. Use a visible caption, `aria-label` or `aria-labelledby`. Each collection needs its own wrapper, pagination toolbar and real size trigger. The optional `maxEndInset` measures the right edge in CSS pixels; set it from the approved layout for that state, not the example value. Adapt geometry for right-to-left layouts. Check that the document does not scroll sideways; wide content may scroll inside its own table.
- If a verified empty or single-page state intentionally hides navigation, set `singlePageTables: ["Returns"]` **only in that state**. The selector remains required. For an explicit project requirement overriding pagination, use a per-call `exceptions` entry with an exact `table` name and a nonempty `reason` referencing that requirement. Never infer an exemption from small sample data, a failed test or a missing control. Unmatched and ambiguous exceptions fail. Report `skipped` with reasons, not as verified tables. Exceptions cannot suppress missing expected tables or page overflow.

### Behavior and evidence

1. Cover multiple pages, one page and zero matches. Verify a later page by row identity. Tab from navigation into the size control, change it by keyboard, and assert the resulting rows or server request, valid page, retained filter and sort, and focus. Revisit tabs and expand embedded sections. Do not make a generic crawler click arbitrary buttons or submit real operations.
2. Extend the journey with relevant checks beyond pagination: focus return after closing a preview, selection and scroll restoration, sibling gaps and nested insets in each density, toolbar alignment, and narrow reflow. Use approved project values. Verify that a deliberately broken fixture fails for the intended reason and the corrected one passes. A visible, focusable trigger alone does not establish keyboard behavior or accessibility.
3. Give the app check a repeatable, nonzero-on-failure command. Use the existing verification pipeline where authorized. Distinguish a local command from required CI. Run the app checks and inspect representative screenshots at matching states; report the tested states, known exclusions and unverified areas. Do not replace whole-screen review or task checks with geometry assertions. If the browser or test harness is unavailable, state the gap rather than claiming a pass.

### Tables and nested sections

![Avoid: the tab group touches the card and the empty table has no selector. Prefer: repeat the inset and show Rows per page above the headers, after page navigation when present.](visual-examples/nested-tables.svg)

Check the two differences independently. In this illustration the table text lines up on both sides, but only the right example separates both borders and keeps the selector visible. Match the project's spacing scale, not the illustration's pixel values.

- Check each table with multiple pages, one page and no results, including after switching tabs. Verify the top-right controls in visual and keyboard order: page buttons when present, **Rows per page**, then the table headers and rows. Reject a footer-only selector. Check that wrapping keeps the controls above the headers and changing size by keyboard preserves filters and sorting.
- At each nesting level, measure from the parent's inner edge to the child's outer border on all sides. Compare with equivalent insets in each density. A padded outer card or padded tab labels cannot compensate for a nested border touching its parent. Distinguish separate sections from intentional dividers within one surface.

## Reference port handoff

At the first populated screen, put the reference and candidate captures side by side before reusing the layout elsewhere. In the existing handoff, identify both captures and their builds, route, state and viewport. Give two verdicts: **Task** (which journey passed, failed or was not exercised) and **Fidelity** (which inspected layouts match, differ or remain unverified). For a difference, name its effect on the work and the requirement that authorizes it, if any. An approved omission is not a defect; an unexplained move is not a match.

Carry these verdicts into the release decision. If the candidate layout changes, recheck the affected pair. If a target, route or viewport was not compared, list it as unverified rather than extending a desktop result to it. Native components and passing interaction tests are not evidence of a layout match.

For the [peer card comparison](visual-examples/card-spacing.svg), measure from the bottom border of one card to the top border of the next. Reject the unequal pair on the left. On the right, both gaps must match the approved spacing token for the active density; equal but collapsed gaps also fail.

## Measure the visual contract

When a reference shows both **prefer** and **avoid**, name the visible difference before styling. Check that the same criterion rejects the negative example and accepts the positive *before* applying it to the rendered candidate. If it accepts both, it does not detect the defect. For a screenshot-only reference, judge the visible relationship; do not infer an exact CSS value. Use approved project values where specified. An illustration is not authority for unrelated colors, borders, typography or dimensions.

For the [toolbar comparison](visual-examples/toolbar.svg), look at the control boxes, not the labels: adjacent controls have a visible gap, Apply lines up with the inputs, and results start below the controls with a distinct gap. In the candidate, measure those same edges at the comparable single-row state. A wrapped toolbar needs its own layout expectation, not the desktop alignment assertion.

Before implementation, put the expected checks in the existing plan or test: **surface and state | authority | property or relationship | expected value**. Use explicit requirements, approved tokens or measurements from the approved build. Never derive the expected value from the candidate's own styles. A screenshot alone rarely establishes an exact CSS value. For example:

| Surface and state | Authority | Check | Expected |
| --- | --- | --- | --- |
| Primary and secondary text buttons, toolbar and dialog | Approved project theme or [skill preset](../SKILL.md#default-visual-theme) | All four computed corner radii | Resolved text-button radius from that source |
| Search field and adjacent action on one line | Approved aligned toolbar | Visible top and bottom edges | Aligned in each supported density |

Use the project's browser tests or a browser evaluation. Wait for data, fonts, theme and layout to settle. Locate each representative control by role and accessible name, then measure the visible surface, not a label, wrapper or hidden copy. Include different variants and rendering contexts such as portals. Repeat in affected modes, densities, widths and interaction states.

- Use `getComputedStyle` or equivalent CSS assertions for individual radii, padding, typography and foreground/background colors. Compare resolved values in the same units and color space. A declared token or a matching control height does not verify its rendered corners.
- Use `getBoundingClientRect()` for actual sizes, alignment and gaps between elements. Check viewport visibility and occlusion after interaction, not only document width. Allow rounding tolerance only for geometry that needs it, not to excuse an incorrect token.

For example, in a Playwright test with `page` and `expect`, supply `expectedButtonRadius` as a CSS length from the approved contract, not from the candidate. A missing or ambiguous control must not pass silently.

```js
async function checkCorners(page, expect, name, expected) {
  const control = page.getByRole('button', { name, exact: true });
  await expect(control).toBeVisible();
  const radii = await control.evaluate(element => {
    const style = getComputedStyle(element);
    return [style.borderTopLeftRadius, style.borderTopRightRadius,
      style.borderBottomRightRadius, style.borderBottomLeftRadius];
  });
  expect(radii, `${name}: corner radii`).toEqual(Array(4).fill(expected));
}

for (const name of ['Apply filters', 'Reset filters']) {
  await checkCorners(page, expect, name, expectedButtonRadius);
}
```

Record expected versus actual values with the build, state and verdict. An unexplained mismatch fails visual acceptance even if the task works. Fix the shared cause, then remeasure the failed case and a sibling. If measurement is blocked, mark that check unverified and say why. Screenshots still matter for composition and legibility; neither form of evidence replaces the other.

## Turn a reported issue into an example

Check existing examples for the same lesson, even on a different screen. Reuse a match, such as the [toolbar comparison](visual-examples/toolbar.svg) for misaligned filter actions. Skip one-off content mistakes, issues without a visible distinction, and cases where the intended result is unclear.

If a comparison would help someone recognize the mistake elsewhere, describe the contrast, why it matters and where it would live. Ask through the coordinator when applicable. For example: "A focus ring can obscure the next label even when the fields fit. May I add a sanitized Avoid / Prefer pair showing covered versus clear labels to the project's form guide?"

Approval to fix the issue or take diagnostic captures is not approval to create a reusable example. Without a yes, leave the example out. If the user already explicitly requested that example and destination, proceed without asking again.

After approval, create the pair in the agreed location. Use fictional data and a small illustration or sanitized captures. Keep the content, state, viewport, density and theme comparable; isolate the reported difference. Label **Avoid** and **Prefer**, supply descriptive alternative text and explain the observable rule. Identify an illustration as such, not proof of a rendered fix. Inspect the pair and [check that the rule distinguishes both cases](#measure-the-visual-contract) before linking it from the relevant guidance.

Keep project examples with the owning feature. Only add a project-neutral example to the toolkit when that destination is approved; use its source `references/visual-examples/`, not an installed copy. Creating an example does not approve publishing it or making it a regression baseline.

## Independent visual review

1. **Freeze the first draft.** After the builder's own checks, keep the runnable revision and captures of the populated entry and key interaction at representative desktop and narrow widths. Record the fixture, density and task. Do not replace these captures with a later fix.
2. **Review without coaching.** Through the coordinator and existing approval rules, give a separate reviewer the task, requirements, approved references, visual contract and runnable draft. Withhold the builder's rationale, readings and suspected defects. The reviewer checks the expectations against their sources, independently remeasures the same controls and inspects the first viewport and full flow. If only captures are available, report measurable CSS and unseen behavior as unverified. Do not invent a target where none was approved.
3. **Return actionable findings.** Report visual conformance separately from task retention. For each failure give the state, viewport, expected and actual result, and effect on the task. Correct in a separate revision, then have the reviewer repeat the same checks and verify adjacent states. Keep the original verdict. Stop when checks pass, the agreed review budget is exhausted or a decision is needed. Report remaining failures.

For example, a cropped narrow screenshot can hide overflow. Compare the document width with the intended viewport in entry, selected and return states. Distinguish intentional scrolling within a table from the whole document widening. After keyboard activation, verify that focus reaches the new content and returns to a meaningful origin; retained search text alone does not establish that.

If independent review is unavailable or not authorized, still perform the builder's visual checks and identify them as self-review. Never count them as independent acceptance.
