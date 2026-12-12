# Local validation

Install the pinned Liquid renderer and run the deterministic tests:

```bash
gem install liquid -v 4.0.4 --user-install --no-document
python3 -m unittest discover -s tests -v
```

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
