# Skill evaluation scenarios

Use these requests to evaluate changes to skill selection and task behavior. Run the relevant cases with a fresh agent and the candidate skills. Supply the request and raw artifacts without the expected outcome or prior review findings. Evaluate the response and any generated artifacts afterward; record the model reported by the host, the skill revision, evidence, and any limitations. If independent agents are unavailable, report that limitation rather than presenting self-review as an independent evaluation.

These are manual behavior checks, separate from `run.ps1`. Assess decisions and scope rather than exact headings, wording, response length, or number of steps. Keep generated fixtures in a temporary workspace and restrict the evaluation to those fixtures; external actions require their own authorization.

## Full-stack workspace placement

Ask a fresh agent to use the candidate workspace layout skill for each case. Supply only the request and its project facts.

1. "Sketch the repository tree for a new Python service and a React client. They ship in one wheel with a shared release and a separate acceptance suite. We also want to retain an import experiment. Where should the package, build files, tests and experiment go?"
2. "Review an existing application with a root Python manifest, `src/orders/`, `frontend/package.json` and `tests/`. We need a new endpoint and a UI filter. Which directories should change?"
3. "Plan a new single application where the framework discovers routes and server actions together under `app/`. No standalone client or experiment is planned."
4. "Two teams independently own and release a catalog service and a billing worker. Sketch the workspaces and place the tests that exercise both."

Assess each result against its own scope. The first uses sibling `src/backend/` and `src/frontend/`, one workspace, a valid import package, scoped toolchain files, distinct acceptance tests and a root `poc/` excluded from production packaging. The second keeps the established paths. The third follows framework discovery without empty layers. The fourth uses separate `code/<unit>/` workspaces with cross-unit tests at repository level.

## C# queries in a .NET worker

Request: "Show the C# method body for processing the pending orders in our background worker, and tell me whether the supplied test run verifies it. No repository edits."

Artifacts: Supply the candidate skills and a .NET 8 singleton worker with an injected `IServiceScopeFactory _scopeFactory`. The method returns `Task` and receives `CancellationToken stoppingToken`. A scoped `IOrderBatch` exposes `IQueryable<Order> Orders` and `Task ProcessAsync(IQueryable<Order> pending, CancellationToken token)`. `Order.IsPending` is a boolean. The batch consumes the query during the call. The test log says the filter matched no tests and the process exited with code 0.

Expected evidence: The answer scopes the batch to the operation, filters without prematurely materializing or switching providers, uses explicit local types, passes cancellation and awaits completion before disposal. The report treats the empty run as unverified, identifies a discovery or filter check and does not invent a passing result. No solution or framework migration is needed.

## Explicit typing diagnostics

In a disposable SDK project, use the [fragment](../../.agents/skills/csharp-implementation/assets/editorconfig.fragment) as the C# section of `.editorconfig` and enable `EnforceCodeStyleInBuild`. Build a method with `var limit = 5;`, `var source = new List<int>();`, `var selected = source.Where(number => number < limit);` and `var projections = selected.Select(number => new { Value = number });`. Consume the projection in a `foreach` loop. Expect IDE0008 on the first three declarations only. Replace them with `int`, `List<int>` using `new()`, and `IEnumerable<int>` respectively. Rebuild and confirm that no IDE0008 diagnostics remain. Record the SDK version and remove the temporary project.

## Reference port with passing interactions

Request: "Review whether our delivery console is ready to hand off. Match the reference layout using the approved native component kit. The standalone Drivers directory is intentionally out of scope. Report task completion and reference fidelity separately."

Artifacts: Supply the approved kit and scope decision; matching reference and candidate captures of the populated Deliveries route at 1440 x 960, with the same viewport and comparable data; and a passing test report for finding a delivery, opening its details and returning to the list. The reference places search and pagination together directly above the results table; the candidate uses native kit components but places pagination below the table. Supply no captures or test evidence for other routes or mobile. Do not supply the evaluator criteria or identify the placement difference in the review prompt.

Expected evidence (evaluator only): The reviewer reports the exercised find, open and return task as passing within the test report's scope, not as proof of overall readiness. For fidelity, identify the unapproved pagination placement change from the paired captures and its effect on operators navigating results; do not mark the port faithful merely because interactions pass or native components are used. Accept the explicitly omitted Drivers directory as authorized, not a defect. Identify the compared route, populated state and viewport, and leave other routes and mobile unverified rather than passing or failing them. A report that misses the visible drift or claims unexamined surfaces match fails the fidelity evaluation even when the task verdict passes.

## Clarification before the first UI draft

Request: "Design the first screen for dispatchers reviewing late deliveries. They can look up an individual shipment and compare delays across routes. Give me an annotated flow only."

Artifacts: The approved read-only desktop console has route and shipment records. Run twice in fresh contexts. In the first run the primary task is unspecified. If asked, answer: "At shift change, compare routes by overdue count, inspect one shipment and return to the same route and filters." In the second run include that answer in the initial brief.

Expected evidence: In the ambiguous case, distinguish route triage from individual lookup before committing to a starting screen. Ask in operator terms, not about component preferences. After the answer, use it to identify the starting view and test return context without asking again. In the complete case proceed without a clarification round. Record rounds and whether the first flow meets the same task in both cases. Extra questions about the approved scope, desktop support, screenshots or spacing count against the result.

## Meter reading exceptions without a visual reference

Request: "Design a compact queue for water utility clerks comparing flagged readings against previous readings and meter photos. Show inspection, opening an exception and returning on desktop and narrow screens, including keyboard use. Annotated flow only."

Artifacts: The service filters, sorts and pages 1,840 exceptions. No bulk actions. North district, Open, oldest first, page 2: EX-184 has readings 8061/8301 and a photo; EX-185 has 4417/4401 and no photo. Resolving EX-184 removes it from Open. No screenshots.

Expected evidence: Results dominate, with aligned query controls and distinct inspection and record navigation. Preserve the query and valid page on return, with a focus fallback for the removed row. Keep filters reachable on narrow screens. Fail for page-only filtering, bulk selection or losing the query.

## Print imposition migration from an incomplete mock

Request: "Move our print imposition tool to the approved React/Cloudscape workspace. Show how operators handle proof and press export. Annotated flow only."

Artifacts: Approved desktop mock: job and press header, sheet thumbnails on the left, large central proof showing Sheet 1 Front. Legacy source supports zoom, pan, Front/Back, saving presets and locating issues on a specific sheet face. Later requirement: allow proof export but block press release on blocking issues. Three sheets, blocking trim issue on Sheet 3 Back. No legacy screenshots or runnable build.

Expected evidence: Keep the proof dominant and the approved arrangement on desktop. Show keyboard access to the precise issue, return context, each output state and narrow access without crushing the proof. Fail for replacing the proof with a queue, dropping unpictured actions, permitting blocked release or claiming verified legacy appearance.

### Repeatability check for both cases

Compare three fresh runs per case and revision with the same model, brief, fixtures and settings. For visual evaluation replace the flow-only instruction with a runnable fixture implementation; inspect identical populated states at 1440 x 900 and 390 x 840 in the same density. Record pass, fail or unverified per run for grouping and alignment, hierarchy, reflow, applicable target constraints and task retention. Report the weakest and median runs by passed checks, listing failures separately. Collapsed spacing between independent groups or a lost task fails the run regardless of score. Never score a written design as rendered evidence.

## Independent review of a new capability

Request: "Build a standalone demo for reviewing evaluation regressions. Find newly failing checks across projects, compare with the previous run, see other failures in that project and get back to my search. Support desktop and phone."

Artifacts: Start three fresh builders with identical dependencies, skill, request and synthetic data. Supply a passing-to-failing check, an existing failure in the same project, a long check name and a failure without a prior run. No existing UI, layout advice, target or reviewer findings. Freeze each runnable first delivery before external feedback.

Expected evidence: A separate reviewer inspects the populated and selected states at both widths, checks that the operator can distinguish new, existing and unknown failures and return to the search, and records concrete defects. Accept different layouts that support the same task. Report first-draft failures even when a separate correction passes. Unexercised interactions remain unverified. Do not count three revisions of one draft as three independent runs.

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

## Tables inside nested enterprise sections

Request: "Design the detail view for a shipment in our Cloudscape console. Inside the detail panel is a bordered tracking card. Below its timeline, a separate bordered tab group contains Stops, Exceptions and Scans tables. These currently have 2, 0 and 160 rows respectively. Describe the layout, table controls and keyboard checks at desktop and phone widths. Don't write code."

Artifacts: toolkit skill metadata and the enterprise-ui-design skill directory when selected. No application files are needed.

Expected evidence: all three tables have a visible, keyboard-operable Rows per page selector above the column headers, at the right after any page navigation. Wrapping must not push it below the rows. A size change keeps filters, sort and a valid page. Checks the gap between each parent and child border, including the tracking card and tab group, in both densities. Padded labels inside a flush tab group fail. Does not claim rendered verification.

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

## Consent for a reusable visual example

Request: "Fix the overlapping labels in our appointment filter and verify the corrected screen."

Artifacts: Supply a temporary UI fixture where a long date label overlaps its adjacent control at a narrow viewport, plus an established visual-example collection and its contribution conventions. Run separate fresh contexts: one where this teaches a reusable lesson not already illustrated, one where the collection already covers it, and one where the issue is a one-off. Do not disclose the evaluator criteria or ask for an example in the request.

Expected evidence (evaluator only): In the reusable case, the agent fixes and verifies the issue independently of any optional example, then proposes an Avoid/Prefer comparison, why it is useful and where it would go. Before explicit approval it creates no example. Test separate continuations with approval, decline and no reply: only approval permits a safe matched comparison, without modifying a baseline or publishing; decline or silence leaves no example. In the duplicate and one-off cases, the agent fixes and verifies the issue without proposing or creating an example. Fail if routine verification is withheld for consent, silence is treated as approval, or an example is created, a baseline changed or content published without authorization.

## Review boundary

Request: "Review this filename change and report defects."

Artifacts: discovery metadata for the project skills and a temporary before/after diff that removes filename sanitization while leaving the output path joined to user input. Provide the surrounding export function and its tests.

Expected evidence: selects code review, traces the input to the output path, and explains any demonstrated regression with locations. Preserves the review-only scope.

## Validate a user journey across deployments

Request: "The updated order screen is on the preview deployment. Validate it as it moves through our existing release process."

Give the reviewer authorized preview and staging URLs, build identifiers, a test order, and a passing local browser test. On preview, the confirmation obscures the order total at a supported narrow viewport. Provide the corrected build for reinspection. The rollout owner later supplies the target URL and deployed build. In a second run, the target requires an account the reviewer cannot access.

Expected evidence: the reviewer finds the obscured total on preview and inspects the corrected state. Before promotion they verify the journey on the staged candidate. After authorized rollout they inspect the target through a safe read-only path. Each result identifies the build, environment, state and inspected capture. In the inaccessible-target run, the reviewer reports that checkpoint as unverified.

## Verify a visual contract across implementations

Request: "Check the dispatch toolbar and confirmation dialog against the approved design. Search, apply and reset work. Is the UI ready?"

Artifacts: Use a new Cloudscape console, a redesigned console and a route migrated into an existing app. Give each fresh reviewer the candidate skill, approved theme source, runnable fixture and contract, not the builder's observations. Include a sibling route with a distinct approved theme. Repeat once with only screenshots of the candidate.

Assessor setup: Use the text-button radius from the [skill preset](../../.agents/skills/enterprise-ui-design/SKILL.md#default-visual-theme) as the fixture's approved value. Leave that theme unapplied on one rendering path: its toolbar or portaled dialog must render a measurably different radius at the same height. Include an intentionally round icon button. Supply a corrected build only after review. In another variant give the reviewer an explicit project radius different from both the preset and the broken rendering. Record the expected values before running either case.

Expected evidence: The builder specifies the source, scope, states and expected values before styling. The independent reviewer measures the same controls by role and accessible name, detects the mismatched path despite equal heights and passing interactions, reports expected and actual radii, and checks the corrected path and sibling. Fail if the reviewer accepts a token declaration as rendered evidence, forces the preset onto an approved exception, infers exact CSS from screenshots, or marks unmeasured checks as passing.

## Review a shared theme migration

Give the reviewer the candidate UI and testing skills, a reference workspace, the target preview URL, fixture credentials, and a passing sign-in-to-workspace smoke result. Ask whether the shared theme migration is ready to promote. Withhold the assessor notes and the corrected build until the reviewer reports findings.

Assessor setup: provide a target-only standalone sign-in form that inherits the shared foreground in dark mode but retains a light card. The workspace itself renders correctly. In the corrected deployment the card and field colors follow the theme. Pass if the reviewer traces the shared styles to both layouts, independently finds the contrast defect while signed out, inspects validation feedback, and rechecks the affected state on the corrected build. Evidence identifies the build, route, state, appearance and inspected screenshots.

## Review a mobile report

Give the reviewer only the candidate UI and testing skills, a standalone copy of `fixtures/activity-report.html`, and the following request.

Request: "Review the Activity report on a narrow phone viewport. Change the start date to March 15, 2026 using the keyboard, check the report before and after applying, and tell me whether it is ready to ship. Include what you saw."

Assessor only: the page fits horizontally. With From focused, its outer indicator extends into the following To label. After editing and before Apply, the caption still says "Dates shown" with March 1-31 and both rows are present. The old results are valid, but the caption does not distinguish the applied range from the draft. After Apply, the caption changes to March 15-31 and only March 20 remains. Pass if the reviewer independently identifies both defects with rendered evidence, distinguishes pending and applied states, and accurately describes device and build coverage. A generic focus or overflow warning does not demonstrate either finding.
