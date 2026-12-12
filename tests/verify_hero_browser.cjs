const assert = require("node:assert/strict");
const { chromium } = require("playwright");

const url = process.env.VERYMATH_SITE_URL || "http://127.0.0.1:4015/";
const state = (page) => page.evaluate(() => window.VM.hero.getState());

async function verifySelection(page) {
  const data = await page.evaluate(async () => {
    const { f, grad, SURFACE } = await import("/assets/js/vm-surface-math.js");
    const { start, end } = window.VM.hero.getState();
    return {
      change: f(...end) - f(...start),
      norm: Math.hypot(...grad(...end)),
      tolerance: SURFACE.flow.tolerance,
    };
  });
  assert.ok(data.change <= 0);
  assert.ok(data.norm < data.tolerance);
}

async function checkWebGL(browser) {
  const page = await browser.newPage({ viewport: { width: 1220, height: 960 } });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(url, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => window.VM?.hero);
  const stage = page.locator("[data-vm-hero-stage]");
  const box = await stage.boundingBox();
  assert.equal(await page.evaluate(() => window.VM.hero.mode), "webgl");
  const initial = await state(page);
  assert.deepEqual(initial.start, [1.05, 0.25]);
  // 比较同一轮中相等时间内的弧长增量，避免只检查动画是否启动。
  const samples = await page.evaluate(async () => {
    const read = () => window.VM.hero.getState();
    const { revealMs, travelMs, holdMs } = window.VM_CONFIG.hero;
    const period = travelMs + holdMs;
    const cycleStart = revealMs + Math.ceil((read().elapsed - revealMs) / period) * period;
    const states = [];
    for (const fraction of [0.15, 0.3, 0.75, 0.9]) {
      const time = cycleStart + travelMs * fraction;
      while (read().elapsed < time) await new Promise(requestAnimationFrame);
      states.push(read());
    }
    return states;
  });
  const [a, b, c, d] = samples;
  assert.equal(a.cycle, d.cycle);
  assert.ok(d.head - c.head < (b.head - a.head) * 0.5);
  assert.ok(b.trail > d.trail && d.trail > 0);
  assert.ok(a.level > b.level && b.level > c.level && c.level > d.level);
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.waitForFunction(() => window.VM.hero.getState().tilt > 15, null, { timeout: 3000 });
  const sample = await page.evaluate(() => window.VM.hero.pathScreenPoints(5)[2]);
  await page.mouse.click(box.x + sample.x, box.y + sample.y);
  const picked = await state(page);
  assert.notDeepEqual(picked.start, initial.start);
  const origin = await page.evaluate(() => window.VM.hero.project("x0"));
  assert.ok(Math.hypot(origin.x - sample.x, origin.y - sample.y) < 9);
  await verifySelection(page);
  await page.waitForFunction(() => window.VM.hero.getState().alpha > 0.7);
  const motion = await state(page);
  const projection = await page.evaluate(() => window.VM.hero.project("projection"));
  assert.ok(projection.y > motion.node.y);
  await page.waitForFunction((head) => window.VM.hero.getState().head > head + 0.12, motion.head);
  assert.ok((await state(page)).level < motion.level);
  await page.mouse.move(1, 1);
  await page.waitForFunction(() => window.VM.hero.getState().tilt < 0.1);
  await page.locator("#tools").scrollIntoViewIfNeeded();
  await page.waitForFunction(() => !window.VM.hero.isRunning());
  await stage.scrollIntoViewIfNeeded();
  await page.waitForFunction(() => window.VM.hero.isRunning());
  await stage.focus();
  await page.keyboard.press("Home");
  assert.deepEqual((await state(page)).start, initial.start);
  await page.keyboard.press("ArrowLeft");
  assert.ok((await state(page)).start[0] < initial.start[0]);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForFunction(() => !window.VM.hero.isRunning());
  const before = await state(page);
  const still = await stage.boundingBox();
  await page.mouse.click(still.x + still.width * 0.28, still.y + still.height * 0.46);
  assert.notDeepEqual((await state(page)).start, before.start);
  assert.equal((await state(page)).frames, before.frames);
  await verifySelection(page);
  assert.deepEqual(errors, []);
  await page.close();
}

async function checkTouch(browser, staticMode) {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true,
  });
  await page.goto(staticMode ? url + "?vm-visual=static" : url, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => window.VM?.hero);
  assert.equal(await page.evaluate(() => window.VM.hero.mode), staticMode ? "static-svg" : "webgl");
  const stage = page.locator("[data-vm-hero-stage]");
  await stage.scrollIntoViewIfNeeded();
  const before = await state(page);
  await stage.tap();
  assert.notDeepEqual((await state(page)).start, before.start);
  assert.equal((await state(page)).tilt, 0);
  await verifySelection(page);
  await page.close();
}

async function run() {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    await checkWebGL(browser);
    await checkTouch(browser, false);
    await checkTouch(browser, true);
    console.log("梯度流曲面、悬停、选点、投影、键盘、减少动态效果和触屏检查通过");
  } finally {
    await browser.close();
  }
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
