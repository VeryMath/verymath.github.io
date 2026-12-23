const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { JSDOM } = require("jsdom");

const site = path.resolve(process.argv[2] || "_site");
const page = fs.readFileSync(path.join(site, "skills/index.html"), "utf8");
const script = fs.readFileSync(path.join(site, "assets/js/vm-skills.js"), "utf8");
const dom = new JSDOM(page, { url: "https://verymath.github.io/skills/?area=proof", runScripts: "outside-only" });
const { window } = dom;
const { document } = window;
window.eval(script);
const all = selector => [...document.querySelectorAll(selector)];
const one = selector => document.querySelector(selector);
const visible = () => all(".vm-dir-row:not([hidden])");
const search = text => {
  one("#vm-dir-query").value = text;
  one("#vm-dir-query").dispatchEvent(new window.Event("input"));
};

assert.deepEqual(visible().map(n => n.id), ["lean-setup", "lean-formalization"]);
for (const button of all("[data-area]")) {
  button.click();
  assert.equal(visible().length, Number(button.querySelector(".vm-dir-count").textContent));
  assert.equal(one("select").value, button.dataset.area);
}
const picker = one(".vm-dir-select");
picker.value = "optimization";
picker.dispatchEvent(new window.Event("change"));
assert.equal(visible().length, 8);
search("KKT 对偶");
assert.deepEqual(visible().map(n => n.id), ["optimization-derivation"]);
search("math-paper-reading");
assert.equal(visible().length, 0);
assert.equal(one(".vm-dir-empty").hidden, false);
one("[data-reset]").click();
assert.equal(visible().length, 45);
assert.equal(window.location.search, "");
search("admm");
assert.ok(visible().some(row => row.id === "convergence-analysis"));
assert.ok(visible().some(row => row.id === "scientific-computing-reproduction"));
search("PDE");
assert.deepEqual(visible().map(row => row.id), ["pde-solver"]);
search("");
for (const language of ["en", "zh"]) {
  document.documentElement.dataset.vmLang = language;
  document.dispatchEvent(new window.CustomEvent("vm:langchange"));
  assert.equal(document.title, language === "zh" ? "技能总览 | VeryMath" : "Skill Directory | VeryMath");
  for (const row of visible()) {
    row.querySelector(".vm-dir-copy").click();
    const prompt = row.nextElementSibling.querySelector("textarea").value;
    assert.ok(prompt.includes("https://github.com/VeryMath/" + row.closest("tbody").dataset.repo));
    assert.ok(prompt.includes(row.dataset.path + "/"));
    assert.equal(prompt.includes("评审中") || prompt.includes("in review"), row.hasAttribute("data-review"));
    assert.ok(!prompt.includes("skills/sagemath-skill/"));
    row.nextElementSibling.querySelector("button").click();
    assert.equal(one(".vm-dir-manual"), null);
  }
}
console.log("45 Skills, both languages, filters, empty state and 90 install prompts verified");
window.close();
