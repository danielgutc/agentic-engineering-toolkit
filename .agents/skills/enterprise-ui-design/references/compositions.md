# Composition catalog

Start with what the operator must see at once. Read the closest sketch as a hierarchy, not fixed pixels, mandated chrome or a color scheme. Combine patterns only where the task needs them. Use [interaction patterns](patterns.md) for navigation, selection and return.

## Overview: spot a change and investigate

```text
Operations                            [Period v]

Open       | At risk     | Completed
143        | 12          | 81

Volume by day                  Causes
  _/\__      /--               Delay      =====
 /     \____/                  Other      ==

Recent exceptions                    View all >
Record          Status         Owner       Time
```

Group measures by shared scope, give comparisons more room than labels and lead into actionable records. Stack comparisons on narrow screens. Do not give every number its own competing panel.

## Collection: compare records, optionally inspect one

Inspect the [toolbar spacing comparison](visual-examples/toolbar.svg) when composing filters. Compare field edges, action alignment and the gap before results, not the example's colors or dimensions.

```text
Orders                                      [New order]

Results (38)                                < 1  2  3 >
Search                 Status          Due before
[________________]     [Any v]         [_______] [Apply]
-------------------------------------------------------
Order          Customer         Status            Total
1042           North            Held                180
1043           West             Ready                92
=======================================================
1042 / North                                   [Close]
Summary   History
```

Keep the toolbar with its rows. If no quick comparison is needed, omit the preview. If width runs out, wrap the date and Apply together before shrinking inputs. Keep enough results visible to choose another row. Avoid an independent filter card that pushes all records below the fold.

## Resource details: understand one record

```text
Orders / 1042
1042   Held                                  [Release]
Customer: North       Due: Fri       Total: 180

Items    History    Documents
------------------------------------------------------
Items (6)                                   [Add item]
```

Keep identity and record actions stable across peer views. Put local actions inside the active view. A single view needs no tabs. Avoid repeating the record header in each section.

## Analytical and specialized workspaces: compare in context

```text
Utilization                          [Range v] [Zoom]
                                     | Selection  [x]
          08      09      10      11 | Room B
Room A    ========    =======        | 09:00 - 10:30
Room B            ============       | Details
                                     |
Legend and visibility                |
-----------------------------------------------------
Supporting records for the selected interval
```

Keep shared scales aligned. Reserve space for labels, selection and controls before fitting marks. A map, editor or diagram can replace the plot; preserve its essential gestures and precise keyboard alternatives. Use an overlay or separate view when docking would hide the comparison. Never let a floating action cover the only selectable evidence.

## Configuration and guided workflows: change state safely

```text
Preferences                    Import / 2 of 3: Map fields
Notifications                  Choose source > Map > Review
  Delivery  [Daily v]          Source         Destination
  Time      [09:00  ]          Item           [Product v]

  [Cancel] [Save]              [Back]             [Review]
```

These are alternatives, not adjacent panels. Group independent settings by purpose. Use steps only for dependent decisions; keep entered values on Back. Place validation with the field and actions with their scope. Do not force a simple edit through a wizard.
