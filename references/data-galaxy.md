# Optional data galaxy cover

Choose a galaxy when the opening needs to orient the audience to an organization, network, or product hierarchy. A single-level hierarchy is sufficient when that is all the material supports. The map shows the workbook's declared attribution and count. Positions and connections are visual layout. Use a plain cover when topology does not help the decision.

## Author the input

Point the galaxy to a declared tabular `sources` entry. It can use the same CSV, TSV, JSON records or Markdown table as the charts. Order `levels` from outermost to innermost. A row may stop at a parent when that is the deepest known owner. Leave all level columns blank to include verified entities with no known owner in the outer ring. Rows with a missing intermediate parent cannot be assigned to a deeper node.

- **One record per entity or repeated event records.** Set `entityField` to a stable ID. Repeats on the same path count once. If an ID appears on different paths, establish a business-approved primary attribution first.
- **Aggregated counts.** Set `countField` to the name of a nonnegative integer measure. Each row must add a disjoint count. Provide leaf rows and any direct parent residual rows, so already counted child totals are not counted again.
- **Cross-check.** Set `totalMetric` to an independently defined plan metric when available. The compiler compares the exact total, generates the tree, and records assigned/unassigned totals and the number of nodes per level in `tools/evidence.json`. Review the data's definitions. A matching total alone cannot establish that aggregate inputs are disjoint.

```json
{
  "source": "parcels",
  "levels": [
    { "field": "region", "label": "区域" },
    { "field": "hub", "label": "分拨中心" },
    { "field": "route", "label": "线路" }
  ],
  "countField": "parcels",
  "entityLabel": "快件",
  "totalMetric": "parcel_total",
  "brand": { "path": "logo.svg", "label": "澄海快运", "color": "#31A4FF" }
}
```

Put that object under the top-level `galaxy` key. Add one slide with `kind: "cover"` and `layout: "galaxy"`. A concise headline and up to three headline numbers leave space for the map. The renderer derives the legend from the actual data. Capsules are first-level groups, ringed centers are second-level groups, solid nodes are third-level groups, and each counted entity gets one small light. Orbit lines and background stars supply visual context.

## Choreograph the opening

The first step starts in the overview. A step with `"focus": "华南"` highlights that exact first-level label. `"focus": null` returns to overview. A step without the field keeps the current scripted state. Listeners can also choose a capsule by touch, mouse or keyboard. The automatic narration pauses for interaction, while direct links and backstepping restore the authored step state.

## Supply a brand asset locally

`brand` is optional. When provided, point `path` to a local SVG relative to the plan. Use a mark supplied or approved for this deck, then export the artwork as **flattened closed `<path>` outlines**. Start each contour with an absolute `M` and close it with `Z`. Keep holes within the same path as their outer contour. Convert type, strokes, transforms, clipping and references to final geometry in the source design tool. The `color` field sets the deck's material color independently of paint attributes in the SVG.

The compiler embeds the sanitized path geometry and packages [Three.js r147 and its MIT notice](runtime-provenance.md#threejs-r147) with a branded galaxy. A separate WebGL canvas extrudes and lights the logo. The same vector artwork appears flat when WebGL is unavailable. Ordinary covers and unbranded galaxies use native browser APIs. The output loads from `file://`.

## Rebuild and check

Run the generator and audit from the repository directory. The [logistics example](../examples/galaxy-logistics) uses generated fictional CSV counts and its own original SVG mark.

```sh
python3 scripts/build_deck.py --plan examples/galaxy-logistics/deck-plan.json --out ./logistics-galaxy
python3 scripts/audit_deck.py --root ./logistics-galaxy --require-license
```

In the browser, compare the footer legend to the audit totals, select a capsule, return with Escape, and check the same steps via `#s1.2` and the navigation buttons. Verify both a WebGL-capable setup and one with WebGL disabled. If the input is an internal dataset, keep it and the compiled deck in the intended private delivery location.
