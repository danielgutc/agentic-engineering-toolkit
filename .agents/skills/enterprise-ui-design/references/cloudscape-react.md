# Cloudscape React implementation

Reuse the application's approved package versions, router, data fetching, and preferences. For new Cloudscape adoption, follow [Using Cloudscape components](https://cloudscape.design/get-started/for-developers/using-cloudscape-components/). Import `@cloudscape-design/global-styles/index.css` once at the application root and use public component imports. Check the installed versions and types for exact props.

| Need | Cloudscape building blocks |
| --- | --- |
| Shell | Prefer [AppLayoutToolbar](https://cloudscape.design/components/app-layout-toolbar/) for a new dense console that supports it; preserve an established [AppLayout](https://cloudscape.design/components/app-layout/) when migration is out of scope. Use [SideNavigation](https://cloudscape.design/components/side-navigation/) and `BreadcrumbGroup`. Use real links with normal browser behavior. Add `TopNavigation` only for global scope. |
| Collection | [Table](https://cloudscape.design/components/table/) with a stable `trackBy` ID and a real link in the identity column. Use `TextFilter` for simple search or [PropertyFilter](https://cloudscape.design/components/property-filter/) for typed filters. In the top-right toolbar above the column headers, render `Pagination` followed by a labeled **Rows per page** `Select`. Render the selector independently of the page count. Use [CollectionPreferences](https://cloudscape.design/components/collection-preferences/) for other preferences as needed. |
| Preview and detail | Use [`SplitPanel`](https://cloudscape.design/components/split-panel/) in the layout for in-context inspection. Use `ContentLayout`, `Header`, and `KeyValuePairs` on the detail route. Use [Tabs](https://cloudscape.design/components/tabs/) for peer panels of the same record. Give icon controls and split panel controls accessible names. |
| Appearance | Set the saved workspace density with [`applyDensity`](https://cloudscape.design/get-started/for-developers/global-styles/) from `@cloudscape-design/global-styles`. Use [supported theming](https://cloudscape.design/foundation/visual-foundation/theming/) and tokens rather than styling internal component markup or generated classes. |

## Default visual theme

For new apps and migrations, resolve the [visual contract](../SKILL.md#set-the-visual-contract-before-implementation) first. Reuse an approved theme module or define the required tokens once. `setThemeClass`, `applyMode` and `applyDensity` do not apply custom tokens. Trace the target's `applyTheme` calls or generated styles through the entry point used by the actual route, including direct loads. A preview harness must not be the only place that loads the theme.

When adopting the [skill preset](../SKILL.md#default-visual-theme), copy [cloudscape-theme.ts](../assets/cloudscape-theme.ts) into the app's theme directory and adapt it to the approved project theme. Optionally copy and import [workspace.css](../assets/workspace.css) there for app-owned chart or detail regions. It does not style native Cloudscape controls. No runtime import should depend on the toolkit checkout or installed skill path.

Mark the owning root with `data-enterprise-workspace`. Inside it, use `data-workspace-sidebar` only on the expanded desktop navigation wrapper and `data-workspace-surface` only on a custom region that needs the CSS. Set mode, density and theme class on the owning elements, not the document body on a mixed-theme route. For a full-app preset the body itself can be the marked root. Check portaled controls separately: a portal outside the root needs its own approved theme boundary. If runtime styles are disallowed, generate the two scoped stylesheets at build time with the public theming API instead of relaxing the content security policy.

```ts
import '@cloudscape-design/global-styles/index.css';
import { applyTheme } from '@cloudscape-design/components/theming';
import { applyDensity, applyMode, Density, Mode, setThemeClass } from '@cloudscape-design/global-styles';
import { defaultDensity, navigationTheme, surfaceTheme, themeClass } from './cloudscape-theme';

export function installWorkspaceTheme() {
  const surface = applyTheme(surfaceTheme);
  const navigation = applyTheme(navigationTheme);
  return () => { navigation.reset(); surface.reset(); };
}

export function applyAppearance(target: HTMLElement, mode: Mode, density: Density = defaultDensity) {
  setThemeClass(themeClass, target);
  applyMode(mode, target);
  applyDensity(density, target);
}
```

- [Measure the rendered controls](verification.md#measure-the-visual-contract) against the resolved contract, including buttons inside panels and dialogs. A matching height does not establish a matching radius.
- On the client, call `installWorkspaceTheme()` once at startup and keep its cleanup for teardown. Call `applyAppearance` with the current preferences on the workspace root and each scoped sidebar when mounted or preferences change. Use only overrides supported by the installed version.
- In navigation items' `icon` slots, wrap the chosen SVGs in Cloudscape [`Icon`](https://cloudscape.design/components/icon/) so Cloudscape handles sizing. Where supported, use [`IconProvider`](https://cloudscape.design/get-started/dev-guides/flexible-iconography/) with a shared `icons` map. For state-dependent icons use a supported `componentIcons` slot that preserves every state, or keep the native icon. The control or link supplies the accessible name.
- Use active design tokens for custom components. For button-like filters, start with `borderRadiusButton`, `spaceButtonHorizontal`, and `spaceButtonVertical`; compare their height and interactive states with a standard button in both densities. Verify the scoped rows and headings in both color modes and check that table spacing and other heading styles are unchanged.

- Use native `Input`, `DatePicker`, `Select`, and `Button` sizing where it meets the shared control height. Use supported size variants or theme tokens before adjusting app-owned controls to match the rendered height for that density. Align control surfaces, not `FormField` wrappers with labels or validation text. Compare rendered bounds of peer controls in Comfortable and Compact, including when a field has an error or the layout wraps. Keep the native sizing and flag any mismatch that cannot be resolved through public APIs rather than clipping controls or overriding generated markup.

## Collapsible navigation

- Use native `SideNavigation` `section` items for group disclosure without navigation. If switching to a rail replaces those items, remember expansion by stable group ID from `onChange` and restore it with `defaultExpanded` when sections remount. Use the same destinations in both views and keep group expansion separate from shell collapse and density preferences.
- For spacing or heading adjustments, check which public theme tokens the installed version supports. Scope the necessary overrides to an app-owned navigation wrapper through the project's supported theming path. Verify readability, focus, and hit targets in both densities and supported color modes. If the available API cannot meet a request, keep the native fallback and flag the departure rather than silently styling generated classes.
- For the [native rail](https://cloudscape.design/components/app-layout-toolbar/?tabId=api), confirm that the installed versions expose `navigationCloseBehavior` and `collapsed` and use the Visual Refresh theme. Set `navigationCloseBehavior="collapse"` on `AppLayoutToolbar`, control `navigationOpen` through `onNavigationChange` (`event.detail.open`), and set `SideNavigation`'s `collapsed` only when closed on desktop. Keep labels in the mobile drawer, call `closeNavigationIfNecessary()` on load, resize, and navigation, and do not save mobile state over the desktop choice. Give the layout meaningful navigation toggle and close labels.
- Use the `icon` field on navigation links and link groups alongside `text` and `href`. Section headings can disappear while their icon-bearing links remain; link-group children can be hidden entirely. Keep frequent destinations at a visible rail level and expose less frequent nested links through the expand control. Set `activeHref` to the matching destination or to the record's collection on detail routes. Use breadcrumbs for the exact detail or hidden child location.
- If native support is unavailable, keep labeled navigation; do not hide labels with internal CSS or upgrade the kit solely for the rail. Test keyboard collapse and expansion: named links stay reachable, tooltips appear on focus, and focus returns to the toggle if the focused item is hidden. At narrow widths, test access to the full labeled drawer and focus return on dismissal.

## Inspection and selection

- Track the preview record by its stable ID separately from `selectedItems`. Omit `selectionType` for inspection-only tables; use `selectionType="multi"` for actual batch actions. Prefer one accessible row activation for pointer and keyboard, with no extra Preview button. Cloudscape marks `onRowClick` as a compatibility API; do not rely on it alone for accessible activation. If the approved table cannot support accessible row activation, use one named preview action instead of hooking private markup or adding a radio column. Keep navigation on the links in record cells, and don't let their activation or that of other embedded controls trigger preview.
- Use `SplitPanel` for a collection preview and choose bottom placement when comparison needs the table's width. Use a supported layout drawer for a contextual side inspector. Enable resizing by default where docked, label the resize control, and keep both surfaces usable within its bounds. Use the installed layout's keyboard support and responsive overlay behavior where available; otherwise provide a supported accessible alternative.
- Prefer native layout controls. Use the same icon-button treatment for both docked visibility toggles when supported by public slots or an app-owned layout. For an app-owned toggle, use a named button with `aria-expanded` and keep it reachable and focusable in both states. If the native drawer supplies its own close control, keep it and do not add a competing hide action; any custom opener should only appear while closed. Keep the resize handle separate and preserve the narrow overlay's Close, Escape, and focus-return behavior.

## Custom surfaces

- Use standard components for standard controls where they fit, without changing the controls' meaning. Keep button-like custom controls consistent with the approved theme and their neighbors while preserving states, semantics, and focus. Use supported tokens and icon slots for visual customization rather than styling private component markup.
- Check the actual popup mount and chart renderer, not just the application shell. Make portaled popups inherit or receive the active theme; pass theme typography and colors to rendered chart or diagram labels when inheritance does not reach them. Compare the redesign with the original for the interactions operators use, such as selecting events, filtering, zooming, or playback.

## Spacing that survives composition

Give `SpaceBetween` the peers it should separate. A single fragment wrapping both sections can leave the layout with just one child and no gap.

```tsx
<SpaceBetween direction="vertical" size="l">
  <Summary />
  <Results />
</SpaceBetween>
```

Use a nested group for a tighter relationship, not a fragment around all peers. Check computed edges of the rendered sections in both densities, including conditional children. Do not hard-code a pixel adjustment for one density.

### Inset nested sections

`SpaceBetween` separates siblings, not a child from its parent. For a bordered tab group inside a card, use the card's content padding or wrap the group in a padded `Box` if the card body is flush. Do not apply both. Padding the tab contents alone leaves the tab group's outer border touching the card.

### Compare spacing between peer cards

![Before: 36 px above Skills read and 20 px below. After: both gaps are 20 px.](visual-examples/card-spacing.svg)

In the [original negative example](visual-examples/uneven-card-gaps.png), the tab panel adds 16 px of bottom padding to the parent stack's 20 px gap. The lower gap stays at 20 px. The corrected view uses one gap per boundary: both 20 px in comfortable mode, both 16 px in compact mode. Use the project's spacing scale, not these example values.

Give each boundary one spacing owner. When a tab panel ends with a card and the next card sits outside the tabs, let the parent stack separate them. Use `disableContentPaddings` and restore only the intended top inset with `Box` if needed. Compare both visible border-to-border gaps in comfortable and compact mode, including after switching tabs. Measuring only the wrappers can hide the extra padding.

## Data and verification

Use [collection hooks](https://cloudscape.design/get-started/dev-guides/collection-hooks/) only when the client has the full collection. For remote pagination, control query state and selection in the application and apply query operations on the server against the full accessible collection. Ignore stale responses and reconcile selection with query scope. Keep valid inputs during refresh or retry. Use [built-in internationalization](https://cloudscape.design/get-started/for-developers/internationalization/) where available; localize app-specific labels and announcements.

Test with multiple pages, direct detail links, browser Back and Forward, no matches versus fetch failure, and list restoration after loading. Where applicable, verify that preview, navigation, and batch selection act independently; that inspector resizing and dismissal preserve work context; and that popup and chart typography match the active theme in the browser. Prefer roles and accessible names or [Cloudscape testing utilities](https://cloudscape.design/get-started/testing/introduction/) rather than private markup or CSS classes.
