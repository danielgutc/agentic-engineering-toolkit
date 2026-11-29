---
name: enterprise-ui-design
description: Design or build compact, table-first enterprise web interfaces such as admin consoles, back-office tools, and record queues. Use for hierarchical navigation, filterable collections, or drill-down across related domain records. Not for marketing pages or product discovery.
---

# Enterprise UI Design

Help operators find a record, inspect it, follow a relationship, and resume work without losing their place. Use Cloudscape as the design foundation. Use its React kit when the project already uses it, explicitly chooses it, or delegates kit selection for a new React console. In an established stack, adapt the patterns to existing components unless a migration is approved.

Apply Langfuse's peek-in-place workflow and LiteLLM's approach to making room for the work without hiding primary navigation. Borrow these behaviors, not their dependencies or pixel values.

## Design the operator workflow

1. Start with the agreed job, primary collection, and related records. Identify what operators need to recognize, compare, or act on before choosing columns or controls. Use the project's domain terms.
2. Give each navigation layer one job. Use a shallow, grouped left sidebar for workspace sections and collections. Keep the current collection context visible on detail routes. Use the top bar for workspace identity and global utilities. Use horizontal tabs for peer panels within a section or record, links for separate destinations, and breadcrumbs for useful parent paths. Omit redundant layers.
3. Make the table the primary work surface for comparable records. Put a recognizable record link first, then status and decision-critical columns. Keep opening a record distinct from selection and actions. Add search, filters, sorting, and display controls as needed. Distinguish loading, an empty collection, no matches, and failure. Apply filtering and sorting to the full accessible collection, not just the loaded page.
4. Give records canonical detail URLs with recognizable identity, status, and labeled links to related records. Use an in-context preview when operators repeatedly inspect rows; use full detail for deeper work, direct links, and narrow screens. Never make a whole row the only way to open a record.
5. Design the return trip. Restore filters, sort, page or cursor, and scroll position on return to the collection. Focus the origin control after its row renders; if the row is gone, keep valid list state and focus a meaningful fallback. Keep shareable query state separate from transient scroll, focus, and selection. Keep sensitive filter values out of URLs.

## Visual defaults

- Use Cloudscape typography, spacing, and status tokens. Use monospace selectively for IDs and code, and pair status color with readable text.
- Start with Comfortable and offer a saved Compact preference. Make both efficient through focused columns and restrained chrome. Reduce padding or secondary content before shrinking type or interaction targets. Keep density separate from sidebar collapse.
- Use distinct icons with text labels for primary sidebar options where supported. In Compact density, keep both on the expanded sidebar. On desktop, prefer a collapsed icon rail that keeps primary destinations keyboard-reachable, named, and visibly active where appropriate. Give users a labeled way to expand the sidebar and reach nested links.
- On narrow screens or when the framework lacks a usable rail, keep a labeled navigation panel or drawer with icons where supported. On narrow screens, prefer full detail over a cramped preview. If the table needs horizontal scrolling, contain it in the table region and keep filters and pagination reachable.

## Deliver and verify

- For design, describe the shell, key columns and actions, routes, return behavior, and states for a representative flow. Read [interaction patterns and worked example](references/patterns.md) for navigation, density, and drill-down choices.
- For implementation, finish one complete flow before generalizing. When using Cloudscape components, read the [React implementation guide](references/cloudscape-react.md) and reuse the project's router and data layer.
- For an implemented UI, verify a keyboard-only journey from a filtered list to a related record and back. Check sidebar collapse and expansion, access to nested links, direct links, restored list state and focus, compact targets, and reflow. Report what was checked; a design review does not establish browser behavior or accessibility.
