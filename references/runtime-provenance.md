# Runtime provenance and notices

## CineVeritas runtime

The current chart kit, ordinary orbital cover, offline player, and shared stage motion were implemented independently from the documented interfaces and the behavior required by the public synthetic examples. The examples provide authored slide content, chart inputs and narration. Browser runtime copies are built from `resources/`. Run `python3 -B scripts/rebuild_showcases.py --check` to verify those copies and their licenses.

## Three.js r147

The optional branded galaxy loads the [upstream r147 browser build](https://github.com/mrdoob/three.js/blob/r147/build/three.min.js) from `resources/vendor/three.min.js`. It uses the [upstream MIT license](https://github.com/mrdoob/three.js/blob/r147/LICENSE) at `resources/vendor/three-LICENSE.txt`. The compiler copies both files unchanged to `assets/js/vendor/` in branded decks.

| Vendored file | SHA-256 |
| --- | --- |
| `three.min.js` | `f34446bf875b5fb0dcd93819ffe1d9e182d46634ee855f5d904c6c4ac7cdbc95` |
| `three-LICENSE.txt` | `fbf3943930dacbf56aabb8dc5d816440bd16aa6f4cc78ddbdf12106ee1807832` |

Keep both MIT notices when redistributing a branded deck. The original example artwork and data are supplied separately from the runtime. Review redistribution rights for any assets or data you import.
