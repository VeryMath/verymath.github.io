# Local validation

Install the pinned Liquid renderer and run the deterministic tests:

```bash
gem install liquid -v 4.0.4 --user-install --no-document
python3 -m pip install 'packaging>=23'
python3 -m unittest discover -s tests -v
```

## Skill catalog and publication checks

Each AI4Math repository owns `scripts/skill-catalog.json` and `scripts/skill-version.json`. Only entries present in the manifest's `packages` map belong in the public directory. The site keeps a complete, independently buildable copy of each bilingual catalog under `_data/skill_catalogs/`. The homepage, both handbooks, examples and prompts read that snapshot. The order, source revisions, package paths, release metadata, dependencies and check commands are in `_data/skill_sources.json`. Task labels, suggested starting points and field labels are in `_data/skill_topics.json`.

The built [catalog JSON](/skills/catalog.json) exports each original `catalog` with a corresponding `source` object and the site’s task and field labels. The API layout is in `skills/catalog.liquid`. A null `source.revision` marks a local candidate. Treat the base commit only as the origin of the candidate work.

1. Review the source catalogs and version manifests. Use exact source commits. For a local preview, set `base` to the clean starting commit and `candidate` to the tested local commit. Keep `revision` null and list entries missing at the base under `unpublished`. Their examples open inline. When publishing, remove `candidate`, set `revision` to the verified public source commit and clear `unpublished`. Keep the base for provenance.
2. Copy the reviewed catalog data without editing the site snapshot independently. Record each package's path and the version fields used on the site. Copy only declared dependencies and checks. A check command carries no execution status. Update `checked_on` only after checking every repository.
3. Run the local and built-site checks below. Run the published check after the source commits are available on GitHub. It reads the pinned revisions and current main branches without running remote code. Missing sources, unpinned candidates, wrong paths, incomplete Git trees and changed records stop the check. Leave the previous complete site snapshot in place on failure. The workflow validates proposed changes without publishing them.

```bash
python3 -B tools/check_skill_catalog.py
python3 -B tools/check_skill_catalog.py --repos-root ..
bundle exec jekyll build --destination .vm-work/site
npm install --prefix .vm-work/dom --ignore-scripts jsdom@30.1.3
NODE_PATH="$PWD/.vm-work/dom/node_modules" node tests/verify_skill_directory.cjs .vm-work/site
python3 -B tools/check_skill_catalog.py --published
```

The local comparison expects the AI4Math checkouts next to the website repository. Keep Python 3.10+ and Node 24+ available. The DOM suite uses the built bilingual pages and the clipboard's explicit manual-copy path. It exercises exact IDs and aliases, natural-language queries, task and field filters, both modes and all prompt types. It measures directory behavior only.

## Contributor browser checks

Run the browser checks with a temporary Playwright install and the local Chrome channel:

```bash
VM_PLAYWRIGHT_DIR="$(mktemp -d)"
npm install --prefix "$VM_PLAYWRIGHT_DIR" playwright@1.62.1
VM_SCREENSHOT_DIR="$(mktemp -d)"
NODE_PATH="$VM_PLAYWRIGHT_DIR/node_modules" VERYMATH_SCREENSHOT_DIR="$VM_SCREENSHOT_DIR" node tests/verify_contributors_browser.cjs
```

The browser command verifies the 20-card bilingual order, confirmed/static card counts, language-specific fallback initials, avatar loading and fault handling, and responsive overflow. When `VERYMATH_SCREENSHOT_DIR` is set, it writes English and Chinese contributor-section screenshots for desktop and mobile viewports.

## Homepage build and motion checks

Build with the GitHub Pages toolchain (Jekyll 3.10, slate theme) and serve the result:

```bash
bundle exec jekyll build --destination .vm-work/site   # or any Jekyll 3.10 install
python3 -m http.server 4010 --directory .vm-work/site
```

Then, with the same temporary Playwright install as above:

```bash
NODE_PATH="$VM_PLAYWRIGHT_DIR/node_modules" VERYMATH_SITE_URL=http://127.0.0.1:4010/ \
  node tests/verify_homepage_motion_browser.cjs
NODE_PATH="$VM_PLAYWRIGHT_DIR/node_modules" VERYMATH_SITE_URL=http://127.0.0.1:4010/ \
  node tests/verify_hero_browser.cjs
```

This checks the WebGL hero (two or more flowing-light loops, continuous node motion, faded loop seam,
hover tilt, pointer parallax with recovery, projected labels, mouse and touch selection, keyboard
controls, descending trajectories and linked contour projections), the institution marquee (speed, hover and
automatic pause on hover or focus, resuming on leave, no manual pause button, recalculation after language switch and resize, clickable copies outside the tab order), media-only project tilt,
the six-step workflow loop, pausing off-screen and in background tabs, the absence of a site-wide motion toggle,
`prefers-reduced-motion` including live changes,
the keyboard mobile menu, touch navigation, and the static SVG mode (`?vm-visual=static`).
Set `VERYMATH_VIDEO_DIR` to record a video. Local build output and artifacts belong in the ignored `.vm-work/`.

## Maintenance evidence

Execution evidence for declared commands is recorded separately in `_data/skill_checks.json`.
Use `python3 tools/check_skill_catalog.py --repos-root .. --trials-root PATH` on the collection
of local trial projects. This checks each lock revision, exact commit and command digest.
Remove stale entries when upgrading. A successful maintenance command covers only that command.
Publish the aggregate IDs and dates only. Keep local trial workspaces outside the site.
