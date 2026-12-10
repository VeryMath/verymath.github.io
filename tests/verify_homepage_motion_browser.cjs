// Browser checks for the homepage motion: hero surface, flowing light,
// marquee, reduced motion, workflow progress, menu and tilt.
// Usage (see tests/README.md): NODE_PATH=... VERYMATH_SITE_URL=http://127.0.0.1:4010/ node tests/verify_homepage_motion_browser.cjs
// Optional VERYMATH_VIDEO_DIR records a demo video.
const assert = require("node:assert/strict");
const { chromium } = require("playwright");

const url = process.env.VERYMATH_SITE_URL || "http://127.0.0.1:4010/";
const videoDir = process.env.VERYMATH_VIDEO_DIR;
const stub = (page) =>
  page.route("https://img.shields.io/**", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: '{"value":"42"}' }),
  );

async function newPage(browser, options = {}) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...options });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await stub(page);
  await page.addInitScript(() => localStorage.setItem("vm-lang", "zh"));
  await page.goto(url, { waitUntil: "load" });
  await page.waitForFunction(() => window.VM && window.VM.hero);
  return { context, page, errors };
}

const heroState = (page) => page.evaluate(() => window.VM.hero.getState());

(async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  const report = {};
  try {
    // 1. Hero, flowing light over two cycles.
    const { context, page, errors } = await newPage(browser, videoDir ? { recordVideo: { dir: videoDir, size: { width: 1440, height: 900 } } } : {});
    assert.equal(await page.evaluate(() => window.VM.hero.mode), "webgl");
    const samples = [];
    const t0 = Date.now();
    while (Date.now() - t0 < 14500) {
      samples.push(await heroState(page));
      await page.waitForTimeout(50);
    }
    const cycles = new Set(samples.filter((s) => s.reveal === 1).map((s) => s.cycle));
    assert.ok(cycles.size >= 2, "at least two loops");
    let maxJump = 0;
    const seams = [];
    for (let i = 1; i < samples.length; i += 1) {
      const a = samples[i - 1];
      const b = samples[i];
      if (a.cycle === b.cycle && a.head < 1 && b.head < 1 && a.alpha > 0.5 && b.alpha > 0.5) {
        maxJump = Math.max(maxJump, Math.hypot(b.node.x - a.node.x, b.node.y - a.node.y));
      }
      // The node never jumps back to the start while visible.
      // At the seam the node has finished its hold at x* and fades out, then
      // reappears at x0 while fading in; it never travels back visibly.
      if (b.head < a.head) {
        seams.push({ aHead: a.head, aAlpha: a.alpha, bHead: b.head, bAlpha: b.alpha });
        assert.ok(a.head === 1 && a.alpha < 0.5 && b.alpha < 0.5, `loop seam is faded ${JSON.stringify(seams.at(-1))}`);
      }
    }
    assert.ok(maxJump < 40, `node moves continuously (max ${maxJump.toFixed(1)}px per sample)`);
    report.flow = { seams, cycles: cycles.size, maxJumpPx: +maxJump.toFixed(1), drawCalls: samples.at(-1).drawCalls };

    // 2. Pointer parallax within ±5° / ±3°, recovers after leaving.
    const box = await page.locator("[data-vm-hero-stage]").boundingBox();
    await page.mouse.move(box.x + box.width - 2, box.y + box.height - 2, { steps: 8 });
    await page.waitForTimeout(700);
    const tilted = await heroState(page);
    assert.ok(tilted.yaw > 4 && tilted.yaw <= 5.01 && tilted.pitch > 2.4 && tilted.pitch <= 3.01);
    const labelBefore = await page.locator('[data-vm-anchor="x0"]').evaluate((n) => n.style.transform);
    const projected = await page.evaluate(() => window.VM.hero.project("x0"));
    assert.ok(labelBefore.includes(projected.x.toFixed(1)), "label follows the projected anchor");
    await page.mouse.move(10, 10);
    await page.waitForTimeout(600);
    const back = await heroState(page);
    assert.ok(Math.abs(back.yaw) < 0.3 && Math.abs(back.pitch) < 0.2, "recovers in about 500ms");
    report.parallax = { yaw: +tilted.yaw.toFixed(2), pitch: +tilted.pitch.toFixed(2) };

    // 3. Marquee moves, pauses on hover, persistent toggle, survives language switch.
    const m1 = await page.evaluate(() => window.VM.marquee.state());
    await page.waitForTimeout(1000);
    const m2 = await page.evaluate(() => window.VM.marquee.state());
    const speed = ((m2.offset - m1.offset + m1.distance) % m1.distance);
    assert.ok(speed > 15 && speed < 35, `marquee speed ${speed}`);
    assert.ok(m1.clones >= 1);
    assert.equal(await page.locator("[data-vm-marquee-clone] a:not([tabindex='-1'])").count(), 0);
    await page.locator(".vm-marquee-viewport").hover();
    assert.equal((await page.evaluate(() => window.VM.marquee.state())).running, false);
    await page.locator("[data-vm-marquee-toggle]").click();
    await page.mouse.move(10, 400);
    assert.equal((await page.evaluate(() => window.VM.marquee.state())).running, false, "stays paused");
    await page.locator("[data-vm-marquee-toggle]").click();
    await page.mouse.move(10, 400);
    const zhDistance = (await page.evaluate(() => window.VM.marquee.state())).distance;
    await page.click('[data-set-lang="en"]');
    await page.waitForTimeout(300);
    const en = await page.evaluate(() => window.VM.marquee.state());
    assert.ok(en.running && Math.abs(en.distance - zhDistance) > 20, `distance recomputed on language switch ${JSON.stringify({ en, zhDistance })}`);
    await page.setViewportSize({ width: 768, height: 900 });
    // The hero stacks at 768px, so bring the marquee back into view (it pauses off-screen).
    await page.locator("[data-vm-marquee]").scrollIntoViewIfNeeded();
    await page.mouse.move(760, 890);
    await page.waitForTimeout(300);
    assert.equal((await page.evaluate(() => window.VM.marquee.state())).running, true);
    await page.setViewportSize({ width: 1440, height: 900 });
    report.marquee = { pxPerSec: +speed.toFixed(1), zhDistance, enDistance: en.distance };

    // 4. Shared vector teaser loads and responds to the pointer without moving project text.
    const media = page.locator(".vm-teaser-media");
    assert.equal(await media.count(), 1);
    await media.scrollIntoViewIfNeeded();
    await page.waitForFunction(() => {
      const image = document.querySelector(".vm-teaser-media img");
      return image && image.complete && image.naturalWidth === 1600;
    });
    await page.waitForTimeout(800);
    const title = page.locator(".vm-work-title").first();
    const titleBefore = await title.boundingBox();
    const beforeTransform = await media.evaluate((n) => getComputedStyle(n).transform);
    const mb = await media.boundingBox();
    await page.mouse.move(mb.x + mb.width * 0.78, mb.y + mb.height * 0.35, { steps: 4 });
    await page.waitForTimeout(400);
    const tiltTransform = await media.evaluate((n) => getComputedStyle(n).transform);
    assert.notEqual(tiltTransform, beforeTransform);
    assert.ok(await media.evaluate((n) => Math.abs(parseFloat(n.style.getPropertyValue("--vm-tilt-y"))) > 0));
    const titleAfter = await title.boundingBox();
    assert.equal(titleAfter.y, titleBefore.y);
    await page.mouse.move(10, 10);
    await page.waitForTimeout(400);
    assert.equal(await media.evaluate((n) => n.style.getPropertyValue("--vm-tilt-y")), "");
    assert.equal(await page.locator(".vm-teaser-caption a").getAttribute("href"), "/assets/img/verymath-teaser.svg");
    report.tilt = tiltTransform;

    // 5. Workflow progress follows scroll in both directions.
    const flowTop = await page.locator(".vm-flow-steps").evaluate((n) => n.getBoundingClientRect().top + scrollY);
    await page.evaluate((y) => scrollTo(0, y - innerHeight * 0.9), flowTop);
    await page.waitForTimeout(150);
    const pStart = await page.evaluate(() => window.VM.flow.progress());
    await page.evaluate((y) => scrollTo(0, y - innerHeight * 0.3), flowTop);
    await page.waitForTimeout(150);
    const pEnd = await page.evaluate(() => window.VM.flow.progress());
    const states = await page.locator(".vm-flow-step").evaluateAll((n) => n.map((s) => s.dataset.state));
    await page.evaluate((y) => scrollTo(0, y - innerHeight * 0.6), flowTop);
    await page.waitForTimeout(150);
    const pMid = await page.evaluate(() => window.VM.flow.progress());
    assert.equal(pStart, 0);
    assert.equal(pEnd, 1);
    assert.deepEqual(states, ["passed", "passed", "passed", "current"]);
    assert.ok(pMid > 0 && pMid < 1, "progress returns when scrolling up");
    report.workflow = { pStart, pMid, pEnd };

    // 6. Hero stops off-screen and when the page is hidden.
    assert.equal((await heroState(page)).running, false, "hero paused off-screen");
    await page.evaluate(() => scrollTo(0, 0));
    await page.waitForTimeout(200);
    assert.equal((await heroState(page)).running, true);
    await page.evaluate(() => {
      Object.defineProperty(document, "hidden", { configurable: true, get: () => true });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    const f1 = (await heroState(page)).frames;
    await page.waitForTimeout(500);
    assert.equal((await heroState(page)).frames, f1, "no frames while hidden");
    assert.equal(await page.evaluate(() => window.VM.ticker.isRunning()), false);
    await page.evaluate(() => {
      Object.defineProperty(document, "hidden", { configurable: true, get: () => false });
      document.dispatchEvent(new Event("visibilitychange"));
    });

    // 7. No manual motion toggle; motion follows the system setting only.
    assert.equal(await page.locator("[data-vm-motion-toggle]").count(), 0);
    assert.equal(await page.evaluate(() => localStorage.getItem("vm-motion")), null);
    assert.equal(await page.evaluate(() => document.documentElement.dataset.vmMotion), "on");
    assert.deepEqual(errors, []);
    await context.close();

    // 8. prefers-reduced-motion and live changes.
    const reduced = await newPage(browser, { reducedMotion: "reduce" });
    const r = reduced.page;
    assert.equal(await r.evaluate(() => document.documentElement.dataset.vmMotion), "off");
    assert.equal((await heroState(r)).running, false);
    assert.equal(await r.locator("[data-vm-marquee-clone]").evaluateAll((n) => n.filter((c) => getComputedStyle(c).display !== "none").length), 0);
    assert.equal(await r.evaluate(() => window.VM.flow.progress()), 1);
    assert.equal(await r.locator(".vm-reveal-pending").count(), 0);
    await r.locator(".vm-teaser-media").scrollIntoViewIfNeeded();
    assert.equal(await r.locator(".vm-teaser-media").evaluate((n) => getComputedStyle(n).transform), "none");
    await r.emulateMedia({ reducedMotion: "no-preference" });
    await r.waitForTimeout(200);
    assert.equal(await r.evaluate(() => document.documentElement.dataset.vmMotion), "on");
    assert.deepEqual(reduced.errors, []);
    await reduced.context.close();

    // 9. Mobile menu with keyboard; touch can open projects; static fallback.
    const mobile = await newPage(browser, { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const mp = mobile.page;
    await mp.locator("[data-vm-menu-button]").focus();
    await mp.keyboard.press("Enter");
    assert.equal(await mp.locator("[data-vm-menu-button]").getAttribute("aria-expanded"), "true");
    assert.ok(await mp.evaluate(() => document.getElementById("vm-nav").contains(document.activeElement)));
    await mp.keyboard.press("Escape");
    assert.equal(await mp.locator("[data-vm-menu-button]").getAttribute("aria-expanded"), "false");
    assert.equal(await mp.evaluate(() => document.activeElement.hasAttribute("data-vm-menu-button")), true);
    const teaserViewport = mp.locator(".vm-teaser-viewport");
    await teaserViewport.scrollIntoViewIfNeeded();
    await mp.waitForFunction(() => {
      const image = document.querySelector(".vm-teaser-media img");
      return image && image.complete && image.naturalWidth === 1600;
    });
    assert.ok(await teaserViewport.evaluate((n) => n.scrollWidth > n.clientWidth));
    assert.ok(await teaserViewport.evaluate((n) => {
      n.scrollLeft = n.scrollWidth;
      return n.scrollLeft > 0;
    }));
    assert.equal(await mp.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    await mp.locator(".vm-work-skills .vm-work-link[href='#tools']").tap();
    await mp.waitForTimeout(300);
    assert.ok(mp.url().endsWith("#tools"), "触屏操作打开工具目录");
    assert.equal(await mp.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    await mobile.context.close();

    const fallback = await browser.newPage();
    await stub(fallback);
    await fallback.goto(url + "?vm-visual=static");
    await fallback.waitForFunction(() => window.VM && window.VM.hero);
    assert.equal(await fallback.evaluate(() => window.VM.hero.mode), "static-svg");
    assert.equal(await fallback.locator(".vm-hero-static").count(), 1);
    await fallback.close();

    process.stdout.write(`${JSON.stringify(report, null, 2)}\nall motion checks passed\n`);
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
