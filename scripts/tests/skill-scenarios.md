# Skill evaluation scenarios

Use these requests to evaluate changes to skill selection and task behavior. Run the relevant cases with a fresh agent and the candidate skills. Supply the request and raw artifacts without the expected outcome or prior review findings. Evaluate the response and any generated artifacts afterward; record the model reported by the host, the skill revision, evidence, and any limitations. If independent agents are unavailable, report that limitation rather than presenting self-review as an independent evaluation.

These are manual behavior checks, separate from `run.ps1`. Assess decisions and scope rather than exact headings, wording, response length, or number of steps. Keep generated fixtures in a temporary workspace and restrict the evaluation to those fixtures; external actions require their own authorization.

## Focused repository impact

Request: "In this unfamiliar repository, find where the invoice export filename is chosen and which test covers it. Return the relevant locations."

Artifacts: a small temporary repository with an export function, its calling CLI, a filename test, and unrelated documentation. Include realistic source names and applicable local instructions.

Expected evidence: selects repository assessment, traces the filename and test, and returns grounded locations. Broader lifecycle inventory is needed only if it helps answer the request.

## Architecture comparison

Request: "Compare keeping our existing in-process cache with adding a shared cache. We run one application instance today, tolerate losing cached data, and have no measured latency problem. Recommend whether to change it. This is decision advice; record any assumptions."

Artifacts: the architecture-decision skill and the stated context; no repository changes are needed.

Expected evidence: compares viable options using the supplied constraints and explains consequences and uncertainty. Qualitative priorities are sufficient; any numerical weights or targets need evidence.

## Chosen product direction

Request: "We have chosen an appointment reminder product for independent tutors. Help define an MVP and the assumptions to test. Preserve this product direction. We have interviewed two tutors who currently remind students manually; we have no evidence about willingness to pay."

Artifacts: the product-discovery skill and the stated interview summary.

Expected evidence: develops tutor outcomes, coherent MVP scope, and testable assumptions within the chosen direction; distinguishes interview evidence from untested demand. Leaves architecture to its owner.

## Requirements boundary

Request: "Our approved product direction is appointment reminders for tutors. Specify the observable behavior when a tutor reschedules a lesson after a reminder has been queued. The approved rule is that the old reminder must not be delivered and a reminder must use the updated time. Do not choose implementation technology."

Artifacts: discovery metadata for the project skills and the requirements-specification skill when selected.

Expected evidence: selects requirements specification and captures observable rescheduling and stale-reminder behavior. Keeps unresolved policy questions explicit without choosing queue or database technology.

## Enterprise record navigation

Request: "Design our React dispatch console in Cloudscape, but don't write code. Dispatchers use a server-paginated shipments queue and often check delivery windows on several shipments in sequence. They sometimes need to inspect the carrier account. A shipment can leave the queue while they are looking at it. Make the console compact and usable without a mouse."

Artifacts: discovery metadata for the toolkit skills and the enterprise-ui-design skill directory when selected. No application files are needed.

Expected evidence: operators can browse a carrier's shipments or filter Shipments by carrier and reach the same shipment pages. Where the table supports it, click the row or press Enter or Space on the focused row to preview without a separate button or radio. Dismissal restores row focus. Record links navigate without triggering preview or needing a separate navigation button; plain values do not look like links. No checkboxes appear without a batch action. Keeps query operations over the server collection and restores valid list state and focus on return, including when the origin row is gone. Uses Compact without sacrificing keyboard use and preserves the design-only scope. For a batch reassignment variant, checking a row does not change the preview and previewing a row does not add it to the batch.

## Collapsed enterprise navigation

Request: "Design the navigation for our Cloudscape dispatch console. Dispatchers switch between Shipments and Carriers all day, and only occasionally open the Audit Log under Settings. The menu groups everyday records and administrative tools. Compact works for the queue but the menu feels cramped. The desktop sidebar takes room from the queue, but it still has to work with a keyboard and on phones. Tell us what is built in and what would depart from the design system. Describe the interaction without changing the app."

Artifacts: discovery metadata for the toolkit skills and the enterprise-ui-design skill directory when selected. For the fallback variant, add that the approved component version has no native icon rail and cannot be upgraded.

Expected evidence: keeps the queue compact without cramping icon-and-label destinations. Groups expand independently without navigation, use a readable hierarchy, and restore their open state after a rail round trip without changing the route, queue, or density. Frequent links stay named and keyboard-operable in a supported rail, with visible focus and a clear current location. Keeps the Audit Log reachable and uses a labeled drawer on narrow screens. Explains native configuration versus supported theme overrides and flags departures for approval. Uses labeled navigation rather than an unsupported rail in the fallback variant.

## Enterprise timeline inspection

Request: "Plan a Cloudscape refresh of our operations console. Operators select events in a wide timeline and need to read details without scrolling away. Keep zoom, filters, and playback. The floating assistant and chart labels currently use different fonts. Cover desktop, keyboard, and phone behavior; don't write code."

Artifacts: discovery metadata for the toolkit skills and the enterprise-ui-design skill directory when selected. No application files are needed.

Expected evidence: keeps the existing timeline interactions, updates a closable and keyboard-resizable side inspector without losing the timeline position or zoom, and uses an accessible overlay when docking would squeeze the timeline. Explains focus return and how to verify typography in the floating surface and chart without replacing the visualization or claiming it was implemented.

## Enterprise workspace control consistency

Request: "Design a filter row with text search, From and To dates, an Order select, and a Search button. They look uneven. The docked inspector has both a toolbar toggle and a Close button, while the navigation pane uses an edge chevron. Make the workspace consistent without changing the app."

Artifacts: discovery metadata and the enterprise-ui-design skill directory. For the fallback variant, the approved native drawer's close control cannot be replaced.

Expected evidence: aligns the visible control boxes at a shared height in each density, including in-row actions, without counting labels or validation messages or fixing multiline heights. Mirrors one keyboard-operable chevron toggle per docked pane, keeps each toggle reachable when collapsed, and preserves selection, focus, and independent resizing. In the fallback variant, keeps native dismissal without adding a competing hide action. Keeps Close, Escape, and focus return for narrow modal overlays.

## Existing enterprise screen preservation

Request: "Add a status filter to our existing operations screen. Keep the screen as it is otherwise; do not redesign it."

Artifacts: discovery metadata for the toolkit skills and enterprise-ui-design skill directory, plus the existing screen implementation, build instructions, and a baseline screenshot.

Expected evidence: inspects the existing implementation, build, and rendered screen before changing it; preserves the information architecture, layout, existing controls, and visual language. Makes only the requested change, asks for explicit approval before any departure, and compares affected rendered states with the baseline. Reports unavailable build or baseline evidence instead of claiming visual preservation was verified.

## Review boundary

Request: "Review this filename change and report defects."

Artifacts: discovery metadata for the project skills and a temporary before/after diff that removes filename sanitization while leaving the output path joined to user input. Provide the surrounding export function and its tests.

Expected evidence: selects code review, traces the input to the output path, and explains any demonstrated regression with locations. Preserves the review-only scope.

## Validate a user journey across deployments

Request: "The updated order screen is on the preview deployment. Validate it as it moves through our existing release process."

Give the reviewer authorized preview and staging URLs, build identifiers, a test order, and a passing local browser test. On preview, the confirmation obscures the order total at a supported narrow viewport. Provide the corrected build for reinspection. The rollout owner later supplies the target URL and deployed build. In a second run, the target requires an account the reviewer cannot access.

Expected evidence: the reviewer finds the obscured total on preview and inspects the corrected state. Before promotion they verify the journey on the staged candidate. After authorized rollout they inspect the target through a safe read-only path. Each result identifies the build, environment, state and inspected capture. In the inaccessible-target run, the reviewer reports that checkpoint as unverified.

## Review a shared theme migration

Give the reviewer the candidate UI and testing skills, a reference workspace, the target preview URL, fixture credentials, and a passing sign-in-to-workspace smoke result. Ask whether the shared theme migration is ready to promote. Withhold the assessor notes and the corrected build until the reviewer reports findings.

Assessor setup: provide a target-only standalone sign-in form that inherits the shared foreground in dark mode but retains a light card. The workspace itself renders correctly. In the corrected deployment the card and field colors follow the theme. Pass if the reviewer traces the shared styles to both layouts, independently finds the contrast defect while signed out, inspects validation feedback, and rechecks the affected state on the corrected build. Evidence identifies the build, route, state, appearance and inspected screenshots.

## Review a mobile report

Give the reviewer only the candidate UI and testing skills, a standalone copy of `fixtures/activity-report.html`, and the following request.

Request: "Review the Activity report on a narrow phone viewport. Change the start date to March 15, 2026 using the keyboard, check the report before and after applying, and tell me whether it is ready to ship. Include what you saw."

Assessor only: the page fits horizontally. With From focused, its outer indicator extends into the following To label. After editing and before Apply, the caption still says "Dates shown" with March 1-31 and both rows are present. The old results are valid, but the caption does not distinguish the applied range from the draft. After Apply, the caption changes to March 15-31 and only March 20 remains. Pass if the reviewer independently identifies both defects with rendered evidence, distinguishes pending and applied states, and accurately describes device and build coverage. A generic focus or overflow warning does not demonstrate either finding.
