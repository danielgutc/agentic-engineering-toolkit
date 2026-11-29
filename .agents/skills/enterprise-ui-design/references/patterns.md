# Cloudscape interaction patterns

## Navigation and density

- [Side navigation](https://cloudscape.design/patterns/general/service-navigation/side-navigation/) handles structural navigation, not global controls. Group collections by the operator's work, not by API or database boundaries. Keep the sidebar shallow and reveal deeper paths in the content. Show the current collection when viewing a record without listing individual records in the sidebar.
- [Resource details](https://cloudscape.design/patterns/resource-management/details/) distinguishes a plain page, a tabbed page, and a hub. Use horizontal tabs for peer panels such as Overview and Activity. On a hub, give each related record its own link and recognizable identity rather than using a tab to silently switch records.
- Use [Cloudscape typography](https://cloudscape.design/foundation/visual-foundation/typography/) as the baseline: Open Sans, 14/20 body, 12/16 small text, and 24/30 page titles (font size/line height in CSS pixels). Use tokens or component defaults rather than hardcoding these dimensions. Use monospace where it improves scanning of IDs or code. Keep full essential values reachable by keyboard if truncated.
- Use [density settings](https://cloudscape.design/patterns/general/density-settings/) for a saved display preference across the workspace, not a per-table font-size switch. Use collection preferences for page size and optional columns. Avoid fixed row heights that clip wrapped labels, translations, or enlarged text.

### Icon-led sidebar

- **Expanded:** Pair a short label with a recognizable, distinct icon for every sibling at the primary navigation level. Use the project's icon set. Keep the same icons, order, and destinations when spacing is reduced in Compact density.
- **Collapsed desktop:** Following [LiteLLM's dashboard](https://github.com/BerriAI/litellm/pull/51257), keep frequent destinations in a rail instead of making operators reopen the menu to switch sections. Preserve visible and programmatic current-location cues. Expose each link's text as its accessible name and as a tooltip on hover and keyboard focus. If the current child is hidden in the rail, show its section and page in breadcrumbs.
- **Nested and narrow:** A plain group heading is not a destination. Where a group icon can act as a disclosure, activating it expands the sidebar and opens the group without navigating. Otherwise, use the labeled expand control to reach children. On narrow screens use a labeled drawer, not a squeezed rail. Closing the drawer without navigating returns focus to its trigger. Switching sidebar states never changes the route, table query, or density preference.

## Collections and drill-down

- Use [table view](https://cloudscape.design/patterns/resource-management/view/table-view/) where values need to align for comparison. Choose columns based on the operator's next decision; use text search for known names or IDs and property filtering for combinations. Make bulk action scope explicit. Do not silently carry selection to unrelated results after a query change.
- Apply [Langfuse's peek-in-place workflow](https://langfuse.com/changelog/2025-03-21-table-peek-view) with Cloudscape [split view](https://cloudscape.design/patterns/resource-management/view/split-view/): inspect successive records without navigating away or resetting the table. Start with the preview closed; show essential fields and a link to the full record. Make row-to-row inspection keyboard-operable and respect an explicit close. Choose a bottom panel when the table needs its width, or a side panel when both views fit. If multi-select drives a panel, show useful combined information, not an arbitrary single record. Otherwise give preview and bulk selection separate affordances, or omit the preview.
- Apply [filter persistence](https://cloudscape.design/patterns/general/filter-patterns/filter-persistence-in-collection-views/) where users benefit from shareable list state. Validate query values and keep controls in sync with the active query. Preserve the origin control and scroll transiently, scoped to the history entry or return path and workspace; do not save these as global preferences.
- Restore the query before loading results, then restore scroll and focus once the origin row is available. If it is gone, keep valid inputs, resolve an invalid page or cursor without clearing filters, and focus the table heading or another useful control. Explain why the row is missing if known and safe to disclose. Use a real collection link as the fallback on fresh deep links. Breadcrumbs describe hierarchy, not browsing history.
- Check [WCAG 2.2](https://www.w3.org/TR/WCAG22/) for keyboard operation, visible and unobscured focus, targets, and reflow. Test with sticky table headers and overlays in place. Let the shell, filters, and pagination reflow even when the table needs two-dimensional space.

## Worked example: Case queue

An operator reviews overdue cases and checks an account's standing before proceeding to the next case.

| Surface | Design |
| --- | --- |
| Workspace | Put Cases under Operations and Accounts under Directory. Give Cases a clipboard icon and Accounts a building icon; keep both reachable in the rail with focus labels. Show the collection in breadcrumbs on detail routes such as `/cases/CASE-482`. Use the top bar for workspace switching and profile. |
| Case queue | Show case link, status, priority, assignee, and due date. Offer Status and Due date filters and sort by due date. Leave optional fields to column preferences. |
| Case detail | Show `CASE-482` and its status. Use Overview and Activity tabs if both are useful. Under an Account label, link to `Acme (ACC-61)` on its own route. |
| Return | From page 2 of a filtered, due-date-sorted queue, open the case, then its account. Browser Back twice restores the queue query and puts focus on the case link once the row renders. If the case no longer matches, keep the filters and place focus on the table heading. |

Accept the flow when the operator can identify both records and open the next case without rebuilding the queue state, including without a mouse. If rapid scanning is frequent, try a split preview before adding columns.
