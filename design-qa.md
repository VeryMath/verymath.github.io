# VeryMath Homepage Redesign — Design QA

## Design decision

- Warm-white academic layout (`#FAFAF8` background, `#222` text, `#922A3D` accent) following the 2026-12 reference mockup. The palette is a web design proposal, not an official university colour standard; institution logos keep their original colours.
- Homepage uses `_layouts/home.html` with `assets/css/vm-home.css` and `assets/js/*`; the handbook keeps `_layouts/default.html` unchanged.
- Hero figure: Three.js surface, grid, floor level sets and gradient-flow path all from one function (`assets/js/vm-surface-math.js`). It is an illustration, not a research result.
- Repository directory is generated from `_data/repositories.json`; contributors still come from `_data/contributors.json` in its original order.
- Headings: Source Serif 4 (Latin) + Noto Serif SC (Chinese), both self-hosted OFL subsets. Motion follows the system `prefers-reduced-motion` setting; there is no manual toggle and no figure caption.
- One site-level GitHub Star control remains beside the VeryMath name (shields.io JSON with the "—" fallback).

## Motion parameters

`assets/js/vm-config.js` (hero, marquee, tilt, workflow) and the timing custom properties at the top of `assets/css/vm-home.css`.

## Verification checklist

- [x] Jekyll 3.10 build, served over local HTTP, no console errors or missing requests.
- [x] 1440 / 1280 / 768 / 390 / 375 px: no horizontal overflow; Chinese and English.
- [x] `python3 -m unittest discover -s tests` and `tests/verify_contributors_browser.cjs` pass.
- [x] `tests/verify_homepage_motion_browser.cjs` passes.
