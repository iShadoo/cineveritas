# Report styles

The report style sets the page composition, chart presentation and motion. The theme supplies the accent palette. All styles use the same verified metrics, sources and comparison checks and package the deck for local playback.

| Style ID | Audience and use | Presentation |
| --- | --- | --- |
| `cinematic` | Annual reviews and narrated presentations | Dark stage, chapter transitions and optional data galaxy. |
| `board` | Board packets and management decisions | Light briefing pages, a lead finding with supporting evidence, and restrained transitions. |
| `operations` | Weekly operations reviews and exception triage | Dense metrics, aligned operational charts and clearly visible actions. |
| `consulting` | Recommendations and options reviews | Decision-oriented headers, structured evidence and accountable next steps. |
| `benchmark` | Peer, regional and period comparisons | Stable comparative scales, aligned evidence rows and clear labels for each group. |
| `data-story` | Editorial briefings and guided reading | Article-style headings, prominent explanatory copy and paced chart reveals. |

Set `meta.style` to a style ID when the reader has specified a format. Otherwise omit it or set it to `auto`. For a clear automatic choice, describe the use in `meta.purpose`, such as “董事会预读”, “项目方案论证”, “行业对标”, or “数据故事”. The builder checks purpose, the briefing audience and then the decision, with cinematic as its fallback. The chosen style and its selection source are recorded in the generated plan.

```sh
python3 scripts/build_deck.py --plan deck-plan.json --style benchmark --out ./benchmark-brief
python3 scripts/build_deck.py --plan deck-plan.json --style auto --out ./auto-brief
```

An explicit `--style` takes priority over the plan. For an evidence-led comparison, build all six from the same [fictional logistics case](../examples/galaxy-logistics). Browse the same page in each build and compare its chart, the order of visible information and playback rhythm. The evidence ledger uses the same scope and calculations. Authored times for traces, labels and captions carry through every style. A galaxy cover becomes a hierarchy summary in print-oriented and editorial styles.
