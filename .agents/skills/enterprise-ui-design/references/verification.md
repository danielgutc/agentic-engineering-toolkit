# Whole-screen verification

Use the smallest representative journey that exercises the design risk. Check the initial populated screen and a demanding state (long labels, dense data, wrapped filters, open inspection or conflicting edits). Use the affected widths and densities. Check loading, empty, partial and failure states where the change affects them.

1. **Composition.** Inspect the entire viewport before zooming into details. Can the operator identify the subject, scope, primary work and next action? Look for unrelated sections touching, drifting column edges, buttons aligned to labels, orphaned actions and excessive empty chrome. Check actual rendered gaps against equivalent sibling groups and the design scale, not component names. Intentional shared borders are not missing whitespace.
2. **Target fidelity.** Where a target exists, compare the same state side by side at matched viewport, theme, density and representative data when possible. Check region order, relative widths, vertical rhythm, typography and visible work before fine styling. Separate necessary extensions from accidental drift. If inputs differ, compare organization rather than claiming pixel parity.
3. **Task retention.** Exercise the mapped task by pointer and keyboard, including a capability absent from the mock if applicable. Confirm the exact item, state change, return context and focus. Verify narrow reflow does not hide essential context or controls. A still image cannot prove this.

Correct unintended deviations at the shared layout or component boundary, rerender the failed state and inspect an affected sibling before propagating the pattern. Do not compensate for broken grouping with scattered margins. Report observed results, deliberate departures and unverified checks separately. If only designing, provide these as acceptance checks, not passing results.

## Independent visual review

1. **Freeze the first draft.** After the builder's own checks, keep the runnable revision and captures of the populated entry and key interaction at representative desktop and narrow widths. Record the fixture, density and task. Do not replace these captures with a later fix.
2. **Review without coaching.** Through the coordinator and existing approval rules, give a separate reviewer the task, requirements, any approved target and the runnable draft or captures. Withhold the builder's rationale and suspected defects. Without a target judge composition and task success, not similarity to a preferred layout. Inspect the first viewport as well as the full flow. Mark unseen behavior unverified.
3. **Return actionable findings.** For each failed check give the state, viewport, visible problem and effect on the task. Correct in a separate revision, then have the reviewer repeat the same checks and verify adjacent states. Keep the original verdict. Stop when checks pass, the agreed review budget is exhausted or a decision is needed. Report remaining failures.

For example, a cropped narrow screenshot can hide overflow. Compare the document width with the intended viewport in entry, selected and return states. Distinguish intentional scrolling within a table from the whole document widening. After keyboard activation, verify that focus reaches the new content and returns to a meaningful origin; retained search text alone does not establish that.

If independent review is unavailable or not authorized, still perform the builder's visual checks and identify them as self-review. Never count them as independent acceptance.
