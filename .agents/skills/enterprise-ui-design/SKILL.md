---
name: enterprise-ui-design
description: Design or build compact, table-first enterprise web interfaces such as admin consoles, back-office tools, and record queues. Use for hierarchical navigation, filterable collections, or drill-down across related domain records. Not for marketing pages or product discovery.
---

# Enterprise UI Design

Help operators find a record, inspect it, follow a relationship, and resume work without losing their place. Use Cloudscape as the design foundation. Use its React kit when the project already uses it, explicitly chooses it, or delegates kit selection for a new React console. In an established stack, adapt the patterns to existing components unless a migration is approved.

Apply Langfuse's peek-in-place workflow and LiteLLM's approach to making room for the work without hiding primary navigation. Borrow these behaviors, not their dependencies or pixel values.

## Design the operator workflow

1. Start with the agreed job, primary collection, and related records. Identify what operators need to recognize, compare, or act on before choosing columns or controls. Use the project's domain terms.
2. **Make the domain navigable from more than one direction.** Organize a shallow left sidebar around the records operators work with and keep the current collection active on detail pages. Where both paths serve the work, let operators browse a parent's related records or filter the child collection by that parent. Both paths lead to the same canonical record pages. Use tabs for peer views within a record, links for separate destinations, and breadcrumbs for useful parent paths. Give global utilities one predictable home.
3. **Learn one collection, know how to use the next.** Make the table the primary work surface for comparable records. Put a recognizable record link first, then status and decision-critical columns. Keep search, sorting, and pagination consistent across comparable lists. Apply search, filters, and sorting to the full accessible collection, not just the loaded page. Distinguish loading, an empty collection, no matches, and failure.
4. **Separate looking, navigating, and acting.** Where quick inspection helps, click the non-interactive part of a row or focus the row and press Enter or Space to preview it. Don't duplicate that interaction with a Preview button or require a radio. Use one named preview action instead only if the table cannot support accessible row activation. Make the record name and any related value with a destination real links, not separate navigation buttons. Keep other controls independent, reserve checkboxes for batch actions, and keep link color and underlining off plain values. Don't repeat a full-record link in the preview when it is already readily available.
5. **Put detail next to the context it explains.** Prefer a bottom preview, with tabs if useful, when operators need the table's width to compare rows. Prefer a closable, resizable right-hand inspector when they need details while keeping a diagram, timeline, or other work surface in view. Keep the work surface usable while resizing and use a labeled overlay when it cannot fit beside the work. Use the full record page for deeper work and record-wide actions.
6. Preserve the operator's place. Restore filters, sort, page or cursor, and scroll position on return to the collection. Focus the origin control after its row renders; if the row is gone, keep valid list state and focus a meaningful fallback. Keep shareable query state separate from transient scroll, focus, preview, and selection. Keep sensitive filter values out of URLs.

## Visual defaults

- **Make custom surfaces feel native without making them less capable.** Share the application's typography, spacing, and status tokens across standard controls, popups, charts, and diagrams. In a redesign, preserve the visualization interactions operators rely on. Use monospace selectively for IDs and code, and pair status color with readable text.
- **Tune density by surface.** Start with Comfortable and offer a saved Compact preference. A dense table does not require a cramped sidebar: keep navigation comfortably spaced in Compact and give it more room in Comfortable. Make the workspace efficient through focused columns and restrained chrome before shrinking type or interaction targets.
- On narrow screens, prefer full detail over a cramped record preview. If the table needs horizontal scrolling, contain it in the table region and keep filters and pagination reachable.

### Default visual theme

Use this preset for new Cloudscape enterprise apps. Keep existing apps' approved themes unless they opt in.

- **Foundation.** Start with Cloudscape Visual Refresh. Keep its typography, semantic colors, focus indicators, light and dark modes, and native card and panel shapes.
- **Buttons and filters.** Use 8 px corners for softly rounded, non-pill buttons. Match button-like filters to adjacent buttons in height, padding, and radius in each density without losing their checked or active states.
- **Sidebar density and icons.** Target 28 px rows in Compact and 36 px in Comfortable for the expanded desktop sidebar only. Prefer Lucide through supported icon slots when the project has no established icon set.
- **Tables and custom surfaces.** Keep native table spacing in each density. Use the active theme's typography, colors, and spacing in charts, diagrams, and floating panels without changing their interactions.
- **Inheritance.** Apply the preset once at the app root and scope sidebar overrides to navigation. Keep the native treatment where an override is not supported. Use the [React theme setup](references/cloudscape-react.md#default-visual-theme) for the token values and supported extension points.

#### Workspace navigation and panels

Use these defaults where the workflow calls for a workspace shell; adapt them to the approved stack and established UI patterns. Do not add a panel, picker, preview, or agent solely to match the preset.

- **Disclosure groups and destinations.** Use understated uppercase group labels at the same type size as destinations, with regular weight and muted, readable contrast. Use disclosure buttons with chevrons and indented children; each opens independently without navigating. Use distinct icons with regular-weight text for destinations, including file names when files are destinations. Keep names in their original case. Emphasize only the current destination with stronger text and a restrained row highlight or marker, not color alone. Expose current location programmatically and keep keyboard focus distinct. Preserve expanded groups separately from rail, panel, and density state.
- **Context switching.** Where work is scoped by project or workspace, put one labeled picker in the shell that shows the active context. Keep switching separate from in-context destinations. Put authorized management behind an explicit action (such as **Manage workspaces**) in the picker rather than listing administrative actions in the sidebar. Closing without choosing keeps the context and returns focus to the trigger.
- **Docking and resize.** Keep optional panels closed until there is a relevant task and a labeled way to open them. For docked left navigation and right source/detail panels, provide a draggable divider and a named, focusable resize control. Arrow keys move the divider in steps; expose the current width and its usable minimum and maximum. Set a minimum and maximum for each panel and reserve enough width for the main workspace. Remember each panel's last chosen docked width independently; clamp on reopen or viewport change without overwriting the saved preference or the other panel's width preference. Keep panel toggles and resizing from changing the current destination or selection.
- **Narrow layouts.** Where useful on desktop, collapse navigation to a named, keyboard-reachable icon rail with the active destination visible and a labeled way back to nested links. When the main workspace and a panel no longer fit, use labeled overlays instead of forcing a split. Keep text labels in the navigation drawer; provide Close and Escape, move focus into modal overlays, and restore focus to the trigger or a meaningful fallback on dismissal. Do not replace saved desktop widths with overlay widths.
- **Optional workspace tools.** Where whole-project review is part of the task, offer a labeled preview action above the workspace. Open the full-project preview over the workspace without discarding edits, selection, or scroll; allow Close or Escape and return focus to the trigger. Where an in-context agent is useful, keep it closed until requested and let users move its floating window by dragging its header or using a keyboard-accessible move control. Keep the window inside the viewport and allow dismissal without losing workspace context. Use a labeled drawer or full-screen view when floating would obscure the work.

## Deliver and verify

- Before implementing visual changes, say whether they use native configuration, a supported theme override, or a departure from the design system. Explain what changes and what stays intact. Prefer native options, limit overrides to their intended scope, and get approval before a departure.
- For design, describe the shell, key columns and actions, routes, return behavior, and states for a representative flow. Read [interaction patterns and worked example](references/patterns.md) for navigation, density, and drill-down choices.
- For implementation, finish one complete flow before generalizing. When using Cloudscape components, read the [React implementation guide](references/cloudscape-react.md) and reuse the project's router and data layer.
- For an implemented UI, verify a keyboard-only journey from a filtered list to a related record and back. Check sidebar states and nested links, direct links, restored list state and focus, compact targets, and reflow. Where applicable, check that preview, links, and batch actions stay distinct, that resizing or closing an inspector preserves context, and that custom surfaces match the theme without losing interactions. Report what was checked; a design review does not establish browser behavior or accessibility.
