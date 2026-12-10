# Third-party assets

All files are served from this site; nothing is loaded from a CDN at runtime.
Rebuild with `tools/build-vendor-assets.sh`.

| File | Source | Version | License |
| --- | --- | --- | --- |
| `assets/lib/three/three-vm.min.js` | [three.js](https://github.com/mrdoob/three.js) via npm `three`, tree-shaken from `tools/three-entry.js` with esbuild 0.28.2 | 0.187.0 | MIT (`assets/lib/three/LICENSE`) |
| `assets/fonts/noto-serif-sc-vm-600.woff2` | [Noto Serif SC](https://github.com/google/fonts/tree/1179807583d55291a13604e30b6affd988d08bb4/ofl/notoserifsc) variable font, instanced at weight 600 and subset by `tools/subset_heading_font.py` (fontTools 4.55.3) | 2.003 | SIL OFL 1.1 (`assets/fonts/OFL.txt`) |

Re-run the build after adding new Chinese heading text so the subset covers it;
missing glyphs fall back to the system serif fonts listed in `assets/css/vm-home.css`.
