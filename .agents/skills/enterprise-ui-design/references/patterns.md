# Cloudscape interaction patterns

## Navigation and density

- [Side navigation](https://cloudscape.design/patterns/general/service-navigation/side-navigation/) handles structural navigation, not global controls. Give frequently browsed entities their own collection destinations; group them by the operator's work, not by API or database boundaries. Keep the sidebar shallow and reveal deeper paths in the content. Show the current collection when viewing a record without listing individual records in the sidebar. Give global utilities one predictable home rather than duplicating them across navigation layers.
- [Resource details](https://cloudscape.design/patterns/resource-management/details/) distinguishes a plain page, a tabbed page, and a hub. Use horizontal tabs for peer panels such as Overview and Activity. On a hub, give each related record its own link and recognizable identity rather than using a tab to silently switch records.
- Use [Cloudscape typography](https://cloudscape.design/foundation/visual-foundation/typography/) as the baseline: Open Sans, 14/20 body, 12/16 small text, and 24/30 page titles (font size/line height in CSS pixels). Use tokens or component defaults rather than hardcoding these dimensions. Use monospace where it improves scanning of IDs or code. Keep full essential values reachable by keyboard if truncated.
- Use [density settings](https://cloudscape.design/patterns/general/density-settings/) for a saved workspace preference. If a high-volume collection warrants a local compact option, use supported row-spacing controls rather than shrinking text. Use collection preferences for optional columns. Avoid fixed row heights that clip wrapped labels, translations, or enlarged text.

### Icon-led sidebar

- **Expanded:** Pair a short label with a recognizable, distinct icon for every sibling at the primary navigation level. Use the project's icon set. Keep the same icons, order, and destinations across densities. Tune sidebar spacing separately from table density so links stay easy to scan and activate.
- **Groups:** Follow the [workspace navigation defaults](../SKILL.md#workspace-navigation-and-panels) for disclosure labels and current-destination treatment. When the current link is hidden, keep its location clear in the rail or page context.
- **Collapsed desktop:** Following [LiteLLM's dashboard](https://github.com/BerriAI/litellm/pull/51257), keep frequent destinations in a rail instead of making operators reopen the menu to switch sections. Preserve visible and programmatic current-location cues. Expose each link's text as its accessible name and as a tooltip on hover and keyboard focus. If the current child is hidden in the rail, show its section and page in breadcrumbs.
- **Nested and narrow:** A plain group heading is not a destination. Where a group icon can act as a disclosure, activating it expands the sidebar and opens the group without navigating. Otherwise, use the labeled expand control to reach children. On narrow screens use a labeled drawer, not a squeezed rail. Closing the drawer without navigating returns focus to its trigger. Switching sidebar states never changes the route, table query, or density preference.

## Collections and drill-down

- Use [table view](https://cloudscape.design/patterns/resource-management/view/table-view/) where values need to align for comparison. Choose columns based on the operator's next decision. Make bulk action scope explicit. Do not silently carry selection to unrelated results after a query change.
- **Search:** Put one primary search box in a predictable location across comparable lists. Add structured filters only when they help operators narrow results in ways text search cannot.
- **Sort:** Make relevant column headers sortable and show the active sort column and direction. Avoid a separate sort dropdown that duplicates the headers.
- **Page size:** In every table's top-right toolbar, place page navigation first, then a labeled **Rows per page** selector. Keep both above the column headers in visual and keyboard order, even when controls wrap. Do not put the selector in a footer or hide it in preferences. With one page or no rows, you may hide the page buttons, never the selector.
- Offer multiple sizes suited to the collection. Changing size must update the displayed rows or server query, preserve filters and sort, and reset or clamp the page to a valid position. Remember the choice across comparable lists where it makes sense.
- Apply [Langfuse's peek-in-place workflow](https://langfuse.com/changelog/2025-03-21-table-peek-view) with Cloudscape [split view](https://cloudscape.design/patterns/resource-management/view/split-view/): start closed and update the preview in place as the operator inspects successive records. Indicate the inspected row and show its identity in the panel. Keep preview state independent from any checked rows.
- Make the row itself the preview affordance where supported. Show visible keyboard focus and let Enter or Space on the focused row open the preview. Activating a link, checkbox, or menu in the row must perform only that control's action. On dismissal, return focus to the row or the fallback preview control; if it is gone, focus a meaningful nearby target. If accessible row activation is unavailable, use one named action such as "Preview case" for both pointer and keyboard rather than adding a radio column or changing table semantics.
- Prefer a resizable bottom preview when the table needs its width; use a side preview when both surfaces fit and benefit from being visible together. Show essential fields and short related lists, with tabs only for distinct groups. Keep record-wide actions on the full page. Use state cues for the inspected row, not link styling on plain cells. Don't add a duplicate "Open details" footer when the name link remains readily available.
- Connect collections through real relationships. Let users follow a parent record to its children and find the same children by filtering the child collection by that parent. Use the same canonical links from either path; let the child link back to its parent. A related-record tab can show a short list and link to the full, prefiltered collection when that supports the job.
- Apply [filter persistence](https://cloudscape.design/patterns/general/filter-patterns/filter-persistence-in-collection-views/) where users benefit from shareable list state. Validate query values and keep controls in sync with the active query. Preserve the origin control and scroll transiently, scoped to the history entry or return path and workspace; do not save these as global preferences.
- Restore the query before loading results, then restore scroll and focus once the origin row is available. If it is gone, keep valid inputs, resolve an invalid page or cursor without clearing filters, and focus the table heading or another useful control. Explain why the row is missing if known and safe to disclose. Use a real collection link as the fallback on fresh deep links. Breadcrumbs describe hierarchy, not browsing history.
- Check [WCAG 2.2](https://www.w3.org/TR/WCAG22/) for keyboard operation, visible and unobscured focus, targets, and reflow. Test with sticky table headers and overlays in place. Let the shell, filters, and pagination reflow even when the table needs two-dimensional space.

## Contextual inspectors

- Use a [secondary panel](https://cloudscape.design/patterns/general/secondary-panels/) beside the primary surface when a selected chart point, timeline event, or diagram element needs immediate detail. Update the right-hand inspector in place on selection, preserving the main surface's scroll, zoom, and selection context. Avoid stacking multiple inspection panels in the same workspace view.
- Follow the [workspace panel defaults](../SKILL.md#workspace-navigation-and-panels) for resizing, remembered widths, and narrow layouts. Give the inspector a labeled close control. Keep focus on the activating control for nonmodal updates unless the user enters the inspector; on dismissal, return focus to that control or a meaningful fallback.

## Worked example: Case queue

An operator reviews overdue cases and checks an account's standing before proceeding to the next case.

| Surface | Design |
| --- | --- |
| Workspace | Put Cases under Operations and Accounts under Directory. Give Cases a clipboard icon and Accounts a building icon; keep both reachable in the rail with focus labels. Show the collection in breadcrumbs on detail routes such as `/cases/CASE-482`. Use the top bar for workspace switching and profile. |
| Case queue | Show case link, status, priority, assignee, and due date. Offer Status and Due date filters and sort by due date. Where operators compare details repeatedly, inspect a row in a bottom preview without opening the case or selecting it for batch work. |
| Case detail | Show `CASE-482` and its status. Use Overview and Activity tabs if both are useful. Link to `Acme (ACC-61)` on its own route; the account can link to Cases filtered to that account. Inspect an activity event beside the timeline rather than below it. |
| Return | From page 2 of a filtered, due-date-sorted queue, open the case, then its account. Browser Back twice restores the queue query and puts focus on the case link once the row renders. If the case no longer matches, keep the filters and place focus on the table heading. |

Accept the flow when the operator can preview, open both records, and return to the next case without rebuilding the queue state, including without a mouse.
